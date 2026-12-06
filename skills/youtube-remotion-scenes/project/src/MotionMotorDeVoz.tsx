import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, SANS, VIDRO, Vidro } from "./vidro";
import { Agente, BOCA, OndasEntrando, OUVIDO, ondaSaindo, Parte } from "./agenteDeVoz";

export const motorDeVozSchema = z.object({ durF: z.number() });
export type MotorDeVozProps = z.infer<typeof motorDeVozSchema>;
export const motorDeVozDefaults: MotorDeVozProps = { durF: 627 };

const F_MOTOR = 19, F_ESCUTA = 41, F_FALA = 59, F_GEMINI = 92, F_OPENAI = 117, F_ESCUTAR = 152, F_OBRIGA = 192,
  F_FALAR = 289, F_NAO_GOSTO = 309, F_VOZ_OPENAI = 389, F_VOZ_GEMINI = 547, F_ROBOTICAS = 587;

const MX = 640, MY = 210, MW = 640, MH = 560;
const S = 0.9, TX = 960 - 335 * S, TY = 490 - 345 * S;
const tela = ([x, y]: [number, number]): [number, number] => [TX + x * S, TY + y * S];
const DOCA: [number, number] = [960, MY + 4];
const CHIPS = [{ nome: "Gemini", x: 830, at: F_GEMINI, mal: F_VOZ_GEMINI }, { nome: "OpenAI", x: 1090, at: F_OPENAI, mal: F_VOZ_OPENAI }];

const bz = (t: number, [a, b, c, d]: [number, number][]): [number, number] => {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]];
};
const sobe = (f: number, at: number, d = 14) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });
const aceso = (f: number, de: number, ate: number) => sobe(f, de - 4, 12) * (1 - sobe(f, ate - 4, 14));

const Conteudo: React.FC<MotorDeVozProps> = ({ durF }) => {
  const f = useCurrentFrame();
  const fim = durF + 10;
  const modulo = deslize(f, { entra: -8, de: "baixo", dist: 90 });

  const entradaAcesa = Math.max(aceso(f, F_ESCUTA, F_FALA), aceso(f, F_ESCUTAR, F_FALAR));
  const saidaAcesa = Math.max(aceso(f, F_FALA, F_GEMINI), aceso(f, F_FALAR, fim));
  const ouv: Parte = { vis: sobe(f, F_ESCUTA - 4), aceso: entradaAcesa };
  const boc: Parte = { vis: sobe(f, F_FALA - 4), aceso: saidaAcesa };

  const ruim = sobe(f, F_NAO_GOSTO - 4, 22);
  const robo = 0.3 * ruim + 0.7 * sobe(f, F_ROBOTICAS - 4, 14);
  const corSaida = interpolateColors(ruim, [0, 1], [interpolateColors(saidaAcesa, [0, 1], [VIDRO.apagado, VIDRO.acento]), VIDRO.perigo]);
  const amp = 34 + 10 * sobe(f, F_ROBOTICAS - 4, 14);

  const fioEntra = sobe(f, F_ESCUTAR - 4, 18);
  const obriga = sobe(f, F_OBRIGA - 4, 12) * (1 - 0.45 * sobe(f, F_FALAR - 4, 14));
  const fioSai = sobe(f, F_FALAR - 4, 18);
  const [ox, oy] = tela(OUVIDO);
  const [bx, by] = tela(BOCA);
  const cEntra: [number, number][] = [[DOCA[0] - 30, DOCA[1] + 40], [DOCA[0] - 40, DOCA[1] + 170], [ox + 60, oy - 160], [ox + 18, oy - 44]];
  const pEntra = `M ${cEntra[0].join(" ")} C ${cEntra.slice(1).map((q) => q.join(" ")).join(", ")}`;

  const pSai = `M ${DOCA[0] + 40} ${DOCA[1] + 42} C ${DOCA[0] + 300} ${DOCA[1] + 60}, ${bx + 140} ${by - 40}, ${bx + 34} ${by - 6}`;

  const rotuloMotor = deslize(f, { entra: F_MOTOR - 6, de: "baixo", dist: 40 });

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="motordevoz" />

      <div style={{ position: "absolute", left: MX, top: MY, width: MW, height: MH, transform: modulo.transform }}>
        <Vidro raio={44} densidade={0.62} brilho={interpolate(f, [0, 30], [0.15, 1], { ...clamp, easing: DESLIZE })}
               style={{ opacity: Number(modulo.opacity), height: MH }} />
      </div>

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, transform: modulo.transform }}>
        <g transform={`translate(${TX} ${TY}) scale(${S})`}>
          <OndasEntrando f={f} forca={ouv.vis * (0.5 + 0.5 * ouv.aceso)} alcance={560} traco={3 / S} />
          {boc.vis > 0 ? (
            <polyline points={ondaSaindo(f, { x0: BOCA[0] + 48, x1: 1290, y: BOCA[1], amp, robo })} fill="none" stroke={corSaida}
                      strokeWidth={3.4 / S} strokeLinejoin={robo > 0.5 ? "miter" : "round"} opacity={boc.vis * (0.55 + 0.45 * Math.max(saidaAcesa, ruim))}
                      style={{ filter: `drop-shadow(0 0 ${8 * Math.max(saidaAcesa, ruim)}px ${corSaida})` }} />
          ) : null}
          <Agente f={f} id="motor" escala={S} contorno={Number(modulo.opacity)} boca={boc} ouvido={ouv} />
        </g>
        <path d={pEntra} fill="none" stroke={VIDRO.acento} strokeWidth={3 + 2 * obriga} pathLength={1} strokeDasharray="1 1"
              strokeDashoffset={1 - fioEntra} opacity={0.6 + 0.4 * Math.max(obriga, entradaAcesa)}
              style={{ filter: `drop-shadow(0 0 ${6 + 14 * obriga}px ${VIDRO.acento})` }} />
        <path d={pSai} fill="none" stroke={corSaida} strokeWidth={3} pathLength={1} strokeDasharray={ruim > 0 ? "0.03 0.02" : "1 1"}
              strokeDashoffset={ruim > 0 ? -f * 0.002 : 1 - fioSai} opacity={fioSai * (0.6 + 0.4 * Math.max(saidaAcesa, ruim))} />
        {[0, 1, 2].map((i) => {
          const t = (f * 0.02 + i / 3) % 1;
          return fioEntra > 0.9 ? (
            <circle key={i} cx={bz(t, cEntra)[0]} cy={bz(t, cEntra)[1]} r={7} fill={VIDRO.acento} opacity={Math.sin(Math.PI * t) * (0.6 + 0.4 * obriga)} />
          ) : null;
        })}
      </svg>

      {CHIPS.map((c) => {
        const d = deslize(f, { entra: c.at - 6, de: "cima", dist: 150 });
        const ativo = aceso(f, c.at, c.at + 28);

        const mal = Math.max(sobe(f, c.mal - 4, 12) * (1 - 0.5 * sobe(f, c.mal + 50, 14)), sobe(f, F_ROBOTICAS - 4, 12));
        const borda = mal > 0.01 ? interpolateColors(mal, [0, 1], [VIDRO.acento, VIDRO.perigo]) : VIDRO.acento;
        const forca = Math.max(ativo, mal, 0.35 * fioEntra);
        return (
          <div key={c.nome} style={{ position: "absolute", left: c.x - 115, top: MY - 64, width: 230, height: 88, transform: d.transform }}>
            <Vidro raio={24} densidade={0.78} style={{ opacity: Number(d.opacity), height: 88, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ height: 88, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 700,
                fontSize: 44, letterSpacing: -0.8, color: interpolateColors(ativo, [0, 1], [VIDRO.tinta, VIDRO.acento]) }}>{c.nome}</div>
            </Vidro>
            <div style={{ position: "absolute", inset: 0, borderRadius: 24, pointerEvents: "none", opacity: Number(d.opacity) * forca,
              boxShadow: `inset 0 0 0 3px ${borda}, 0 0 ${16 + 20 * Math.max(ativo, mal)}px ${borda}` }} />
          </div>
        );
      })}

      <div style={{ position: "absolute", left: MX, width: MW, top: MY + MH + 26, textAlign: "center", fontFamily: SANS, fontWeight: 800,
        fontSize: 60, letterSpacing: -1.4, color: VIDRO.tinta, textShadow: "0 4px 18px #000C", ...rotuloMotor }}>
        motor de voz
      </div>
    </AbsoluteFill>
  );
};

export const MotionMotorDeVoz: React.FC<MotorDeVozProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const recapSuaVezSchema = z.object({
  durF: z.number(),
  estacoes: z.array(z.number()),
  rotulos: z.array(z.string()),
  fAcesa: z.number(),
  fPulsoFim: z.number(),
  fSuaVez: z.number(),
  rotuloFinal: z.string(),
});
export type RecapSuaVezProps = z.infer<typeof recapSuaVezSchema>;

export const recapSuaVezDefaults: RecapSuaVezProps = {
  durF: 660,
  estacoes: [21, 75, 105, 210, 237, 276, 321, 369],
  rotulos: ["conta de IA", "VPS", "material", "conta Google", "credenciais", "Claude Code", "Paperclip", "time de agentes"],
  fAcesa: 417,
  fPulsoFim: 570,
  fSuaVez: 579,
  rotuloFinal: "sua vez",
};

const X0 = 270, PASSO = 420, Y1 = 310, R = 215, Y2 = Y1 + 2 * R, XC = 1610;
const CW = 340, CH = 310;
const RETA = XC - X0, ARCO = Math.PI * R, TOTAL = 2 * RETA + ARCO;
const TRILHA = `M ${X0} ${Y1} H ${XC} a ${R} ${R} 0 0 1 0 ${2 * R} H ${X0}`;
const DIST = [0, 1, 2, 3].map((i) => i * PASSO).concat([0, 1, 2, 3].map((i) => RETA + ARCO + (XC - X0 - 3 * PASSO) + i * PASSO));

function ponto(d: number): [number, number] {
  if (d <= RETA) return [X0 + d, Y1];
  if (d <= RETA + ARCO) {
    const a = (d - RETA) / R;
    return [XC + R * Math.sin(a), Y1 + R - R * Math.cos(a)];
  }
  return [XC - (d - RETA - ARCO), Y2];
}

const vis = (f: number, at: number, d = 8) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });
const tom = (a: number) => interpolateColors(a, [0, 1], [VIDRO.tinta, VIDRO.acento]);

const Pessoa: React.FC<{ x: number; y: number; c: string }> = ({ x, y, c }) => (
  <g fill={c} stroke="none">
    <circle cx={x} cy={y - 12} r={13} />
    <path d={`M ${x - 20} ${y + 26} a 20 20 0 0 1 40 0 Z`} />
  </g>
);

const Icone: React.FC<{ i: number; c: string }> = ({ i, c }) => {
  switch (i) {
    case 0:
      return (
        <>
          <rect x={-44} y={-44} width={88} height={88} rx={14} />
          {[-26, 0, 26].map((k) => (
            <path key={k} d={`M ${k} -44 v -18 M ${k} 44 v 18 M -44 ${k} h -18 M 44 ${k} h 18`} />
          ))}
          <path d="M 0 -28 Q 4 -4 28 0 Q 4 4 0 28 Q -4 4 -28 0 Q -4 -4 0 -28 Z" fill={c} stroke="none" />
        </>
      );
    case 1:
      return (
        <>
          {[-64, -19, 26].map((y) => (
            <g key={y}>
              <rect x={-62} y={y} width={124} height={38} rx={10} />
              <circle cx={-38} cy={y + 19} r={6} fill={c} stroke="none" />
              <path d={`M 4 ${y + 19} H 40`} />
            </g>
          ))}
        </>
      );
    case 2:
      return (
        <>
          <path d="M -48 -68 H 16 L 48 -36 V 68 H -48 Z" />
          <path d="M 16 -68 V -36 H 48" />
          <path d="M -12 -52 V 14" strokeDasharray="9 9" strokeLinecap="butt" />
          <rect x={-24} y={20} width={24} height={30} rx={6} />
        </>
      );
    case 3:
      return (
        <>
          <circle r={66} />
          <circle cy={-18} r={22} />
          <path d="M -42 46 Q 0 0 42 46" />
        </>
      );
    case 4:
      return (
        <g transform="rotate(-32)">
          <circle cx={-38} r={30} />
          <circle cx={-38} r={7} fill={c} stroke="none" />
          <path d="M -8 0 H 70 M 46 0 v 26 M 68 0 v 20" />
        </g>
      );
    case 5:
      return (
        <>
          <rect x={-68} y={-54} width={136} height={108} rx={14} />
          <path d="M -68 -26 H 68" />
          <path d="M -42 -4 l 22 16 l -22 16 M 2 30 H 38" />
        </>
      );
    case 6:
      return (
        <g transform="rotate(35)">
          <path d="M 30 -20 V 30 a 30 30 0 0 1 -60 0 V -36 a 20 20 0 0 1 40 0 V 26 a 10 10 0 0 1 -20 0 V -20" />
        </g>
      );
    default:
      return (
        <>
          <path d="M 0 -18 V -4 M -46 8 V -4 H 46 V 8" strokeWidth={5} />
          <Pessoa x={0} y={-46} c={c} />
          <Pessoa x={-46} y={38} c={c} />
          <Pessoa x={46} y={38} c={c} />
        </>
      );
  }
};

const Conteudo: React.FC<RecapSuaVezProps> = (p) => {
  const f = useCurrentFrame();
  const fim = p.durF - 8;

  let prog = 0;
  for (let i = 1; i < 8; i++) {
    const at = p.estacoes[i] ?? 0;
    prog += interpolate(f, [at - 14, at], [0, DIST[i] - DIST[i - 1]], { ...clamp, easing: PASSEIO });
  }
  const acesa = vis(f, p.fAcesa, 14);
  const pulso = interpolate(f, [p.fAcesa, p.fPulsoFim], [0, TOTAL], { ...clamp, easing: PASSEIO });
  const pulsando = f >= p.fAcesa && f <= p.fPulsoFim + 6;
  const [px, py] = ponto(pulso);
  const RABO = 300;

  const k = interpolate(f, [p.fSuaVez - 6, p.fSuaVez + 20], [0, 1], { ...clamp, easing: PASSEIO });
  const sair = interpolate(f, [fim, p.durF], [0, 1], clamp);
  const play = deslize(f, { entra: p.fSuaVez, sai: fim, dur: 20, durSai: 8, de: "baixo", dist: 150 });
  const rot = deslize(f, { entra: p.fSuaVez + 5, sai: fim, dur: 18, durSai: 8, de: "baixo", dist: 90 });
  const respira = 0.5 + 0.5 * Math.sin(f / 9);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="recap" />

      <AbsoluteFill style={{ transform: `translateY(${-90 * k + 60 * sair}px) scale(${1 - 0.28 * k})` }}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }} fill="none" strokeLinecap="round">
          <path d={TRILHA} stroke={VIDRO.apagado} strokeWidth={5} strokeDasharray="4 18" opacity={0.45} />
          {DIST.map((d, i) => {
            const [x, y] = ponto(d);
            return (
              <rect key={i} x={x - CW / 2} y={y - CH / 2} width={CW} height={CH} rx={30} stroke={VIDRO.apagado} strokeWidth={2.5}
                    strokeDasharray="8 12" opacity={0.4 * (1 - vis(f, (p.estacoes[i] ?? 0) - 4, 6))} />
            );
          })}
          <path d={TRILHA} stroke={VIDRO.acento} strokeWidth={9 + 3 * acesa} strokeDasharray={`${prog} ${TOTAL}`}
                style={{ filter: `drop-shadow(0 0 ${12 + 12 * acesa}px ${VIDRO.acento})` }} opacity={prog > 0 ? 1 : 0} />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const d = (f * 7 + (i * TOTAL) / 6) % TOTAL;
            if (d > prog) return null;
            const [x, y] = ponto(d);
            return <circle key={i} cx={x} cy={y} r={7} fill={VIDRO.tinta} opacity={0.8 * Math.min(1, (prog - d) / 80)} />;
          })}
          {pulsando ? (
            <>
              <path d={TRILHA} stroke={VIDRO.tinta} strokeWidth={14} strokeDasharray={`${Math.min(RABO, pulso)} ${TOTAL}`}
                    strokeDashoffset={-Math.max(0, pulso - RABO)} opacity={0.9 * (1 - vis(f, p.fPulsoFim, 6))}
                    style={{ filter: `drop-shadow(0 0 22px ${VIDRO.acento})` }} />
              <circle cx={px} cy={py} r={22} fill={VIDRO.tinta} opacity={1 - vis(f, p.fPulsoFim, 6)}
                      style={{ filter: `drop-shadow(0 0 30px ${VIDRO.acento})` }} />
            </>
          ) : null}
        </svg>

        {DIST.map((d, i) => {
          const at = p.estacoes[i] ?? 0;
          const [x, y] = ponto(d);
          const m = deslize(f, { entra: i === 0 ? -6 : at - 5, dur: 18, de: i < 4 ? "esq" : "dir", dist: 110 });
          const aceso = vis(f, at, 10);
          const foco = interpolate(f - at, [0, 8, 34, 60], [0, 1, 1, 0], clamp);
          const passa = pulsando ? interpolate(Math.abs(d - pulso + 60), [0, 320], [1, 0], clamp) : 0;
          const aro = Math.max(foco, passa);
          const c = tom(aceso);
          return (
            <div key={i} style={{ position: "absolute", left: x - CW / 2, top: y - CH / 2, width: CW, height: CH,
              transform: `${m.transform} scale(${1 + 0.04 * aro})` }}>
              <Vidro densidade={0.72} brilho={interpolate(f - at, [0, 26], [0, 1], { ...clamp, easing: DESLIZE }) % 1}
                     style={{ opacity: Number(m.opacity), height: CH }}>
                <div style={{ height: CH, position: "relative" }}>
                  <svg viewBox="-110 -90 220 180" width={CW} height={196} style={{ position: "absolute", left: 0, top: 14,
                    filter: `drop-shadow(0 0 ${14 * aceso}px ${VIDRO.acento}88)` }}
                       fill="none" stroke={c} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round">
                    <Icone i={i} c={c} />
                  </svg>
                  <div style={{ position: "absolute", left: 0, right: 0, bottom: 28, textAlign: "center", fontFamily: SANS,
                    fontWeight: 800, fontSize: 40, letterSpacing: -1, color: VIDRO.tinta, whiteSpace: "nowrap" }}>
                    {p.rotulos[i] ?? ""}
                  </div>
                  <svg viewBox="-30 -30 60 60" width={64} height={64} style={{ position: "absolute", right: 16, top: 16,
                    opacity: aceso, transform: `scale(${0.6 + 0.4 * aceso})` }}>
                    <circle r={28} fill={VIDRO.acento} />
                    <path d="M -12 1 L -3 10 L 13 -9" fill="none" stroke="#03161A" strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </Vidro>
              <div style={{ position: "absolute", inset: 0, borderRadius: 30, opacity: Number(m.opacity) * aro, pointerEvents: "none",
                boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 60px ${VIDRO.acento}66` }} />
            </div>
          );
        })}
      </AbsoluteFill>

      <AbsoluteFill style={{ background: VIDRO.bg, opacity: 0.74 * k }} />

      <div style={{ position: "absolute", left: 960 - 400, top: 440 - 400, width: 800, height: 800, borderRadius: "50%",
        background: `radial-gradient(closest-side, ${VIDRO.acento}, transparent 72%)`,
        opacity: Number(play.opacity) * (0.3 + 0.14 * respira) }} />
      <div style={{ position: "absolute", left: 960 - 210, top: 440 - 210, width: 420, height: 420, transform: play.transform }}>
        <Vidro raio={210} densidade={0.5} brilho={interpolate(f - p.fSuaVez, [4, 36], [0, 1], { ...clamp, easing: DESLIZE }) % 1}
               style={{ opacity: Number(play.opacity), height: 420 }}>
          <svg viewBox="-210 -210 420 420" width={420} height={420} style={{ display: "block" }}>
            <circle r={196 - 6 * respira} fill="none" stroke={VIDRO.acento} strokeWidth={5} opacity={0.5 + 0.4 * respira} />
            <path d="M -56 -104 L 118 0 L -56 104 Z" fill={VIDRO.acento} stroke={VIDRO.acento} strokeWidth={26} strokeLinejoin="round"
                  style={{ filter: `drop-shadow(0 0 ${26 + 20 * respira}px ${VIDRO.acento})` }} />
          </svg>
        </Vidro>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 690, textAlign: "center", fontFamily: SANS, fontWeight: 800,
        fontSize: 150, letterSpacing: -5, color: VIDRO.tinta, textShadow: `0 0 50px ${VIDRO.acento}77, 0 6px 30px #000C`, ...rot }}>
        {p.rotuloFinal}
      </div>
    </AbsoluteFill>
  );
};

export const MotionRecapSuaVez: React.FC<RecapSuaVezProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

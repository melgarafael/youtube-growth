import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO } from "./vidro";
import { Agente, BOCA, CEREBRO, OndasEntrando, OUVIDO, ondaSaindo, Parte } from "./agenteDeVoz";

export const anatomiaDoAgenteSchema = z.object({ durF: z.number() });
export type AnatomiaDoAgenteProps = z.infer<typeof anatomiaDoAgenteSchema>;
export const anatomiaDoAgenteDefaults: AnatomiaDoAgenteProps = { durF: 440 };

const F_INSTRUCAO = 101, F_CEREBRO = 128, F_BOCA = 195, F_VOZ = 228, F_OUVIDO = 318, F_TRANSCRITOR = 362;

const S = 1.5, TX = 264, TY = 30;
const tela = ([x, y]: [number, number]): [number, number] => [TX + x * S, TY + y * S];

const sobe = (f: number, at: number, d = 14) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });

const aceso = (f: number, de: number, ate: number) => sobe(f, de - 4, 12) * (1 - sobe(f, ate - 4, 14));

const rotulo: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, fontSize: 58, letterSpacing: -1.2,
  whiteSpace: "nowrap", textShadow: "0 4px 18px #000C" };

const Conteudo: React.FC<AnatomiaDoAgenteProps> = ({ durF }) => {
  const f = useCurrentFrame();
  const fim = durF + 10;
  const cabeca = deslize(f, { entra: -8, de: "esq", dist: 110 });

  const abre = 170 * (1 - interpolate(f, [F_BOCA - 26, F_BOCA + 2], [0, 1], { ...clamp, easing: PASSEIO }));

  const cer: Parte = { vis: sobe(f, F_INSTRUCAO - 4), aceso: Math.max(0.35 * sobe(f, F_INSTRUCAO - 4) * (1 - sobe(f, F_CEREBRO - 4)), aceso(f, F_CEREBRO, F_BOCA)) };
  const boc: Parte = { vis: sobe(f, F_BOCA - 4), aceso: aceso(f, F_BOCA, F_OUVIDO) };
  const ouv: Parte = { vis: sobe(f, F_OUVIDO - 4), aceso: aceso(f, F_OUVIDO, fim) };

  const amp = 26 * sobe(f, F_BOCA, 16) + 22 * sobe(f, F_VOZ - 2, 16);
  const corOnda = interpolateColors(boc.aceso, [0, 1], [VIDRO.apagado, VIDRO.acento]);

  const transc = sobe(f, F_TRANSCRITOR - 4, 16);

  const lab = (at: number, ac: number, de: "esq" | "dir" | "baixo") => {
    const d = deslize(f, { entra: at - 4, de, dist: 50 });
    return { ...d, opacity: Number(d.opacity) * (0.55 + 0.45 * ac), color: interpolateColors(ac, [0, 1], [VIDRO.tinta, VIDRO.acento]) };
  };
  const [cx, cy] = tela(CEREBRO);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="anatomia" />
      <div style={{ position: "absolute", inset: 0, transform: `${cabeca.transform} translateX(${abre + Math.sin(f / 70) * 6}px)` }}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(${TX} ${TY}) scale(${S})`}>
            <OndasEntrando f={f} forca={ouv.vis * (0.55 + 0.45 * ouv.aceso)} traco={3 / S} />
            {boc.vis > 0 ? (
              <polyline points={ondaSaindo(f, { x0: BOCA[0] + 45, x1: 905, y: BOCA[1], amp })} fill="none" stroke={corOnda}
                        strokeWidth={3.4 / S} strokeLinejoin="round" opacity={boc.vis * (0.55 + 0.45 * boc.aceso)}
                        style={{ filter: boc.aceso > 0.02 ? `drop-shadow(0 0 ${10 * boc.aceso}px ${VIDRO.acento})` : undefined }} />
            ) : null}
            <Agente f={f} id="anat" escala={S} contorno={Number(cabeca.opacity)} cerebro={cer} boca={boc} ouvido={ouv} pensa={cer.aceso} />
            {transc > 0 ? (
              <g opacity={transc}>
                <path d={`M ${OUVIDO[0] + 6} ${OUVIDO[1] - 34} C ${OUVIDO[0] + 10} 300, ${CEREBRO[0] - 6} 320, ${CEREBRO[0]} 292`}
                      fill="none" stroke={VIDRO.acento} strokeWidth={2.6 / S} strokeDasharray={`${6 / S} ${8 / S}`} opacity={0.7} />
                {[0, 1].map((i) => {
                  const t = (f * 0.03 + i / 2) % 1;
                  const y = OUVIDO[1] - 34 + (292 - (OUVIDO[1] - 34)) * t;
                  return <circle key={i} cx={OUVIDO[0] + 6 + (CEREBRO[0] - OUVIDO[0]) * t} cy={y} r={5 / S} fill={VIDRO.acento} opacity={Math.sin(Math.PI * t)} />;
                })}
              </g>
            ) : null}
          </g>
          <path d={`M 470 ${cy - 70} L ${cx - 150} ${cy - 20}`} stroke={cer.aceso > 0.5 ? VIDRO.acento : VIDRO.apagado} strokeWidth={2.5}
                opacity={sobe(f, F_CEREBRO - 4) * (0.55 + 0.45 * cer.aceso)} />
        </svg>
        <div style={{ ...rotulo, right: 1920 - 455, top: cy - 112, ...lab(F_CEREBRO, cer.aceso, "esq") }}>cérebro</div>
        <div style={{ ...rotulo, left: 1240, top: 760, ...lab(F_BOCA, boc.aceso, "dir") }}>boca</div>
        <div style={{ ...rotulo, left: 300, top: 830, ...lab(F_OUVIDO, ouv.aceso, "baixo") }}>ouvido</div>
      </div>
    </AbsoluteFill>
  );
};

export const MotionAnatomiaDoAgente: React.FC<AnatomiaDoAgenteProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

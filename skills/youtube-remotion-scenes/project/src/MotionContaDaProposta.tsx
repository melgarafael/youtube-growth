import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, PISO, Scrim, SNAP, SUCK, useImpact } from "./fx";
import { Glifo } from "./glifosV2";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const contaDaPropostaSchema = z.object({
  pecaFrames: z.array(z.number()),
  pecaRotulos: z.array(z.string()),
  pecaGlifos: z.array(z.string()),
  silhuetas: z.number(),
  replicaFrames: z.array(z.number()),
  compactaFrame: z.number(),
  fatias: z.number(),
  fatiaFrame: z.number(),
  impactFrame: z.number(),
  durF: z.number(),
  corPrimaria: z.string(),
  corSinal: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof contaDaPropostaSchema>;

const VW = 900;
const VH = 420;
const COLS = 10;
const PASSO_X = 48;
const PASSO_Y = 52;
const GRADE_CX = VW / 2;
const GRADE_CY = 176;
const BLOCO = { w: 250, h: 108, cx: VW / 2, cy: 176 };
const FATIA_W = 34;
const FATIA_GAP = 12;
const FATIA_H = 78;
const LEQUE_Y = 344;

export const MotionContaDaProposta: React.FC<Props> = ({
  pecaFrames, pecaRotulos, pecaGlifos, silhuetas, replicaFrames, compactaFrame, fatias, fatiaFrame,
  impactFrame, durF, corPrimaria, corSinal,
  transparent, anchor, padTop, padLeft, scrim, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: transparent ? 1.4 : 2.8, pulse: 0,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(8, durF - SAIDA);
  const op = interpolate(frame, [0, 6, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const N = Math.max(1, Math.round(silhuetas));
  const F = Math.max(2, Math.round(fatias));
  const fGrade = Number.isFinite(pecaFrames[0]) ? pecaFrames[0] : 12;
  const fRep0 = Number.isFinite(replicaFrames[0]) ? replicaFrames[0] : (pecaFrames[1] ?? 132);
  const fRep1 = Number.isFinite(replicaFrames[1]) ? replicaFrames[1] : fRep0 + 30;
  const fComp = Number.isFinite(compactaFrame) ? compactaFrame : (pecaFrames[2] ?? 168);
  const fFatia = Number.isFinite(fatiaFrame) ? fatiaFrame : (pecaFrames[3] ?? 192);

  const linhas = Math.ceil(N / COLS);
  const pos = (i: number) => ({
    x: GRADE_CX - ((COLS - 1) * PASSO_X) / 2 + (i % COLS) * PASSO_X,
    y: GRADE_CY - ((linhas - 1) * PASSO_Y) / 2 + Math.floor(i / COLS) * PASSO_Y,
  });

  const CASCATA = 62;
  const acesa = (i: number) =>
    interpolate(frame - fGrade - (i * CASCATA) / N, [0, 9], [0, 1], { ...clamp, easing: OUT });

  const etiqueta = (i: number) =>
    interpolate(frame - fRep0 - ((fRep1 - fRep0) * i) / N, [0, 8], [0, 1], { ...clamp, easing: OUT });

  const suga = interpolate(frame - fComp, [0, 14], [0, 1], { ...clamp, easing: SUCK });
  const bloco = interpolate(frame - fComp - 6, [0, 10], [0, 1], { ...clamp, easing: SNAP });
  const gradeOp = interpolate(frame - fComp, [0, 18], [1, 0.18], clamp);

  const parte = interpolate(frame - fFatia, [0, 20], [0, 1], { ...clamp, easing: SNAP });
  const fatiaW = BLOCO.w / F;
  const leque = F * (FATIA_W + FATIA_GAP) - FATIA_GAP;

  const S = escala;
  const fVal = Math.max(32, Math.ceil(PISO / Math.max(0.2, S)) + 6);
  const scrimRx = Math.min(50, (((VW * S) / 2 / 1920) / 0.38) * 100);
  const scrimRy = Math.min(72, (((VH * S) / 2 / 1080) / 0.38) * 100);
  const rot = (i: number) => pecaRotulos[i] ?? "";
  const gl = (i: number, padrao: string) => (pecaGlifos[i] === undefined ? padrao : pecaGlifos[i] || padrao);

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        overflow: "hidden",
        justifyContent: atTop ? "flex-start" : "center",
        alignItems: atTop ? "flex-start" : "center",
        paddingTop: atTop ? padTop : 0,
        paddingLeft: atTop ? padLeft : 0,
      }}
    >
      {scrim > 0 ? (
        <Scrim
          cx={atTop ? ((padLeft + (VW * S) / 2) / 1920) * 100 : 50}
          cy={atTop ? ((padTop + (VH * S) / 2) / 1080) * 100 : 50}
          rx={scrimRx} ry={scrimRy} intensity={scrim * op}
        />
      ) : null}

      <div
        style={{
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${S})`,
          transformOrigin: atTop ? "top left" : "center",
          opacity: op,
          fontFamily: SANS,
        }}
      >
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ display: "block", overflow: "visible" }}>
          <defs>
            <GlowDefs id="cdpGlow" std={4} />
            <GlowDefs id="cdpForte" std={9} />
          </defs>

          {(() => {
            const b = interpolate(frame, [0, 8], [0, 1], clamp);
            const w = COLS * PASSO_X + 22;
            const h = linhas * PASSO_Y + 18;
            return (
              <g opacity={b * gradeOp * 0.55}>
                {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map((c, i) => (
                  <path key={`m${i}`}
                    d={`M ${GRADE_CX + (c[0] * w) / 2 - c[0] * 30} ${GRADE_CY + (c[1] * h) / 2} H ${GRADE_CX + (c[0] * w) / 2} V ${GRADE_CY + (c[1] * h) / 2 - c[1] * 26}`}
                    fill="none" stroke="#4A566A" strokeWidth={2.6} strokeLinecap="round" />
                ))}
              </g>
            );
          })()}

          <g opacity={gradeOp}>
            {Array.from({ length: N }, (_, i) => {
              const a = acesa(i);
              if (a <= 0.01) return null;
              const p = pos(i);

              const x = p.x + (BLOCO.cx - p.x) * suga;
              const y = p.y + (BLOCO.cy - p.y) * suga;
              const e = etiqueta(i);
              return (
                <g key={`s${i}`} opacity={a * (1 - suga)}>
                  <Glifo nome={gl(0, "silhueta")} cor={corPrimaria} tam={34 * (1 - suga * 0.5)}
                    x={x} y={y} peso={2.1} opacidade={0.55 + a * 0.45} />
                  {e > 0.01 && (
                    <g opacity={e}>
                      <Glifo nome={gl(1, "etiquetaPreco")} cor={corSinal}
                        tam={22 * (1 - suga * 0.4)} x={x + 15} y={y - 15} peso={2.6} />
                    </g>
                  )}
                </g>
              );
            })}
          </g>

          {rot(1) && frame >= fRep0 ? (() => {
            const p = pos(0);
            const o = interpolate(frame, [fRep0, fRep0 + 8, fComp, fComp + 10], [0, 1, 1, 0], clamp);
            return (
              <text x={p.x - 6} y={p.y - 40} textAnchor="start" fontFamily={SANS} fontWeight={800}
                fontSize={fVal} fill={corSinal} stroke="#000" strokeWidth={7} paintOrder="stroke"
                opacity={o}>
                {rot(1)}
              </text>
            );
          })() : null}

          {bloco > 0.01 && parte < 0.02 && (
            <g filter="url(#cdpForte)">
              <rect
                x={BLOCO.cx - (BLOCO.w * bloco) / 2} y={BLOCO.cy - (BLOCO.h * bloco) / 2}
                width={BLOCO.w * bloco} height={BLOCO.h * bloco} rx={8}
                fill="none" stroke={corSinal} strokeWidth={5} />
              {Array.from({ length: 7 }, (_, i) => (
                <path key={`hx${i}`}
                  d={`M ${BLOCO.cx - BLOCO.w / 2 + 16 + i * 34} ${BLOCO.cy + BLOCO.h / 2 - 8} l 24 ${-BLOCO.h + 16}`}
                  stroke={corSinal} strokeWidth={2.4} opacity={0.4 * bloco} />
              ))}
            </g>
          )}

          {parte > 0.01 && (
            <g>
              {Array.from({ length: F }, (_, i) => {
                const x0 = BLOCO.cx - BLOCO.w / 2 + i * fatiaW;
                const alvoX = BLOCO.cx - leque / 2 + i * (FATIA_W + FATIA_GAP);
                const t = interpolate(frame - fFatia - i * 0.8, [0, 16], [0, 1], { ...clamp, easing: SNAP });
                const x = x0 + (alvoX - x0) * t;
                const y = BLOCO.cy + (LEQUE_Y - BLOCO.cy) * t;
                const w = fatiaW + (FATIA_W - fatiaW) * t;
                const h = BLOCO.h + (FATIA_H - BLOCO.h) * t;
                const pulso = interpolate(frame - fFatia - i * 0.8 - 8, [0, 6, 14], [0, 1, 0], clamp);
                return (
                  <g key={`f${i}`}>
                    <rect x={x} y={y - h / 2} width={w} height={h} rx={4}
                      fill="none" stroke={corSinal} strokeWidth={3.4 + pulso * 2.6}
                      opacity={0.75 + pulso * 0.25} />
                    <circle cx={x + w / 2} cy={y} r={3.4 + pulso * 4} fill={corSinal} opacity={0.5 + pulso * 0.5} />
                  </g>
                );
              })}
            </g>
          )}

          {rot(2) && bloco > 0.05 ? (
            <text x={BLOCO.cx} y={BLOCO.cy - BLOCO.h / 2 - 22} textAnchor="middle" fontFamily={SANS}
              fontWeight={800} fontSize={fVal + 6} fill={corSinal}
              stroke="#000" strokeWidth={8} paintOrder="stroke"
              opacity={interpolate(frame - fComp - 4, [0, 8], [0, 1], clamp) * interpolate(frame - fFatia, [0, 14], [1, 0], clamp)}>
              {rot(2)}
            </text>
          ) : null}
        </svg>
      </div>

      <Flash opacity={flash * 0.4} color={corSinal} at={atTop ? "72% 34%" : "50% 44%"} />
    </AbsoluteFill>
  );
};

export const contaDaPropostaDefaults: Props = {
  pecaFrames: [12, 132, 168, 192],
  pecaRotulos: ["", "R$ 800", "R$ 40 MIL", ""],
  pecaGlifos: ["silhueta", "etiquetaPreco", "", ""],
  silhuetas: 50,
  replicaFrames: [132, 162],
  compactaFrame: 168,
  fatias: 12,
  fatiaFrame: 192,
  impactFrame: 180,
  durF: 234,
  corPrimaria: KIN.gold,
  corSinal: KIN.green,
  transparent: true,
  anchor: "top",
  padTop: 172,
  padLeft: 1000,
  scrim: 0.85,
  escala: 0.95,
};

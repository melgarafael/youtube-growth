import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Avatar, GEO, MORTO, NoIa, Rotulo, gradeAvatares } from "./avatarHumanoXIa";

export const planoDesmoronaSchema = z.object({
  durF: z.number().default(90),

  impactFrame: z.number().default(41),

  crackFrame: z.number().default(12),
  transparent: z.boolean().default(true),
  zx: z.number().default(1700),
  zy: z.number().default(0),
  zw: z.number().default(216),
  zh: z.number().default(470),
  scrimOp: z.number().default(0.92),

  fadeOutF: z.number().default(6),

  entradaF: z.number().default(8),

  rotulo: z.string().default(""),
});
export type PlanoDesmoronaProps = z.infer<typeof planoDesmoronaSchema>;
export const planoDesmoronaDefaults: PlanoDesmoronaProps = planoDesmoronaSchema.parse({});

const FRAGS = 7;
const COLS = 6;
const ROWS = 3;
const PASSO_X = 26;
const PASSO_Y = 22;

function queda(fLocal: number, dist: number) {
  if (fLocal <= 0) return { y: 0, v: 0 };
  const QF = 14;
  if (fLocal < QF) {
    const t = fLocal / QF;
    return { y: dist * t * t, v: (2 * dist * t) / QF };
  }
  const b = fLocal - QF;

  if (b < 6) {
    const u = b / 6;
    return { y: dist - dist * 0.16 * 4 * u * (1 - u), v: dist * 0.16 * (1 - 2 * u) * 0.66 };
  }
  if (b < 10) {
    const u = (b - 6) / 4;
    return { y: dist - dist * 0.06 * 4 * u * (1 - u), v: dist * 0.06 * (1 - 2 * u) * 0.6 };
  }
  return { y: dist, v: 0 };
}

export const MotionPlanoDesmorona: React.FC<PlanoDesmoronaProps> = ({
  durF,
  impactFrame,
  crackFrame,
  transparent,
  zx,
  zy,
  zw,
  zh,
  scrimOp,
  fadeOutF,
  entradaF,
  rotulo,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 4], [0, 1], clamp);
  const fadeOut = interpolate(frame, [durF - fadeOutF, durF - 1], [1, 0], clamp);
  const fade = fadeIn * fadeOut;
  const entra = interpolate(frame, [0, entradaF], [0, 1], { ...clamp, easing: SUCK });
  const subida = (1 - entra) * 90;

  const imp = useImpact(frame, fps, impactFrame, { shake: 3, flashDur: 5, pulse: 0.14 });

  const flashTrinca = interpolate(frame - crackFrame, [0, 1, 4], [0, 0.5, 0], clamp);

  const PW = 160;
  const px0 = zx + (zw - PW) / 2;
  const PT = zy + 70;
  const PH = 76;
  const cxZ = zx + zw / 2;
  const FY = zy + 408;
  const celulas = gradeAvatares(COLS, ROWS, px0 + 17, PT + 17, PASSO_X, PASSO_Y);

  const rasgo = interpolate(frame, [crackFrame, crackFrame + 3], [0, 1], { ...clamp, easing: SUCK });
  const trincaY = PT + PH / 2;

  const noY0 = PT - 22;
  const noRest = FY - 24;
  const noQuedaU = interpolate(frame, [impactFrame - 11, impactFrame], [0, 1], clamp);
  const noY = noY0 + (noRest - noY0) * noQuedaU * noQuedaU;
  const noRot = interpolate(frame, [impactFrame - 3, impactFrame + 2], [0, 14], { ...clamp, easing: SUCK });
  const respiro = frame / 34;

  const poeira = Array.from({ length: 9 }, (_, i) => {
    const u = interpolate(frame - impactFrame - (i % 3), [0, 16], [0, 1], clamp);
    const a = -Math.PI * 0.9 + (i / 8) * Math.PI * 0.8;
    const d = u * (22 + (i % 4) * 8);
    return { x: cxZ + Math.cos(a) * d, y: noRest + Math.sin(a) * d + u * u * 26, op: (1 - u) * u * 3 };
  });

  const frags = Array.from({ length: FRAGS }, (_, i) => {
    const fLocal = frame - (crackFrame + 1 + i);
    const dist = FY - (PT + PH) + (i % 3) * 8;
    const q = queda(fLocal, dist);
    return {
      i,
      q,
      deriva: fLocal <= 0 ? 0 : ((i - 3) / 3) * Math.min(5, q.y * 0.04),
      rot: fLocal <= 0 ? 0 : (i % 2 ? 1 : -1) * Math.min(9, q.y * 0.05),

      blur: Math.min(0.5, q.v * 0.03),
      fcx: px0 + (i * PW) / FRAGS + PW / FRAGS / 2,
      fcy: PT + PH / 2,
    };
  });

  const quedaMin = Math.min(...frags.map((f) => f.q.y));
  const quedaMax = Math.max(...frags.map((f) => f.q.y));

  const topoVivo = Math.min(noY - 30, PT + quedaMin) + subida;
  const baseViva = Math.max(PT + PH + quedaMax, noY + 30) + subida;

  const scrimY = Math.max(zy, topoVivo - 34);
  const scrimH = Math.min(zh - (scrimY - zy), baseViva + 64 - scrimY);

  const brasa = interpolate(frame, [55, 61, 66, 69], [0, 0.55, 0.4, 0], clamp);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={zx}
        y={scrimY}
        w={zw}
        h={scrimH}
        fadeL={24}
        fadeR={16}
        fadeT={Math.max(10, topoVivo - scrimY)}
        fadeB={Math.max(10, scrimY + scrimH - baseViva)}
        op={scrimOp * fade * interpolate(frame, [0, 4], [0, 1], clamp)}
      />
      <AbsoluteFill>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <clipPath id="pd-zona">
              <rect x={zx + 2} y={zy} width={zw - 4} height={zh} />
            </clipPath>
            {Array.from({ length: FRAGS }, (_, i) => (
              <clipPath key={i} id={`pd-frag-${i}`}>
                <rect x={px0 + (i * PW) / FRAGS} y={PT - 6} width={PW / FRAGS + 0.6} height={PH + 12} />
              </clipPath>
            ))}
          </defs>

          <g clipPath="url(#pd-zona)">
          <g opacity={fade} transform={`translate(${imp.shakeX.toFixed(2)} ${(subida + imp.shakeY).toFixed(2)})`}>
            {frags.map(({ i, q, deriva, rot, blur, fcx, fcy }) => {
              return (
                <g
                  key={i}
                  clipPath={`url(#pd-frag-${i})`}
                  transform={
                    `translate(${deriva.toFixed(2)} ${q.y.toFixed(2)}) ` +
                    `translate(${fcx.toFixed(2)} ${fcy.toFixed(2)}) rotate(${rot.toFixed(2)}) ` +
                    `scale(1 ${(1 + blur).toFixed(3)}) translate(${(-fcx).toFixed(2)} ${(-fcy).toFixed(2)})`
                  }
                >
                  <rect
                    x={px0}
                    y={PT}
                    width={PW}
                    height={PH}
                    fill={MORTO}
                    fillOpacity={0.1}
                    stroke={MORTO}
                    strokeWidth={2}
                  />
                  {celulas.map((c) => (
                    <Avatar
                      key={c.i}
                      x={c.x}
                      y={c.y}
                      tam={GEO.grade.tam - 2}
                      estado="morto"
                      t={interpolate(frame, [c.col, c.col + 6], [0, 1], clamp)}
                      op={1.8}
                    />
                  ))}
                </g>
              );
            })}

            {rasgo > 0.01 && frame < crackFrame + 22 && (
              <g
                stroke={KIN.red}
                strokeWidth={2.4}
                strokeLinecap="round"
                opacity={interpolate(frame, [crackFrame, crackFrame + 2, crackFrame + 16, crackFrame + 22], [0, 1, 0.8, 0], clamp)}
              >
                <path d={`M ${cxZ} ${trincaY} L ${(cxZ - (PW / 2) * rasgo).toFixed(2)} ${trincaY - 5}`} />
                <path d={`M ${cxZ} ${trincaY} L ${(cxZ + (PW / 2) * rasgo).toFixed(2)} ${trincaY + 4}`} />
              </g>
            )}

            <g transform={`translate(${cxZ} ${noY.toFixed(2)}) rotate(${noRot.toFixed(2)}) translate(${-cxZ} ${-noY.toFixed(2)})`}>
              <NoIa
                x={cxZ}
                y={noY}
                r={GEO.no.r}
                estado="acesa"
                t={interpolate(frame, [0, 7], [0, 1], clamp)}
                bracoT={interpolate(frame, [4, 10], [0, 0.55], clamp)}
                pulso={imp.pulse}
                respiro={respiro}
              />
            </g>

            <g fill={MORTO}>
              {poeira.map((p, i) =>
                p.op <= 0.02 ? null : <circle key={i} cx={p.x} cy={p.y} r={2.2} opacity={Math.min(0.7, p.op)} />,
              )}
            </g>

            {brasa > 0.01 && (
              <path
                d={`M ${cxZ - 62} ${FY - 2} L ${cxZ + 62} ${FY + 2}`}
                stroke={KIN.red}
                strokeWidth={2}
                strokeLinecap="round"
                opacity={brasa}
              />
            )}

            <Rotulo x={cxZ} y={FY + 34} texto={rotulo} cor={KIN.ink} corpo={28} op={fade} />
          </g>
          </g>
        </svg>
      </AbsoluteFill>

      <div
        style={{
          position: "absolute",
          left: zx,
          top: zy,
          width: zw,
          height: zh,
          pointerEvents: "none",
          mixBlendMode: "screen",
          background: `radial-gradient(60% 34% at 50% 30%, ${KIN.red}, transparent 70%)`,
          opacity: flashTrinca * fade * 0.55,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: zx,
          top: zy,
          width: zw,
          height: zh,
          pointerEvents: "none",
          mixBlendMode: "screen",
          background: `radial-gradient(56% 26% at 50% 88%, ${KIN.cyan}, transparent 70%)`,
          opacity: imp.flash * fade * 0.5,
        }}
      />
    </AbsoluteFill>
  );
};

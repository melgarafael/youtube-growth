import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, OUT, SNAP, SUCK, clamp, useImpact } from "./fx";
import { Aba, Berco, Bico, Nucleo, TC, TerminalDefs, Trilho, glowUrl } from "./terminalCodex";

const CLIP = "fv-ilha";
const BLUR = "fv-blur";

export const feixeViraSchema = z.object({
  durF: z.number().default(61),

  impactFrame: z.number().default(12),

  acendeF: z.number().default(38),

  giroDurF: z.number().default(12),

  trilhoF: z.number().default(41),

  trilhoDurF: z.number().default(10),

  recolheF: z.number().default(51),
  recolheDurF: z.number().default(6),

  zonaX: z.number().default(1600),
  zonaY: z.number().default(16),
  zonaW: z.number().default(300),
  zonaH: z.number().default(376),

  scrimOp: z.number().default(TC.berco.op),

  fadeOutF: z.number().default(0),
  transparent: z.boolean().default(true),

  nucleoX: z.number().default(1750),
  nucleoY: z.number().default(126),

  subidaPx: z.number().default(40),

  pontaX: z.number().default(1660),
  pontaY: z.number().default(330),

  trilhoX1: z.number().default(1840),

  angIni: z.number().default(135),
  angFim: z.number().default(315),

  rotulo: z.string().default(""),
});
export type FeixeViraProps = z.infer<typeof feixeViraSchema>;
export const feixeViraDefaults: FeixeViraProps = feixeViraSchema.parse({});

export const MotionFeixeVira: React.FC<FeixeViraProps> = ({
  durF, impactFrame, acendeF, giroDurF, trilhoF, trilhoDurF, recolheF, recolheDurF,
  zonaX, zonaY, zonaW, zonaH, scrimOp, fadeOutF, nucleoX, nucleoY, subidaPx,
  pontaX, pontaY, trilhoX1, angIni, angFim, rotulo,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, acendeF, { shake: 3.0, flashDur: 8, pulse: 0.1 });

  const fade = fadeOutF > 0
    ? interpolate(frame, [durF - fadeOutF, durF - 1], [1, 0], clamp)
    : 1;

  const bercoP = interpolate(frame, [0, 5], [0, 1], { ...clamp, easing: SUCK });

  const nucP = interpolate(frame, [4, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const recP = interpolate(frame, [recolheF, recolheF + recolheDurF], [0, 1], { ...clamp, easing: SUCK });
  const nucY = nucleoY - subidaPx * recP;

  const giroP = interpolate(frame, [impactFrame, impactFrame + giroDurF], [0, 1], { ...clamp, easing: SUCK });
  const ricoGiro = interpolate(frame, [impactFrame + giroDurF, impactFrame + giroDurF + 2],
    [10, 0], { ...clamp, easing: SNAP });
  const ang = angIni + (angFim - angIni) * giroP + ricoGiro;

  const comp = 46;
  const rad = (angFim * Math.PI) / 180;
  const pivoFimX = pontaX - comp * Math.cos(rad);
  const pivoFimY = pontaY - comp * Math.sin(rad);
  const viajaP = interpolate(frame, [impactFrame, acendeF], [0, 1], { ...clamp, easing: SUCK });

  const aRad = (ang * Math.PI) / 180;
  const bicoX0 = nucleoX + 44 * Math.cos(aRad);
  const bicoY0 = nucY + 44 * Math.sin(aRad);
  const bicoX = bicoX0 + (pivoFimX - bicoX0) * viajaP;
  const bicoY = bicoY0 + (pivoFimY - bicoY0) * viajaP;

  const vel = Math.max(0, Math.min(1, 1 - Math.abs(giroP * 2 - 1)));
  const blur = vel * 5;
  const fagulhas = interpolate(frame, [impactFrame, impactFrame + giroDurF], [1, 0], clamp);
  const desenha = interpolate(frame, [acendeF - 4, acendeF], [0, 1], clamp);
  const bicoOp = interpolate(frame, [impactFrame - 1, impactFrame, recolheF, recolheF + recolheDurF],
    [0, 1, 1, 0], clamp);

  const trP = interpolate(frame, [trilhoF, trilhoF + trilhoDurF], [0, 1], { ...clamp, easing: OUT });
  const over = interpolate(frame, [trilhoF + trilhoDurF - 2, trilhoF + trilhoDurF, trilhoF + trilhoDurF + 4],
    [1, 1.03, 1], { ...clamp, easing: SNAP });
  const pulso = frame >= trilhoF + trilhoDurF && frame <= trilhoF + trilhoDurF + 8
    ? interpolate(frame, [trilhoF + trilhoDurF, trilhoF + trilhoDurF + 8], [0, 1], clamp)
    : -1;

  const flashOp = imp.flash * (0.38 / 0.42) * fade;
  const shakeOn = frame >= acendeF && frame < acendeF + 5;
  const sx = shakeOn ? imp.shakeX : 0;
  const sy = shakeOn ? imp.shakeY : 0;
  const escala = 1 + imp.pulse;

  const rico = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    const p = interpolate(frame, [acendeF + (i % 3), acendeF + 12 + (i % 3)], [0, 1], clamp);
    return {
      x: pontaX + Math.cos(a) * 34 * p,
      y: pontaY + Math.sin(a) * 34 * p - 14 * p,
      op: interpolate(p, [0, 0.18, 1], [0, 0.9, 0], clamp),
      r: 3.4 * (1 - 0.7 * p),
      c: i % 2 ? KIN.gold : KIN.cyan,
    };
  });

  if (fade <= 0.005) return null;

  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <clipPath id={CLIP}>
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} rx={TC.berco.r} />
          </clipPath>
          <filter id={BLUR} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={blur} />
          </filter>
        </defs>
        <TerminalDefs />

        <g clipPath={`url(#${CLIP})`}>
          <g transform={`translate(${sx} ${sy})`}>
            <Berco x={zonaX} y={zonaY} w={zonaW} h={zonaH} p={bercoP} op={scrimOp * fade} />

            {trP > 0.001 && (
              <Trilho x0={pontaX} x1={pontaX + (trilhoX1 - pontaX) * over} y={pontaY}
                      p={trP} pulso={pulso} op={fade} />
            )}

            {bicoOp > 0.005 && (
              <g filter={blur > 0.35 ? `url(#${BLUR})` : undefined}>
                <Bico x={bicoX} y={bicoY} ang={ang} comp={comp}
                      fagulhas={fagulhas} desenha={desenha} op={bicoOp * fade} />
              </g>
            )}

            <Nucleo x={nucleoX} y={nucY} d={TC.nucleo.d} estado="respira" p={nucP}
                    escala={escala} giro={frame * 0.012} op={fade} />

            {rico.map((p, i) =>
              p.op <= 0.01 ? null : (
                <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={p.c}
                        opacity={p.op * fade} filter={glowUrl} />
              ),
            )}

            <Aba x={zonaX + 24} y={zonaY + zonaH - 26} texto={rotulo} corpo={30}
                 op={fade} p={nucP} />
          </g>
        </g>
      </svg>

      {flashOp > 0.004 && (
        <div
          style={{
            position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
            borderRadius: TC.berco.r,
            background: `radial-gradient(58% 44% at ${(((pontaX - zonaX) / zonaW) * 100).toFixed(1)}% ${(((pontaY - zonaY) / zonaH) * 100).toFixed(1)}%, ${KIN.gold}, transparent 68%)`,
            opacity: flashOp,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

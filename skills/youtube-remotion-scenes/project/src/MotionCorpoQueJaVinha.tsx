import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { CS, Chassi, Fantasmas, Pose, paraTela } from "./chassiSoVendas";

export const motionCorpoQueJaVinhaSchema = z.object({
  durF: z.number().default(111),

  impactFrame: z.number().default(12),

  picoFrame: z.number().default(83),

  fantasmasFrame: z.number().default(20),

  pulsoFrame: z.number().default(45),

  respiroFrame: z.number().default(98),
  transparent: z.boolean().default(true),
  x: z.number().default(1600),
  y: z.number().default(16),
  w: z.number().default(300),
  h: z.number().default(376),
  scrimOp: z.number().default(0.88),
  fadeInF: z.number().default(0),
  fadeOutF: z.number().default(0),
  nFantasmas: z.number().default(5),
  passo: z.number().default(10),
});
export const motionCorpoQueJaVinhaDefaults = motionCorpoQueJaVinhaSchema.parse({});
export type CorpoProps = z.infer<typeof motionCorpoQueJaVinhaSchema>;

export const poseComFantasmas = (
  r: { x: number; y: number; w: number; h: number },
  n: number,
  passo: number,
  folga = 20,
): Pose => {
  const K = 1.18;
  const desl = passo * n;
  const cw = r.w - 2 * folga;
  const chh = r.h - 2 * folga;
  const escala = Math.min(cw / (CS.w * K + desl), chh / (CS.h * K + desl));
  const uw = CS.w * K * escala + desl * escala;
  const uh = CS.h * K * escala + desl * escala;
  const left = r.x + folga + (cw - uw) / 2;
  const top = r.y + folga + (chh - uh) / 2;
  return {
    cx: left + (CS.w / 2) * K * escala,
    cy: top + (CS.h / 2) * K * escala,
    escala,
    rot: 0,
  };
};

const bump = (frame: number, f0: number, dur: number) =>
  interpolate(frame - f0, [0, dur / 2, dur], [0, 1, 0], clamp);

export const MotionCorpoQueJaVinha: React.FC<CorpoProps> = ({
  durF,
  impactFrame,
  picoFrame,
  fantasmasFrame,
  pulsoFrame,
  respiroFrame,
  x,
  y,
  w,
  h,
  scrimOp,
  fadeInF,
  fadeOutF,
  nFantasmas,
  passo,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = Math.max(1, Math.round(nFantasmas));

  const fadeIn = fadeInF > 0 ? interpolate(frame, [0, fadeInF], [0, 1], clamp) : 1;
  const fadeOut = fadeOutF > 0 ? interpolate(frame, [durF - fadeOutF, durF], [1, 0], clamp) : 1;
  const fade = fadeIn * fadeOut;

  const pose = poseComFantasmas({ x, y, w, h }, n, passo);

  const nasce = interpolate(frame, [2, impactFrame], [0, 1], { ...clamp, easing: SNAP });

  const absDur = 3;
  const absStart = (i: number) => picoFrame - absDur - i * 2.5;
  const vida = Array.from({ length: n }, (_, i) => {
    const nasceF = fantasmasFrame + i * 3;
    const v = interpolate(frame, [nasceF, nasceF + 9], [0, 1], { ...clamp, easing: SUCK });
    const morre = interpolate(frame, [absStart(i), absStart(i) + absDur], [1, 0], {
      ...clamp,
      easing: SUCK,
    });

    const pisca = 1 + 0.9 * bump(frame, pulsoFrame + (n - 1 - i) * 2, 6);
    return Math.min(1.6, v * morre * pisca);
  });

  const absorvidas = vida.reduce((a, v, i) => a + (frame >= absStart(i) + absDur ? 1 : 0), 0);
  const telaPx = 2.5 + 0.1 * absorvidas;

  const imp = useImpact(frame, fps, picoFrame, { shake: 2, pulse: 0.16, flashDur: 9 });

  const respExtra = 0.03 * bump(frame, respiroFrame, 6);
  const pulse = imp.pulse + respExtra;

  const tp = interpolate(frame, [pulsoFrame, pulsoFrame + 14], [0, 1], { ...clamp, easing: SUCK });
  const pulsoOn = frame >= pulsoFrame && frame <= pulsoFrame + 16;
  const c = CS.carc;
  const pTopo = paraTela(pose, { x: c.x, y: c.y });
  const pBase = paraTela(pose, { x: c.x + c.w, y: c.y + c.h });
  const pulsoY = pBase.y + (pTopo.y - pBase.y) * tp;

  const tA = paraTela(pose, { x: CS.trilho.x0, y: CS.trilho.y });
  const tB = paraTela(pose, { x: CS.trilho.x1, y: CS.trilho.y });

  const centro = paraTela(pose, { x: CS.w / 2, y: CS.h / 2 });
  const flash = imp.flash * 0.85 * fade;

  return (
    <AbsoluteFill>
      <ScrimBox x={x} y={y} w={w} h={h} fadeL={36} fadeR={22} fadeT={22} fadeB={44} op={scrimOp * fade} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <GlowDefs id="cqjvGlow" std={3.0} />
          <clipPath id="cqjvIlha">
            <rect x={x} y={y} width={w} height={h} />
          </clipPath>
        </defs>
        <g clipPath="url(#cqjvIlha)" transform={`translate(${imp.shakeX} ${imp.shakeY})`} opacity={fade}>
          <line x1={tA.x} x2={tB.x} y1={tA.y} y2={tB.y} stroke={KIN.gold} strokeWidth={telaPx * 3.4} strokeLinecap="round" opacity={0.16} />
          <line x1={tA.x} x2={tB.x} y1={tA.y} y2={tB.y} stroke={KIN.gold} strokeWidth={telaPx * 1.2} strokeLinecap="round" />
          <Fantasmas pose={pose} vida={vida} passo={passo} telaPx={telaPx} />
          <Chassi
            pose={pose}
            estados={["vazia"]}
            nasce={nasce}
            paredes={0}
            busOn={0}
            trilhoOn={0}
            pulse={pulse}
            telaPx={telaPx}
            glowId="cqjvGlow"
          />
          {pulsoOn ? (
            <g opacity={0.9 * interpolate(frame, [pulsoFrame + 12, pulsoFrame + 16], [1, 0], clamp)}>
              <line x1={pTopo.x} x2={pBase.x} y1={pulsoY} y2={pulsoY} stroke={KIN.cyan} strokeWidth={telaPx * 5} strokeLinecap="round" opacity={0.22} />
              <line x1={pTopo.x} x2={pBase.x} y1={pulsoY} y2={pulsoY} stroke={KIN.cyan} strokeWidth={telaPx * 1.7} strokeLinecap="round" />
            </g>
          ) : null}
        </g>
      </svg>
      {flash > 0.004 ? (
        <div
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: w,
            height: h,
            background: `radial-gradient(58% 46% at ${((centro.x - x) / w) * 100}% ${((centro.y - y) / h) * 100}%, rgba(255,255,255,${flash}), transparent 72%)`,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      ) : null}
      <div style={{ position: "absolute", left: centro.x, top: centro.y, width: 0, height: 0, opacity: fade }}>
        <Ricochet
          frame={frame}
          fps={fps}
          impactFrame={picoFrame}
          colors={[KIN.gold, KIN.cyan]}
          count={10}
          spread={62}
        />
      </div>
    </AbsoluteFill>
  );
};

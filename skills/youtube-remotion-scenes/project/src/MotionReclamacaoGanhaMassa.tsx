import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, SUCK, OUT, SNAP, clamp, useImpact, Ricochet, GlowDefs } from "./fx";
import { ScrimBox } from "./scrimBox";

export const motionReclamacaoGanhaMassaSchema = z.object({
  durF: z.number().default(105),
  impactFrame: z.number().default(102),
  transparent: z.boolean().default(true),
  x: z.number().default(1510),
  y: z.number().default(30),
  w: z.number().default(390),
  h: z.number().default(230),
  scrimOp: z.number().default(0),
  fadeOutF: z.number().default(0),
});

export const motionReclamacaoGanhaMassaDefaults = {
  durF: 105,
  impactFrame: 102,
  transparent: true,
  x: 1510,
  y: 30,
  w: 390,
  h: 230,
  scrimOp: 0,
  fadeOutF: 0,
};

export const FICHA_W = 52;
export const FICHA_H = 36;
export const FICHA_RX = 6;
export const FICHA_SW = 3.2;

const F_ROMPE = 12;
const F_ABRE = 49;
const F_ROLA = 82;
const F_VOLTA = 94;

const EMP = { x: 236, y: 12, w: 146, h: 170 };
const CHAO_Y = 200;

const jit = (i: number, k: number) => {
  const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

const pilhaPos = (i: number) => ({
  px: 268 + i * 3,
  py: 150 - i * 18,
  rot: -3 - i * 1.6,
});

const CAEM = [6, 5, 4, 3];
const POUSO = [
  { x: 74, y: 176 },
  { x: 132, y: 178 },
  { x: 190, y: 176 },
  { x: 248, y: 178 },
];

const ARRANCA = [2, 1];

const SLOT = [
  { x: -30, y: -13 },
  { x: 28, y: -22 },
  { x: 4, y: 25 },
  { x: -15, y: -42 },
  { x: 39, y: 15 },
  { x: -42, y: 22 },
];

const Ficha: React.FC<{ op?: number; sx?: number }> = ({ op = 1, sx = 1 }) => (
  <g opacity={op} transform={`scale(${sx},1)`}>
    <rect
      x={-FICHA_W / 2}
      y={-FICHA_H / 2}
      width={FICHA_W}
      height={FICHA_H}
      rx={FICHA_RX}
      fill="rgba(11,13,18,0.88)"
      stroke={KIN.gold}
      strokeWidth={FICHA_SW}
    />
    <line x1={-15} y1={-6} x2={15} y2={-6} stroke={KIN.gold} strokeWidth={2.2} opacity={0.5} />
    <line x1={-15} y1={5} x2={4} y2={5} stroke={KIN.gold} strokeWidth={2.2} opacity={0.34} />
  </g>
);

const Balao: React.FC<{ r: number; op: number }> = ({ r, op }) => (
  <g opacity={op}>
    <circle r={r} fill="rgba(11,13,18,0.82)" />
    <circle r={r} fill={KIN.red} fillOpacity={0.34} stroke={KIN.red} strokeWidth={3.4} />
    <path
      d={`M ${-r * 0.35} ${r * 0.86} L ${-r * 0.05} ${r * 1.42} L ${r * 0.2} ${r * 0.9} Z`}
      fill={KIN.red}
      fillOpacity={0.85}
    />
  </g>
);

export const MotionReclamacaoGanhaMassa: React.FC<
  z.infer<typeof motionReclamacaoGanhaMassaSchema>
> = ({ durF, impactFrame, x, y, w, h, scrimOp, fadeOutF }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 3, flashDur: 7, pulse: 0.12 });

  const fade =
    fadeOutF > 0 ? interpolate(frame, [durF - fadeOutF, durF - 1], [1, 0], clamp) : 1;

  const romp = interpolate(frame, [F_ROMPE, F_ROMPE + 8], [0, 1], { ...clamp, easing: OUT });
  const strapOp = frame < F_ROMPE ? 0.85 : 0.85 * (1 - romp);
  const flashRompe = frame >= F_ROMPE && frame <= F_ROMPE + 2 ? 0.5 : 0;

  const ang =
    interpolate(frame, [F_ROLA, F_VOLTA], [0, 360], { ...clamp, easing: SUCK }) +
    interpolate(frame, [F_VOLTA, impactFrame], [0, 96], { ...clamp, easing: OUT }) +
    interpolate(frame, [impactFrame, impactFrame + 9], [0, 70], clamp);
  const cx =
    interpolate(frame, [F_ROLA, F_VOLTA], [200, 118], { ...clamp, easing: SUCK }) +
    interpolate(frame, [F_VOLTA, impactFrame], [0, -22], { ...clamp, easing: OUT }) +
    interpolate(frame, [impactFrame, impactFrame + 9], [0, -16], clamp);
  const cy = 168;

  const nColados = frame < F_VOLTA + 3 ? 4 : 6;
  const rBase = 34 + nColados * 5;
  const cresce = interpolate(frame, [impactFrame, impactFrame + 9], [1, 1.4], {
    ...clamp,
    easing: SNAP,
  });
  const g = cresce * (1 + imp.pulse);
  const blurMassa =
    frame >= F_ROLA && frame < F_VOLTA ? 1.4 : frame >= impactFrame ? 0.5 : 0;

  const baloes = [0, 1, 2, 3, 4, 5].map((s) => {
    if (s < 4) {
      const abre = F_ABRE + 3 * s;
      const opB = interpolate(frame, [abre + 5, abre + 11], [0, 1], clamp);
      const t = interpolate(frame, [F_ROLA, F_VOLTA - 4], [0, 1], { ...clamp, easing: SUCK });
      const from = { x: POUSO[s].x - cx, y: POUSO[s].y - cy };
      return {
        x: from.x + (SLOT[s].x - from.x) * t,
        y: from.y + (SLOT[s].y - from.y) * t,
        op: opB,
        r: 20 + jit(s, 3) * 4,
      };
    }

    const k = s - 4;
    const p = pilhaPos(ARRANCA[k]);
    const t0 = F_VOLTA - 2 + k * 2;
    const t = interpolate(frame, [t0, impactFrame], [0, 1], { ...clamp, easing: SUCK });
    const opB = interpolate(frame, [t0 + 3, t0 + 7], [0, 1], clamp);
    const from = { x: p.px - cx, y: p.py - cy };
    return {
      x: from.x + (SLOT[s].x - from.x) * t,
      y: from.y + (SLOT[s].y - from.y) * t,
      op: opB,
      r: 20 + jit(s, 3) * 4,
    };
  });

  const outOp = interpolate(frame, [F_ROLA + 4, F_VOLTA - 2], [0, 0.9], clamp);
  const pts = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    const r =
      rBase *
      (1 + 0.13 * Math.sin(i * 2.3 + frame * 0.22) + 0.09 * (jit(i, 7) - 0.5) * 2);
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r * 0.92).toFixed(1)}`;
  }).join(" ");

  const chaoOp = interpolate(frame, [30, 42], [0, 0.7], clamp);
  const sag =
    interpolate(frame, [impactFrame - 6, impactFrame], [0, 11], { ...clamp, easing: SNAP }) +
    interpolate(frame, [impactFrame, impactFrame + 9], [0, 6], clamp);

  const empOp = interpolate(frame, [F_VOLTA, impactFrame], [0.5, 0.24], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: w,
          height: h,
          overflow: "hidden",
          opacity: fade,
        }}
      >
        <ScrimBox
          x={0}
          y={0}
          w={w}
          h={h}
          fadeL={70}
          fadeR={70}
          fadeT={40}
          fadeB={40}
          op={scrimOp * fade}
        />
        <svg
          width={w}
          height={h}
          viewBox="0 0 390 230"
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)`,
          }}
        >
          <defs>
            <GlowDefs id="rgm-glow" std={2.6} />
          </defs>

          <rect
            x={EMP.x}
            y={EMP.y}
            width={EMP.w}
            height={EMP.h}
            fill="none"
            stroke={KIN.gold}
            strokeWidth={5}
            opacity={empOp}
          />

          <path
            d={`M 10 ${CHAO_Y} Q ${cx} ${CHAO_Y + sag} 206 ${CHAO_Y}`}
            fill="none"
            stroke={KIN.gold}
            strokeWidth={3.4}
            opacity={chaoOp * (1 - 0.25 * romp)}
          />

          <g opacity={strapOp}>
            <line
              x1={246}
              y1={20 - romp * 16}
              x2={246}
              y2={96 - romp * 12}
              stroke={KIN.gold}
              strokeWidth={4}
            />
            <line
              x1={246}
              y1={102 + romp * 12}
              x2={246}
              y2={178 + romp * 16}
              stroke={KIN.gold}
              strokeWidth={4}
            />
          </g>

          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const p = pilhaPos(i);
            const idxCai = CAEM.indexOf(i);
            const idxArr = ARRANCA.indexOf(i);
            if (idxCai >= 0) {
              const t = interpolate(
                frame,
                [F_ROMPE + idxCai * 2, F_ROMPE + 26 + idxCai * 2],
                [0, 1],
                { ...clamp, easing: SUCK },
              );
              const abre = F_ABRE + 3 * idxCai;
              const sx = interpolate(frame, [abre, abre + 9], [1, 0.06], {
                ...clamp,
                easing: OUT,
              });
              if (sx <= 0.07) return null;
              const px = p.px + (POUSO[idxCai].x - p.px) * t;
              const py = p.py + (POUSO[idxCai].y - p.py) * t;
              const rot = p.rot + t * (60 + idxCai * 40);
              const b = interpolate(t, [0, 0.5, 1], [0, 2.4, 0], clamp);
              return (
                <g key={i} transform={`translate(${px},${py}) rotate(${rot})`}>
                  <g style={{ filter: `blur(${b}px)` }}>
                    <Ficha sx={sx} />
                  </g>
                </g>
              );
            }
            if (idxArr >= 0) {
              const t0 = F_VOLTA - 2 + idxArr * 2;
              const t = interpolate(frame, [t0, t0 + 8], [0, 1], { ...clamp, easing: SUCK });
              const sx = interpolate(frame, [t0 + 1, t0 + 6], [1, 0.06], { ...clamp, easing: OUT });
              if (sx <= 0.07) return null;
              const px = p.px + (cx + SLOT[4 + idxArr].x - p.px) * t;
              const py = p.py + (cy + SLOT[4 + idxArr].y - p.py) * t;
              const b = interpolate(t, [0, 0.5, 1], [0, 3, 0], clamp);
              return (
                <g key={i} transform={`translate(${px},${py}) rotate(${p.rot + t * 120})`}>
                  <g style={{ filter: `blur(${b}px)` }}>
                    <Ficha sx={sx} />
                  </g>
                </g>
              );
            }

            const tomba = interpolate(frame, [F_VOLTA - 2, impactFrame], [0, -13], clamp);
            const opPresa = interpolate(frame, [F_VOLTA, impactFrame], [0.9, 0.5], clamp);
            return (
              <g key={i} transform={`translate(${p.px},${p.py}) rotate(${p.rot + tomba})`}>
                <Ficha op={opPresa} />
              </g>
            );
          })}

          <g
            transform={`translate(${cx},${cy}) rotate(${ang}) scale(${g})`}
            style={{ filter: blurMassa > 0 ? `blur(${blurMassa}px)` : undefined }}
          >
            {outOp > 0.01 ? (
              <polygon
                points={pts}
                fill={KIN.red}
                fillOpacity={0.18}
                stroke={KIN.red}
                strokeWidth={2.4}
                opacity={outOp}
                filter="url(#rgm-glow)"
              />
            ) : null}
            {baloes.map((b, i) =>
              b.op <= 0.01 ? null : (
                <g key={i} transform={`translate(${b.x},${b.y})`}>
                  <Balao r={b.r} op={b.op} />
                </g>
              ),
            )}
          </g>
        </svg>

        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: w,
            height: h,
            pointerEvents: "none",
            mixBlendMode: "screen",
            opacity: imp.flash + flashRompe * 0.6,
            background: `radial-gradient(38% 46% at ${((cx / 390) * 100).toFixed(0)}% ${(
              (cy / 230) *
              100
            ).toFixed(0)}%, #FFFFFF, transparent 65%)`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: (cx / 390) * w,
            top: (cy / 230) * h,
            width: 0,
            height: 0,
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={impactFrame}
            colors={[KIN.red, KIN.gold]}
            count={10}
            spread={46}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, cobre, Flash, KIN, OUT, Scrim, SUCK, useImpact } from "./fx";

export const encheENaoSaiSchema = z.object({
  impactFrame: z.number(),
  durF: z.number(),
  color: z.string(),
  x: z.number(),
  y: z.number(),
  scale: z.number(),
  scrim: z.boolean(),
  transparent: z.boolean(),
});
type Props = z.infer<typeof encheENaoSaiSchema>;

const DW = 560, DH = 760;
const CXV = 280;
const Y_TOP = 60, Y_BASE = 520, Y_BRIM = 74;
const SPOUT = { x1: 244, x2: 316, y1: Y_BASE, y2: 648, gate: 606 };
const CATCH_Y = 720;

const WALL_L = `M 122 ${Y_TOP} C 100 176, 106 376, 150 ${Y_BASE}`;
const WALL_R = `M 438 ${Y_TOP} C 460 176, 454 376, 410 ${Y_BASE}`;

const INSIDE =
  `M 124 ${Y_TOP + 2} C 102 176, 108 376, 152 ${Y_BASE - 2} L 408 ${Y_BASE - 2} ` +
  `C 452 376, 458 176, 436 ${Y_TOP + 2} Z ` +
  `M ${SPOUT.x1 + 3} ${Y_BASE - 4} L ${SPOUT.x1 + 3} ${SPOUT.gate + 3} ` +
  `L ${SPOUT.x2 - 3} ${SPOUT.gate + 3} L ${SPOUT.x2 - 3} ${Y_BASE - 4} Z`;

const mulberry = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const JATO = (() => {
  const r = mulberry(12088);
  return Array.from({ length: 24 }, () => ({
    x: CXV - 26 + r() * 52, ph: r(), sp: 0.048 + r() * 0.032, s: 3.4 + r() * 3.0,
  }));
})();

const GRAOS = (() => {
  const r = mulberry(55123);
  return Array.from({ length: 26 }, () => ({
    x: 148 + r() * 264, u: r(), r: 2.6 + r() * 3.4, ph: r() * 6.28, sp: 0.4 + r() * 0.7,
  }));
})();

const SPILL = (() => {
  const r = mulberry(96961);
  return Array.from({ length: 20 }, (_, i) => ({
    side: i % 2 ? 1 : -1, ph: r(), sp: 0.03 + r() * 0.024, s: 3.0 + r() * 3.4, dx: r() * 20,
  }));
})();

export const MotionEncheENaoSai: React.FC<Props> = ({
  impactFrame, durF, color, x, y, scale, scrim, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const K = impactFrame;
  const { flash, shakeX, shakeY } = useImpact(frame, fps, K, { shake: 2.2, flashDur: 5, pulse: 0 });

  const draw = interpolate(frame, [0, 9], [0, 1], { ...clamp, easing: OUT });

  const op = interpolate(frame, [0, 4, durF - 5, durF - 1], [0, 1, 1, 0], clamp);
  const born = Math.min(1, draw * 2);

  const F_JET = 12;
  const level = interpolate(frame, [F_JET, 35, 78, 96], [0, 0.55, 0.9, 1.0], clamp);
  const levelY = Y_BASE - 2 - level * (Y_BASE - 2 - Y_BRIM);

  const flex = interpolate(frame, [35, 50], [0, 1], clamp);
  const wob = 1 + Math.sin(frame * 2.35) * 0.008 * flex + Math.sin(frame * 0.9) * 0.0032 * flex;

  const gate = interpolate(frame, [K, K + 7], [0, 1], { ...clamp, easing: OUT });
  const dropG = interpolate(frame, [K + 4, K + 15], [0, 1], { ...clamp, easing: OUT });
  const dropBack = interpolate(frame, [K + 15, K + 26], [0, 1], { ...clamp, easing: SUCK });
  const dropK = dropG * (1 - dropBack);
  const dropY = SPOUT.y2 + 28 * dropG - 44 * dropBack;

  const spill = interpolate(frame, [92, 103], [0, 1], clamp);
  const jetOp = interpolate(frame, [F_JET - 4, F_JET + 4], [0, 1], clamp);

  const cxPct = ((x + CXV * scale) / 1920) * 100;
  const cyPct = ((y + ((Y_TOP + SPOUT.y2) / 2) * scale) / 1080) * 100;
  const spoutFX = x + CXV * scale, spoutFY = y + SPOUT.y2 * scale;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {scrim ? (
        <Scrim cx={cxPct} cy={cyPct}
          rx={cobre((336 * scale) / 2 + 26, 1920)}
          ry={cobre(((SPOUT.y2 - Y_TOP) * scale) / 2 + 30, 1080)}
          intensity={0.8} />
      ) : null}

      <div style={{
        position: "absolute", left: x, top: y, width: DW, height: DH,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${scale})`,
        transformOrigin: "top left", opacity: op,
      }}>
        <svg width={DW} height={DH} style={{ position: "absolute", inset: 0, overflow: "visible",
          filter: "drop-shadow(0 0 4px rgba(0,0,0,0.92)) drop-shadow(0 4px 14px rgba(0,0,0,0.8))" }}>
          <defs>
            <clipPath id="vasoDentro"><path d={INSIDE} /></clipPath>
            <linearGradient id="fluidoG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={color} stopOpacity="0.36" />
              <stop offset="0.45" stopColor={color} stopOpacity="0.17" />
              <stop offset="1" stopColor={color} stopOpacity="0.07" />
            </linearGradient>
          </defs>

          <g opacity={jetOp}>
            {JATO.map((p, i) => {
              const t = ((frame - F_JET) * p.sp + p.ph) % 1;
              const gy = -80 + t * (levelY + 80);
              if (gy > levelY - 3) return null;
              const v = 0.3 + t * 1.35;
              return (
                <rect key={i} x={p.x - p.s / 2} y={gy} width={p.s} height={p.s * (1.5 + v * 3.6)}
                  rx={p.s / 2} fill={color} opacity={0.6 + t * 0.35} />
              );
            })}
          </g>

          <g clipPath="url(#vasoDentro)" opacity={born * Math.min(1, level * 24)}>
            <rect x={96} y={levelY} width={368} height={SPOUT.gate + 20 - levelY} fill="url(#fluidoG)" />
            <rect x={96} y={levelY} width={368} height={16} fill={color} opacity={0.3} />
            {GRAOS.map((g, i) => {
              const gy = levelY + 24 + g.u * Math.max(0, Y_BASE - 30 - levelY);
              if (gy > Y_BASE - 12) return null;
              return (
                <circle key={i} cx={g.x + Math.sin(frame * 0.03 * g.sp + g.ph) * 9}
                  cy={gy + Math.cos(frame * 0.025 * g.sp + g.ph) * 6} r={g.r}
                  fill={color} opacity={0.5} />
              );
            })}
            <path
              d={`M 96 ${levelY} ${Array.from({ length: 20 }, (_, i) => {
                const px = 96 + i * 20;
                const py = levelY + Math.sin(frame * 0.34 + i * 0.8) * (2.4 + flex * 2.4);
                return `L ${px} ${py}`;
              }).join(" ")} L 464 ${levelY}`}
              fill="none" stroke={color} strokeOpacity={1} strokeWidth={5} />
          </g>

          <g opacity={born}>
            {[SPOUT.x1, SPOUT.x2].map((sx) => (
              <g key={sx}>
                <line x1={sx} y1={SPOUT.y1} x2={sx} y2={SPOUT.y2} stroke={color}
                  strokeOpacity={0.14} strokeWidth={18} strokeLinecap="round" />
                <line x1={sx} y1={SPOUT.y1} x2={sx} y2={SPOUT.y2} stroke={color}
                  strokeOpacity={0.95} strokeWidth={5} strokeLinecap="round" />
              </g>
            ))}
            <path d={`M ${SPOUT.x1 - 20} ${SPOUT.y2 - 6} L ${SPOUT.x1} ${SPOUT.y2} M ${SPOUT.x2} ${SPOUT.y2} L ${SPOUT.x2 + 20} ${SPOUT.y2 - 6}`}
              fill="none" stroke={color} strokeOpacity={0.95} strokeWidth={5} strokeLinecap="round" />

            {gate < 0.97 ? (
              <g transform={`translate(0,${gate * 34})`} opacity={1 - gate}>
                <rect x={SPOUT.x1 - 14} y={SPOUT.gate} width={SPOUT.x2 - SPOUT.x1 + 28} height={17}
                  rx={8} fill={KIN.ink} fillOpacity={0.45} stroke={KIN.ink} strokeOpacity={0.95}
                  strokeWidth={4} />
              </g>
            ) : null}

            {gate > 0.12 ? (
              <>
                <ellipse cx={CXV} cy={SPOUT.y2 + 3} rx={(SPOUT.x2 - SPOUT.x1) / 2} ry={13}
                  fill="none" stroke={KIN.red} strokeOpacity={0.95 * gate} strokeWidth={4.5}
                  strokeDasharray="12 9" strokeDashoffset={-((frame * 1.8) % 42)} />
                <ellipse cx={CXV} cy={SPOUT.y2 + 3} rx={(SPOUT.x2 - SPOUT.x1) / 2 + 12} ry={19}
                  fill="none" stroke={KIN.red} strokeOpacity={0.22 * gate} strokeWidth={9} />
              </>
            ) : null}

            {dropK > 0.02 ? (
              <g>
                <ellipse cx={CXV} cy={dropY} rx={22 * dropK} ry={27 * dropK} fill={color}
                  opacity={0.28} />
                <ellipse cx={CXV} cy={dropY} rx={18 * dropK} ry={23 * dropK} fill={color}
                  opacity={0.95} />
              </g>
            ) : null}
          </g>

          <path d={`M 214 ${CATCH_Y} L 346 ${CATCH_Y}`} stroke={KIN.ink} strokeOpacity={0.4}
            strokeWidth={4} strokeDasharray="14 12" opacity={born} />

          <g transform={`translate(${CXV},0) scale(${wob},1) translate(${-CXV},0)`} opacity={born}>
            {[WALL_L, WALL_R].map((d, i) => (
              <g key={i}>
                <path d={d} fill="none" stroke={color} strokeOpacity={0.14} strokeWidth={19}
                  strokeLinecap="round" pathLength={1000} strokeDasharray={1000}
                  strokeDashoffset={1000 * (1 - draw)} />
                <path d={d} fill="none" stroke={color} strokeOpacity={0.97} strokeWidth={5}
                  strokeLinecap="round" pathLength={1000} strokeDasharray={1000}
                  strokeDashoffset={1000 * (1 - draw)} />
              </g>
            ))}
            <path d={`M 150 ${Y_BASE} L ${SPOUT.x1} ${Y_BASE} M ${SPOUT.x2} ${Y_BASE} L 410 ${Y_BASE}`}
              fill="none" stroke={color} strokeOpacity={0.14} strokeWidth={19} strokeLinecap="round" />
            <path d={`M 150 ${Y_BASE} L ${SPOUT.x1} ${Y_BASE} M ${SPOUT.x2} ${Y_BASE} L 410 ${Y_BASE}`}
              fill="none" stroke={color} strokeOpacity={0.97} strokeWidth={5} strokeLinecap="round" />
            <path d={`M 104 ${Y_TOP} L 136 ${Y_TOP} M 424 ${Y_TOP} L 456 ${Y_TOP}`}
              stroke={color} strokeOpacity={0.95} strokeWidth={6} strokeLinecap="round"
              opacity={draw} />
          </g>

          {spill > 0.02 ? (
            <g>
              <path
                d={`M 124 ${Y_TOP} Q ${CXV} ${Y_TOP - 16 - 10 * spill} 436 ${Y_TOP}`}
                fill={color} fillOpacity={0.34 * spill} stroke={color}
                strokeOpacity={0.95 * spill} strokeWidth={5} strokeLinejoin="round" />
              {[-1, 1].map((sd) => (
                <path key={sd}
                  d={`M ${CXV + sd * 150} ${Y_TOP - 6} q ${sd * 34} 6 ${sd * 30} ${34 + 210 * spill}`}
                  fill="none" stroke={color} strokeOpacity={0.95 * spill}
                  strokeWidth={9 + 9 * spill} strokeLinecap="round" />
              ))}
              {SPILL.map((p, i) => {
                const t = ((frame - 92) * p.sp + p.ph) % 1;
                const ox = CXV + p.side * (178 + p.dx);
                const oy = Y_TOP + 60 + t * 560;
                return (
                  <rect key={i} x={ox - p.s / 2} y={oy} width={p.s} height={p.s * (2 + t * 5)}
                    rx={p.s / 2} fill={KIN.red} opacity={spill * (0.6 + t * 0.4) * (1 - t * 0.25)} />
                );
              })}
            </g>
          ) : null}
        </svg>
      </div>

      <Flash opacity={flash * 0.55} color={color} at={`${spoutFX}px ${spoutFY}px`} />
    </AbsoluteFill>
  );
};

export const encheENaoSaiDefaults: Props = {
  impactFrame: 74,
  durF: 120,
  color: KIN.gold,
  x: 1165,
  y: 143,
  scale: 1.07,
  scrim: true,
  transparent: true,
};

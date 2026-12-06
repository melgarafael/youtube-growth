import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const tresPassosEmpresaSchema = z.object({
  durF: z.number(),

  vpsFrame: z.number(),

  tresFrame: z.number(),

  ecoFrame: z.number(),

  beats: z.array(z.number()),
  impactFrame: z.number(),
  vpsLabel: z.string(),
  labels: z.array(z.string()),
});
export type TresPassosEmpresaProps = z.infer<typeof tresPassosEmpresaSchema>;
export const tresPassosEmpresaDefaults: TresPassosEmpresaProps = {
  durF: 356,
  vpsFrame: 28,
  tresFrame: 73,
  ecoFrame: 182,
  beats: [250, 278, 335],
  impactFrame: 341,
  vpsLabel: "VPS",
  labels: ["empresa", "cargos", "escritório"],
};

const BX = 460;
const BW = 820;
const FH = 215;
const Y0 = 890;
const SLAB = { x: 370, w: 1000, h: 86 };
const CORES = [KIN.gold, KIN.cyan, KIN.gold];
const GHOST = "#4A586B";
const SW = 4;

export const MotionTresPassosEmpresa: React.FC<TresPassosEmpresaProps> = ({
  durF, vpsFrame, tresFrame, ecoFrame, beats, impactFrame, vpsLabel, labels,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = Math.min(impactFrame, durF - 8);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, imp, { shake: 5, pulse: 0.05 });
  const thud = useImpact(frame, fps, vpsFrame, { shake: 6, pulse: 0 });
  const boost = interpolate(frame - imp, [0, 3, 20], [0, 1, 0.4], clamp);
  const eco = interpolate(frame - ecoFrame, [0, 5, 28], [0, 1, 0], clamp);

  const slabOff = interpolate(frame, [0, vpsFrame], [-250, 0], { ...clamp, easing: SUCK });
  const landed = interpolate(frame - vpsFrame, [0, 4], [0, 1], clamp);
  const ripple = interpolate(frame - vpsFrame, [0, 20], [0, 1], { ...clamp, easing: OUT });

  const b = (i: number) => beats[i] ?? 0;
  const built = (i: number) => frame >= b(i);
  const topBuilt = Y0 - beats.filter((x) => frame >= x).length * FH;
  const scanY = Y0 - ((frame * 3.2) % (3 * FH));

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <AbsoluteFill style={{ transform: `translate(${shakeX + thud.shakeX}px, ${shakeY + thud.shakeY}px) scale(${1 + pulse})` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="tp-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          <g filter="url(#tp-glow)" strokeLinecap="round" strokeLinejoin="round">
            <path d={`M 160 ${Y0 + SLAB.h + 4} H 1760`} stroke={KIN.grid} strokeWidth={SW} />
            {frame >= vpsFrame && ripple < 1 && (
              <path
                d={`M ${870 - ripple * 760} ${Y0 + SLAB.h + 4} H ${870 + ripple * 760}`}
                stroke={KIN.cyan} strokeWidth={6} opacity={1 - ripple}
              />
            )}

            {[0, 1, 2].map((i) => {
              if (built(i)) return null;
              const g = interpolate(frame - (tresFrame + i * 8), [0, 8], [0, 1], clamp);
              if (g <= 0) return null;
              return (
                <rect
                  key={i} x={BX} y={Y0 - (i + 1) * FH} width={BW} height={FH}
                  fill={`${KIN.cyan}${eco > 0.3 ? "14" : "06"}`} stroke={eco > 0.3 ? KIN.cyan : GHOST}
                  strokeWidth={SW} strokeDasharray="16 14" strokeDashoffset={-frame * 0.8}
                  opacity={g * (0.7 + 0.3 * eco)}
                />
              );
            })}
            {frame >= tresFrame && scanY < topBuilt - 6 && (
              <path d={`M ${BX + 10} ${scanY} H ${BX + BW - 10}`} stroke={KIN.cyan} strokeWidth={3} opacity={0.45} />
            )}

            {built(0) && (() => {
              const t = frame - b(0);
              const top = Y0 - FH;
              const beam = interpolate(t, [6, 16], [0, 1], { ...clamp, easing: OUT });
              const brace = interpolate(t, [12, 22], [0, 1], clamp);
              return (
                <g transform={`translate(${BX} ${top})`} stroke={KIN.gold} fill="none">
                  {[0, 1, 2, 3, 4].map((k) => {
                    const g = spring({ frame: t - k * 2, fps, config: { damping: 12, mass: 0.5, stiffness: 170 } });
                    return <path key={k} d={`M ${(BW * k) / 4} ${FH} V ${FH - FH * g}`} strokeWidth={7} />;
                  })}
                  <path d={`M 0 0 H ${BW * beam}`} strokeWidth={9} opacity={beam > 0 ? 1 : 0} />
                  {[0, 1, 2, 3].map((k) => (
                    <path
                      key={k}
                      d={`M ${(BW * k) / 4} ${FH} L ${(BW * (k + 1)) / 4} 0 M ${(BW * k) / 4} 0 L ${(BW * (k + 1)) / 4} ${FH}`}
                      strokeWidth={3} opacity={brace * (0.4 + 0.25 * Math.sin(frame * 0.2 + k) + 0.3 * boost)}
                    />
                  ))}
                </g>
              );
            })()}

            {built(1) && (() => {
              const t = frame - b(1);
              const top = Y0 - 2 * FH;
              const beam = interpolate(t, [0, 8], [0, 1], { ...clamp, easing: OUT });
              return (
                <g transform={`translate(${BX} ${top})`} fill="none">
                  <path d={`M 0 ${FH} V ${FH - FH * beam} M ${BW} ${FH} V ${FH - FH * beam}`} stroke={KIN.gold} strokeWidth={7} />
                  <path d={`M 0 0 H ${BW * beam}`} stroke={KIN.gold} strokeWidth={9} opacity={beam > 0 ? 1 : 0} />
                  {[0, 1, 2, 3, 4].map((k) => {
                    const tk = t - 5 - k * 3;
                    if (tk < 0) return null;
                    const drop = spring({ frame: tk, fps, config: { damping: 10, mass: 0.5, stiffness: 160 } });
                    const ang = 24 * Math.exp(-tk / 16) * Math.cos(tk * 0.38) + 3.5 * Math.sin(frame * 0.09 + k * 1.7) + 10 * boost * Math.sin(frame * 0.6 + k);
                    return (
                      <g key={k} transform={`translate(${BW * (k + 0.5) / 5} 0) rotate(${ang})`} opacity={Math.min(1, drop * 1.4)} stroke={KIN.cyan} strokeWidth={SW}>
                        <path d={`M 0 0 V ${46 * drop}`} />
                        <g transform={`translate(0 ${46 * drop})`}>
                          <rect x={-40} y={0} width={80} height={104} rx={10} fill={`${KIN.cyan}22`} />
                          <circle cx={0} cy={36} r={14} stroke={KIN.paper} />
                          <path d="M -22 78 Q 0 44 22 78" stroke={KIN.paper} />
                          <path d="M -20 90 H 20" />
                        </g>
                      </g>
                    );
                  })}
                </g>
              );
            })()}

            {built(2) && (() => {
              const t = frame - b(2);
              const top = Y0 - 3 * FH;
              const close = interpolate(t, [0, Math.max(1, imp - b(2))], [0, 1], { ...clamp, easing: SNAP });
              const dx = (1 - close) * 260;
              return (
                <g transform={`translate(${BX} ${top})`}>
                  <rect x={-dx} y={0} width={BW / 2} height={FH} fill={`${KIN.gold}1A`} stroke={KIN.gold} strokeWidth={6} opacity={0.3 + 0.7 * close} />
                  <rect x={BW / 2 + dx} y={0} width={BW / 2} height={FH} fill={`${KIN.gold}1A`} stroke={KIN.gold} strokeWidth={6} opacity={0.3 + 0.7 * close} />
                  <path d={`M ${-34} 0 H ${BW + 34}`} stroke={KIN.gold} strokeWidth={10} opacity={close} />
                  {[0, 1, 2, 3].map((k) => {
                    const lit = interpolate(frame - imp - k * 2, [0, 3], [0, 1], clamp);
                    const wx = 40 + k * 195 + (k < 2 ? -dx : dx);
                    const bob = 3 * Math.sin(frame * 0.3 + k * 1.3);
                    return (
                      <g key={k} transform={`translate(${wx} 42)`}>
                        <rect
                          width={150} height={134} rx={6}
                          fill={KIN.gold} fillOpacity={lit * (0.3 + 0.08 * Math.sin(frame * 0.5 + k) + 0.3 * boost)}
                          stroke={KIN.gold} strokeWidth={SW}
                        />
                        <g opacity={lit} stroke={KIN.paper} strokeWidth={SW} fill={KIN.bg}>
                          <path d={`M 32 134 Q 75 ${62 + bob} 118 134`} />
                          <circle cx={75} cy={54 + bob} r={19} />
                        </g>
                      </g>
                    );
                  })}
                </g>
              );
            })()}

            <g transform={`translate(${SLAB.x} ${Y0 + slabOff})`} opacity={0.75 + 0.25 * landed}>
              <rect width={SLAB.w} height={SLAB.h} rx={12} fill={KIN.bg} />
              <rect width={SLAB.w} height={SLAB.h} rx={12} fill={`${KIN.cyan}1C`} stroke={KIN.cyan} strokeWidth={5} />
              {[0, 1, 2].map((k) => (
                <circle
                  key={k} cx={44 + k * 34} cy={SLAB.h / 2} r={9} fill={KIN.green}
                  opacity={landed * (Math.sin(frame * 0.35 + k * 2.1) > -0.2 ? 1 : 0.25)}
                />
              ))}
              {Array.from({ length: 9 }, (_, k) => (
                <path key={k} d={`M ${SLAB.w - 60 - k * 26} 24 V ${SLAB.h - 24}`} stroke={KIN.cyan} strokeWidth={SW} opacity={0.55} />
              ))}
              {landed > 0 && [0, 1, 2].map((k) => (
                <circle key={k} cx={((frame * 7 + k * 333) % SLAB.w)} cy={0} r={6} fill={KIN.paper} opacity={0.85} />
              ))}
            </g>
          </g>

          {[0, 1, 2].map((i) => {
            const g = interpolate(frame - (tresFrame + i * 8), [0, 6], [0, 1], clamp);
            if (g <= 0) return null;
            const on = built(i);
            const pop = on ? spring({ frame: frame - b(i), fps, config: { damping: 9, mass: 0.5, stiffness: 190 } }) : 0;
            const cy = Y0 - (i + 0.5) * FH;
            const cor = on ? CORES[i] : GHOST;
            return (
              <g key={i} transform={`translate(${BX - 96} ${cy}) scale(${0.85 + 0.15 * g + 0.18 * pop})`} opacity={on ? 1 : 0.55 + 0.45 * eco}>
                <circle r={40} fill={on ? `${cor}26` : KIN.bg} stroke={cor} strokeWidth={5} />
                <text
                  y={17} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={50}
                  fill={on ? KIN.paper : "#8A97A8"}
                >
                  {i + 1}
                </text>
              </g>
            );
          })}

          {[0, 1, 2].map((i) => {
            if (!built(i)) return null;
            const e = spring({ frame: frame - b(i) - 2, fps, config: { damping: 14, mass: 0.5, stiffness: 170 } });
            return (
              <text
                key={i} x={BX + BW + 56 + (1 - e) * 40} y={Y0 - (i + 0.5) * FH + 18}
                fontFamily={SANS} fontWeight={800} fontSize={52} fill={KIN.paper} opacity={Math.min(1, e * 1.3)}
              >
                {labels[i] ?? ""}
              </text>
            );
          })}

          <text
            x={SLAB.x + SLAB.w / 2} y={Y0 + SLAB.h / 2 + 19} textAnchor="middle"
            fontFamily={SANS} fontWeight={800} fontSize={54} letterSpacing={4} fill={KIN.paper} opacity={landed}
          >
            {vpsLabel}
          </text>
        </svg>
        <AbsoluteFill style={{ transform: "translate(-90px, -190px)" }}>
          <Ricochet frame={frame} fps={fps} impactFrame={imp} colors={[KIN.gold, KIN.cyan]} count={16} spread={300} />
        </AbsoluteFill>
      </AbsoluteFill>
      <Flash opacity={flash * 0.8} color={KIN.gold} at="45% 32%" />
    </AbsoluteFill>
  );
};

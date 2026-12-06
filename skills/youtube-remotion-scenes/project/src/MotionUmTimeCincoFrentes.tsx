import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const umTimeCincoFrentesSchema = z.object({
  durF: z.number(),

  beats: z.array(z.number()),

  labelLag: z.array(z.number()),
  impactFrame: z.number(),
  labels: z.array(z.string()),
});
export type UmTimeCincoFrentesProps = z.infer<typeof umTimeCincoFrentesSchema>;
export const umTimeCincoFrentesDefaults: UmTimeCincoFrentesProps = {
  durF: 334,
  beats: [52, 126, 169, 203, 270],
  labelLag: [32, 0, 0, 0, 17],
  impactFrame: 302,
  labels: ["INSTAGRAM", "REPOSITÓRIOS", "SAAS", "SUPORTE", "CRM"],
};

const C = { x: 960, y: 440, r: 150 };
const HW = 130;
const HH = 88;

const SLOTS: [number, number][] = [
  [330, 250],
  [1590, 250],
  [1590, 740],
  [960, 845],
  [330, 740],
];
const SW = 4;

const Icone: React.FC<{ i: number; frame: number }> = ({ i, frame }) => {
  const s = { fill: "none", stroke: KIN.gold, strokeWidth: SW, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (i === 0)
    return (
      <g {...s}>
        <rect x={-56} y={-56} width={112} height={112} rx={28} />
        <circle r={24} fill={`${KIN.gold}33`} />
        <circle cx={32} cy={-32} r={5} fill={KIN.gold} stroke="none" />
      </g>
    );
  if (i === 1)
    return (
      <g {...s}>
        <path d="M -44 -34 V 34" />
        <path d="M -44 16 Q -44 -8 0 -8 Q 44 -8 44 -30" />
        <circle cx={-44} cy={-46} r={12} fill={KIN.bg} />
        <circle cx={-44} cy={46} r={12} fill={KIN.bg} />
        <circle cx={44} cy={-42} r={12} fill={`${KIN.gold}55`} />
        <circle cx={44} cy={-42} r={12 + ((frame % 30) / 30) * 16} opacity={1 - (frame % 30) / 30} strokeWidth={3} />
      </g>
    );
  if (i === 2)
    return (
      <g {...s}>
        <rect x={-92} y={-58} width={184} height={116} rx={10} />
        <path d="M -92 -30 H 92 M -40 -30 V 58" />
        {[-76, -62, -48].map((x) => <circle key={x} cx={x} cy={-44} r={4} fill={KIN.gold} stroke="none" />)}
        {[0, 1, 2].map((k) => (
          <path key={k} d={`M -22 ${-8 + k * 22} H ${30 + 40 * Math.abs(Math.sin(frame * 0.07 + k * 1.3))}`} strokeWidth={6}
            opacity={0.55 + 0.45 * (k === Math.floor(frame / 12) % 3 ? 1 : 0)} />
        ))}
      </g>
    );
  if (i === 3)
    return (
      <g {...s}>
        <path d="M -80 -54 H 80 Q 92 -54 92 -42 V 22 Q 92 34 80 34 H -20 L -52 62 V 34 H -80 Q -92 34 -92 22 V -42 Q -92 -54 -80 -54 Z" fill={`${KIN.gold}1C`} />
        {[-36, 0, 36].map((x, k) => (
          <circle key={x} cx={x} cy={-10 - 7 * Math.max(0, Math.sin(frame * 0.3 - k * 0.9))} r={8} fill={KIN.gold} stroke="none" />
        ))}
      </g>
    );
  return (
    <g {...s}>
      <path d="M -84 -56 H 84 L 26 6 V 58 L -26 40 V 6 Z" fill={`${KIN.gold}1C`} />
      <path d="M -58 -28 H 58" />
      <circle cx={0} cy={-56 + ((frame * 2.2) % 96)} r={7} fill={KIN.green} stroke="none" />
    </g>
  );
};

const Boneco: React.FC<{ x: number; y: number; k: number; frame: number; s?: number }> = ({ x, y, k, frame, s = 1 }) => (
  <g transform={`translate(${x} ${y + Math.sin(frame * 0.18 + k * 1.7) * 4}) scale(${s})`}
    fill={KIN.bg} stroke={KIN.cyan} strokeWidth={SW / s} strokeLinejoin="round" strokeLinecap="round">
    <path d="M -30 44 Q -30 -4 0 -4 Q 30 -4 30 44 Z" />
    <circle cx={0} cy={-28} r={19} />
  </g>
);

export const MotionUmTimeCincoFrentes: React.FC<UmTimeCincoFrentesProps> = ({
  durF, beats, labelLag, impactFrame, labels,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = Math.min(impactFrame, durF - 8);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, imp, { shake: 4, pulse: 0.12 });
  const boost = interpolate(frame - imp, [0, 3, 18], [0, 1, 0.35], clamp);

  const bate = beats.reduce((m, b) => Math.max(m, interpolate(frame - b, [0, 3, 14], [0, 0.07, 0], clamp)), 0);
  const respira = 1 + 0.025 * Math.sin(frame * 0.16) + pulse + bate;

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="utc-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <radialGradient id="utc-core">
              <stop offset="0%" stopColor={KIN.cyan} stopOpacity={0.45} />
              <stop offset="60%" stopColor={KIN.cyan} stopOpacity={0.12} />
              <stop offset="100%" stopColor={KIN.cyan} stopOpacity={0} />
            </radialGradient>
          </defs>

          <g filter="url(#utc-glow)">
            {SLOTS.map(([bx, by], i) => {
              const b = beats[i] ?? 0;
              if (frame < b) {

                return (
                  <g key={i} stroke={KIN.grid} strokeWidth={3} fill="none">
                    {[-1, 1].flatMap((sx) => [-1, 1].map((sy) => (
                      <path key={`${sx}${sy}`} d={`M ${bx + sx * HW} ${by + sy * (HH - 30)} v ${sy * 30} h ${-sx * 30}`} />
                    )))}
                  </g>
                );
              }
              const ent = spring({ frame: frame - b, fps, config: { damping: 11, mass: 0.6, stiffness: 150 } });
              const dx = bx - C.x;
              const dy = by - C.y;
              const dist = Math.hypot(dx, dy);
              const ux = dx / dist;
              const uy = dy / dist;

              const corta = Math.min(dx ? (HW + 14) / Math.abs(dx) : 9, dy ? (HH + 14) / Math.abs(dy) : 9) * dist;
              const A = { x: C.x + ux * (C.r + 22), y: C.y + uy * (C.r + 22) };
              const B = { x: bx - ux * corta, y: by - uy * corta };
              const fio = interpolate(frame - b, [2, 14], [0, 1], { ...clamp, easing: OUT });
              const tp = ((frame - b) * 0.035) % 1;
              const lab = interpolate(frame - b - (labelLag[i] ?? 0), [0, 7], [0, 1], clamp);
              const acende = interpolate(frame - b, [0, 4, 20], [0, 1, 0], clamp);
              return (
                <g key={i}>
                  <path d={`M ${A.x} ${A.y} L ${A.x + (B.x - A.x) * fio} ${A.y + (B.y - A.y) * fio}`} stroke={KIN.cyan}
                    strokeWidth={5 + boost * 5 + acende * 3} strokeLinecap="round" fill="none" />
                  <path d={`M ${A.x} ${A.y} L ${A.x + (B.x - A.x) * fio} ${A.y + (B.y - A.y) * fio}`} stroke={KIN.paper}
                    strokeWidth={2} strokeDasharray="4 22" strokeDashoffset={-frame * 2.4} opacity={0.8} fill="none" />
                  {fio >= 1 ? (
                    <circle cx={A.x + (B.x - A.x) * tp} cy={A.y + (B.y - A.y) * tp} r={10 + boost * 6} fill={KIN.paper} />
                  ) : null}
                  <g transform={`translate(${bx} ${by}) scale(${interpolate(ent, [0, 1], [0.5, 1]) + boost * 0.05})`} opacity={Math.min(1, ent * 1.6)}>
                    <rect x={-HW} y={-HH} width={HW * 2} height={HH * 2} rx={20} fill={`${KIN.gold}${acende > 0.3 ? "33" : "12"}`}
                      stroke={KIN.gold} strokeWidth={SW + acende * 3} />
                    <Icone i={i} frame={frame} />
                  </g>
                  <text x={bx} y={by + HH + 50} textAnchor="middle" dominantBaseline="central" fontFamily={SANS}
                    fontWeight={800} fontSize={42} letterSpacing={3} fill={KIN.paper} opacity={lab}>
                    {labels[i] ?? ""}
                  </text>
                </g>
              );
            })}

            <g transform={`translate(${C.x} ${C.y})`}>
              {[0, 1, 2].map((k) => {
                const t = ((frame + k * 20) % 60) / 60;
                return <circle key={k} r={C.r + t * 120} fill="none" stroke={KIN.cyan} strokeWidth={3} opacity={(1 - t) * 0.4} />;
              })}
              <g transform={`scale(${respira})`}>
                <circle r={C.r * 1.8} fill="url(#utc-core)" />
                <circle r={C.r} fill={KIN.bg} stroke={KIN.cyan} strokeWidth={6} />
                <circle r={C.r - 16} fill="none" stroke={KIN.cyan} strokeWidth={3} strokeDasharray="10 16"
                  opacity={0.7} transform={`rotate(${frame * 1.2})`} />
                <Boneco x={-46} y={-34} k={0} frame={frame} s={0.82} />
                <Boneco x={46} y={-34} k={1} frame={frame} s={0.82} />
                <Boneco x={-78} y={26} k={2} frame={frame} />
                <Boneco x={78} y={26} k={3} frame={frame} />
                <Boneco x={0} y={34} k={4} frame={frame} s={1.08} />
              </g>
            </g>
          </g>
        </svg>
        <AbsoluteFill style={{ transform: "translateY(-100px)" }}>
          <Ricochet frame={frame} fps={fps} impactFrame={imp} colors={[KIN.cyan, KIN.gold]} count={16} spread={260} />
        </AbsoluteFill>
      </AbsoluteFill>
      <Flash opacity={flash * 0.6} color={KIN.cyan} at="50% 41%" />
    </AbsoluteFill>
  );
};

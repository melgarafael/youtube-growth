import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SUCK, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const vpsNuvem24hSchema = z.object({
  durF: z.number(),

  beats: z.array(z.number()),
  labels: z.array(z.string()),
});
export type VpsNuvem24hProps = z.infer<typeof vpsNuvem24hSchema>;
export const vpsNuvem24hDefaults: VpsNuvem24hProps = {
  durF: 195,
  beats: [19, 59, 76, 108, 131, 163],
  labels: ["VPS", "24H"],
};

const SW = 5;
const NUVEM = "M 480 730 H 1440 A 160 160 0 0 0 1400 420 A 230 230 0 0 0 1010 250 A 210 210 0 0 0 640 330 A 220 220 0 0 0 480 730 Z";
const PC = { x: 745, y0: 815, y1: 480 };
const REL = { x: 1195, y: 470, r: 108 };

const Agente: React.FC<{ x: number; y: number; cor: string }> = ({ x, y, cor }) => (
  <g stroke={cor} strokeWidth={4} fill="none" strokeLinecap="round">
    <circle cx={x} cy={y - 12} r={9} />
    <path d={`M ${x - 17} ${y + 20} Q ${x} ${y - 8} ${x + 17} ${y + 20}`} />
  </g>
);

export const MotionVpsNuvem24h: React.FC<VpsNuvem24hProps> = ({ durF, beats, labels }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [bVps, bPc, bNuvem, bFerr, b24, bNet] = beats;
  const imp = Math.min(b24, durF - 8);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, imp, { shake: 4, pulse: 0.12 });

  const sp = (f: number, d = 12) => spring({ frame: frame - f, fps, config: { damping: d, mass: 0.6, stiffness: 150 } });
  const aceso = interpolate(frame - bPc, [0, 6], [0, 1], clamp);
  const sobe = interpolate(frame - bNuvem, [0, 20], [0, 1], { ...clamp, easing: SUCK });
  const pcY = interpolate(sobe, [0, 1], [PC.y0, PC.y1]) + (frame < bNuvem ? Math.sin(frame * 0.14) * 5 : 0);
  const nuvemDraw = interpolate(frame - bNuvem, [0, 22], [0, 1], { ...clamp, easing: OUT });
  const corPc = aceso > 0.5 ? KIN.gold : KIN.ink;

  const cai = interpolate(frame - (bFerr - 14), [0, 14], [0, 1], { ...clamp, easing: SUCK });
  const pouso = sp(bFerr, 9);
  const ferrY = interpolate(cai, [0, 1], [-140, PC.y1 - 28]);
  const ferrOn = frame >= bFerr - 14;

  const relIn = sp(b24 - 8);
  const volta = interpolate(frame - b24, [0, 34], [0, 1], { ...clamp, easing: Easing_inout });
  const ang = volta * Math.PI * 2 - Math.PI / 2;
  const circ = 2 * Math.PI * (REL.r - 16);
  const vivo = frame > b24 + 34 ? ((frame - b24 - 34) * 0.05) % (Math.PI * 2) : 0;

  const netOn = interpolate(frame - bNet, [0, 8], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="vn-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <g filter="url(#vn-glow)" strokeLinecap="round" strokeLinejoin="round" transform="translate(960 540) scale(1.08) translate(-960 -515)">
            <path d={NUVEM} fill="none" stroke={KIN.grid} strokeWidth={4} strokeDasharray="14 16"
              strokeDashoffset={-frame * 0.8} />
            <path d={NUVEM} fill={`${KIN.cyan}${nuvemDraw > 0.9 ? "12" : "00"}`} stroke={KIN.cyan} strokeWidth={SW + 1}
              pathLength={1} strokeDasharray={1} strokeDashoffset={1 - nuvemDraw}
              opacity={frame >= bNuvem ? 1 : 0}
              transform={`translate(960 500) scale(${1 + pulse * 0.4}) translate(-960 -500)`} />

            {[-1, 1].map((lado) =>
              [0, 1, 2].map((k) => {
                const r = 80 + k * 70;
                const cx = lado < 0 ? 400 : 1520;
                const fase = netOn > 0 ? 0.25 + 0.75 * Math.max(0, Math.sin(frame * 0.3 - k * 1.1)) : 1;
                return (
                  <path key={`${lado}${k}`}
                    d={`M ${cx + lado * r * 0.72} ${520 - r * 0.72} A ${r} ${r} 0 0 ${lado > 0 ? 1 : 0} ${cx + lado * r * 0.72} ${520 + r * 0.72}`}
                    fill="none" stroke={netOn > 0 ? KIN.green : KIN.grid} strokeWidth={netOn > 0 ? 7 : 4}
                    opacity={netOn > 0 ? fase * interpolate(frame - bNet - k * 4, [0, 6], [0, 1], clamp) + 0.0 : 0.55} />
                );
              }),
            )}

            <g transform={`translate(${PC.x} ${pcY}) scale(${1 + 0.1 * sp(bPc, 8) * (1 - sp(bPc + 6, 14))})`}>
              <rect x={-150} y={-105} width={300} height={190} rx={14} fill={KIN.bg} stroke={corPc} strokeWidth={SW} />
              <path d="M -30 85 V 118 M 30 85 V 118 M -90 120 H 90" fill="none" stroke={corPc} strokeWidth={SW} />
              <circle cx={126} cy={66} r={7} fill={aceso > 0.5 ? KIN.green : KIN.grid}
                opacity={aceso > 0.5 ? 0.45 + 0.55 * (Math.sin(frame * 0.4) > 0 ? 1 : 0) : 1} />
              {!ferrOn || cai < 1
                ? [-50, -15, 20].map((y, k) => (
                    <path key={y} d={`M -105 ${y} H ${-105 + 90 + 60 * Math.abs(Math.sin(frame * 0.07 + k))}`}
                      stroke={aceso > 0.5 ? `${KIN.gold}88` : KIN.grid} strokeWidth={5} fill="none" />
                  ))
                : null}
              {frame >= bVps ? (
                <text x={0} y={166} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800}
                  fontSize={58 * Math.min(1.15, sp(bVps, 9))} fill={KIN.gold} letterSpacing={4}>
                  {labels[0]}
                </text>
              ) : null}
            </g>

            {ferrOn ? (
              <g transform={`translate(${PC.x} ${ferrY}) scale(${1 + 0.18 * pouso * (1 - sp(bFerr + 5, 14))})`}>
                <rect x={-118} y={-52} width={236} height={110} rx={12} fill={`${KIN.cyan}22`} stroke={KIN.cyan} strokeWidth={SW} />
                {[-72, 0, 72].map((x, k) => (
                  <g key={x} opacity={frame >= bFerr ? 0.5 + 0.5 * Math.max(0, Math.sin(frame * 0.25 - k * 2.1)) : 0.9}>
                    <Agente x={x} y={2} cor={KIN.cyan} />
                  </g>
                ))}
              </g>
            ) : null}

            {frame >= b24 - 8 ? (
              <g transform={`translate(${REL.x} ${REL.y}) scale(${relIn * (1 + pulse)})`}>
                <circle r={REL.r} fill={KIN.bg} stroke={KIN.gold} strokeWidth={SW} />
                {Array.from({ length: 12 }, (_, i) => {
                  const a = (i / 12) * Math.PI * 2;
                  return <path key={i} d={`M ${Math.cos(a) * (REL.r - 14)} ${Math.sin(a) * (REL.r - 14)} L ${Math.cos(a) * (REL.r - 3)} ${Math.sin(a) * (REL.r - 3)}`}
                    stroke={KIN.gold} strokeWidth={3} />;
                })}
                <circle r={REL.r - 16} fill="none" stroke={KIN.green} strokeWidth={9}
                  strokeDasharray={circ} strokeDashoffset={circ * (1 - volta)} transform="rotate(-90)" />
                <path d={`M 0 0 L ${Math.cos(ang + vivo) * (REL.r - 30)} ${Math.sin(ang + vivo) * (REL.r - 30)}`}
                  stroke={KIN.paper} strokeWidth={7} />
                <circle r={9} fill={KIN.paper} />
                <text x={0} y={REL.r + 62} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800}
                  fontSize={62} fill={KIN.green} letterSpacing={3}>
                  {labels[1]}
                </text>
              </g>
            ) : (
              <circle cx={REL.x} cy={REL.y} r={REL.r} fill="none" stroke={KIN.grid} strokeWidth={3} strokeDasharray="10 14" />
            )}
          </g>
        </svg>
        <div style={{ position: "absolute", left: 1214, top: 491 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={imp} colors={[KIN.gold, KIN.green]} count={14} spread={220} />
        </div>
      </AbsoluteFill>
      <Flash opacity={flash * 0.6} color={KIN.gold} at="63% 45%" />
    </AbsoluteFill>
  );
};

function Easing_inout(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

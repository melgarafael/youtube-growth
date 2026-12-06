import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, countUp, Flash, KIN, Ricochet, SUCK, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const ramPorAgenteSchema = z.object({
  durF: z.number(),

  beats: z.array(z.number()),
  impactFrame: z.number(),

  labels: z.array(z.string()),
  total: z.number(),
});
export type RamPorAgenteProps = z.infer<typeof ramPorAgenteSchema>;
export const ramPorAgenteDefaults: RamPorAgenteProps = {
  durF: 400,
  beats: [19, 70, 97, 166, 193, 211, 262, 339],
  impactFrame: 297,
  labels: ["250 MB", "10 AGENTES", "2,5 GB", "RAM"],
  total: 2.5,
};

const SW = 5;
const N = 16;
const X0 = 192, SLOT = 96, Y0 = 470, H = 260;
const FONT = { fontFamily: SANS, fontWeight: 800, textAnchor: "middle" as const, dominantBaseline: "central" as const };

export const MotionRamPorAgente: React.FC<RamPorAgenteProps> = ({ durF, beats, impactFrame, labels, total }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [bRam, bA1, b250, bA2, bA3, b10, bCount, bOutros] = beats;
  const imp = Math.min(impactFrame, durF - 8);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, imp, { shake: 5, pulse: 0.16 });
  const sp = (f: number, d = 10) => spring({ frame: frame - f, fps, config: { damping: d, mass: 0.6, stiffness: 160 } });

  const pousos = [bA1, bA2, bA3, ...Array.from({ length: 7 }, (_, k) => b10 + k * 4)];
  const outros = [bOutros, bOutros + 7, bOutros + 15];
  const valor = frame >= imp ? total : countUp(frame, bCount, imp - bCount, total);
  const scanX = X0 + ((frame * 9) % (N * SLOT));

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="rpa-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <g filter="url(#rpa-glow)" strokeLinecap="round" strokeLinejoin="round">
            <rect x={X0 - 28} y={Y0 - 28} width={N * SLOT + 56} height={H + 56} rx={16} fill="none" stroke={KIN.gold} strokeWidth={SW} />
            {Array.from({ length: 40 }, (_, i) => {
              const x = X0 - 10 + i * ((N * SLOT + 20) / 40) + 8;
              if (i === 19 || i === 20) return null;
              return <path key={i} d={`M ${x} ${Y0 + H + 28} v 44`} stroke={KIN.gold} strokeWidth={12}
                opacity={0.45 + 0.4 * Math.max(0, Math.sin(frame * 0.2 - i * 0.35))} strokeLinecap="butt" />;
            })}
            {Array.from({ length: N }, (_, i) => (
              <rect key={i} x={X0 + i * SLOT + 6} y={Y0} width={SLOT - 12} height={H} rx={8} fill="none"
                stroke={KIN.grid} strokeWidth={3} strokeDasharray="10 10" />
            ))}
            <path d={`M ${scanX} ${Y0 - 14} v ${H + 28}`} stroke={KIN.cyan} strokeWidth={3} opacity={0.35} />

            {pousos.map((b, i) => {
              if (frame < b - 10) return null;
              const cai = interpolate(frame - (b - 10), [0, 10], [0, 1], { ...clamp, easing: SUCK });
              const y = interpolate(cai, [0, 1], [-320, Y0]);
              const sq = 1 + 0.14 * sp(b, 8) * (1 - sp(b + 5, 14));
              const cx = X0 + i * SLOT + SLOT / 2;
              const vivo = 0.55 + 0.45 * Math.max(0, Math.sin(frame * 0.22 - i * 0.8));
              return (
                <g key={i} transform={`translate(${cx} ${y + H}) scale(${sq + pulse * 0.5} ${2 - sq + pulse * 0.5}) translate(0 ${-H})`}>
                  <rect x={-SLOT / 2 + 6} y={0} width={SLOT - 12} height={H} rx={8} fill={`${KIN.cyan}26`} stroke={KIN.cyan} strokeWidth={SW} />
                  <g stroke={KIN.cyan} strokeWidth={5} fill="none" opacity={vivo}>
                    <circle cx={0} cy={H / 2 - 28} r={17} />
                    <path d={`M -28 ${H / 2 + 34} Q 0 ${H / 2 - 22} 28 ${H / 2 + 34}`} />
                  </g>
                </g>
              );
            })}

            {outros.map((b, k) => {
              if (frame < b) return null;
              const i = 10 + k;
              const on = 0.45 + 0.55 * (Math.sin(frame * 0.33 + k * 2.4) > -0.2 ? 1 : 0.25);
              return (
                <g key={k} transform={`translate(${X0 + i * SLOT + SLOT / 2} ${Y0 + H / 2}) scale(${sp(b, 9)})`} opacity={on}>
                  <rect x={-SLOT / 2 + 6} y={-H / 2} width={SLOT - 12} height={H} rx={8} fill={`${KIN.ink}33`} stroke={KIN.ink} strokeWidth={SW} />
                  {[-60, -20, 20, 60].map((yy) => (
                    <path key={yy} d={`M -22 ${yy} H 22`} stroke={KIN.ink} strokeWidth={5} />
                  ))}
                </g>
              );
            })}

            <text {...FONT} textAnchor="end" x={X0 + N * SLOT + 28} y={Y0 - 82} fontSize={64} letterSpacing={6}
              fill={frame >= bRam ? KIN.gold : KIN.grid} opacity={frame >= bRam ? 0.6 + 0.4 * sp(bRam) : 1}>
              {labels[3]}
            </text>

            {frame >= b250 ? (
              <g opacity={sp(b250, 14)}>
                <path d={`M ${X0 + 6} ${Y0 + H + 96} v 22 h ${SLOT - 12} v -22`} fill="none" stroke={KIN.cyan} strokeWidth={4} />
                <text {...FONT} textAnchor="start" x={X0} y={Y0 + H + 172} fontSize={64 * Math.min(1.12, sp(b250, 8))} fill={KIN.cyan}>
                  {labels[0]}
                </text>
              </g>
            ) : null}

            {frame >= b10 + 9 ? (
              <g opacity={sp(b10 + 9, 14)}>
                <path d={`M ${X0 + 6} ${Y0 - 44} v -22 h ${10 * SLOT - 12} v 22`} fill="none" stroke={KIN.cyan} strokeWidth={4} />
                <text {...FONT} x={X0 + 5 * SLOT} y={Y0 - 112} fontSize={60 * Math.min(1.1, sp(b10 + 9, 8))} fill={KIN.cyan} letterSpacing={3}>
                  {labels[1]}
                </text>
              </g>
            ) : null}

            {frame >= bCount ? (
              <text {...FONT} x={960} y={190} fontSize={170 * (1 + pulse)} fill={frame >= imp ? KIN.gold : KIN.paper}
                opacity={sp(bCount, 14)}>
                {frame >= imp ? labels[2] : `${valor.toFixed(1).replace(".", ",")} GB`}
              </text>
            ) : null}
          </g>
        </svg>
        <div style={{ position: "absolute", left: 960, top: 190 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={imp} colors={[KIN.gold, KIN.cyan]} count={16} spread={280} />
        </div>
      </AbsoluteFill>
      <Flash opacity={flash * 0.7} color={KIN.gold} at="50% 18%" />
    </AbsoluteFill>
  );
};

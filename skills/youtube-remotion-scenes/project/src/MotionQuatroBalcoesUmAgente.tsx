import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const quatroBalcoesUmAgenteSchema = z.object({
  durF: z.number(),

  beats: z.array(z.number()),

  labelLag: z.array(z.number()),
  impactFrame: z.number(),
  labels: z.array(z.string()),
});
export type QuatroBalcoesUmAgenteProps = z.infer<typeof quatroBalcoesUmAgenteSchema>;
export const quatroBalcoesUmAgenteDefaults: QuatroBalcoesUmAgenteProps = {
  durF: 256,
  beats: [45, 76, 141, 191],
  labelLag: [0, 0, 19, 0],
  impactFrame: 236,
  labels: ["IMOBILIÁRIA", "LOCADORA", "INTERNET", "CLÍNICA"],
};

const C = { x: 960, y: 540, r: 118 };

const SLOTS: [number, number, number][] = [
  [350, 262, 1],
  [1570, 262, -1],
  [350, 800, 1],
  [1570, 800, -1],
];
const SW = 4;

const Monofone: React.FC<{ w: number; cor: string; sw?: number }> = ({ w, cor, sw = SW }) => (
  <g fill="none" stroke={cor} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    <path d={`M ${-w} ${w * 0.3} Q 0 ${-w * 0.95} ${w} ${w * 0.3}`} strokeWidth={sw * 2.4} />
    <rect x={-w * 1.28} y={w * 0.12} width={w * 0.56} height={w * 0.62} rx={w * 0.16} fill={KIN.bg} />
    <rect x={w * 0.72} y={w * 0.12} width={w * 0.56} height={w * 0.62} rx={w * 0.16} fill={KIN.bg} />
  </g>
);

const Icone: React.FC<{ i: number; frame: number }> = ({ i, frame }) => {
  const s = { fill: "none", stroke: KIN.gold, strokeWidth: SW, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (i === 0)
    return (
      <g {...s}>
        <path d="M -78 22 L -20 -30 L 38 22" />
        <path d="M -62 10 V 78 H 22 V 10" />
        <rect x={-32} y={40} width={24} height={38} />
        <path d="M 78 78 V -6" />
        <rect x={52} y={-34} width={52} height={30} fill={`${KIN.gold}33`} />
      </g>
    );
  if (i === 1)
    return (
      <g {...s}>
        <path d="M -118 62 H 62 V 40 Q 60 28 38 24 L 12 -6 H -58 L -84 24 Q -114 28 -118 44 Z" />
        <circle cx={-78} cy={64} r={16} fill={KIN.bg} />
        <circle cx={22} cy={64} r={16} fill={KIN.bg} />
        <circle cx={112} cy={-8} r={15} fill={`${KIN.gold}33`} />
        <path d="M 112 7 V 70 M 112 46 H 126 M 112 62 H 126" />
      </g>
    );
  if (i === 2)
    return (
      <g {...s}>
        <rect x={-76} y={38} width={152} height={40} rx={8} />
        <path d="M -54 38 L -70 -14 M 54 38 L 70 -14" />
        <circle cx={-48} cy={58} r={5} fill={KIN.green} stroke="none" />
        <circle cx={-26} cy={58} r={5} fill={KIN.green} stroke="none" opacity={0.4 + 0.6 * (Math.sin(frame * 0.5) > 0 ? 1 : 0)} />
        {[18, 34, 50].map((r, k) => (
          <path
            key={r}
            d={`M ${-r * 0.71} ${22 - r * 0.71} A ${r} ${r} 0 0 1 ${r * 0.71} ${22 - r * 0.71}`}
            opacity={0.35 + 0.65 * Math.max(0, Math.sin(frame * 0.22 - k * 0.9))}
          />
        ))}
      </g>
    );
  return (
    <g {...s}>
      <rect x={-52} y={-22} width={104} height={104} rx={8} />
      <rect x={-22} y={-34} width={44} height={20} rx={5} fill={KIN.bg} />
      <path d="M -10 6 H 10 V 22 H 26 V 42 H 10 V 58 H -10 V 42 H -26 V 22 H -10 Z" fill={`${KIN.gold}33`} />
    </g>
  );
};

export const MotionQuatroBalcoesUmAgente: React.FC<QuatroBalcoesUmAgenteProps> = ({
  durF, beats, labelLag, impactFrame, labels,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = Math.min(impactFrame, durF - 8);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, imp, { shake: 4, pulse: 0.14 });
  const boost = interpolate(frame - imp, [0, 3, 18], [0, 1, 0.35], clamp);
  const respira = 1 + 0.035 * Math.sin(frame * 0.16) + pulse;

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="qb-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <radialGradient id="qb-core">
              <stop offset="0%" stopColor={KIN.cyan} stopOpacity={0.55} />
              <stop offset="60%" stopColor={KIN.cyan} stopOpacity={0.14} />
              <stop offset="100%" stopColor={KIN.cyan} stopOpacity={0} />
            </radialGradient>
          </defs>

          <g filter="url(#qb-glow)">
            {SLOTS.map(([bx, by, lado], i) => {
              const b = beats[i] ?? 0;
              const ent = spring({ frame: frame - b, fps, config: { damping: 11, mass: 0.6, stiffness: 150 } });
              if (frame < b) {

                return (
                  <g key={i} stroke={KIN.grid} strokeWidth={3} fill="none" opacity={0.9}>
                    {[-1, 1].flatMap((sx) => [-1, 1].map((sy) => (
                      <path key={`${sx}${sy}`} d={`M ${bx + sx * 190} ${by + sy * 100} v ${sy * 30} h ${-sx * 30}`} />
                    )))}
                  </g>
                );
              }
              const fone = { x: bx + lado * 232, y: by + (by < C.y ? 96 : -96) };
              const ang = Math.atan2(fone.y - C.y, fone.x - C.x);
              const A = { x: C.x + Math.cos(ang) * (C.r + 16), y: C.y + Math.sin(ang) * (C.r + 16) };
              const B = { x: fone.x - Math.cos(ang) * 46, y: fone.y - Math.sin(ang) * 46 };
              const fio = interpolate(frame - b, [8, 24], [0, 1], { ...clamp, easing: OUT });
              const atendido = frame >= b + 22;
              const toca = atendido ? 0 : Math.sin((frame - b) * 1.9) * 13;
              const N = 56;
              const amp = 13 + boost * 18;
              const pts: string[] = [];
              for (let k = 0; k <= Math.floor(N * fio); k++) {
                const t = k / N;
                const off = Math.sin(t * 9 * Math.PI - frame * 0.42 + i) * amp * Math.sin(Math.PI * t);
                pts.push(`${(A.x + (B.x - A.x) * t - Math.sin(ang) * off).toFixed(1)} ${(A.y + (B.y - A.y) * t + Math.cos(ang) * off).toFixed(1)}`);
              }
              const tp = ((frame - b) * 0.028 + i * 0.3) % 1;
              const lab = interpolate(frame - b - (labelLag[i] ?? 0), [0, 7], [0, 1], clamp);
              const corFone = KIN.paper;
              return (
                <g key={i}>
                  {pts.length > 1 ? (
                    <path d={`M ${pts.join(" L ")}`} fill="none" stroke={KIN.cyan}
                      strokeWidth={6 + boost * 5} strokeLinecap="round" strokeLinejoin="round" />
                  ) : null}
                  {fio >= 1 ? (
                    <circle cx={A.x + (B.x - A.x) * tp} cy={A.y + (B.y - A.y) * tp} r={9 + boost * 5} fill={KIN.paper} />
                  ) : null}
                  <g transform={`translate(${bx} ${by}) scale(${interpolate(ent, [0, 1], [0.55, 1])})`} opacity={Math.min(1, ent * 1.6)}>
                    <g fill="none" stroke={KIN.gold} strokeWidth={SW} strokeLinejoin="round" strokeLinecap="round">
                      <path d="M -190 -66 L -166 -118 H 166 L 190 -66 Z" fill={`${KIN.gold}1F`} />
                      <path d="M -95 -66 L -83 -118 M 0 -66 V -118 M 95 -66 L 83 -118" strokeWidth={3} />
                      <path d="M -172 -66 V 112 M 172 -66 V 112 M -214 112 H 214" />
                    </g>
                    <g transform="translate(0 4)"><Icone i={i} frame={frame} /></g>
                  </g>
                  <g transform={`translate(${fone.x} ${fone.y})`} opacity={Math.min(1, ent * 1.6)}>
                    {!atendido ? [34, 50].map((r) => (
                      <circle key={r} r={r + ((frame - b) % 8) * 1.6} fill="none" stroke={KIN.paper} strokeWidth={3}
                        opacity={0.75 - ((frame - b) % 8) * 0.08} />
                    )) : (
                      <circle r={40 + boost * 10} fill={`${KIN.green}22`} stroke={KIN.green} strokeWidth={3} />
                    )}
                    <g transform={`rotate(${toca}) scale(${1 + boost * 0.2})`}><Monofone w={20} cor={corFone} /></g>
                  </g>
                  <text x={bx} y={by + 164} textAnchor="middle" dominantBaseline="central" fontFamily={SANS}
                    fontWeight={800} fontSize={40} letterSpacing={3} fill={KIN.paper} opacity={lab}>
                    {labels[i] ?? ""}
                  </text>
                </g>
              );
            })}

            <g transform={`translate(${C.x} ${C.y})`}>
              {[0, 1, 2].map((k) => {
                const t = ((frame + k * 20) % 60) / 60;
                return <circle key={k} r={C.r + t * 150} fill="none" stroke={KIN.cyan} strokeWidth={3} opacity={(1 - t) * 0.5} />;
              })}
              <g transform={`scale(${respira})`}>
                <circle r={C.r * 1.9} fill="url(#qb-core)" />
                <circle r={C.r} fill={KIN.bg} stroke={KIN.cyan} strokeWidth={6} />
                <circle r={C.r - 18} fill="none" stroke={KIN.cyan} strokeWidth={3} strokeDasharray="10 16"
                  opacity={0.8} transform={`rotate(${frame * 1.4})`} />
                <Monofone w={46} cor={KIN.paper} sw={5} />
              </g>
            </g>
          </g>
        </svg>
        <Ricochet frame={frame} fps={fps} impactFrame={imp} colors={[KIN.cyan, KIN.gold]} count={16} spread={260} />
      </AbsoluteFill>
      <Flash opacity={flash * 0.7} color={KIN.cyan} at="50% 50%" />
    </AbsoluteFill>
  );
};

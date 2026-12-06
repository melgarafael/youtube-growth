import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const mesesSemHumanoSchema = z.object({
  durF: z.number(),

  agentsFrame: z.number(),

  beats: z.array(z.number()),

  chairFrame: z.number(),
  labels: z.array(z.string()),
});
export type MesesSemHumanoProps = z.infer<typeof mesesSemHumanoSchema>;
export const mesesSemHumanoDefaults: MesesSemHumanoProps = {
  durF: 301,
  agentsFrame: 65,
  beats: [170, 191, 209],
  chairFrame: 239,
  labels: ["DIAS", "SEMANAS", "MESES"],
};

const AX = [700, 1090, 1480];
const AY = 250;
const BENCH = 640;
const TL = { x0: 330, x1: 1730, y: 880 };
const MX = [640, 1130, 1660];
const hex = (r: number) =>
  Array.from({ length: 6 }, (_, k) => {
    const a = (Math.PI / 3) * k - Math.PI / 2;
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");

export const MotionMesesSemHumano: React.FC<MesesSemHumanoProps> = ({
  durF, agentsFrame, beats, chairFrame, labels,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [bD, bS, bM] = [beats[0] ?? 170, beats[1] ?? 191, beats[2] ?? 209];
  const imp = Math.min(bM, durF - 8);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, imp, { shake: 4, pulse: 0.12 });

  const head = interpolate(
    frame,
    [0, agentsFrame, bD, bS, bM, durF],
    [TL.x0, TL.x0 + 60, MX[0], MX[1], MX[2], TL.x1],
    clamp,
  );

  const blocos = interpolate(frame, [agentsFrame + 10, bD, bS, bM, durF], [0, 1.6, 3.2, 5, 6.6], clamp);
  const off = interpolate(frame - chairFrame, [0, 10], [0, 1], clamp);
  const corCadeira = off > 0.5 ? "#6B7888" : KIN.paper;

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="msh-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <g filter="url(#msh-glow)" fontFamily={SANS}>
            <g fill="none" stroke={KIN.gold} strokeWidth={5} strokeLinecap="round">
              <path d={`M 470 ${BENCH} H 1730`} strokeWidth={7} />
              <path d={`M 520 ${BENCH} V 770 M 1680 ${BENCH} V 770 M 520 720 H 1680`} strokeWidth={3} opacity={0.6} />
            </g>

            <g transform="translate(250 0)" fill="none" stroke={corCadeira} strokeWidth={5}
              strokeLinecap="round" strokeLinejoin="round" strokeDasharray={off > 0.5 ? "10 12" : undefined}
              opacity={1 - off * 0.25}>
              <path d={`M -70 440 V 770 M -70 610 H 80 V 770`} />
              <path d={`M -70 470 H -40 M -70 520 H -40`} strokeWidth={3} />
            </g>
            <g transform={`translate(${268 - off * 40} ${-off * 30})`} opacity={1 - off} fill="none"
              stroke={KIN.paper} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
              <circle cx={0} cy={420} r={42} />
              <path d="M -40 600 V 520 Q -40 478 0 478 Q 44 478 44 520 V 600" />
              <path d={`M 44 540 L ${130 + Math.sin(frame * 0.2) * 6} 590`} />
            </g>

            {AX.map((x, i) => {
              const b = agentsFrame + i * 5;
              const ent = spring({ frame: frame - b, fps, config: { damping: 11, mass: 0.6, stiffness: 150 } });
              if (frame < b)
                return <polygon key={i} points={hex(84)} transform={`translate(${x} ${AY})`} fill="none"
                  stroke={KIN.grid} strokeWidth={3} strokeDasharray="10 14" />;
              const n = Math.floor(blocos);
              const parcial = blocos - n;
              const topo = BENCH - 6 - (n + parcial) * 40;
              const bate = 0.5 + 0.5 * Math.sin(frame * 0.5 + i * 2.1);
              return (
                <g key={i}>
                  {Array.from({ length: n + 1 }, (_, k) => (
                    <rect key={k} x={x - 80} y={BENCH - 6 - (k + 1) * 40 + (k === n ? (1 - parcial) * 40 : 0)}
                      width={160} height={k === n ? Math.max(0, parcial * 34) : 34} rx={5}
                      fill={`${KIN.green}26`} stroke={KIN.green} strokeWidth={3} />
                  ))}
                  <path d={`M ${x} ${AY + 84} L ${x + Math.sin(frame * 0.3 + i) * 50} ${topo - 6}`} fill="none"
                    stroke={KIN.cyan} strokeWidth={4} strokeDasharray="6 12" strokeDashoffset={-frame * 3} />
                  <circle cx={x + Math.sin(frame * 0.3 + i) * 50} cy={topo - 6} r={7 + bate * 7} fill={KIN.paper} />
                  <g transform={`translate(${x} ${AY}) scale(${interpolate(ent, [0, 1], [0.5, 1]) * (1 + pulse)})`}>
                    <polygon points={hex(84)} fill={`${KIN.cyan}14`} stroke={KIN.cyan} strokeWidth={5} />
                    <g transform={`rotate(${frame * 1.6 + i * 40})`} stroke={KIN.cyan} strokeWidth={3} fill={KIN.bg}>
                      <path d="M 0 -36 L 31 18 L -31 18 Z" fill="none" />
                      <circle cx={0} cy={-36} r={9} /><circle cx={31} cy={18} r={9} /><circle cx={-31} cy={18} r={9} />
                    </g>
                    <circle r={8 + bate * 4} fill={KIN.paper} />
                  </g>
                </g>
              );
            })}
            {frame >= agentsFrame + 14 ? [0, 1].map((i) => {
              const t = ((frame * 0.03 + i * 0.5) % 1);
              const xa = AX[i] + 84, xb = AX[i + 1] - 84;
              return (
                <g key={i}>
                  <path d={`M ${xa} ${AY} H ${xb}`} stroke={KIN.cyan} strokeWidth={3} opacity={0.5} />
                  <circle cx={xa + (xb - xa) * (i ? 1 - t : t)} cy={AY} r={8} fill={KIN.paper} />
                </g>
              );
            }) : null}

            <path d={`M ${TL.x0} ${TL.y} H ${TL.x1}`} stroke={KIN.grid} strokeWidth={6} strokeLinecap="round" />
            <path d={`M ${TL.x0} ${TL.y} H ${head}`} stroke={KIN.gold} strokeWidth={8} strokeLinecap="round" />
            {Array.from({ length: 29 }, (_, k) => {
              const x = TL.x0 + k * 50;
              return <path key={k} d={`M ${x} ${TL.y - 14} V ${TL.y - 30}`} stroke={x <= head ? KIN.gold : KIN.grid} strokeWidth={3} />;
            })}
            {MX.map((x, i) => {
              const b = beats[i] ?? 0;
              const on = frame >= b;
              const s = spring({ frame: frame - b, fps, config: { damping: 9, mass: 0.5, stiffness: 190 } });
              return (
                <g key={i}>
                  <circle cx={x} cy={TL.y} r={on ? 16 + s * 6 : 14} fill={on ? KIN.gold : KIN.bg}
                    stroke={on ? KIN.gold : KIN.grid} strokeWidth={4} />
                  {on ? <circle cx={x} cy={TL.y} r={24 + ((frame - b) % 40) * 1.4} fill="none" stroke={KIN.gold}
                    strokeWidth={3} opacity={Math.max(0, 0.7 - ((frame - b) % 40) * 0.018)} /> : null}
                  <text x={x} y={TL.y + 78} textAnchor="middle" dominantBaseline="central" fontWeight={800}
                    fontSize={interpolate(s, [0, 1], [40, i === 2 ? 64 : 52], clamp)} letterSpacing={4}
                    fill={on ? KIN.paper : KIN.grid} opacity={on ? 1 : 0}>
                    {labels[i] ?? ""}
                  </text>
                </g>
              );
            })}
            <g transform={`translate(${head} ${TL.y})`}>
              <path d="M 0 -44 L 14 -68 H -14 Z" fill={KIN.paper} />
              <path d="M 0 -44 V 0" stroke={KIN.paper} strokeWidth={4} />
            </g>
          </g>
        </svg>
        <Ricochet frame={frame} fps={fps} impactFrame={imp} colors={[KIN.gold, KIN.cyan]} count={14} spread={240} />
      </AbsoluteFill>
      <Flash opacity={flash * 0.7} color={KIN.gold} at="86% 80%" />
    </AbsoluteFill>
  );
};

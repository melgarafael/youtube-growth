import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, Ricochet, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const tudoRodandoNaVpsSchema = z.object({
  durF: z.number(),

  moduleBeats: z.array(z.number()),
  ringFrame: z.number(),
  sweepFrame: z.number(),
  vpsFrame: z.number(),
  coreFrame: z.number(),

  outBeats: z.array(z.number()),
  autoFrame: z.number(),
  countStart: z.number(),
  impactFrame: z.number(),
  modules: z.array(z.string()),
  outs: z.array(z.string()),
  rackLabel: z.string(),
  target: z.number(),
});
export type TudoRodandoNaVpsProps = z.infer<typeof tudoRodandoNaVpsSchema>;
export const tudoRodandoNaVpsDefaults: TudoRodandoNaVpsProps = {
  durF: 759,
  moduleBeats: [65, 148, 161, 172, 262],
  ringFrame: 202,
  sweepFrame: 299,
  vpsFrame: 331,
  coreFrame: 356,
  outBeats: [418, 444, 473],
  autoFrame: 557,
  countStart: 600,
  impactFrame: 660,
  modules: ["WHATSAPP", "MEET", "ZOOM", "LIGAÇÃO", "COBRANÇA"],
  outs: ["SAAS", "AFILIADO", "E-COMMERCE"],
  rackLabel: "VPS",
  target: 99,
};

const RACK = { x: 240, w: 640, y0: 236, h: 100, gap: 12 };
const CORE = { x: 1190, y: 520 };
const OUTS: [number, number][] = [[1650, 240], [1650, 520], [1650, 800]];
const SW = 4;
const hex = (r: number) =>
  Array.from({ length: 6 }, (_, k) => {
    const a = (Math.PI / 3) * k - Math.PI / 2;
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");

const Icone: React.FC<{ i: number; cor: string }> = ({ i, cor }) => {
  const s = { fill: "none", stroke: cor, strokeWidth: SW, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const fone = "M -16 -22 Q -24 -6 -8 10 Q 8 26 24 18 L 16 6 L 8 10 Q -2 4 -8 -6 L -4 -14 Z";
  if (i === 0) return <g {...s}><path d="M -32 -28 H 32 V 18 H -8 L -26 32 V 18 H -32 Z" /><path d="M -16 -10 H 16 M -16 4 H 6" strokeWidth={3} /></g>;
  if (i === 1) return <g {...s}><rect x={-34} y={-22} width={46} height={44} rx={8} /><path d="M 12 -6 L 34 -20 V 20 L 12 6" /></g>;
  if (i === 2) return <g {...s}><rect x={-34} y={-28} width={68} height={48} rx={6} /><path d="M 0 -28 V 20 M -34 -4 H 34 M -16 32 H 16" /></g>;
  if (i === 3) return <g {...s}><path d={fone} fill={`${cor}22`} /></g>;
  if (i === 4) return <g {...s}><path d="M -24 -32 H 24 V 30 L 12 22 L 0 30 L -12 22 L -24 30 Z" /><path d="M -12 -14 H 12 M -12 0 H 12" strokeWidth={3} /></g>;
  if (i === 5) return <g {...s}><rect x={-62} y={-44} width={124} height={88} rx={10} fill={`${cor}14`} /><path d="M -62 -18 H 62" /><path d="M -40 8 H 10 M -40 26 H 34" strokeWidth={3} /></g>;
  if (i === 6) return <g {...s}><rect x={-64} y={-20} width={74} height={40} rx={20} /><rect x={-10} y={-20} width={74} height={40} rx={20} fill={`${cor}14`} /></g>;
  return <g {...s}><path d="M -64 -40 H -42 L -24 22 H 44 L 58 -20 H -36" fill={`${cor}14`} /><circle cx={-14} cy={42} r={9} /><circle cx={36} cy={42} r={9} /></g>;
};

export const MotionTudoRodandoNaVps: React.FC<TudoRodandoNaVpsProps> = ({
  durF, moduleBeats, ringFrame, sweepFrame, vpsFrame, coreFrame, outBeats, autoFrame, countStart,
  impactFrame, modules, outs, rackLabel, target,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = Math.min(impactFrame, durF - 8);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, imp, { shake: 5, pulse: 0.16 });
  const sp = (b: number, d = 11) => spring({ frame: frame - b, fps, config: { damping: d, mass: 0.6, stiffness: 150 } });
  const txt = { fontFamily: SANS, fontWeight: 800, letterSpacing: 3, dominantBaseline: "central" as const };

  const live = frame >= coreFrame;
  const corCore = live ? KIN.cyan : KIN.grid;
  const vps = sp(vpsFrame, 9);
  const auto = interpolate(frame - autoFrame, [0, 4, 30], [0, 1, 0.4], clamp);
  const grow = interpolate(frame - (countStart - 12), [0, 14], [0, 1], clamp);
  const R = 112 + grow * 72;
  const n = Math.round(interpolate(frame, [countStart, imp], [0, target], clamp));
  const cy = (i: number) => RACK.y0 + RACK.h / 2 + i * (RACK.h + RACK.gap);
  const rackR = RACK.x + RACK.w + 22;
  const vel = 0.03 + auto * 0.02 + (frame >= imp ? 0.02 : 0);

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="trv-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <g filter="url(#trv-glow)">
            <g fill="none" stroke={KIN.gold} strokeWidth={5 + vps * 2} strokeLinejoin="round" strokeLinecap="round">
              <rect x={RACK.x - 22} y={RACK.y0 - 22} width={RACK.w + 44} height={5 * (RACK.h + RACK.gap) + 32} rx={16}
                fill={`${KIN.gold}0A`} />
              <path d={`M ${RACK.x + 40} ${RACK.y0 + 570} V ${RACK.y0 + 606} M ${RACK.x + RACK.w - 40} ${RACK.y0 + 570} V ${RACK.y0 + 606} M ${RACK.x - 40} ${RACK.y0 + 606} H ${RACK.x + RACK.w + 40}`} strokeWidth={4} />
            </g>
            <text {...txt} x={RACK.x + RACK.w / 2} y={150} textAnchor="middle" fontSize={interpolate(vps, [0, 1], [52, 78])}
              fill={KIN.gold} opacity={interpolate(frame - vpsFrame, [0, 5], [0, 1], clamp)}>{rackLabel}</text>
            {frame < vpsFrame ? (
              <path d={`M ${RACK.x + 200} 168 H ${RACK.x + RACK.w - 200}`} stroke={KIN.gold} strokeWidth={4} strokeDasharray="6 14"
                strokeDashoffset={-frame * 2} opacity={0.6} />
            ) : null}

            {[0, 1, 2, 3, 4].map((i) => {
              const b = moduleBeats[i] ?? 0;
              const y = cy(i);
              if (frame < b)
                return <rect key={i} x={RACK.x} y={y - RACK.h / 2} width={RACK.w} height={RACK.h} rx={10} fill="none"
                  stroke={KIN.grid} strokeWidth={3} strokeDasharray="10 14"
                  opacity={0.55 + 0.35 * Math.max(0, Math.sin(frame * 0.12 - i * 0.8))} />;
              const e = spring({ frame: frame - b, fps, config: { damping: 10, mass: 0.5, stiffness: 190 } });
              const dx = interpolate(e, [0, 1], [-420, 0]);
              const sweep = interpolate(frame - sweepFrame - i * 4, [0, 4, 16], [0, 1, 0], clamp);
              const toca = i === 3 && frame >= ringFrame && frame < ringFrame + 40;
              const led = live || sweep > 0.2 ? 1 : 0.35 + 0.65 * (Math.sin(frame * 0.35 + i * 1.7) > 0 ? 1 : 0);
              return (
                <g key={i} transform={`translate(${dx} 0)`} opacity={Math.min(1, e * 2)}>
                  <rect x={RACK.x} y={y - RACK.h / 2} width={RACK.w} height={RACK.h} rx={10}
                    fill={`${KIN.gold}${sweep > 0.2 || auto > 0.6 ? "33" : "14"}`} stroke={KIN.gold} strokeWidth={SW} />
                  <g transform={`translate(${RACK.x + 66} ${y}) rotate(${toca ? Math.sin(frame * 1.9) * 14 : 0})`}>
                    <Icone i={i} cor={KIN.paper} />
                  </g>
                  {toca ? [30, 44].map((r) => (
                    <circle key={r} cx={RACK.x + 66} cy={y} r={r + ((frame - ringFrame) % 8) * 1.6} fill="none"
                      stroke={KIN.paper} strokeWidth={3} opacity={0.7 - ((frame - ringFrame) % 8) * 0.08} />
                  )) : null}
                  <text {...txt} x={RACK.x + 136} y={y + 2} fontSize={46} fill={KIN.paper}>{modules[i] ?? ""}</text>
                  <circle cx={RACK.x + RACK.w - 44} cy={y} r={11} fill={KIN.green} opacity={led} />
                  <path d={`M ${RACK.x + RACK.w - 110} ${y - 14} v 28 M ${RACK.x + RACK.w - 90} ${y - 14} v 28`} stroke={KIN.gold} strokeWidth={3} opacity={0.6} />
                </g>
              );
            })}

            <path d={`M ${rackR} ${CORE.y} H ${CORE.x - R}`} stroke={corCore} strokeWidth={live ? 6 : 3}
              strokeDasharray={live ? undefined : "10 14"} fill="none" />
            {live ? [0, 1, 2].map((k) => {
              const t = (frame * vel + k / 3) % 1;
              return <circle key={k} cx={rackR + (CORE.x - R - rackR) * t} cy={CORE.y} r={8} fill={KIN.paper} />;
            }) : null}

            {OUTS.map(([x, y], i) => {
              const b = outBeats[i] ?? 0;
              const ang = Math.atan2(y - CORE.y, x - 90 - CORE.x);
              const ax = CORE.x + Math.cos(ang) * (R + 10), ay = CORE.y + Math.sin(ang) * (R + 10);
              const bx = x - 96, by = y;
              if (frame < b)
                return <rect key={i} x={x - 90} y={y - 70} width={180} height={140} rx={14} fill="none" stroke={KIN.grid}
                  strokeWidth={3} strokeDasharray="10 14" opacity={0.7} />;
              const e = sp(b);
              const fio = interpolate(frame - b, [0, 10], [0, 1], clamp);
              const t = ((frame - b) * vel + i * 0.3) % 1;
              return (
                <g key={i}>
                  <path d={`M ${ax} ${ay} L ${ax + (bx - ax) * fio} ${ay + (by - ay) * fio}`} stroke={KIN.cyan} strokeWidth={5}
                    strokeLinecap="round" fill="none" />
                  {fio >= 1 ? <circle cx={ax + (bx - ax) * t} cy={ay + (by - ay) * t} r={8} fill={KIN.paper} /> : null}
                  <g transform={`translate(${x} ${y - 14}) scale(${interpolate(e, [0, 1], [0.5, 1]) * (1 + auto * 0.08)})`}>
                    <Icone i={i + 5} cor={KIN.green} />
                  </g>
                  <text {...txt} x={x} y={y + 78} textAnchor="middle" fontSize={40} fill={KIN.paper} opacity={Math.min(1, e * 1.5)}>
                    {outs[i] ?? ""}
                  </text>
                </g>
              );
            })}

            <g transform={`translate(${CORE.x} ${CORE.y})`}>
              {live ? [0, 1, 2].map((k) => {
                const t = ((frame + k * 20) % 60) / 60;
                return <circle key={k} r={R + t * (90 + auto * 60)} fill="none" stroke={KIN.cyan} strokeWidth={3} opacity={(1 - t) * 0.45} />;
              }) : null}
              <g transform={`scale(${1 + pulse + (live ? 0.025 * Math.sin(frame * 0.2) : 0) + sp(coreFrame, 7) * 0 })`}>
                <polygon points={hex(R)} fill={live ? `${KIN.cyan}1F` : KIN.bg} stroke={corCore} strokeWidth={6}
                  strokeDasharray={live ? undefined : "12 14"} />
                <circle r={R - 22} fill="none" stroke={corCore} strokeWidth={3} strokeDasharray="10 16" opacity={0.8}
                  transform={`rotate(${frame * (live ? 1.6 : 0.4)})`} />
                <g opacity={1 - grow} transform={`rotate(${frame * (live ? 1.4 : 0.3)})`} stroke={corCore} strokeWidth={4} fill={KIN.bg}>
                  <path d="M 0 -48 L 42 24 L -42 24 Z" fill="none" />
                  <circle cx={0} cy={-48} r={11} /><circle cx={42} cy={24} r={11} /><circle cx={-42} cy={24} r={11} />
                </g>
                {grow > 0.5 ? (
                  <text {...txt} letterSpacing={0} x={0} y={4} textAnchor="middle" fontSize={118}
                    fill={frame >= imp ? KIN.gold : KIN.paper}>
                    {n}%
                  </text>
                ) : null}
              </g>
            </g>
          </g>
        </svg>
        <Ricochet frame={frame} fps={fps} impactFrame={imp} colors={[KIN.gold, KIN.cyan]} count={18} spread={300} />
      </AbsoluteFill>
      <Flash opacity={flash * 0.8} color={KIN.gold} at="62% 48%" />
    </AbsoluteFill>
  );
};

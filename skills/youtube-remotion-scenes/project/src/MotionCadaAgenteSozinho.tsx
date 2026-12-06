import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const cadaAgenteSozinhoSchema = z.object({
  durF: z.number(),

  beats: z.array(z.number()),
  labels: z.array(z.string()),
});
export type CadaAgenteSozinhoProps = z.infer<typeof cadaAgenteSozinhoSchema>;
export const cadaAgenteSozinhoDefaults: CadaAgenteSozinhoProps = {
  durF: 455,
  beats: [44, 71, 107, 129, 144, 201, 275, 341, 400, 445],
  labels: ["CHAT", "INDIVIDUAL"],
};

const EU = { x: 330, y: 470 };
const AX = 1220;
const YS = [540, 220, 860];
const BAIA = { x0: 1050, x1: 1640, h: 250 };
const st = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

const Msg: React.FC<{ cor: string; flip?: boolean }> = ({ cor, flip }) => (
  <g {...st} stroke={cor} strokeWidth={4}>
    <path d={`M -44 -28 H 44 Q 54 -28 54 -18 V 14 Q 54 24 44 24 H ${flip ? 30 : -14} L ${flip ? 40 : -40} 42 L ${flip ? 14 : -30} 24 H -44 Q -54 24 -54 14 V -18 Q -54 -28 -44 -28 Z`} fill={KIN.bg} />
    {[-22, 0, 22].map((x) => <circle key={x} cx={x} cy={-2} r={5} fill={cor} stroke="none" />)}
  </g>
);

const Funcao: React.FC<{ i: number; frame: number }> = ({ i, frame }) => {
  const s = { ...st, stroke: KIN.gold, strokeWidth: 5 };
  if (i === 0)
    return (
      <g {...s} transform={`rotate(${frame * 2})`}>
        <circle r={30} /><circle r={10} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <path key={k} d="M 0 -30 V -46" transform={`rotate(${k * 45})`} strokeWidth={9} />)}
      </g>
    );
  if (i === 1)
    return (
      <g {...s} transform={`translate(${Math.sin(frame * 0.12) * 10} ${Math.cos(frame * 0.1) * 6})`}>
        <circle cx={-8} cy={-8} r={28} /><path d="M 13 13 L 42 42" strokeWidth={9} />
      </g>
    );
  return (
    <g {...s} transform={`translate(${Math.sin(frame * 0.3) * 8} 0)`}>
      <path d="M -34 34 L -26 8 L 24 -42 L 42 -24 L -8 26 Z M -34 34 L -8 26 M 12 -30 L 30 -12" />
    </g>
  );
};

export const MotionCadaAgenteSozinho: React.FC<CadaAgenteSozinhoProps> = ({ durF, beats, labels }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [bChat, bConv, bPedir, bExec, bTar, bCada, bInd, bVarios, bFunc, bFim] = beats;
  const i1 = useImpact(frame, fps, bInd, { shake: 4, pulse: 0.12 });
  const i2 = useImpact(frame, fps, Math.min(bFim, durF - 8), { shake: 4, pulse: 0.12 });
  const txt = { fontFamily: SANS, fontWeight: 800, letterSpacing: 3, dominantBaseline: "central" as const };
  const chat = spring({ frame: frame - bChat, fps, config: { damping: 10, mass: 0.6, stiffness: 160 } });
  const executando = frame >= bExec;

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <AbsoluteFill style={{ transform: `translate(${i1.shakeX + i2.shakeX}px, ${i1.shakeY + i2.shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="cas-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <g filter="url(#cas-glow)">
            {[1, 2].map((k) => {
              const t0 = bFunc + 6 + (k - 1) * 8;
              const g = interpolate(frame - t0, [0, 10], [0, 1], clamp);
              const some = interpolate(frame - t0, [14, 30], [1, 0], clamp);
              if (g <= 0 || some <= 0) return null;
              const yA = YS[0] + (k === 1 ? -1 : 1) * 62, yB = YS[k] + (k === 1 ? 1 : -1) * 62;
              const ym = yA + (yB - yA) * g;
              return (
                <g key={k} opacity={some}>
                  <line x1={AX} y1={yA} x2={AX} y2={ym} stroke={KIN.red} strokeWidth={5} strokeDasharray="12 12" strokeLinecap="round" />
                  {g >= 1 ? <path d={`M ${AX - 22} ${(yA + yB) / 2 - 22} l 44 44 m 0 -44 l -44 44`} stroke={KIN.red} strokeWidth={7} strokeLinecap="round" /> : null}
                </g>
              );
            })}

            {YS.map((y, i) => {
              const b = i === 0 ? bChat + 10 : bVarios + 8 + i * 8;

              const p = i === 0 ? 1 : interpolate(frame - b, [0, 18], [0, 1], { ...clamp, easing: OUT });
              if (p <= 0) return null;
              const ativo = frame >= b;
              const A = { x: EU.x + 96, y: EU.y + (y - EU.y) * 0.12 };
              const B = { x: BAIA.x0 - 14, y };
              const X = (t: number) => A.x + (B.x - A.x) * t;
              const Y = (t: number) => A.y + (B.y - A.y) * t;
              const ida = ((frame - b) * 0.018 + i * 0.3) % 1;
              const volta = 1 - (((frame - bConv) * 0.018) % 1);
              return (
                <g key={i}>
                  <line x1={A.x} y1={A.y} x2={X(p)} y2={Y(p)} stroke={KIN.cyan} strokeWidth={4} strokeDasharray="4 14" strokeLinecap="round" opacity={ativo ? 1 : 0.45} />
                  {p >= 1 && ativo ?<g transform={`translate(${X(ida)} ${Y(ida)}) scale(0.8)`}><Msg cor={KIN.paper} /></g> : null}
                  {i === 0 && frame >= bConv && frame < bVarios ? (
                    <g transform={`translate(${X(volta)} ${Y(volta) + 74}) scale(0.8)`}><Msg cor={KIN.cyan} flip /></g>
                  ) : null}
                </g>
              );
            })}

            <g transform={`translate(${EU.x} ${EU.y}) scale(${1 + 0.015 * Math.sin(frame * 0.14)})`} {...st} stroke={KIN.paper} strokeWidth={6}>
              <circle cy={-70} r={46} />
              <path d="M -100 110 Q -100 6 0 6 Q 100 6 100 110 Z" />
            </g>
            {frame >= bChat ? (
              <g transform={`translate(${EU.x + 250} ${EU.y - 190}) scale(${interpolate(chat, [0, 1], [0.4, 1])})`} opacity={Math.min(1, chat * 1.5)}>
                <path d="M -130 -62 H 130 Q 150 -62 150 -42 V 42 Q 150 62 130 62 H -60 L -120 108 L -96 62 H -130 Q -150 62 -150 42 V -42 Q -150 -62 -130 -62 Z"
                  {...st} stroke={KIN.gold} strokeWidth={5} fill={`${KIN.gold}1A`} />
              </g>
            ) : null}

            {YS.map((y, i) => {
              const nasce = i === 0 ? 0 : bVarios + i * 8;
              if (frame < nasce) return null;
              const ent = i === 0 ? 1 : spring({ frame: frame - nasce, fps, config: { damping: 11, mass: 0.6, stiffness: 150 } });
              const bw = i === 0 ? bCada : nasce + 4;
              const wall = interpolate(frame - bw, [0, 24], [0, 1], { ...clamp, easing: OUT });
              const trab = i === 0 ? executando : frame >= nasce + 20;
              const func = i === 0 ? frame >= bVarios : true;
              const fPop = spring({ frame: frame - Math.max(bFunc + i * 5, nasce), fps, config: { damping: 9, mass: 0.5, stiffness: 190 } });
              const pedido = i === 0 ? interpolate(frame - bPedir, [0, 4, 18], [0, 1, 0], clamp) : 0;
              return (
                <g key={i} opacity={Math.min(1, ent * 1.6)}>
                  {wall > 0 ? (
                    <rect x={BAIA.x0} y={y - BAIA.h / 2} width={BAIA.x1 - BAIA.x0} height={BAIA.h} rx={10} {...st}
                      stroke={KIN.gold} strokeWidth={6} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - wall}
                      fill={`${KIN.gold}0D`} />
                  ) : null}
                  <g transform={`translate(${AX} ${y}) scale(${interpolate(ent, [0, 1], [0.5, 1]) * (1 + pedido * 0.2 + (i === 0 ? i1.pulse : 0) + i2.pulse)})`}>
                    {trab ? <circle r={78} {...st} stroke={KIN.green} strokeWidth={5} strokeDasharray="60 40" transform={`rotate(${frame * (5 + i)})`} /> : null}
                    <g {...st} stroke={KIN.cyan} strokeWidth={5}>
                      <circle r={60} fill={KIN.bg} />
                      <circle cy={-14} r={15} />
                      <path d="M -31 30 Q 0 -8 31 30" />
                    </g>
                  </g>
                  {i === 0 && !func ? [0, 1, 2].map((k) => {
                    const t = spring({ frame: frame - bTar - k * 12, fps, config: { damping: 10, mass: 0.5, stiffness: 180 } });
                    if (frame < bTar + k * 12) return null;
                    return (
                      <g key={k} transform={`translate(${1390 + k * 82} ${y}) scale(${t})`} {...st} strokeWidth={5}>
                        <rect x={-30} y={-30} width={60} height={60} rx={8} stroke={KIN.green} fill={`${KIN.green}22`} />
                        <path d="M -15 0 L -4 12 L 16 -12" stroke={KIN.green} strokeWidth={7} />
                      </g>
                    );
                  }) : null}
                  {func && frame >= nasce + 10 ? (
                    <g transform={`translate(1470 ${y}) scale(${1 + interpolate(fPop, [0, 0.5, 1], [0, 0.35, 0])})`}>
                      <Funcao i={i} frame={frame} />
                    </g>
                  ) : null}
                </g>
              );
            })}
          </g>

          {frame >= bChat ? (
            <text x={EU.x + 250} y={EU.y - 190} fontSize={58} fill={KIN.gold} textAnchor="middle" opacity={Math.min(1, chat * 1.5)} {...txt}>{labels[0]}</text>
          ) : null}
          <text x={470} y={880} fontSize={64 * (1 + i1.pulse + i2.pulse)} fill={KIN.paper} textAnchor="middle"
            opacity={interpolate(frame - bInd, [0, 5], [0, 1], clamp)} {...txt}>{labels[1]}</text>
          <path opacity={frame >= bInd + 2 ? 1 : 0} d={`M 250 930 h ${440 * interpolate(frame - bInd, [2, 14], [0, 1], clamp)}`} stroke={KIN.gold} strokeWidth={6} strokeLinecap="round" />
        </svg>
        <Ricochet frame={frame} fps={fps} impactFrame={bInd} colors={[KIN.gold, KIN.cyan]} count={14} spread={240} />
      </AbsoluteFill>
      <Flash opacity={(i1.flash + i2.flash) * 0.6} color={KIN.gold} at="50% 50%" />
    </AbsoluteFill>
  );
};

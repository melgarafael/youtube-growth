import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const chegouHojeSchema = z.object({
  durF: z.number().int().default(133),
  beats: z.array(z.number()).default([23, 59, 74, 106]),
  rotuloHoje: z.string().default("HOJE"),
});
export type ChegouHojeProps = z.infer<typeof chegouHojeSchema>;
export const chegouHojeDefaults: ChegouHojeProps = { durF: 133, beats: [23, 59, 74, 106], rotuloHoje: "HOJE" };

const CHAO = 930;
const P = { x: 1010, y: 190, w: 620, h: 740 };
const TICKS = 12;
const LX0 = 130;
const LX1 = 900;

const NOS: [number, number][] = [
  [310, 370], [150, 230], [470, 230], [130, 500], [490, 500], [310, 160], [310, 590], [80, 360], [540, 360],
];
const ARESTAS: [number, number][] = [
  [0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 5], [3, 6], [4, 6], [1, 7], [3, 7], [2, 8], [4, 8],
];

export const MotionChegouHoje: React.FC<ChegouHojeProps> = ({ durF, beats, rotuloHoje }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [fEspera, fChega, fHoje, fIA] = beats;
  const imp = useImpact(frame, fps, fHoje, { shake: 6 });
  const impIA = useImpact(frame, fps, fIA, { shake: 2 });

  const prog = interpolate(frame, [0, fEspera, fChega, fHoje], [2.2, 5, 9.5, TICKS], clamp);

  const px = interpolate(frame, [fChega - 4, fHoje], [600, 870], { ...clamp, easing: SUCK });
  const abre = interpolate(frame, [fHoje, fHoje + 12], [0, 1], { ...clamp, easing: OUT });
  const hojeOn = interpolate(frame, [fHoje, fHoje + 6], [0, 1], { ...clamp, easing: SNAP });
  const folha = (P.w / 2) * (1 - abre * 0.86);
  const luz = abre * (0.75 + Math.sin(frame * 0.3) * 0.08);

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="ch-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
            <feGaussianBlur stdDeviation={4.5} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <linearGradient id="ch-luz" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0" stopColor={KIN.cyan} stopOpacity={0.5} />
            <stop offset="1" stopColor={KIN.cyan} stopOpacity={0} />
          </linearGradient>
          <radialGradient id="ch-dentro" cx="0.5" cy="0.5" r="0.7">
            <stop offset="0" stopColor={KIN.cyan} stopOpacity={0.3} />
            <stop offset="1" stopColor={KIN.cyan} stopOpacity={0.04} />
          </radialGradient>
        </defs>
        <g transform={`translate(${imp.shakeX + impIA.shakeX} ${imp.shakeY + impIA.shakeY})`}>
          {abre > 0 ? (
            <path d={`M${P.x} ${P.y + 60}L${P.x - 900} ${CHAO}L${P.x} ${CHAO}Z`}
                  fill="url(#ch-luz)" opacity={luz} />
          ) : null}
          <g filter="url(#ch-glow)">
            <line x1={80} y1={CHAO} x2={1840} y2={CHAO} stroke={KIN.grid} strokeWidth={4} />

            <line x1={LX0} y1={300} x2={LX1} y2={300} stroke={KIN.grid} strokeWidth={6} />
            {Array.from({ length: TICKS }, (_, i) => {
              const x = LX0 + (i / (TICKS - 1)) * (LX1 - LX0);
              const on = interpolate(prog, [i, i + 1], [0, 1], clamp);
              const ultimo = i === TICKS - 1;
              const cor = ultimo ? KIN.cyan : KIN.gold;
              return (
                <g key={i}>
                  <line x1={x} y1={300 - (ultimo ? 62 : 34)} x2={x} y2={300 + (ultimo ? 62 : 34)}
                        stroke={on > 0 ? cor : KIN.grid} strokeWidth={ultimo ? 9 : 6} strokeLinecap="round"
                        opacity={0.35 + on * 0.65} />
                  {on > 0 && on < 1 ? <circle cx={x} cy={300} r={10 + on * 26} fill="none" stroke={cor} strokeWidth={3} opacity={1 - on} /> : null}
                </g>
              );
            })}
            <line x1={LX0} y1={300} x2={LX0 + (Math.min(prog, TICKS - 1) / (TICKS - 1)) * (LX1 - LX0)} y2={300}
                  stroke={KIN.gold} strokeWidth={6} />

            <g transform={`translate(${px} ${CHAO}) rotate(${Math.sin(frame * 0.12) * 2 - abre * 5})`}>
              {(() => {
                const cor = abre > 0.3 ? KIN.paper : "#8C9BB0";
                return (
                  <>
                    <circle cx={0} cy={-268} r={38} fill={cor} fillOpacity={0.1} stroke={cor} strokeWidth={5} />
                    <path d="M-64 0L-64 -132A64 64 0 0 1 64 -132L64 0" fill={cor} fillOpacity={0.08}
                          stroke={cor} strokeWidth={5} strokeLinejoin="round" />
                  </>
                );
              })()}
            </g>

            <rect x={P.x} y={P.y} width={P.w} height={P.h} fill="url(#ch-dentro)" opacity={abre} />
            {abre > 0.25
              ? ARESTAS.map(([a, b], i) => {
                  const t = interpolate(frame, [fHoje + 8 + i * 2, fHoje + 20 + i * 2], [0, 1], clamp);
                  const [ax, ay] = NOS[a];
                  const [bx, by] = NOS[b];
                  const fl = ((frame * 0.035 + i * 0.17) % 1);
                  return (
                    <g key={i} opacity={t}>
                      <line x1={P.x + ax} y1={P.y + ay} x2={P.x + ax + (bx - ax) * t} y2={P.y + ay + (by - ay) * t}
                            stroke={KIN.cyan} strokeWidth={3.5} opacity={0.6} />
                      {frame >= fIA - 10 ? (
                        <circle cx={P.x + ax + (bx - ax) * fl} cy={P.y + ay + (by - ay) * fl} r={6} fill={KIN.paper} />
                      ) : null}
                    </g>
                  );
                })
              : null}
            {abre > 0.25
              ? NOS.map(([nx, ny], i) => {
                  const t = interpolate(frame, [fHoje + 6 + i * 3, fHoje + 14 + i * 3], [0, 1], { ...clamp, easing: SNAP });
                  const r = (i === 0 ? 44 : 26) * t * (1 + impIA.pulse * 1.5 + Math.sin(frame * 0.25 + i) * 0.05);
                  return (
                    <circle key={i} cx={P.x + nx} cy={P.y + ny} r={r} fill={KIN.cyan} fillOpacity={i === 0 ? 0.35 : 0.18}
                            stroke={KIN.cyan} strokeWidth={5} />
                  );
                })
              : null}
            <rect x={P.x} y={P.y} width={folha} height={P.h} fill={KIN.bg} stroke={KIN.ink} strokeWidth={6} />
            <rect x={P.x + P.w - folha} y={P.y} width={folha} height={P.h} fill={KIN.bg} stroke={KIN.ink} strokeWidth={6} />
            {abre < 0.95
              ? [-1, 1].map((s) => (
                  <line key={s} x1={P.x + P.w / 2 + s * (P.w / 2 - folha + 34)} x2={P.x + P.w / 2 + s * (P.w / 2 - folha + 34)}
                        y1={P.y + P.h / 2 - 50} y2={P.y + P.h / 2 + 50} stroke={KIN.ink} strokeWidth={8} strokeLinecap="round" />
                ))
              : null}
            {abre <= 0 ? (
              <line x1={P.x + P.w / 2} x2={P.x + P.w / 2} y1={P.y + 8} y2={P.y + P.h - 8} stroke={KIN.cyan}
                    strokeWidth={4} opacity={0.3 + Math.max(0, Math.sin(frame * 0.3)) * 0.5} />
            ) : null}
            <rect x={P.x - 16} y={P.y - 16} width={P.w + 32} height={P.h + 16} fill="none"
                  stroke={abre > 0 ? KIN.cyan : KIN.ink} strokeWidth={8} />
          </g>
          {hojeOn > 0 ? (
            <text x={P.x + P.w / 2} y={104} textAnchor="middle" dominantBaseline="central" fontFamily={SANS}
                  fontWeight={800} fontSize={130} fill={KIN.cyan} letterSpacing={10}
                  transform={`scale(${hojeOn * (1 + imp.pulse)})`} style={{ transformOrigin: `${P.x + P.w / 2}px 104px` }}>
              {rotuloHoje}
            </text>
          ) : null}
        </g>
      </svg>
      {frame >= fHoje && frame < fHoje + 28 ? (
        <div style={{ position: "absolute", left: P.x + P.w / 2, top: P.y + P.h / 2, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={fHoje} colors={[KIN.cyan, KIN.paper]} count={18} spread={340} />
        </div>
      ) : null}
      {imp.flash > 0.004 ? <Flash opacity={imp.flash * 0.9} color={KIN.cyan} at="68% 52%" /> : null}
    </AbsoluteFill>
  );
};

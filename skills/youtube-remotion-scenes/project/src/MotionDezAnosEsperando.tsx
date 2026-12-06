import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const dezAnosEsperandoSchema = z.object({
  durF: z.number().int().default(190),
  beats: z.array(z.number()).default([53, 89, 129]),
  rotuloJogo: z.string().default("GTA 6"),
  rotuloNumero: z.string().default("10"),
  rotuloAnos: z.string().default("ANOS"),
});
export type DezAnosEsperandoProps = z.infer<typeof dezAnosEsperandoSchema>;
export const dezAnosEsperandoDefaults: DezAnosEsperandoProps = {
  durF: 190,
  beats: [53, 89, 129],
  rotuloJogo: "GTA 6",
  rotuloNumero: "10",
  rotuloAnos: "ANOS",
};

const CHAO = 930;
const GENTE = "#8C9BB0";
const N = 7;
const CAL = { x: 420, y: 90, w: 380, h: 400 };
const PORTA = { x: 1270, y: 250, w: 470, h: 680 };

export const MotionDezAnosEsperando: React.FC<DezAnosEsperandoProps> = ({
  durF, beats, rotuloJogo, rotuloNumero, rotuloAnos,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [fFila, fJogo, fDez] = beats;
  const imp = useImpact(frame, fps, fDez, { shake: 5 });
  const impJ = useImpact(frame, fps, fJogo, { shake: 2.4 });

  const passo = (fDez - 14 - 8) / 9;
  const dezOn = interpolate(frame, [fDez, fDez + 7], [0, 1], { ...clamp, easing: SNAP });
  const cansa = interpolate(frame, [fDez + 10, durF], [0, 1], clamp);
  const letreiro = frame >= fJogo ? (frame < fJogo + 8 && frame % 3 === 0 ? 0.35 : 1) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.gold} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="dae-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
            <feGaussianBlur stdDeviation={4} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g transform={`translate(${imp.shakeX + impJ.shakeX} ${imp.shakeY + impJ.shakeY})`} filter="url(#dae-glow)">
          <line x1={80} y1={CHAO} x2={1840} y2={CHAO} stroke={KIN.grid} strokeWidth={4} />

          {Array.from({ length: N }, (_, i) => {
            const k = N - 1 - i;
            const nasce = k < 2 ? -20 : (k - 1) * 8;
            const t = interpolate(frame, [nasce, nasce + 12], [0, 1], { ...clamp, easing: OUT });
            if (t <= 0) return null;
            const x = 1130 - k * 150 - (1 - t) * 260;
            const balanco = Math.sin(frame * 0.09 + k * 1.7) * 3.2;
            const pe = Math.max(0, Math.sin(frame * 0.5 + k * 2.3)) * (k % 3 === 0 ? 7 : 0);
            const destaque = interpolate(frame, [fFila + k * 2, fFila + k * 2 + 5, fFila + k * 2 + 16], [0, 1, 0], clamp);
            const cor = destaque > 0.05 ? KIN.paper : GENTE;
            return (
              <g key={k} opacity={t} transform={`translate(${x} ${CHAO}) rotate(${balanco + cansa * (6 + (k % 3) * 3)}) scale(1 ${1 - cansa * 0.05})`}>
                <circle cx={0} cy={-262 - destaque * 8} r={36} fill={cor} fillOpacity={0.1} stroke={cor} strokeWidth={5} />
                <path d="M-62 0L-62 -128A62 62 0 0 1 62 -128L62 0" fill={cor} fillOpacity={0.08}
                      stroke={cor} strokeWidth={5} strokeLinejoin="round" />
                <line x1={-24} y1={0} x2={-24} y2={-70} stroke={cor} strokeWidth={3} opacity={0.5} />
                <line x1={24} y1={-pe} x2={24} y2={-70} stroke={cor} strokeWidth={3} opacity={0.5} />
              </g>
            );
          })}

          <rect x={PORTA.x} y={PORTA.y} width={PORTA.w} height={PORTA.h} rx={10}
                fill={KIN.grid} fillOpacity={0.25} stroke={KIN.ink} strokeWidth={6} />
          {Array.from({ length: 11 }, (_, i) => (
            <line key={i} x1={PORTA.x + 22} x2={PORTA.x + PORTA.w - 22}
                  y1={PORTA.y + 48 + i * 54} y2={PORTA.y + 48 + i * 54}
                  stroke={KIN.ink} strokeWidth={3} opacity={0.45} />
          ))}
          {(() => {
            const cx = PORTA.x + PORTA.w / 2;
            const cy = PORTA.y + PORTA.h - 150;
            const p = 1 + Math.max(0, Math.sin(frame * 0.2)) * 0.08;
            return (
              <g transform={`translate(${cx} ${cy}) scale(${p})`}>
                <path d="M-26 -8L-26 -36A26 26 0 0 1 26 -36L26 -8" fill="none" stroke={KIN.red} strokeWidth={9} strokeLinecap="round" />
                <rect x={-44} y={-10} width={88} height={72} rx={12} fill={KIN.bg} stroke={KIN.red} strokeWidth={9} />
                <circle cx={0} cy={22} r={9} fill={KIN.red} />
              </g>
            );
          })()}
          <rect x={PORTA.x + 40} y={PORTA.y - 150} width={PORTA.w - 80} height={120} rx={12}
                fill={KIN.bg} stroke={letreiro > 0 ? KIN.gold : KIN.grid} strokeWidth={6}
                transform={`scale(${1 + impJ.pulse})`} style={{ transformOrigin: `${PORTA.x + PORTA.w / 2}px ${PORTA.y - 90}px` }} />
          <text x={PORTA.x + PORTA.w / 2} y={PORTA.y - 88} textAnchor="middle" dominantBaseline="central"
                fontFamily={SANS} fontWeight={800} fontSize={84} fill={KIN.gold} opacity={letreiro}>
            {rotuloJogo}
          </text>

          <g transform={`translate(${CAL.x + CAL.w / 2} ${CAL.y + CAL.h / 2}) scale(${1 + imp.pulse * 1.2}) translate(${-CAL.w / 2} ${-CAL.h / 2})`}>
            <rect x={0} y={0} width={CAL.w} height={CAL.h} rx={22} fill={KIN.bg} stroke={KIN.gold} strokeWidth={7} />
            <line x1={0} y1={84} x2={CAL.w} y2={84} stroke={KIN.gold} strokeWidth={7} />
            {[90, 190, 290].map((ax) => (
              <line key={ax} x1={ax} y1={-22} x2={ax} y2={34} stroke={KIN.gold} strokeWidth={9} strokeLinecap="round" />
            ))}
            {dezOn < 0.5
              ? [150, 210, 270, 330].map((ly, i) => (
                  <line key={ly} x1={50} x2={CAL.w - 50 - (i % 2) * 70} y1={ly} y2={ly}
                        stroke={KIN.ink} strokeWidth={4} opacity={0.4} />
                ))
              : null}
            {Array.from({ length: 10 }, (_, k) => {
              const f0 = 8 + k * passo;
              const t = interpolate(frame, [f0, f0 + 16], [0, 1], clamp);
              if (t <= 0 || t >= 1) return null;
              const dir = k % 2 ? 1 : -1;
              return (
                <rect key={k} x={14} y={94} width={CAL.w - 28} height={CAL.h - 108} rx={12}
                      fill={KIN.gold} fillOpacity={0.14} stroke={KIN.gold} strokeWidth={4} opacity={1 - t}
                      transform={`translate(${dir * t * 230} ${-t * 150 + t * t * 330}) rotate(${dir * t * 70} ${CAL.w / 2} ${CAL.h / 2})`} />
              );
            })}
            {dezOn > 0 ? (
              <g transform={`translate(${CAL.w / 2} 240) scale(${dezOn})`}>
                <text x={0} y={-22} textAnchor="middle" dominantBaseline="central" fontFamily={SANS}
                      fontWeight={800} fontSize={210} fill={KIN.gold}>{rotuloNumero}</text>
                <text x={0} y={112} textAnchor="middle" dominantBaseline="central" fontFamily={SANS}
                      fontWeight={800} fontSize={58} fill={KIN.paper} letterSpacing={8}>{rotuloAnos}</text>
              </g>
            ) : null}
          </g>
        </g>
      </svg>
      {frame >= fDez && frame < fDez + 28 ? (
        <div style={{ position: "absolute", left: CAL.x + CAL.w / 2, top: CAL.y + CAL.h / 2, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={fDez} colors={[KIN.gold, KIN.paper]} count={16} spread={260} />
        </div>
      ) : null}
      {imp.flash > 0.004 ? <Flash opacity={imp.flash * 0.7} color={KIN.gold} at="32% 28%" /> : null}
    </AbsoluteFill>
  );
};

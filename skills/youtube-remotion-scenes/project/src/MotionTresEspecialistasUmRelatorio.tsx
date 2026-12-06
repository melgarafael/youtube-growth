import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, useImpact, Vignette } from "./fx";
import { AUREOLA, Rot } from "./kitB3";

const BEATS = [114, 135, 144, 168, 234, 249, 303, 348, 366, 393, 498];

export const tresEspecialistasUmRelatorioSchema = z.object({
  durF: z.number().int().default(528),
  beats: z.array(z.number()).default(BEATS),
  rotuloLider: z.string().default("LÍDER"),
  rotuloEspecialidades: z.string().default("ESPECIALIDADES"),
  rotuloEquipe: z.string().default("EQUIPE"),
  rotuloRelatorio: z.string().default("RELATÓRIO"),
});
export type TresEspecialistasUmRelatorioProps = z.infer<typeof tresEspecialistasUmRelatorioSchema>;
export const tresEspecialistasUmRelatorioDefaults: TresEspecialistasUmRelatorioProps = {
  durF: 528,
  beats: BEATS,
  rotuloLider: "LÍDER",
  rotuloEspecialidades: "ESPECIALIDADES",
  rotuloEquipe: "EQUIPE",
  rotuloRelatorio: "RELATÓRIO",
};

const L = { x: 250, y: 540, r: 104 };
const S = [
  { x: 700, y: 235, c: KIN.cyan },
  { x: 800, y: 540, c: KIN.gold },
  { x: 700, y: 845, c: KIN.green },
];
const SR = 86;
const C = { x: 1150, y: 540 };
const R = { x: 1470, y: 190, w: 330, h: 700 };

const Icone: React.FC<{ k: number; c: string }> = ({ k, c }) => {
  const p = { fill: "none", stroke: c, strokeWidth: 6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (k === 0)
    return (
      <g>
        <circle cx={-8} cy={-8} r={24} {...p} />
        <path d="M10 10L34 34" {...p} strokeWidth={9} />
      </g>
    );
  if (k === 1)
    return (
      <g>
        <path d="M-36 -30H22Q30 -30 30 -22V4Q30 12 22 12H-12L-28 28V12Q-36 12 -36 4Z" {...p} />
        <path d="M-22 -14H16M-22 -2H6" {...p} strokeWidth={5} />
      </g>
    );
  return (
    <g>
      <path d="M-18 -20V20M-18 4C-18 -12 20 -2 20 -16" {...p} />
      <circle cx={-18} cy={-28} r={8} {...p} />
      <circle cx={-18} cy={28} r={8} {...p} />
      <circle cx={20} cy={-24} r={8} {...p} />
    </g>
  );
};

export const MotionTresEspecialistasUmRelatorio: React.FC<TresEspecialistasUmRelatorioProps> = ({
  durF, beats, rotuloLider, rotuloEspecialidades, rotuloEquipe, rotuloRelatorio,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = (i: number) => beats[i] ?? BEATS[i];
  const D = durF;
  const on = (f: number, d = 10, e = OUT) => interpolate(frame, [f, f + d], [0, 1], { ...clamp, easing: e });

  const iAc = useImpact(frame, fps, b(5), { shake: 3 });
  const iAng = useImpact(frame, fps, b(8), { shake: 3.4 });
  const iFim = useImpact(frame, fps, b(10), { shake: 5, pulse: 0.2 });
  const shakeX = iAc.shakeX + iAng.shakeX + iFim.shakeX;
  const shakeY = iAc.shakeY + iAng.shakeY + iFim.shakeY;
  const flash = Math.max(iAc.flash, iAng.flash, iFim.flash);

  const lider = on(b(4), 8, SNAP);
  const aciona = on(b(5), 16);
  const abre = interpolate(frame, [b(7), b(7) + 10, b(8), b(8) + 12], [0, 0.28, 0.28, 1], { ...clamp, easing: OUT });
  const meia = abre * (R.h / 2 - 20);
  const enche = interpolate(frame, [b(9), b(10)], [0, 1], clamp);
  const LINHAS = 15;
  const pilha = Math.round(1 + enche * 5);
  const respira = 1 + Math.sin(frame * 0.12) * 0.015;

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.gold} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="teur-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
            <feGaussianBlur stdDeviation={4} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g transform={`translate(${shakeX} ${shakeY})`} filter="url(#teur-glow)">
          {S.map((s, i) => {
            const v = on(b(i), 10);
            return (
              <g key={`f${i}`}>
                <line x1={L.x + L.r} y1={L.y} x2={s.x - SR} y2={s.y} stroke={aciona > 0 ? AUREOLA : "#66768C"}
                      strokeWidth={aciona > 0 ? 4 : 3} strokeDasharray="14 14"
                      strokeDashoffset={-frame * (aciona > 0 ? 3 : 0.6)} opacity={0.35 + 0.3 * v + 0.35 * aciona} />
                {frame >= b(5) ? (() => {
                  const t = (((frame - b(5) - i * 4) % 54) + 54) % 54 / 18;
                  if (t > 1) return null;
                  const e = OUT(t);
                  return <circle cx={L.x + L.r + (s.x - SR - L.x - L.r) * e} cy={L.y + (s.y - L.y) * e}
                                 r={12} fill={AUREOLA} opacity={1 - t * 0.5} />;
                })() : null}
              </g>
            );
          })}

          {S.map((s, i) => {
            const t = on(b(6) + i * 7, 14);
            if (t <= 0) return null;
            const x1 = s.x + SR, y1 = s.y;
            return (
              <g key={`v${i}`}>
                <line x1={x1} y1={y1} x2={x1 + (C.x - x1) * t} y2={y1 + (C.y - y1) * t}
                      stroke={s.c} strokeWidth={9} strokeLinecap="round" />
                {[0, 1, 2].map((k) => {
                  const u = (((frame - b(6) - i * 7) * 0.035 + k / 3) % 1 + 1) % 1;
                  if (u > t) return null;
                  return <circle key={k} cx={x1 + (C.x - x1) * u} cy={y1 + (C.y - y1) * u} r={9} fill={AUREOLA} />;
                })}
              </g>
            );
          })}

          {abre > 0 ? (
            <g>
              {S.map((s, i) => {
                const y0 = C.y - meia + (2 * meia * i) / 3;
                const y1 = C.y - meia + (2 * meia * (i + 1)) / 3;
                return <path key={i} d={`M${C.x} ${C.y}L${R.x - 16} ${y0}L${R.x - 16} ${y1}Z`}
                             fill={s.c} fillOpacity={0.2 + 0.08 * Math.sin(frame * 0.2 + i * 2)}
                             stroke={s.c} strokeWidth={4} strokeLinejoin="round" />;
              })}
              <circle cx={C.x} cy={C.y} r={20 + iAng.pulse * 60} fill={KIN.bg} stroke={AUREOLA} strokeWidth={6} />
            </g>
          ) : on(b(6) + 14, 6) > 0 ? (
            <circle cx={C.x} cy={C.y} r={20} fill={KIN.bg} stroke={AUREOLA} strokeWidth={6} />
          ) : null}

          <g transform={`translate(${R.x + R.w / 2} ${R.y + R.h / 2}) scale(${1 + iFim.pulse}) translate(${-R.w / 2} ${-R.h / 2})`}>
            {Array.from({ length: pilha }, (_, k) => pilha - 1 - k).map((k) => (
              <rect key={k} x={k * 13} y={-k * 13} width={R.w} height={R.h} rx={14}
                    fill={KIN.bg} stroke={k === 0 ? (enche > 0 ? KIN.gold : "#66768C") : KIN.gold}
                    strokeWidth={k === 0 ? 6 : 3.5} opacity={k === 0 ? 1 : 0.75}
                    strokeDasharray={enche > 0 || abre > 0 ? undefined : "18 14"}
                    strokeDashoffset={-frame * 0.6} />
            ))}
            {Array.from({ length: LINHAS }, (_, k) => {
              const t = interpolate(enche * LINHAS, [k, k + 1], [0, 1], { ...clamp, easing: OUT });
              if (t <= 0) return null;
              const w = (R.w - 80) * [1, 0.72, 0.9, 0.55, 0.84][k % 5];
              return <rect key={k} x={40} y={46 + k * 42} width={w * t} height={14} rx={7} fill={S[k % 3].c} />;
            })}
          </g>

          {S.map((s, i) => {
            const v = on(b(i), 9, SNAP);
            const ativo = on(b(5) + 12 + i * 4, 8);
            return (
              <g key={`s${i}`} transform={`translate(${s.x} ${s.y}) scale(${respira + ativo * 0.06 * Math.sin(frame * 0.3 + i)})`}>
                <circle r={SR} fill={KIN.bg} stroke={v > 0 ? s.c : "#66768C"} strokeWidth={v > 0 ? 6 : 3}
                        strokeDasharray={v > 0 ? undefined : "16 14"} strokeDashoffset={-frame * 0.8} />
                {v > 0 ? <circle r={SR} fill={s.c} fillOpacity={0.08 + 0.14 * ativo} /> : null}
                <g transform={`scale(${v * 1.25})`}><Icone k={i} c={s.c} /></g>
              </g>
            );
          })}

          <g transform={`translate(${L.x} ${L.y}) scale(${respira + iAc.pulse})`}>
            <circle r={L.r} fill={KIN.bg} stroke={AUREOLA} strokeWidth={lider > 0 ? 7 : 4}
                    opacity={0.55 + 0.45 * lider} />
            <circle r={L.r} fill={AUREOLA} fillOpacity={0.1 * lider} />
            <circle cy={-24} r={26} fill="none" stroke={AUREOLA} strokeWidth={6} opacity={0.6 + 0.4 * lider} />
            <path d="M-50 54Q-50 12 0 12Q50 12 50 54" fill="none" stroke={AUREOLA} strokeWidth={6}
                  strokeLinecap="round" opacity={0.6 + 0.4 * lider} />
            {frame >= b(5) ? [0, 1].map((k) => {
              const t = (((frame - b(5) - k * 27) % 54) + 54) % 54 / 30;
              return t < 1 ? <circle key={k} r={L.r + t * 90} fill="none" stroke={AUREOLA} strokeWidth={4} opacity={(1 - t) * 0.7} /> : null;
            }) : null}
          </g>
        </g>

        <Rot t={rotuloEspecialidades} x={700} y={84} fs={44} anchor="middle" fill={AUREOLA} o={on(b(3), 8)} />
        <Rot t={rotuloLider} x={L.x} y={L.y + L.r + 52} fs={46} anchor="middle" fill={AUREOLA} o={on(b(4), 8)} />
        <Rot t={rotuloEquipe} x={700} y={1004} fs={44} anchor="middle" fill={AUREOLA} o={on(b(6), 8)} />
        <Rot t={rotuloRelatorio} x={R.x + R.w / 2 + 20} y={84} fs={44} anchor="middle" fill={AUREOLA} o={on(b(9), 8)} />
      </svg>

      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {frame >= b(10) && frame < Math.min(D, b(10) + 28) ? (
          <div style={{ position: "absolute", left: R.x + R.w / 2, top: 540, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={b(10)} colors={[KIN.gold, KIN.green]} count={16} spread={220} />
          </div>
        ) : null}
      </div>
      {flash > 0.004 ? <Flash opacity={flash * 0.6} color={KIN.gold} at="70% 50%" /> : null}
    </AbsoluteFill>
  );
};

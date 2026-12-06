import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, countUp, Flash, KIN, OUT, Ricochet, SNAP, useImpact, Vignette } from "./fx";
import { AUREOLA, Rot } from "./kitB3";

const PRESO = "#8C9BB0";

const M = { x0: 150, x1: 270, top: 170, bot: 900 };
const Y85 = M.bot - (M.bot - M.top) * 0.085;
const P0 = { x: M.x1, y: Y85 };
const P1 = { x: 720, y: M.top };

const B = { x0: 860, x1: 1300, y0: 330, y1: 750 };
const MOD = { x0: 1420, x1: 1620, y0: 480, y1: 600 };
const LOCK = { x: 1520, y: 438 };
const GHOSTS = [
  { x: 1040, y: 205 }, { x: 1340, y: 205 }, { x: 1640, y: 205 },
  { x: 1040, y: 860 }, { x: 1340, y: 860 }, { x: 1640, y: 860 },
];

const star = (cx: number, cy: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (-90 + i * 36) * (Math.PI / 180);
    const rr = i % 2 ? r * 0.45 : r;
    return `${i ? "L" : "M"}${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`;
  }).join("") + "Z";

export const milEstrelasLiberaSaasSchema = z.object({
  durF: z.number().int().default(600),

  beats: z.array(z.number().int()).default([23, 79, 120, 145, 202, 286, 358, 463, 549, 577]),
  rotuloMeta: z.string().default("1.000 ESTRELAS"),
  rotuloModulo: z.string().default("MÓDULO SAAS"),
  rotuloDias: z.string().default("10 DIAS"),
  nivel: z.number().default(85),
});
export type MilEstrelasLiberaSaasProps = z.infer<typeof milEstrelasLiberaSaasSchema>;
export const milEstrelasLiberaSaasDefaults: MilEstrelasLiberaSaasProps = {
  durF: 600,
  beats: [23, 79, 120, 145, 202, 286, 358, 463, 549, 577],
  rotuloMeta: "1.000 ESTRELAS",
  rotuloModulo: "MÓDULO SAAS",
  rotuloDias: "10 DIAS",
  nivel: 85,
};

export const MotionMilEstrelasLiberaSaas: React.FC<MilEstrelasLiberaSaasProps> = ({
  beats, rotuloMeta, rotuloModulo, rotuloDias, nivel,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [fMil, fLiberar, fModulo, fTransf, fSaas, fMil2, fLibero, f85, f10, fBate] = beats;

  const iMod = useImpact(frame, fps, fModulo, { shake: 2 });
  const i85 = useImpact(frame, fps, f85, { shake: 2.4 });
  const iBate = useImpact(frame, fps, fBate, { shake: 4.2 });
  const shakeX = iMod.shakeX + i85.shakeX + iBate.shakeX;
  const shakeY = iMod.shakeY + i85.shakeY + iBate.shakeY;
  const flash = Math.max(iMod.flash * 0.5, i85.flash * 0.6, iBate.flash);

  const pop = (f: number, d = 10) => interpolate(frame, [f, f + d], [0, 1], { ...clamp, easing: SNAP });
  const bump = (f: number, d = 16) => interpolate(frame, [f, f + 3, f + d], [0, 1, 0], clamp);

  const metaOn = pop(fMil);
  const metaPulso = Math.max(bump(fMil, 20), bump(fMil2, 22), bump(fBate, 26));
  const respira = 0.5 + 0.5 * Math.sin(frame * 0.16);

  const FIO = `M${P1.x + 40} ${M.top}H800V295H${LOCK.x}V${LOCK.y - 52}`;
  const FIO_LEN = 40 + 125 + (LOCK.x - 800) + (LOCK.y - 52 - 295);
  const fioPulso = (f: number) => interpolate(frame, [f, f + 26], [0, 1], clamp);
  const pulsos = [fMil2, fLibero, fBate].map(fioPulso).filter((t) => t > 0 && t < 1);

  const modPulso = 1 + 0.07 * bump(fLiberar, 18) + 0.1 * bump(fModulo, 18) + 0.05 * bump(fSaas, 16);
  const tug = spring({ frame: frame - fLibero, fps, config: { damping: 7, mass: 0.6, stiffness: 180 } });
  const puxa = frame >= fLibero
    ? interpolate(frame, [fLibero, fLibero + 7, fLibero + 20], [0, -46, 0], clamp) * (1.15 - 0.15 * tug)
    : 0;
  const treme = (f: number, amp: number, d: number) =>
    frame >= f && frame < f + d ? Math.sin((frame - f) * 2.3) * amp * (1 - (frame - f) / d) : 0;
  const lockRot = treme(fLibero + 6, 9, 20) + treme(fBate, 16, 23) + Math.sin(frame * 0.11) * 1.2;

  const ghostT = (i: number) =>
    interpolate(frame, [fTransf + i * 7, fTransf + i * 7 + 16], [0, 1], { ...clamp, easing: OUT });

  const n = countUp(frame, f85, 14, nivel);
  const lvlY = M.bot - (M.bot - Y85) * (n / Math.max(1, nivel));

  const proj = interpolate(frame, [f10, fBate], [0, 1], clamp);
  const tip = { x: P0.x + (P1.x - P0.x) * proj, y: P0.y + (P1.y - P0.y) * proj };
  const L = Math.hypot(P1.x - P0.x, P1.y - P0.y);
  const nx = -(P1.y - P0.y) / L;
  const ny = (P1.x - P0.x) / L;

  const modCor = PRESO;
  const metaCor = KIN.gold;

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.gold} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="mel-glow" filterUnits="userSpaceOnUse" x={-200} y={-200} width={2320} height={1480}>
            <feGaussianBlur stdDeviation={3.2} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        <g transform={`translate(${shakeX} ${shakeY})`}>
          <g filter="url(#mel-glow)">
            <rect x={M.x0} y={M.top} width={M.x1 - M.x0} height={M.bot - M.top} rx={14}
                  fill="none" stroke={PRESO} strokeWidth={4} opacity={0.7} />
            {Array.from({ length: 9 }, (_, i) => {
              const y = M.bot - ((M.bot - M.top) * (i + 1)) / 10;
              return <line key={i} x1={M.x0} y1={y} x2={M.x0 + 26} y2={y} stroke={KIN.grid} strokeWidth={3} />;
            })}
            {Array.from({ length: 7 }, (_, i) => {
              const y = M.top + 24 + ((frame * 3.2 + i * 97) % (lvlY - M.top - 40));
              const x = M.x0 + 26 + ((i * 29) % 68);
              return <path key={i} d={star(x, y, 14)} fill={KIN.gold} opacity={0.55 + 0.3 * Math.sin(frame * 0.3 + i)} />;
            })}
            {n > 0.5 ? (
              <g>
                <rect x={M.x0 + 5} y={lvlY} width={M.x1 - M.x0 - 10} height={M.bot - lvlY - 5} rx={8}
                      fill={KIN.gold} fillOpacity={0.55 + 0.15 * respira} />
                <line x1={M.x0 - 16} y1={lvlY} x2={M.x1 + 16} y2={lvlY} stroke={KIN.gold} strokeWidth={5} strokeLinecap="round" />
              </g>
            ) : null}
            <line x1={M.x0 - 30} y1={M.top} x2={M.x0 - 30 + (P1.x + 70 - M.x0) * Math.max(0.28, metaOn)} y2={M.top}
                  stroke={metaCor} strokeWidth={5 + metaPulso * 5} strokeLinecap="round"
                  opacity={0.55 + 0.25 * respira + 0.2 * metaPulso} />
            <path d={star(94, 112, 24 * (1 + metaPulso * 0.35))} fill="none" stroke={metaCor} strokeWidth={4}
                  strokeLinejoin="round" opacity={0.5 + 0.5 * metaOn} />

            <path d={FIO} fill="none" stroke={metaCor} strokeWidth={3} strokeDasharray="10 12"
                  strokeDashoffset={-frame * 1.4} opacity={0.22 + 0.3 * metaOn} />
            {pulsos.map((t, k) => (
              <path key={k} d={FIO} fill="none" stroke={metaCor} strokeWidth={7} strokeLinecap="round"
                    strokeDasharray={`70 ${FIO_LEN}`} strokeDashoffset={-t * FIO_LEN} />
            ))}

            {proj > 0 ? (
              <g>
                <line x1={P0.x} y1={P0.y} x2={tip.x} y2={tip.y} stroke={KIN.cyan} strokeWidth={5}
                      strokeDasharray="16 13" strokeLinecap="round" />
                {Array.from({ length: 10 }, (_, i) => {
                  const t = (i + 1) / 10;
                  if (proj < t - 0.02) return null;
                  const x = P0.x + (P1.x - P0.x) * t;
                  const y = P0.y + (P1.y - P0.y) * t;
                  const k = 16 + 10 * interpolate(proj, [t - 0.02, t + 0.06, t + 0.2], [0, 1, 0], clamp);
                  return <line key={i} x1={x - nx * k} y1={y - ny * k} x2={x + nx * k} y2={y + ny * k}
                               stroke={KIN.cyan} strokeWidth={5} strokeLinecap="round" />;
                })}
                <circle cx={tip.x} cy={tip.y} r={10 + 5 * bump(fBate, 20)} fill={KIN.cyan} />
              </g>
            ) : null}

            <path d={`M${B.x0} ${B.y0}H${B.x1}V490H${B.x1 - 50}V590H${B.x1}V${B.y1}H${B.x0}Z`}
                  fill={KIN.gold} fillOpacity={0.05} stroke={KIN.gold} strokeWidth={5} strokeLinejoin="round" />
            <line x1={B.x0} y1={B.y0 + 62} x2={B.x1} y2={B.y0 + 62} stroke={KIN.gold} strokeWidth={3} opacity={0.6} />
            {[0, 1, 2].map((k) => <circle key={k} cx={B.x0 + 36 + k * 30} cy={B.y0 + 31} r={8} fill={KIN.gold} opacity={0.7} />)}
            {[0, 1, 2, 3].map((k) => {
              const vivo = 0.35 + 0.45 * Math.max(0, Math.sin(frame * 0.14 - k * 0.9));
              return (
                <g key={k} opacity={vivo}>
                  <circle cx={B.x0 + 52} cy={B.y0 + 122 + k * 74} r={16} fill="none" stroke={KIN.cyan} strokeWidth={3.5} />
                  <line x1={B.x0 + 88} y1={B.y0 + 122 + k * 74} x2={B.x0 + 88 + (k % 2 ? 190 : 250)} y2={B.y0 + 122 + k * 74}
                        stroke={KIN.cyan} strokeWidth={5} strokeLinecap="round" />
                </g>
              );
            })}
            <line x1={B.x1 + 6} y1={540} x2={MOD.x0 - 56 + puxa} y2={540} stroke={PRESO} strokeWidth={3}
                  strokeDasharray="6 10" strokeDashoffset={frame * 0.8} opacity={0.6} />

            {GHOSTS.map((g, i) => {
              const t = ghostT(i);
              if (t <= 0) return null;
              const topo = g.y < 540;
              const ox = (B.x0 + B.x1) / 2;
              const oy = topo ? B.y0 : B.y1;
              const gx = ox + (g.x - ox) * t;
              const gy = oy + (g.y - oy) * t;
              const tag = pop(fSaas + i * 3, 9);
              const flick = 0.5 + 0.14 * Math.sin(frame * 0.2 + i * 1.7);
              return (
                <g key={i}>
                  <line x1={ox + (g.x - ox) * 0.12} y1={oy} x2={gx} y2={gy + (topo ? 58 : -58)} stroke={KIN.cyan}
                        strokeWidth={3} strokeDasharray="5 11" strokeDashoffset={-frame} opacity={0.35 * t} />
                  <g transform={`translate(${gx} ${gy}) scale(${0.4 + 0.6 * t})`} opacity={flick * t}>
                    <rect x={-105} y={-58} width={210} height={116} rx={10} fill={KIN.bg} stroke={KIN.cyan}
                          strokeWidth={4} strokeDasharray="14 9" />
                    <line x1={-105} y1={-30} x2={105} y2={-30} stroke={KIN.cyan} strokeWidth={3} />
                    <circle cx={-74} cy={8} r={11} fill="none" stroke={KIN.cyan} strokeWidth={3} />
                    <line x1={-50} y1={8} x2={30} y2={8} stroke={KIN.cyan} strokeWidth={4} strokeLinecap="round" />
                    <line x1={-84} y1={36} x2={-10} y2={36} stroke={KIN.cyan} strokeWidth={4} strokeLinecap="round" />
                  </g>
                  {tag > 0 ? (
                    <g transform={`translate(${g.x + 92} ${g.y + 34}) rotate(-12) scale(${tag})`}>
                      <path d="M-44 0L-22 -26H44V26H-22Z" fill={KIN.bg} stroke={KIN.green} strokeWidth={4} strokeLinejoin="round" />
                      <circle cx={-22} cy={0} r={5} fill={KIN.green} />
                      <text x={14} y={1} textAnchor="middle" dominantBaseline="central" fontSize={36} fontWeight={800}
                            fontFamily="sans-serif" fill={KIN.green}>$</text>
                    </g>
                  ) : null}
                </g>
              );
            })}

            <g transform={`translate(${puxa} 0)`}>
              <g transform={`translate(1520 540) scale(${modPulso}) translate(-1520 -540)`}>
                <path d={`M${MOD.x0} ${MOD.y0}H${MOD.x1}V${MOD.y1}H${MOD.x0}V590H${MOD.x0 - 50}V490H${MOD.x0}Z`}
                      fill={modCor} fillOpacity={0.1} stroke={modCor} strokeWidth={5} strokeLinejoin="round" />
                {[0, 1, 2, 3].map((k) => (
                  <rect key={k} x={1462 + (k % 2) * 64} y={500 + Math.floor(k / 2) * 44} width={52} height={34} rx={6}
                        fill="none" stroke={modCor} strokeWidth={3.5} opacity={0.75} />
                ))}
                <g transform={`rotate(${lockRot} ${LOCK.x} ${LOCK.y + 30})`}>
                  <path d={`M${LOCK.x - 22} ${LOCK.y - 8}V${LOCK.y - 26}A22 22 0 0 1 ${LOCK.x + 22} ${LOCK.y - 26}V${LOCK.y - 8}`}
                        fill="none" stroke={KIN.red} strokeWidth={8} strokeLinecap="round" />
                  <rect x={LOCK.x - 38} y={LOCK.y - 10} width={76} height={60} rx={10} fill={KIN.bg} stroke={KIN.red} strokeWidth={7} />
                  <circle cx={LOCK.x} cy={LOCK.y + 14} r={8} fill={KIN.red} />
                  <line x1={LOCK.x} y1={LOCK.y + 16} x2={LOCK.x} y2={LOCK.y + 34} stroke={KIN.red} strokeWidth={6} strokeLinecap="round" />
                </g>
              </g>
            </g>
          </g>

          <Rot t={rotuloMeta} x={132} y={112} fs={46} o={metaOn} fill={KIN.gold} />
          <Rot t={rotuloModulo} x={1520 + puxa} y={652} fs={40} o={pop(fModulo, 8)} anchor="middle" fill={AUREOLA} />
          <Rot t={String(Math.round(n))} x={M.x0 - 30} y={lvlY} fs={60} o={n > 0.5 ? 1 : 0} anchor="end" fill={KIN.gold} />
          <Rot t={rotuloDias} x={560} y={640} fs={48} o={pop(f10, 8)} fill={KIN.cyan} />
        </g>
      </svg>

      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {frame >= fBate && frame < fBate + 28 ? (
          <div style={{ position: "absolute", left: P1.x, top: P1.y, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={fBate} colors={[KIN.gold, KIN.cyan]} count={16} spread={170} />
          </div>
        ) : null}
        {frame >= f85 && frame < f85 + 28 ? (
          <div style={{ position: "absolute", left: (M.x0 + M.x1) / 2, top: Y85, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={f85 + 12} colors={[KIN.gold, KIN.gold]} count={10} spread={90} />
          </div>
        ) : null}
      </div>
      {flash > 0.004 ? <Flash opacity={flash * 0.6} color={KIN.gold} at="30% 30%" /> : null}
    </AbsoluteFill>
  );
};

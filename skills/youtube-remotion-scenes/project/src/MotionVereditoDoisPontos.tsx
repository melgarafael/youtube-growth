import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, useImpact, Vignette } from "./fx";
import { AUREOLA, Rot } from "./kitB3";

const BEATS = [33, 60, 99, 123, 159, 219, 246, 279, 363, 384, 447, 480, 525, 549, 594, 627];

export const vereditoDoisPontosSchema = z.object({
  durF: z.number().int().default(681),
  beats: z.array(z.number()).default(BEATS),
  rotuloLicenca: z.string().default("LICENÇA"),
  rotuloFork: z.string().default("FORK"),
  rotuloVender: z.string().default("VENDER"),
  rotuloVps: z.string().default("VPS"),
  rotuloLider: z.string().default("LÍDER"),
  rotuloPaperclip: z.string().default("PAPERCLIP"),
});
export type VereditoDoisPontosProps = z.infer<typeof vereditoDoisPontosSchema>;
export const vereditoDoisPontosDefaults: VereditoDoisPontosProps = {
  durF: 681,
  beats: BEATS,
  rotuloLicenca: "LICENÇA",
  rotuloFork: "FORK",
  rotuloVender: "VENDER",
  rotuloVps: "VPS",
  rotuloLider: "LÍDER",
  rotuloPaperclip: "PAPERCLIP",
};

const P1 = { x: 60, w: 870 };
const P2 = { x: 990, w: 870 };
const PY = 190, PH = 830;
const NIVEL_Y = [500, 650, 790, 910];
const NIVEL_R = [34, 22, 14, 9];
const LID = { x: P2.x + P2.w / 2, y: 320, r: 62 };
const noX = (l: number, j: number) => P2.x + (P2.w * (j + 0.5)) / (3 * 2 ** l);

const Lampada: React.FC<{ x: number; y: number; t: number; pulse: number; frame: number }> = ({ x, y, t, pulse, frame }) => (
  <g transform={`translate(${x} ${y}) scale(${1 + pulse * 1.6})`}>
    <circle r={50} fill={KIN.green} fillOpacity={0.22 * t} stroke={t > 0 ? KIN.green : "#66768C"}
            strokeWidth={t > 0 ? 7 : 4} strokeDasharray={t > 0 ? undefined : "14 12"} strokeDashoffset={-frame * 0.7} />
    <path d="M-24 2L-7 20L26 -18" fill="none" stroke={KIN.green} strokeWidth={10} strokeLinecap="round"
          strokeLinejoin="round" strokeDasharray={80} strokeDashoffset={80 * (1 - t)} opacity={t > 0 ? 1 : 0} />
  </g>
);

export const MotionVereditoDoisPontos: React.FC<VereditoDoisPontosProps> = ({
  durF, beats, rotuloLicenca, rotuloFork, rotuloVender, rotuloVps, rotuloLider, rotuloPaperclip,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = (i: number) => beats[i] ?? BEATS[i];
  const D = durF;
  const on = (f: number, d = 10, e = OUT) => interpolate(frame, [f, f + d], [0, 1], { ...clamp, easing: e });

  const i1 = useImpact(frame, fps, b(8), { shake: 4, pulse: 0.16 });
  const i2 = useImpact(frame, fps, b(15), { shake: 7, pulse: 0.22 });
  const iV = useImpact(frame, fps, b(7), { shake: 3 });
  const shakeX = i1.shakeX + i2.shakeX + iV.shakeX;
  const shakeY = i1.shakeY + i2.shakeY + iV.shakeY;
  const flash = Math.max(i1.flash, i2.flash);

  const ativo1 = on(b(0), 8);
  const ativo2 = on(b(9), 8);
  const bloco = on(b(1), 9, SNAP);
  const fork = on(b(2), 14);
  const plat = on(b(3), 10, SNAP);
  const tag = on(b(4), 9, SNAP);
  const laje = on(b(7), 9, SNAP);
  const pouso = on(b(7), 8) * 40;
  const lider = on(b(10), 9, SNAP);
  const balanco = Math.sin(frame * 0.13) * 7 + (on(b(5), 6) - on(b(5) + 6, 12)) * 16 + (on(b(6), 6) - on(b(6) + 6, 12)) * -16;
  const nivelOn = [b(11), b(12), b(13), b(14)];

  const FORK_D = "M300 440V520C300 600 420 560 470 620";
  const px = 470, py = 520 + pouso;

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.gold} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="vdp-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
            <feGaussianBlur stdDeviation={3.5} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g transform={`translate(${shakeX} ${shakeY})`} filter="url(#vdp-glow)">
          {[{ p: P1, a: ativo1 }, { p: P2, a: ativo2 }].map(({ p, a }, k) => (
            <rect key={k} x={p.x} y={PY} width={p.w} height={PH} rx={26} fill={KIN.gold} fillOpacity={0.03 * a}
                  stroke={a > 0 ? KIN.gold : "#66768C"} strokeWidth={a > 0 ? 5 : 4}
                  strokeDasharray={a > 0 ? undefined : "22 16"} strokeDashoffset={-frame * 0.8}
                  opacity={0.85 + 0.15 * a} />
          ))}
          <Lampada x={P1.x + P1.w - 80} y={110} t={on(b(8), 10)} pulse={i1.pulse} frame={frame} />
          <Lampada x={P2.x + P2.w - 80} y={110} t={on(b(15), 10)} pulse={i2.pulse} frame={frame} />

          {bloco > 0 ? (
            <g transform={`translate(300 370) scale(${bloco})`}>
              <rect x={-190} y={-70} width={380} height={140} rx={18} fill={KIN.cyan} fillOpacity={0.1}
                    stroke={KIN.cyan} strokeWidth={6} />
            </g>
          ) : null}
          {fork > 0 ? (
            <g>
              <path d={FORK_D} fill="none" stroke={KIN.gold} strokeWidth={8} strokeLinecap="round"
                    pathLength={1} strokeDasharray={1} strokeDashoffset={1 - fork} />
              <path d={FORK_D} fill="none" stroke={AUREOLA} strokeWidth={5} strokeLinecap="round"
                    pathLength={1} strokeDasharray="0.08 0.92" strokeDashoffset={-frame * 0.03} opacity={fork >= 1 ? 0.9 : 0} />
              <circle cx={300} cy={440} r={14} fill={KIN.bg} stroke={KIN.gold} strokeWidth={6} />
            </g>
          ) : null}
          {laje > 0 ? (
            <g transform={`translate(0 ${(1 - laje) * 120})`} opacity={laje}>
              <rect x={410} y={800} width={480} height={150} rx={14} fill={KIN.green} fillOpacity={0.1}
                    stroke={KIN.green} strokeWidth={6} />
              {[0, 1, 2].map((k) => (
                <g key={k}>
                  <line x1={440} y1={836 + k * 38} x2={600} y2={836 + k * 38} stroke={KIN.green} strokeWidth={4} opacity={0.6} />
                  <circle cx={632} cy={836 + k * 38} r={8} fill={KIN.green}
                          opacity={0.35 + 0.65 * Math.max(0, Math.sin(frame * 0.3 + k * 2))} />
                </g>
              ))}
            </g>
          ) : null}
          {plat > 0 ? (
            <g transform={`translate(${px + 190} ${py + 120}) scale(${plat * (1 + i1.pulse * 0.4)}) translate(${-190} ${-120})`}>
              <rect x={0} y={0} width={380} height={240} rx={16} fill={KIN.bg} stroke={KIN.gold} strokeWidth={6} />
              <line x1={0} y1={48} x2={380} y2={48} stroke={KIN.gold} strokeWidth={4} />
              {[0, 1, 2].map((k) => <circle key={k} cx={28 + k * 28} cy={24} r={7} fill={KIN.gold} />)}
              <rect x={24} y={72} width={110} height={144} rx={8} fill={KIN.gold} fillOpacity={0.18} stroke={KIN.gold} strokeWidth={3} />
              {[0, 1, 2].map((k) => (
                <rect key={k} x={156} y={76 + k * 48} width={200 * [1, 0.7, 0.85][k]} height={24} rx={8} fill={KIN.gold}
                      opacity={0.35 + 0.3 * Math.sin(frame * 0.15 + k)} />
              ))}
              {tag > 0 ? (
                <g transform={`translate(340 -6) rotate(${balanco}) scale(${tag})`}>
                  <line x1={0} y1={0} x2={0} y2={-40} stroke={KIN.green} strokeWidth={4} />
                  <path d="M-126 -132H126V-64L96 -40H-96L-126 -64Z" transform="rotate(180 0 -86)" fill={KIN.bg}
                        stroke={KIN.green} strokeWidth={6} strokeLinejoin="round" />
                  <circle cx={0} cy={-54} r={7} fill="none" stroke={KIN.green} strokeWidth={4} />
                </g>
              ) : null}
            </g>
          ) : null}

          {NIVEL_Y.map((y, l) => {
            const n = 3 * 2 ** l;
            const r = NIVEL_R[l];
            return Array.from({ length: n }, (_, j) => {
              const v = on(nivelOn[l] + (j % 6) * 2, 10);
              if (v <= 0) return null;
              const x = noX(l, j);
              const x0 = l === 0 ? LID.x : noX(l - 1, Math.floor(j / 2));
              const y0 = l === 0 ? LID.y + LID.r : NIVEL_Y[l - 1] + NIVEL_R[l - 1];
              const u = (frame * 0.028 + j * 0.37 + l * 0.2) % 1;
              const cor = l === 0 ? KIN.gold : KIN.cyan;
              return (
                <g key={`${l}-${j}`}>
                  <line x1={x0} y1={y0} x2={x0 + (x - x0) * v} y2={y0 + (y - r - y0) * v} stroke={cor}
                        strokeWidth={l < 2 ? 5 : 3.5} opacity={0.75} />
                  {v >= 1 ? <circle cx={x0 + (x - x0) * u} cy={y0 + (y - r - y0) * u} r={l < 2 ? 7 : 5} fill={AUREOLA} /> : null}
                  <rect x={x - r * v} y={y - r * v} width={2 * r * v} height={2 * r * v} rx={r * 0.3}
                        fill={cor} fillOpacity={0.14 + 0.5 * i2.pulse} stroke={cor} strokeWidth={l < 2 ? 5 : 3.5} />
                </g>
              );
            });
          })}
          <g transform={`translate(${LID.x} ${LID.y}) scale(${(0.9 + 0.1 * lider) * (1 + i2.pulse)})`}
             opacity={0.35 + 0.65 * lider}>
            <circle r={LID.r} fill={KIN.bg} stroke={lider > 0 ? AUREOLA : "#66768C"} strokeWidth={lider > 0 ? 7 : 4}
                    strokeDasharray={lider > 0 ? undefined : "14 12"} strokeDashoffset={-frame * 0.7} />
            <circle cy={-16} r={16} fill="none" stroke={AUREOLA} strokeWidth={5} />
            <path d="M-30 34Q-30 8 0 8Q30 8 30 34" fill="none" stroke={AUREOLA} strokeWidth={5} strokeLinecap="round" />
            {frame >= b(11) ? [0, 1].map((k) => {
              const t = (((frame - b(11) - k * 24) % 48) + 48) % 48 / 28;
              return t < 1 ? <circle key={k} r={LID.r + t * 70} fill="none" stroke={AUREOLA} strokeWidth={4} opacity={(1 - t) * 0.7} /> : null;
            }) : null}
          </g>
        </g>

        <g transform={`translate(${shakeX} ${shakeY})`}>
          <Rot t={rotuloLicenca} x={P1.x + 20} y={110} fs={68} fill={KIN.gold} o={on(b(0), 8)} />
          <Rot t={rotuloPaperclip} x={300} y={370} fs={48} anchor="middle" fill={AUREOLA} o={bloco} />
          <Rot t={rotuloFork} x={150} y={560} fs={46} fill={KIN.gold} o={on(b(2), 8)} />
          {tag > 0 ? (
            <g transform={`translate(${px + 340} ${py - 6}) rotate(${balanco})`}>
              <Rot t={rotuloVender} x={0} y={-92} fs={40} anchor="middle" fill={KIN.green} o={tag} />
            </g>
          ) : null}
          <Rot t={rotuloVps} x={770} y={875} fs={64} anchor="middle" fill={KIN.green} o={laje} />
          <Rot t={rotuloLider} x={P2.x + 20} y={110} fs={68} fill={KIN.gold} o={on(b(10), 8)} />
        </g>
      </svg>

      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {[{ f: b(8), x: P1.x + P1.w - 80 }, { f: b(15), x: P2.x + P2.w - 80 }].map(({ f, x }) =>
          frame >= f && frame < Math.min(D, f + 28) ? (
            <div key={f} style={{ position: "absolute", left: x, top: 110, width: 0, height: 0 }}>
              <Ricochet frame={frame} fps={fps} impactFrame={f} colors={[KIN.green, KIN.gold]} count={16} spread={200} />
            </div>
          ) : null)}
      </div>
      {flash > 0.004 ? <Flash opacity={flash * 0.65} color={KIN.green} at={frame >= b(15) ? "75% 30%" : "28% 30%"} /> : null}
    </AbsoluteFill>
  );
};

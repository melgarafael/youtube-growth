import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

const BEATS = [98, 127, 170, 211, 254, 307, 358, 389, 458, 504];

export const ligacaoNaoPausaSchema = z.object({
  durF: z.number().int().default(625),
  beats: z.array(z.number().int()).default(BEATS),
});
export type LigacaoNaoPausaProps = z.infer<typeof ligacaoNaoPausaSchema>;
export const ligacaoNaoPausaDefaults: LigacaoNaoPausaProps = { durF: 625, beats: BEATS };

const P = { x: 300, y: 540 };
const C = { x: 960, y: 540 };
const H = { x: 1620, y: 540 };
const TOP = 150;
const BOT = 930;
const APAGADO = "#4A5565";

const Rotulo: React.FC<{ x: number; y: number; t: string; cor: string; op: number; px?: number }> = ({
  x, y, t, cor, op, px = 38,
}) => (
  <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800}
    fontSize={px} letterSpacing={3} fill={cor} opacity={op}>{t}</text>
);

const Onda: React.FC<{ x0: number; x1: number; y: number; amp: number; f: number; cor: string; passo?: number }> = ({
  x0, x1, y, amp, f, cor, passo = 19,
}) => {
  const n = Math.floor((x1 - x0) / passo);
  return (
    <>
      {Array.from({ length: n + 1 }, (_, i) => {
        const h = 8 + amp * Math.abs(Math.sin(i * 0.83 - f * 0.31) * Math.sin(i * 0.29 + f * 0.13));
        return <line key={i} x1={x0 + i * passo} x2={x0 + i * passo} y1={y - h} y2={y + h}
          stroke={cor} strokeWidth={6} strokeLinecap="round" />;
      })}
    </>
  );
};

const Pessoa: React.FC<{ cor: string; fone?: boolean }> = ({ cor, fone }) => (
  <g fill="none" stroke={cor} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
    <circle cx={0} cy={-62} r={48} />
    <path d="M-104 112 Q-104 14 0 14 Q104 14 104 112" />
    {fone ? <rect x={44} y={-112} width={34} height={72} rx={9} transform="rotate(14 61 -76)" fill={KIN.bg} /> : null}
  </g>
);

export const MotionLigacaoNaoPausa: React.FC<LigacaoNaoPausaProps> = ({ durF, beats }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = (i: number) => beats[i] ?? BEATS[i];
  const ent = (f: number, d = 12) => interpolate(frame, [f, f + d], [0, 1], { ...clamp, easing: OUT });
  const snap = (f: number) => spring({ frame: frame - f, fps, config: { damping: 11, mass: 0.6, stiffness: 170 } });

  const cam = interpolate(frame, [b(0) - 8, b(1) + 6], [1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const real = useImpact(frame, fps, b(6), { shake: 5, pulse: 0.1 });
  const acende = useImpact(frame, fps, b(8), { shake: 2.4, pulse: 0.14 });

  const alerta = ent(b(0), 8) * (1 - ent(b(8), 14));
  const humanoOn = ent(b(8), 10);
  const corHumano = humanoOn > 0.5 ? KIN.gold : APAGADO;

  const chatOp = ent(b(2), 10) * interpolate(frame, [b(5), b(5) + 14, b(7), b(7) + 14], [1, 0.55, 0.55, 0.3], clamp);
  const ligOp = ent(b(5), 10) * interpolate(frame, [b(7), b(7) + 14], [1, 0.4], clamp);
  const pausado = frame >= b(3);
  const fChat = pausado ? b(3) : frame;

  const voo = interpolate(frame, [b(7) + 16, b(8)], [0, 1], { ...clamp, easing: SUCK });
  const balaoX = C.x + 60 + (H.x - 150 - C.x - 60) * voo;
  const balaoY = C.y - 150 - 110 * Math.sin(Math.PI * voo);
  const balaoS = snap(b(7)) * (1 - ent(b(8) - 2, 5));

  const corePulse = 1 + 0.05 * Math.sin(frame * 0.2) + real.pulse + acende.pulse * 0.5;
  const segura = ent(b(9), 14);

  const baloes = [
    { x: 480, y: TOP - 38, w: 220, cor: KIN.paper },
    { x: 700, y: TOP + 38, w: 190, cor: KIN.green },
    { x: 900, y: TOP - 38, w: 240, cor: KIN.paper },
    { x: 1060, y: TOP + 38, w: 180, cor: KIN.green },
  ];

  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <AbsoluteFill style={{ transform: `translate(${real.shakeX + acende.shakeX}px, ${real.shakeY + acende.shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="lnp-glow" filterUnits="userSpaceOnUse" x={-800} y={-400} width={3600} height={1900}>
              <feGaussianBlur stdDeviation={5} result="g" />
              <feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <g filter="url(#lnp-glow)"
            transform={`translate(${960 + 330 * cam} 540) scale(${1 + 0.14 * cam}) translate(-960 -540)`}>

            <g opacity={chatOp}>
              <Rotulo x={P.x} y={TOP} t="WHATSAPP" cor={KIN.green} op={ent(b(2) + 12)} />
              {baloes.map((q, i) => {
                const s = snap(b(2) + i * 7);
                const bob = pausado ? 0 : Math.sin(fChat * 0.2 + i) * 4;
                return (
                  <g key={i} transform={`translate(${q.x} ${q.y + bob}) scale(${s})`} opacity={pausado ? 0.7 : 1}>
                    <rect x={0} y={-30} width={q.w} height={60} rx={22} fill="none" stroke={q.cor} strokeWidth={4} />
                    <path d={`M22 -8 H${q.w - 26} M22 10 H${q.w * 0.6}`} stroke={q.cor} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
                  </g>
                );
              })}
              <g transform={`translate(1360 ${TOP}) scale(${snap(b(3))})`}>
                <circle r={56} fill={KIN.bg} stroke={KIN.gold} strokeWidth={6} />
                <rect x={-22} y={-26} width={15} height={52} rx={4} fill={KIN.gold} />
                <rect x={7} y={-26} width={15} height={52} rx={4} fill={KIN.gold} />
              </g>
              <g transform={`translate(1640 ${TOP}) scale(${snap(b(4))})`}>
                <rect x={-110} y={-48} width={220} height={96} rx={30} fill="none" stroke={KIN.paper}
                  strokeWidth={4} strokeDasharray="14 12" opacity={0.6 + 0.3 * Math.sin(frame * 0.15)} />
                <circle r={28} fill="none" stroke={KIN.gold} strokeWidth={5} />
                <line x1={0} y1={0} x2={0} y2={-18} stroke={KIN.gold} strokeWidth={5} strokeLinecap="round"
                  transform={`rotate(${(frame - b(4)) * 1.2})`} />
                <line x1={0} y1={0} x2={12} y2={0} stroke={KIN.gold} strokeWidth={5} strokeLinecap="round" />
              </g>
            </g>

            <g opacity={ligOp}>
              <Rotulo x={P.x} y={BOT} t="LIGAÇÃO" cor={KIN.cyan} op={1} />
              <Onda x0={480} x1={1240} y={BOT} amp={62} f={frame} cor={KIN.cyan} passo={20} />
              <g transform={`translate(1360 ${BOT}) scale(${snap(b(5) + 16) * (1 + real.pulse)})`}>
                <rect x={-9} y={-76} width={18} height={18} rx={4} fill={KIN.gold} />
                <circle r={56} fill={KIN.bg} stroke={KIN.gold} strokeWidth={6} />
                <line x1={0} y1={0} x2={0} y2={-40} stroke={KIN.paper} strokeWidth={6} strokeLinecap="round"
                  transform={`rotate(${(frame - b(5)) * 12})`} />
                <circle r={6} fill={KIN.paper} />
              </g>
              <g transform={`translate(1640 ${BOT}) scale(${interpolate(snap(b(6)), [0, 1], [1.6, 1])})`} opacity={ent(b(6), 4)}>
                <Rotulo x={0} y={0} t="TEMPO REAL" cor={KIN.gold} op={1} px={46} />
              </g>
            </g>

            <g opacity={0.85 + 0.15 * segura}>
              <Onda x0={440} x1={810} y={P.y} amp={48 + 26 * segura} f={frame} cor={segura > 0.5 ? KIN.gold : KIN.cyan} />
            </g>
            <g transform={`translate(${P.x} ${P.y})`}><Pessoa cor={KIN.paper} fone /></g>
            <Rotulo x={P.x} y={P.y + 170} t="PACIENTE" cor={KIN.paper} op={0.35 + 0.65 * ent(50)} />

            <g transform={`translate(${C.x} ${C.y}) scale(${corePulse})`}>
              <circle r={132} fill="none" stroke={alerta > 0.05 ? KIN.red : KIN.cyan} strokeWidth={4}
                strokeDasharray="60 34" opacity={0.75} transform={`rotate(${frame * 1.1})`} />
              <circle r={92} fill="none" stroke={KIN.cyan} strokeWidth={5} strokeDasharray="120 46"
                transform={`rotate(${-frame * 1.7})`} />
              {Array.from({ length: 12 }, (_, i) => {
                const a = (i * Math.PI) / 6;
                const r1 = 40 + 10 * Math.sin(frame * 0.25 + i);
                return <line key={i} x1={Math.cos(a) * 30} y1={Math.sin(a) * 30} x2={Math.cos(a) * (r1 + 22)}
                  y2={Math.sin(a) * (r1 + 22)} stroke={KIN.cyan} strokeWidth={4} strokeLinecap="round" opacity={0.8} />;
              })}
              <circle r={24} fill={KIN.paper} />
            </g>
            <Rotulo x={C.x} y={C.y + 190} t="IA" cor={KIN.cyan} op={0.35 + 0.65 * ent(26)} px={44} />

            <g transform={`translate(${C.x + 118} ${C.y - 128}) scale(${snap(b(0)) * (1 + 0.12 * Math.sin(frame * 0.5))})`} opacity={alerta}>
              <path d="M0 -50 L52 40 L-52 40 Z" fill={KIN.bg} stroke={KIN.red} strokeWidth={7} strokeLinejoin="round" />
              <line x1={0} y1={-18} x2={0} y2={10} stroke={KIN.red} strokeWidth={8} strokeLinecap="round" />
              <circle cx={0} cy={25} r={5} fill={KIN.red} />
            </g>

            <g opacity={ent(b(1), 14) * (0.5 + 0.5 * humanoOn)}>
              <g transform={`translate(${H.x} ${H.y}) scale(${0.86 + 0.14 * humanoOn + acende.pulse})`}>
                <Pessoa cor={corHumano} />
              </g>
              <Rotulo x={H.x} y={H.y + 170} t="HUMANO" cor={corHumano} op={1} />
            </g>
            <circle cx={H.x} cy={H.y - 10} r={110 + 150 * ent(b(8), 22)} fill="none" stroke={KIN.green} strokeWidth={5}
              opacity={frame >= b(8) ? 1 - ent(b(8), 22) : 0} />

            <line x1={C.x + 150} y1={C.y} x2={C.x + 150 + (H.x - 130 - C.x - 150) * ent(b(7), 20)} y2={C.y}
              stroke={humanoOn > 0.5 ? KIN.gold : APAGADO} strokeWidth={4} strokeDasharray="6 18" strokeLinecap="round"
              strokeDashoffset={frame * 1.5} opacity={ent(b(7), 6)} />

            <g transform={`translate(${balaoX} ${balaoY}) scale(${balaoS})`}>
              <path d="M-74 -44 H74 a22 22 0 0 1 22 22 V16 a22 22 0 0 1 -22 22 H-30 L-62 68 V38 H-74 a22 22 0 0 1 -22 -22 V-22 a22 22 0 0 1 22 -22 Z"
                fill={KIN.bg} stroke={KIN.green} strokeWidth={6} strokeLinejoin="round" />
              <path d="M-58 -14 H58 M-58 10 H18" stroke={KIN.green} strokeWidth={6} strokeLinecap="round" />
            </g>

            {frame >= b(9) + 10
              ? [0, 1, 2].map((i) => {
                  const t = (((frame - b(9) - 10) + i * 14) % 42) / 42;
                  return <circle key={i} cx={H.x - 130 - (H.x - 130 - C.x - 150) * t} cy={C.y} r={11}
                    fill={KIN.gold} opacity={Math.sin(Math.PI * t)} />;
                })
              : null}
          </g>
        </svg>
        <div style={{ position: "absolute", inset: 0, transform: "translate(400px, 390px)" }}>
          <Ricochet frame={frame} fps={fps} impactFrame={b(6)} colors={[KIN.gold, KIN.cyan]} spread={130} />
        </div>
        <div style={{ position: "absolute", inset: 0, transform: "translate(660px, -10px)" }}>
          <Ricochet frame={frame} fps={fps} impactFrame={b(8)} colors={[KIN.green, KIN.gold]} count={10} spread={110} />
        </div>
      </AbsoluteFill>
      <Flash opacity={real.flash} color={KIN.gold} at="72% 86%" />
      <Flash opacity={acende.flash * 0.7} color={KIN.green} at="84% 50%" />
    </AbsoluteFill>
  );
};

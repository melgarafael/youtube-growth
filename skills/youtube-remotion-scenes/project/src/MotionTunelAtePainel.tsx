import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SUCK, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const tunelAtePainelSchema = z.object({
  durF: z.number(),

  beats: z.array(z.number()),
  impactFrame: z.number(),
  endereco: z.string(),
  labels: z.array(z.string()),
});
export type TunelAtePainelProps = z.infer<typeof tunelAtePainelSchema>;
export const tunelAtePainelDefaults: TunelAtePainelProps = {
  durF: 315,
  beats: [92, 109, 223, 265],
  impactFrame: 307,
  endereco: "localhost:3100",
  labels: ["VPS", "túnel"],
};

const NAV = { x: 90, y: 240, w: 640, h: 600, bar: 96 };
const VPS = { x: 1270, y: 220, w: 560, h: 640 };
const TUBO = { x0: 1270, x1: 730, y: 560, r: 84 };
const P = { w: 300, h: 200 };
const ORIGEM = { x: 1550, y: 560 };
const DESTINO = { x: NAV.x + NAV.w / 2, y: NAV.y + NAV.bar + (NAV.h - NAV.bar) / 2 };

const Painel: React.FC<{ frame: number; cor: string; alpha: number }> = ({ frame, cor, alpha }) => (
  <g opacity={alpha}>
    <rect x={-P.w / 2} y={-P.h / 2} width={P.w} height={P.h} rx={14} fill={KIN.bg} fillOpacity={0.9} stroke={cor} strokeWidth={4} />
    <line x1={-P.w / 2} y1={-P.h / 2 + 40} x2={P.w / 2} y2={-P.h / 2 + 40} stroke={cor} strokeWidth={3} />
    <circle cx={-P.w / 2 + 24} cy={-P.h / 2 + 20} r={7} fill={cor} />
    {[0, 1, 2, 3].map((i) => {
      const h = 46 + 34 * Math.abs(Math.sin(frame * 0.09 + i * 1.3));
      return <rect key={i} x={-120 + i * 34} y={70 - h} width={22} height={h} rx={4} fill={i === 2 ? KIN.gold : cor} fillOpacity={0.85} />;
    })}
    <line x1={36} y1={-20} x2={122} y2={-20} stroke={cor} strokeWidth={5} strokeLinecap="round" />
    <line x1={36} y1={12} x2={100} y2={12} stroke={cor} strokeWidth={5} strokeLinecap="round" opacity={0.6} />
    <line x1={36} y1={44} x2={116} y2={44} stroke={cor} strokeWidth={5} strokeLinecap="round" opacity={0.6} />
  </g>
);

export const MotionTunelAtePainel: React.FC<TunelAtePainelProps> = ({
  durF, beats, impactFrame, endereco, labels,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [bTunel, bPainel, bBarra, bDigita] = beats;
  const imp = Math.min(impactFrame, durF - 6);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, imp, { shake: 4, pulse: 0.1 });

  const cresce = interpolate(frame, [bTunel, bTunel + 16], [0, 1], { ...clamp, easing: SUCK });
  const xPonta = TUBO.x0 + (TUBO.x1 - TUBO.x0) * cresce;
  const rotTunel = spring({ frame: frame - bTunel - 6, fps, config: { damping: 14 } });

  const chega = bPainel + 51;
  const p = interpolate(frame, [bPainel, chega], [0, 1], { ...clamp, easing: Easing_inOut });
  const px = interpolate(p, [0, 0.12, 0.82, 1], [ORIGEM.x, TUBO.x0 - 10, TUBO.x1 + 10, DESTINO.x]);
  const py = interpolate(p, [0, 0.82, 1], [TUBO.y, TUBO.y, DESTINO.y]);
  const pouso = spring({ frame: frame - chega + 6, fps, config: { damping: 11, stiffness: 140 } });
  const ps = interpolate(p, [0, 0.12, 0.82, 1], [1, 0.52, 0.52, 1]) + (p >= 0.82 ? 0.72 * pouso : 0);
  const viajando = frame >= bPainel;
  const acesoNav = interpolate(frame, [chega - 4, chega + 8], [0, 1], clamp);
  const batida = interpolate(frame - chega, [0, 3, 16], [0, 1, 0], clamp);

  const barraOn = interpolate(frame, [bBarra, bBarra + 8], [0, 1], { ...clamp, easing: OUT });
  const n = Math.max(0, Math.min(endereco.length, Math.floor((frame - bDigita) / 3) + 1));
  const texto = frame >= bDigita ? endereco.slice(0, n) : "";
  const tecla = frame >= bDigita && n < endereco.length ? ((frame - bDigita) % 3 === 0 ? 1 : 0) : 0;
  const pisca = Math.floor(frame / 8) % 2 === 0 ? 1 : 0.15;
  const feito = frame >= imp;
  const corBarra = feito ? KIN.green : KIN.gold;
  const ax = NAV.x + 150;
  const ay = NAV.y + NAV.bar / 2;
  const cursorX = ax + 22 + texto.length * 21;

  const corNav = acesoNav > 0.5 ? KIN.paper : KIN.ink;

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="tp-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <clipPath id="tp-tubo">
              <rect x={xPonta} y={TUBO.y - TUBO.r - 6} width={Math.max(0, TUBO.x0 - xPonta)} height={TUBO.r * 2 + 12} />
            </clipPath>
          </defs>

          <g filter="url(#tp-glow)">
            <rect x={VPS.x} y={VPS.y} width={VPS.w} height={VPS.h} rx={26} fill="none" stroke={KIN.gold} strokeWidth={5} />
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <line x1={VPS.x + 40} y1={VPS.y + 60 + i * 34} x2={VPS.x + VPS.w - 130} y2={VPS.y + 60 + i * 34} stroke={KIN.gold} strokeWidth={3} opacity={0.4} />
                <circle cx={VPS.x + VPS.w - 60} cy={VPS.y + 60 + i * 34} r={8} fill={KIN.green} opacity={0.35 + 0.65 * Math.abs(Math.sin(frame * 0.2 + i * 2.1))} />
                <line x1={VPS.x + 40} y1={VPS.y + VPS.h - 60 - i * 34} x2={VPS.x + VPS.w - 130} y2={VPS.y + VPS.h - 60 - i * 34} stroke={KIN.gold} strokeWidth={3} opacity={0.4} />
                <circle cx={VPS.x + VPS.w - 60} cy={VPS.y + VPS.h - 60 - i * 34} r={8} fill={KIN.cyan} opacity={0.35 + 0.65 * Math.abs(Math.sin(frame * 0.15 + i * 1.4 + 1))} />
              </g>
            ))}
            <g transform={`translate(${ORIGEM.x}, ${ORIGEM.y}) scale(${1 + 0.02 * Math.sin(frame * 0.12)})`}>
              <Painel frame={frame} cor={KIN.cyan} alpha={1} />
            </g>
            <text x={VPS.x + VPS.w / 2} y={VPS.y - 44} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800} fontSize={56} fill={KIN.gold} letterSpacing={4}>
              {labels[0]}
            </text>

            <g clipPath="url(#tp-tubo)">
              <line x1={TUBO.x1} y1={TUBO.y - TUBO.r} x2={TUBO.x0} y2={TUBO.y - TUBO.r} stroke={KIN.cyan} strokeWidth={5} />
              <line x1={TUBO.x1} y1={TUBO.y + TUBO.r} x2={TUBO.x0} y2={TUBO.y + TUBO.r} stroke={KIN.cyan} strokeWidth={5} />
              {Array.from({ length: 8 }, (_, i) => {
                const x = TUBO.x0 - ((i * 72 + frame * 5) % (TUBO.x0 - TUBO.x1));
                return <ellipse key={i} cx={x} cy={TUBO.y} rx={20} ry={TUBO.r} fill="none" stroke={KIN.cyan} strokeWidth={3} opacity={0.3 + 0.3 * Math.sin(frame * 0.2 + i)} />;
              })}
            </g>
            {cresce > 0 && cresce < 1 && (
              <ellipse cx={xPonta} cy={TUBO.y} rx={24} ry={TUBO.r + 6} fill="none" stroke={KIN.paper} strokeWidth={5} />
            )}
            <text x={(TUBO.x0 + TUBO.x1) / 2} y={TUBO.y - TUBO.r - 50 + (1 - rotTunel) * 20} opacity={Math.min(1, rotTunel)} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800} fontSize={44} fill={KIN.cyan} letterSpacing={2}>
              {labels[1]}
            </text>

            <g transform={`translate(${NAV.x + NAV.w / 2}, ${NAV.y + NAV.h / 2}) scale(${1 + 0.03 * batida + pulse}) translate(${-(NAV.x + NAV.w / 2)}, ${-(NAV.y + NAV.h / 2)})`}>
              <rect x={NAV.x} y={NAV.y} width={NAV.w} height={NAV.h} rx={22} fill="none" stroke={corNav} strokeWidth={5} />
              <line x1={NAV.x} y1={NAV.y + NAV.bar} x2={NAV.x + NAV.w} y2={NAV.y + NAV.bar} stroke={corNav} strokeWidth={3} />
              {[0, 1, 2].map((i) => (
                <circle key={i} cx={NAV.x + 36 + i * 34} cy={ay} r={10} fill="none" stroke={corNav} strokeWidth={3} />
              ))}
              <rect x={ax} y={ay - 30} width={NAV.w - 180} height={60} rx={30} fill={corBarra} fillOpacity={0.1 * barraOn + 0.12 * tecla} stroke={barraOn > 0 ? corBarra : KIN.ink} strokeWidth={3 + 2 * barraOn} />
              <text x={ax + 22} y={ay + 2} dominantBaseline="central" fontFamily={SANS} fontWeight={800} fontSize={40} fill={feito ? KIN.green : KIN.paper}>
                {texto}
              </text>
              {!feito && <rect x={cursorX} y={ay - 20} width={4} height={40} fill={KIN.gold} opacity={pisca * (0.5 + 0.5 * barraOn)} />}
              {!viajando || p < 0.82 ? (
                <rect x={DESTINO.x - 200} y={DESTINO.y - 140} width={400} height={280} rx={16} fill="none" stroke={KIN.grid} strokeWidth={4} strokeDasharray="14 14" strokeDashoffset={-frame * 0.8} />
              ) : null}
            </g>

            {viajando && (
              <g transform={`translate(${px}, ${py}) scale(${ps + pulse})`}>
                <Painel frame={frame} cor={KIN.cyan} alpha={1} />
              </g>
            )}
          </g>
        </svg>
        <AbsoluteFill style={{ transform: "translate(-500px, -252px)" }}>
          <Ricochet frame={frame} fps={fps} impactFrame={imp} colors={[KIN.green, KIN.gold]} count={16} spread={240} />
        </AbsoluteFill>
      </AbsoluteFill>
      <Flash opacity={flash * 0.7} color={KIN.green} at="24% 28%" />
    </AbsoluteFill>
  );
};

function Easing_inOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

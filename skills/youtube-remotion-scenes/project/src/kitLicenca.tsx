import React from "react";
import { interpolate, spring } from "remotion";
import { clamp } from "./fx";
import { SANS } from "./kitB3";

export const ramp = (frame: number, a: number, b: number) => interpolate(frame, [a, b], [0, 1], clamp);

export const pop = (frame: number, fps: number, f: number, damping = 11) =>
  frame < f ? 0 : spring({ frame: frame - f, fps, config: { damping, mass: 0.6, stiffness: 170 } });

export const LGlow: React.FC<{ id: string; std?: number }> = ({ id, std = 3 }) => (
  <filter id={id} filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
    <feGaussianBlur stdDeviation={std} result="b" />
    <feMerge>
      <feMergeNode in="b" />
      <feMergeNode in="SourceGraphic" />
    </feMerge>
  </filter>
);

export const Lb: React.FC<{
  t: string; x: number; y: number; fs?: number; cor: string; o?: number;
  anchor?: "start" | "middle" | "end";
}> = ({ t, x, y, fs = 36, cor, o = 1, anchor = "middle" }) =>
  o <= 0.005 ? null : (
    <text x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontFamily={SANS}
          fontWeight={800} fontSize={fs} fill={cor} opacity={o} letterSpacing={1.5}
          stroke="#0B0D12" strokeWidth={6} paintOrder="stroke">
      {t}
    </text>
  );

export const Doc: React.FC<{
  x: number; y: number; w: number; h: number; cor: string; titulo?: string; frame: number;
  fs?: number; o?: number; linhas?: number;
}> = ({ x, y, w, h, cor, titulo = "", frame, fs = 56, o = 1, linhas = 4 }) => {
  const c = Math.min(w, h) * 0.2;
  const l = -w / 2, r = w / 2, t = -h / 2, b = h / 2;
  const top = titulo ? t + h * 0.42 : t + h * 0.2;
  const gap = (b - h * 0.14 - top) / Math.max(1, linhas - 1);
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      <path d={`M${l} ${t}H${r - c}L${r} ${t + c}V${b}H${l}Z`} fill={cor} fillOpacity={0.08}
            stroke={cor} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M${r - c} ${t}V${t + c}H${r}`} fill="none" stroke={cor} strokeWidth={4}
            strokeLinejoin="round" />
      {titulo ? <Lb t={titulo} x={-c * 0.3} y={t + h * 0.22} fs={fs} cor={cor} /> : null}
      {Array.from({ length: linhas }, (_, i) => {
        const lw = w * (i === linhas - 1 ? 0.42 : 0.7);
        const sh = 0.35 + 0.4 * Math.max(0, Math.sin(frame * 0.14 - i * 0.9));
        return (
          <line key={i} x1={l + w * 0.15} x2={l + w * 0.15 + lw} y1={top + i * gap} y2={top + i * gap}
                stroke={cor} strokeWidth={4} strokeLinecap="round" opacity={sh} />
        );
      })}
    </g>
  );
};

export const Lock: React.FC<{ x: number; y: number; cor: string; aberto: number; s?: number }> = ({
  x, y, cor, aberto, s = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform={`translate(0 ${-aberto * 16}) rotate(${aberto * 38} 26 -30)`}>
      <path d="M-26 -30V-52A26 26 0 0 1 26 -52V-30" fill="none" stroke={cor} strokeWidth={9}
            strokeLinecap="round" />
    </g>
    <rect x={-46} y={-30} width={92} height={74} rx={12} fill={cor} fillOpacity={0.1}
          stroke={cor} strokeWidth={6} />
    <circle cx={0} cy={2} r={9} fill={cor} />
    <rect x={-3.5} y={4} width={7} height={20} rx={3} fill={cor} />
  </g>
);

export const Check: React.FC<{ x: number; y: number; cor: string; p: number; s?: number }> = ({
  x, y, cor, p, s = 1,
}) =>
  p <= 0.01 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={30} fill="#0B0D12" stroke={cor} strokeWidth={5} opacity={Math.min(1, p * 2)} />
      <path d="M-14 1L-4 12L16 -11" fill="none" stroke={cor} strokeWidth={7} strokeLinecap="round"
            strokeLinejoin="round" pathLength={1} strokeDasharray={`${Math.min(1, p)} 1`} />
    </g>
  );

export const Xis: React.FC<{ x: number; y: number; cor: string; p: number; s?: number }> = ({
  x, y, cor, p, s = 1,
}) =>
  p <= 0.01 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={30} fill="#0B0D12" stroke={cor} strokeWidth={5} opacity={Math.min(1, p * 2)} />
      <path d="M-12 -12L12 12M12 -12L-12 12" fill="none" stroke={cor} strokeWidth={7}
            strokeLinecap="round" opacity={Math.min(1, p)} />
    </g>
  );

export const Tag: React.FC<{ x: number; y: number; cor: string; s?: number; rot?: number }> = ({
  x, y, cor, s = 1, rot = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-70 -42H30L72 0L30 42H-70Z" fill={cor} fillOpacity={0.1} stroke={cor} strokeWidth={6}
          strokeLinejoin="round" />
    <circle cx={38} cy={0} r={8} fill="none" stroke={cor} strokeWidth={4} />
    <path d="M-10 -14C-34 -22 -40 -2 -22 0C-4 2 -10 22 -34 14M-22 -26V26" fill="none" stroke={cor}
          strokeWidth={5} strokeLinecap="round" />
  </g>
);

export const Cloud: React.FC<{ x: number; y: number; cor: string; s?: number; frame: number }> = ({
  x, y, cor, s = 1, frame,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-62 34A30 30 0 0 1 -58 -24A40 40 0 0 1 16 -44A34 34 0 0 1 66 -8A22 22 0 0 1 62 34Z"
          fill={cor} fillOpacity={0.08} stroke={cor} strokeWidth={6} strokeLinejoin="round" />
    <g transform={`rotate(${frame * 5})`}>
      <path d="M16 0A16 16 0 1 1 8 -14" fill="none" stroke={cor} strokeWidth={5} strokeLinecap="round" />
      <path d="M2 -22L10 -13L-1 -8" fill="none" stroke={cor} strokeWidth={5} strokeLinecap="round"
            strokeLinejoin="round" />
    </g>
  </g>
);

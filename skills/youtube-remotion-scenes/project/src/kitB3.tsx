import React from "react";
import { loadFont } from "@remotion/google-fonts/Inter";
import { KIN } from "./fx";

export const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const MORTO = "#5A626D";
export const TINTA_ROTULO = "#141922";
export const AUREOLA = "#F4F2EC";

const ESCURO: Record<string, string> = {
  [KIN.gold]: "#241A05",
  [KIN.cyan]: "#062227",
  [KIN.green]: "#052618",
  [KIN.red]: "#2A0B08",
  [KIN.paper]: "#151A22",
};

export const contornoDe = (cor: string) =>
  ESCURO[cor]
    ? { c: ESCURO[cor], extra: 2, op: 1 }
    : { c: AUREOLA, extra: 3, op: 0.9 };

export const Par: React.FC<{
  cor: string;
  w: number;
  opacity?: number;

  preenche?: boolean;
  children: React.ReactNode;
}> = ({ cor, w, opacity = 1, preenche, children }) => {
  const ct = contornoDe(cor);
  if (opacity <= 0.005) return null;
  return (
    <g opacity={opacity} strokeLinecap="round" strokeLinejoin="round">
      <g stroke={ct.c} strokeWidth={w + ct.extra * 2} opacity={ct.op} fill={preenche ? ct.c : "none"}>
        {children}
      </g>
      <g stroke={cor} strokeWidth={w} fill={preenche ? cor : "none"}>
        {children}
      </g>
    </g>
  );
};

export const Rot: React.FC<{
  t: string;
  x: number;
  y: number;
  fs: number;
  o?: number;
  anchor?: "start" | "middle" | "end";

  fill?: string;
}> = ({ t, x, y, fs, o = 1, anchor = "start", fill = TINTA_ROTULO }) => {
  if (t === "" || o <= 0.005) return null;
  const halo = fill === TINTA_ROTULO ? AUREOLA : "#0B0D12";
  const base = {
    x,
    y,
    textAnchor: anchor,
    dominantBaseline: "central" as const,
    fontFamily: SANS,
    fontWeight: 800,
    fontSize: fs,
  };
  return (
    <g opacity={o}>
      <text {...base} fill="none" stroke={halo} strokeWidth={Math.max(6, fs * 0.22)} strokeOpacity={0.92} strokeLinejoin="round">{t}</text>
      <text {...base} fill={fill}>{t}</text>
    </g>
  );
};

export const Rastro: React.FC<{
  x: number; y: number; vx: number; vy: number; cor: string; r: number; n?: number;
}> = ({ x, y, vx, vy, cor, r, n = 4 }) => {
  const v = Math.hypot(vx, vy);
  if (v < 0.6) return null;
  const k = Math.min(1, v / 26);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const f = (i + 1) / n;
        return (
          <circle
            key={i}
            cx={x - vx * f * 1.5}
            cy={y - vy * f * 1.5}
            r={r * (1 - f * 0.45)}
            fill={cor}
            opacity={0.34 * k * (1 - f)}
          />
        );
      })}
    </g>
  );
};

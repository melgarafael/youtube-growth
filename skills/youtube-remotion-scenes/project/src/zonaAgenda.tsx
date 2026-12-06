import React from "react";
import { AbsoluteFill } from "remotion";
import { cobre, Scrim } from "./fx";
import { ScrimBox } from "./scrimBox";

export type Caixa = [number, number, number, number];

export const parseCaixa = (s: string, fallback: Caixa): Caixa => {
  const n = (s || "").split(",").map((v) => Number(v.trim()));
  return n.length === 4 && n.every((v) => Number.isFinite(v)) ? (n as Caixa) : fallback;
};

export const Palco: React.FC<{
  caixa: Caixa;

  foco: [number, number, number, number];
  intensity: number;

  margem?: [number, number];

  centro?: [number, number];

  scrimOp?: number;

  contido?: boolean;
  shakeX?: number;
  shakeY?: number;
  children: React.ReactNode;
}> = ({ caixa, foco, intensity, margem = [10, 10], centro, scrimOp = 1, contido = false,
        shakeX = 0, shakeY = 0, children }) => {
  const cx = centro ? centro[0] : caixa[0] + foco[0] + foco[2] / 2;
  const cy = centro ? centro[1] : caixa[1] + foco[1] + foco[3] / 2;

  const bx = foco[2] + 2 * margem[0];
  const by = foco[3] + 2 * margem[1];
  const queda = Math.min(70, bx * 0.34, by * 0.34);
  return (
    <AbsoluteFill style={{ background: "transparent", overflow: "hidden" }}>
      {contido ? (
        <ScrimBox
          x={caixa[0] + foco[0] - margem[0]}
          y={caixa[1] + foco[1] - margem[1]}
          w={bx}
          h={by}
          fadeL={queda} fadeR={queda} fadeT={queda} fadeB={queda}
          op={intensity * scrimOp}
        />
      ) : (
        <Scrim
          cx={(cx / 1920) * 100}
          cy={(cy / 1080) * 100}
          rx={cobre(foco[2] / 2 + margem[0], 1920)}
          ry={cobre(foco[3] / 2 + margem[1], 1080)}
          intensity={intensity * scrimOp}
        />
      )}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
      >
        <g transform={`translate(${caixa[0] + shakeX} ${caixa[1] + shakeY})`}>{children}</g>
      </svg>
    </AbsoluteFill>
  );
};

export const Placa: React.FC<{
  id: string; x: number; y: number; w: number; h: number;
  opacity: number;

  feather?: number;
  rx?: number;
}> = ({ id, x, y, w, h, opacity, feather = 16, rx }) =>
  opacity <= 0.005 ? null : (
    <g>
      <defs>
        <filter id={`${id}-fora`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={feather} />
        </filter>
        <filter id={`${id}-miolo`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={feather * 0.62} />
        </filter>
      </defs>
      <rect x={x} y={y} width={w} height={h} rx={rx ?? feather * 1.6} fill="#070A0E"
            opacity={opacity * 0.5} filter={`url(#${id}-fora)`} />
      <rect x={x + feather * 1.2} y={y + feather * 1.2}
            width={w - feather * 2.4} height={h - feather * 2.4}
            rx={rx ?? feather * 1.6} fill="#070A0E"
            opacity={opacity} filter={`url(#${id}-miolo)`} />
    </g>
  );

export const FlashLocal: React.FC<{
  x: number; y: number; r: number; opacity: number; color: string;
}> = ({ x, y, r, opacity, color }) =>
  opacity <= 0.005 ? null : (
    <div
      style={{
        position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r,
        background: `radial-gradient(50% 50% at 50% 50%, ${color}, transparent 66%)`,
        opacity, mixBlendMode: "screen", pointerEvents: "none",
      }}
    />
  );

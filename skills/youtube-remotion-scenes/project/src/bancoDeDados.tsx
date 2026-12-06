import React from "react";
import { KIN } from "./fx";

export const SILO = { w: 220, h: 640 };

const R = { x0: 5, x1: 48, x2: 172, x3: 215, yTop: 25, yMid: 46, yLow: 67 };
const FLOOR = { y: 556, front: 577, back: 535 };

export const SILO_PATH = [
  `M ${R.x0} ${FLOOR.y} L ${R.x1} ${FLOOR.front} L ${R.x2} ${FLOOR.front} L ${R.x3} ${FLOOR.y}`,
  `M ${R.x3} ${FLOOR.y} L ${R.x2} ${FLOOR.back} L ${R.x1} ${FLOOR.back} L ${R.x0} ${FLOOR.y}`,
  `M ${R.x0} ${FLOOR.y} L ${R.x0} ${R.yMid}`,
  `M ${R.x1} ${FLOOR.front} L ${R.x1} ${R.yLow}`,
  `M ${R.x2} ${FLOOR.front} L ${R.x2} ${R.yLow}`,
  `M ${R.x3} ${FLOOR.y} L ${R.x3} ${R.yMid}`,
  `M ${R.x0} ${R.yMid} L ${R.x1} ${R.yTop} L ${R.x2} ${R.yTop} L ${R.x3} ${R.yMid} ` +
    `L ${R.x2} ${R.yLow} L ${R.x1} ${R.yLow} Z`,
].join(" ");

export const BOCA = { x: 110, y: 46 };

export const LINHAS = [469, 372, 304, 226];

export type Peca = { x: number; y: number; w: number; h: number };

export const FICHAS: Peca[] = [0, 1, 2].flatMap((r) =>
  [0, 1].map((c) => ({ x: 16 + c * 100, y: 474 + r * 29, w: 88, h: 24 })),
);

export const BALOES: (Peca & { ia: boolean; col: number })[] = [0, 1, 2, 3].flatMap((r) =>
  [0, 1, 2, 3, 4].map((c) => {
    const i = r * 5 + c;
    return { x: 16 + c * 38, y: 378 + r * 24, w: 34, h: 20, ia: i % 2 === 0, col: c };
  }),
);

export const PULSOS: Peca[] = [56, 88, 124, 172].map((w, i) => ({
  x: 16,
  y: 308 + i * 17,
  w,
  h: 10,
}));

export const AGENDA: Peca[] = [0, 1].flatMap((r) =>
  [0, 1, 2].map((c) => ({ x: 16 + c * 65, y: 232 + r * 38, w: 58, h: 32 })),
);

export type Estado = { dy: number; op: number; lit: number; dx?: number; blur?: number };
export const PARADO: Estado = { dy: 0, op: 1, lit: 1 };

export const SiloWire: React.FC<{
  draw: number;
  lit: number;
  cor?: string;
  sw?: number;
}> = ({ draw, lit, cor = KIN.gold, sw = 5 }) => {
  const dash = { pathLength: 1000, strokeDasharray: 1000, strokeDashoffset: 1000 * (1 - draw) };
  return (
    <g>
      <path d={SILO_PATH} fill="none" stroke={cor} strokeOpacity={0.11 + lit * 0.13}
        strokeWidth={sw * 4} strokeLinecap="round" strokeLinejoin="round" {...dash} />
      <path d={SILO_PATH} fill="none" stroke={cor} strokeOpacity={0.62 + lit * 0.38}
        strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" {...dash} />
      <g opacity={Math.max(0, (draw - 0.55) / 0.45) * (0.28 + lit * 0.18)}>
        <line x1={R.x1} y1={R.yTop} x2={R.x1} y2={FLOOR.back} stroke={cor} strokeWidth={2.4}
          strokeDasharray="9 11" />
        <line x1={R.x2} y1={R.yTop} x2={R.x2} y2={FLOOR.back} stroke={cor} strokeWidth={2.4}
          strokeDasharray="9 11" />
      </g>
      <g opacity={Math.max(0, (draw - 0.2) / 0.3) * 0.5}>
        {[0.25, 0.5, 0.75].map((t) => (
          <line key={t} x1={R.x0 + (R.x1 - R.x0) * t} y1={FLOOR.y + (FLOOR.front - FLOOR.y) * t}
            x2={R.x3 - (R.x3 - R.x2) * t} y2={FLOOR.y + (FLOOR.front - FLOOR.y) * t}
            stroke={KIN.grid} strokeOpacity={0.9} strokeWidth={2} />
        ))}
        <line x1={R.x1} y1={FLOOR.back} x2={R.x1} y2={FLOOR.front} stroke={KIN.grid}
          strokeOpacity={0.75} strokeWidth={2} />
        <line x1={R.x2} y1={FLOOR.back} x2={R.x2} y2={FLOOR.front} stroke={KIN.grid}
          strokeOpacity={0.75} strokeWidth={2} />
      </g>
    </g>
  );
};

const Corpo: React.FC<{
  p: Peca; e: Estado; children: React.ReactNode;
}> = ({ p, e, children }) => {
  if (e.op <= 0.012) return null;
  const st = 1 + Math.min(0.55, (e.blur ?? 0) / 34);
  const cx = p.x + p.w / 2;
  const cy = p.y + p.h / 2;
  return (
    <g
      transform={`translate(${cx + (e.dx ?? 0)} ${cy + e.dy}) scale(1 ${st}) translate(${-cx} ${-cy})`}
      opacity={e.op}
    >
      {children}
    </g>
  );
};

export const Ficha: React.FC<{ p: Peca; e: Estado; cor?: string }> = ({
  p, e, cor = KIN.gold,
}) => (
  <Corpo p={p} e={e}>
    <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={5} fill={cor}
      fillOpacity={0.07 + e.lit * 0.13} stroke={cor} strokeOpacity={0.14 + e.lit * 0.2}
      strokeWidth={7} />
    <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={5} fill="none" stroke={cor}
      strokeOpacity={0.5 + e.lit * 0.5} strokeWidth={2.4} />
    <circle cx={p.x + 15} cy={p.y + 9} r={4.4} fill={cor} fillOpacity={0.55 + e.lit * 0.45} />
    <path d={`M ${p.x + 8} ${p.y + 19} a 7 6 0 0 1 14 0`} fill="none" stroke={cor}
      strokeOpacity={0.5 + e.lit * 0.45} strokeWidth={2.4} />
    <rect x={p.x + 30} y={p.y + 6} width={46} height={4.4} rx={2.2} fill={cor}
      fillOpacity={0.4 + e.lit * 0.45} />
    <rect x={p.x + 30} y={p.y + 14.5} width={30} height={4.4} rx={2.2} fill={cor}
      fillOpacity={0.28 + e.lit * 0.35} />
  </Corpo>
);

export const Balao: React.FC<{ p: Peca; e: Estado; cor: string }> = ({ p, e, cor }) => (
  <Corpo p={p} e={e}>
    <rect x={p.x} y={p.y} width={p.w} height={p.h - 5} rx={6} fill={cor}
      fillOpacity={0.07 + e.lit * 0.15} stroke={cor} strokeOpacity={0.13 + e.lit * 0.24}
      strokeWidth={6} />
    <rect x={p.x} y={p.y} width={p.w} height={p.h - 5} rx={6} fill="none" stroke={cor}
      strokeOpacity={0.5 + e.lit * 0.5} strokeWidth={2.2} />
    <path d={`M ${p.x + 8} ${p.y + p.h - 5} l 0 5.5 l 8 -5.5 Z`} fill={cor}
      fillOpacity={0.55 + e.lit * 0.45} />
    <rect x={p.x + 6} y={p.y + 5.5} width={p.w - 14} height={3.4} rx={1.7} fill={cor}
      fillOpacity={0.34 + e.lit * 0.4} />
  </Corpo>
);

export const Pulso: React.FC<{ p: Peca; e: Estado; cor?: string }> = ({
  p, e, cor = KIN.green,
}) => (
  <Corpo p={p} e={e}>
    <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={5} fill={cor}
      fillOpacity={0.09 + e.lit * 0.16} stroke={cor} strokeOpacity={0.14 + e.lit * 0.22}
      strokeWidth={6} />
    <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={5} fill="none" stroke={cor}
      strokeOpacity={0.5 + e.lit * 0.5} strokeWidth={2.2} />
    <circle cx={p.x + 5.5} cy={p.y + p.h / 2} r={3.1} fill={cor}
      fillOpacity={0.6 + e.lit * 0.4} />
  </Corpo>
);

export const Bloco: React.FC<{ p: Peca; e: Estado; cor?: string }> = ({
  p, e, cor = KIN.gold,
}) => (
  <Corpo p={p} e={e}>
    <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={4} fill={cor}
      fillOpacity={0.07 + e.lit * 0.13} stroke={cor} strokeOpacity={0.13 + e.lit * 0.2}
      strokeWidth={7} />
    <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={4} fill="none" stroke={cor}
      strokeOpacity={0.5 + e.lit * 0.5} strokeWidth={2.4} />
    <rect x={p.x} y={p.y + p.h / 2 - 2.6} width={p.w} height={5.2} fill={cor}
      fillOpacity={0.3 + e.lit * 0.42} />
    <line x1={p.x + 12} y1={p.y + 5} x2={p.x + 12} y2={p.y + p.h - 5} stroke={cor}
      strokeOpacity={0.28 + e.lit * 0.34} strokeWidth={2} />
  </Corpo>
);

export const Camadas: React.FC<{
  fichas: Estado[];
  baloes: Estado[];
  pulsos: Estado[];
  agenda: Estado[];
  corIA?: string;
  linhas?: number[];
}> = ({ fichas, baloes, pulsos, agenda, corIA = KIN.cyan, linhas = [0, 0, 0, 0] }) => (
  <g>
    {[0, 1].map((r) => {
      const vis = agenda.slice(r * 3, r * 3 + 3).reduce((a, e) => Math.max(a, e.op), 0);
      return (
        <line key={r} x1={12} y1={232 + r * 38 + 32.5} x2={208} y2={232 + r * 38 + 32.5}
          stroke={KIN.gold} strokeOpacity={0.32 * vis} strokeWidth={2} strokeDasharray="6 8" />
      );
    })}

    {AGENDA.map((p, i) => <Bloco key={`a${i}`} p={p} e={agenda[i]} />)}
    {PULSOS.map((p, i) => <Pulso key={`p${i}`} p={p} e={pulsos[i]} />)}
    {BALOES.map((p, i) => (
      <Balao key={`b${i}`} p={p} e={baloes[i]} cor={p.ia ? corIA : KIN.gold} />
    ))}
    {FICHAS.map((p, i) => <Ficha key={`f${i}`} p={p} e={fichas[i]} />)}

    {LINHAS.map((y, i) => (
      <g key={y} opacity={linhas[i]}>
        <line x1={12} y1={y} x2={208} y2={y} stroke={KIN.gold} strokeOpacity={0.16}
          strokeWidth={7} />
        <line x1={12} y1={y} x2={208} y2={y} stroke={KIN.gold} strokeOpacity={0.72}
          strokeWidth={2} />
      </g>
    ))}
  </g>
);

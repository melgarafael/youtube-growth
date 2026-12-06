import React from "react";

export const FP = {
  vw: 1300,
  vh: 560,
  bx0: 30,
  bx1: 1130,
  bh: 96,
  ay: 60,
  by: 380,
  shelfY: 352,
  shelfX0: 120,
  shelfX1: 420,
  cntX: 1218,
} as const;

export const Faixa: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  cor: string;

  vivo?: number;
  glow?: string;
  rx?: number;
  sw?: number;
  swTick?: number;
  ticks?: number;
  passo?: number;
  tickOff?: number;
  inset?: number;
}> = ({
  x, y, w, h, cor, vivo = 1, glow, rx = 26, sw = 3, swTick = 1.6,
  ticks = 9, passo = 120, tickOff = 60, inset = 18,
}) => (
  <>
    <rect x={x} y={y} width={w} height={h} rx={rx} fill="none" stroke={cor}
      strokeWidth={sw} opacity={0.9} filter={glow} />
    {Array.from({ length: ticks }, (_, i) => (
      <line key={i} x1={x + tickOff + i * passo} y1={y + inset}
        x2={x + tickOff + i * passo} y2={y + h - inset}
        stroke={cor} strokeWidth={swTick} opacity={0.16 + 0.1 * vivo} />
    ))}
  </>
);

export const NoIA: React.FC<{
  x: number;
  y: number;
  cor: string;
  r?: number;

  esc?: number;
  opAresta?: number;
  opNucleo?: number;
  glow?: string;
  sw?: number;
}> = ({ x, y, cor, r = 26, esc = 1, opAresta = 1, opNucleo = 1, glow, sw = 3 }) => {
  const a = r * 0.884615;
  const b = r * 0.5;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <polygon points={`0,${-r} ${a},${-b} ${a},${b} 0,${r} ${-a},${b} ${-a},${-b}`}
        fill="none" stroke={cor} strokeWidth={sw} filter={glow}
        opacity={opAresta} transform={`scale(${esc})`} />
      <circle r={r * 0.269231} fill={cor} opacity={opNucleo} />
    </g>
  );
};

export const Bolha: React.FC<{
  x: number;
  y: number;
  cor: string;
  op: number;
  w?: number;
  h?: number;
  rx?: number;
  sw?: number;
}> = ({ x, y, cor, op, w = 96, h = 42, rx = 13, sw = 2.6 }) => (
  <rect x={x} y={y - h / 2} width={w} height={h} rx={rx} fill="none" stroke={cor}
    strokeWidth={sw} opacity={op} />
);

export const Prateleira: React.FC<{
  x0: number;
  x1: number;
  y: number;
  cor: string;
  op?: number;
  sw?: number;
  perna?: number;
}> = ({ x0, x1, y, cor, op = 0.75, sw = 4, perna = 12 }) => (
  <>
    <line x1={x0} y1={y} x2={x1} y2={y} stroke={cor} strokeWidth={sw} opacity={op} />
    <line x1={x0} y1={y} x2={x0} y2={y + perna} stroke={cor} strokeWidth={sw} opacity={op} />
    <line x1={x1} y1={y} x2={x1} y2={y + perna} stroke={cor} strokeWidth={sw} opacity={op} />
  </>
);

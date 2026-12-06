import React from "react";
import { KIN } from "./fx";

export const PANEL = { w: 780, h: 460, r: 16, head: 52 };
export const COL = { w: 168, gap: 24, x0: 18, y: 78, h: 364 };

export const COLS = [0, 1, 2, 3].map((i) => ({
  i,
  x: COL.x0 + i * (COL.w + COL.gap),
  y: COL.y,
  w: COL.w,
  h: COL.h,
}));

export const CARD = { w: 144, h: 92, gap: 16, dx: 12, y0: COL.y + 30 };

export const slotAt = (col: number, s: number) => ({
  x: COLS[col].x + CARD.dx,
  y: CARD.y0 + s * (CARD.h + CARD.gap),
});

export const CARDS = [
  { c: 0, s: 0 }, { c: 0, s: 1 }, { c: 0, s: 2 },
  { c: 1, s: 0 }, { c: 1, s: 1 }, { c: 1, s: 2 },
  { c: 2, s: 0 }, { c: 2, s: 1 },
  { c: 3, s: 0 },
].map(({ c, s }) => ({ col: c, slot: s, ...slotAt(c, s) }));

export const MOVES = [
  { card: 0, col: 2, slot: 2 },
  { card: 3, col: 3, slot: 1 },
  { card: 1, col: 3, slot: 2 },
].map((m) => ({ ...m, to: slotAt(m.col, m.slot) }));

const mulberry = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const DUST = (() => {
  const r = mulberry(30082026);
  return Array.from({ length: 130 }, () => {
    const x = 10 + r() * (PANEL.w - 20);
    const y = PANEL.head + 6 + r() * (PANEL.h - PANEL.head - 16);
    return { x, y, r: 1.2 + r() * 2.7, o: 0.34 + r() * 0.5, d: r() };
  });
})();

export const DUST_COL = DUST.map((p) => {
  const i = COLS.findIndex((c) => p.x >= c.x - COL.gap / 2 && p.x <= c.x + c.w + COL.gap / 2);
  return i;
});

export const Poeira: React.FC<{
  alpha: number[]; dx?: number[]; dy?: number[]; color?: string;
}> = ({ alpha, dx, dy, color = KIN.ink }) => (
  <g>
    {DUST.map((p, i) =>
      alpha[i] <= 0.012 ? null : (
        <circle key={i} cx={p.x + (dx?.[i] ?? 0)} cy={p.y + (dy?.[i] ?? 0)} r={p.r} fill={color}
          opacity={alpha[i] * p.o} />
      ),
    )}
  </g>
);

export const PainelChassi: React.FC<{
  color: string;
  lit: number;
  colLit: number[];
  draw: number;
  frame: number;
  sw?: number;
  fillOp?: number;
}> = ({ color, lit, colLit, draw, frame, sw = 3, fillOp = 0.42 }) => {
  const P = PANEL;
  const dash = { pathLength: 1000, strokeDasharray: 1000, strokeDashoffset: 1000 * (1 - draw) };
  return (
    <g>
      <rect x={0} y={0} width={P.w} height={P.h} rx={P.r} fill={KIN.bg}
        fillOpacity={fillOp * Math.min(1, draw * 2)} />
      <rect x={0} y={0} width={P.w} height={P.h} rx={P.r} fill="none" stroke={color}
        strokeOpacity={0.1 + lit * 0.22} strokeWidth={sw * 4.5} {...dash} />
      <rect x={0} y={0} width={P.w} height={P.h} rx={P.r} fill="none" stroke={KIN.ink}
        strokeOpacity={0.74} strokeWidth={sw} {...dash} />
      <rect x={0} y={0} width={P.w} height={P.h} rx={P.r} fill="none" stroke={color}
        strokeOpacity={0.95 * lit} strokeWidth={sw * 1.2} {...dash} />

      <g opacity={Math.max(0, (draw - 0.45) / 0.35)}>
        <line x1={0} y1={P.head} x2={P.w} y2={P.head} stroke={KIN.ink} strokeOpacity={0.45}
          strokeWidth={sw * 0.8} />
        <line x1={0} y1={P.head} x2={P.w} y2={P.head} stroke={color} strokeOpacity={0.8 * lit}
          strokeWidth={sw * 0.9} />
        {[18, 40, 62].map((x) => (
          <rect key={x} x={x} y={20} width={12} height={12} rx={3} fill={KIN.ink}
            fillOpacity={0.34 + lit * 0.2} stroke={color} strokeOpacity={0.55 * lit}
            strokeWidth={sw * 0.5} />
        ))}
        <rect x={96} y={21} width={196} height={10} rx={5} fill={KIN.ink} fillOpacity={0.3}
          stroke={color} strokeOpacity={0.6 * lit} strokeWidth={sw * 0.5} />
        <rect x={624} y={18} width={64} height={16} rx={8} fill={color} fillOpacity={0.1 + lit * 0.2}
          stroke={KIN.ink} strokeOpacity={0.45} strokeWidth={sw * 0.5} />
        <rect x={702} y={18} width={60} height={16} rx={8} fill={color} fillOpacity={0.1 + lit * 0.2}
          stroke={KIN.ink} strokeOpacity={0.45} strokeWidth={sw * 0.5} />
      </g>

      {COLS.map((c) => {
        const L = colLit[c.i] ?? 0;
        const app = Math.max(0, Math.min(1, (draw - 0.3 - c.i * 0.08) / 0.3));
        return (
          <g key={c.i} opacity={app}>
            <rect x={c.x} y={c.y} width={c.w} height={c.h} rx={10} fill={color}
              fillOpacity={0.028 + L * 0.05} stroke={color} strokeOpacity={0.08 + L * 0.22}
              strokeWidth={sw * 3.2} />
            <rect x={c.x} y={c.y} width={c.w} height={c.h} rx={10} fill="none" stroke={KIN.ink}
              strokeOpacity={0.54} strokeWidth={sw * 0.85} strokeDasharray="14 10"
              strokeDashoffset={-((frame * 0.5) % 24)} />
            <rect x={c.x} y={c.y} width={c.w} height={c.h} rx={10} fill="none" stroke={color}
              strokeOpacity={0.85 * L} strokeWidth={sw * 0.95} />
            <rect x={c.x + 14} y={c.y + 9} width={70} height={12} rx={6} fill={KIN.ink}
              fillOpacity={0.32} />
            <rect x={c.x + 14} y={c.y + 9} width={70} height={12} rx={6} fill={color}
              fillOpacity={0.8 * L} />
            <circle cx={c.x + c.w - 22} cy={c.y + 15} r={5} fill={KIN.ink} fillOpacity={0.35} />
            <circle cx={c.x + c.w - 22} cy={c.y + 15} r={5} fill={color} fillOpacity={0.9 * L} />
          </g>
        );
      })}
    </g>
  );
};

export const LACRE = { x: PANEL.w - 90, y: 26, r: 36 };

export const Lacre: React.FC<{
  color: string; lit: number; scale?: number; op?: number;
}> = ({ color, lit, scale = 1, op = 1 }) => {
  const R = LACRE.r;
  if (op <= 0.01) return null;
  return (
    <g transform={`translate(${LACRE.x},${LACRE.y}) scale(${scale})`}
       opacity={op * (0.32 + lit * 0.68)}>
      <circle r={R} fill={color} fillOpacity={0.16} stroke={color} strokeOpacity={0.32}
        strokeWidth={11} />
      <circle r={R} fill="none" stroke={color} strokeOpacity={0.98} strokeWidth={4} />
      <circle r={R - 9} fill="none" stroke={color} strokeOpacity={0.7} strokeWidth={2} />
      {Array.from({ length: 16 }, (_, k) => {
        const a = (k / 16) * Math.PI * 2;
        return (
          <line key={k}
            x1={Math.cos(a) * (R - 8)} y1={Math.sin(a) * (R - 8)}
            x2={Math.cos(a) * (R - 2)} y2={Math.sin(a) * (R - 2)}
            stroke={color} strokeOpacity={0.85} strokeWidth={2.6} />
        );
      })}
      <rect x={-17} y={-9} width={34} height={6} rx={3} fill={color} fillOpacity={0.95} />
      <rect x={-17} y={2} width={34} height={6} rx={3} fill={color} fillOpacity={0.95} />
    </g>
  );
};

export const CardWire: React.FC<{
  x: number; y: number; color: string; lit: number; op?: number; sw?: number; held?: number;
}> = ({ x, y, color, lit, op = 1, sw = 3, held = 0 }) => {
  const W = CARD.w, H = CARD.h;
  if (op <= 0.012) return null;
  return (
    <g transform={`translate(${x},${y})`} opacity={op}>
      <rect x={0} y={0} width={W} height={H} rx={9} fill={KIN.bg} fillOpacity={0.72} />
      <rect x={0} y={0} width={W} height={H} rx={9} fill="none" stroke={color}
        strokeOpacity={0.1 + lit * 0.26 + held * 0.3} strokeWidth={sw * (3.4 + held * 2.4)} />
      <rect x={0} y={0} width={W} height={H} rx={9} fill={color} fillOpacity={0.05 + lit * 0.1}
        stroke={KIN.ink} strokeOpacity={0.62} strokeWidth={sw * 0.85} />
      <rect x={0} y={0} width={W} height={H} rx={9} fill="none" stroke={color}
        strokeOpacity={0.95 * lit} strokeWidth={sw} />
      <circle cx={20} cy={24} r={9} fill={KIN.ink} fillOpacity={0.4} />
      <circle cx={20} cy={24} r={9} fill="none" stroke={color} strokeOpacity={0.9 * lit}
        strokeWidth={sw * 0.6} />
      <rect x={38} y={18} width={82} height={11} rx={5} fill={KIN.ink} fillOpacity={0.36} />
      <rect x={38} y={18} width={82} height={11} rx={5} fill={color} fillOpacity={0.75 * lit} />
      <rect x={16} y={46} width={110} height={9} rx={4} fill={KIN.ink} fillOpacity={0.28} />
      <rect x={16} y={46} width={110} height={9} rx={4} fill={color} fillOpacity={0.5 * lit} />
      <rect x={16} y={64} width={62} height={9} rx={4} fill={KIN.ink} fillOpacity={0.28} />
      <rect x={16} y={64} width={62} height={9} rx={4} fill={color} fillOpacity={0.5 * lit} />
      <rect x={92} y={61} width={36} height={15} rx={7} fill={KIN.ink} fillOpacity={0.3}
        stroke={color} strokeOpacity={0.7 * lit} strokeWidth={sw * 0.5} />
    </g>
  );
};

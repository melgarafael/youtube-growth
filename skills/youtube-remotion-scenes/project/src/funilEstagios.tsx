import React from "react";
import { KIN } from "./fx";

export const FUNIL = {
  boca: 560,
  bico: 90,
  altura: 424,
  n: 9,
  gap: 3,
  sw: 3,
  cor: KIN.gold,
  morto: "#5A6470",

  faixaOp: 0.22,

  inset: 6,
} as const;

export const FUNIL_COLUNA = { boca: 130, bico: 21, altura: 260 } as const;

export const KANBAN = { w: 420, colW: 40, colH: 200, n: 9 } as const;
export const KANBAN_GAP = (KANBAN.w - KANBAN.n * KANBAN.colW) / (KANBAN.n - 1);

export type GeoFunil = {
  cx: number;
  topoY: number;
  boca: number;
  bico: number;
  altura: number;
  n: number;
  gap: number;
  sw: number;
};

export const funilGeo = (cx: number, topoY: number, escala = 1, n: number = FUNIL.n): GeoFunil => ({
  cx,
  topoY,
  boca: FUNIL.boca * escala,
  bico: FUNIL.bico * escala,
  altura: FUNIL.altura * escala,
  n,
  gap: FUNIL.gap * escala,
  sw: escala < 0.7 ? 2.4 : FUNIL.sw,
});

export const funilColuna = (cx: number, topoY: number, n: number): GeoFunil => ({
  cx, topoY, ...FUNIL_COLUNA, n, gap: 3, sw: 2.4,
});

export const POSES_FUNIL = {
  b7_01_esq: funilColuna(185, 470, 9),
  b7_01_dir: funilColuna(325, 470, 10),
  b7_02: funilGeo(910, 488, 1, 9),
  b7_04: funilGeo(1255, 600, 0.55, 9),

  b7_04_kanban: { cx: 1255, cy: 740 },
} as const;

export const faixaH = (g: GeoFunil) => (g.altura - (g.n - 1) * g.gap) / g.n;

export const larguraEm = (g: GeoFunil, y: number) =>
  g.boca + ((g.bico - g.boca) * Math.max(0, Math.min(1, (y - g.topoY) / g.altura)));

export type Pt = [number, number];
export type FaixaRect = { y: number; h: number; pts: [Pt, Pt, Pt, Pt] };

export const faixaRect = (g: GeoFunil, i: number): FaixaRect => {
  const h = faixaH(g);
  const y = g.topoY + i * (h + g.gap);
  const wT = larguraEm(g, y) / 2 - FUNIL.inset;
  const wB = larguraEm(g, y + h) / 2 - FUNIL.inset;
  return {
    y, h,
    pts: [[g.cx - wT, y], [g.cx + wT, y], [g.cx + wB, y + h], [g.cx - wB, y + h]],
  };
};
export const faixaCentro = (g: GeoFunil, i: number) => {
  const f = faixaRect(g, i);
  return { x: g.cx, y: f.y + f.h / 2 };
};

export const paredeX = (g: GeoFunil, i: number, lado: "esq" | "dir") => {
  const c = faixaCentro(g, i);
  const meia = larguraEm(g, c.y) / 2;
  return lado === "esq" ? g.cx - meia : g.cx + meia;
};
export const bicoXY = (g: GeoFunil) => ({ x: g.cx, y: g.topoY + g.altura });

export const colunaRect = (i: number, cx: number, cy: number) => ({
  x: cx - KANBAN.w / 2 + i * (KANBAN.colW + KANBAN_GAP),
  y: cy - KANBAN.colH / 2,
  w: KANBAN.colW,
  h: KANBAN.colH,
});

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const poly = (pts: Pt[]) => pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ") + " Z";
const rot = (p: Pt, c: Pt, rad: number): Pt => {
  const dx = p[0] - c[0], dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(rad) - dy * Math.sin(rad), c[1] + dx * Math.sin(rad) + dy * Math.cos(rad)];
};
const mix = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

export const Funil: React.FC<{
  geo: GeoFunil;

  p?: number;

  cor?: string;

  aceso?: number;

  acesas?: number[];

  fillOp?: number;
  op?: number;

  giro?: number;

  kanban?: { cx: number; cy: number };

  glow?: number;
}> = ({ geo: g, p = 1, cor = FUNIL.cor, aceso = 1, acesas = [], fillOp = 0.10, op = 1, giro = 0, kanban, glow = 0 }) => {
  if (op <= 0.005 || p <= 0.005) return null;
  const a = c01(aceso);
  const tinta = a > 0.5 ? cor : FUNIL.morto;
  const t = c01(giro);
  const centro: Pt = [g.cx, g.topoY + g.altura / 2];
  const k = kanban ?? { cx: g.cx, cy: g.topoY + g.altura / 2 };
  const rad = (Math.PI / 2) * t;

  const contorno: Pt[] = [
    [g.cx - g.boca / 2, g.topoY], [g.cx + g.boca / 2, g.topoY],
    [g.cx + g.bico / 2, g.topoY + g.altura], [g.cx - g.bico / 2, g.topoY + g.altura],
  ];
  const perim = contorno.reduce((s, q, i) => {
    const r = contorno[(i + 1) % 4]!;
    return s + Math.hypot(r[0] - q[0], r[1] - q[1]);
  }, 0);

  return (
    <g opacity={op}>
      {t < 0.999 ? (
        <g transform={t > 0 ? `rotate(${(90 * t)} ${centro[0]} ${centro[1]})` : undefined} opacity={1 - t}>
          {glow > 0.01 ? (
            <path d={poly(contorno)} fill="none" stroke={tinta} strokeWidth={g.sw * 3} strokeOpacity={0.3 * glow} strokeLinejoin="round" />
          ) : null}
          <path
            d={poly(contorno)} fill={cor} fillOpacity={fillOp * a}
            stroke={tinta} strokeWidth={g.sw} strokeLinejoin="round" strokeLinecap="round"
            strokeDasharray={perim} strokeDashoffset={perim * (1 - c01(p))}
          />
        </g>
      ) : null}
      {Array.from({ length: g.n }, (_, i) => {

        const pf = c01((c01(p) - i / g.n) * g.n);
        if (pf <= 0.005) return null;
        const f = faixaRect(g, i);
        const col = colunaRect(i, k.cx, k.cy);

        const alvo: [Pt, Pt, Pt, Pt] = [
          [col.x + col.w, col.y], [col.x + col.w, col.y + col.h], [col.x, col.y + col.h], [col.x, col.y],
        ];
        const pts = f.pts.map((q, j) => mix(rot(q, centro, rad), alvo[j]!, t));
        const ac = c01(acesas[i] ?? 0);
        const opF = (FUNIL.faixaOp + (1 - FUNIL.faixaOp) * ac) * (0.5 + 0.5 * a) * pf;
        return (
          <path
            key={i} d={poly(pts)}
            fill={cor} fillOpacity={0.14 * ac + 0.06 * t}
            stroke={ac > 0.3 ? cor : tinta} strokeWidth={(g.sw * 0.8) + ac * 0.8 + t * 0.6} strokeOpacity={opF}
            strokeLinejoin="round"
          />
        );
      })}
    </g>
  );
};

export const Lead: React.FC<{ x: number; y: number; r?: number; cor?: string; blur?: number; op?: number; id?: string }> = ({
  x, y, r = 11, cor = KIN.cyan, blur = 0, op = 1, id = "lead",
}) => {
  if (op <= 0.005) return null;
  return (
    <g opacity={op}>
      {blur > 0.3 ? (
        <defs>
          <filter id={`${id}-b`} x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation={`0.4 ${blur}`} />
          </filter>
        </defs>
      ) : null}
      <g filter={blur > 0.3 ? `url(#${id}-b)` : undefined}>
        <circle cx={x} cy={y} r={r * 2.1} fill={cor} fillOpacity={0.16} />
        <circle cx={x} cy={y} r={r * 1.4} fill={cor} fillOpacity={0.22} />
        <circle cx={x} cy={y} r={r} fill={cor} />
      </g>
    </g>
  );
};

export const Bolso: React.FC<{ x: number; y: number; p: number; cor?: string; op?: number }> = ({
  x, y, p, cor = KIN.gold, op = 1,
}) => {
  if (p <= 0.005 || op <= 0.005) return null;
  const r = 23;
  const L = 2 * Math.PI * r;
  return (
    <g opacity={op}>
      <circle
        cx={x + r} cy={y} r={r} fill={cor} fillOpacity={0.06} stroke={cor} strokeWidth={2.2}
        strokeDasharray={L} strokeDashoffset={L * (1 - c01(p))} transform={`rotate(-90 ${x + r} ${y})`}
      />
      <path
        d={`M ${x + r + 12} ${y - 11} a 12 12 0 1 1 -3 -8`} fill="none" stroke={cor} strokeWidth={2}
        strokeLinecap="round" opacity={c01((p - 0.5) / 0.5)}
      />
      <path
        d={`M ${x + r + 5} ${y - 21} l 5 3 l -1 -6`} fill="none" stroke={cor} strokeWidth={2}
        strokeLinecap="round" strokeLinejoin="round" opacity={c01((p - 0.8) / 0.2)}
      />
    </g>
  );
};

export const Dreno: React.FC<{ x: number; y: number; p: number; pisca?: number; op?: number }> = ({
  x, y, p, pisca = 0, op = 1,
}) => {
  if (p <= 0.005 || op <= 0.005) return null;
  const w = 56, h = 18;
  return (
    <g opacity={op * (0.55 + 0.45 * c01(pisca))}>
      <path
        d={`M ${x} ${y - h / 2} L ${x - w * c01(p)} ${y - h / 2} M ${x} ${y + h / 2} L ${x - w * c01(p)} ${y + h / 2}`}
        fill="none" stroke={KIN.red} strokeWidth={2.2} strokeDasharray="7 6" strokeLinecap="round"
      />
      <path
        d={`M ${x - w + 10} ${y - h / 2 - 6} L ${x - w} ${y} L ${x - w + 10} ${y + h / 2 + 6}`}
        fill="none" stroke={KIN.red} strokeWidth={2.2} strokeLinecap="round" opacity={c01((p - 0.8) / 0.2)}
      />
    </g>
  );
};

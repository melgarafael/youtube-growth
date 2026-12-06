import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { clamp, GlowDefs, KIN, SUCK } from "./fx";
import { ScrimBox } from "./scrimBox";

const c01 = (v: number) => Math.max(0, Math.min(1, v));

export const BERCO = {
  w: 440,
  h: 520,
  m: 40,
  moldura: { x: 40, y: 40, w: 360, h: 440 },
  centro: { x: 220, y: 260 },

  scrim: { fadeL: 0, fadeT: 0, fadeR: 40, fadeB: 40, op: 0.72 },
} as const;

const _CH = { x: 68, y: 161, w: 304, h: 198 };
export const CHASSI = {
  ..._CH,
  r: 10,
  centro: { x: _CH.x + _CH.w / 2, y: _CH.y + _CH.h / 2 },
  inner: { x: 80, y: 173, w: 280, h: 174 },
  cavidade: { x: 80, y: 173, w: 280, h: 124 },
  barramentoY: 305,
  baia: { y: 311, w: 48, h: 34 },
  baiasX: [80, 138, 196, 254, 312],
  trilhoY: 353,
} as const;

export const GRAFO = {
  centro: { x: 220, y: 235 },
  rAnel: 19,
  rNucleo: 8,

  losango: [
    { x: 220, y: 193 },
    { x: 316, y: 235 },
    { x: 220, y: 277 },
    { x: 124, y: 235 },
  ],

  novos: [
    { x: 220, y: 235 },
    { x: 166, y: 207 },
    { x: 274, y: 207 },
    { x: 166, y: 263 },
    { x: 274, y: 263 },
  ],
} as const;

export const POSE_CHASSI_LETREIRO = { x: 59, y: -44.75, escala: 0.75 } as const;
const _VAO = {
  x: _CH.x * POSE_CHASSI_LETREIRO.escala + POSE_CHASSI_LETREIRO.x,
  y: _CH.y * POSE_CHASSI_LETREIRO.escala + POSE_CHASSI_LETREIRO.y,
  w: _CH.w * POSE_CHASSI_LETREIRO.escala,
  h: _CH.h * POSE_CHASSI_LETREIRO.escala,
};

export const LOJA = {
  caixa: { x: 60, y: 68, w: 320, h: 408 },
  centro: { x: 220, y: 272 },

  letreiro: _VAO,

  molduraLetreiro: { x: _VAO.x - 8, y: _VAO.y - 8, w: _VAO.w + 16, h: _VAO.h + 16 },
  toldo: { x: 60, y: 262, w: 320, h: 38 },
  interior: { x: 72, y: 300, w: 296, h: 162 },

  quadrantes: [
    { x: 72, y: 300, w: 148, h: 81 },
    { x: 220, y: 300, w: 148, h: 81 },
    { x: 72, y: 381, w: 148, h: 81 },
    { x: 220, y: 381, w: 148, h: 81 },
  ],
  vitrine: { x: 80, y: 312, w: 182, h: 140 },
  porta: { x: 278, y: 326, w: 60, h: 136 },
  soleira: { x: 60, y: 462, w: 320, h: 14 },

  soleiraPt: { x: 308, y: 462 },

  postos: [
    { x: 118, y: 328 }, { x: 220, y: 328 }, { x: 322, y: 328 },
    { x: 118, y: 381 }, { x: 220, y: 381 }, { x: 322, y: 381 },
    { x: 118, y: 434 }, { x: 220, y: 434 }, { x: 322, y: 434 },
  ],

  rotaEntrada: [
    [220, 224.5], [266, 272], [308, 326], [308, 455],
  ] as [number, number][],
} as const;

export const CALHAS = {
  cima: { x: 92, y: 200, w: 256, h: 56 },
  baixo: { x: 92, y: 272, w: 256, h: 56 },
  frisoY: 264,
  postosX: [122, 176, 230, 284, 330],
  bocaPt: { x: 76, y: 264 },
} as const;

export const TREM = {
  eixos: [
    { cx: 164, cy: 268, r: 62, dentes: 16 },
    { cx: 264, cy: 230, r: 44, dentes: 12 },
    { cx: 242, cy: 330, r: 38, dentes: 10 },
  ],
  cunha: { x: 100, y: 268 },

  contorno: { x: 74, y: 156, w: 300, h: 250 },

  bbox: { x: 80, y: 186, w: 228, h: 182 },
} as const;

export const TURBINA = { cx: 164, cy: 268, r: 34, deY: 60 } as const;

export const SILHUETA = { w: 60, h: 150, pes: { x: 30, y: 150 }, ancora: { x: 30, y: 58 } } as const;

export type Pose = { x: number; y: number; escala: number };

export const transf = (p: Pose) => `translate(${p.x},${p.y}) scale(${p.escala})`;

export const POSE_BERCO: Pose = { x: 0, y: 0, escala: 1 };

export const POSE_FULL: Pose = { x: 449.6, y: -91.04, escala: 2.32 };

export const POSE_FULL_CHASSI: Pose = { x: -8, y: -604, escala: 4.4 };

export const POSE_LOJA_PEQUENA: Pose = { x: 132, y: 109.6, escala: 0.7 };

export const POSE_LOJA_TRIO: Pose = { x: 34.4, y: 28.6, escala: 0.7 };

export const POSE_LOJA_LATERAL: [Pose, Pose] = [
  { x: 15.64, y: 145.96, escala: 0.42 },
  { x: 238.64, y: 145.96, escala: 0.42 },
];

export const soleiraDe = (p: Pose) => ({
  x: LOJA.soleiraPt.x * p.escala + p.x,
  y: LOJA.soleiraPt.y * p.escala + p.y,
});

export const POSE_SILHUETA: [Pose, Pose, Pose] = [
  { x: 96, y: 442, escala: 0.92 },
  { x: 52, y: 462, escala: 0.74 },
  { x: 190, y: 506, escala: 1.06 },
];

export const ancoraSilhueta = (p: Pose) => ({
  x: p.x + (SILHUETA.ancora.x - SILHUETA.pes.x) * p.escala,
  y: p.y + (SILHUETA.ancora.y - SILHUETA.pes.y) * p.escala,
});

export const PONTA_ABERTA: [{ x: number; y: number }, { x: number; y: number }] = [
  { x: 158.2, y: 360.1 },
  { x: 345.6, y: 348.6 },
];

export const POSE_TREM_NO_QUADRANTE: Pose = { x: 220.3, y: 235.2, escala: 0.38 };

export const POSE_CHASSI_B0_13: Pose = { x: -74.4, y: 3.8, escala: 0.72 };

export const POSE_LOJA_B1_03: Pose = { x: 15, y: 52, escala: 1 };

export const ZONA_B1_03 = { x: 0, y: 40, w: 600, h: 560 } as const;

export function usePoseSuccao(o: {
  frame: number;
  inicioF: number;
  frames: number;
  de?: Pose;
  para?: Pose;
  blurMax?: number;
}): Pose & { blur: number; p: number } {
  const de = o.de ?? POSE_BERCO;
  const para = o.para ?? POSE_FULL;
  const blurMax = o.blurMax ?? 9;
  const e = (f: number) =>
    interpolate(f, [o.inicioF, o.inicioF + o.frames], [0, 1], { ...clamp, easing: SUCK });
  const p = e(o.frame);
  const dp = Math.abs(e(o.frame + 0.5) - e(o.frame - 0.5));
  const blur = blurMax * c01(dp / (2 / Math.max(1, o.frames)));
  return {
    x: de.x + (para.x - de.x) * p,
    y: de.y + (para.y - de.y) * p,
    escala: de.escala + (para.escala - de.escala) * p,
    blur,
    p,
  };
}

export function pulsoComParada(
  frame: number,
  inicioF: number,
  durF: number,
  paradas: number[],
  framesParada: number,
): number {
  const e = frame - inicioF;
  if (e <= 0) return 0;
  const ord = [...paradas].sort((a, b) => a - b);
  let segurados = 0;
  for (let i = 0; i < ord.length; i++) {
    const chegada = (ord[i] as number) * durF + i * framesParada;
    if (e < chegada) break;
    if (e < chegada + framesParada) return ord[i] as number;
    segurados++;
  }
  return c01((e - segurados * framesParada) / durF);
}

export function avancoRecuo(
  frame: number,
  inicioF: number,
  n: number,
  periodo: number,
  avanco: number,
): { giro: number; batida: number; indice: number } {
  const e = frame - inicioF;
  if (e < 0) return { giro: 0, batida: 0, indice: -1 };
  if (e >= n * periodo) return { giro: 0, batida: 0, indice: n };
  const i = Math.floor(e / periodo);
  const u = (e - i * periodo) / periodo;
  const giro = u < 0.55 ? avanco * (u / 0.55) : avanco * (1 - (u - 0.55) / 0.45);
  const morde = inicioF + i * periodo + periodo * 0.55;
  const batida = interpolate(frame - morde, [0, 1, 5], [0, 1, 0], clamp);
  return { giro, batida, indice: i };
}

export const respiro = (frame: number, fase = 0, amp = 0.04) =>
  1 + amp * Math.sin(frame * 0.19 + fase);

export const comprimentoPolilinha = (pts: [number, number][]) => {
  let t = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1] as [number, number];
    const b = pts[i] as [number, number];
    t += Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  return t;
};

export function pontoNaPolilinha(
  pts: [number, number][],
  t: number,
): { x: number; y: number; ang: number } {
  const total = comprimentoPolilinha(pts);
  let d = c01(t) * total;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1] as [number, number];
    const b = pts[i] as [number, number];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (d > l && i < pts.length - 1) {
      d -= l;
      continue;
    }
    const u = l === 0 ? 0 : Math.min(1, d / l);
    return {
      x: a[0] + (b[0] - a[0]) * u,
      y: a[1] + (b[1] - a[1]) * u,
      ang: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI,
    };
  }
  const f = pts[0] as [number, number];
  return { x: f[0], y: f[1], ang: 0 };
}

export const KitDefs: React.FC<{ id?: string }> = ({ id = "kel" }) => (
  <defs>
    <GlowDefs id={`${id}-glow`} std={3} />
    <GlowDefs id={`${id}-forte`} std={6.5} />
  </defs>
);

export const Tr: React.FC<{
  d: string;
  cor: string;
  sw?: number;
  op?: number;
  halo?: number;
  draw?: number;
  fill?: number;
  dash?: string;
  dashOff?: number;
}> = ({ d, cor, sw = 3, op = 0.9, halo = 3.4, draw = 1, fill = 0, dash, dashOff }) => {
  const cortado = draw < 0.999;
  if (draw <= 0.001) return null;
  return (
    <>
      {fill > 0 ? <path d={d} fill={cor} fillOpacity={fill} stroke="none" /> : null}
      <path
        d={d}
        fill="none"
        stroke={cor}
        strokeOpacity={0.15 * op}
        strokeWidth={sw * halo}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1000}
        strokeDasharray={cortado ? 1000 : undefined}
        strokeDashoffset={cortado ? 1000 * (1 - draw) : undefined}
      />
      <path
        d={d}
        fill="none"
        stroke={cor}
        strokeOpacity={op}
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={dash ? undefined : 1000}
        strokeDasharray={dash ?? (cortado ? "1000" : undefined)}
        strokeDashoffset={dash ? dashOff : cortado ? 1000 * (1 - draw) : undefined}
      />
    </>
  );
};

const rrect = (x: number, y: number, w: number, h: number, r: number) =>
  `M ${x + r} ${y} L ${x + w - r} ${y} A ${r} ${r} 0 0 1 ${x + w} ${y + r} ` +
  `L ${x + w} ${y + h - r} A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} ` +
  `L ${x + r} ${y + h} A ${r} ${r} 0 0 1 ${x} ${y + h - r} ` +
  `L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`;

export const Pulso: React.FC<{
  x: number;
  y: number;
  r?: number;
  cor?: string;

  de?: { x: number; y: number };
  op?: number;
  glow?: string;
}> = ({ x, y, r = 7.5, cor = KIN.cyan, de, op = 1, glow = "url(#kel-glow)" }) => (
  <g opacity={op}>
    {de ? (
      <line
        x1={de.x}
        y1={de.y}
        x2={x}
        y2={y}
        stroke={cor}
        strokeOpacity={0.42}
        strokeWidth={r * 1.5}
        strokeLinecap="round"
      />
    ) : null}
    <circle cx={x} cy={y} r={r + 7} fill={cor} fillOpacity={0.16} />
    <circle cx={x} cy={y} r={r} fill={cor} filter={glow} />
  </g>
);

export const dBolha = (cx: number, cy: number, w: number, h: number, r = 7) =>
  `${rrect(cx - w / 2, cy - h / 2, w, h, r)} M ${cx - w / 2 + 7} ${cy + h / 2} l -5 6 l 9 -6`;

export const BolhaMsg: React.FC<{
  cx: number;
  cy: number;
  w?: number;
  h?: number;
  cor?: string;
  sw?: number;
  op?: number;
  fillOp?: number;
  r?: number;
}> = ({ cx, cy, w = 34, h = 24, cor = KIN.cyan, sw = 1.65, op = 0.85, fillOp = 0.14, r = 7 }) => (
  <path
    d={dBolha(cx, cy, w, h, r)}
    fill={cor}
    fillOpacity={fillOp}
    stroke={cor}
    strokeOpacity={op}
    strokeWidth={sw}
    strokeLinejoin="round"
  />
);

export const ScrimBerco: React.FC<{
  op: number;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  fadeL?: number;
  fadeT?: number;
  fadeR?: number;
  fadeB?: number;
}> = ({
  op,
  x = 0,
  y = 0,
  w = BERCO.w,
  h = BERCO.h,
  fadeL = BERCO.scrim.fadeL,
  fadeT = BERCO.scrim.fadeT,
  fadeR = BERCO.scrim.fadeR,
  fadeB = BERCO.scrim.fadeB,
}) => (
  <ScrimBox
    x={x}
    y={y}
    w={w}
    h={h}
    fadeL={fadeL}
    fadeR={fadeR}
    fadeT={fadeT}
    fadeB={fadeB}
    op={op * BERCO.scrim.op}
  />
);

export const Berco: React.FC<{
  draw?: number;
  cor?: string;
  brilho?: number;

  compressao?: number;
  sw?: number;
  opacity?: number;
}> = ({ draw = 1, cor = KIN.cyan, brilho = 1, compressao = 0, sw = 2.8, opacity = 1 }) => {
  const m = BERCO.moldura;
  const k = 1 - 0.045 * c01(compressao);
  const cantos = c01((draw - 0.72) / 0.28);
  const t = 26;
  return (
    <g
      opacity={opacity}
      transform={`translate(${BERCO.centro.x},${BERCO.centro.y}) scale(${k}) translate(${-BERCO.centro.x},${-BERCO.centro.y})`}
    >
      <Tr d={rrect(m.x, m.y, m.w, m.h, 14)} cor={cor} sw={sw} op={0.6 * brilho} halo={4} draw={draw} />
      {cantos > 0.01
        ? ([
            [m.x, m.y, 1, 1],
            [m.x + m.w, m.y, -1, 1],
            [m.x, m.y + m.h, 1, -1],
            [m.x + m.w, m.y + m.h, -1, -1],
          ] as [number, number, number, number][]).map(([cx, cy, sx, sy], i) => (
            <g key={i} opacity={cantos}>
              <line x1={cx} y1={cy} x2={cx + sx * t} y2={cy} stroke={cor} strokeOpacity={0.9 * brilho} strokeWidth={sw * 1.6} strokeLinecap="round" />
              <line x1={cx} y1={cy} x2={cx} y2={cy + sy * t} stroke={cor} strokeOpacity={0.9 * brilho} strokeWidth={sw * 1.6} strokeLinecap="round" />
            </g>
          ))
        : null}
    </g>
  );
};

export const No: React.FC<{
  x: number;
  y: number;
  nasc?: number;
  aceso?: number;
  vivo?: boolean;
  fase?: number;
  r?: number;
  cor?: string;
  corNucleo?: string;
  glow?: string;
  opacity?: number;
}> = ({
  x, y, nasc = 1, aceso = 1, vivo = true, fase = 0, r = GRAFO.rAnel,
  cor = KIN.cyan, corNucleo = KIN.gold, glow = "url(#kel-glow)", opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const n = c01(nasc);
  if (n <= 0.005) return null;
  const fecha = interpolate(n, [0, 1], [1.85, 1], clamp);
  const s = (vivo ? respiro(frame, fase) : 1) * fecha;
  const nuc = c01((n - 0.62) / 0.38);
  const pulsa = vivo ? 0.82 + 0.18 * Math.sin(frame * 0.29 + fase) : 1;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={opacity * c01(n * 1.4)}>
      <circle r={r + 9} fill={cor} fillOpacity={0.1 * aceso * pulsa} />
      <circle r={r} fill="none" stroke={cor} strokeOpacity={0.16 * aceso} strokeWidth={9} />
      <circle r={r} fill="none" stroke={cor} strokeOpacity={0.92 * aceso} strokeWidth={2.6} />
      {nuc > 0.02 ? (
        <>
          <circle r={GRAFO.rNucleo + 6} fill={corNucleo} fillOpacity={0.22 * nuc * pulsa} />
          <circle r={GRAFO.rNucleo * nuc} fill={corNucleo} filter={glow} />
        </>
      ) : null}
    </g>
  );
};

export const Grafo: React.FC<{
  abertura?: number | number[];
  arestas?: number[];
  sinal?: number | null;
  replicas?: number[];
  acesos?: number[];
  vivo?: boolean;
  blur?: number;
  cor?: string;
  corNucleo?: string;
  glow?: string;
  opacity?: number;
}> = ({
  abertura = 1, arestas = [1, 1, 1, 1], sinal = null, replicas = [0, 0, 0, 0, 0],
  acesos, vivo = true, blur = 0, cor = KIN.cyan, corNucleo = KIN.gold,
  glow = "url(#kel-glow)", opacity = 1,
}) => {
  const ab = Array.isArray(abertura)
    ? [0, 1, 2, 3].map((k) => Math.max(0, abertura[k] ?? 0))
    : [0, 1, 2, 3].map(() => c01(abertura));
  const a = Math.max(...ab);
  const C = GRAFO.centro;
  const pts = GRAFO.losango.map((v, i) => {
    const u = ab[i] as number;
    return { x: C.x + (v.x - C.x) * u, y: C.y + (v.y - C.y) * u };
  });

  let sig: { x: number; y: number; de: { x: number; y: number } } | null = null;
  if (sinal !== null) {
    const t = ((sinal % 1) + 1) % 1;
    const k = Math.min(3, Math.floor(t * 4));
    const u = t * 4 - k;
    const p0 = pts[k] as { x: number; y: number };
    const p1 = pts[(k + 1) % 4] as { x: number; y: number };
    const uu = Math.max(0, u - 0.1);
    sig = {
      x: p0.x + (p1.x - p0.x) * u,
      y: p0.y + (p1.y - p0.y) * u,
      de: { x: p0.x + (p1.x - p0.x) * uu, y: p0.y + (p1.y - p0.y) * uu },
    };
  }

  return (
    <g opacity={opacity}>
      {a > 0.05 &&
        [0, 1, 2, 3].map((k) => {
          const p0 = pts[k] as { x: number; y: number };
          const p1 = pts[(k + 1) % 4] as { x: number; y: number };
          const d = c01(arestas[k] ?? 0);
          if (d <= 0.01) return null;
          return (
            <Tr key={k} d={`M ${p0.x} ${p0.y} L ${p1.x} ${p1.y}`} cor={cor} sw={2.2} op={0.55} halo={4} draw={d} />
          );
        })}

      {GRAFO.novos.map((v, i) => {
        const r = c01(replicas[i] ?? 0);
        if (r <= 0.01) return null;
        const orig = GRAFO.losango[i % 4] as { x: number; y: number };
        return (
          <No
            key={`n${i}`}
            x={orig.x + (v.x - orig.x) * r}
            y={orig.y + (v.y - orig.y) * r}
            nasc={r}
            aceso={acesos?.[4 + i] ?? 1}
            vivo={vivo}
            fase={1.7 + i * 0.9}
            r={GRAFO.rAnel * 0.86}
            cor={cor}
            corNucleo={corNucleo}
            glow={glow}
          />
        );
      })}

      {sig ? <Pulso x={sig.x} y={sig.y} de={sig.de} cor={cor} glow={glow} /> : null}

      <g style={blur > 0.02 ? { filter: `blur(${blur}px)` } : undefined}>
        {pts.map((p, i) => (
          <No
            key={i}
            x={p.x}
            y={p.y}
            nasc={1}
            aceso={acesos?.[i] ?? 1}
            vivo={vivo}
            fase={i * 1.35}
            cor={cor}
            corNucleo={corNucleo}
            glow={glow}
          />
        ))}
      </g>
    </g>
  );
};

export const ChassiSO: React.FC<{

  fecha?: number;

  barramento?: number;

  baias?: number[];

  baiasVinco?: number;

  trilho?: number;
  dePe?: boolean;
  cor?: string;
  aceso?: number;
  sw?: number;
  glow?: string;
  opacity?: number;
}> = ({
  fecha = 1, barramento = 0, baias = [0, 0, 0, 0, 0], baiasVinco = 1, trilho = 0, dePe = false,
  cor = KIN.gold, aceso = 1, sw = 2.9, glow = "url(#kel-glow)", opacity = 1,
}) => {
  const f = c01(fecha);
  if (f <= 0.005) return null;
  const { x, y, w, h, r } = CHASSI;
  const D = 130 * (1 - f);
  const inn = CHASSI.inner;
  const cantos = c01((f - 0.86) / 0.14);
  const paredes: { d: string; dx: number; dy: number }[] = [
    { d: `M ${x + r} ${y} L ${x + w - r} ${y}`, dx: 0, dy: -D },
    { d: `M ${x + w} ${y + r} L ${x + w} ${y + h - r}`, dx: D, dy: 0 },
    { d: `M ${x + w - r} ${y + h} L ${x + r} ${y + h}`, dx: 0, dy: D },
    { d: `M ${x} ${y + h - r} L ${x} ${y + r}`, dx: -D, dy: 0 },
  ];
  const arcos =
    `M ${x + w - r} ${y} A ${r} ${r} 0 0 1 ${x + w} ${y + r} ` +
    `M ${x + w} ${y + h - r} A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} ` +
    `M ${x + r} ${y + h} A ${r} ${r} 0 0 1 ${x} ${y + h - r} ` +
    `M ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + r} ${y}`;

  return (
    <g
      opacity={opacity}
      transform={dePe ? `rotate(-90 ${CHASSI.centro.x} ${CHASSI.centro.y})` : undefined}
    >
      {f > 0.9 ? (
        <path d={rrect(x, y, w, h, r)} fill={cor} fillOpacity={0.035 * aceso * cantos} stroke="none" />
      ) : null}

      {paredes.map((p, i) => (
        <g key={i} transform={`translate(${p.dx},${p.dy})`} opacity={interpolate(f, [0, 0.25], [0, 1], clamp)}>
          <Tr d={p.d} cor={cor} sw={sw} op={0.5 + aceso * 0.42} halo={3.2} draw={Math.min(1, f * 1.25)} />
        </g>
      ))}
      {cantos > 0.01 ? <Tr d={arcos} cor={cor} sw={sw} op={(0.5 + aceso * 0.42) * cantos} halo={3.2} /> : null}

      {barramento > 0.01 ? (
        <g>
          <Tr
            d={`M ${inn.x} ${CHASSI.barramentoY} L ${inn.x + inn.w} ${CHASSI.barramentoY}`}
            cor={KIN.cyan}
            sw={sw * 0.8}
            op={0.75}
            halo={4}
            draw={c01(barramento)}
          />
          {CHASSI.baiasX.map((bx, i) => {
            const u = c01((barramento - i * 0.14) / 0.22);
            if (u <= 0.02) return null;
            const mid = bx + CHASSI.baia.w / 2;
            return (
              <line
                key={i}
                x1={mid}
                y1={CHASSI.barramentoY}
                x2={mid}
                y2={CHASSI.baia.y}
                stroke={KIN.cyan}
                strokeOpacity={0.7 * u}
                strokeWidth={sw * 0.7}
                strokeLinecap="round"
              />
            );
          })}
        </g>
      ) : null}

      {barramento > 0.05 ? (
        <g opacity={c01(barramento) * 0.5}>
          {[0.33, 0.66].map((u, k) => (
            <line
              key={k}
              x1={inn.x + inn.w * u}
              y1={CHASSI.cavidade.y + 8}
              x2={inn.x + inn.w * u}
              y2={CHASSI.cavidade.y + CHASSI.cavidade.h - 8}
              stroke={cor}
              strokeOpacity={0.22}
              strokeWidth={sw * 0.5}
              strokeDasharray="9 13"
            />
          ))}
          <line
            x1={inn.x + 10}
            y1={CHASSI.cavidade.y + CHASSI.cavidade.h / 2}
            x2={inn.x + inn.w - 10}
            y2={CHASSI.cavidade.y + CHASSI.cavidade.h / 2}
            stroke={cor}
            strokeOpacity={0.16}
            strokeWidth={sw * 0.5}
            strokeDasharray="9 13"
          />
        </g>
      ) : null}

      {CHASSI.baiasX.map((bx, i) => {
        const v = c01(baias[i] ?? 0);
        const b = CHASSI.baia;
        const vin = Math.max(c01(baiasVinco), v);
        return (
          <g key={`b${i}`}>
            <Tr d={rrect(bx, b.y, b.w, b.h, 6)} cor={cor} sw={sw * 0.75} op={(0.26 + v * 0.66) * vin} fill={(0.02 + v * 0.1) * vin} />
            {v > 0.02 ? (

              <g opacity={v} transform={`translate(${(1 - v) * 9},0)`}>
                <Tr
                  d={rrect(bx + 6, b.y + 6, (b.w - 12) * (0.42 + 0.58 * v), b.h - 12, 4)}
                  cor={cor}
                  sw={sw * 0.7}
                  op={0.95}
                  halo={3}
                  fill={0.14}
                />
                {[0, 1].map((k) => (
                  <line
                    key={k}
                    x1={bx + 12}
                    y1={b.y + 14 + k * 11}
                    x2={bx + 6 + (b.w - 12) * (0.42 + 0.58 * v) - 6}
                    y2={b.y + 14 + k * 11}
                    stroke={cor}
                    strokeOpacity={0.5}
                    strokeWidth={sw * 0.55}
                    strokeLinecap="round"
                  />
                ))}
              </g>
            ) : null}
          </g>
        );
      })}

      {trilho > 0.01 ? (
        <Tr
          d={`M ${inn.x} ${CHASSI.trilhoY} L ${inn.x + inn.w} ${CHASSI.trilhoY}`}
          cor={cor}
          sw={sw * 0.9}
          op={0.6}
          halo={4}
          draw={c01(trilho)}
        />
      ) : null}
      <circle cx={0} cy={0} r={0} fill="none" filter={glow} />
    </g>
  );
};

export const Fachada: React.FC<{
  pecas?: [number, number, number, number];
  acesa?: number;
  interior?: number;
  quadrantes?: number[];
  fiacao?: number;
  postos?: number[];
  sombra?: number;
  cor?: string;
  corAcesa?: string;
  sw?: number;
  glow?: string;
  opacity?: number;

  glifo?: React.ReactNode;
}> = ({
  pecas = [1, 1, 1, 1], acesa = 0, interior = 0, quadrantes = [1, 1, 1, 1],
  fiacao = 0, postos = [], sombra = 0, cor = KIN.gold, corAcesa = KIN.green,
  sw = 3, glow = "url(#kel-glow)", opacity = 1, glifo,
}) => {
  const frame = useCurrentFrame();
  const [pSol, pVit, pTol, pLet] = pecas.map(c01) as [number, number, number, number];
  const L = LOJA;
  const int = L.interior;

  return (
    <g opacity={opacity}>
      {sombra > 0.01 ? (
        <ellipse
          cx={L.centro.x}
          cy={L.soleira.y + L.soleira.h + 8}
          rx={L.caixa.w * 0.46}
          ry={11}
          fill="#000"
          fillOpacity={0.42 * c01(sombra)}
        />
      ) : null}

      {interior > 0.01 ? (
        <g opacity={c01(interior)}>
          <Tr d={rrect(int.x, int.y, int.w, int.h, 6)} cor={cor} sw={sw * 0.7} op={0.3} halo={3} />
          {L.quadrantes.map((q, i) => {
            const v = c01(quadrantes[i] ?? 1);
            if (v <= 0.02) return null;
            return (
              <Tr
                key={i}
                d={rrect(q.x + 3, q.y + 3, q.w - 6, q.h - 6, 4)}
                cor={cor}
                sw={sw * 0.6}
                op={0.22 + v * 0.36}
                fill={0.02 * v}
              />
            );
          })}
          {fiacao > 0.01 ? (
            <g>
              <Tr
                d={`M ${L.soleiraPt.x} ${L.soleiraPt.y - 6} L ${L.soleiraPt.x} ${int.y + 24} L ${int.x + 16} ${int.y + 24}`}
                cor={KIN.cyan}
                sw={sw * 0.6}
                op={0.7}
                halo={4}
                draw={c01(fiacao * 1.6)}
              />
              {L.postos.map((p, i) => {
                const u = c01(fiacao * 1.4 - 0.1 - i * 0.05);
                if (u <= 0.02) return null;
                return (
                  <Tr
                    key={`f${i}`}
                    d={`M ${L.soleiraPt.x} ${int.y + 24} L ${p.x} ${int.y + 24} L ${p.x} ${p.y}`}
                    cor={KIN.cyan}
                    sw={sw * 0.45}
                    op={0.42}
                    halo={3}
                    draw={u}
                  />
                );
              })}
            </g>
          ) : null}
          {L.postos.map((p, i) => {
            const v = c01(postos[i] ?? 0);
            if (v <= 0.02) return null;
            const pu = 0.75 + 0.25 * Math.sin(frame * 0.3 + i * 0.8);
            return (
              <g key={`p${i}`}>
                <circle cx={p.x} cy={p.y} r={9 * v} fill={KIN.cyan} fillOpacity={0.16 * pu} />
                <circle cx={p.x} cy={p.y} r={4.2 * v} fill={KIN.cyan} filter={glow} />
              </g>
            );
          })}
        </g>
      ) : null}

      {pSol > 0.01 ? (
        <g>
          <Tr
            d={`M ${L.soleira.x} ${L.soleira.y} L ${L.soleira.x + L.soleira.w} ${L.soleira.y}`}
            cor={cor}
            sw={sw * 1.5}
            op={0.55 + pSol * 0.4}
            halo={4.2}
            draw={pSol}
          />
          <Tr
            d={`M ${L.soleira.x + 8} ${L.soleira.y + L.soleira.h} L ${L.soleira.x + L.soleira.w - 8} ${L.soleira.y + L.soleira.h}`}
            cor={cor}
            sw={sw * 0.8}
            op={0.3 * pSol}
            halo={3}
            draw={pSol}
          />
        </g>
      ) : null}

      {pVit > 0.01 ? (
        <g>
          {acesa > 0.01 ? (
            <rect
              x={L.vitrine.x + 4}
              y={L.vitrine.y + 4}
              width={L.vitrine.w - 8}
              height={L.vitrine.h - 8}
              rx={4}
              fill={corAcesa}
              fillOpacity={0.13 * c01(acesa)}
            />
          ) : null}
          <Tr d={rrect(L.vitrine.x, L.vitrine.y, L.vitrine.w, L.vitrine.h, 5)} cor={cor} sw={sw} op={0.55 + pVit * 0.4} draw={pVit} />
          {glifo ? (
            <>
              <defs>
                <clipPath id="kel-vitrine-clip">
                  <rect
                    x={L.vitrine.x + 4}
                    y={L.vitrine.y + 4}
                    width={L.vitrine.w - 8}
                    height={L.vitrine.h - 8}
                    rx={4}
                  />
                </clipPath>
              </defs>
              <g clipPath="url(#kel-vitrine-clip)" opacity={pVit}>
                {glifo}
              </g>
            </>
          ) : (
            <Tr
              d={`M ${L.vitrine.x + L.vitrine.w / 2} ${L.vitrine.y} L ${L.vitrine.x + L.vitrine.w / 2} ${L.vitrine.y + L.vitrine.h}`}
              cor={cor}
              sw={sw * 0.6}
              op={0.34 * pVit}
              halo={3}
              draw={pVit}
            />
          )}
          <Tr d={rrect(L.porta.x, L.porta.y, L.porta.w, L.porta.h, 5)} cor={cor} sw={sw} op={0.55 + pVit * 0.4} draw={pVit} />
          <circle cx={L.porta.x + L.porta.w - 12} cy={L.porta.y + L.porta.h / 2} r={3.2} fill={cor} fillOpacity={0.8 * pVit} />
        </g>
      ) : null}

      {pTol > 0.01 ? (
        <g opacity={pTol}>
          <Tr
            d={`M ${L.toldo.x + 14} ${L.toldo.y} L ${L.toldo.x + L.toldo.w - 14} ${L.toldo.y} L ${L.toldo.x + L.toldo.w} ${L.toldo.y + L.toldo.h} L ${L.toldo.x} ${L.toldo.y + L.toldo.h} Z`}
            cor={cor}
            sw={sw}
            op={0.62}
            fill={0.05}
            draw={pTol}
          />
          {Array.from({ length: 7 }, (_, i) => {
            const x0 = L.toldo.x + (L.toldo.w / 7) * i;
            const x1 = x0 + L.toldo.w / 7;
            return (
              <path
                key={i}
                d={`M ${x0} ${L.toldo.y + L.toldo.h} Q ${(x0 + x1) / 2} ${L.toldo.y + L.toldo.h + 9} ${x1} ${L.toldo.y + L.toldo.h}`}
                fill="none"
                stroke={cor}
                strokeOpacity={0.45 * pTol}
                strokeWidth={sw * 0.7}
              />
            );
          })}
        </g>
      ) : null}

      {pLet > 0.01 ? (
        <g>
          <Tr
            d={rrect(L.molduraLetreiro.x, L.molduraLetreiro.y, L.molduraLetreiro.w, L.molduraLetreiro.h, 12)}
            cor={cor}
            sw={sw * 1.15}
            op={0.6 + pLet * 0.35}
            draw={pLet}
          />
          <rect
            x={L.letreiro.x}
            y={L.letreiro.y}
            width={L.letreiro.w}
            height={L.letreiro.h}
            rx={8}
            fill="none"
            stroke={cor}
            strokeOpacity={0.3 * pLet}
            strokeWidth={sw * 0.6}
            strokeDasharray="10 12"
          />
          {[L.molduraLetreiro.x + 30, L.molduraLetreiro.x + L.molduraLetreiro.w - 30].map((sx, i) => (
            <line
              key={i}
              x1={sx}
              y1={L.molduraLetreiro.y + L.molduraLetreiro.h}
              x2={sx}
              y2={L.toldo.y}
              stroke={cor}
              strokeOpacity={0.42 * pLet}
              strokeWidth={sw * 0.7}
            />
          ))}
        </g>
      ) : null}
    </g>
  );
};

export const Silhueta: React.FC<{
  x: number;
  y: number;
  escala?: number;
  nasc?: number;
  brilho?: number;
  vivo?: boolean;
  fase?: number;
  cor?: string;
  sw?: number;
  opacity?: number;
}> = ({ x, y, escala = 1, nasc = 1, brilho = 1, vivo = true, fase = 0, cor = KIN.gold, sw = 3, opacity = 1 }) => {
  const frame = useCurrentFrame();
  const n = c01(nasc);
  if (n <= 0.005) return null;
  const s = escala * (vivo ? respiro(frame, fase) : 1);
  const W = sw / Math.max(0.2, s);

  const corpo =
    `M 30 34 L 30 46 ` +
    `M 7 64 Q 30 46 53 64 ` +
    `M 9 64 L 12 106 L 48 106 L 51 64 ` +
    `M 12 106 L 10 150 M 48 106 L 50 150 ` +
    `M 7 64 L 0 104 L 6 114 ` +
    `M 53 64 L 60 104 L 54 114`;
  return (
    <g
      transform={`translate(${x - SILHUETA.pes.x * s},${y - SILHUETA.pes.y * s}) scale(${s})`}
      opacity={opacity * c01(n * 1.5)}
    >
      <circle cx={30} cy={20} r={14} fill="none" stroke={cor} strokeOpacity={0.16 * brilho} strokeWidth={W * 3.4} />
      <circle cx={30} cy={20} r={14} fill={cor} fillOpacity={0.07 * brilho} stroke={cor} strokeOpacity={0.92 * brilho} strokeWidth={W} />
      <path d={corpo} fill="none" stroke={cor} strokeOpacity={0.15 * brilho} strokeWidth={W * 3.4} strokeLinecap="round" strokeLinejoin="round" />
      <path d={corpo} fill="none" stroke={cor} strokeOpacity={0.9 * brilho} strokeWidth={W} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

export const Fio: React.FC<{
  pts: [number, number][];
  desenho?: number;
  pulso?: number | null;
  aberta?: boolean;
  cor?: string;
  sw?: number;
  op?: number;
  glow?: string;
}> = ({ pts, desenho = 1, pulso = null, aberta = false, cor = KIN.cyan, sw = 2.6, op = 0.9, glow = "url(#kel-glow)" }) => {
  const frame = useCurrentFrame();
  const d = pts.map((p, i) => `${i ? "L" : "M"} ${p[0]} ${p[1]}`).join(" ");
  const dr = c01(desenho);
  const fim = pts[pts.length - 1] as [number, number];
  const pisca = 0.45 + 0.55 * Math.abs(Math.sin(frame * 0.42));
  const sig = pulso === null ? null : pontoNaPolilinha(pts, pulso);
  const sigDe = pulso === null ? null : pontoNaPolilinha(pts, Math.max(0, pulso - 0.06));
  return (
    <g>
      <Tr d={d} cor={cor} sw={sw} op={op} halo={4.2} draw={dr} />
      {aberta && dr > 0.95 ? (
        <g opacity={pisca}>
          <circle cx={fim[0]} cy={fim[1]} r={9} fill="none" stroke={cor} strokeOpacity={0.85} strokeWidth={sw * 0.9} strokeDasharray="5 6" />
          <circle cx={fim[0]} cy={fim[1]} r={3.2} fill={cor} filter={glow} />
        </g>
      ) : null}
      {sig && sigDe ? <Pulso x={sig.x} y={sig.y} de={sigDe} r={6.5} cor={cor} glow={glow} /> : null}
    </g>
  );
};

export const Quadrante: React.FC<{
  i?: number;
  giro?: number;
  marcado?: number;
  solto?: number;
  oco?: number;
  cor?: string;
  sw?: number;
  glow?: string;
  opacity?: number;
}> = ({ i = 1, giro = 0, marcado = 0, solto = 0, oco = 0, cor = KIN.gold, sw = 3, glow = "url(#kel-glow)", opacity = 1 }) => {
  const frame = useCurrentFrame();
  const q = LOJA.quadrantes[Math.max(0, Math.min(3, i))] as { x: number; y: number; w: number; h: number };
  const g = c01(giro);
  const flip = Math.max(0.05, Math.abs(Math.cos(g * Math.PI)));
  const dentro = g >= 0.5;
  const cx = q.x + q.w / 2;
  const cy = q.y + q.h / 2;
  const lev = c01(solto) * 14;
  const m = c01(marcado);
  const cheio = 1 - c01(oco);
  return (
    <g
      opacity={opacity}
      transform={`translate(${cx},${cy - lev}) scale(${flip},1) translate(${-cx},${-cy})`}
    >
      {solto > 0.02 ? (
        <ellipse cx={cx} cy={q.y + q.h + 10} rx={q.w * 0.42} ry={7} fill="#000" fillOpacity={0.4 * c01(solto)} />
      ) : null}
      <Tr d={rrect(q.x, q.y, q.w, q.h, 6)} cor={cor} sw={sw * (1 + m * 0.5)} op={0.45 + m * 0.55} halo={3.4 + m * 1.6} fill={(dentro ? 0.05 + m * 0.22 : 0.03) * cheio} />
      {dentro ? (

        <g opacity={cheio}>
          {[
            { x: q.x + q.w * 0.3, y: cy - 6, r: 15, n: 9 },
            { x: q.x + q.w * 0.55, y: cy + 6, r: 10, n: 7 },
          ].map((e, k) => (
            <g key={k} transform={`translate(${e.x},${e.y}) rotate(${(frame * (k ? -2.6 : 1.8)) % 360})`}>
              <circle r={e.r} fill="none" stroke={cor} strokeOpacity={0.8} strokeWidth={sw * 0.6} />
              {Array.from({ length: e.n }, (_, t) => {
                const a = (t / e.n) * Math.PI * 2;
                return (
                  <line
                    key={t}
                    x1={Math.cos(a) * e.r}
                    y1={Math.sin(a) * e.r}
                    x2={Math.cos(a) * (e.r + 5)}
                    y2={Math.sin(a) * (e.r + 5)}
                    stroke={cor}
                    strokeOpacity={0.8}
                    strokeWidth={sw * 0.55}
                    strokeLinecap="round"
                  />
                );
              })}
              <circle r={3} fill={cor} fillOpacity={0.8} />
            </g>
          ))}
          <line x1={q.x + 12} y1={q.y + q.h - 13} x2={q.x + q.w - 12} y2={q.y + q.h - 13} stroke={KIN.cyan} strokeOpacity={0.5} strokeWidth={sw * 0.6} strokeDasharray="7 9" strokeDashoffset={-((frame * 2.4) % 16)} />
          <circle
            cx={q.x + 12 + ((frame * 3.1) % (q.w - 24))}
            cy={q.y + q.h - 13}
            r={4}
            fill={KIN.cyan}
            filter={glow}
          />
        </g>
      ) : (

        <g opacity={0.5 * cheio}>
          {[0.32, 0.5, 0.68].map((u, k) => (
            <line key={k} x1={q.x + 12} y1={q.y + q.h * u} x2={q.x + q.w - 12} y2={q.y + q.h * u} stroke={cor} strokeOpacity={0.24} strokeWidth={sw * 0.5} />
          ))}
        </g>
      )}
    </g>
  );
};

export const DuasCalhas: React.FC<{
  cima?: number;
  baixo?: number;
  fluxo?: number;
  fichas?: number[];
  cliente?: number;
  abertura?: number;
  rastro?: number;
  cor?: string;
  sw?: number;
  glow?: string;
  opacity?: number;
}> = ({ cima = 0, baixo = 0, fluxo = 0, fichas = [], cliente = 0, abertura = 1, rastro = 0, cor = KIN.gold, sw = 3, glow = "url(#kel-glow)", opacity = 1 }) => {
  const a = c01(cima);
  const b = c01(baixo);
  const C = CALHAS;
  const cl = c01(cliente);

  const ab = c01(abertura);
  const hc = C.cima.h * ab;
  const hb = C.baixo.h * ab;
  const yc = C.frisoY - (C.frisoY - C.cima.y) * ab;
  const yb = C.frisoY + (C.baixo.y - C.frisoY) * ab;
  return (
    <g opacity={opacity}>
      {hc > 0.5 ? (
        <Tr d={rrect(C.cima.x, yc, C.cima.w, hc, Math.min(8, hc / 2))} cor={cor} sw={sw * 0.8} op={0.28 + a * 0.6} fill={0.02 + a * 0.05} />
      ) : null}
      {hb > 0.5 ? (
        <Tr d={rrect(C.baixo.x, yb, C.baixo.w, hb, Math.min(8, hb / 2))} cor={cor} sw={sw * 0.8} op={0.28 + b * 0.6} fill={0.02 + b * 0.05} />
      ) : null}
      <line x1={C.cima.x} y1={C.frisoY} x2={C.cima.x + C.cima.w} y2={C.frisoY} stroke={KIN.cyan} strokeOpacity={0.55} strokeWidth={sw * 0.5} />

      {a > 0.05
        ? Array.from({ length: 6 }, (_, k) => {
            const t = ((fluxo + k / 6) % 1 + 1) % 1;
            const x = C.cima.x + 16 + t * (C.cima.w - 32);
            const y = C.cima.y + C.cima.h / 2;
            const w = 26 + (k % 3) * 8;
            const h = 18;
            return (
              <g key={k} opacity={a * (0.55 + 0.45 * Math.sin(t * Math.PI))}>
                {rastro > 0.5 ? (
                  <line
                    x1={Math.max(C.cima.x + 6, x - w / 2 - rastro)}
                    y1={y}
                    x2={x - w / 2 + 2}
                    y2={y}
                    stroke={KIN.cyan}
                    strokeOpacity={0.3}
                    strokeWidth={h * 0.55}
                    strokeLinecap="round"
                  />
                ) : null}
                <path
                  d={dBolha(x, y, w, h)}
                  fill={KIN.cyan}
                  fillOpacity={0.14}
                  stroke={KIN.cyan}
                  strokeOpacity={0.85}
                  strokeWidth={sw * 0.55}
                  strokeLinejoin="round"
                />
              </g>
            );
          })
        : null}

      {b > 0.05 ? (
        <>
          {C.postosX.map((px, k) => (
            <line key={k} x1={px} y1={C.baixo.y + 8} x2={px} y2={C.baixo.y + C.baixo.h - 8} stroke={cor} strokeOpacity={0.3 * b} strokeWidth={sw * 0.5} strokeDasharray="4 5" />
          ))}
          {fichas.map((t, k) => {
            const x = C.baixo.x + 16 + c01(t) * (C.baixo.w - 32);
            const y = C.baixo.y + C.baixo.h / 2;
            return (
              <g key={`fi${k}`} opacity={b}>
                <rect x={x - 15} y={y - 11} width={30} height={22} rx={4} fill={cor} fillOpacity={0.16} stroke={cor} strokeOpacity={0.9} strokeWidth={sw * 0.55} />
                <line x1={x - 8} y1={y - 3} x2={x + 8} y2={y - 3} stroke={cor} strokeOpacity={0.5} strokeWidth={sw * 0.5} />
                <line x1={x - 8} y1={y + 3} x2={x + 3} y2={y + 3} stroke={cor} strokeOpacity={0.5} strokeWidth={sw * 0.5} />
              </g>
            );
          })}
        </>
      ) : null}

      {cl > 0.02 ? (
        <g>
          <Pulso x={C.bocaPt.x} y={C.bocaPt.y - 26 * cl} r={7} cor={KIN.cyan} glow={glow} op={cl} />
          <Pulso x={C.bocaPt.x} y={C.bocaPt.y + 26 * cl} r={7} cor={KIN.cyan} glow={glow} op={cl} />
          <circle cx={C.bocaPt.x} cy={C.bocaPt.y} r={9 * (1 - cl)} fill={KIN.cyan} fillOpacity={1 - cl} />
        </g>
      ) : null}
    </g>
  );
};

export const TremEngrenagens: React.FC<{
  giro?: number;
  cunha?: number;
  batida?: number;
  estilhaco?: number;
  contorno?: number;
  contornoOp?: number;
  cor?: string;
  sw?: number;
  glow?: string;
  opacity?: number;
}> = ({ giro = 0, cunha = 1, batida = 0, estilhaco = 0, contorno = 0, contornoOp, cor = KIN.gold, sw = 3, glow = "url(#kel-glow)", opacity = 1 }) => {
  const base = TREM.eixos[0] as { cx: number; cy: number; r: number; dentes: number };
  const est = c01(estilhaco);
  return (
    <g opacity={opacity}>
      {contorno > 0.01 && (contornoOp ?? contorno) > 0.01 ? (
        <Tr
          d={rrect(TREM.contorno.x, TREM.contorno.y, TREM.contorno.w, TREM.contorno.h, 12)}
          cor={cor}
          sw={sw * 0.9}
          op={0.5 * c01(contornoOp ?? contorno)}
          halo={4}
          draw={c01(contorno)}
        />
      ) : null}

      {TREM.eixos.map((e, i) => {
        const rot = i === 0 ? giro : -giro * (base.r / e.r) * (i === 1 ? 1 : -1);
        return (
          <g key={i} transform={`translate(${e.cx},${e.cy}) rotate(${(rot * 180) / Math.PI})`}>
            <circle r={e.r} fill="none" stroke={cor} strokeOpacity={0.16} strokeWidth={sw * 3.4} />
            <circle r={e.r} fill={cor} fillOpacity={0.04} stroke={cor} strokeOpacity={0.9} strokeWidth={sw} />
            {Array.from({ length: e.dentes }, (_, t) => {
              const a = (t / e.dentes) * Math.PI * 2;
              return (
                <line
                  key={t}
                  x1={Math.cos(a) * e.r}
                  y1={Math.sin(a) * e.r}
                  x2={Math.cos(a) * (e.r + 9)}
                  y2={Math.sin(a) * (e.r + 9)}
                  stroke={cor}
                  strokeOpacity={0.88}
                  strokeWidth={sw * 0.9}
                  strokeLinecap="round"
                />
              );
            })}
            <circle r={e.r * 0.24} fill="none" stroke={cor} strokeOpacity={0.7} strokeWidth={sw * 0.7} />
            <line x1={0} y1={-e.r * 0.68} x2={0} y2={e.r * 0.68} stroke={cor} strokeOpacity={0.34} strokeWidth={sw * 0.6} />
            <line x1={-e.r * 0.68} y1={0} x2={e.r * 0.68} y2={0} stroke={cor} strokeOpacity={0.34} strokeWidth={sw * 0.6} />
          </g>
        );
      })}

      {cunha > 0.02 && est < 0.98 ? (
        <g opacity={c01(cunha) * (1 - est)}>
          <path
            d={`M ${TREM.cunha.x - 20} ${TREM.cunha.y - 17} L ${TREM.cunha.x + 16} ${TREM.cunha.y} L ${TREM.cunha.x - 20} ${TREM.cunha.y + 17} Z`}
            fill={KIN.red}
            fillOpacity={0.2 + batida * 0.55}
            stroke={KIN.red}
            strokeOpacity={0.85 + batida * 0.15}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {batida > 0.02 ? <circle cx={TREM.cunha.x + 14} cy={TREM.cunha.y} r={7 + 9 * batida} fill={KIN.red} fillOpacity={0.5 * batida} filter={glow} /> : null}
        </g>
      ) : null}

      {est > 0.02
        ? Array.from({ length: 9 }, (_, k) => {
            const a = (k / 9) * Math.PI * 2 + 0.4;
            const d = est * (46 + (k % 3) * 22);
            return (
              <rect
                key={k}
                x={TREM.cunha.x + Math.cos(a) * d}
                y={TREM.cunha.y + Math.sin(a) * d - est * 16}
                width={9 - est * 5}
                height={5}
                rx={2}
                fill={KIN.red}
                fillOpacity={c01(1.15 - est)}
                transform={`rotate(${a * 60 + est * 220} ${TREM.cunha.x + Math.cos(a) * d} ${TREM.cunha.y + Math.sin(a) * d})`}
              />
            );
          })
        : null}
    </g>
  );
};

export const Turbina: React.FC<{
  desce?: number;
  rosca?: number;
  giro?: number;
  cor?: string;
  sw?: number;
  glow?: string;
  opacity?: number;
}> = ({ desce = 0, rosca = 0, giro = 0, cor = KIN.gold, sw = 3, glow = "url(#kel-glow)", opacity = 1 }) => {
  const d = c01(desce);
  if (d <= 0.01) return null;
  const y = TURBINA.deY + (TURBINA.cy - TURBINA.deY) * d;
  const s = 0.75 + 0.25 * d;
  const rot = ((giro * 180) / Math.PI + c01(rosca) * 1080) % 360;
  return (
    <g opacity={opacity * d} transform={`translate(${TURBINA.cx},${y}) scale(${s}) rotate(${rot})`}>
      <circle r={TURBINA.r + 8} fill={cor} fillOpacity={0.08} />
      <circle r={TURBINA.r} fill="none" stroke={cor} strokeOpacity={0.9} strokeWidth={sw} />
      {Array.from({ length: 8 }, (_, k) => {
        const a = (k / 8) * Math.PI * 2;
        const x1 = Math.cos(a) * 9;
        const y1 = Math.sin(a) * 9;
        const x2 = Math.cos(a + 0.55) * TURBINA.r;
        const y2 = Math.sin(a + 0.55) * TURBINA.r;
        return (
          <path
            key={k}
            d={`M ${x1} ${y1} Q ${Math.cos(a + 0.2) * TURBINA.r * 0.7} ${Math.sin(a + 0.2) * TURBINA.r * 0.7} ${x2} ${y2}`}
            fill="none"
            stroke={cor}
            strokeOpacity={0.82}
            strokeWidth={sw * 0.8}
            strokeLinecap="round"
          />
        );
      })}
      <circle r={8} fill={cor} filter={glow} />
    </g>
  );
};

export function verificaKitEnxameLoja(): string[] {
  const err: string[] = [];
  const perto = (a: number, b: number, tol = 0.001) => Math.abs(a - b) <= tol;

  const P = POSE_CHASSI_LETREIRO;
  if (!perto(CHASSI.x * P.escala + P.x, LOJA.letreiro.x) || !perto(CHASSI.y * P.escala + P.y, LOJA.letreiro.y))
    err.push("vão do letreiro != chassi em POSE_CHASSI_LETREIRO (canto)");
  if (!perto(CHASSI.w * P.escala, LOJA.letreiro.w) || !perto(CHASSI.h * P.escala, LOJA.letreiro.h))
    err.push("vão do letreiro != chassi em POSE_CHASSI_LETREIRO (tamanho)");

  const dentro = (x: number, y: number, w: number, h: number, nome: string) => {
    if (x < 0 || y < 0 || x + w > BERCO.w || y + h > BERCO.h) err.push(`${nome} sai do berço`);
  };
  dentro(CHASSI.x, CHASSI.y, CHASSI.w, CHASSI.h, "chassi");
  dentro(LOJA.caixa.x, LOJA.caixa.y, LOJA.caixa.w, LOJA.caixa.h, "loja");
  dentro(TREM.contorno.x, TREM.contorno.y, TREM.contorno.w, TREM.contorno.h, "trem");

  const rw = CHASSI.h;
  const rh = CHASSI.w;
  dentro(CHASSI.centro.x - rw / 2, CHASSI.centro.y - rh / 2, rw, rh, "chassi de pé");

  [...GRAFO.losango, ...GRAFO.novos].forEach((n, i) => {
    const c = CHASSI.cavidade;
    if (n.x - GRAFO.rAnel < c.x || n.x + GRAFO.rAnel > c.x + c.w || n.y - GRAFO.rAnel < c.y || n.y + GRAFO.rAnel > c.y + c.h)
      err.push(`nó ${i} estoura a cavidade do chassi`);
  });

  [POSE_LOJA_PEQUENA, POSE_LOJA_TRIO, ...POSE_LOJA_LATERAL].forEach((p, i) => {
    dentro(LOJA.caixa.x * p.escala + p.x, LOJA.caixa.y * p.escala + p.y, LOJA.caixa.w * p.escala, LOJA.caixa.h * p.escala, `loja pose ${i}`);
  });

  {
    const T = POSE_TREM_NO_QUADRANTE;
    const q = LOJA.quadrantes[1] as { x: number; y: number; w: number; h: number };
    const bb = TREM.bbox;
    const rx = bb.x * T.escala + T.x;
    const ry = bb.y * T.escala + T.y;
    if (rx < q.x || ry < q.y || rx + bb.w * T.escala > q.x + q.w || ry + bb.h * T.escala > q.y + q.h)
      err.push("POSE_TREM_NO_QUADRANTE estoura o quadrante marcado");
    const B = POSE_CHASSI_B0_13;
    const px = CHASSI.centro.x - CHASSI.h / 2;
    const py = CHASSI.centro.y - CHASSI.w / 2;
    const zx = px * B.escala + B.x;
    const zy = py * B.escala + B.y;
    if (zx < 0 || zy < 0 || zx + CHASSI.h * B.escala > 168 || zy + CHASSI.w * B.escala > 382)
      err.push("POSE_CHASSI_B0_13 estoura a zona 168x382");

    const L3 = POSE_LOJA_B1_03;
    const sombraY = (LOJA.soleira.y + LOJA.soleira.h + 8 + 11) * L3.escala + L3.y;
    const lx = LOJA.caixa.x * L3.escala + L3.x;
    const lw = LOJA.caixa.w * L3.escala;
    if (lx < 8 || lx + lw > ZONA_B1_03.w - 8 || LOJA.caixa.y * L3.escala + L3.y < 8)
      err.push("POSE_LOJA_B1_03 encosta na borda da zona 600x560");
    if (sombraY > ZONA_B1_03.h - 10)
      err.push(`POSE_LOJA_B1_03: sombra em ${sombraY} não deixa folga para o shake`);
  }

  {
    const a = ancoraSilhueta(POSE_SILHUETA[2]);
    const ang = (q: { x: number; y: number }) => Math.atan2(q.y - a.y, q.x - a.x);
    const l0 = ang(soleiraDe(POSE_LOJA_LATERAL[0]));
    const pr = ang(soleiraDe(POSE_LOJA_TRIO));
    const l1 = ang(soleiraDe(POSE_LOJA_LATERAL[1]));
    if (!((l0 < pr && pr < l1) || (l1 < pr && pr < l0)))
      err.push("b0-07: a loja principal não é o fio DO MEIO do leque");

    POSE_SILHUETA.forEach((sp, k) => {
      const x0 = sp.x - SILHUETA.pes.x * sp.escala;
      const y0 = sp.y - SILHUETA.pes.y * sp.escala;
      if (x0 < 0 || y0 < 0 || x0 + SILHUETA.w * sp.escala > BERCO.w || sp.y > BERCO.h)
        err.push(`silhueta ${k} sai do berço`);
    });
  }

  const g0 = TREM.eixos[0] as { cx: number; cy: number; r: number };
  [1, 2].forEach((i) => {
    const g = TREM.eixos[i] as { cx: number; cy: number; r: number };
    const d = Math.hypot(g.cx - g0.cx, g.cy - g0.cy);
    if (Math.abs(d - (g0.r + g.r)) > 3) err.push(`engrenagem ${i} não engata (d=${d.toFixed(1)} vs ${g0.r + g.r})`);
  });

  const centrado = (p: Pose, cx: number, w: number, cy: number, h: number, nome: string) => {
    const x0 = (cx - w / 2) * p.escala + p.x;
    const y0 = (cy - h / 2) * p.escala + p.y;
    if (Math.abs(x0 * 2 + w * p.escala - 1920) > 2 || Math.abs(y0 * 2 + h * p.escala - 1080) > 2)
      err.push(`${nome} não está centrada em 1920x1080`);
    if (x0 < 0 || y0 < 0 || x0 + w * p.escala > 1920 || y0 + h * p.escala > 1080)
      err.push(`${nome} estoura o quadro`);

    if (w * p.escala < 1920 * 0.68 && h * p.escala < 1080 * 0.86) err.push(`${nome} é pequena demais para um full`);
  };
  centrado(POSE_FULL, LOJA.centro.x, LOJA.caixa.w, LOJA.centro.y, LOJA.caixa.h, "POSE_FULL");
  centrado(POSE_FULL_CHASSI, CHASSI.centro.x, CHASSI.w, CHASSI.centro.y, CHASSI.h, "POSE_FULL_CHASSI");

  const dur = 40;
  const p0 = pulsoComParada(10, 0, dur, [0.5], 2);
  const pA = pulsoComParada(20, 0, dur, [0.5], 2);
  const pB = pulsoComParada(21, 0, dur, [0.5], 2);
  const pR = pulsoComParada(22, 0, dur, [0.5], 2);
  const pC = pulsoComParada(23, 0, dur, [0.5], 2);
  if (!perto(p0, 0.25) || !perto(pA, 0.5) || !perto(pB, 0.5)) err.push("pulsoComParada: não segura na parada");
  if (!perto(pR, 0.5) || pC <= 0.5) err.push("pulsoComParada: não retoma exatamente de onde parou");
  if (!perto(pulsoComParada(42, 0, dur, [0.5], 2), 1)) err.push("pulsoComParada: não chega em 1");

  const a1 = avancoRecuo(0, 0, 3, 20, 0.4);
  const a2 = avancoRecuo(11, 0, 3, 20, 0.4);
  const a3 = avancoRecuo(60, 0, 3, 20, 0.4);
  if (a1.giro !== 0 || a1.indice !== 0) err.push("avancoRecuo: começo errado");
  if (a2.giro <= 0.3) err.push("avancoRecuo: não avança");
  if (a3.indice !== 3 || a3.giro !== 0) err.push("avancoRecuo: não termina limpo");

  const pl: [number, number][] = [[0, 0], [100, 0], [100, 100]];
  const m = pontoNaPolilinha(pl, 0.5);
  if (!perto(m.x, 100) || !perto(m.y, 0)) err.push("pontoNaPolilinha: meio errado");
  const f = pontoNaPolilinha(pl, 1);
  if (!perto(f.x, 100) || !perto(f.y, 100)) err.push("pontoNaPolilinha: fim errado");

  return err;
}

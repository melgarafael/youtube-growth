import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { clamp, GlowDefs, KIN } from "./fx";

export const GEO = {
  w: 560,
  h: 360,
  r: 22,

  baias: [
    { x: 30, y: 40, w: 152, h: 116 },
    { x: 204, y: 40, w: 152, h: 116 },
    { x: 378, y: 40, w: 152, h: 116 },
  ],

  trilho: { x0: 32, y0: 196, x1: 528, y1: 328, r: 30 },

  saida: { y: 238, h: 52, chute: 58 },

  juntasT: [0.12, 0.33, 0.62, 0.93],

  mostrador: { x: 44, y: 52, w: 472, h: 104 },
  acionadores: [
    { x: 44, y: 214, w: 100, h: 88 },
    { x: 176, y: 214, w: 100, h: 88 },
    { x: 308, y: 214, w: 100, h: 88 },
    { x: 440, y: 214, w: 100, h: 88 },
  ],
} as const;

export type Baia = { x: number; y: number; w: number; h: number };

export const baiasEm = (n: number, gap = 12): Baia[] => {
  const p = GEO.baias[0]!;
  const u = GEO.baias[GEO.baias.length - 1]!;
  const x0 = p.x;
  const larg = u.x + u.w - x0;
  const w = (larg - gap * (n - 1)) / n;
  return Array.from({ length: n }, (_, i) => ({ x: x0 + i * (w + gap), y: p.y, w, h: p.h }));
};

export const CARD = { cx: 1535, cy: 360, escala: 0.78, rx: 356, ry: 226 } as const;

export const ScrimCard: React.FC<{ op: number; id?: string }> = ({ op, id = "a" }) => (
  <>
    <defs>
      <radialGradient id={`scrim-card-${id}`}>
        <stop offset="0%" stopColor="#07090E" stopOpacity={op} />
        <stop offset="62%" stopColor="#07090E" stopOpacity={op} />
        <stop offset="100%" stopColor="#07090E" stopOpacity={0} />
      </radialGradient>
    </defs>
    <ellipse cx={CARD.cx} cy={CARD.cy} rx={CARD.rx} ry={CARD.ry} fill={`url(#scrim-card-${id})`} />
  </>
);

type Seg =
  | { k: "L"; x1: number; y1: number; x2: number; y2: number; len: number }
  | { k: "A"; cx: number; cy: number; r: number; a1: number; a2: number; len: number };

const linha = (x1: number, y1: number, x2: number, y2: number): Seg => ({
  k: "L", x1, y1, x2, y2, len: Math.hypot(x2 - x1, y2 - y1),
});
const arco = (cx: number, cy: number, r: number, a1: number, a2: number): Seg => ({
  k: "A", cx, cy, r, a1, a2, len: Math.abs(a2 - a1) * r,
});

const T = GEO.trilho;
const RAD = Math.PI / 180;

const SEGS: Seg[] = [
  linha(T.x0 + T.r, T.y0, T.x1 - T.r, T.y0),
  arco(T.x1 - T.r, T.y0 + T.r, T.r, -90 * RAD, 0),
  linha(T.x1, T.y0 + T.r, T.x1, T.y1 - T.r),
  arco(T.x1 - T.r, T.y1 - T.r, T.r, 0, 90 * RAD),
  linha(T.x1 - T.r, T.y1, T.x0 + T.r, T.y1),
  arco(T.x0 + T.r, T.y1 - T.r, T.r, 90 * RAD, 180 * RAD),
  linha(T.x0, T.y1 - T.r, T.x0, T.y0 + T.r),
  arco(T.x0 + T.r, T.y0 + T.r, T.r, 180 * RAD, 270 * RAD),
];

export const TRILHO_LEN = SEGS.reduce((s, g) => s + g.len, 0);

export const TRILHO_D =
  `M ${T.x0 + T.r} ${T.y0} L ${T.x1 - T.r} ${T.y0} A ${T.r} ${T.r} 0 0 1 ${T.x1} ${T.y0 + T.r} ` +
  `L ${T.x1} ${T.y1 - T.r} A ${T.r} ${T.r} 0 0 1 ${T.x1 - T.r} ${T.y1} ` +
  `L ${T.x0 + T.r} ${T.y1} A ${T.r} ${T.r} 0 0 1 ${T.x0} ${T.y1 - T.r} ` +
  `L ${T.x0} ${T.y0 + T.r} A ${T.r} ${T.r} 0 0 1 ${T.x0 + T.r} ${T.y0} Z`;

export function pontoEm(t: number): { x: number; y: number; ang: number } {
  let d = ((t % 1) + 1) % 1 * TRILHO_LEN;
  for (const g of SEGS) {
    if (d > g.len) {
      d -= g.len;
      continue;
    }
    if (g.k === "L") {
      const u = d / g.len;
      return {
        x: g.x1 + (g.x2 - g.x1) * u,
        y: g.y1 + (g.y2 - g.y1) * u,
        ang: (Math.atan2(g.y2 - g.y1, g.x2 - g.x1) * 180) / Math.PI,
      };
    }
    const a = g.a1 + (g.a2 - g.a1) * (d / g.len);
    return {
      x: g.cx + Math.cos(a) * g.r,
      y: g.cy + Math.sin(a) * g.r,
      ang: (a * 180) / Math.PI + 90,
    };
  }

  return { x: T.x0 + T.r, y: T.y0, ang: 0 };
}

export type EstadoJunta = "ok" | "rompida" | "soldada";

export type JuntaDef = {
  t: number;
  rompeF?: number;
  soldaF?: number;

  bloqueia?: boolean;
};

export function estadoJunta(j: JuntaDef, f: number): EstadoJunta {
  if (j.soldaF !== undefined && f >= j.soldaF) return "soldada";
  if (j.rompeF !== undefined && f >= j.rompeF) return "rompida";
  return "ok";
}

export type Pulso = {
  t: number;
  preso: boolean;
  blur: number;
};

const SLOTS = 16;

const ENCOSTO = 0.022;
const VEL_REF = 0.022;
const FILA = 0.017;
const MAX_SIM = 3000;

const casasVisiveis = (n: number): number[] => {
  const q = Math.max(0, Math.min(SLOTS, Math.round(n)));
  const out: number[] = [];
  for (let k = 0; k < q; k++) out.push(Math.round((k * SLOTS) / q) % SLOTS);
  return out;
};

export function useTrilho(o: {
  n: number;
  vel: (f: number) => number;
  juntas?: JuntaDef[];
  fase0?: number;
  frame?: number;
}): { pulsos: Pulso[]; estados: EstadoJunta[] } {
  const atual = useCurrentFrame();
  const frame = Math.min(o.frame ?? atual, MAX_SIM);
  const juntas = o.juntas ?? [];

  const visivel = new Set(casasVisiveis(o.n));

  const pos = Array.from({ length: SLOTS }, (_, s) => (((o.fase0 ?? 0) + s / SLOTS) % 1 + 1) % 1);

  const barrado = new Array<number>(SLOTS).fill(-1);
  let dv = 0;

  for (let f = 1; f <= frame; f++) {
    dv = Math.max(0, o.vel(f));
    const rompida = juntas.map((j) => j.bloqueia !== false && estadoJunta(j, f) === "rompida");
    for (let s = 0; s < SLOTS; s++) {
      const trava = barrado[s]!;
      if (trava >= 0) {
        if (rompida[trava]) continue;
        barrado[s] = -1;
      }
      const a = pos[s]!;
      const b = a + dv;
      let parada = Infinity;
      let qual = -1;
      for (let j = 0; j < juntas.length; j++) {
        if (!rompida[j]) continue;
        for (const volta of [0, 1]) {
          const c = juntas[j]!.t + volta;
          if (c > a + 1e-9 && c <= b && c < parada) {
            parada = c;
            qual = j;
          }
        }
      }
      if (qual >= 0) {

        const atras = barrado.reduce((c, b, i) => c + (b === qual && visivel.has(i) ? 1 : 0), 0);
        pos[s] = (((parada - ENCOSTO - atras * FILA) % 1) + 1) % 1;
        barrado[s] = qual;
      } else {
        pos[s] = b % 1;
      }
    }
  }

  const recuo = 0.0022 * (0.5 + 0.5 * Math.sin(frame * 1.15));
  const blur = interpolate(dv, [0, VEL_REF], [0, 1], clamp);

  const pulsos = casasVisiveis(o.n).map<Pulso>((s) => {
    const p = barrado[s]! >= 0;
    return { t: p ? pos[s]! - recuo : pos[s]!, preso: p, blur: p ? 0 : blur };
  });
  const estados = juntas.map((j) => estadoJunta(j, frame));
  return { pulsos, estados };
}

type Ponto = { x: number; y: number };

const R = GEO.r;
const MEIO = GEO.w / 2;
const CASCA_BASE =
  `M ${R} ${GEO.h} L ${GEO.w - R} ${GEO.h} A ${R} ${R} 0 0 0 ${GEO.w} ${GEO.h - R} ` +
  `M ${R} ${GEO.h} A ${R} ${R} 0 0 1 0 ${GEO.h - R}`;
const CASCA_ESQ =
  `M 0 ${GEO.h - R} L 0 ${R} A ${R} ${R} 0 0 1 ${R} 0 L ${MEIO} 0`;
const CASCA_DIR =
  `M ${GEO.w} ${GEO.h - R} L ${GEO.w} ${R} A ${R} ${R} 0 0 0 ${GEO.w - R} 0 L ${MEIO} 0`;
const CASCA_CHEIA =
  `M ${R} 0 L ${GEO.w - R} 0 A ${R} ${R} 0 0 1 ${GEO.w} ${R} L ${GEO.w} ${GEO.h - R} ` +
  `A ${R} ${R} 0 0 1 ${GEO.w - R} ${GEO.h} L ${R} ${GEO.h} A ${R} ${R} 0 0 1 0 ${GEO.h - R} ` +
  `L 0 ${R} A ${R} ${R} 0 0 1 ${R} 0 Z`;

const fuga = (t: number, aberta: number): number => {
  if (aberta < 0.05) return 0;
  const d = Math.abs((((t - 0.43) % 1) + 1.5) % 1 - 0.5);
  return aberta * (GEO.saida.chute + 14) * Math.max(0, 1 - d / 0.055);
};

const Traco: React.FC<{
  d: string; cor: string; sw: number; op?: number; halo?: number; dash?: string;
  dashOff?: number; fill?: number; draw?: number;
}> = ({ d, cor, sw, op = 0.9, halo = 3.6, dash, dashOff, fill = 0, draw = 1 }) => (
  <>
    {fill > 0 ? <path d={d} fill={cor} fillOpacity={fill} stroke="none" /> : null}
    <path
      d={d} fill="none" stroke={cor} strokeOpacity={0.13 * op} strokeWidth={sw * halo}
      strokeLinejoin="round" strokeLinecap="round" pathLength={1000}
      strokeDasharray={draw < 1 ? 1000 : undefined}
      strokeDashoffset={draw < 1 ? 1000 * (1 - draw) : undefined}
    />
    <path
      d={d} fill="none" stroke={cor} strokeOpacity={op} strokeWidth={sw}
      strokeLinejoin="round" strokeLinecap="round"
      pathLength={dash ? undefined : 1000}
      strokeDasharray={dash ?? (draw < 1 ? "1000" : undefined)}
      strokeDashoffset={dash ? dashOff : draw < 1 ? 1000 * (1 - draw) : undefined}
    />
  </>
);

export type ChassiProps = {

  posicao: Ponto;
  escala: number;
  cor?: string;

  aceso?: number;

  baiasAcesas?: number;

  baias?: readonly Baia[];

  nervuras?: boolean;

  saidaAberta?: number;

  faceFrontal?: number;
  juntas?: EstadoJunta[];

  cru?: boolean;

  casca?: [number, number, number];
  pulsos?: Pulso[];

  acionadores?: number[];

  mostrador?: number;

  idas?: number[];

  sw?: number;

  fluxoOff?: number;

  glowId?: string;
  opacity?: number;
};

export const Chassi: React.FC<ChassiProps> = ({
  posicao, escala, cor = KIN.gold, aceso = 0.55, baiasAcesas = 0, baias, nervuras = true,
  saidaAberta = 0, faceFrontal = 0, juntas = [], cru = false, casca, pulsos = [],
  acionadores = [], mostrador, idas, sw = 3.4, fluxoOff, glowId = "chx", opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const W = sw / escala;
  const flipX = Math.max(0.04, Math.abs(Math.cos(faceFrontal * Math.PI)));
  const console_ = faceFrontal >= 0.5;
  const g = casca ?? ([cru ? 0 : 1, cru ? 0 : 1, cru ? 0 : 1] as [number, number, number]);
  const corpo = Math.max(g[0], Math.max(g[1], g[2]));
  const fid = `glow-${glowId}`;

  return (
    <g
      transform={`translate(${posicao.x},${posicao.y}) scale(${escala}) translate(${MEIO},0) scale(${flipX},1) translate(${-MEIO},0)`}
      opacity={opacity}
    >
      <defs><GlowDefs id={fid} std={3} /></defs>

      {corpo > 0.02 ? (
        <path d={CASCA_CHEIA} fill={cor} fillOpacity={0.045 * corpo * (0.5 + aceso)} stroke="none" />
      ) : null}

      {g[0] > 0.999 && g[1] > 0.999 && g[2] > 0.999 ? (
        <Traco d={CASCA_CHEIA} cor={cor} sw={W * 1.25} op={0.55 + aceso * 0.45} />
      ) : (
        <>
          {g[0] > 0.01 ? <Traco d={CASCA_BASE} cor={cor} sw={W * 1.25} op={0.55 + aceso * 0.45} draw={g[0]} /> : null}
          {g[1] > 0.01 ? <Traco d={CASCA_ESQ} cor={cor} sw={W * 1.25} op={0.55 + aceso * 0.45} draw={g[1]} /> : null}
          {g[2] > 0.01 ? <Traco d={CASCA_DIR} cor={cor} sw={W * 1.25} op={0.55 + aceso * 0.45} draw={g[2]} /> : null}
        </>
      )}

      {console_ ? (
        <ConsoleFace cor={cor} W={W} aceso={aceso} acionadores={acionadores} mostrador={mostrador}
          idas={idas} fid={fid} />
      ) : (
        <>
          {(baias ?? GEO.baias).map((b, i) => {
            const lit = interpolate(baiasAcesas, [i, i + 1], [0, 1], clamp);
            const d = `M ${b.x + 10} ${b.y} L ${b.x + b.w - 10} ${b.y} A 10 10 0 0 1 ${b.x + b.w} ${b.y + 10} ` +
              `L ${b.x + b.w} ${b.y + b.h - 10} A 10 10 0 0 1 ${b.x + b.w - 10} ${b.y + b.h} ` +
              `L ${b.x + 10} ${b.y + b.h} A 10 10 0 0 1 ${b.x} ${b.y + b.h - 10} ` +
              `L ${b.x} ${b.y + 10} A 10 10 0 0 1 ${b.x + 10} ${b.y} Z`;
            return (
              <g key={i}>
                <Traco d={d} cor={cor} sw={W} op={0.3 + lit * 0.68} fill={0.03 + lit * 0.12} />
                {(nervuras ? [0, 1, 2] : []).map((k) => {
                  const yy = b.y + 30 + k * 28;
                  const larg = (b.w - 44) * (0.42 + 0.58 * lit * (0.72 + 0.28 * Math.sin(frame * 0.22 + k * 1.3 + i)));
                  return (
                    <rect key={k} x={b.x + 22} y={yy} width={Math.max(6, larg)} height={7} rx={3.5}
                      fill={cor} fillOpacity={0.16 + lit * 0.72} />
                  );
                })}
              </g>
            );
          })}

          <Traco d={TRILHO_D} cor={cor} sw={W * 0.9} op={0.26 + aceso * 0.2} halo={3} />
          <path d={TRILHO_D} fill="none" stroke={KIN.cyan} strokeOpacity={0.3 + aceso * 0.25}
            strokeWidth={W * 0.8} strokeDasharray="14 22"
            strokeDashoffset={fluxoOff ?? -((frame * 2.2) % 36)} strokeLinecap="round" />

          {GEO.juntasT.map((t, i) => {
            const est = juntas[i] ?? "ok";
            const p = pontoEm(t);
            const cj = est === "rompida" ? KIN.red : est === "soldada" ? KIN.green : cor;
            const piscar = est === "rompida" ? 0.72 + 0.28 * Math.sin(frame * 0.55 + i) : 1;
            const meia = est === "rompida" ? 21 : 12;
            return (
              <g key={i} transform={`translate(${p.x},${p.y}) rotate(${p.ang})`} opacity={piscar}>
                <line x1={0} y1={-meia} x2={0} y2={meia} stroke={cj} strokeOpacity={0.16}
                  strokeWidth={W * 5} strokeLinecap="round" />
                <line x1={0} y1={-meia} x2={0} y2={meia} stroke={cj}
                  strokeOpacity={est === "ok" ? 0.5 : 0.95}
                  strokeWidth={W * (est === "rompida" ? 2.4 : 1.5)} strokeLinecap="round" />
                {est === "rompida" ? (
                  <>
                    <line x1={-11} y1={0} x2={11} y2={0} stroke={KIN.bg} strokeOpacity={0.98} strokeWidth={W * 4.2} />
                    <circle cx={0} cy={0} r={5 + 3 * Math.abs(Math.sin(frame * 0.9 + i))}
                      fill={KIN.red} filter={`url(#${fid})`} />
                  </>
                ) : null}
                {est === "soldada" ? (
                  <ellipse cx={0} cy={0} rx={7} ry={12} fill={KIN.green} fillOpacity={0.3}
                    stroke={KIN.green} strokeOpacity={0.9} strokeWidth={W} />
                ) : null}
              </g>
            );
          })}

          {saidaAberta > 0.02 ? (
            <g>
              <line x1={GEO.w} y1={GEO.saida.y} x2={GEO.w} y2={GEO.saida.y + GEO.saida.h}
                stroke={KIN.bg} strokeOpacity={saidaAberta} strokeWidth={W * 3} />
              {[0, GEO.saida.h].map((dy, k) => (
                <line key={k}
                  x1={GEO.w} y1={GEO.saida.y + dy}
                  x2={GEO.w + GEO.saida.chute * saidaAberta} y2={GEO.saida.y + dy + (k ? 10 : -10) * saidaAberta}
                  stroke={cor} strokeOpacity={0.85} strokeWidth={W * 1.1} strokeLinecap="round" />
              ))}
            </g>
          ) : null}

          {pulsos.map((p, i) => {
            const a = pontoEm(p.t);
            const rastro = 0.006 + p.blur * 0.055;
            const b = pontoEm(p.t - rastro);
            const dx = fuga(p.t, saidaAberta);
            const raio = p.preso ? 8.5 : 7.5;
            return (
              <g key={i} transform={`translate(${dx},0)`}>
                {p.blur > 0.05 ? (
                  <line x1={b.x} y1={b.y} x2={a.x} y2={a.y} stroke={KIN.cyan}
                    strokeOpacity={0.16 + p.blur * 0.42} strokeWidth={W * (2.6 + p.blur * 2.6)}
                    strokeLinecap="round" />
                ) : null}
                <circle cx={a.x} cy={a.y} r={raio + 7} fill={KIN.cyan} fillOpacity={0.14} />
                <circle cx={a.x} cy={a.y} r={raio} fill={p.preso ? "#FFFFFF" : KIN.cyan}
                  filter={`url(#${fid})`} />
                {p.preso ? (
                  <circle cx={a.x} cy={a.y} r={raio + 6 + 5 * Math.abs(Math.sin(frame * 1.15))}
                    fill="none" stroke={KIN.red} strokeOpacity={0.75} strokeWidth={W} />
                ) : null}
              </g>
            );
          })}
        </>
      )}
    </g>
  );
};

const ConsoleFace: React.FC<{
  cor: string; W: number; aceso: number; acionadores: number[]; mostrador?: number;
  idas?: number[]; fid: string;
}> = ({ cor, W, aceso, acionadores, mostrador, idas, fid }) => {
  const m = GEO.mostrador;
  return (
    <>
      <rect x={m.x} y={m.y} width={m.w} height={m.h} rx={12} fill={cor} fillOpacity={0.06}
        stroke={cor} strokeOpacity={0.28} strokeWidth={W} />
      <rect x={m.x} y={m.y} width={m.w} height={m.h} rx={12} fill="none" stroke={cor}
        strokeOpacity={0.1} strokeWidth={W * 4} />
      {mostrador !== undefined ? (
        <text
          x={m.x + m.w / 2} y={m.y + m.h / 2 + 27}
          textAnchor="middle" fill={KIN.cyan} filter={`url(#${fid})`}
          style={{ font: `800 76px ui-monospace, "SF Mono", Menlo, monospace`, letterSpacing: 4 }}
        >
          {String(Math.max(0, Math.round(mostrador))).padStart(2, "0")}
        </text>
      ) : null}
      {idas?.map((v, i) => {
        const n = idas.length;
        const gap = 14;
        const larg = (m.w - 48 - gap * (n - 1)) / n;
        const on = Math.max(0, Math.min(1, v));
        return (
          <g key={i}>
            <rect x={m.x + 24 + i * (larg + gap)} y={m.y + 28} width={larg} height={m.h - 56} rx={8}
              fill={KIN.cyan} fillOpacity={0.05 + on * 0.5}
              stroke={KIN.cyan} strokeOpacity={0.16 + on * 0.8} strokeWidth={W * 1.2} />
            {on > 0.15 ? (
              <rect x={m.x + 24 + i * (larg + gap)} y={m.y + 28} width={larg} height={m.h - 56} rx={8}
                fill="none" stroke={KIN.cyan} strokeOpacity={0.14 * on} strokeWidth={W * 5} />
            ) : null}
          </g>
        );
      })}
      {GEO.acionadores.map((a, i) => {
        const press = Math.max(0, Math.min(1, acionadores[i] ?? 0));
        const dy = press * 9;
        const lit = 0.22 + aceso * 0.2 + press * 0.7;
        return (
          <g key={i} transform={`translate(0,${dy})`}>
            <rect x={a.x} y={a.y} width={a.w} height={a.h - dy} rx={10} fill={cor}
              fillOpacity={0.05 + press * 0.2} stroke={cor} strokeOpacity={lit} strokeWidth={W * 1.2} />
            <rect x={a.x} y={a.y} width={a.w} height={a.h - dy} rx={10} fill="none" stroke={cor}
              strokeOpacity={0.12 * lit} strokeWidth={W * 4.4} />
            <rect x={a.x + 20} y={a.y + a.h - 26 - dy} width={a.w - 40} height={8} rx={4}
              fill={press > 0.15 ? KIN.cyan : cor} fillOpacity={0.35 + press * 0.6} />
          </g>
        );
      })}
    </>
  );
};

export const Bancada: React.FC<{

  posicao: Ponto;
  escala: number;

  largura?: number;
  cor?: string;
  brilho?: number;
  sw?: number;

  draw?: number;
  opacity?: number;
}> = ({
  posicao, escala, largura = GEO.w * 1.6, cor = KIN.gold, brilho = 0.7, sw = 3.4,
  draw = 1, opacity = 1,
}) => {
  const W = sw / escala;
  const meia = largura / 2;
  const pernas = 7;
  return (
    <g transform={`translate(${posicao.x},${posicao.y}) scale(${escala})`} opacity={opacity}>
      <Traco d={`M ${-meia} 0 L ${meia} 0`} cor={cor} sw={W * 1.6} op={0.5 + brilho * 0.45}
        halo={4.2} draw={draw} />
      {Array.from({ length: pernas }, (_, i) => {
        const u = i / (pernas - 1);
        const x = -meia + largura * u;
        const h = 16 + 10 * Math.sin(u * Math.PI);
        return (
          <line key={i} x1={x} y1={2} x2={x - 9} y2={2 + h} stroke={cor}
            strokeOpacity={0.34 * brilho * interpolate(draw, [u * 0.9, u * 0.9 + 0.12], [0, 1], clamp)}
            strokeWidth={W} strokeLinecap="round" />
        );
      })}
      <line x1={-meia} y1={2} x2={meia} y2={2} stroke={cor} strokeOpacity={0.1 * brilho}
        strokeWidth={W * 9} strokeLinecap="round" />
    </g>
  );
};

export const chassiEmCentro = (cx: number, cy: number, escala: number): Ponto => ({
  x: cx - (GEO.w * escala) / 2,
  y: cy - (GEO.h * escala) / 2,
});

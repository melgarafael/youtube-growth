import React from "react";
import { Easing, interpolate, spring } from "remotion";
import { clamp, KIN, OUT, SNAP } from "./fx";

export const VIDRO = { x: 210, y: 30, w: 230, h: 170, sw: 2.6, bocas: 2 } as const;

export const BOCA = { w: 75, alt: 75, folga: 5, dx: [15, 140] as const, gargalo: 13, r: 12 } as const;

export const N_BOLHAS = 7;
export const N_LINGOTES = 5;

export const CORES = {
  vidro: KIN.paper,
  leve: KIN.red,
  densa: KIN.gold,
  fundo: KIN.bg,
} as const;

export const SCRIM_ILHA = {
  modo: "fundo-da-peca" as const,
  op: 0.78,

  casa: { x: 180, y: 30, w: 280, h: 350 },
   groundL: 106.4,
} as const;

export type Pose = "ilha" | "prova";

export const POSES = {

  ilha: { dx: 0, dy: 180, k: 1 },

  prova: { dx: 480, dy: 300, k: 2.4 },
} as const;

export const transf = (pose: Pose) => `translate(${POSES[pose].dx} ${POSES[pose].dy}) scale(${POSES[pose].k})`;

export const swDaPose = (pose: Pose) => Math.round((VIDRO.sw / Math.sqrt(POSES[pose].k)) * 100) / 100;

export type FaseVidro = "fofoca" | "valor" | "fusao";

export const FASE_VIDRO: Record<
  FaseVidro,
  {
     t0: number;
     durF: number;
     nivelEntra: number;
    nivelSai: number;
     materias: ("leve" | "densa")[];
     nasce: boolean;
     fecha: boolean;
     veios: boolean;
  }
> = {

  fofoca: { t0: 0, durF: 41, nivelEntra: 0, nivelSai: 0, materias: ["leve"], nasce: true, fecha: false, veios: false },
  valor: { t0: 41, durF: 52, nivelEntra: 0, nivelSai: 0.65, materias: ["leve", "densa"], nasce: false, fecha: false, veios: false },
  fusao: { t0: 93, durF: 46, nivelEntra: 0.65, nivelSai: 0.65, materias: ["leve", "densa"], nasce: false, fecha: true, veios: true },
};

export const T0_FASE = {
  fofoca: FASE_VIDRO.fofoca.t0,
  valor: FASE_VIDRO.valor.t0,
  fusao: FASE_VIDRO.fusao.t0,
} as const;

export const T = {
  nasce: 0,
   trava: 12,
   leveCai: 23,
   quique: 25,
   leveFim: 57,
   densaCai: 52,
   nivelSalta: 74,
   densaFim: 93,
   vortice: 105,
   vorticeFim: 114,
   fecha: 115,
   apaga: 130,
   fim: 139,
} as const;

export const SALTO_F = 6;

const cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

const rnd = (i: number, k: number) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const refl = (v: number, a: number, b: number) => {
  const w = b - a;
  if (w <= 0) return a;
  const m = (((v - a) % (2 * w)) + 2 * w) % (2 * w);
  return a + (m <= w ? m : 2 * w - m);
};

export const X0 = VIDRO.x;
export const X1 = VIDRO.x + VIDRO.w;
export const Y0 = VIDRO.y;
export const Y1 = VIDRO.y + VIDRO.h;

export const bocaGeo = (i: number) => {
  const x0 = VIDRO.x + BOCA.dx[i === 0 ? 0 : 1];
  const cx = x0 + BOCA.w / 2;
  return {
    x0,
    x1: x0 + BOCA.w,
    cx,
     y0: VIDRO.y - BOCA.folga - BOCA.alt,
     y1: VIDRO.y - BOCA.folga,
    gx0: cx - BOCA.gargalo,
    gx1: cx + BOCA.gargalo,
  };
};

export const nivelY = (nivel: number) => Y1 - VIDRO.h * cl(nivel, 0, 1);

const BOIA = 0.46;
export const yBoia = (nivel: number, r: number) => Math.min(Y0 + VIDRO.h * BOIA, nivelY(nivel) - r * 0.9);

const dentroX = (r: number) => [X0 + VIDRO.sw + r, X1 - VIDRO.sw - r] as const;

export const GIRO_CENTRO = { x: X0 + VIDRO.w / 2, y: (Y1 - VIDRO.h * 0.65 + Y1) / 2 } as const;

export const raioMaxDaPeca = (m: number) =>
  Math.max(
    0,
    Math.min(
      GIRO_CENTRO.x - (X0 + VIDRO.sw),
      X1 - VIDRO.sw - GIRO_CENTRO.x,
      GIRO_CENTRO.y - (Y0 - BOCA.folga),
      Y1 - VIDRO.sw - GIRO_CENTRO.y,
    ) - m,
  );

export const GIRO_SUCCAO = 0.25;

export const vorticeXY = (x: number, y: number, deg: number, m = 15) => {
  if (Math.abs(deg) < 0.01) return { x, y };
  const g = cl(deg / 180, 0, 1);
  const dx = x - GIRO_CENTRO.x;
  const dy = y - GIRO_CENTRO.y;
  const r = Math.hypot(dx, dy);
  const th = Math.atan2(dy, dx) + (deg * Math.PI) / 180;

  const sc = cl(g / GIRO_SUCCAO, 0, 1);
  const rr = r * (1 - sc) + Math.min(r, raioMaxDaPeca(m)) * sc;
  return { x: GIRO_CENTRO.x + Math.cos(th) * rr, y: GIRO_CENTRO.y + Math.sin(th) * rr };
};

export type Fisica = {
   nasce: number;
   nivel: number;
   pLeve: number;
   pDensa: number;
   giro: number;
   fecha: number;
   veios: number;
   apaga: number;
};

export const fisicaEm = (F: number, fps = 30): Fisica => {
  const nasce = interpolate(F, [T.nasce - 2, T.trava], [0, 1], { ...clamp, easing: SNAP });

  const patamar = interpolate(F, [T.densaCai, T.nivelSalta - SALTO_F], [0, 0.2], { ...clamp, easing: OUT });
  const salto = spring({ frame: F - (T.nivelSalta - SALTO_F), fps, config: { damping: 9, mass: 0.6, stiffness: 180 } });
  const nivel = F < T.nivelSalta - SALTO_F ? patamar : 0.2 + 0.45 * salto;

  return {
    nasce,
    nivel: cl(nivel, 0, 1),
    pLeve: interpolate(F, [T.leveCai, T.leveFim], [0, 1], clamp),
    pDensa: interpolate(F, [T.densaCai, T.densaFim], [0, 1], clamp),
    giro: interpolate(F, [T.vortice, T.vorticeFim], [0, 180], { ...clamp, easing: Easing.bezier(0.5, 0, 0.5, 1) }),

    fecha: interpolate(F, [T.fecha - 5, T.fecha], [0, 1], { ...clamp, easing: OUT }),
    veios: interpolate(F, [T.vorticeFim - 4, T.fecha + 3], [0, 1], clamp),
    apaga: interpolate(F, [T.apaga, T.fim], [0, 1], { ...clamp, easing: OUT }),
  };
};

export type PecaLeve = { x: number; y: number; r: number; ry: number; rot: number; blur: number; op: number };
export type PecaDensa = { x: number; y: number; w: number; h: number; rot: number; blur: number; op: number; afunda: number };

const POUSO: { x: number; y: number; rot: number }[] = [
  { x: 250, y: 189, rot: -2 },
  { x: 312, y: 190, rot: 1 },
  { x: 374, y: 189, rot: -1 },
  { x: 281, y: 177, rot: 2 },
  { x: 343, y: 176, rot: -3 },
];

const yLeve = (i: number, t: number, r: number, nivel: number) => {
  const chao = Y1 - VIDRO.sw - r;
  const entra = bocaGeo(0).y1;
  const tq = cl(t / 0.55, 0, 1);

  const bo = Math.abs(Math.cos(Math.PI * 2.6 * Math.pow(tq, 0.92))) * Math.exp(-1.3 * tq);
  const yq = chao - (chao - entra) * bo;
  const tb = cl((t - 0.55) / 0.45, 0, 1);
  const alvo = yBoia(nivel, r) + Math.sin(i * 1.7 + t * 5.5) * 3;
  return yq + (alvo - yq) * (1 - Math.pow(1 - tb, 3));
};

export const bolhasEm = (p: number, nivel: number, n = N_BOLHAS): PecaLeve[] => {
  const bL = bocaGeo(0);
  const out: PecaLeve[] = [];
  for (let i = 0; i < n; i++) {
    const r = 11 + rnd(i, 1) * 4;
    const del = i * 0.058;
    const t = cl((p - del) / (1 - (n - 1) * 0.058), 0, 1);
    if (p <= del) {
      out.push({ x: bL.cx, y: bL.y1, r, ry: r, rot: 0, blur: 0, op: 0 });
      continue;
    }
    const y = yLeve(i, t, r, nivel);
    const vy = Math.abs(y - yLeve(i, Math.max(0, t - 0.03), r, nivel));
    const [xa, xb] = dentroX(r);
    const vx = (rnd(i, 2) * 2 - 1) * 190;
    const tq = cl(t / 0.55, 0, 1);
    const xr = refl(bL.cx + vx * tq, xa, xb);
    const slot = xa + ((i + 0.5) / n) * (xb - xa) + (rnd(i, 3) - 0.5) * 12;
    const tb = cl((t - 0.55) / 0.45, 0, 1);
    out.push({
      x: xr + (cl(slot, xa, xb) - xr) * (1 - Math.pow(1 - tb, 3)),
      y,
      r,
      ry: r * (0.78 + 0.22 * rnd(i, 4)),
      rot: rnd(i, 5) * 180,
      blur: tq < 0.62 ? Math.min(2.4, vy * 0.22) : 0,
      op: 1,
    });
  }
  return out;
};

export const lingotesEm = (p: number, nivel: number, n = N_LINGOTES): PecaDensa[] => {
  const bR = bocaGeo(1);
  const out: PecaDensa[] = [];
  for (let i = 0; i < n; i++) {
    const alvo = POUSO[i % POUSO.length]!;
    const del = i * 0.13;
    const t = cl((p - del) / (1 - (n - 1) * 0.13), 0, 1);
    if (p <= del) {
      out.push({ x: bR.cx, y: bR.y1, w: 58, h: 11, rot: 0, blur: 0, op: 0, afunda: 0 });
      continue;
    }
    const q = cl(t / 0.78, 0, 1);

    const rico = t > 0.78 ? Math.sin(cl((t - 0.78) / 0.22, 0, 1) * Math.PI) * 4 * (1 - cl((t - 0.78) / 0.22, 0, 1)) : 0;
    const y = bR.y1 + (alvo.y - bR.y1) * q - rico;
    const submerso = cl((y - nivelY(nivel)) / 28, 0, 1);
    out.push({
      x: bR.cx + (alvo.x - bR.cx) * q,
      y,
      w: 58,
      h: 11,
      rot: alvo.rot * q,
      blur: q < 1 ? Math.min(3.5, (Math.abs(alvo.y - bR.y1) / 0.78) * 0.02) : 0,
      op: 1,
      afunda: submerso,
    });
  }
  return out;
};

export const VidroDefs: React.FC<{ id: string }> = ({ id }) => (
  <defs>
    <filter id={`${id}-glow`} x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation={3.2} result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <clipPath id={`${id}-dentro`}>
      <rect x={X0 + VIDRO.sw / 2} y={Y0 - BOCA.folga - 2} width={VIDRO.w - VIDRO.sw} height={VIDRO.h - VIDRO.sw / 2 + BOCA.folga + 2} rx={BOCA.r} />
    </clipPath>
  </defs>
);

export const MascaraApaga: React.FC<{ id: string; t: number; pose: Pose }> = ({ id, t, pose }) => {

  const k = POSES[pose].k;
  const dy = POSES[pose].dy;
  const topo = dy + (bocaGeo(0).y0 - 20) * k;
  const pe = dy + (Y1 + 20) * k;
  const pena = 70 * k;

  const y = topo - pena + (pe - (topo - pena)) * cl(t, 0, 1);
  return (
    <defs>
      <linearGradient id={`${id}-apagaG`} gradientUnits="userSpaceOnUse" x1={0} y1={y} x2={0} y2={y + pena}>
        <stop offset="0" stopColor="#000" />
        <stop offset="1" stopColor="#fff" />
      </linearGradient>
      <mask id={`${id}-apaga`} maskUnits="userSpaceOnUse" x={-400} y={-400} width={2720} height={1880}>
        <rect x={-400} y={-400} width={2720} height={1880} fill={`url(#${id}-apagaG)`} />
      </mask>
    </defs>
  );
};

const dCorpo = (r: number) =>
  `M ${X0 + r} ${Y0} Q ${X0} ${Y0} ${X0} ${Y0 + r} L ${X0} ${Y1 - r} Q ${X0} ${Y1} ${X0 + r} ${Y1} ` +
  `L ${X1 - r} ${Y1} Q ${X1} ${Y1} ${X1} ${Y1 - r} L ${X1} ${Y0 + r} Q ${X1} ${Y0} ${X1 - r} ${Y0}`;

export const Vidro: React.FC<{
   p?: number;
  fase: FaseVidro;
   nivel: number;
   fecha?: number;
   veios?: number;
   pulso?: number;
   fundo?: number;
  sw?: number;
  op?: number;
  glow?: string;
  id?: string;
}> = ({ p = 1, fase, nivel, fecha = 0, veios = 0, pulso = 1, fundo = 0.78, sw = VIDRO.sw, op = 1, glow, id = "vu" }) => {
  if (op <= 0.005 || p <= 0.002) return null;
  const r = BOCA.r;
  const esc = 0.6 + 0.4 * p;
  const cx = X0 + VIDRO.w / 2;
  const cy = Y0 + VIDRO.h / 2;
  const ny = nivelY(nivel);
  const f = cl(fecha, 0, 1);
  const g = BOCA.gargalo * (1 - f);
  const bL = bocaGeo(0);
  const bR = bocaGeo(1);
  const clipId = `${id}-dentro`;

  const topo = [
    [X0 + r, bL.cx - g],
    [bL.cx + g, bR.cx - g],
    [bR.cx + g, X1 - r],
  ];

  const funil = (b: ReturnType<typeof bocaGeo>) => {
    const k = 1 - f;
    const y0 = b.y1 - (b.y1 - b.y0) * k;
    const x0 = b.cx - (b.cx - b.x0) * k;
    const x1 = b.cx + (b.x1 - b.cx) * k;
    return { y0, x0, x1, gx0: b.cx - g, gx1: b.cx + g, y1: b.y1 };
  };
  const fL = funil(bL);
  const fR = funil(bR);

  return (
    <g opacity={op} transform={`translate(${cx} ${cy}) scale(${esc * pulso}) translate(${-cx} ${-cy})`}>
      <defs>
        <clipPath id={clipId}>
          <rect x={X0 + sw / 2} y={Y0} width={VIDRO.w - sw} height={VIDRO.h - sw / 2} rx={r} />
        </clipPath>
      </defs>

      {fundo > 0.005 && (
        <>
          <rect x={X0} y={Y0} width={VIDRO.w} height={VIDRO.h} rx={r} fill={CORES.fundo} opacity={fundo} />
          {[fL, fR].map((b, i) => (
            <path
              key={i}
              d={`M ${b.x0} ${b.y0} L ${b.gx0} ${b.y1} L ${b.gx1} ${b.y1} L ${b.x1} ${b.y0} Z`}
              fill={CORES.fundo}
              opacity={fundo * 0.9 * (1 - f)}
            />
          ))}
        </>
      )}

      <g clipPath={`url(#${clipId})`}>
        {nivel > 0.004 && (
          <>
            <rect x={X0} y={ny} width={VIDRO.w} height={Y1 - ny} fill={CORES.densa} opacity={0.5} />
            <rect x={X0} y={ny} width={VIDRO.w} height={Math.min(16, Y1 - ny)} fill={CORES.densa} opacity={0.28} />
            <path
              d={`M ${X0} ${ny} Q ${X0 + VIDRO.w * 0.25} ${ny - 4} ${X0 + VIDRO.w * 0.5} ${ny} T ${X1} ${ny}`}
              fill="none"
              stroke={CORES.densa}
              strokeWidth={sw * 0.9}
              opacity={0.95}
              filter={glow}
            />
          </>
        )}
        {veios > 0.01 &&
          nivel > 0.05 &&
          [0, 1, 2, 3].map((i) => {
            const y = ny + 16 + i * 22;
            const a = 0.16 + rnd(i, 7) * 0.1;
            return (
              <path
                key={i}
                d={`M ${X0} ${y} C ${X0 + 70} ${y - 14 + i * 5} ${X0 + 150} ${y + 16 - i * 4} ${X1} ${y + (i % 2 ? -8 : 8)}`}
                fill="none"
                stroke={CORES.leve}
                strokeWidth={sw * (1.5 + rnd(i, 8))}
                strokeLinecap="round"
                opacity={veios * (0.55 + a)}
              />
            );
          })}
      </g>

      {(1 - f) > 0.01 &&
        [fL, fR].map((b, i) => (
          <g key={i} opacity={Math.min(1, (1 - f) * 1.6)}>
            <path d={`M ${b.x0} ${b.y0} L ${b.gx0} ${b.y1}`} stroke={CORES.vidro} strokeWidth={sw} fill="none" strokeLinecap="round" />
            <path d={`M ${b.x1} ${b.y0} L ${b.gx1} ${b.y1}`} stroke={CORES.vidro} strokeWidth={sw} fill="none" strokeLinecap="round" />
            <path d={`M ${b.x0} ${b.y0} L ${b.x0 + 11} ${b.y0}`} stroke={CORES.vidro} strokeWidth={sw} opacity={0.7} strokeLinecap="round" />
            <path d={`M ${b.x1 - 11} ${b.y0} L ${b.x1} ${b.y0}`} stroke={CORES.vidro} strokeWidth={sw} opacity={0.7} strokeLinecap="round" />
          </g>
        ))}

      <path d={dCorpo(r)} fill="none" stroke={CORES.vidro} strokeWidth={sw} strokeLinecap="round" filter={glow} />
      {topo.map(([a, b], i) =>
        (b as number) - (a as number) < 0.5 ? null : (
          <path key={i} d={`M ${a} ${Y0} L ${b} ${Y0}`} fill="none" stroke={CORES.vidro} strokeWidth={sw} strokeLinecap="round" />
        ),
      )}

      <path d={`M ${X0 + 14} ${Y0 + 26} L ${X0 + 14} ${Y1 - 26}`} stroke={CORES.vidro} strokeWidth={sw * 1.2} opacity={0.34} strokeLinecap="round" />
      <path d={`M ${X1 - 17} ${Y0 + 40} L ${X1 - 17} ${Y1 - 44}`} stroke={CORES.vidro} strokeWidth={sw * 0.9} opacity={0.2} strokeLinecap="round" />
      <path d={`M ${X0 + r} ${Y1 - 7} L ${X1 - r} ${Y1 - 7}`} stroke={CORES.vidro} strokeWidth={sw * 0.9} opacity={0.42} strokeLinecap="round" />
      {fase === "fusao" && f > 0.5 && (
        <path d={dCorpo(r)} fill="none" stroke={CORES.vidro} strokeWidth={sw * 0.9} opacity={(f - 0.5) * 0.7} filter={glow} />
      )}
    </g>
  );
};

export const Materia: React.FC<{
  tipo: "leve" | "densa";
   p: number;
  nivel?: number;
   giro?: number;
   funde?: number;
   borrao?: number;
   clip?: string;
  n?: number;
  sw?: number;
  op?: number;
  glow?: string;
}> = ({ tipo, p, nivel = 0, giro = 0, funde = 0, borrao = 0, clip, n, sw = VIDRO.sw, op = 1, glow }) => {
  if (op <= 0.005 || p <= 0.001) return null;
  const vis = 1 - cl(funde, 0, 1);
  if (vis <= 0.01) return null;

  if (tipo === "leve") {
    return (
      <g opacity={op * vis} clipPath={clip}>
        {bolhasEm(p, nivel, n ?? N_BOLHAS).map((b, i) => {
          if (b.op <= 0.01) return null;
          const v = vorticeXY(b.x, b.y, giro, Math.max(b.r, b.ry));
          const bl = b.blur + borrao;
          return (
            <g key={i} style={bl > 0.15 ? { filter: `blur(${bl}px)` } : undefined}>
              <ellipse
                cx={v.x}
                cy={v.y}
                rx={b.r}
                ry={b.ry}
                transform={`rotate(${b.rot + giro} ${v.x} ${v.y})`}
                fill={CORES.leve}
                opacity={0.82}
                stroke={CORES.leve}
                strokeWidth={sw * 0.8}
                filter={glow}
              />
              <ellipse cx={v.x - b.r * 0.3} cy={v.y - b.ry * 0.35} rx={b.r * 0.26} ry={b.ry * 0.2} fill={KIN.paper} opacity={0.3} />
            </g>
          );
        })}
      </g>
    );
  }

  return (
    <g opacity={op * vis} clipPath={clip}>
      {lingotesEm(p, nivel, n ?? N_LINGOTES).map((l, i) => {
        if (l.op <= 0.01) return null;
        const v = vorticeXY(l.x, l.y, giro, l.w / 2);
        const bl = l.blur + borrao;
        return (
          <g key={i} style={bl > 0.15 ? { filter: `blur(${bl}px)` } : undefined}>
            <g transform={`rotate(${l.rot + giro * 0.3} ${v.x} ${v.y})`} opacity={1 - 0.42 * l.afunda}>
              <rect x={v.x - l.w / 2} y={v.y - l.h / 2} width={l.w} height={l.h} rx={3} fill={CORES.densa} opacity={0.9} filter={glow} />
              <rect x={v.x - l.w / 2 + 4} y={v.y - l.h / 2 + 2} width={l.w - 8} height={2.4} rx={1.2} fill={KIN.paper} opacity={0.34} />
            </g>
          </g>
        );
      })}
    </g>
  );
};

export const verificaVidroUnico = (): string[] => {
  const e: string[] = [];

  const p = POSES.ilha;
  const sx = (x: number) => p.dx + x * p.k;
  const sy = (y: number) => p.dy + y * p.k;
  const topo = bocaGeo(0).y0;
  if (sx(X0) < 180 || sx(X1) > 460) e.push(`corpo ${sx(X0)}–${sx(X1)} sai da casa x180-460`);
  if (sy(topo) < 30 || sy(Y1) > 380) e.push(`peça ${sy(topo)}–${sy(Y1)} sai da casa y30-380`);

  if (VIDRO.bocas !== 2) e.push(`VIDRO.bocas = ${VIDRO.bocas}: o recipiente é de DUAS bocas`);
  const b0 = bocaGeo(0);
  const b1 = bocaGeo(1);
  if (b0.x1 >= b1.x0) e.push("as duas bocas se tocam");
  if (b0.x0 < X0 || b1.x1 > X1) e.push("uma boca passa da largura do corpo");

  const ordem: FaseVidro[] = ["fofoca", "valor", "fusao"];
  ordem.forEach((f, i) => {
    if (!FASE_VIDRO[f]) e.push(`fase ${f} ausente na tabela`);
    if (i === 0) return;
    const ant = FASE_VIDRO[ordem[i - 1]!]!;
    if (Math.abs(ant.nivelSai - FASE_VIDRO[f]!.nivelEntra) > 1e-6)
      e.push(`costura ${ordem[i - 1]}→${f}: sai em ${ant.nivelSai} e entra em ${FASE_VIDRO[f]!.nivelEntra}`);
    if (ant.t0 + ant.durF !== FASE_VIDRO[f]!.t0)
      e.push(`costura ${ordem[i - 1]}→${f}: ${ant.t0}+${ant.durF} != ${FASE_VIDRO[f]!.t0}`);
  });
  if (FASE_VIDRO.fusao.t0 + FASE_VIDRO.fusao.durF !== T.fim) e.push("a soma das 3 fases não fecha em T.fim");

  if (FASE_VIDRO.fofoca.nivelSai !== 0) e.push("fase fofoca com nível: vira a bacia de C22");
  if (fisicaEm(T.trava).nivel !== 0 || fisicaEm(T.quique).nivel !== 0) e.push("há nível antes dos lingotes");

  const noChao = Y1 - VIDRO.sw - 11;
  bolhasEm(1, 0).forEach((b, i) => {
    if (b.y > noChao - 20) e.push(`bolha ${i} assentou (y=${Math.round(b.y)})`);
    const [xa, xb] = dentroX(b.r);
    if (b.x < xa - 0.5 || b.x > xb + 0.5) e.push(`bolha ${i} atravessou a parede (x=${Math.round(b.x)})`);
  });
  bolhasEm(1, 0.65).forEach((b, i) => {
    if (b.y > nivelY(0.65)) e.push(`bolha ${i} afundou na massa (y=${Math.round(b.y)} > ${nivelY(0.65)})`);
  });
  if (!(yBoia(0.65, 12) < yBoia(0, 12) - 8)) e.push("o nível não EMPURRA a matéria leve para cima");

  lingotesEm(1, 0.2).forEach((l, i) => {
    if (l.y > Y1 - VIDRO.sw || l.y < Y1 - VIDRO.h * 0.35) e.push(`lingote ${i} não assentou no fundo (y=${Math.round(l.y)})`);
    if (l.x - l.w / 2 < X0 + VIDRO.sw || l.x + l.w / 2 > X1 - VIDRO.sw) e.push(`lingote ${i} passa da parede`);
  });

  for (let d = 0; d <= 180; d += 3) {
    const g = cl(d / 180, 0, 1);
    const eps = 0.6;
    bolhasEm(1, 0.65).forEach((b, i) => {
      const m = Math.max(b.r, b.ry);
      const v = vorticeXY(b.x, b.y, d, m);
      if (v.x - m < X0 + VIDRO.sw - eps || v.x + m > X1 - VIDRO.sw + eps || v.y - m < Y0 - BOCA.folga - eps || v.y + m > Y1 - VIDRO.sw + eps)
        e.push(`bolha ${i} sai do vidro no vórtice a ${d}°`);
    });
    lingotesEm(1, 0.65).forEach((l, i) => {
      const v = vorticeXY(l.x, l.y, d, l.w / 2);
      const a = ((l.rot + d * 0.3) * Math.PI) / 180;
      const hx = (Math.abs(Math.cos(a)) * l.w + Math.abs(Math.sin(a)) * l.h) / 2;
      const hy = (Math.abs(Math.sin(a)) * l.w + Math.abs(Math.cos(a)) * l.h) / 2;
      if (v.x - hx < X0 + VIDRO.sw - eps || v.x + hx > X1 - VIDRO.sw + eps || v.y - hy < Y0 - eps || v.y + hy > Y1 - VIDRO.sw + eps)
        e.push(`lingote ${i} sai do vidro no vórtice a ${d}° (g=${g.toFixed(2)})`);
    });
  }

  Object.entries(CORES as Record<string, string>).forEach(([k, v]) => {
    if (v === (KIN.cyan as string)) e.push(`CORES.${k} é ciano — proibido nesta peça`);
  });

  if (fisicaEm(T.fecha).fecha < 0.999) e.push("o contorno não fechou no frame do pico");
  if (fisicaEm(T.trava).nasce < 0.999) e.push("a construção não travou em T.trava");

  if (fisicaEm(T.nivelSalta).nivel < 0.62)
    e.push(`o nível não subiu no frame do pico (${fisicaEm(T.nivelSalta).nivel.toFixed(3)} < 0,62)`);
  if (fisicaEm(T.nivelSalta - SALTO_F).nivel > 0.21) e.push("o salto começou antes da hora");
  if (fisicaEm(T.vorticeFim).giro < 179.5) e.push("o vórtice não completou 180° antes do pico");
  if (fisicaEm(T.fim).apaga < 0.999) e.push("a peça não apagou até T.fim");

  return e;
};


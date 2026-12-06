import React from "react";
import { KIN, PISO, clamp } from "./fx";
import { Glifo } from "./glifosV2";

export { Glifo } from "./glifosV2";

export type Ancora = { x: number; y: number; w: number; h: number };

export const ANCORA_YT: Ancora = { x: 60, y: 900, w: 300, h: 140 };

export const ANCORA_END_SCREEN: Ancora = { x: 170, y: 20, w: 370, h: 255 };

export const ILHA: Ancora = { x: 170, y: 20, w: 370, h: 220 };

export const PLATAFORMA = { cx: 435, cy: 181, rx: 85, ry: 16 } as const;

export const FILEIRA = {
  botao: { x: 356, y: 205, w: 76, h: 30, r: 8 },
  sino: { x: 442, y: 205, w: 30, h: 30 },
  polegar: { x: 482, y: 205, w: 30, h: 30 },
  x0: 356,
  x1: 512,
  y0: 205,
  y1: 235,
  pivo: { x: 512, y: 235 },
} as const;

export const MOLDURA = { x: 312, y: 39, w: 132, h: 74, r: 12 } as const;

export const TRACOS = { x: 312, y: 121, w: 132, h: 14, n: 3 } as const;

export const TRAJETORIA = {
  nasce: { x: 360, y: 24, t: 28.04 },
  calota: { y: 127, t: 30.24 },
  pousa: { x: 435, y: 165, t: 34.28 },
  queda: 47,
  planeio: 9.4,
  deriva: 18.6,

  osc: { amp: 3, periodo: 0.9 },
} as const;

export const SOMBRA = { t0: 30.6, w0: 14, cresce: 12.5, wMax: 60, alfa: 0.18 } as const;

export const CALOTA = { vao: 60, gomos: 3, alt: 17, tirantes: 4, tirante: 34, matte: 0.72 } as const;

export const PONTO = { r: 6, cor: KIN.cyan } as const;

export const SW = 3;

export const FS_ROTULO = 28;

export type FaseCta = "queda" | "calota" | "planeio" | "pouso";

export type PoseCta = "base" | "fecho";

export const POSE: Record<PoseCta, number> = { base: 1, fecho: 1.8 };

export const T0_FASE: Record<FaseCta, number> = {
  queda: 27.2,
  calota: 29.84,
  planeio: 31.8,
  pouso: 33.88,
};

export const DUR_FASE: Record<FaseCta, number> = {
  queda: 2.6,
  calota: 1.92,
  planeio: 2.08,
  pouso: 1.6,
};

export const escalaDaPose = (p: PoseCta | number): number =>
  typeof p === "number" ? p : POSE[p];

export const swDaPose = (p: PoseCta | number, base: number = SW): number =>
  base * escalaDaPose(p);

export const transfPose = (p: PoseCta | number): string => {
  const s = escalaDaPose(p);
  const { x, y } = FILEIRA.pivo;
  return `translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`;
};

export const desloca = (a: Ancora = ANCORA_END_SCREEN): string =>
  `translate(${a.x - ANCORA_END_SCREEN.x} ${a.y - ANCORA_END_SCREEN.y})`;

export const tDaFase = (fase: FaseCta, p: number = 1): number =>
  T0_FASE[fase] + Math.max(0, Math.min(1, p)) * DUR_FASE[fase];

export type PosePq = { x: number; y: number; vel: number; planando: boolean };

export function posParaquedista(t: number): PosePq {
  const T = TRAJETORIA;
  if (t <= T.calota.t) {
    return {
      x: T.nasce.x,
      y: T.nasce.y + T.queda * Math.max(0, t - T.nasce.t),
      vel: T.queda,
      planando: false,
    };
  }

  const yCalota = T.nasce.y + T.queda * (T.calota.t - T.nasce.t);
  const total = T.pousa.t - T.calota.t;
  const d = Math.min(t, T.pousa.t) - T.calota.t;
  const amort = 1 - d / total;
  const osc = Math.sin((d / T.osc.periodo) * Math.PI * 2) * T.osc.amp * amort;
  return {
    x: T.nasce.x + T.deriva * d + osc,
    y: yCalota + T.planeio * d,
    vel: Math.hypot(T.deriva, T.planeio),
    planando: true,
  };
}

export const larguraSombra = (t: number): number =>
  Math.max(0, Math.min(SOMBRA.wMax, SOMBRA.w0 + SOMBRA.cresce * (t - SOMBRA.t0)));

export const glowCta = (id: string = "cta") => `url(#${id}-glow)`;

export const CtaDefs: React.FC<{ id?: string; std?: number }> = ({ id = "cta", std = 3.2 }) => (
  <defs>
    <filter id={`${id}-glow`} x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation={std} result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <radialGradient id={`${id}-luz`}>
      <stop offset="0%" stopColor={KIN.gold} stopOpacity={0.3} />
      <stop offset="55%" stopColor={KIN.gold} stopOpacity={0.11} />
      <stop offset="100%" stopColor={KIN.gold} stopOpacity={0} />
    </radialGradient>
  </defs>
);

const hx = (c: string, i: number) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
export const misturaCta = (a: string, b: string, t: number): string => {
  const u = Math.max(0, Math.min(1, t));
  const p = (i: number) =>
    Math.round(hx(a, i) + (hx(b, i) - hx(a, i)) * u)
      .toString(16)
      .padStart(2, "0");
  return `#${p(0)}${p(1)}${p(2)}`;
};

export const Ilha: React.FC<{

  p?: number;

  tiques?: number;
  ancora?: Ancora;
  cor?: string;
  sw?: number;

  matte?: number;
  op?: number;
  glow?: string;
}> = ({
  p = 1,
  tiques = 0,
  ancora,
  cor = KIN.gold,
  sw = SW,
  matte = 0.35,
  op = 1,
  glow,
}) => {
  const nas = Math.max(0, Math.min(1, p));
  const o = op * nas;
  if (o <= 0.005) return null;
  const s = 0.6 + 0.4 * nas;
  const { cx, cy, rx, ry } = PLATAFORMA;
  const tq = Math.max(0, Math.min(1, tiques));
  const cantos = [45, 135, 225, 315].map((g) => {
    const r = (g * Math.PI) / 180;
    return { x: cx + rx * Math.cos(r), y: cy + ry * Math.sin(r), c: Math.cos(r), s: Math.sin(r) };
  });
  return (
    <g transform={desloca(ancora)} opacity={o}>
      <g transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={KIN.bg} fillOpacity={matte} />
        <ellipse
          cx={cx}
          cy={cy}
          rx={rx}
          ry={ry}
          fill="none"
          stroke={cor}
          strokeOpacity={0.18}
          strokeWidth={sw * 3.6}
        />
        <ellipse
          cx={cx}
          cy={cy}
          rx={rx}
          ry={ry}
          fill="none"
          stroke={cor}
          strokeWidth={sw}
          filter={glow}
        />
        <g stroke={cor} strokeWidth={sw * 0.9} strokeLinecap="round" opacity={0.95}>
          <line x1={cx - rx * 0.26} y1={cy} x2={cx + rx * 0.26} y2={cy} />
          <line x1={cx} y1={cy - ry * 0.78} x2={cx} y2={cy + ry * 0.78} />
        </g>
        <g stroke={cor} strokeWidth={sw} strokeLinecap="round">
          {cantos.map((k, i) => (
            <line
              key={i}
              x1={k.x}
              y1={k.y}
              x2={k.x + k.c * (9 + 5 * tq)}
              y2={k.y + k.s * (9 + 5 * tq)}
              strokeOpacity={0.62 + 0.38 * tq}
              filter={tq > 0.05 ? glow : undefined}
            />
          ))}
        </g>
      </g>
    </g>
  );
};

export const Paraquedas: React.FC<{
  fase: FaseCta;

  p?: number;

  tAbs?: number;

  calota?: number;

  sombra?: number;
  ancora?: Ancora;
  cor?: string;
  corCalota?: string;
  sw?: number;
  op?: number;
  glow?: string;
}> = ({
  fase,
  p = 1,
  tAbs,
  calota,
  sombra,
  ancora,
  cor = PONTO.cor,
  corCalota = KIN.gold,
  sw = SW,
  op = 1,
  glow,
}) => {
  if (op <= 0.005) return null;
  const t = tAbs ?? tDaFase(fase, p);
  const pos = posParaquedista(t);
  const cal = Math.max(0, Math.min(1, calota ?? (fase === "queda" ? 0 : 1)));
  const sw0 = larguraSombra(t) * Math.max(0, Math.min(1, sombra ?? (pos.planando ? 1 : 0)));
  const caindo = !pos.planando;
  const vao = CALOTA.vao * cal;
  const topo = pos.y - CALOTA.tirante * cal;
  const gomo = vao / CALOTA.gomos;
  return (
    <g transform={desloca(ancora)} opacity={op}>
      {sw0 > 1 ? (
        <ellipse
          cx={pos.x}
          cy={PLATAFORMA.cy + 2}
          rx={sw0 / 2}
          ry={Math.max(2, sw0 * 0.14)}
          fill={KIN.gold}
          fillOpacity={SOMBRA.alfa}
        />
      ) : null}
      {caindo
        ? [0, 1, 2, 3, 4, 5].map((i) => (
            <line
              key={i}
              x1={pos.x}
              y1={pos.y - i * 6.5}
              x2={pos.x}
              y2={pos.y - (i + 1) * 6.5}
              stroke={cor}
              strokeOpacity={0.5 * (1 - i / 6)}
              strokeWidth={sw * (1 - i / 8)}
              strokeLinecap="round"
            />
          ))
        : null}
      {cal > 0.02 ? (
        <g opacity={Math.min(1, cal * 1.6)}>
          <path
            d={
              `M ${pos.x - vao / 2} ${topo} ` +
              [0, 1, 2]
                .map(
                  (i) =>
                    `Q ${pos.x - vao / 2 + gomo * (i + 0.5)} ${topo - CALOTA.alt * cal * 1.55} ` +
                    `${pos.x - vao / 2 + gomo * (i + 1)} ${topo}`,
                )
                .join(" ")
            }
            fill={KIN.bg}
            fillOpacity={CALOTA.matte}
            stroke={corCalota}
            strokeWidth={sw}
            strokeLinejoin="round"
            filter={glow}
          />
          <g stroke={corCalota} strokeWidth={1.5} strokeOpacity={0.85}>
            {[0, 1, 2, 3].map((i) => (
              <line
                key={i}
                x1={pos.x - vao / 2 + (vao / 3) * i}
                y1={topo}
                x2={pos.x}
                y2={pos.y - PONTO.r}
              />
            ))}
          </g>
        </g>
      ) : null}
      <circle cx={pos.x} cy={pos.y} r={PONTO.r * 2.9} fill={cor} fillOpacity={0.16} />
      <circle cx={pos.x} cy={pos.y} r={PONTO.r} fill={cor} filter={glow} />
    </g>
  );
};

export type Trio = { botao: number; sino: number; polegar: number };
const trio = (v: Partial<Trio> | undefined, d: number): Trio => ({
  botao: v?.botao ?? d,
  sino: v?.sino ?? d,
  polegar: v?.polegar ?? d,
});

export const Fileira: React.FC<{
  acesos?: Partial<Trio>;

  nascer?: Partial<Trio>;
  prensa?: Partial<Trio>;

  apertado?: number;

  balanco?: number;
  escala?: PoseCta | number;

  rotulo?: string;

  rotuloP?: number;
  ancora?: Ancora;
  sw?: number;
  matte?: number;
  op?: number;
  glow?: string;
  fonte?: string;

  uid?: string;
}> = ({
  acesos,
  nascer,
  prensa,
  apertado = 0,
  balanco = 0,
  escala = "base",
  rotulo = "",
  rotuloP = 1,
  ancora,
  sw = SW,
  matte = 0.72,
  op = 1,
  glow,
  fonte = "Inter, system-ui, sans-serif",
  uid = "f",
}) => {
  if (op <= 0.005) return null;
  const s = escalaDaPose(escala);
  const ac = trio(acesos, 0);
  const na = trio(nascer, 1);
  const pr = trio(prensa, 0);
  const ap = Math.max(0, Math.min(1, apertado));
  const b = FILEIRA.botao;
  const bcx = b.x + b.w / 2;
  const bcy = b.y + b.h / 2;
  const corBotao = misturaCta(KIN.paper, KIN.gold, ac.botao);
  const corSino = misturaCta(KIN.paper, KIN.gold, ac.sino);
  const corPolegar = misturaCta(KIN.paper, KIN.green, ac.polegar);
  const nasce = (v: number) => 0.6 + 0.4 * Math.max(0, Math.min(1, v));

  const sc = FILEIRA.sino;
  const pc = FILEIRA.polegar;
  const scx = sc.x + sc.w / 2;
  const scy = sc.y + sc.h / 2;
  const pcx = pc.x + pc.w / 2;
  const pcy = pc.y + pc.h / 2;

  const glifo = (nome: string, x: number, y: number, cor: string) => (
    <>
      <Glifo nome={nome} cor={KIN.bg} tam={30} x={x} y={y} peso={5.6} opacidade={0.85} />
      <Glifo nome={nome} cor={cor} tam={30} x={x} y={y} peso={2.4} filtro={glow} />
    </>
  );
  const fs = FS_ROTULO / s;

  return (
    <g transform={`${desloca(ancora)} ${transfPose(s)}`} opacity={op}>
      <g
        opacity={Math.max(0, Math.min(1, na.botao))}
        transform={
          `translate(${bcx} ${bcy + 3 * pr.botao}) scale(${nasce(na.botao) * (1 - 0.06 * pr.botao)}) ` +
          `translate(${-bcx} ${-bcy})`
        }
      >
        <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={b.r} fill={KIN.bg} fillOpacity={matte} />
        {ap > 0.01 ? (
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={b.r} fill={KIN.red} fillOpacity={ap} />
        ) : null}
        <rect
          x={b.x}
          y={b.y}
          width={b.w}
          height={b.h}
          rx={b.r}
          fill="none"
          stroke={KIN.paper}
          strokeOpacity={0.2}
          strokeWidth={sw * 3}
        />
        <rect
          x={b.x}
          y={b.y}
          width={b.w}
          height={b.h}
          rx={b.r}
          fill="none"
          stroke={KIN.paper}
          strokeWidth={sw}
        />
        {ac.botao > 0.005 ? (
          <>
            <clipPath id={`cta-sweep-${uid}`}>
              <rect x={b.x - 4} y={b.y - 6} width={(b.w + 8) * ac.botao} height={b.h + 12} />
            </clipPath>
            <g clipPath={`url(#cta-sweep-${uid})`}>
              <rect
                x={b.x}
                y={b.y}
                width={b.w}
                height={b.h}
                rx={b.r}
                fill="none"
                stroke={corBotao}
                strokeWidth={sw}
                filter={glow}
              />
            </g>
          </>
        ) : null}
        {rotulo ? (
          <g
            opacity={Math.max(0, Math.min(1, rotuloP))}
            transform={
              `translate(${bcx} ${bcy}) scale(${nasce(rotuloP)}) translate(${-bcx} ${-bcy})`
            }
          >
            <text
              x={bcx}
              y={bcy}
              fontFamily={fonte}
              fontWeight={600}
              fontSize={fs}
              fill={misturaCta(corBotao, KIN.paper, ap)}
              textAnchor="middle"
              dominantBaseline="central"
            >
              {rotulo}
            </text>
          </g>
        ) : null}
      </g>

      <g
        opacity={Math.max(0, Math.min(1, na.sino))}
        transform={
          `translate(${scx} ${scy}) scale(${nasce(na.sino) * (1 + 0.08 * pr.sino)}) ` +
          `translate(${-scx} ${-scy}) ` +
          `rotate(${balanco} ${scx} ${sc.y + 2})`
        }
      >
        {glifo("sino", scx, scy, corSino)}
      </g>

      <g
        opacity={Math.max(0, Math.min(1, na.polegar))}
        transform={
          `translate(${pcx} ${pcy - 4 * ac.polegar}) ` +
          `scale(${nasce(na.polegar) * (1 + 0.08 * pr.polegar)}) translate(${-pcx} ${-pcy})`
        }
      >
        {glifo("polegar", pcx, pcy, corPolegar)}
      </g>
    </g>
  );
};

export const MolduraThumb: React.FC<{

  p?: number;

  tracos?: number;

  luz?: number;
  ancora?: Ancora;
  cor?: string;
  sw?: number;
  matte?: number;
  op?: number;
  glow?: string;

  defsId?: string;
}> = ({
  p = 1,
  tracos = 0,
  luz = 0,
  ancora,
  cor = KIN.gold,
  sw = SW,
  matte = 0.35,
  op = 1,
  glow,
  defsId = "cta",
}) => {
  const nas = Math.max(0, Math.min(1, p));
  if (op * nas <= 0.005) return null;
  const m = MOLDURA;
  const base = m.y + m.h;
  const cxm = m.x + m.w / 2;
  const sy = 0.15 + 0.85 * nas;
  const inc = (1 - nas) * 14;
  const tr = Math.max(0, Math.min(1, tracos));
  const lz = Math.max(0, Math.min(1, luz));
  return (
    <g transform={desloca(ancora)} opacity={op * nas}>
      {lz > 0.01 ? (
        <ellipse
          cx={cxm + lz * (455 - cxm)}
          cy={126}
          rx={78}
          ry={62}
          fill={`url(#${defsId}-luz)`}
          opacity={Math.sin(lz * Math.PI)}
        />
      ) : null}
      <g
        transform={
          `translate(${cxm} ${base}) scale(${1 - inc / 260} ${sy}) skewX(${inc * 0.5}) ` +
          `translate(${-cxm} ${-base})`
        }
      >
        <rect x={m.x} y={m.y} width={m.w} height={m.h} rx={m.r} fill={KIN.bg} fillOpacity={matte} />
        <rect
          x={m.x}
          y={m.y}
          width={m.w}
          height={m.h}
          rx={m.r}
          fill="none"
          stroke={cor}
          strokeOpacity={0.18}
          strokeWidth={sw * 3.4}
        />
        <rect
          x={m.x}
          y={m.y}
          width={m.w}
          height={m.h}
          rx={m.r}
          fill="none"
          stroke={cor}
          strokeWidth={sw}
          filter={glow}
        />
      </g>
      {tr > 0.01 ? (
        <g stroke={cor} strokeLinecap="round" strokeWidth={3}>
          {[0.98, 0.74, 0.46].map((w, i) => {
            const q = Math.max(0, Math.min(1, tr * 3 - i));
            if (q <= 0.01) return null;
            return (
              <line
                key={i}
                x1={TRACOS.x}
                y1={TRACOS.y + 1.5 + i * 5.5}
                x2={TRACOS.x + TRACOS.w * w * q}
                y2={TRACOS.y + 1.5 + i * 5.5}
                strokeOpacity={0.55 + 0.3 * q}
              />
            );
          })}
        </g>
      ) : null}
    </g>
  );
};

export const verificaCtaYoutube = (): string[] => {
  const e: string[] = [];
  const T = TRAJETORIA;
  const perto = (a: number, b: number, tol = 0.6) => Math.abs(a - b) <= tol;

  const paleta = new Set<string>([KIN.gold, KIN.cyan, KIN.green, KIN.red, KIN.paper, KIN.bg]);
  for (const [k, v] of Object.entries({ ponto: PONTO.cor })) {
    if (!paleta.has(v)) e.push(`cor fora da KIN em ${k}: ${v}`);
  }

  const yCalota = T.nasce.y + T.queda * (T.calota.t - T.nasce.t);
  if (!perto(yCalota, T.calota.y)) e.push(`queda não fecha: y=${yCalota.toFixed(1)} ≠ ${T.calota.y}`);
  const fim = posParaquedista(T.pousa.t);
  if (!perto(fim.y, T.pousa.y)) e.push(`planeio não fecha: y=${fim.y.toFixed(1)} ≠ ${T.pousa.y}`);
  if (!perto(fim.x, T.pousa.x)) e.push(`deriva não fecha: x=${fim.x.toFixed(1)} ≠ ${T.pousa.x}`);
  if (!perto(T.pousa.y, PLATAFORMA.cy - PLATAFORMA.ry))
    e.push(`o pouso (${T.pousa.y}) não é o topo da plataforma (${PLATAFORMA.cy - PLATAFORMA.ry})`);

  const antes = posParaquedista(TRAJETORIA.calota.t - 0.001);
  const depois = posParaquedista(TRAJETORIA.calota.t + 0.001);
  if (!perto(antes.x, depois.x, 0.2) || !perto(antes.y, depois.y, 0.2))
    e.push(`posParaquedista salta na calota: (${antes.x.toFixed(2)},${antes.y.toFixed(2)}) → (${depois.x.toFixed(2)},${depois.y.toFixed(2)})`);

  const fases: FaseCta[] = ["queda", "calota", "planeio", "pouso"];
  for (let i = 0; i < fases.length - 1; i++) {
    const a = fases[i] as FaseCta;
    const b = fases[i + 1] as FaseCta;
    const fim = T0_FASE[a] + DUR_FASE[a];
    const gap = T0_FASE[b] - fim;
    if (gap < -0.001) e.push(`${a} invade ${b} em ${(-gap).toFixed(2)}s`);
    const pa = posParaquedista(fim);
    const pb = posParaquedista(T0_FASE[b]);
    const tol = Math.abs(gap) * TRAJETORIA.queda + 0.3;
    if (!perto(pa.x, pb.x, tol) || !perto(pa.y, pb.y, tol))
      e.push(`salto no corte ${a}→${b}: (${pa.x.toFixed(1)},${pa.y.toFixed(1)}) → (${pb.x.toFixed(1)},${pb.y.toFixed(1)})`);
  }

  if (!perto(MOLDURA.h, (MOLDURA.w * 9) / 16, 0.5))
    e.push(`moldura não é 16:9: ${MOLDURA.w}×${MOLDURA.h}`);

  if (FILEIRA.botao.x !== FILEIRA.x0) e.push("fileira: o botão não abre a fileira");
  if (FILEIRA.polegar.x + FILEIRA.polegar.w !== FILEIRA.x1)
    e.push("fileira: o polegar não fecha a fileira");
  if (!(FILEIRA.botao.x + FILEIRA.botao.w < FILEIRA.sino.x && FILEIRA.sino.x + FILEIRA.sino.w < FILEIRA.polegar.x))
    e.push("fileira: a ordem BOTÃO · SINO · POLEGAR está quebrada ou as peças se tocam");
  if (FILEIRA.y1 > ILHA.y + ILHA.h - 5)
    e.push(`fileira desce a ${FILEIRA.y1}: passa do teto de segurança da ilha`);

  const s = POSE.fecho;
  const fx0 = FILEIRA.pivo.x - (FILEIRA.pivo.x - FILEIRA.x0) * s;
  const fy0 = FILEIRA.pivo.y - (FILEIRA.pivo.y - FILEIRA.y0) * s;
  if (fx0 < ANCORA_END_SCREEN.x) e.push(`POSE_FECHO vaza a casa pela esquerda: x=${fx0.toFixed(1)}`);
  if (fy0 < ANCORA_END_SCREEN.y) e.push(`POSE_FECHO vaza a casa por cima: y=${fy0.toFixed(1)}`);
  if (FILEIRA.pivo.x > ANCORA_END_SCREEN.x + ANCORA_END_SCREEN.w)
    e.push("POSE_FECHO vaza a casa pela direita");

  if (PLATAFORMA.cx + PLATAFORMA.rx > ILHA.x + ILHA.w) e.push("plataforma sai da ilha pela direita");
  if (MOLDURA.x < ILHA.x || MOLDURA.x + MOLDURA.w > ILHA.x + ILHA.w)
    e.push("moldura sai da ilha");
  if (TRACOS.y + TRACOS.h > PLATAFORMA.cy - PLATAFORMA.ry - 20)
    e.push("os traços do título encostam na plataforma");

  if (FS_ROTULO < PISO) e.push(`rótulo com ${FS_ROTULO}px, abaixo do piso de ${PISO}px`);
  const largBotaoFecho = FILEIRA.botao.w * s;

  if ("Inscrever".length * FS_ROTULO * 0.5 > largBotaoFecho - 2 * swDaPose("fecho"))
    e.push(`«Inscrever» a ${FS_ROTULO}px não cabe no botão de ${largBotaoFecho.toFixed(0)}px`);

  return e;
};

export { clamp };

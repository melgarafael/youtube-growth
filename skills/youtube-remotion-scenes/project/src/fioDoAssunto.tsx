import React from "react";
import { interpolate } from "remotion";
import { clamp, KIN, SNAP } from "./fx";

export type Pt = { x: number; y: number };

export const NOS_T = [0, 0.247, 0.482, 0.718, 1] as const;
export const NOS_S = [0.47, -1, 1, -0.87, 0.2] as const;

export const nosDoFio = (x1: number, x2: number, y: number, amp: number): Pt[] =>
  NOS_T.map((t, i) => ({ x: x1 + (x2 - x1) * t, y: y - (NOS_S[i] as number) * amp }));

export const pathDoFio = (nos: Pt[]): string =>
  nos.map((n, i) => `${i === 0 ? "M" : "L"} ${n.x.toFixed(2)} ${n.y.toFixed(2)}`).join(" ");

export const compDoFio = (nos: Pt[]): number =>
  nos.reduce((a, n, i) => (i === 0 ? 0 : a + Math.hypot(n.x - (nos[i - 1] as Pt).x, n.y - (nos[i - 1] as Pt).y)), 0);

export const stagger = (f: number, i: number, passo: number, dur: number): number =>
  interpolate(f - i * passo, [0, dur], [0, 1], clamp);

export const FIO = {

  noR: 9,
  stroke: 2,

  zona: { x: 0, y: 0, w: 620, h: 170 },

  ilha: { x1: 30, x2: 590, lane: 88, amp: 30 },

  passado: { x1: 40, x2: 292, lane: 122, amp: 18, op: 0.45, opApagado: 0.3 },

  parede: { x: 304, y0: 148, y1: 30, w: 4 },

  nova: { y: 58, x0: 320, x1: 430, x2: 516, curvaAte: { x: 300, y: 110 }, r1: 7, r2: 8 },

  banda: {
    fioY: 70,
    x1: 40,
    x2: 560,
    chip: { x: 40, y: 56, w: 46, h: 28 },
    vao: { x1: 200, x2: 380 },
    marcasX: [245, 290, 335] as const,
    marcaH: 26,
    no: { x: 470, y: 56, w: 30, h: 28 },
    balao: { x: 440, y: 18, w: 120, h: 34 },
    toco: { x: 460, y: 92, w: 80, h: 58 },
  },

  full: {
    x1: 300,
    x2: 1620,
    lane: 300,
    amp: 20,
    vao: { x1: 700, x2: 1220 },

    silo: { x: 760, y: 620, w: 400, h: 320 },

    desvioY: 470,

    rotulo: { x: 960, y: 396, corpo: 68 },
  },
} as const;

export const nosDoPassado = (): Pt[] =>
  nosDoFio(FIO.passado.x1, FIO.passado.x2, FIO.passado.lane, FIO.passado.amp);
export const nosDaIlha = (): Pt[] =>
  nosDoFio(FIO.ilha.x1, FIO.ilha.x2, FIO.ilha.lane, FIO.ilha.amp);
export const nosDoFull = (): Pt[] =>
  nosDoFio(FIO.full.x1, FIO.full.x2, FIO.full.lane, FIO.full.amp);

export const Fio: React.FC<{
  nos: Pt[];

  p?: number;
  cor?: string;
  w?: number;
  opacity?: number;
  halo?: boolean;
  dash?: string;
}> = ({ nos, p = 1, cor = KIN.gold, w = FIO.stroke, opacity = 1, halo = true, dash }) => {
  if (opacity <= 0.004 || p <= 0) return null;
  const len = compDoFio(nos);
  const d = pathDoFio(nos);
  const comum = {
    d,
    fill: "none" as const,
    stroke: cor,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    strokeDasharray: dash ?? len,
    strokeDashoffset: dash ? 0 : len * (1 - Math.min(1, p)),
  };
  return (
    <g opacity={opacity}>
      {halo && <path {...comum} strokeWidth={w * 3.4} opacity={0.18} />}
      <path {...comum} strokeWidth={w} />
    </g>
  );
};

export const Filete: React.FC<{ nos: Pt[]; p?: number; cor?: string; opacity?: number }> = ({
  nos,
  p = 1,
  cor = KIN.gold,
  opacity = 1,
}) => {
  if (p <= 0 || opacity <= 0.004) return null;
  const inv = [...nos].reverse();
  const len = compDoFio(inv);

  const d = pathDoFio(inv);
  const dash = { strokeDasharray: `${len * 0.22} ${len}`, strokeDashoffset: len * 0.22 - len * 1.22 * Math.min(1, p) } as const;
  return (
    <g opacity={opacity} fill="none" stroke={cor} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} strokeWidth={FIO.stroke * 6} opacity={0.3} {...dash} />
      <path d={d} strokeWidth={FIO.stroke * 1.8} {...dash} />
    </g>
  );
};

export type EstadoNo = "apagado" | "aceso" | "tinta" | "cheio" | "falha";

export const COR_NO: Record<EstadoNo, string> = {
  apagado: KIN.gold,
  aceso: KIN.gold,
  tinta: KIN.gold,
  cheio: KIN.gold,
  falha: KIN.red,
};

export const NoBalao: React.FC<{
  x: number;
  y: number;
  estado: EstadoNo;

  tinta?: number;

  t?: number;
  r?: number;
  cor?: string;
  opacity?: number;

  brilho?: number;
}> = ({ x, y, estado, tinta = 0, t = 1, r = FIO.noR, cor, opacity = 1, brilho = 0 }) => {
  if (t <= 0 || opacity <= 0.004) return null;
  const c = cor ?? COR_NO[estado];
  const s = interpolate(t, [0, 0.62, 1], [0.4, 1.16, 1], { ...clamp, easing: SNAP });
  const op = opacity * (estado === "apagado" ? 0.3 : 1);
  const nivel = Math.max(0, Math.min(1, estado === "cheio" ? 1 : estado === "tinta" ? tinta : 0));

  const cid = `fio-t-${Math.round(x)}-${Math.round(y)}`;
  return (
    <g opacity={op} transform={`translate(${x} ${y}) scale(${s})`}>
      {brilho > 0.01 && <circle r={r * 2.1} fill={c} opacity={0.16 * brilho} />}
      <circle r={r * 1.9} fill={c} opacity={0.1} />
      {nivel > 0.01 && (
        <>
          <defs>
            <clipPath id={cid}>
              <rect x={-r} y={r - 2 * r * nivel} width={2 * r} height={2 * r * nivel} />
            </clipPath>
          </defs>
          <circle r={r - 0.6} fill={c} clipPath={`url(#${cid})`} />
        </>
      )}
      <circle r={r} fill="none" stroke={c} strokeWidth={FIO.stroke} />
    </g>
  );
};

export type FaseVao = "buraco" | "medido" | "contado" | "assunto";

export const Vao: React.FC<{
  x1: number;
  x2: number;
  y: number;

  h?: number;
  fase: FaseVao;

  formiga?: number;

  t?: number;
  opacity?: number;
}> = ({ x1, x2, y, h = 34, fase, formiga = 0, t = 1, opacity = 1 }) => {
  if (t <= 0 || opacity <= 0.004) return null;
  const w = (x2 - x1) * Math.min(1, t);
  const fill = fase === "assunto" ? 0.1 : 0;
  return (
    <g opacity={opacity}>
      <rect x={x1} y={y - h} width={w} height={h * 2} fill={KIN.bg} opacity={0.9} />
      {fill > 0 && <rect x={x1} y={y - h} width={w} height={h * 2} fill={KIN.gold} opacity={fill} />}
      {fase !== "buraco" && (
        <rect
          x={x1}
          y={y - h}
          width={w}
          height={h * 2}
          fill="none"
          stroke={KIN.cyan}
          strokeWidth={1.6}
          strokeDasharray="6 4"
          strokeDashoffset={-formiga * 10}
          opacity={0.85}
        />
      )}
      {[x1, x2].map((cx, i) => (
        <path
          key={i}
          d={`M ${cx + (i ? -8 : 8)} ${y - h} L ${cx} ${y - h} L ${cx} ${y + h} L ${cx + (i ? -8 : 8)} ${y + h}`}
          fill="none"
          stroke={KIN.gold}
          strokeWidth={FIO.stroke}
          strokeLinecap="round"
        />
      ))}
    </g>
  );
};

export const MarcasDoVao: React.FC<{
  xs: readonly number[];
  y: number;
  h?: number;
  ts: readonly number[];
  cor?: string;
  respiro?: number;
  opacity?: number;
}> = ({ xs, y, h = FIO.banda.marcaH, ts, cor = KIN.cyan, respiro = 1, opacity = 1 }) => (
  <g opacity={opacity}>
    {xs.map((x, i) => {
      const t = Math.max(0, Math.min(1, ts[i] ?? 0));
      if (t <= 0.01) return null;
      const dy = interpolate(t, [0, 0.7, 1], [3, -2, 0], { ...clamp, easing: SNAP });
      return (
        <line
          key={i}
          x1={x}
          y1={y - h / 2 + dy}
          x2={x}
          y2={y + h / 2 + dy}
          stroke={cor}
          strokeWidth={2}
          strokeLinecap="round"
          opacity={t * (0.8 + 0.2 * respiro)}
        />
      );
    })}
  </g>
);

export const ParedeDoTempo: React.FC<{
  x?: number;
  y0?: number;
  y1?: number;

  p: number;

  respiro?: number;
  cor?: string;
  opacity?: number;
}> = ({ x = FIO.parede.x, y0 = FIO.parede.y0, y1 = FIO.parede.y1, p, respiro = 0, cor = KIN.gold, opacity = 1 }) => {
  if (p <= 0.01 || opacity <= 0.004) return null;
  const k = interpolate(p, [0, 0.7, 1], [0, 1.1, 1], { ...clamp, easing: SNAP });
  const topo = y0 + (y1 - y0) * k;
  return (
    <g opacity={opacity}>
      <line x1={x} y1={y0} x2={x} y2={topo} stroke={cor} strokeWidth={FIO.parede.w * 3.2} opacity={0.16 + 0.1 * respiro} strokeLinecap="round" />
      <line x1={x} y1={y0} x2={x} y2={topo} stroke={cor} strokeWidth={FIO.parede.w} strokeLinecap="round" />
    </g>
  );
};

export type EstadoBalao = "fantasma" | "aceso" | "solido";

export const BalaoFala: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  estado: EstadoBalao;
  cor?: string;

  t?: number;
  opacity?: number;

  caudaX?: number;
}> = ({ x, y, w, h, estado, cor = KIN.cyan, t = 1, opacity = 1, caudaX }) => {
  if (t <= 0 || opacity <= 0.004) return null;
  const s = interpolate(t, [0, 0.65, 1], [0.6, 1.12, 1], { ...clamp, easing: SNAP });
  const op = opacity * (estado === "fantasma" ? 0.25 : 1);
  const cx = caudaX ?? x + 22;
  return (
    <g opacity={op} transform={`translate(${x + w / 2} ${y + h / 2}) scale(${s}) translate(${-x - w / 2} ${-y - h / 2})`}>
      {estado === "solido" && <rect x={x} y={y} width={w} height={h} rx={7} fill={cor} opacity={0.42} />}
      <rect x={x} y={y} width={w} height={h} rx={7} fill="none" stroke={cor} strokeWidth={FIO.stroke} />
      <path
        d={`M ${cx} ${y + h} L ${cx + 12} ${y + h} L ${cx + 3} ${y + h + 11} Z`}
        fill={estado === "solido" ? cor : "none"}
        fillOpacity={0.42}
        stroke={cor}
        strokeWidth={FIO.stroke}
        strokeLinejoin="round"
      />
    </g>
  );
};

export const ChipCliente: React.FC<{
  x?: number; y?: number; w?: number; h?: number; cor?: string; opacity?: number;
}> = ({ x = FIO.banda.chip.x, y = FIO.banda.chip.y, w = FIO.banda.chip.w, h = FIO.banda.chip.h, cor = KIN.cyan, opacity = 1 }) =>
  opacity <= 0.004 ? null : (
    <g opacity={opacity}>
      <rect x={x} y={y} width={w} height={h} rx={6} fill={cor} opacity={0.18} />
      <rect x={x} y={y} width={w} height={h} rx={6} fill="none" stroke={cor} strokeWidth={FIO.stroke} />
    </g>
  );

export const Toco: React.FC<{
  x?: number; y?: number; w?: number; h?: number;
  aceso?: number;
  cor?: string;
  corAceso?: string;
  t?: number;
  opacity?: number;
}> = ({
  x = FIO.banda.toco.x, y = FIO.banda.toco.y, w = FIO.banda.toco.w, h = FIO.banda.toco.h,
  aceso = 0, cor = KIN.gold, corAceso = KIN.green, t = 1, opacity = 1,
}) => {
  if (t <= 0 || opacity <= 0.004) return null;
  const ch = 16;
  const gap = (h - 3 * ch) / 2;
  return (
    <g opacity={opacity}>
      {[0, 1, 2].map((i) => {

        const cy = y + h - ch - i * (ch + gap);
        const nasc = Math.max(0, Math.min(1, t * 3 - i * 0.5));
        if (nasc <= 0.01) return null;
        const lit = Math.max(0, Math.min(1, aceso * 3 - i));
        return (
          <g key={i} opacity={nasc}>
            {lit > 0.01 && <rect x={x} y={cy} width={w} height={ch} rx={4} fill={corAceso} opacity={0.4 * lit} />}
            <rect x={x} y={cy} width={w} height={ch} rx={4} fill="none" stroke={lit > 0.5 ? corAceso : cor} strokeWidth={FIO.stroke} />
          </g>
        );
      })}
    </g>
  );
};

export function verificaFioDoAssunto(): string[] {
  const e: string[] = [];
  const ilha = nosDaIlha();
  if (ilha.length !== 5) e.push("o fio tem que ter 5 nos");
  const ys = ilha.map((n) => n.y);
  if (Math.min(...ys) < 58 - 0.01 || Math.max(...ys) > 118 + 0.01) e.push("nos fora da faixa y 58-118 (u3-03)");
  const xs = ilha.map((n) => n.x);
  const dx = xs.slice(1).map((x, i) => x - (xs[i] as number));
  if (Math.max(...dx) - Math.min(...dx) < 20) e.push("espacamento REGULAR: o fio virou trilho (u3-01 ja e trilho)");

  for (const n of ilha) {
    if (n.x < 30 - 0.01 || n.x > 590 + 0.01 || n.y < 40 || n.y > 140)
      e.push(`centro do no (${n.x.toFixed(0)},${n.y.toFixed(0)}) fora de x30-590 y40-140 (u3-03)`);
    if (n.x - FIO.noR < 0 || n.x + FIO.noR > 620 || n.y - FIO.noR < 0 || n.y + FIO.noR > 170)
      e.push(`no vazando a zona 620x170`);
  }
  const pecas04 = [FIO.parede.x, FIO.nova.x0, FIO.nova.x2, FIO.passado.x1, FIO.passado.x2];
  if (Math.min(...pecas04) < 24 || Math.max(...pecas04) > 560)
    e.push("peca de u3-04 fora de x24-560");
  const b = FIO.banda;
  if (b.marcasX.some((x) => x <= b.vao.x1 || x >= b.vao.x2)) e.push("marca fora do vao (u3-06)");
  const cai = [b.balao.y, b.toco.y + b.toco.h, b.fioY];
  if (Math.min(...cai) < 15 || Math.max(...cai) > 155) e.push("banda fora de y15-155 (u3-06)");
  if (FIO.full.rotulo.corpo < 28) e.push("rotulo abaixo do piso de leitura (28px)");
  if (FIO.parede.x <= FIO.passado.x2 - 40) e.push("a parede do tempo nao separa passado de presente (u3-04)");
  return e;
}


import React from "react";
import { interpolate } from "remotion";
import { z } from "zod";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, GlowDefs, KIN, PISO, SNAP, SUCK, useImpact, Flash } from "./fx";

export type PontoBC = { x: number; y: number };

export const GEO_BC = {
  w: 300,
  h: 376,

  campo: { x: 14, y: 10, w: 272, h: 72, r: 14 },

  avatar: { cx: 45, cy: 46, r: 19 },

  cursorX: 78,

  transito: { y0: 104, y1: 274, cy: 189 },

  chassi: { y0: 284, y1: 376 },

  balao: { w: 132, h: 84, r: 18, rabo: { w: 26, h: 22, dx: -34 } },

  peca: { w: 96, h: 74, chanfro: 13 },

  sw: 2.6,
} as const;

export const escalaIlha = (w: number, h: number) =>
  Math.min(w / GEO_BC.w, h / GEO_BC.h);

export const campoCentro = (): PontoBC => ({
  x: GEO_BC.campo.x + GEO_BC.campo.w / 2,
  y: GEO_BC.campo.y + GEO_BC.campo.h / 2,
});

export const bocaDoCampo = (): PontoBC => ({
  x: GEO_BC.campo.x + GEO_BC.campo.w * 0.62,
  y: GEO_BC.campo.y + GEO_BC.campo.h,
});

export const transitoCentro = (): PontoBC => ({ x: GEO_BC.w / 2, y: GEO_BC.transito.cy });

export type EstadoPedido = "pedido" | "elogio" | "peca" | "pousado";

export const COR_ESTADO: Record<EstadoPedido, string> = {
  pedido: KIN.cyan,
  elogio: KIN.gold,
  peca: KIN.gold,
  pousado: KIN.green,
};

const hx = (c: string, i: number) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const misturaCor = (a: string, b: string, t: number) => {
  const u = Math.max(0, Math.min(1, t));
  const p = (i: number) => Math.round(lerp(hx(a, i), hx(b, i), u)).toString(16).padStart(2, "0");
  return `#${p(0)}${p(1)}${p(2)}`;
};

export type FormaPedido = {
  w: number;
  h: number;

  k: number;

  round: number;
  cor: string;

  rabo: number;

  traco: number;

  sulco: number;
};

export const corDoMorph = (e: number, de: string, para: string) => {
  const u = Math.max(0, Math.min(1, (e - 0.5) / 0.35));
  const q = u * u * (3 - 2 * u);
  return q < 0.5 ? misturaCor(de, KIN.paper, q * 2) : misturaCor(KIN.paper, para, (q - 0.5) * 2);
};

export function pedidoViraPeca(
  t: number,
  o: { de?: string; para?: string } = {},
): FormaPedido {
  const m = Math.max(0, Math.min(1, t));
  const e = m * m * (3 - 2 * m);
  return {
    w: lerp(GEO_BC.balao.w, GEO_BC.peca.w, e),
    h: lerp(GEO_BC.balao.h, GEO_BC.peca.h, e),
    k: lerp(GEO_BC.balao.r, GEO_BC.peca.chanfro, e),
    round: 1 - e,
    cor: corDoMorph(e, o.de ?? KIN.cyan, o.para ?? KIN.gold),
    rabo: 1 - Math.min(1, e * 1.7),
    traco: 1 - Math.min(1, e * 2.1),
    sulco: Math.max(0, (e - 0.45) / 0.55),
  };
}

export const contornoPedido = (w: number, h: number, k: number, round: number) => {
  const X = w / 2;
  const Y = h / 2;
  const c = Math.min(k, X * 0.9, Y * 0.9);
  const canto = (vx: number, vy: number, ix: number, iy: number, ox: number, oy: number) => {
    const qx = lerp((ix + ox) / 2, vx, round);
    const qy = lerp((iy + oy) / 2, vy, round);
    return `L ${ix} ${iy} Q ${qx} ${qy} ${ox} ${oy}`;
  };
  return [
    `M ${-X + c} ${-Y}`,
    canto(X, -Y, X - c, -Y, X, -Y + c),
    canto(X, Y, X, Y - c, X - c, Y),
    canto(-X, Y, -X + c, Y, -X, Y - c),
    canto(-X, -Y, -X, -Y + c, -X + c, -Y),
    "Z",
  ].join(" ");
};

export type PoseVoo = { x: number; y: number; blur: number; prog: number; escala: number };

export function balaoVoo(
  frame: number,
  o: {
    de: PontoBC;
    para: PontoBC;
    inicioF: number;
    durF: number;

    arco?: number;

    overshoot?: number;
    blurMax?: number;
  },
): PoseVoo {
  const arco = o.arco ?? 0;
  const over = o.overshoot ?? 0.05;
  const f = frame - o.inicioF;

  const chega = o.durF;
  const p =
    f <= chega
      ? interpolate(f, [0, chega], [0, 1 + over], { ...clamp, easing: SUCK })
      : interpolate(f, [chega, chega + 2], [1 + over, 1], { ...clamp, easing: SNAP });
  const pos = (u: number) => {
    const dx = o.para.x - o.de.x;
    const dy = o.para.y - o.de.y;
    const n = Math.hypot(dx, dy) || 1;
    const bump = Math.sin(Math.max(0, Math.min(1, u)) * Math.PI) * arco;
    return { x: o.de.x + dx * u + (-dy / n) * bump, y: o.de.y + dy * u + (dx / n) * bump };
  };
  const a = pos(p);
  const b = pos(
    f <= chega
      ? interpolate(f - 1, [0, chega], [0, 1 + over], { ...clamp, easing: SUCK })
      : p,
  );

  const vel = Math.hypot(a.x - b.x, a.y - b.y);

  const pousa = interpolate(p, [0.85, 1], [1, 0], clamp);
  return {
    x: a.x,
    y: a.y,
    blur: Math.min(o.blurMax ?? 9, vel * 0.55) * pousa,
    prog: p,

    escala: interpolate(f, [0, Math.max(4, chega * 0.3)], [0.6, 1], { ...clamp, easing: SUCK }),
  };
}

export const Balao: React.FC<{
  x: number;
  y: number;

  morph?: number;
  forma?: FormaPedido;
  estado?: EstadoPedido;
  escala?: number;
  op?: number;
  sw?: number;

  nascer?: number;

  matte?: number;

  brilho?: number;

  ponto?: boolean;
  blur?: number;
  cor?: string;
}> = ({
  x, y, morph = 0, forma, estado = "pedido", escala = 1, op = 1, sw = GEO_BC.sw,
  nascer = 1, matte = 0.9, brilho = 1, ponto = false, blur = 0, cor,
}) => {
  const f =
    forma ??
    pedidoViraPeca(morph, {
      de: COR_ESTADO.pedido,
      para: estado === "pousado" ? COR_ESTADO.pousado : COR_ESTADO.peca,
    });
  const c = cor ?? (estado === "elogio" ? COR_ESTADO.elogio : f.cor);
  const nas = Math.max(0, Math.min(1, nascer));
  const s = escala * lerp(0.6, 1, nas);
  const o = op * nas;
  if (o <= 0.01) return null;
  const d = contornoPedido(f.w, f.h, f.k, f.round);
  const rb = GEO_BC.balao.rabo;
  const traco = (i: number) => {
    const ws = [0.62, 0.78, 0.44][i] ?? 0.6;
    return (
      <line
        key={i}
        x1={-f.w * 0.31}
        y1={-14 + i * 14}
        x2={-f.w * 0.31 + f.w * 0.62 * ws}
        y2={-14 + i * 14}
        stroke={c}
        strokeOpacity={0.72 * f.traco}
        strokeWidth={sw * 1.5}
        strokeLinecap="round"
      />
    );
  };
  return (
    <g
      transform={`translate(${x},${y}) scale(${s})`}
      opacity={o}
      style={blur > 0.15 ? { filter: `blur(${blur}px)` } : undefined}
    >
      <path d={d} fill={KIN.bg} fillOpacity={matte} />
      <path d={d} fill="none" stroke={c} strokeOpacity={0.16 * brilho} strokeWidth={sw * 4.2} />
      <path d={d} fill={c} fillOpacity={0.06} stroke={c} strokeWidth={sw} strokeLinejoin="round" />
      {f.rabo > 0.02 ? (
        <g transform={`translate(${rb.dx},${f.h / 2}) scale(1,${f.rabo})`} opacity={f.rabo}>
          <path
            d={`M 0 0 L ${rb.w} 0 L ${rb.w * 0.34} ${rb.h} Z`}
            fill={KIN.bg}
            fillOpacity={matte}
            stroke={c}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        </g>
      ) : null}
      {f.traco > 0.02 ? [0, 1, 2].map(traco) : null}
      {f.sulco > 0.02 ? (
        <g opacity={f.sulco}>
          <rect x={-f.w * 0.26} y={-9} width={f.w * 0.52} height={5} rx={2} fill={c} fillOpacity={0.9} />
          <rect x={-f.w * 0.26} y={5} width={f.w * 0.3} height={5} rx={2} fill={c} fillOpacity={0.55} />
        </g>
      ) : null}
      {ponto ? <circle cx={0} cy={0} r={sw * 2.6} fill={c} /> : null}
    </g>
  );
};

export const Campo: React.FC<{
  draw?: number;
  cursor?: number;
  cor?: string;
  op?: number;
  sw?: number;
  matte?: number;
  brilho?: number;
}> = ({ draw = 1, cursor = 0, cor = KIN.gold, op = 1, sw = GEO_BC.sw, matte = 0.9, brilho = 1 }) => {
  const g = GEO_BC.campo;
  const a = GEO_BC.avatar;
  const dr = Math.max(0, Math.min(1, draw));
  if (op <= 0.01 || dr <= 0.01) return null;
  const dash = { pathLength: 1, strokeDasharray: `${dr} 1` } as const;
  return (
    <g opacity={op}>
      <rect x={g.x} y={g.y} width={g.w} height={g.h} rx={g.r} fill={KIN.bg} fillOpacity={matte * dr} />
      <rect
        x={g.x} y={g.y} width={g.w} height={g.h} rx={g.r}
        fill="none" stroke={cor} strokeOpacity={0.16 * brilho} strokeWidth={sw * 4} {...dash}
      />
      <rect
        x={g.x} y={g.y} width={g.w} height={g.h} rx={g.r}
        fill="none" stroke={cor} strokeWidth={sw} {...dash}
      />
      <circle cx={a.cx} cy={a.cy} r={a.r} fill="none" stroke={cor} strokeWidth={sw} {...dash} />
      <circle cx={a.cx} cy={a.cy - 4} r={a.r * 0.34} fill={cor} fillOpacity={0.55 * dr} />
      <path
        d={`M ${a.cx - a.r * 0.62} ${a.cy + a.r * 0.72} a ${a.r * 0.62} ${a.r * 0.55} 0 0 1 ${a.r * 1.24} 0`}
        fill="none" stroke={cor} strokeWidth={sw} strokeOpacity={0.55 * dr}
      />
      {cursor > 0.01 ? (
        <rect
          x={GEO_BC.cursorX} y={g.y + 22} width={sw * 1.2} height={g.h - 44}
          fill={cor} opacity={cursor * dr}
        />
      ) : null}
    </g>
  );
};

export const Vaga: React.FC<{
  x: number;
  y: number;
  escala?: number;
  cor?: string;
  op?: number;
  sw?: number;

  pulso?: number;
}> = ({ x, y, escala = 1, cor = KIN.cyan, op = 1, sw = GEO_BC.sw, pulso = 0 }) => {
  if (op <= 0.01) return null;
  const p = GEO_BC.peca;
  const d = contornoPedido(p.w, p.h, p.chanfro, 0);
  return (
    <g transform={`translate(${x},${y}) scale(${escala * (1 + pulso * 0.05)})`} opacity={op}>
      <path d={d} fill={cor} fillOpacity={0.04 + pulso * 0.08} />
      <path
        d={d} fill="none" stroke={cor} strokeOpacity={0.2 + pulso * 0.5}
        strokeWidth={sw * 3.4} strokeDasharray="14 12"
      />
      <path
        d={d} fill="none" stroke={cor} strokeOpacity={0.6 + pulso * 0.4}
        strokeWidth={sw} strokeDasharray="14 12"
      />
    </g>
  );
};

export const Evapora: React.FC<{
  x: number;
  y: number;
  frame: number;
  startF: number;
  cor?: string;
  escala?: number;
  n?: number;
  durF?: number;
}> = ({ x, y, frame, startF, cor = KIN.gold, escala = 1, n = 12, durF = 10 }) => {
  const f = frame - startF;
  if (f < 0 || f > durF + 6) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${escala})`}>
      {Array.from({ length: n }, (_, i) => {
        const u = i / n;
        const t = interpolate(f - (i % 4) * 1.5, [0, durF], [0, 1], clamp);
        if (t <= 0 || t >= 1) return null;
        const sx = (u - 0.5) * GEO_BC.balao.w * 0.9 + Math.sin(i * 2.3) * 8;
        return (
          <circle
            key={i}
            cx={sx * (1 + t * 0.5)}
            cy={-t * 78 - u * 10}
            r={interpolate(t, [0, 1], [4.2, 1.2])}
            fill={cor}
            opacity={interpolate(t, [0, 0.25, 1], [0, 0.95, 0], clamp)}
          />
        );
      })}
    </g>
  );
};

export const balaoComentarioSchema = z.object({
  durF: z.number().default(90),
  impactFrame: z.number().default(52),
});
export const balaoComentarioDefaults = balaoComentarioSchema.parse({});

const rot = (t: string, x: number, y: number) => (
  <div
    key={t + x}
    style={{
      position: "absolute", left: x, top: y, color: KIN.ink, fontSize: PISO,
      fontFamily: "Inter, system-ui, sans-serif", fontWeight: 600, letterSpacing: 0.5,
    }}
  >
    {t}
  </div>
);

export const ProvaBalaoComentario: React.FC<z.infer<typeof balaoComentarioSchema>> = ({
  impactFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 3.4 });

  const drawCampo = interpolate(frame, [0, 14], [0, 1], clamp);
  const cursor = frame % 24 < 13 ? 1 : 0.1;

  const estagios = [0, 0.2, 0.4, 0.6, 0.8, 1];

  const voo = balaoVoo(frame, {
    de: { x: 0, y: 0 },
    para: { x: 220, y: 240 },
    inicioF: impactFrame - 22,
    durF: 22,
    arco: 60,
  });
  const morphVoo = interpolate(frame, [impactFrame - 15, impactFrame - 4], [0, 1], clamp);

  const subida = interpolate(frame, [28, 46], [0, -110], { ...clamp, easing: SUCK });
  const opElogio = interpolate(frame, [44, 50], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)` }}
      >
        <defs>
          <GlowDefs id="bc-glow" />
        </defs>

        <g transform="translate(120,110) scale(1.6)">
          <Campo draw={drawCampo} cursor={cursor} />
        </g>
        {[0, 1, 2].map((i) => (
          <Balao
            key={i}
            x={640 + i * 120}
            y={172}
            escala={0.72}
            nascer={interpolate(frame, [6 + i * 4, 18 + i * 4], [0, 1], clamp)}
            ponto
          />
        ))}
        <Vaga
          x={1000}
          y={172}
          escala={0.72}
          pulso={interpolate(frame % 30, [0, 8, 20], [0, 1, 0], clamp)}
        />

        {estagios.map((m, i) => (
          <Balao
            key={m}
            x={230 + i * 240}
            y={470}
            morph={m}
            escala={1.15}
            nascer={interpolate(frame, [10 + i * 4, 24 + i * 4], [0, 1], clamp)}
          />
        ))}

        <Balao x={230} y={800} escala={1.2} nascer={interpolate(frame, [14, 28], [0, 1], clamp)} />
        <g transform={`translate(0,${subida})`} opacity={opElogio}>
          <Balao x={560} y={800} escala={1.2} estado="elogio" nascer={interpolate(frame, [18, 32], [0, 1], clamp)} />
        </g>
        <Evapora x={560} y={800 + subida} frame={frame} startF={44} />
        <Balao x={880} y={800} morph={1} escala={1.2} nascer={interpolate(frame, [22, 36], [0, 1], clamp)} />
        <Vaga x={1200} y={800} escala={1.3} cor={KIN.green} op={0.7} />
        <Balao
          x={1200}
          y={800}
          morph={1}
          estado="pousado"
          escala={1 + imp.pulse}
          nascer={interpolate(frame, [26, 40], [0, 1], clamp)}
        />

        <g transform="translate(1620,830)">
          <Vaga x={0} y={0} pulso={frame < impactFrame ? 0.4 : 0} />
          <Balao
            x={voo.x - 220}
            y={voo.y - 240}
            morph={morphVoo}
            escala={voo.escala * 0.95}
            blur={voo.blur}
            nascer={interpolate(frame, [impactFrame - 22, impactFrame - 14], [0, 1], clamp)}
          />
        </g>
      </svg>

      {rot("campo + fila 3+1", 120, 250)}
      {rot("morph 0 → 1", 120, 560)}
      {rot("pedido", 172, 900)}
      {rot("elogio", 500, 900)}
      {rot("peca", 830, 900)}
      {rot("pousado", 1130, 900)}
      {rot("voo + encaixe", 1440, 920)}
      <Flash opacity={imp.flash * 0.7} color={KIN.green} at="72% 52%" />
    </AbsoluteFill>
  );
};


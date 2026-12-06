import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, PISO, SNAP, SUCK, useImpact, Flash } from "./fx";

export const MORTO = "#6B7280";

export const DONO = { humano: KIN.gold, ia: KIN.cyan } as const;
export type Dono = keyof typeof DONO;

export type Estado = "chega" | "vazio" | "acesa" | "abre" | "fechada" | "silêncio" | "morto";
export const ESTADOS: Estado[] = ["chega", "vazio", "acesa", "abre", "fechada", "silêncio", "morto"];

export type Pintura = {
  cor: string;

  fill: number;
  op: number;
  dash?: string;

  glow: boolean;

  respira: boolean;
};

export function pinta(estado: Estado, dono: Dono = "humano"): Pintura {
  const c = DONO[dono];
  const g = dono === "ia";
  switch (estado) {

    case "chega":
      return { cor: c, fill: 0, op: 1, glow: g, respira: true };

    case "vazio":
      return { cor: MORTO, fill: 0, op: 0.7, dash: "4 4", glow: false, respira: false };
    case "acesa":
      return { cor: c, fill: 0.14, op: 1, glow: g, respira: true };

    case "abre":
      return { cor: c, fill: 0.06, op: 1, glow: g, respira: true };
    case "fechada":
      return { cor: c, fill: 0.1, op: 1, glow: false, respira: false };

    case "silêncio":
      return { cor: c, fill: 0, op: 0.55, glow: false, respira: false };
    case "morto":
      return { cor: MORTO, fill: 0, op: 0.5, glow: false, respira: false };
  }
}

export const POSE_ILHA = "ilha";
export const POSE_FULL = "full";
export type Pose = typeof POSE_ILHA | typeof POSE_FULL;
export const swDaPose = (pose: Pose, base = 3) => (pose === POSE_FULL ? +(base * 1.6).toFixed(2) : base);

export const GEO = {

  avatar: { vb: 24, cabecaCy: 6.8, cabecaR: 3.4, ombroY: 21.4, ombroR: 7.2, peso: 1.7, swMin: 1.5, swMax: 5.5 },

  no: { r: 18, bracos: 6, bracoLen: 0.95, swBase: 2.6 },

  lane: { sw: 3, bolhaR: 7, fendaFrac: 0.1, fendaU: 0.62 },

  grade: { passoX: 33, passoY: 27, tam: 22 },
} as const;

export type Celula = { i: number; col: number; row: number; x: number; y: number };

export const gradeAvatares = (
  cols: number,
  rows: number,
  x0: number,
  y0: number,
  passoX: number = GEO.grade.passoX,
  passoY: number = GEO.grade.passoY,
): Celula[] =>
  Array.from({ length: cols * rows }, (_, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    return { i, col, row, x: x0 + col * passoX, y: y0 + row * passoY };
  });

export const leque = (
  n: number,
  cx: number,
  cy: number,
  r: number,
  arco: number = Math.PI * 2,
  off: number = -Math.PI / 2,
) =>
  Array.from({ length: n }, (_, i) => {
    const a = off + (n <= 1 ? 0 : (i / (arco >= Math.PI * 1.99 ? n : n - 1)) * arco);
    return { i, a, x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
  });

export type LaneGeo = { x1: number; y1: number; x2: number; y2: number };

export const pontoNaLane = (l: LaneGeo, u: number) => ({
  x: l.x1 + (l.x2 - l.x1) * u,
  y: l.y1 + (l.y2 - l.y1) * u,
});

export const nasce = (frame: number, delay: number, dur = 6) =>
  interpolate(frame - delay, [0, dur], [0, 1], clamp);

export const Avatar: React.FC<{
  x: number;
  y: number;

  tam?: number;
  estado?: Estado;
  dono?: Dono;

  t?: number;
  anel?: number;

  respiro?: number;
  op?: number;

  sw?: number;
  filtro?: string;
}> = ({ x, y, tam = 64, estado = "acesa", dono = "humano", t = 1, anel = 0, respiro = 0, op = 1, sw, filtro }) => {
  if (t <= 0.004 || op <= 0.004) return null;
  const p = pinta(estado, dono);
  const s = tam / GEO.avatar.vb;
  const traco = sw ?? Math.min(GEO.avatar.swMax, Math.max(GEO.avatar.swMin, GEO.avatar.peso * s));
  const esc = interpolate(t, [0, 0.62, 1], [0.6, 1.06, 1], { ...clamp, easing: SNAP });
  const resp = p.respira ? 1 + 0.018 * Math.sin(respiro * Math.PI * 2) : 1;
  const { cabecaCy, cabecaR, ombroY, ombroR, vb } = GEO.avatar;
  const corpo = `M ${12 - ombroR} ${ombroY} v -2.2 a ${ombroR} ${ombroR} 0 0 1 ${ombroR * 2} 0 v 2.2`;
  return (
    <g
      opacity={op * p.op * Math.min(1, t * 1.6)}
      transform={`translate(${x} ${y}) scale(${esc * resp * s}) translate(${-vb / 2} ${-vb / 2})`}
    >
      {p.glow && (
        <g fill="none" stroke={p.cor} strokeWidth={GEO.avatar.peso * 3.4} opacity={0.18} strokeLinecap="round">
          <circle cx={12} cy={cabecaCy} r={cabecaR} />
          <path d={corpo} />
        </g>
      )}
      {p.fill > 0.004 && (
        <g fill={p.cor} fillOpacity={p.fill} stroke="none">
          <circle cx={12} cy={cabecaCy} r={cabecaR} />
          <path d={`${corpo} L ${12 - ombroR} ${ombroY} Z`} />
        </g>
      )}
      <g
        fill="none"
        stroke={p.cor}
        strokeWidth={traco / s}
        strokeDasharray={p.dash}
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={filtro}
      >
        <circle cx={12} cy={cabecaCy} r={cabecaR} />
        <path d={corpo} />
      </g>
      {anel > 0.01 && (
        <ellipse
          cx={12}
          cy={ombroY + 2.2}
          rx={interpolate(anel, [0, 0.6, 1], [ombroR * 1.35, ombroR * 0.64, ombroR * 0.74], { ...clamp, easing: SNAP })}
          ry={interpolate(anel, [0, 1], [0.4, 1.25], clamp)}
          fill="none"
          stroke={p.cor}
          strokeWidth={traco / s}
          opacity={Math.min(1, anel * 1.5)}
        />
      )}
    </g>
  );
};

export const NoIa: React.FC<{
  x: number;
  y: number;
  r?: number;
  estado?: Estado;
  t?: number;
  bracos?: number;
  bracoT?: number;

  pulso?: number;
  respiro?: number;
  arco?: number;
  off?: number;
  op?: number;
  sw?: number;
  filtro?: string;
}> = ({
  x,
  y,
  r = GEO.no.r,
  estado = "acesa",
  t = 1,
  bracos = GEO.no.bracos,
  bracoT = 0,
  pulso = 0,
  respiro = 0,
  arco = Math.PI * 1.25,
  off = -Math.PI * 0.62,
  op = 1,
  sw,
  filtro,
}) => {
  if (t <= 0.004 || op <= 0.004) return null;
  const p = pinta(estado, "ia");
  const traco = sw ?? GEO.no.swBase * (r / GEO.no.r);
  const esc = interpolate(t, [0, 0.62, 1], [0.6, 1.08, 1], { ...clamp, easing: SNAP }) * (1 + pulso);
  const resp = p.respira ? 1 + 0.022 * Math.sin(respiro * Math.PI * 2) : 1;
  const rr = r * esc * resp;
  const pontas = leque(bracos, 0, 0, rr * (1 + GEO.no.bracoLen * bracoT), arco, off);
  const base = leque(bracos, 0, 0, rr * 1.04, arco, off);
  return (
    <g opacity={op * p.op * Math.min(1, t * 1.6)} transform={`translate(${x} ${y})`}>
      {p.glow && <circle r={rr} fill="none" stroke={p.cor} strokeWidth={traco * 3.6} opacity={0.16} />}
      {p.fill > 0.004 && <circle r={rr} fill={p.cor} fillOpacity={p.fill} stroke="none" />}
      {bracoT > 0.01 && (
        <g fill="none" stroke={p.cor} strokeWidth={traco * 0.72} strokeLinecap="round" opacity={0.9}>
          {pontas.map((pt, i) => (
            <path key={i} d={`M ${base[i].x.toFixed(2)} ${base[i].y.toFixed(2)} L ${pt.x.toFixed(2)} ${pt.y.toFixed(2)}`} />
          ))}
        </g>
      )}
      <circle
        r={rr}
        fill="none"
        stroke={p.cor}
        strokeWidth={traco}
        strokeDasharray={p.dash}
        filter={filtro}
      />
      <circle r={Math.max(1.6, rr * 0.14)} fill={p.cor} opacity={p.op} />
    </g>
  );
};

export const Bolha: React.FC<{
  x: number;
  y: number;
  r?: number;
  cor?: string;
  op?: number;
  parada?: boolean;
  filtro?: string;
}> = ({ x, y, r = GEO.lane.bolhaR, cor = KIN.cyan, op = 1, parada = false, filtro }) => {
  if (op <= 0.004) return null;
  const c = parada ? MORTO : cor;
  return (
    <g opacity={op} transform={`translate(${x} ${y})`}>
      {!parada && <circle r={r * 2.1} fill={c} opacity={0.16} />}
      <circle r={r} fill={c} filter={filtro} />
    </g>
  );
};

export const Lane: React.FC<
  LaneGeo & {
    estado?: Estado;
    t?: number;

    fenda?: number;

    fendaU?: number;
    op?: number;
    sw?: number;
    filtro?: string;
  }
> = ({
  x1,
  y1,
  x2,
  y2,
  estado = "acesa",
  t = 1,
  fenda = 0,
  fendaU = GEO.lane.fendaU,
  op = 1,
  sw = GEO.lane.sw,
  filtro,
}) => {
  if (t <= 0.004 || op <= 0.004) return null;
  const p = pinta(estado, "ia");
  const l: LaneGeo = { x1, y1, x2, y2 };

  const fim = pontoNaLane(l, interpolate(t, [0, 1], [0.02, 1], { ...clamp, easing: SUCK }));
  const meia = (GEO.lane.fendaFrac * fenda) / 2;
  const a = pontoNaLane(l, Math.max(0, fendaU - meia));
  const b = pontoNaLane(l, Math.min(1, fendaU + meia));
  const aberto = fenda > 0.02;
  const traco = (d: string, k: string, extra?: Partial<React.SVGProps<SVGPathElement>>) => (
    <path key={k} d={d} {...extra} />
  );
  const segs = aberto
    ? [
        traco(`M ${x1} ${y1} L ${a.x.toFixed(2)} ${a.y.toFixed(2)}`, "s1"),
        traco(`M ${b.x.toFixed(2)} ${b.y.toFixed(2)} L ${fim.x.toFixed(2)} ${fim.y.toFixed(2)}`, "s2"),
      ]
    : [traco(`M ${x1} ${y1} L ${fim.x.toFixed(2)} ${fim.y.toFixed(2)}`, "s0")];
  return (
    <g opacity={op * p.op}>
      {p.glow && (
        <g fill="none" stroke={p.cor} strokeWidth={sw * 3.4} opacity={0.14} strokeLinecap="round">
          {segs}
        </g>
      )}
      <g
        fill="none"
        stroke={p.cor}
        strokeWidth={sw}
        strokeDasharray={p.dash}
        strokeLinecap="round"
        filter={filtro}
      >
        {segs}
      </g>
      {aberto && (
        <g stroke={p.cor} strokeWidth={sw * 1.1} strokeLinecap="round" opacity={0.9}>
          <path d={`M ${a.x.toFixed(2)} ${(a.y - sw * 1.8).toFixed(2)} L ${a.x.toFixed(2)} ${(a.y + sw * 1.8).toFixed(2)}`} />
          <path d={`M ${b.x.toFixed(2)} ${(b.y - sw * 1.8).toFixed(2)} L ${b.x.toFixed(2)} ${(b.y + sw * 1.8).toFixed(2)}`} />
        </g>
      )}
    </g>
  );
};

export const Rotulo: React.FC<{
  x: number;
  y: number;
  texto?: string;
  cor?: string;
  corpo?: number;
  ancora?: "start" | "middle" | "end";
  op?: number;
  peso?: number;
}> = ({ x, y, texto = "", cor = KIN.paper, corpo = PISO, ancora = "middle", op = 1, peso = 600 }) => {
  if (!texto || op <= 0.004) return null;
  return (
    <text
      x={x}
      y={y}
      fill={cor}
      opacity={op}
      textAnchor={ancora}
      fontFamily="Inter, system-ui, sans-serif"
      fontWeight={peso}
      fontSize={Math.max(PISO, corpo)}
      style={{ paintOrder: "stroke", stroke: KIN.bg, strokeWidth: 5, strokeLinejoin: "round" }}
    >
      {texto}
    </text>
  );
};

export const provaAvatarHumanoXIaSchema = z.object({
  durF: z.number().default(150),
  impactFrame: z.number().default(60),
});
type ProvaProps = z.infer<typeof provaAvatarHumanoXIaSchema>;
export const provaAvatarHumanoXIaDefaults: ProvaProps = provaAvatarHumanoXIaSchema.parse({});

const COL = (i: number) => 168 + i * 262;

export const ProvaAvatarHumanoXIa: React.FC<ProvaProps> = ({ durF, impactFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 3.2 });
  const respiro = frame / 46;
  const bracoT = interpolate(frame, [impactFrame - 26, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const fenda = interpolate(frame, [impactFrame - 18, impactFrame, durF - 26, durF - 8], [0, 1, 1, 0], clamp);
  const anel = interpolate(frame, [impactFrame - 12, impactFrame + 4], [0, 1], { ...clamp, easing: SNAP });
  const bolhaU = (frame % 60) / 60;
  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <AbsoluteFill style={{ transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {ESTADOS.map((e, i) => (
            <g key={`h${e}`}>
              <Avatar
                x={COL(i)}
                y={200}
                tam={118}
                estado={e}
                dono="humano"
                t={nasce(frame, i * 2)}
                respiro={respiro}
                anel={e === "acesa" ? anel : 0}
              />
              <Rotulo x={COL(i)} y={310} texto={e} corpo={28} cor={KIN.ink} />
            </g>
          ))}

          {ESTADOS.map((e, i) => (
            <g key={`n${e}`}>
              <NoIa
                x={COL(i)}
                y={470}
                r={46}
                estado={e}
                t={nasce(frame, 8 + i * 2)}
                bracoT={bracoT}
                pulso={imp.pulse}
                respiro={respiro}
              />
            </g>
          ))}

          {(["acesa", "abre", "morto"] as Estado[]).map((e, i) => {
            const l: LaneGeo = { x1: 168 + i * 590, y1: 660, x2: 168 + i * 590 + 470, y2: 660 };
            const t = nasce(frame, 28 + i * 3, 10);
            const pos = pontoNaLane(l, bolhaU * t);
            return (
              <g key={`l${e}`}>
                <Lane {...l} estado={e} t={t} fenda={e === "abre" ? fenda : 0} />
                <Bolha x={pos.x} y={pos.y} op={t} parada={e === "morto"} />
                <Rotulo x={l.x1 + 235} y={730} texto={e} corpo={28} cor={KIN.ink} />
              </g>
            );
          })}

          {gradeAvatares(7, 10, 200, 800).map((c) => (
            <Avatar
              key={c.i}
              x={c.x}
              y={c.y}
              tam={GEO.grade.tam}
              estado={c.row < 4 ? "acesa" : c.row < 7 ? "morto" : "vazio"}
              t={nasce(frame, 24 + c.col * 1.5)}
              respiro={respiro}
            />
          ))}
          <g>
            <Avatar x={720} y={900} tam={150} estado="acesa" t={nasce(frame, 32)} sw={swDaPose(POSE_ILHA)} respiro={respiro} />
            <Rotulo x={720} y={1010} texto="ilha" corpo={28} cor={KIN.ink} />
            <Avatar x={930} y={900} tam={150} estado="acesa" t={nasce(frame, 36)} sw={swDaPose(POSE_FULL)} respiro={respiro} />
            <Rotulo x={930} y={1010} texto="full" corpo={28} cor={KIN.ink} />
          </g>
          <g>
            <NoIa x={1280} y={900} r={54} estado="acesa" t={nasce(frame, 40)} bracoT={bracoT} respiro={respiro} pulso={imp.pulse} />
            <Lane x1={1340} y1={900} x2={1660} y2={900} estado="acesa" t={nasce(frame, 44, 10)} />
            <Avatar x={1740} y={900} tam={118} estado="acesa" dono="humano" t={nasce(frame, 48)} respiro={respiro} anel={anel} />
          </g>
        </svg>
      </AbsoluteFill>
      <Flash opacity={imp.flash * 0.5} color={KIN.cyan} at="50% 44%" />
    </AbsoluteFill>
  );
};


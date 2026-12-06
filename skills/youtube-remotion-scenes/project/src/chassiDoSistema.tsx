import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { clamp, KIN, OUT, SNAP, SUCK } from "./fx";
import { Glifo } from "./glifosV2";
import { CHASSI, ChassiSO, Grafo, Pose, POSE_FULL_CHASSI, Tr } from "./kitEnxameLoja";

export { KitDefs, transf, usePoseSuccao } from "./kitEnxameLoja";
export type { Pose } from "./kitEnxameLoja";

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M ${x + r} ${y} L ${x + w - r} ${y} A ${r} ${r} 0 0 1 ${x + w} ${y + r} ` +
  `L ${x + w} ${y + h - r} A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} ` +
  `L ${x + r} ${y + h} A ${r} ${r} 0 0 1 ${x} ${y + h - r} ` +
  `L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`;

export const CHASSI_SO = CHASSI;

export const N_BAIAS = CHASSI.baiasX.length;

export const BAIA_MEIO = 2;

export const BAIA_VEREDITO = 4;

export const baiaRect = (i: number) => ({
  x: CHASSI.baiasX[Math.max(0, Math.min(N_BAIAS - 1, Math.round(i)))] as number,
  y: CHASSI.baia.y,
  w: CHASSI.baia.w,
  h: CHASSI.baia.h,
});

export const baiaCentro = (i: number) => {
  const b = baiaRect(i);
  return { x: b.x + b.w / 2, y: b.y + b.h / 2 };
};

export const FAIXA = {
  y0: CHASSI.barramentoY - 8,
  y1: CHASSI.baia.y + CHASSI.baia.h + 6,
} as const;

export const VARREDURA = { x0: CHASSI.inner.x - 22, x1: CHASSI.inner.x + CHASSI.inner.w + 22 } as const;

export const paradaDaBaia = (i: number) =>
  (baiaCentro(i).x - VARREDURA.x0) / (VARREDURA.x1 - VARREDURA.x0);

export const xDaVarredura = (t: number) => VARREDURA.x0 + c01(t) * (VARREDURA.x1 - VARREDURA.x0);

export const ROTULO = { corpo: 30, altura: 36 } as const;

export const rotuloAncora = (i: number, corpo = true) => ({
  x: baiaCentro(i).x,
  y: corpo ? CHASSI.y + CHASSI.h + 12 : CHASSI.baia.y + CHASSI.baia.h + 6,
});

export const poseChassi = (cx: number, cy: number, escala: number): Pose => ({
  x: cx - CHASSI.centro.x * escala,
  y: cy - CHASSI.centro.y * escala,
  escala,
});

const K_BANDA = 1.65;
const K_CANTO = 1.6;

export const ZONA_BANDA = { x: 240, y: 810, w: 1100, h: 140 } as const;

export const ZONA_CANTO = { x: 40, y: 60, w: 580, h: 560 } as const;

export const POSE_BANDA: Pose = poseChassi(
  ZONA_BANDA.x + ZONA_BANDA.w / 2,
  818 - (FAIXA.y0 - CHASSI.centro.y) * K_BANDA,
  K_BANDA,
);

export const POSE_CANTO: Pose = poseChassi(
  ZONA_CANTO.x + ZONA_CANTO.w / 2,
  124 + (CHASSI.centro.y - CHASSI.y) * K_CANTO,
  K_CANTO,
);

export const POSE_CENTRO: Pose = poseChassi(960, 540, POSE_FULL_CHASSI.escala);

export const POSE_CENTRO_ENTRADA: Pose = poseChassi(960, 540, POSE_FULL_CHASSI.escala * 0.88);

export const swDaPose = (p: Pose, alvoPx = 5) => alvoPx / p.escala;

export const PLACA_BANDA = { x: 500, y: 810, w: 580, h: 140 } as const;

export const PLACA_CANTO = { x: 46, y: 86, w: 568, h: 440 } as const;

export const PlacaSO: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  op: number;
  abertura?: number;
  raio?: number;
}> = ({ x, y, w, h, op, abertura = 1, raio = 18 }) => {
  const a = c01(abertura);
  if (op <= 0.005 || a <= 0.002) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        boxSizing: "border-box",
        borderRadius: raio,
        background: `rgba(11,13,18,${0.94 * op})`,
        border: `1px solid rgba(42,51,64,${op})`,
        clipPath: `inset(0 ${(1 - a) * 100}% 0 0 round ${raio}px)`,
        pointerEvents: "none",
      }}
    />
  );
};

export const Baia: React.FC<{
  i: number;

  nivel?: number;

  peca?: number;
  aceso?: number;
  cor?: string;
  sw?: number;
  opacity?: number;
}> = ({ i, nivel = 0, peca = 1, aceso = 1, cor = KIN.gold, sw = 2.9, opacity = 1 }) => {
  const b = baiaRect(i);
  const v = c01(nivel);
  const largura = (b.w - 12) * (0.42 + 0.58 * v);
  return (
    <g opacity={opacity}>
      <Tr
        d={rr(b.x, b.y, b.w, b.h, 6)}
        cor={cor}
        sw={sw * 0.75}
        op={(0.26 + v * 0.66) * aceso}
        fill={0.02 + v * 0.1}
      />
      {v > 0.02 && c01(peca) > 0.005 ? (
        <g opacity={v * c01(peca)} transform={`translate(${(1 - v) * 9},0)`}>
          <Tr d={rr(b.x + 6, b.y + 6, largura, b.h - 12, 4)} cor={cor} sw={sw * 0.7} op={0.95 * aceso} halo={3} fill={0.14} />
          {[0, 1].map((k) => (
            <line
              key={k}
              x1={b.x + 12}
              y1={b.y + 14 + k * 11}
              x2={b.x + 6 + largura - 6}
              y2={b.y + 14 + k * 11}
              stroke={cor}
              strokeOpacity={0.5 * aceso}
              strokeWidth={sw * 0.55}
              strokeLinecap="round"
            />
          ))}
        </g>
      ) : null}
    </g>
  );
};

const TrilhoDaFaixa: React.FC<{ barramento: number; aceso: number; cor: string; sw: number }> = ({
  barramento,
  aceso,
  cor,
  sw,
}) => {
  const inn = CHASSI.inner;
  const d = c01(barramento);
  if (d <= 0.01) return null;
  return (
    <g>
      <Tr
        d={`M ${inn.x - 14} ${CHASSI.barramentoY} L ${inn.x + inn.w + 14} ${CHASSI.barramentoY}`}
        cor={cor}
        sw={sw * 0.9}
        op={0.62 * aceso}
        halo={4}
        draw={d}
      />
      {CHASSI.baiasX.map((_, i) => {
        const u = c01((d - i * 0.13) / 0.2);
        if (u <= 0.02) return null;
        return (
          <line
            key={i}
            x1={baiaCentro(i).x}
            y1={CHASSI.barramentoY}
            x2={baiaCentro(i).x}
            y2={CHASSI.baia.y}
            stroke={cor}
            strokeOpacity={0.66 * u * aceso}
            strokeWidth={sw * 0.7}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

export const Chassi: React.FC<{
  corpo?: number;
  barramento?: number;
  trilho?: number;

  baias?: number[];

  pecas?: number[];

  miolo?: number;

  sinal?: number | null;
  rompida?: number | null;

  aceso?: number;
  cor?: string;
  sw?: number;
  glow?: string;
  opacity?: number;
}> = ({
  corpo = 1,
  barramento = 1,
  trilho = 1,
  baias = [0, 0, 0, 0, 0],
  pecas,
  miolo = 0,
  sinal = null,
  rompida = null,
  aceso = 1,
  cor = KIN.gold,
  sw = 2.9,
  glow = "url(#kel-glow)",
  opacity = 1,
}) => (
  <g opacity={opacity}>
    {corpo > 0.005 ? (
      <ChassiSO
        fecha={corpo}
        barramento={barramento}
        baias={[0, 0, 0, 0, 0]}
        trilho={trilho}
        cor={cor}
        aceso={aceso}
        sw={sw}
        glow={glow}
      />
    ) : (
      <TrilhoDaFaixa barramento={barramento} aceso={aceso} cor={cor} sw={sw} />
    )}
    {corpo > 0.005 && miolo > 0.01 ? (
      <Grafo
        abertura={c01(miolo * 1.4)}
        arestas={[c01(miolo), c01(miolo), c01(miolo), c01(miolo)]}
        replicas={[c01(miolo), c01(miolo), c01(miolo), c01(miolo), c01(miolo)]}
        sinal={sinal}
        glow={glow}
        opacity={c01(miolo) * c01(aceso)}
      />
    ) : null}
    {CHASSI.baiasX.map((_, i) =>
      i === rompida ? null : (
        <Baia key={i} i={i} nivel={baias[i] ?? 0} peca={pecas?.[i] ?? 1} aceso={aceso} cor={cor} sw={sw} />
      ),
    )}
  </g>
);

export const Feixe: React.FC<{
  x: number;
  de?: number;
  y0?: number;
  y1?: number;
  cor?: string;
  op?: number;
  sw?: number;
  glow?: string;
}> = ({ x, de, y0 = FAIXA.y0, y1 = FAIXA.y1, cor = KIN.cyan, op = 1, sw = 2.6, glow = "url(#kel-glow)" }) => {
  if (op <= 0.01) return null;
  const larg = de === undefined ? 0 : Math.abs(x - de);
  return (
    <g opacity={op}>
      {larg > 0.6 ? (
        <rect x={Math.min(x, de as number)} y={y0} width={larg} height={y1 - y0} fill={cor} fillOpacity={0.1} />
      ) : null}
      <line x1={x} y1={y0} x2={x} y2={y1} stroke={cor} strokeOpacity={0.18} strokeWidth={sw * 4.4} strokeLinecap="round" />
      <line x1={x} y1={y0} x2={x} y2={y1} stroke={cor} strokeOpacity={0.42} strokeWidth={sw * 2.1} strokeLinecap="round" />
      <line x1={x} y1={y0} x2={x} y2={y1} stroke={cor} strokeOpacity={0.98} strokeWidth={sw} strokeLinecap="round" />
      <path
        d={`M ${x} ${y0 - sw * 2.4} L ${x + sw * 1.9} ${y0} L ${x} ${y0 + sw * 2.4} L ${x - sw * 1.9} ${y0} Z`}
        fill={cor}
        filter={glow}
      />
      <circle cx={x} cy={y1} r={sw * 0.9} fill={cor} fillOpacity={0.9} />
    </g>
  );
};

export const Marcador: React.FC<{
  i: number;
  draw?: number;
  tam?: number;
  x?: number;
  y?: number;
  cor?: string;
  sw?: number;
  opacity?: number;
}> = ({ i, draw = 1, tam, x, y, cor = KIN.cyan, sw = 2.9, opacity = 1 }) => {
  const c = baiaCentro(i);
  const t = tam ?? CHASSI.baia.h * 0.5;
  const cx = x ?? c.x;
  const cy = y ?? c.y;
  if (draw <= 0.01) return null;
  return (
    <g opacity={opacity}>
      <Tr
        d={`M ${cx - 0.44 * t} ${cy + 0.02 * t} L ${cx - 0.12 * t} ${cy + 0.3 * t} L ${cx + 0.46 * t} ${cy - 0.32 * t}`}
        cor={cor}
        sw={sw * 1.15}
        op={0.96}
        halo={3.6}
        draw={c01(draw)}
      />
    </g>
  );
};

export const LASCAS = [
  { vx: -0.88, vy: -0.48, rot: -31, dist: 30 },
  { vx: 0.06, vy: -1, rot: 14, dist: 38 },
  { vx: 0.9, vy: -0.42, rot: 27, dist: 34 },
] as const;

export const Buraco: React.FC<{
  i?: number;
  ruptura?: number;
  vivo?: boolean;
  cor?: string;
  sw?: number;
  glow?: string;
  opacity?: number;
}> = ({
  i = BAIA_MEIO,
  ruptura = 1,
  vivo = true,
  cor = KIN.red,
  sw = 3,
  glow = "url(#kel-glow)",
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const b = baiaRect(i);
  const p = c01(ruptura);
  const abre = c01(p * 6);
  if (abre <= 0.01) return null;
  const voo = ip(p, [0, 1], [0, 1], OUT);
  const vib = vivo ? 0.74 + 0.26 * Math.sin(frame * 0.44) : 1;

  const lascas: { d: string; vx: number; vy: number; rot: number }[] = LASCAS.map((l, k) => ({
    d: [
      `M ${b.x} ${b.y} L ${b.x + b.w} ${b.y} L ${b.x + b.w - 7} ${b.y + 4.4} L ${b.x + 7} ${b.y + 4.4} Z`,
      `M ${b.x + b.w} ${b.y} L ${b.x + b.w} ${b.y + b.h} L ${b.x + b.w - 4.4} ${b.y + b.h - 7} L ${b.x + b.w - 4.4} ${b.y + 7} Z`,
      `M ${b.x} ${b.y + b.h} L ${b.x + b.w} ${b.y + b.h} L ${b.x + b.w - 7} ${b.y + b.h - 4.4} L ${b.x + 7} ${b.y + b.h - 4.4} Z`,
    ][k] as string,
    ...l,
  }));
  const dash = "17 8 9 13 26 7 12 9";
  return (
    <g opacity={opacity}>
      <rect x={b.x - 3} y={b.y - 3} width={b.w + 6} height={b.h + 6} rx={7} fill={KIN.bg} fillOpacity={0.985 * abre} />
      <path d={rr(b.x, b.y, b.w, b.h, 6)} fill="none" stroke={cor} strokeOpacity={0.17 * abre * vib} strokeWidth={sw * 4} strokeDasharray={dash} strokeLinecap="round" />
      <path d={rr(b.x, b.y, b.w, b.h, 6)} fill="none" stroke={cor} strokeOpacity={0.95 * abre * vib} strokeWidth={sw} strokeDasharray={dash} strokeLinecap="round" filter={glow} />
      {p < 0.995
        ? lascas.map((l, k) => {
            const d = voo * (LASCAS[k] as { dist: number }).dist;
            return (
              <g
                key={k}
                opacity={c01(1 - Math.pow(voo, 2.4)) * abre}
                transform={`translate(${l.vx * d},${l.vy * d}) rotate(${l.rot * voo} ${b.x + b.w / 2} ${b.y + b.h / 2})`}
              >
                <path d={l.d} fill={cor} fillOpacity={0.8} stroke={cor} strokeOpacity={0.95} strokeWidth={1.4} filter={glow} />
              </g>
            );
          })
        : null}
    </g>
  );
};

export const PecaNova: React.FC<{
  i?: number;
  desenho?: number;
  densidade?: number;
  encaixe?: number;
  cor?: string;
  sw?: number;
  glow?: string;
  id?: string;
  opacity?: number;
}> = ({
  i = BAIA_MEIO,
  desenho = 0,
  densidade = 0,
  encaixe = 0,
  cor = KIN.gold,
  sw = 2.6,
  glow = "url(#kel-glow)",
  id = "cds-peca",
  opacity = 1,
}) => {
  const b = baiaRect(i);
  const d = c01(desenho);
  if (d <= 0.005) return null;
  const dens = c01(densidade);
  const enc = ip(c01(encaixe), [0, 1], [0, 1], SNAP);
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;

  const px = b.x + 4;
  const py = b.y + 4;
  const raio = Math.hypot(b.w, b.h) * 1.05;
  const s = 1 + 0.13 * (1 - enc);
  const traco = ip(dens, [0, 1], [9, 2.6]);
  const vao = ip(dens, [0, 1], [7, 1.4]);
  const anel = ip(c01(encaixe), [0.6, 0.9, 1], [0, 1, 0.28]);
  return (
    <g opacity={opacity}>
      <defs>
        <clipPath id={id}>
          <circle cx={px} cy={py} r={raio * d} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(${cx},${cy}) scale(${s}) translate(${-cx},${-cy})`}>
          <path
            d={rr(b.x + 5, b.y + 5, b.w - 10, b.h - 10, 4)}
            fill={cor}
            fillOpacity={0.05 + 0.09 * dens}
            stroke={cor}
            strokeOpacity={0.2}
            strokeWidth={sw * 3.2}
            strokeDasharray={`${traco} ${vao}`}
            strokeLinecap="round"
          />
          <path
            d={rr(b.x + 5, b.y + 5, b.w - 10, b.h - 10, 4)}
            fill="none"
            stroke={cor}
            strokeOpacity={0.72 + 0.26 * dens}
            strokeWidth={sw}
            strokeDasharray={`${traco} ${vao}`}
            strokeLinecap="round"
            filter={glow}
          />
          {dens > 0.03 ? (
            <Glifo
              nome="planilha"
              cor={cor}
              tam={(b.h - 10) * 1.25}
              x={cx}
              y={cy}
              peso={1.9}
              opacidade={dens}
              filtro={glow}
            />
          ) : null}
          {anel > 0.01 ? (
            <path
              d={rr(b.x + 1, b.y + 1, b.w - 2, b.h - 2, 6)}
              fill="none"
              stroke={cor}
              strokeOpacity={0.9 * anel}
              strokeWidth={sw * 1.5}
              filter={glow}
            />
          ) : null}
        </g>
      </g>
    </g>
  );
};

type Rect = { x: number; y: number; w: number; h: number };
const caixaEm = (pose: Pose, x: number, y: number, w: number, h: number): Rect => ({
  x: x * pose.escala + pose.x,
  y: y * pose.escala + pose.y,
  w: w * pose.escala,
  h: h * pose.escala,
});

export function verificaChassiDoSistema(): string[] {
  const err: string[] = [];
  const perto = (a: number, b: number, tol = 0.01) => Math.abs(a - b) <= tol;
  const dentro = (r: Rect, c: Rect, nome: string) => {
    if (r.x < c.x - 0.01 || r.y < c.y - 0.01 || r.x + r.w > c.x + c.w + 0.01 || r.y + r.h > c.y + c.h + 0.01)
      err.push(`${nome} sai da caixa`);
  };

  if (N_BAIAS !== 5) err.push(`o chassi tem ${N_BAIAS} baias, não 5`);
  if (BAIA_MEIO !== 2 || BAIA_MEIO <= 0 || BAIA_MEIO >= N_BAIAS - 1)
    err.push("BAIA_MEIO não é a única com duas vizinhas");
  if (
    !perto(POSE_CENTRO.x, POSE_FULL_CHASSI.x) ||
    !perto(POSE_CENTRO.y, POSE_FULL_CHASSI.y) ||
    !perto(POSE_CENTRO.escala, POSE_FULL_CHASSI.escala)
  )
    err.push("POSE_CENTRO != POSE_FULL_CHASSI do kit (não é a mesma tela cheia)");
  CHASSI.baiasX.forEach((bx, i) => {
    if (baiaRect(i).x !== bx || baiaRect(i).w !== CHASSI.baia.w) err.push(`baiaRect(${i}) não vem de CHASSI`);
  });

  let ant = -1;
  for (let i = 0; i < N_BAIAS; i++) {
    const t = paradaDaBaia(i);
    if (t <= ant) err.push(`paradaDaBaia(${i}) não é crescente`);
    if (t < 0 || t > 1) err.push(`paradaDaBaia(${i}) fora de 0..1`);
    if (!perto(xDaVarredura(t), baiaCentro(i).x, 0.02)) err.push(`xDaVarredura(paradaDaBaia(${i})) != centro da baia`);
    ant = t;
  }

  {
    const P = POSE_BANDA;
    const faixa = caixaEm(P, VARREDURA.x0, FAIXA.y0, VARREDURA.x1 - VARREDURA.x0, FAIXA.y1 - FAIXA.y0);
    const rot = rotuloAncora(0, false);
    const linha: Rect = { x: faixa.x, y: rot.y * P.escala + P.y, w: faixa.w, h: ROTULO.altura };
    dentro(faixa, PLACA_BANDA, "b7-08: a faixa");
    dentro(linha, PLACA_BANDA, "b7-08: a linha de rótulo");
    dentro(PLACA_BANDA, ZONA_BANDA, "b7-08: a placa");
    if (PLACA_BANDA.x + PLACA_BANDA.w > 1500) err.push("b7-08: a placa invade o PIP do rosto");
    if (PLACA_BANDA.y + PLACA_BANDA.h > 950) err.push("b7-08: a placa passa da barra inferior da interface");
    if (!perto(faixa.y, 818, 0.5)) err.push("b7-08: o topo da faixa não pousa em y=818");
    if (CHASSI.baia.h * P.escala < 44) err.push("b7-08: a baia ficou menor que 44px (não se lê)");
  }

  {
    const P = POSE_CANTO;
    const rack = caixaEm(P, CHASSI.x, CHASSI.y, CHASSI.w, CHASSI.h);
    const rot = rotuloAncora(BAIA_MEIO, true);
    const linha: Rect = { x: rack.x, y: rot.y * P.escala + P.y, w: rack.w, h: ROTULO.altura };
    dentro(rack, PLACA_CANTO, "b7-10: o rack");
    dentro(linha, PLACA_CANTO, "b7-10: a linha de rótulo");
    dentro(PLACA_CANTO, ZONA_CANTO, "b7-10: a placa");
    if (PLACA_CANTO.x + PLACA_CANTO.w > 700) err.push("b7-10: a placa invade o corredor do rosto (x700)");
    const vao = caixaEm(P, baiaRect(BAIA_MEIO).x, baiaRect(BAIA_MEIO).y, CHASSI.baia.w, CHASSI.baia.h);
    if (vao.w < 60 || vao.h < 44) err.push("b7-10: o vão ficou pequeno demais para ser o herói da cena");
  }

  {
    const P = POSE_CENTRO;
    const rack = caixaEm(P, CHASSI.x, CHASSI.y, CHASSI.w, CHASSI.h);
    if (!perto(rack.x * 2 + rack.w, 1920, 2) || !perto(rack.y * 2 + rack.h, 1080, 2))
      err.push("b7-09: o rack não está centrado em 1920x1080");
    dentro(rack, { x: 0, y: 0, w: 1920, h: 1080 }, "b7-09: o rack");
    if (rack.w < 1100) err.push("b7-09: o rack é pequeno demais para um `full`");
    const vao = caixaEm(P, baiaRect(BAIA_MEIO).x, baiaRect(BAIA_MEIO).y, CHASSI.baia.w, CHASSI.baia.h);
    if (vao.h < 120) err.push("b7-09: o vão ficou pequeno demais para o pico");
  }

  {
    const b = baiaRect(BAIA_MEIO);
    LASCAS.forEach((l, k) => {
      const x = b.x + b.w / 2 + l.vx * l.dist;
      const y = b.y + b.h / 2 + l.vy * l.dist;
      if (x < CHASSI.x || x > CHASSI.x + CHASSI.w || y < CHASSI.y || y > CHASSI.y + CHASSI.h)
        err.push(`lasca ${k} sai da caixa do chassi`);
    });
  }

  {
    const rack = caixaEm(POSE_CENTRO_ENTRADA, CHASSI.x, CHASSI.y, CHASSI.w, CHASSI.h);
    dentro(rack, { x: 0, y: 0, w: 1920, h: 1080 }, "b7-09: o rack na entrada");
    if (POSE_CENTRO_ENTRADA.escala >= POSE_CENTRO.escala) err.push("b7-09: a entrada não CRESCE para a pose final");
  }
  return err;
}

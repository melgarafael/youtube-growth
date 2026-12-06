import React from "react";
import { interpolate } from "remotion";
import { clamp, KIN } from "./fx";

export const BERCO = { w: 320, h: 470 } as const;

export const ZONA_TRILHO = { x: 1200, y: 150, w: 320, h: 470 } as const;

export const RAIL = { x: 118, y1: 34, y2: 446, w: 5 } as const;

export const BATENTE = { y: 172, w: 46, h: 3, rebarba: 8 } as const;

export const TRAVA = { x1: 66, x2: 170, y: 236, h: 18, batenteW: 5, batenteH: 34 } as const;

export const CABECA = {
  w: 26, h: 26, r: 5,
   yNasce: 189,
   yPara: 266,
   recuo: 12,
} as const;

export const BLOCO = {

  w: 200, h: 26, cx: 160, r: 4, sw: 2.5,
   cyEntrega: 120,

  cyEncaixe: BATENTE.y - 26 / 2 - 10,
   passoCamada: 27,
} as const;

export const ENTALHES = {
  grupos: [[266, 280, 294], [320, 331, 342, 353], [382, 398]] as number[][],
  half: 13, h: 3,
} as const;
export const entalhesFlat: number[] = ENTALHES.grupos.flat();
export const yPrimeiroEntalhe = entalhesFlat[0];

export const SAIDA = { w: 52, h: 24, y: 422 } as const;

export const COR = {
  trilho: KIN.cyan,
  cabeca: KIN.cyan,
  trava: KIN.gold,
  bloco: KIN.gold,
  aprovado: KIN.green,
  opVazio: 0.45,
  opFeito: 1,
} as const;

export type PoseTrilho = { x: number; y: number; escala?: number };

export const POSE_U4: PoseTrilho = { x: ZONA_TRILHO.x, y: ZONA_TRILHO.y, escala: 1 };

export const transf = (p: PoseTrilho) => `translate(${p.x} ${p.y}) scale(${p.escala ?? 1})`;

export const swDaPose = (p: PoseTrilho, base = 3) => base / (p.escala ?? 1);
export const aoQuadro = (x: number, y: number, p: PoseTrilho = POSE_U4) => ({
  x: p.x + x * (p.escala ?? 1), y: p.y + y * (p.escala ?? 1),
});
export const local = (X: number, Y: number, p: PoseTrilho = POSE_U4) => ({
  x: (X - p.x) / (p.escala ?? 1), y: (Y - p.y) / (p.escala ?? 1),
});

export const respiro = (frame: number, fps: number, hz = 1.2) =>
  Math.sin((frame / fps) * Math.PI * 2 * hz);

export const TrilhoDefs: React.FC<{ id: string; std?: number }> = ({ id, std = 3.2 }) => (
  <defs>
    <filter id={`${id}-glow`} filterUnits="userSpaceOnUse"
            x={-60} y={-60} width={BERCO.w + 120} height={BERCO.h + 120}>
      <feGaussianBlur stdDeviation={std} result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
);

export type EstadoTrilho = "virgem" | "interrompido" | "entalhado" | "travado" | "apagado";

export const Trilho: React.FC<{
  estado: EstadoTrilho; feito?: number; sugado?: number; acende?: number;
  sw?: number; glow?: string; op?: number;
}> = ({ estado, feito = 1, sugado = 0, acende = 0, sw = RAIL.w, glow, op = 1 }) => {
  if (op <= 0.005) return null;
  const temPercurso = estado !== "virgem";
  const yFim = interpolate(sugado, [0, 1], [RAIL.y2, TRAVA.y], clamp);
  const yFeito = interpolate(feito, [0, 1], [RAIL.y1, BATENTE.y], clamp);
  const r = BATENTE.rebarba;
  return (
    <g opacity={op}>
      {yFim > RAIL.y1 + 1 && (
        <line x1={RAIL.x} y1={RAIL.y1} x2={RAIL.x} y2={yFim}
              stroke={COR.trilho} strokeWidth={sw * 0.6} opacity={COR.opVazio} strokeLinecap="butt" />
      )}
      {temPercurso && yFeito > RAIL.y1 + 0.5 && (
        <>
          <line x1={RAIL.x} y1={RAIL.y1} x2={RAIL.x} y2={yFeito}
                stroke={COR.trilho} strokeWidth={sw + 3} opacity={COR.opFeito}
                filter={glow} strokeLinecap="butt" />
          {acende > 0.01 && (
            <line x1={RAIL.x} y1={RAIL.y1} x2={RAIL.x} y2={yFeito}
                  stroke="#BFEFF5" strokeWidth={sw + 4} opacity={acende * 0.85}
                  filter={glow} strokeLinecap="butt" />
          )}
          <line x1={RAIL.x - BATENTE.w / 2} y1={BATENTE.y} x2={RAIL.x + BATENTE.w / 2} y2={BATENTE.y}
                stroke={COR.trilho} strokeWidth={BATENTE.h} opacity={COR.opFeito} filter={glow} />
          <path d={`M${RAIL.x - r} ${BATENTE.y - r * 0.8} L${RAIL.x - 1} ${BATENTE.y} ` +
                   `M${RAIL.x + r} ${BATENTE.y - r * 1.4} L${RAIL.x + 1} ${BATENTE.y}`}
                stroke={COR.trilho} strokeWidth={2} opacity={0.9} strokeLinecap="round" />
        </>
      )}
    </g>
  );
};

export const Entalhes: React.FC<{
  ate?: number; limiteY?: number; sw?: number; glow?: string; op?: number;
}> = ({ ate = entalhesFlat.length, limiteY = RAIL.y2, sw = ENTALHES.h, glow, op = 1 }) => {
  if (op <= 0.005) return null;
  return (
    <g opacity={op}>
      {entalhesFlat.map((y, i) => {
        const nasce = interpolate(ate - i, [0, 1], [0, 1], clamp);
        const vivo = y <= limiteY ? 1 : 0;
        const a = nasce * vivo;
        if (a <= 0.01) return null;
        const half = ENTALHES.half * interpolate(nasce, [0, 1], [0.35, 1], clamp);
        return (
          <line key={y} x1={RAIL.x - half} y1={y} x2={RAIL.x + half} y2={y}
                stroke={COR.trilho} strokeWidth={sw} opacity={a * 0.9} filter={glow}
                strokeLinecap="round" />
        );
      })}
    </g>
  );
};

export type EstadoCabeca = "nascendo" | "viva" | "batida" | "presa";

export const Cabeca: React.FC<{
  y: number; estado: EstadoCabeca; resp?: number; p?: number; sw?: number; glow?: string; op?: number;
}> = ({ y, estado, resp = 0, p = 1, sw = 3, glow, op = 1 }) => {
  if (op <= 0.005) return null;
  const nasce = estado === "nascendo" ? interpolate(p, [0, 1], [0.6, 1], clamp) : 1;
  const bat = estado === "viva" ? 1 + resp * 0.05 : 1;
  const s = nasce * bat;
  const w = CABECA.w * s, h = CABECA.h * s;
  const dim = estado === "presa" ? 0.72 : 1;
  return (
    <g opacity={op * (estado === "nascendo" ? interpolate(p, [0, 1], [0, 1], clamp) : 1)}>
      <rect x={RAIL.x - w / 2} y={y - h / 2} width={w} height={h} rx={CABECA.r}
            fill={COR.cabeca} opacity={0.18 * dim} />
      <rect x={RAIL.x - w / 2} y={y - h / 2} width={w} height={h} rx={CABECA.r}
            fill="none" stroke={COR.cabeca} strokeWidth={sw} opacity={dim} filter={glow} />
      {estado === "batida" && (
        <line x1={RAIL.x - w / 2 - 6} y1={y + h / 2 + 5} x2={RAIL.x + w / 2 + 6} y2={y + h / 2 + 5}
              stroke={COR.cabeca} strokeWidth={2} opacity={0.6} />
      )}
    </g>
  );
};

export type EstadoTrava = "voando" | "cravada" | "aprovada";

export const Trava: React.FC<{
  dx?: number; estado: EstadoTrava; p?: number; sw?: number; glow?: string; op?: number;
}> = ({ dx = 0, estado, p = 1, sw = 3, glow, op = 1 }) => {
  if (op <= 0.005) return null;
  const cor = estado === "aprovada" ? COR.aprovado : COR.trava;
  const pulso = estado === "aprovada" ? 1 + interpolate(p, [0, 0.5, 1], [0, 0.08, 0], clamp) : 1;
  const y = TRAVA.y, h = TRAVA.h;
  return (
    <g transform={`translate(${dx} 0)`} opacity={op}>
      <g transform={`translate(${RAIL.x} ${y}) scale(${pulso}) translate(${-RAIL.x} ${-y})`}>
        <rect x={TRAVA.x1} y={y - h / 2} width={TRAVA.x2 - TRAVA.x1} height={h} rx={3}
              fill={cor} opacity={0.9} filter={glow} />
        {[TRAVA.x1, TRAVA.x2 - TRAVA.batenteW].map((x) => (
          <rect key={x} x={x} y={y - TRAVA.batenteH / 2} width={TRAVA.batenteW} height={TRAVA.batenteH}
                rx={2} fill={cor} opacity={1} filter={glow} />
        ))}
        {estado !== "voando" && (
          <line x1={TRAVA.x1 + 6} y1={y} x2={TRAVA.x2 - 6} y2={y}
                stroke={KIN.bg} strokeWidth={sw * 0.7} opacity={0.35} />
        )}
      </g>
    </g>
  );
};

export type MarcasLamina = "regular" | "curtas" | "nenhuma";

export const Lamina: React.FC<{
  cx?: number; cy: number; w?: number; h?: number; cor?: string; marcas?: MarcasLamina;
  p?: number; sw?: number; glow?: string; op?: number;
}> = ({ cx = BLOCO.cx, cy, w = BLOCO.w, h = BLOCO.h, cor = COR.bloco, marcas = "regular",
        p = 1, sw = BLOCO.sw, glow, op = 1 }) => {
  if (op <= 0.005) return null;
  const x0 = cx - w / 2, y0 = cy - h / 2;
  const n = marcas === "curtas" ? 6 : 4;
  return (
    <g opacity={op * interpolate(p, [0, 1], [0, 1], clamp)}>
      <rect x={x0} y={y0} width={w} height={h} rx={BLOCO.r} fill={cor} opacity={0.14} />
      <rect x={x0} y={y0} width={w} height={h} rx={BLOCO.r} fill="none" stroke={cor}
            strokeWidth={sw} filter={glow} />
      {marcas !== "nenhuma" && Array.from({ length: n }, (_, i) => {
        const step = w / (n + 1);
        const x = x0 + step * (i + 1);
        const lg = marcas === "curtas" ? h * 0.34 : h * 0.52;
        const off = marcas === "curtas" ? ((i % 3) - 1) * h * 0.16 : 0;
        return (
          <line key={i} x1={x} y1={cy - lg / 2 + off} x2={x} y2={cy + lg / 2 + off}
                stroke={cor} strokeWidth={2} opacity={0.75} strokeLinecap="round" />
        );
      })}
    </g>
  );
};

export type EstadoBloco = "livre" | "encaixado";

export const BlocoPrompt: React.FC<{
  cy?: number; estado?: EstadoBloco; brilho?: number; p?: number; sw?: number; glow?: string; op?: number;
}> = ({ cy = BLOCO.cyEntrega, estado = "livre", brilho = 0, p = 1, sw = BLOCO.sw, glow, op = 1 }) => {
  if (op <= 0.005) return null;
  const x0 = BLOCO.cx - BLOCO.w / 2, y0 = cy - BLOCO.h / 2;
  return (
    <g opacity={op * interpolate(p, [0, 1], [0, 1], clamp)}>
      <rect x={x0} y={y0} width={BLOCO.w} height={BLOCO.h} rx={BLOCO.r} fill={COR.bloco}
            opacity={0.18 + brilho * 0.4} />
      <rect x={x0} y={y0} width={BLOCO.w} height={BLOCO.h} rx={BLOCO.r} fill="none"
            stroke={COR.bloco} strokeWidth={sw + brilho * 1.5} filter={glow} />
      {estado === "encaixado" && (
        <path d={`M${RAIL.x - 9} ${cy + BLOCO.h / 2} L${RAIL.x} ${cy + BLOCO.h / 2 + 9} ` +
                 `L${RAIL.x + 9} ${cy + BLOCO.h / 2}`}
              fill="none" stroke={COR.bloco} strokeWidth={sw} opacity={0.95} filter={glow} />
      )}
    </g>
  );
};

export const Saida: React.FC<{ p?: number; sw?: number; glow?: string; op?: number }> = ({
  p = 1, sw = 3, glow, op = 1,
}) => {
  if (op <= 0.005) return null;
  const x0 = RAIL.x - SAIDA.w / 2, y0 = SAIDA.y, y1 = SAIDA.y + SAIDA.h;
  return (
    <g opacity={op * interpolate(p, [0, 1], [0, 1], clamp)}>
      <path d={`M${x0} ${y0} L${x0} ${y1} L${x0 + SAIDA.w} ${y1} L${x0 + SAIDA.w} ${y0}`}
            fill="none" stroke={COR.trilho} strokeWidth={sw} opacity={COR.opVazio + 0.2}
            strokeLinecap="round" filter={glow} />
    </g>
  );
};

export const Lente: React.FC<{
  y: number; h?: number; p?: number; sw?: number; glow?: string; op?: number;
}> = ({ y, h = 92, p = 1, sw = 2.5, glow, op = 1 }) => {
  if (op <= 0.005) return null;
  const w = interpolate(p, [0, 1], [10, 74], clamp);
  return (
    <g opacity={op * interpolate(p, [0, 0.25], [0, 1], clamp)}>
      <rect x={RAIL.x - w / 2} y={y - h / 2} width={w} height={h} rx={w / 2}
            fill={COR.cabeca} opacity={0.07} />
      <rect x={RAIL.x - w / 2} y={y - h / 2} width={w} height={h} rx={w / 2}
            fill="none" stroke={COR.cabeca} strokeWidth={sw} opacity={0.95} filter={glow} />
      <line x1={RAIL.x - w / 2 + 4} y1={y} x2={RAIL.x + w / 2 - 4} y2={y}
            stroke={COR.cabeca} strokeWidth={1.5} opacity={0.55} />
    </g>
  );
};

export const PlanoTracejado: React.FC<{
  p?: number; sw?: number; glow?: string; op?: number;
}> = ({ p = 1, sw = 2.5, glow, op = 1 }) => {
  if (op <= 0.005) return null;
  const y0 = TRAVA.y + 14;
  const yFim = interpolate(p, [0, 1], [y0, RAIL.y2], clamp);
  const pontos = ENTALHES.grupos.map((g) => g[0]);
  return (
    <g opacity={op}>
      <line x1={RAIL.x} y1={y0} x2={RAIL.x} y2={yFim} stroke={COR.trava} strokeWidth={sw}
            strokeDasharray="9 8" opacity={0.9} filter={glow} strokeLinecap="round" />
      {pontos.map((y) => {
        const a = interpolate(yFim - y, [0, 8], [0, 1], clamp);
        return a <= 0.01 ? null : (
          <circle key={y} cx={RAIL.x} cy={y} r={5} fill={COR.trava} opacity={a * 0.95} filter={glow} />
        );
      })}
    </g>
  );
};

export const CarimboOrigem: React.FC<{ p?: number; sw?: number; op?: number }> = ({
  p = 1, sw = 2.5, op = 0.6,
}) => {
  const a = op * interpolate(p, [0, 1], [0, 1], clamp);
  if (a <= 0.005) return null;
  const s = interpolate(p, [0, 1], [0.5, 1], clamp) * 9;
  return (
    <g opacity={a}>
      <rect x={RAIL.x - s} y={RAIL.y1 - s} width={s * 2} height={s * 2} rx={2}
            transform={`rotate(45 ${RAIL.x} ${RAIL.y1})`} fill="none" stroke={COR.trava}
            strokeWidth={sw} />
    </g>
  );
};

export function verificaTrilhoDoPrompt(): string[] {
  const e: string[] = [];
  const dentro = (x: number, y: number, o: string) => {
    if (x < 0 || x > BERCO.w || y < 0 || y > BERCO.h) e.push(`${o} fora do berço`);
  };
  dentro(TRAVA.x1, TRAVA.y, "trava.x1");
  dentro(TRAVA.x2, TRAVA.y, "trava.x2");
  dentro(BLOCO.cx - BLOCO.w / 2, BLOCO.cyEntrega, "bloco.esq");
  dentro(BLOCO.cx + BLOCO.w / 2, BLOCO.cyEntrega, "bloco.dir");
  dentro(RAIL.x, RAIL.y1, "rail.topo");
  dentro(RAIL.x, SAIDA.y + SAIDA.h, "saida.pe");
  if (!(RAIL.y1 < BATENTE.y && BATENTE.y < TRAVA.y && TRAVA.y < yPrimeiroEntalhe))
    e.push("ordem topo→batente→trava→1º entalhe quebrada");
  if (BLOCO.cyEntrega >= BLOCO.cyEncaixe) e.push("o bloco tem de DESCER até o encaixe");
  if (entalhesFlat.some((y) => y <= TRAVA.y || y >= SAIDA.y)) e.push("entalhe fora do trecho vazio");
  if (CABECA.yNasce !== BATENTE.y + CABECA.h / 2 + 4) e.push("cabeça não nasce colada no batente");
  if (CABECA.yPara !== yPrimeiroEntalhe) e.push("cabeça não para no 1º entalhe");
  return e;
}


import React from "react";
import { Easing, interpolate } from "remotion";
import { KIN, OUT, SNAP, SUCK, clamp } from "./fx";
import { BorraoDefs } from "./correioDoSistema";
import { Glifo } from "./glifosV2";

export { BorraoDefs };

export const TIRA = { quadroW: 20, quadroH: 30, gap: 4, passo: 24 } as const;

export const CELULA = { w: TIRA.quadroW, h: TIRA.quadroH, gap: TIRA.gap } as const;

export const ONDA = { h: 62, passoX: 6 } as const;

export const CADA_FIO = 6;

export const COR = { tira: KIN.gold, onda: KIN.cyan, fio: KIN.cyan } as const;

export const celulaX = (i: number): number => i * TIRA.passo;

export const celulaCx = (i: number): number => celulaX(i) + TIRA.quadroW / 2;

export const tiraW = (n: number): number => Math.max(0, n * TIRA.passo - TIRA.gap);

export const cabeEm = (larg: number): number => Math.max(0, Math.floor((larg + TIRA.gap) / TIRA.passo));

export const berco = (x: number, y: number, escala = 1): string =>
  `translate(${x},${y}) scale(${escala})`;

const c01 = (v: number): number => Math.max(0, Math.min(1, v));
const ease = (v: number, e: (n: number) => number): number =>
  interpolate(c01(v), [0, 1], [0, 1], { ...clamp, easing: e });

const ruido = (i: number, s = 1): number => {
  const v = Math.sin((i + 1) * 12.9898 * s + 78.233) * 43758.5453;
  return v - Math.floor(v);
};

export function sobeDoAudio(
  t: number,
  deY = ONDA.h / 2,
  ateY = -TIRA.quadroH / 2,
): { y: number; op: number; sw: number } {
  const p = ease(t, SUCK);
  return {
    y: interpolate(p, [0, 1], [deY, ateY]),
    op: interpolate(c01(t), [0, 0.12, 0.86, 1], [0, 1, 1, 0.35], clamp),
    sw: interpolate(p, [0, 1], [1.6, 3.4]),
  };
}

export const Borrao: React.FC<{
  x: number; y: number; w: number; h: number; id: string; assento?: number; op?: number; cor?: string;
}> = ({ x, y, w, h, id, assento = 1, op = 1, cor = COR.tira }) => {
  if (op <= 0.005) return null;
  const s = interpolate(ease(assento, SNAP), [0, 1], [0.72, 1.0], clamp);
  const cx = x + w / 2;
  const cy = y + h / 2;
  return (
    <g filter={`url(#${id})`} opacity={op} transform={`translate(${cx},${cy}) scale(${s}) translate(${-cx},${-cy})`}>
      <rect x={x} y={y} width={w} height={h} fill={cor} opacity={0.34} />
      <rect x={x} y={y + h * 0.18} width={w} height={h * 0.22} fill={cor} opacity={0.55} />
      <rect x={x} y={y + h * 0.58} width={w} height={h * 0.18} fill={cor} opacity={0.42} />
    </g>
  );
};

export const Tira: React.FC<{
  n: number;
  t?: number;
  borrados?: number[];
  tortas?: number[];
  borraoT?: number;
  sw?: number;
  cor?: string;
  op?: number;
  pulso?: number;
  glowId?: string;
  borraoId?: string;
}> = ({
  n, t = 1, borrados = [], tortas = [], borraoT = 1, sw = 2,
  cor = COR.tira, op = 1, pulso = 0, glowId, borraoId,
}) => {
  if (op <= 0.005) return null;
  const bset = new Set(borrados);
  const tset = new Set(tortas);
  const std = Math.max(0.01, 6 * c01(borraoT));
  return (
    <g opacity={op}>
      {borraoId ? <defs><BorraoDefs id={borraoId} std={std} /></defs> : null}
      {Array.from({ length: n }, (_, i) => {
        const p = ease((t * (n + 6) - i) / 3, OUT);
        if (p <= 0.01) return null;
        const torta = tset.has(i);
        const escala = interpolate(p, [0, 1], [0.6, 1 + pulso], clamp);
        const x = celulaX(i);
        const dy = torta ? 6 : 0;
        const rot = torta ? -5 : 0;
        const opc = p * (torta ? 0.3 : 1);
        const cx = x + TIRA.quadroW / 2;
        const cy = TIRA.quadroH / 2;
        return (
          <g
            key={i}
            transform={`translate(${cx},${cy + dy}) rotate(${rot}) scale(${escala}) translate(${-cx},${-cy})`}
          >
            <rect
              x={x} y={0} width={TIRA.quadroW} height={TIRA.quadroH}
              fill="none" stroke={cor} strokeWidth={sw} opacity={opc}
              filter={glowId ? `url(#${glowId})` : undefined}
            />
            <g stroke={cor} strokeWidth={sw * 0.6} opacity={0.42 * opc}>
              <line
                x1={x + 3} x2={x + 3 + ruido(i) * (TIRA.quadroW - 8)}
                y1={7 + ruido(i, 3) * 4} y2={7 + ruido(i, 3) * 4}
              />
              <line
                x1={x + 4} x2={x + 4 + ruido(i, 7) * (TIRA.quadroW - 9)}
                y1={19 + ruido(i, 5) * 5} y2={19 + ruido(i, 5) * 5}
              />
            </g>
            {bset.has(i) && borraoId ? (
              <Borrao
                x={x} y={0} w={TIRA.quadroW} h={TIRA.quadroH}
                id={borraoId} assento={borraoT} cor={cor} op={p}
              />
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

export const Onda: React.FC<{
  w: number;
  h?: number;
  t?: number;
  fase?: number;
  sw?: number;
  cor?: string;
  brilho?: number;
  achata?: number;
  marca?: number | null;
  marcaOp?: number;
  marcaForca?: number;
  corMarca?: string;
  glowId?: string;
}> = ({
  w, h = ONDA.h, t = 1, fase = 0, sw = 2, cor = COR.onda, brilho = 1,
  achata = 0, marca = null, marcaOp = 1, marcaForca = 0, corMarca = COR.tira, glowId,
}) => {
  const mid = h / 2;
  const n = Math.max(2, Math.floor(w / ONDA.passoX));
  const ate = ease(t, OUT) * w;
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * w;
    if (x > ate + 0.01) break;

    const vivo = 1 - c01((c01(achata) * (w + 120) - x) / 120);
    const perto = marca === null ? 0 : Math.max(0, 1 - Math.abs(x - marca) / 34);
    const a =
      (0.22 + ruido(i) * 0.78) * (0.62 + 0.38 * Math.sin(i * 0.8 + fase * 0.22)) *
      (mid - sw) * vivo * (1 + perto * marcaForca * 1.35);
    pts.push(`${x.toFixed(1)},${(mid - a).toFixed(1)}`);
    pts.push(`${x.toFixed(1)},${(mid + a).toFixed(1)}`);
  }
  const d = pts.length
    ? "M" + pts.filter((_, i) => i % 2 === 0).join(" L") +
      " M" + pts.filter((_, i) => i % 2 === 1).join(" L")
    : "";
  return (
    <g>
      <line x1={0} y1={mid} x2={ate} y2={mid} stroke={cor} strokeWidth={sw * 0.7} opacity={0.35 * brilho} />
      {d ? (
        <path
          d={d} fill="none" stroke={cor} strokeWidth={sw} strokeLinecap="round"
          opacity={brilho} filter={glowId ? `url(#${glowId})` : undefined}
        />
      ) : null}
      {marca !== null && marcaOp > 0.005 ? (
        <g opacity={marcaOp}>
          <rect
            x={marca - 5} y={mid - (mid - sw) * (1 - c01(achata)) * 0.92}
            width={10} height={(mid - sw) * (1 - c01(achata)) * 1.84}
            fill={corMarca} rx={2}
            filter={glowId ? `url(#${glowId})` : undefined}
          />
          <rect x={marca - 12} y={mid - 2} width={24} height={4} fill={corMarca} opacity={0.6} rx={2} />
        </g>
      ) : null}
    </g>
  );
};

export const FiosDoAcople: React.FC<{
  n: number; deY?: number; ateY: number; t?: number; sw?: number; cor?: string; op?: number;
}> = ({ n, deY = TIRA.quadroH, ateY, t = 1, sw = 1, cor = COR.fio, op = 0.5 }) => (
  <g opacity={op}>
    {Array.from({ length: n }, (_, i) =>
      i % CADA_FIO !== 0 ? null : (
        <line
          key={i}
          x1={celulaCx(i)} y1={deY}
          x2={celulaCx(i)} y2={interpolate(ease(t, OUT), [0, 1], [deY, ateY])}
          stroke={cor} strokeWidth={sw}
        />
      ),
    )}
  </g>
);

export type EstadoTesoura = "desce" | "marca" | "recua";

export const Tesoura: React.FC<{
  estado: EstadoTesoura;
  t?: number;
  x?: number;
  y?: number;
  tam?: number;
  sw?: number;
  cor?: string;
  blurId?: string;
  parada?: number;
}> = ({ estado, t = 1, x = 0, y = 0, tam = 96, sw = 3, cor = COR.tira, blurId, parada = 12 }) => {
  const alto = y - tam * 1.5;
  const pousa = y - parada - tam / 2;
  let cy = pousa;
  let op = 1;
  let blur = 0;
  if (estado === "desce") {
    const p = ease(t, SUCK);
    cy = interpolate(p, [0, 1], [alto, pousa]);
    op = interpolate(c01(t), [0, 0.15], [0, 1], clamp);
    blur = interpolate(c01(t), [0, 0.55, 0.9, 1], [0, 3.5, 6, 0.4], clamp);
  } else if (estado === "marca") {
    cy = pousa + Math.sin(t * 26) * 2;
  } else {
    const p = ease(t, SUCK);

    const over = Math.sin(c01(t) * Math.PI) * 5;
    cy = interpolate(p, [0, 1], [pousa, alto]) - over;
    op = interpolate(c01(t), [0, 0.72, 1], [1, 1, 0], clamp);
    blur = interpolate(c01(t), [0, 0.5, 1], [0.4, 4.5, 0], clamp);
  }
  if (op <= 0.005) return null;
  return (
    <g opacity={op}>
      {blurId ? (
        <defs>
          <filter id={blurId} x="-70%" y="-70%" width="240%" height="240%">
            <feGaussianBlur stdDeviation={`0 ${Math.max(0.01, blur)}`} />
          </filter>
        </defs>
      ) : null}
      <g filter={blurId && blur > 0.15 ? `url(#${blurId})` : undefined}>
        <g transform={`translate(${x},${cy}) rotate(180) translate(${-x},${-cy})`}>
          <Glifo nome="tesoura" cor={cor} tam={tam} x={x} y={cy} peso={(sw * 24) / tam} />
        </g>
      </g>
    </g>
  );
};

export const Colchete: React.FC<{
  i0: number; i1: number; y?: number; h?: number; sw?: number; cor?: string; op?: number;
  respiro?: number; perna?: number;
}> = ({ i0, i1, y = 0, h = TIRA.quadroH, sw = 3, cor = COR.tira, op = 1, respiro = 0, perna = 10 }) => {
  if (op <= 0.005) return null;
  const m = 5 + respiro * 3;
  const x0 = celulaX(i0) - m;
  const x1 = celulaX(i1) + TIRA.quadroW + m;
  const yt = y - m;
  const yb = y + h + m;
  return (
    <g stroke={cor} strokeWidth={sw} fill="none" opacity={op} strokeLinecap="round">
      <path d={`M${x0 + perna},${yt} H${x0} V${yb} H${x0 + perna}`} />
      <path d={`M${x1 - perna},${yt} H${x1} V${yb} H${x1 - perna}`} />
    </g>
  );
};

export function verificaLinhaDoTempo(): string[] {
  const p: string[] = [];
  if (TIRA.passo !== TIRA.quadroW + TIRA.gap) p.push("passo != quadroW + gap");

  if (tiraW(18) > 540) p.push(`18 células não cabem em 540px (${tiraW(18)})`);

  if (tiraW(12) > 300) p.push(`12 células não cabem em 300px (${tiraW(12)})`);

  if (celulaX(1) !== TIRA.passo) p.push("celulaX fora do passo");
  if (ONDA.h + TIRA.quadroH > 170) p.push("tira + onda estouram a altura da zona de u7-05");
  if (cabeEm(300) < 12) p.push("cabeEm(300) < 12");
  return p;
}

import { AbsoluteFill, useCurrentFrame } from "remotion";
import { z } from "zod";

export const provaLinhaDoTempoSchema = z.object({ durF: z.number().default(120) });
export const provaLinhaDoTempoDefaults = { durF: 120 };

const Rot: React.FC<{ x: number; y: number; s: string }> = ({ x, y, s }) => (
  <text x={x} y={y} fill={KIN.ink} fontSize={28} fontFamily="Inter, sans-serif" fontWeight={600}>
    {s}
  </text>
);

export const ProvaLinhaDoTempoDesteVideo: React.FC<z.infer<typeof provaLinhaDoTempoSchema>> = () => {
  const frame = useCurrentFrame();
  const ciclo = (frame % 120) / 120;
  const problemas = verificaLinhaDoTempo();
  const sub = sobeDoAudio(ciclo, ONDA.h / 2, -TIRA.quadroH - 24);
  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <filter id="pv-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={2.6} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        <Rot x={60} y={64} s="TIRA — limpa / torta / borrada / nasce" />
        <g transform={berco(60, 96)}><Tira n={18} sw={2} glowId="pv-glow" borraoId="pv-b0" /></g>
        <g transform={berco(60, 176)}><Tira n={18} tortas={[8]} sw={2} glowId="pv-glow" borraoId="pv-b1" /></g>
        <g transform={berco(60, 256)}>
          <Tira n={18} tortas={[8]} borrados={[7, 8, 9]} borraoT={1} sw={2} glowId="pv-glow" borraoId="pv-b2" />
        </g>
        <g transform={berco(60, 336)}><Tira n={18} t={ciclo} sw={2} glowId="pv-glow" borraoId="pv-b3" /></g>

        <Rot x={60} y={430} s="ONDA — corre / marcada / apagada / achata" />
        <g transform={berco(60, 486)}><Onda w={tiraW(18)} sw={2} glowId="pv-glow" /></g>
        <g transform={berco(60, 566)}>
          <Onda w={tiraW(18)} sw={2} marca={celulaCx(9)} marcaForca={1} brilho={0.45} glowId="pv-glow" />
        </g>
        <g transform={berco(60, 646)}>
          <Onda w={tiraW(18)} sw={2} marca={celulaCx(9)} marcaOp={0.12} glowId="pv-glow" />
        </g>
        <g transform={berco(60, 726)}>
          <Onda w={tiraW(18)} sw={2} marca={celulaCx(9)} achata={ciclo} glowId="pv-glow" />
        </g>

        <Rot x={700} y={64} s="ACOPLE — a ordem sobe p/ a imagem" />
        <g transform={berco(620, 96)}>
          <Tira n={18} borrados={[7, 8, 9]} tortas={[8]} borraoT={ciclo} sw={2} glowId="pv-glow" borraoId="pv-b4" />
          <FiosDoAcople n={18} ateY={50} />
          <g transform={berco(0, 50)}>
            <Onda w={tiraW(18)} sw={2} marca={celulaCx(8)} marcaForca={0.8} brilho={0.5} glowId="pv-glow" />
          </g>
          <line
            x1={celulaCx(8)} y1={50 + ONDA.h / 2} x2={celulaCx(8)} y2={50 + sub.y}
            stroke={COR.tira} strokeWidth={sub.sw} opacity={sub.op} filter="url(#pv-glow)"
          />
        </g>

        <Rot x={700} y={470} s="TESOURA — desce / marca / recua" />
        {(["desce", "marca", "recua"] as EstadoTesoura[]).map((e, k) => (
          <g key={e} transform={berco(640 + k * 380, 620)}>
            <Tira n={12} borrados={[2, 3, 4]} sw={2} glowId="pv-glow" borraoId={`pv-t${k}`} />
            {e === "marca" ? <Colchete i0={7} i1={8} respiro={Math.sin(frame * 0.18) * 0.5 + 0.5} /> : null}
            <Tesoura
              estado={e} t={ciclo} x={celulaCx(7)} y={0} tam={92} sw={3} blurId={`pv-tb${k}`}
            />
          </g>
        ))}

        <circle
          cx={1860} cy={60} r={16}
          fill={problemas.length ? KIN.red : KIN.green}
          filter="url(#pv-glow)"
        />
      </svg>
    </AbsoluteFill>
  );
};


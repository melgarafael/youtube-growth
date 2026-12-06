import React from "react";
import { KIN } from "./fx";
import { Glifo } from "./glifosV2";
import { SANS } from "./kitB3";
import { pontoNoArco, Traco } from "./kitAgenda";

export const CARTAO = {
  w: 300,
  h: 220,
  rx: 14,
  sw: 2.4,
  cor: KIN.gold,
  fill: KIN.bg,
  fillOp: 0.94,

  gradedias: { x: 32, y: 32, tam: 28, semente: 34 },

  video: { x: 266, y: 32, tam: 40, cor: KIN.cyan },

  barra: { x: 24, y: 86, h: 14, fracao: 0.5, rx: 5 },
  rotulo: { dx: 12, fs: 32 },

  postos: { y: 170, xs: [62, 150, 238] as const, anel: 36, glifo: 22, nomes: ["mira", "painel", "planilha"] as const },

  linhas: { ys: [126, 168] as const, x: 60, w: 196, h: 28, glifo: 22, glifoX: 34 },
} as const;

export type PoseCartao = { x: number; y: number; escala: number };

export const POSES_CARTAO = {
  b9_06: { x: 1590, y: 330, escala: 1 },

  b9_09: { x: 1730 - (300 * 0.93) / 2, y: 300 - (220 * 0.93) / 2, escala: 0.93 },
} as const satisfies Record<string, PoseCartao>;

export const BRACKET = {
  w: 490,
  h: 80,
  canto: 22,
  sw: 3,
  cor: KIN.gold,

  b9_09: { x: 930, y: 570 },
} as const;

export const cartaoRect = (pose: PoseCartao) => ({
  x: pose.x, y: pose.y, w: CARTAO.w * pose.escala, h: CARTAO.h * pose.escala,
});
export const postoXY = (i: 0 | 1 | 2) => ({ x: CARTAO.postos.xs[i], y: CARTAO.postos.y });
export const barraFim = () => ({ x: CARTAO.barra.x + (CARTAO.w - 2 * CARTAO.barra.x) * CARTAO.barra.fracao, y: CARTAO.barra.y + CARTAO.barra.h / 2 });
export const sementeXY = () => ({ x: CARTAO.gradedias.x, y: CARTAO.gradedias.y });
export const paraQuadro = (pt: { x: number; y: number }, pose: PoseCartao) => ({
  x: pose.x + pt.x * pose.escala,
  y: pose.y + pt.y * pose.escala,
});
export const paraLocal = (pt: { x: number; y: number }, zona: [number, number]) => ({
  x: pt.x - zona[0],
  y: pt.y - zona[1],
});

export const voo = (t: number, de: [number, number], para: [number, number], topoY: number) =>
  pontoNoArco(de, para, topoY, t);

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const rrect = (x: number, y: number, w: number, h: number, r: number) =>
  `M ${x + r} ${y} L ${x + w - r} ${y} A ${r} ${r} 0 0 1 ${x + w} ${y + r} ` +
  `L ${x + w} ${y + h - r} A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} ` +
  `L ${x + r} ${y + h} A ${r} ${r} 0 0 1 ${x} ${y + h - r} ` +
  `L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`;

export const Cartao: React.FC<{
  id: string;

  x: number;
  y: number;
  escala?: number;

  p?: number;

  slot?: number;

  barra?: number;

  rotuloBarra?: string;

  video?: number;

  postos?: [number, number, number];

  linhas?: [number, number];

  emailChega?: number;

  glow?: number;
  op?: number;
}> = ({
  id, x, y, escala = 1, p = 1, slot = 1, barra = 0, rotuloBarra = "", video = 0,
  postos = [0, 0, 0], linhas = [0, 0], emailChega = 0, glow = 0, op = 1,
}) => {
  if (op <= 0.005) return null;
  const { w, h, rx, sw, cor, fill, fillOp } = CARTAO;
  const pp = c01(p);

  const sem = CARTAO.gradedias;
  const cw = sem.semente + (w - sem.semente) * pp;
  const ch = sem.semente + (h - sem.semente) * pp;
  const cx0 = sem.x - sem.semente / 2, cy0 = sem.y - sem.semente / 2;
  const bx = cx0 * (1 - pp), by = cy0 * (1 - pp);
  const perim = 2 * (cw + ch);
  const tracejado = c01(1 - slot);
  const util = w - 2 * CARTAO.barra.x;
  const bw = util * CARTAO.barra.fracao * c01(barra);
  const bf = barraFim();
  const miolo = c01((pp - 0.6) / 0.4);

  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`} opacity={op}>
      <defs>
        <filter id={`${id}-g`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={4} result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <path d={rrect(bx, by, cw, ch, rx * (0.4 + 0.6 * pp))} fill={fill} fillOpacity={fillOp} />
      {glow > 0.01 ? (
        <path d={rrect(bx, by, cw, ch, rx)} fill="none" stroke={cor} strokeWidth={sw * 3} strokeOpacity={0.35 * glow} filter={`url(#${id}-g)`} />
      ) : null}
      <path
        d={rrect(bx, by, cw, ch, rx * (0.4 + 0.6 * pp))} fill="none" stroke={cor} strokeWidth={sw}
        strokeDasharray={tracejado > 0.01 ? `${10 + 30 * (1 - tracejado)} ${9 * tracejado}` : undefined}
        strokeOpacity={0.55 + 0.45 * (1 - tracejado)} strokeLinecap="round"
      />
      <Glifo nome="gradedias" cor={cor} tam={sem.semente + (sem.tam - sem.semente) * pp} x={sem.x} y={sem.y} peso={1.8} />

      {miolo > 0.01 ? (
        <g opacity={miolo}>
          {barra > 0.01 ? (
            <g>
              <rect x={CARTAO.barra.x} y={CARTAO.barra.y} width={util} height={CARTAO.barra.h} rx={CARTAO.barra.rx} fill={cor} fillOpacity={0.08} stroke={cor} strokeOpacity={0.35} strokeWidth={1.2} />
              <rect x={CARTAO.barra.x} y={CARTAO.barra.y} width={bw} height={CARTAO.barra.h} rx={CARTAO.barra.rx} fill={cor} fillOpacity={0.85} />
              {rotuloBarra !== "" && barra > 0.85 ? (
                <text
                  x={bf.x + CARTAO.rotulo.dx} y={bf.y + 1} dominantBaseline="central" fontFamily={SANS} fontWeight={800}
                  fontSize={CARTAO.rotulo.fs} fill={cor} opacity={c01((barra - 0.85) / 0.15)}
                >
                  {rotuloBarra}
                </text>
              ) : null}
            </g>
          ) : null}
          {video > 0.01 ? (
            <Glifo
              nome="molduravideo" cor={CARTAO.video.cor} tam={CARTAO.video.tam}
              x={CARTAO.video.x} y={CARTAO.video.y - 24 * (1 - c01(video))} opacidade={c01(video)} peso={1.8}
            />
          ) : null}
          {(linhas[0] > 0.005 || linhas[1] > 0.005 ? [] : ([0, 1, 2] as const)).map((i) => {
            const a = c01(postos[i]);
            const pt = postoXY(i);
            const r = CARTAO.postos.anel / 2;
            return (
              <g key={i}>
                <circle cx={pt.x} cy={pt.y} r={r} fill={cor} fillOpacity={0.12 * a} stroke={cor} strokeWidth={1.8} strokeOpacity={0.35 + 0.65 * a} />
                {i < 2 ? (
                  <line x1={pt.x + r + 4} y1={pt.y} x2={postoXY((i + 1) as 0 | 1 | 2).x - r - 4} y2={pt.y} stroke={cor} strokeWidth={1.6} strokeOpacity={0.35} strokeDasharray="4 5" />
                ) : null}
                {a > 0.01 ? (
                  <Glifo nome={CARTAO.postos.nomes[i]} cor={i === 2 && a > 0.98 ? KIN.green : cor} tam={CARTAO.postos.glifo} x={pt.x} y={pt.y} opacidade={a} peso={1.9} />
                ) : null}
              </g>
            );
          })}
          {([0, 1] as const).map((i) => {
            const l = c01(linhas[i]);
            if (l <= 0.005) return null;
            const ly = CARTAO.linhas.ys[i];
            const L = CARTAO.linhas;
            return (
              <g key={`l${i}`}>
                <rect x={L.x} y={ly - L.h / 2} width={L.w} height={L.h} rx={6} fill={cor} fillOpacity={0.06} stroke={cor} strokeOpacity={0.5 * l} strokeWidth={1.4} />
                {[0, 1, 2].map((k) => (
                  <Traco
                    key={k} x1={L.x + 12 + k * 60} y1={ly} x2={L.x + 12 + k * 60 + 44} y2={ly}
                    p={c01((l - k * 0.25) / 0.5)} w={3} cor={cor} opacity={0.75}
                  />
                ))}
                <Glifo
                  nome={i === 0 ? "avatar" : "envelope"} cor={cor} tam={L.glifo} x={L.glifoX} y={ly}
                  opacidade={c01((l - 0.5) / 0.5)} peso={1.9}
                />
                {i === 1 && emailChega > 0.01 ? (
                  <g>
                    <Traco x1={-30} y1={ly} x2={L.glifoX - 14} y2={ly} p={c01(emailChega)} w={3} cor={KIN.green} halo />
                    {emailChega > 0.97 ? <circle cx={L.glifoX} cy={ly} r={L.glifo * 0.7} fill="none" stroke={KIN.green} strokeWidth={2} /> : null}
                  </g>
                ) : null}
              </g>
            );
          })}
        </g>
      ) : null}
    </g>
  );
};

export const Bracket: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  p: number;
  pulso?: number;
  gradedias?: number;
  op?: number;
}> = ({ x, y, w = BRACKET.w, h = BRACKET.h, p, pulso = 0, gradedias = 0, op = 1 }) => {
  if (p <= 0.005 || op <= 0.005) return null;
  const { canto, sw, cor } = BRACKET;
  const c = canto * c01(p);
  const cantos: [number, number, number, number][] = [
    [x, y, 1, 1], [x + w, y, -1, 1], [x + w, y + h, -1, -1], [x, y + h, 1, -1],
  ];
  return (
    <g opacity={op}>
      {cantos.map(([px, py, sx, sy], i) => (
        <g key={i}>
          {pulso > 0.01 ? (
            <path d={`M ${px + sx * c} ${py} L ${px} ${py} L ${px} ${py + sy * c}`} fill="none" stroke={cor} strokeWidth={sw * 3} strokeOpacity={0.35 * c01(pulso)} strokeLinecap="round" />
          ) : null}
          <path d={`M ${px + sx * c} ${py} L ${px} ${py} L ${px} ${py + sy * c}`} fill="none" stroke={cor} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
      {gradedias > 0.01 ? (
        <Glifo nome="gradedias" cor={cor} tam={28} x={x + w - 18} y={y - 6 - 12 * (1 - c01(gradedias))} opacidade={c01(gradedias)} peso={1.9} />
      ) : null}
    </g>
  );
};

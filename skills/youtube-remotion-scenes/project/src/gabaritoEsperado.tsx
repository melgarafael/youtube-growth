import React from "react";
import { KIN } from "./fx";
import { Glifo } from "./glifosV2";
import { SANS } from "./kitB3";
import { Traco } from "./kitAgenda";

export const PLACA = {
  w: 240,
  h: 120,
  rx: 12,
  sw: 2.4,
  cor: KIN.gold,
  fill: KIN.bg,
  fillOp: 0.96,

  vao: { w: 150, h: 60, dy: -6, r: 10, rabicho: 7 },

  hairline: { dy: [-18, 0, 18] as const, len: 110, sw: 2 },

  entalhe: { r: 26, glifo: 44, corEsq: KIN.gold, corDir: KIN.cyan },

  ficha: { w: 150, h: 44, fs: 32, rx: 8, fillOp: 0.16 },

  pendurada: { dy: 82, op: 0.7 },
} as const;

export type Pose = { cx: number; cy: number; escala: number };

export const POSES_GABARITO = {
  b7_06: { cx: 255, cy: 700, escala: 1 },
  b9_01: { cx: 255, cy: 700, escala: 1 },
  b9_03: { cx: 1720, cy: 300, escala: 1 },
  b9_04: { cx: 1690, cy: 100, escala: 0.45 },
} as const satisfies Record<string, Pose>;

export type EstadoGabarito = "vazio" | "marcas" | "confere";
export type Lado = "esq" | "dir";

export const vaoCentro = () => ({ x: 0, y: PLACA.vao.dy });
export const hairlineY = (i: 0 | 1 | 2) => PLACA.vao.dy + PLACA.hairline.dy[i];
export const entalheXY = (lado: Lado) => ({ x: lado === "esq" ? -PLACA.w / 2 : PLACA.w / 2, y: 0 });

export const fichaAlvo = (lado: Lado) => entalheXY(lado);

export const penduradaXY = () => ({ x: -PLACA.w / 2, y: PLACA.pendurada.dy });

export const paraQuadro = (pt: { x: number; y: number }, pose: Pose) => ({
  x: pose.cx + pt.x * pose.escala,
  y: pose.cy + pt.y * pose.escala,
});

export const paraLocal = (pt: { x: number; y: number }, zona: [number, number]) => ({
  x: pt.x - zona[0],
  y: pt.y - zona[1],
});

const rrect = (x: number, y: number, w: number, h: number, r: number) =>
  `M ${x + r} ${y} L ${x + w - r} ${y} A ${r} ${r} 0 0 1 ${x + w} ${y + r} ` +
  `L ${x + w} ${y + h - r} A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} ` +
  `L ${x + r} ${y + h} A ${r} ${r} 0 0 1 ${x} ${y + h - r} ` +
  `L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`;

export const dVao = (cx: number, cy: number, w = PLACA.vao.w, h = PLACA.vao.h) => {
  const { r, rabicho } = PLACA.vao;
  const x = cx - w / 2, y = cy - h / 2;
  return (
    `M ${x + r} ${y} L ${x + w - r} ${y} A ${r} ${r} 0 0 1 ${x + w} ${y + r} ` +
    `L ${x + w} ${y + h - r} A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} ` +
    `L ${x + rabicho + 9} ${y + h} L ${x + rabicho + 2} ${y + h + 7} L ${x + rabicho} ${y + h} ` +
    `L ${x} ${y + h} L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`
  );
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const c01 = (v: number) => Math.max(0, Math.min(1, v));

export const Placa: React.FC<{

  id: string;
  cx: number;
  cy: number;
  estado: EstadoGabarito;
  escala?: number;

  p?: number;

  glow?: number;

  linhas?: [number, number, number];

  entalhes?: [number, number];

  glifos?: [number, number];

  acesas?: [number, number, number];

  pontoPulso?: number;
  op?: number;
}> = ({
  id, cx, cy, estado, escala = 1, p = 1, glow = 0,
  linhas = [1, 1, 1], entalhes = [1, 1], glifos = [1, 1], acesas = [0, 0, 0], pontoPulso = 0, op = 1,
}) => {
  if (op <= 0.005 || p <= 0.005) return null;
  const { w, h, rx, sw, cor, fill, fillOp } = PLACA;
  const vc = vaoCentro();
  const comMarcas = estado !== "vazio";
  const rE = comMarcas ? PLACA.entalhe.r * c01(entalhes[0]) : 0;
  const rD = comMarcas ? PLACA.entalhe.r * c01(entalhes[1]) : 0;
  const eE = entalheXY("esq"), eD = entalheXY("dir");
  const perim = 2 * (w + h);
  const gl = PLACA.entalhe.glifo;
  const q = gl / 24;

  return (
    <g transform={`translate(${cx} ${cy}) scale(${escala})`} opacity={op}>
      <defs>
        <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x={-w} y={-h} width={2 * w} height={2 * h}>
          <rect x={-w} y={-h} width={2 * w} height={2 * h} fill="#fff" />
          {rE > 0 ? <circle cx={eE.x} cy={eE.y} r={rE} fill="#000" /> : null}
          {rD > 0 ? <circle cx={eD.x} cy={eD.y} r={rD} fill="#000" /> : null}
        </mask>
        <filter id={`${id}-g`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={4} result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      <g mask={`url(#${id}-m)`}>
        <path
          d={`${rrect(-w / 2, -h / 2, w, h, rx)} ${dVao(vc.x, vc.y)}`}
          fillRule="evenodd"
          fill={fill}
          fillOpacity={fillOp * c01(p)}
        />
        {glow > 0.01 ? (
          <path
            d={rrect(-w / 2, -h / 2, w, h, rx)} fill="none" stroke={cor}
            strokeWidth={sw * 3} strokeOpacity={0.35 * glow} filter={`url(#${id}-g)`}
          />
        ) : null}
        <path
          d={rrect(-w / 2, -h / 2, w, h, rx)} fill="none" stroke={cor} strokeWidth={sw}
          strokeDasharray={perim} strokeDashoffset={perim * (1 - c01(p))} strokeLinecap="round"
        />
        <path
          d={dVao(vc.x, vc.y)} fill="none" stroke={cor} strokeWidth={sw * 0.75}
          strokeOpacity={0.9 * c01((p - 0.35) / 0.65)} strokeLinejoin="round"
        />
      </g>

      {rE > 0 ? (
        <path
          d={`M ${eE.x} ${eE.y - rE} A ${rE} ${rE} 0 0 1 ${eE.x} ${eE.y + rE}`}
          fill="none" stroke={cor} strokeWidth={sw} strokeLinecap="round"
        />
      ) : null}
      {rD > 0 ? (
        <path
          d={`M ${eD.x} ${eD.y - rD} A ${rD} ${rD} 0 0 0 ${eD.x} ${eD.y + rD}`}
          fill="none" stroke={cor} strokeWidth={sw} strokeLinecap="round"
        />
      ) : null}

      {comMarcas
        ? ([0, 1, 2] as const).map((i) => {
            const pl = c01(linhas[i]);
            if (pl <= 0.005) return null;
            const y = hairlineY(i);
            const a = c01(acesas[i]);
            return (
              <Traco
                key={i} x1={-PLACA.hairline.len / 2} y1={y} x2={PLACA.hairline.len / 2} y2={y}
                p={pl} w={PLACA.hairline.sw + a * 1.2} cor={cor} opacity={0.55 + 0.45 * a} halo={a > 0.3}
              />
            );
          })
        : null}

      {comMarcas && glifos[0] > 0.005 ? (
        <Glifo
          nome="etiquetapreco" cor={PLACA.entalhe.corEsq} tam={gl}
          x={eE.x - 60 * (1 - c01(glifos[0]))} y={eE.y} opacidade={c01(glifos[0])} peso={1.9}
        />
      ) : null}

      {comMarcas && glifos[1] > 0.005 ? (
        <g
          transform={`translate(${eD.x + 60 * (1 - c01(glifos[1])) - gl / 2} ${eD.y - gl / 2}) scale(${q})`}
          opacity={c01(glifos[1])}
        >
          <path
            d="M 8.6 9.2 a 3.6 3.6 0 1 1 5.8 2.9 c -1.6 1.1 -2.4 2.1 -2.4 3.9"
            fill="none" stroke={PLACA.entalhe.corDir} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round"
          />
          <circle cx={12} cy={19.4} r={1.15 + 0.9 * c01(pontoPulso)} fill={PLACA.entalhe.corDir} />
          {pontoPulso > 0.01 ? (
            <circle cx={12} cy={19.4} r={2.2 + 3.2 * c01(pontoPulso)} fill="none" stroke={PLACA.entalhe.corDir}
              strokeWidth={0.6} strokeOpacity={0.6 * (1 - c01(pontoPulso))} />
          ) : null}
        </g>
      ) : null}
    </g>
  );
};

export const Ficha: React.FC<{
  id: string;

  x: number;
  y: number;
  texto: string;
  cor?: string;
  ang?: number;

  blur?: number;
  op?: number;
  escala?: number;
}> = ({ id, x, y, texto, cor = KIN.gold, ang = 0, blur = 0, op = 1, escala = 1 }) => {
  if (op <= 0.005) return null;
  const { w, h, fs, rx, fillOp } = PLACA.ficha;
  const pergunta = texto === "";
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${escala})`} opacity={op}>
      {blur > 0.3 ? (
        <defs>
          <filter id={`${id}-b`} x="-30%" y="-60%" width="160%" height="220%">
            <feGaussianBlur stdDeviation={`${blur} 0.4`} />
          </filter>
        </defs>
      ) : null}
      <g filter={blur > 0.3 ? `url(#${id}-b)` : undefined}>
        <path d={rrect(-w / 2, -h / 2, w, h, rx)} fill={KIN.bg} fillOpacity={0.96} />
        <path d={rrect(-w / 2, -h / 2, w, h, rx)} fill={cor} fillOpacity={fillOp} stroke={cor} strokeWidth={2.2} />
        {pergunta ? (
          <g>
            <g transform={`translate(${-w / 2 + 14} ${-16}) scale(${32 / 24})`}>
              <path
                d="M 8.6 9.2 a 3.6 3.6 0 1 1 5.8 2.9 c -1.6 1.1 -2.4 2.1 -2.4 3.9"
                fill="none" stroke={KIN.cyan} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round"
              />
              <circle cx={12} cy={19.4} r={1.3} fill={KIN.cyan} />
            </g>
            <line x1={-w / 2 + 52} y1={-6} x2={w / 2 - 16} y2={-6} stroke={KIN.cyan} strokeWidth={3} strokeLinecap="round" strokeOpacity={0.8} />
            <line x1={-w / 2 + 52} y1={7} x2={w / 2 - 40} y2={7} stroke={KIN.cyan} strokeWidth={3} strokeLinecap="round" strokeOpacity={0.8} />
          </g>
        ) : (
          <text
            x={0} y={1} textAnchor="middle" dominantBaseline="central"
            fontFamily={SANS} fontWeight={800} fontSize={fs} fill={KIN.paper}
          >
            {texto}
          </text>
        )}
      </g>
    </g>
  );
};

export const Gancho: React.FC<{ cx: number; cy: number; p: number; escala?: number; cor?: string }> = ({
  cx, cy, p, escala = 1, cor = KIN.gold,
}) => {
  if (p <= 0.005) return null;
  const e = entalheXY("esq");
  const pd = penduradaXY();
  const y0 = e.y + PLACA.entalhe.r;
  const y1 = pd.y - PLACA.ficha.h / 2;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${escala})`}>
      <Traco x1={e.x} y1={y0} x2={e.x} y2={y1 - 6} p={p} w={2} cor={cor} opacity={0.8} />
      <path
        d={`M ${e.x - 6} ${y1 - 6} a 6 6 0 0 0 12 0`} fill="none" stroke={cor} strokeWidth={2}
        strokeLinecap="round" opacity={0.8 * c01((p - 0.7) / 0.3)}
      />
    </g>
  );
};

export const REGUA = {
  x0: 1500,
  x1: 1880,
  cy: 185,
  h: 30,
  sw: 3,
  n: 12,
  pad: 12,
  tiqueH: 14,
  cor: KIN.gold,

  faixa: [6, 9] as const,
  faixaCor: KIN.green,
  pontasCor: KIN.red,
} as const;

export const tiqueX = (i: number) =>
  REGUA.x0 + REGUA.pad + (i * (REGUA.x1 - REGUA.x0 - 2 * REGUA.pad)) / (REGUA.n - 1);
export const faixaX = (): [number, number] => [tiqueX(REGUA.faixa[0]), tiqueX(REGUA.faixa[1])];

export const Regua: React.FC<{

  p?: number;

  faixa?: number;

  limites?: number;

  pontas?: number;
  dx?: number;
  dy?: number;
  op?: number;
}> = ({ p = 1, faixa = 0, limites = 0, pontas = 0, dx = 0, dy = 0, op = 1 }) => {
  if (op <= 0.005 || p <= 0.005) return null;
  const { x0, x1, cy, h, sw, n, tiqueH, cor } = REGUA;
  const w = (x1 - x0) * c01(p);
  const [fa, fb] = faixaX();
  return (
    <g transform={`translate(${dx} ${dy})`} opacity={op}>
      {pontas > 0.01 ? (
        <g opacity={c01(pontas)}>
          <rect x={x0} y={cy - h / 2} width={fa - x0} height={h} fill={REGUA.pontasCor} fillOpacity={0.28} />
          <rect x={fb} y={cy - h / 2} width={x1 - fb} height={h} fill={REGUA.pontasCor} fillOpacity={0.28} />
        </g>
      ) : null}
      {faixa > 0.01 ? (
        <rect
          x={fa} y={cy - h / 2 - 2} width={fb - fa} height={h + 4} rx={3}
          fill={REGUA.faixaCor} fillOpacity={0.30 * c01(faixa)} stroke={REGUA.faixaCor} strokeOpacity={0.9 * c01(faixa)} strokeWidth={2}
        />
      ) : null}
      <rect x={x0} y={cy - h / 2} width={w} height={h} rx={4} fill={cor} fillOpacity={0.10} stroke={cor} strokeWidth={sw} />
      {Array.from({ length: n }, (_, i) => {
        const x = tiqueX(i);
        if (x > x0 + w) return null;
        const alto = i % 3 === 0;
        return (
          <line
            key={i} x1={x} y1={cy + h / 2 - (alto ? tiqueH : tiqueH * 0.55)} x2={x} y2={cy + h / 2 - 1}
            stroke={cor} strokeWidth={alto ? 2.2 : 1.6} strokeLinecap="round" strokeOpacity={0.95}
          />
        );
      })}
      {limites > 0.01
        ? [fa, fb].map((x, k) => (
            <line
              key={k} x1={x} y1={cy + h / 2 + 4} x2={x} y2={cy + h / 2 + 4 - 28 * c01(limites)}
              stroke={REGUA.faixaCor} strokeWidth={3} strokeLinecap="round"
            />
          ))
        : null}
    </g>
  );
};

export const PAQUIMETRO = { alt: 90, garraW: 10, hasteH: 8, cor: KIN.cyan, sw: 2.6, abertoPx: 150 } as const;

export const Paquimetro: React.FC<{
  id: string;
  x: number;
  cy: number;
  desce?: number;
  fecha?: number;

  bocaPx?: number;
  op?: number;
}> = ({ id, x, cy, desce = 1, fecha = 0, bocaPx = 128, op = 1 }) => {
  if (op <= 0.005 || desce <= 0.005) return null;
  const { alt, garraW, hasteH, cor, sw, abertoPx } = PAQUIMETRO;
  const meia = lerp(abertoPx, bocaPx, c01(fecha)) / 2;
  const topo = cy - alt / 2 - 60 * (1 - c01(desce));
  return (
    <g opacity={op * c01(desce)}>
      <defs>
        <filter id={`${id}-g`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={3} result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <g fill="none" stroke={cor} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" filter={`url(#${id}-g)`}>
        <rect x={x - meia - garraW} y={topo} width={2 * meia + 2 * garraW} height={hasteH} rx={2} />
        <rect x={x - meia - garraW} y={topo} width={garraW} height={alt} rx={2} />
        <rect x={x + meia} y={topo} width={garraW} height={alt} rx={2} />
      </g>
    </g>
  );
};

export const Agulha: React.FC<{ x: number; y0: number; y1: number; p: number; op?: number }> = ({
  x, y0, y1, p, op = 1,
}) => (
  <g opacity={op}>
    <Traco x1={x} y1={y0} x2={x} y2={y1} p={p} w={2.4} cor={KIN.cyan} halo />
    {p > 0.98 ? <circle cx={x} cy={y1} r={4} fill={KIN.cyan} /> : null}
  </g>
);

import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { clamp, KIN, SNAP, SUCK, useImpact } from "./fx";
import { Glifo } from "./glifosV2";

export const Traco: React.FC<{
  x1: number; y1: number; x2: number; y2: number;

  p?: number;
  w?: number; cor?: string; dash?: string; opacity?: number;

  halo?: boolean;
  linecap?: "butt" | "round";
}> = ({ x1, y1, x2, y2, p = 1, w = 3, cor = KIN.gold, dash, opacity = 1, halo, linecap = "round" }) => {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const comum = {
    x1, y1, x2, y2, stroke: cor, strokeLinecap: linecap,
    strokeDasharray: dash ?? len,
    strokeDashoffset: dash ? 0 : len * (1 - Math.max(0, Math.min(1, p))),
  } as const;
  return (
    <g opacity={opacity}>
      {halo && <line {...comum} strokeWidth={w * 3.2} opacity={0.18} />}
      <line {...comum} strokeWidth={w} />
    </g>
  );
};

export const TRILHO = {

  postosX: [260, 700, 1140, 1580] as const,
  trilhoY: 880,
  postoY: 700,

  postosXe09: [60, 170, 280, 390, 500, 610, 720, 830] as const,
  trilhoXe09: 20,
  trilhoYe09: 54,
  trilhoW: 940,
  stroke: 3,
  marcaH: 18,
  cor: "#5A6470",
  corPip: KIN.gold,
  pipD: 22,
  postoR: 26,
} as const;

export const Trilho: React.FC<{
  x1: number; x2: number; y: number;
  marcasX: readonly number[];
  p?: number; stroke?: number; cor?: string; marcaH?: number; opacity?: number;
}> = ({ x1, x2, y, marcasX, p = 1, stroke = TRILHO.stroke, cor = TRILHO.cor, marcaH = TRILHO.marcaH, opacity = 1 }) => {
  const cabeca = x1 + (x2 - x1) * Math.max(0, Math.min(1, p));
  return (
    <g opacity={opacity}>
      <Traco x1={x1} y1={y} x2={x2} y2={y} p={p} w={stroke} cor={cor} linecap="butt" />
      {marcasX.map((mx, i) =>
        mx > cabeca ? null : (
          <Traco key={i} x1={mx} y1={y - marcaH / 2} x2={mx} y2={y + marcaH / 2} w={stroke} cor={cor} linecap="butt" />
        ),
      )}
    </g>
  );
};

export const Posto: React.FC<{
  x: number; y: number;
  estado: "vazio" | "aceso" | "pulsando";
  forma?: "pip" | "cunha" | "anel" | "barra" | "cruz";
  fase?: number; r?: number; d?: number; cor?: string; corPip?: string; stroke?: number;

  p?: number;
}> = ({ x, y, estado, forma = "pip", fase = 0, r = TRILHO.postoR, d = TRILHO.pipD, cor = TRILHO.cor, corPip = TRILHO.corPip, stroke = 2, p = 1 }) => {
  const vivo = estado !== "vazio";
  const bat = estado === "pulsando" ? 1 + 0.12 * Math.sin(fase * Math.PI * 2) : 1;
  const s = interpolate(p, [0, 0.62, 1], [0.4, 1.14, 1], clamp) * bat;
  const k = d / 2;
  const glifo =
    forma === "cunha" ? <path d={`M ${-k} ${k} L 0 ${-k} L ${k} ${k} Z`} /> :
    forma === "anel" ? <circle r={k * 0.86} /> :
    forma === "barra" ? <rect x={-k} y={-k * 0.42} width={d} height={d * 0.42} /> :
    forma === "cruz" ? <path d={`M ${-k} 0 H ${k} M 0 ${-k} V ${k}`} /> :
    <path d={`M 0 ${-k} L ${k} 0 L 0 ${k} L ${-k} 0 Z`} />;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="none" stroke={cor} strokeWidth={stroke} opacity={vivo ? 0.9 : 0.45} />
      {vivo && p > 0.01 && (
        <g transform={`scale(${s})`} stroke={corPip} strokeWidth={2.5} fill={forma === "anel" || forma === "cruz" ? "none" : corPip}
           opacity={interpolate(p, [0, 0.3], [0, 1], clamp)}>
          <g opacity={0.22} strokeWidth={7}>{glifo}</g>
          {glifo}
        </g>
      )}
    </g>
  );
};

export const CELULA = {
  w: 180, h: 62, gap: 8,
  deitadaW: 58, deitadaH: 120, deitadaGap: 2,
  stroke: 2,
  cor: "#5A6470",
  corBloco: KIN.gold,
  corEspinha: KIN.cyan,
  espinhaW: 3,
} as const;

type ReguaGeo = { x: number; y: number; eixo: "vertical" | "horizontal"; w?: number; h?: number; gap?: number };

const dimsRegua = (o: ReguaGeo) => ({
  w: o.w ?? (o.eixo === "horizontal" ? CELULA.deitadaW : CELULA.w),
  h: o.h ?? (o.eixo === "horizontal" ? CELULA.deitadaH : CELULA.h),
  gap: o.gap ?? (o.eixo === "horizontal" ? CELULA.deitadaGap : CELULA.gap),
});

export const celulaXY = (i: number, o: ReguaGeo) => {
  const { w, h, gap } = dimsRegua(o);
  return o.eixo === "vertical"
    ? { x: o.x, y: o.y + i * (h + gap), w, h }
    : { x: o.x + i * (w + gap), y: o.y, w, h };
};

export const Regua: React.FC<ReguaGeo & {
  n: number; p?: number; pulso?: number;
  preenchidos?: number[]; stroke?: number; cor?: string; corBloco?: string;
  children?: React.ReactNode;
}> = (props) => {
  const { n, p = 1, pulso = 0, preenchidos = [], stroke = CELULA.stroke, cor = CELULA.cor, corBloco = CELULA.corBloco, children } = props;
  const respira = interpolate(pulso, [0, 1], [0.4, 0.55], clamp);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const local = Math.max(0, Math.min(1, p * n - i));
        if (local <= 0) return null;
        const c = celulaXY(i, props);
        const s = interpolate(local, [0, 0.62, 1], [0.86, 1.06, 1], { ...clamp, easing: SNAP });
        const cheio = preenchidos.includes(i);
        return (
          <g key={i} transform={`translate(${c.x + c.w / 2} ${c.y + c.h / 2}) scale(${s}) translate(${-c.w / 2} ${-c.h / 2})`}>
            <rect width={c.w} height={c.h} fill="none" stroke={cor} strokeWidth={stroke}
                  opacity={cheio ? 0.9 : local * (pulso > 0 ? respira : 0.9)} />
            {cheio && (
              <rect x={3} y={3} width={c.w - 6} height={c.h - 6} fill={corBloco} fillOpacity={0.9}
                    stroke={corBloco} strokeWidth={1.5} opacity={local} />
            )}
          </g>
        );
      })}
      {children}
    </g>
  );
};

export const BACIA = {
  bocaW: 250, fundoW: 170, h: 200, stroke: 3,
  razaoFundoBoca: 170 / 250,
  cor: KIN.gold,
  nivelFillOp: 0.22,

  tiqueFS: 28,

  correntes: { estrelas: KIN.gold, downloads: KIN.cyan, pessoas: KIN.green },
  tiques: { estrelas: "637", downloads: "4,23 mil", pessoas: "22" },
  marcaAlta: 1000,
  comportaTique: 500,

  nivelMeta: 0.62,
} as const;

export const estrelaPath = (r: number) => {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.44 : r;
    d += `${i ? "L" : "M"} ${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)} `;
  }
  return `${d}Z`;
};

export const baciaParedeEsq = (
  o: { x: number; y: number; escala?: number; bocaW?: number; fundoW?: number; h?: number },
  t: number,
) => {
  const e = o.escala ?? 1;
  const B = ((o.bocaW ?? BACIA.bocaW) * e) / 2;
  const F = ((o.fundoW ?? BACIA.fundoW) * e) / 2;
  const H = (o.h ?? BACIA.h) * e;
  return { x: o.x - (F + (B - F) * t), y: o.y + H * (1 - t), meia: F + (B - F) * t };
};

export const Bacia: React.FC<{
  x: number; y: number;
  escala?: number; bocaW?: number; fundoW?: number; h?: number;
  nivel?: number; stroke?: number; cor?: string;

  hachurado?: boolean; id?: string;

  tiqueFS?: number;

  p?: number;
  nivelFillOp?: number;
  tiques?: { t: number; rotulo: string; cor?: string }[];
  comporta?: { t: number; aberta: boolean };
  marcaAlta?: { t: number; rotulo: string; riscada?: boolean; fechada?: boolean };
  opacity?: number;
}> = ({
  x, y, escala = 1, bocaW = BACIA.bocaW, fundoW = BACIA.fundoW, h = BACIA.h,
  nivel = 0, stroke = BACIA.stroke, cor = BACIA.cor, hachurado, id = "bacia",
  tiqueFS = BACIA.tiqueFS, p = 1, nivelFillOp = BACIA.nivelFillOp,
  tiques = [], comporta, marcaAlta, opacity = 1,
}) => {
  const B = (bocaW * escala) / 2, F = (fundoW * escala) / 2, H = h * escala;
  const meiaLargura = (t: number) => F + (B - F) * t;
  const yDe = (t: number) => y + H * (1 - t);
  const nv = Math.max(0, Math.min(1, nivel));
  const parede = `M ${x - B} ${y} L ${x - F} ${y + H} L ${x + F} ${y + H} L ${x + B} ${y}`;
  const paredeLen = 2 * Math.hypot(B - F, H) + 2 * F;
  return (
    <g opacity={opacity}>
      {hachurado && (
        <defs>
          <pattern id={`hachura-${id}`} width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
            <line x1={0} y1={0} x2={0} y2={12} stroke={cor} strokeWidth={3} opacity={0.55} />
          </pattern>
        </defs>
      )}
      {nv > 0.004 && (
        <path
          d={`M ${x - meiaLargura(nv)} ${yDe(nv)} L ${x - F} ${y + H} L ${x + F} ${y + H} L ${x + meiaLargura(nv)} ${yDe(nv)} Z`}
          fill={hachurado ? `url(#hachura-${id})` : cor}
          fillOpacity={hachurado ? 1 : nivelFillOp}
        />
      )}
      {nv > 0.004 && <Traco x1={x - meiaLargura(nv)} y1={yDe(nv)} x2={x + meiaLargura(nv)} y2={yDe(nv)} w={stroke * 0.8} cor={cor} />}
      <path d={parede} fill="none" stroke={cor} strokeWidth={stroke} strokeLinejoin="round" strokeLinecap="round"
            strokeDasharray={paredeLen} strokeDashoffset={paredeLen * (1 - Math.max(0, Math.min(1, p)))} />
      {tiques.map((tq, i) => (
        <g key={i}>
          <Traco x1={x - meiaLargura(tq.t) - 16} y1={yDe(tq.t)} x2={x - meiaLargura(tq.t)} y2={yDe(tq.t)} w={2.5} cor={tq.cor ?? cor} />
          <text x={x - meiaLargura(tq.t) - 24} y={yDe(tq.t) + tiqueFS * 0.36} textAnchor="end"
                fontSize={tiqueFS} fontWeight={800} fill={tq.cor ?? cor}
                style={{ fontFamily: "Inter, system-ui, sans-serif" }}>
            {tq.rotulo}
          </text>
        </g>
      ))}
      {comporta && (
        <g transform={`translate(${x - meiaLargura(comporta.t)} ${yDe(comporta.t)})`}>
          <g transform={`rotate(${comporta.aberta ? -52 : 0})`}>
            <rect x={-4 * escala} y={-15 * escala} width={8 * escala} height={30 * escala}
                  fill={KIN.bg} stroke={cor} strokeWidth={2.5 * Math.sqrt(escala)} />
          </g>
          {comporta.aberta && <Traco x1={-6 * escala} y1={12 * escala} x2={-52 * escala} y2={30 * escala}
                                     w={2.5 * Math.sqrt(escala)} cor={cor} />}
        </g>
      )}
      {marcaAlta && (
        <g>
          <rect x={x - meiaLargura(marcaAlta.t) - 6 * escala} y={yDe(marcaAlta.t) - 6.5 * escala}
                width={meiaLargura(marcaAlta.t) * 2 + 12 * escala} height={13 * escala} fill={cor} fillOpacity={0.9} />
          {marcaAlta.riscada && (
            <Traco x1={x - 36 * escala} y1={yDe(marcaAlta.t) + 36 * escala}
                   x2={x + 36 * escala} y2={yDe(marcaAlta.t) - 36 * escala}
                   w={9 * Math.sqrt(escala)} cor={cor} opacity={0.9} linecap="butt" />
          )}
          {marcaAlta.fechada && (
            <rect x={x - meiaLargura(marcaAlta.t) - 4 * escala} y={yDe(marcaAlta.t) + 12 * escala}
                  width={8 * escala} height={30 * escala} fill={KIN.bg} stroke={cor} strokeWidth={2.5 * Math.sqrt(escala)} />
          )}
        </g>
      )}
    </g>
  );
};

export const TORRE = {
  ALTURA_UTIL: 1000,
  razao: 2.6,
  leds: 3,
  stroke: 4,
  cor: KIN.gold,
  corLed: KIN.green,
  corRack: KIN.cyan,
  escalas: { b6_01: 0.46, b6_02: 0.22, b6_04: 0.26, b6_07: 0.26 },

  luminanciaApagao: 0.18,
} as const;

export const torreCaixa = (escala: number) => {
  const h = TORRE.ALTURA_UTIL * escala;
  return { h, w: h / TORRE.razao };
};

export const Torre: React.FC<{
  x: number; y: number;
  estado: "viva" | "apagada" | "rack";
  escala?: number; frame?: number; fps?: number; hzLed?: number;
  cor?: string; corLed?: string; stroke?: number; luminancia?: number;

  ledsVivos?: number;
}> = ({
  x, y, estado, escala = TORRE.escalas.b6_01, frame = 0, fps = 30, hzLed = 0.8,
  cor, corLed = TORRE.corLed, stroke = TORRE.stroke, luminancia, ledsVivos = 99,
}) => {
  const rack = estado === "rack";
  const apagada = estado === "apagada";
  const lum = luminancia ?? (apagada ? TORRE.luminanciaApagao : 1);
  const linha = cor ?? (rack ? TORRE.corRack : TORRE.cor);
  const { h, w } = torreCaixa(escala);
  const morto = (i: number) => apagada || i >= ledsVivos;
  const pisca = (i: number) =>
    morto(i) ? 0.12 : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin((frame / fps) * hzLed * Math.PI * 2 + i * 2.1));
  const sw = Math.max(2, stroke * (escala / TORRE.escalas.b6_01));

  if (rack) {

    const RW = h * 1.05, LH = h * 0.26, GAP = h * 0.11;
    return (
      <g opacity={lum}>
        {[0, 1, 2].map((i) => {
          const ly = y - h + i * (LH + GAP);
          return (
            <g key={i}>
              <rect x={x - RW / 2} y={ly} width={RW} height={LH} rx={LH * 0.14} fill="none" stroke={linha} strokeWidth={sw} />
              <Traco x1={x - RW / 2 + RW * 0.34} y1={ly + LH * 0.5} x2={x + RW / 2 - RW * 0.08} y2={ly + LH * 0.5} w={sw * 0.5} cor={linha} opacity={0.45} />
              {[0, 1, 2, 3, 4].map((k) => (
                <circle key={k} cx={x - RW / 2 + RW * 0.07 + k * RW * 0.045} cy={ly + LH * 0.5} r={LH * 0.09}
                        fill={corLed} opacity={pisca(i * 3 + k)} />
              ))}
            </g>
          );
        })}
      </g>
    );
  }

  return (
    <g opacity={lum}>
      <rect x={x - w / 2} y={y - h} width={w} height={h} rx={w * 0.06} fill="none" stroke={linha} strokeWidth={sw} />
      <Traco x1={x - w / 2 + w * 0.16} y1={y - h + h * 0.09} x2={x + w / 2 - w * 0.16} y2={y - h + h * 0.09} w={sw * 0.7} cor={linha} opacity={0.7} />
      <rect x={x - w / 2 + w * 0.16} y={y - h + h * 0.17} width={w * 0.68} height={h * 0.05} fill="none" stroke={linha} strokeWidth={sw * 0.6} opacity={0.7} />
      {Array.from({ length: TORRE.leds }, (_, i) => (
        <circle key={i} cx={x + w * 0.26} cy={y - h + h * 0.32 + i * h * 0.07} r={w * 0.055}
                fill={morto(i) ? KIN.grid : corLed} opacity={pisca(i)} />
      ))}
      <Traco x1={x - w / 2 + w * 0.16} y1={y - h * 0.18} x2={x + w / 2 - w * 0.16} y2={y - h * 0.18} w={sw * 0.6} cor={linha} opacity={0.45} />
    </g>
  );
};

export const CHASSI = {
  padX: 10, padY: 15, gap: 10, stroke: 3, raio: 6,
  cor: KIN.gold,
  corCarcaca: "#5A6470",
  corBaiaCheia: KIN.ink,
  corSoquete: KIN.gold,

  e02: { x: 170, y: 70, w: 200, h: 250, baiaVazia: 2 },
} as const;

export const baiaRect = (
  i: number,
  c: { x: number; y: number; w: number; h: number; padX?: number; padY?: number; gap?: number },
) => {
  const padX = c.padX ?? CHASSI.padX, padY = c.padY ?? CHASSI.padY, gap = c.gap ?? CHASSI.gap;
  const w = (c.w - 2 * padX - gap) / 2, h = (c.h - 2 * padY - gap) / 2;
  return { x: c.x + padX + (i % 2) * (w + gap), y: c.y + padY + Math.floor(i / 2) * (h + gap), w, h };
};

export const Chassi: React.FC<{
  x: number; y: number; w: number; h: number;
  baias: ("cheia" | "vazia" | "acesa")[];

  p?: number;

  pulso?: number;
  cor?: string; stroke?: number; raio?: number; padX?: number; padY?: number; gap?: number;
}> = ({ x, y, w, h, baias, p = 1, pulso = 0, cor = CHASSI.corCarcaca, stroke = CHASSI.stroke, raio = CHASSI.raio, padX, padY, gap }) => {
  const perim = 2 * (w + h);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={raio} fill="none" stroke={cor} strokeWidth={stroke}
            strokeDasharray={perim} strokeDashoffset={perim * (1 - Math.max(0, Math.min(1, p)))} />
      {baias.map((estado, i) => {
        const b = baiaRect(i, { x, y, w, h, padX, padY, gap });
        if (estado === "cheia") {
          return <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx={3}
                       fill={CHASSI.corBaiaCheia} fillOpacity={0.35} stroke={CHASSI.corBaiaCheia} strokeWidth={1.5} opacity={p} />;
        }
        if (estado === "acesa") {
          return <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx={3}
                       fill={CHASSI.corSoquete} fillOpacity={0.3} stroke={CHASSI.corSoquete} strokeWidth={stroke} opacity={p} />;
        }
        return (
          <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx={3} fill="none"
                stroke={CHASSI.corSoquete} strokeWidth={2.5} strokeDasharray="9 7"
                opacity={p * interpolate(pulso, [0, 1], [0.4, 0.6], clamp)} />
        );
      })}
    </g>
  );
};

export const CONVERGENCIA = {
  easing: SUCK,
  frames: { e05: 10, b6_06: 14, b8_03: 11 },
  shake: 3.4, pulse: 0.18, flashPico: 0.42,
  ricochetN: 16, ricochetSpread: 150,
} as const;

export const convergir = (frame: number, fEncontro: number, frames: number) =>
  interpolate(frame - (fEncontro - frames), [0, frames], [0, 1], { ...clamp, easing: CONVERGENCIA.easing });

export const useEncontro = (frame: number, fps: number, impactFrame: number) =>
  useImpact(frame, fps, impactFrame, { shake: CONVERGENCIA.shake, pulse: CONVERGENCIA.pulse });

export const CIRCUITO = {
  A: [420, 700] as [number, number],
  C: [1230, 700] as [number, number],
  r: 64,
  idaTopoY: 460,
  voltaTopoY: 900,
  corIda: KIN.gold,
  corVolta: KIN.cyan,
  corQuebra: KIN.red,

  b6_05: { A: [400, 830] as [number, number], C: [1020, 830] as [number, number], r: 42, idaTopoY: 672, voltaTopoY: 905 },
} as const;

export const ctrlDoArco = (a: [number, number], c: [number, number], topoY: number): [number, number] =>
  [(a[0] + c[0]) / 2, (4 * topoY - a[1] - c[1]) / 2];

export const arcoPath = (a: [number, number], c: [number, number], topoY: number) => {
  const k = ctrlDoArco(a, c, topoY);
  return `M ${a[0]} ${a[1]} Q ${k[0]} ${k[1]} ${c[0]} ${c[1]}`;
};

export const pontoNoArco = (a: [number, number], c: [number, number], topoY: number, t: number) => {
  const k = ctrlDoArco(a, c, topoY), u = 1 - t;
  const x = u * u * a[0] + 2 * u * t * k[0] + t * t * c[0];
  const y = u * u * a[1] + 2 * u * t * k[1] + t * t * c[1];
  const dx = 2 * u * (k[0] - a[0]) + 2 * t * (c[0] - k[0]);
  const dy = 2 * u * (k[1] - a[1]) + 2 * t * (c[1] - k[1]);
  return { x, y, ang: (Math.atan2(dy, dx) * 180) / Math.PI };
};

export const comprimentoArco = (a: [number, number], c: [number, number], topoY: number) => {
  let L = 0, px = a[0], py = a[1];
  for (let i = 1; i <= 32; i++) {
    const q = pontoNoArco(a, c, topoY, i / 32);
    L += Math.hypot(q.x - px, q.y - py);
    px = q.x; py = q.y;
  }
  return L;
};

export const Arco: React.FC<{
  a: [number, number]; c: [number, number]; topoY: number;
  p?: number; w?: number; cor?: string; opacity?: number; dash?: string;
}> = ({ a, c, topoY, p = 1, w = 3, cor = CIRCUITO.corIda, opacity = 1, dash }) => {
  const L = comprimentoArco(a, c, topoY);
  return (
    <path d={arcoPath(a, c, topoY)} fill="none" stroke={cor} strokeWidth={w} strokeLinecap="round" opacity={opacity}
          strokeDasharray={dash ?? L} strokeDashoffset={dash ? 0 : L * (1 - Math.max(0, Math.min(1, p)))} />
  );
};

export const useFade = (durF: number, saidaF = 11) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [1, 9, durF - saidaF, durF - 2], [0, 1, 1, 0], clamp);
};

export const HORARIO = {
  neutro: "#5A6470",
  livre: KIN.green,
  tomado: KIN.gold,
  strokeNeutro: 2,
  strokeLivre: 2.6,
  strokeTomado: 2.6,
  fillTomado: 0.4,

  lacreFrac: 0.72,
} as const;

export type EstadoHorario = "neutro" | "livre" | "tomado";

export const Horario: React.FC<{
  x: number; y: number; w: number; h: number;
  estado: EstadoHorario;
  t?: number; lacre?: number; opacity?: number;

  brilho?: number;
  filtro?: string;
}> = ({ x, y, w, h, estado, t = 1, lacre = 0, opacity = 1, brilho = 0, filtro }) => {
  if (t <= 0 || opacity <= 0.004) return null;
  const cor = HORARIO[estado];
  const sw = estado === "neutro" ? HORARIO.strokeNeutro
    : estado === "livre" ? HORARIO.strokeLivre : HORARIO.strokeTomado;
  const s = interpolate(t, [0, 0.62, 1], [0.86, 1.06, 1], { ...clamp, easing: SNAP });
  const lado = Math.min(w, h) * HORARIO.lacreFrac;
  return (
    <g opacity={opacity}
       transform={`translate(${x + w / 2} ${y + h / 2}) scale(${s}) translate(${-w / 2} ${-h / 2})`}>
      {brilho > 0.01 && (
        <rect width={w} height={h} rx={2} fill="none" stroke={cor}
              strokeWidth={sw * 3.4} opacity={0.2 * brilho} />
      )}
      {estado === "tomado" && (
        <rect x={2} y={2} width={w - 4} height={h - 4} rx={2}
              fill={cor} fillOpacity={HORARIO.fillTomado} stroke="none" />
      )}
      <rect width={w} height={h} rx={2} fill="none" stroke={cor} strokeWidth={sw} filter={filtro} />
      {estado === "tomado" && lacre > 0.01 && (
        <g opacity={Math.min(1, lacre * 1.4)}>
          <Glifo nome="lacre" cor={cor}
                 tam={lado * interpolate(lacre, [0, 0.55, 1], [1.5, 0.9, 1], clamp)}
                 x={w / 2} y={h / 2} peso={2.4} />
        </g>
      )}
    </g>
  );
};

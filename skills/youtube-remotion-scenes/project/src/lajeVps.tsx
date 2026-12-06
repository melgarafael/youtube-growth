import React from "react";
import { interpolate } from "remotion";
import { clamp, KIN, GlowDefs, OUT } from "./fx";
import { Glifo } from "./glifosV2";
import { Tr } from "./kitEnxameLoja";

export const MORTO = "#5A6470";

export const LAJE = {
  cor: KIN.gold,
  corCostura: KIN.cyan,
  corNoAr: KIN.green,
  corPe: MORTO,
  corMorto: MORTO,
  sw: 3,

  espessura: 0.1,

  skew: 0.0625,

  pe: 0.8,
  opFantasma: 0.45,
  dashFantasma: "8 6",
  modulo: { w: 140, h: 84, r: 0.14, glifo: "painel", ponto: "whatsapp", leds: 3 },
  tile: { tam: 56, r: 0.18, glifo: "avatar" },
  caixa: { w: 200, h: 130, tampa: 0.22, lacreY: 0.55, dashDivisoria: "6 5" },
  camara: { dash: "10 8", op: 0.45, tiqueW: 14 },
  celula: { w: 18, h: 14, gap: 4, opApagada: 0.4 },
  flutua: { amp: 3, hz: 0.8 },
} as const;

export const ZONA_D = { x: 1450, y: 0, w: 470, h: 360 } as const;
export const ZONA_A = { x: 0, y: 0, w: 440, h: 520 } as const;
export type Zona = { x: number; y: number; w: number; h: number };
export const local = (z: Zona, X: number, Y: number) => ({ x: X - z.x, y: Y - z.y });
export const aoQuadro = (z: Zona, x: number, y: number) => ({ x: x + z.x, y: y + z.y });

export const POSES = {

  maquinaNoAr: {
    chao: { x0: 520, x1: 1400, y: 780 },
    laje: { cx: 960, y: 700, w: 640, h: 60 },
    modulo: { w: 240, h: 140, glifo: 64 },
    sobe: 180,
    cavalete: { x1: 720, x2: 1200, yTravessa: 600, yChao: 780, ar: 20 },
    sombra: { x0: 760, x1: 1200 },
  },

  pequenaD: { laje: { cx: 1685, y: 320, w: 220 }, modulo: { cx: 1685, cy: 240 } },

  topologia: {
    pergunta: { y: 250, xs: [1500, 1600, 1700, 1800], lajeW: 80, camaraH: 60, caixa: { w: 44, h: 30 }, tile: 40, interrog: { x: 1685, y: 80, h: 70 } },
    unica: {
      y: 640, xs: [480, 800, 1120, 1440], lajeW: 240, lajeH: 26, camaraH: 160, caixa: { w: 120, h: 80 }, tile: 56,
      interrog: { x: 960, y: 150, h: 110 },
      fusao: { cx: 960, w: 640, h: 60, camara: { w: 640, h: 400 }, caixa: { w: 480, h: 260 }, sobe: 20 },
    },
    privacidade: {
      laje: { cx: 1685, y: 250, w: 370, h: 14 }, camaraH: 100, caixa: { w: 340, h: 80 }, tile: 28, cadeado: 28,
      partes: [1500, 1600, 1700, 1800], fundo: { y: 170, escala: 0.7, op: 0.5 },
    },
    comecando: { cx: 1685, y: 230, laje: { w: 130, h: 14 }, caixa: { w: 120, h: 70 }, sobe: 12 },
  },

  camaraDeRam: {
    laje: { cx: 280, y: 900, w: 260, h: 22 }, camaraW: 240, unidade: 120, tetoY: { gb2: 660, gb4: 420 },
    caixa: { w: 200, h17: 204, h18: 216 }, tiles: { xs: [220, 340], ys: [470, 580], tam: 56 },
  },
} as const;

export type LajeGeo = {
  cx: number; y: number; w: number; h: number; skew: number;
   x0: number; x1: number;
   xf0: number; xf1: number; yf: number;
   pes: { x: number; y0: number; y1: number }[];
  centro: { x: number; y: number };
  d: string;
};

export const lajeGeo = (cx: number, y: number, w: number, o: { h?: number; skew?: number } = {}): LajeGeo => {
  const h = o.h ?? w * LAJE.espessura;
  const skew = o.skew ?? w * LAJE.skew;
  const x0 = cx - w / 2, x1 = cx + w / 2;
  const xf0 = x0 + skew, xf1 = x1 + skew, yf = y + h;
  const pe = h * LAJE.pe;
  const pes = [x0 + w * 0.08, x0 + w * 0.36, x0 + w * 0.64, x0 + w * 0.92].map((px, i) => ({
    x: px + skew * (i < 2 ? 0.55 : 0.85), y0: yf, y1: yf + pe,
  }));
  return {
    cx, y, w, h, skew, x0, x1, xf0, xf1, yf, pes,
    centro: { x: cx + skew / 2, y: y + h / 2 },
    d: `M${x0} ${y} L${x1} ${y} L${xf1} ${yf} L${xf0} ${yf} Z`,
  };
};

export const slotsX = (n: number, cx: number, passo: number): number[] =>
  Array.from({ length: n }, (_, i) => cx + (i - (n - 1) / 2) * passo);

export const fusaoLajes = (t: number, xs: number[], w: number, cxAlvo: number, wAlvo: number) =>
  xs.map((x) => ({ cx: x + (cxAlvo - x) * t, w: w + (wAlvo - w) * t }));

export const flutua = (frame: number, amp: number = LAJE.flutua.amp, hz: number = LAJE.flutua.hz, fase = 0) =>
  amp * Math.sin((frame / 30) * hz * Math.PI * 2 + fase);

export type Tomada = { at: number; cx: number; cy: number; sc: number; trans?: number };
const EASE_CAM = (t: number) => t * t * (3 - 2 * t);
export const cameraVirtual = (tomadas: Tomada[], frame: number) => {
  const s = [...tomadas].sort((a, b) => a.at - b.at);
  const p0 = s[0] ?? { at: 0, cx: 960, cy: 540, sc: 1 };
  let cx = p0.cx, cy = p0.cy, sc = p0.sc;
  for (let i = 1; i < s.length; i++) {
    const k = s[i]!;
    const t = interpolate(frame, [k.at, k.at + (k.trans ?? 26)], [0, 1], { ...clamp, easing: EASE_CAM });
    cx += (k.cx - cx) * t; cy += (k.cy - cy) * t; sc += (k.sc - sc) * t;
  }
  return { cx, cy, sc };
};

export const camTransformEm = (cam: { cx: number; cy: number; sc: number }, vp: Zona) =>
  `translate(${vp.x + vp.w / 2 - cam.cx * cam.sc} ${vp.y + vp.h / 2 - cam.cy * cam.sc}) scale(${cam.sc})`;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const LajeDefs: React.FC<{ id?: string }> = ({ id = "laje" }) => (
  <defs>
    <GlowDefs id={`${id}-glow`} std={3} />
    <GlowDefs id={`${id}-forte`} std={6} />
  </defs>
);

export type EstadoLaje = "fantasma" | "solida";
export const Laje: React.FC<{
  g: LajeGeo;
   p?: number;
  estado?: EstadoLaje;
   costura?: number;
  corCostura?: string;
   grade?: number;
   shimmer?: number;
   verga?: number;
   sombra?: number;
  yChao?: number;
  cor?: string; sw?: number; op?: number;
}> = ({ g, p = 1, estado = "solida", costura = 1, corCostura = LAJE.corCostura, grade = 0, shimmer = -1, verga = 0, sombra = 0, yChao, cor = LAJE.cor, sw = LAJE.sw, op = 1 }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const fant = estado === "fantasma";
  const d = verga > 0
    ? `M${g.x0} ${g.y} Q${g.cx} ${g.y + verga * 2} ${g.x1} ${g.y} L${g.xf1} ${g.yf} Q${g.cx + g.skew} ${g.yf + verga * 2} ${g.xf0} ${g.yf} Z`
    : g.d;
  const yc = yChao ?? g.pes[0]!.y1;
  return (
    <g opacity={op * (fant ? LAJE.opFantasma : 1)}>
      {sombra > 0.01 && (
        <ellipse cx={g.centro.x} cy={yc} rx={(g.w / 2) * sombra} ry={g.h * 0.25 * sombra}
                 fill={MORTO} opacity={0.3 * sombra} />
      )}
      {g.pes.map((pe, i) => (
        <line key={i} x1={pe.x} y1={pe.y0} x2={pe.x} y2={pe.y0 + (pe.y1 - pe.y0) * Math.min(1, p * 1.6)}
              stroke={LAJE.corPe} strokeWidth={Math.max(1.5, sw * 0.6)} strokeLinecap="round"
              opacity={0.85} />
      ))}
      {grade > 0.01 && (
        <g opacity={0.2 * grade}>
          {[0.25, 0.5, 0.75].map((f) => (
            <line key={f} x1={lerp(g.x0, g.xf0, f)} y1={lerp(g.y, g.yf, f)} x2={lerp(g.x1, g.xf1, f)} y2={lerp(g.y, g.yf, f)}
                  stroke={cor} strokeWidth={1} strokeDasharray="4 4" />
          ))}
          {[0.2, 0.4, 0.6, 0.8].map((f) => (
            <line key={f} x1={lerp(g.x0, g.x1, f)} y1={g.y} x2={lerp(g.xf0, g.xf1, f)} y2={g.yf}
                  stroke={cor} strokeWidth={1} strokeDasharray="4 4" />
          ))}
        </g>
      )}
      {fant ? (
        <path d={d} fill="none" stroke={cor} strokeWidth={sw * 0.8} strokeDasharray={LAJE.dashFantasma}
              strokeLinejoin="round" pathLength={1000}
              strokeDashoffset={p < 0.999 ? 1000 * (1 - p) : undefined} />
      ) : (
        <Tr d={d} cor={cor} sw={sw} draw={p} fill={0.06} halo={3} />
      )}
      {costura > 0.01 && p > 0.6 && (
        <g opacity={costura}>
          <line x1={g.xf0} y1={g.yf} x2={g.xf1} y2={g.yf} stroke={corCostura} strokeWidth={sw * 2.2} strokeOpacity={0.22} strokeLinecap="round" />
          <line x1={g.xf0} y1={g.yf} x2={g.xf1} y2={g.yf} stroke={corCostura} strokeWidth={Math.max(2, sw * 0.7)} strokeLinecap="round" />
        </g>
      )}
      {shimmer >= 0 && shimmer <= 1 && (
        <path d={d} fill="url(#lajeShimmer)" opacity={0.55}
              transform={`translate(${(shimmer - 0.5) * g.w * 1.4} 0)`} />
      )}
      {shimmer >= 0 && shimmer <= 1 && (
        <defs>
          <linearGradient id="lajeShimmer" x1="0" x2="1">
            <stop offset="0.35" stopColor="#FFF3D6" stopOpacity="0" />
            <stop offset="0.5" stopColor="#FFF3D6" stopOpacity="0.9" />
            <stop offset="0.65" stopColor="#FFF3D6" stopOpacity="0" />
          </linearGradient>
        </defs>
      )}
    </g>
  );
};

export const Camara: React.FC<{
   x: number; y: number; w: number; h: number;
  p?: number; op?: number; cor?: string;

  regua?: { n: number; passo: number; cor?: string };

  teto?: { h: number; p?: number; cor?: string; brilho?: number };

  flex?: number; tinta?: { cor: string; op: number };
  sw?: number;
}> = ({ x, y, w, h, p = 1, op = 1, cor = KIN.cyan, regua, teto, flex = 0, tinta, sw = 2 }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const x0 = x - w / 2, x1 = x + w / 2, yt = y - h;
  const bow = 10 * flex;
  const esq = `M${x0} ${y} Q${x0 - bow} ${y - h / 2} ${x0} ${yt}`;
  const dir = `M${x1} ${y} Q${x1 + bow} ${y - h / 2} ${x1} ${yt}`;
  return (
    <g opacity={op}>
      {tinta && tinta.op > 0.01 && (
        <rect x={x0} y={yt} width={w} height={h} fill={tinta.cor} opacity={tinta.op * 0.4} />
      )}
      <g fill="none" stroke={cor} strokeWidth={sw} strokeOpacity={LAJE.camara.op} strokeDasharray={LAJE.camara.dash}
         pathLength={1000} strokeDashoffset={p < 0.999 ? 1000 * (1 - p) : undefined}>
        <path d={esq} />
        <path d={dir} />
      </g>
      <line x1={x0} y1={y} x2={x1} y2={y} stroke={cor} strokeWidth={sw} strokeOpacity={LAJE.camara.op * 1.4} />
      {regua && Array.from({ length: regua.n }, (_, i) => {
        const yy = y - (i + 1) * regua.passo;
        return yy < yt - 1 ? null : (
          <line key={i} x1={x0 - LAJE.camara.tiqueW} y1={yy} x2={x0} y2={yy}
                stroke={regua.cor ?? cor} strokeWidth={2} opacity={0.9 * Math.min(1, p * 1.3)} />
        );
      })}
      {teto && (teto.p ?? 1) > 0.01 && (
        <g>
          <line x1={x0} y1={y - teto.h} x2={x0 + w * (teto.p ?? 1)} y2={y - teto.h}
                stroke={teto.cor ?? KIN.gold} strokeWidth={3} strokeLinecap="round" />
          {(teto.brilho ?? 0) > 0.01 && (
            <line x1={x0} y1={y - teto.h} x2={x0 + w * (teto.p ?? 1)} y2={y - teto.h}
                  stroke={teto.cor ?? KIN.gold} strokeWidth={9} strokeOpacity={0.25 * (teto.brilho ?? 0)} strokeLinecap="round" />
          )}
        </g>
      )}
    </g>
  );
};

export type CaixaGeo = { x: number; y: number; w: number; h: number };

export const compartimentoXY = (i: number, c: CaixaGeo, divisorias: number) => {
  const n = divisorias + 1;
  const cw = c.w / n;
  return { x: c.x - c.w / 2 + cw * (i + 0.5), y: c.y - c.h * (1 - LAJE.caixa.tampa) / 2 };
};

export const Caixa: React.FC<{
   x: number; y: number; w?: number; h?: number;
  p?: number;
   tampa?: number;
   lacre?: number;
  divisorias?: number; divisoriasSolidas?: boolean;
   brilho?: number;
   compressao?: number;
  estado?: "solida" | "fantasma";
  cor?: string; corLacre?: string; sw?: number; op?: number; glow?: string;
}> = ({ x, y, w = LAJE.caixa.w, h = LAJE.caixa.h, p = 1, tampa = 1, lacre = 0, divisorias = 0, divisoriasSolidas = false, brilho = -1, compressao = 0, estado = "solida", cor = LAJE.cor, corLacre = KIN.cyan, sw = LAJE.sw, op = 1, glow }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const th = h * LAJE.caixa.tampa;
  const bh = h - th;
  const x0 = x - w / 2;
  const r = Math.min(8, h * 0.06);
  const yTampa = y - bh - th - (1 - tampa) * h * 0.35;
  const corpoD = `M${x0} ${y - bh} H${x0 + w} V${y - r} Q${x0 + w} ${y} ${x0 + w - r} ${y} H${x0 + r} Q${x0} ${y} ${x0} ${y - r} Z`;
  const tampaD = `M${x0 - w * 0.03} ${yTampa + th} V${yTampa + r} Q${x0 - w * 0.03} ${yTampa} ${x0 - w * 0.03 + r} ${yTampa} H${x0 + w * 1.03 - r} Q${x0 + w * 1.03} ${yTampa} ${x0 + w * 1.03} ${yTampa + r} V${yTampa + th} Z`;
  const fant = estado === "fantasma";
  const sc = 1 - 0.06 * compressao;
  const yl = y - bh * LAJE.caixa.lacreY;
  const perim = 2 * (w + bh);
  return (
    <g opacity={op * (fant ? LAJE.opFantasma : 1)} transform={`translate(${x} ${y}) scale(${sc}) translate(${-x} ${-y})`}>
      <Tr d={corpoD} cor={cor} sw={sw} draw={p} fill={0.08} halo={3} dash={fant ? LAJE.dashFantasma : undefined} />
      {divisorias > 0 && Array.from({ length: divisorias }, (_, i) => {
        const dx = x0 + (w / (divisorias + 1)) * (i + 1);
        return (
          <line key={i} x1={dx} y1={y - 2} x2={dx} y2={y - bh * Math.min(1, p)} stroke={cor} strokeWidth={2}
                strokeDasharray={divisoriasSolidas ? undefined : LAJE.caixa.dashDivisoria} opacity={0.9} />
        );
      })}
      <Tr d={tampaD} cor={cor} sw={sw} draw={p} fill={0.12} halo={3} dash={fant ? LAJE.dashFantasma : undefined} />
      <line x1={x - w * 0.12} y1={yTampa + th / 2} x2={x + w * 0.12} y2={yTampa + th / 2} stroke={cor} strokeWidth={sw * 0.8} strokeLinecap="round" opacity={0.8} />
      {lacre > 0.01 && (
        <g>
          <line x1={x0 - 4} y1={yl} x2={x0 - 4 + (w + 8) * lacre} y2={yl} stroke={corLacre} strokeWidth={sw * 2.4} strokeOpacity={0.22} strokeLinecap="round" />
          <line x1={x0 - 4} y1={yl} x2={x0 - 4 + (w + 8) * lacre} y2={yl} stroke={corLacre} strokeWidth={2.5} strokeLinecap="round" />
        </g>
      )}
      {brilho >= 0 && brilho <= 1 && (
        <rect x={x0} y={y - bh} width={w} height={bh} fill="none" stroke="#FFF3D6" strokeWidth={sw + 1}
              strokeDasharray={`${perim * 0.18} ${perim}`} strokeDashoffset={-perim * brilho} opacity={0.9} strokeLinecap="round" />
      )}
    </g>
  );
};

export type EstadoModulo = "fantasma" | "solido";
export const ModuloSistema: React.FC<{
   x: number; y: number; w?: number; h?: number;
  estado?: EstadoModulo;
   leds?: number[];
   segmentos?: string[];
   whats?: number;
   pulso?: number;
  p?: number; op?: number; cor?: string; sw?: number; glifo?: string; glow?: string;
}> = ({ x, y, w = LAJE.modulo.w, h = LAJE.modulo.h, estado = "solido", leds, segmentos, whats = 0, pulso = 1, p = 1, op = 1, cor = LAJE.cor, sw = LAJE.sw, glifo = LAJE.modulo.glifo, glow }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const fant = estado === "fantasma";
  const x0 = x - w / 2, y0 = y - h;
  const r = h * LAJE.modulo.r;
  const d = `M${x0 + r} ${y0} H${x0 + w - r} Q${x0 + w} ${y0} ${x0 + w} ${y0 + r} V${y - r} Q${x0 + w} ${y} ${x0 + w - r} ${y} H${x0 + r} Q${x0} ${y} ${x0} ${y - r} V${y0 + r} Q${x0} ${y0} ${x0 + r} ${y0} Z`;
  const pontoR = Math.max(3, h * 0.07);
  return (
    <g opacity={op * (fant ? LAJE.opFantasma : 1)} transform={`translate(${x} ${y}) scale(${pulso}) translate(${-x} ${-y})`}>
      <Tr d={d} cor={cor} sw={sw} draw={p} fill={fant ? 0 : 0.1} halo={3} dash={fant ? LAJE.dashFantasma : undefined} />
      {segmentos && segmentos.map((c, i) => (
        <rect key={i} x={x0 + w * (0.14 + i * 0.26)} y={y0 + h * 0.2} width={w * 0.2} height={h * 0.6} rx={3}
              fill={c} fillOpacity={0.18} stroke={c} strokeWidth={1.6} />
      ))}
      {!segmentos && p > 0.5 && (
        <Glifo nome={glifo} cor={cor} tam={h * 0.62} x={x - w * 0.06} y={y - h / 2} peso={1.6} opacidade={fant ? 0.8 : 1} filtro={glow} />
      )}
      {leds && leds.map((l, i) => (
        <circle key={i} cx={x0 + w * 0.12 + i * pontoR * 2.6} cy={y0 + h * 0.16} r={pontoR * 0.55}
                fill={KIN.green} opacity={0.15 + 0.85 * l} />
      ))}
      <g transform={`translate(${x0 + w - pontoR * 2.4} ${y - pontoR * 2.4})`}>
        <circle r={pontoR * 1.9} fill={KIN.green} opacity={0.35 * whats} />
        <Glifo nome={LAJE.modulo.ponto} cor={whats > 0.5 ? KIN.green : cor} tam={pontoR * 2.6} peso={2} opacidade={fant ? 0.7 : 1} />
      </g>
    </g>
  );
};

export const TileCliente: React.FC<{
   x: number; y: number; tam?: number;
  aceso?: number; p?: number; tracejado?: boolean; glifo?: string;
  cor?: string; corAceso?: string; op?: number; glow?: string;
}> = ({ x, y, tam = LAJE.tile.tam, aceso = 0, p = 1, tracejado = false, glifo = LAJE.tile.glifo, cor = MORTO, corAceso = LAJE.cor, op = 1, glow }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const c = aceso > 0.5 ? corAceso : cor;
  const r = tam * LAJE.tile.r;
  return (
    <g opacity={op} transform={`translate(${x} ${y}) scale(${Math.min(1, p)})`} filter={aceso > 0.5 ? glow : undefined}>
      <rect x={-tam / 2} y={-tam / 2} width={tam} height={tam} rx={r} fill={corAceso} fillOpacity={0.12 * aceso}
            stroke={c} strokeWidth={Math.max(1.6, tam * 0.045)} strokeDasharray={tracejado ? "5 4" : undefined} />
      <Glifo nome={glifo} cor={c} tam={tam * 0.6} peso={1.7} />
    </g>
  );
};

export const Cavalete: React.FC<{
  x1: number; x2: number; yTravessa: number; yChao: number;
  p?: number; tremor?: number; dissolve?: number; cor?: string; sw?: number; op?: number;
}> = ({ x1, x2, yTravessa, yChao, p = 1, tremor = 0, dissolve = 0, cor = MORTO, sw = 3, op = 1 }) => {
  if (p <= 0.001 || op <= 0.005 || dissolve >= 0.999) return null;
  const tx = tremor ? Math.sin(yTravessa * 7.3) * tremor : 0;
  const frags = 18;
  const y1 = yChao - (yChao - yTravessa) * Math.min(1, p * 1.5);
  return (
    <g opacity={op} transform={`translate(${tx} 0)`}>
      {dissolve < 0.01 ? (
        <g fill="none" stroke={cor} strokeWidth={sw} strokeDasharray="10 8" strokeLinecap="round">
          <line x1={x1} y1={yChao} x2={x1} y2={y1} />
          <line x1={x2} y1={yChao} x2={x2} y2={y1} />
          {p > 0.66 && <line x1={x1} y1={yTravessa} x2={x1 + (x2 - x1) * Math.min(1, (p - 0.66) * 3)} y2={yTravessa} />}
        </g>
      ) : (
        Array.from({ length: frags }, (_, i) => {
          const t = i / (frags - 1);
          const onT = i < 6 ? { x: x1, y: lerp(yChao, yTravessa, (i + 0.5) / 6) }
            : i < 12 ? { x: x2, y: lerp(yChao, yTravessa, (i - 6 + 0.5) / 6) }
            : { x: lerp(x1, x2, (i - 12 + 0.5) / 6), y: yTravessa };
          const dy = 40 * dissolve * (0.7 + 0.6 * ((i * 7) % 5) / 5);
          return (
            <line key={i} x1={onT.x} y1={onT.y + dy} x2={onT.x + (i >= 12 ? 14 : 0)} y2={onT.y + dy + (i >= 12 ? 0 : 14)}
                  stroke={cor} strokeWidth={sw} strokeLinecap="round" opacity={(1 - dissolve) * (0.6 + 0.4 * t)}
                  style={{ filter: `blur(${dissolve * 2}px)` }} />
          );
        })
      )}
    </g>
  );
};

export const Celulas: React.FC<{
   x: number; y: number; n: number;
   acesas?: number;
  w?: number; h?: number; gap?: number; cor?: string; op?: number;
}> = ({ x, y, n, acesas = n, w = LAJE.celula.w, h = LAJE.celula.h, gap = LAJE.celula.gap, cor = LAJE.cor, op = 1 }) => {
  const total = n * w + (n - 1) * gap;
  return (
    <g opacity={op}>
      {Array.from({ length: n }, (_, i) => {
        const a = Math.max(0, Math.min(1, acesas - i));
        return (
          <rect key={i} x={x - total / 2 + i * (w + gap)} y={y - h / 2} width={w} height={h} rx={2}
                fill={cor} fillOpacity={LAJE.celula.opApagada + (1 - LAJE.celula.opApagada) * a}
                stroke={cor} strokeWidth={1} strokeOpacity={0.5 + 0.5 * a} />
        );
      })}
    </g>
  );
};

export const Onda: React.FC<{ x: number; y: number; r0: number; r1: number; t: number; cor?: string; sw?: number; opMax?: number }> =
  ({ x, y, r0, r1, t, cor = KIN.green, sw = 2.5, opMax = 0.6 }) =>
    t <= 0 || t >= 1 ? null : (
      <circle cx={x} cy={y} r={r0 + (r1 - r0) * OUT(t)} fill="none" stroke={cor} strokeWidth={sw}
              opacity={opMax * (1 - t)} />
    );

export const Chao: React.FC<{ x0: number; x1: number; y: number; p?: number; cor?: string; sw?: number; op?: number }> =
  ({ x0, x1, y, p = 1, cor = MORTO, sw = 2, op = 1 }) =>
    p <= 0.001 ? null : <line x1={x0} y1={y} x2={x0 + (x1 - x0) * p} y2={y} stroke={cor} strokeWidth={sw} opacity={op} strokeLinecap="round" />;

export const verificaLajeVps = (): string[] => {
  const erros: string[] = [];
  const g = lajeGeo(960, 700, 640, { h: 60 });
  if (g.x0 !== 640 || g.x1 !== 1280) erros.push(`laje full: aresta superior ${g.x0}→${g.x1}, esperado 640→1280`);
  if (g.xf0 !== 680 || g.yf !== 760) erros.push(`laje full: aresta frontal ${g.xf0} y${g.yf}, esperado 680 y760`);
  const s = slotsX(4, 1650, 100);
  if (s.join() !== "1500,1600,1700,1800") erros.push(`slotsX: ${s.join()}`);
  const f = fusaoLajes(1, [480, 800, 1120, 1440], 240, 960, 640);
  if (f.some((l) => l.cx !== 960 || l.w !== 640)) erros.push("fusaoLajes(1) não converge em 960/640");
  return erros;
};

export const pousaNaLaje = (g: LajeGeo, fx = 0.5) => ({ x: g.x0 + (g.x1 - g.x0) * fx, y: g.y });

export const POSES_06SET = {
  "u2-06": { cx: 1808, y: 330, w: 170 },
  "u5-02": { cx: 250, y: 248, w: 300 },
  "u5-03": { cx: 250, y: 248, w: 300 },
  "u5-04": { cx: 305, y: 650, w: 230 },
  "u5-08": { cx: 330, y: 200, w: 230 },
  "u6-01": { cx: 290, y: 380, w: 300 },
  "u6-08": { cx: 1610, y: 520, w: 280 },
  "u6-09": { cx: 1620, y: 470, w: 280 },
  "u6-10": { cx: 290, y: 380, w: 300 },
  "u6-11": { cx: 1610, y: 560, w: 280 },
  "u7-09": { cx: 1500, y: 430, w: 190 },
  "u7-10": { cx: 835, y: 580, w: 190 },
} as const;
export type PoseId = keyof typeof POSES_06SET;
export const poseLaje = (id: PoseId): LajeGeo => {
  const p = POSES_06SET[id];
  return lajeGeo(p.cx, p.y, p.w);
};

export type FaseVps = "nascendo" | "apagada" | "acesa" | "cheia" | "silencio" | "morta";
export type PlanoFase = {
  corpo: string; corCostura: string; costura: number; grade: number;
  camara: number; modulo: "nenhum" | "fantasma" | "solido"; whats: number;
  ponto: "apagado" | "pisca" | "travado";
};
export const FASE_VPS: Record<FaseVps, PlanoFase> = {

  nascendo: { corpo: LAJE.cor, corCostura: KIN.cyan, costura: 0, grade: 0.2, camara: 0.35, modulo: "nenhum", whats: 0, ponto: "apagado" },

  apagada: { corpo: LAJE.cor, corCostura: KIN.cyan, costura: 0.25, grade: 0.35, camara: 0.5, modulo: "nenhum", whats: 0, ponto: "apagado" },

  acesa: { corpo: LAJE.cor, corCostura: KIN.green, costura: 1, grade: 0.5, camara: 0.75, modulo: "solido", whats: 0, ponto: "pisca" },

  cheia: { corpo: LAJE.cor, corCostura: KIN.green, costura: 1, grade: 0.6, camara: 0.9, modulo: "solido", whats: 1, ponto: "travado" },

  silencio: { corpo: LAJE.cor, corCostura: KIN.cyan, costura: 0.18, grade: 0.25, camara: 0.6, modulo: "fantasma", whats: 0, ponto: "apagado" },

  morta: { corpo: MORTO, corCostura: MORTO, costura: 0, grade: 0.12, camara: 0.3, modulo: "fantasma", whats: 0, ponto: "apagado" },
};

export const PontoStatus: React.FC<{
  x: number; y: number; r?: number;
  estado?: "apagado" | "pisca" | "travado";
   t?: number;
  op?: number; glow?: string;
}> = ({ x, y, r = 6, estado = "apagado", t = 0, op = 1, glow }) => {
  if (op <= 0.005) return null;
  const aceso = estado !== "apagado";
  const cor = aceso ? KIN.green : MORTO;
  const brilho = estado === "pisca" ? t : estado === "travado" ? 0.75 + 0.25 * t : 0;
  return (
    <g opacity={op}>
      {brilho > 0.01 && <circle cx={x} cy={y} r={r * (1.9 + 0.9 * brilho)} fill={cor} opacity={0.22 * brilho} />}
      <circle cx={x} cy={y} r={r} fill={aceso ? cor : "none"} fillOpacity={aceso ? 0.35 + 0.65 * brilho : 0}
              stroke={cor} strokeWidth={2} opacity={aceso ? 1 : 0.7} filter={brilho > 0.4 ? glow : undefined} />
    </g>
  );
};

export const Plaquinha: React.FC<{
   x: number; y: number; w?: number; h?: number;
   entalhes?: number;
  estado?: "gravada" | "chegando" | "instalada";
  p?: number; cor?: string; op?: number; glow?: string;
}> = ({ x, y, w = 54, h = 30, entalhes = 3, estado = "gravada", p = 1, cor = LAJE.cor, op = 1, glow }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const c = estado === "instalada" ? KIN.green : cor;
  const x0 = x - w / 2, y0 = y - h / 2, r = 4;
  const d = `M${x0 + r} ${y0} H${x0 + w - r} Q${x0 + w} ${y0} ${x0 + w} ${y0 + r} V${y0 + h - r} Q${x0 + w} ${y0 + h} ${x0 + w - r} ${y0 + h} H${x0 + r} Q${x0} ${y0 + h} ${x0} ${y0 + h - r} V${y0 + r} Q${x0} ${y0} ${x0 + r} ${y0} Z`;
  const passo = w / (entalhes + 1);
  return (
    <g opacity={op} filter={estado === "instalada" ? glow : undefined}>
      <Tr d={d} cor={c} sw={2.4} draw={p} fill={estado === "chegando" ? 0.04 : 0.14}
          dash={estado === "chegando" ? LAJE.dashFantasma : undefined} halo={2.6} />
      {p > 0.55 && Array.from({ length: entalhes }, (_, i) => (
        <line key={i} x1={x0 + passo * (i + 1)} y1={y0 + h * 0.26} x2={x0 + passo * (i + 1)} y2={y0 + h * 0.74}
              stroke={c} strokeWidth={2.6} strokeLinecap="round" opacity={0.55 + 0.45 * Math.min(1, (p - 0.55) * 2.5)} />
      ))}
    </g>
  );
};

export const Vao: React.FC<{
  x1: number; x2: number; y: number; p?: number;
   acende?: number;
  cor?: string; op?: number;
}> = ({ x1, x2, y, p = 1, acende = 0, cor = KIN.cyan, op = 1 }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const c = acende > 0.5 ? KIN.green : cor;
  const xe = x1 + (x2 - x1) * Math.min(1, p);
  const t = 7;
  return (
    <g opacity={op}>
      <line x1={x1} y1={y - t} x2={x1} y2={y + t} stroke={c} strokeWidth={2.2} strokeLinecap="round" />
      <line x1={xe} y1={y - t} x2={xe} y2={y + t} stroke={c} strokeWidth={2.2} strokeLinecap="round" opacity={p} />
      <line x1={x1} y1={y} x2={xe} y2={y} stroke={c} strokeWidth={4.5} strokeOpacity={0.2} strokeLinecap="round" />
      <line x1={x1} y1={y} x2={xe} y2={y} stroke={c} strokeWidth={2} strokeDasharray="5 4" strokeLinecap="round" />
    </g>
  );
};

export const MaquinaVps: React.FC<{
  g: LajeGeo; fase?: FaseVps;
   p?: number;
   pulso?: number;
   dy?: number;
   carcaca?: number;
   camara?: number;
   modulo?: boolean;
   chao?: number;
   corCostura?: string;
   costura?: number;
   tPonto?: number;
  op?: number; sw?: number; glow?: string;
}> = ({ g, fase = "apagada", p = 1, pulso = 1, dy = 0, carcaca = 0, camara, modulo, chao = 0, corCostura, costura, tPonto = 0, op = 1, sw = LAJE.sw, glow }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const f = FASE_VPS[fase];
  const hCam = camara ?? g.w * 0.30 * f.camara;
  const verModulo = modulo ?? f.modulo !== "nenhum";
  const mw = g.w * 0.46, mh = g.w * 0.2;
  const ponto = pousaNaLaje(g, 0.5);
  return (
    <g opacity={op} transform={`translate(0 ${dy}) translate(${g.centro.x} ${g.centro.y}) scale(${pulso}) translate(${-g.centro.x} ${-g.centro.y})`}>
      {chao > 0.001 && <Chao x0={g.x0 - g.w * 0.02} x1={g.xf1 + g.w * 0.04} y={g.pes[0]!.y1 + 6} p={chao} />}
      {carcaca > 0.005 && <path d={g.d} fill={KIN.bg} opacity={carcaca} />}
      {hCam > 2 && (
        <Camara x={ponto.x} y={g.y} w={g.w * 0.78} h={hCam} p={p} op={0.55 + 0.45 * f.camara}
                cor={fase === "morta" ? MORTO : KIN.cyan} sw={2} />
      )}
      <Laje g={g} p={fase === "nascendo" ? Math.min(p, 0.8) : p} estado={fase === "morta" ? "fantasma" : "solida"}
            costura={(costura ?? f.costura) * Math.min(1, p * 1.4)} corCostura={corCostura ?? f.corCostura}
            grade={f.grade} cor={f.corpo} sw={sw} />
      {verModulo && (
        <ModuloSistema x={ponto.x} y={g.y - 2} w={mw} h={mh}
                       estado={f.modulo === "fantasma" ? "fantasma" : "solido"}
                       whats={f.whats} p={Math.min(1, Math.max(0, p * 1.6 - 0.6))}
                       cor={f.corpo} sw={Math.max(2, sw - 0.6)} glow={glow} />
      )}
      <PontoStatus x={g.xf0 + g.w * 0.055} y={g.yf - g.h * 0.42} r={Math.max(3.5, Math.min(g.h * 0.3, g.w * 0.022))}
                   estado={f.ponto} t={tPonto} op={Math.min(1, p * 2)} glow={glow} />
    </g>
  );
};

export const verificaExtensao06set = (): string[] => {
  const erros: string[] = [];
  (Object.keys(POSES_06SET) as PoseId[]).forEach((id) => {
    const g = poseLaje(id);
    if (g.x0 < 0 || g.xf1 > 1916) erros.push(`${id}: laje ${g.x0}→${g.xf1} sai do quadro de 1916 px`);
    if (g.pes[0]!.y1 > 1080) erros.push(`${id}: pés terminam em ${g.pes[0]!.y1}`);
  });
  const fases: FaseVps[] = ["nascendo", "apagada", "acesa", "cheia", "silencio", "morta"];
  fases.forEach((f) => { if (!FASE_VPS[f]) erros.push(`fase ${f} ausente na tabela`); });
  if (FASE_VPS.acesa.corCostura !== KIN.green) erros.push("fase `acesa` tem que trocar a costura para verde");
  if (FASE_VPS.morta.corpo !== MORTO) erros.push("fase `morta` tem que usar MORTO");
  return erros;
};


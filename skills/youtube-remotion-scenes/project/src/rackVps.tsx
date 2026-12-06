import React from "react";
import { interpolate } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, KIN, OUT, PISO } from "./fx";
import { Torre, TORRE, torreCaixa, Traco } from "./kitAgenda";
import { Glifo } from "./glifosV2";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const RACKVPS = {

  ALTURA_UTIL: TORRE.ALTURA_UTIL,
  razao: TORRE.razao,
  leds: TORRE.leds,

  escalas: { b4_01: 0.3, b5_03: 0.26, b5_13: 0.26 },
  cor: TORRE.cor,
  corRack: TORRE.corRack,
  corLed: TORRE.corLed,

  corMorta: "#5A6470",
  corTunel: KIN.cyan,

  anel: { tiques: 24, folga: 1.27, setorGraus: 76 },

  tunel: { r0: 30, r1: 108, staggerAnel: 3 },
} as const;

export const escalaParaAltura = (alturaPx: number) => alturaPx / RACKVPS.ALTURA_UTIL;

export const laminaFrac = (n: number) => {
  const d = 37 * Math.max(1, n) - 11;
  return { LH: 26 / d, GAP: 11 / d };
};

export type FormaRack = "torre" | "rack";
export type EstadoRack = "apagado" | "ligado" | "rack" | "morto";
export type EstadoBaia = "vazia" | "ocupada";

export type GeoRack = {
  forma: FormaRack;

  x: number; y: number;
  escala: number;

  h: number; w: number;

  caixa: { x: number; y: number; w: number; h: number };
  base: { x: number; y: number };
  topo: { x: number; y: number };
  centro: { x: number; y: number };
  faceEsq: { x: number; y: number };
  faceDir: { x: number; y: number };
  n: number;

  baia: (i: number) => { x: number; y: number; w: number; h: number };

  led: (i: number) => { x: number; y: number; r: number };

  anel: { cx: number; cy: number; r: number };

  etiqueta: { x: number; y: number };

  stroke: number;
};

export const rackGeo = (
  x: number, y: number, escala: number, forma: FormaRack = "torre", n = 3,
): GeoRack => {
  const { h, w: wv } = torreCaixa(escala);
  const rack = forma === "rack";
  const w = rack ? h * 1.05 : wv;
  const { LH, GAP } = laminaFrac(n);
  const stroke = Math.max(2, TORRE.stroke * (escala / TORRE.escalas.b6_01));
  return {
    forma, x, y, escala, h, w,
    caixa: { x: x - w / 2, y: y - h, w, h },
    base: { x, y },
    topo: { x, y: y - h },
    centro: { x, y: y - h / 2 },
    faceEsq: { x: x - w / 2, y: y - h / 2 },
    faceDir: { x: x + w / 2, y: y - h / 2 },
    n: rack ? n : RACKVPS.leds,
    baia: (i: number) => ({ x: x - w / 2, y: y - h + i * (LH + GAP) * h, w, h: LH * h }),
    led: (i: number) => ({ x: x + wv * 0.26, y: y - h + h * 0.32 + i * h * 0.07, r: wv * 0.055 }),
    anel: { cx: x, cy: y - h / 2, r: (h / 2) * RACKVPS.anel.folga },
    etiqueta: { x, y: y + h * 0.1 },
    stroke,
  };
};

const pisca = (i: number, frame: number, fps: number, hz: number) =>
  0.35 + 0.65 * (0.5 + 0.5 * Math.sin((frame / fps) * hz * Math.PI * 2 + i * 2.1));

export const Rack: React.FC<{
  g: GeoRack;
  estado?: EstadoRack;

  cor?: string;
  corLed?: string;

  coresLed?: string[];

  baias?: EstadoBaia[];

  brilho?: number;

  ledsVivos?: number;
  frame?: number; fps?: number; hzLed?: number;
}> = ({ g, estado = "ligado", cor, corLed = RACKVPS.corLed, coresLed, baias, brilho = 1, ledsVivos = 99, frame = 0, fps = 30, hzLed = 0.8 }) => {
  const morto = estado === "morto";
  const linha = cor ?? (morto ? RACKVPS.corMorta : g.forma === "rack" ? RACKVPS.corRack : RACKVPS.cor);
  const lum = brilho * (estado === "apagado" ? TORRE.luminanciaApagao : 1);

  if (g.forma === "torre") {
    return (
      <g opacity={lum}>
        <Torre
          x={g.x} y={g.y} estado={estado === "apagado" ? "apagada" : "viva"} escala={g.escala}
          frame={frame} fps={fps} hzLed={hzLed} cor={linha}
          corLed={morto ? RACKVPS.corMorta : corLed} luminancia={1}
          ledsVivos={morto ? 0 : ledsVivos}
        />
        {!morto && coresLed?.map((c, i) => {
          const l = g.led(i);
          return <circle key={i} cx={l.x} cy={l.y} r={l.r} fill={c} opacity={pisca(i, frame, fps, hzLed)} />;
        })}
      </g>
    );
  }

  return (
    <g opacity={lum}>
      {Array.from({ length: g.n }, (_, i) => (
        <Baia key={i} g={g} i={i} estado={baias?.[i] ?? "ocupada"} cor={linha}
              corLed={morto ? RACKVPS.corMorta : corLed} frame={frame} fps={fps} hzLed={hzLed} />
      ))}
    </g>
  );
};

export const Baia: React.FC<{
  g: GeoRack; i: number;
  estado?: EstadoBaia;
  cor?: string; corLed?: string;
  glifo?: string; corGlifo?: string;

  p?: number;
  frame?: number; fps?: number; hzLed?: number;
}> = ({ g, i, estado = "ocupada", cor = RACKVPS.corRack, corLed = RACKVPS.corLed, glifo, corGlifo, p = 1, frame = 0, fps = 30, hzLed = 0.8 }) => {
  const b = g.baia(i);
  const sw = g.stroke;
  const cheia = estado === "ocupada";
  return (
    <g opacity={p}>
      <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={b.h * 0.14}
            fill={KIN.bg} stroke={cor} strokeWidth={sw} strokeOpacity={cheia ? 1 : 0.3} />
      {cheia ? (
        <>
          <Traco x1={b.x + b.w * 0.34} y1={b.y + b.h * 0.5} x2={b.x + b.w * 0.92} y2={b.y + b.h * 0.5}
                 w={sw * 0.5} cor={cor} opacity={0.45} />
          {[0, 1, 2, 3, 4].map((k) => (
            <circle key={k} cx={b.x + b.w * 0.07 + k * b.w * 0.045} cy={b.y + b.h * 0.5} r={b.h * 0.09}
                    fill={corLed} opacity={pisca(i * 3 + k, frame, fps, hzLed)} />
          ))}
        </>
      ) : (
        <Traco x1={b.x + b.w * 0.1} y1={b.y + b.h * 0.78} x2={b.x + b.w * 0.9} y2={b.y + b.h * 0.78}
               w={sw * 0.5} cor={cor} opacity={0.22} />
      )}
      {glifo && (
        <Glifo nome={glifo} cor={corGlifo ?? cor} tam={b.h * 0.62}
               x={b.x + b.w * 0.2} y={b.y + b.h * 0.5} />
      )}
    </g>
  );
};

export const Modulo: React.FC<{
  x: number; y: number; w: number; h: number;
  cor?: string; glifo?: string; corGlifo?: string;
  opacidade?: number; meia?: boolean; stroke?: number;
}> = ({ x, y, w, h, cor = RACKVPS.cor, glifo, corGlifo, opacidade = 1, meia, stroke = 3 }) => {
  const hh = meia ? h * 0.5 : h;
  return (
    <g opacity={opacidade}>
      <rect x={x - w / 2} y={y - hh / 2} width={w} height={hh} rx={hh * 0.16}
            fill={KIN.bg} fillOpacity={0.94} stroke={cor} strokeWidth={stroke} />
      {!meia && glifo && (
        <Glifo nome={glifo} cor={corGlifo ?? cor} tam={Math.min(w, hh) * 0.66} x={x} y={y} />
      )}
    </g>
  );
};

export const Anel24h: React.FC<{
  cx: number; cy: number; r: number;
  cor?: string; corSetor?: string;
  p?: number; volta?: number;
  setorGraus?: number; tiques?: number;
  stroke?: number;
}> = ({ cx, cy, r, cor = RACKVPS.cor, corSetor, p = 1, volta = 0, setorGraus = RACKVPS.anel.setorGraus, tiques = RACKVPS.anel.tiques, stroke = 3 }) => {
  const pol = (deg: number, rr: number) => ({
    x: cx + rr * Math.sin((deg * Math.PI) / 180),
    y: cy - rr * Math.cos((deg * Math.PI) / 180),
  });
  const ang = Math.min(1, Math.max(0, volta)) * 360;
  const circ = 2 * Math.PI * r;
  const trilha = Math.min(setorGraus, Math.max(0, ang));
  const rBanda = r * 0.85;
  const b0 = pol(ang - trilha, rBanda), b1 = pol(ang, rBanda);
  const cabeca = pol(ang, r);
  const k = r / 190;
  return (
    <g opacity={p}>
      {volta > 0.001 && (
        <path d={`M ${b0.x} ${b0.y} A ${rBanda} ${rBanda} 0 ${trilha > 180 ? 1 : 0} 1 ${b1.x} ${b1.y}`}
              fill="none" stroke={corSetor ?? cor} strokeWidth={r * 0.26} opacity={0.14} />
      )}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={cor} strokeWidth={stroke} strokeOpacity={0.34}
              strokeDasharray={circ} strokeDashoffset={circ * (1 - p)}
              transform={`rotate(-90 ${cx} ${cy})`} />
      {Array.from({ length: Math.max(2, tiques) }, (_, i) => i).map((i) => {
        const a = (i * 360) / tiques;
        const maior = i % 6 === 0;
        const bat = i === 0;
        const r0 = bat ? r - 26 * k : r - (maior ? 19 * k : 12 * k);
        const r1 = bat ? r + 10 * k : r;
        const a0 = pol(a, r0), a1 = pol(a, r1);
        const passou = ang >= a && volta > 0.001;
        return (
          <line key={i} x1={a0.x} y1={a0.y} x2={a1.x} y2={a1.y} stroke={cor}
                strokeWidth={bat ? stroke * 1.9 : maior ? stroke * 1.15 : stroke * 0.7}
                strokeLinecap="round" opacity={(passou ? 0.95 : 0.4) * p} />
        );
      })}
      {volta > 0.001 && (
        <>
          {[1, 2].map((n) => {
            const e = pol(ang - n * 5, r);
            return <circle key={n} cx={e.x} cy={e.y} r={5.5 * k} fill={cor} opacity={0.16 / n} />;
          })}
          <circle cx={cabeca.x} cy={cabeca.y} r={6 * k} fill={cor} />
        </>
      )}
    </g>
  );
};

export const tunelEixo = (
  de: { x: number; y: number }, para: { x: number; y: number },
  r0: number = RACKVPS.tunel.r0, r1: number = RACKVPS.tunel.r1,
) => ({
  ang: (Math.atan2(para.y - de.y, para.x - de.x) * 180) / Math.PI,
  comprimento: Math.hypot(para.x - de.x, para.y - de.y),
  ponto: (t: number) => ({ x: de.x + (para.x - de.x) * t, y: de.y + (para.y - de.y) * t }),
  raio: (t: number) => r0 + (r1 - r0) * t,
});

export const Tunel: React.FC<{
  de: { x: number; y: number }; para: { x: number; y: number };
  p?: number;
  cor?: string;

  aneis?: number;
  r0?: number; r1?: number;

  trafego?: number; fase?: number; corTrafego?: string;
  stroke?: number;
}> = ({ de, para, p = 1, cor = RACKVPS.corTunel, aneis = 16, r0, r1, trafego = 0, fase = 0, corTrafego = RACKVPS.cor, stroke = 2.6 }) => {
  const e = tunelEixo(de, para, r0, r1);
  const vivos = Array.from({ length: aneis }, (_, i) => i / (aneis - 1)).filter((t) => t <= p + 1e-6);
  const contas = 16;
  return (
    <g>
      {vivos.map((t, i) => {
        const c = e.ponto(t), rr = e.raio(t);
        return (
          <ellipse key={i} cx={c.x} cy={c.y} rx={rr * 0.3} ry={rr}
                   transform={`rotate(${e.ang} ${c.x} ${c.y})`}
                   fill="none" stroke={cor} strokeWidth={stroke} opacity={0.22 + 0.42 * t} />
        );
      })}
      {trafego > 0.01 && (
        <g opacity={trafego}>
          {Array.from({ length: contas }, (_, i) => {
            const t = (fase * 0.017 + i / contas) % 1;
            const c = e.ponto(t);
            return <circle key={`a${i}`} cx={c.x} cy={c.y - e.raio(t) * 0.34} r={stroke * 1.9} fill={cor} opacity={0.85} />;
          })}
          {Array.from({ length: contas }, (_, i) => {
            const t = 1 - ((fase * 0.013 + i / contas) % 1);
            const c = e.ponto(t);
            return <circle key={`b${i}`} cx={c.x} cy={c.y + e.raio(t) * 0.34} r={stroke * 1.9} fill={corTrafego} opacity={0.7} />;
          })}
        </g>
      )}
    </g>
  );
};

export const notebookGeo = (x: number, y: number, escala = 1) => ({
  x, y, escala,
  tela: { x: x - 177.5 * escala, y: y - 305 * escala, w: 350 * escala, h: 210 * escala },
  teclado: { x: x - 197.5 * escala, y: y - 83 * escala, w: 395 * escala, h: 83 * escala, chanfro: 26 * escala },
  boca: { x: x - 2.5 * escala, y: y - 200 * escala },
  tecla: (k: number) => ({ x: x - 123.5 * escala + k * 88 * escala, y: y - 61 * escala, w: 64 * escala, h: 30 * escala }),
});

export const Notebook: React.FC<{
  x: number; y: number; escala?: number;
  cor?: string;

  teclas?: number[];
  brilho?: number; stroke?: number;
}> = ({ x, y, escala = 1, cor = RACKVPS.cor, teclas, brilho = 1, stroke = 4 }) => {
  const g = notebookGeo(x, y, escala);
  const t = g.teclado, sw = stroke * escala;
  return (
    <g opacity={brilho} stroke={cor} strokeWidth={sw} fill="none" strokeLinejoin="round">
      <rect x={g.tela.x} y={g.tela.y} width={g.tela.w} height={g.tela.h} rx={10 * escala} />
      <polygon points={`${t.x},${t.y + t.h} ${t.x + t.chanfro},${t.y} ${t.x + t.w - t.chanfro},${t.y} ${t.x + t.w},${t.y + t.h}`} />
      {[0, 1, 2].map((k) => {
        const q = g.tecla(k), a = teclas?.[k] ?? 0;
        return (
          <rect key={k} x={q.x} y={q.y + a * 7 * escala} width={q.w} height={q.h} rx={5 * escala}
                strokeWidth={a > 0.4 ? sw * 1.5 : sw} opacity={0.55 + a * 0.45} />
        );
      })}
    </g>
  );
};

export const Pasta: React.FC<{
  x: number; y: number; tam: number;
  cor?: string; p?: number; stroke?: number;
}> = ({ x, y, tam, cor = RACKVPS.cor, p = 1, stroke = 3 }) => {
  const w = tam, h = tam * 0.74;
  const abre = Math.max(0, Math.min(1.15, p));
  const escY = interpolate(abre, [0, 1], [0.18, 1], clamp);
  const abaH = h * 0.26 * escY;
  const x0 = x - w / 2, y0 = y + h / 2;
  const corpoH = h * escY;
  return (
    <g opacity={Math.min(1, abre * 2.2)}>
      <path d={`M ${x0} ${y0 - corpoH} l 0 ${-abaH} l ${w * 0.44} 0 l ${w * 0.12} ${abaH * 0.7}`}
            fill={KIN.bg} fillOpacity={0.92} stroke={cor} strokeWidth={stroke} strokeLinejoin="round" />
      <rect x={x0} y={y0 - corpoH} width={w} height={corpoH} rx={Math.max(2, w * 0.05)}
            fill={KIN.bg} fillOpacity={0.92} stroke={cor} strokeWidth={stroke} />
      <Traco x1={x0 + w * 0.06} y1={y0 - corpoH * 0.34} x2={x0 + w * 0.94} y2={y0 - corpoH * 0.34}
             w={stroke * 0.7} cor={cor} opacity={0.45 * escY} />
    </g>
  );
};

export const EtiquetaPreco: React.FC<{
  x: number; y: number;
  texto: string;
  corpo?: number; cor?: string; p?: number; quedaPx?: number; stroke?: number;
}> = ({ x, y, texto, corpo = 44, cor = RACKVPS.cor, p = 1, quedaPx = 46, stroke = 3 }) => {
  const c = Math.max(PISO, corpo);
  const w = texto.length * c * 0.62 + c * 1.5;
  const h = c * 1.5;
  const dy = interpolate(p, [0, 1], [-quedaPx, 0], { ...clamp, easing: OUT });
  const bico = h * 0.42;
  return (
    <g opacity={interpolate(p, [0, 0.35], [0, 1], clamp)} transform={`translate(0 ${dy})`}>
      <path d={`M ${x - w / 2 + bico} ${y - h / 2} L ${x + w / 2} ${y - h / 2} L ${x + w / 2} ${y + h / 2}
                L ${x - w / 2 + bico} ${y + h / 2} L ${x - w / 2} ${y} Z`}
            fill={KIN.bg} fillOpacity={0.94} stroke={cor} strokeWidth={stroke} strokeLinejoin="round" />
      <circle cx={x - w / 2 + bico * 0.72} cy={y} r={h * 0.11} fill="none" stroke={cor} strokeWidth={stroke * 0.8} />
      <text x={x + bico * 0.42} y={y + c * 0.35} textAnchor="middle" fill={cor}
            style={{ font: `800 ${c}px ${SANS}`, letterSpacing: 1 }}>{texto}</text>
    </g>
  );
};

export const Cordao: React.FC<{
  de: { x: number; y: number }; para: { x: number; y: number };

  p?: number;

  rompe?: number;
  cor?: string; w?: number;
}> = ({ de, para, p = 1, rompe = 0, cor = RACKVPS.corMorta, w = 4 }) => {
  const px = de.x + (para.x - de.x) * p, py = de.y + (para.y - de.y) * p;
  if (rompe <= 0.001) {
    return <Traco x1={de.x} y1={de.y} x2={px} y2={py} w={w} cor={cor} opacity={0.85} />;
  }
  const mx = (de.x + px) / 2, my = (de.y + py) / 2;
  const recuo = interpolate(rompe, [0, 1], [0, 34], { ...clamp, easing: OUT });
  const cai = interpolate(rompe, [0, 1], [0, 22], clamp);
  const op = interpolate(rompe, [0, 0.7, 1], [0.85, 0.6, 0], clamp);
  return (
    <g opacity={op}>
      <Traco x1={de.x} y1={de.y} x2={mx - recuo} y2={my + cai * 0.3} w={w} cor={cor} />
      <Traco x1={mx + recuo} y1={my + cai} x2={px} y2={py + cai} w={w} cor={cor} />
    </g>
  );
};

export const Corrente: React.FC<{

  x: number; yBase: number; yTopo?: number;

  tensao?: number;
  cor?: string; elos?: number;
}> = ({ x, yBase, yTopo = -40, tensao = 0, cor = RACKVPS.corMorta, elos = 9 }) => {

  const folga = interpolate(tensao, [0, 1], [1, 0.86], clamp);
  const passo = ((yBase - yTopo) / elos) * folga;
  const w = interpolate(tensao, [0, 1], [7, 9.5], clamp);
  return (
    <g stroke={cor} strokeWidth={w} fill="none">
      {Array.from({ length: elos }, (_, i) => {
        const cy = yBase - i * passo - passo * 0.42;
        const balanco = (1 - tensao) * Math.sin(i * 0.9) * passo * 0.16;
        return (
          <ellipse key={i} cx={x + balanco} cy={cy} rx={passo * 0.26} ry={passo * 0.42}
                   opacity={0.55 + 0.35 * tensao} />
        );
      })}
    </g>
  );
};

export const EstruturaAlheia: React.FC<{
  x: number; y: number; w: number; h: number;
  cor?: string; p?: number; catraca?: number; stroke?: number;
}> = ({ x, y, w, h, cor = RACKVPS.corMorta, p = 1, catraca = 0, stroke = 3 }) => {
  const cols = 4, rows = 5;
  const escurece = interpolate(catraca, [0, 1], [1, 0.62], clamp);
  return (
    <g opacity={p * escurece}>
      <rect x={x - w / 2} y={y - h} width={w} height={h} fill={KIN.bg} fillOpacity={0.9}
            stroke={cor} strokeWidth={stroke} />
      {Array.from({ length: cols - 1 }, (_, i) => (
        <line key={`c${i}`} x1={x - w / 2 + ((i + 1) * w) / cols} y1={y - h}
              x2={x - w / 2 + ((i + 1) * w) / cols} y2={y} stroke={cor} strokeWidth={stroke * 0.5} opacity={0.5} />
      ))}
      {Array.from({ length: rows - 1 }, (_, i) => (
        <line key={`r${i}`} x1={x - w / 2} y1={y - h + ((i + 1) * h) / rows}
              x2={x + w / 2} y2={y - h + ((i + 1) * h) / rows} stroke={cor} strokeWidth={stroke * 0.5} opacity={0.5} />
      ))}
      {catraca > 0.01 && (
        <g stroke={cor} strokeWidth={stroke * 1.8} fill="none" strokeLinecap="round" opacity={catraca}>
          <line x1={x - w / 2 - 8} y1={y - h * 0.5} x2={x - w / 2 - 8 + (w + 16) * Math.min(1, catraca)} y2={y - h * 0.5} />
          {[0.25, 0.75].map((t, i) => (
            <line key={i} x1={x - w / 2 + w * t} y1={y - h * 0.5 - 12} x2={x - w / 2 + w * t} y2={y - h * 0.5 + 12} />
          ))}
        </g>
      )}
    </g>
  );
};

{
  const { LH, GAP } = laminaFrac(3);
  if (Math.abs(LH - 0.26) > 1e-12 || Math.abs(GAP - 0.11) > 1e-12) {
    throw new Error(`rackVps: laminaFrac(3) = ${LH}/${GAP}, divergiu do Torre estado="rack" (0,26/0,11)`);
  }
}

import React from "react";
import { KIN } from "./fx";
import { Glifo } from "./glifosV2";
import { Tr } from "./kitEnxameLoja";
import { LAJE, LajeGeo, MORTO, lajeGeo } from "./lajeVps";

export const PORTA = {
  w: 34, h: 56, r: 3, sw: 2.6,
  cor: KIN.gold, corPonto: MORTO, corPontoAceso: KIN.gold, corRisco: KIN.gold,
  pontos: 6, pontoR: 2.2, pontoGapFx: 0.15, fendaFy: 0.3,
  macaneta: { fx: 0.72, fy: 0.55, r: 2.4 },
  telinha: { w: 120, h: 70, fill: "#05070A", cor: MORTO, sw: 2, cursor: { w: 14, h: 24, cor: KIN.cyan } },
  feixe: { cor: KIN.cyan, sw: 3, dash: "8 7" },
  glifos: { ip: "pinolocal", senha: "chave", humano: "avatar", ia: "nucleo", porta: "portao", repo: "repo" },
} as const;

export const portaNaLaje = (g: LajeGeo, h: number = PORTA.h, fx: number = 0.5) => ({ x: g.xf0 + (g.xf1 - g.xf0) * fx, y: g.yf + h });

export const fendaXY = (p: { x: number; y: number; h?: number }) => ({ x: p.x, y: p.y - (p.h ?? PORTA.h) * (1 - PORTA.fendaFy) });

export const fendaGap = (w: number = PORTA.w) => w * PORTA.pontoGapFx;

export const Porta: React.FC<{
   x: number; y: number; w?: number; h?: number;
   abertura?: number;
   pontosAcesos?: number;
   pontosPiscando?: number;
   risco?: number;
   chave?: { op: number; giro?: number };
  p?: number; pulso?: number; cor?: string; sw?: number; op?: number; glow?: string;
}> = ({ x, y, w = PORTA.w, h = PORTA.h, abertura = 0, pontosAcesos = 0, pontosPiscando = 0, risco = 0, chave, p = 1, pulso = 1, cor = PORTA.cor, sw = PORTA.sw, op = 1, glow }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const x0 = x - w / 2, y0 = y - h;
  const batente = `M${x0} ${y} V${y0 + PORTA.r} Q${x0} ${y0} ${x0 + PORTA.r} ${y0} H${x0 + w - PORTA.r} Q${x0 + w} ${y0} ${x0 + w} ${y0 + PORTA.r} V${y}`;

  const sx = 1 - 0.82 * abertura;
  const folha = `M${x0} ${y} V${y0 + PORTA.r} Q${x0} ${y0} ${x0 + PORTA.r} ${y0} H${x0 + w - PORTA.r} Q${x0 + w} ${y0} ${x0 + w} ${y0 + PORTA.r} V${y} Z`;
  const fenda = fendaXY({ x, y, h });
  const gap = fendaGap(w);
  const totalPontos = PORTA.pontos * gap;
  const pontoR = PORTA.pontoR * (w / PORTA.w);
  return (
    <g opacity={op} transform={`translate(${x} ${y}) scale(${pulso}) translate(${-x} ${-y})`}>
      {abertura > 0.02 && (
        <g opacity={abertura}>
          <rect x={x0} y={y0} width={w} height={h} fill="#05070A" opacity={0.9} />
          <path d={`M${x0} ${y0 + PORTA.r} H${x0 + w} V${y}`} fill="none" stroke={cor}
                strokeOpacity={0.34} strokeWidth={sw * 0.8} />
          <rect x={x0 + w * (1 - 0.82 * abertura)} y={y0} width={w * 0.82 * abertura} height={h}
                fill={cor} fillOpacity={0.05} />
        </g>
      )}
      <Tr d={batente} cor={cor} sw={sw} draw={p} halo={3} />
      <g transform={`translate(${x0} 0) scale(${sx} 1) translate(${-x0} 0)`}>
        <Tr d={folha} cor={cor} sw={sw} draw={p} fill={0.1} halo={2.6} />
        <circle cx={x0 + w * PORTA.macaneta.fx} cy={y0 + h * PORTA.macaneta.fy} r={PORTA.macaneta.r * (w / PORTA.w)} fill={cor} opacity={Math.min(1, p * 1.4)} />
      </g>
      {chave && chave.op > 0.01 && (
        <g transform={`translate(${x0 + w * PORTA.macaneta.fx} ${y0 + h * PORTA.macaneta.fy}) rotate(${chave.giro ?? 0})`} opacity={chave.op}>
          <Glifo nome={PORTA.glifos.senha} cor={cor} tam={h * 0.4} peso={2} filtro={glow} />
        </g>
      )}
      {p > 0.7 && (
        <g>
          {Array.from({ length: PORTA.pontos }, (_, i) => {
            const a = Math.max(0, Math.min(1, pontosAcesos - i));
            const pisca = pontosPiscando > 0.01 ? 0.35 + 0.65 * pontosPiscando : 0;
            const c = a > 0.5 ? PORTA.corPontoAceso : PORTA.corPonto;
            return (
              <circle key={i} cx={fenda.x - totalPontos / 2 + gap * (i + 0.5)} cy={fenda.y} r={pontoR}
                      fill={a > 0.5 ? c : "none"} stroke={c} strokeWidth={1.4}
                      strokeDasharray={pisca > 0 && a < 0.5 ? "2 2" : undefined}
                      opacity={a > 0.5 ? 0.6 + 0.4 * a : (pisca > 0 ? pisca : 0.85)}
                      filter={a > 0.5 ? glow : undefined} />
            );
          })}
          {risco > 0.01 && (
            <line x1={fenda.x - totalPontos / 2 - 3} y1={fenda.y + 5}
                  x2={fenda.x - totalPontos / 2 - 3 + (totalPontos + 6) * risco} y2={fenda.y + 5 - 10 * risco}
                  stroke={PORTA.corRisco} strokeWidth={2.2} strokeLinecap="round" />
          )}
        </g>
      )}
    </g>
  );
};

export const Telinha: React.FC<{
   x: number; y: number; w?: number; h?: number;
   cursor?: number;
   linhas?: number;
   nucleo?: number;
   nucleoPulso?: number;
   pulsoBorda?: number;
   implosao?: number;

  fillOp?: number;
  p?: number; cor?: string; op?: number; glow?: string;
}> = ({ x, y, w = PORTA.telinha.w, h = PORTA.telinha.h, cursor = 1, linhas = 0, nucleo = 0, nucleoPulso = 0, pulsoBorda = 0, implosao = 0, fillOp = 1, p = 1, cor = PORTA.telinha.cor, op = 1, glow }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const imp = Math.max(0, Math.min(1, implosao));
  if (imp >= 0.999) return null;
  const skew = w * LAJE.skew;
  const x0 = x - w / 2, y0 = y - h / 2;
  const d = `M${x0 + skew} ${y0} L${x0 + w + skew} ${y0} L${x0 + w} ${y0 + h} L${x0} ${y0 + h} Z`;
  const c = PORTA.telinha.cursor;
  const k = h / PORTA.telinha.h;
  const L = PORTA_EXT.linha;
  const nLin = Math.max(0, Math.min(1, linhas));
  const nucR = PORTA_EXT.nucleo.r * k * (1 + PORTA_EXT.nucleo.respiro * Math.max(0, nucleoPulso));
  return (
    <g opacity={op * (1 - imp * 0.15)}
       transform={`translate(${x} ${y}) scale(${1 - 0.97 * imp}) translate(${-x} ${-y})`}
       style={imp > 0.02 ? { filter: `blur(${4 * imp}px)` } : undefined}>
      <path d={d} fill={PORTA.telinha.fill} fillOpacity={fillOp} stroke={cor} strokeWidth={PORTA.telinha.sw}
            strokeLinejoin="round" filter={fillOp < 0.999 ? glow : undefined}
            pathLength={1000} strokeDasharray={p < 0.999 ? 1000 : undefined} strokeDashoffset={p < 0.999 ? 1000 * (1 - p) : undefined} />
      {pulsoBorda > 0.01 && (
        <path d={d} fill="none" stroke={KIN.cyan} strokeWidth={PORTA.telinha.sw * 2.2} strokeLinejoin="round"
              strokeOpacity={0.55 * pulsoBorda} filter={glow} />
      )}
      <rect x={x0 + skew * 0.9 + 10} y={y0 + 8} width={c.w * k} height={c.h * k}
            fill={c.cor} opacity={cursor * Math.min(1, p * 1.5)} />
      {nLin > 0.005 && Array.from({ length: L.n }, (_, i) => {
        const larg = (L.largMin + ((i * 37) % (L.largMax - L.largMin))) * k;
        const antes = Array.from({ length: i }, (_, j) => (L.largMin + ((j * 37) % (L.largMax - L.largMin))) * k + L.gap * k).reduce((a, b) => a + b, 0);
        const total = Array.from({ length: L.n }, (_, j) => (L.largMin + ((j * 37) % (L.largMax - L.largMin))) * k + L.gap * k).reduce((a, b) => a + b, 0);
        const vis = Math.max(0, Math.min(1, (nLin * total - antes) / larg));
        if (vis <= 0.01) return null;
        const lx = x0 + skew * 0.55 + 10 * k + antes;
        return (
          <line key={i} x1={lx} y1={y0 + h * L.fy} x2={lx + larg * vis} y2={y0 + h * L.fy}
                stroke={L.cor} strokeWidth={L.sw * k} strokeLinecap="round" strokeOpacity={0.9} />
        );
      })}
      {nucleo > 0.01 && (
        <g opacity={Math.min(1, nucleo)}>
          <circle cx={x + skew * 0.5} cy={y} r={nucR * 2.8} fill={PORTA_EXT.nucleo.cor} opacity={0.13} />
          <circle cx={x + skew * 0.5} cy={y} r={nucR} fill={PORTA_EXT.nucleo.cor} filter={glow} />
        </g>
      )}
    </g>
  );
};

export const Feixe: React.FC<{
  x1: number; y1: number; x2: number; y2: number;
  p?: number; dash?: boolean;  rastro?: number;
   pulsos?: number[];
  cor?: string; sw?: number; op?: number; glow?: string;
}> = ({ x1, y1, x2, y2, p = 1, dash = false, rastro = 0, pulsos, cor = PORTA.feixe.cor, sw = PORTA.feixe.sw, op = 1, glow }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  return (
    <g opacity={op}>
      {rastro > 0.01 && (
        <line x1={x1 + (ex - x1) * 0.6} y1={y1 + (ey - y1) * 0.6} x2={ex} y2={ey} stroke={cor} strokeWidth={sw * 3}
              strokeOpacity={0.25 * rastro} strokeLinecap="round" style={{ filter: `blur(${3 * rastro}px)` }} />
      )}
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={cor} strokeWidth={sw * 2.2} strokeOpacity={0.18} strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={cor} strokeWidth={sw} strokeLinecap="round"
            strokeDasharray={dash ? PORTA.feixe.dash : undefined} />
      {pulsos?.map((t, i) => {
        const u = Math.max(0, Math.min(p, t));
        const c = { x: x1 + (x2 - x1) * u, y: y1 + (y2 - y1) * u };
        return (
          <g key={i}>
            <circle cx={c.x} cy={c.y} r={PORTA_EXT.pulso.r * 2.6} fill={PORTA_EXT.pulso.cor} opacity={0.16} />
            <circle cx={c.x} cy={c.y} r={PORTA_EXT.pulso.r} fill={PORTA_EXT.pulso.cor} filter={glow} />
          </g>
        );
      })}
    </g>
  );
};

export type FasePorta = "fechada" | "conectado" | "abre" | "acesa" | "vazio";

export const PORTA_EXT = {

  corpo: { tam: 26, r: 3, gap: 3, sw: 2.4, cor: KIN.gold, corCopia: KIN.cyan, fill: 0.12 },

  ponto: { r: 5, cor: KIN.green, sw: 2 },

  linha: { cor: KIN.green, sw: 2.6, n: 7, fy: 0.62, largMin: 8, largMax: 26, gap: 6 },

  nucleo: { r: 11, cor: KIN.cyan, respiro: 0.18 },

  pulso: { r: 4.5, cor: KIN.cyan },
} as const;

export const noFeixe = (x1: number, y1: number, x2: number, y2: number, t: number) => ({
  x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t,
});

export const CorpoNoFeixe: React.FC<{
  x1: number; y1: number; x2: number; y2: number;
   ts: number[];
  tam?: number; cor?: string;
   glifo?: string;
   giro?: number;
   borrao?: number;
  p?: number; op?: number; glow?: string;
}> = ({ x1, y1, x2, y2, ts, tam = PORTA_EXT.corpo.tam, cor = PORTA_EXT.corpo.cor, glifo, giro = 0, borrao = 0, p = 1, op = 1, glow }) => {
  if (p <= 0.001 || op <= 0.005 || ts.length === 0) return null;
  const n = ts.length;
  const hFatia = n === 1 ? tam : (tam - PORTA_EXT.corpo.gap * (n - 1)) / n;
  return (
    <g opacity={op} style={borrao > 0.01 ? { filter: `blur(${3.2 * borrao}px)` } : undefined}>
      {ts.map((t, i) => {
        const c = noFeixe(x1, y1, x2, y2, Math.max(0, Math.min(1, t)));
        const y0 = c.y - (n === 1 ? tam / 2 : tam / 2 - i * (hFatia + PORTA_EXT.corpo.gap));
        return (
          <g key={i} transform={`translate(${c.x} ${c.y}) rotate(${giro}) translate(${-c.x} ${-c.y})`}>
            <rect x={c.x - tam / 2} y={n === 1 ? y0 : y0} width={tam} height={hFatia} rx={PORTA_EXT.corpo.r}
                  fill={cor} fillOpacity={PORTA_EXT.corpo.fill * p} stroke={cor} strokeWidth={PORTA_EXT.corpo.sw}
                  strokeOpacity={Math.min(1, p * 1.2)} filter={glow} />
            {n === 1 && glifo && <Glifo nome={glifo} cor={cor} tam={tam * 0.62} x={c.x} y={c.y} peso={2} opacidade={p} filtro={glow} />}
          </g>
        );
      })}
    </g>
  );
};

export const PontoVivo: React.FC<{
  x: number; y: number; r?: number;  pulso?: number;
  cor?: string; op?: number; glow?: string;
}> = ({ x, y, r = PORTA_EXT.ponto.r, pulso = 0, cor = PORTA_EXT.ponto.cor, op = 1, glow }) => {
  if (op <= 0.005) return null;
  const k = 1 + 0.9 * Math.max(0, pulso);
  return (
    <g opacity={op}>
      <circle cx={x} cy={y} r={r * k * 2.6} fill={cor} opacity={0.14 * (0.4 + pulso)} />
      <circle cx={x} cy={y} r={r * k} fill={cor} filter={glow} />
    </g>
  );
};

export const verificaPortaDaVps = (): string[] => {
  const e: string[] = [];
  const paleta = new Set<string>([KIN.gold, KIN.cyan, KIN.green, KIN.red, MORTO, PORTA.telinha.fill]);
  for (const [k, v] of Object.entries({
    porta: PORTA.cor, ponto: PORTA.corPonto, aceso: PORTA.corPontoAceso, feixe: PORTA.feixe.cor,
    cursor: PORTA.telinha.cursor.cor, telinha: PORTA.telinha.cor, fundo: PORTA.telinha.fill,
    corpo: PORTA_EXT.corpo.cor, copia: PORTA_EXT.corpo.corCopia, pontoVivo: PORTA_EXT.ponto.cor,
    linha: PORTA_EXT.linha.cor, nucleo: PORTA_EXT.nucleo.cor, pulso: PORTA_EXT.pulso.cor,
  })) if (!paleta.has(v)) e.push(`cor fora da KIN em ${k}: ${v}`);

  const f = fendaXY({ x: 0, y: 0 });
  const yMacaneta = -PORTA.h + PORTA.h * PORTA.macaneta.fy;
  if (f.y >= yMacaneta) e.push(`fenda (${f.y.toFixed(1)}) não está acima da maçaneta (${yMacaneta.toFixed(1)})`);
  if (f.y <= -PORTA.h) e.push("fenda fora da folha (acima do topo)");
  if (fendaGap() * PORTA.pontos > PORTA.w) e.push(`fileira de ${PORTA.pontos} pontos (${(fendaGap() * PORTA.pontos).toFixed(1)}) mais larga que a folha (${PORTA.w})`);

  const g = lajeGeo(960, 700, 640, { h: 60 });
  const pn = portaNaLaje(g);
  if (pn.y !== g.yf + PORTA.h) e.push(`portaNaLaje: soleira ${pn.y}, esperado ${g.yf + PORTA.h}`);
  return e;
};


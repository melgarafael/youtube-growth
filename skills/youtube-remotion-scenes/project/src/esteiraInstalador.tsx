import React from "react";
import { KIN } from "./fx";
import { Glifo } from "./glifosV2";
import { pontoNaPolilinha, Tr } from "./kitEnxameLoja";
import { MORTO } from "./lajeVps";

export const ESTEIRA = {
  engrenagem: { tam: 64, cor: KIN.gold, boca: { w: 60, h: 10 }, voltaSeg: 3 },
  ficha: { tam: 72, dash: "6 5", cor: KIN.paper, corSolida: KIN.gold, fill: 0.14, sw: 2, swSolida: 3 },
  calha: { dx: 45, dash: "6 6", cor: MORTO, sw: 1.5 },
  miniFicha: { tam: 22, cor: KIN.paper },
  chip: { r: 12, anel: KIN.paper },

  poses: {
    doisCaminhos: { local: { w: 400, h: 350 }, silhueta: { x: 200, y: 36, tam: 56 }, laje: { cx: 200, y: 300, w: 140 }, nucleo: 36 },
    perguntas: { local: { w: 390, h: 440 }, engrenagem: { x: 195, y: 50 }, fichaY: 130, ficha2Y: 220, calha: { x: 150, dx: 90, y0: 100, y1: 350 }, laje: { cx: 195, y: 400, w: 150 }, respostaX: 350 },
    banco: { local: { w: 520, h: 490 }, engrenagem: { x: 300, y: 60 }, fichaY: 130, calha: { x: 255, dx: 90, y0: 100, y1: 370 }, laje: { cx: 300, y: 420, w: 180 }, bloco: { x: 70, y: 200 }, miniFichas: { x: 120, ys: [150, 185, 220, 255] } },
  },
  glifos: { engrenagem: "engrenagem", silhueta: "silhueta", nucleo: "nucleo", envelope: "envelope", fone: "fonedeouvido", documento: "documento", chave: "chave", cadeado: "cadeado", plaquinha: "plaquinha" },
} as const;

export const CAMINHOS = {
  A: [[200, 66], [90, 150], [90, 250], [200, 275]] as [number, number][],
  B: [[200, 66], [310, 150], [310, 250], [200, 275]] as [number, number][],
} as const;
export type Lado = "A" | "B";
export const caminhoPts = (lado: Lado, escala = 1, dx = 0, dy = 0): [number, number][] =>
  CAMINHOS[lado].map(([x, y]) => [x * escala + dx, y * escala + dy]);
export const pontoNoCaminho = (lado: Lado, t: number, pts?: [number, number][]) =>
  pontoNaPolilinha(pts ?? caminhoPts(lado), t);
const dDe = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");

export const Caminho: React.FC<{
  lado: Lado; pts?: [number, number][]; p?: number;
   aceso?: number;
   brilho?: number;
  cor?: string; sw?: number; op?: number; glow?: string;
}> = ({ lado, pts, p = 1, aceso = 0, brilho = -1, cor, sw = 3, op = 1, glow }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const P = pts ?? caminhoPts(lado);
  const c = cor ?? (aceso > 0.5 ? KIN.gold : MORTO);
  const pt = brilho >= 0 && brilho <= 1 ? pontoNaPolilinha(P, brilho) : null;
  return (
    <g opacity={op}>
      <Tr d={dDe(P)} cor={c} sw={sw} draw={p} op={aceso > 0.5 ? 0.7 + 0.3 * aceso : 0.9} halo={aceso > 0.5 ? 3 : 1} />
      {pt && <circle cx={pt.x} cy={pt.y} r={sw * 2} fill={KIN.gold} filter={glow} />}
    </g>
  );
};

export const bocaXY = (e: { x: number; y: number; tam?: number }) => ({ x: e.x, y: e.y + (e.tam ?? ESTEIRA.engrenagem.tam) * 0.62 });

export const Engrenagem: React.FC<{
  x: number; y: number; tam?: number; giro?: number; boca?: number; p?: number; cor?: string; op?: number; glow?: string;
}> = ({ x, y, tam = ESTEIRA.engrenagem.tam, giro = 0, boca = 1, p = 1, cor = ESTEIRA.engrenagem.cor, op = 1, glow }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const b = bocaXY({ x, y, tam });
  const bw = ESTEIRA.engrenagem.boca.w * (tam / ESTEIRA.engrenagem.tam) * boca;
  const bh = ESTEIRA.engrenagem.boca.h * (tam / ESTEIRA.engrenagem.tam);
  return (
    <g opacity={op}>
      <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${Math.min(1, p)})`}>
        <Glifo nome={ESTEIRA.glifos.engrenagem} cor={cor} tam={tam} peso={1.8} filtro={glow} />
      </g>
      {boca > 0.02 && (
        <rect x={b.x - bw / 2} y={b.y - bh / 2} width={bw} height={bh} rx={bh / 2} fill="#05070A" stroke={cor} strokeWidth={1.6} opacity={Math.min(1, p * 1.5)} />
      )}
    </g>
  );
};

export const FichaEsteira: React.FC<{
   x: number; y: number; tam?: number;
   solida?: number;
  p?: number; pulso?: number; cor?: string; op?: number; glow?: string; children?: React.ReactNode;
}> = ({ x, y, tam = ESTEIRA.ficha.tam, solida = 0, p = 1, pulso = 1, cor, op = 1, glow, children }) => {
  if (p <= 0.001 || op <= 0.005) return null;
  const c = cor ?? (solida > 0.5 ? ESTEIRA.ficha.corSolida : ESTEIRA.ficha.cor);
  return (
    <g opacity={op} transform={`translate(${x} ${y}) scale(${Math.min(1.1, p) * pulso})`} filter={solida > 0.5 ? glow : undefined}>
      <rect x={-tam / 2} y={-tam / 2} width={tam} height={tam} rx={8} fill={ESTEIRA.ficha.corSolida} fillOpacity={ESTEIRA.ficha.fill * solida}
            stroke={c} strokeWidth={solida > 0.5 ? ESTEIRA.ficha.swSolida : ESTEIRA.ficha.sw}
            strokeDasharray={solida > 0.5 ? undefined : ESTEIRA.ficha.dash} />
      {children}
    </g>
  );
};

export const Calha: React.FC<{ x: number; y0: number; y1: number; dx?: number; p?: number; cor?: string; op?: number }> =
  ({ x, y0, y1, dx = ESTEIRA.calha.dx * 2, p = 1, cor = ESTEIRA.calha.cor, op = 1 }) =>
    p <= 0.001 || op <= 0.005 ? null : (
      <g stroke={cor} strokeWidth={ESTEIRA.calha.sw} strokeDasharray={ESTEIRA.calha.dash} opacity={op}>
        <line x1={x} y1={y0} x2={x} y2={y0 + (y1 - y0) * p} />
        <line x1={x + dx} y1={y0} x2={x + dx} y2={y0 + (y1 - y0) * p} />
      </g>
    );

export const MiniFicha: React.FC<{ x: number; y: number; tam?: number; solida?: number; cor?: string; op?: number }> =
  ({ x, y, tam = ESTEIRA.miniFicha.tam, solida = 0, cor, op = 1 }) => {
    const c = cor ?? (solida > 0.5 ? KIN.cyan : ESTEIRA.miniFicha.cor);
    return (
      <rect x={x - tam / 2} y={y - tam / 2} width={tam} height={tam} rx={4} fill={c} fillOpacity={0.18 * solida}
            stroke={c} strokeWidth={1.6} strokeDasharray={solida > 0.5 ? undefined : "3 3"} opacity={op} />
    );
  };

export const ChipDeCor: React.FC<{ x: number; y: number; cor?: string; p?: number; op?: number }> =
  ({ x, y, cor = KIN.gold, p = 1, op = 1 }) =>
    p <= 0.001 ? null : (
      <g transform={`translate(${x} ${y}) scale(${Math.min(1.1, p)})`} opacity={op}>
        <circle r={ESTEIRA.chip.r} fill={cor} />
        <circle r={ESTEIRA.chip.r + 3} fill="none" stroke={ESTEIRA.chip.anel} strokeWidth={1.6} />
      </g>
    );

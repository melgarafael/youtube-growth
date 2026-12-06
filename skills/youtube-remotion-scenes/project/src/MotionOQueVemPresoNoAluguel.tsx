import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, SUCK, useImpact } from "./fx";
import { Traco } from "./kitAgenda";
import {
  Corrente, EstadoBaia, EtiquetaPreco, GeoRack, Rack, RACKVPS, escalaParaAltura, rackGeo,
} from "./rackVps";

export const oQueVemPresoNoAluguelSchema = z.object({
  durF: z.number().default(156),

  impactFrame: z.number().default(12),

  transparent: z.boolean().default(false),

  nasceF: z.number().default(6),

  sugaF: z.number().default(42),

  trancaJanelaF: z.number().default(76),

  molduraF: z.number().default(85),

  trancaCorpoF: z.number().default(104),

  toqueF: z.number().default(139),

  trancaTampaF: z.number().default(148),

  alturaCaixa: z.number().default(400),
  baseY: z.number().default(800),
  xDele: z.number().default(520),
  xAlugado: z.number().default(1330),

  aberturaTampa: z.number().default(34),
  fichas: z.number().default(5),
  fichaW: z.number().default(48),
  fichaH: z.number().default(64),
  fichaGap: z.number().default(16),

  staggerFicha: z.number().default(3),
  framesSaida: z.number().default(16),
  sarrafos: z.number().default(4),
  elosCorrente: z.number().default(9),

  correnteTopoY: z.number().default(-150),
  tamChave: z.number().default(132),

  rotuloDele: z.string().default("R$ 29,90"),
  rotuloAlugado: z.string().default("R$ 200"),
  corpoRotulo: z.number().default(46),

  corDele: z.string().default(KIN.gold),
  corAlugado: z.string().default(RACKVPS.corMorta),
  corFichaDele: z.string().default(KIN.gold),
  corFichaAlugada: z.string().default(KIN.ink),
  corLedFicha: z.string().default(KIN.green),

  corTranca: z.string().default("#7C8695"),
  corRotuloAlugado: z.string().default(KIN.ink),
  corFlash: z.string().default(KIN.red),

  shake: z.number().default(3.6),
  flashDur: z.number().default(5),
  ricochete: z.number().default(14),
  faiscas: z.number().default(8),
});

export type OQueVemPresoNoAluguelProps = z.infer<typeof oQueVemPresoNoAluguelSchema>;
export const oQueVemPresoNoAluguelDefaults: OQueVemPresoNoAluguelProps =
  oQueVemPresoNoAluguelSchema.parse({});

const BAIAS: EstadoBaia[] = ["ocupada", "vazia", "ocupada"];
const sat = (v: number) => Math.max(0, Math.min(1, v));

const Ficha: React.FC<{
  x: number; y: number; w: number; h: number; cor: string; led?: string; esc?: number;
}> = ({ x, y, w, h, cor, led, esc = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${esc}) translate(${-x} ${-y})`}>
    <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={6}
          fill={KIN.bg} stroke={cor} strokeWidth={3} />
    <Traco x1={x - w * 0.3} y1={y - h * 0.04} x2={x + w * 0.3} y2={y - h * 0.04} w={2.8} cor={cor} opacity={0.6} />
    <Traco x1={x - w * 0.3} y1={y + h * 0.16} x2={x + w * 0.1} y2={y + h * 0.16} w={2.8} cor={cor} opacity={0.42} />
    {led && <circle cx={x - w * 0.22} cy={y - h * 0.27} r={w * 0.1} fill={led} />}
  </g>
);

const Tranca: React.FC<{
  b: { x: number; y: number; w: number; h: number }; p: number; cor: string; sarrafos: number;
}> = ({ b, p, cor, sarrafos }) => {
  const cov = sat(p);
  if (cov <= 0.002) return null;
  const wl = b.w * cov;
  const xf = b.x + wl;
  return (
    <g>
      <rect x={b.x} y={b.y} width={wl} height={b.h} rx={b.h * 0.14} fill={KIN.bg} fillOpacity={1}
            stroke={cor} strokeWidth={3.6} />
      {Array.from({ length: Math.max(1, sarrafos) }, (_, i) => {
        const y = b.y + ((i + 1) * b.h) / (sarrafos + 1);
        return <Traco key={i} x1={b.x + 8} y1={y} x2={xf - 8} y2={y} w={2.6} cor={cor} opacity={0.42} linecap="butt" />;
      })}
      <Traco x1={xf} y1={b.y + 4} x2={xf} y2={b.y + b.h - 4} w={6} cor={cor} opacity={0.95} linecap="butt" />
      <circle cx={xf} cy={b.y + b.h / 2} r={b.h * 0.17} fill={cor} />
      <circle cx={xf} cy={b.y + b.h / 2} r={b.h * 0.17} fill="none" stroke={KIN.bg} strokeWidth={2.4} opacity={0.5} />
    </g>
  );
};

const Tampa: React.FC<{
  hx: number; hy: number; L: number; ang: number; cor: string; stroke: number;
}> = ({ hx, hy, L, ang, cor, stroke }) => {
  const T = 24;
  return (
    <g transform={`rotate(${-ang} ${hx} ${hy})`}>
      <rect x={hx} y={hy - T} width={L} height={T} rx={5} fill={KIN.bg} stroke={cor} strokeWidth={stroke} />
      <Traco x1={hx + L * 0.14} y1={hy - T * 0.62} x2={hx + L * 0.88} y2={hy - T * 0.62} w={stroke * 0.55} cor={cor} opacity={0.45} />
      <path d={`M ${hx + L} ${hy - T} L ${hx + L} ${hy + 18} L ${hx + L - 26} ${hy + 18}`}
            fill="none" stroke={cor} strokeWidth={stroke} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={hx} cy={hy - T / 2} r={7} fill="none" stroke={cor} strokeWidth={stroke * 0.8} />
    </g>
  );
};

const Sifao: React.FC<{
  x0: number; y0: number; x1: number; r0: number; r1: number; p: number; op: number; cor: string;
}> = ({ x0, y0, x1, r0, r1, p, op, cor }) => {
  const raio = (t: number) => r0 + (r1 - r0) * t;
  const px = x0 + (x1 - x0) * p;
  return (
    <g opacity={op}>
      <Traco x1={x0} y1={y0 - r0} x2={px} y2={y0 - raio(p)} w={4} cor={cor} opacity={0.95} />
      <Traco x1={x0} y1={y0 + r0} x2={px} y2={y0 + raio(p)} w={4} cor={cor} opacity={0.95} />
      <ellipse cx={x0} cy={y0} rx={r0 * 0.3} ry={r0} fill="none" stroke={cor} strokeWidth={4} />
      {[0.3, 0.6, 0.92].filter((t) => t <= p + 1e-6).map((t, i) => {
        const c = x0 + (x1 - x0) * t, rr = raio(t);
        return <ellipse key={i} cx={c} cy={y0} rx={rr * 0.3} ry={rr} fill="none" stroke={cor}
                        strokeWidth={3} opacity={0.4 + 0.3 * t} />;
      })}
    </g>
  );
};

const ChaveDeFenda: React.FC<{ x: number; y: number; tam: number; cor: string }> = ({ x, y, tam, cor }) => {
  const cabo = { w: tam * 0.34, h: tam * 0.46 };
  const haste = { w: tam * 0.1, h: tam * 0.4 };
  const lam = { w: tam * 0.17, h: tam * 0.12 };
  const y0 = y - tam / 2;
  return (
    <g stroke={cor} strokeWidth={3.4} strokeLinejoin="round" fill={KIN.bg}>
      <rect x={x - cabo.w / 2} y={y0} width={cabo.w} height={cabo.h} rx={cabo.w * 0.36} />
      {[0.3, 0.5, 0.7].map((t, i) => (
        <line key={i} x1={x - cabo.w * 0.3} y1={y0 + cabo.h * t} x2={x + cabo.w * 0.3} y2={y0 + cabo.h * t}
              strokeWidth={2.4} opacity={0.5} />
      ))}
      <rect x={x - cabo.w * 0.34} y={y0 + cabo.h} width={cabo.w * 0.68} height={tam * 0.05} rx={3} fill={cor} />
      <rect x={x - haste.w / 2} y={y0 + cabo.h + tam * 0.05} width={haste.w} height={haste.h} />
      <path d={`M ${x - haste.w / 2} ${y0 + cabo.h + tam * 0.05 + haste.h}
                L ${x - lam.w / 2} ${y0 + cabo.h + tam * 0.05 + haste.h + lam.h * 0.55}
                L ${x - lam.w / 2} ${y0 + tam}  L ${x + lam.w / 2} ${y0 + tam}
                L ${x + lam.w / 2} ${y0 + cabo.h + tam * 0.05 + haste.h + lam.h * 0.55}
                L ${x + haste.w / 2} ${y0 + cabo.h + tam * 0.05 + haste.h} Z`} fill={cor} />
    </g>
  );
};

export const MotionOQueVemPresoNoAluguel: React.FC<OQueVemPresoNoAluguelProps> = (P) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, P.impactFrame, {
    shake: P.shake, flashDur: P.flashDur,
  });

  const esc = escalaParaAltura(P.alturaCaixa);
  const gDele = rackGeo(P.xDele, P.baseY, esc, "rack", 3);
  const gAlu = rackGeo(P.xAlugado, P.baseY, esc, "rack", 3);
  const w = gDele.w, hCx = gDele.h;

  const brilho = interpolate(frame, [0, P.nasceF], [0.55, 1], clamp);

  const pJanela = interpolate(frame, [P.trancaJanelaF - 14, P.trancaJanelaF], [0, 1], { ...clamp, easing: SUCK });
  const pCorpo = interpolate(frame, [P.trancaCorpoF - 13, P.trancaCorpoF], [0, 1], { ...clamp, easing: SUCK });
  const pTampa = interpolate(frame, [P.trancaTampaF - 8, P.trancaTampaF], [0, 1], { ...clamp, easing: SUCK });

  const nF = Math.max(1, Math.round(P.fichas));
  const totalF = nF * P.fichaW + (nF - 1) * P.fichaGap;
  const fichaX = (g: GeoRack, i: number) => g.x - totalF / 2 + P.fichaW / 2 + i * (P.fichaW + P.fichaGap);
  const bJanela = gDele.baia(1);
  const yFicha = bJanela.y + bJanela.h / 2;

  const partida = (i: number) => P.sugaF + (nF - 1 - i) * P.staggerFicha;
  const viagem = (i: number) =>
    interpolate(frame, [partida(i), partida(i) + P.framesSaida], [0, 1], { ...clamp, easing: SUCK });

  const pulsoDele = interpolate(frame, [P.sugaF, P.sugaF + 6, P.sugaF + 20], [0, 1, 0], { ...clamp, easing: OUT });

  const sifaoP = interpolate(frame, [P.sugaF - 12, P.sugaF], [0, 1], { ...clamp, easing: OUT });
  const sifaoOp = interpolate(frame, [P.sugaF - 12, P.sugaF - 6, P.trancaJanelaF - 8, P.trancaJanelaF], [0, 0.95, 0.95, 0], clamp);

  const moldura = interpolate(frame, [P.molduraF, P.molduraF + 15], [0, 1], { ...clamp, easing: OUT });
  const perim = 2 * (gAlu.caixa.w + gAlu.caixa.h);

  const angAberta = P.aberturaTampa;
  const rad = (angAberta * Math.PI) / 180;
  const Ltampa = w * 0.6;
  const alvo = {
    x: gAlu.caixa.x + (Ltampa / 2) * Math.cos(rad),
    y: gAlu.topo.y - (Ltampa / 2) * Math.sin(rad) - 12,
  };
  const desce = interpolate(frame, [P.toqueF - 13, P.toqueF], [0, 1], { ...clamp, easing: SUCK });
  const ric = interpolate(frame, [P.toqueF, P.toqueF + 7, P.toqueF + 14], [0, 1, 0.3], { ...clamp, easing: OUT });
  const chaveY = alvo.y - P.tamChave / 2 - 268 * (1 - desce) - 104 * ric;
  const chaveRot = interpolate(frame, [P.toqueF, P.toqueF + 8], [0, -26], clamp);
  const chaveOp = interpolate(frame, [P.toqueF - 14, P.toqueF - 10, P.toqueF + 8, P.toqueF + 13], [0, 1, 1, 0], clamp);
  const bate = interpolate(frame, [P.toqueF, P.toqueF + 6], [1, 0], { ...clamp, easing: SUCK });
  const tensao = interpolate(frame, [P.toqueF, P.toqueF + 13], [0, 1], { ...clamp, easing: OUT });

  const caixaDeQuemPaga = (
    <g>
      <Rack g={gDele} estado="rack" cor={P.corDele} baias={BAIAS} brilho={brilho} frame={frame} fps={fps} />
      <Tampa hx={gDele.caixa.x} hy={gDele.topo.y} L={Ltampa} ang={angAberta} cor={P.corDele} stroke={gDele.stroke} />
      <g filter="url(#b507glow)">
        {Array.from({ length: nF }, (_, i) => (
          <Ficha key={i} x={fichaX(gDele, i)} y={yFicha} w={P.fichaW} h={P.fichaH}
                 cor={P.corFichaDele} led={P.corLedFicha} esc={1 + 0.17 * pulsoDele} />
        ))}
      </g>
      <EtiquetaPreco x={gDele.etiqueta.x} y={gDele.etiqueta.y} texto={P.rotuloDele}
                     corpo={P.corpoRotulo} cor={P.corDele} p={1} />
    </g>
  );

  const caixaAlugada = (
    <g>
      <Rack g={gAlu} estado="morto" baias={BAIAS} brilho={brilho} frame={frame} fps={fps} />
      <Tampa hx={gAlu.caixa.x} hy={gAlu.topo.y} L={Ltampa} ang={angAberta * bate} cor={P.corAlugado} stroke={gAlu.stroke} />
      <Corrente x={gAlu.x + w * 0.4} yBase={gAlu.topo.y} yTopo={P.correnteTopoY} tensao={tensao}
                cor={P.corAlugado} elos={P.elosCorrente} />
      {Array.from({ length: nF }, (_, i) => {
        const t = viagem(i);
        const x0 = fichaX(gAlu, i);
        return (
          <Ficha key={i} x={x0 + (2060 - x0) * t} y={yFicha} w={P.fichaW} h={P.fichaH}
                 cor={P.corFichaAlugada} esc={1 - 0.5 * t} />
        );
      })}
      {sifaoOp > 0.01 && (
        <Sifao x0={gAlu.faceDir.x} y0={yFicha} x1={1962} r0={hCx * 0.09} r1={hCx * 0.16}
               p={sifaoP} op={sifaoOp} cor={P.corAlugado} />
      )}
      {moldura > 0.005 && (
        <rect x={gAlu.caixa.x - 14} y={gAlu.caixa.y - 14} width={gAlu.caixa.w + 28} height={gAlu.caixa.h + 28}
              rx={10} fill="none" stroke={P.corAlugado} strokeWidth={7} opacity={0.75}
              strokeDasharray={perim} strokeDashoffset={perim * (1 - moldura)}
              transform={`rotate(-90 ${gAlu.x} ${gAlu.centro.y})`} />
      )}
      {[{ b: gAlu.baia(1), p: pJanela }, { b: gAlu.baia(2), p: pCorpo }, { b: gAlu.baia(0), p: pTampa }].map((t, i) => (
        <Tranca key={i} b={t.b} p={t.p} cor={P.corTranca} sarrafos={P.sarrafos} />
      ))}
      <g transform={`translate(${gAlu.etiqueta.x} ${gAlu.etiqueta.y}) scale(${1 + pulse}) translate(${-gAlu.etiqueta.x} ${-gAlu.etiqueta.y})`}>
        <EtiquetaPreco x={gAlu.etiqueta.x} y={gAlu.etiqueta.y} texto={P.rotuloAlugado}
                       corpo={P.corpoRotulo} cor={P.corRotuloAlugado}
                       p={interpolate(frame, [P.impactFrame - 8, P.impactFrame], [0, 1], { ...clamp, easing: SUCK })} />
      </g>
      {chaveOp > 0.01 && (
        <g opacity={chaveOp} transform={`rotate(${chaveRot} ${alvo.x} ${chaveY})`}>
          <ChaveDeFenda x={alvo.x} y={chaveY} tam={P.tamChave} cor={P.corTranca} />
        </g>
      )}
    </g>
  );

  return (
    <AbsoluteFill style={{ background: P.transparent ? undefined : KIN.bg }}>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080">
        <defs><GlowDefs id="b507glow" std={2.4} /></defs>
        <g transform={`translate(${shakeX} ${shakeY})`}>
          {caixaDeQuemPaga}
          {caixaAlugada}
        </g>
      </svg>

      <Flash opacity={flash * 0.8} color={P.corFlash}
             at={`${((P.xAlugado / 1920) * 100).toFixed(0)}% ${(((P.baseY + P.alturaCaixa * 0.1) / 1080) * 100).toFixed(0)}%`} />

      <div style={{ position: "absolute", left: P.xAlugado, top: P.baseY + P.alturaCaixa * 0.1 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={P.impactFrame}
                  colors={[P.corRotuloAlugado, P.corAlugado]} count={P.ricochete} spread={130} />
      </div>
      <div style={{ position: "absolute", left: alvo.x, top: alvo.y }}>
        <Ricochet frame={frame} fps={fps} impactFrame={P.toqueF}
                  colors={[P.corTranca, P.corRotuloAlugado]} count={P.faiscas} spread={86} />
      </div>
    </AbsoluteFill>
  );
};

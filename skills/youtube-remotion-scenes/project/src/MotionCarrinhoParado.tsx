import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, SNAP, useImpact } from "./fx";
import { CardPedido } from "./cardDoPedidoB5";
import { DUST, PANEL } from "./painelCrm";
import { Glifo } from "./glifosV2";
import { ScrimBox } from "./scrimBox";

export const carrinhoParadoSchema = z.object({
  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),
  durF: z.number(),

  impactFrame: z.number(),

  fNasce: z.number(),

  fTrava: z.number(),

  fMao: z.number(),

  fSolta: z.number(),

  tamCarrinho: z.number(),

  tamSilhueta: z.number(),

  slotFrenteX: z.number(),

  slotTrasX: z.number(),

  trilhoY: z.number(),

  silhuetaX: z.number(),

  cardEsc: z.number(),

  cardSw: z.number(),

  graos: z.number(),
  corCarrinho: z.string(),
  corFantasma: z.string(),
  corCalco: z.string(),
  corMao: z.string(),

  scrimOp: z.number(),
  fadeOutF: z.number(),
  transparent: z.boolean(),
});
type Props = z.infer<typeof carrinhoParadoSchema>;

const G = {
  rodaFrente: 6.4,
  rodaTras: 14.4,
  rodaR: 1.9,
  rodaY: 19.2,
  alcaX: 20,
  alcaY: 4.2,
  cestoX0: 6.4,
  cestoX1: 19,
  cestoY0: 7.6,
  cestoY1: 15.4,
};
const u = (v: number, tam: number) => ((v - 12) / 24) * tam;

export const MotionCarrinhoParado: React.FC<Props> = ({
  zonaX, zonaY, zonaW, zonaH, durF, impactFrame, fNasce, fTrava, fMao, fSolta,
  tamCarrinho, tamSilhueta, slotFrenteX, slotTrasX, trilhoY, silhuetaX, cardEsc, cardSw,
  graos, corCarrinho, corFantasma, corCalco, corMao, scrimOp, fadeOutF, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 2.8 });

  const VW = zonaW, VH = zonaH;
  const op = interpolate(frame, [0, 5, Math.max(7, durF - fadeOutF), durF - 2], [0, 1, 1, 0], clamp);

  const T = tamCarrinho;
  const cy = trilhoY - u(G.rodaY, T);
  const alcaDX = u(G.alcaX, T);
  const alcaDY = u(G.alcaY, T);

  const nasce = interpolate(frame, [fNasce, fNasce + 7], [0, 1], { ...clamp, easing: SNAP });

  const salto = interpolate(frame, [impactFrame + 1, impactFrame + 12], [0, 1], { ...clamp, easing: SNAP });
  const cartX = slotTrasX + (slotFrenteX - slotTrasX) * salto;
  const arco = -Math.sin(Math.min(1, Math.max(0, salto)) * Math.PI) * 13;
  const velSalto = salto > 0.02 && salto < 0.98
    ? interpolate(salto, [0, 0.4, 0.85, 1], [0, 0.8, 1.6, 0.3], clamp) : 0;

  const recua = interpolate(frame, [impactFrame + 3, impactFrame + 16], [0, 1], { ...clamp, easing: OUT });
  const ghostX = slotFrenteX + (slotTrasX - slotFrenteX) * recua;

  const ghostOp = interpolate(
    frame, [1, 8, fNasce, fNasce + 6, fMao - 6, fMao], [0, 0.5, 0.5, 0.28, 0.28, 0.09], clamp,
  );
  const ghostEntra = interpolate(frame, [1, 9], [0, 1], { ...clamp, easing: OUT });
  const trilhoDraw = interpolate(frame, [0, 9], [0, 1], { ...clamp, easing: OUT });

  const trava = interpolate(frame, [fTrava - 5, fTrava], [0, 1], { ...clamp, easing: SNAP });
  const chuta = interpolate(frame, [fSolta, fSolta + 10], [0, 1], { ...clamp, easing: OUT });
  const poeira = interpolate(frame, [fTrava, fTrava + 16], [0, 1], { ...clamp, easing: OUT });

  const etiq = interpolate(frame, [impactFrame - 6, impactFrame], [0, 1], { ...clamp, easing: SNAP });

  const chega = interpolate(frame, [fMao - 12, fMao], [0, 1], { ...clamp, easing: OUT });
  const silX = silhuetaX + (VW + tamSilhueta * 0.7 - silhuetaX) * (1 - chega);
  const acende = interpolate(frame, [fMao, fMao + 14], [0, 1], { ...clamp, easing: OUT });
  const lampejo = interpolate(frame, [fMao - 2, fMao + 2, fMao + 9], [0, 0.9, 0], clamp);
  const giro = interpolate(frame, [fSolta, fSolta + 11], [0, 180], { ...clamp, easing: OUT });

  const litCard = interpolate(poeira, [0, 1], [0.9, 0.45], clamp) + acende * 0.5;

  const cardX = cartX - u((G.cestoX0 + G.cestoX1) / 2, T);
  const cardY = cy + arco + u((G.cestoY0 + G.cestoY1) / 2, T);
  const cardW = 200 * cardEsc, cardH = 128 * cardEsc;

  const graosDeck = DUST.slice(0, graos).map((p, i) => {
    const gu = (p.x - 10) / (PANEL.w - 20);
    const gv = (p.y - (PANEL.head + 6)) / (PANEL.h - PANEL.head - 16);
    return {
      i,
      x: cardX - cardW / 2 + gu * cardW,
      y: cardY - cardH / 2 + gv * cardH,
      r: 0.8 + p.d * 1.1,
      o: p.o,
    };
  });

  const rodas = [G.rodaFrente, G.rodaTras];
  const rodaFrenteX = cartX + u(G.rodaFrente, T);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        overflow: "hidden",
      }}>
        <ScrimBox x={0} y={0} w={zonaW} h={zonaH} fadeL={16} fadeR={16} fadeT={16} fadeB={16}
          op={scrimOp * op} />

        <svg width={zonaW} height={zonaH} viewBox={`0 0 ${VW} ${VH}`}
          style={{ position: "absolute", left: 0, top: 0, overflow: "hidden", opacity: op }}>
          <defs>
            <GlowDefs id="cp-glow" std={2.4} />
            <GlowDefs id="cp-glow-s" std={1.3} />
            <filter id="cp-mb" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation={Math.max(0.01, velSalto)} />
            </filter>
          </defs>

          <g transform={`translate(${shakeX}, ${shakeY})`}>
            <line x1={14} y1={trilhoY} x2={14 + (VW - 28) * trilhoDraw} y2={trilhoY} stroke={KIN.grid}
              strokeWidth={2.6} strokeDasharray="9 8" opacity={0.85}
              strokeDashoffset={-((frame * 0.18) % 17)} />

            {ghostOp > 0.01 ? (
              <g opacity={ghostOp}
                transform={`translate(${ghostX},${cy}) scale(-1,1) translate(${-ghostX},${-cy})`}>
                <Glifo nome="carrinho" cor={corFantasma} tam={T * (0.72 + 0.28 * ghostEntra)}
                  x={ghostX} y={cy + (1 - ghostEntra) * 10} peso={2} />
              </g>
            ) : null}

            {nasce > 0.01 ? (
              <g opacity={nasce} filter={velSalto > 0.2 ? "url(#cp-mb)" : undefined}>
                <CardPedido cx={cardX} cy={cardY} cor={corCarrinho} lit={Math.min(1, litCard)}
                  esc={cardEsc * (1 + pulse * 0.4)} sw={cardSw} />
                {graosDeck.map((g) => (
                  <circle key={g.i} cx={g.x} cy={g.y} r={g.r} fill={KIN.ink}
                    opacity={poeira * g.o * 0.78 * (1 - acende * 0.75)} />
                ))}

                {lampejo > 0.01 ? (
                  <g opacity={lampejo}
                    transform={`translate(${cartX},${cy + arco}) scale(-1,1) translate(${-cartX},${-(cy + arco)})`}>
                    <Glifo nome="carrinho" cor={corMao} tam={T} x={cartX} y={cy + arco} peso={5.4}
                      opacidade={0.6} filtro="url(#cp-glow)" />
                  </g>
                ) : null}

                <g transform={`translate(${cartX},${cy + arco}) scale(-1,1) translate(${-cartX},${-(cy + arco)})`}>
                  <Glifo nome="carrinho" cor={corCarrinho} tam={T} x={cartX} y={cy + arco}
                    peso={2.2} opacidade={0.72 + 0.28 * acende}
                    filtro={acende > 0.05 ? "url(#cp-glow)" : undefined} />
                </g>
                {rodas.map((rx, k) => {
                  const wx = cartX + u(rx, T), wy = cy + arco + u(G.rodaY, T);
                  const rr = (G.rodaR / 24) * T * 0.72;
                  return (

                    <g key={k} transform={`translate(${wx},${wy}) rotate(${giro})`}
                      opacity={0.8}>
                      <line x1={0} y1={0} x2={0} y2={-rr} stroke={corCarrinho} strokeWidth={2.2} />
                      <circle r={rr * 0.3} fill={corCarrinho} />
                    </g>
                  );
                })}
              </g>
            ) : null}

            {trava > 0.01 && chuta < 0.99 ? (
              <g opacity={trava * (1 - chuta)}
                transform={`translate(${-chuta * 46}, ${chuta * 26}) rotate(${chuta * -70} ${rodaFrenteX - 20} ${trilhoY})`}>
                <polygon
                  points={`${rodaFrenteX - 30},${trilhoY + 5} ${rodaFrenteX - 30},${trilhoY - 16} ${rodaFrenteX - 12},${trilhoY + 5}`}
                  fill={corCalco} fillOpacity={0.22} stroke={corCalco} strokeWidth={3}
                  strokeLinejoin="round" />
              </g>
            ) : null}

            {etiq > 0.01 ? (
              <g opacity={etiq}
                transform={`translate(${cartX + alcaDX + 6},${cy + arco + alcaDY - 16}) rotate(${-14 + 14 * etiq}) scale(${0.7 + 0.3 * etiq + pulse * 0.5})`}
                filter="url(#cp-glow-s)">
                <line x1={0} y1={0} x2={-7} y2={13} stroke={corCarrinho} strokeWidth={2.6} />
                <path d="M -2 -26 L 34 -26 L 44 -13 L 34 0 L -2 0 Z" fill={KIN.bg}
                  fillOpacity={0.9} stroke={corCarrinho} strokeWidth={3} strokeLinejoin="round" />
                <circle cx={5} cy={-13} r={3.2} fill={corCarrinho} />
                <line x1={13} y1={-18} x2={31} y2={-18} stroke={corCarrinho} strokeWidth={2.6}
                  opacity={0.85} />
                <line x1={13} y1={-8} x2={25} y2={-8} stroke={corCarrinho} strokeWidth={2.6}
                  opacity={0.85} />
              </g>
            ) : null}

            {chega > 0.005 ? (
              <g opacity={Math.min(1, chega * 1.4)}>
                <Glifo nome="silhueta" cor={corMao} tam={tamSilhueta} x={silX}
                  y={trilhoY - u(21.4, tamSilhueta) - 3} peso={2.1}
                  filtro={acende > 0.05 ? "url(#cp-glow)" : undefined} />
                {acende > 0.01 ? (
                  <g opacity={acende}>
                    <path
                      d={`M ${silX - tamSilhueta * 0.27} ${trilhoY - tamSilhueta * 0.28}
                          Q ${(silX + cartX + alcaDX) / 2 - 10} ${cy + arco + alcaDY - 4}
                            ${cartX + alcaDX + 4} ${cy + arco + alcaDY + 4}`}
                      fill="none" stroke={corMao} strokeWidth={8} strokeLinecap="round" />
                    <circle cx={cartX + alcaDX + 4} cy={cy + arco + alcaDY + 4} r={8.2}
                      fill={KIN.bg} fillOpacity={0.7} stroke={corMao} strokeWidth={4.4} />
                  </g>
                ) : null}
              </g>
            ) : null}
          </g>
        </svg>

        {frame >= impactFrame ? (
          <div style={{
            position: "absolute", left: slotTrasX + alcaDX, top: cy + alcaDY, opacity: op,
          }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
              colors={[corCarrinho, corCalco]} count={8} spread={32} />
          </div>
        ) : null}

        <Flash opacity={flash * 0.45 * op} color={corCarrinho}
          at={`${((slotTrasX + alcaDX) / VW) * 100}% ${((cy + alcaDY) / VH) * 100}%`} />
      </div>
    </AbsoluteFill>
  );
};

export const carrinhoParadoDefaults: Props = {
  zonaX: 1010,
  zonaY: 765,
  zonaW: 430,
  zonaH: 185,
  durF: 132,
  impactFrame: 62,
  fNasce: 12,
  fTrava: 22,
  fMao: 94,
  fSolta: 119,
  tamCarrinho: 140,
  tamSilhueta: 104,
  slotFrenteX: 96,
  slotTrasX: 244,
  trilhoY: 158,
  silhuetaX: 300,
  cardEsc: 0.33,
  cardSw: 6.4,
  graos: 14,
  corCarrinho: KIN.gold,
  corFantasma: KIN.ink,
  corCalco: KIN.red,
  corMao: KIN.cyan,
  scrimOp: 0.92,
  fadeOutF: 10,
  transparent: true,
};

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, SNAP, useImpact } from "./fx";
import { CardPedido, PEDIDO } from "./cardDoPedidoB5";
import { ScrimBox } from "./scrimBox";

const SANS = loadFont("normal", { weights: ["800"], subsets: ["latin"] }).fontFamily;

export const negocioEsfriaSchema = z.object({
  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),
  durF: z.number(),

  impactFrame: z.number(),

  fTiques: z.number(),

  fTiquesFim: z.number(),

  fContSome: z.number(),

  fEsfria: z.number(),

  fFrio: z.number(),

  fBroto: z.number(),

  fSeta: z.number(),

  tiques: z.number(),

  staggerTique: z.number(),

  rotulo: z.string(),
  pxRotulo: z.number(),
  corVivo: z.string(),
  corMorto: z.string(),
  corBroto: z.string(),

  scrimOp: z.number(),
  fadeOutF: z.number(),
  transparent: z.boolean(),
});
type Props = z.infer<typeof negocioEsfriaSchema>;

const CX = 123;
const CARD_CY = 96;
const FIO_TOPO = CARD_CY + PEDIDO.h / 2 + 2;
const FIO_BASE = 772;
const TICK_Y0 = 742;
const TICK_DY = 36;
const TICK_HW = 28;

const TALO = "M 123 772 C 190 664 68 544 156 418 C 200 316 92 262 126 196";

export const MotionNegocioEsfria: React.FC<Props> = ({
  zonaX, zonaY, zonaW, zonaH, durF, impactFrame, fTiques, fTiquesFim, fContSome, fEsfria,
  fFrio, fBroto, fSeta, tiques, staggerTique, rotulo, pxRotulo, corVivo, corMorto, corBroto,
  scrimOp, fadeOutF, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: 2.2, pulse: 0, flashDur: 6,
  });

  const VW = zonaW, VH = zonaH;
  const op = interpolate(frame, [0, 5, Math.max(7, durF - fadeOutF), durF - 2], [0, 1, 1, 0], clamp);

  const cardIn = interpolate(frame, [0, 7], [0, 1], { ...clamp, easing: SNAP });

  const frio = interpolate(frame, [fEsfria, fFrio], [0, 1], clamp);
  const frenteY = FIO_BASE + (FIO_TOPO - FIO_BASE) * frio;

  const vivo = (1 - frio) * (0.92 + 0.06 * Math.sin(frame * 0.16));

  const pulsoY = FIO_BASE - ((frame * 3.1) % (FIO_BASE - FIO_TOPO));

  const marcas = Array.from({ length: tiques }, (_, i) => {
    const nasce = fTiques + i * staggerTique;
    const sobe = interpolate(frame - nasce, [0, 9], [0, 1], { ...clamp, easing: OUT });
    if (sobe <= 0.01) return null;
    const alvo = TICK_Y0 - i * TICK_DY;
    return { i, y: FIO_BASE - 6 + (alvo - (FIO_BASE - 6)) * sobe, o: Math.min(1, sobe * 2.2) };
  }).filter(Boolean) as { i: number; y: number; o: number }[];

  const nDias = Math.max(1, Math.round(interpolate(
    frame, [fTiques, fTiquesFim], [1, tiques], { ...clamp, easing: OUT },
  )));
  const contY = interpolate(
    frame, [fTiques, fTiquesFim], [TICK_Y0 - 22, TICK_Y0 - (tiques - 1) * TICK_DY - 22],
    { ...clamp, easing: OUT },
  );
  const contOp = interpolate(
    frame, [fTiques - 2, fTiques + 3, fContSome - 6, fContSome], [0, 1, 1, 0], clamp,
  );

  const racha = interpolate(frame, [impactFrame - 5, impactFrame], [0, 1], { ...clamp, easing: SNAP })
    * interpolate(frame, [fSeta - 8, fSeta], [1, 0.16], clamp);

  const litCard = frame < impactFrame
    ? interpolate(frame, [fEsfria, fFrio], [0.92, 0.6], clamp)
    : interpolate(frame, [fSeta - 8, fSeta], [0.06, 0.4], clamp);
  const vivoCard = frame < impactFrame;

  const brota = interpolate(frame, [fBroto, fSeta - 8], [0, 1], { ...clamp, easing: OUT });
  const seta = interpolate(frame, [fSeta - 8, fSeta], [0, 1], { ...clamp, easing: SNAP });

  const halves: { id: string; dx: number; dy: number; ang: number; cx: number }[] = [
    { id: "ne-esq", dx: -14 * racha, dy: 5 * racha, ang: -4.2 * racha, cx: CX - 50 },
    { id: "ne-dir", dx: 14 * racha, dy: -3 * racha, ang: 4.2 * racha, cx: CX + 50 },
  ];

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        overflow: "hidden",
      }}>
        <ScrimBox x={0} y={0} w={zonaW} h={zonaH} fadeL={22} fadeR={22} fadeT={26} fadeB={26}
          op={scrimOp * op} />

        <svg width={zonaW} height={zonaH} viewBox={`0 0 ${VW} ${VH}`}
          style={{ position: "absolute", left: 0, top: 0, overflow: "hidden", opacity: op }}>
          <defs>
            <GlowDefs id="ne-glow" std={2.6} />
            <GlowDefs id="ne-glow-s" std={1.5} />
            <clipPath id="ne-quente">
              <rect x={0} y={0} width={VW} height={Math.max(0, frenteY)} />
            </clipPath>
            <clipPath id="ne-esq">
              <rect x={0} y={10} width={CX} height={182} />
            </clipPath>
            <clipPath id="ne-dir">
              <rect x={CX} y={10} width={VW - CX} height={182} />
            </clipPath>
          </defs>

          <g transform={`translate(${shakeX}, ${shakeY})`}>
            <line x1={CX} y1={FIO_TOPO} x2={CX} y2={FIO_BASE} stroke={corMorto} strokeWidth={4}
              opacity={0.5} />
            <g clipPath="url(#ne-quente)">
              <line x1={CX} y1={FIO_TOPO} x2={CX} y2={FIO_BASE} stroke={corVivo} strokeWidth={11}
                opacity={0.13 * (1 - frio)} />
              <line x1={CX} y1={FIO_TOPO} x2={CX} y2={FIO_BASE} stroke={corVivo} strokeWidth={4.4}
                opacity={vivo} />
              {frio < 0.99 ? (
                <circle cx={CX} cy={pulsoY} r={5} fill={corVivo} opacity={0.28 * (1 - frio)} />
              ) : null}
            </g>
            {frio > 0.01 && frio < 0.99 ? (
              <line x1={CX - 16} y1={frenteY} x2={CX + 16} y2={frenteY} stroke={corMorto}
                strokeWidth={3} opacity={0.75} />
            ) : null}

            {marcas.map((m) => (
              <g key={m.i} opacity={m.o}>
                <line x1={CX - TICK_HW} y1={m.y} x2={CX + TICK_HW} y2={m.y} stroke={corMorto}
                  strokeWidth={3.2} opacity={0.62} />
                <g clipPath="url(#ne-quente)">
                  <line x1={CX - TICK_HW} y1={m.y} x2={CX + TICK_HW} y2={m.y} stroke={corVivo}
                    strokeWidth={3.4} opacity={0.92 * (1 - frio * 0.2)} />
                </g>
              </g>
            ))}

            {brota > 0.005 ? (
              <>
                <path d={TALO} fill="none" stroke={corBroto} strokeWidth={9} opacity={0.1}
                  pathLength={1000} strokeDasharray={1000} strokeDashoffset={1000 * (1 - brota)}
                  strokeLinecap="round" />
                <path d={TALO} fill="none" stroke={corBroto} strokeWidth={4.2} opacity={0.95}
                  pathLength={1000} strokeDasharray={1000} strokeDashoffset={1000 * (1 - brota)}
                  strokeLinecap="round" />
              </>
            ) : null}
            {seta > 0.01 ? (
              <polyline points="112,190 126,166 140,190" fill="none" stroke={corBroto}
                strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round"
                opacity={seta} transform={`translate(0, ${(1 - seta) * 16})`} />
            ) : null}

            <g opacity={cardIn} filter={vivoCard ? "url(#ne-glow)" : undefined}>
              {halves.map((h) => (
                <g key={h.id} clipPath={`url(#${h.id})`}>
                  <g transform={`translate(${h.dx},${h.dy}) rotate(${h.ang} ${CX} ${CARD_CY})`}>
                    <CardPedido cx={CX} cy={CARD_CY} cor={corVivo} lit={litCard}
                      esc={0.62 + 0.38 * cardIn} />
                  </g>
                </g>
              ))}
            </g>

            {contOp > 0.01 ? (
              <text x={CX} y={contY} textAnchor="middle" fontSize={pxRotulo} fontWeight={800}
                fill={corVivo} opacity={contOp} stroke={KIN.bg} strokeWidth={6}
                paintOrder="stroke" strokeLinejoin="round"
                style={{ fontFamily: SANS, letterSpacing: 0.5 }}>
                {nDias < tiques ? `${nDias} dias` : rotulo}
              </text>
            ) : null}
          </g>
        </svg>

        {frame >= impactFrame ? (
          <div style={{ position: "absolute", left: CX, top: CARD_CY, opacity: op }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
              colors={[corVivo, corMorto]} count={6} spread={40} />
          </div>
        ) : null}

        <Flash opacity={flash * 0.3 * op} color={corVivo}
          at={`${(CX / VW) * 100}% ${(CARD_CY / VH) * 100}%`} />
      </div>
    </AbsoluteFill>
  );
};

export const negocioEsfriaDefaults: Props = {
  zonaX: 24,
  zonaY: 168,
  zonaW: 246,
  zonaH: 807,
  durF: 276,
  impactFrame: 190,
  fTiques: 12,
  fTiquesFim: 49,
  fContSome: 66,
  fEsfria: 81,
  fFrio: 158,
  fBroto: 217,
  fSeta: 260,
  tiques: 15,
  staggerTique: 2,
  rotulo: "15 dias",
  pxRotulo: 36,
  corVivo: KIN.gold,
  corMorto: KIN.ink,
  corBroto: KIN.green,
  scrimOp: 0,
  fadeOutF: 10,
  transparent: true,
};

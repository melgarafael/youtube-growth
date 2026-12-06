import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { CardPedido, PEDIDO } from "./cardDoPedidoB5";
import { Glifo } from "./glifosV2";

const SANS = loadFont("normal", { weights: ["800"], subsets: ["latin"] }).fontFamily;

export const pedidoDuzentasCanecasSchema = z.object({

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),
  durF: z.number(),

  impactFrame: z.number(),

  fReplica: z.number(),

  fTeto: z.number(),

  fVarre: z.number(),

  fSuga: z.number(),
  colunas: z.number(),
  linhas: z.number(),

  total: z.number(),

  rotulo: z.string(),
  pxRotulo: z.number(),

  staggerLinha: z.number(),

  staggerCol: z.number(),

  escInicial: z.number(),

  fracCaneca: z.number(),
  pesoCaneca: z.number(),
  corCanecas: z.string(),
  corMarca: z.string(),
  corCard: z.string(),
  cardCx: z.number(),
  cardCy: z.number(),
  cardEsc: z.number(),

  fadeOutF: z.number(),
  transparent: z.boolean(),
});
type Props = z.infer<typeof pedidoDuzentasCanecasSchema>;

const MARG = 24;
const G_TOP = 96;
const G_BASE = 30;

export const MotionPedidoDuzentasCanecas: React.FC<Props> = ({
  zonaX, zonaY, zonaW, zonaH, durF, impactFrame, fReplica, fTeto, fVarre, fSuga,
  colunas, linhas, total, rotulo, pxRotulo, staggerLinha, staggerCol, escInicial,
  fracCaneca, pesoCaneca, corCanecas, corMarca, corCard, cardCx, cardCy, cardEsc,
  fadeOutF, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 3.2 });

  const VW = zonaW, VH = zonaH;
  const gx0 = MARG, gx1 = VW - MARG;
  const gy0 = G_TOP, gy1 = VH - G_BASE;
  const colW = (gx1 - gx0) / colunas;
  const rowH = (gy1 - gy0) / linhas;
  const tam = Math.min(colW, rowH) * fracCaneca;

  const op = interpolate(
    frame,
    [0, 4, Math.max(6, durF - fadeOutF), durF - 2],
    [0, 1, 1, 0],
    clamp,
  );

  const esc = interpolate(frame, [fReplica, fTeto], [escInicial, 1], { ...clamp, easing: SUCK });

  const assenta = interpolate(
    spring({ frame: frame - fTeto, fps, config: { damping: 10, mass: 0.4, stiffness: 220 } }),
    [0, 0.5, 1],
    [0, 0.05, 0],
    clamp,
  );

  const marcado = frame >= fVarre ? 1 : 0;

  const varreX = interpolate(frame, [fVarre - 7, fVarre], [-VW * 0.22, VW + VW * 0.22], clamp);
  const varreOp = interpolate(frame - fVarre, [-8, -6, 0, 3], [0, 0.9, 0.9, 0], clamp);

  const sugaGeral = interpolate(frame, [fSuga, impactFrame], [0, 1], { ...clamp, easing: SUCK });

  const mb = sugaGeral > 0.02 && sugaGeral < 0.99
    ? interpolate(sugaGeral, [0, 0.45, 0.85, 1], [0, 1.6, 4.2, 0.6], clamp)
    : 0;

  const contOp = interpolate(frame, [fReplica - 2, fReplica + 2], [0, 1], clamp);

  const contY = interpolate(frame, [fSuga, impactFrame], [62, cardCy - PEDIDO.h / 2 - 30], {
    ...clamp,
    easing: SUCK,
  });

  const cardIn = interpolate(frame, [impactFrame - 6, impactFrame], [0, 1], { ...clamp, easing: SNAP });
  const cardEscala = cardEsc * (0.66 + 0.34 * cardIn) * (1 + pulse);

  const ax = gx0, ay = gy1;
  const escT = esc * (1 + assenta);

  const canecas = Array.from({ length: colunas * linhas }, (_, i) => {
    const c = i % colunas;
    const r = Math.floor(i / colunas);

    const nasce = i === 0 ? 0 : fReplica + r * staggerLinha + c * staggerCol;
    const vida = interpolate(frame - nasce, [0, 5], [0, 1], { ...clamp, easing: SNAP });
    if (vida <= 0.01) return null;
    const x = gx0 + colW * (c + 0.5);
    const y = gy1 - rowH * (r + 0.5) + (1 - vida) * -18;

    const t = interpolate(frame, [fSuga + (i % 7) * 1.2, impactFrame], [0, 1], {
      ...clamp,
      easing: SUCK,
    });
    const cx = x + (cardCx - x) * t;
    const cy = y + (cardCy - y) * t;
    const s = (0.6 + 0.4 * vida) * (1 - 0.88 * t);
    const T = tam * s;

    const sx = ax + (cx - ax) * escT, sy = ay + (cy - ay) * escT, Ts = T * escT;
    const cl = (v: number) => Math.min(1, Math.max(0, v));
    const dentro =
      cl((sx - Ts / 2 - 2) / 18) * cl((VW - 2 - (sx + Ts / 2)) / 18) *
      cl((sy - Ts / 2 - 2) / 18) * cl((VH - 2 - (sy + Ts / 2)) / 18);
    const o = vida * dentro * interpolate(t, [0, 0.62, 1], [1, 0.9, 0], clamp);
    if (o <= 0.02 || s <= 0.02) return null;
    return { i, cx, cy, T, o, dentro };
  }).filter(Boolean) as
    { i: number; cx: number; cy: number; T: number; o: number; dentro: number }[];

  const nVal = frame >= fSuga
    ? total
    : Math.max(1, Math.min(total, canecas.filter((m) => m.dentro > 0.5).length));

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        overflow: "hidden",
      }}>
        <svg width={zonaW} height={zonaH} viewBox={`0 0 ${VW} ${VH}`}
          style={{ position: "absolute", left: 0, top: 0, overflow: "hidden", opacity: op }}>
          <defs>
            <GlowDefs id="dc-glow" std={2.4} />
            <GlowDefs id="dc-glow-s" std={1.4} />
            <filter id="dc-mb" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation={Math.max(0.01, mb)} />
            </filter>
            <linearGradient id="dc-varre" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={corMarca} stopOpacity="0" />
              <stop offset="46%" stopColor={corMarca} stopOpacity="0.5" />
              <stop offset="54%" stopColor={corMarca} stopOpacity="0.5" />
              <stop offset="100%" stopColor={corMarca} stopOpacity="0" />
            </linearGradient>
            <clipPath id="dc-clip">
              <rect x={0} y={0} width={VW} height={VH} />
            </clipPath>
          </defs>

          <g transform={`translate(${shakeX}, ${shakeY})`} clipPath="url(#dc-clip)">
            <g transform={`translate(${ax},${ay}) scale(${escT}) translate(${-ax},${-ay})`}
              filter={mb > 0.15 ? "url(#dc-mb)" : undefined}>
              {canecas.map((m) => {
                const { cx, cy, T, o } = m;
                return (
                  <g key={m.i} opacity={o}>
                    <Glifo nome="caneca" cor={corCanecas} tam={T} x={cx} y={cy}
                      peso={pesoCaneca} opacidade={marcado ? 1 : 0.78} />
                    {marcado ? (
                      <>
                        <rect x={cx - T * 0.35} y={cy - T * 0.225} width={T * 0.483}
                          height={T * 0.583} rx={T * 0.03} fill={corCanecas} fillOpacity={0.16} />
                        <rect x={cx - T * 0.288} y={cy + T * 0.021} width={T * 0.35}
                          height={T * 0.108} rx={T * 0.03} fill={corMarca} opacity={0.95} />
                      </>
                    ) : null}
                  </g>
                );
              })}
            </g>

            {varreOp > 0.01 ? (
              <rect x={varreX - VW * 0.14} y={gy0 - 10} width={VW * 0.28} height={gy1 - gy0 + 20}
                fill="url(#dc-varre)" opacity={varreOp} />
            ) : null}

            {cardIn > 0.01 ? (
              <g opacity={cardIn} filter="url(#dc-glow)">
                <CardPedido cx={cardCx} cy={cardCy} cor={corCard} lit={cardIn}
                  esc={cardEscala} op={1} />
              </g>
            ) : null}

            <text x={VW / 2} y={contY} textAnchor="middle" fontSize={pxRotulo} fontWeight={800}
              fill={corCanecas} opacity={contOp}
              stroke={KIN.bg} strokeWidth={6} paintOrder="stroke" strokeLinejoin="round"
              style={{ fontFamily: SANS, letterSpacing: 1 }}>
              {nVal < total ? String(nVal) : rotulo}
            </text>
          </g>
        </svg>

        {frame >= impactFrame ? (
          <div style={{ position: "absolute", left: cardCx, top: cardCy, opacity: op }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
              colors={[corCard, corMarca]} count={12} spread={96} />
          </div>
        ) : null}

        <Flash opacity={flash * 0.5 * op} color={corCard}
          at={`${(cardCx / VW) * 100}% ${(cardCy / VH) * 100}%`} />
      </div>
    </AbsoluteFill>
  );
};

export const pedidoDuzentasCanecasDefaults: Props = {
  zonaX: 220,
  zonaY: 470,
  zonaW: 580,
  zonaH: 460,
  durF: 90,
  impactFrame: 69,
  fReplica: 12,
  fTeto: 22,
  fVarre: 37,
  fSuga: 54,
  colunas: 20,
  linhas: 10,
  total: 200,
  rotulo: "200",
  pxRotulo: 48,
  staggerLinha: 2,
  staggerCol: 0.09,
  escInicial: 3.2,
  fracCaneca: 0.94,
  pesoCaneca: 2.3,
  corCanecas: KIN.gold,
  corMarca: KIN.cyan,
  corCard: KIN.gold,
  cardCx: 290,
  cardCy: 232,
  cardEsc: 1,
  fadeOutF: 8,
  transparent: true,
};

import React from "react";
import {
  AbsoluteFill,
  interpolate,
  interpolateColors,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";

export const triagemNaFaixaSchema = z.object({

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),
  durF: z.number(),

  impactFrame: z.number(),

  fMsgChega: z.number(),

  fPrisma: z.number(),

  fRaias: z.number(),

  fStagger: z.number(),

  fDisputa: z.number(),

  fOuro: z.number(),

  fAdere: z.number(),

  fApagaDur: z.number(),

  fFadeDur: z.number(),

  raiaVencedora: z.number(),

  periodo: z.array(z.number()),
  fase: z.array(z.number()),
  base: z.array(z.number()),
  amp: z.array(z.number()),
  corTrilho: z.string(),
  corOuro: z.string(),
  corVencedor: z.string(),

  tracoTrilho: z.number(),
  tracoBarraMin: z.number(),
  tracoBarraMax: z.number(),

  shakePx: z.number(),

  opacidadePerdedor: z.number(),
  transparent: z.boolean(),
});

export type TriagemNaFaixaProps = z.infer<typeof triagemNaFaixaSchema>;

export const triagemNaFaixaDefaults: TriagemNaFaixaProps = {
  zonaX: 40,
  zonaY: 6,
  zonaW: 1660,
  zonaH: 102,
  durF: 156,
  impactFrame: 145,
  fMsgChega: 11,
  fPrisma: 12,
  fRaias: 19,
  fStagger: 3,
  fDisputa: 53,
  fOuro: 133,
  fAdere: 141,
  fApagaDur: 5,
  fFadeDur: 6,
  raiaVencedora: 2,
  periodo: [60, 52, 48],
  fase: [0.2, 0.85, 0.35],
  base: [0.26, 0.22, 0.24],
  amp: [0.46, 0.52, 0.48],
  corTrilho: KIN.cyan,
  corOuro: KIN.gold,
  corVencedor: KIN.green,
  tracoTrilho: 2,
  tracoBarraMin: 5,
  tracoBarraMax: 12,
  shakePx: 1.6,
  opacidadePerdedor: 0.15,
  transparent: true,
};

const frac = (x: number) => x - Math.floor(x);

const tri = (x: number) => 1 - Math.abs(1 - 2 * frac(x));

export const MotionTriagemNaFaixa: React.FC<TriagemNaFaixaProps> = ({
  zonaX,
  zonaY,
  zonaW,
  zonaH,
  durF,
  impactFrame,
  fMsgChega,
  fPrisma,
  fRaias,
  fStagger,
  fDisputa,
  fOuro,
  fAdere,
  fApagaDur,
  fFadeDur,
  raiaVencedora,
  periodo,
  fase,
  base,
  amp,
  corTrilho,
  corOuro,
  corVencedor,
  tracoTrilho,
  tracoBarraMin,
  tracoBarraMax,
  shakePx,
  opacidadePerdedor,
  transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: shakePx,
    pulse: 0.18,
    flashDur: 9,
  });

  const yMid = zonaY + zonaH / 2;

  const yRaia = [zonaY + zonaH * 0.196, yMid, zonaY + zonaH * 0.804];
  const trilhoX0 = zonaX + 10;
  const trilhoX1 = zonaX + zonaW - 10;
  const prismX = Math.round(zonaX + zonaW / 3);
  const prismBaseX = prismX - 66;
  const prismTopY = yMid - 35;
  const prismBotY = yMid + 35;
  const raiaX0 = prismX + 56;
  const raiaX1 = trilhoX1 - 48;
  const span = raiaX1 - raiaX0;

  const venc = Math.max(0, Math.min(2, Math.round(raiaVencedora)));

  const nasceRaia = (i: number) => fRaias + i * fStagger;
  const cresce = (i: number, f: number) =>
    interpolate(f - nasceRaia(i), [0, 10], [0, 1], { ...clamp, easing: OUT });
  const cargaOsc = (i: number, f: number) =>
    cresce(i, f) * (base[i] + amp[i] * SUCK(tri((f - fDisputa) / periodo[i] + fase[i])));
  const carga = (i: number, f: number) => {
    if (i !== venc || f < fAdere) return cargaOsc(i, f);

    return interpolate(f, [fAdere, impactFrame], [cargaOsc(i, fAdere), 1], {
      ...clamp,
      easing: SUCK,
    });
  };
  const frenteX = (i: number, f: number) => raiaX0 + carga(i, f) * span;

  const calor = interpolate(frame, [fDisputa - 8, fDisputa], [0.55, 1], clamp);

  const acende = interpolate(frame, [fPrisma - 4, fPrisma], [0.22, 1], clamp);
  const fenda = interpolate(frame, [fPrisma, fPrisma + 6], [0, 26], { ...clamp, easing: SNAP });
  const cunhaOp = acende * interpolate(frame, [impactFrame, impactFrame + 7], [1, 0.32], clamp);

  const msgXf = (f: number) =>
    interpolate(f, [0, fMsgChega, fOuro, fOuro + 5],
      [trilhoX0 + 26, prismBaseX - 24, prismBaseX - 24, prismBaseX + 42], { ...clamp, easing: SUCK });
  const msgX = msgXf(frame);
  const msgRespira = 1 + 0.05 * Math.sin((frame - fMsgChega) / 6.4);
  const msgEsc =
    interpolate(frame, [0, 7], [0.6, 1], { ...clamp, easing: SNAP }) *
    interpolate(frame, [fOuro, fOuro + 5], [1, 0.12], { ...clamp, easing: SUCK }) *
    (frame > fMsgChega ? msgRespira : 1);
  const msgOp =
    interpolate(frame, [0, 5], [0, 1], clamp) *
    interpolate(frame, [fOuro + 1, fOuro + 5], [1, 0], clamp);

  const ouroVivo = frame >= fOuro - 2;
  const ricochete = interpolate(
    spring({ frame: frame - impactFrame, fps, config: { damping: 9, mass: 0.4, stiffness: 170 } }),
    [0, 0.4, 1],
    [0, -26, 0],
    clamp,
  );

  const ouroXf = (f: number) =>
    f < fAdere
      ? interpolate(f, [fOuro, fOuro + 6, fAdere], [trilhoX0, prismBaseX, frenteX(venc, fAdere)], {
          ...clamp,
          easing: SUCK,
        })
      : frenteX(venc, f) + (f >= impactFrame ? ricochete : 0);
  const ouroYf = (f: number) =>
    interpolate(f, [fOuro + 6, fAdere], [yMid, yRaia[venc]], { ...clamp, easing: OUT });
  const ouroX = ouroXf(frame);
  const ouroY = ouroYf(frame);
  const ouroOp = interpolate(frame, [fOuro - 2, fOuro + 1], [0, 1], clamp);
  const ouroEsc = interpolate(frame, [fOuro, fOuro + 4], [0.5, 1], { ...clamp, easing: SNAP });

  const rastro = (pos: (f: number) => number, y: (f: number) => number) => [
    { x0: pos(frame - 1), y0: y(frame - 1), op: 0.42 },
    { x0: pos(frame - 2), y0: y(frame - 2), op: 0.2 },
  ];

  const opPerdedor = interpolate(
    frame,
    [impactFrame, impactFrame + fApagaDur],
    [1, opacidadePerdedor],
    clamp,
  );
  const corVenc = interpolateColors(
    frame,
    [impactFrame - 3, impactFrame],
    [corTrilho, corVencedor],
  );

  const fagulhas = Array.from({ length: 9 }, (_, i) => {
    const p = spring({
      frame: frame - impactFrame - (i % 3),
      fps,
      config: { damping: 14, mass: 0.4, stiffness: 130 },
    });
    const a = (i / 9) * Math.PI * 2 + 0.4;
    return {
      dx: Math.cos(a) * (30 + (i % 3) * 10) * p,
      dy: Math.sin(a) * 9 * p,
      op: interpolate(p, [0, 0.18, 1], [0, 1, 0], clamp),
      s: interpolate(p, [0, 1], [1, 0.28], clamp),
    };
  });

  const vida =
    interpolate(frame, [0, 2], [0.55, 1], clamp) *
    interpolate(frame, [durF - fFadeDur, durF - 1], [1, 0], clamp);

  const CLIP = "triagemClip";
  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        <defs>
          <filter
            id="triGlow"
            filterUnits="userSpaceOnUse"
            x={zonaX - 24}
            y={zonaY - 24}
            width={zonaW + 48}
            height={zonaH + 48}
          >
            <feGaussianBlur stdDeviation={3} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter
            id="triGlowForte"
            filterUnits="userSpaceOnUse"
            x={zonaX - 24}
            y={zonaY - 24}
            width={zonaW + 48}
            height={zonaH + 48}
          >
            <feGaussianBlur stdDeviation={5} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <GlowDefs id="triGlowObj" std={3.5} />
          <GlowDefs id="triGlowBat" std={2.2} />
          <radialGradient id="triFlashG">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.95} />
            <stop offset="42%" stopColor={corVencedor} stopOpacity={0.5} />
            <stop offset="100%" stopColor={corVencedor} stopOpacity={0} />
          </radialGradient>
          <clipPath id={CLIP}>
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
        </defs>

        <g clipPath={`url(#${CLIP})`} opacity={vida}>
          <g transform={`translate(${shakeX}, ${shakeY})`}>
            <line
              x1={trilhoX0}
              y1={yMid}
              x2={trilhoX1}
              y2={yMid}
              stroke={corTrilho}
              strokeWidth={tracoTrilho}
              opacity={0.2}
            />

            {[0, 1, 2].map((i) => {
              const prog = interpolate(frame - nasceRaia(i), [0, 9], [0, 1], {
                ...clamp,
                easing: OUT,
              });
              if (prog <= 0.001) return null;
              const venceu = i === venc;
              const cor = venceu ? corVenc : corTrilho;
              const op = venceu ? 1 : opPerdedor;
              const c = carga(i, frame);
              const tw = interpolate(c, [0.2, 0.75], [tracoBarraMin, tracoBarraMax], clamp);
              const fx = frenteX(i, frame);
              const travou = venceu && frame >= impactFrame;
              const bat = travou ? 1 + pulse : 1;
              return (
                <g key={i} opacity={op}>
                  <path
                    d={`M ${prismX} ${yMid} L ${raiaX0} ${yRaia[i]} L ${raiaX1} ${yRaia[i]}`}
                    fill="none"
                    stroke={cor}
                    strokeWidth={1.6}
                    opacity={0.26}
                    pathLength={1}
                    strokeDasharray={`${prog} 1`}
                  />
                  <g transform={`translate(${raiaX1}, ${yRaia[i]}) scale(${bat})`}>
                    <path
                      d="M -7 -10 L 0 -10 L 0 10 L -7 10"
                      fill="none"
                      stroke={cor}
                      strokeWidth={travou ? 3.6 : 2.4}
                      opacity={travou ? 1 : 0.42}
                      filter={travou ? "url(#triGlowBat)" : undefined}
                    />
                  </g>
                  <g opacity={interpolate(c, [0, 0.12], [0, 1], clamp) * calor}>
                    {venceu && frame >= fAdere
                      ? rastro(
                          (f) => frenteX(venc, f),
                          () => yRaia[i],
                        ).map((r, k) => (
                          <line
                            key={k}
                            x1={r.x0}
                            y1={r.y0}
                            x2={fx}
                            y2={yRaia[i]}
                            stroke={cor}
                            strokeWidth={tw}
                            strokeLinecap="round"
                            opacity={r.op}
                          />
                        ))
                      : null}
                    <line
                      x1={raiaX0}
                      y1={yRaia[i]}
                      x2={fx}
                      y2={yRaia[i]}
                      stroke={cor}
                      strokeWidth={tw}
                      strokeLinecap="round"
                      opacity={interpolate(c, [0.18, 0.72], [0.62, 1], clamp)}
                      filter="url(#triGlow)"
                    />
                    <circle cx={fx} cy={yRaia[i]} r={tw * 0.62} fill={cor} />
                  </g>
                </g>
              );
            })}

            <g opacity={cunhaOp}>
              <path
                d={`M ${prismBaseX} ${prismTopY} L ${prismX} ${yMid} L ${prismBaseX} ${prismBotY} Z`}
                fill={corTrilho}
                fillOpacity={0.07}
                stroke={corTrilho}
                strokeWidth={3.2}
                strokeLinejoin="round"
                filter="url(#triGlow)"
              />
              <line
                x1={prismX - 6}
                y1={yMid - fenda / 2}
                x2={prismX - 6}
                y2={yMid + fenda / 2}
                stroke={corTrilho}
                strokeWidth={3}
                strokeLinecap="round"
                opacity={0.95}
                filter="url(#triGlow)"
              />
              <circle cx={prismX} cy={yMid} r={3.4} fill={corTrilho} opacity={acende} />
            </g>

            {msgOp > 0.01 ? (
              <g opacity={msgOp}>
                {rastro(msgXf, () => yMid).map((r, k) =>
                  Math.abs(r.x0 - msgX) < 3 ? null : (
                    <line
                      key={k}
                      x1={r.x0}
                      y1={r.y0}
                      x2={msgX}
                      y2={yMid}
                      stroke={corTrilho}
                      strokeWidth={17 * msgEsc}
                      strokeLinecap="round"
                      opacity={r.op * 0.7}
                    />
                  ),
                )}
                <g transform={`translate(${msgX}, ${yMid}) scale(${msgEsc})`}>
                <rect
                  x={-19}
                  y={-9}
                  width={38}
                  height={18}
                  rx={9}
                  fill="none"
                  stroke={corTrilho}
                  strokeWidth={2.8}
                  filter="url(#triGlowObj)"
                />
                <line
                  x1={-9}
                  y1={0}
                  x2={9}
                  y2={0}
                  stroke={corTrilho}
                  strokeWidth={2.6}
                  strokeLinecap="round"
                  opacity={0.8}
                />
                </g>
              </g>
            ) : null}

            {ouroVivo ? (
              <g opacity={ouroOp}>
                {rastro(ouroXf, ouroYf).map((r, k) =>
                  Math.abs(r.x0 - ouroX) < 3 ? null : (
                    <line
                      key={k}
                      x1={r.x0}
                      y1={r.y0}
                      x2={ouroX}
                      y2={ouroY}
                      stroke={corOuro}
                      strokeWidth={11 * ouroEsc}
                      strokeLinecap="round"
                      opacity={r.op}
                    />
                  ),
                )}
                <g transform={`translate(${ouroX}, ${ouroY}) scale(${ouroEsc})`}>
                <rect
                  x={-11}
                  y={-6}
                  width={22}
                  height={12}
                  rx={6}
                  fill={corOuro}
                  fillOpacity={0.16}
                  stroke={corOuro}
                  strokeWidth={2.6}
                  filter="url(#triGlowObj)"
                />
                <circle r={2.4} fill={corOuro} />
                </g>
              </g>
            ) : null}

            {frame >= impactFrame
              ? fagulhas.map((p, i) =>
                  p.op <= 0.01 ? null : (
                    <rect
                      key={i}
                      x={raiaX1 + p.dx - 2.4 * p.s}
                      y={yRaia[venc] + p.dy - 1.3 * p.s}
                      width={4.8 * p.s}
                      height={2.6 * p.s}
                      rx={1.3 * p.s}
                      fill={i % 2 ? corVencedor : corOuro}
                      opacity={p.op}
                    />
                  ),
                )
              : null}

            {flash > 0.005 ? (
              <>
                <ellipse
                  cx={raiaX1 - 82}
                  cy={yRaia[venc]}
                  rx={128}
                  ry={15}
                  fill="url(#triFlashG)"
                  opacity={flash * 0.62}
                  style={{ mixBlendMode: "screen" }}
                />
                <ellipse
                  cx={raiaX1}
                  cy={yRaia[venc]}
                  rx={50}
                  ry={17}
                  fill="url(#triFlashG)"
                  opacity={flash}
                  style={{ mixBlendMode: "screen" }}
                />
              </>
            ) : null}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

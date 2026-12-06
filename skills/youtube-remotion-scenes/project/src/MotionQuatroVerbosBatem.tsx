import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { CabecaCarimbo, QV, QV_VERBOS, qvMeia, Verbo } from "./MotionQuatroVerbos";

export const quatroVerbosBatemSchema = z.object({

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),
  durF: z.number(),

  impactFrame: z.number(),

  beats: z.array(z.number()),

  fEntra: z.number(),

  fDoca: z.number(),

  tokenW: z.number(),
  tokenH: z.number(),

  passo: z.number(),

  docaCx: z.number(),

  fRespiro0: z.number(),
  fRespiro1: z.number(),

  lanceX: z.number(),

  fFadeOut: z.number(),
  corToken: z.string(),
  corMarca: z.string(),
  traco: z.number(),
  ricoSpread: z.number(),
  transparent: z.boolean(),
});

export type QuatroVerbosBatemProps = z.infer<typeof quatroVerbosBatemSchema>;

export const quatroVerbosBatemDefaults: QuatroVerbosBatemProps = {
  zonaX: 40,
  zonaY: 6,
  zonaW: 1660,
  zonaH: 102,
  durF: 233,
  impactFrame: 225,
  beats: [12, 43, 75, 119, 140, 166, 187, 209],
  fEntra: 11,
  fDoca: 9,
  tokenW: 130,
  tokenH: 66,
  passo: 84,
  docaCx: 500,
  fRespiro0: 172,
  fRespiro1: 187,
  lanceX: 500,
  fFadeOut: 226,
  corToken: KIN.cyan,
  corMarca: KIN.gold,
  traco: 5,
  ricoSpread: 96,
  transparent: true,
};

const Roseta: React.FC<{ cx: number; cy: number; op: number; cor: string; glow: string }> = ({
  cx,
  cy,
  op,
  cor,
  glow,
}) => {
  if (op <= 0.01) return null;
  return (
    <g opacity={op}>
      {QV_VERBOS.map((nome, i) => (
        <Verbo
          key={nome}
          nome={nome}
          cx={cx + (i % 2 === 0 ? -16 : 16)}
          cy={cy + (i < 2 ? -13 : 13)}
          r={11}
          p={1}
          cor={cor}
          sw={2.7}
          glow={glow}
        />
      ))}
    </g>
  );
};

export const MotionQuatroVerbosBatem: React.FC<QuatroVerbosBatemProps> = ({
  zonaX,
  zonaY,
  zonaW,
  zonaH,
  durF,
  impactFrame,
  beats,
  fEntra,
  fDoca,
  tokenW,
  tokenH,
  passo,
  docaCx,
  fRespiro0,
  fRespiro1,
  lanceX,
  fFadeOut,
  corToken,
  corMarca,
  traco,
  ricoSpread,
  transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: 3.0,
    pulse: 0.1,
  });

  const nascexCx = zonaX - tokenW / 2 - 20;

  const docagem = beats.map((b) =>
    interpolate(frame, [b, b + fDoca], [0, 1], { ...clamp, easing: SNAP }),
  );

  const pecaX = (i: number, f: number) => {
    const b = beats[i] ?? 0;
    if (f < b - fEntra) return null;
    const entra = interpolate(f, [b - fEntra, b], [0, 1], { ...clamp, easing: SUCK });
    const doca = interpolate(f, [b, b + fDoca], [0, 1], { ...clamp, easing: OUT });
    const empurrao =
      passo *
      beats
        .slice(i + 1)
        .reduce(
          (s, bj) => s + interpolate(f, [bj, bj + fDoca], [0, 1], { ...clamp, easing: SNAP }),
          0,
        );
    const base =
      f <= b
        ? nascexCx + (QV.cabecaCx - nascexCx) * entra
        : QV.cabecaCx + (docaCx - QV.cabecaCx) * doca;
    return base + empurrao;
  };

  let velMax = 0;
  const xs = beats.map((_, i) => {
    const x = pecaX(i, frame);
    const xa = pecaX(i, frame - 1);
    if (x !== null && xa !== null) velMax = Math.max(velMax, Math.abs(x - xa));
    return x;
  });
  const blur = Math.min(9, velMax * 0.22);

  const bat = beats.reduce(
    (m, b) => Math.max(m, interpolate(frame - b, [-3, 0, 9], [0, 1, 0], clamp)),
    0,
  );

  const respiro =
    frame < fRespiro0 || frame > fRespiro1
      ? 0
      : Math.sin((Math.PI * (frame - fRespiro0)) / Math.max(1, fRespiro1 - fRespiro0));

  const carga = interpolate(frame, [impactFrame - 5, impactFrame], [0, 1], clamp);
  const lance = interpolate(frame - impactFrame, [0, 7], [0, 1], { ...clamp, easing: SUCK });
  const lanceAnt = interpolate(frame - impactFrame - 1, [0, 7], [0, 1], { ...clamp, easing: SUCK });
  const blurLance = Math.min(30, Math.abs(lance - lanceAnt) * lanceX * 0.5);
  const dx = lance * lanceX;

  const acende = interpolate(frame, [0, 8], [0, 1], { ...clamp, easing: OUT });
  const fadeIn = interpolate(frame, [0, 3], [0, 1], clamp);
  const fadeOut = interpolate(frame, [fFadeOut, durF - 1], [1, 0], clamp);
  const fade = fadeIn * fadeOut;

  const docadas = docagem.reduce((s, d) => s + d, 0);
  const brilho = 0.42 + 0.58 * (docadas / Math.max(1, beats.length)) + respiro * 0.22 + carga * 0.5;
  const escala = 1 + pulse;

  const massaDir = docaCx + (beats.length - 1) * passo + tokenW / 2;

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? undefined : KIN.bg }}>
      <div
        style={{
          position: "absolute",
          left: zonaX,
          top: zonaY,
          width: zonaW,
          height: zonaH,
          overflow: "hidden",
          opacity: fade,
          transform: `translate(${shakeX}px, ${shakeY}px)`,
        }}
      >
        <svg
          width={zonaW}
          height={zonaH}
          viewBox={`${zonaX} ${zonaY} ${zonaW} ${zonaH}`}
          style={{ position: "absolute", left: 0, top: 0 }}
        >
          <defs>
            <GlowDefs id="qvbGlow" std={3.4} />
            <filter id="qvbBlur" x="-60%" y="-40%" width="220%" height="180%">
              <feGaussianBlur stdDeviation={`${blur.toFixed(2)} 0`} />
            </filter>
            <filter id="qvbLance" x="-90%" y="-40%" width="280%" height="180%">
              <feGaussianBlur stdDeviation={`${blurLance.toFixed(2)} 0`} />
            </filter>
          </defs>

          <g
            transform={`translate(${QV.cabecaCx} ${QV.cy}) scale(${escala}) translate(${-QV.cabecaCx} ${-QV.cy})`}
          >
            <g
              transform={`translate(${dx} 0)`}
              filter={blurLance > 0.4 ? "url(#qvbLance)" : undefined}
            >
              {xs
                .map((x, i) => ({ x, i }))
                .filter((t) => t.x !== null)
                .sort((a, b) => b.i - a.i)
                .map(({ x, i }) => {
                  const b = beats[i] ?? 0;
                  const carimbo = interpolate(frame, [b, b + 5], [0, 1], clamp);
                  const cx = x as number;
                  const emVoo = frame < b + fDoca;
                  const nasce = interpolate(frame - (b - fEntra), [0, 4], [0.62, 1], {
                    ...clamp,
                    easing: OUT,
                  });
                  const opNasce = interpolate(frame - (b - fEntra), [0, 4], [0, 1], clamp);
                  const vivo = carimbo > 0.02 ? brilho : 0.5;
                  return (
                    <g
                      key={i}
                      opacity={opNasce}
                      transform={`translate(${cx} ${QV.cy}) scale(${nasce}) translate(${-cx} ${-QV.cy})`}
                      filter={emVoo && blur > 0.4 ? "url(#qvbBlur)" : undefined}
                    >
                      <rect
                        x={cx - tokenW / 2}
                        y={QV.cy - tokenH / 2}
                        width={tokenW}
                        height={tokenH}
                        rx={11}
                        fill={carimbo > 0.02 ? corMarca : corToken}
                        fillOpacity={carimbo > 0.02 ? 0.12 + 0.14 * vivo : 0.3}
                      />
                      <rect
                        x={cx - tokenW / 2}
                        y={QV.cy - tokenH / 2}
                        width={tokenW}
                        height={tokenH}
                        rx={11}
                        fill={corToken}
                        fillOpacity={0.13}
                        stroke={carimbo > 0.5 ? corMarca : corToken}
                        strokeWidth={carimbo > 0.5 ? 2.4 : 2.2}
                        strokeOpacity={carimbo > 0.5 ? 0.46 + 0.5 * vivo : 0.72}
                      />
                      <line
                        x1={cx - tokenW / 2 + 12}
                        y1={QV.cy - tokenH / 2 + 3}
                        x2={cx + tokenW / 2 - 12}
                        y2={QV.cy - tokenH / 2 + 3}
                        stroke={carimbo > 0.5 ? corMarca : corToken}
                        strokeWidth={2.4}
                        strokeOpacity={0.3 + 0.55 * (carimbo > 0.5 ? vivo : 0.4)}
                        strokeLinecap="round"
                      />
                      <Roseta
                        cx={cx}
                        cy={QV.cy}
                        op={carimbo * Math.min(1, 0.55 + 0.45 * vivo)}
                        cor={corMarca}
                        glow="qvbGlow"
                      />
                    </g>
                  );
                })}
            </g>

            <g opacity={acende}>
              <CabecaCarimbo
                fechado={1}
                haste={1}
                prog={QV_VERBOS.map((_, i) =>
                  interpolate(frame, [i * 1.2, 5 + i * 1.2], [0, 1], { ...clamp, easing: OUT }),
                )}
                flare={QV_VERBOS.map(() => Math.max(bat, respiro * 0.35, carga * 0.6))}
                scan={-1}
                desfaz={1}
                press={1 - 0.075 * bat}
                varredura={-1}
                cor={corToken}
                corTrava={corMarca}
                traco={traco}
                glow="qvbGlow"
              />
            </g>
          </g>
        </svg>

        <div
          style={{
            position: "absolute",
            left: massaDir - zonaX,
            top: QV.cy - zonaY,
            width: 0,
            height: 0,
            transform: "scale(1, 0.22)",
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={impactFrame}
            colors={[corMarca, corToken]}
            count={14}
            spread={ricoSpread}
          />
        </div>

        <Flash
          opacity={flash}
          color={corMarca}
          at={`${(((docaCx + massaDir) / 2 - zonaX) / zonaW) * 100}% 50%`}
        />
      </div>
    </AbsoluteFill>
  );
};

export const QVB_DOCA_MINIMA = QV.cabecaCx + qvMeia(1) + 4;

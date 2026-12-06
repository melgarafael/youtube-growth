import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import type { EstadoBaia } from "./chassiSoVendas";
import { CS, Chassi, emZona, mover } from "./chassiSoVendas";
import { GlowDefs, KIN, OUT, SUCK, clamp, useImpact } from "./fx";
import { Laje, LajeDefs, MORTO, flutua, poseLaje } from "./lajeVps";
import { ScrimBox } from "./scrimBox";

export const aLajeTravaAQuedaSchema = z.object({
  durF: z.number(),

  impactFrame: z.number(),
  transparent: z.boolean(),

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),

  scrimOp: z.number(),
  fadeInF: z.number(),
  fadeOutF: z.number(),

  fAcel: z.number(),
  fLaje: z.number(),
  fSlideF: z.number(),
  fTrava: z.number(),
  fFlutua: z.number(),

  chassiCx: z.number(),
  chassiW: z.number(),
  baseY0: z.number(),
  baseYFim: z.number(),
  derivaLenta: z.number(),
  nBaias: z.number(),

  sombraY: z.number(),

  lajeDx0: z.number(),
});

type Props = z.infer<typeof aLajeTravaAQuedaSchema>;

export const aLajeTravaAQuedaDefaults: Props = {
  durF: 162,
  impactFrame: 120,
  transparent: true,
  zonaX: 160,
  zonaY: 360,
  zonaW: 290,
  zonaH: 590,
  scrimOp: 0.92,
  fadeInF: 5,
  fadeOutF: 12,
  fAcel: 12,
  fLaje: 53,
  fSlideF: 15,
  fTrava: 82,
  fFlutua: 129,
  chassiCx: 305,
  chassiW: 150,
  baseY0: 470,
  baseYFim: 650,
  derivaLenta: 12,
  nBaias: 6,
  sombraY: 925,
  lajeDx0: -300,
};

export const MotionALajeTravaAQueda: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, p.impactFrame, { shake: 2.0, pulse: 0.1, flashDur: 6 });

  const entra = interpolate(frame, [0, p.fadeInF], [0, 1], clamp);
  const sai = interpolate(frame, [p.durF - p.fadeOutF, p.durF], [1, 0], { ...clamp, easing: OUT });
  const vida = entra * sai;
  if (vida <= 0.004) return null;

  const quedaEm = (f: number): number => {
    const lenta = interpolate(f, [0, p.fAcel], [p.baseY0, p.baseY0 + p.derivaLenta], clamp);
    if (f <= p.fAcel) return lenta;
    const t = interpolate(f, [p.fAcel, p.fTrava], [0, 1], { ...clamp, easing: SUCK });
    return p.baseY0 + p.derivaLenta + (p.baseYFim - p.baseY0 - p.derivaLenta) * t;
  };

  const dTrava = frame - p.fTrava;
  const ric = dTrava > 0 ? Math.exp(-dTrava / 4) * Math.sin(dTrava * 0.95) * 4.2 : 0;

  const flut = interpolate(frame, [p.fFlutua, p.fFlutua + 10], [0, 1], clamp) * flutua(frame);
  const base = quedaEm(frame) + ric;

  const vel = quedaEm(frame) - quedaEm(frame - 1);
  const limpa = interpolate(frame, [p.fTrava, p.fTrava + 3], [1, 0], clamp);
  const blurY = Math.max(0, Math.min(5.5, vel * 0.33)) * limpa;

  const osc = 2 * Math.sin(frame * 0.34) * interpolate(frame, [p.fAcel, p.fAcel + 6], [1, 0], clamp);

  const n = Math.max(1, Math.round(p.nBaias));
  const alvo = { x: 0, y: 0, w: p.chassiW, h: (p.chassiW * CS.w) / CS.h };
  const poseBase = emZona(alvo, -90, 0);
  const pose = { ...mover(poseBase, p.chassiCx, base - alvo.h / 2 + flut), rot: -90 + osc };

  const P = 18;
  const pulsos: number[] = [];
  if (frame < p.fAcel) {
    if (Math.floor(frame / P) % 3 !== 2) pulsos.push((frame % P) / P);
  } else if (frame >= p.fTrava) {
    pulsos.push(((frame - p.fTrava) % P) / P);
  }
  const estados: EstadoBaia[] = Array.from({ length: n }, () => "fechada" as EstadoBaia);

  const g = poseLaje("u5-04");
  const chega = interpolate(frame, [p.fLaje, p.fLaje + p.fSlideF], [0, 1], { ...clamp, easing: OUT });
  const lajeDx = p.lajeDx0 * (1 - chega);
  const lajeBlur = frame >= p.fLaje && chega < 0.999 ? Math.min(10, (1 - chega) * 26) : 0;
  const noAr = frame >= p.impactFrame;
  const corCostura = noAr ? KIN.green : KIN.cyan;

  const prox = interpolate(quedaEm(frame), [p.baseY0, p.baseYFim], [0, 1], clamp);
  const sombraViva =
    interpolate(frame, [p.fAcel, p.fAcel + 8], [0, 1], clamp) *
    interpolate(frame, [p.impactFrame, p.impactFrame + 2], [1, 0], clamp);
  const sombraRx = 92 - 50 * prox;
  const sombraOp = (0.2 + 0.55 * prox) * sombraViva;

  const flashLocal = interpolate(
    frame,
    [p.impactFrame - 2, p.impactFrame, p.impactFrame + 5],
    [0, 0.85, 0],
    clamp,
  );

  const clipId = "altqClip";
  const maskId = "altqMask";
  const cantos: [number, number][] = [
    [g.x0, g.y],
    [g.x1, g.y],
    [g.xf1, g.yf],
    [g.xf0, g.yf],
  ];

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={p.zonaX}
        y={p.zonaY}
        w={p.zonaW}
        h={p.zonaH}
        fadeL={24}
        fadeR={16}
        fadeT={18}
        fadeB={30}
        op={p.scrimOp * vida}
      />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <GlowDefs id="altqGlow" std={3} />
          <clipPath id={clipId}>
            <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
          </clipPath>
          <linearGradient id={maskId} gradientUnits="userSpaceOnUse" x1={p.zonaX - 2} x2={p.zonaX + 28}>
            <stop offset="0" stopColor="#000" />
            <stop offset="1" stopColor="#fff" />
          </linearGradient>
          <mask id={`${maskId}-m`} maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
            <rect x={0} y={0} width={1920} height={1080} fill={`url(#${maskId})`} />
          </mask>
          <filter id="altqQueda" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={`0 ${blurY.toFixed(2)}`} />
          </filter>
          <filter id="altqChega" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={`${lajeBlur.toFixed(2)} 0`} />
          </filter>
          <radialGradient id="altqFlash">
            <stop offset="0%" stopColor="#FFF3D6" stopOpacity={0.85} />
            <stop offset="100%" stopColor="#FFF3D6" stopOpacity={0} />
          </radialGradient>
        </defs>
        <LajeDefs id="altqLaje" />

        <g clipPath={`url(#${clipId})`} opacity={vida}>
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
            {sombraOp > 0.006 ? (
              <ellipse
                cx={p.chassiCx}
                cy={p.sombraY}
                rx={sombraRx}
                ry={sombraRx * 0.17}
                fill={MORTO}
                opacity={sombraOp}
              />
            ) : null}

            <g filter={blurY > 0.05 ? "url(#altqQueda)" : undefined}>
              <Chassi
                pose={pose}
                estados={estados}
                acende={estados.map(() => 1)}
                nasce={1}
                paredes={1}
                trilhoOn={1}
                busOn={1}
                pulsos={pulsos}
                pulse={imp.pulse}
                respiroOn={frame >= p.fTrava}
                glowId="altqGlow"
              />
            </g>

            {frame >= p.fLaje ? (
              <g
                mask={chega < 0.999 ? `url(#${maskId}-m)` : undefined}
                filter={lajeBlur > 0.05 ? "url(#altqChega)" : undefined}
                transform={`translate(${lajeDx} ${flut})`}
              >
                <Laje g={g} p={1} estado="solida" costura={1} corCostura={corCostura} grade={0.35} />
                {cantos.map(([cx, cy], i) => (
                  <g key={i}>
                    <circle cx={cx} cy={cy} r={9} fill={corCostura} opacity={noAr ? 0.26 : 0.16} />
                    <circle cx={cx} cy={cy} r={4} fill={corCostura} />
                  </g>
                ))}
              </g>
            ) : null}

            {flashLocal > 0.01 ? (
              <ellipse
                cx={p.chassiCx}
                cy={p.baseYFim}
                rx={p.zonaW * 0.7}
                ry={150}
                fill="url(#altqFlash)"
                opacity={flashLocal}
                style={{ mixBlendMode: "screen" }}
              />
            ) : null}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

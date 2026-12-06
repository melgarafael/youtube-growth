import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, Ricochet, SNAP, SUCK, Vignette, useImpact } from "./fx";
import {
  Chassi,
  CS,
  Etiqueta,
  POSE_BERCO,
  POSE_FULL,
  centroBaia,
  entrePoses,
  swDaPose,
  type EstadoBaia,
} from "./chassiSoVendas";

export const motionSistemaVivoBatimentoSchema = z.object({
  durF: z.number().default(106),

  impactFrame: z.number().default(87),

  fioF: z.number().default(1),

  viagemF0: z.number().default(2),
  viagemF1: z.number().default(10),

  baseF: z.number().default(12),

  conhecimentoF: z.number().default(24),

  desfaseF: z.number().default(47),

  faseF: z.number().default(80),

  fadeOutF: z.number().default(98),

  scrimOp: z.number().default(0.74),
  transparent: z.boolean().default(true),

  rotulo: z.string().default(""),
});
export const motionSistemaVivoBatimentoDefaults = motionSistemaVivoBatimentoSchema.parse({});

const N = 5;
const GLIFOS = ["card", "whatsapp", "anel", "gradedias", "livro"];

const BLOCO = { x: 40, y: -62, w: 110, h: 50, n: 5, gap: 3 };
const mod1 = (v: number) => v - Math.floor(v);

export const MotionSistemaVivoBatimento: React.FC<
  z.infer<typeof motionSistemaVivoBatimentoSchema>
> = ({
  durF,
  impactFrame,
  fioF,
  viagemF0,
  viagemF1,
  baseF,
  conhecimentoF,
  desfaseF,
  faseF,
  fadeOutF,
  scrimOp,
  transparent,
  rotulo,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 3, pulse: 0.15 });

  const tIda = interpolate(frame, [viagemF0, viagemF1], [0, 1], { ...clamp, easing: SNAP });
  const tVolta = interpolate(frame, [fadeOutF, durF - 1], [0, 1], { ...clamp, easing: SUCK });
  const pose = entrePoses(POSE_BERCO, POSE_FULL, tIda * (1 - tVolta));
  const sw = swDaPose(pose);
  const opDes = interpolate(frame, [fadeOutF, durF - 1], [1, 0.35], clamp);

  const mb =
    interpolate(tIda, [0, 0.45, 0.85, 1], [0, 2.2, 5, 0], clamp) +
    interpolate(tVolta, [0, 0.5, 1], [0, 4, 1.5], clamp);

  const ciclos = (f: number) =>
    (0.9 * f + 0.011 * Math.max(0, f - desfaseF) ** 2) / fps;
  const theta = 2 * Math.PI * (ciclos(frame) - ciclos(impactFrame));
  const pulsos = [mod1(ciclos(frame)), mod1(ciclos(frame) + 0.5)];

  const abriu = frame >= baseF;
  const estados: EstadoBaia[] = ["acesa", "acesa", "acesa", "acesa", abriu ? "acesa" : "vazia"];
  const suck5 = interpolate(frame, [conhecimentoF, conhecimentoF + 11], [0, 1], {
    ...clamp,
    easing: SUCK,
  });

  const defas = interpolate(frame, [faseF, faseF + 4], [1, 0], clamp);
  const amp =
    interpolate(frame, [desfaseF - 6, desfaseF], [0, 0.38], clamp) *
    interpolate(frame, [impactFrame + 4, impactFrame + 12], [1, 0], clamp);
  const bater = (i: number) =>
    1 - amp * (0.5 - 0.5 * Math.cos(theta - defas * i * 1.15));
  const acende = [0, 1, 2, 3, 4].map((i) => (i === 4 ? Math.min(suck5, bater(i)) : bater(i)));

  const fioT = interpolate(frame, [fioF, viagemF1], [0, 1], { ...clamp, easing: SUCK });
  const fioT2 = interpolate(frame, [viagemF1, baseF], [0, 1], { ...clamp, easing: SUCK });
  const yTip = CS.carc.y - 14 * fioT - (CS.carc.y - 14 - BLOCO.y - BLOCO.h) * fioT2;
  const xTip = CS.w / 2 + (frame < baseF ? 9 * (1 - fioT2) * Math.sin(frame * 0.55) : 0);

  const blocoOn = interpolate(frame, [baseF - 5, baseF], [0, 1], { ...clamp, easing: SNAP });
  const blocoOff = interpolate(frame, [conhecimentoF + 2, conhecimentoF + 11], [1, 0], clamp);
  const blocoOp = blocoOn * blocoOff;

  const alvo = centroBaia(4, N);
  const pk = interpolate(frame, [conhecimentoF, conhecimentoF + 10], [0, 1], {
    ...clamp,
    easing: SUCK,
  });
  const pkX = BLOCO.x + BLOCO.w / 2 + (alvo.x - BLOCO.x - BLOCO.w / 2) * pk;
  const pkY = BLOCO.y + BLOCO.h / 2 + (alvo.y - BLOCO.y - BLOCO.h / 2) * pk;

  const fundo = transparent ? `rgba(11,13,18,${scrimOp})` : KIN.bg;

  return (
    <AbsoluteFill style={{ background: fundo }}>
      <AbsoluteFill style={{ opacity: tIda * (1 - tVolta) }}>
        <Vignette color={KIN.gold} />
      </AbsoluteFill>
      <AbsoluteFill
        style={{ transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)` }}
      >
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <defs>
            <GlowDefs id="svbGlow" std={3.4} />
            <filter id="svbMB" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation={Math.max(0.01, mb)} />
            </filter>
          </defs>
          <g filter={mb > 0.15 ? "url(#svbMB)" : undefined}>
            <g transform={`translate(${pose.cx} ${pose.cy}) rotate(${pose.rot}) scale(${pose.escala}) translate(${-CS.w / 2} ${-CS.h / 2})`} opacity={opDes}>
              {fioT > 0.01 && blocoOff > 0.02 ? (
                <g opacity={blocoOff}>
                  <path
                    d={`M${CS.w / 2} ${CS.carc.y}Q${CS.w / 2} ${(CS.carc.y + yTip) / 2} ${xTip} ${yTip}`}
                    fill="none"
                    stroke={KIN.gold}
                    strokeWidth={sw * 1.4}
                    strokeLinecap="round"
                    filter="url(#svbGlow)"
                  />
                  <circle cx={xTip} cy={yTip} r={sw * 2.2} fill={KIN.gold} filter="url(#svbGlow)" />
                </g>
              ) : null}
              {blocoOp > 0.01 ? (
                <g opacity={blocoOp}>
                  {Array.from({ length: BLOCO.n }, (_, i) => {
                    const lw = (BLOCO.w - (BLOCO.n - 1) * BLOCO.gap) / BLOCO.n;
                    const lx = BLOCO.x + i * (lw + BLOCO.gap);
                    const nasce = interpolate(
                      frame,
                      [baseF - 4 + i * 1.2, baseF + i * 1.2],
                      [0, 1],
                      { ...clamp, easing: SNAP },
                    );
                    const cheia = interpolate(
                      frame,
                      [conhecimentoF - 5 + i * 1.2, conhecimentoF + i * 1.2],
                      [0, 1],
                      { ...clamp, easing: SUCK },
                    );
                    if (nasce <= 0.02) return null;
                    return (
                      <g key={i} opacity={nasce}>
                        <rect
                          x={lx}
                          y={BLOCO.y}
                          width={lw}
                          height={BLOCO.h * cheia}
                          fill={KIN.gold}
                          opacity={0.22}
                        />
                        <rect
                          x={lx}
                          y={BLOCO.y}
                          width={lw}
                          height={BLOCO.h}
                          fill="none"
                          stroke={KIN.gold}
                          strokeWidth={sw * 1.2}
                          filter="url(#svbGlow)"
                        />
                      </g>
                    );
                  })}
                </g>
              ) : null}
              {pk > 0.01 && pk < 0.995 ? (
                <>
                  <line
                    x1={pkX}
                    y1={pkY - 16}
                    x2={pkX}
                    y2={pkY}
                    stroke={KIN.gold}
                    strokeWidth={sw * 1.6}
                    strokeLinecap="round"
                    opacity={0.5}
                  />
                  <circle cx={pkX} cy={pkY} r={sw * 4} fill={KIN.gold} filter="url(#svbGlow)" />
                </>
              ) : null}
            </g>
            <Chassi
              pose={pose}
              estados={estados}
              acende={acende}
              glifos={GLIFOS}
              nasce={1}
              paredes={1}
              trilhoOn={1}
              busOn={1}
              pulsos={pulsos}
              pulse={imp.pulse}
              respiroOn
              op={opDes}
              glowId="svbGlow"
            />
          </g>
          {rotulo ? (
            <Etiqueta texto={rotulo} x={960} y={1010} cor={KIN.gold} corpo={34} op={opDes} />
          ) : null}
        </svg>
      </AbsoluteFill>
      <AbsoluteFill>
        <Ricochet
          frame={frame}
          fps={fps}
          impactFrame={impactFrame}
          colors={[KIN.gold, KIN.cyan]}
          count={16}
          spread={260}
        />
      </AbsoluteFill>
      <Flash opacity={imp.flash * 1.19} color="#FFFFFF" at="50% 50%" />
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, OUT, SUCK, clamp, useImpact } from "./fx";
import { EIXO, Ponto, ROTA, Rota } from "./eixoDaOrigem";

export const desvioDaParadinhaSchema = z.object({

  durF: z.number().default(51),

  impactFrame: z.number().default(12),

  pontoFrame: z.number().default(35),
  fadeInF: z.number().default(6),

  fadeOutF: z.number().default(7),

  entraF: z.number().default(8),

  zona: z.array(z.number()).length(4).default([1380, 20, 1900, 206]),

  xEntra: z.number().default(1888),

  xDobra: z.number().default(EIXO.dobraX),
  xFantasma: z.number().default(1396),

  yRota: z.number().default(ROTA.y),
  yEixo: z.number().default(EIXO.y),

  rPonto: z.number().default(7),

  casing: z.number().default(5),

  scrimOp: z.number().default(0.55),
  sw: z.number().default(3),
  corRota: z.string().default(KIN.gold),
  corPonto: z.string().default(KIN.cyan),

  shake: z.number().default(2),
  flashOp: z.number().default(0.1),

  transparent: z.boolean().default(true),
});
export type DesvioDaParadinhaProps = z.infer<typeof desvioDaParadinhaSchema>;

export const desvioDaParadinhaDefaults: DesvioDaParadinhaProps =
  desvioDaParadinhaSchema.parse({});

export const MotionODesvioDaParadinha: React.FC<DesvioDaParadinhaProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [zx, zy, zx2, zy2] = p.zona;

  const fade =
    Math.min(
      interpolate(frame, [0, p.fadeInF], [0, 1], clamp),
      interpolate(frame, [p.durF - 1 - p.fadeOutF, p.durF - 1], [1, 0], clamp),
    );
  if (fade <= 0.002) return null;

  const avanco = interpolate(frame, [0, p.entraF], [0, 1], { ...clamp, easing: SUCK });

  const dobra = Math.min(
    1,
    interpolate(frame, [p.impactFrame - 4, p.impactFrame], [0, 0.18], {
      ...clamp,
      easing: SUCK,
    }) +
      interpolate(frame, [p.impactFrame, p.pontoFrame - 5], [0, 0.82], {
        ...clamp,
        easing: OUT,
      }),
  );
  const borrao = interpolate(frame, [1, 6, p.impactFrame - 1], [7, 3.5, 0], clamp);
  const imp = useImpact(frame, fps, p.impactFrame, { shake: p.shake });

  const vidaRota = interpolate(
    frame,
    [p.pontoFrame + 1, p.pontoFrame + 9, p.durF - 4],
    [1, 0.34, 0],
    clamp,
  );
  const opRota = fade * vidaRota;

  const nasce = interpolate(frame, [p.pontoFrame, p.pontoFrame + 6], [0, 1], {
    ...clamp,
    easing: SUCK,
  });
  const tPulso = Math.max(0, frame - p.pontoFrame) / fps;
  const pulso = nasce > 0.02 ? Math.abs(Math.sin(tPulso * Math.PI * 4)) : 0;

  const cid = "desvio-clip";
  const gid = "desvio-flash";
  const bid = "desvio-arrasto";
  const xTip = p.xEntra + avanco * (p.xDobra - p.xEntra);
  const setaViva = dobra <= 0.001 && avanco > 0.04;

  const arrasto = borrao * 3.2;
  const rAura = p.rPonto * 1.45 + pulso * 5.5;

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <clipPath id={cid}>
            <rect x={zx} y={zy} width={zx2 - zx} height={zy2 - zy} />
          </clipPath>
          <filter
            id={bid}
            filterUnits="userSpaceOnUse"
            x={zx}
            y={zy}
            width={zx2 - zx}
            height={zy2 - zy}
          >
            <feGaussianBlur stdDeviation={`${Math.max(0.001, arrasto * 0.5)} 0`} />
          </filter>
          <radialGradient id={gid}>
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
            <stop offset="55%" stopColor="#FFFFFF" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
          </radialGradient>
        </defs>

        <g clipPath={`url(#${cid})`}>
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
            {arrasto > 0.4 && dobra <= 0.001 ? (
              <g filter={`url(#${bid})`} opacity={opRota * 0.7}>
                <line
                  x1={xTip + 5}
                  y1={p.yRota}
                  x2={xTip - arrasto}
                  y2={p.yRota}
                  stroke={KIN.bg}
                  strokeWidth={p.sw + p.casing}
                  strokeLinecap="round"
                  opacity={p.scrimOp}
                />
                <line
                  x1={xTip + 5}
                  y1={p.yRota}
                  x2={xTip - arrasto}
                  y2={p.yRota}
                  stroke={p.corRota}
                  strokeWidth={p.sw}
                  strokeLinecap="round"
                />
              </g>
            ) : null}

            {nasce > 0.004 ? (
              <g opacity={opRota * Math.min(1, nasce)}>
                <line
                  x1={p.xDobra}
                  y1={p.yRota}
                  x2={p.xFantasma}
                  y2={p.yRota}
                  stroke={KIN.bg}
                  strokeWidth={p.sw * 0.8 + p.casing}
                  strokeDasharray="9 8"
                  strokeLinecap="round"
                  opacity={p.scrimOp * 0.7}
                />
                <line
                  x1={p.xDobra}
                  y1={p.yRota}
                  x2={p.xFantasma}
                  y2={p.yRota}
                  stroke={p.corRota}
                  strokeWidth={p.sw * 0.8}
                  strokeDasharray="9 8"
                  strokeLinecap="round"
                  opacity={0.5}
                />
              </g>
            ) : null}

            <Rota
              p={avanco}
              dobra={dobra}
              y={p.yRota}
              xEntra={p.xEntra}
              xDobra={p.xDobra}
              descida={p.yEixo - p.yRota}
              fantasma={0}
              xFantasma={p.xFantasma}
              seta={false}
              borrao={0}
              sw={p.sw}
              cor={p.corRota}
              casing={p.casing}
              casingOp={p.scrimOp}
              opacity={opRota}
              uid="u004"
            />

            {setaViva ? (
              <path
                d={`M ${xTip - 13} ${p.yRota} L ${xTip + 2} ${p.yRota - 7.5} L ${xTip + 2} ${
                  p.yRota + 7.5
                } Z`}
                fill={p.corRota}
                stroke={KIN.bg}
                strokeWidth={p.casing}
                strokeLinejoin="round"
                paintOrder="stroke"
                opacity={opRota}
              />
            ) : null}

            {imp.flash > 0.004 ? (
              <circle
                cx={p.xDobra}
                cy={p.yRota + EIXO.dobraRaio}
                r={130}
                fill={`url(#${gid})`}
                opacity={Math.min(1, (imp.flash / 0.42) * p.flashOp) * fade}
              />
            ) : null}

            {nasce > 0.004 ? (
              <g opacity={fade}>
                <circle
                  cx={p.xDobra}
                  cy={p.yEixo}
                  r={rAura}
                  fill="none"
                  stroke={KIN.bg}
                  strokeWidth={4 + pulso * 2}
                  opacity={(0.5 + 0.42 * nasce) * (1 - pulso * 0.35)}
                />
                <Ponto
                  p={nasce}
                  x={p.xDobra}
                  y={p.yEixo}
                  pulso={pulso}
                  r={p.rPonto}
                  cor={p.corPonto}
                  halo={false}
                />
              </g>
            ) : null}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

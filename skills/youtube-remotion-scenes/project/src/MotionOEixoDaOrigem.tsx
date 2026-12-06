import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, SUCK, useImpact } from "./fx";
import { EIXO, Eixo, Ponto, sulcoX } from "./eixoDaOrigem";

export const oEixoDaOrigemSchema = z.object({
  durF: z.number().int().default(78),
  impactFrame: z.number().int().default(12),
  fase: z.enum(["origem", "vazio"]).default("origem"),
  transparent: z.boolean().default(true),

  x0: z.number().default(EIXO.x0),
  x1: z.number().default(EIXO.x1),
  y: z.number().default(EIXO.y),
  n: z.number().int().default(EIXO.sulco.n),
  cresce: z.enum(["esq", "dir"]).default("esq"),
  crescerF: z.number().int().default(12),

  marcaI: z.number().int().default(EIXO.marca.i),
  marcaH: z.number().default(26),
  pontoR: z.number().default(7),
  pontoSomeF: z.number().int().default(6),

  rotulo: z.string().default(""),
  rotuloF: z.number().int().default(25),
  rotuloPx: z.number().default(30),

  fileteF: z.number().int().default(52),
  fileteH: z.number().default(46),

  casing: z.number().default(5),
  casingOp: z.number().default(0.86),
  fadeInF: z.number().int().default(6),
  fadeOutF: z.number().int().default(8),

  fluxoN: z.number().int().default(0),
  fluxoAceleraF: z.number().int().default(22),
  fluxoSaiF: z.number().int().default(46),
  fluxoClipX1: z.number().default(1890),

  fluxoDy: z.number().default(9),

  haloR: z.number().default(7),
  haloBlur: z.number().default(6),
  haloOp: z.number().default(0.88),

  corEixo: z.string().default(KIN.gold),
  corFluxo: z.string().default(KIN.cyan),
});
export type OEixoDaOrigemProps = z.infer<typeof oEixoDaOrigemSchema>;
export const oEixoDaOrigemDefaults: OEixoDaOrigemProps = oEixoDaOrigemSchema.parse({});

export const MotionOEixoDaOrigem: React.FC<OEixoDaOrigemProps> = ({
  durF, impactFrame, fase, x0, x1, y, n, cresce, crescerF,
  marcaI, marcaH, pontoR, pontoSomeF, rotulo, rotuloF, rotuloPx,
  fileteF, fileteH, casing, casingOp, fadeInF, fadeOutF,
  fluxoN, fluxoAceleraF, fluxoSaiF, fluxoClipX1, fluxoDy,
  haloR, haloBlur, haloOp, corEixo, corFluxo,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, fadeInF], [0, 1], { ...clamp, easing: SUCK });

  const fadeOut = Math.pow(
    interpolate(frame, [durF - fadeOutF, durF - 2], [1, 0], clamp),
    2.2,
  );
  const fade = fadeIn * fadeOut;
  const imp = useImpact(frame, fps, impactFrame, { shake: fase === "origem" ? 3 : 0 });

  const p = interpolate(frame, [0, crescerF], [0, 1], { ...clamp, easing: SUCK });
  const mx = sulcoX(marcaI, n);

  const fadeTrilho =
    fase === "vazio"
      ? fadeIn * interpolate(frame, [durF - fadeOutF - 5, durF - fadeOutF + 1], [1, 0], clamp)
      : fade;

  const esmaece = fase === "vazio" ? interpolate(frame, [20, 44], [0, 1], clamp) : 0;
  const esmaeceAte = fase === "vazio" ? interpolate(frame, [20, 60], [0, 0.82], clamp) : 0;

  const velRel = (f: number) =>
    interpolate(f, [impactFrame, fluxoAceleraF, fluxoAceleraF + 8], [1, 1, 3], clamp);
  let totalRel = 0;
  for (let f = impactFrame; f <= fluxoSaiF; f++) totalRel += velRel(f);
  const kVel = 1 / Math.max(1e-6, totalRel);
  let dist = 0;
  for (let f = impactFrame; f <= frame; f++) dist += velRel(f) * kVel;
  const vel = frame >= impactFrame ? velRel(frame) * kVel : 0;
  const L = Math.max(1, x1 - x0);
  const borrao = vel * L * 0.9;

  const rastro = 4 + vel * L * 0.7;

  const fluxoOp =

    fluxoN > 0 ? interpolate(frame, [impactFrame - 1, impactFrame + 3], [0, 1], clamp) * fade : 0;

  const frenteX = x0 + Math.min(1.25, dist) * L;
  const entraF = 16;

  const particulas =
    fluxoN > 0 && fluxoOp > 0.004
      ? Array.from({ length: fluxoN }, (_, i) => {
          const fase01 = random(`eo-f${i}`);
          const leva = Math.floor(i / Math.max(1, Math.round(fluxoN / 8))) * 2;
          if (frame < impactFrame + leva) return null;
          const dy = (random(`eo-y${i}`) - 0.5) * 9;
          const px = x0 + ((fase01 + dist) % 1) * (L + 45);
          if (px > fluxoClipX1 + 30) return null;
          const op = 0.45 + random(`eo-o${i}`) * 0.55;
          return { i, px, dy, op };
        }).filter((q): q is { i: number; px: number; dy: number; op: number } => q !== null)
      : [];

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="eo-cena-blur" x="-30%" y="-60%" width="160%" height="220%">
            <feGaussianBlur stdDeviation={`${Math.max(0.001, borrao)} 0`} />
          </filter>
          <filter id="eo-cena-halo" x="-14%" y="-400%" width="128%" height="900%">
            <feMorphology in="SourceAlpha" operator="dilate" radius={Math.max(0.01, haloR)} result="hd" />
            <feGaussianBlur in="hd" stdDeviation={Math.max(0.01, haloBlur)} result="hb" />
            <feFlood floodColor={KIN.bg} floodOpacity={Math.max(0, Math.min(1, haloOp))} result="hf" />
            <feComposite in="hf" in2="hb" operator="in" result="halo" />
            <feMerge>
              <feMergeNode in="halo" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="eo-cena-flash">
            <stop offset="0%" stopColor={corEixo} stopOpacity={0.85} />
            <stop offset="100%" stopColor={corEixo} stopOpacity={0} />
          </radialGradient>
          <linearGradient id="eo-cena-saida" gradientUnits="userSpaceOnUse" x1={fluxoClipX1 - 46} x2={fluxoClipX1}>
            <stop offset="0%" stopColor="#fff" stopOpacity={1} />
            <stop offset="100%" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="eo-cena-entrada" gradientUnits="userSpaceOnUse" x1={x0} x2={x0 + entraF}>
            <stop offset="0%" stopColor="#fff" stopOpacity={0} />
            <stop offset="100%" stopColor="#fff" stopOpacity={1} />
          </linearGradient>
          <mask id="eo-cena-mask" maskUnits="userSpaceOnUse" x={x0 - 60} y={y - 60} width={L + 120} height={120}>
            <rect x={x0} y={y - 60} width={Math.max(0, fluxoClipX1 - x0)} height={120} fill="#fff" />
            <rect x={x0} y={y - 60} width={entraF} height={120} fill="url(#eo-cena-entrada)" />
            <rect x={fluxoClipX1 - 46} y={y - 60} width={46} height={120} fill="url(#eo-cena-saida)" />
            <rect x={fluxoClipX1} y={y - 60} width={60} height={120} fill="#000" />
          </mask>
        </defs>

        <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
          <g filter="url(#eo-cena-halo)">
          <Eixo
            p={p}
            cresce={cresce}
            x0={x0}
            x1={x1}
            y={y}
            n={n}
            marcaI={fase === "origem" ? marcaI : -1}
            pMarca={
              fase === "origem"
                ? interpolate(frame, [impactFrame - 5, impactFrame], [0, 1], clamp)
                : 0
            }
            marcaH={marcaH}
            pulso={imp.pulse}
            esmaece={esmaece}
            esmaeceAte={esmaeceAte}
            casing={casing}
            casingOp={casingOp * fadeTrilho}
            cor={corEixo}
            opacity={fadeTrilho}
          />

          {fase === "origem" ? (
            <Ponto
              p={1 - interpolate(frame, [pontoSomeF, pontoSomeF + 6], [0, 1], clamp)}
              r={pontoR}
              opacity={fade}
            />
          ) : null}

          {fase === "origem"
            ? [0, 1, 2, 3].map((k) => {
                const t = (frame - impactFrame) / 14;
                if (t <= 0 || t >= 1) return null;
                const dx = (k - 1.5) * 9 * (0.5 + t);
                const dyF = 4 + t * t * 46;
                return (
                  <circle
                    key={k}
                    cx={mx + dx}
                    cy={y + dyF}
                    r={2.6 * (1 - t * 0.5)}
                    fill={corEixo}
                    opacity={(1 - t) * 0.9 * fade}
                  />
                );
              })
            : null}

          {fase === "origem"
            ? (() => {
                const g = interpolate(frame, [fileteF, fileteF + 10], [0, 1], { ...clamp, easing: SUCK });
                if (g <= 0.01) return null;
                const bat = 1 + 0.22 * Math.max(0, Math.sin(((frame - fileteF - 10) / fps) * Math.PI * 1.4));
                const topo = y - marcaH - fileteH * g * bat;
                return (
                  <g opacity={fade}>
                    <line x1={mx} y1={y - marcaH} x2={mx} y2={topo} stroke={KIN.bg} strokeWidth={3 + casing} strokeLinecap="round" opacity={casingOp} />
                    <line x1={mx} y1={y - marcaH} x2={mx} y2={topo} stroke={corFluxo} strokeWidth={3} strokeLinecap="round" />
                    <circle cx={mx} cy={topo} r={4.2} fill={corFluxo} opacity={0.9} />
                  </g>
                );
              })()
            : null}

          {fase === "origem" && rotulo !== "" && frame >= rotuloF ? (
            (() => {
              const g = interpolate(frame, [rotuloF, rotuloF + 6], [0, 1], { ...clamp, easing: SUCK });
              return (
                <text
                  x={mx}
                  y={y + 38 + (1 - g) * 12}
                  fill={corEixo}
                  stroke={KIN.bg}
                  strokeWidth={7}
                  paintOrder="stroke"
                  strokeLinejoin="round"
                  fontFamily="Inter, sans-serif"
                  fontWeight={800}
                  fontSize={rotuloPx}
                  letterSpacing={3}
                  textAnchor="middle"
                  opacity={(0.3 + 0.7 * g) * fade}
                >
                  {rotulo}
                </text>
              );
            })()
          ) : null}

          {fluxoOp > 0.004 ? (
            <g mask="url(#eo-cena-mask)">
              <line
                x1={x0}
                y1={y + fluxoDy}
                x2={Math.min(fluxoClipX1, frenteX)}
                y2={y + fluxoDy}
                stroke={corFluxo}
                strokeWidth={4}
                strokeLinecap="round"
                opacity={fluxoOp * (0.05 + vel * 2.2)}
              />
              <g filter={borrao > 0.4 ? "url(#eo-cena-blur)" : undefined}>
                {particulas.map((q) => (
                  <line
                    key={q.i}
                    x1={q.px - rastro}
                    y1={y + fluxoDy + q.dy}
                    x2={q.px}
                    y2={y + fluxoDy + q.dy}
                    stroke={corFluxo}
                    strokeWidth={2}
                    strokeLinecap="round"
                    opacity={fluxoOp * q.op}
                  />
                ))}
              </g>
              {Array.from({ length: Math.max(0, n) }, (_, i) => {
                const sx = sulcoX(i, n);
                if (sx < x0 - 0.6 || sx > x1 + 0.6) return null;
                const d = Math.abs(sx - frenteX);
                if (d > vel * L * 0.75 + 3) return null;
                return (
                  <line
                    key={i}
                    x1={sx}
                    y1={y - EIXO.sulco.h - 4}
                    x2={sx}
                    y2={y + 3}
                    stroke={corFluxo}
                    strokeWidth={3}
                    strokeLinecap="round"
                    opacity={fluxoOp}
                  />
                );
              })}
            </g>
          ) : null}
          </g>

          {fase === "origem" && imp.flash > 0.004 ? (
            <circle cx={mx} cy={y} r={50} fill="url(#eo-cena-flash)" opacity={imp.flash * 0.68 * fade} />
          ) : null}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

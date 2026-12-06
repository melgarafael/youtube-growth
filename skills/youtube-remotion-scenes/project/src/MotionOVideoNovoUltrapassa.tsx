import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";

export const oVideoNovoUltrapassaSchema = z.object({
  durF: z.number().int().default(240),
  impactFrame: z.number().int().default(194),
  transparent: z.boolean().default(true),
  fadeInF: z.number().int().default(7),
  fadeOutF: z.number().int().default(8),

  zx0: z.number().default(1490),
  zx1: z.number().default(1810),
  chaoY: z.number().default(510),
  velhaCx: z.number().default(1570),
  novaCx: z.number().default(1740),
  colHw: z.number().default(54),

  hVelha: z.number().default(240),
  sobra: z.number().default(1.16),
  aneis: z.number().int().default(22),
  dias: z.number().int().default(5),

  rotuloNova: z.string().default("5 dias"),
  rotuloVelha: z.string().default("5 meses"),
  rotuloPx: z.number().default(34),

  haloR: z.number().default(7),
  haloBlur: z.number().default(6),
  haloOp: z.number().default(0.9),

  corVelha: z.string().default("#7C8EA2"),
  corNova: z.string().default(KIN.green),
  corPassa: z.string().default(KIN.gold),
});
export type OVideoNovoUltrapassaProps = z.infer<typeof oVideoNovoUltrapassaSchema>;
export const oVideoNovoUltrapassaDefaults: OVideoNovoUltrapassaProps =
  oVideoNovoUltrapassaSchema.parse({});

export const MotionOVideoNovoUltrapassa: React.FC<OVideoNovoUltrapassaProps> = ({
  durF, impactFrame, transparent, fadeInF, fadeOutF,
  zx0, zx1, chaoY, velhaCx, novaCx, colHw,
  hVelha, sobra, aneis, dias,
  rotuloNova, rotuloVelha, rotuloPx,
  haloR, haloBlur, haloOp, corVelha, corNova, corPassa,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
    interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

  const impF = Math.max(8, impactFrame);

  const velhaDurF = Math.max(8, Math.round(impF * 0.075));
  const novaNasceF = Math.round(impF * 0.088);
  const rotuloNovaF = Math.round(impF * 0.13);
  const recordeF = Math.round(impF * 0.44);
  const rotuloVelhaF = Math.round(impF * 0.76);
  const fimSubidaF = Math.round(impF * 1.09);

  const fadeIn = ip(frame, [0, Math.max(1, fadeInF)], [0, 1], SUCK);

  const fadeOut = Math.pow(ip(frame, [durF - fadeOutF, durF - 2], [1, 0]), 2.2);
  const fade = fadeIn * fadeOut;
  const imp = useImpact(frame, fps, impF, { shake: 3.4, pulse: 0.14 });

  const hNovaFinal = hVelha * sobra;
  const recordeY = chaoY - hVelha;

  const hNovaEm = (f: number) =>
    f <= recordeF
      ? ip(f, [novaNasceF, recordeF], [0, hVelha * 0.82], OUT)
      : f <= impF
        ? ip(f, [recordeF, impF], [hVelha * 0.82, hVelha], SUCK)
        : ip(f, [impF, fimSubidaF], [hVelha, hNovaFinal], SNAP);
  const hNova = hNovaEm(frame);
  const vNova = Math.max(0, hNova - hNovaEm(frame - 1));
  const borrao = vNova * 0.55;
  const yTopoNova = chaoY - hNova;
  const passou = frame >= impF;

  const velhaVida = passou ? ip(frame, [impF, impF + 12], [1, 0.42]) : 1;
  const respira = 1 + 0.06 * Math.sin(((frame - impF) / fps) * Math.PI * 2.2) * (passou ? 1 : 0);
  const glowNova = 3.2 + imp.pulse * 16 + (passou ? 1.6 : 0);

  const ringH = hVelha / Math.max(1, aneis);
  const ringPasso = velhaDurF / Math.max(1, aneis);
  const hVelhaAgora =
    Math.min(hVelha, Math.max(0, Math.min(aneis, (frame + 1) / Math.max(1e-6, ringPasso))) * ringH);
  const diaH = hNovaFinal / Math.max(1, dias);
  const corCap = passou ? corPassa : corNova;

  const fx0 = zx0 - 34, fy0 = chaoY - hNovaFinal - 74;
  const fw = zx1 - zx0 + 68, fh = hNovaFinal + 74 + 96;

  const trilho = ip(frame, [0, 6], [0, 1], OUT);
  const gRec = ip(frame, [recordeF, recordeF + 8], [0, 1], OUT);

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="vnu-halo" filterUnits="userSpaceOnUse" x={fx0} y={fy0} width={fw} height={fh}>
            <feMorphology in="SourceAlpha" operator="dilate" radius={Math.max(0.01, haloR)} result="hd" />
            <feGaussianBlur in="hd" stdDeviation={Math.max(0.01, haloBlur)} result="hb" />
            <feFlood floodColor={KIN.bg} floodOpacity={Math.max(0, Math.min(1, haloOp))} result="hf" />
            <feComposite in="hf" in2="hb" operator="in" result="halo" />
            <feMerge>
              <feMergeNode in="halo" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="vnu-glow" filterUnits="userSpaceOnUse" x={fx0} y={fy0} width={fw} height={fh}>
            <feGaussianBlur stdDeviation={glowNova} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="vnu-blur" filterUnits="userSpaceOnUse" x={fx0} y={fy0} width={fw} height={fh}>
            <feGaussianBlur stdDeviation={`0 ${Math.max(0.001, borrao)}`} />
          </filter>
          <linearGradient id="vnu-nova-fill" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor={corNova} stopOpacity={0.3} />
            <stop offset="100%" stopColor={corNova} stopOpacity={0.06} />
          </linearGradient>
          <radialGradient id="vnu-flash">
            <stop offset="0%" stopColor={corPassa} stopOpacity={0.9} />
            <stop offset="100%" stopColor={corPassa} stopOpacity={0} />
          </radialGradient>
        </defs>

        <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
          <g filter="url(#vnu-halo)">
            <rect
              x={zx0}
              y={chaoY}
              width={(zx1 - zx0) * trilho}
              height={4}
              rx={2}
              fill={KIN.ink}
              opacity={0.72 * fade}
            />

            <rect
              x={velhaCx - colHw}
              y={chaoY - hVelhaAgora}
              width={colHw * 2}
              height={hVelhaAgora}
              rx={4}
              fill={KIN.bg}
              opacity={0.88 * fade * (0.6 + 0.4 * velhaVida)}
            />
            <g opacity={fade * velhaVida}>
              {Array.from({ length: Math.max(0, aneis) }, (_, i) => {
                const t = ip(frame, [i * ringPasso, i * ringPasso + 6], [0, 1], SNAP);
                if (t <= 0.012) return null;
                const y = chaoY - (i + 1) * ringH + (1 - t) * 18;
                return (
                  <rect
                    key={i}
                    x={velhaCx - colHw}
                    y={y}
                    width={colHw * 2}
                    height={Math.max(1, ringH - 2.6)}
                    rx={2.5}
                    fill={corVelha}
                    fillOpacity={0.1 * t}
                    stroke={corVelha}
                    strokeWidth={1.8}
                    strokeOpacity={Math.min(1, t)}
                  />
                );
              })}
            </g>

            {gRec > 0.01 ? (
              <line
                x1={zx0}
                y1={passou ? yTopoNova : recordeY}
                x2={zx0 + (zx1 - zx0) * gRec}
                y2={passou ? yTopoNova : recordeY}
                stroke={passou ? corPassa : corVelha}
                strokeWidth={passou ? 3.4 : 2}
                strokeDasharray={passou ? "none" : "14 11"}
                opacity={fade * (passou ? 1 : 0.85)}
              />
            ) : null}

            {hNova > 1 ? (
              <rect
                x={novaCx - colHw * respira}
                y={yTopoNova}
                width={colHw * 2 * respira}
                height={hNova}
                rx={5}
                fill={KIN.bg}
                opacity={0.88 * fade}
              />
            ) : null}
            {hNova > 1 ? (
              <g opacity={fade} filter="url(#vnu-glow)">
                <rect
                  x={novaCx - colHw * respira}
                  y={yTopoNova}
                  width={colHw * 2 * respira}
                  height={hNova}
                  rx={5}
                  fill="url(#vnu-nova-fill)"
                  stroke={corNova}
                  strokeWidth={2.8}
                />
                {Array.from({ length: Math.max(0, dias - 1) }, (_, k) => {
                  const alt = (k + 1) * diaH;
                  if (hNova < alt) return null;
                  const pisca = ip(Math.abs(hNova - alt), [0, vNova * 1.3 + 5], [1, 0]);
                  return (
                    <rect
                      key={k}
                      x={novaCx - colHw + 6}
                      y={chaoY - alt - 1}
                      width={colHw * 2 - 12}
                      height={2}
                      fill={corNova}
                      opacity={0.35 + 0.65 * pisca}
                    />
                  );
                })}
                <g filter={borrao > 0.4 ? "url(#vnu-blur)" : undefined}>
                  <rect
                    x={novaCx - colHw - 9}
                    y={yTopoNova - 4.5}
                    width={colHw * 2 + 18}
                    height={9}
                    rx={4.5}
                    fill={corCap}
                  />
                </g>
              </g>
            ) : null}

            {frame >= rotuloNovaF ? (
              (() => {
                const g = ip(frame, [rotuloNovaF, rotuloNovaF + 6], [0, 1], SUCK);
                return (
                  <text
                    x={novaCx}
                    y={chaoY + 40 + (1 - g) * 12}
                    fill={passou ? corPassa : corNova}
                    stroke={KIN.bg}
                    strokeWidth={7}
                    paintOrder="stroke"
                    strokeLinejoin="round"
                    fontFamily="Inter, sans-serif"
                    fontWeight={800}
                    fontSize={rotuloPx}
                    letterSpacing={1.5}
                    textAnchor="middle"
                    opacity={(0.3 + 0.7 * g) * fade}
                  >
                    {rotuloNova}
                  </text>
                );
              })()
            ) : null}
            {frame >= rotuloVelhaF ? (
              (() => {
                const g = ip(frame, [rotuloVelhaF, rotuloVelhaF + 6], [0, 1], SUCK);
                return (
                  <text
                    x={velhaCx}
                    y={chaoY + 40 + (1 - g) * 12}
                    fill={corVelha}
                    stroke={KIN.bg}
                    strokeWidth={7}
                    paintOrder="stroke"
                    strokeLinejoin="round"
                    fontFamily="Inter, sans-serif"
                    fontWeight={800}
                    fontSize={rotuloPx}
                    letterSpacing={1.5}
                    textAnchor="middle"
                    opacity={(0.3 + 0.7 * g) * fade * (0.45 + 0.55 * velhaVida)}
                  >
                    {rotuloVelha}
                  </text>
                );
              })()
            ) : null}
          </g>

          {imp.flash > 0.004 ? (
            <circle cx={novaCx} cy={recordeY} r={72} fill="url(#vnu-flash)" opacity={imp.flash * 0.75 * fade} />
          ) : null}
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: novaCx - 100 + imp.shakeX,
          top: recordeY - 100 + imp.shakeY,
          width: 200,
          height: 200,
          opacity: fade,
        }}
      >
        <Ricochet frame={frame} fps={fps} impactFrame={impF} colors={[corPassa, corNova]} count={14} spread={120} />
      </div>
    </AbsoluteFill>
  );
};

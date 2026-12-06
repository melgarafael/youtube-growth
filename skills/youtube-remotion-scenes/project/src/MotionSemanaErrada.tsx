import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, KIN, OUT, Ricochet, Scrim, SUCK } from "./fx";
import { FlashLocal } from "./zonaAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const semanaErradaSchema = z.object({
  durF: z.number().default(108),
  impactFrame: z.number().default(12),
  transparent: z.boolean().optional(),
  anchor: z.string().default("center"),
  caixa: z.array(z.number()).default([400, 520, 1450, 980]),
  faixas: z.number().default(5),
  celulasPorFaixa: z.number().default(7),
  celulaW: z.number().default(132),
  celulaH: z.number().default(62),
  celulaGap: z.number().default(6),
  faixaX0: z.number().default(420),
  faixaY: z.array(z.number()).default([560, 638, 716, 794, 872]),
  bandaFaixaInicial: z.number().default(1),
  bandaFaixaFinal: z.number().default(2),
  pipFaixa: z.number().default(2),
  pipCelula: z.number().default(2),
  rotulos: z.array(z.object({ texto: z.string().default(""), faixa: z.number().default(0) }))
    .default([{ texto: "ESTA SEMANA", faixa: 1 }, { texto: "SEMANA QUE VEM", faixa: 2 }]),
  rotuloPx: z.number().default(40),
  corLente: z.string().default("#4DD0E1"),
  corMarca: z.string().default("#FFC24B"),
  corMes: z.string().default("rgba(42,51,64,0.22)"),
  scrim: z.number().default(0.6),
});
type Props = z.infer<typeof semanaErradaSchema>;

export const MotionSemanaErrada: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fade = interpolate(frame, [1, 9, p.durF - 11, p.durF - 2], [0, 1, 1, 0], clamp);

  const passo = p.celulaW + p.celulaGap;
  const larguraFaixa = p.celulasPorFaixa * p.celulaW + (p.celulasPorFaixa - 1) * p.celulaGap;
  const yFaixa = (i: number) => p.faixaY[i] ?? (p.faixaY[0] ?? 560) + i * 78;
  const xCelula = (c: number) => p.faixaX0 + c * passo;
  const FIM = p.faixaX0 + larguraFaixa;

  const desce = interpolate(frame, [p.impactFrame, p.impactFrame + 9], [0, 1], { ...clamp, easing: SUCK });
  const yBanda = interpolate(desce, [0, 1], [yFaixa(p.bandaFaixaInicial), yFaixa(p.bandaFaixaFinal)], clamp);
  const F_POUSO = p.impactFrame + 9;

  const iluminado = (i: number) => {
    const sobra = Math.abs(yFaixa(i) - yBanda);
    return interpolate(sobra, [0, p.celulaH], [1, 0], clamp);
  };

  const entra = (i: number) =>
    interpolate(frame, [i * 1.4, i * 1.4 + 6], [0, 1], { ...clamp, easing: OUT });
  const opRotulo = interpolate(frame, [7, 11], [0, 1], clamp);

  const pipX = xCelula(p.pipCelula) + p.celulaW / 2;
  const pipY = yFaixa(p.pipFaixa) + p.celulaH / 2;

  const foraOp = 0.46 + 0.12 * Math.sin(frame * 0.34);
  const acende = interpolate(frame, [F_POUSO - 3, F_POUSO + 2], [0, 1], clamp);
  const mola = spring({ frame: frame - F_POUSO, fps, config: { damping: 9, mass: 0.5, stiffness: 210 } });
  const quica = interpolate(mola, [0, 0.5, 1], [0, 1.35, 1], clamp);
  const blocoW = 92, blocoH = 34;
  const larguraMarca = interpolate(acende, [0, 1], [22, blocoW], clamp) * (1 + 0.12 * (quica - 1));
  const alturaMarca = interpolate(acende, [0, 1], [22, blocoH], clamp);

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Scrim cx={((p.faixaX0 + larguraFaixa / 2) / 1920) * 100}
             cy={((yFaixa(0) + (yFaixa(p.faixas - 1) + p.celulaH)) / 2 / 1080) * 100}
             rx={40} ry={46} intensity={p.scrim * fade} />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
           style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <g opacity={fade}>
          {Array.from({ length: p.faixas }, (_, i) => {
            const t = entra(i);
            if (t <= 0) return null;
            const luz = iluminado(i);
            const y = yFaixa(i);
            return (
              <g key={i} opacity={t}>
                {Array.from({ length: p.celulasPorFaixa }, (_, c) => (
                  <g key={c}>
                    <rect x={xCelula(c)} y={y} width={p.celulaW} height={p.celulaH}
                          fill={KIN.bg} fillOpacity={0.46 + luz * 0.1} />
                    <rect x={xCelula(c)} y={y} width={p.celulaW} height={p.celulaH} fill={p.corMes} />
                    <rect x={xCelula(c)} y={y} width={p.celulaW} height={p.celulaH} fill="none"
                          stroke={luz > 0.15 ? p.corLente : KIN.ink} strokeWidth={luz > 0.15 ? 1.8 : 1.5}
                          opacity={0.26 + luz * 0.48} />
                  </g>
                ))}
              </g>
            );
          })}

          {entra(p.bandaFaixaInicial) > 0.2 && (
            <g opacity={interpolate(frame, [4, 10], [0, 1], clamp)}>
              <rect x={p.faixaX0} y={yBanda} width={larguraFaixa} height={p.celulaH}
                    fill={p.corLente} fillOpacity={0.14} />
              <rect x={p.faixaX0} y={yBanda} width={larguraFaixa} height={p.celulaH}
                    fill="none" stroke={p.corLente} strokeWidth={3} opacity={0.7} />
              {[0, 1].map((s) => (
                <g key={s}>
                  <line x1={p.faixaX0 + s * larguraFaixa} y1={yBanda - 13}
                        x2={p.faixaX0 + s * larguraFaixa} y2={yBanda + p.celulaH + 13}
                        stroke={p.corLente} strokeWidth={3} opacity={0.8} />
                </g>
              ))}
            </g>
          )}

          <g opacity={interpolate(frame, [6, 10], [0, 1], clamp)}>
            <rect x={pipX - larguraMarca / 2} y={pipY - alturaMarca / 2}
                  width={larguraMarca} height={alturaMarca} rx={3}
                  fill={p.corMarca} fillOpacity={interpolate(acende, [0, 1], [0.55, 0.92], clamp)}
                  stroke={p.corMarca} strokeWidth={2.4}
                  opacity={interpolate(acende, [0, 1], [foraOp, 1], clamp)} />
          </g>

          {p.rotulos.map((r, i) => {
            const px = Math.max(p.rotuloPx, 44);
            return (
              <text key={i} x={FIM - 14} y={yFaixa(r.faixa) + p.celulaH / 2 + px * 0.35}
                    textAnchor="end" fontFamily={SANS} fontWeight={800} fontSize={px}
                    letterSpacing={0.6}
                    fill={iluminado(r.faixa) > 0.5 ? KIN.paper : KIN.ink}
                    stroke={KIN.bg} strokeWidth={10} paintOrder="stroke" strokeLinejoin="round"
                    opacity={opRotulo * (0.55 + iluminado(r.faixa) * 0.45)}>
                {r.texto}
              </text>
            );
          })}
        </g>
      </svg>

      <div style={{ position: "absolute", left: pipX, top: pipY, width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={F_POUSO} colors={[p.corMarca, p.corLente]}
                  count={8} spread={62} />
      </div>
      <FlashLocal x={(p.faixaX0 + larguraFaixa / 2)} y={yFaixa(p.bandaFaixaInicial) + p.celulaH / 2} r={330}
                  opacity={interpolate(frame, [p.impactFrame - 1, p.impactFrame, p.impactFrame + 5], [0, 0.34, 0], clamp) * fade}
                  color={p.corLente} />
      <FlashLocal x={pipX} y={pipY} r={190}
                  opacity={interpolate(frame, [F_POUSO - 1, F_POUSO, F_POUSO + 4], [0, 0.42, 0], clamp) * fade}
                  color={p.corLente} />
    </AbsoluteFill>
  );
};

export const semanaErradaDefaults: Props = {
  durF: 108,
  impactFrame: 12,
  transparent: true,
  anchor: "center",
  caixa: [400, 520, 1450, 980],
  faixas: 5,
  celulasPorFaixa: 7,
  celulaW: 132,
  celulaH: 62,
  celulaGap: 6,
  faixaX0: 420,
  faixaY: [560, 638, 716, 794, 872],
  bandaFaixaInicial: 1,
  bandaFaixaFinal: 2,
  pipFaixa: 2,
  pipCelula: 2,
  rotulos: [{ texto: "ESTA SEMANA", faixa: 1 }, { texto: "SEMANA QUE VEM", faixa: 2 }],
  rotuloPx: 40,
  corLente: "#4DD0E1",
  corMarca: "#FFC24B",
  corMes: "rgba(42,51,64,0.22)",
  scrim: 0.6,
};

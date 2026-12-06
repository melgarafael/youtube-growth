import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, KIN, Ricochet, Scrim, SNAP, SUCK, useImpact } from "./fx";
import { FlashLocal } from "./zonaAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const moedorHorasSchema = z.object({
  durF: z.number().default(138),
  impactFrame: z.number().default(12),
  transparent: z.boolean().optional(),
  anchor: z.string().default("bottomRight"),
  caixa: z.array(z.number()).default([1100, 500, 1500, 1020]),
  celulas: z.number().default(6),
  celulaW: z.number().default(300),
  celulaH: z.number().default(72),
  celulaGap: z.number().default(12),
  colunaX: z.number().default(1300),
  colunaY0: z.number().default(510),
  sentido: z.string().default("debaixoPraCima"),
  framesPorCelula: z.number().default(13),
  framesRaspagem: z.number().default(7),
  rotulo: z.string().default("6 HORAS"),
  rotuloPx: z.number().default(48),
  rotuloAncora: z.string().default("esquerda"),
  cor: z.string().default("#FFC24B"),
  corVazio: z.string().default("rgba(255,194,75,0.22)"),
  blocoFinalFrame: z.number().default(84),
  scrim: z.number().default(0.7),
});
type Props = z.infer<typeof moedorHorasSchema>;

export const MotionMoedorHoras: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fade = interpolate(frame, [1, 9, p.durF - 11, p.durF - 2], [0, 1, 1, 0], clamp);
  const { flash, shakeX, shakeY } = useImpact(frame, fps, p.impactFrame, { shake: 2, pulse: 0 });

  const w = p.celulaW;
  const h = p.celulaH;
  const x0 = p.colunaX - w / 2;
  const passo = h + p.celulaGap;
  const alturaTotal = p.celulas * h + (p.celulas - 1) * p.celulaGap;
  const centroY = p.colunaY0 + alturaTotal / 2;
  const yDe = (i: number) => p.colunaY0 + i * passo;

  const nasce = (i: number) =>
    interpolate(frame, [i * 1.2, i * 1.2 + 5], [0, 1], { ...clamp, easing: SNAP });

  const deBaixo = p.sentido !== "decimaPraBaixo";
  const ordem = (i: number) => (deBaixo ? p.celulas - 1 - i : i);
  const inicioDe = (i: number) => p.impactFrame + ordem(i) * p.framesPorCelula;
  const raspa = (i: number) =>
    interpolate(frame, [inicioDe(i), inicioDe(i) + p.framesRaspagem], [0, 1], { ...clamp, easing: SUCK });

  const FB = p.blocoFinalFrame;
  const molaBloco = spring({ frame: frame - FB, fps, config: { damping: 11, mass: 0.5, stiffness: 210 } });
  const opBloco = interpolate(frame, [FB, FB + 4], [0, 1], clamp);
  const escBloco = interpolate(molaBloco, [0, 0.6, 1], [0.55, 1.07, 1], clamp)
    * (frame > FB + 8 ? 1 + 0.016 * Math.sin((frame - FB - 8) * 0.17) : 1);

  const pisca = interpolate(frame, [FB, FB + 1, FB + 5], [0, 1, 0], clamp);

  const uid = "moedor";
  const blocoY = centroY - h / 2;
  const rotPx = Math.max(p.rotuloPx, 44);
  const rotX = p.rotuloAncora === "direita" ? p.colunaX + w / 2 - 10 : x0 - 40;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Scrim
        cx={(p.colunaX / 1920) * 100}
        cy={(centroY / 1080) * 100}
        rx={13.9}
        ry={40}
        intensity={Math.min(p.scrim, 0.2) * fade}
      />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
           style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <pattern id={`${uid}-hachura`} width={6} height={6} patternUnits="userSpaceOnUse"
                   patternTransform="rotate(45)">
            <line x1={0} y1={0} x2={0} y2={6} stroke={p.cor} strokeWidth={2.3} />
          </pattern>
          {Array.from({ length: p.celulas }, (_, i) => {
            const r = raspa(i);
            return (
              <clipPath key={i} id={`${uid}-raspa${i}`}>
                <rect x={x0 + w * r} y={yDe(i)} width={Math.max(0, w * (1 - r))} height={h} />
              </clipPath>
            );
          })}
        </defs>

        <g transform={`translate(${shakeX} ${shakeY})`} opacity={fade}>
          {Array.from({ length: p.celulas }, (_, i) => {
            const t = nasce(i);
            if (t <= 0) return null;
            const y = yDe(i);
            const r = raspa(i);
            const cy = y + h / 2;
            return (
              <g key={i} transform={`translate(${x0 + w / 2} ${cy}) scale(${interpolate(t, [0, 1], [0.9, 1], clamp)}) translate(${-(x0 + w / 2)} ${-cy})`}
                 opacity={t}>
                <rect x={x0} y={y} width={w} height={h}
                      fill={KIN.bg} fillOpacity={interpolate(r, [0, 1], [0.84, 0.08], clamp)} />
                <g clipPath={`url(#${uid}-raspa${i})`}>
                  <rect x={x0} y={y} width={w} height={h} fill={`url(#${uid}-hachura)`} opacity={0.85} />
                  <rect x={x0} y={y} width={w} height={h} fill={p.cor} fillOpacity={0.1} />
                </g>
                <rect x={x0} y={y} width={w} height={h} fill="none" stroke={KIN.bg} strokeWidth={6} opacity={0.34} />
                <rect x={x0} y={y} width={w} height={h} fill="none" stroke={p.corVazio} strokeWidth={2.6} />
                <rect x={x0} y={y} width={w} height={h} fill="none" stroke={p.cor} strokeWidth={2.6}
                      opacity={Math.max(interpolate(r, [0, 1], [0.95, 0], clamp), pisca)} />
                {r > 0.01 && r < 0.995 && (
                  <g>
                    <line x1={x0 + w * r} y1={y} x2={x0 + w * r} y2={y + h}
                          stroke={p.cor} strokeWidth={9} opacity={0.22} />
                    <line x1={x0 + w * r} y1={y} x2={x0 + w * r} y2={y + h}
                          stroke={KIN.paper} strokeWidth={3} />
                  </g>
                )}
              </g>
            );
          })}

          {Array.from({ length: p.celulas }, (_, i) =>
            [0, 1, 2].map((k) => {
              const t = interpolate(frame, [inicioDe(i) + k, inicioDe(i) + k + 22], [0, 1], clamp);
              if (t <= 0 || t >= 1) return null;
              const dir = k === 1 ? 1 : -1;
              const lx = p.colunaX + dir * (w / 2 + 6 + t * (16 + k * 12));
              const ly = yDe(i) + h / 2 + t * t * 150 + (k - 1) * 9;
              return (
                <rect key={`${i}-${k}`} x={-8} y={-3} width={16} height={6} rx={1.5} fill={p.cor}
                      stroke={KIN.bg} strokeWidth={2} paintOrder="stroke"
                      opacity={interpolate(t, [0, 0.14, 1], [0, 0.95, 0], clamp)}
                      transform={`translate(${lx} ${ly}) rotate(${dir * t * (150 + k * 70)})`} />
              );
            }),
          )}

          {opBloco > 0.005 && (
            <g opacity={opBloco}
               transform={`translate(${p.colunaX} ${centroY}) scale(${escBloco}) translate(${-p.colunaX} ${-centroY})`}>
              <rect x={x0 - 5} y={blocoY - 5} width={w + 10} height={h + 10}
                    fill={p.cor} fillOpacity={0.14} />
              <rect x={x0} y={blocoY} width={w} height={h} fill={p.cor} fillOpacity={0.92}
                    stroke={p.cor} strokeWidth={3} />
            </g>
          )}

          {frame >= p.impactFrame - 2 && (
            <text
              x={rotX}
              y={centroY + rotPx * 0.36}
              textAnchor={p.rotuloAncora === "direita" ? "end" : "start"}
              fontFamily={SANS}
              fontWeight={800}
              fontSize={rotPx}
              letterSpacing={1}
              fill={p.cor}
              stroke={KIN.bg}
              strokeWidth={11}
              paintOrder="stroke"
              strokeLinejoin="round"
              opacity={interpolate(frame, [p.impactFrame - 2, p.impactFrame], [0, 1], clamp)}
            >
              {p.rotulo}
            </text>
          )}
        </g>
      </svg>

      <div style={{ position: "absolute", left: p.colunaX, top: centroY, width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={FB + 2} colors={[p.cor, KIN.paper]} count={12} spread={120} />
      </div>
      <FlashLocal x={p.colunaX} y={yDe(p.celulas - 1) + h / 2} r={190}
                  opacity={interpolate(frame, [p.impactFrame - 1, p.impactFrame, p.impactFrame + 4], [0, 0.62, 0], clamp)
                           * fade + flash * 0.2 * fade}
                  color={p.cor} />
      <FlashLocal x={p.colunaX} y={centroY} r={150}
                  opacity={interpolate(frame, [FB, FB + 2, FB + 9], [0, 0.3, 0], clamp) * fade}
                  color={p.cor} />
    </AbsoluteFill>
  );
};

export const moedorHorasDefaults: Props = {
  durF: 138,
  impactFrame: 12,
  transparent: true,
  anchor: "bottomRight",
  caixa: [1100, 500, 1500, 1020],
  celulas: 6,
  celulaW: 300,
  celulaH: 72,
  celulaGap: 12,
  colunaX: 1300,
  colunaY0: 510,
  sentido: "debaixoPraCima",
  framesPorCelula: 13,
  framesRaspagem: 7,
  rotulo: "6 HORAS",
  rotuloPx: 48,
  rotuloAncora: "esquerda",
  cor: "#FFC24B",
  corVazio: "rgba(255,194,75,0.22)",
  blocoFinalFrame: 84,
  scrim: 0.7,
};

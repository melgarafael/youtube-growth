import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SUCK, Vignette, useImpact } from "./fx";

const BURACO: [number, number][] = [
  [-148, -92], [-48, -135], [62, -112], [145, -35],
  [122, 68], [38, 130], [-66, 120], [-142, 40],
];
const pathDe = (pts: [number, number][]) =>
  pts.map((p, i) => `${i ? "L" : "M"} ${p[0]} ${p[1]}`).join(" ") + " Z";
const DBURACO = pathDe(BURACO);

const FERRAMENTAS = [

  "M 0 -30 L 8 -28 L 14 -34 L 22 -26 L 18 -18 L 26 -12 L 34 -16 L 38 -6 L 30 -2 L 30 6 L 38 10 L 34 20 L 26 16 L 18 22 L 22 30 L 14 36 L 8 30 L 0 32 L -8 30 L -14 36 L -22 30 L -18 22 L -26 16 L -34 20 L -38 10 L -30 6 L -30 -2 L -38 -6 L -34 -16 L -26 -12 L -18 -18 L -22 -26 L -14 -34 L -8 -28 Z",

  "M -26 30 L 10 -8 M 10 -8 a 20 20 0 1 0 22 -22 L 22 -14 L 12 -18 L 16 -28 a 20 20 0 0 0 -6 20 Z",

  "M -14 -34 L -14 -8 M 14 -34 L 14 -8 M -24 -8 L 24 -8 L 20 16 L -20 16 Z M 0 16 L 0 34",

  "M -30 30 L 30 30 M -22 30 L -22 2 M -2 30 L -2 -20 M 18 30 L 18 -6",

  "M -30 -22 L 30 -22 L 30 12 L -6 12 L -20 28 L -18 12 L -30 12 Z",
];

export const ferramentaCaiSolucaoTravaSchema = z.object({
  durF: z.number().default(138),
  quedaFrame: z.number().default(12),
  recorteFrame: z.number().default(36),
  desceFrame: z.number().default(69),
  impactFrame: z.number().default(83),
  unificaFrame: z.number().default(108),
  cx: z.number().default(1505),
  cy: z.number().default(560),

  massaRx: z.number().default(320),
  massaRy: z.number().default(360),
  gravidade: z.number().default(3.1),
  corFerramenta: z.string().default(KIN.gold),
  corProblema: z.string().default(KIN.red),
  corResolvido: z.string().default(KIN.green),
  scrim: z.number().default(0.95),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof ferramentaCaiSolucaoTravaSchema>;

export const MotionFerramentaCaiSolucaoTrava: React.FC<Props> = ({
  durF, quedaFrame, recorteFrame, desceFrame, impactFrame, unificaFrame,
  cx, cy, massaRx, massaRy, gravidade, corFerramenta, corProblema, corResolvido,
  scrim, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 3.6, pulse: 0.07 });

  const entra = interpolate(frame, [0, 6], [0, 1], { ...clamp, easing: OUT });
  const saida = interpolate(frame, [durF - 8, durF - 1], [1, 0], clamp);

  const ferramentas = FERRAMENTAS.map((d, i) => {
    const ang = (i - 2) * 28;
    const rad = (ang * Math.PI) / 180;

    const x0 = cx + Math.sin(rad) * 285;
    const y0 = cy + 140 - Math.cos(rad) * 285;
    const t = Math.max(0, frame - (quedaFrame + i * 2));

    const dy = 0.5 * gravidade * t * t;
    const dx = (i - 2) * 1.15 * t;
    const y = y0 + dy;
    const x = Math.max(1190, x0 + dx);
    const op = interpolate(y, [820, 1010], [1, 0], clamp);

    return { d, x, y, rot: ang * 0.55 + (t > 0 ? t * (i % 2 ? 2.1 : -1.7) : 0), op, caindo: t > 0 };
  });

  const abre = interpolate(frame - recorteFrame, [0, 12], [0, 1], { ...clamp, easing: OUT });
  const pisca = 0.55 + 0.45 * Math.sin((frame - recorteFrame) / 2.6);

  const desceT = interpolate(frame - desceFrame, [0, impactFrame - desceFrame], [0, 1], { ...clamp, easing: SUCK });
  const encaixe = spring({
    frame: frame - impactFrame, fps,
    config: { damping: 9, mass: 0.5, stiffness: 260 },
  });

  const assenta = interpolate(encaixe, [0, 0.42, 1], [0, 13, 0], clamp);
  const pecaY = cy - 300 * (1 - desceT) + assenta;
  const pecaRot = -42 * (1 - desceT) + interpolate(encaixe, [0, 0.42, 1], [0, 1.8, 0], clamp);
  const pecaScale = interpolate(encaixe, [0, 0.42, 1], [1, 1.05, 1], clamp);

  const travado = interpolate(frame - impactFrame, [0, 3], [0, 1], clamp);
  const unifica = interpolate(frame - unificaFrame, [0, 14], [0, 1], { ...clamp, easing: OUT });
  const corJunta = travado > 0.5 ? corResolvido : corProblema;

  const halo = "drop-shadow(0 0 12px rgba(0,0,0,0.9)) drop-shadow(0 0 4px rgba(0,0,0,0.95))";

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={KIN.gold} />}

      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)`, opacity: saida }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, filter: halo }}>
          <defs>
            <GlowDefs id="solGlow" std={5} />
            <GlowDefs id="solGlowFino" std={2.2} />
            <radialGradient id="massaGrad">
              <stop offset="0%" stopColor={KIN.grid} stopOpacity={scrim} />
              <stop offset="55%" stopColor={KIN.grid} stopOpacity={scrim} />
              <stop offset="100%" stopColor={KIN.grid} stopOpacity={0} />
            </radialGradient>
            <clipPath id="dentroDaChapa">
              <ellipse cx={cx} cy={cy} rx={massaRx} ry={massaRy} />
            </clipPath>
            <pattern id="hachura" width={34} height={34} patternUnits="userSpaceOnUse"
              patternTransform="rotate(28)">
              <line x1={0} y1={0} x2={0} y2={34} stroke={KIN.ink} strokeWidth={2.4} opacity={0.17} />
            </pattern>
          </defs>

          <ellipse cx={cx} cy={cy} rx={massaRx} ry={massaRy} fill="url(#massaGrad)" opacity={entra} />
          <ellipse cx={cx} cy={cy} rx={massaRx * 0.86} ry={massaRy * 0.86} fill="url(#hachura)"
            clipPath="url(#dentroDaChapa)" opacity={entra * 0.9} />

          {ferramentas.map((f, i) =>
            f.op <= 0.01 ? null : (
              <g key={`t${i}`}
                transform={`translate(${f.x} ${f.y}) rotate(${f.rot}) scale(1.45)`}
                opacity={f.op * entra}>
                <path d={f.d} fill="none" stroke={corFerramenta} strokeWidth={3.4}
                  strokeLinejoin="round" strokeLinecap="round"
                  filter={f.caindo ? undefined : "url(#solGlow)"} />
              </g>
            ),
          )}

          {abre > 0.01 && (
            <g transform={`translate(${cx} ${cy}) scale(${abre})`} opacity={abre}>
              <path d={DBURACO} fill="#05070B" opacity={0.97} />
              {BURACO.map(([px, py], i) => {
                const k = 0.82;
                return (
                  <line key={i} x1={px} y1={py} x2={px * k} y2={py * k}
                    stroke={corProblema} strokeWidth={2.4} opacity={(1 - travado) * 0.45} />
                );
              })}
              <path d={DBURACO} fill="none" stroke={corProblema} strokeWidth={4.4}
                opacity={(1 - travado) * pisca} filter="url(#solGlow)" />
              <path d={DBURACO} fill="none" stroke={corResolvido} strokeWidth={5}
                opacity={travado * (0.9 - 0.35 * unifica)} filter="url(#solGlow)" />
            </g>
          )}

          {desceT > 0.001 && (
            <g transform={`translate(${cx} ${pecaY}) rotate(${pecaRot}) scale(${pecaScale * (1 + pulse * 0.4)})`}>
              <path d={DBURACO} fill="#0B0D12" opacity={0.96} />
              <path d={DBURACO}
                fill={travado > 0.5 ? "rgba(59,208,122,0.42)" : "rgba(255,194,75,0.36)"}
                stroke={corJunta} strokeWidth={4.2} strokeLinejoin="round"
                filter="url(#solGlow)" />
              <path d={DBURACO} fill="none" stroke="#0B0D12" strokeWidth={interpolate(travado, [0, 1], [7, 0], clamp)}
                opacity={0.8 * (1 - travado)} />
              <path d={DBURACO} fill="none" stroke={corResolvido} strokeWidth={2}
                opacity={travado * unifica * 0.55} filter="url(#solGlowFino)" />
            </g>
          )}
        </svg>

        <div style={{ position: "absolute", left: cx, top: cy, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.green, KIN.gold]}
            count={12} spread={150} />
        </div>
      </AbsoluteFill>

      <div style={{
        position: "absolute", left: cx - 380, top: cy - 380, width: 760, height: 760,
        background: `radial-gradient(50% 50% at 50% 50%, ${corResolvido}, transparent 62%)`,
        opacity: flash, mixBlendMode: "screen", pointerEvents: "none",
      }} />
    </AbsoluteFill>
  );
};

export const ferramentaCaiSolucaoTravaDefaults: Props = ferramentaCaiSolucaoTravaSchema.parse({});

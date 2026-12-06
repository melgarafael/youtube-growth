import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK, Ricochet, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import {
  BATENTE, BERCO, BLOCO, BlocoPrompt, Cabeca, CABECA, CarimboOrigem, Entalhes, ENTALHES,
  RAIL, respiro, Trilho, TrilhoDefs,
} from "./trilhoDoPrompt";

export const continuaDaquiSchema = z.object({
  durF: z.number().default(267),

  impactFrame: z.number().default(42),
  transparent: z.boolean().default(true),
  zonaX: z.number().default(1200),
  zonaY: z.number().default(150),
  zonaW: z.number().default(320),
  zonaH: z.number().default(470),

  scrimOp: z.number().default(0.88),
  fadeOutF: z.number().default(6),
  blocoDesceF: z.number().default(12),
  cabecaDesceF: z.number().default(88),
  entalhe1F: z.number().default(122),
  entalhe2F: z.number().default(135),
  entalhe3F: z.number().default(150),
  acendeF: z.number().default(193),
  carimboF: z.number().default(240),
});
export type ContinuaDaquiProps = z.infer<typeof continuaDaquiSchema>;
export const continuaDaquiDefaults: ContinuaDaquiProps =
  continuaDaquiSchema.parse({});

const GLOW = "url(#continua-glow)";

export const MotionContinuaDaqui: React.FC<ContinuaDaquiProps> = ({
  durF, impactFrame, transparent, zonaX, zonaY, zonaW, zonaH, scrimOp, fadeOutF,
  blocoDesceF, cabecaDesceF, entalhe1F, entalhe2F, entalhe3F, acendeF, carimboF,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const esc = Math.min(zonaW / BERCO.w, zonaH / BERCO.h) * 0.9;
  const offX = zonaX + (zonaW - BERCO.w * esc) / 2;
  const offY = zonaY + (zonaH - BERCO.h * esc) / 2;

  const fade = interpolate(frame, [durF - fadeOutF - 2, durF - 2], [1, 0], { ...clamp, easing: OUT });

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: 2.4, flashDur: 7, pulse: 0.1,
  });

  const blocoP = interpolate(frame, [blocoDesceF, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const blocoCy = interpolate(blocoP, [0, 1], [BLOCO.cyEntrega, BLOCO.cyEncaixe], clamp);

  const snap = interpolate(frame, [impactFrame, impactFrame + 2, impactFrame + 7], [0, 3, 0], {
    ...clamp, easing: SNAP,
  });
  const vel = Math.abs(blocoCy - interpolate(
    interpolate(frame - 1, [blocoDesceF, impactFrame], [0, 1], { ...clamp, easing: SUCK }),
    [0, 1], [BLOCO.cyEntrega, BLOCO.cyEncaixe], clamp));
  const blur = frame < impactFrame ? Math.min(3.2, vel * 0.5) : 0;
  const brilho = interpolate(frame - impactFrame, [0, 3, 14], [0, 1, 0], clamp);

  const nasceP = interpolate(frame, [impactFrame, impactFrame + 10], [0, 1], { ...clamp, easing: OUT });
  const desceP = interpolate(frame, [cabecaDesceF, cabecaDesceF + 32], [0, 1], { ...clamp, easing: SUCK });
  const cabecaY = interpolate(desceP, [0, 1], [CABECA.yNasce, CABECA.yPara], clamp);

  const g = ENTALHES.grupos.map((x) => x.length);
  const ate = interpolate(
    frame,
    [entalhe1F, entalhe1F + g[0] * 3, entalhe2F, entalhe2F + g[1] * 3, entalhe3F, entalhe3F + g[2] * 3],
    [0, g[0], g[0], g[0] + g[1], g[0] + g[1], g[0] + g[1] + g[2]],
    clamp,
  );

  const acende = interpolate(frame, [acendeF, acendeF + 3, acendeF + 9, acendeF + 15], [0, 1, 1, 0], clamp);
  const carimboP = interpolate(frame, [carimboF, carimboF + 12], [0, 1], { ...clamp, easing: OUT });

  const push = 1 + interpolate(frame, [impactFrame, impactFrame + 30], [0, 0.08], { ...clamp, easing: OUT })
    + pulse * 0.2;

  const abre = interpolate(frame, [impactFrame - 6, impactFrame + 8], [0, 1], { ...clamp, easing: OUT });
  const bandaW = 132;
  const sW = interpolate(abre, [0, 1], [bandaW, zonaW], clamp);
  const sX = interpolate(abre, [0, 1], [offX + RAIL.x * esc - bandaW / 2, zonaX], clamp);
  const sOp = interpolate(abre, [0, 1], [scrimOp * 0.8, scrimOp], clamp) * fade;
  const sFadeLR = interpolate(abre, [0, 1], [40, 64], clamp);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox x={sX} y={zonaY} w={sW} h={zonaH} fadeL={sFadeLR} fadeR={sFadeLR}
                fadeT={48} fadeB={48} op={sOp} />

      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <TrilhoDefs id="continua" />
        <g opacity={fade}
           transform={`translate(${offX + shakeX} ${offY + shakeY}) scale(${esc})`}>
          <g transform={`translate(${RAIL.x} ${BATENTE.y}) scale(${push}) translate(${-RAIL.x} ${-BATENTE.y})`}>
            <Trilho estado="interrompido" feito={1} acende={acende} glow={GLOW} />
            <Entalhes ate={ate} glow={GLOW} />
            <g style={{ filter: blur > 0.05 ? `blur(${blur}px)` : undefined }}>
              <BlocoPrompt cy={blocoCy + snap} estado={frame >= impactFrame ? "encaixado" : "livre"}
                           brilho={brilho} glow={GLOW} />
            </g>
            {nasceP > 0.001 && (
              <Cabeca y={cabecaY} estado={nasceP < 1 ? "nascendo" : "viva"} p={nasceP}
                      resp={respiro(frame, fps)} glow={GLOW} />
            )}
            <CarimboOrigem p={carimboP} op={0.6} />
          </g>
        </g>
      </svg>

      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        pointerEvents: "none", mixBlendMode: "screen", opacity: flash * fade,
        background: `radial-gradient(46% 30% at ${((offX - zonaX + RAIL.x * esc) / zonaW) * 100}% ` +
          `${((offY - zonaY + BATENTE.y * esc) / zonaH) * 100}%, ${KIN.gold}, transparent 68%)`,
      }} />
      <div style={{
        position: "absolute", left: offX + RAIL.x * esc, top: offY + BATENTE.y * esc,
        width: 0, height: 0, pointerEvents: "none", opacity: fade,
      }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
                  colors={[KIN.gold, KIN.cyan]} count={10} spread={62} />
      </div>
    </AbsoluteFill>
  );
};

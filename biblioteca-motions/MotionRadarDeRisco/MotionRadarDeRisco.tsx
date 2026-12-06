import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, useImpact } from "./fx";
import { campoPontos, Fase, poseRadar, RADAR, Radar, ZONAS } from "./radarDeRisco";

export const radarDeRiscoSchema = z.object({
  durF: z.number().int().default(165),
  impactFrame: z.number().int().default(12),
  orient: z.enum(["paisagem", "retrato"]).default("paisagem"),
  scrimOp: z.number().default(0.88),
  fadeOutF: z.number().int().default(8),
  nPontos: z.number().int().default(26),
  transparent: z.boolean().default(true),
});
export type RadarDeRiscoProps = z.infer<typeof radarDeRiscoSchema>;
export const radarDeRiscoDefaults: RadarDeRiscoProps = radarDeRiscoSchema.parse({});

export const MotionRadarDeRisco: React.FC<RadarDeRiscoProps> = ({
  durF, impactFrame, orient, scrimOp, fadeOutF, nPontos,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fase: Fase = orient === "paisagem" ? "varredura" : "perda";
  const p = poseRadar(ZONAS[orient], orient);
  const pontos = React.useMemo(() => campoPontos(p, orient, nPontos, 7), [p.x, p.y, p.w, p.h, orient, nPontos]);

  const entrada = interpolate(frame, [1, 6], [0, 1], { ...clamp, easing: OUT });

  const fade = interpolate(frame, [durF - 1 - fadeOutF, durF - 1], [1, 0], clamp);
  const pico = orient === "paisagem" ? impactFrame + 74 : impactFrame;
  const { shakeX, shakeY } = useImpact(frame, fps, pico, {
    shake: orient === "paisagem" ? 3 : 4,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <Radar
        p={p} fase={fase} pontos={pontos} frame={frame} fps={fps}
        impactFrame={impactFrame} durF={durF} fade={fade} scrimOp={scrimOp}
        entrada={entrada} shakeX={shakeX} shakeY={shakeY}
      />
    </AbsoluteFill>
  );
};

export const provaRadarSchema = z.object({
  durF: z.number().int().default(226),
});
export type ProvaRadarProps = z.infer<typeof provaRadarSchema>;
export const provaRadarDefaults: ProvaRadarProps = provaRadarSchema.parse({});

export const ProvaRadarDeRisco: React.FC<ProvaRadarProps> = ({ durF }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pA = poseRadar(ZONAS.paisagem, "paisagem");
  const pB = poseRadar(ZONAS.retrato, "retrato");
  const pontosA = campoPontos(pA, "paisagem", 26, 7);
  const entrada = interpolate(frame, [1, 6], [0, 1], { ...clamp, easing: OUT });
  const impA = useImpact(frame, fps, 86, { shake: 3 });
  const impB = useImpact(frame, fps, 12, { shake: 4 });
  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <div style={{ position: "absolute", left: 820, top: 560, width: 620, height: 440, background: "#F2F3F5" }} />
      <div style={{ position: "absolute", left: 1540, top: 0, width: 380, height: 520, background: "#B9B4AC" }} />
      <Radar
        p={pA} fase="varredura" pontos={pontosA} frame={frame} fps={fps}
        impactFrame={12} durF={165} fade={1} scrimOp={RADAR.scrim.op.paisagem}
        entrada={entrada} shakeX={impA.shakeX} shakeY={impA.shakeY}
      />
      <Radar
        p={pB} fase="perda" pontos={[]} frame={frame} fps={fps}
        impactFrame={12} durF={durF} fade={1} scrimOp={RADAR.scrim.op.retrato}
        entrada={entrada} shakeX={impB.shakeX} shakeY={impB.shakeY}
      />
    </AbsoluteFill>
  );
};

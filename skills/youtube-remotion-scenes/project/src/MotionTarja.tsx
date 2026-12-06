import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";

export const tarjaSchema = z.object({
  durF: z.number(), transparent: z.boolean(),
  x: z.number(), y: z.number(), w: z.number(), h: z.number(),
  cor: z.string(), op: z.number(), fadeF: z.number(), raio: z.number(),
});
export type TarjaProps = z.infer<typeof tarjaSchema>;
export const tarjaDefaults: TarjaProps = {
  durF: 30, transparent: true, x: 140, y: 180, w: 1280, h: 480,
  cor: "#0B0D12", op: 1, fadeF: 2, raio: 10,
};

export const MotionTarja: React.FC<TarjaProps> = (p) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, p.fadeF, p.durF - p.fadeF, p.durF], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "transparent" }}>
      <div style={{ position: "absolute", left: p.x, top: p.y, width: p.w, height: p.h, background: p.cor, opacity: p.op * a, borderRadius: p.raio }} />
    </AbsoluteFill>
  );
};

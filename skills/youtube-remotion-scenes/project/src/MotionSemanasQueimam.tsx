import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, countUp, Flash, KIN, Ricochet, SUCK, useImpact, Vignette } from "./fx";
import { Dust3D, Plane3D, Stage3D } from "./fx3d";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const semanasSchema = z.object({
  weeks: z.number().default(6),
  label: z.string().default("SEMANAS"),

  unidadeFolha: z.string().default("SEMANA"),
  impactFrame: z.number().default(40),
  color: z.string().default(KIN.red),
  durF: z.number().default(56),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof semanasSchema>;

export const MotionSemanasQueimam: React.FC<Props> = ({
  weeks, label, unidadeFolha, impactFrame, color, durF, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 3.8, pulse: 0 });
  const op = interpolate(frame, [1, 7, durF - 8, durF - 2], [0, 1, 1, 0], clamp);

  const rip = (i: number) => 8 + i * Math.max(3, 9 - i);
  const contagem = Math.round(countUp(frame, 6, durF - 16, weeks));

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {!transparent && <Vignette color={color} />}
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <Stage3D perspective={900} rotX={6} originY={46}>
          <Dust3D frame={frame} color={color} count={20} />
          {Array.from({ length: weeks }, (_, i) => {
            const idx = weeks - 1 - i;
            const t = interpolate(frame - rip(i), [0, 22], [0, 1], { ...clamp, easing: SUCK });

            const restZ = -idx * 16;
            const z = interpolate(t, [0, 1], [restZ, -1500]);
            const y = interpolate(t, [0, 1], [-idx * 4, -760]);
            const x = interpolate(t, [0, 1], [0, (i % 2 ? 1 : -1) * (260 + i * 60)]);
            const rotZ = interpolate(t, [0, 1], [0, (i % 2 ? 1 : -1) * 62]);
            const rotX = interpolate(t, [0, 1], [0, -54]);
            const blur = interpolate(t, [0.1, 0.6, 1], [0, 8, 12], clamp);
            const fade = interpolate(t, [0.55, 1], [1, 0], clamp);
            return (
              <Plane3D
                key={i}
                x={x} y={y} z={z} rotZ={rotZ} rotX={rotX}
                w={520} h={620} depth={8} radius={20}
                bg="linear-gradient(160deg, #F5F3ED, #D9D5CB)"
                border={t > 0.02 ? `${color}77` : "rgba(0,0,0,0.15)"}
                blurOverride={blur > 0.2 ? blur : undefined}
                opacity={fade}
              >
                <div style={{ position: "absolute", inset: 0, padding: 26, display: "flex",
                  flexDirection: "column", gap: 14 }}>
                  <div style={{ height: 74, borderRadius: 12, background: color, opacity: 0.92,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#fff", letterSpacing: 2 }}>
                    {unidadeFolha} {idx + 1}
                  </div>
                  <div style={{ flex: 1, display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 9 }}>
                    {Array.from({ length: 35 }, (_, k) => (
                      <div key={k} style={{ borderRadius: 6, background: "rgba(20,22,28,0.10)" }} />
                    ))}
                  </div>
                </div>
              </Plane3D>
            );
          })}
        </Stage3D>
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, bottom: 96, textAlign: "center",
        fontFamily: SANS, fontWeight: 800, color: "#fff", textShadow: "0 8px 30px rgba(0,0,0,0.9)",
        transform: `scale(${1 + interpolate(
          spring({ frame: frame - impactFrame, fps, config: { damping: 9, mass: 0.5, stiffness: 230 } }),
          [0, 0.45, 1], [0, 0.1, 0], { extrapolateLeft: "clamp" })})` }}>
        <div style={{ fontSize: 150, lineHeight: 1, color }}>{contagem}</div>
        <div style={{ fontSize: 40, letterSpacing: 5, opacity: 0.92 }}>{label}</div>
      </div>

      <div style={{ position: "absolute", left: "50%", top: "46%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[color, "#fff"]} spread={200} count={14} />
      </div>
      <Flash opacity={flash} color={color} />
    </AbsoluteFill>
  );
};

export const semanasDefaults: Props = {
  weeks: 6, label: "SEMANAS", unidadeFolha: "SEMANA",
  impactFrame: 40, color: KIN.red, durF: 56,
};

export const calcSemanas = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(20, Math.round(props.durF ?? 56)),
});

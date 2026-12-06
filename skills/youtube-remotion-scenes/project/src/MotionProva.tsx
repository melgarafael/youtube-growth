import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const provaSchema = z.object({
  src: z.string(),
  source: z.string().default(""),
  impactFrame: z.number().default(18),

  hlX: z.number().default(0),
  hlY: z.number().default(0),
  hlW: z.number().default(0),
  hlH: z.number().default(0),
  color: z.string().default(KIN.gold),
  tilt: z.number().default(-1.4),
  width: z.number().default(1180),
  durF: z.number().default(120),
  transparent: z.boolean().optional(),

  anchor: z.enum(["center", "top", "topRight", "bottom"]).default("center"),
});
type Props = z.infer<typeof provaSchema>;

export const MotionProva: React.FC<Props> = ({
  src, source, impactFrame, hlX, hlY, hlW, hlH, color, tilt, width, durF, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const canto = transparent && anchor !== "center";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: canto ? 1.6 : 3.2,
    pulse: 0,
  });

  const entrada = spring({ frame: frame - 2, fps, config: { damping: 13, mass: 0.6, stiffness: 170 } });

  const op = interpolate(frame, [1, 9, durF - 11, durF - 2], [0, 1, 1, 0], clamp);
  const baseScale = interpolate(entrada, [0, 0.62, 1], [0.86, 1.04, 1], clamp);

  const rot = interpolate(entrada, [0, 1], [tilt * 3.2, tilt], { ...clamp, easing: OUT });

  const punch = interpolate(
    spring({ frame: frame - impactFrame, fps, config: { damping: 9, mass: 0.5, stiffness: 240 } }),
    [0, 0.45, 1], [0, 0.06, 0], { extrapolateLeft: "clamp" });
  const scale = baseScale + punch;

  const paint = interpolate(frame - impactFrame, [2, 15], [0, 1], { ...clamp, easing: OUT });
  const temHl = hlW > 0 && hlH > 0;

  const seloIn = spring({ frame: frame - impactFrame - 6, fps, config: { damping: 14, mass: 0.5, stiffness: 180 } });

  const pos = anchor === "topRight"
    ? { justifyContent: "flex-start" as const, alignItems: "flex-end" as const, paddingTop: 64, paddingRight: 70 }
    : anchor === "top"
      ? { justifyContent: "flex-start" as const, alignItems: "flex-start" as const, paddingTop: 64, paddingLeft: 80 }
      : anchor === "bottom"
        ? { justifyContent: "flex-end" as const, alignItems: "flex-start" as const, paddingBottom: 44, paddingLeft: 80 }
        : { justifyContent: "center" as const, alignItems: "center" as const };

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", ...pos }}>
      {!transparent && <Vignette color={color} />}
      <div
        style={{
          transform: `translate(${shakeX}px, ${shakeY}px) rotate(${rot}deg) scale(${scale})`,
          opacity: op,
          position: "relative",
        }}
      >
        <div
          style={{
            position: "relative",
            width,
            padding: 14,
            background: "#fff",
            borderRadius: 10,
            boxShadow: "0 26px 70px rgba(0,0,0,0.75), 0 0 0 1px rgba(0,0,0,0.10), 0 2px 0 rgba(255,255,255,0.5) inset",
          }}
        >
          <div style={{ position: "relative" }}>
            <Img src={staticFile(src)} style={{ width: "100%", display: "block", borderRadius: 4 }} />
            {temHl && (
              <div
                style={{
                  position: "absolute",
                  left: `${hlX}%`,
                  top: `${hlY}%`,
                  width: `${hlW * paint}%`,
                  height: `${hlH}%`,
                  background: color,
                  mixBlendMode: "multiply",
                  borderRadius: 4,
                  transform: "rotate(-0.5deg)",
                  opacity: 0.92,
                }}
              />
            )}
          </div>
        </div>
        {source !== "" && (
          <div
            style={{
              position: "absolute",

              left: 24,
              bottom: 22,
              transform: `scale(${interpolate(seloIn, [0, 1], [0.7, 1], clamp)})`,
              opacity: interpolate(seloIn, [0, 1], [0, 1], clamp),
              background: KIN.bg,
              color,
              border: `1.5px solid ${color}`,
              borderRadius: 999,
              padding: "8px 18px",
              fontFamily: SANS,
              fontWeight: 800,

              fontSize: 28,
              letterSpacing: 0.4,
              boxShadow: "0 8px 22px rgba(0,0,0,0.6)",
              whiteSpace: "nowrap",
            }}
          >
            {source}
          </div>
        )}
      </div>
      {!canto && (
        <div style={{ position: "absolute", left: "50%", top: "50%" }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[color, "#fff"]} spread={200} count={12} />
        </div>
      )}
      <Flash opacity={flash} color={color} />
    </AbsoluteFill>
  );
};

export const provaDefaults: Props = {
  src: "provas/exemplo.png",
  source: "FONTE",
  impactFrame: 18,
  hlX: 3, hlY: 20, hlW: 92, hlH: 30,
  color: KIN.gold,
  tilt: -1.4,
  width: 1180,
  durF: 120,
  anchor: "center",
};

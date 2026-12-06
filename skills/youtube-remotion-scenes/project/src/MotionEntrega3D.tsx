import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { Dust3D, Floor3D, Plane3D, Stage3D } from "./fx3d";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const entregaSchema = z.object({
  mode: z.enum(["posse", "operador", "troca"]).default("posse"),
  title: z.string().default("SEU CRM"),
  sub: z.string().default("open source · na sua VPS"),
  badge: z.string().default("SEU"),
  fromLabel: z.string().default("VOCÊ"),
  toLabel: z.string().default("IA"),
  impactFrame: z.number().default(30),
  color: z.string().default(KIN.gold),
  durF: z.number().default(56),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof entregaSchema>;

export const MotionEntrega3D: React.FC<Props> = ({
  mode, title, sub, badge, fromLabel, toLabel, impactFrame, color, durF, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 3.0, pulse: 0 });
  const op = interpolate(frame, [1, 8, durF - 9, durF - 2], [0, 1, 1, 0], clamp);

  const t = interpolate(frame - 3, [0, 26], [0, 1], { ...clamp, easing: mode === "operador" ? SNAP : SUCK });
  const punch = interpolate(
    spring({ frame: frame - impactFrame, fps, config: { damping: 9, mass: 0.5, stiffness: 230 } }),
    [0, 0.45, 1], [0, 0.09, 0], { extrapolateLeft: "clamp" });

  return (

    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={color} />}
      <div style={{ position: "absolute", inset: 0, opacity: op, transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <Stage3D perspective={mode === "troca" ? 1050 : 780} rotX={7} originY={48}>
          <Floor3D y={330} color={color} />
          <Dust3D frame={frame} color={color} count={22} />

          {mode !== "troca" && (
            <Plane3D
              x={0}
              y={interpolate(t, [0, 1], [70, 0])}
              z={interpolate(t, [0, 1], [-1250, 60])}

              rotY={mode === "operador" ? interpolate(t, [0, 1], [-186, -6]) : interpolate(t, [0, 1], [-26, -5])}
              rotX={interpolate(t, [0, 1], [-14, -2])}
              w={mode === "operador" ? 700 : 980}
              h={mode === "operador" ? 400 : 540}
              depth={18} radius={24}
              bg={`linear-gradient(150deg, rgba(24,30,39,0.98), rgba(11,13,18,0.99))`}
              border={`${color}CC`}
              glow={`${color}66`}
              blurOverride={interpolate(t, [0.15, 0.7, 1], [7, 2, 0], clamp)}
              opacity={interpolate(t, [0, 0.14], [0, 1], clamp)}
            >
              <div style={{ position: "absolute", inset: 0, padding: 36, display: "flex",
                flexDirection: "column", justifyContent: "center", gap: 18,
                transform: `scale(${1 + punch})` }}>
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: mode === "operador" ? 74 : 84,
                  color: "#fff", letterSpacing: 1, lineHeight: 1.05 }}>{title}</div>
                {sub ? (
                  <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 32, color: "#B9B5A8" }}>{sub}</div>
                ) : null}
                {badge ? (
                  <div style={{ marginTop: 10, alignSelf: "flex-start", fontFamily: SANS, fontWeight: 800,
                    fontSize: 30, letterSpacing: 3, color: "#0B0D12", background: color,
                    borderRadius: 10, padding: "8px 22px",
                    opacity: interpolate(frame, [impactFrame - 3, impactFrame + 5], [0, 1], clamp) }}>
                    {badge}
                  </div>
                ) : null}
              </div>
            </Plane3D>
          )}

          {mode === "troca" && (
            <>
              {[{ lbl: fromLabel, x: -560, c: "#6B6F78" }, { lbl: toLabel, x: 560, c: color }].map((p, k) => (
                <Plane3D key={k} x={p.x} y={190} z={0} rotX={-4}
                  w={420} h={128} depth={16} radius={16}
                  bg="linear-gradient(150deg, rgba(20,25,33,0.97), rgba(11,13,18,0.99))"
                  border={`${p.c}AA`} glow={k === 1 ? `${color}55` : undefined}
                  opacity={interpolate(frame, [2, 12], [0, 1], clamp)}>
                  <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center",
                    justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 46,
                    color: k === 1 ? "#fff" : "#8A8E97", letterSpacing: 3 }}>{p.lbl}</div>
                </Plane3D>
              ))}
              <Plane3D
                x={interpolate(t, [0, 1], [-560, 560])}
                y={interpolate(t, [0, 0.5, 1], [70, -210, 30])}
                z={interpolate(t, [0, 0.5, 1], [0, 300, 0])}
                rotZ={interpolate(t, [0, 1], [-12, 10])}
                rotY={interpolate(t, [0, 1], [-20, 16])}
                w={430} h={150} depth={18} radius={16}
                bg={`linear-gradient(150deg, ${color}2E, rgba(11,13,18,0.97))`}
                border={`${color}DD`} glow={`${color}77`}
                blurOverride={interpolate(t, [0.2, 0.5, 0.85, 1], [0, 6, 3, 0], clamp)}
                opacity={interpolate(t, [0, 0.1], [0, 1], clamp)}
              >
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center",
                  justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 34,
                  color: "#fff", letterSpacing: 1, transform: `scale(${1 + punch})` }}>{title}</div>
              </Plane3D>
            </>
          )}
        </Stage3D>
      </div>

      <div style={{ position: "absolute", left: mode === "troca" ? "72%" : "50%", top: "50%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[color, "#fff"]} spread={180} count={13} />
      </div>
      <Flash opacity={flash} color={color} />
    </AbsoluteFill>
  );
};

export const entregaDefaults: Props = {
  mode: "posse", title: "SEU CRM", sub: "open source · na sua VPS", badge: "SEU",
  fromLabel: "VOCÊ", toLabel: "IA", impactFrame: 30, color: KIN.gold, durF: 56,
};

export const calcEntrega = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(20, Math.round(props.durF ?? 56)),
});

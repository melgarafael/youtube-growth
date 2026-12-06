import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, Ricochet, SUCK, useImpact, Vignette } from "./fx";
import { depthBlur, Dust3D, Floor3D, Panel3D, Plane3D, Stage3D } from "./fx3d";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const cicloDorSchema = z.object({
  mode: z.enum(["esteira", "carrossel"]).default("esteira"),
  steps: z.array(z.string()).default(["REUNIÕES", "COLETA DE INFO", "MONTAR O AGENTE"]),
  bornAt: z.array(z.number()).default([]),
  impactFrame: z.number().default(50),
  color: z.string().default(KIN.red),
  durF: z.number().default(80),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof cicloDorSchema>;

export const MotionCicloDor3D: React.FC<Props> = ({
  mode, steps, bornAt, impactFrame, color, durF, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const carrossel = mode === "carrossel";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 3.4, pulse: 0 });
  const op = interpolate(frame, [1, 8, durF - 9, durF - 2], [0, 1, 1, 0], clamp);

  const nascidos = steps.filter((_, i) => frame >= (bornAt[i] ?? 6 + i * 22)).length;

  const incl = interpolate(nascidos, [0, steps.length], [10, 30], clamp);

  const vel = interpolate(frame, [0, durF], [1.1, 3.6], clamp)
    + interpolate(spring({ frame: frame - impactFrame, fps, config: { damping: 14, mass: 0.6, stiffness: 90 } }),
      [0, 1], [0, 4.2], { extrapolateLeft: "clamp" });
  const giro = carrossel ? interpolate(frame, [0, durF], [0, 1], clamp) * 120 * vel : 0;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {!transparent && <Vignette color={color} />}
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shakeX}px, ${shakeY}px)` }}>
       <Panel3D active={!!transparent} color={color}>
        <Stage3D perspective={carrossel ? 760 : 980} rotX={carrossel ? 20 : 8} originY={46}>
          {!transparent && <Floor3D y={carrossel ? 330 : 380} color={color} />}
          <Dust3D frame={frame} color={color} count={transparent ? 8 : (carrossel ? 26 : 14)} />

          {!carrossel && (
            <div
              style={{
                position: "absolute", left: "50%", top: "50%", width: 1680, height: 300,
                marginLeft: -840, marginTop: -150,
                transform: `translate3d(0, 120px, 0) rotateX(74deg) rotateZ(${-incl / 3}deg)`,
                background: `linear-gradient(90deg, transparent, ${color}1C 18%, ${color}1C 82%, transparent)`,
                borderTop: `2px solid ${color}44`, borderBottom: `2px solid ${color}44`,
              }}
            />
          )}

          {steps.map((s, i) => {
            const born = bornAt[i] ?? 6 + i * 22;
            const t = interpolate(frame - born, [0, 34], [0, 1], { ...clamp, easing: SUCK });
            if (t <= 0.001) return null;

            let x: number, y: number, zz: number, rY = 0, rZ = 0;
            if (carrossel) {

              const a = ((i * 360) / steps.length + giro) * (Math.PI / 180);
              const R = 620;
              x = Math.sin(a) * R;
              zz = -Math.cos(a) * R + 260;
              y = -30;
              rY = -((i * 360) / steps.length + giro);
            } else {

              x = interpolate(t, [0, 1], [980, -180 - i * 40]);
              y = interpolate(t, [0, 1], [-140, 40 + i * 74]);
              zz = interpolate(t, [0, 1], [-360, 60]);
              rZ = -incl / 2.4;
            }

            const blur = carrossel
              ? Math.min(7, Math.max(0, (vel - 1.8) * 1.5)) + depthBlur(zz, 260, 0.006, 5)
              : interpolate(t, [0.2, 0.7, 1], [0, 5, 0.6], clamp);

            return (
              <Plane3D
                key={i}
                x={x} y={y} z={zz} rotY={rY} rotZ={rZ} rotX={carrossel ? 0 : -6}
                w={430} h={116} depth={16} radius={14}
                bg={`linear-gradient(150deg, #1B2029, #0E1219)`}
                border={`${color}88`}
                glow={`${color}55`}
                blurOverride={blur > 0.2 ? blur : undefined}
                opacity={interpolate(t, [0, 0.15], [0, 1], clamp)}
              >
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center",
                  padding: "0 24px", gap: 16, fontFamily: SANS, fontWeight: 800, fontSize: 30,
                  color: "#EDE9E0", letterSpacing: 0.5 }}>
                  <span style={{ fontSize: 22, fontWeight: 800, color, opacity: 0.9,
                    minWidth: 34 }}>{String(i + 1).padStart(2, "0")}</span>
                  <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s}</span>
                </div>
              </Plane3D>
            );
          })}
        </Stage3D>
       </Panel3D>
      </div>

      <div style={{ position: "absolute", left: "50%", top: "50%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[color, "#fff"]} spread={170} count={12} />
      </div>
      <Flash opacity={flash} color={color} />
    </AbsoluteFill>
  );
};

export const cicloDorDefaults: Props = {
  mode: "esteira",
  steps: ["REUNIÕES", "COLETA DE INFO", "MONTAR O AGENTE"],
  bornAt: [],
  impactFrame: 50,
  color: KIN.red,
  durF: 80,
};

export const calcCicloDor = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(20, Math.round(props.durF ?? 80)),
});

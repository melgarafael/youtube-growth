import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, Ricochet, SUCK, useImpact, Vignette } from "./fx";
import { depthBlur, Dust3D, Panel3D, Plane3D, Stage3D } from "./fx3d";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const reclama3dSchema = z.object({
  messages: z.array(z.string()).default([
    "tá respondendo estranho",
    "não tá resolvendo",
    "prometeu e não cumpriu",
    "falou que entra em contato e não entra",
  ]),

  bornAt: z.array(z.number()).default([]),
  impactFrame: z.number().default(56),
  sender: z.string().default("Cliente"),
  transparent: z.boolean().optional(),
  durF: z.number().default(70),
});
type Props = z.infer<typeof reclama3dSchema>;

const laneX = (i: number) => [-330, 300, -230, 250, -300, 280][i % 6];
const laneY = (i: number) => [-190, -60, 90, 210, -120, 150][i % 6];

export const MotionReclamacoes3D: React.FC<Props> = ({
  messages, bornAt, impactFrame, sender, transparent, durF,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 5.0, pulse: 0 });

  const op = interpolate(frame, [1, 7, durF - 8, durF - 2], [0, 1, 1, 0], clamp);

  const collapse = interpolate(
    spring({ frame: frame - impactFrame, fps, config: { damping: 13, mass: 0.7, stiffness: 150 } }),
    [0, 1], [0, 1], { extrapolateLeft: "clamp" });

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {!transparent && <Vignette color={KIN.red} />}
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shakeX}px, ${shakeY}px)` }}>
       <Panel3D active={!!transparent} color={KIN.red}>
        <Stage3D perspective={620} originY={48}>
          <Dust3D frame={frame} color={KIN.red} count={transparent ? 8 : 16} span={1400} />

          {messages.map((m, i) => {
            const born = bornAt[i] ?? 6 + i * 14;

            const t = interpolate(frame - born, [0, 30], [0, 1], { ...clamp, easing: SUCK });
            if (t <= 0.001) return null;

            const restZ = -520 + i * 130;
            const z = interpolate(t, [0, 1], [-1150, restZ]) + collapse * (560 + i * 90);
            const x = interpolate(t, [0, 1], [laneX(i) * 1.5, laneX(i)]) * (1 + collapse * 0.55);
            const y = interpolate(t, [0, 1], [laneY(i) * 1.4, laneY(i)]) * (1 + collapse * 0.45);

            const focusZ = -520 + (messages.length - 1) * 130;
            const blur = depthBlur(z, focusZ, 0.009, 9) + collapse * 5;

            const vel = interpolate(t, [0.2, 0.7, 0.95, 1], [0, 6, 10, 1], clamp);
            const fade = interpolate(collapse, [0.45, 1], [1, 0], clamp);

            return (
              <Plane3D
                key={i}
                x={x} y={y} z={z}
                rotY={interpolate(t, [0, 1], [i % 2 ? 22 : -22, i % 2 ? 7 : -7])}
                rotX={interpolate(t, [0, 1], [-10, -2])}
                rotZ={i % 2 ? 1.4 : -1.6}
                w={620} h={168} depth={12} radius={26}
                bg="linear-gradient(155deg, #F6F5F1, #DFDCD3)"
                border="rgba(228,87,76,0.55)"
                glow={`rgba(228,87,76,${0.25 + (i / messages.length) * 0.3})`}
                blurOverride={Math.max(blur, vel * (1 - t))}
                opacity={interpolate(t, [0, 0.14], [0, 1], clamp) * fade}
              >
                <div style={{ position: "absolute", inset: 0, padding: "20px 26px", display: "flex",
                  flexDirection: "column", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ width: 30, height: 30, borderRadius: "50%", background: "#25D366",
                      display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                      boxShadow: "0 2px 8px rgba(0,0,0,0.25)" }}>
                      <span style={{ width: 13, height: 13, borderRadius: "50%", border: "3px solid #fff" }} />
                    </span>
                    <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 24, color: "#5C5A54", letterSpacing: 0.4 }}>
                      {sender}
                    </span>
                  </div>
                  <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 40, lineHeight: 1.12,
                    color: "#15171C", paddingRight: 70 }}>
                    {m}
                  </div>
                </div>
                <div style={{ position: "absolute", left: -14, bottom: 18, width: 0, height: 0,
                  borderTop: "16px solid transparent", borderBottom: "10px solid transparent",
                  borderRight: "18px solid #EDEAE3" }} />
              </Plane3D>
            );
          })}
        </Stage3D>
       </Panel3D>
      </div>

      <div style={{ position: "absolute", left: "50%", top: "50%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.red, "#fff"]} spread={230} count={16} />
      </div>
      <Flash opacity={flash} color={KIN.red} />
    </AbsoluteFill>
  );
};

export const reclama3dDefaults: Props = {
  messages: reclama3dSchema.shape.messages.parse(undefined),
  bornAt: [],
  impactFrame: 56,
  sender: "Cliente",
  durF: 70,
};

export const calcReclama3d = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(20, Math.round(props.durF ?? 70)),
});

import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, Ricochet, SUCK, useImpact, Vignette } from "./fx";
import { Dust3D, Plane3D, Stage3D } from "./fx3d";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const autoMelhoraSchema = z.object({
  versions: z.number().default(3),
  title: z.string().default("PROMPT DO AGENTE"),
  impactFrame: z.number().default(44),
  color: z.string().default(KIN.cyan),
  durF: z.number().default(64),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof autoMelhoraSchema>;

const lineW = (v: number, k: number) => 34 + (((v * 7 + k * 23) % 11) * 6);

export const MotionAutoMelhora3D: React.FC<Props> = ({
  versions, title, impactFrame, color, durF, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 2.8, pulse: 0 });
  const op = interpolate(frame, [1, 8, durF - 9, durF - 2], [0, 1, 1, 0], clamp);

  const step = Math.max(10, Math.floor((durF - 18) / versions));

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {!transparent && <Vignette color={color} />}
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <Stage3D perspective={1150} rotX={9} rotY={-13} originY={48}>
          <Dust3D frame={frame} color={color} count={24} />
          {Array.from({ length: versions }, (_, v) => {
            const born = 6 + v * step;
            const t = interpolate(frame - born, [0, 20], [0, 1], { ...clamp, easing: SUCK });
            if (t <= 0.001) return null;
            const ativa = v === versions - 1 || frame < born + step;

            const idade = Math.max(0, Math.floor((frame - born) / step));
            const z = interpolate(t, [0, 1], [420, 0]) - idade * 190;
            const y = interpolate(t, [0, 1], [-90, 0]) + idade * 26;
            const dim = interpolate(idade, [0, 1, 3], [1, 0.42, 0.12], clamp);

            return (
              <Plane3D
                key={v}
                x={0} y={y} z={z} rotY={4} rotX={-2}
                w={880} h={470} depth={14} radius={20}
                bg={`linear-gradient(155deg, rgba(20,26,34,0.97), rgba(11,13,18,0.99))`}
                border={ativa ? `${color}CC` : `${color}33`}
                glow={ativa ? `${color}66` : undefined}
                opacity={interpolate(t, [0, 0.16], [0, 1], clamp) * dim}
              >
                <div style={{ position: "absolute", inset: 0, padding: "26px 30px", display: "flex",
                  flexDirection: "column", gap: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "#EDE9E0", letterSpacing: 1 }}>
                      {title}
                    </span>
                    <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color,
                      border: `2px solid ${color}88`, borderRadius: 8, padding: "3px 14px" }}>
                      v{v + 1}
                    </span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 15, marginTop: 6 }}>
                    {Array.from({ length: 8 }, (_, k) => {

                      const lt = interpolate(frame - born - 4 - k * 2, [0, 10], [0, 1], clamp);
                      return (
                        <div key={k} style={{ height: 15, borderRadius: 8,
                          width: `${lineW(v, k) * lt}%`,
                          background: k % 3 === 0 ? `${color}` : "rgba(215,210,198,0.42)",
                          opacity: k % 3 === 0 ? 0.85 : 0.55 }} />
                      );
                    })}
                  </div>
                </div>
              </Plane3D>
            );
          })}
        </Stage3D>
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, bottom: 88, textAlign: "center",
        fontFamily: SANS, fontWeight: 800, fontSize: 54, color: "#fff", letterSpacing: 2,
        textShadow: "0 8px 28px rgba(0,0,0,0.92)",
        opacity: interpolate(frame, [impactFrame - 4, impactFrame + 6], [0, 1], clamp),
        transform: `scale(${interpolate(
          spring({ frame: frame - impactFrame, fps, config: { damping: 10, mass: 0.5, stiffness: 220 } }),
          [0, 0.45, 1], [0.9, 1.07, 1], { extrapolateLeft: "clamp" })})` }}>
        SOZINHA
      </div>

      <div style={{ position: "absolute", left: "50%", top: "48%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[color, "#fff"]} spread={190} count={14} />
      </div>
      <Flash opacity={flash} color={color} />
    </AbsoluteFill>
  );
};

export const autoMelhoraDefaults: Props = {
  versions: 3, title: "PROMPT DO AGENTE", impactFrame: 44, color: KIN.cyan, durF: 64,
};

export const calcAutoMelhora = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(20, Math.round(props.durF ?? 64)),
});

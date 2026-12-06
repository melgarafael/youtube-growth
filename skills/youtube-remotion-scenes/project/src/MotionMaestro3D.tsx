import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, Ricochet, SUCK, useImpact, Vignette } from "./fx";
import { Dust3D, Floor3D, Plane3D, Stage3D } from "./fx3d";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const maestro3dSchema = z.object({
  phase: z.enum(["soterra", "rege"]).default("soterra"),
  impactFrame: z.number().default(30),

  tickets: z.array(z.string()).default([
    "tá respondendo estranho",
    "não resolveu",
    "prometeu e não cumpriu",
    "cadê o retorno?",
    "e o follow-up?",
    "não fechou ninguém",
    "muda o prompt",
    "roda de novo",
    "urgente",
  ]),

  vozes: z.array(z.string()).default([
    "ATENDIMENTO", "FOLLOW-UP", "CRM", "BASE",
    "LEADS", "ANÁLISE", "PROMPT", "MÉTRICAS", "HANDOFF",
  ]),
  label: z.string().default(""),
  durF: z.number().default(60),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof maestro3dSchema>;

const N = 9;

const seed = (i: number, m: number) => ((i * 73 + 17) % m) - m / 2;

const spread = (i: number, m: number) => ((i * 371 + 53) % m) - m / 2;

export const MotionMaestro3D: React.FC<Props> = ({
  phase, impactFrame, tickets, vozes, label, durF, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rege = phase === "rege";
  const accent = rege ? KIN.gold : KIN.red;
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: rege ? 2.6 : 4.0, pulse: 0 });

  const op = interpolate(frame, [1, 8, durF - 9, durF - 2], [0, 1, 1, 0], clamp);

  const camRotX = rege
    ? interpolate(frame, [0, durF], [16, 6], clamp)
    : interpolate(frame, [0, durF], [-4, 14], clamp);
  const camZ = interpolate(frame, [0, durF], rege ? [-160, 40] : [40, -60], clamp);

  const cards = Array.from({ length: N }, (_, i) => {

    const born = 3 + i * (rege ? 3 : 2);
    const t = interpolate(frame - born, [0, 26], [0, 1], { ...clamp, easing: SUCK });

    if (!rege) {

      const px = spread(i, 460);
      const py = 230 - i * 34 + seed(i, 26) * 0.4;
      const pz = spread(i, 420);

      const x0 = spread(i, 1500);
      const y = interpolate(t, [0, 1], [-1000, py]);
      const rotZ = interpolate(t, [0, 1], [seed(i, 90), seed(i, 34)]);

      const cede = interpolate(
        spring({ frame: frame - impactFrame, fps, config: { damping: 11, mass: 0.9, stiffness: 120 } }),
        [0, 1], [0, 46], { extrapolateLeft: "clamp" });

      const vel = interpolate(t, [0.15, 0.65, 0.94, 1], [0, 5, 9, 1.5], clamp);
      return { x: interpolate(t, [0, 1], [x0, px]), y: y + cede, z: pz, rotZ,
               rotY: seed(i, 26), blur: vel, t, text: tickets[i % tickets.length], lit: 0 };
    }

    const frente = i % 2 === 0;
    const idxFila = Math.floor(i / 2);
    const nFila = frente ? Math.ceil(N / 2) : Math.floor(N / 2);
    const span = frente ? 112 : 86;
    const ang = -span / 2 + (idxFila * span) / Math.max(1, nFila - 1);
    const R = frente ? 720 : 1060;
    const ax = Math.sin((ang * Math.PI) / 180) * R;
    const az = -Math.cos((ang * Math.PI) / 180) * R + 420;

    const x = interpolate(t, [0, 1], [seed(i, 280), ax]);
    const y = interpolate(t, [0, 1], [230 - i * 34, frente ? 96 : -104]);
    const zz = interpolate(t, [0, 1], [seed(i, 300), az]);
    const rotY = interpolate(t, [0, 1], [seed(i, 26), -ang]);

    const wave = Math.sin((frame - born) * 0.22 - i * 0.5);
    const cascata = interpolate(wave, [-1, 1], [0, 1]);

    const uni = interpolate(
      spring({ frame: frame - impactFrame, fps, config: { damping: 9, mass: 0.5, stiffness: 210 } }),
      [0, 0.4, 1], [0, 1, 0.35], { extrapolateLeft: "clamp" });
    const lit = Math.max(cascata * 0.55, uni);
    return { x, y: y - lit * 26, z: zz, rotZ: 0, rotY, blur: 0, t, text: vozes[i % vozes.length], lit };
  });

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {!transparent && <Vignette color={accent} />}
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <Stage3D perspective={rege ? 1050 : 820} rotX={camRotX} z={camZ} originY={rege ? 46 : 40}>
          <Floor3D y={rege ? 300 : 360} color={accent} />
          <Dust3D frame={frame} color={rege ? KIN.gold : KIN.red} count={rege ? 30 : 18} />

          {cards.map((c, i) =>
            c.t <= 0.001 ? null : (
              <Plane3D
                key={i}
                x={c.x} y={c.y} z={c.z}
                rotX={rege ? 0 : 6}
                rotY={c.rotY}
                rotZ={c.rotZ}
                w={rege ? 258 : 400}
                h={rege ? 92 : 110}
                depth={14}
                radius={rege ? 14 : 12}
                bg={
                  rege
                    ? `linear-gradient(150deg, rgba(255,194,75,${0.16 + c.lit * 0.5}), rgba(11,13,18,0.94))`
                    : "linear-gradient(150deg, #1A1F27, #10141B)"
                }
                border={rege ? `rgba(255,194,75,${0.35 + c.lit * 0.65})` : "rgba(228,87,76,0.5)"}
                glow={rege && c.lit > 0.25 ? `rgba(255,194,75,${c.lit * 0.6})` : undefined}
                blurOverride={c.blur > 0.2 ? c.blur : undefined}
                opacity={interpolate(c.t, [0, 0.16], [0, 1], clamp)}
              >
                <div
                  style={{
                    position: "absolute", inset: 0, display: "flex", alignItems: "center",
                    padding: "0 20px", gap: 12,
                    fontFamily: SANS, fontWeight: rege ? 800 : 600,
                    fontSize: rege ? 21 : 29, letterSpacing: rege ? 0.4 : 0,
                    color: rege ? "#fff" : "#D8D3C8",
                  }}
                >
                  {!rege && (
                    <span style={{ width: 12, height: 12, borderRadius: "50%", background: KIN.red, boxShadow: `0 0 12px ${KIN.red}`, flexShrink: 0 }} />
                  )}
                  {rege && (
                    <span style={{ width: 5, height: 44, borderRadius: 3, background: KIN.gold,
                      boxShadow: `0 0 ${8 + c.lit * 22}px ${KIN.gold}`, flexShrink: 0,
                      transform: `scaleY(${0.55 + c.lit * 0.75})` }} />
                  )}
                  <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.text}</span>
                </div>
              </Plane3D>
            ),
          )}

          {rege && (
            <>
              {[0, 1, 2].map((k) => {

                const ph = ((frame + k * 26) % 78) / 78;
                return (
                  <div
                    key={k}
                    style={{
                      position: "absolute", left: "50%", top: "50%",
                      width: 240 + ph * 1500, height: 240 + ph * 1500,
                      marginLeft: -(240 + ph * 1500) / 2, marginTop: -(240 + ph * 1500) / 2,
                      borderRadius: "50%", border: `3px solid ${KIN.gold}`,
                      opacity: interpolate(ph, [0, 0.12, 1], [0, 0.5, 0], clamp),
                      transform: `translate3d(0, 300px, 420px) rotateX(90deg)`,
                      boxShadow: `0 0 30px ${KIN.gold}`,
                    }}
                  />
                );
              })}
              <div
                style={{
                  position: "absolute", left: "50%", top: "50%", width: 300, height: 300,
                  marginLeft: -150, marginTop: -150, borderRadius: "50%",
                  background: `radial-gradient(closest-side, ${KIN.gold}CC, ${KIN.gold}22 45%, transparent 72%)`,
                  transform: `translate3d(0, 296px, 420px) rotateX(90deg) scale(${
                    1 + interpolate(Math.sin(frame * 0.26), [-1, 1], [0, 0.16])
                  })`,
                  opacity: interpolate(frame, [8, 24], [0, 0.95], clamp),
                }}
              />
            </>
          )}
        </Stage3D>
      </div>

      {label ? (
        <div
          style={{
            position: "absolute", left: 0, right: 0, bottom: 74, textAlign: "center",
            fontFamily: SANS, fontWeight: 800, fontSize: 62, color: "#fff",
            letterSpacing: 1.5, textShadow: "0 6px 26px rgba(0,0,0,0.9)",
            opacity: interpolate(frame, [impactFrame - 4, impactFrame + 6], [0, 1], clamp),
            transform: `scale(${interpolate(
              spring({ frame: frame - impactFrame, fps, config: { damping: 10, mass: 0.5, stiffness: 220 } }),
              [0, 0.45, 1], [0.9, 1.06, 1], { extrapolateLeft: "clamp" })})`,
          }}
        >
          {label}
        </div>
      ) : null}

      <div style={{ position: "absolute", left: "50%", top: "48%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[accent, "#fff"]}
          spread={rege ? 210 : 150} count={rege ? 16 : 12} />
      </div>
      <Flash opacity={flash} color={accent} at={rege ? "50% 46%" : "50% 58%"} />
    </AbsoluteFill>
  );
};

export const maestro3dDefaults: Props = {
  phase: "soterra",
  impactFrame: 30,
  tickets: maestro3dSchema.shape.tickets.parse(undefined),
  vozes: maestro3dSchema.shape.vozes.parse(undefined),
  label: "",
  durF: 60,
};

export const calcMaestro3d = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(20, Math.round(props.durF ?? 60)),
});

export const MAESTRO_EASE = Easing.bezier(0.4, 0, 0.2, 1);

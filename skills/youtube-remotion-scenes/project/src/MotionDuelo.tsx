import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, PISO, SNAP, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const dueloSchema = z.object({
  lado: z.enum(["cliente", "ia"]).default("cliente"),

  quem: z.string().default(""),
  fala: z.string(),

  selo: z.string().default(""),

  seloColor: z.string().default(""),

  round: z.number().default(0),
  impactFrame: z.number().default(24),
  durF: z.number().default(72),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("top"),
});
type Props = z.infer<typeof dueloSchema>;

export const MotionDuelo: React.FC<Props> = ({
  lado, quem, fala, selo, seloColor, round, impactFrame, durF, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const cor = lado === "ia" ? KIN.green : KIN.red;
  const corSelo = seloColor || cor;
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.6 : 3.0, pulse: 0,
  });

  const S = atTop ? 1.02 : 1.18;

  const fsz = (b: number) => (atTop ? Math.max(b * S, PISO) : b * S);

  const op = interpolate(frame, [1, 7, durF - 9, durF - 2], [0, 1, 1, 0], clamp);

  const inSpring = spring({ frame: frame - 2, fps, config: { damping: 14, mass: 0.6, stiffness: 180 } });
  const dx = interpolate(inSpring, [0, 1], [lado === "ia" ? 90 : -90, 0], { ...clamp, easing: SNAP });
  const balaoScale = interpolate(inSpring, [0, 0.65, 1], [0.9, 1.03, 1], clamp);

  const st = spring({ frame: frame - impactFrame, fps, config: { damping: 10, mass: 0.5, stiffness: 230 } });
  const seloScale = interpolate(st, [0, 0.5, 1], [2.2, 0.92, 1], clamp);
  const seloOp = interpolate(frame - impactFrame, [0, 3], [0, 1], clamp);

  const kick = interpolate(
    spring({ frame: frame - impactFrame, fps, config: { damping: 9, mass: 0.4, stiffness: 260 } }),
    [0, 0.4, 1], [0, 0.035, 0], { extrapolateLeft: "clamp" });

  const rot = lado === "ia" ? 2.4 : -2.4;
  const label = quem || (lado === "ia" ? "A IA" : "CLIENTE");

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg, overflow: "hidden",
      justifyContent: atTop ? "flex-start" : "center",
      alignItems: atTop ? "flex-start" : "center",
      paddingTop: atTop ? 104 : 0, paddingLeft: atTop ? 82 : 0,
    }}>
      {!transparent && <Vignette color={cor} />}
      <div style={{
        position: "relative", transform: `translate(${shakeX + dx}px, ${shakeY}px)`,
        opacity: op, maxWidth: 980 * S,
      }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 10 * S, marginBottom: 12 * S,
          background: "rgba(9,12,18,0.92)", borderRadius: 999, padding: `${6 * S}px ${16 * S}px`,
          boxShadow: `0 ${6 * S}px ${20 * S}px rgba(0,0,0,0.7)`,
        }}>
          <div style={{ width: 8 * S, height: 26 * S, background: cor, borderRadius: 3 * S,
            boxShadow: `0 0 ${14 * S}px ${cor}` }} />
          <span style={{
            fontFamily: SANS, fontWeight: 800, fontSize: fsz(27), color: cor,
            letterSpacing: 2.4 * S,
          }}>{label}{round ? `  ·  ${round}` : ""}</span>
        </div>

        <div style={{
          position: "relative",
          transform: `scale(${balaoScale + kick}) rotate(${rot * (1 - inSpring)}deg)`,
          transformOrigin: lado === "ia" ? "right top" : "left top",
          background: "rgba(9,12,18,0.90)",
          border: `${2.6 * S}px solid ${cor}`,
          borderRadius: 18 * S,
          borderTopLeftRadius: lado === "ia" ? 18 * S : 4 * S,
          borderTopRightRadius: lado === "ia" ? 4 * S : 18 * S,
          padding: `${20 * S}px ${26 * S}px`,
          boxShadow: `0 ${14 * S}px ${44 * S}px rgba(0,0,0,0.75), 0 0 ${26 * S}px ${cor}33`,
        }}>
          <div style={{
            fontFamily: SANS, fontWeight: 600, fontSize: 40 * S, lineHeight: 1.22, color: "#fff",
            textShadow: "0 2px 10px rgba(0,0,0,0.9)",
          }}>{fala}</div>
        </div>

        {selo ? (
          <div style={{

            position: "absolute", top: -18 * S, right: -10 * S,
            transform: `scale(${seloScale}) rotate(${lado === "ia" ? -6 : 7}deg)`,
            transformOrigin: "center", opacity: seloOp,
            fontFamily: SANS, fontWeight: 800, fontSize: 30 * S,
            color: corSelo === KIN.green ? "#08110C" : "#fff",
            background: corSelo, padding: `${7 * S}px ${16 * S}px`, borderRadius: 5 * S,
            letterSpacing: 1.6 * S, whiteSpace: "nowrap",
            boxShadow: `0 ${8 * S}px ${24 * S}px rgba(0,0,0,0.7)`,
            border: `${2 * S}px solid rgba(255,255,255,0.22)`,
          }}>{selo}</div>
        ) : null}
      </div>
      <Flash opacity={flash} color={corSelo} at={atTop ? "26% 22%" : "50% 46%"} />
    </AbsoluteFill>
  );
};

export const dueloDefaults: Props = {
  lado: "cliente",
  quem: "",
  fala: "a médica já tinha me oferecido 30%",
  selo: "MENTIRA",
  seloColor: "",
  round: 0,
  impactFrame: 24,
  durF: 72,
  transparent: true,
  anchor: "top",
};

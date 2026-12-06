import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, SNAP, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const ouroSchema = z.object({
  titulo: z.string().default("OURO ESCONDIDO"),
  sub: z.string().default("na IA de atendimento"),
  impactFrame: z.number().default(26),
  durF: z.number().default(57),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof ouroSchema>;

export const MotionOuroEscondido: React.FC<Props> = ({ titulo, sub, impactFrame, durF, transparent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 4.2, pulse: 0.18 });
  const op = interpolate(frame, [0, 5, durF - 8, durF - 1], [0, 1, 1, 0], clamp);

  const abre = interpolate(frame, [impactFrame - 10, impactFrame + 4], [0, 1], { ...clamp, easing: SNAP });
  const luz = interpolate(frame, [impactFrame - 8, impactFrame + 2], [0, 1], { ...clamp, easing: OUT });
  const texto = spring({ frame: frame - impactFrame + 2, fps, config: { damping: 11, mass: 0.5, stiffness: 220 } });

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <AbsoluteFill style={{
          background: `radial-gradient(46% 42% at 50% 50%, ${KIN.gold}${luz > 0.5 ? "CC" : "66"}, transparent 70%)`,
          opacity: luz,
        }} />
        <svg style={{ position: "absolute", inset: 0, opacity: luz * 0.9 }} viewBox="0 0 1920 1080">
          <defs><GlowDefs id="fx-ouro" std={7} /></defs>
          {Array.from({ length: 14 }, (_, i) => {
            const a = (i / 14) * Math.PI * 2 + 0.2;
            const r0 = 130, r1 = 130 + 300 * luz + (i % 3) * 70;
            return <line key={i} x1={960 + Math.cos(a) * r0} y1={540 + Math.sin(a) * r0}
              x2={960 + Math.cos(a) * r1} y2={540 + Math.sin(a) * r1}
              stroke={KIN.gold} strokeWidth={4} opacity={0.5 * luz} filter="url(#fx-ouro)" />;
          })}
        </svg>

        {[-1, 1].map((s) => (
          <div key={s} style={{
            position: "absolute", top: 0, bottom: 0, width: "50%",
            left: s < 0 ? 0 : "50%",
            transform: `translateX(${s * abre * 62}%)`,
            background: "linear-gradient(180deg, #12161D, #0A0C11)",
            borderRight: s < 0 ? `3px solid ${KIN.gold}${abre > 0.05 ? "AA" : "22"}` : undefined,
            borderLeft: s > 0 ? `3px solid ${KIN.gold}${abre > 0.05 ? "AA" : "22"}` : undefined,
            boxShadow: `0 0 60px rgba(0,0,0,0.9)`,
          }} />
        ))}

        <div style={{
          position: "absolute", inset: 0, display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center", gap: 12,
          transform: `scale(${interpolate(texto, [0, 0.55, 1], [0.6, 1.09, 1], clamp) + pulse})`,
          opacity: interpolate(texto, [0, 0.3], [0, 1], clamp),
        }}>
          <div style={{
            fontFamily: SANS, fontWeight: 800, fontSize: 128, letterSpacing: -2, color: "#fff",
            textShadow: `0 0 30px ${KIN.gold}, 0 0 90px ${KIN.gold}88, 0 10px 30px rgba(0,0,0,0.9)`,
          }}>{titulo}</div>
          <div style={{
            fontFamily: SANS, fontWeight: 700, fontSize: 44, color: KIN.gold, letterSpacing: 2,
            textShadow: "0 6px 20px rgba(0,0,0,0.9)",
          }}>{sub}</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: "50%", top: "50%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.gold, "#fff"]} spread={240} count={18} />
      </div>
      <Flash opacity={flash} color={KIN.gold} />
    </AbsoluteFill>
  );
};

export const ouroDefaults: Props = {
  titulo: "OURO ESCONDIDO",
  sub: "na IA de atendimento",
  impactFrame: 26,
  durF: 57,
};

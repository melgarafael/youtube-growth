import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, Ricochet, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const podioSchema = z.object({
  vencedor: z.string().default("ATENDIMENTO\nAO CLIENTE"),
  segundo: z.string().default("CÓDIGO"),
  selo: z.string().default("Nº 1"),
  impactFrame: z.number().default(28),
  durF: z.number().default(60),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof podioSchema>;

export const MotionPodioCasos: React.FC<Props> = ({ vencedor, segundo, selo, impactFrame, durF, transparent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 3.6, pulse: 0.16 });
  const op = interpolate(frame, [0, 5, durF - 8, durF - 1], [0, 1, 1, 0], clamp);

  const hA = interpolate(frame, [3, impactFrame], [0, 1], { ...clamp, easing: OUT });
  const hB = interpolate(frame, [6, impactFrame - 4], [0, 1], { ...clamp, easing: OUT });
  const seloSp = spring({ frame: frame - impactFrame, fps, config: { damping: 10, mass: 0.5, stiffness: 230 } });

  const Barra: React.FC<{ x: number; h: number; alt: number; cor: string; label: string; win?: boolean }> = ({
    x, h, alt, cor, label, win,
  }) => (
    <div style={{ position: "absolute", left: x, bottom: 236, width: 320, transform: `translateX(-50%)` }}>
      <div style={{
        width: "100%", height: alt * h, borderRadius: "16px 16px 0 0",
        border: `3px solid ${cor}`, borderBottom: "none",
        background: `linear-gradient(180deg, ${cor}44, ${cor}11)`,
        boxShadow: `0 0 ${win ? 44 : 20}px ${cor}55`,
        transform: `scaleY(${1 + (win ? pulse : 0)})`, transformOrigin: "bottom center",
      }} />
      <div style={{
        marginTop: 18, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: win ? 38 : 32,
        color: win ? "#fff" : "#8A98A1", lineHeight: 1.12, whiteSpace: "pre-line",
        textShadow: "0 0 3px #000, 0 6px 20px rgba(0,0,0,0.9)",
      }}>{label}</div>
    </div>
  );

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {!transparent && <Vignette color={KIN.gold} />}
      <div style={{ position: "absolute", inset: 0, transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <div style={{ position: "absolute", left: 480, right: 480, bottom: 232, height: 4,
          background: `linear-gradient(90deg, transparent, ${KIN.gold}66, transparent)` }} />
        <Barra x={760} h={430} alt={hA} cor={KIN.gold} label={vencedor} win />
        <Barra x={1180} h={250} alt={hB} cor="#7C8A93" label={segundo} />
        {frame >= impactFrame - 2 && (
          <div style={{
            position: "absolute", left: 760, bottom: 700, transform: `translateX(-50%) scale(${interpolate(seloSp, [0, 0.5, 1], [2.2, 0.94, 1], clamp)}) rotate(-8deg)`,
            opacity: interpolate(frame - impactFrame, [-2, 3], [0, 1], clamp),
          }}>
            <div style={{
              padding: "10px 30px", border: `6px solid ${KIN.gold}`, borderRadius: 12,
              fontFamily: SANS, fontWeight: 800, fontSize: 68, color: KIN.gold, letterSpacing: 2,
              background: "rgba(11,13,18,0.4)", boxShadow: `0 0 44px ${KIN.gold}66`,
            }}>{selo}</div>
          </div>
        )}
      </div>
      <div style={{ position: "absolute", left: "39.6%", top: "38%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.gold, "#fff"]} spread={180} count={12} />
      </div>
      <Flash opacity={flash} color={KIN.gold} at="40% 45%" />
    </AbsoluteFill>
  );
};

export const podioDefaults: Props = {
  vencedor: "ATENDIMENTO\nAO CLIENTE",
  segundo: "CÓDIGO",
  selo: "Nº 1",
  impactFrame: 28,
  durF: 60,
};

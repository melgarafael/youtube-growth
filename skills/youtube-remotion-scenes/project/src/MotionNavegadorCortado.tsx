import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;
const BG = "#0B0D12";
const GOLD = "#FFC24B";
const RED = "#FF4D4D";

export const navSchema = z.object({
  url: z.string(),
  title: z.string(),
  transparent: z.boolean().optional(),
});

export const MotionNavegadorCortado: React.FC<z.infer<typeof navSchema>> = ({ url, title, transparent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 13, mass: 0.6, stiffness: 160 } });
  const winScale = interpolate(enter, [0, 1], [0.7, 1]);
  const winOp = interpolate(enter, [0, 0.35], [0, 1], { extrapolateRight: "clamp" });

  const slash1 = spring({ frame: frame - 18, fps, config: { damping: 12, stiffness: 200 } });
  const slash2 = spring({ frame: frame - 24, fps, config: { damping: 12, stiffness: 200 } });

  const dead = interpolate(frame - 26, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shakeX = dead > 0 && dead < 1 ? Math.sin(frame * 1.4) * 4 * (1 - dead) : 0;

  const titleIn = interpolate(frame - 40, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const bar = (w: string, mt: number) => <div style={{ height: 12, borderRadius: 6, marginTop: mt, width: w, background: "#3A3F4A" }} />;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : BG, overflow: "hidden" }}>
      {!transparent && <AbsoluteFill style={{ background: `radial-gradient(55% 50% at 50% 42%, ${RED}14, transparent 70%)` }} />}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div style={{ position: "relative", transform: `scale(${winScale}) translateX(${shakeX}px)`, opacity: winOp, marginBottom: 50 }}>
          <div style={{ width: 720, height: 440, borderRadius: 18, overflow: "hidden", background: "#12151C", boxShadow: "0 40px 90px rgba(0,0,0,0.6)", border: "1px solid #232833", filter: `grayscale(${dead}) brightness(${1 - dead * 0.4})` }}>
            <div style={{ height: 56, background: "#1B1F27", display: "flex", alignItems: "center", padding: "0 20px", gap: 16 }}>
              {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: "50%", background: c }} />)}
              <div style={{ flex: 1, height: 30, borderRadius: 15, background: "#0E1117", display: "flex", alignItems: "center", padding: "0 16px", fontFamily: SANS, fontWeight: 600, fontSize: 18, color: "#8B93A3" }}>🔒 {url}</div>
            </div>
            <div style={{ padding: 28 }}>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <div style={{ background: "#2A3550", borderRadius: "16px 16px 4px 16px", padding: "14px 18px", width: 260 }}>{bar("80%", 0)}{bar("55%", 10)}</div>
              </div>
              <div style={{ display: "flex", gap: 14, marginTop: 22 }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: GOLD, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, color: "#12151C", fontWeight: 800 }}>✳</div>
                <div style={{ background: "#20242D", borderRadius: "16px 16px 16px 4px", padding: "14px 18px", width: 380 }}>{bar("92%", 0)}{bar("78%", 10)}{bar("60%", 10)}</div>
              </div>
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ position: "absolute", width: 620, height: 20, borderRadius: 10, background: RED, boxShadow: `0 0 30px ${RED}`, transform: `rotate(38deg) scaleX(${slash1})` }} />
            <div style={{ position: "absolute", width: 620, height: 20, borderRadius: 10, background: RED, boxShadow: `0 0 30px ${RED}`, transform: `rotate(-38deg) scaleX(${slash2})` }} />
          </div>
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 56, color: "#FFFFFF", textShadow: "0 4px 18px rgba(0,0,0,0.8)", opacity: titleIn, transform: `translateY(${(1 - titleIn) * 16}px)`, textAlign: "center" }}>{title}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const navDefaults: z.infer<typeof navSchema> = {
  url: "claude.ai",
  title: "A IA saiu do navegador",
  transparent: false,
};

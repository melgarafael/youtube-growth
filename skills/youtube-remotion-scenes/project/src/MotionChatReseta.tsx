import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const resetSchema = z.object({
  title: z.string(),
  impactFrame: z.number().default(48),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof resetSchema>;

const W = 720, H = 560;

const BUBBLES = [
  { side: "a", w: 62, h: 64, y: 20 },
  { side: "u", w: 48, h: 44, y: 100 },
  { side: "a", w: 70, h: 80, y: 158 },
  { side: "u", w: 55, h: 52, y: 256 },
  { side: "a", w: 58, h: 60, y: 322 },
] as const;

export const MotionChatReseta: React.FC<Props> = ({ title, impactFrame, transparent }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 4, pulse: 0 });

  const win = spring({ frame, fps, config: { damping: 14, stiffness: 150 } });
  const winScale = interpolate(win, [0, 1], [0.7, 1]);
  const winOp = interpolate(win, [0, 0.4], [0, 1], clamp);

  const wiped = frame >= impactFrame;
  const emptyIn = interpolate(frame - impactFrame, [10, 24], [0, 1], clamp);
  const cursorOn = wiped && Math.floor((frame - impactFrame) / 8) % 2 === 0;

  const titleIn = interpolate(frame - impactFrame - 8, [0, 12], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={KIN.red} />}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <div style={{ position: "relative", width: W, height: H, marginTop: -20, transform: `scale(${winScale})`, opacity: winOp }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 22, background: "#12151C", border: "2px solid #232833", boxShadow: "0 30px 70px rgba(0,0,0,0.6)", overflow: "hidden" }}>
            <div style={{ height: 58, display: "flex", alignItems: "center", gap: 12, padding: "0 22px", borderBottom: "1px solid #232833" }}>
              {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <div key={c} style={{ width: 13, height: 13, borderRadius: "50%", background: c }} />)}
              <span style={{ marginLeft: 8, fontFamily: SANS, fontWeight: 700, fontSize: 20, color: "#8B93A3" }}>{wiped ? "Novo chat" : "Chat • contexto cheio"}</span>
            </div>

            <div style={{ position: "absolute", left: 0, right: 0, top: 58, bottom: 0, padding: 24 }}>
              {BUBBLES.map((b, i) => {
                const isU = b.side === "u";

                const fallP = spring({ frame: frame - impactFrame - i * 2, fps, config: { damping: 12, mass: 0.5, stiffness: 140 } });
                const fall = wiped ? interpolate(fallP, [0, 1], [0, 1], clamp) : 0;
                const y = b.y + fall * 380;
                const op = (1 - fall) * (isU ? 1 : 1);
                const gray = fall;
                return (
                  <div key={i} style={{
                    position: "absolute", top: y, [isU ? "right" : "left"]: 0, width: b.w + "%", height: b.h,
                    borderRadius: isU ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                    background: isU ? "#2A3550" : "#20242D", opacity: op, filter: `grayscale(${gray})`,
                    transform: `rotate(${fall * (isU ? 8 : -8)}deg)`,
                    display: "flex", flexDirection: "column", gap: 8, padding: 14,
                  } as React.CSSProperties}>
                    {[80, 55].map((w, j) => <div key={j} style={{ height: 7, borderRadius: 4, width: `${w}%`, background: isU ? "#3E4C70" : "#333A46" }} />)}
                  </div>
                );
              })}

              {wiped && (
                <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: emptyIn }}>
                  <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "#5A6070" }}>
                    Comece do zero
                    <span style={{ opacity: cursorOn ? 1 : 0, color: KIN.red }}>|</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, fontFamily: SANS, fontWeight: 800, fontSize: 54, color: "#fff", textAlign: "center", textShadow: "0 4px 20px rgba(0,0,0,0.85)", opacity: titleIn, transform: `translateY(${(1 - titleIn) * 16}px)` }}>{title}</div>
      </AbsoluteFill>
      <Flash opacity={flash * 0.7} color={KIN.red} />
    </AbsoluteFill>
  );
};

export const resetDefaults: Props = {
  title: "Sempre do zero de novo",
  impactFrame: 48,
  transparent: false,
};

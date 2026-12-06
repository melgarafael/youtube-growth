import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, Ricochet, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const transbSchema = z.object({
  title: z.string(),
  impactFrame: z.number().default(60),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof transbSchema>;

const W = 560, H = 640, PAD = 22;
const INNER = H - 96;

export const MotionContextoTransborda: React.FC<Props> = ({ title, impactFrame, transparent }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 5, pulse: 0 });

  const win = spring({ frame, fps, config: { damping: 14, mass: 0.7, stiffness: 140 } });
  const winScale = interpolate(win, [0, 1], [0.7, 1]);
  const winOp = interpolate(win, [0, 0.4], [0, 1], clamp);

  const START = 10;
  const fillRaw = interpolate(frame - START, [0, impactFrame - START], [0, 1], clamp);
  const over = interpolate(frame - impactFrame, [0, 10], [0, 0.14], clamp);
  const fillFrac = fillRaw + over;
  const pct = Math.min(999, Math.round(fillFrac * 100));
  const hot = interpolate(fillFrac, [0.72, 1], [0, 1], clamp);
  const fillColor = hot < 1 ? KIN.gold : KIN.red;
  const levelPx = Math.min(INNER, fillFrac * INNER);

  const BLOCKS = 11;
  const blocks = Array.from({ length: BLOCKS }, (_, i) => {
    const appear = START + i * ((impactFrame - START) / BLOCKS);
    const p = spring({ frame: frame - appear, fps, config: { damping: 13, mass: 0.5, stiffness: 200 } });
    const wd = 60 + ((i * 37) % 34);
    return { y: INNER - (i + 1) * (INNER / (BLOCKS + 1)), op: interpolate(p, [0, 0.5], [0, 1], clamp), pop: interpolate(p, [0, 1], [0.6, 1], clamp), wd };
  });

  const spill = frame >= impactFrame && frame < impactFrame + 28;

  const titleIn = interpolate(frame - impactFrame - 4, [0, 12], [0, 1], clamp);
  const overflowing = fillFrac > 1;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={overflowing ? KIN.red : KIN.gold} />}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <div style={{ position: "relative", width, height, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>

          <div style={{ position: "relative", width: W, height: H, marginTop: -30, transform: `scale(${winScale * (1 + pulse)})`, opacity: winOp }}>
            {spill && Array.from({ length: 12 }, (_, i) => {
              const p = spring({ frame: frame - impactFrame - (i % 5), fps, config: { damping: 12, mass: 0.4, stiffness: 130 } });
              const dir = i % 2 ? 1 : -1;
              const x = W / 2 + dir * interpolate(p, [0, 1], [0, 120 + (i % 4) * 40]) + (i - 6) * 12;
              const y = -interpolate(p, [0, 0.4, 1], [0, -60, 120]);
              return <div key={i} style={{ position: "absolute", left: x, top: y, width: 16, height: 16, borderRadius: 4, background: KIN.red, boxShadow: `0 0 12px ${KIN.red}`, opacity: interpolate(p, [0, 0.2, 1], [0, 1, 0], clamp), transform: `rotate(${i * 40}deg)` }} />;
            })}

            <div style={{ position: "absolute", inset: 0, borderRadius: 22, background: "#12151C", border: `2px solid ${overflowing ? KIN.red : "#232833"}`, boxShadow: `0 30px 70px rgba(0,0,0,0.6)${overflowing ? `, 0 0 40px ${KIN.red}66` : ""}`, overflow: "hidden" }}>
              <div style={{ height: 62, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px", borderBottom: "1px solid #232833" }}>
                <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "#EAEAF2", letterSpacing: 1 }}>CONTEXTO</span>
                <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: fillColor, textShadow: `0 0 12px ${fillColor}88` }}>{pct}%</span>
              </div>
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: INNER, overflow: "hidden" }}>
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: levelPx, background: `linear-gradient(180deg, ${fillColor}cc, ${fillColor}55)`, borderTop: `2px solid ${fillColor}`, boxShadow: `0 0 20px ${fillColor}88` }} />
                {blocks.map((b, i) => (
                  <div key={i} style={{ position: "absolute", left: PAD, top: b.y, width: `calc(${b.wd}% )`, height: 22, borderRadius: 6, background: i % 3 === 0 ? "#2A3550" : "#20242D", opacity: b.op, transform: `scaleX(${b.pop})`, transformOrigin: "left" }} />
                ))}
              </div>
            </div>
          </div>

          <div style={{ position: "absolute", left: "50%", top: "30%" }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.red, KIN.gold]} spread={160} count={12} />
          </div>

          <div style={{ marginTop: 34, fontFamily: SANS, fontWeight: 800, fontSize: 56, color: "#fff", textAlign: "center", maxWidth: 1300, textShadow: "0 4px 20px rgba(0,0,0,0.85)", opacity: titleIn, transform: `translateY(${(1 - titleIn) * 16}px)` }}>{title}</div>
        </div>
      </AbsoluteFill>
      <Flash opacity={flash} color={KIN.red} />
    </AbsoluteFill>
  );
};

export const transbDefaults: Props = {
  title: "O contexto enche — e transborda",
  impactFrame: 60,
  transparent: false,
};

import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;
const BG = "#0B0D12";
const GOLD = "#FFC24B";
const CYAN = "#4DD0E1";
const PAPER = "#F4F2EC";

export const pastaSchema = z.object({
  title: z.string(),
  n: z.number().min(4).max(9).default(7),
  transparent: z.boolean().optional(),
});

const SLOTS = [
  { x: -30, y: -300, r: -14 }, { x: -14, y: -350, r: -7 }, { x: 2, y: -368, r: 0 },
  { x: 18, y: -350, r: 7 }, { x: 32, y: -300, r: 14 }, { x: -22, y: -250, r: -10 },
  { x: 24, y: -250, r: 10 }, { x: 0, y: -250, r: 3 }, { x: -6, y: -300, r: -3 },
];

export const MotionPastaArquivos: React.FC<z.infer<typeof pastaSchema>> = ({ title, n, transparent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const slots = SLOTS.slice(0, n);

  const enter = spring({ frame, fps, config: { damping: 13, mass: 0.6, stiffness: 150 } });
  const pastaY = interpolate(enter, [0, 1], [120, 0]);
  const pastaOp = interpolate(enter, [0, 0.4], [0, 1], { extrapolateRight: "clamp" });
  const lid = spring({ frame: frame - 8, fps, config: { damping: 14, stiffness: 170 } });
  const lidRot = interpolate(lid, [0, 1], [0, -78]);

  const titleIn = interpolate(frame - 40, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : BG, overflow: "hidden" }}>
      {!transparent && (
        <AbsoluteFill style={{ background: `radial-gradient(60% 50% at 50% 42%, ${GOLD}22, transparent 70%)` }} />
      )}

      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: "translateY(170px)" }}>
        <div style={{ position: "relative", transform: `translateY(${pastaY}px)`, opacity: pastaOp }}>
          {slots.map((s, i) => {
            const sp = spring({ frame: frame - 14 - i * 3, fps, config: { damping: 12, mass: 0.5, stiffness: 160 } });
            const float = Math.sin((frame - i * 8) / 22) * 6;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: "50%",
                  bottom: 40,
                  width: 150,
                  height: 190,
                  marginLeft: -75,
                  borderRadius: 12,
                  background: `linear-gradient(160deg, ${PAPER} 0%, #E4E1D6 100%)`,
                  boxShadow: "0 24px 50px rgba(0,0,0,0.55)",
                  transform: `translate(${s.x * sp * 3.2}px, ${s.y * sp + float}px) rotate(${s.r * sp}deg) scale(${interpolate(sp, [0, 1], [0.3, 1])})`,
                  opacity: interpolate(sp, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
                  padding: "18px 16px",
                }}
              >
                <div style={{ position: "absolute", top: 0, right: 0, width: 34, height: 34, background: "#D4D0C4", clipPath: "polygon(100% 0,0 0,100% 100%)", borderTopRightRadius: 12 }} />
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 20, color: CYAN }}>.md</div>
                {[0, 1, 2, 3].map((l) => (
                  <div key={l} style={{ height: 8, borderRadius: 4, marginTop: 12, width: `${90 - l * 14}%`, background: "#C9C5B8" }} />
                ))}
              </div>
            );
          })}

          <div
            style={{
              width: 380,
              height: 250,
              borderRadius: "16px 16px 20px 20px",
              background: `linear-gradient(160deg, ${GOLD} 0%, #E0982E 100%)`,
              boxShadow: `0 30px 70px rgba(0,0,0,0.6), 0 0 60px ${GOLD}33`,
              position: "relative",
            }}
          >
            <div style={{ position: "absolute", top: -26, left: 24, width: 150, height: 30, borderRadius: "12px 12px 0 0", background: "#F0A83A" }} />
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "16px 16px 20px 20px",
                background: `linear-gradient(160deg, #FFD062 0%, #F0A83A 100%)`,
                transformOrigin: "bottom center",
                transform: `perspective(900px) rotateX(${lidRot}deg)`,
                boxShadow: "0 -6px 20px rgba(0,0,0,0.25) inset",
              }}
            />
          </div>
        </div>

        <div
          style={{
            marginTop: 60,
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 58,
            color: "#FFFFFF",
            textShadow: "0 4px 18px rgba(0,0,0,0.8)",
            opacity: titleIn,
            transform: `translateY(${(1 - titleIn) * 16}px)`,
            textAlign: "center",
            maxWidth: 1100,
          }}
        >
          {title}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const pastaDefaults: z.infer<typeof pastaSchema> = {
  title: "Cada pasta guarda um conhecimento",
  n: 7,
  transparent: false,
};

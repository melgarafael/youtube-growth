import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { shouldReduceMotion } from "./motion";

const SANS = loadInter("normal", { weights: ["400", "700"], subsets: ["latin"] })
  .fontFamily;

const V2 = {
  bgDeep: "#0A0E24",
  bgMid: "#141B3C",
  bokehA: "#2A3A7A",
  bokehB: "#4257B0",
  paper: "#F6F5F1",
  ink: "#1A1A1A",
  inkSoft: "#5A5A5A",
} as const;

const BOKEH = [
  { x: 18, y: 24, r: 520, color: V2.bokehB, op: 0.32, ax: 40, ay: 24, ph: 0 },
  { x: 74, y: 30, r: 620, color: V2.bokehA, op: 0.28, ax: 34, ay: 30, ph: 1.7 },
  { x: 60, y: 78, r: 480, color: V2.bokehB, op: 0.24, ax: 46, ay: 22, ph: 3.1 },
  { x: 30, y: 82, r: 560, color: V2.bokehA, op: 0.26, ax: 30, ay: 34, ph: 4.6 },
  { x: 88, y: 66, r: 400, color: V2.bokehB, op: 0.2, ax: 28, ay: 26, ph: 2.2 },
] as const;

export const pilhaSchema = z.object({
  topEmoji: z.string(),
  cards: z
    .array(z.object({ n: z.string(), verb: z.string() }))
    .length(3),
  reducedMotion: z.boolean().optional(),
});

const FAN = [
  { rot: -7, dx: -540 },
  { rot: 0, dx: 0 },
  { rot: 7, dx: 540 },
] as const;

export const DossiePilha: React.FC<z.infer<typeof pilhaSchema>> = ({
  topEmoji,
  cards,
  reducedMotion,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reduced = shouldReduceMotion(reducedMotion);

  const emojiIn = reduced
    ? 1
    : interpolate(frame, [0, 8], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(160deg, ${V2.bgDeep} 0%, ${V2.bgMid} 100%)`,
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {BOKEH.map((b, i) => {
        const t = reduced ? 0 : frame / fps;
        const dx = reduced ? 0 : Math.sin(t * 0.35 + b.ph) * b.ax;
        const dy = reduced ? 0 : Math.cos(t * 0.28 + b.ph) * b.ay;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${b.x}%`,
              top: `${b.y}%`,
              width: b.r,
              height: b.r,
              marginLeft: -b.r / 2,
              marginTop: -b.r / 2,
              borderRadius: "50%",
              background: b.color,
              opacity: b.op,
              filter: "blur(110px)",
              transform: `translate(${dx}px, ${dy}px)`,
            }}
          />
        );
      })}

      <div
        style={{
          position: "absolute",
          top: 120,
          fontSize: 96,
          lineHeight: 1,
          opacity: emojiIn,
          transform: `scale(${0.6 + emojiIn * 0.4})`,
        }}
      >
        {topEmoji}
      </div>

      <div style={{ position: "relative", width: 1, height: 1 }}>
        {cards.map((c, i) => {
          const f = FAN[i];

          const s = reduced
            ? 1
            : spring({
                frame: frame - i * 3,
                fps,
                config: { damping: 12, mass: 0.5, stiffness: 170 },
              });
          const dx = interpolate(s, [0, 1], [0, f.dx]);
          const rot = interpolate(s, [0, 1], [0, f.rot]);
          const scale = interpolate(s, [0, 1], [0.82, 1]);
          const op = reduced ? 1 : interpolate(s, [0, 0.35], [0, 1], { extrapolateRight: "clamp" });
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: -220,
                top: -320,
                width: 440,
                height: 640,
                marginLeft: 0,
                borderRadius: 22,
                background: V2.paper,
                boxShadow:
                  "0 40px 80px rgba(0,0,0,0.5), 0 6px 18px rgba(0,0,0,0.35)",
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                justifyContent: "flex-end",
                padding: "0 44px 56px",
                opacity: op,
                transform: `translateX(${dx}px) rotate(${rot}deg) scale(${scale})`,
                transformOrigin: "center bottom",
                zIndex: i === 1 ? 3 : 1,
              }}
            >
              <div
                style={{
                  fontFamily: SANS,
                  fontWeight: 700,
                  fontSize: 200,
                  lineHeight: 1,
                  color: "#C9C6BC",
                  marginBottom: 8,
                }}
              >
                {c.n}
              </div>
              <div
                style={{
                  fontFamily: SANS,
                  fontWeight: 700,
                  fontSize: 62,
                  letterSpacing: 1,
                  textTransform: "uppercase",
                  color: V2.ink,
                }}
              >
                {c.verb}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const pilhaDefaults: z.infer<typeof pilhaSchema> = {
  topEmoji: "🎯",
  cards: [
    { n: "1", verb: "Vender" },
    { n: "2", verb: "Entregar" },
    { n: "3", verb: "Manter" },
  ],
  reducedMotion: undefined,
};

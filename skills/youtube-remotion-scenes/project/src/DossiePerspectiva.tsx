import {
  AbsoluteFill,
  Easing,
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
  highlight: "#EEEA5A",
} as const;

const BOKEH = [
  { x: 18, y: 24, r: 520, color: V2.bokehB, op: 0.32, ax: 40, ay: 24, ph: 0 },
  { x: 74, y: 30, r: 620, color: V2.bokehA, op: 0.28, ax: 34, ay: 30, ph: 1.7 },
  { x: 60, y: 78, r: 480, color: V2.bokehB, op: 0.24, ax: 46, ay: 22, ph: 3.1 },
  { x: 30, y: 82, r: 560, color: V2.bokehA, op: 0.26, ax: 30, ay: 34, ph: 4.6 },
  { x: 88, y: 66, r: 400, color: V2.bokehB, op: 0.2, ax: 28, ay: 26, ph: 2.2 },
] as const;

export const perspectivaSchema = z.object({
  emoji: z.string(),
  title: z.string(),
  titleHighlight: z.string(),
  reducedMotion: z.boolean().optional(),
});

const splitHighlight = (phrase: string, hit: string) => {
  if (!hit) return [phrase, "", ""] as const;
  const i = phrase.toLowerCase().indexOf(hit.toLowerCase());
  if (i < 0) return [phrase, "", ""] as const;
  return [phrase.slice(0, i), phrase.slice(i, i + hit.length), phrase.slice(i + hit.length)] as const;
};

export const DossiePerspectiva: React.FC<z.infer<typeof perspectivaSchema>> = ({
  emoji,
  title,
  titleHighlight,
  reducedMotion,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reduced = shouldReduceMotion(reducedMotion);

  const settle = reduced
    ? 1
    : spring({ frame, fps, config: { damping: 12, mass: 0.5, stiffness: 170 } });
  const rotY = interpolate(settle, [0, 1], [-35, 0]);
  const rotX = interpolate(settle, [0, 1], [8, 0]);
  const tz = interpolate(settle, [0, 1], [-420, 0]);
  const op = reduced ? 1 : interpolate(settle, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  const shadowX = interpolate(settle, [0, 1], [80, 0]);
  const shadowBlur = interpolate(settle, [0, 1], [140, 90]);

  const [before, hit, after] = splitHighlight(title, titleHighlight);

  const paint = reduced
    ? 1
    : interpolate(frame - 44, [0, 12], [0, 1], {
        easing: Easing.inOut(Easing.cubic),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  const emojiIn = reduced
    ? 1
    : interpolate(frame - 24, [0, 8], [0, 1], {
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

      <div style={{ perspective: 1200, perspectiveOrigin: "50% 45%" }}>
        <div
          style={{
            width: 1240,
            padding: "90px 100px 104px",
            borderRadius: 26,
            background: V2.paper,
            boxShadow: `${shadowX}px 46px ${shadowBlur}px rgba(0,0,0,0.55)`,
            opacity: op,
            transform: `rotateY(${rotY}deg) rotateX(${rotX}deg) translateZ(${tz}px)`,
            transformStyle: "preserve-3d",
          }}
        >
          <div
            style={{
              fontSize: 118,
              lineHeight: 1,
              marginBottom: 30,
              opacity: emojiIn,
              transform: `translateY(${(1 - emojiIn) * 12}px)`,
            }}
          >
            {emoji}
          </div>
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 700,
              fontSize: 96,
              lineHeight: 1.08,
              letterSpacing: -1.5,
              color: V2.ink,
              whiteSpace: "pre-wrap",
            }}
          >
            {before}
            <span style={{ position: "relative", display: "inline-block" }}>
              <span
                style={{
                  position: "absolute",
                  left: -8,
                  right: -8,
                  top: "14%",
                  bottom: "8%",
                  background: V2.highlight,
                  width: `calc(${paint * 100}% + 16px)`,
                  borderRadius: 4,
                  transform: "rotate(-0.6deg)",
                  zIndex: 0,
                }}
              />
              <span style={{ position: "relative", zIndex: 1 }}>{hit}</span>
            </span>
            {after}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const perspectivaDefaults: z.infer<typeof perspectivaSchema> = {
  emoji: "😤",
  title: "Você não compra a ferramenta, compra o método",
  titleHighlight: "o método",
  reducedMotion: undefined,
};

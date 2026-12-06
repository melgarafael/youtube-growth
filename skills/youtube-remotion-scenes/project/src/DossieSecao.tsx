import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { shouldReduceMotion } from "./motion";

const SANS = loadInter("normal", { weights: ["400", "700"], subsets: ["latin"] })
  .fontFamily;
const HAND = loadCaveat("normal", { weights: ["400", "700"], subsets: ["latin"] })
  .fontFamily;

export const secaoSchema = z.object({
  titleLines: z.array(z.string()),
  label: z.string(),
  reducedMotion: z.boolean().optional(),
});

const STREAMS = Array.from({ length: 26 }, (_, i) => ({
  x: (i + 0.5) / 26,
  h: 0.5 + ((i * 37) % 50) / 100,
  speed: 0.12 + ((i * 13) % 9) / 40,
  ph: (i * 1.7) % (Math.PI * 2),
  op: 0.5 + ((i * 29) % 50) / 100,
}));

export const DossieSecao: React.FC<z.infer<typeof secaoSchema>> = ({
  titleLines,
  label,
  reducedMotion,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const reduced = shouldReduceMotion(reducedMotion);

  const wipe = reduced
    ? 1
    : spring({ frame, fps, config: { damping: 13, mass: 0.5, stiffness: 170 } });

  const revealPct = interpolate(wipe, [0, 1], [100, 0], { extrapolateRight: "clamp" });
  const shiftX = interpolate(wipe, [0, 1], [-48, 0]);

  const labelIn = reduced
    ? 1
    : interpolate(frame, [14, 24], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  const t = reduced ? 0 : frame / fps;

  return (
    <AbsoluteFill style={{ background: "#000000", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          WebkitMaskImage:
            "radial-gradient(ellipse 62% 58% at 50% 50%, #000 30%, transparent 92%)",
          maskImage:
            "radial-gradient(ellipse 62% 58% at 50% 50%, #000 30%, transparent 92%)",
        }}
      >
        {STREAMS.map((s, i) => {
          const drift = reduced ? 0 : Math.sin(t * s.speed + s.ph) * 60;
          const lineH = height * s.h;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: s.x * width,
                top: (height - lineH) / 2 + drift,
                width: 1.5,
                height: lineH,
                background:
                  "linear-gradient(to bottom, transparent, rgba(180,190,230,0.14), transparent)",
                opacity: s.op,
              }}
            />
          );
        })}
      </div>

      <AbsoluteFill
        style={{ justifyContent: "center", alignItems: "center", padding: "0 8%" }}
      >
        <div
          style={{
            clipPath: `inset(0 ${revealPct}% 0 0)`,
            transform: `translateX(${shiftX}px)`,
            textAlign: "center",
          }}
        >
          {titleLines.map((line, i) => (
            <div
              key={i}
              style={{
                fontFamily: SANS,
                fontWeight: 700,
                fontSize: 96,
                lineHeight: 1.14,
                letterSpacing: 12,
                textTransform: "uppercase",
                color: "#FFFFFF",
              }}
            >
              {line}
            </div>
          ))}
        </div>
      </AbsoluteFill>

      <div
        style={{
          position: "absolute",
          right: 90,
          bottom: 74,
          fontFamily: HAND,
          fontStyle: "italic",
          fontSize: 58,
          color: "rgba(200,206,230,0.5)",
          opacity: labelIn,
          transform: `translateY(${(1 - labelIn) * 10}px)`,
        }}
      >
        {label}
      </div>
    </AbsoluteFill>
  );
};

export const secaoDefaults: z.infer<typeof secaoSchema> = {
  titleLines: ["O QUE VOCÊ VAI VER", "E POR QUE IMPORTA"],
  label: "Bloco 01",
  reducedMotion: undefined,
};

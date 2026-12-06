import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { SANS, V2, Bokeh, indigoBg, shouldReduceMotion } from "./dossie-kit";

export const pastaSchema = z.object({
  title: z.string(),
  emoji: z.string(),
  reducedMotion: z.boolean().optional(),
});

export const DossiePasta: React.FC<z.infer<typeof pastaSchema>> = ({
  title,
  emoji,
  reducedMotion,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reduced = shouldReduceMotion(reducedMotion);

  const open = reduced
    ? 1
    : spring({ frame, fps, config: { damping: 14, mass: 0.6, stiffness: 150 } });
  const flapRot = interpolate(open, [0, 1], [0, -78]);

  const pop = reduced
    ? 1
    : spring({ frame: frame - 6, fps, config: { damping: 11, mass: 0.5, stiffness: 200 } });
  const docY = interpolate(pop, [0, 1], [60, -300]);
  const docScale = interpolate(pop, [0, 0.6, 1], [0.7, 1.06, 1]);
  const docOpacity = interpolate(pop, [0, 0.25], [0, 1], { extrapolateRight: "clamp" });

  const pop2 = reduced
    ? 1
    : spring({ frame: frame - 9, fps, config: { damping: 12, mass: 0.5, stiffness: 190 } });
  const doc2Y = interpolate(pop2, [0, 1], [55, -262]);
  const doc2Rot = interpolate(pop2, [0, 1], [0, -6]);
  const doc2Opacity = interpolate(pop2, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  const emojiPop = reduced
    ? 1
    : spring({ frame: frame - 11, fps, config: { damping: 10, mass: 0.5, stiffness: 210 } });
  const emojiScale = interpolate(emojiPop, [0, 0.6, 1], [0, 1.25, 1]);
  const emojiY = interpolate(emojiPop, [0, 1], [40, 0]);

  const folderFace = "linear-gradient(180deg, #E9E7DE 0%, #D8D5CB 100%)";

  return (
    <AbsoluteFill
      style={{ background: indigoBg, justifyContent: "center", alignItems: "center", overflow: "hidden" }}
    >
      <Bokeh reduced={reduced} />

      <div style={{ position: "relative", width: 640, height: 440, perspective: 1400 }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            width: 640,
            height: 300,
            borderRadius: "18px 18px 16px 16px",
            background: folderFace,
            boxShadow: "0 40px 70px rgba(0,0,0,0.5)",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -34,
              left: 26,
              width: 220,
              height: 40,
              borderRadius: "14px 14px 0 0",
              background: folderFace,
            }}
          />
        </div>

        <div
          style={{
            position: "absolute",
            left: 90,
            bottom: 40,
            width: 460,
            height: 300,
            borderRadius: 14,
            background: "#FBFAF6",
            boxShadow: "0 20px 40px rgba(0,0,0,0.28)",
            opacity: doc2Opacity,
            transform: `translateY(${doc2Y}px) rotate(${doc2Rot}deg)`,
            zIndex: 2,
          }}
        />

        <div
          style={{
            position: "absolute",
            left: 70,
            bottom: 40,
            width: 500,
            height: 320,
            borderRadius: 16,
            background: V2.paper,
            boxShadow: "0 34px 60px rgba(0,0,0,0.42)",
            opacity: docOpacity,
            transform: `translateY(${docY}px) scale(${docScale})`,
            transformOrigin: "center bottom",
            zIndex: 3,
            padding: "48px 44px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
          }}
        >
          <div style={{ position: "absolute", top: 44, left: 44, right: 44 }}>
            <div style={{ height: 12, borderRadius: 6, background: "#E4E2D8", width: "70%", marginBottom: 16 }} />
            <div style={{ height: 12, borderRadius: 6, background: "#EAE8DE", width: "88%", marginBottom: 16 }} />
            <div style={{ height: 12, borderRadius: 6, background: "#EAE8DE", width: "52%" }} />
          </div>
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 700,
              fontSize: 58,
              lineHeight: 1.04,
              letterSpacing: -1.2,
              color: V2.ink,
            }}
          >
            {title}
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: -310,
            textAlign: "center",
            fontSize: 128,
            lineHeight: 1,
            zIndex: 5,
            transform: `translateY(${emojiY}px) scale(${emojiScale})`,
          }}
        >
          {emoji}
        </div>

        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            width: 640,
            height: 190,
            borderRadius: "8px 8px 16px 16px",
            background: "linear-gradient(180deg, #DEDBD1 0%, #C9C6BB 100%)",
            boxShadow: "0 -6px 18px rgba(0,0,0,0.12) inset, 0 22px 40px rgba(0,0,0,0.35)",
            transformOrigin: "bottom center",
            transform: `rotateX(${flapRot}deg)`,
            zIndex: 4,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

export const pastaDefaults: z.infer<typeof pastaSchema> = {
  title: "Começamos pesado",
  emoji: "🔥",
  reducedMotion: undefined,
};

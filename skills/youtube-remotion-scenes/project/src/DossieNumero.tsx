import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { SANS, HAND, V2, Bokeh, brl, indigoBg, shouldReduceMotion } from "./dossie-kit";

export const numeroSchema = z.object({
  target: z.number(),
  caption: z.string(),
  captionHighlight: z.string(),
  emoji: z.string(),
  reducedMotion: z.boolean().optional(),

  transparent: z.boolean().optional(),

  anchor: z.enum(["top", "bottom"]).optional(),
});

const splitHighlight = (phrase: string, hit: string) => {
  if (!hit) return [phrase, "", ""] as const;
  const i = phrase.toLowerCase().indexOf(hit.toLowerCase());
  if (i < 0) return [phrase, "", ""] as const;
  return [phrase.slice(0, i), phrase.slice(i, i + hit.length), phrase.slice(i + hit.length)] as const;
};

export const DossieNumero: React.FC<z.infer<typeof numeroSchema>> = ({
  target,
  caption,
  captionHighlight,
  emoji,
  reducedMotion,
  transparent,
  anchor,
}) => {
  const atTop = transparent && anchor === "top";
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reduced = shouldReduceMotion(reducedMotion);

  const enter = reduced
    ? 1
    : spring({ frame: frame - 3, fps, config: { damping: 12, mass: 0.5, stiffness: 170 } });
  const enterScale = interpolate(enter, [0, 1], [0.6, 1]);
  const enterOpacity = interpolate(enter, [0, 0.5], [0, 1], { extrapolateRight: "clamp" });

  const COUNT_START = 5;
  const COUNT_DUR = 14;
  const value = reduced
    ? target
    : interpolate(frame - COUNT_START, [0, COUNT_DUR], [0, target], {
        easing: Easing.out(Easing.cubic),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  const PUNCH_AT = COUNT_START + COUNT_DUR;
  const punch = reduced
    ? 0
    : spring({ frame: frame - PUNCH_AT, fps, config: { damping: 11, mass: 0.5, stiffness: 200 } });
  const punchScale = interpolate(punch, [0, 0.5, 1], [1, 1.15, 1]);

  const cardEnter = reduced
    ? 1
    : spring({ frame: frame - 26, fps, config: { damping: 13, mass: 0.5, stiffness: 170 } });
  const cardY = interpolate(cardEnter, [0, 1], [70, 0]);
  const cardOpacity = interpolate(cardEnter, [0, 0.5], [0, 1], { extrapolateRight: "clamp" });

  const HL_START = 40;
  const paint = reduced
    ? 1
    : interpolate(frame - HL_START, [0, 10], [0, 1], {
        easing: Easing.inOut(Easing.cubic),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  const [before, hit, after] = splitHighlight(caption, captionHighlight);

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : indigoBg,
        justifyContent: transparent ? (atTop ? "flex-start" : "flex-end") : "center",
        alignItems: atTop ? "flex-start" : "center",
        overflow: "hidden",
        paddingTop: atTop ? 70 : 0,
        paddingLeft: atTop ? 90 : 0,
        paddingBottom: transparent && !atTop ? 80 : 0,
      }}
    >
      {!transparent && <Bokeh reduced={reduced} />}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: atTop ? "flex-start" : "center",
          transform: transparent ? (atTop ? "scale(0.5)" : "scale(0.58)") : "none",
          transformOrigin: atTop ? "top left" : "bottom center",
        }}
      >

      <div
        style={{
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 300,
          lineHeight: 1,
          letterSpacing: -8,
          color: "#FFFFFF",

          textShadow: transparent
            ? "0 0 4px #000, 0 0 4px #000, 0 0 12px rgba(0,0,0,0.7), 0 6px 16px rgba(0,0,0,0.9), 3px 3px 0 rgba(0,0,0,0.5)"
            : "0 18px 50px rgba(0,0,0,0.45)",
          opacity: enterOpacity,
          transform: `scale(${enterScale * punchScale})`,
        }}
      >
        {brl(value)}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 26,
          marginTop: 56,
          padding: "30px 46px",
          borderRadius: 22,
          background: V2.paper,
          boxShadow: transparent
            ? "0 0 0 2px rgba(0,0,0,0.25), 0 20px 50px rgba(0,0,0,0.7), 0 6px 16px rgba(0,0,0,0.6)"
            : "0 30px 60px rgba(0,0,0,0.5), 0 6px 18px rgba(0,0,0,0.3)",
          opacity: cardOpacity,
          transform: `translateY(${cardY}px)`,
        }}
      >
        <div style={{ fontSize: 76, lineHeight: 1 }}>{emoji}</div>
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: 52,
            lineHeight: 1.1,
            color: V2.ink,
          }}
        >
          {before}
          <span style={{ position: "relative", display: "inline-block" }}>
            <span
              style={{
                position: "absolute",
                left: -6,
                right: -6,
                top: "14%",
                bottom: "8%",
                background: V2.highlight,
                width: `calc(${paint * 100}% + 12px)`,
                borderRadius: 3,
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

export const numeroDefaults: z.infer<typeof numeroSchema> = {
  target: 10000,
  caption: "pessoas que seguiram o processo",
  captionHighlight: "seguiram o processo",
  emoji: "📊",
  reducedMotion: undefined,
};

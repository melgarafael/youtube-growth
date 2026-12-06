import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { SANS, HAND, V2, Bokeh, indigoBg, shouldReduceMotion } from "./dossie-kit";

export const cenaFastSchema = z.object({
  emoji: z.string(),
  title: z.string(),
  annotation: z.string(),
  annotationHighlight: z.string(),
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

export const DossieCenaFast: React.FC<z.infer<typeof cenaFastSchema>> = ({
  emoji,
  title,
  annotation,
  annotationHighlight,
  reducedMotion,
  transparent,
  anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reduced = shouldReduceMotion(reducedMotion);
  const atTop = transparent && anchor === "top";

  const rise = reduced
    ? 1
    : spring({ frame, fps, config: { damping: 11, mass: 0.5, stiffness: 190 } });
  const docY = interpolate(rise, [0, 1], [360, 0]);
  const docScale = interpolate(rise, [0, 0.6, 1], [0.82, 1.05, 1]);
  const docOpacity = interpolate(rise, [0, 0.3], [0, 1], { extrapolateRight: "clamp" });

  const fadeIn = (delay: number, dur = 8) =>
    reduced
      ? 1
      : interpolate(frame - delay, [0, dur], [0, 1], {
          easing: Easing.out(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  const emojiIn = fadeIn(5);
  const titleIn = fadeIn(8);
  const annoIn = fadeIn(14);

  const HL_START = 26;
  const paint = reduced
    ? 1
    : interpolate(frame - HL_START, [0, 10], [0, 1], {
        easing: Easing.inOut(Easing.cubic),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  const [annoBefore, annoHit, annoAfter] = splitHighlight(annotation, annotationHighlight);

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : indigoBg,
        justifyContent: transparent ? (atTop ? "flex-start" : "flex-end") : "center",
        alignItems: atTop ? "flex-start" : "center",
        overflow: "hidden",
        padding: transparent ? "70px 90px" : 0,
      }}
    >
      {!transparent && <Bokeh reduced={reduced} />}

      <div
        style={{
          position: "relative",
          width: transparent ? 900 : 1180,
          padding: transparent ? "56px 68px 64px" : "96px 110px 110px",
          borderRadius: 28,
          background: V2.paper,
          boxShadow: transparent
            ? "0 0 0 2px rgba(0,0,0,0.2), 0 26px 60px rgba(0,0,0,0.75), 0 8px 20px rgba(0,0,0,0.6)"
            : "0 50px 90px rgba(0,0,0,0.55), 0 8px 24px rgba(0,0,0,0.35)",
          opacity: docOpacity,
          transform: `translateY(${docY}px) scale(${docScale * (transparent ? 0.6 : 1)})`,
          transformOrigin: atTop ? "top left" : "center bottom",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            width: 88,
            height: 88,
            background: "linear-gradient(225deg, #FBFAF7 0%, #E7E5DC 100%)",
            clipPath: "polygon(100% 0, 0 0, 100% 100%)",
            borderTopRightRadius: 28,
            boxShadow: "-2px 2px 6px rgba(0,0,0,0.12)",
          }}
        />

        <div
          style={{
            fontSize: 130,
            lineHeight: 1,
            marginBottom: 28,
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
            fontSize: 92,
            lineHeight: 1.04,
            letterSpacing: -1.5,
            color: V2.ink,
            opacity: titleIn,
            transform: `translateY(${(1 - titleIn) * 14}px)`,
          }}
        >
          {title}
        </div>

        <div
          style={{
            fontFamily: HAND,
            fontWeight: 400,
            fontSize: 62,
            lineHeight: 1.18,
            color: V2.inkSoft,
            marginTop: 48,
            maxWidth: 940,
            opacity: annoIn,
          }}
        >
          {annoBefore}
          <span style={{ position: "relative", display: "inline-block" }}>
            <span
              style={{
                position: "absolute",
                left: -6,
                right: -6,
                top: "12%",
                bottom: "6%",
                background: V2.highlight,
                width: `calc(${paint * 100}% + 12px)`,
                borderRadius: 3,
                transform: "rotate(-0.6deg)",
                zIndex: 0,
              }}
            />
            <span style={{ position: "relative", zIndex: 1 }}>{annoHit}</span>
          </span>
          {annoAfter}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const cenaFastDefaults: z.infer<typeof cenaFastSchema> = {
  emoji: "😓",
  title: "A maioria trava no primeiro passo",
  annotation: "sem processo, todo resultado vira sorte",
  annotationHighlight: "vira sorte",
  reducedMotion: undefined,
};

import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadSans } from "@remotion/google-fonts/Inter";
import { clamp, Flash, OUT, useImpact } from "./fx";

const MONO = loadMono("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
const SANS = loadSans("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const seteFormasSchema = z.object({

  header: z.string(),

  items: z.array(z.string()),

  saltos: z.array(z.object({ at: z.number(), idx: z.number() })),

  badgeLabel: z.string(),
  badgeAt: z.number(),
  badgeIdx: z.number(),

  total: z.number(),
  impactFrame: z.number(),
  durF: z.number(),
  side: z.enum(["left", "right"]),
  width: z.number(),
  top: z.number(),

  baseOpacity: z.number(),

  colorOn: z.string(),

  colorOff: z.string(),

  colorBg: z.string(),
});
export type Props = z.infer<typeof seteFormasSchema>;

const PAD = 20;
const ROW = 50;
const BADGE_ROW = 40;
const FS_ITEM = 32;
const FS_HEAD = 28;
const FS_BADGE = 28;

export const HudSeteFormas: React.FC<Props> = ({
  header, items, saltos, badgeLabel, badgeAt, badgeIdx, total,
  impactFrame, durF, side, width, top, baseOpacity, colorOn, colorOff, colorBg,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: 1.4, pulse: 0.055, flashDur: 10,
  });

  const acendeEm = items.map((_, i) => {
    const s = saltos.find((x) => x.idx === i);
    return s ? s.at : -1;
  });

  const feitos = saltos.filter((s) => frame >= s.at).length;

  const ultimo = saltos.reduce<number | null>((best, s) => {
    const d = frame - s.at;
    return d >= 0 && (best === null || d < best) ? d : best;
  }, null);
  const brilho = ultimo === null ? 0 : interpolate(ultimo, [0, 6, 40], [0.5, 1, 0], clamp);

  const popAt = saltos.reduce((acc, s) => (frame >= s.at && s.at > acc ? s.at : acc), -999);
  const pop = interpolate(
    spring({ frame: frame - popAt, fps, config: { damping: 11, mass: 0.5, stiffness: 230 } }),
    [0, 0.45, 1], [0, 0.05, 0], clamp,
  );

  const opPainel =
    interpolate(frame, [1, 10], [0, 1], clamp) *
    interpolate(frame, [durF - 8, durF - 2], [1, 0], clamp);
  const opTinta = baseOpacity + brilho * (1 - baseOpacity);

  const badgeP = badgeLabel
    ? interpolate(frame - badgeAt, [0, 8], [0, 1], { ...clamp, easing: OUT })
    : 0;
  const badgePisca =
    badgeLabel && frame >= badgeAt
      ? 0.72 + 0.28 * Math.max(0, 1 - (frame - badgeAt) / 26) * (frame % 8 < 4 ? 1 : 0.35)
      : 0;

  return (
    <AbsoluteFill style={{ background: "transparent" }}>
      <div
        style={{
          position: "absolute",
          top,
          left: side === "left" ? 72 : undefined,
          right: side === "right" ? 72 : undefined,
          width,
          padding: PAD,
          opacity: opPainel,
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pop + pulse})`,
          transformOrigin: side === "left" ? "top left" : "top right",

          background: `${colorBg}F2`,
          border: "1px solid rgba(255,255,255,0.10)",
          borderRadius: 14,
          boxShadow: "0 18px 44px rgba(0,0,0,0.62)",
        }}
      >
        <div style={{ opacity: opTinta }}>
        <div
          style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            marginBottom: 14, height: 42,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 22, height: 2, background: colorOn }} />
            <div
              style={{
                fontFamily: MONO, fontWeight: 700, fontSize: FS_HEAD, letterSpacing: 1.8,
                color: colorOn, whiteSpace: "nowrap",
              }}
            >
              {header}
            </div>
          </div>
          <div
            style={{
              fontFamily: MONO, fontWeight: 700, fontSize: 34, lineHeight: 1,
              color: colorOn, textShadow: `0 0 ${6 + brilho * 16}px ${colorOn}77`,
            }}
          >
            {feitos}
            <span style={{ opacity: 0.42, fontSize: FS_HEAD }}>/{total}</span>
          </div>
        </div>

        {items.map((label, i) => {
          const at = acendeEm[i];

          const cov = at < 0 ? 0 : interpolate(frame - at, [0, 6], [0, 1], { ...clamp, easing: OUT });
          const on = cov > 0.001;
          const flashItem = at < 0 ? 0 : interpolate(frame - at, [0, 5, 30], [0, 1, 0], clamp);
          return (
            <div key={`${i}-${label}`}>
              <div
                style={{
                  height: ROW, display: "flex", alignItems: "center", gap: 12,
                }}
              >
                <div
                  style={{
                    width: 14, height: 2, flexShrink: 0,
                    background: on ? colorOn : colorOff,
                    opacity: on ? 1 : 0.7,
                  }}
                />
                <span
                  style={{
                    position: "relative", display: "inline-block",
                    fontFamily: SANS, fontWeight: on ? 800 : 600, fontSize: FS_ITEM,
                    lineHeight: 1.1, letterSpacing: 0.2, whiteSpace: "pre",
                  }}
                >
                  <span style={{ position: "relative", zIndex: 0, color: colorOff }}>{label}</span>
                  {on && (
                    <>
                      <span
                        style={{
                          position: "absolute", left: -7, right: -7, bottom: -5,
                          height: `${cov * 118}%`, background: colorOn, borderRadius: 3,
                          zIndex: 1,
                          boxShadow: `0 0 ${flashItem * 20}px ${colorOn}88`,
                        }}
                      />
                      <span
                        style={{
                          position: "absolute", left: 0, bottom: -5, width: "100%",
                          height: `${cov * 118}%`, overflow: "hidden", zIndex: 2,
                        }}
                      >
                        <span
                          style={{
                            position: "absolute", left: 0, bottom: 5,
                            color: colorBg, whiteSpace: "pre", textShadow: "none",
                          }}
                        >
                          {label}
                        </span>
                      </span>
                    </>
                  )}
                </span>
              </div>

              {i === badgeIdx && (
                <div style={{ height: BADGE_ROW * badgeP, display: "flex", alignItems: "center", paddingLeft: 26, overflow: "hidden" }}>
                  {badgeP > 0.01 && (
                    <div
                      style={{
                        fontFamily: SANS, fontWeight: 700, fontSize: FS_BADGE, lineHeight: 1.05,
                        letterSpacing: 0.2, color: colorOn, opacity: badgeP * badgePisca,
                        border: `1px solid ${colorOn}66`, borderRadius: 6,
                        padding: "3px 10px", whiteSpace: "nowrap",
                        transform: `translateX(${(1 - badgeP) * -12}px)`,
                      }}
                    >
                      {badgeLabel}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
        </div>
      </div>

      <Flash opacity={flash * 0.4} color={colorOn} at={`${(72 + width / 2) / 19.2}% 26%`} />
    </AbsoluteFill>
  );
};

export const seteFormasDefaults: Props = {
  header: "SEU REPERTÓRIO",
  items: [
    "Prestar serviço",
    "Ser pago por marcas",
    "Parceria e afiliação",
    "Produto próprio",
    "Vender conhecimento",
    "Ser disputado",
    "Ser o rosto da operação",
  ],
  saltos: [
    { at: 262, idx: 0 },
    { at: 606, idx: 4 },
    { at: 1515, idx: 2 },
  ],
  badgeLabel: "4 em 1 semana",
  badgeAt: 471,
  badgeIdx: 0,
  total: 7,
  impactFrame: 1515,
  durF: 1548,
  side: "left",
  width: 470,
  top: 64,
  baseOpacity: 0.75,
  colorOn: "#D4A857",
  colorOff: "#6B6252",
  colorBg: "#08090A",
};

export const calcSeteFormas = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 1548)),
});

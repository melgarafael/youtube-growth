import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, PISO, Ricochet, Scrim, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const vereditoSchema = z.object({

  words: z.string(),

  strikeFrom: z.number(),

  accentWord: z.string(),

  impactFrame: z.number(),
  durF: z.number(),

  color: z.string(),

  scrim: z.number(),
  transparent: z.boolean(),

  anchor: z.enum(["center", "left", "right"]),
  scale: z.number(),
});
type Props = z.infer<typeof vereditoSchema>;

const BASE = 52;
const STRIKE = KIN.red;
const HALO = "0 0 2px #000, 0 0 6px #000, 0 0 16px rgba(0,0,0,0.95), 0 8px 22px rgba(0,0,0,0.95)";

export const MotionVeredito: React.FC<Props> = ({
  words, strikeFrom, accentWord, impactFrame, durF, color, scrim, transparent, anchor, scale,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const left = anchor === "left";
  const right = anchor === "right";
  const lado = left || right;

  const toks = words.split("|").map((s) => s.trim()).filter(Boolean);
  const n = toks.length;

  const S = Math.max(scale, PISO / BASE);
  const fs = BASE * S;

  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: 1.2, flashDur: 7, pulse: 0,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(9, durF - SAIDA);
  const op = interpolate(frame, [1, 8, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const STAGGER = Math.max(2, Math.min(4, Math.floor((durF - 31) / Math.max(1, n - 1))));

  const first = strikeFrom < 0 ? 0 : Math.min(Math.max(0, strikeFrom), n - 1);
  const STEP = 10 / Math.max(1, n - first);
  const RUN = Math.max(3, STEP * 2);

  const acc = accentWord.trim().toLowerCase();

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        overflow: "hidden",
        justifyContent: "center",
        alignItems: left ? "flex-start" : right ? "flex-end" : "center",

        padding: left ? "0 0 190px 84px" : right ? "0 84px 190px 0" : 0,
      }}
    >
      {scrim > 0 && (
        <Scrim

          cx={left ? 17 : right ? 83 : 50}
          cy={lado ? 41 : 50}
          rx={lado ? 26 : 46}
          ry={lado ? 24 : 34}
          intensity={scrim}
        />
      )}

      <div
        style={{
          transform: `translate(${shakeX}px, ${shakeY}px)`,
          transformOrigin: left ? "left center" : right ? "right center" : "center",
          opacity: op,
        }}
      >
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: fs,
            lineHeight: 1.14,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: left ? "flex-start" : right ? "flex-end" : "center",
            rowGap: fs * 0.1,

            maxWidth: Math.min((lado ? 515 : 1200) * S, lado ? 516 : 1640),
          }}
        >
          {toks.map((t, i) => {
            const p = spring({
              frame: frame - i * STAGGER,
              fps,
              config: { damping: 13, mass: 0.45, stiffness: 250 },
            });

            const wop = interpolate(p, [0, 0.35], [0, 1], clamp);
            const dx = interpolate(p, [0, 1], [26 * S, 0], clamp);
            const sc = interpolate(p, [0, 0.55, 1], [0.72, 1.05, 1], clamp);
            const blur = interpolate(p, [0, 0.5], [3.2, 0], clamp);

            const isAcc = acc.length > 0 && t.toLowerCase() === acc;

            const bump = isAcc
              ? interpolate(
                  spring({
                    frame: frame - i * STAGGER - 3,
                    fps,
                    config: { damping: 9, mass: 0.4, stiffness: 260 },
                  }),
                  [0, 0.45, 1],
                  [0, 0.22, 0],
                  clamp,
                )
              : 0;

            const struck = i >= first;
            const sp = struck
              ? interpolate(frame - impactFrame - (i - first) * STEP, [0, RUN], [0, 1], {
                  ...clamp,
                  easing: OUT,
                })
              : 0;

            const h = Math.max(3, Math.round(4 * S));
            return (
              <span
                key={i}
                style={{
                  position: "relative",
                  display: "inline-block",

                  margin: "0 0.15em",

                  opacity: wop * (1 - 0.15 * sp),
                  transform: `translateX(${dx}px) scale(${sc + bump})`,
                  filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
                  color: isAcc ? color : "#fff",
                  textShadow: isAcc ? `${HALO}, 0 0 24px ${color}88` : HALO,
                  whiteSpace: "pre",
                }}
              >
                {t}
                {sp > 0 && (
                  <>
                    <span
                      style={{
                        position: "absolute",
                        left: "-0.15em",
                        top: "50%",
                        marginTop: -h * 2,
                        height: h * 4,
                        width: `calc(${sp} * (100% + 0.30em))`,
                        background: `linear-gradient(to bottom, transparent, ${STRIKE}66 36%, ${STRIKE}66 64%, transparent)`,
                        pointerEvents: "none",
                      }}
                    />
                    <span
                      style={{
                        position: "absolute",
                        left: "-0.15em",
                        top: "50%",
                        marginTop: -h / 2,
                        height: h,
                        width: `calc(${sp} * (100% + 0.30em))`,
                        background: STRIKE,
                        borderRadius: 1,
                        boxShadow: `0 0 10px ${STRIKE}, 0 0 2px #000`,
                        pointerEvents: "none",
                      }}
                    />
                  </>
                )}
              </span>
            );
          })}
        </div>
      </div>

      <div style={{ position: "absolute", left: left ? "17%" : right ? "83%" : "50%", top: lado ? "41%" : "50%" }}>
        <Ricochet
          frame={frame}
          fps={fps}
          impactFrame={impactFrame + 6}
          colors={[STRIKE, "#fff"]}
          count={6}
          spread={70}
        />
      </div>

      <Flash opacity={flash * 0.3} color={STRIKE} at={left ? "20% 41%" : right ? "80% 41%" : "50% 50%"} />
    </AbsoluteFill>
  );
};

export const vereditoDefaults: Props = {
  words: "NENHUMA|DAS|17|É|A RESPOSTA",
  strikeFrom: -1,
  accentWord: "17",

  impactFrame: 22,
  durF: 44,
  color: KIN.gold,
  scrim: 0.45,
  transparent: true,
  anchor: "left",
  scale: 1,
};

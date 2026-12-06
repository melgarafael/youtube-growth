import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, Ricochet, Scrim, SNAP, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const desbancaSchema = z.object({
  losers: z.array(z.string()).default(["VIBE CODING", "AGÊNCIA DE IA", "SITE COM IA"]),
  winner: z.string().default("ATENDIMENTO E VENDAS COM IA"),
  winnerSub: z.string().default("25,5 MILHÕES DE EMPRESAS ESPERANDO"),

  beats: z.array(z.number()).default([29, 83, 122]),
  impactFrame: z.number().default(145),
  durF: z.number().default(170),
  color: z.string().default(KIN.cyan),
  winColor: z.string().default(KIN.green),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("center"),
});
type Props = z.infer<typeof desbancaSchema>;

const CARD_W = 500, CARD_H = 190, GAP = 40;
const WIN_W = 1320, WIN_H = 260;

const COL_L = 70;
const COL_W = 670;
const COL_T = 54;
const ROW_PAD = 24, ROW_GAP = 12, WIN_GAP = 26;

const fit = (chars: number, avail: number, min: number, max: number, k: number) =>
  Math.round(Math.max(min, Math.min(max, avail / Math.max(1, chars * k))));

const colMetrics = (losers: string[], winner: string, winnerSub: string) => {
  const fs = fit(Math.max(...losers.map((l) => l.length), 1), COL_W - ROW_PAD * 2, 28, 38, 0.62);
  const rowH = Math.round(fs * 1.18) + 30;
  const losersH = losers.length * rowH + Math.max(0, losers.length - 1) * ROW_GAP;
  const winFs = fit(winner.length, COL_W - 52, 28, 46, 0.66);
  const winSubFs = fit(winnerSub.length, COL_W - 52, 28, 32, 0.58);
  const winTop = COL_T + losersH + WIN_GAP;

  const winH = 50 + Math.round(winFs * 1.04) + (winnerSub ? 14 + Math.round(winSubFs * 1.15) : 0);
  return { fs, rowH, losersH, winFs, winSubFs, winTop, winH, cx: COL_L + COL_W / 2 };
};

export const MotionDesbanca: React.FC<Props> = ({
  losers, winner, winnerSub, beats, impactFrame, durF, color, winColor, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.6 : 3.2, pulse: 0.1,
  });

  const op = interpolate(frame, [1, 8, durF - 10, durF - 2], [0, 1, 1, 0], clamp);

  const totalW = losers.length * CARD_W + (losers.length - 1) * GAP;
  const m = colMetrics(losers, winner, winnerSub);

  const winCy = m.winTop + m.winH / 2;

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        fontFamily: SANS,
        opacity: op,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`,
        justifyContent: atTop ? "flex-start" : "center",
        alignItems: atTop ? "flex-start" : "center",
        paddingTop: atTop ? COL_T : 0,
        paddingLeft: atTop ? COL_L : 0,
      }}
    >
      {!transparent && <Vignette color={winColor} />}
      {atTop && (
        <Scrim cx={Math.round((m.cx / 1920) * 100)} cy={Math.round(((COL_T + m.winTop + m.winH) / 2 / 1080) * 100)}
          rx={28} ry={Math.round((((m.winTop + m.winH - COL_T) / 2 + 90) / 1080) * 100)} intensity={0.86} />
      )}

      {atTop ? (

        <div style={{ width: COL_W, position: "relative" }}>
          {losers.map((l, i) => {
            const nasce = spring({
              frame: frame - 2 - i * 3, fps,
              config: { damping: 13, mass: 0.5, stiffness: 190 },
            });
            const beat = beats[i] ?? 10 + i * 14;

            const cai = interpolate(frame - beat, [0, 16], [0, 1], { ...clamp, easing: SUCK });
            const morto = interpolate(frame - beat, [0, 7], [0, 1], clamp);
            return (
              <div
                key={i}
                style={{
                  width: COL_W,
                  minHeight: m.rowH,
                  marginBottom: i === losers.length - 1 ? 0 : ROW_GAP,
                  display: "flex",
                  alignItems: "center",
                  padding: `0 ${ROW_PAD}px`,
                  boxSizing: "border-box",
                  borderRadius: 16,
                  border: `3px solid ${color}`,

                  background: `linear-gradient(160deg, ${color}30, ${KIN.bg}A6)`,
                  boxShadow: `0 0 30px ${color}55, inset 0 0 24px ${color}14`,
                  color: "#fff",
                  fontWeight: 800,
                  fontSize: m.fs,
                  letterSpacing: 0.2,
                  lineHeight: 1.12,
                  textShadow: "0 2px 10px rgba(0,0,0,0.85)",
                  opacity: interpolate(nasce, [0, 1], [0, 1]) * (1 - morto),
                  filter: `grayscale(${morto}) blur(${cai * 5}px)`,
                  transform: `translate(${interpolate(nasce, [0, 1], [-26, 0]) - cai * 860}px, ${cai * 40}px)
                              rotate(${cai * (i % 2 ? 5 : -5)}deg)
                              scale(${interpolate(nasce, [0, 0.6, 1], [0.9, 1.03, 1])})`,
                }}
              >
                {l}
              </div>
            );
          })}

          <WinnerCard
            frame={frame} fps={fps} impactFrame={impactFrame}
            winner={winner} winnerSub={winnerSub} winColor={winColor}
            w={COL_W} mt={WIN_GAP} fs={m.winFs} subFs={m.winSubFs} wrap
          />
        </div>
      ) : (
        <div style={{ transform: "scale(1)", transformOrigin: "top center" }}>
          <div style={{ display: "flex", gap: GAP, width: totalW, justifyContent: "center" }}>
            {losers.map((l, i) => {
              const nasce = spring({
                frame: frame - 2 - i * 3, fps,
                config: { damping: 13, mass: 0.5, stiffness: 190 },
              });
              const beat = beats[i] ?? 10 + i * 14;

              const cai = interpolate(frame - beat, [0, 16], [0, 1], { ...clamp, easing: SUCK });
              const morto = interpolate(frame - beat, [0, 7], [0, 1], clamp);
              return (
                <div
                  key={i}
                  style={{
                    width: CARD_W,
                    height: CARD_H,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    padding: "0 26px",
                    boxSizing: "border-box",
                    borderRadius: 18,

                    border: `3px solid ${color}`,
                    background: `linear-gradient(160deg, ${color}1F, ${color}08)`,
                    boxShadow: `0 0 34px ${color}55, inset 0 0 26px ${color}14`,
                    color: "#fff",
                    fontWeight: 800,
                    fontSize: 46,
                    letterSpacing: 0.4,
                    lineHeight: 1.05,
                    opacity: interpolate(nasce, [0, 1], [0, 1]) * (1 - morto),
                    filter: `grayscale(${morto}) blur(${cai * 5}px)`,
                    transform: `translateY(${interpolate(nasce, [0, 1], [26, 0]) + cai * 420}px)
                              rotate(${cai * (i % 2 ? 7 : -7)}deg)
                              scale(${interpolate(nasce, [0, 0.6, 1], [0.86, 1.04, 1])})`,
                  }}
                >
                  {l}
                </div>
              );
            })}
          </div>

          <WinnerCard
            frame={frame} fps={fps} impactFrame={impactFrame}
            winner={winner} winnerSub={winnerSub} winColor={winColor}
          />
        </div>
      )}

      <div style={{
        position: "absolute",
        left: atTop ? m.cx : "50%",
        top: atTop ? winCy : "68%",
      }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
          colors={[winColor, KIN.gold]} spread={atTop ? 95 : 185} count={14} />
      </div>
      <Flash opacity={flash} color={winColor} at={atTop ? `${m.cx}px ${Math.round(winCy)}px` : "50% 66%"} />
    </AbsoluteFill>
  );
};

const WinnerCard: React.FC<{
  frame: number; fps: number; impactFrame: number;
  winner: string; winnerSub: string; winColor: string;
  w?: number; mt?: number; fs?: number; subFs?: number; wrap?: boolean;
}> = ({
  frame, fps, impactFrame, winner, winnerSub, winColor,
  w = WIN_W, mt = 56, fs = 58, subFs = 36, wrap = false,
}) => {

  const acende = spring({
    frame: frame - impactFrame, fps,
    config: { damping: 11, mass: 0.5, stiffness: 210 },
  });
  const luz = interpolate(acende, [0, 1], [0, 1], clamp);
  const escala = interpolate(
    interpolate(frame - impactFrame, [0, 12], [0, 1], { ...clamp, easing: SNAP }),
    [0, 1], [0.94, 1], clamp,
  );

  const preOp = interpolate(frame, [6, 18], [0, 0.3], clamp);

  return (
    <div
      style={{
        width: w,

        height: wrap ? undefined : WIN_H,
        margin: `${mt}px auto 0`,

        ...(wrap ? { padding: "22px 26px", boxSizing: "border-box" as const } : {}),
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 14,
        borderRadius: 22,
        border: `${3 + luz * 2}px solid ${winColor}`,

        background: wrap
          ? `linear-gradient(160deg, ${winColor}${luz > 0.3 ? "33" : "16"}, ${KIN.bg}B3)`
          : `linear-gradient(160deg, ${winColor}${luz > 0.3 ? "2E" : "12"}, ${winColor}08)`,
        boxShadow: `0 0 ${34 + luz * 62}px ${winColor}${luz > 0.3 ? "AA" : "44"},
                    inset 0 0 ${20 + luz * 40}px ${winColor}22`,
        opacity: Math.max(preOp, luz),
        transform: `scale(${escala})`,
      }}
    >
      <div style={{ color: "#fff", fontWeight: 800, fontSize: fs, letterSpacing: 0.3,
                    textAlign: "center", padding: wrap ? 0 : "0 28px", lineHeight: 1.04,
                    whiteSpace: wrap ? "normal" : "nowrap" }}>
        {winner}
      </div>
      {winnerSub ? (
        <div style={{ color: winColor, fontWeight: 800, fontSize: subFs, letterSpacing: 2,
                      textAlign: wrap ? "center" : undefined,
                      lineHeight: wrap ? 1.15 : undefined,
                      whiteSpace: wrap ? "normal" : "nowrap",
                      opacity: interpolate(frame - impactFrame, [4, 14], [0, 1], clamp) }}>
          {winnerSub}
        </div>
      ) : null}
    </div>
  );
};

export const desbancaDefaults: Props = {
  losers: ["VIBE CODING", "AGÊNCIA DE IA", "SITE COM IA"],
  winner: "ATENDIMENTO E VENDAS COM IA",
  winnerSub: "25,5 MILHÕES DE EMPRESAS ESPERANDO",
  beats: [29, 83, 122],
  impactFrame: 145,
  durF: 170,
  color: KIN.cyan,
  winColor: KIN.green,
  anchor: "center",
};

export const calcDesbanca = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 120)),
});

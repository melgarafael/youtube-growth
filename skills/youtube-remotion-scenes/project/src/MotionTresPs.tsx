import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, PISO, Ricochet, Scrim, SNAP, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const tresPsSchema = z.object({
  p1: z.string(), p2: z.string(), p3: z.string(),
  v1: z.string(), v2: z.string(), v3: z.string(),
  chip: z.string(),
  preenchido: z.boolean(),
  impactFrame: z.number(),
  durF: z.number(),
  color: z.string(),
  scrim: z.boolean(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "right"]),
  scale: z.number(),
});
type Props = z.infer<typeof tresPsSchema>;

const COL_W = 720, COL_L = 1140, COL_T = 104, COL_H = 560;
const SPINE_X = 34;
const GX = 70, GW = 620, GH = 112;
const GY = [84, 206, 328];
const GCY = GY.map((y) => y + GH / 2);
const SEAT_T = 452, SEAT_H = 86;
const SEAT_CY = SEAT_T + SEAT_H / 2;
const CHIP_H = 62;
const HIT = { x: GX + GW / 2, y: 42 };

export const MotionTresPs: React.FC<Props> = ({
  p1, p2, p3, v1, v2, v3, chip, preenchido,
  impactFrame, durF, color, scrim, transparent, anchor, scale,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const over = anchor === "right";
  const s = Math.max(0.2, scale) * (over ? 1 : 1.28);
  const minFs = PISO / s;

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: over ? 1.7 : 3.2, pulse: 0.07, flashDur: 8,
  });

  const labels = [p1, p2, p3];
  const vals = [v1, v2, v3];
  const cores = [color, KIN.cyan, KIN.green];

  const LOCK = [impactFrame + 8, impactFrame + 20, impactFrame + 32];
  const SEAT_AT = impactFrame + 46;

  const fsLabel = fit(Math.max(...labels.map((l) => l.length), 1), GW - 56, minFs, 52, 0.62);

  const fsVal = fit(Math.max(...vals.map((v) => v.length), 1), GW - 56, minFs, 46, 0.70);
  const fsTag = Math.max(minFs, 30);
  const fsChip = Math.max(minFs, 30);
  const chipW = 48 + chip.length * fsChip * 0.70;

  const voo = interpolate(frame - 8, [0, Math.max(6, impactFrame - 8)], [0, 1], { ...clamp, easing: SUCK });
  const START = { x: COL_W + 210, y: 26 };
  const flyX = interpolate(voo, [0, 1], [START.x, HIT.x]);
  const flyY = interpolate(voo, [0, 1], [START.y, HIT.y]);

  const rep = spring({ frame: frame - impactFrame, fps, config: { damping: 9, mass: 0.5, stiffness: 150 } });
  const REPEL = { x: COL_W - 128, y: 18 };
  const repX = interpolate(rep, [0, 1], [0, REPEL.x - HIT.x], clamp);
  const repY = interpolate(rep, [0, 1], [0, REPEL.y - HIT.y], clamp);

  const assenta = interpolate(frame - SEAT_AT, [0, 16], [0, 1], { ...clamp, easing: SNAP });
  const baseX = flyX + repX, baseY = flyY + repY;
  const chipX = baseX + (GX + GW / 2 - baseX) * assenta;
  const chipY = baseY + (SEAT_CY - baseY) * assenta;
  const chipRot = interpolate(rep, [0, 0.5, 1], [0, -26, -19], clamp) * (1 - assenta)
    + interpolate(assenta, [0, 0.7, 1], [0, 6, 0], clamp);

  const flyXPrev = interpolate(
    interpolate(frame - 9, [0, Math.max(6, impactFrame - 8)], [0, 1], { ...clamp, easing: SUCK }),
    [0, 1], [START.x, HIT.x]);
  const chipBlur = frame < impactFrame ? Math.min(6, Math.abs(flyX - flyXPrev) * 0.16) : 0;
  const bateu = frame >= impactFrame;
  const chipCor = bateu && frame < impactFrame + 12 ? KIN.red : (assenta > 0.6 ? color : KIN.ink);

  const fillY =
    interpolate(frame - LOCK[0], [0, 9], [140, 262], { ...clamp, easing: SNAP }) +
    interpolate(frame - LOCK[1], [0, 9], [0, 122], { ...clamp, easing: SNAP }) +
    interpolate(frame - LOCK[2], [0, 9], [0, 111], { ...clamp, easing: SNAP });

  const op = interpolate(frame, [1, 8, durF - 10, durF - 2], [0, 1, 1, 0], clamp);
  const halo = transparent
    ? "0 0 3px #000, 0 0 10px rgba(0,0,0,0.92), 0 6px 18px rgba(0,0,0,0.95)"
    : "0 4px 18px rgba(0,0,0,0.85)";

  const barreira = interpolate(frame - impactFrame, [0, 3, 14], [0, 1, 0], clamp);

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg,
      fontFamily: SANS, opacity: op,
      transform: `translate(${shakeX}px, ${shakeY}px)`,
      overflow: "hidden",
    }}>
      {!transparent && <Vignette color={color} />}
      {transparent && scrim && over && (
        <div style={{ position: "absolute", inset: 0, opacity: interpolate(frame, [0, 7], [0, 1], clamp) }}>
          <Scrim cx={78} cy={32} rx={33} ry={36} intensity={0.86} />
        </div>
      )}

      <div style={{
        position: "absolute",
        left: over ? COL_L : 1920 / 2 - (COL_W * s) / 2,
        top: over ? COL_T : 1080 / 2 - (COL_H * s) / 2,
        width: COL_W, height: COL_H,
        transform: `scale(${s * (1 + pulse)})`,
        transformOrigin: "top left",
      }}>
        <svg width={COL_W} height={COL_H} style={{ position: "absolute", inset: 0 }}>
          <line x1={SPINE_X} y1={GY[0]} x2={SPINE_X} y2={SEAT_CY}
            stroke={KIN.grid} strokeOpacity={0.9} strokeWidth={10} strokeLinecap="round"
            opacity={interpolate(frame, [0, 6], [0, 1], clamp)} />
          <line x1={SPINE_X} y1={GY[0]} x2={SPINE_X} y2={fillY}
            stroke={color} strokeOpacity={0.18} strokeWidth={26} strokeLinecap="round" />
          <line x1={SPINE_X} y1={GY[0]} x2={SPINE_X} y2={fillY}
            stroke={color} strokeOpacity={0.95} strokeWidth={8} strokeLinecap="round" />
          {[...GCY, SEAT_CY].map((cy, i) => (
            <line key={i} x1={SPINE_X} y1={cy} x2={GX} y2={cy}
              stroke={i < 3 ? cores[i] : KIN.ink}
              strokeOpacity={interpolate(frame - (i < 3 ? i * 3 : 9), [0, 8], [0, 0.8], clamp)}
              strokeWidth={6} strokeLinecap="round" />
          ))}
        </svg>

        {GY.map((gy, i) => {
          const nasce = spring({ frame: frame - i * 3, fps, config: { damping: 13, mass: 0.5, stiffness: 195 } });
          const trava = interpolate(frame - LOCK[i], [0, 9], [0, 1], { ...clamp, easing: SNAP });
          const c = cores[i];
          const val = vals[i];
          const cheio = preenchido && val.length > 0;
          return (
            <div key={i} style={{
              position: "absolute", left: GX, top: gy, width: GW, height: GH,
              borderRadius: 16,
              border: `${trava > 0.5 ? 4 : 3}px solid ${c}`,
              borderColor: c,
              opacity: interpolate(nasce, [0, 1], [0, 1]),

              background: `linear-gradient(160deg, ${c}${trava > 0.5 ? "3A" : "1A"}, ${KIN.bg}${trava > 0.5 ? "F5" : "E6"})`,
              boxShadow: `0 0 ${18 + trava * 54}px ${c}${trava > 0.5 ? "AA" : "3A"}`,
              filter: `saturate(${0.45 + trava * 0.55})`,
              transform: `scale(${interpolate(nasce, [0, 0.6, 1], [0.78, 1.04, 1]) + interpolate(trava, [0, 0.45, 1], [0, 0.05, 0], clamp)})`,
              display: "flex", flexDirection: "column",
              alignItems: cheio ? "flex-start" : "center", justifyContent: "center",
              padding: cheio ? "0 26px" : 0, gap: 2, overflow: "hidden",
            }}>
              <div style={{
                position: "absolute", left: 0, top: 0, width: 12, height: GH,
                background: c, boxShadow: `0 0 22px ${c}`,
                transform: `scaleY(${trava})`, transformOrigin: "top",
              }} />
              {cheio ? (
                <>
                  <span style={{ color: c, fontWeight: 800, fontSize: fsTag, letterSpacing: 3,
                    textShadow: halo, whiteSpace: "nowrap", opacity: 0.95 }}>{labels[i]}</span>
                  <span style={{
                    color: trava > 0.4 ? "#fff" : KIN.ink, fontWeight: 800, fontSize: fsVal,
                    letterSpacing: 0.5, whiteSpace: "nowrap",
                    textShadow: trava > 0.4 ? `${halo}, 0 0 22px ${c}66` : halo,
                    opacity: interpolate(nasce, [0, 1], [0, 0.62], clamp) + trava * 0.38,
                    transform: `scale(${1 + interpolate(trava, [0, 0.45, 1], [0, 0.09, 0], clamp)})`,
                  }}>{val}</span>
                </>
              ) : (
                <span style={{
                  color: "#fff", fontWeight: 800, fontSize: fsLabel, letterSpacing: 2,
                  whiteSpace: "nowrap", textShadow: halo,
                  transform: `scale(${1 + interpolate(trava, [0, 0.45, 1], [0, 0.07, 0], clamp)})`,
                }}>{labels[i]}</span>
              )}
            </div>
          );
        })}

        <div style={{
          position: "absolute", left: GX, top: SEAT_T, width: GW, height: SEAT_H,
          borderRadius: 14, border: `3px dashed ${KIN.ink}`, opacity:
            interpolate(frame - 10, [0, 8], [0, 0.55], clamp) * (1 - assenta * 0.7),
        }} />

        <div style={{
          position: "absolute", left: chipX, top: chipY,
          transform: `translate(-50%,-50%) rotate(${chipRot}deg) scale(${1 + interpolate(rep, [0, 0.35, 1], [0, 0.1, 0], clamp)})`,
          width: chipW, height: CHIP_H, borderRadius: 12,
          border: `3px solid ${chipCor}`,
          background: `linear-gradient(160deg, ${chipCor}30, ${KIN.bg}AA)`,
          boxShadow: `0 0 ${bateu && frame < impactFrame + 12 ? 56 : 24}px ${chipCor}88`,
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "#fff", fontWeight: 800, fontSize: fsChip, letterSpacing: 2,
          whiteSpace: "nowrap", textShadow: halo,
          filter: `blur(${chipBlur}px)`,
          opacity: interpolate(frame - 8, [0, 5], [0, 1], clamp),
        }}>{chip}</div>

        {barreira > 0.01 && (
          <svg width={COL_W} height={COL_H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <path d={`M${GX + 40},${GY[0] + 4} Q${GX + GW / 2},${GY[0] - 62} ${GX + GW - 40},${GY[0] + 4}`}
              fill="none" stroke={KIN.red} strokeOpacity={barreira * 0.22} strokeWidth={30} strokeLinecap="round" />
            <path d={`M${GX + 40},${GY[0] + 4} Q${GX + GW / 2},${GY[0] - 62} ${GX + GW - 40},${GY[0] + 4}`}
              fill="none" stroke={KIN.red} strokeOpacity={barreira} strokeWidth={7} strokeLinecap="round" />
          </svg>
        )}

        <div style={{ position: "absolute", left: HIT.x, top: HIT.y + 22 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[KIN.red, color]} spread={over ? 120 : 170} count={13} />
        </div>
      </div>

      <Flash opacity={flash} color={KIN.red}
        at={over ? `${COL_L + HIT.x * s}px ${COL_T + HIT.y * s}px` : "50% 30%"} />
    </AbsoluteFill>
  );
};

export const tresPsDefaults: Props = {
  p1: "PESSOA", p2: "PROBLEMA", p3: "PRODUTO",
  v1: "", v2: "", v3: "",
  chip: "FERRAMENTA",
  preenchido: false,
  impactFrame: 34,
  durF: 130,
  color: KIN.gold,
  scrim: true,
  transparent: true,
  anchor: "right",
  scale: 1,
};

export const calcTresPs = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 130)),
});

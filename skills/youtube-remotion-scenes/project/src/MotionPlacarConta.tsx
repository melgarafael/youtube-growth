import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, PISO, Ricochet, Scrim, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const placarContaSchema = z.object({

  label: z.string(),

  step: z.number(),

  steps: z.number(),

  chip: z.string(),

  impactFrame: z.number(),
  durF: z.number(),
  color: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "left", "right"]),
  scale: z.number(),
});
type Props = z.infer<typeof placarContaSchema>;

const CLIMB_START = 5;

export const MotionPlacarConta: React.FC<Props> = ({
  label, step, steps, chip, impactFrame, durF, color, transparent, anchor, scale,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const over = transparent && anchor !== "center";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: over ? 1.6 : 3.2,
    pulse: 0,
  });

  const G =
    anchor === "right"
      ? { LH: 210, trackW: 66, tick: 96,  chipSize: 104, showLabel: false }
      : anchor === "left"
        ? { LH: 340, trackW: 92, tick: 170, chipSize: 96, showLabel: true }
        : { LH: 540, trackW: 74, tick: 210, chipSize: 116, showLabel: true };
  const LW = G.trackW + 14 + G.tick + 30;
  const pitch = G.LH / Math.max(1, steps);

  const climbEnd = Math.max(CLIMB_START + 6, impactFrame);
  const lvlAt = React.useCallback(
    (f: number) => step * interpolate(f, [CLIMB_START, climbEnd], [0, 1], { ...clamp, easing: SUCK }),
    [step, climbEnd],
  );

  const cross = React.useMemo(() => {
    const out: number[] = [];
    for (let j = 1; j <= steps; j++) {
      let f = Infinity;
      for (let k = 0; k <= durF; k++) {
        if (lvlAt(k) >= j - 0.001) { f = k; break; }
      }
      out.push(f);
    }
    return out;
  }, [steps, durF, lvlAt]);

  const punch = interpolate(
    spring({ frame: frame - impactFrame, fps, config: { damping: 9, mass: 0.5, stiffness: 240 } }),
    [0, 0.45, 1], [0, 0.16, 0], { extrapolateLeft: "clamp" },
  );
  const level = lvlAt(frame) + punch;
  const vel = Math.abs(lvlAt(frame) - lvlAt(frame - 1));

  const blur = frame <= impactFrame + 2 ? Math.min(5.5, vel * pitch * 0.26) : 0;

  const settled = frame > impactFrame + 6;
  const breathe = settled ? (Math.sin((frame - impactFrame) * 0.22) + 1) / 2 : 1;

  const barH = Math.max(0, level * pitch);

  const ghosts = [2, 4, 6].map((k) => ({
    h: Math.max(0, lvlAt(frame - k) * pitch),
    op: vel > 0.004 ? [0.3, 0.17, 0.08][[2, 4, 6].indexOf(k)] : 0,
  }));

  const s = Math.max(0.2, scale);
  const lblSize = fit(Math.max(1, label.length), LW + 160, PISO / s, anchor === "center" ? 60 : 44, 0.62);
  const halo = over
    ? "0 0 2px #000, 0 0 6px #000, 0 0 16px rgba(0,0,0,0.95)"
    : "0 6px 24px rgba(0,0,0,0.85)";

  const labIn = interpolate(frame, [1, 7], [0, 1], { ...clamp, easing: OUT });
  const chipIn = interpolate(
    spring({ frame: frame - Math.max(2, impactFrame - 6), fps, config: { damping: 10, mass: 0.4, stiffness: 210 } }),
    [0, 1], [0, 1], clamp,
  );

  const op = interpolate(frame, [0, 4, durF - 8, durF - 2], [0, 1, 1, 0], clamp);

  const wrap: React.CSSProperties =
    anchor === "center"
      ? { position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }
      : anchor === "right"
        ? { position: "absolute", left: 1440, top: 380, width: 440, display: "flex", justifyContent: "flex-end" }
        : { position: "absolute", left: 60, top: 150 };

  const ladder = (
    <div style={{ position: "relative", width: LW, height: G.LH }}>
      <div style={{
        position: "absolute", left: 0, bottom: 0, width: G.trackW, height: G.LH,
        borderRadius: G.trackW / 2,
        background: "rgba(6,8,12,0.66)",
        border: "2px solid rgba(255,255,255,0.18)",
        boxShadow: "0 10px 30px rgba(0,0,0,0.6)",
        opacity: interpolate(frame, [0, 4], [0, 1], clamp),
        transform: `scaleY(${interpolate(frame, [0, 6], [0.72, 1], { ...clamp, easing: OUT })})`,
        transformOrigin: "bottom center",
      }} />

      {Array.from({ length: steps }, (_, i) => {
        const j = i + 1;
        const drawn = interpolate(frame, [1 + i * 2, 6 + i * 2], [0, 1], { ...clamp, easing: OUT });
        const cf = cross[i];
        const passed = frame >= cf;
        const bump = passed
          ? interpolate(
              spring({ frame: frame - cf, fps, config: { damping: 10, mass: 0.35, stiffness: 230 } }),
              [0, 0.35, 1], [0, 1, 0], clamp,
            )
          : 0;
        return (
          <div key={j} style={{
            position: "absolute", left: G.trackW + 14, bottom: j * pitch - (passed ? 6 : 4),

            width: G.tick * (0.42 + 0.58 * (j / steps)) * (0.82 + 0.18 * bump),
            height: passed ? 13 : 9, borderRadius: 5,
            transform: `scaleX(${drawn})`, transformOrigin: "left center",
            background: passed ? color : "rgba(246,248,252,0.72)",
            boxShadow: passed
              ? `0 0 ${16 + bump * 34}px ${color}, 0 0 3px rgba(0,0,0,0.95), 0 3px 10px rgba(0,0,0,0.95)`
              : "0 0 3px rgba(0,0,0,0.95), 0 3px 10px rgba(0,0,0,0.95)",
          }} />
        );
      })}

      <div style={{ position: "absolute", left: 0, bottom: 0, width: G.trackW, height: G.LH,
        borderRadius: G.trackW / 2, overflow: "hidden" }}>
        {ghosts.map((g, i) =>
          g.op <= 0.01 ? null : (
            <div key={`g${i}`} style={{
              position: "absolute", left: 0, bottom: 0, width: G.trackW, height: g.h,
              borderRadius: `${G.trackW / 2}px ${G.trackW / 2}px 0 0`, background: color, opacity: g.op,
              filter: `blur(${5 + i * 4}px)`,
            }} />
          ),
        )}

        <div style={{
          position: "absolute", left: 0, bottom: 0, width: G.trackW, height: barH,
          borderRadius: `${G.trackW / 2}px ${G.trackW / 2}px 0 0`,
          background: `linear-gradient(180deg, ${color} 0%, ${color} 46%, ${color}88 100%)`,
          boxShadow: `0 0 ${18 + breathe * 22}px ${color}, 0 0 90px ${color}55`,
          filter: blur > 0.4 ? `blur(${blur}px)` : undefined,
        }} />
      </div>

      <div style={{
        position: "absolute", left: G.trackW / 2 - 110, bottom: barH - 110, width: 220, height: 220,
        borderRadius: "50%", pointerEvents: "none",
        background: `radial-gradient(50% 50% at 50% 50%, ${color}66, transparent 70%)`,
        opacity: barH > 3 ? 0.5 + breathe * 0.5 : 0,
      }} />
      <div style={{
        position: "absolute", left: -10, bottom: barH - 6, width: G.trackW + 20, height: 12,
        borderRadius: 6, background: "#fff",
        boxShadow: `0 0 ${20 + breathe * 26}px ${color}, 0 0 6px #fff`,
        opacity: barH > 3 ? 1 : 0,
        transform: `scaleX(${1 + (settled ? breathe * 0.06 : 0)})`,
      }} />
    </div>
  );

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {!transparent && <Vignette color={color} />}
      {over && anchor === "left" && <Scrim cx={14} cy={35} rx={28} ry={40} intensity={0.9} />}
      {over && anchor === "right" && <Scrim cx={88} cy={45} rx={28} ry={34} intensity={0.6} />}

      <div style={wrap}>
        <div style={{
          display: "flex", alignItems: "flex-end", gap: anchor === "right" ? 34 : 44,
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${scale})`,
          transformOrigin: anchor === "right" ? "bottom right" : anchor === "center" ? "center" : "top left",
        }}>
          <div>
            {G.showLabel && label ? (
              <div style={{ opacity: labIn, transform: `translateX(${(1 - labIn) * -46}px)`, marginBottom: 20 }}>
                <div style={{
                  fontFamily: SANS, fontWeight: 800, fontSize: lblSize, letterSpacing: 1.5,
                  color: KIN.gold, textShadow: halo, whiteSpace: "nowrap", lineHeight: 1.05,
                }}>
                  {label}
                </div>
                <div style={{
                  marginTop: 10, height: 3, borderRadius: 2, background: KIN.gold,
                  width: `${labIn * 100}%`, opacity: 0.7,
                }} />
              </div>
            ) : null}
            {ladder}
          </div>

          {chip ? (
            <div style={{
              fontFamily: SANS, fontWeight: 800, fontSize: G.chipSize, lineHeight: 1, color,
              textShadow: `${halo}, 0 0 26px ${color}`,
              opacity: chipIn,
              transform: `translateY(${(1 - chipIn) * 34}px) scale(${interpolate(chipIn, [0, 0.6, 1], [0.5, 1.18, 1], clamp)})`,
              marginBottom: G.LH * 0.30,
            }}>
              {chip}
            </div>
          ) : null}
        </div>
      </div>

      <div style={{
        position: "absolute",
        left: anchor === "center" ? "50%" : anchor === "right" ? 1690 : 155,
        top: anchor === "center" ? "50%" : anchor === "right" ? 400 : 260,
      }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[color, "#fff"]}
          spread={over ? 90 : 150} count={over ? 8 : 12} />
      </div>

      <Flash opacity={flash * (over ? 0.55 : 1)} color={color}
        at={anchor === "center" ? "50% 44%" : anchor === "right" ? "88% 42%" : "16% 34%"} />
    </AbsoluteFill>
  );
};

export const placarContaDefaults: Props = {
  label: "A CONTA DO MÊS",
  step: 1,
  steps: 4,
  chip: "",
  impactFrame: 16,
  durF: 40,
  color: KIN.gold,
  transparent: true,
  anchor: "left",
  scale: 1,
};

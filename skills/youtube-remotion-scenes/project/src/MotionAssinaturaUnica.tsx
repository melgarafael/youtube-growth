import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, PISO, Ricochet, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const assinaturaUnicaSchema = z.object({

  chips: z.string(),

  finalText: z.string(),

  impactFrame: z.number(),
  durF: z.number(),
  color: z.string(),
  transparent: z.boolean(),
  scale: z.number(),
});
type Props = z.infer<typeof assinaturaUnicaSchema>;

const FALL = 9;
const STAGGER = 2;
const SUCK_DUR = 6;

export const MotionAssinaturaUnica: React.FC<Props> = ({
  chips, finalText, impactFrame, durF, color, transparent, scale,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 3.4, pulse: 0 });

  const items = chips.split("|").map((c) => c.trim()).filter(Boolean);
  const n = Math.max(1, items.length);
  const maxChars = items.reduce((m, c) => Math.max(m, c.length), 1);

  const s = Math.max(0.2, scale);

  const chipFont = fit(maxChars, 1050, PISO / s, 72, 0.58);
  const pitch = chipFont * 1.46;
  const mid = (n - 1) / 2;

  const fadeOut = interpolate(frame, [1, 6, durF - 7, durF - 1], [0, 1, 1, 0], clamp);

  const parts = finalText.split("·").map((p) => p.trim()).filter(Boolean);
  const topLine = parts.length > 1 ? parts[0] : "";
  const bigLine = parts.length > 1 ? parts.slice(1).join(" · ") : (parts[0] ?? "");
  const bigFont = fit(Math.max(1, bigLine.length), 1400, Math.max(PISO / s, 48), 108, 0.6);
  const topFont = Math.max(PISO / s, Math.round(bigFont * 0.42));

  const plateP = spring({
    frame: frame - (impactFrame + 4), fps,
    config: { damping: 13, mass: 0.42, stiffness: 235 },
  });
  const plateScale = interpolate(plateP, [0, 0.55, 1], [0.42, 1.06, 1], clamp);
  const plateOp = interpolate(plateP, [0, 0.28], [0, 1], clamp);

  const halo = transparent
    ? "0 0 3px #000, 0 0 10px rgba(0,0,0,0.95), 0 8px 22px rgba(0,0,0,0.95)"
    : "0 8px 28px rgba(0,0,0,0.8)";

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: fadeOut,
    }}>
      {!transparent && <Vignette color={color} />}

      <AbsoluteFill style={{
        alignItems: "center", justifyContent: "center",
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${scale})`,
      }}>
        {items.map((txt, i) => {
          const startF = 1 + i * STAGGER;
          const t = interpolate(frame, [startF, startF + FALL], [0, 1], clamp);
          const yTarget = (i - mid) * pitch;

          const y = yTarget - (1 - t * t) * 170;
          const xOff = ((i % 3) - 1) * 58;
          const rot = (i % 2 ? 1 : -1) * 1.4;

          const land = spring({
            frame: frame - (startF + FALL), fps,
            config: { damping: 9, mass: 0.4, stiffness: 230 },
          });
          const bump = interpolate(land, [0, 0.35, 1], [0, 1, 0], clamp);
          const sqY = 1 - bump * 0.2;
          const sqX = 1 + bump * 0.1;
          const fallBlur = t < 1 ? Math.min(7, t * 9) : 0;

          const delay = 2 - Math.min(2, Math.abs(i - mid));
          const k = interpolate(
            frame, [impactFrame + delay, impactFrame + delay + SUCK_DUR], [0, 1],
            { ...clamp, easing: SUCK },
          );
          const suckScale = interpolate(k, [0, 1], [1, 0.12], clamp);
          const suckOp = interpolate(k, [0, 0.45, 0.72], [1, 0.62, 0], clamp);

          const opIn = interpolate(frame, [startF, startF + 3], [0, 1], clamp);
          const op = opIn * suckOp;
          if (op <= 0.01) return null;

          return (
            <div key={i} style={{
              position: "absolute",
              transform:
                `translate(${xOff * (1 - k)}px, ${y * (1 - k)}px) ` +
                `rotate(${rot * (1 - k)}deg) scale(${sqX * suckScale}, ${sqY * suckScale})`,
              opacity: op,
              filter: fallBlur > 0.4 ? `blur(${fallBlur}px)` : undefined,
              display: "flex", alignItems: "center", gap: 18,
              padding: `${Math.round(chipFont * 0.34)}px ${Math.round(chipFont * 0.62)}px`,
              borderRadius: 14,
              background: "#12151C",
              border: `1.5px solid ${KIN.cyan}44`,
              boxShadow: `0 14px 34px rgba(0,0,0,0.75), 0 0 0 1px rgba(255,255,255,0.03) inset`,
              whiteSpace: "nowrap",
            }}>
              <div style={{
                width: 6, height: chipFont * 1.05, borderRadius: 3,
                background: KIN.cyan, boxShadow: `0 0 12px ${KIN.cyan}aa`,
              }} />
              <div style={{
                fontFamily: SANS, fontWeight: 700, fontSize: chipFont, lineHeight: 1,
                color: "#EAEAF2", textShadow: halo,
              }}>
                {txt}
              </div>
            </div>
          );
        })}

        {plateOp > 0.01 ? (
          <div style={{
            position: "absolute",
            transform: `scale(${plateScale})`, opacity: plateOp,
            padding: `${Math.round(bigFont * 0.42)}px ${Math.round(bigFont * 0.72)}px`,
            borderRadius: 24,
            background: "#101520",
            border: `2px solid ${color}77`,
            boxShadow: `0 26px 70px rgba(0,0,0,0.8), 0 0 60px ${color}33`,
            textAlign: "center",
          }}>
            {topLine ? (
              <div style={{
                fontFamily: SANS, fontWeight: 800, fontSize: topFont, letterSpacing: 3,
                color: KIN.ink, marginBottom: Math.round(bigFont * 0.2), whiteSpace: "nowrap",
              }}>
                {topLine}
              </div>
            ) : null}
            <div style={{
              fontFamily: SANS, fontWeight: 800, fontSize: bigFont, lineHeight: 1.02,
              letterSpacing: -1, color, textShadow: `${halo}, 0 0 40px ${color}55`,
              whiteSpace: "nowrap",
            }}>
              {bigLine}
            </div>
          </div>
        ) : null}
      </AbsoluteFill>

      <div style={{ position: "absolute", left: "50%", top: "50%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[color, "#fff"]}
          spread={220} count={16} />
      </div>

      <Flash opacity={flash} color={color} at="50% 50%" />
    </AbsoluteFill>
  );
};

export const assinaturaUnicaDefaults: Props = {
  chips: "n8n|CRM|Banco de dados|Chat com IA|ERP|Automação|Quadro branco",
  finalText: "TUDO ISSO · UMA CONTA SÓ",
  impactFrame: 45,

  durF: 82,
  color: KIN.green,
  transparent: false,
  scale: 1,
};

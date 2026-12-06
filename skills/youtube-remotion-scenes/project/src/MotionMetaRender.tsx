import {
  AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadSans } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, PISO, Scrim, SNAP, useImpact } from "./fx";

const MONO = loadMono("normal", { weights: ["400", "700"], subsets: ["latin"] }).fontFamily;
const SANS = loadSans("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const metaRenderSchema = z.object({
  label: z.string(),
  comp: z.string(),
  atLabel: z.string(),
  metaRight: z.string(),
  stamp: z.string(),
  plateX: z.number(),
  plateY: z.number(),
  impactFrame: z.number(),
  durF: z.number(),
  color: z.string(),
  scrim: z.boolean(),
  transparent: z.boolean().optional(),
  scale: z.number(),
});
type Props = z.infer<typeof metaRenderSchema>;

const Bracket: React.FC<{
  x: "l" | "r"; y: "t" | "b"; p: number; color: string; len: number;
}> = ({ x, y, p, color, len }) => {
  const L = len * p;
  const esp = 4;
  const base: React.CSSProperties = { position: "absolute", background: color };
  const glow = `0 0 10px ${color}`;
  return (
    <>
      <div style={{
        ...base, [x === "l" ? "left" : "right"]: 44, [y === "t" ? "top" : "bottom"]: 44,
        width: L, height: esp, boxShadow: glow, opacity: 0.95,
      } as React.CSSProperties} />
      <div style={{
        ...base, [x === "l" ? "left" : "right"]: 44, [y === "t" ? "top" : "bottom"]: 44,
        width: esp, height: L, boxShadow: glow, opacity: 0.95,
      } as React.CSSProperties} />
    </>
  );
};

export const MotionMetaRender: React.FC<Props> = ({
  label, comp, atLabel, metaRight, stamp, plateX, plateY,
  impactFrame, durF, color, scrim, transparent, scale,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 2.0, pulse: 0 });

  const op = interpolate(frame, [1, 8, durF - 12, durF - 2], [0, 1, 1, 0], clamp);

  const pBr = spring({ frame: frame - 1, fps, config: { damping: 14, mass: 0.5, stiffness: 170 } });
  const pPlaca = spring({ frame: frame - 7, fps, config: { damping: 14, mass: 0.6, stiffness: 175 } });
  const pLinha = spring({ frame: frame - 14, fps, config: { damping: 16, mass: 0.5, stiffness: 160 } });

  const varre = interpolate(frame, [10, 34], [0, 1], clamp);
  const varreOp = interpolate(frame, [10, 14, 30, 34], [0, 0.5, 0.5, 0], clamp);

  const pKey = spring({
    frame: frame - impactFrame, fps, config: { damping: 9, mass: 0.5, stiffness: 240 },
  });
  const keyY = interpolate(pKey, [0, 1], [-46, 0], { ...clamp, easing: OUT });
  const keyOp = interpolate(frame - impactFrame, [-6, 0], [0, 1], clamp);

  const pStamp = spring({
    frame: frame - impactFrame - 5, fps, config: { damping: 12, mass: 0.5, stiffness: 200 },
  });

  const PLACA_W = 560;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {scrim && <Scrim cx={(plateX + PLACA_W / 2) / 19.2} cy={(plateY + 110) / 10.8} rx={34} ry={26} intensity={0.82} />}

      <div style={{ transform: `translate(${shakeX}px, ${shakeY}px)`, opacity: op, width: "100%", height: "100%", position: "relative" }}>
        <Bracket x="l" y="t" p={pBr} color={color} len={150} />
        <Bracket x="r" y="t" p={pBr} color={color} len={150} />
        <Bracket x="l" y="b" p={pBr} color={color} len={150} />
        <Bracket x="r" y="b" p={pBr} color={color} len={150} />

        <div style={{
          position: "absolute", left: 0, width: "100%", height: 3,
          top: `${varre * 100}%`,
          background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
          opacity: varreOp, boxShadow: `0 0 22px ${color}`,
        }} />

        <div style={{
          position: "absolute", left: plateX, top: plateY,
          width: PLACA_W,
          transform: `scale(${scale * interpolate(pPlaca, [0, 1], [0.9, 1], { ...clamp, easing: SNAP })})`,
          transformOrigin: "top left",
          opacity: pPlaca,
          background: "rgba(8,10,15,0.90)",
          border: `1px solid ${color}55`,
          borderLeft: `4px solid ${color}`,
          borderRadius: 6,
          padding: "20px 24px 18px",
          boxShadow: "0 22px 60px rgba(0,0,0,0.8)",
        }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 10,
            fontFamily: MONO, fontWeight: 700, fontSize: PISO, letterSpacing: 1.6, color,
          }}>
            <div style={{
              width: 13, height: 13, borderRadius: "50%", background: KIN.red,
              opacity: 0.45 + 0.55 * Math.abs(Math.sin(frame / 9)),
              boxShadow: `0 0 12px ${KIN.red}`,
            }} />
            {label}
          </div>

          <div style={{
            marginTop: 12,
            fontFamily: SANS, fontWeight: 800, fontSize: 46, color: "#fff", lineHeight: 1.1,
          }}>
            {comp}
          </div>

          <div style={{
            marginTop: 10, display: "flex", justifyContent: "space-between", gap: 18,
            fontFamily: MONO, fontWeight: 400, fontSize: 30, color: "#C9CFD8",
          }}>
            <span>{atLabel}</span>
            <span style={{ color: `${color}` }}>{metaRight}</span>
          </div>

          <div style={{ marginTop: 16, position: "relative", height: 34 }}>
            <div style={{
              position: "absolute", left: 0, top: 15, height: 4, borderRadius: 2,
              width: `${interpolate(pLinha, [0, 1], [0, 100], clamp)}%`,
              background: "#2A3340",
            }} />
            {Array.from({ length: 13 }, (_, i) => (
              <div key={i} style={{
                position: "absolute", left: `${(i / 12) * 100}%`, top: 10,
                width: 2, height: 14, background: "#3A4554",
                opacity: interpolate(pLinha, [0, 1], [0, 1], clamp),
              }} />
            ))}
            <div style={{
              position: "absolute", left: "50%", top: 6 + keyY,
              width: 22, height: 22, marginLeft: -11,
              background: color, transform: "rotate(45deg)",
              boxShadow: `0 0 18px ${color}`,
              opacity: keyOp,
            }} />
          </div>

          {stamp !== "" && (
            <div style={{
              marginTop: 16,
              fontFamily: SANS, fontWeight: 800, fontSize: 34, color: "#fff",
              opacity: pStamp,
              transform: `translateY(${interpolate(pStamp, [0, 1], [10, 0], clamp)}px)`,
              textShadow: "0 0 2px #000, 0 4px 14px rgba(0,0,0,0.9)",
            }}>
              {stamp}
            </div>
          )}
        </div>
      </div>

      <Flash opacity={flash * 0.7} color={color} />
    </AbsoluteFill>
  );
};

export const metaRenderDefaults: Props = {
  label: "COMPOSIÇÃO NO AR",
  comp: "MotionMetaRender",
  atLabel: "at 899,24s",
  metaRight: "1920×1080 · 30fps",
  stamp: "ESTA CENA. RENDERIZADA POR ELE.",
  plateX: 840,
  plateY: 600,
  impactFrame: 30,
  durF: 108,
  color: KIN.cyan,
  scrim: true,
  transparent: false,
  scale: 1,
};

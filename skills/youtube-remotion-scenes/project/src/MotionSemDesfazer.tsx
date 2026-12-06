import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, cobre, Flash, KIN, OUT, PISO, Ricochet, Scrim, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const semDesfazerSchema = z.object({
  labelA: z.string(),
  labelB: z.string(),
  durF: z.number(),
  impactFrame: z.number(),
  colorA: z.string(),
  colorB: z.string(),
  colorSeal: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padLeft: z.number(),
  padTop: z.number(),
  escala: z.number(),
  scrim: z.number(),
});
type Props = z.infer<typeof semDesfazerSchema>;

const COL_MORTA = "#5A6577";
const BW = 520;
const BH = 520;

export const MotionSemDesfazer: React.FC<Props> = ({
  labelA, labelB, durF, impactFrame, colorA, colorB, colorSeal,
  transparent, anchor, padLeft, padTop, escala, scrim,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.6 : 3.2, pulse: 0,
  });

  const skel = interpolate(frame, [1, 7], [0, 1], clamp);
  const labA = interpolate(frame, [3, 11], [0, 1], clamp);
  const labB = interpolate(frame, [6, 14], [0, 1], clamp);

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(10, durF - SAIDA);
  const op = interpolate(frame, [0, 6, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const fLab = Math.max(Math.round(PISO / escala), 30);

  const trilha = (t: number) => interpolate(t, [3, impactFrame], [0, 1], { ...clamp, easing: OUT });
  const cardX = interpolate(trilha(frame), [0, 1], [26, 292], clamp);
  const cardY = interpolate(trilha(frame), [0, 1], [382, 326], clamp);
  const vel = Math.max(0, 266 * (trilha(frame) - trilha(frame - 1)));

  const sealDrop = interpolate(frame - impactFrame, [-5, 0], [-104, 0], { ...clamp, easing: OUT });
  const sealOp = interpolate(frame - impactFrame, [-6, -3], [0, 1], clamp);
  const sealPulse = 1 + Math.sin(Math.max(0, frame - impactFrame) / 6) * 0.035 *
    interpolate(frame - impactFrame, [0, 10], [0, 1], clamp);

  const gate = interpolate(frame - impactFrame, [4, 18], [0, 1], { ...clamp, easing: OUT });

  const tug = (t: number) => {
    const p = spring({ frame: frame - t, fps, config: { damping: 6, mass: 0.4, stiffness: 260 } });
    return interpolate(p, [0, 0.35, 1], [0, -20, 0], clamp);
  };
  const tugX = tug(30) + tug(46);

  const ROWS = [6, 6, 4];
  const TOTAL = ROWS.reduce((a, b) => a + b, 0);
  const escritos = Math.round(interpolate(frame, [4, 22], [0, TOTAL], { ...clamp, easing: OUT }));
  const apagados = Math.round(interpolate(frame, [36, 60], [0, TOTAL], { ...clamp, easing: OUT }));
  const vivos = Math.max(0, escritos - apagados);
  const cursorX = 30 + (vivos % 6) * 34;
  const cursorY = 92 + Math.min(2, Math.floor(vivos / 6)) * 34;

  const bolhaOp = interpolate(frame, [62, 74], [1, 0.16], clamp);

  const cx = ((padLeft + (BW * escala) / 2) / 1920) * 100;
  const cy = ((padTop + (BH * escala) / 2) / 1080) * 100;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={colorB} />}
      {scrim > 0 && (
        <Scrim cx={cx} cy={cy}
          rx={cobre((BW * escala) / 2, 1920)} ry={cobre((BH * escala) / 2, 1080)}
          intensity={scrim * op} />
      )}
      <div style={{
        position: "absolute", left: padLeft, top: padTop, width: BW, height: BH,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${escala})`,
        transformOrigin: "top left", opacity: op,
        fontFamily: SANS, color: "#fff",
      }}>
        <div style={{
          position: "absolute", left: 0, top: 0, fontSize: fLab, fontWeight: 800, letterSpacing: -0.5,
          color: colorA, opacity: labA, whiteSpace: "nowrap",
          textShadow: "0 0 3px #000, 0 0 10px rgba(0,0,0,0.95), 0 6px 18px rgba(0,0,0,0.95)",
          transform: `translateY(${(1 - labA) * -10}px)`,
        }}>{labelA}</div>

        <div style={{
          position: "absolute", left: 6, top: 56, width: 420, height: 132, borderRadius: 22,
          border: `2.5px solid ${colorA}`, background: "rgba(77,208,225,0.07)",
          boxShadow: `0 0 18px ${colorA}55, inset 0 0 24px rgba(77,208,225,0.10)`,
          opacity: skel * bolhaOp,
        }} />
        <div style={{
          position: "absolute", left: 30, top: 186, width: 0, height: 0,
          borderLeft: `0px solid transparent`, borderRight: `22px solid transparent`,
          borderTop: `18px solid ${colorA}`, opacity: skel * bolhaOp * 0.9,
        }} />
        {Array.from({ length: TOTAL }).map((_, i) => {
          const row = i < 6 ? 0 : i < 12 ? 1 : 2;
          const col = i - (row === 0 ? 0 : row === 1 ? 6 : 12);
          const on = i < vivos;
          return (
            <div key={i} style={{
              position: "absolute", left: 30 + col * 34, top: 86 + row * 34,
              width: 24, height: 9, borderRadius: 5,
              background: colorA, opacity: on ? 0.85 * bolhaOp : 0,
              boxShadow: `0 0 10px ${colorA}88`,
            }} />
          );
        })}
        <div style={{
          position: "absolute", left: cursorX, top: cursorY - 6, width: 3, height: 22,
          background: "#fff", opacity: (frame < 62 ? 1 : 0) * (frame % 12 < 7 ? 0.9 : 0.15) * skel,
        }} />
        <div style={{
          position: "absolute", left: 0, top: 234, fontSize: fLab, fontWeight: 800, letterSpacing: -0.5,
          color: "#fff", opacity: labB, whiteSpace: "nowrap",
          textShadow: "0 0 3px #000, 0 0 10px rgba(0,0,0,0.95), 0 6px 18px rgba(0,0,0,0.95)",
          transform: `translateY(${(1 - labB) * -10}px)`,
        }}>
          <span style={{ color: colorSeal }}>{labelB.split(" ")[0]}</span>
          {labelB.slice(labelB.split(" ")[0].length)}
        </div>

        {[0, 1].map((k) => (
          <div key={k} style={{
            position: "absolute", left: 6 + k * 262, top: 292, width: 240, height: 208,
            border: `2px solid ${k === 0 ? "#5A6577" : colorB}`, borderRadius: 12,
            background: k === 0 ? "rgba(90,101,119,0.06)" : "rgba(255,194,75,0.06)",
            opacity: skel, boxShadow: k === 1 ? `0 0 16px ${colorB}44` : "none",
          }} />
        ))}
        {[0, 1].map((k) => (
          <div key={`h${k}`} style={{
            position: "absolute", left: 24 + k * 262, top: 308, width: 120, height: 8, borderRadius: 4,
            background: k === 0 ? "#5A6577" : colorB, opacity: skel * 0.8,
          }} />
        ))}

        <div style={{
          position: "absolute", left: 26, top: 382, width: 200, height: 92, borderRadius: 10,
          border: `2px dashed #5A6577`, opacity: skel * interpolate(frame, [4, 12], [0, 0.75], clamp),
        }} />
        <div style={{
          position: "absolute", left: 6, top: 292, width: 240 * gate, height: 26,
          background: COL_MORTA, opacity: skel * 0.92, borderRadius: "10px 0 0 0",
        }} />
        {gate > 0.55 && (
          <div style={{
            position: "absolute", left: 6, top: 318, width: 240, height: 182, borderRadius: "0 0 10px 10px",
            background: "repeating-linear-gradient(-45deg, rgba(90,101,119,0.30) 0 10px, rgba(90,101,119,0.06) 10px 20px)",
            opacity: skel * interpolate(gate, [0.55, 1], [0, 1], clamp),
          }} />
        )}

        {vel > 1.5 && (
          <div style={{
            position: "absolute", left: 26, top: cardY + 26, width: Math.max(0, cardX - 26), height: 40,
            background: `linear-gradient(90deg, transparent, ${colorB}44)`, borderRadius: 20,
            opacity: Math.min(0.9, vel / 26),
          }} />
        )}

        <div style={{
          position: "absolute", left: cardX + tugX, top: cardY, width: 200, height: 92,
          borderRadius: 10, border: `2.5px solid ${sealOp > 0.5 ? colorSeal : colorB}`,
          background: "rgba(255,194,75,0.10)",
          boxShadow: `0 0 20px ${(sealOp > 0.5 ? colorSeal : colorB)}55`, opacity: skel,
        }}>
          <div style={{ position: "absolute", left: 16, top: 48, width: 122, height: 9, borderRadius: 5, background: colorB, opacity: 0.9 }} />
          <div style={{ position: "absolute", left: 16, top: 70, width: 76, height: 8, borderRadius: 4, background: colorB, opacity: 0.5 }} />
        </div>

        <div style={{
          position: "absolute", left: cardX + tugX - 18, top: cardY - 2 + sealDrop,
          width: 236, height: 34, borderRadius: 5,
          border: `3px solid ${colorSeal}`,
          background: "repeating-linear-gradient(-45deg, rgba(228,87,76,0.52) 0 9px, rgba(228,87,76,0.14) 9px 18px)",
          boxShadow: `0 0 22px ${colorSeal}88`,
          transform: `rotate(-4deg) scale(${sealPulse})`, transformOrigin: "50% 50%",
          opacity: sealOp,
        }} />

        <div style={{ position: "absolute", left: cardX + 100, top: cardY + 46 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[colorSeal, "#fff"]} count={10} spread={92} />
        </div>
      </div>
      <Flash opacity={flash * 0.7} color={colorSeal}
        at={`${((padLeft + 250 * escala) / 1920) * 100}% ${((padTop + 380 * escala) / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

export const semDesfazerDefaults: Props = {
  labelA: "responder é reversível",
  labelB: "MEXER não tem desfazer",
  durF: 90,
  impactFrame: 12,
  colorA: KIN.cyan,
  colorB: KIN.gold,
  colorSeal: KIN.red,
  transparent: true,
  anchor: "top",
  padLeft: 1380,
  padTop: 90,
  escala: 1,
  scrim: 0.78,
};

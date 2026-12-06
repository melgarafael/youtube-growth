import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, cobre, Flash, KIN, PISO, Ricochet, Scrim, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const casoVoltaSchema = z.object({
  pergunta: z.string(),
  deQuando: z.string(),
  paraQuando: z.string(),
  ghosts: z.number(),
  durF: z.number(),
  impactFrame: z.number(),
  color: z.string(),
  colorOn: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padLeft: z.number(),
  padTop: z.number(),
  escala: z.number(),
  scrim: z.number(),
});
type Props = z.infer<typeof casoVoltaSchema>;

const BW = 1320;
const BH = 300;
const RAIL = 178;
const CARD_W = 306;
const CARD_H = 112;
const X_ESQ = 8;
const X_DIR = BW - 146;

export const MotionCasoVolta: React.FC<Props> = ({
  pergunta, deQuando, paraQuando, ghosts, durF, impactFrame, color, colorOn,
  transparent, anchor, padLeft, padTop, escala, scrim,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.8 : 3.2, pulse: 0,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(10, durF - SAIDA);
  const op = interpolate(frame, [0, 6, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const trilho = interpolate(frame, [1, 8], [0, 1], clamp);
  const perg = interpolate(frame, [3, 12], [0, 1], clamp);

  const reb = interpolate(frame, [0, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const montagem = spring({ frame: frame - impactFrame + 2, fps, config: { damping: 15, mass: 0.6, stiffness: 190 } });

  const f2 = frame - impactFrame;
  const PARADO = 42;
  const puxa = spring({ frame: f2 - PARADO, fps, config: { damping: 16, mass: 0.7, stiffness: 130 } });
  const cardX = interpolate(puxa, [0, 1], [X_ESQ, X_DIR - CARD_W * 0.7 - 18], clamp);
  const cardScale = interpolate(puxa, [0, 0.55, 1], [1, 0.84, 0.7], clamp);
  const velCard = Math.abs(cardX - interpolate(
    spring({ frame: f2 - PARADO - 1, fps, config: { damping: 16, mass: 0.7, stiffness: 130 } }),
    [0, 1], [X_ESQ, X_DIR - CARD_W * 0.7 - 18], clamp));

  const encaixou = puxa > 0.94;
  const acende = interpolate(puxa, [0.8, 1], [0, 1], clamp);

  const fio = interpolate(puxa, [0.55, 1], [0, 1], clamp);

  const fPerg = Math.max(Math.round(PISO / escala), 40);
  const fCar = Math.max(Math.round(PISO / escala), 28);

  const cx = ((padLeft + (BW * escala) / 2) / 1920) * 100;
  const cy = ((padTop + (BH * escala) / 2) / 1080) * 100;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={color} />}
      {scrim > 0 && (
        <Scrim cx={cx} cy={cy}
          rx={cobre((BW * escala) / 2 + 90, 1920)} ry={cobre((BH * escala) / 2 + 40, 1080)}
          intensity={scrim * op} />
      )}
      <div style={{
        position: "absolute", left: padLeft, top: padTop, width: BW, height: BH,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${escala})`,
        transformOrigin: "top left", opacity: op, fontFamily: SANS,
      }}>
        <div style={{
          position: "absolute", left: X_ESQ, top: 0, fontSize: fPerg, fontWeight: 800,
          letterSpacing: -1, color: "#fff", opacity: perg, whiteSpace: "nowrap",
          transform: `translateY(${(1 - perg) * -12}px)`,
          textShadow: "0 0 3px #000, 0 0 14px rgba(0,0,0,0.96), 0 8px 24px rgba(0,0,0,0.96)",
        }}>
          {pergunta.split("30%")[0]}
          <span style={{ color }}>30%</span>
          {pergunta.split("30%")[1] ?? ""}
        </div>

        <div style={{
          position: "absolute", left: X_ESQ, top: RAIL, width: (BW - 16) * trilho, height: 6,
          background: "rgba(190,200,215,0.22)", borderRadius: 3,
        }} />
        <div style={{
          position: "absolute", left: X_ESQ, top: RAIL + 1.5, height: 3, borderRadius: 2,
          width: (X_DIR - X_ESQ + 120) * fio, background: colorOn,
          boxShadow: `0 0 12px ${colorOn}`,
          opacity: 0.55 + Math.sin(frame / 7) * 0.2 * fio,
        }} />

        <div style={{
          position: "absolute", left: X_ESQ, top: RAIL + 66, fontSize: fCar, fontWeight: 700,
          color: "#D6DAE4", opacity: trilho * 0.95, letterSpacing: 1,
          textShadow: "0 0 3px #000, 0 0 12px rgba(0,0,0,0.95)",
        }}>{deQuando}</div>
        <div style={{
          position: "absolute", left: X_DIR, top: RAIL + 66, fontSize: fCar, fontWeight: 700,
          color: "#D6DAE4", opacity: trilho * 0.95, letterSpacing: 1,
          textShadow: "0 0 3px #000, 0 0 12px rgba(0,0,0,0.95)",
        }}>{paraQuando}</div>

        <div style={{
          position: "absolute", left: X_DIR, top: RAIL - 26, width: 128, height: 56, borderRadius: 28,
          border: `2.5px solid ${acende > 0.5 ? colorOn : "#8892A4"}`,
          background: acende > 0.5 ? `${colorOn}2E` : "rgba(136,146,164,0.10)",
          boxShadow: acende > 0.5 ? `0 0 26px ${colorOn}88` : "none", opacity: trilho,
        }} />
        <div style={{
          position: "absolute", left: X_DIR + 8 + acende * 66, top: RAIL - 18, width: 40, height: 40,
          borderRadius: 20, background: acende > 0.5 ? colorOn : "#8892A4", opacity: trilho,
          boxShadow: acende > 0.5 ? `0 0 18px ${colorOn}` : "none",
        }} />

        {Array.from({ length: ghosts }).map((_, i) => {

          const u = ((reb * 1.35 + i / ghosts) % 1 + 1) % 1;
          const x = interpolate(u, [0, 1], [X_DIR - 30, X_ESQ - 40], clamp);
          const esc = interpolate(u, [0, 1], [0.98, 0.40], clamp);
          const o = interpolate(u, [0, 0.08, 0.86, 1], [0, 0.55, 0.5, 0], clamp);
          return (
            <div key={i} style={{
              position: "absolute", left: x, top: RAIL - (CARD_H * esc) / 2,
              width: CARD_W * esc, height: CARD_H * esc, borderRadius: 8 * esc,
              border: `2px solid ${color}`, background: "rgba(255,194,75,0.06)",
              opacity: o * interpolate(f2, [0, 9], [1, 0], clamp),
            }} />
          );
        })}

        {[1, 2, 3].map((g) => {
          const o = Math.min(0.36, velCard / 40) / g;
          return o < 0.03 ? null : (
            <div key={`p${g}`} style={{
              position: "absolute", left: cardX - g * velCard * 0.5,
              top: RAIL - (CARD_H * cardScale) / 2,
              width: CARD_W * cardScale, height: CARD_H * cardScale, borderRadius: 8,
              border: `2px solid ${color}`, opacity: o,
            }} />
          );
        })}

        <div style={{
          position: "absolute", left: cardX, top: RAIL - (CARD_H * cardScale) / 2,
          width: CARD_W, height: CARD_H, borderRadius: 10,
          border: `2.5px solid ${encaixou ? colorOn : color}`,
          background: encaixou ? `${colorOn}1E` : "rgba(255,194,75,0.10)",
          boxShadow: `0 0 24px ${(encaixou ? colorOn : color)}66`,
          transform: `scale(${cardScale})`, transformOrigin: "left center",
          opacity: interpolate(montagem, [0, 0.35], [0, 1], clamp),
        }}>
          <div style={{
            position: "absolute", left: 16, top: 18, width: 168 * montagem, height: 12,
            borderRadius: 6, background: encaixou ? colorOn : color, opacity: 0.95,
          }} />
          <div style={{
            position: "absolute", left: 196, top: 14, width: 128, height: 20, borderRadius: 4,
            border: `2px solid ${KIN.red}`, opacity: interpolate(montagem, [0.4, 0.8], [0, 0.95], clamp),
            background: "repeating-linear-gradient(-45deg, rgba(228,87,76,0.40) 0 6px, rgba(228,87,76,0.08) 6px 12px)",
          }} />
          <div style={{
            position: "absolute", left: 16, top: 56, width: 250 * montagem, height: 9,
            borderRadius: 5, background: "#CFD5E0", opacity: 0.7,
          }} />
          <div style={{
            position: "absolute", left: 16, top: 80, width: 176 * montagem, height: 9,
            borderRadius: 5, background: "#CFD5E0", opacity: 0.45,
          }} />
          <div style={{
            position: "absolute", left: 16, top: 92, width: 96 * montagem, height: 9,
            borderRadius: 5, background: KIN.cyan, opacity: 0.8,
          }} />
        </div>

        <div style={{ position: "absolute", left: X_ESQ + 150, top: RAIL }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[colorOn, "#fff"]} count={10} spread={110} />
        </div>
      </div>
      <Flash opacity={flash * 0.55} color={color}
        at={`${((padLeft + 200 * escala) / 1920) * 100}% ${((padTop + RAIL * escala) / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

export const casoVoltaDefaults: Props = {
  pergunta: "lembra do desconto de 30%?",
  deQuando: "02:56",
  paraQuando: "16:41",
  ghosts: 9,
  durF: 96,
  impactFrame: 12,
  color: KIN.gold,
  colorOn: KIN.green,
  transparent: true,
  anchor: "top",
  padLeft: 140,
  padTop: 185,
  escala: 1,
  scrim: 0.86,
};

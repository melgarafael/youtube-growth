import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, PISO, Ricochet, Scrim, SNAP, SUCK, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const umNumeroSoSchema = z.object({
  rotuloAntes: z.string(),
  rotuloChips: z.string(),
  rotuloDor: z.string(),
  rotuloDepois: z.string(),
  agentes: z.number(),
  cor: z.string(),
  corVivo: z.string(),
  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean().optional(),
  scrim: z.number().optional(),
  padLeft: z.number().optional(),
  padTop: z.number().optional(),
  escala: z.number().optional(),
  anchor: z.enum(["center", "top"]),
});
type Props = z.infer<typeof umNumeroSoSchema>;

const W = 950, H = 400;
const CARD_W = 168, CARD_H = 214, CARD_Y = 100;
const CX = [470, 660, 850];
const CENTRO = 1;
const COL_X = 10;
const ROT_Y = 120, CHIP_Y = 184, DOR_Y = 252;
const DES_CY = 217, DES_HH = 183;

const cobreX = (w: number, s: number) => Math.min(52, ((w * s) / 2 / 0.38 / 1920) * 100);
const cobre2 = (hh: number, s: number) => ((hh * s) / 0.38 / 1080) * 100;

const HALO = "0 0 2px #000, 0 0 6px #000, 0 0 16px rgba(0,0,0,0.95), 0 8px 20px rgba(0,0,0,0.9)";

export const MotionUmNumeroSo: React.FC<Props> = ({
  rotuloAntes, rotuloChips, rotuloDor, rotuloDepois, agentes, cor, corVivo, impactFrame, durF,
  transparent, scrim, padLeft, padTop, escala, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 2.4, pulse: 0.07 });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(8, durF - SAIDA);
  const op = interpolate(frame, [0, 5, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const S = escala ?? 1;
  const L = padLeft ?? 150;
  const T = anchor === "top" ? (padTop ?? 600) : (1080 - H * S) / 2;

  const t = frame - impactFrame;

  const dobra = interpolate(t, [0, 13], [0, 1], { ...clamp, easing: SUCK });

  const cards = CX.map((cx, i) => {
    const p = spring({ frame: frame - i * 2, fps, config: { damping: 14, mass: 0.5, stiffness: 230 } });
    const e = interpolate(p, [0, 1], [0, 1], clamp);
    const sobrevive = i === CENTRO;

    const halo = sobrevive && t > 0
      ? Math.max(0, Math.sin((t - 2) * 0.5)) * Math.exp(-Math.max(0, t - 2) / 12)
      : (t > 0 ? 0 : (0.5 + 0.5 * Math.sin(frame * (0.30 + i * 0.11) + i * 2.1)));
    return {
      cx,

      aceso: sobrevive ? interpolate(t, [0, 6], [0, 1], clamp) : 0,
      op: interpolate(e, [0, 0.3], [0, 1], clamp) * (sobrevive ? 1 : 1 - Math.min(1, dobra * 1.25)),
      enter: interpolate(e, [0, 0.55, 1], [0.55, 1.06, 1], { ...clamp, easing: SNAP }),
      blur: Math.max(0, 1 - Math.abs(e * 2 - 1)) * 5,
      halo,
      sobrevive,

      fold: sobrevive ? 0 : dobra,
      slide: sobrevive ? 0 : (CX[CENTRO] - cx) * dobra * 0.92,
      queda: sobrevive ? 0 : dobra * 26,
    };
  });

  const dedoX = interpolate(frame, [1, 5, 8, 11, 14], [CX[0] - 40, CX[0], CX[2] - 30, CX[2], CX[CENTRO]],
    { ...clamp, easing: OUT });

  const dedoY = interpolate(frame, [1, 4, 6, 9, 12, 16], [66, -54, -18, -54, -18, 60], { ...clamp, easing: OUT });
  const dedoOp = interpolate(frame, [1, 4, impactFrame + 2, impactFrame + 8], [0, 1, 1, 0], clamp);

  const leque = Array.from({ length: agentes }, (_, i) => {
    const p = spring({ frame: t - 4 - i * 3, fps, config: { damping: 15, mass: 0.5, stiffness: 170 } });
    const e = interpolate(p, [0, 1], [0, 1], clamp);
    const ang = (i - (agentes - 1) / 2) * 17;
    return { op: e, ang: ang * e, dist: 122 * e };
  });

  const fantasma = interpolate(t, [8, 12, 24], [0, 0.26, 0], clamp);
  const fantasmaFecha = interpolate(t, [8, 24], [0.55, 0.06], clamp);

  const TOP_SIZE = Math.max(PISO, fit(Math.max(rotuloAntes.length, rotuloDepois.length), 260, PISO, 44, 0.58));
  const CHIP_SIZE = Math.max(PISO, fit(rotuloChips.length, 220, PISO, 40, 0.58));
  const DOR_SIZE = Math.max(PISO, fit(Math.ceil(rotuloDor.length / 2), 330, PISO, 38, 0.53));

  const trocaTexto = interpolate(t, [2, 9], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {transparent && scrim ? (
        <Scrim cx={((L + (W / 2) * S) / 1920) * 100} cy={((T + DES_CY * S) / 1080) * 100}
          rx={cobreX(W, S)} ry={cobre2(DES_HH, S)} intensity={scrim * op} />
      ) : null}

      <div style={{
        position: "absolute", left: L, top: T, width: W, height: H, overflow: "hidden",
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${S * (1 + pulse * 0.3)})`,
        transformOrigin: "35% 50%",
      }}>
        <div style={{ position: "absolute", left: COL_X, top: ROT_Y, height: 56 }}>
          <div style={{ position: "absolute", left: 0, top: 0, opacity: 1 - trocaTexto,
            transform: `translateY(${-trocaTexto * 16}px)`,
            fontFamily: SANS, fontWeight: 800, fontSize: TOP_SIZE, color: "#fff",
            textShadow: HALO, whiteSpace: "nowrap" }}>{rotuloAntes}</div>
          <div style={{ position: "absolute", left: 0, top: 0, opacity: trocaTexto,
            transform: `translateY(${(1 - trocaTexto) * 18}px)`,
            fontFamily: SANS, fontWeight: 800, fontSize: TOP_SIZE, color: corVivo,
            textShadow: HALO, whiteSpace: "nowrap" }}>{rotuloDepois}</div>
        </div>
        <div style={{ position: "absolute", left: COL_X, top: CHIP_Y, opacity: 1 - trocaTexto,
          fontFamily: SANS, fontWeight: 800, fontSize: CHIP_SIZE, color: "#C9D2DC",
          textShadow: HALO, whiteSpace: "nowrap" }}>{rotuloChips}</div>

        {leque.map((p, i) => (
          <div key={i} style={{
            position: "absolute", left: CX[CENTRO] - 62, top: CARD_Y + 30,
            width: 124, height: 62, opacity: p.op * 0.95,
            transform: `rotate(${p.ang}deg) translateY(${-p.dist}px)`, transformOrigin: "50% 190%",
            border: `2.5px solid ${corVivo}`, borderRadius: 8, boxSizing: "border-box",
            background: "rgba(11,13,18,0.82)", boxShadow: `0 0 20px ${corVivo}55`,
          }}>
            <div style={{ position: "absolute", left: 14, top: 16, width: 22, height: 22,
              border: `2.5px solid ${corVivo}`, borderRadius: "50%" }} />
            <div style={{ position: "absolute", left: 46, top: 20, width: 60, height: 5,
              background: corVivo, opacity: 0.9, borderRadius: 3 }} />
            <div style={{ position: "absolute", left: 46, top: 33, width: 40, height: 5,
              background: corVivo, opacity: 0.55, borderRadius: 3 }} />
          </div>
        ))}

        {fantasma > 0.02 && CX.filter((_, i) => i !== CENTRO).map((cx, k) => (
          <div key={`g${k}`} style={{
            position: "absolute", left: cx - CARD_W / 2, top: CARD_Y, width: CARD_W, height: CARD_H,
            border: `2px solid ${cor}`, borderRadius: 16, opacity: fantasma, boxSizing: "border-box",
            transform: `scaleX(${fantasmaFecha})`, transformOrigin: "50% 50%",
          }} />
        ))}

        {cards.map((c, i) => (
          <div key={i} style={{
            position: "absolute", left: c.cx - CARD_W / 2 + c.slide, top: CARD_Y + c.queda,
            width: CARD_W, height: CARD_H, opacity: c.op,
            zIndex: c.sobrevive ? 3 : 1,
            transform: `scale(${c.enter}) scaleX(${1 - c.fold * 0.94}) rotate(${c.fold * (i < CENTRO ? 6 : -6)}deg)`,
            transformOrigin: "50% 50%",
            filter: c.blur > 0.2 ? `blur(${c.blur}px)` : undefined,
          }}>
            <div style={{ position: "absolute", inset: -14, borderRadius: 24,
              border: `3px solid ${c.aceso > 0.5 ? corVivo : cor}`,
              opacity: 0.18 + c.halo * 0.62, boxShadow: `0 0 ${16 + c.halo * 26}px ${c.aceso > 0.5 ? corVivo : cor}` }} />
            <div style={{ position: "absolute", inset: 0, borderRadius: 16, boxSizing: "border-box",
              border: `3px solid ${c.aceso > 0.5 ? corVivo : cor}`,
              background: "rgba(11,13,18,0.88)",
              boxShadow: c.aceso > 0.5 ? `0 0 34px ${corVivo}66` : "0 12px 28px rgba(0,0,0,0.7)" }}>
              <div style={{ position: "absolute", left: 26, top: 26, width: 62, height: 50,
                border: `3px solid ${c.aceso > 0.5 ? corVivo : cor}`, borderRadius: 8,
                background: "rgba(255,255,255,0.05)" }}>
                <div style={{ position: "absolute", left: 0, top: 16, width: 62, height: 3, background: c.aceso > 0.5 ? corVivo : cor, opacity: 0.8 }} />
                <div style={{ position: "absolute", left: 0, top: 31, width: 62, height: 3, background: c.aceso > 0.5 ? corVivo : cor, opacity: 0.8 }} />
                <div style={{ position: "absolute", left: 29, top: 0, width: 3, height: 50, background: c.aceso > 0.5 ? corVivo : cor, opacity: 0.8 }} />
              </div>
              <div style={{ position: "absolute", left: 26, top: 100, width: CARD_W - 52, height: 8,
                background: c.aceso > 0.5 ? corVivo : cor, opacity: 0.85, borderRadius: 4 }} />
              <div style={{ position: "absolute", left: 26, top: 122, width: CARD_W - 82, height: 8,
                background: c.aceso > 0.5 ? corVivo : cor, opacity: 0.5, borderRadius: 4 }} />
              <div style={{ position: "absolute", left: 26, top: 158, width: CARD_W - 52, height: 26,
                border: `2.5px solid ${c.aceso > 0.5 ? corVivo : cor}`, borderRadius: 6, opacity: 0.7 }} />
            </div>
          </div>
        ))}

        <svg width={92} height={150} viewBox="0 0 92 150" style={{
          position: "absolute", left: dedoX - 46, top: CARD_Y + CARD_H + dedoY,
          opacity: dedoOp, zIndex: 5, overflow: "visible",
          filter: "drop-shadow(0 0 12px rgba(0,0,0,0.95))",
        }}>
          <path d="M30 150 L26 84 Q24 52 40 38 Q54 26 64 34 Q72 41 66 54 L56 76 Q72 74 78 84
                   Q86 96 76 110 L70 150 Z"
            fill="rgba(11,13,18,0.86)" stroke="#F2EFE7" strokeWidth={3.4} strokeLinejoin="round" />
          <path d="M40 42 Q52 34 62 40 Q60 54 50 58 Q41 56 40 42 Z"
            fill="none" stroke="#F2EFE7" strokeWidth={2.6} opacity={0.85} />
        </svg>

        <div style={{ position: "absolute", left: CX[CENTRO], top: CARD_Y + CARD_H / 2 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[corVivo, "#fff"]} count={12} spread={150} />
        </div>

        <div style={{ position: "absolute", left: COL_X, top: DOR_Y, width: 340,
          opacity: 1 - trocaTexto, transform: `translateY(${trocaTexto * 12}px)`,
          fontFamily: SANS, fontWeight: 800, fontSize: DOR_SIZE, lineHeight: 1.14, color: "#fff",
          textShadow: HALO }}>{rotuloDor}</div>
      </div>

      <Flash opacity={flash * 0.7} color={corVivo} at="30% 62%" />
    </AbsoluteFill>
  );
};

export const umNumeroSoDefaults: Props = {
  rotuloAntes: "3 números",
  rotuloChips: "3 chips",
  rotuloDor: "o cliente tem que adivinhar qual",
  rotuloDepois: "1 número",
  agentes: 3,
  cor: "#8E9AA8",
  corVivo: KIN.cyan,
  impactFrame: 12,
  durF: 102,
  transparent: true,
  scrim: 0.88,
  padLeft: 150,
  padTop: 600,
  escala: 1,
  anchor: "top",
};

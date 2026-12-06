import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, PISO, Ricochet, Scrim, SNAP, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const duasPortasSchema = z.object({
  carimboEsq: z.string(),
  carimboDir: z.string(),
  corPrecaria: z.string(),
  corFirme: z.string(),
  corMorta: z.string(),
  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean().optional(),
  scrim: z.number().optional(),
  padLeft: z.number().optional(),
  padTop: z.number().optional(),
  escala: z.number().optional(),
  anchor: z.enum(["center", "top"]),
});
type Props = z.infer<typeof duasPortasSchema>;

const W = 830, H = 400;
const PRED_Y = 18, PRED_H = 258;
const MEIO = 415;
const CAR_Y = 300;
const DES_CY = 200, DES_HH = 200;

const JAN_X = 96, JAN_W = 186, JAN_Y = 150, JAN_H = 106;
const CUNHA_X = JAN_X + JAN_W - 6, CUNHA_W = 54;

const CAT_X = 640, CAT_Y = 186, CAT_R = 17, CAT_BRACO = 60;

const HALO = "0 0 2px #000, 0 0 6px #000, 0 0 16px rgba(0,0,0,0.95), 0 8px 20px rgba(0,0,0,0.9)";
const PAREDE = "#98A3B0";

export const MotionDuasPortas: React.FC<Props> = ({
  carimboEsq, carimboDir, corPrecaria, corFirme, corMorta, impactFrame, durF,
  transparent, scrim, padLeft, padTop, escala, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 3.4, pulse: 0.05 });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(8, durF - SAIDA);
  const op = interpolate(frame, [0, 5, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const S = escala ?? 1;
  const L = padLeft ?? 300;
  const T = anchor === "top" ? (padTop ?? 620) : (1080 - H * S) / 2;

  const t = frame - impactFrame;

  const nasce = spring({ frame: frame - 1, fps, config: { damping: 15, mass: 0.5, stiffness: 220 } });
  const ent = interpolate(nasce, [0, 1], [0, 1], clamp);

  const bate = interpolate(t, [0, 4], [0, 1], { ...clamp, easing: OUT });
  const tremor = t >= -2 && t < 8 ? Math.sin((t + 2) * 3.3) * 7 * Math.exp(-Math.max(0, t) / 3) : 0;
  const abre = interpolate(ent, [0, 1], [0, 1], clamp) * (1 - bate);
  const luzViva = 1 - bate;
  const pisca = 0.45 + 0.55 * Math.max(0, Math.sin(frame * 0.62));
  const corLuz = bate > 0.5 ? corMorta : corPrecaria;

  const FLUXO_N = 9;
  const congela = t >= 0 ? interpolate(t, [0, 9], [1, 0], clamp) : 1;
  const uEsq = (i: number) => {
    const base = Math.min(frame, impactFrame);
    return ((base * 0.055 + i / FLUXO_N) % 1 + 1) % 1;
  };

  const passo = frame * 0.0567;
  const k = Math.floor(passo);
  const f2 = Math.min(1, (passo - k) / 0.55);
  const rotCat = 120 * (k + f2 * f2 * (3 - 2 * f2));
  const DIR_N = 3;
  const uDir = (i: number) => ((frame * 0.017 + i / DIR_N) % 1 + 1) % 1;

  const carE = spring({ frame: t - 3, fps, config: { damping: 11, mass: 0.6, stiffness: 210 } });
  const carD = spring({ frame: t - 12, fps, config: { damping: 11, mass: 0.6, stiffness: 210 } });
  const selo = interpolate(ent, [0.4, 1], [0, 1], clamp);

  const CAR_SIZE = Math.max(PISO, fit(
    Math.ceil(Math.max(carimboEsq.length, carimboDir.length) / 2), 360, PISO, 36, 0.53));

  const carimbo = (p: number) => ({
    opacity: interpolate(p, [0, 0.25], [0, 1], clamp),
    transform: `scale(${interpolate(p, [0, 0.5, 1], [1.5, 0.94, 1], clamp)}) rotate(${interpolate(p, [0, 1], [-4.5, -1.6], clamp)}deg)`,
  });

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {transparent && scrim ? (
        <Scrim cx={((L + (W / 2) * S) / 1920) * 100} cy={((T + DES_CY * S) / 1080) * 100}
          rx={52} ry={49} intensity={scrim * op} />
      ) : null}

      <div style={{
        position: "absolute", left: L, top: T, width: W, height: H, overflow: "hidden",
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${S * (1 + pulse * 0.3)})`,
        transformOrigin: "50% 45%",
      }}>
        <div style={{ position: "absolute", left: 0, top: PRED_Y, width: W, height: PRED_H,
          border: `3px solid ${PAREDE}`, borderRadius: 3, boxSizing: "border-box",

          background: "rgba(7,9,14,0.94)", opacity: ent,
          boxShadow: "0 10px 30px rgba(0,0,0,0.55)" }} />
        <div style={{ position: "absolute", left: MEIO - 2, top: PRED_Y + 10, width: 4, height: PRED_H - 20,
          background: PAREDE, opacity: ent * 0.5 }} />
        <div style={{ position: "absolute", left: 0, top: PRED_Y + PRED_H - 3, width: W, height: 6,
          background: PAREDE, opacity: ent * 0.9, borderRadius: 3 }} />

        <div style={{ position: "absolute", left: JAN_X, top: JAN_Y, width: JAN_W, height: JAN_H,
          border: `3px solid ${PAREDE}`, background: "#04060A", boxSizing: "border-box",
          opacity: ent, borderRadius: 2 }} />
        {Array.from({ length: FLUXO_N }, (_, i) => {
          const u = uEsq(i);
          const x = -20 + u * 300;
          if (x > JAN_X + JAN_W - 16) return null;
          return (
            <div key={`e${i}`} style={{
              position: "absolute", left: x, top: JAN_Y + JAN_H - 34 + Math.sin(u * 7 + i) * 4,
              width: 13, height: 13, borderRadius: "50%", background: corLuz,
              boxShadow: `0 0 14px ${corLuz}`, opacity: ent * congela * 0.92,
            }} />
          );
        })}
        <div style={{
          position: "absolute", left: JAN_X, top: JAN_Y - JAN_H * (1 - bate) * 0.96,
          width: JAN_W, height: JAN_H,
          background: [
            "repeating-linear-gradient(180deg, rgba(242,239,231,0.30) 0 2px, rgba(0,0,0,0) 2px 17px)",
            "linear-gradient(180deg,#4A5462 0%,#2B323D 46%,#141922 100%)",
          ].join(", "),
          border: `3px solid ${PAREDE}`, borderBottom: `4px solid #F2EFE7`,
          boxSizing: "border-box", borderRadius: 2, opacity: ent,
          boxShadow: "0 8px 22px rgba(0,0,0,0.8)",
        }} />
        <div style={{
          position: "absolute", left: JAN_X - 16, top: JAN_Y + JAN_H / 2 - 9,
          width: JAN_W + 32, height: 18, opacity: ent * bate,
          border: `3px solid ${PAREDE}`, boxSizing: "border-box", borderRadius: 3,
          background: "rgba(7,9,14,0.86)",
        }} />
        <svg width={54} height={60} viewBox="0 0 54 60" style={{
          position: "absolute", left: JAN_X + JAN_W / 2 - 27, top: JAN_Y + JAN_H / 2 - 32,
          overflow: "visible", opacity: ent * bate,
        }}>
          <path d="M17 26 V19 a10 10 0 0 1 20 0 V26" fill="none" stroke={PAREDE}
            strokeWidth={4} strokeLinecap="round" />
          <rect x={10} y={26} width={34} height={28} rx={5} fill="rgba(7,9,14,0.92)"
            stroke={PAREDE} strokeWidth={3.4} />
          <circle cx={27} cy={40} r={4} fill="none" stroke={PAREDE} strokeWidth={3} />
        </svg>
        <div style={{
          position: "absolute", left: CUNHA_X, top: JAN_Y - JAN_H * (1 - bate) * 0.96 + JAN_H - 4,
          width: CUNHA_W, height: JAN_H * (1 - bate) * 0.96 + 8,
          opacity: ent * Math.max(0, 1 - bate * 3),
          transform: `translate(${tremor}px, 0)`,
          background: `linear-gradient(90deg, ${KIN.gold}55, ${KIN.gold}18)`,
          borderLeft: `4px solid ${KIN.gold}`, borderTop: `4px solid ${KIN.gold}`,
          clipPath: "polygon(0 0, 100% 100%, 0 100%)",
        }} />
        <div style={{
          position: "absolute", left: CUNHA_X + 6, top: JAN_Y + JAN_H - 26,

          width: 210, height: 200, opacity: ent * (t < 1 ? 1 : interpolate(t, [1, 11], [1, 0], clamp)),
          transform: `rotate(-20deg) translate(${tremor}px, ${Math.abs(tremor) * 0.4}px)`,
          transformOrigin: "6% 12%",
        }}>
          <div style={{ position: "absolute", left: 52, top: 46, width: 46, height: 168,
            border: "3.4px solid #F2EFE7", borderRadius: 20,
            background: "rgba(11,13,18,0.86)", transform: "rotate(-18deg)", transformOrigin: "50% 0%" }} />
          <div style={{ position: "absolute", left: 26, top: 12, width: 84, height: 66,
            border: "3.4px solid #F2EFE7", borderRadius: 18,
            background: "rgba(11,13,18,0.9)" }} />
          {[0, 1, 2].map((d) => (
            <div key={d} style={{
              position: "absolute", left: -12 - d * 2, top: 20 + d * 17, width: 48, height: 15,
              border: "3.2px solid #F2EFE7", borderRadius: 8, background: "rgba(11,13,18,0.9)",
              transform: `rotate(${-8 + d * 5}deg)`,
            }} />
          ))}
          <div style={{ position: "absolute", left: 14, top: -6, width: 46, height: 16,
            border: "3.2px solid #F2EFE7", borderRadius: 9, background: "rgba(11,13,18,0.9)",
            transform: "rotate(-34deg)" }} />
        </div>
        <div style={{ position: "absolute", left: 40, top: 52, width: 30, height: 30, borderRadius: "50%",
          border: `3px solid ${corLuz}`, opacity: ent,
          background: corLuz,
          boxShadow: `0 0 ${8 + luzViva * pisca * 26}px ${corLuz}`,
          transform: `scale(${0.86 + luzViva * pisca * 0.18})` }} />

        <div style={{ position: "absolute", left: 726, top: 150, width: 56, height: 74,
          border: `3px solid ${corFirme}`, borderRadius: 6, boxSizing: "border-box",
          background: "rgba(11,13,18,0.8)", opacity: ent, boxShadow: `0 0 18px ${corFirme}55` }}>
          <div style={{ position: "absolute", left: 10, top: 14, width: 36, height: 5,
            background: corFirme, opacity: 0.9, borderRadius: 3 }} />
          <div style={{ position: "absolute", left: 10, top: 30, width: 36, height: 22,
            border: `2.5px solid ${corFirme}`, borderRadius: 3, opacity: 0.8 }} />
        </div>
        <svg width={82} height={82} viewBox="0 0 82 82" style={{
          position: "absolute", left: 480, top: 52, overflow: "visible",
          opacity: selo, transform: `scale(${interpolate(selo, [0, 1], [1.4, 1], clamp)}) rotate(-7deg)`,
        }}>
          <circle cx="41" cy="41" r="33" fill="rgba(77,208,225,0.10)" stroke={corFirme} strokeWidth={4} />
          <path d="M24 42 L36 55 L59 28" fill="none" stroke={corFirme} strokeWidth={6}
            strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <svg width={200} height={200} viewBox="-100 -100 200 200" style={{
          position: "absolute", left: CAT_X - 100, top: CAT_Y - 100, overflow: "visible", opacity: ent,
        }}>
          <g transform={`rotate(${rotCat})`}>
            {[0, 120, 240].map((a) => (
              <g key={a} transform={`rotate(${a})`}>
                <rect x={CAT_R - 2} y={-6} width={CAT_BRACO} height={12} rx={6}
                  fill="rgba(77,208,225,0.16)" stroke={corFirme} strokeWidth={3} />
              </g>
            ))}
          </g>
          <circle cx="0" cy="0" r={CAT_R} fill="rgba(11,13,18,0.9)" stroke={corFirme} strokeWidth={4} />
          <rect x={-6} y={40} width={12} height={PRED_Y + PRED_H - CAT_Y - 40} rx={4} fill="rgba(11,13,18,0.9)" stroke={PAREDE} strokeWidth={3} />
        </svg>
        {Array.from({ length: DIR_N }, (_, i) => {
          const u = uDir(i);
          const x = 452 + u * 176;
          return (
            <div key={`d${i}`} style={{
              position: "absolute", left: x, top: CAT_Y + 34, width: 12, height: 12,
              borderRadius: "50%", background: corFirme, boxShadow: `0 0 14px ${corFirme}`,
              opacity: ent * 0.9,
            }} />
          );
        })}

        <div style={{ position: "absolute", left: JAN_X + JAN_W / 2, top: JAN_Y + JAN_H / 2 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[corPrecaria, "#fff"]} count={14} spread={170} />
        </div>

        <div style={{ position: "absolute", left: 8, top: CAR_Y, width: 390, ...carimbo(carE),
          fontFamily: SANS, fontWeight: 800, fontSize: CAR_SIZE, lineHeight: 1.13,
          color: "#fff", textShadow: HALO }}>{carimboEsq}</div>
        <div style={{ position: "absolute", left: MEIO + 18, top: CAR_Y, width: 390, ...carimbo(carD),
          fontFamily: SANS, fontWeight: 800, fontSize: CAR_SIZE, lineHeight: 1.13,
          color: corFirme, textShadow: HALO }}>{carimboDir}</div>
      </div>

      <Flash opacity={flash * 0.85} color={corPrecaria} at="28% 78%" />
    </AbsoluteFill>
  );
};

export const duasPortasDefaults: Props = {
  carimboEsq: "a porta é do WhatsApp, não sua",
  carimboDir: "não depende de um celular ligado",
  corPrecaria: KIN.green,
  corFirme: KIN.cyan,
  corMorta: "#6B7480",
  impactFrame: 12,
  durF: 120,
  transparent: true,
  scrim: 0.88,
  padLeft: 300,
  padTop: 620,
  escala: 1,
  anchor: "top",
};

import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const calibreFeedSchema = z.object({
  linhaA: z.string(),
  linhaB: z.string(),
  palavraChave: z.string(),
  impactFrame: z.number(),
  fechaFrame: z.number(),
  durF: z.number(),
  passoFecho: z.number(),
  velocidade: z.number(),
  corFina: z.string(),
  corDensa: z.string(),
  corDatum: z.string(),
  transparent: z.boolean(),
});
type Props = z.infer<typeof calibreFeedSchema>;

const DATUM = 630;
const FOLGA = 56;
const JAW_X = 760;
const JAW_W = 480;
const H_FINA = 26;
const W_FINA = 188;
const H_DENSA = 150;
const W_DENSA = 250;
const LIFT = 118;

const CICLO = 2560;
const PASSO = 512;
const N_FINAS = 4;
const FASE = 124;

const split = (p: string, h: string) => {
  const i = h ? p.toLowerCase().indexOf(h.toLowerCase()) : -1;
  return i < 0 ? ([p, "", ""] as const) : ([p.slice(0, i), p.slice(i, i + h.length), p.slice(i + h.length)] as const);
};

export const MotionCalibreDoFeed: React.FC<Props> = ({
  linhaA, linhaB, palavraChave, impactFrame, fechaFrame, durF, passoFecho, velocidade,
  corFina, corDensa, corDatum, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 3.2, pulse: 0 });

  const eGab = interpolate(frame, [0, 10], [0, 1], { ...clamp, easing: OUT });
  const eA = spring({ frame: frame - 2, fps, config: { damping: 13, mass: 0.5, stiffness: 180 } });
  const eB = spring({ frame: frame - impactFrame, fps, config: { damping: 11, mass: 0.5, stiffness: 220 } });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(10, durF - SAIDA);
  const op = interpolate(frame, [0, 5, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const fecho = interpolate(frame, [fechaFrame, fechaFrame + 7], [0, passoFecho], { ...clamp, easing: SNAP });
  const boca = DATUM - FOLGA + fecho;
  const dtF = frame - fechaFrame;
  const tremor = dtF >= 0 && dtF < 9 ? Math.sin(dtF * 1.9) * Math.max(0, 1 - dtF / 8) * 2 : 0;

  const finas = Array.from({ length: N_FINAS }, (_, i) => ({
    key: i,
    x: ((frame * velocidade + i * PASSO + FASE) % CICLO) - 420,
  }));
  const blurFina = velocidade * 0.12;

  const CHEGA = 40, ENCOSTA = 62, RECUA = 68, PARADO = 84;
  const posDensa = (f: number) => {
    const aproxima = interpolate(f, [CHEGA, ENCOSTA], [0, 1], { ...clamp, easing: OUT });
    const recua = interpolate(f, [RECUA, PARADO], [0, 1], { ...clamp, easing: SNAP });
    return {

      x: interpolate(aproxima, [0, 1], [-300, JAW_X - W_DENSA]) - recua * 110,
      y: DATUM - H_DENSA - recua * LIFT,
      recua,
    };
  };
  const densa = posDensa(frame);
  const densaAnt = posDensa(frame - 1);
  const densaBlur = Math.min(7, Math.hypot(densa.x - densaAnt.x, densa.y - densaAnt.y) * 0.42);

  const encostou = interpolate(
    spring({ frame: frame - ENCOSTA, fps, config: { damping: 9, mass: 0.4, stiffness: 260 } }),
    [0, 0.4, 1], [0, -7, 0], clamp,
  );

  const [antesB, alvoB, depoisB] = split(linhaB, palavraChave);
  const halo = "0 8px 30px rgba(0,0,0,0.9)";

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {!transparent && <Vignette color={corDensa} />}

      <div style={{ position: "absolute", inset: 0, transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <div style={{
          position: "absolute", top: 120, left: 0, right: 0, textAlign: "center",
          fontFamily: SANS, fontWeight: 800, fontSize: 66, lineHeight: 1.04, letterSpacing: -1,
          color: KIN.ink, textShadow: halo,
          opacity: interpolate(eA, [0, 0.4], [0, 1], clamp),
          transform: `translateY(${(1 - eA) * 18}px)`,
        }}>{linhaA}</div>

        <div style={{
          position: "absolute", top: 206, left: 0, right: 0, textAlign: "center",
          fontFamily: SANS, fontWeight: 800, fontSize: 104, lineHeight: 1.04, letterSpacing: -2,
          color: "#fff", textShadow: halo,
          opacity: interpolate(eB, [0, 0.35], [0, 1], clamp),
          transform: `scale(${interpolate(eB, [0, 0.5, 1], [0.86, 1.06, 1], clamp)})`,
        }}>
          {antesB}<span style={{ color: corDensa, textShadow: `${halo}, 0 0 34px ${corDensa}77` }}>{alvoB}</span>{depoisB}
        </div>

        <svg width="1920" height="1080" viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <filter id="cal-glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="3.4" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          <rect x={700} y={DATUM} width={JAW_W + 120} height={118}
            fill="rgba(42,51,64,0.5)" stroke={KIN.cyan} strokeWidth={2.4} opacity={0.6 * eGab} />
          {Array.from({ length: 9 }, (_, i) => 716 + i * 62).map((x) => (
            <line key={x} x1={x} y1={DATUM + 12} x2={x - 24} y2={DATUM + 104}
              stroke={KIN.cyan} strokeWidth={1.6} opacity={0.22 * eGab} />
          ))}

          <line x1={180} y1={DATUM} x2={1780} y2={DATUM} stroke={corDatum} strokeWidth={1}
            opacity={0.95 * eGab} />
          {Array.from({ length: 13 }, (_, i) => 260 + i * 120).map((x) => (
            <line key={x} x1={x} y1={DATUM} x2={x} y2={DATUM + 10} stroke={corDatum} strokeWidth={1.4}
              opacity={0.4 * eGab} />
          ))}

          <g style={{ filter: blurFina > 0.4 ? `blur(${blurFina}px)` : undefined }}>
            {finas.map((f) => (
              <rect key={f.key} x={f.x} y={DATUM - H_FINA} width={W_FINA} height={H_FINA} rx={2}
                fill="rgba(244,242,236,0.14)" stroke={corFina} strokeWidth={3} opacity={0.95 * eGab} />
            ))}
          </g>

          {densa.recua > 0.02 && (
            <line x1={densa.x - 26} y1={densa.y + H_DENSA + 4} x2={densa.x + W_DENSA + 26} y2={densa.y + H_DENSA + 4}
              stroke={corDensa} strokeWidth={3} opacity={0.5 * densa.recua} />
          )}
          <g style={{ filter: densaBlur > 0.4 ? `blur(${densaBlur}px)` : undefined }}
            transform={`translate(${densa.x + encostou} ${densa.y})`}>
            <rect x={0} y={0} width={W_DENSA} height={H_DENSA} rx={3}
              fill="rgba(11,13,18,0.9)" stroke={corDensa} strokeWidth={3.6} filter="url(#cal-glow)" />
            {Array.from({ length: 9 }, (_, i) => 13 + i * 14.5).map((y) => (
              <line key={y} x1={16} y1={y} x2={W_DENSA - 16} y2={y} stroke={corDensa} strokeWidth={2.4} opacity={0.45} />
            ))}
          </g>

          <g transform={`translate(0 ${tremor})`} opacity={eGab}>
            <path d={`M ${JAW_X} ${boca - 34} L ${JAW_X + 34} ${boca} L ${JAW_X + JAW_W} ${boca}
                      L ${JAW_X + JAW_W} ${boca - 168} L ${JAW_X} ${boca - 168} Z`}
              fill="rgba(42,51,64,0.62)" stroke={KIN.cyan} strokeWidth={3} filter="url(#cal-glow)" />
            <line x1={JAW_X + 34} y1={boca} x2={JAW_X + JAW_W} y2={boca} stroke="#fff" strokeWidth={4} opacity={0.95} />
            {Array.from({ length: 8 }, (_, i) => i).map((i) => (
              <line key={i} x1={JAW_X + 70 + i * 44} y1={boca - 168}
                x2={JAW_X + 70 + i * 44} y2={boca - 168 + (i % 2 ? 14 : 26)}
                stroke={KIN.cyan} strokeWidth={2} opacity={0.5} />
            ))}
          </g>

          <g opacity={0.8 * eGab}>
            <line x1={JAW_X - 34} y1={boca + tremor} x2={JAW_X - 34} y2={DATUM} stroke={KIN.cyan} strokeWidth={2.6} />
            <line x1={JAW_X - 48} y1={boca + tremor} x2={JAW_X - 20} y2={boca + tremor} stroke={KIN.cyan} strokeWidth={2.6} />
            <line x1={JAW_X - 48} y1={DATUM} x2={JAW_X - 20} y2={DATUM} stroke={KIN.cyan} strokeWidth={2.6} />
          </g>
        </svg>
      </div>

      <div style={{ position: "absolute", left: "50%", top: "24%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corDensa, "#fff"]} spread={190} count={14} />
      </div>
      <Flash opacity={flash} color={corDensa} at="50% 24%" />
    </AbsoluteFill>
  );
};

export const calibreFeedDefaults: Props = {
  linhaA: "NÃO É QUALIDADE.",
  linhaB: "É FORMATO.",
  palavraChave: "FORMATO",
  impactFrame: 12,
  fechaFrame: 84,
  durF: 132,
  passoFecho: 26,
  velocidade: 22,
  corFina: KIN.paper,
  corDensa: KIN.gold,
  corDatum: KIN.cyan,
  transparent: false,
};

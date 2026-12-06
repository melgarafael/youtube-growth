import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, KIN, OUT, PISO, SNAP, SUCK, useImpact } from "./fx";
import { useFade } from "./kitAgenda";

const SANS = loadFont("normal", { weights: ["800"], subsets: ["latin"] }).fontFamily;

const OURO_C = "#241A05";
const VERDE_C = "#06301B";

const Par: React.FC<{
  cor: string; w: number; ct: string; extra?: number; opacity?: number; children: React.ReactNode;
}> = ({ cor, w, ct, extra = 2, opacity = 1, children }) => {
  if (opacity <= 0.005) return null;
  return (
    <g opacity={opacity} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g stroke={ct} strokeWidth={w + extra * 2}>{children}</g>
      <g stroke={cor} strokeWidth={w}>{children}</g>
    </g>
  );
};

export const botaoQueFaltaSchema = z.object({

  haloX0: z.number().default(214),
  haloY0: z.number().default(806),
  haloX1: z.number().default(320),
  haloY1: z.number().default(825),

  botX0: z.number().default(325),
  botY0: z.number().default(808),
  botX1: z.number().default(522),
  botY1: z.number().default(840),

  likeX0: z.number().default(931),
  likeY0: z.number().default(812),
  likeX1: z.number().default(950),
  likeY1: z.number().default(838),

  fHalo: z.number().default(0),
  fBotao: z.number().default(12),
  fPisca: z.number().default(44),
  impactFrame: z.number().default(64),
  fLike: z.number().default(95),

  rotulo: z.string().default("INSCREVER"),
  shake: z.number().default(1.8),
  saidaF: z.number().default(4),
  durF: z.number().default(132),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof botaoQueFaltaSchema>;

export const MotionBotaoQueFalta: React.FC<Props> = ({
  haloX0, haloY0, haloX1, haloY1, botX0, botY0, botX1, botY1,
  likeX0, likeY0, likeX1, likeY1,
  fHalo, fBotao, fPisca, impactFrame, fLike, rotulo, shake, saidaF, durF, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const op = useFade(durF, saidaF);

  const im = useImpact(frame, fps, impactFrame, { shake, pulse: 0.06, flashDur: 6 });

  const botW = botX1 - botX0;
  const botH = botY1 - botY0;
  const botCX = botX0 + botW / 2;
  const botCY = botY0 + botH / 2;
  const rBot = botH / 2;

  const pHalo = interpolate(frame - fHalo, [0, 8], [0, 1], { ...clamp, easing: OUT });
  const sHalo = interpolate(frame - fHalo, [0, 10], [0.88, 1], { ...clamp, easing: SNAP });

  const pisca = interpolate(frame - fPisca, [0, 2, 5, 9], [0, 1, 0.2, 0], clamp);

  const haloVida = interpolate(frame - impactFrame, [0, 10], [1, 0.5], clamp);
  const haloCX = (haloX0 + haloX1) / 2;
  const haloCY = (haloY0 + haloY1) / 2;

  const pNasce = interpolate(frame - fBotao, [0, 7], [0, 1], { ...clamp, easing: SNAP });

  const opBot = interpolate(frame - fBotao, [0, 3], [0, 1], clamp);
  const pulsoPisca = interpolate(frame - fPisca - 4, [0, 3, 9], [0, 1, 0], clamp);
  const sBot = interpolate(pNasce, [0, 1], [0.78, 1]) + 0.05 * pulsoPisca + im.pulse;

  const desce = interpolate(frame - impactFrame, [-2, 0], [0, 1], { ...clamp, easing: SUCK });
  const volta = spring({
    frame: frame - impactFrame - 4, fps, config: { damping: 9, mass: 0.5, stiffness: 190 },
  });
  const dyFace = 3 * desce - 2 * volta;
  const inv = interpolate(frame - impactFrame, [-2, 0], [0, 1], clamp);
  const bloom = interpolate(frame - impactFrame, [-1, 0, 4], [0, 0.95, 0], clamp);

  const anel = (atraso: number, alcance: number) => {
    const t = interpolate(frame - impactFrame - atraso, [0, 11], [0, 1], { ...clamp, easing: OUT });
    return { d: alcance * t, o: interpolate(t, [0, 0.12, 1], [0, 0.85, 0], clamp) };
  };
  const a1 = anel(0, 5);
  const a2 = anel(6, 3.5);

  const respiraBot = frame >= impactFrame + 14
    ? 0.25 + 0.2 * (1 + Math.sin(((frame - impactFrame - 14) / 30) * Math.PI * 2)) : 0;

  const pLike = interpolate(frame - fLike, [0, 7], [0, 1], { ...clamp, easing: SNAP });
  const opLike = interpolate(frame - fLike, [0, 4], [0, 1], clamp);
  const likeCX = (likeX0 + likeX1) / 2;
  const likeCY = (likeY0 + likeY1) / 2;

  const tPulso = interpolate(frame - fLike - 3, [0, 9], [0, 1], { ...clamp, easing: OUT });
  const pulsoVivo = frame >= fLike + 3 && frame <= fLike + 13;
  const yFaisca = likeY0 - 2 - 7 * tPulso;
  const respiraLike = frame >= fLike + 13
    ? 0.3 + 0.25 * (1 + Math.sin(((frame - fLike - 13) / 26) * Math.PI * 2)) : 0;

  const fs = fit(Math.max(1, rotulo.length), botW - 26, PISO, 34, 0.66);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <svg
        width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{
          position: "absolute", inset: 0, opacity: op,
          transform: `translate(${im.shakeX}px, ${im.shakeY}px)`,
        }}
      >
        <g
          opacity={pHalo * haloVida}
          transform={`translate(${haloCX} ${haloCY}) scale(${sHalo}) translate(${-haloCX} ${-haloCY})`}
        >
          {pisca > 0.01 && (
            <Par cor={KIN.gold} w={6} ct={OURO_C} extra={0} opacity={pisca * 0.5}>
              <rect x={haloX0} y={haloY0} width={haloX1 - haloX0} height={haloY1 - haloY0} rx={9} />
            </Par>
          )}
          <Par cor={KIN.gold} w={2 + pisca} ct={OURO_C} extra={1.5}>
            <rect x={haloX0} y={haloY0} width={haloX1 - haloX0} height={haloY1 - haloY0} rx={9} />
          </Par>
        </g>

        <g opacity={opBot}>
          {a1.o > 0.01 && (
            <Par cor={KIN.gold} w={2.5} ct={OURO_C} extra={1} opacity={a1.o}>
              <rect x={botX0 - a1.d} y={botY0 - a1.d} width={botW + a1.d * 2}
                height={botH + a1.d * 2} rx={rBot + a1.d} />
            </Par>
          )}
          {a2.o > 0.01 && (
            <Par cor={KIN.gold} w={2} ct={OURO_C} extra={1} opacity={a2.o * 0.8}>
              <rect x={botX0 - a2.d} y={botY0 - a2.d} width={botW + a2.d * 2}
                height={botH + a2.d * 2} rx={rBot + a2.d} />
            </Par>
          )}
        </g>
        <g
          opacity={opBot}
          transform={`translate(${botCX} ${botCY}) scale(${sBot}) translate(${-botCX} ${-botCY})`}
        >
          {bloom > 0.01 && (
            <>
              <rect x={botX0 - 3} y={botY0 - 3} width={botW + 6} height={botH + 6} rx={rBot + 3}
                fill="none" stroke="#FFF6DE" strokeWidth={6} opacity={bloom * 0.85} />
              <rect x={botX0 - 1.5} y={botY0 - 1.5} width={botW + 3} height={botH + 3} rx={rBot + 1.5}
                fill="none" stroke="#FFFFFF" strokeWidth={2.5} opacity={bloom} />
            </>
          )}

          {respiraBot > 0 && (
            <rect x={botX0 - 4} y={botY0 - 4} width={botW + 8} height={botH + 8} rx={rBot + 4}
              fill="none" stroke={KIN.gold} strokeWidth={7} opacity={respiraBot * 0.35} />
          )}

          <rect x={botX0 - 2} y={botY0 - 2} width={botW + 4} height={botH + 4} rx={rBot + 2}
            fill={OURO_C} />

          <g transform={`translate(0 ${dyFace})`}>
            <rect x={botX0} y={botY0} width={botW} height={botH} rx={rBot} fill={KIN.gold} />
            <rect x={botX0} y={botY0} width={botW} height={botH} rx={rBot}
              fill={KIN.bg} opacity={inv} />
            <rect x={botX0 + 1} y={botY0 + 1} width={botW - 2} height={botH - 2} rx={rBot - 1}
              fill="none" stroke={KIN.gold} strokeWidth={2} opacity={inv} />
            <text x={botCX} y={botCY} textAnchor="middle" dominantBaseline="central"
              fontFamily={SANS} fontWeight={800} fontSize={fs}
              fill={KIN.bg} opacity={1 - inv}>{rotulo}</text>
            <text x={botCX} y={botCY} textAnchor="middle" dominantBaseline="central"
              fontFamily={SANS} fontWeight={800} fontSize={fs}
              fill={KIN.gold} opacity={inv}>{rotulo}</text>
          </g>
        </g>

        <g
          opacity={opLike}
          transform={`translate(${likeCX} ${likeCY}) scale(${interpolate(pLike, [0, 1], [0.5, 1])}) translate(${-likeCX} ${-likeCY})`}
        >
          <Par cor={KIN.green} w={3} ct={VERDE_C} extra={1}
            opacity={frame >= fLike + 13 ? 0.72 + 0.28 * respiraLike : 1}>
            <rect x={likeX0} y={likeY0} width={likeX1 - likeX0} height={likeY1 - likeY0} rx={9} />
          </Par>
          {pulsoVivo && (
            <g opacity={interpolate(tPulso, [0, 0.15, 1], [0, 1, 0], clamp)}>
              <circle cx={likeCX} cy={yFaisca} r={3.5} fill={VERDE_C} />
              <circle cx={likeCX} cy={yFaisca} r={2.5} fill={KIN.green} />
            </g>
          )}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const botaoQueFaltaDefaults: Props = {
  haloX0: 214,
  haloY0: 806,
  haloX1: 320,
  haloY1: 825,
  botX0: 325,
  botY0: 808,
  botX1: 522,
  botY1: 840,
  likeX0: 931,
  likeY0: 812,
  likeX1: 950,
  likeY1: 838,
  fHalo: 0,
  fBotao: 12,
  fPisca: 44,
  impactFrame: 64,
  fLike: 95,
  rotulo: "INSCREVER",
  shake: 1.8,
  saidaF: 4,
  durF: 132,
  transparent: true,
};

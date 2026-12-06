import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, SNAP, SUCK, useImpact } from "./fx";

export const TRILHA = {
  nos: 4,
  x0: 1024,
  passo: 132,
  cy: 865,
  noR: 22,
  anelR: 44,
} as const;

export const noX = (i: number) => TRILHA.x0 + i * TRILHA.passo;

const c01 = (v: number) => Math.max(0, Math.min(1, v));

export const aFichaChegaVaziaSchema = z.object({
  durF: z.number().int().default(99),

  impactFrame: z.number().int().default(12),

  picoF: z.number().int().default(89),
  transparent: z.boolean().default(true),
  zonaX: z.number().default(900),
  zonaY: z.number().default(720),

  x0: z.number().default(TRILHA.x0),
  cy: z.number().default(TRILHA.cy),
  passo: z.number().default(TRILHA.passo),
  nos: z.number().int().default(TRILHA.nos),
  noR: z.number().default(TRILHA.noR),
  noSw: z.number().default(4),
  noOp: z.number().default(0.4),
  anelR: z.number().default(TRILHA.anelR),
  anelSw: z.number().default(7),
  trilhaSw: z.number().default(4),
  trilhaOp: z.number().default(0.3),

  barraW: z.number().default(44),
  barraH: z.number().default(16),

  trilhaF: z.number().int().default(10),
  noStaggerF: z.number().int().default(3),
  anelNasceF: z.number().int().default(2),
  barraCursoPx: z.number().default(14),
  flashR: z.number().default(60),
  empurroesF: z.array(z.number().int()).default([12, 36, 46]),
  empurraoDurF: z.number().int().default(8),
  ricochetePx: z.number().default(4),
  apagaF: z.array(z.number().int()).default([28, 46, 56, 62]),
  apagaDurF: z.number().int().default(5),
  retraiF: z.number().int().default(81),
  retraiDurF: z.number().int().default(8),
  fadeOutF: z.number().int().default(7),

  corAnel: z.string().default(KIN.cyan),
  corNo: z.string().default(KIN.gold),
  corBarra: z.string().default(KIN.gold),

  haloStd: z.number().default(9),
  haloOp: z.number().default(0.92),
  haloGanho: z.number().default(3.4),

  shakePx: z.number().default(4),
  flashOp: z.number().default(0.5),
  blurMax: z.number().default(15),
});
export type AFichaChegaVaziaProps = z.infer<typeof aFichaChegaVaziaSchema>;
export const aFichaChegaVaziaDefaults: AFichaChegaVaziaProps = aFichaChegaVaziaSchema.parse({});

export const calculateMetadata = ({ props }: { props: AFichaChegaVaziaProps }) => ({
  durationInFrames: Math.max(1, Math.round(props.durF ?? 99)),
});

const No: React.FC<{ x: number; y: number; r: number; sw: number; cor: string; op: number; p: number; apaga: number }> = ({
  x, y, r, sw, cor, op, p, apaga,
}) => {
  const vivo = c01(p) * (1 - c01(apaga));
  if (vivo <= 0.01) return null;
  const L = 2 * Math.PI * r;

  const visivel = c01(p) - c01(apaga);
  return (
    <circle
      cx={x} cy={y} r={r}
      fill="none" stroke={cor} strokeWidth={sw} strokeLinecap="round"
      strokeOpacity={op}
      strokeDasharray={L}
      strokeDashoffset={L * (1 - c01(visivel))}
      transform={`rotate(-90 ${x} ${y})`}
    />
  );
};

const Anel: React.FC<{
  x: number; y: number; r: number; sw: number; cor: string; esc: number; op: number; blur: number; furo: number;
}> = ({ x, y, r, sw, cor, esc, op, blur, furo }) => {
  if (op <= 0.01) return null;
  const ri = r - sw / 2 - 3;
  return (
    <g opacity={op} filter={blur > 0.4 ? "url(#afcvBlur)" : undefined}>
      <g transform={`translate(${x} ${y}) scale(${esc}) translate(${-x} ${-y})`}>
        <circle cx={x} cy={y} r={r} fill="none" stroke={cor} strokeWidth={sw} />
        <circle cx={x} cy={y} r={r + sw * 0.9} fill="none" stroke={cor} strokeWidth={2} strokeOpacity={0.5} />
        <circle
          cx={x} cy={y} r={ri * (1 + 0.1 * furo)}
          fill="none" stroke={cor} strokeWidth={2.4} strokeOpacity={0.55 + 0.45 * furo}
        />
      </g>
    </g>
  );
};

const Barra: React.FC<{ x: number; y: number; w: number; h: number; cor: string; op: number; blur: number }> = ({
  x, y, w, h, cor, op, blur,
}) => {
  if (op <= 0.01) return null;
  return (
    <g opacity={op} filter={blur > 0.4 ? "url(#afcvBlur)" : undefined}>
      <rect x={x - w} y={y - h / 2} width={w} height={h} rx={h / 2} fill={cor} />
      <rect x={x - w} y={y - h / 2} width={w * 0.28} height={h} rx={h / 2} fill={cor} fillOpacity={0.45} />
    </g>
  );
};

export const MotionAFichaChegaVazia: React.FC<AFichaChegaVaziaProps> = ({
  durF,
  impactFrame,
  picoF,
  x0,
  cy,
  passo,
  nos,
  noR,
  noSw,
  noOp,
  anelR,
  anelSw,
  trilhaSw,
  trilhaOp,
  barraW,
  barraH,
  trilhaF,
  noStaggerF,
  anelNasceF,
  barraCursoPx,
  flashR,
  empurroesF,
  empurraoDurF,
  ricochetePx,
  apagaF,
  apagaDurF,
  retraiF,
  retraiDurF,
  fadeOutF,
  corAnel,
  corNo,
  corBarra,
  haloStd,
  haloOp,
  haloGanho,
  shakePx,
  flashOp,
  blurMax,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fade = interpolate(f, [durF - 1 - fadeOutF, durF - 1], [1, 0], clamp);

  const posEm = (fr: number) => {
    let x = x0;
    for (const s of empurroesF) {
      const base = interpolate(fr, [s, s + empurraoDurF], [0, 1], { ...clamp, easing: SUCK });
      const ric = interpolate(
        fr,
        [s + empurraoDurF, s + empurraoDurF + 2, s + empurraoDurF + 5],
        [0, ricochetePx, 0],
        clamp,
      );
      x += base * passo + ric;
    }
    return x;
  };
  const anelX = posEm(f);
  const vel = Math.abs(anelX - posEm(f - 1));
  const blur = Math.min(blurMax, vel * 0.42);

  const batida = useImpact(f, fps, impactFrame, { shake: 2.2, pulse: 0.07, flashDur: 5 });
  const pico = useImpact(f, fps, picoF, { shake: shakePx, pulse: 0.12, flashDur: 6 });
  const flash = interpolate(f - picoF, [0, 1, 6], [0, flashOp, 0], clamp);

  const furo = interpolate(f - picoF, [0, 3, 6, 9, 12], [0, 1, 0, 0.8, 0], clamp);

  const alvoBarra = (() => {
    for (let k = 0; k < empurroesF.length; k++) {
      const s = empurroesF[k]!;
      const fim = s + empurraoDurF + 6;
      if (f >= s - 6 && f <= fim) {
        const entra = interpolate(f, [s - 6, s], [-barraCursoPx, 0], { ...clamp, easing: SUCK });
        const recua = interpolate(f, [s + empurraoDurF + 1, fim], [0, -18], clamp);
        const op = interpolate(f, [s - 6, s - 4, s + empurraoDurF + 1, fim], [0, 1, 1, 0], clamp);
        return { x: anelX - anelR - 3 + entra + recua, op };
      }
    }
    return { x: anelX - anelR - 3, op: 0 };
  })();

  const trilhaP = interpolate(f, [-4, trilhaF - 4], [0, 1], { ...clamp, easing: SUCK });
  const retrai = interpolate(f, [retraiF, retraiF + retraiDurF], [0, 1], { ...clamp, easing: SUCK });
  const xIni = x0 - anelR;
  const xFim = x0 + (nos - 1) * passo + anelR;
  const lx0 = xIni + (anelX - xIni) * retrai;
  const lx1 = xFim + (anelX - xFim) * retrai;
  const lxA = lx0 + (lx1 - lx0) * (1 - trilhaP) * 0.5;
  const lxB = lx1 - (lx1 - lx0) * (1 - trilhaP) * 0.5;

  const esc =
    interpolate(f, [anelNasceF - 4, anelNasceF + 6], [0.6, 1], { ...clamp, easing: SNAP }) *
    (1 + batida.pulse + pico.pulse);
  const anelOp = interpolate(f, [anelNasceF - 4, anelNasceF + 2], [0, 1], clamp);

  const shakeX = batida.shakeX + pico.shakeX;
  const shakeY = batida.shakeY + pico.shakeY;

  if (fade <= 0.004) return <AbsoluteFill style={{ backgroundColor: "transparent" }} />;

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <filter id="afcvHalo" x="-14%" y="-260%" width="128%" height="620%">
            <feGaussianBlur in="SourceAlpha" stdDeviation={haloStd} result="b" />
            <feComponentTransfer in="b" result="d">
              <feFuncA type="linear" slope={haloGanho} intercept={0} />
            </feComponentTransfer>
            <feFlood floodColor={KIN.bg} floodOpacity={haloOp} result="cor" />
            <feComposite in="cor" in2="d" operator="in" result="s" />
            <feMerge>
              <feMergeNode in="s" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="afcvBlur" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation={`${blur} 0`} />
          </filter>
          <radialGradient id="afcvFlash" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={corAnel} stopOpacity={0} />
            <stop offset="52%" stopColor={corAnel} stopOpacity={0} />
            <stop offset="70%" stopColor={corAnel} stopOpacity={1} />
            <stop offset="100%" stopColor={corAnel} stopOpacity={0} />
          </radialGradient>
        </defs>

        <g opacity={fade} transform={`translate(${shakeX} ${shakeY})`} filter="url(#afcvHalo)">
          {trilhaP > 0.01 && lxB - lxA > 2 ? (
            <line
              x1={lxA} y1={cy} x2={lxB} y2={cy}
              stroke={corNo} strokeWidth={trilhaSw} strokeOpacity={trilhaOp * (1 - retrai * 0.4)}
              strokeLinecap="round"
            />
          ) : null}

          {Array.from({ length: nos }, (_, i) => {
            const nasce = interpolate(f, [i * noStaggerF - 4, i * noStaggerF + 1], [0, 1], { ...clamp, easing: SUCK });
            const aF = apagaF[i] ?? 999;
            const ap = interpolate(f, [aF, aF + apagaDurF], [0, 1], clamp);

            const dist = Math.abs(anelX - (x0 + i * passo));
            const ocupada = interpolate(dist, [14, noR + 18], [1, 0], clamp) * (f < aF - 3 ? 1 : 0);
            return (
              <No
                key={i}
                x={x0 + i * passo} y={cy} r={noR} sw={noSw} cor={corNo}
                op={noOp * (1 - 0.78 * ocupada)}
                p={nasce} apaga={ap}
              />
            );
          })}

          <Barra x={alvoBarra.x} y={cy} w={barraW} h={barraH} cor={corBarra} op={alvoBarra.op} blur={blur} />

          <Anel x={anelX} y={cy} r={anelR} sw={anelSw} cor={corAnel} esc={esc} op={anelOp} blur={blur} furo={furo} />
        </g>

        {flash > 0.01 ? (
          <g opacity={flash * fade} style={{ mixBlendMode: "screen" }}>
            <circle cx={anelX + shakeX} cy={cy + shakeY} r={flashR} fill="url(#afcvFlash)" />
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

export default MotionAFichaChegaVazia;

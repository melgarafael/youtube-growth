import React from "react";
import {
  AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SUCK, useImpact } from "./fx";
import { Anel24h } from "./rackVps";
import { Glifo } from "./glifosV2";
import { ScrimBox } from "./scrimBox";

export const relogioQueAtendeSchema = z.object({
  durF: z.number().default(162),

  impactFrame: z.number().default(141),
  transparent: z.boolean().default(true),

  zona: z.array(z.number()).default([145, 545, 370, 1005]),
  scrimInset: z.number().default(4),

  scrimFade: z.array(z.number()).default([20, 20, 44, 44]),
  scrimOp: z.number().default(0.96),

  scrimHCurta: z.number().default(264),
  scrimHCheia: z.number().default(384),
  scrimAbreF: z.array(z.number()).default([113, 131]),

  anelCentro: z.array(z.number()).default([257, 680]),
  anelR: z.number().default(71),
  anelStroke: z.number().default(4),

  fEntra: z.number().default(6),

  fDestrava: z.number().default(12),

  fAcende: z.number().default(24),

  framesPorVolta: z.number().default(58),

  fMadrugada: z.number().default(70),

  madrugadaGraus: z.array(z.number()).default([4, 92]),

  anelEscuro: z.number().default(0.36),

  fBolhas: z.array(z.number()).default([53, 70, 85, 100]),
  bolhaTam: z.number().default(26),
  bolhaPeso: z.number().default(2.6),

  fBolhaFinal: z.number().default(118),
  balaoCentro: z.array(z.number()).default([257, 830]),
  balaoTam: z.number().default(92),
  balaoPeso: z.number().default(1.9),

  corAnel: z.string().default(KIN.gold),
  corBolha: z.string().default(KIN.cyan),
  corMadrugada: z.string().default(KIN.cyan),
  corCursor: z.string().default(KIN.green),

  fadeF: z.array(z.number()).default([0, 6, 149, 161]),
});
type Props = z.infer<typeof relogioQueAtendeSchema>;

const rad = (d: number) => (d * Math.PI) / 180;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const MotionRelogioQueAtende: React.FC<Props> = ({
  durF, impactFrame, transparent,
  zona, scrimInset, scrimFade, scrimOp, scrimHCurta, scrimHCheia, scrimAbreF,
  anelCentro, anelR, anelStroke,
  fEntra, fDestrava, fAcende, framesPorVolta, fMadrugada, madrugadaGraus, anelEscuro,
  fBolhas, bolhaTam, bolhaPeso, fBolhaFinal, balaoCentro, balaoTam, balaoPeso,
  corAnel, corBolha, corMadrugada, corCursor, fadeF,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cx = anelCentro[0] ?? 257;
  const cy = anelCentro[1] ?? 690;
  const R = anelR;
  const pol = (deg: number, rr: number) => ({
    x: cx + rr * Math.sin(rad(deg)),
    y: cy - rr * Math.cos(rad(deg)),
  });

  const f4 = fadeF.length === 4 ? fadeF : [0, 6, durF - 12, durF];
  const fade = interpolate(frame, f4 as number[], [0, 1, 1, 0], clamp);

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: 2.4, pulse: 0.09,
  });

  const entradaScale = interpolate(frame, [0, fEntra], [0.62, 1], { ...clamp, easing: SUCK });

  const grausPorFrame = 360 / Math.max(8, framesPorVolta);
  const angDe = (fr: number) => Math.max(0, fr - fDestrava) * grausPorFrame;
  const ang = angDe(frame);

  const volta = interpolate(frame, [fDestrava, fDestrava + framesPorVolta], [0, 1], clamp);

  const anelOp = interpolate(
    frame,
    [fAcende - 2, fAcende + 2, fMadrugada - 2, fMadrugada + 4],
    [0.85, 1, 1, anelEscuro],
    clamp,
  );
  const madrOp = interpolate(frame, [fMadrugada - 2, fMadrugada + 6], [0, 1], clamp);

  const [mg0, mg1] = [madrugadaGraus[0] ?? 4, madrugadaGraus[1] ?? 92];
  const rCunha = R + 22;
  const q0 = pol(mg0, rCunha);
  const q1 = pol(mg1, rCunha);
  const cunha = `M ${cx} ${cy} L ${q0.x} ${q0.y} A ${rCunha} ${rCunha} 0 0 1 ${q1.x} ${q1.y} Z`;

  const snap15 = (a: number) => Math.round((a % 360) / 15) * 15;
  const bolhas = fBolhas.map((fb) => {
    const t = frame - fb;

    const g = spring({ frame: t + 4, fps, config: { damping: 12, mass: 0.4, stiffness: 260 } });
    const a = snap15(angDe(fb));
    const raio = R + interpolate(t, [-4, 22], [3, 12], clamp);
    const p = pol(a, raio);
    return {
      fb, x: p.x, y: p.y,
      s: interpolate(g, [0, 1], [0.2, 1], clamp),
      op: interpolate(t, [-4, -1, 12, 22], [0, 1, 1, 0], clamp),
    };
  });

  const angFinal = snap15(angDe(fBolhaFinal));
  const nasce = pol(angFinal, R + 4);
  const bx = balaoCentro[0] ?? 257;
  const by = balaoCentro[1] ?? 878;
  const cfgFinal = { damping: 11, mass: 0.6, stiffness: 180 };
  const balaoEm = (fr: number) => {
    const s = spring({ frame: fr - fBolhaFinal + 1, fps, config: cfgFinal });
    return { x: lerp(nasce.x, bx, s), y: lerp(nasce.y, by, s), s: lerp(0.22, 1, s) };
  };
  const B = balaoEm(frame);

  const ecosBalao = [1, 2].map((n) => ({ ...balaoEm(frame - n), o: 0.14 / n }));
  const opBalao = interpolate(frame, [fBolhaFinal - 2, fBolhaFinal], [0, 1], clamp);

  const sB = (balaoTam / 24) * B.s;
  const corpoX0 = B.x - (balaoTam * B.s) / 2 + 2.4 * sB;
  const corpoY0 = B.y - (balaoTam * B.s) / 2 + 3.8 * sB;
  const corpoY1 = B.y - (balaoTam * B.s) / 2 + 16.4 * sB;
  const curX = corpoX0 + 5 * sB;
  const curH = (corpoY1 - corpoY0) * 0.66;
  const curY = (corpoY0 + corpoY1) / 2 - curH / 2;
  const piscada = 0.35 + 0.65 * (0.5 + 0.5 * Math.cos(((frame - impactFrame) / fps) * Math.PI * 4));
  const opCursor = interpolate(frame, [impactFrame - 3, impactFrame], [0, 1], clamp) * piscada;

  const [zx0, zy0, zx1, zy1] = [zona[0] ?? 145, zona[1] ?? 545, zona[2] ?? 370, zona[3] ?? 1005];
  const sx = zx0 + scrimInset;
  const sy = zy0 + scrimInset;
  const sw = zx1 - zx0 - scrimInset * 2;
  const shCheia = Math.min(scrimHCheia, zy1 - zy0 - scrimInset * 2);
  const sh = interpolate(
    frame,
    [scrimAbreF[0] ?? 113, scrimAbreF[1] ?? 131],
    [Math.min(scrimHCurta, shCheia), shCheia],
    { ...clamp, easing: OUT },
  );

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={sx} y={sy} w={sw} h={sh}
        fadeL={scrimFade[0] ?? 30} fadeR={scrimFade[1] ?? 30}
        fadeT={scrimFade[2] ?? 40} fadeB={scrimFade[3] ?? 40}
        op={scrimOp * fade}
      />

      <AbsoluteFill style={{ opacity: fade, transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080"
             style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <radialGradient id="rqa-nucleo">
              <stop offset="0%" stopColor={corCursor} stopOpacity={0.95} />
              <stop offset="55%" stopColor={corCursor} stopOpacity={0.26} />
              <stop offset="100%" stopColor={corCursor} stopOpacity={0} />
            </radialGradient>
            <radialGradient id="rqa-cabeca">
              <stop offset="0%" stopColor={corAnel} stopOpacity={0.85} />
              <stop offset="100%" stopColor={corAnel} stopOpacity={0} />
            </radialGradient>
            <clipPath id="rqa-madrugada">
              <path d={cunha} />
            </clipPath>
          </defs>

          <g transform={`translate(${cx} ${(cy + by) / 2}) scale(${entradaScale}) translate(${-cx} ${-((cy + by) / 2)})`}>

            <g opacity={anelOp}>
              <circle cx={cx} cy={cy} r={R} fill="none" stroke={corAnel}
                      strokeWidth={anelStroke} opacity={0.7} />
              <Anel24h cx={cx} cy={cy} r={R} cor={corAnel} corSetor={corAnel}
                       p={1} volta={volta} stroke={anelStroke} />
            </g>

            {madrOp > 0.01 && (
              <g clipPath="url(#rqa-madrugada)" opacity={madrOp}
                 transform={`translate(${cx} ${cy}) scale(${1 + pulse}) translate(${-cx} ${-cy})`}>
                <Anel24h cx={cx} cy={cy} r={R} cor={corMadrugada} corSetor={corMadrugada}
                         p={1} volta={1} stroke={anelStroke} />
              </g>
            )}

            <g>
              {frame >= fDestrava && [1, 2].map((n) => {
                const e = pol(ang - n * grausPorFrame * 0.9, R);
                return (
                  <line key={n} x1={cx} y1={cy} x2={e.x} y2={e.y} stroke={corAnel}
                        strokeWidth={anelStroke * 1.1} strokeLinecap="round" opacity={0.2 / n} />
                );
              })}
              <line x1={cx} y1={cy} x2={pol(ang, R).x} y2={pol(ang, R).y} stroke={corAnel}
                    strokeWidth={anelStroke * 2.6} strokeLinecap="round" opacity={0.16} />
              <line x1={cx} y1={cy} x2={pol(ang, R).x} y2={pol(ang, R).y} stroke={corAnel}
                    strokeWidth={anelStroke * 1.05} strokeLinecap="round" />
              <circle cx={pol(ang, R).x} cy={pol(ang, R).y} r={anelStroke * 3.4}
                      fill="url(#rqa-cabeca)" opacity={0.5} />
              <circle cx={pol(ang, R).x} cy={pol(ang, R).y} r={anelStroke * 1.5} fill={corAnel} />
              <circle cx={cx} cy={cy} r={anelStroke * 1.2} fill={corAnel} />
            </g>

            {bolhas.map((b) => (b.op <= 0.01 ? null : (
              <g key={b.fb} opacity={b.op}
                 transform={`translate(${b.x} ${b.y}) scale(${b.s}) translate(${-b.x} ${-b.y})`}>
                <Glifo nome="balao" cor={corBolha} tam={bolhaTam} peso={bolhaPeso} x={b.x} y={b.y} />
              </g>
            )))}

            {opBalao > 0.01 && (
              <g opacity={opBalao}>
                {ecosBalao.map((e, i) => (
                  <g key={i} opacity={e.o}
                     transform={`translate(${e.x} ${e.y}) scale(${e.s * (1 + pulse)}) translate(${-e.x} ${-e.y})`}>
                    <Glifo nome="balao" cor={corBolha} tam={balaoTam} peso={balaoPeso} x={e.x} y={e.y} />
                  </g>
                ))}
                <g transform={`translate(${B.x} ${B.y}) scale(${B.s * (1 + pulse)}) translate(${-B.x} ${-B.y})`}>
                  <Glifo nome="balao" cor={corBolha} tam={balaoTam} peso={balaoPeso} x={B.x} y={B.y} />
                </g>
                {opCursor > 0.01 && (
                  <g transform={`translate(${B.x} ${B.y}) scale(${1 + pulse}) translate(${-B.x} ${-B.y})`}>
                    {flash > 0.01 && (
                      <circle cx={curX} cy={curY + curH / 2} r={54} fill="url(#rqa-nucleo)"
                              opacity={flash * 1.5} />
                    )}
                    <rect x={curX - 2.5} y={curY} width={5} height={curH} rx={2.5}
                          fill={corCursor} opacity={opCursor} />
                  </g>
                )}
              </g>
            )}
          </g>
        </svg>

        <div style={{ position: "absolute", left: bx, top: by, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
                    colors={[corCursor, corBolha]} count={10} spread={8} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const relogioQueAtendeDefaults: Props = {
  durF: 162,
  impactFrame: 141,
  transparent: true,
  zona: [145, 545, 370, 1005],
  scrimInset: 4,
  scrimFade: [20, 20, 44, 44],
  scrimOp: 0.96,
  scrimHCurta: 264,
  scrimHCheia: 384,
  scrimAbreF: [113, 131],
  anelCentro: [257, 680],
  anelR: 71,
  anelStroke: 4,
  fEntra: 6,
  fDestrava: 12,
  fAcende: 24,
  framesPorVolta: 58,
  fMadrugada: 70,
  madrugadaGraus: [4, 92],
  anelEscuro: 0.36,
  fBolhas: [53, 70, 85, 100],
  bolhaTam: 26,
  bolhaPeso: 2.6,
  fBolhaFinal: 118,
  balaoCentro: [257, 830],
  balaoTam: 92,
  balaoPeso: 1.9,
  corAnel: KIN.gold,
  corBolha: KIN.cyan,
  corMadrugada: KIN.cyan,
  corCursor: KIN.green,
  fadeF: [0, 6, 149, 161],
};

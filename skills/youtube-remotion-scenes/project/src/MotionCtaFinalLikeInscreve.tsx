import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, OUT, Ricochet, SNAP, SUCK, clamp, useImpact } from "./fx";
import { CtaDefs, FILEIRA, Fileira, POSE, glowCta } from "./ctaYoutube";

export const ctaFinalLikeInscreveSchema = z.object({
  durF: z.number().default(64),
  transparent: z.boolean().default(true),

  impactFrame: z.number().default(12),
  fadeInF: z.number().default(3),

  fadeOutF: z.number().default(9),

  zonaX: z.number().default(170),
  zonaY: z.number().default(20),
  zonaW: z.number().default(370),
  zonaH: z.number().default(255),

  scrimOp: z.number().default(0.78),

  scrimPad: z.number().default(13),
  scrimBlur: z.number().default(9),

  staggerF: z.number().default(2),
  nascerDurF: z.number().default(10),

  fBotao: z.number().default(20),
  varreduraF: z.number().default(7),

  fRotulo: z.number().default(27),
  rotuloDurF: z.number().default(4),

  fPressao: z.number().default(38),
  pulsoDurF: z.number().default(11),
  balancoGraus: z.number().default(12),

  fSai: z.number().default(54),
  saiDurF: z.number().default(9),

  matte: z.number().default(0.78),
  borrao: z.number().default(6),
  rotulo: z.string().default(""),
  corBotao: z.string().default(KIN.gold),
  corPulso: z.string().default(KIN.cyan),
  corHalo: z.string().default(KIN.red),
});

export type CtaFinalLikeInscreveProps = z.infer<typeof ctaFinalLikeInscreveSchema>;
export const ctaFinalLikeInscreveDefaults: CtaFinalLikeInscreveProps =
  ctaFinalLikeInscreveSchema.parse({});

const GLOW = glowCta("cfl");

const S = POSE.fecho;
const PIVO = FILEIRA.pivo;
const CX0 = PIVO.x - (PIVO.x - FILEIRA.x0) * S;
const CY0 = PIVO.y - (PIVO.y - FILEIRA.y0) * S;
const CX1 = PIVO.x;
const CY1 = PIVO.y;

const BOTAO_CX = PIVO.x - (PIVO.x - (FILEIRA.botao.x + FILEIRA.botao.w / 2)) * S;
const POLEGAR_CX = PIVO.x - (PIVO.x - (FILEIRA.polegar.x + FILEIRA.polegar.w / 2)) * S;
const LINHA_CY = (CY0 + CY1) / 2;

const pico = (f: number, at: number) =>
  f < at ? 0 : Math.abs(Math.exp(-(f - at) / 3.2) * Math.cos((f - at) * 0.9));

export const MotionCtaFinalLikeInscreve: React.FC<CtaFinalLikeInscreveProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fIn = p.fadeInF > 0 ? interpolate(frame, [0, p.fadeInF], [0, 1], clamp) : 1;
  const fOut =
    p.fadeOutF > 0 ? interpolate(frame, [p.durF - p.fadeOutF - 1, p.durF - 1], [1, 0], clamp) : 1;
  const fade = Math.min(fIn, fOut);
  if (fade <= 0.004) return null;

  const P = (f0: number, f1: number, easing?: (n: number) => number) =>
    interpolate(frame, [f0, f1], [0, 1], easing ? { ...clamp, easing } : clamp);

  const impA = useImpact(frame, fps, p.impactFrame, { shake: 1.2, pulse: 0.1 });
  const impB = useImpact(frame, fps, p.fPressao, { shake: 1.7, pulse: 0.1 });
  const shakeX = impA.shakeX + impB.shakeX;
  const shakeY = impA.shakeY + impB.shakeY;

  const st = p.staggerF;
  const nd = p.nascerDurF;
  const entrada = P(0, nd + 2 * st, SUCK);
  const nascerBruto = {
    botao: P(0, nd, SNAP),
    sino: P(st, st + nd, SNAP),
    polegar: P(2 * st, 2 * st + nd, SNAP),
  };

  const sai = P(p.fSai, p.fSai + p.saiDurF, SUCK);
  const nascer = {
    botao: nascerBruto.botao * (1 - sai),
    sino: nascerBruto.sino * (1 - sai),
    polegar: nascerBruto.polegar * (1 - sai),
  };

  const escGrupo = (1 + 0.16 * (1 - entrada)) * (1 - 0.88 * sai);

  const senoide = (u: number) => (u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u));

  const blur =
    p.borrao *
    Math.max(
      senoide(P(0, Math.max(3, p.nascerDurF - 3))),
      senoide(P(p.fSai, p.fSai + p.saiDurF)),
    );

  const acesoPolegar = P(p.impactFrame - 3, p.impactFrame, SNAP);
  const halo = P(p.impactFrame, p.impactFrame + 6, OUT);

  const acesoBotao = P(p.fBotao, p.fBotao + p.varreduraF, OUT);
  const rotuloP = P(p.fRotulo, p.fRotulo + p.rotuloDurF, SNAP);

  const acesoSino = P(p.fPressao - 5, p.fPressao, SNAP);
  const apertado = P(p.fPressao - 5, p.fPressao, OUT);
  const prensaBotao = pico(frame, p.fPressao);
  const prensaPolegar = pico(frame, p.impactFrame);
  const balanco = Math.exp(-(Math.max(0, frame - p.fPressao)) / 5.5) *
    Math.sin((frame - p.fPressao) * 0.62) * (frame >= p.fPressao ? p.balancoGraus : 0);
  const pulso = P(p.fPressao, p.fPressao + p.pulsoDurF, OUT);

  const tail = p.scrimBlur * 2.6;
  const sx0 = Math.max(p.zonaX + tail, CX0 - p.scrimPad);
  const sy0 = Math.max(p.zonaY + tail, CY0 - p.scrimPad);
  const sx1 = Math.min(p.zonaX + p.zonaW - tail, CX1 + p.scrimPad);
  const sy1 = Math.min(p.zonaY + p.zonaH - tail, CY1 + p.scrimPad);
  const scrimOp = p.scrimOp * fade * P(0, 6, OUT);

  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <CtaDefs id="cfl" />
        <defs>
          <filter id="cfl-scrim" x="-40%" y="-90%" width="180%" height="280%">
            <feGaussianBlur stdDeviation={p.scrimBlur} />
          </filter>
          <filter id="cfl-borrao" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation={`${blur.toFixed(2)} 0`} />
          </filter>
          <clipPath id="cfl-zona">
            <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
          </clipPath>
          <radialGradient id="cfl-flash">
            <stop offset="0%" stopColor="#FFF3DA" stopOpacity={0.9} />
            <stop offset="45%" stopColor={p.corHalo} stopOpacity={0.3} />
            <stop offset="100%" stopColor={p.corHalo} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="cfl-pulso">
            <stop offset="0%" stopColor={p.corPulso} stopOpacity={0.95} />
            <stop offset="55%" stopColor={p.corPulso} stopOpacity={0.34} />
            <stop offset="100%" stopColor={p.corPulso} stopOpacity={0} />
          </radialGradient>
        </defs>

        <g clipPath="url(#cfl-zona)">
          {scrimOp > 0.005 ? (
            <rect
              x={sx0}
              y={sy0}
              width={sx1 - sx0}
              height={sy1 - sy0}
              rx={22}
              fill={KIN.bg}
              opacity={scrimOp}
              filter="url(#cfl-scrim)"
            />
          ) : null}

          <g
            opacity={fade}
            transform={`translate(${shakeX.toFixed(2)} ${shakeY.toFixed(2)})`}
          >
            {frame >= p.impactFrame && halo < 0.999 ? (
              <circle
                cx={POLEGAR_CX}
                cy={LINHA_CY}
                r={27 + 25 * halo}
                fill="none"
                stroke={p.corHalo}
                strokeWidth={7 * (1 - halo)}
                strokeOpacity={0.95 * (1 - halo)}
                filter="url(#cfl-glow)"
              />
            ) : null}

            <g
              transform={
                `translate(${PIVO.x} ${PIVO.y}) scale(${escGrupo.toFixed(4)}) ` +
                `translate(${-PIVO.x} ${-PIVO.y})`
              }
              filter={blur > 0.15 ? "url(#cfl-borrao)" : undefined}
            >
              <Fileira
                uid="cfl"
                escala="fecho"
                nascer={nascer}
                acesos={{ botao: acesoBotao, sino: acesoSino, polegar: acesoPolegar }}
                apertado={apertado}

                prensa={{ botao: prensaBotao * 0.5, sino: 0, polegar: prensaPolegar }}
                balanco={balanco}
                rotulo={p.rotulo}
                rotuloP={rotuloP}
                matte={p.matte}
                glow={GLOW}
              />
            </g>

            {pulso > 0.001 && pulso < 0.999 ? (
              <ellipse
                cx={CX0 - 14 + (CX1 - CX0 + 28) * pulso}
                cy={LINHA_CY}
                rx={34}
                ry={42}
                fill="url(#cfl-pulso)"
                opacity={Math.sin(Math.PI * pulso) * 0.6}
              />
            ) : null}

            {impB.flash > 0.004 ? (
              <ellipse
                cx={BOTAO_CX}
                cy={LINHA_CY}
                rx={100}
                ry={62}
                fill="url(#cfl-flash)"
                opacity={impB.flash}
              />
            ) : null}
          </g>
        </g>
      </svg>

      {frame >= p.fPressao && frame < p.fPressao + 22 ? (
        <div
          style={{
            position: "absolute",
            left: BOTAO_CX - 1,
            top: LINHA_CY - 1,
            width: 2,
            height: 2,
            transform: "scale(0.42)",
            opacity: fade,
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={p.fPressao}
            colors={[p.corHalo, p.corBotao]}
            count={8}
            spread={20}
          />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Glifo } from "./glifosV2";
import { CS, Chassi, centroBaia, emZona, paraTela, swDaPose } from "./chassiSoVendas";
import type { EstadoBaia, Pose } from "./chassiSoVendas";

const ILHA = { x: 1520, y: 0, w: 396, h: 420 } as const;

const CORPO = { x: 1552, y: 32, w: 328, h: 208 } as const;
const POSE_ILHA: Pose = emZona(CORPO, -90, 10);

const BAIA_WPP = 1;
const N_BAIAS = 6;

export const testaSemOCaboSchema = z.object({
  durF: z.number().int().default(192),
  transparent: z.boolean().default(true),

  zonaX: z.number().default(ILHA.x),
  zonaY: z.number().default(ILHA.y),
  zonaW: z.number().default(ILHA.w),
  zonaH: z.number().default(ILHA.h),
  scrimOp: z.number().default(0.86),
  scrimFade: z.number().default(40),

  poseCx: z.number().default(POSE_ILHA.cx),
  poseCy: z.number().default(POSE_ILHA.cy),
  poseEscala: z.number().default(POSE_ILHA.escala),
  poseRot: z.number().default(-90),

  telaPx: z.number().default(3),

  bolhaX: z.number().default(1700),
  bolhaY: z.number().default(300),
  bolhaR: z.number().default(36),

  quedaPx: z.number().default(40),

  fTensiona: z.number().int().default(6),
  impactFrame: z.number().int().default(12),
  recolheF: z.number().int().default(9),

  blurF: z.number().int().default(3),

  furoPx: z.number().default(7),
  fechaFuroF: z.number().int().default(8),

  fBolha: z.number().int().default(53),
  bolhaF: z.number().int().default(12),

  opFosca: z.number().default(0.25),
  blurFosca: z.number().default(2.2),
  bolhaW: z.number().default(62),
  bolhaH: z.number().default(46),
  fPlaca: z.number().int().default(99),
  placaF: z.number().int().default(14),

  placaDx: z.number().default(74),
  pulsoR: z.number().default(96),
  pulsoF: z.number().int().default(22),

  fAvanco: z.number().int().default(122),
  avancoF: z.number().int().default(4),
  escalaDe: z.number().default(0.82),
  fechaF: z.number().int().default(4),

  fLinhas: z.number().int().default(176),
  linhasF: z.number().int().default(10),

  shake: z.number().default(2.2),
  pulse: z.number().default(0.09),
  flashDurF: z.number().int().default(9),
  flashOp: z.number().default(0.85),
  flashR: z.number().default(190),
  ricochetN: z.number().int().default(10),
  ricochetSpread: z.number().default(78),

  fadeInF: z.number().int().default(4),
  fadeOutF: z.number().int().default(6),

  corCorpo: z.string().default(KIN.gold),
  corSinal: z.string().default(KIN.cyan),
  corOrfa: z.string().default(KIN.ink),
});

export const testaSemOCaboDefaults = testaSemOCaboSchema.parse({});

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], easing?: (n: number) => number) =>
  interpolate(f, a, b, easing ? { ...clamp, easing } : clamp);

const quad = (
  p0: { x: number; y: number },
  c: { x: number; y: number },
  p1: { x: number; y: number },
  u: number,
) => {
  const k = 1 - u;
  return {
    x: k * k * p0.x + 2 * k * u * c.x + u * u * p1.x,
    y: k * k * p0.y + 2 * k * u * c.y + u * u * p1.y,
  };
};

const ESTADOS: EstadoBaia[] = ["acesa", "acesa", "acesa", "acesa", "acesa", "acesa"];

export const MotionTestaSemOCabo: React.FC<z.infer<typeof testaSemOCaboSchema>> = ({
  durF, transparent,
  zonaX, zonaY, zonaW, zonaH, scrimOp, scrimFade,
  poseCx, poseCy, poseEscala, poseRot, telaPx,
  bolhaX, bolhaY, bolhaR, quedaPx,
  fTensiona, impactFrame, recolheF, blurF, furoPx, fechaFuroF,
  fBolha, bolhaF, opFosca, blurFosca, bolhaW, bolhaH,
  fPlaca, placaF, placaDx, pulsoR, pulsoF,
  fAvanco, avancoF, escalaDe, fechaF,
  fLinhas, linhasF,
  shake, pulse, flashDurF, flashOp, flashR, ricochetN, ricochetSpread,
  fadeInF, fadeOutF,
  corCorpo, corSinal, corOrfa,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = fadeInF > 0 ? ip(frame, [0, fadeInF], [0, 1]) : 1;
  const fadeOut = fadeOutF > 0 ? ip(frame, [durF - fadeOutF - 2, durF - 2], [1, 0]) : 1;
  const fade = c01(Math.min(fadeIn, fadeOut));

  const pose: Pose = { cx: poseCx, cy: poseCy, escala: poseEscala, rot: poseRot };
  const sw = swDaPose(pose, telaPx) * poseEscala;

  const impCabo = useImpact(frame, fps, impactFrame, { shake, pulse, flashDur: flashDurF });
  const impAvanco = useImpact(frame, fps, fAvanco, { shake: shake * 0.55, pulse: pulse * 0.6, flashDur: 7 });
  const shakeX = impCabo.shakeX + impAvanco.shakeX;
  const shakeY = impCabo.shakeY + impAvanco.shakeY;

  const bWpp = centroBaia(BAIA_WPP, N_BAIAS);
  const berco = paraTela(pose, bWpp);
  const furo = paraTela(pose, { x: CS.carc.x, y: bWpp.y });

  const tensao = c01(ip(frame, [fTensiona, impactFrame], [0, 1], OUT));
  const pontaX = bolhaX - 2;
  const pontaY = bolhaY - bolhaR;
  const ctrlFolga = { x: furo.x - 12, y: (furo.y + pontaY) / 2 + 26 };
  const ctrlReto = { x: (furo.x + pontaX) / 2, y: (furo.y + pontaY) / 2 };
  const ctrl = {
    x: ctrlFolga.x + (ctrlReto.x - ctrlFolga.x) * tensao,
    y: ctrlFolga.y + (ctrlReto.y - ctrlFolga.y) * tensao,
  };

  const solto = c01(ip(frame, [impactFrame, impactFrame + recolheF], [1, 0], SUCK));
  const caboPts = Array.from({ length: 18 }, (_, i) =>
    quad({ x: furo.x, y: furo.y }, ctrl, { x: pontaX, y: pontaY }, (i / 17) * solto),
  );
  const caboD = caboPts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const caboBlur = ip(frame, [impactFrame, impactFrame + blurF, impactFrame + recolheF], [0, 3.4, 0.2]);

  const furoAberto = 1 - c01(ip(frame, [impactFrame + 3, impactFrame + 3 + fechaFuroF], [0, 1], OUT));
  const furoMeio = furoPx * furoAberto;

  const pisca = frame >= impactFrame && frame < impactFrame + 3 ? ((frame - impactFrame) % 2 === 0 ? 0.28 : 1) : 1;
  const orfandade = c01(ip(frame, [impactFrame + 3, impactFrame + 21], [0, 1], OUT));
  const bolhaCy = bolhaY + quedaPx * orfandade;
  const opWpp = ip(orfandade, [0, 1], [1, 0.34]) * pisca;
  const blurWpp = orfandade * 2.6;
  const corWpp = orfandade > 0.5 ? corOrfa : corSinal;

  const nasceBolha = c01(ip(frame, [fBolha, fBolha + bolhaF], [0, 1], SUCK));
  const revela = c01(ip(frame, [fPlaca, fPlaca + placaF], [0, 1], OUT));
  const opBolha = nasceBolha * (opFosca + (1 - opFosca) * revela);
  const blurBolha = blurFosca * (1 - revela) * nasceBolha;
  const escBolha = ip(frame, [fAvanco - avancoF, fAvanco], [escalaDe, 1], SNAP);
  const fechado = c01(ip(frame, [fAvanco, fAvanco + fechaF], [0, 1], OUT));
  const pulsoOut = c01(ip(frame, [fPlaca, fPlaca + pulsoF], [0, 1], OUT));

  const placaOp = nasceBolha * (1 - revela);
  const placaDeslize = placaDx * revela;

  const linha1 = c01(ip(frame, [fLinhas, fLinhas + linhasF], [0, 1], OUT));
  const linha2 = c01(ip(frame, [fLinhas + 4, fLinhas + 4 + linhasF], [0, 1], OUT));
  const tBaia = (bWpp.y - CS.bus.y0) / (CS.bus.y1 - CS.bus.y0);
  const pulsos =
    frame >= fLinhas
      ? [
          tBaia + (0.8 - tBaia) * c01(ip(frame, [fLinhas, fLinhas + linhasF], [0, 1], OUT)),

          0.1 + (tBaia - 0.1) * c01(ip(frame, [fLinhas + 3, fLinhas + 3 + linhasF], [0, 1], OUT)),
        ]
      : [((frame % 84) / 84) * 0.9 + 0.05];

  const bw = bolhaW / 2;
  const bh = bolhaH / 2;

  return (
    <AbsoluteFill style={transparent ? undefined : { backgroundColor: KIN.bg }}>
      <ScrimBox
        x={zonaX}
        y={zonaY}
        w={zonaW}
        h={zonaH}
        fadeL={scrimFade}
        fadeR={scrimFade}
        fadeT={scrimFade}
        fadeB={scrimFade}
        op={scrimOp * fade}
      />

      <AbsoluteFill>
        <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          <defs>
            <GlowDefs id="tscGlow" std={3} />
            <clipPath id="tscZona">
              <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
            </clipPath>
            <radialGradient id="tscFlash">
              <stop offset="0%" stopColor={corSinal} stopOpacity={0.85} />
              <stop offset="52%" stopColor={corCorpo} stopOpacity={0.22} />
              <stop offset="100%" stopColor={corCorpo} stopOpacity={0} />
            </radialGradient>
            <filter id="tscSoft" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation={24} />
            </filter>
          </defs>

          <g clipPath="url(#tscZona)" opacity={fade}>
            <g transform={`translate(${shakeX.toFixed(2)} ${shakeY.toFixed(2)})`}>
            <ellipse
              cx={poseCx}
              cy={poseCy}
              rx={(CS.h * poseEscala) / 2 + 18}
              ry={(CS.w * poseEscala) / 2 + 10}
              fill={KIN.bg}
              opacity={0.62}
              filter="url(#tscSoft)"
            />

            <g
              transform={`translate(${poseCx} ${poseCy}) scale(${1 + impCabo.pulse}) translate(${-poseCx} ${-poseCy})`}
            >
              <Chassi
                pose={pose}
                estados={ESTADOS}
                nasce={1}
                paredes={1}
                trilhoOn={1}
                busOn={1}
                pulsos={pulsos}
                pulse={0}
                op={1}
                telaPx={telaPx}
                glowId="tscGlow"
              />

              {furoMeio > 0.4 ? (
                <g>
                  <line
                    x1={furo.x - furoMeio}
                    x2={furo.x + furoMeio}
                    y1={furo.y}
                    y2={furo.y}
                    stroke={KIN.bg}
                    strokeWidth={sw * 2.2}
                    strokeLinecap="butt"
                  />
                  <path
                    d={`M${furo.x - furoMeio} ${furo.y - sw * 1.1}v${sw * 2.2}M${furo.x + furoMeio} ${furo.y - sw * 1.1}v${sw * 2.2}`}
                    stroke={corCorpo}
                    strokeWidth={sw * 0.7}
                    strokeOpacity={0.8}
                    strokeLinecap="round"
                  />
                </g>
              ) : null}

              {solto > 0.012 ? (
                <g style={caboBlur > 0.12 ? { filter: `blur(${caboBlur.toFixed(2)}px)` } : undefined}>
                  <path d={caboD} fill="none" stroke={corSinal} strokeWidth={sw * 2.2} opacity={0.18} strokeLinecap="round" />
                  <path d={caboD} fill="none" stroke={corSinal} strokeWidth={sw * 0.8} opacity={0.92} strokeLinecap="round" />
                </g>
              ) : null}

              <g
                opacity={opWpp}
                style={blurWpp > 0.1 ? { filter: `blur(${blurWpp.toFixed(2)}px)` } : undefined}
              >
                <circle cx={bolhaX} cy={bolhaCy} r={bolhaR} fill={KIN.bg} opacity={0.94} />
                <circle cx={bolhaX} cy={bolhaCy} r={bolhaR} fill="none" stroke={corWpp} strokeWidth={sw * 0.75} />
                <Glifo nome="whatsapp" cor={corWpp} tam={bolhaR * 1.28} x={bolhaX} y={bolhaCy} peso={2} />
              </g>

              {nasceBolha > 0.01 ? (
                <g
                  transform={`translate(${berco.x} ${berco.y}) scale(${escBolha.toFixed(4)}) translate(${-berco.x} ${-berco.y})`}
                >
                  <g
                    opacity={opBolha}
                    style={blurBolha > 0.1 ? { filter: `blur(${blurBolha.toFixed(2)}px)` } : undefined}
                  >
                    <path
                      d={
                        `M${berco.x - bw + 10} ${berco.y - bh}h${bolhaW - 20}a10 10 0 0 1 10 10v${bolhaH - 20}` +
                        `a10 10 0 0 1 -10 10h${-(bolhaW - 34)}l-9 12l1 -12h${-6}a10 10 0 0 1 -10 -10v${-(bolhaH - 20)}` +
                        `a10 10 0 0 1 10 -10Z`
                      }
                      fill={KIN.bg}
                      fillOpacity={0.96}
                      stroke={corCorpo}
                      strokeWidth={sw * 0.8}
                      strokeLinejoin="round"
                    />
                    <line
                      x1={berco.x - bw + 12}
                      x2={berco.x - bw + 12 + 30 + 6 * linha1}
                      y1={berco.y - 7}
                      y2={berco.y - 7}
                      stroke={corSinal}
                      strokeWidth={sw * 0.85}
                      strokeLinecap="round"
                      opacity={0.4 + 0.6 * linha1}
                    />
                    <line
                      x1={berco.x - bw + 12}
                      x2={berco.x - bw + 12 + 20 + 8 * linha2}
                      y1={berco.y + 7}
                      y2={berco.y + 7}
                      stroke={corSinal}
                      strokeWidth={sw * 0.85}
                      strokeLinecap="round"
                      opacity={0.4 + 0.6 * linha2}
                    />
                  </g>

                  {fechado > 0.01 ? (
                    <rect
                      x={berco.x - bw - 9}
                      y={berco.y - bh - 9}
                      width={bolhaW + 18}
                      height={bolhaH + 26}
                      rx={12}
                      fill="none"
                      stroke={corCorpo}
                      strokeWidth={sw * 0.7}
                      strokeOpacity={0.85}
                      strokeDasharray={2 * (bolhaW + 18 + bolhaH + 26)}
                      strokeDashoffset={2 * (bolhaW + 18 + bolhaH + 26) * (1 - fechado)}
                      filter="url(#tscGlow)"
                    />
                  ) : null}
                </g>
              ) : null}

              {placaOp > 0.012 ? (
                <g opacity={placaOp} transform={`translate(${placaDeslize.toFixed(2)} 0)`}>
                  <rect
                    x={berco.x - bw - 14}
                    y={berco.y - bh - 14}
                    width={bolhaW + 28}
                    height={bolhaH + 32}
                    rx={7}
                    fill={KIN.bg}
                    fillOpacity={0.62}
                    stroke={corCorpo}
                    strokeWidth={sw * 0.5}
                    strokeOpacity={0.22}
                  />
                  <line
                    x1={berco.x - bw - 6}
                    x2={berco.x + bw + 6}
                    y1={berco.y - bh + 4}
                    y2={berco.y - bh + 4}
                    stroke={corCorpo}
                    strokeWidth={sw * 0.4}
                    strokeOpacity={0.16}
                  />
                </g>
              ) : null}

              {pulsoOut > 0.02 && pulsoOut < 0.995 ? (
                <circle
                  cx={berco.x}
                  cy={berco.y}
                  r={22 + (pulsoR - 22) * pulsoOut}
                  fill="none"
                  stroke={corSinal}
                  strokeWidth={sw * 0.8 * (1 - pulsoOut)}
                  opacity={0.8 * (1 - pulsoOut)}
                />
              ) : null}
            </g>

            {impCabo.flash > 0.004 ? (
              <ellipse
                cx={furo.x}
                cy={(furo.y + bolhaY) / 2}
                rx={flashR}
                ry={flashR * 0.72}
                fill="url(#tscFlash)"
                opacity={impCabo.flash * flashOp}
              />
            ) : null}
            {impAvanco.flash > 0.004 ? (
              <ellipse
                cx={berco.x}
                cy={berco.y}
                rx={flashR * 0.6}
                ry={flashR * 0.5}
                fill="url(#tscFlash)"
                opacity={impAvanco.flash * flashOp * 0.7}
              />
            ) : null}
            </g>
          </g>
        </svg>

        <div
          style={{
            position: "absolute",
            left: zonaX,
            top: zonaY,
            width: zonaW,
            height: zonaH,
            overflow: "hidden",
            pointerEvents: "none",
            opacity: fade,
          }}
        >
          <div style={{ position: "absolute", left: furo.x - zonaX + shakeX, top: (furo.y + bolhaY) / 2 - zonaY + shakeY, width: 0, height: 0 }}>
            <Ricochet
              frame={frame}
              fps={fps}
              impactFrame={impactFrame}
              colors={[corSinal, corCorpo]}
              count={ricochetN}
              spread={ricochetSpread}
            />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

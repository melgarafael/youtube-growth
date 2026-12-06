import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK, Ricochet, useImpact } from "./fx";
import { LAJE, Laje, lajeGeo, flutua } from "./lajeVps";

export const oQueTemAtrasDaTelinhaSchema = z.object({
  durF: z.number().default(168),
  transparent: z.boolean().default(true),

  impactFrame: z.number().default(12),
  fadeOutF: z.number().default(10),

  zonaX: z.number().default(260),
  zonaY: z.number().default(450),
  zonaW: z.number().default(1130),
  zonaH: z.number().default(350),

  tracoX0: z.number().default(300),
  tracoX1: z.number().default(680),
  tracoY: z.number().default(620),
  tracoH: z.number().default(6),

  tracoEntraF: z.number().default(10),
  tracoDeslocaX: z.number().default(420),
  tracoBlurMax: z.number().default(13),
  ricoAmp: z.number().default(2),

  cursorW: z.number().default(14),
  cursorH: z.number().default(22),
  cursorPeriodoF: z.number().default(15),
  cursorAcesoF: z.number().default(8),

  abreF: z.number().default(54),
  abreDurF: z.number().default(6),
  fendaX: z.number().default(690),
  fendaW: z.number().default(4),
  fendaH: z.number().default(90),
  pulsoDurF: z.number().default(10),
  pulsoAlt: z.number().default(26),

  pontoF: z.number().default(70),
  pontoR: z.number().default(5),
  pontoX1: z.number().default(1150),
  pontoBlurMax: z.number().default(9),

  lajeCx: z.number().default(1180),
  lajeY: z.number().default(540),
  lajeW: z.number().default(120),
  lajeSw: z.number().default(3.4),

  chegaF: z.number().default(113),
  lajeDurF: z.number().default(8),
  costuraDurF: z.number().default(6),

  lajeAmp: z.number().default(6),
  lajeHz: z.number().default(0.42),

  verdeF: z.number().default(147),
  verdeDurF: z.number().default(9),
  gradeAlvo: z.number().default(0.6),

  dim1F: z.number().default(113),
  dim1: z.number().default(0.62),
  dim2: z.number().default(0.3),

  saiF: z.number().default(158),
  saiDurF: z.number().default(10),
  sobeY: z.number().default(20),
  saiBlurMax: z.number().default(9),

  corTraco: z.string().default(KIN.gold),
  corCostura: z.string().default(KIN.cyan),
  corVerde: z.string().default(LAJE.corNoAr),
});
export type OQueTemAtrasDaTelinhaProps = z.infer<typeof oQueTemAtrasDaTelinhaSchema>;
export const oQueTemAtrasDaTelinhaDefaults: OQueTemAtrasDaTelinhaProps =
  oQueTemAtrasDaTelinhaSchema.parse({});

export const MotionOQueTemAtrasDaTelinha: React.FC<OQueTemAtrasDaTelinhaProps> = ({
  durF, transparent, impactFrame, fadeOutF,
  zonaX, zonaY, zonaW, zonaH,
  tracoX0, tracoX1, tracoY, tracoH, tracoEntraF, tracoDeslocaX, tracoBlurMax, ricoAmp,
  cursorW, cursorH, cursorPeriodoF, cursorAcesoF,
  abreF, abreDurF, fendaX, fendaW, fendaH, pulsoDurF, pulsoAlt,
  pontoF, pontoR, pontoX1, pontoBlurMax,
  lajeCx, lajeY, lajeW, lajeSw, chegaF, lajeDurF, costuraDurF, lajeAmp, lajeHz,
  verdeF, verdeDurF, gradeAlvo,
  dim1F, dim1, dim2,
  saiF, saiDurF, sobeY, saiBlurMax,
  corTraco, corCostura, corVerde,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fade = interpolate(frame, [durF - fadeOutF, durF - 2], [1, 0], clamp);

  const imp1 = useImpact(frame, fps, impactFrame, { shake: 1.6, flashDur: 5, pulse: 0.09 });
  const imp2 = useImpact(frame, fps, abreF, { shake: 2.0, flashDur: 5, pulse: 0.1 });
  const imp3 = useImpact(frame, fps, chegaF, { shake: 2.0, flashDur: 6, pulse: 0.12 });
  const shakeX = imp1.shakeX + imp2.shakeX + imp3.shakeX;
  const shakeY = imp1.shakeY + imp2.shakeY + imp3.shakeY;

  const saiP = interpolate(frame, [saiF, saiF + saiDurF], [0, 1], { ...clamp, easing: SUCK });

  const entraP = interpolate(frame, [impactFrame - tracoEntraF, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const tracoOp = interpolate(frame, [impactFrame - tracoEntraF, impactFrame - tracoEntraF + 2], [0, 1], clamp);

  const ricoT = frame - impactFrame;
  const rico = ricoT >= 0 && ricoT < 8 ? ricoAmp * Math.exp(-ricoT / 2.4) * Math.sin(ricoT * 1.35) : 0;
  const tracoOff = -tracoDeslocaX * (1 - entraP) + rico - tracoDeslocaX * saiP;
  const tracoBlur = Math.min(tracoBlurMax, tracoBlurMax * Math.sin(entraP * Math.PI) + saiBlurMax * saiP);

  const cy = tracoY;
  const cursorCx0 = tracoX1 + cursorW / 2 - 2;

  const abreP = interpolate(frame, [abreF - abreDurF, abreF], [0, 1], { ...clamp, easing: SNAP });
  const abreC = Math.max(0, Math.min(1.12, abreP));

  const cursorPisca = frame >= impactFrame && (frame - impactFrame) % cursorPeriodoF < cursorAcesoF;
  const cursorLigado = abreC > 0.001 || cursorPisca;
  const boxW = cursorW + (fendaW - cursorW) * Math.min(1, abreC);
  const boxH = cursorH + (fendaH - cursorH) * abreC;
  const boxCx = cursorCx0 + (fendaX - cursorCx0) * Math.min(1, abreC);

  const pulsoP = interpolate(frame, [abreF, abreF + pulsoDurF], [0, 1], { ...clamp, easing: OUT });
  const pulsoAtivo = frame >= abreF && pulsoP < 1;
  const pulsoY = cy - fendaH / 2 + fendaH * pulsoP;

  const pontoP = interpolate(frame, [pontoF, chegaF], [0, 1], { ...clamp, easing: OUT });
  const pontoAtivo = frame >= pontoF && frame <= chegaF;
  const pontoX = fendaX + (pontoX1 - fendaX) * pontoP;
  const pontoY = cy + (lajeY + lajeW * LAJE.espessura - cy) * pontoP;
  const pontoBlur = pontoBlurMax * (1 - pontoP) * (1 - pontoP);

  const g = lajeGeo(lajeCx, lajeY, lajeW);

  const flut = flutua(frame, lajeAmp, lajeHz);
  const lajeP = Math.min(1, interpolate(frame, [chegaF - lajeDurF, chegaF], [0, 1], { ...clamp, easing: OUT }));
  const costura = interpolate(frame, [chegaF, chegaF + costuraDurF], [0, 1], clamp);
  const verde = interpolate(frame, [verdeF, verdeF + verdeDurF], [0, 1], { ...clamp, easing: OUT });

  const verdeBaixo = Math.min(1, verde * 2);
  const verdeCima = Math.max(0, verde * 2 - 1);
  const lajeDy = flut - sobeY * saiP;
  const lajeScale = (1 + imp3.pulse) * (1 - 0.88 * saiP);
  const lajeBlur = saiBlurMax * saiP;

  const opEsq =
    interpolate(frame, [dim1F, dim1F + 8], [1, dim1], clamp) *
    interpolate(frame, [verdeF, verdeF + 8], [1, dim2 / dim1], clamp);

  const clipId = "u504-zona";
  const pctX = (x: number) => ((x - zonaX) / zonaW) * 100;
  const pctY = (y: number) => ((y - zonaY) / zonaH) * 100;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <clipPath id={clipId}>
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          <g transform={`translate(${shakeX} ${shakeY})`}>

            <g opacity={fade * opEsq}>
              <g transform={`translate(${tracoOff} 0)`}
                 style={{ filter: tracoBlur > 0.3 ? `blur(${tracoBlur}px)` : undefined }}>
                <g opacity={tracoOp}>
                  <line x1={tracoX0} y1={cy} x2={tracoX1} y2={cy} stroke={corTraco}
                        strokeWidth={tracoH * 2.6} strokeOpacity={0.16} strokeLinecap="round" />
                  <line x1={tracoX0} y1={cy} x2={tracoX1} y2={cy} stroke={corTraco}
                        strokeWidth={tracoH * (1 + imp1.pulse)} strokeLinecap="round" />
                  {cursorLigado && (
                    <g>
                      <rect x={boxCx - boxW / 2 - 3} y={cy - boxH / 2 - 3} width={boxW + 6} height={boxH + 6}
                            rx={3} fill={corTraco} opacity={0.18} />
                      <rect x={boxCx - boxW / 2} y={cy - boxH / 2} width={boxW} height={boxH}
                            rx={1.5} fill={corTraco} />
                    </g>
                  )}
                  {pulsoAtivo && (
                    <rect x={boxCx - boxW / 2 - 1.5} y={pulsoY - pulsoAlt / 2} width={boxW + 3} height={pulsoAlt}
                          rx={2} fill="#FFF3D6" opacity={0.85 * (1 - pulsoP * 0.4)} />
                  )}
                </g>
              </g>
            </g>

            {pontoAtivo && (
              <g opacity={fade} style={{ filter: pontoBlur > 0.3 ? `blur(${pontoBlur}px)` : undefined }}>
                <circle cx={pontoX} cy={pontoY} r={pontoR * 2.6} fill={corTraco} opacity={0.2} />
                <circle cx={pontoX} cy={pontoY} r={pontoR} fill={corTraco} />
              </g>
            )}

            {lajeP > 0.001 && (
              <g opacity={fade} style={{ filter: lajeBlur > 0.3 ? `blur(${lajeBlur}px)` : undefined }}>
                <g transform={`translate(0 ${lajeDy}) translate(${g.centro.x} ${g.centro.y}) scale(${lajeScale}) translate(${-g.centro.x} ${-g.centro.y})`}>
                  <Laje g={g} p={lajeP} estado="solida" costura={costura} corCostura={corCostura}
                        grade={gradeAlvo * verde} shimmer={verde > 0.001 && verde < 0.999 ? verde : -1}
                        sw={lajeSw} />
                  {verdeBaixo > 0.002 && (
                    <g>
                      <line x1={g.xf0} y1={g.yf} x2={g.xf0 + (g.xf1 - g.xf0) * verdeBaixo} y2={g.yf}
                            stroke={corVerde} strokeWidth={lajeSw * 2.4} strokeOpacity={0.26} strokeLinecap="round" />
                      <line x1={g.xf0} y1={g.yf} x2={g.xf0 + (g.xf1 - g.xf0) * verdeBaixo} y2={g.yf}
                            stroke={corVerde} strokeWidth={Math.max(2.4, lajeSw * 0.8)} strokeLinecap="round" />
                    </g>
                  )}
                  {verdeCima > 0.002 && (
                    <g>
                      <line x1={g.x0} y1={g.y} x2={g.x0 + (g.x1 - g.x0) * verdeCima} y2={g.y}
                            stroke={corVerde} strokeWidth={lajeSw * 2.4} strokeOpacity={0.24} strokeLinecap="round" />
                      <line x1={g.x0} y1={g.y} x2={g.x0 + (g.x1 - g.x0) * verdeCima} y2={g.y}
                            stroke={corVerde} strokeWidth={Math.max(2.2, lajeSw * 0.7)} strokeLinecap="round" />
                    </g>
                  )}
                </g>
              </g>
            )}
          </g>
        </g>
      </svg>

      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        pointerEvents: "none", mixBlendMode: "screen", opacity: fade,
        background:
          `radial-gradient(26% 40% at ${pctX(tracoX1)}% ${pctY(cy)}%, rgba(255,194,75,${imp1.flash}), transparent 68%), ` +
          `radial-gradient(12% 46% at ${pctX(fendaX)}% ${pctY(cy)}%, rgba(255,194,75,${imp2.flash}), transparent 70%), ` +
          `radial-gradient(14% 40% at ${pctX(g.centro.x)}% ${pctY(g.centro.y)}%, rgba(255,255,255,${imp3.flash}), transparent 72%)`,
      }} />

      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        overflow: "hidden", pointerEvents: "none", opacity: fade,
      }}>
        <div style={{ position: "absolute", left: g.centro.x - zonaX, top: g.centro.y - zonaY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={chegaF} colors={[corVerde, corTraco]}
                    count={8} spread={44} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

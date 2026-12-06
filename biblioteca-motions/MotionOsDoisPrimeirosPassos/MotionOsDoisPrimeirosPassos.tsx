import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SUCK, useImpact } from "./fx";
import { Chao, lajeGeo, MORTO, PontoStatus } from "./lajeVps";
import { Porta } from "./portaDaVps";
import { Tr } from "./kitEnxameLoja";
import { ScrimBox } from "./scrimBox";

export const osDoisPrimeirosPassosSchema = z.object({
  durF: z.number().int().default(126),

  impactFrame: z.number().int().default(12),
  pulsoF: z.number().int().default(14),
  ligadoF: z.number().int().default(23),
  segundoF: z.number().int().default(63),
  picoF: z.number().int().default(83),
  entradaF: z.number().int().default(8),
  fadeOutF: z.number().int().default(12),

  panX: z.number().default(144),
  panY: z.number().default(558),
  panW: z.number().default(280),
  panH: z.number().default(244),
  panYA: z.number().default(656),
  panOp: z.number().default(0.92),
  panBordaOp: z.number().default(0.35),
  sugaDe: z.number().default(-40),

  chaoX0: z.number().default(150),
  chaoW: z.number().default(240),
  chaoY: z.number().default(792),
  blocoW: z.number().default(210),
  blocoH: z.number().default(112),
  bloco1Cx: z.number().default(255),
  degrauDx: z.number().default(44),
  degrauDy: z.number().default(112),
  sobeDe: z.number().default(78),
  overshoot: z.number().default(8),

  portaW: z.number().default(54),
  portaH: z.number().default(92),
  portaFx: z.number().default(0.5),
  portaFolga: z.number().default(10),

  fill1: z.number().default(0.42),
  fill2Vazado: z.number().default(0.09),
  fill2Aberto: z.number().default(0.34),
  flashR: z.number().default(70),
  fagulhas: z.number().int().default(6),
  spread: z.number().default(28),

  corCorpo: z.string().default(KIN.gold),
  corPulso: z.string().default(KIN.cyan),
  corLigado: z.string().default(KIN.green),
  sw: z.number().default(3),
  transparent: z.boolean().default(true),
});
export type OsDoisPrimeirosPassosProps = z.infer<typeof osDoisPrimeirosPassosSchema>;
export const osDoisPrimeirosPassosDefaults: OsDoisPrimeirosPassosProps =
  osDoisPrimeirosPassosSchema.parse({});

export const MotionOsDoisPrimeirosPassos: React.FC<OsDoisPrimeirosPassosProps> = ({
  durF, impactFrame, pulsoF, ligadoF, segundoF, picoF, entradaF, fadeOutF,
  panX, panY, panW, panH, panYA, panOp, panBordaOp, sugaDe,
  chaoX0, chaoW, chaoY, blocoW, blocoH, bloco1Cx, degrauDx, degrauDy, sobeDe, overshoot,
  portaW, portaH, portaFx, portaFolga,
  fill1, fill2Vazado, fill2Aberto, flashR, fagulhas, spread,
  corCorpo, corPulso, corLigado, sw,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entra = interpolate(frame, [0, entradaF], [0, 1], { ...clamp, easing: SUCK });

  const fade = interpolate(frame, [durF - fadeOutF - 4, durF - 4], [1, 0], clamp);
  const vivo = entra * fade;

  const g1 = lajeGeo(bloco1Cx, chaoY - blocoH, blocoW, { h: blocoH });
  const g2 = lajeGeo(bloco1Cx + degrauDx, chaoY - blocoH - degrauDy, blocoW, { h: blocoH });
  const portaX = g2.xf0 + (g2.xf1 - g2.xf0) * portaFx;
  const portaY = g2.yf - portaFolga;
  const frestaY = portaY - portaH * 0.5;

  const sobe = interpolate(frame, [impactFrame - 10, impactFrame], [sobeDe, 0], { ...clamp, easing: SUCK });
  const quica = frame < impactFrame ? 0
    : overshoot * Math.sin((frame - impactFrame) * 0.55) * Math.exp(-(frame - impactFrame) * 0.22);
  const p1 = interpolate(frame, [impactFrame - 10, impactFrame - 2], [0, 1], clamp);
  const aceso1 = interpolate(frame, [impactFrame - 9, impactFrame], [0, 1], clamp);
  const borrao1 = interpolate(frame, [impactFrame - 10, impactFrame - 1], [7, 0], clamp);
  const imp1 = useImpact(frame, fps, impactFrame, { shake: 0, pulse: 0.1, flashDur: 6 });

  const corrida = interpolate(frame, [pulsoF, pulsoF + 7], [0, 1], clamp);
  const pulsoOp = interpolate(frame, [pulsoF, pulsoF + 2, pulsoF + 6, pulsoF + 8], [0, 1, 1, 0], clamp);

  const piscaT = interpolate(frame, [ligadoF, ligadoF + 4, ligadoF + 13], [0, 1, 0.22], clamp);
  const statusOp = interpolate(frame, [ligadoF - 2, ligadoF + 2], [0, 1], clamp);
  const quica2 = frame < ligadoF ? 0
    : overshoot * 0.2 * Math.sin((frame - ligadoF) * 0.6) * Math.exp(-(frame - ligadoF) * 0.25);

  const p2 = interpolate(frame, [segundoF - 1, segundoF + 9], [0, 1], clamp);
  const chega2 = interpolate(frame, [segundoF, segundoF + 9], [26, 0], { ...clamp, easing: SUCK });
  const borrao2 = interpolate(frame, [segundoF, segundoF + 8], [6, 0], clamp);

  const pPorta = interpolate(frame, [picoF - 10, picoF], [0, 1], clamp);

  const abre = interpolate(frame, [picoF - 4, picoF, picoF + 22], [0, 0.55, 0.62], clamp);
  const fresta = interpolate(frame, [picoF - 3, picoF], [0, 1], clamp);
  const aceso2 = interpolate(frame, [picoF - 4, picoF, picoF + 10], [0, 0.34, 1], clamp);
  const imp2 = useImpact(frame, fps, picoF, { shake: 3, pulse: 0.08, flashDur: 8 });

  const chao = interpolate(frame, [0, 7], [0, 1], { ...clamp, easing: SUCK });
  const chaoBorrao = interpolate(frame, [0, 6], [8, 0], clamp);

  const cresce = interpolate(frame, [segundoF - 5, segundoF], [0, 1], { ...clamp, easing: OUT });
  const py = panYA + (panY - panYA) * cresce;
  const ph = panY + panH - py;
  const scrimOp = panOp * vivo * interpolate(frame, [entradaF, impactFrame], [0.45, 1], clamp);
  const dx = interpolate(entra, [0, 1], [sugaDe, 0]);

  if (vivo <= 0.002) return null;

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${dx + imp2.shakeX}px, ${imp2.shakeY}px)` }}>
        <ScrimBox x={panX} y={py} w={panW} h={ph} fadeL={10} fadeR={10} fadeT={10} fadeB={10} op={scrimOp} />

        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <GlowDefs id="odpp-glow" std={3} />
            <GlowDefs id="odpp-forte" std={7} />
            <clipPath id="odpp-clip">
              <rect x={panX} y={py} width={panW} height={ph} />
            </clipPath>
            <filter id="odpp-blur1" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation={`0 ${borrao1}`} />
            </filter>
            <filter id="odpp-blur2" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation={`0 ${borrao2}`} />
            </filter>
            <filter id="odpp-blurc" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation={`${chaoBorrao} 0`} />
            </filter>
            <radialGradient id="odpp-flash">
              <stop offset="0%" stopColor={corPulso} stopOpacity="0.95" />
              <stop offset="55%" stopColor={corPulso} stopOpacity="0.35" />
              <stop offset="100%" stopColor={corPulso} stopOpacity="0" />
            </radialGradient>
            <radialGradient id="odpp-nucleo">
              <stop offset="0%" stopColor="#FFE2A6" stopOpacity="0.38" />
              <stop offset="100%" stopColor={corCorpo} stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect x={panX + 1} y={py + 1} width={panW - 2} height={ph - 2} fill="none"
                stroke={corCorpo} strokeWidth={2} opacity={panBordaOp * vivo} />

          <g clipPath="url(#odpp-clip)" opacity={vivo}>
            <g filter={chaoBorrao > 0.2 ? "url(#odpp-blurc)" : undefined}>
              <Chao x0={chaoX0} x1={chaoX0 + chaoW} y={chaoY} p={chao} cor={corCorpo} sw={2.5} op={0.9} />
              <Chao x0={chaoX0} x1={chaoX0 + chaoW} y={chaoY} p={chao} cor={corCorpo} sw={8} op={0.12} />
            </g>

            {p2 > 0.001 && (
              <g transform={`translate(0 ${chega2}) translate(${g2.centro.x} ${g2.centro.y}) scale(${1 + imp2.pulse}) translate(${-g2.centro.x} ${-g2.centro.y})`}
                 filter={borrao2 > 0.2 ? "url(#odpp-blur2)" : undefined}>
                {aceso2 > 0.01 && (
                  <path d={g2.d} fill={corCorpo} fillOpacity={fill2Aberto * aceso2} />
                )}
                <Tr d={g2.d} cor={corCorpo} sw={sw + 0.4} draw={p2} fill={fill2Vazado} halo={3.4} op={1} />
                {pPorta > 0.001 && (
                  <>
                    <Porta x={portaX} y={portaY} w={portaW} h={portaH} abertura={abre}
                           p={pPorta} cor={corCorpo} sw={2.6} glow="url(#odpp-glow)" />
                    {fresta > 0.01 && (
                      <g opacity={fresta}>
                        <rect x={portaX - portaW / 2 + portaW * (1 - 0.82 * abre)} y={portaY - portaH}
                              width={Math.max(3, portaW * 0.82 * abre)} height={portaH}
                              fill={corPulso} opacity={0.5} />
                        <rect x={portaX - portaW / 2 + portaW * (1 - 0.82 * abre) - 2} y={portaY - portaH}
                              width={4} height={portaH} fill="#EAFBFF" opacity={0.85}
                              filter="url(#odpp-forte)" />
                      </g>
                    )}
                  </>
                )}
              </g>
            )}

            {p1 > 0.001 && (
              <g transform={`translate(0 ${sobe + quica + quica2}) translate(${g1.centro.x} ${g1.centro.y}) scale(${1 + imp1.pulse + imp2.pulse}) translate(${-g1.centro.x} ${-g1.centro.y})`}
                 filter={borrao1 > 0.2 ? "url(#odpp-blur1)" : undefined}>
                {aceso1 > 0.01 && (
                  <>
                    <path d={g1.d} fill={corCorpo} fillOpacity={fill1 * aceso1} />
                    <ellipse cx={g1.centro.x} cy={g1.centro.y} rx={g1.w * 0.42} ry={g1.h * 0.44}
                             fill="url(#odpp-nucleo)" opacity={aceso1} />
                  </>
                )}
                <Tr d={g1.d} cor={corCorpo} sw={sw} draw={p1} fill={0} halo={3.4} />
                <line x1={g1.xf0} y1={g1.yf} x2={g1.xf1} y2={g1.yf} stroke={corPulso}
                      strokeWidth={sw * 0.8} opacity={0.55 * aceso1} strokeLinecap="round" />
                {pulsoOp > 0.01 && (
                  <g opacity={pulsoOp}>
                    <line x1={g1.x0 + (g1.w - 46) * corrida} y1={g1.y}
                          x2={g1.x0 + (g1.w - 46) * corrida + 46} y2={g1.y}
                          stroke={corPulso} strokeWidth={sw * 2.4} strokeOpacity={0.28} strokeLinecap="round" />
                    <line x1={g1.x0 + (g1.w - 46) * corrida} y1={g1.y}
                          x2={g1.x0 + (g1.w - 46) * corrida + 46} y2={g1.y}
                          stroke="#EAFBFF" strokeWidth={sw} strokeLinecap="round"
                          filter="url(#odpp-glow)" />
                  </g>
                )}
                {statusOp > 0.01 && (
                  <>
                    <PontoStatus x={g1.xf1 - 24} y={g1.yf - 20} r={6} estado="pisca" t={piscaT}
                                 op={statusOp} glow="url(#odpp-glow)" />
                    <PontoStatus x={g1.xf1 - 48} y={g1.yf - 20} r={6} estado="pisca"
                                 t={Math.max(0, piscaT - 0.15)} op={statusOp} glow="url(#odpp-glow)" />
                  </>
                )}
              </g>
            )}

            {imp2.flash > 0.01 && (
              <circle cx={portaX} cy={frestaY} r={flashR} fill="url(#odpp-flash)"
                      opacity={imp2.flash * 2} style={{ mixBlendMode: "screen" }} />
            )}
          </g>
        </svg>

        <div style={{ position: "absolute", left: portaX - 4, top: frestaY - 4, width: 8, height: 8, opacity: vivo }}>
          <Ricochet frame={frame} fps={fps} impactFrame={picoF} colors={[corPulso, corCorpo]}
                    count={fagulhas} spread={spread} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const verificaOsDoisPrimeirosPassos = (p = osDoisPrimeirosPassosDefaults): string[] => {
  const e: string[] = [];
  const g1 = lajeGeo(p.bloco1Cx, p.chaoY - p.blocoH, p.blocoW, { h: p.blocoH });
  const g2 = lajeGeo(p.bloco1Cx + p.degrauDx, p.chaoY - p.blocoH - p.degrauDy, p.blocoW, { h: p.blocoH });
  const zona = { x0: 120, y0: 320, x1: 440, y1: 820 };
  const minX = Math.min(g1.x0, g2.x0, p.chaoX0, p.panX);
  const maxX = Math.max(g1.xf1, g2.xf1, p.chaoX0 + p.chaoW, p.panX + p.panW);
  const minY = Math.min(g2.y, p.panY, p.panYA);
  const maxY = Math.max(g1.yf, p.panY + p.panH);
  if (minX < zona.x0 || maxX > zona.x1) e.push(`x fora da zona: ${minX}..${maxX}`);
  if (minY < zona.y0 || maxY > zona.y1) e.push(`y fora da zona: ${minY}..${maxY}`);
  if (p.fadeOutF < 6) e.push("fadeOutF < 6");
  if (p.portaH + p.portaFolga > p.blocoH) e.push("a porta não cabe na face frontal do degrau 2");
  if (String(MORTO).length !== 7) e.push("módulo lajeVps não carregou");
  return e;
};

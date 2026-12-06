import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { BOCA, LINHAS } from "./bancoDeDados";
import {
  Camara, Chao, FASE_VPS, LAJE, Laje, LajeDefs, MORTO, PontoStatus, flutua, lajeGeo,
} from "./lajeVps";

const SILO_CHAO = 556;
const fracsDoModulo = (): number[] => {
  const util = SILO_CHAO - BOCA.y;
  const f = [0, ...LINHAS.map((y) => (SILO_CHAO - y) / util)];
  const passo = f[f.length - 1]! - f[f.length - 2]!;
  f.push(Math.min(1, f[f.length - 1]! + passo));
  f.push(1);
  return f.map((v) => Math.round(v * 1e4) / 1e4);
};
export const CAMADA_FRACS = fracsDoModulo();

export const maquinaFicaCheiaSchema = z.object({
  durF: z.number().default(130),
  transparent: z.boolean().default(true),

  impactFrame: z.number().default(12),
  fadeInF: z.number().default(4),

  fadeOutF: z.number().default(8),

  zonaX: z.number().default(1520),
  zonaY: z.number().default(280),
  zonaW: z.number().default(280),
  zonaH: z.number().default(355),

  lajeCx: z.number().default(1650),
  lajeY: z.number().default(556),
  lajeW: z.number().default(226),
  lajeSw: z.number().default(3),

  corpoOp: z.number().default(0.93),

  nasceDy: z.number().default(9),
  nasceP0: z.number().default(0.55),

  flutuaAmp: z.number().default(6),
  flutuaHz: z.number().default(0.42),

  sombraDy: z.number().default(24),
  sombraOp: z.number().default(0.4),
  sombraSw: z.number().default(3),

  cofreW: z.number().default(190),
  cofreH: z.number().default(218),
  cofreR: z.number().default(10),

  stackH: z.number().default(210),
  camadaInset: z.number().default(12),
  camadaGap: z.number().default(3),
  camadaFracs: z.array(z.number()).default(CAMADA_FRACS),

  camadaStaggerF: z.number().default(5),
  camadaSobeF: z.number().default(39),
  camadaNasceF: z.number().default(4),

  pulsoF: z.number().default(49),
  pulsoDurF: z.number().default(26),
  pulsoAlt: z.number().default(30),

  travaF: z.number().default(76),
  travaPulso: z.number().default(0.04),

  picoF: z.number().default(111),
  picoSobeF: z.number().default(10),
  costuraCorreF: z.number().default(14),

  mioloOp: z.number().default(0.18),
  contornoGanho: z.number().default(1.2),
  pontoR: z.number().default(7),
  shake: z.number().default(2),
  ricocheteN: z.number().default(10),
  ricocheteSpread: z.number().default(46),

  respiroF: z.number().default(116),
  respiroDurF: z.number().default(14),
  respiroAmp: z.number().default(0.012),
});
export type MaquinaFicaCheiaProps = z.infer<typeof maquinaFicaCheiaSchema>;
export const maquinaFicaCheiaDefaults: MaquinaFicaCheiaProps = maquinaFicaCheiaSchema.parse({});

export const MotionMaquinaFicaCheia: React.FC<MaquinaFicaCheiaProps> = ({
  durF, transparent, impactFrame, fadeInF, fadeOutF,
  zonaX, zonaY, zonaW, zonaH,
  lajeCx, lajeY, lajeW, lajeSw, corpoOp, nasceDy, nasceP0,
  flutuaAmp, flutuaHz, sombraDy, sombraOp, sombraSw,
  cofreW, cofreH, cofreR, stackH, camadaInset, camadaGap, camadaFracs,
  camadaStaggerF, camadaSobeF, camadaNasceF,
  pulsoF, pulsoDurF, pulsoAlt,
  travaF, travaPulso,
  picoF, picoSobeF, costuraCorreF, mioloOp, contornoGanho, pontoR, shake,
  ricocheteN, ricocheteSpread,
  respiroF, respiroDurF, respiroAmp,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrada = interpolate(frame, [0, fadeInF], [0.4, 1], clamp);
  const fade = interpolate(frame, [durF - fadeOutF, durF - 1], [1, 0], clamp);
  const vida = entrada * fade;

  const g = lajeGeo(lajeCx, lajeY, lajeW);
  const centroX = lajeCx;
  const centroY = lajeY - cofreH / 2;

  const nasce = interpolate(frame, [0, impactFrame], [nasceP0, 1], { ...clamp, easing: SUCK });
  const dyNasce = nasceDy * (1 - nasce);

  const bob = flutua(frame, flutuaAmp, flutuaHz);
  const bn = (bob + flutuaAmp) / (2 * flutuaAmp);

  const imp = useImpact(frame, fps, picoF, { shake, flashDur: 6, pulse: 0.11 });
  const pico = interpolate(frame, [picoF - picoSobeF, picoF], [0, 1], { ...clamp, easing: SUCK });

  const F = camadaFracs.length >= 7 ? camadaFracs : CAMADA_FRACS;
  const camadas = Array.from({ length: 6 }, (_, i) => {
    const f0 = F[i] ?? 0;
    const f1 = F[i + 1] ?? 1;
    const start = impactFrame + i * camadaStaggerF;
    const p = interpolate(frame, [start, start + camadaSobeF], [0, 1], { ...clamp, easing: SNAP });
    const op = interpolate(frame, [start, start + camadaNasceF], [0, 1], clamp);
    const yBase = lajeY - f0 * stackH;
    const hFull = (f1 - f0) * stackH - camadaGap;
    return { i, p, op, yBase, h: hFull * p, hFull, topo: yBase - hFull * p };
  });

  const alturaViva = Math.max(0, lajeY - Math.min(...camadas.map((c) => (c.op > 0.02 ? c.topo : lajeY))));

  const tPulso = interpolate(frame, [pulsoF, pulsoF + pulsoDurF], [0, 1], { ...clamp, easing: OUT });
  const pulsoVivo = frame >= pulsoF && frame <= pulsoF + pulsoDurF ? 1 : 0;
  const pulsoY = lajeY - alturaViva * tPulso;
  const litPulso = (yc: number) =>
    pulsoVivo * Math.max(0, 1 - Math.abs(yc - pulsoY) / pulsoAlt);

  const pulsoTrava = interpolate(frame, [travaF, travaF + 3, travaF + 12], [0, travaPulso, 0], { ...clamp, easing: SNAP });
  const respiro = interpolate(
    frame,
    [respiroF, respiroF + respiroDurF * 0.45, respiroF + respiroDurF],
    [0, respiroAmp, 0], clamp,
  );
  const escala = 1 + pulsoTrava + imp.pulse + respiro;

  const corre = interpolate(frame, [picoF - costuraCorreF, picoF], [0, 1], { ...clamp, easing: SUCK });
  const xCostura = g.xf0 + (g.xf1 - g.xf0) * corre;

  const sw = lajeSw + contornoGanho * pico;
  const cofreX = lajeCx - cofreW / 2;
  const cofreTopo = lajeY - cofreH;
  const camX = cofreX + camadaInset;
  const camW = cofreW - camadaInset * 2;

  const skC = cofreW * LAJE.skew;
  const htC = cofreW * LAJE.espessura;
  const bx0 = cofreX - skC, bx1 = cofreX + cofreW - skC, byB = cofreTopo - htC;
  const corpoD =
    `M${cofreX} ${cofreTopo} L${bx0} ${byB} L${bx1} ${byB} L${cofreX + cofreW} ${cofreTopo} ` +
    `L${cofreX + cofreW} ${lajeY} L${cofreX} ${lajeY} Z`;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0 }}>
        <LajeDefs id="mfc" />
        <defs>
          <clipPath id="mfc-zona">
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
          <clipPath id="mfc-cofre">
            <rect x={cofreX} y={cofreTopo} width={cofreW} height={cofreH} rx={cofreR} />
          </clipPath>
        </defs>

        <g clipPath="url(#mfc-zona)" opacity={vida}>
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>

            <Chao x0={g.x0 + 14} x1={g.xf1 - 14} y={g.pes[0]!.y1 + sombraDy}
                  p={(0.88 + 0.12 * bn) * nasce} cor={MORTO} sw={sombraSw}
                  op={sombraOp * (0.8 + 0.2 * bn)} />

            <g transform={`translate(0 ${bob + dyNasce})`}>
              <g transform={`translate(${centroX} ${centroY}) scale(${escala}) translate(${-centroX} ${-centroY})`}>

                <path d={corpoD} fill={KIN.bg} opacity={corpoOp} />
                <path d={g.d} fill={KIN.bg} opacity={corpoOp} />
                <path d={`M${cofreX} ${cofreTopo} L${bx0} ${byB} L${bx1} ${byB} L${cofreX + cofreW} ${cofreTopo} Z`}
                      fill={KIN.gold} opacity={0.05 + 0.10 * pico} />

                <g clipPath="url(#mfc-cofre)">
                  {camadas.map((c) => {
                    if (c.op <= 0.02 || c.h < 0.6) return null;
                    const yc = c.yBase - c.h / 2;
                    const lit = Math.max(litPulso(yc), pico);
                    const corLit = litPulso(yc) > pico ? KIN.cyan : KIN.gold;
                    return (
                      <g key={c.i} opacity={c.op}>
                        <rect x={camX} y={c.yBase - c.h} width={camW} height={c.h} rx={3}
                              fill={KIN.gold} fillOpacity={0.10 + 0.16 * lit} />
                        {c.h > 20 && [0, 1, 2, 3, 4].map((k) => (
                          <line key={k} x1={camX + camW * (0.12 + k * 0.19)} y1={c.yBase - c.h * 0.72}
                                x2={camX + camW * (0.12 + k * 0.19)} y2={c.yBase - c.h * 0.28}
                                stroke={corLit} strokeWidth={2.2} strokeLinecap="round"
                                opacity={0.30 + 0.55 * lit} />
                        ))}
                        <line x1={camX} y1={c.yBase - c.h} x2={camX + camW} y2={c.yBase - c.h}
                              stroke={corLit} strokeOpacity={0.16 + 0.24 * lit} strokeWidth={7} strokeLinecap="round" />
                        <line x1={camX} y1={c.yBase - c.h} x2={camX + camW} y2={c.yBase - c.h}
                              stroke={corLit} strokeOpacity={0.72 + 0.28 * lit} strokeWidth={2} strokeLinecap="round" />
                      </g>
                    );
                  })}

                  {pico > 0.01 && (
                    <rect x={cofreX} y={cofreTopo} width={cofreW} height={cofreH}
                          fill={KIN.gold} opacity={mioloOp * pico} />
                  )}

                  {pulsoVivo > 0 && alturaViva > 4 && (
                    <g>
                      <rect x={camX} y={pulsoY - pulsoAlt * 0.5} width={camW} height={pulsoAlt}
                            fill={KIN.cyan} opacity={0.16} />
                      <line x1={camX} y1={pulsoY} x2={camX + camW} y2={pulsoY}
                            stroke={KIN.cyan} strokeWidth={3} opacity={0.85} strokeLinecap="round" />
                    </g>
                  )}

                  {imp.flash > 0.01 && (
                    <rect x={cofreX} y={cofreTopo} width={cofreW} height={cofreH}
                          fill="#FFF3D6" opacity={imp.flash * 0.55} />
                  )}
                </g>

                <Camara x={lajeCx} y={lajeY} w={cofreW} h={cofreH} p={nasce}
                        op={0.55 + 0.45 * pico} cor={KIN.gold} sw={sw * 0.8}
                        teto={{ h: cofreH, p: nasce, cor: KIN.gold, brilho: pico }} />

                <g opacity={Math.min(1, nasce * 1.2) * (0.55 + 0.45 * pico)}>
                  {[
                    `M${bx0} ${byB} L${bx1} ${byB}`,
                    `M${cofreX} ${cofreTopo} L${bx0} ${byB}`,
                    `M${cofreX + cofreW} ${cofreTopo} L${bx1} ${byB}`,
                  ].map((d) => (
                    <g key={d}>
                      <path d={d} fill="none" stroke={KIN.gold} strokeOpacity={0.16 + 0.16 * pico}
                            strokeWidth={sw * 2.4} strokeLinecap="round" />
                      <path d={d} fill="none" stroke={KIN.gold} strokeOpacity={0.62 + 0.38 * pico}
                            strokeWidth={Math.max(2, sw * 0.72)} strokeLinecap="round" />
                    </g>
                  ))}
                </g>

                <Laje g={g} p={nasce} estado="solida"
                      costura={FASE_VPS.apagada.costura}
                      corCostura={FASE_VPS.apagada.corCostura}
                      grade={FASE_VPS.cheia.grade * pico}
                      cor={FASE_VPS.cheia.corpo} sw={sw} op={0.45 + 0.55 * nasce} />

                {corre > 0.001 && (
                  <g>
                    <line x1={g.xf0} y1={g.yf} x2={xCostura} y2={g.yf}
                          stroke={FASE_VPS.cheia.corCostura} strokeWidth={sw * 2.4}
                          strokeOpacity={0.24} strokeLinecap="round" />
                    <line x1={g.xf0} y1={g.yf} x2={xCostura} y2={g.yf}
                          stroke={FASE_VPS.cheia.corCostura} strokeWidth={Math.max(2.4, sw * 0.85)}
                          strokeLinecap="round" />
                    {corre < 0.999 && (
                      <circle cx={xCostura} cy={g.yf} r={sw * 1.1} fill={FASE_VPS.cheia.corCostura} opacity={0.9} />
                    )}
                  </g>
                )}

                <PontoStatus x={g.xf0 + g.w * 0.055} y={g.yf - g.h * 0.42} r={pontoR}
                             estado={pico > 0.5 ? FASE_VPS.cheia.ponto : FASE_VPS.apagada.ponto}
                             t={0.5 + 0.5 * Math.sin(frame * 0.18)} op={Math.min(1, nasce * 2)}
                             glow="url(#mfc-glow)" />
              </g>
            </g>
          </g>
        </g>
      </svg>

      <div style={{ position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH, overflow: "hidden", opacity: vida }}>
        <div style={{ position: "absolute", left: centroX - zonaX, top: centroY + 40 - zonaY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={picoF} colors={[KIN.green, KIN.gold]}
                    count={Math.round(ricocheteN)} spread={ricocheteSpread} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

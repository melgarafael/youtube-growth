import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { GlowDefs, KIN, OUT, SNAP, SUCK, clamp, useImpact } from "./fx";
import { Celulas, Chao, LAJE, LajeDefs, MaquinaVps, Onda, flutua, poseLaje } from "./lajeVps";
import { PORTA_EXT, PontoVivo, Telinha } from "./portaDaVps";
import { ScrimBox } from "./scrimBox";

export const umCliqueApagaOComandoSchema = z.object({
  durF: z.number(),

  impactFrame: z.number(),
  transparent: z.boolean(),

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),

  offsetX: z.number(),

  scrimXCompacto: z.number(),
  scrimWCompacto: z.number(),
  scrimOp: z.number(),
  scrimFadeL: z.number(),
  scrimFadeR: z.number(),
  scrimFadeT: z.number(),
  scrimFadeB: z.number(),
  fadeInF: z.number(),
  fadeOutF: z.number(),

  fLajeF: z.number(),
  fPulsoF: z.number(),
  fCelulasF: z.number(),
  fOndaF: z.number(),
  fFecha: z.number(),
  fFechaF: z.number(),
  fChaoF: z.number(),
  fTelinha: z.number(),
  fTelinhaF: z.number(),
  fDigita: z.number(),
  fDigitaF: z.number(),
  fImplode: z.number(),
  fImplodeF: z.number(),

  telinhaX: z.number(),
  telinhaY: z.number(),
  telinhaW: z.number(),
  telinhaH: z.number(),

  pulsoY0: z.number(),
  celulasN: z.number(),
  celulasDy: z.number(),

  ondaR0: z.number(),
  ondaR1: z.number(),

  pontoR: z.number(),
});

type Props = z.infer<typeof umCliqueApagaOComandoSchema>;

export const umCliqueApagaOComandoDefaults: Props = {
  durF: 132,
  impactFrame: 12,
  transparent: true,
  zonaX: 340,
  zonaY: 470,
  zonaW: 600,
  zonaH: 230,
  offsetX: -45,
  scrimXCompacto: 655,
  scrimWCompacto: 285,
  scrimOp: 0.88,
  scrimFadeL: 34,
  scrimFadeR: 40,
  scrimFadeT: 26,
  scrimFadeB: 58,
  fadeInF: 6,
  fadeOutF: 5,
  fLajeF: 11,
  fPulsoF: 12,
  fCelulasF: 12,
  fOndaF: 26,
  fFecha: 38,
  fFechaF: 6,
  fChaoF: 6,
  fTelinha: 74,
  fTelinhaF: 6,
  fDigita: 109,
  fDigitaF: 10,
  fImplode: 121,
  fImplodeF: 5,
  telinhaX: 556,
  telinhaY: 580,
  telinhaW: 270,
  telinhaH: 126,
  pulsoY0: 502,
  celulasN: 3,
  celulasDy: 12,
  ondaR0: 22,
  ondaR1: 78,
  pontoR: 6,
};

const GLOW = "url(#ucac-glow)";

export const MotionUmCliqueApagaOComando: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, p.impactFrame, { shake: 2.6, pulse: 0.12, flashDur: 7 });

  const entra = interpolate(frame, [0, p.fadeInF], [0, 1], clamp);
  const sai = interpolate(frame, [p.durF - p.fadeOutF, p.durF - 1], [1, 0], { ...clamp, easing: OUT });
  const vida = entra * sai;
  if (vida <= 0.004) return null;

  const g = poseLaje("u7-10");

  const abreScrim = interpolate(frame, [p.fTelinha - 4, p.fTelinha + p.fTelinhaF], [0, 1], { ...clamp, easing: OUT });
  const scrimX = p.scrimXCompacto + (p.zonaX - p.scrimXCompacto) * abreScrim;
  const scrimW = p.scrimWCompacto + (p.zonaW - p.scrimWCompacto) * abreScrim;

  const pAbre = interpolate(frame, [1, p.fLajeF], [0, 1], { ...clamp, easing: OUT });
  const fechou = frame >= p.fFecha;
  const pFecha = interpolate(frame, [p.fFecha, p.fFecha + p.fFechaF], [0.8, 1], { ...clamp, easing: SNAP });
  const pLaje = fechou ? pFecha : pAbre;

  const dFecha = frame - p.fFecha;
  const ric = dFecha > 0 && dFecha < 14 ? Math.exp(-dFecha / 4) * Math.sin(dFecha * 1.0) * 0.03 : 0;
  const dy = flutua(frame);
  const chao = interpolate(frame, [p.fFecha, p.fFecha + p.fChaoF], [0, 1], { ...clamp, easing: SNAP });

  const desce = interpolate(frame, [p.impactFrame - p.fPulsoF, p.impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const pulsoX = g.centro.x;
  const pulsoY = p.pulsoY0 + (g.y + dy - p.pulsoY0) * desce;
  const borrao = desce > 0.02 && desce < 0.995 ? desce : 0;

  const engole = interpolate(frame, [p.impactFrame, p.impactFrame + 6], [1, 0], clamp);
  const pulsoEsc = interpolate(frame, [p.impactFrame, p.impactFrame + 6], [1, 0.12], { ...clamp, easing: SUCK });
  const claraoPouso = interpolate(frame, [p.impactFrame - 2, p.impactFrame, p.impactFrame + 7], [0, 0.8, 0], clamp);

  const acesas = interpolate(frame, [p.impactFrame, p.impactFrame + p.fCelulasF], [0, p.celulasN], clamp);
  const celY = g.y - p.celulasDy + dy;
  const celLarg = p.celulasN * LAJE.celula.w + (p.celulasN - 1) * LAJE.celula.gap;
  const celXd = g.centro.x + celLarg / 2 + LAJE.celula.gap;
  const celXe = g.centro.x - celLarg / 2 - LAJE.celula.gap;
  const tOnda = interpolate(frame, [p.impactFrame, p.impactFrame + p.fOndaF], [0, 1], clamp);

  const pTel = interpolate(frame, [p.fTelinha, p.fTelinha + p.fTelinhaF], [0, 1], { ...clamp, easing: OUT });
  const linhas = interpolate(frame, [p.fDigita, p.fDigita + p.fDigitaF], [0, 1], clamp);
  const implode = interpolate(frame, [p.fImplode, p.fImplode + p.fImplodeF], [0, 1], { ...clamp, easing: SUCK });
  const cursor = frame % 30 < 15 ? 1 : 0;

  const nascePonto = p.fImplode + 3;
  const pontoOp = interpolate(frame, [nascePonto, nascePonto + 2], [0, 1], clamp);
  const pontoPulso = interpolate(frame, [nascePonto, nascePonto + 4, nascePonto + 12], [0, 1, 0.12], clamp);

  const claraoLaje = interpolate(frame, [p.fFecha - 2, p.fFecha, p.fFecha + 5], [0, 0.72, 0], clamp);
  const claraoTel = interpolate(frame, [p.fImplode - 1, p.fImplode, p.fImplode + 5], [0, 0.7, 0], clamp);

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={scrimX}
        y={p.zonaY}
        w={scrimW}
        h={p.zonaH}
        fadeL={p.scrimFadeL}
        fadeR={p.scrimFadeR}
        fadeT={p.scrimFadeT}
        fadeB={p.scrimFadeB}
        op={p.scrimOp * vida}
      />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <GlowDefs id="ucac-glow" std={3} />
          <clipPath id="ucacClip">
            <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
          </clipPath>
          <radialGradient id="ucacClarao">
            <stop offset="0%" stopColor="#FFF3D6" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#FFF3D6" stopOpacity={0} />
          </radialGradient>
        </defs>
        <LajeDefs id="ucac" />

        <g clipPath="url(#ucacClip)" opacity={vida}>
          <g transform={`translate(${p.offsetX + imp.shakeX} ${imp.shakeY})`}>
            <MaquinaVps
              g={g}
              fase={fechou ? "apagada" : "nascendo"}
              p={pLaje}
              pulso={1 + imp.pulse + ric}
              dy={dy}
              camara={0}
              modulo={false}
              chao={0}
              costura={fechou ? 0.25 : 0}
              corCostura={KIN.cyan}
              glow={GLOW}
            />
            {chao > 0.005 ? (
              <Chao x0={g.x0} x1={g.xf1} y={g.pes[0]!.y1 + 6 + dy} p={chao} />
            ) : null}

            {acesas > 0.02 ? (
              <>
                <Celulas x={celXd} y={celY} n={p.celulasN} acesas={acesas} cor={LAJE.cor} />
                <g transform={`translate(${celXe * 2} 0) scale(-1 1)`}>
                  <Celulas x={celXe} y={celY} n={p.celulasN} acesas={acesas} cor={LAJE.cor} />
                </g>
              </>
            ) : null}

            {desce > 0.01 && engole > 0.01 ? (
              <g opacity={engole} style={borrao > 0.01 ? { filter: `blur(${3.2 * borrao}px)` } : undefined}>
                <line x1={pulsoX} y1={pulsoY - 34 * borrao} x2={pulsoX} y2={pulsoY}
                      stroke={KIN.cyan} strokeWidth={PORTA_EXT.pulso.r * 1.6}
                      strokeOpacity={0.28 * borrao} strokeLinecap="round" />
                <circle cx={pulsoX} cy={pulsoY} r={PORTA_EXT.pulso.r * 2.6 * pulsoEsc} fill={KIN.cyan} opacity={0.16} />
                <circle cx={pulsoX} cy={pulsoY} r={PORTA_EXT.pulso.r * pulsoEsc} fill={KIN.cyan} filter={GLOW} />
              </g>
            ) : null}

            {claraoPouso > 0.01 ? (
              <ellipse cx={pulsoX} cy={g.y + dy} rx={g.w * 0.5} ry={g.h * 2.0}
                       fill="url(#ucacClarao)" opacity={claraoPouso} style={{ mixBlendMode: "screen" }} />
            ) : null}

            {tOnda > 0 && tOnda < 1 ? (
              <Onda x={g.centro.x} y={g.y + dy} r0={p.ondaR0} r1={p.ondaR1} t={tOnda} cor={KIN.cyan} />
            ) : null}

            {pTel > 0.005 && implode < 0.999 ? (
              <Telinha
                x={p.telinhaX}
                y={p.telinhaY}
                w={p.telinhaW}
                h={p.telinhaH}
                cursor={cursor * pTel}
                linhas={linhas}
                implosao={implode}
                p={pTel}
                op={pTel}
                glow={GLOW}
              />
            ) : null}

            {pontoOp > 0.01 ? (
              <PontoVivo x={p.telinhaX} y={p.telinhaY} r={p.pontoR} pulso={pontoPulso}
                         op={pontoOp} glow={GLOW} />
            ) : null}

            {claraoLaje > 0.01 ? (
              <ellipse cx={g.centro.x} cy={g.centro.y + dy} rx={g.w * 0.62} ry={g.h * 2.4}
                       fill="url(#ucacClarao)" opacity={claraoLaje} style={{ mixBlendMode: "screen" }} />
            ) : null}
            {claraoTel > 0.01 ? (
              <ellipse cx={p.telinhaX} cy={p.telinhaY} rx={p.telinhaW * 0.5} ry={p.telinhaH * 0.55}
                       fill="url(#ucacClarao)" opacity={claraoTel} style={{ mixBlendMode: "screen" }} />
            ) : null}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

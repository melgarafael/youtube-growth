import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import type { EstadoBaia } from "./chassiSoVendas";
import { CS, Chassi, Etiqueta, POSE_CANTO, mover, paraTela, swDaPose } from "./chassiSoVendas";
import { GlowDefs, KIN, OUT, SNAP, SUCK, clamp, useImpact } from "./fx";
import { Camara, Laje, LajeDefs, MORTO, poseLaje, pousaNaLaje } from "./lajeVps";
import { ScrimBox } from "./scrimBox";
import { Arreio, Berco, Moldura, Nucleo, Pista, TerminalDefs, moldGeo } from "./terminalCodex";

export const enquantoOCodexTrabalhaSchema = z.object({
  durF: z.number(),

  impactFrame: z.number(),
  transparent: z.boolean(),

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),

  painelOp: z.number(),

  painelH2: z.number(),

  zonaEX: z.number(),
  zonaEY: z.number(),
  zonaEW: z.number(),
  zonaEH: z.number(),

  scrimOp: z.number(),

  telaW0: z.number(),
  telaW1: z.number(),
  telaW2: z.number(),

  telaCy0: z.number(),
  telaCy2: z.number(),

  corpoCx: z.number(),
  corpoCy: z.number(),

  nBaias: z.number(),

  fSuga: z.number(),
  fCanteiro: z.number(),
  fChassi: z.number(),
  fBaia1: z.number(),
  fBaia23: z.number(),
  fBaiaResto: z.number(),

  fSaiDireita: z.number(),
  fadeOutF: z.number(),

  lajeSobe: z.number(),

  nLeds: z.number(),
  ledStagger: z.number(),

  rotulo: z.string(),
});

type Props = z.infer<typeof enquantoOCodexTrabalhaSchema>;

export const enquantoOCodexTrabalhaDefaults: Props = {
  durF: 210,
  impactFrame: 173,
  transparent: true,
  zonaX: 1600,
  zonaY: 16,
  zonaW: 300,
  zonaH: 314,
  painelOp: 0.94,
  painelH2: 190,
  zonaEX: 0,
  zonaEY: 0,
  zonaEW: 500,
  zonaEH: 314,
  scrimOp: 0.92,
  telaW0: 236,
  telaW1: 212,
  telaW2: 190,
  telaCy0: 150,
  telaCy2: 115,
  corpoCx: 254,
  corpoCy: 171,
  nBaias: 6,
  fSuga: 24,
  fCanteiro: 63,
  fChassi: 104,
  fBaia1: 134,
  fBaia23: 143,
  fBaiaResto: 152,
  fSaiDireita: 188,
  fadeOutF: 12,
  lajeSobe: 40,
  nLeds: 4,
  ledStagger: 3,
  rotulo: "",
};

const GLIFO_BAIA = ["card", "whatsapp", "anel", "gradedias", "bloco", "peneira"];
const N_PISTAS = 3;

export const MotionEnquantoOCodexTrabalha: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, p.impactFrame, { shake: 3.0, pulse: 0.13 });

  const painelIn = interpolate(frame, [0, 4], [0.4, 1], { ...clamp, easing: SNAP });
  const saiD = interpolate(frame, [p.fSaiDireita, p.fSaiDireita + p.fadeOutF], [1, 0], clamp);
  const vidaD = painelIn * saiD;

  const passo1 = interpolate(frame, [p.fSuga, p.fSuga + 9], [0, 1], { ...clamp, easing: SUCK });
  const passo2 = interpolate(frame, [p.fSuga + 11, p.fSuga + 21], [0, 1], { ...clamp, easing: SUCK });
  const telaW = p.telaW0 + (p.telaW1 - p.telaW0) * passo1 + (p.telaW2 - p.telaW1) * passo2;
  const telaCy1 = (p.telaCy0 + p.telaCy2) / 2;
  const telaCy = p.telaCy0 + (telaCy1 - p.telaCy0) * passo1 + (p.telaCy2 - telaCy1) * passo2;

  const desce = interpolate(frame, [0, 8], [-22, 0], { ...clamp, easing: SUCK });
  const telaP = interpolate(frame, [0, 7], [0.35, 1], { ...clamp, easing: SNAP });
  const gTela = moldGeo(p.zonaX + p.zonaW / 2, telaCy + desce, telaW);

  const painelH = p.zonaH + (p.painelH2 - p.zonaH) * passo2;

  const colapso = interpolate(frame, [p.fSuga, p.fSuga + 20], [1, 0], { ...clamp, easing: SUCK });
  const celulas = interpolate(frame, [p.fSuga + 12, p.fSuga + 24], [0, 1], clamp);

  const trabalhando = frame >= p.fSuga;
  const giro = (frame / 60) * 0.7;

  const scrimIn = interpolate(frame, [p.fCanteiro, p.fCanteiro + 5], [0, 1], clamp);
  const sulco = interpolate(frame, [p.fCanteiro + 2, p.fCanteiro + 14], [0, 1], { ...clamp, easing: SNAP });

  const gLaje = poseLaje("u5-02");
  const pousa = pousaNaLaje(gLaje, 0.5);

  const abreIlha = interpolate(frame, [p.fChassi + 2, p.fChassi + 20], [0, 1], { ...clamp, easing: OUT });
  const mix = (a: number, b: number) => a + (b - a) * abreIlha;
  const sx = mix(gLaje.x0 - 40, p.zonaEX);
  const sy = mix(gLaje.y - 36, p.zonaEY);
  const swid = mix(gLaje.xf1 - gLaje.x0 + 78, p.zonaEW);
  const shei = mix(p.zonaEH - (gLaje.y - 36), p.zonaEH);
  const fL = mix(30, 0);
  const fR = mix(34, 54);
  const fT = mix(26, 0);

  const scrimA = p.scrimOp * scrimIn * (0.58 + 0.42 * abreIlha);

  const pose = mover(POSE_CANTO, p.corpoCx, p.corpoCy);
  const n = Math.max(1, Math.round(p.nBaias));
  const sw = swDaPose(pose) * pose.escala;

  const crava = interpolate(frame, [p.fChassi, p.fChassi + 14], [0, 1], { ...clamp, easing: SNAP });
  const busOn = interpolate(frame, [p.fChassi, p.fChassi + 10], [0, 1], { ...clamp, easing: SUCK });
  const nasce = interpolate(frame, [p.fChassi + 3, p.fChassi + 15], [0, 1], { ...clamp, easing: SNAP });
  const trilhoOn = interpolate(frame, [p.fChassi + 1, p.fChassi + 11], [0, 1], clamp);
  const chassiDy = (1 - crava) * 74;
  const pulsoBus = interpolate(frame, [p.fChassi + 6, p.fChassi + 30], [0, 1], clamp);

  const nasceBaia = (i: number): number => {
    const f0 = i === 0 ? p.fBaia1 : i <= 2 ? p.fBaia23 + (i - 1) * 2 : p.fBaiaResto + (i - 3) * 2;
    return interpolate(frame, [f0, f0 + 9], [0, 1], { ...clamp, easing: SUCK });
  };
  const acende = Array.from({ length: n }, (_, i) => nasceBaia(i));
  const estados: EstadoBaia[] = acende.map((a) => (a > 0.02 ? "acesa" : "vazia"));
  const paredes = interpolate(frame, [p.fBaia1, p.fBaiaResto + 10], [0, 1], { ...clamp, easing: SNAP });

  const respiroUnico = interpolate(
    frame,
    [p.fBaiaResto + 4, p.fBaiaResto + 10, p.fBaiaResto + 18],
    [0, 0.035, 0],
    clamp,
  );

  const sobe = interpolate(frame, [p.impactFrame - 15, p.impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const lajeDy = (1 - sobe) * p.lajeSobe;
  const lajeP = interpolate(frame, [p.impactFrame - 15, p.impactFrame - 3], [0, 1], { ...clamp, easing: SUCK });
  const camaraP = interpolate(frame, [p.impactFrame - 8, p.impactFrame + 6], [0, 1], { ...clamp, easing: SUCK });

  const d = frame - p.impactFrame;
  const ric = d > 0 ? Math.exp(-d / 7) * Math.sin(d * 0.85) * 3.4 : 0;
  const assenta = interpolate(d, [0, 6], [0, 3], { ...clamp, easing: SNAP });
  const costura = interpolate(frame, [p.impactFrame, p.impactFrame + 10], [0.15, 1], clamp);

  const nLeds = Math.max(0, Math.round(p.nLeds));
  const flashLocal = imp.flash * 0.9;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={sx}
        y={sy}
        w={swid}
        h={shei}
        fadeL={fL}
        fadeR={fR}
        fadeT={fT}
        fadeB={30}
        op={scrimA}
      />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <GlowDefs id="ectGlow" std={3.2} />
          <clipPath id="ectIlhaE">
            <rect x={p.zonaEX} y={p.zonaEY} width={p.zonaEW} height={p.zonaEH} />
          </clipPath>
          <radialGradient id="ectFlash">
            <stop offset="0%" stopColor="#FFF3D6" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#FFF3D6" stopOpacity={0} />
          </radialGradient>
        </defs>
        <TerminalDefs />
        <LajeDefs id="ectLaje" />

        {vidaD > 0.005 ? (
          <g opacity={vidaD}>
            <Berco
              x={p.zonaX}
              y={p.zonaY}
              w={p.zonaW}
              h={painelH}
              p={1}
              op={p.painelOp}
              r={12}
            />
            <Moldura
              x={gTela.x}
              y={gTela.y}
              w={gTela.w}
              estado="trabalha"
              p={telaP}
              celulas={celulas}
            >
              <Nucleo
                x={gTela.x}
                y={gTela.y}
                d={gTela.w * 0.42}
                estado={trabalhando ? "trabalha" : "respira"}
                giro={giro}
                cor={KIN.gold}
                halo={KIN.cyan}
              />
            </Moldura>
            {colapso > 0.02 ? (
              <>
                <Arreio g={gTela} p={1} op={colapso} />
                {Array.from({ length: N_PISTAS }, (_, i) => {
                  const t = ((frame * (0.9 + i * 0.28) + i * 17) % 70) / 70;
                  const x = p.zonaX + 74 + i * 76;
                  return (
                    <Pista
                      key={i}
                      x={x}
                      y0={gTela.y1 + 34}
                      y1={gTela.y1 + 34 + 62 * colapso}
                      cabeca={t}
                      consumo={t}
                      op={colapso}
                      borrao={i === 2 ? 0.8 : 0}
                    />
                  );
                })}
              </>
            ) : null}
          </g>
        ) : null}

        {scrimIn > 0.005 ? (
          <g clipPath="url(#ectIlhaE)">
            {sulco > 0.02 ? (
              <path
                d={gLaje.d}
                fill="none"
                stroke={MORTO}
                strokeWidth={2.4}
                strokeDasharray="9 7"
                strokeLinejoin="round"
                pathLength={1000}
                strokeDashoffset={sulco < 0.999 ? 1000 * (1 - sulco) : undefined}
                opacity={0.68 * (1 - 0.45 * sobe)}
              />
            ) : null}

            <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
              {lajeP > 0.01 ? (
                <g transform={`translate(0 ${lajeDy})`}>
                  <Camara
                    x={pousa.x}
                    y={gLaje.y}
                    w={gLaje.w * 0.78}
                    h={104}
                    p={camaraP}
                    cor={KIN.gold}
                    op={0.72}
                    sw={2}
                  />
                  <Laje
                    g={gLaje}
                    p={lajeP}
                    costura={costura}
                    grade={0.35 * lajeP}
                    cor={KIN.gold}
                    sw={3}
                  />
                  {Array.from({ length: nLeds }, (_, i) => {
                    const a = interpolate(
                      frame,
                      [p.impactFrame + i * p.ledStagger, p.impactFrame + i * p.ledStagger + 7],
                      [0, 1],
                      { ...clamp, easing: SNAP },
                    );
                    if (a <= 0.02) return null;
                    const fx = (i + 0.5) / nLeds;
                    return (
                      <g key={i}>
                        <circle
                          cx={gLaje.xf0 + (gLaje.xf1 - gLaje.xf0) * fx}
                          cy={gLaje.yf}
                          r={11 * a}
                          fill={KIN.green}
                          opacity={0.2 * a}
                        />
                        <circle
                          cx={gLaje.xf0 + (gLaje.xf1 - gLaje.xf0) * fx}
                          cy={gLaje.yf}
                          r={4.6}
                          fill={KIN.green}
                          opacity={a}
                          filter="url(#ectGlow)"
                        />
                      </g>
                    );
                  })}
                </g>
              ) : null}

              {crava > 0.005 ? (
                <g transform={`translate(0 ${chassiDy + assenta + ric})`}>
                  <Chassi
                    pose={pose}
                    estados={estados}
                    acende={acende}
                    glifos={GLIFO_BAIA}
                    nasce={nasce}
                    paredes={paredes}
                    trilhoOn={trilhoOn}
                    busOn={busOn}
                    pulsos={pulsoBus > 0.01 && pulsoBus < 0.99 ? [pulsoBus] : []}
                    pulse={imp.pulse + respiroUnico}
                    glowId="ectGlow"
                  />
                </g>
              ) : null}

              {flashLocal > 0.01 ? (
                <ellipse
                  cx={pousa.x}
                  cy={gLaje.y}
                  rx={p.zonaEW * 0.62}
                  ry={p.zonaEH * 0.62}
                  fill="url(#ectFlash)"
                  opacity={flashLocal}
                />
              ) : null}
            </g>
            <Etiqueta texto={p.rotulo} x={p.corpoCx} y={p.zonaEY + 300} cor={KIN.gold} corpo={30} />
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

export function verificarEnquantoOCodexTrabalha(pr: Props = enquantoOCodexTrabalhaDefaults): string[] {
  const e: string[] = [];
  const pose = mover(POSE_CANTO, pr.corpoCx, pr.corpoCy);
  const c1 = paraTela(pose, { x: 0, y: 0 });
  const c2 = paraTela(pose, { x: CS.w, y: CS.h });
  const x0 = Math.min(c1.x, c2.x), x1 = Math.max(c1.x, c2.x);
  const y0 = Math.min(c1.y, c2.y), y1 = Math.max(c1.y, c2.y);
  if (x0 < pr.zonaEX || x1 > pr.zonaEX + pr.zonaEW) e.push(`chassi ${x0.toFixed(0)}→${x1.toFixed(0)} fora de E3`);
  if (y0 < pr.zonaEY || y1 > pr.zonaEY + pr.zonaEH) e.push(`chassi y ${y0.toFixed(0)}→${y1.toFixed(0)} fora de E3`);
  const g = moldGeo(pr.zonaX + pr.zonaW / 2, pr.telaCy2, pr.telaW0);
  if (g.x0 < pr.zonaX || g.x1 > pr.zonaX + pr.zonaW) e.push(`telinha ${g.x0}→${g.x1} fora de D1`);
  if (pr.impactFrame >= pr.durF) e.push("impactFrame fora da cena");
  if (pr.fSaiDireita + pr.fadeOutF > pr.durF) e.push("a ilha direita não termina antes de durF");
  return e;
}

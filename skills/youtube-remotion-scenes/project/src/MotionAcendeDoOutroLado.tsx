import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { GlowDefs, KIN, OUT, SNAP, SUCK, clamp, useImpact } from "./fx";
import { Glifo } from "./glifosV2";
import { LAJE, LajeDefs, MaquinaVps, Onda, flutua, poseLaje } from "./lajeVps";
import { Feixe, PORTA, Porta, portaNaLaje } from "./portaDaVps";
import { ScrimBox } from "./scrimBox";

export const acendeDoOutroLadoSchema = z.object({
  durF: z.number(),

  impactFrame: z.number(),
  transparent: z.boolean(),

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),

  scrimOp: z.number(),
  scrimFadeR: z.number(),
  scrimFadeB: z.number(),
  fadeInF: z.number(),
  fadeOutF: z.number(),

  fChaveF: z.number(),
  fCascataF: z.number(),
  fAbre: z.number(),
  fAbreF: z.number(),
  fFeixe: z.number(),
  fFeixeF: z.number(),
  fAcende: z.number(),
  fSweepF: z.number(),
  fOndaF: z.number(),
  fViaDupla: z.number(),

  portaH: z.number(),
  portaFx: z.number(),
  abertura: z.number(),
  giroChave: z.number(),

  feixeX0: z.number(),
  feixeY0: z.number(),
  feixeX1: z.number(),

  pulsoPeriodo: z.number(),

  ondaR0: z.number(),
  ondaR1: z.number(),
});

type Props = z.infer<typeof acendeDoOutroLadoSchema>;

export const acendeDoOutroLadoDefaults: Props = {
  durF: 120,
  impactFrame: 12,
  transparent: true,
  zonaX: 0,
  zonaY: 0,
  zonaW: 540,
  zonaH: 290,
  scrimOp: 0.92,
  scrimFadeR: 64,
  scrimFadeB: 46,
  fadeInF: 5,
  fadeOutF: 12,
  fChaveF: 12,
  fCascataF: 12,
  fAbre: 13,
  fAbreF: 8,
  fFeixe: 28,
  fFeixeF: 12,
  fAcende: 44,
  fSweepF: 14,
  fOndaF: 32,
  fViaDupla: 67,
  portaH: 56,
  portaFx: 0.5,
  abertura: 0.55,
  giroChave: -95,
  feixeX0: 0,
  feixeY0: 265,
  feixeX1: 418,
  pulsoPeriodo: 30,
  ondaR0: 26,
  ondaR1: 74,
};

const GLOW = "url(#adol-glow)";

export const MotionAcendeDoOutroLado: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, p.impactFrame, { shake: 3, pulse: 0.14, flashDur: 7 });

  const entra = interpolate(frame, [0, p.fadeInF], [0, 1], clamp);
  const sai = interpolate(frame, [p.durF - p.fadeOutF, p.durF - 2], [1, 0], { ...clamp, easing: OUT });
  const vida = entra * sai;
  if (vida <= 0.004) return null;

  const g = poseLaje("u5-08");
  const pn = portaNaLaje(g, p.portaH, p.portaFx);

  const lock = {
    x: pn.x - PORTA.w / 2 + PORTA.w * PORTA.macaneta.fx,
    y: pn.y - p.portaH + p.portaH * PORTA.macaneta.fy,
  };

  const vivo = interpolate(frame, [p.fAcende, p.fAcende + 12], [0, 1], clamp);
  const dy = vivo * flutua(frame);
  const respiro = 1 + vivo * 0.012 * Math.sin((frame / fps) * 0.6 * Math.PI * 2);
  const acesa = frame >= p.fAcende;
  const costura = interpolate(frame, [p.fAcende, p.fAcende + p.fSweepF], [0.25, 1], { ...clamp, easing: OUT });
  const tPonto = acesa ? 0.5 + 0.5 * Math.sin((frame - p.fAcende) * 0.32) : 0;
  const transfMaq =
    `translate(0 ${dy.toFixed(2)}) translate(${g.centro.x} ${g.centro.y}) ` +
    `scale(${respiro.toFixed(4)}) translate(${-g.centro.x} ${-g.centro.y})`;

  const sweep = interpolate(frame, [p.fAcende, p.fAcende + p.fSweepF], [0, 1], { ...clamp, easing: OUT });
  const xSweep = g.xf1 - (g.xf1 - g.xf0) * sweep;

  const desce = interpolate(frame, [p.impactFrame - p.fChaveF, p.impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const chaveDy = -46 * (1 - desce);
  const giro = p.giroChave * interpolate(frame, [p.impactFrame, p.impactFrame + 8], [0, 1], { ...clamp, easing: SNAP });

  const pontos = PORTA.pontos * interpolate(frame, [p.impactFrame, p.impactFrame + p.fCascataF], [0, 1], clamp);
  const dAbre = frame - p.fAbre;
  const ric = dAbre > 0 ? Math.exp(-dAbre / 5) * Math.sin(dAbre * 0.9) * 0.055 : 0;
  const abre = Math.max(0, p.abertura * interpolate(frame, [p.fAbre, p.fAbre + p.fAbreF], [0, 1], { ...clamp, easing: SNAP }) + ric);

  const feixe = interpolate(frame, [p.fFeixe, p.fFeixe + p.fFeixeF], [0, 1], { ...clamp, easing: OUT });
  const feixeY1 = g.yf + dy;
  const rastro = feixe > 0.01 && feixe < 0.999 ? 1 - feixe : 0;
  const corre = (f0: number, dir: 1 | -1) =>
    frame < f0 ? null : dir === 1
      ? ((frame - f0) % p.pulsoPeriodo) / p.pulsoPeriodo
      : 1 - ((frame - f0) % p.pulsoPeriodo) / p.pulsoPeriodo;
  const pulsos = [corre(p.fAcende, 1), corre(p.fViaDupla, -1)].filter((v): v is number => v !== null);

  const clarao = interpolate(frame, [p.impactFrame - 2, p.impactFrame, p.impactFrame + 6], [0, 0.7, 0], clamp);
  const tOnda = interpolate(frame, [p.fAcende, p.fAcende + p.fOndaF], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={p.zonaX}
        y={p.zonaY}
        w={p.zonaW}
        h={p.zonaH}
        fadeL={0}
        fadeR={p.scrimFadeR}
        fadeT={0}
        fadeB={p.scrimFadeB}
        op={p.scrimOp * vida}
      />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <GlowDefs id="adol-glow" std={3} />
          <clipPath id="adolClip">
            <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
          </clipPath>
          <radialGradient id="adolClarao">
            <stop offset="0%" stopColor="#FFF3D6" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#FFF3D6" stopOpacity={0} />
          </radialGradient>
        </defs>
        <LajeDefs id="adol" />

        <g clipPath="url(#adolClip)" opacity={vida}>
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
            <g transform={transfMaq}>
              <MaquinaVps
                g={g}
                fase={acesa ? "acesa" : "apagada"}
                p={1}
                camara={0}
                modulo
                chao={0}
                costura={costura}
                corCostura={KIN.cyan}
                tPonto={tPonto}
                glow={GLOW}
              />

              {sweep > 0.005 ? (
                <g>
                  <line x1={g.xf1} y1={g.yf} x2={xSweep} y2={g.yf} stroke={LAJE.corNoAr}
                        strokeWidth={LAJE.sw * 2.2} strokeOpacity={0.22} strokeLinecap="round" />
                  <line x1={g.xf1} y1={g.yf} x2={xSweep} y2={g.yf} stroke={LAJE.corNoAr}
                        strokeWidth={Math.max(2, LAJE.sw * 0.7)} strokeLinecap="round" />
                </g>
              ) : null}

              <Porta
                x={pn.x}
                y={pn.y}
                h={p.portaH}
                abertura={abre}
                pontosAcesos={pontos}
                chave={{ op: frame >= p.impactFrame ? 1 : 0, giro }}
                pulso={1 + imp.pulse}
                glow={GLOW}
              />
              {frame < p.impactFrame && desce > 0.01 ? (
                <g opacity={Math.min(1, desce * 1.6)} transform={`translate(${lock.x} ${lock.y + chaveDy})`}>
                  <Glifo nome={PORTA.glifos.senha} cor={PORTA.cor} tam={p.portaH * 0.4} peso={2} filtro={GLOW} />
                </g>
              ) : null}
            </g>

            {tOnda > 0 && tOnda < 1 ? (
              <Onda x={g.centro.x} y={g.centro.y + dy} r0={p.ondaR0} r1={p.ondaR1} t={tOnda} cor={LAJE.corNoAr} />
            ) : null}

            {feixe > 0.005 ? (
              <Feixe
                x1={p.feixeX0}
                y1={p.feixeY0}
                x2={p.feixeX1}
                y2={feixeY1}
                p={feixe}
                rastro={rastro}
                pulsos={pulsos}
                sw={2.4}
                glow={GLOW}
              />
            ) : null}

            {clarao > 0.01 ? (
              <ellipse
                cx={lock.x}
                cy={lock.y}
                rx={p.portaH * 1.6}
                ry={p.portaH * 0.55}
                fill="url(#adolClarao)"
                opacity={clarao}
                style={{ mixBlendMode: "screen" }}
              />
            ) : null}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

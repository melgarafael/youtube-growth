import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, clamp, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import type { EstadoBaia } from "./chassiSoVendas";
import { CS, Chassi, Etiqueta, baiasEm, emZona, respiro, swDaPose, transf } from "./chassiSoVendas";
import { Paquimetro } from "./gabaritoEsperado";
import { Laje, LajeDefs, Onda, flutua, lajeGeo } from "./lajeVps";
import { Nucleo, TC, TerminalDefs } from "./terminalCodex";

const F_ARO = 12;
const F_NUC = 50;
const F_GIRO = 83;
const F_EDGE = 95;
const F_TRAVA = 147;
const F_SOBE = 188;
const F_ACENDE = 204;
const F_LAJE = 249;
const F_POUSO = 268;
const F_PICO = 277;
const F_PONTO = 298;
const F_TOQUE = 320;

const BERCO = { x: 74, y: 86, w: 240, h: 260 };
const ARO = { cx: 352, cy: 216, r: 86 };
const LENTE_H = 100;
const BARRA_X = 274;
const BARRAS = [88, 136, 56, 160, 100, 32];
const LAJE_Y = 372;
const LAJE_W = 270;
const DESCIDA = 42.5;
const PONTO = { x: 54, y: 342 };
const GLIFOS = ["card", "whatsapp", "gradedias", "onda", "livro", ""];

export const tresCoisasQueVoceLevaSchema = z.object({
  durF: z.number().default(329),

  impactFrame: z.number().default(F_ARO),

  picoFrame: z.number().default(F_PICO),
  transparent: z.boolean().default(true),
  zonaX: z.number().default(0),
  zonaY: z.number().default(60),
  zonaW: z.number().default(540),
  zonaH: z.number().default(440),
  scrimOp: z.number().default(0.88),
  fadeInF: z.number().default(4),
  fadeOutF: z.number().default(6),

  fase: z.string().default("chega"),

  rotulo: z.string().default(""),
});
export type TresCoisasQueVoceLevaProps = z.infer<typeof tresCoisasQueVoceLevaSchema>;
export const tresCoisasQueVoceLevaDefaults: TresCoisasQueVoceLevaProps =
  tresCoisasQueVoceLevaSchema.parse({});

const c01 = (v: number) => Math.max(0, Math.min(1, v));

export const MotionTresCoisasQueVoceLeva: React.FC<TresCoisasQueVoceLevaProps> = ({
  durF,
  impactFrame,
  picoFrame,
  transparent,
  zonaX,
  zonaY,
  zonaW,
  zonaH,
  scrimOp,
  fadeInF,
  fadeOutF,
  rotulo,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, Math.max(1, fadeInF)], [0, 1], clamp);
  const fadeOut = interpolate(frame, [durF - fadeOutF - 1, durF - 1], [1, 0], clamp);
  const fade = fadeIn * fadeOut;

  const impAro = useImpact(frame, fps, impactFrame, { shake: 1.6, pulse: 0.06, flashDur: 6 });
  const impPico = useImpact(frame, fps, picoFrame, { shake: 3, pulse: 0.12 });
  const shakeX = impAro.shakeX * 0.5 + impPico.shakeX;
  const shakeY = impAro.shakeY * 0.5 + impPico.shakeY;
  const pulse = impAro.pulse * 0.4 + impPico.pulse;

  const entra = interpolate(frame, [0, impactFrame], [60, 0], { ...clamp, easing: SUCK });
  const descida = interpolate(frame, [F_POUSO - 12, F_POUSO], [0, DESCIDA], { ...clamp, easing: SUCK });

  const boia = flutua(frame) * (2 / 3) * interpolate(frame, [F_PICO, F_PICO + 15], [0, 1], clamp);
  const dyCorpo = entra + descida + boia;

  const poseBase = emZona(BERCO, 0, 6);
  const pose = { ...poseBase, cy: poseBase.cy + dyCorpo };
  const sw = swDaPose(pose);
  const baias = baiasEm(6);

  const acende = baias.map((_, i) =>
    i === 5 ? 0 : interpolate(frame, [F_ACENDE + i * 5, F_ACENDE + i * 5 + 10], [0, 1], { ...clamp, easing: SUCK }),
  );
  const estados: EstadoBaia[] = baias.map((_, i) =>
    i < 5 && frame >= F_ACENDE + i * 5 ? "acesa" : "vazia",
  );
  const pulsos = frame > 30 ? [((frame - 30) % 66) / 66] : [];

  const b5 = baias[5]!;
  const piscaLento = frame < F_ACENDE ? 0 : 0.44 + 0.26 * Math.sin((2 * Math.PI * 0.75 * (frame - F_ACENDE)) / fps);
  const piscaForte = interpolate(frame - F_TOQUE, [0, 3, 12], [0, 0.75, 0], clamp);
  const opB5 = c01(piscaLento + piscaForte);
  const respCorpo = respiro(frame, fps, 0.02, true) * (1 + pulse);

  const aroDesce = interpolate(frame, [impactFrame - 8, impactFrame], [0, 1], { ...clamp, easing: SNAP });
  const aroEntra = interpolate(frame, [impactFrame - 8, impactFrame - 2], [0, 1], clamp);
  const aroCyEntra = interpolate(aroDesce, [0, 1], [-40, 0]);
  const giro = interpolate(frame, [F_NUC, F_GIRO], [0, 1.05], { ...clamp, easing: OUT });
  const virar = interpolate(frame, [F_GIRO, F_EDGE], [0, 1], { ...clamp, easing: SUCK });
  const abre = interpolate(frame, [F_EDGE, F_EDGE + 15], [0, 1], { ...clamp, easing: SNAP });
  const travaSpring = spring({ frame: frame - F_TRAVA, fps, config: { damping: 9, mass: 0.4, stiffness: 220 } });
  const trava3px = frame < F_TRAVA ? 0 : interpolate(travaSpring, [0, 0.5, 1], [0, -3, 0], clamp);
  const sobeDy = interpolate(frame, [F_SOBE, F_SOBE + 12], [0, -52], { ...clamp, easing: SUCK });
  const sobeOp = interpolate(frame, [F_SOBE, F_SOBE + 10], [1, 0], clamp);
  const blurSobe = interpolate(frame, [F_SOBE, F_SOBE + 5, F_SOBE + 12], [0, 7, 0], clamp);
  const instrOp = c01(aroDesce) * aroEntra * sobeOp;

  const rx = ARO.r * Math.cos((virar * Math.PI) / 2);
  const lenteX0 = ARO.cx - ARO.r * abre;
  const lenteX1 = ARO.cx + ARO.r * abre;
  const lenteH = LENTE_H;
  const lenteD =
    `M${lenteX0} ${ARO.cy} Q${ARO.cx} ${ARO.cy - lenteH} ${lenteX1} ${ARO.cy} ` +
    `Q${ARO.cx} ${ARO.cy + lenteH} ${lenteX0} ${ARO.cy} Z`;

  const nucNasce = interpolate(frame, [F_NUC, F_NUC + 12], [0, 1], { ...clamp, easing: SNAP });
  const nucPulso = 1 + interpolate(
    spring({ frame: frame - (F_NUC + 14), fps, config: { damping: 10, mass: 0.4, stiffness: 200 } }),
    [0, 0.45, 1], [0, 0.22, 0], clamp,
  );
  const engole = interpolate(frame, [F_GIRO, F_EDGE], [1, 0.12], { ...clamp, easing: SUCK });
  const nucOp = nucNasce * interpolate(frame, [F_GIRO + 4, F_EDGE], [1, 0], clamp);

  const alturaBarra = (CS.faixa.y1 - CS.faixa.y0 - CS.faixa.gap * 5) / 6 * pose.escala * 0.58;
  const barraY = (i: number) => pose.cy + (baias[i]!.y + baias[i]!.h / 2 - CS.h / 2) * pose.escala;
  const verde = interpolate(frame, [F_TRAVA, F_TRAVA + 6], [0, 1], clamp);

  const lajeSobe = interpolate(frame, [F_LAJE, F_LAJE + 13], [70, 0], { ...clamp, easing: SUCK });
  const lajeP = interpolate(frame, [F_LAJE, F_LAJE + 11], [0, 1], clamp);
  const lajeG = lajeGeo(poseBase.cx, LAJE_Y + lajeSobe + boia, LAJE_W);
  const grade = interpolate(frame, [F_POUSO, F_POUSO + 12], [0, 1], clamp);
  const costura = frame < F_POUSO ? 0 : 0.7 + 0.3 * Math.sin((2 * Math.PI * 0.8 * (frame - F_POUSO)) / fps);
  const onda1 = interpolate(frame, [F_POUSO, picoFrame], [0, 1], clamp);
  const onda2 = interpolate(frame, [picoFrame, picoFrame + 16], [0, 1], clamp);

  const pontoP = interpolate(
    spring({ frame: frame - F_PONTO, fps, config: { damping: 13, mass: 0.4, stiffness: 190 } }),
    [0, 1], [0, 1], clamp,
  );
  const b5x = pose.cx + (b5.x - CS.w / 2) * pose.escala;
  const b5y = pose.cy + (b5.y + b5.h / 2 - CS.h / 2) * pose.escala;
  const fioP = interpolate(frame, [F_PONTO + 4, F_TOQUE], [0, 1], { ...clamp, easing: SUCK });

  const scrimW = interpolate(frame, [F_SOBE + 8, F_SOBE + 26], [460, 372], { ...clamp, easing: OUT });
  const scrimH = interpolate(frame, [F_LAJE - 8, F_LAJE + 8], [330, 372], { ...clamp, easing: OUT });

  const flashGiro = interpolate(frame - F_EDGE, [0, 2, 7], [0, 0.5, 0], clamp) * fade;
  const flashPico = impPico.flash * fade;

  return (
    <AbsoluteFill style={transparent ? undefined : { background: KIN.bg }}>
      <ScrimBox
        x={zonaX + 24}
        y={zonaY + 16}
        w={scrimW}
        h={scrimH}
        fadeL={28}
        fadeR={52}
        fadeT={44}
        fadeB={52}
        op={scrimOp * fade}
      />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <GlowDefs id="csvGlow" std={3.2} />
          <filter id="tcvSobe" x="-40%" y="-60%" width="180%" height="220%">
            <feGaussianBlur stdDeviation={`0 ${blurSobe.toFixed(2)}`} />
          </filter>
        </defs>
        <TerminalDefs />
        <LajeDefs />

        <g transform={`translate(${shakeX.toFixed(2)} ${shakeY.toFixed(2)})`} opacity={fade}>
          {lajeP > 0.01 ? (
            <Laje g={lajeG} p={lajeP} estado="solida" costura={costura} grade={grade} sw={3} />
          ) : null}
          {onda1 > 0 && onda1 < 1 ? (
            <Onda x={lajeG.cx} y={lajeG.y} r0={8} r1={150} t={onda1} cor={KIN.green} sw={2.6} opMax={0.7} />
          ) : null}
          {onda2 > 0 && onda2 < 1 ? (
            <Onda x={lajeG.cx} y={lajeG.y} r0={20} r1={120} t={onda2} cor={KIN.gold} sw={2} opMax={0.4} />
          ) : null}

          <Chassi
            pose={pose}
            estados={estados}
            acende={acende}
            glifos={GLIFOS}
            nasce={1}
            paredes={1}
            trilhoOn={1}
            busOn={1}
            pulsos={pulsos}
            pulse={pulse}
            respiroOn
          />
          {opB5 > 0.01 ? (
            <g transform={transf(pose)}>
              <g transform={`translate(${CS.w / 2} ${CS.h / 2}) scale(${respCorpo}) translate(${-CS.w / 2} ${-CS.h / 2})`}>
                <rect
                  x={b5.x}
                  y={b5.y}
                  width={b5.w}
                  height={b5.h}
                  fill="none"
                  stroke={KIN.cyan}
                  strokeWidth={sw * 1.15}
                  strokeDasharray={`${sw * 2.6} ${sw * 2.2}`}
                  strokeLinejoin="round"
                  opacity={opB5}
                />
              </g>
            </g>
          ) : null}

          {instrOp > 0.01 ? (
            <g
              opacity={instrOp}
              filter={blurSobe > 0.05 ? "url(#tcvSobe)" : undefined}
              transform={`translate(${trava3px.toFixed(2)} ${(aroCyEntra + sobeDy).toFixed(2)})`}
            >
              {abre > 0.02
                ? BARRAS.map((L, i) => {
                    const w = L * abre;
                    const cor = i === 3 && verde > 0.1 ? KIN.green : KIN.cyan;
                    return (
                      <g key={i}>
                        <rect
                          x={BARRA_X}
                          y={barraY(i) - alturaBarra / 2}
                          width={w}
                          height={alturaBarra}
                          fill={cor}
                          opacity={i === 3 ? 0.10 + 0.16 * verde : 0.10}
                        />
                        <rect
                          x={BARRA_X}
                          y={barraY(i) - alturaBarra / 2}
                          width={w}
                          height={alturaBarra}
                          fill="none"
                          stroke={cor}
                          strokeWidth={2.2}
                          opacity={0.9}
                        />
                      </g>
                    );
                  })
                : null}

              {virar < 0.995 ? (
                <g opacity={1 - abre * 0.85}>
                  <ellipse
                    cx={ARO.cx}
                    cy={ARO.cy}
                    rx={Math.max(0.6, rx)}
                    ry={ARO.r}
                    fill="none"
                    stroke={KIN.cyan}
                    strokeWidth={2.8}
                    opacity={0.95}
                  />
                  {Array.from({ length: 24 }, (_, k) => {
                    const a = (k / 24) * Math.PI * 2 + giro;
                    const f0 = k % 6 === 0 ? 0.8 : 0.9;
                    return (
                      <line
                        key={k}
                        x1={ARO.cx + rx * f0 * Math.cos(a)}
                        y1={ARO.cy + ARO.r * f0 * Math.sin(a)}
                        x2={ARO.cx + rx * Math.cos(a)}
                        y2={ARO.cy + ARO.r * Math.sin(a)}
                        stroke={KIN.cyan}
                        strokeWidth={k % 6 === 0 ? 2.6 : 1.6}
                        opacity={k % 6 === 0 ? 0.95 : 0.55}
                      />
                    );
                  })}
                </g>
              ) : null}

              {abre > 0.02 ? (
                <path
                  d={lenteD}
                  fill={KIN.cyan}
                  fillOpacity={0.045}
                  stroke={KIN.cyan}
                  strokeWidth={2.6}
                  strokeOpacity={frame >= F_TRAVA ? 0.5 : 0.9}
                  strokeLinejoin="round"
                />
              ) : null}

              {nucOp > 0.01 ? (
                <g transform={`translate(${ARO.cx} ${ARO.cy}) scale(${(poseBase.escala * engole).toFixed(4)})`}>
                  <Nucleo
                    x={0}
                    y={0}
                    d={TC.nucleo.d}
                    estado="respira"
                    p={nucNasce}
                    giro={giro}
                    escala={nucPulso}
                    op={nucOp}
                  />
                </g>
              ) : null}
            </g>
          ) : null}

          <g opacity={interpolate(frame, [F_NUC + 10, F_GIRO], [1, 0], clamp)}>
            <Paquimetro
              id="tcv-paq"
              x={poseBase.cx}
              cy={poseBase.cy}
              desce={aroDesce}
              fecha={interpolate(frame, [impactFrame - 8, impactFrame], [0, 1], { ...clamp, easing: SNAP })}
              bocaPx={CS.w * pose.escala}
            />
          </g>

          {pontoP > 0.02 ? (
            <g opacity={pontoP}>
              <circle cx={PONTO.x} cy={PONTO.y} r={5 + 3 * pontoP} fill={KIN.cyan} filter="url(#csvGlow)" />
              <circle
                cx={PONTO.x}
                cy={PONTO.y}
                r={14 * pontoP}
                fill="none"
                stroke={KIN.cyan}
                strokeWidth={1.8}
                opacity={0.45}
              />
              {fioP > 0.01 ? (
                <line
                  x1={PONTO.x + 8}
                  y1={PONTO.y}
                  x2={PONTO.x + 8 + (b5x - PONTO.x - 8) * fioP}
                  y2={PONTO.y + (b5y - PONTO.y) * fioP}
                  stroke={KIN.cyan}
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  opacity={0.9}
                />
              ) : null}
            </g>
          ) : null}

          <Etiqueta texto={rotulo} x={poseBase.cx} y={462} cor={KIN.ink} corpo={30} op={fade} />
        </g>
      </svg>

      {frame >= picoFrame && frame < picoFrame + 26 ? (
        <div style={{ position: "absolute", left: poseBase.cx, top: LAJE_Y, width: 0, height: 0, opacity: fade }}>
          <Ricochet frame={frame} fps={fps} impactFrame={picoFrame} colors={[KIN.gold, KIN.green]} count={10} spread={20} />
        </div>
      ) : null}

      {flashGiro > 0.01 ? (
        <div
          style={{
            position: "absolute",
            left: ARO.cx - 100,
            top: ARO.cy - 80,
            width: 200,
            height: 160,
            background: `radial-gradient(50% 50% at 50% 50%, ${KIN.cyan}, transparent 65%)`,
            opacity: flashGiro,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      ) : null}
      {flashPico > 0.01 ? (
        <div
          style={{
            position: "absolute",
            left: poseBase.cx - 150,
            top: LAJE_Y - 120,
            width: 300,
            height: 240,
            background: `radial-gradient(50% 50% at 50% 50%, ${KIN.gold}, transparent 65%)`,
            opacity: flashPico,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

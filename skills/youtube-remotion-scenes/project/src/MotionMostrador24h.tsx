import React from "react";
import {
  AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, cobre, Flash, KIN, OUT, PISO, Ricochet, Scrim, useImpact } from "./fx";
import { Traco } from "./kitAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const mostrador24hSchema = z.object({
  durF: z.number().default(138),
  impactFrame: z.number().default(12),

  fase: z.enum(["volta1", "volta2"]).default("volta1"),

  voltas: z.number().default(2),

  voltaVira: z.number().default(96),

  fechaOLaco: z.boolean().default(false),
  mostradorCx: z.number().default(620),
  mostradorCy: z.number().default(545),
  mostradorR: z.number().default(340),
  tiques: z.number().default(24),
  varreduraSetor: z.boolean().default(true),
  rotuloMostrador: z.string().default("24 h"),
  rotuloEntraF: z.number().default(12),
  rotuloPx: z.number().default(76),
  contadorPx: z.number().default(40),
  contadorXY: z.array(z.number()).default([620, 930]),

  barraX0: z.number().default(1080),
  barraX1: z.number().default(1800),
  barraY: z.number().default(545),
  barraPctFinal: z.number().default(0.14),

  corMostrador: z.string().default(KIN.gold),
  corBarra: z.string().default(KIN.cyan),
  corCruza24: z.string().default(KIN.red),

  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top", "topRight", "bottomLeft"]).default("topRight"),

  caixa: z.array(z.number()).default([1520, 80, 1900, 600]),

  entraPorFade: z.boolean().default(false),

  rastroVolta1: z.boolean().default(false),

  batenteDobrado: z.boolean().default(false),
  faceTick: z.string().default("24"),
  diametroPx: z.number().default(330),
  centro: z.array(z.number()).default([1710, 330]),
  corPonteiro: z.string().default(KIN.gold),
  corRastro: z.string().default(KIN.cyan),
  corFace: z.string().default(KIN.ink),
  scrim: z.object({
    cx: z.number(),
    cy: z.number(),
    meiaCaixa: z.array(z.number()),
    raioPorCobre: z.boolean(),
    intensity: z.number(),
  }).optional(),

  fadeF: z.array(z.number()).default([1, 9, 127, 136]),
});
type Props = z.infer<typeof mostrador24hSchema>;

const rad = (deg: number) => (deg * Math.PI) / 180;

export const MotionMostrador24h: React.FC<Props> = ({
  durF, impactFrame, fase, voltas, voltaVira, fechaOLaco,
  mostradorCx, mostradorCy, mostradorR, tiques, varreduraSetor,
  rotuloMostrador, rotuloEntraF, rotuloPx, contadorPx, contadorXY,
  barraX0, barraX1, barraY, barraPctFinal,
  corMostrador, corBarra, corCruza24,
  transparent, caixa, entraPorFade, rastroVolta1, batenteDobrado,
  faceTick, diametroPx, centro, corPonteiro, corRastro, corFace, scrim, fadeF,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const v2 = fase === "volta2";

  const cx = v2 ? (centro[0] ?? 1710) : mostradorCx;
  const cy = v2 ? (centro[1] ?? 330) : mostradorCy;
  const R = v2 ? diametroPx / 2 : mostradorR;
  const k = R / 340;
  const pol = (deg: number, r: number) => ({
    x: cx + r * Math.sin(rad(deg)),
    y: cy - r * Math.cos(rad(deg)),
  });

  const f = fadeF.length === 4 ? fadeF : [1, 9, durF - 11, durF - 2];
  const op = interpolate(frame, f as number[], [0, 1, 1, 0], clamp);

  const nasce = spring({ frame: frame - 1, fps, config: { damping: 14, mass: 0.6, stiffness: 190 } });
  const entradaScale = entraPorFade ? 1 : interpolate(nasce, [0, 1], [0.94, 1], clamp);
  const entradaOp = interpolate(frame, [1, 9], [0, 1], clamp);

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: v2 ? 2.6 : 3.4, pulse: v2 ? 0.06 : 0.10,
  });

  const framesPorVolta = Math.max(8, voltaVira - rotuloEntraF);
  const grausPorFrame = 360 / framesPorVolta;

  const angBruto = v2
    ? 360 + (frame - impactFrame) * grausPorFrame
    : Math.max(0, frame - impactFrame) * grausPorFrame;
  const tetoAng = fechaOLaco ? 360 : voltas * 360;
  const ang = Math.min(angBruto, tetoAng);

  const acende = interpolate(frame - impactFrame, [-2, 0, 12], [0, 1, 0.38], clamp);
  const opTique = (v2 ? 0.5 : 0.45) + acende * 0.5;

  const frac = (ang % 360) / 360;
  const lapsFeitos = Math.floor(ang / 360);

  const fCruza = v2 ? impactFrame : voltaVira;
  const flare = interpolate(frame, [fCruza - 1, fCruza, fCruza + 3], [0, 1, 0], clamp);

  const dobra = batenteDobrado
    ? interpolate(
        spring({ frame: frame - impactFrame, fps, config: { damping: 11, mass: 0.7, stiffness: 150 } }),
        [0, 1], [0, 44], clamp)
    : 0;

  const banda = (v2 ? 11 : 20) * Math.max(0.8, k);
  const Rb = R - banda / 2 - 2;
  const circ = 2 * Math.PI * Rb;
  const tickIn = R - (v2 ? 14 : 24);
  const tickMaiorIn = R - (v2 ? 22 : 38);
  const batIn = R - 52 * k;
  const batOut = R + 20 * k;
  const bat0 = pol(0, batIn);
  const bat1 = pol(0, batOut);

  const marcas = Array.from({ length: Math.max(2, tiques) }, (_, i) => i)
    .filter((i) => i !== 0)
    .map((i) => {
      const a = (i * 360) / tiques;
      const maior = i % 6 === 0;
      const p0 = pol(a, maior ? tickMaiorIn : tickIn);
      const p1 = pol(a, R);

      const passou = ang % 360 >= a;
      return { i, a, p0, p1, maior, passou };
    });

  const trilha = v2 ? 44 : 76;
  const cunha = (a0: number, a1: number) => {
    const q0 = pol(a0, R);
    const q1 = pol(a1, R);
    return `M ${cx} ${cy} L ${q0.x} ${q0.y} A ${R} ${R} 0 0 1 ${q1.x} ${q1.y} Z`;
  };
  const trilhaEf = v2 ? trilha : Math.min(trilha, ang);
  const varrendo = varreduraSetor && (v2 || frame >= impactFrame);

  const cabeca = pol(ang, R);

  const ecos = [1, 2].map((n) => ({ p: pol(ang - n * grausPorFrame * 0.85, R), o: 0.16 / n }));

  const pct = interpolate(frame, [impactFrame, durF - 12], [0, barraPctFinal], clamp);
  const barraW = barraX1 - barraX0;
  const xKnob = barraX0 + barraW * pct;

  const telaH = Math.round(barraW * 0.5625);
  const telaY1 = barraY + 35;
  const telaY0 = telaY1 - telaH;

  const voltaAtual = Math.min(voltas, Math.floor(ang / 360) + 1);
  const tique = interpolate(
    spring({ frame: frame - voltaVira, fps, config: { damping: 9, mass: 0.5, stiffness: 260 } }),
    [0, 0.4, 1], [0, 0.28, 0], clamp);

  const scrimRx = scrim ? (scrim.raioPorCobre ? cobre(scrim.meiaCaixa[0] ?? 165, 1920) : 24) : 0;
  const scrimRy = scrim ? (scrim.raioPorCobre ? cobre(scrim.meiaCaixa[1] ?? 165, 1080) : 40) : 0;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, fontFamily: SANS }}>
      {transparent && scrim && (
        <Scrim cx={(scrim.cx / 1920) * 100} cy={(scrim.cy / 1080) * 100}
               rx={scrimRx} ry={scrimRy} intensity={scrim.intensity} />
      )}

      <AbsoluteFill style={{ opacity: op }}>
        <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080"
               style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <defs>
              <radialGradient id={`nucleo-${v2 ? "v2" : "v1"}`}>
                <stop offset="0%" stopColor={corMostrador} stopOpacity={0.9} />
                <stop offset="55%" stopColor={corMostrador} stopOpacity={0.28} />
                <stop offset="100%" stopColor={corMostrador} stopOpacity={0} />
              </radialGradient>
            </defs>
            <g opacity={entradaOp}
               transform={`translate(${cx} ${cy}) scale(${entradaScale * (1 + pulse)}) translate(${-cx} ${-cy})`}>

              {!v2 && (
                <g>
                  <rect x={barraX0} y={telaY0} width={barraW} height={telaH} rx={12}
                        fill="none" stroke={corBarra} strokeOpacity={0.26} strokeWidth={2.5} />
                  <path d={`M ${1440 - 34} ${(telaY0 + barraY) / 2 - 56} L ${1440 + 58} ${(telaY0 + barraY) / 2} L ${1440 - 34} ${(telaY0 + barraY) / 2 + 56} Z`}
                        fill={corBarra} fillOpacity={0.10}
                        stroke={corBarra} strokeOpacity={0.5} strokeWidth={5} strokeLinejoin="round" />
                  <Traco x1={barraX0} y1={barraY} x2={barraX1} y2={barraY}
                         w={10} cor={corBarra} opacity={0.26} linecap="round" />
                  <Traco x1={barraX0} y1={barraY} x2={xKnob} y2={barraY}
                         w={10} cor={corBarra} halo linecap="round" />
                  <circle cx={xKnob} cy={barraY} r={30} fill={corBarra} fillOpacity={0.18} />
                  <circle cx={xKnob} cy={barraY} r={15} fill={corBarra} />
                </g>
              )}

              {(rastroVolta1 || lapsFeitos >= 1) && (
                <circle cx={cx} cy={cy} r={Rb} fill="none"
                        stroke={corRastro} strokeWidth={banda}
                        opacity={rastroVolta1
                          ? interpolate(frame, [4, 14], [0, 0.24], clamp)
                          : interpolate(frame, [voltaVira - 2, voltaVira], [0, 0.24], clamp)} />
              )}

              <circle cx={cx} cy={cy} r={R} fill="none"
                      stroke={v2 ? corFace : corMostrador} strokeOpacity={0.28}
                      strokeWidth={3 * Math.max(0.7, k)} />
              {marcas.map((m) => (
                <line key={m.i} x1={m.p0.x} y1={m.p0.y} x2={m.p1.x} y2={m.p1.y}
                      stroke={v2 ? corFace : corMostrador}
                      strokeWidth={(m.maior ? 4 : 2.6) * Math.max(0.75, k)}
                      strokeLinecap="round"
                      opacity={opTique * (m.passou ? 1 : 0.62)} />
              ))}

              <circle cx={cx} cy={cy} r={Rb} fill="none"
                      stroke={corMostrador} strokeWidth={banda} strokeLinecap="butt"
                      opacity={0.34}
                      strokeDasharray={circ}
                      strokeDashoffset={circ * (1 - frac)}
                      transform={`rotate(-90 ${cx} ${cy})`} />

              {varrendo && (
                <>
                  <path d={cunha(ang - trilhaEf, ang)} fill={corMostrador} opacity={0.06} />
                  <path d={cunha(ang - trilhaEf * 0.24, ang)} fill={corMostrador} opacity={0.20} />
                </>
              )}

              {(v2 || frame >= impactFrame) && (
                <g>
                  {ecos.map((e, i) => (
                    <line key={i} x1={cx} y1={cy} x2={e.p.x} y2={e.p.y}
                          stroke={corPonteiro} strokeWidth={5 * Math.max(0.7, k)}
                          strokeLinecap="round" opacity={e.o} />
                  ))}
                  <line x1={cx} y1={cy} x2={cabeca.x} y2={cabeca.y}
                        stroke={corPonteiro} strokeWidth={14 * Math.max(0.7, k)}
                        strokeLinecap="round" opacity={0.18} />
                  <line x1={cx} y1={cy} x2={cabeca.x} y2={cabeca.y}
                        stroke={corPonteiro} strokeWidth={5 * Math.max(0.7, k)} strokeLinecap="round" />
                  <circle cx={cabeca.x} cy={cabeca.y} r={11 * Math.max(0.7, k)} fill={corPonteiro} />
                  <circle cx={cx} cy={cy} r={9 * Math.max(0.7, k)} fill={corPonteiro} />
                </g>
              )}

              {flash > 0.01 && (
                <circle cx={bat1.x} cy={bat1.y} r={70 * Math.max(0.7, k)}
                        fill={`url(#nucleo-${v2 ? "v2" : "v1"})`} opacity={flash * 1.6} />
              )}

              <g transform={`rotate(${dobra} ${bat0.x} ${bat0.y})`}>
                <line x1={bat0.x} y1={bat0.y} x2={bat1.x} y2={bat1.y}
                      stroke={corMostrador} strokeWidth={24 * Math.max(0.7, k)}
                      strokeLinecap="round" opacity={0.16} />
                <line x1={bat0.x} y1={bat0.y} x2={bat1.x} y2={bat1.y}
                      stroke={corMostrador} strokeWidth={9 * Math.max(0.7, k)} strokeLinecap="round" />
                <line x1={bat1.x - 30 * Math.max(0.7, k)} y1={bat1.y}
                      x2={bat1.x + 30 * Math.max(0.7, k)} y2={bat1.y}
                      stroke={corMostrador} strokeWidth={9 * Math.max(0.7, k)} strokeLinecap="round" />
                {flare > 0.01 && (
                  <>
                    <line x1={bat0.x} y1={bat0.y} x2={bat1.x} y2={bat1.y}
                          stroke={corCruza24} strokeWidth={15 * Math.max(0.7, k)}
                          strokeLinecap="round" opacity={flare} />
                    <line x1={bat1.x - 30 * Math.max(0.7, k)} y1={bat1.y}
                          x2={bat1.x + 30 * Math.max(0.7, k)} y2={bat1.y}
                          stroke={corCruza24} strokeWidth={15 * Math.max(0.7, k)}
                          strokeLinecap="round" opacity={flare} />
                  </>
                )}
              </g>
            </g>
          </svg>

          {!v2 && (
            <>
              <div style={{
                position: "absolute", left: 0, top: cy - R + 100, width: 1920,
                textAlign: "center", pointerEvents: "none",
                opacity: interpolate(frame, [rotuloEntraF - 1, rotuloEntraF], [0, 1], clamp),
                transform: `translateX(${cx - 960}px) scale(${interpolate(
                  spring({ frame: frame - rotuloEntraF, fps, config: { damping: 12, mass: 0.5, stiffness: 220 } }),
                  [0, 1], [1.4, 1], { ...clamp, easing: OUT })})`,
              }}>
                <span style={{
                  fontSize: rotuloPx, fontWeight: 800, color: corMostrador, letterSpacing: 1,
                  textShadow: "0 0 26px rgba(11,13,18,0.95), 0 0 10px rgba(11,13,18,1)",
                }}>{rotuloMostrador}</span>
              </div>

              <div style={{
                position: "absolute", left: 0, top: (contadorXY[1] ?? 930) - contadorPx * 0.72,
                width: 1920, textAlign: "center", pointerEvents: "none",
                transform: `translateX(${(contadorXY[0] ?? 620) - 960}px) scale(${1 + tique})`,
              }}>
                <span style={{
                  fontSize: contadorPx, fontWeight: 800, letterSpacing: 2,
                  color: flare > 0.05 ? corCruza24 : corMostrador,
                }}>{`×${voltaAtual}`}</span>
              </div>
            </>
          )}

          {v2 && faceTick && (
            <div style={{
              position: "absolute", left: 0, top: cy - R + 46, width: 1920,
              textAlign: "center", pointerEvents: "none",
              transform: `translateX(${cx - 960}px)`,
              opacity: interpolate(frame, [2, 10], [0, 1], clamp),
            }}>
              <span style={{

                fontSize: Math.max(PISO + 12, Math.round(diametroPx * 0.135)),
                fontWeight: 800, color: corFace, letterSpacing: 2,
                textShadow: "0 0 20px rgba(7,9,14,0.95)",
              }}>{faceTick}</span>
            </div>
          )}

          <div style={{ position: "absolute", left: bat1.x, top: bat1.y, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
                      colors={[corMostrador, v2 ? corRastro : corBarra]}
                      count={v2 ? 10 : 16} spread={v2 ? 70 : 150} />
          </div>
        </AbsoluteFill>

        {!transparent && (
          <Flash opacity={flash} color={corMostrador}
                 at={`${(cx / 1920) * 100}% ${(cy / 1080) * 100}%`} />
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const mostrador24hDefaults: Props = {
  durF: 138,
  impactFrame: 12,
  fase: "volta1",
  voltas: 2,
  voltaVira: 96,
  fechaOLaco: false,
  mostradorCx: 620,
  mostradorCy: 545,
  mostradorR: 340,
  tiques: 24,
  varreduraSetor: true,
  rotuloMostrador: "24 h",
  rotuloEntraF: 12,
  rotuloPx: 76,
  contadorPx: 40,
  contadorXY: [620, 930],
  barraX0: 1080,
  barraX1: 1800,
  barraY: 545,
  barraPctFinal: 0.14,
  corMostrador: KIN.gold,
  corBarra: KIN.cyan,
  corCruza24: KIN.red,
  transparent: false,
  anchor: "topRight",
  caixa: [1520, 80, 1900, 600],
  entraPorFade: false,
  rastroVolta1: false,
  batenteDobrado: false,
  faceTick: "24",
  diametroPx: 330,
  centro: [1710, 330],
  corPonteiro: KIN.gold,
  corRastro: KIN.cyan,
  corFace: KIN.ink,
  fadeF: [1, 9, 127, 136],
};

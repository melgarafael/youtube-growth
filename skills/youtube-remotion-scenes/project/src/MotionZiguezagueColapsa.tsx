import React from "react";
import {
  AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, Ricochet, Scrim, SNAP, SUCK, useImpact } from "./fx";
import { CONVERGENCIA, convergir, Traco, useEncontro, useFade } from "./kitAgenda";

const INTER = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const FOLGA = 60;
const DRAW0 = 12;
const VIBRA0 = 70;
const EASINGS = { SUCK, OUT, SNAP } as const;

export const ziguezagueColapsaSchema = z.object({
  durF: z.number().default(132),
  impactFrame: z.number().default(98),
  transparent: z.boolean().optional(),
  anchor: z.string().default("left"),

  caixa: z.array(z.number()).default([365, 450, 1120, 850]),
  fase: z.enum(["colapso", "estacoes"]).default("colapso"),

  trilhoX1: z.number().default(420),
  trilhoX2: z.number().default(1070),
  trilhoY: z.number().default(780),

  vertices: z.number().default(9),
  amplitude: z.number().default(190),
  passoX: z.number().default(81),
  framesPorPerna: z.number().default(8),
  curvaColapso: z.enum(["SUCK", "OUT", "SNAP"]).default("SUCK"),
  framesColapso: z.number().default(11),
  flashEncontro: z.boolean().default(true),

  entraPorFade: z.boolean().default(false),
  estacoes: z.array(z.object({
    x: z.number().default(0),
    rotulo: z.string().default(""),
    frame: z.number().default(0),
  })).default([
    { x: 420, rotulo: "TUTORIAL", frame: 12 },
    { x: 745, rotulo: "VPS", frame: 64 },
    { x: 1070, rotulo: "GOOGLE", frame: 104 },
  ]),
  viajanteFrameSai: z.number().default(16),
  viajanteFrameChega: z.number().default(104),
  rotuloPx: z.number().default(40),
  corViajante: z.string().default(KIN.cyan),

  cor: z.string().default(KIN.gold),
  corBase: z.string().default("rgba(42,51,64,0.25)"),
  scrim: z.number().default(0.58),
});

export const ziguezagueColapsaDefaults: z.infer<typeof ziguezagueColapsaSchema> = {
  durF: 132,
  impactFrame: 98,
  transparent: true,
  anchor: "left",
  caixa: [365, 450, 1120, 850],
  fase: "colapso",
  trilhoX1: 420,
  trilhoX2: 1070,
  trilhoY: 780,
  vertices: 9,
  amplitude: 190,
  passoX: 81,
  framesPorPerna: 8,
  curvaColapso: "SUCK",
  framesColapso: 11,
  flashEncontro: true,
  entraPorFade: false,
  estacoes: [
    { x: 420, rotulo: "TUTORIAL", frame: 12 },
    { x: 745, rotulo: "VPS", frame: 64 },
    { x: 1070, rotulo: "GOOGLE", frame: 104 },
  ],
  viajanteFrameSai: 16,
  viajanteFrameChega: 104,
  rotuloPx: 40,
  corViajante: KIN.cyan,
  cor: KIN.gold,
  corBase: "rgba(42,51,64,0.25)",
  scrim: 0.58,
};

type Props = z.infer<typeof ziguezagueColapsaSchema>;

export const MotionZiguezagueColapsa: React.FC<Props> = ({
  durF, impactFrame, transparent, caixa, fase,
  trilhoX1, trilhoX2, trilhoY,
  vertices, amplitude, passoX, framesPorPerna, curvaColapso, framesColapso, flashEncontro,
  entraPorFade, estacoes, viajanteFrameSai, viajanteFrameChega, rotuloPx, corViajante,
  cor, corBase, scrim,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useFade(durF);
  const colapso = fase === "colapso";

  const [cx1, cy1, cx2, cy2] = caixa.length === 4 ? caixa : [365, 450, 1120, 850];
  const meioX = (trilhoX1 + trilhoX2) / 2;
  const yPico = trilhoY - amplitude - FOLGA;

  const topoDesenho = colapso ? yPico - 24 : trilhoY - rotuloPx - 42;
  const scrimCy = (topoDesenho + trilhoY + 30) / 2;
  const rxPx = Math.min(meioX - cx1, cx2 - meioX) / 0.78;
  const ryPx = Math.min(scrimCy - cy1, cy2 - scrimCy) / 0.78;

  const N = Math.max(2, Math.round(vertices));
  const fEncontro = impactFrame + framesColapso;

  const tCol = !colapso ? 0
    : curvaColapso === "SUCK"
      ? convergir(frame, fEncontro, framesColapso)
      : interpolate(frame - impactFrame, [0, framesColapso], [0, 1], { ...clamp, easing: EASINGS[curvaColapso] });

  const vib = interpolate(frame, [VIBRA0, VIBRA0 + 8, impactFrame - 1, impactFrame], [0, 1, 1, 0], clamp);
  const yBase = (i: number) => (i % 2 === 0 ? yPico : trilhoY - FOLGA);
  const vX = (i: number) => trilhoX1 + i * passoX + vib * 1.1 * Math.cos(frame * 2.513 + i * 1.7) * (1 - tCol);
  const vY = (i: number) => {
    const b = yBase(i);
    return b + (trilhoY - b) * tCol + vib * 2 * Math.sin(frame * 2.513 + i * 1.7) * (1 - tCol);
  };

  const legs = Math.max(0, Math.min(N - 1, (frame - DRAW0) / framesPorPerna));
  const feitos = Math.floor(legs);
  const pontos: [number, number][] = [];
  for (let i = 0; i <= feitos && i < N; i += 1) pontos.push([vX(i), vY(i)]);
  if (legs > 0 && feitos < N - 1) {
    const t = legs - feitos;
    pontos.push([vX(feitos) + (vX(feitos + 1) - vX(feitos)) * t, vY(feitos) + (vY(feitos + 1) - vY(feitos)) * t]);
  }
  const dZig = pontos.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");

  const dEm = (tc: number) =>
    Array.from({ length: N }, (_, i) => {
      const b = yBase(i);
      return `${i ? "L" : "M"} ${(trilhoX1 + i * passoX).toFixed(1)} ${(b + (trilhoY - b) * tc).toFixed(1)}`;
    }).join(" ");
  const caindo = colapso && tCol > 0.002 && tCol < 0.999;
  const vQueda = caindo ? tCol - convergir(frame - 1, fEncontro, framesColapso) : 0;

  const snap = colapso && frame >= impactFrame
    ? interpolate(frame - impactFrame, [0, 2, 7], [1, 0.35, 0], clamp)
    : 0;
  const enc = useEncontro(frame, fps, impactFrame);
  const pousa = useImpact(frame, fps, fEncontro, { shake: 1.6 });
  const zigOp = interpolate(frame, [fEncontro, fEncontro + 6], [1, 0], clamp);

  const retaOp = colapso
    ? interpolate(frame, [fEncontro - 2, fEncontro + 1], [0.25, 1], clamp)
    : interpolate(frame, [0, 8], [0, 1], clamp);
  const respira = colapso && frame > fEncontro
    ? 1 + 0.22 * Math.sin(((frame - fEncontro) / fps) * Math.PI * 2 * 0.85)
    : 1;

  const ests = estacoes.length ? estacoes : ziguezagueColapsaDefaults.estacoes;
  const rota = [
    { f: viajanteFrameSai, x: ests[0].x },
    ...ests.slice(1, -1).map((e) => ({ f: e.frame, x: e.x })),
    { f: viajanteFrameChega, x: ests[ests.length - 1].x },
  ];
  const xViaj = interpolate(frame, rota.map((r) => r.f), rota.map((r) => r.x), {
    ...clamp, easing: Easing.inOut(Easing.cubic),
  });
  const xViajAnt = interpolate(frame - 1, rota.map((r) => r.f), rota.map((r) => r.x), {
    ...clamp, easing: Easing.inOut(Easing.cubic),
  });
  const vel = xViaj - xViajAnt;
  const chegou = frame >= viajanteFrameChega;
  const pulsoViaj = chegou ? 1 + 0.14 * Math.sin(((frame - viajanteFrameChega) / fps) * Math.PI * 2 * 1.1) : 1;
  const est = useImpact(frame, fps, impactFrame, { shake: 2 });
  const shakeX = colapso ? enc.shakeX + pousa.shakeX : est.shakeX;
  const shakeY = colapso ? enc.shakeY + pousa.shakeY : est.shakeY;

  const meiaLarg = (t: string) => (t.length * (rotuloPx * 0.66 + 1.5)) / 2;
  const flashOp = colapso ? (flashEncontro ? pousa.flash : 0) : est.flash;
  const corFlash = colapso ? cor : corViajante;
  const flashAt = `${((colapso ? meioX : ests[ests.length - 1].x) / 1920) * 100}% ${(trilhoY / 1080) * 100}%`;

  const W = 3;

  return (

    <AbsoluteFill style={{ backgroundColor: transparent ? undefined : KIN.bg, fontFamily: INTER }}>
      {scrim > 0 && (
        <Scrim
          cx={(meioX / 1920) * 100}
          cy={(scrimCy / 1080) * 100}
          rx={(rxPx / 1920) * 100}
          ry={(ryPx / 1080) * 100}
          intensity={scrim * fade}
        />
      )}

      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <g opacity={fade} transform={`translate(${shakeX} ${shakeY})`}>
          <g opacity={retaOp}>
            <Traco x1={trilhoX1} y1={trilhoY} x2={trilhoX2} y2={trilhoY} w={W * 3.4} cor={corBase} linecap="butt"
                   p={colapso && !entraPorFade ? interpolate(frame, [0, 10], [0, 1], clamp) : 1} />
            <Traco x1={trilhoX1} y1={trilhoY} x2={trilhoX2} y2={trilhoY}
                   w={W * respira} cor={cor} halo linecap="round"
                   p={colapso && !entraPorFade ? interpolate(frame, [0, 10], [0, 1], clamp) : 1} />
          </g>

          {colapso && pontos.length > 1 && (
            <g opacity={zigOp} transform={`translate(${meioX} ${(yPico + trilhoY) / 2}) scale(${1 + enc.pulse}) translate(${-meioX} ${-(yPico + trilhoY) / 2})`}>
              {caindo && [1, 2].map((k) => (
                <path key={k} d={dEm(convergir(frame - k, fEncontro, framesColapso))} fill="none"
                      stroke={cor} strokeWidth={W} strokeLinejoin="round" strokeLinecap="round"
                      opacity={Math.min(0.42, vQueda * 2.6) / k} />
              ))}
              <path d={dZig} fill="none" stroke={cor} strokeWidth={W * 3.2} opacity={0.16}
                    strokeLinejoin="round" strokeLinecap="round" />
              <path d={dZig} fill="none" stroke={cor} strokeWidth={W}
                    strokeLinejoin="round" strokeLinecap="round" />
              {snap > 0.02 && (
                <g strokeLinejoin="round" strokeLinecap="round" fill="none" stroke={KIN.paper}>
                  <path d={dZig} strokeWidth={W + 16} opacity={0.28 * snap} />
                  <path d={dZig} strokeWidth={W + 3} opacity={snap} />
                </g>
              )}
              {Array.from({ length: N }, (_, i) => {
                if (legs < i) return null;
                const idade = (legs - i) * framesPorPerna;
                const s = interpolate(idade, [0, 3, 9], [2.2, 1, 1], { ...clamp, easing: OUT });
                return (
                  <circle key={i} cx={vX(i)} cy={vY(i)} r={5 * s} fill={cor}
                          opacity={interpolate(idade, [0, 2], [0.35, 1], clamp)} />
                );
              })}
            </g>
          )}

          {!colapso && (
            <g>
              {ests.map((e, i) => {
                if (frame < e.frame) return null;
                const idade = frame - e.frame;

                const s = interpolate(idade, [0, 6], [1.55, 1], { ...clamp, easing: SNAP });
                const fAcende = impactFrame + (ests.length - 1 - i) * 3;
                const acesa = frame >= fAcende;
                const brilho = acesa ? 1 : 0;
                const recem = acesa ? interpolate(frame - fAcende, [0, 8], [1, 0], clamp) : 0;
                const rot = e.rotulo.toUpperCase();
                const rx = Math.max(cx1 + 12 + meiaLarg(rot), Math.min(cx2 - 12 - meiaLarg(rot), e.x));
                return (
                  <g key={i}>
                    <g transform={`translate(${e.x} ${trilhoY}) scale(${s})`}>
                      <circle r={18} fill={cor} fillOpacity={0.34 * brilho} stroke={cor} strokeWidth={3} />
                      <circle r={26} fill="none" stroke={cor} strokeWidth={2.5} opacity={0.34 * brilho} />
                      <circle r={7} fill={cor} opacity={0.45 + 0.55 * brilho} />
                    </g>
                    {recem > 0.01 && (
                      <circle cx={e.x} cy={trilhoY} r={26 + 16 * recem} fill="none"
                              stroke={cor} strokeWidth={3.5} opacity={0.75 * recem} />
                    )}
                    <text x={rx} y={trilhoY - 34} textAnchor="middle"
                          fontSize={rotuloPx} fontWeight={800} fill={cor}
                          stroke={KIN.bg} strokeWidth={6} paintOrder="stroke"
                          opacity={interpolate(idade, [0, 3], [0.55, 1], clamp)}
                          style={{ letterSpacing: 1.5 }}>
                      {rot}
                    </text>
                  </g>
                );
              })}

              {frame >= viajanteFrameSai && (
                <g>
                  {[3, 2, 1].map((k) => (
                    <path key={k} transform={`translate(${xViaj - vel * k * 1.6} ${trilhoY})`}
                          d="M 0 -11 L 11 0 L 0 11 L -11 0 Z" fill={corViajante}
                          opacity={Math.min(0.34, Math.abs(vel) * 0.05) / k} />
                  ))}
                  <g transform={`translate(${xViaj} ${trilhoY}) scale(${pulsoViaj})`}>
                    <path d="M 0 -11 L 11 0 L 0 11 L -11 0 Z" fill={corViajante} opacity={0.24}
                          transform="scale(2.1)" />
                    <path d="M 0 -11 L 11 0 L 0 11 L -11 0 Z" fill={corViajante}
                          stroke={corViajante} strokeWidth={3} />
                  </g>
                </g>
              )}
            </g>
          )}
        </g>
      </svg>

      {colapso && frame >= fEncontro && frame < fEncontro + 26 && (
        <div style={{ position: "absolute", left: meioX, top: trilhoY, width: 0, height: 0, opacity: fade }}>
          <Ricochet frame={frame} fps={fps} impactFrame={fEncontro} colors={[cor, KIN.paper]}
                    count={CONVERGENCIA.ricochetN} spread={CONVERGENCIA.ricochetSpread} />
        </div>
      )}

      {flashOp > 0.01 && <Flash opacity={flashOp * fade} color={corFlash} at={flashAt} />}
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { useFade } from "./kitAgenda";
import { Caixa, FlashLocal, parseCaixa } from "./zonaAgenda";

export const quemEscreveOAgenteSchema = z.object({
  durF: z.number().default(243),

  impactFrame: z.number().default(203),
  transparent: z.boolean().default(true),

  anchor: z.string().default("340,385,1050,645"),
  scrim: z.number().default(0.9),
  fadeSaidaF: z.number().default(9),

  fNo: z.number().default(7),

  fMaquina: z.number().default(36),

  fDuplica: z.number().default(94),

  fContem: z.number().default(118),

  fFio: z.number().default(150),

  fContorno: z.number().default(166),

  fSolta: z.number().default(213),

  fEmite: z.number().default(221),
  corMaquina: z.string().default(KIN.gold),
  corIa: z.string().default(KIN.cyan),
  corVivo: z.string().default(KIN.green),

  linhasEscrita: z.number().default(8),

  fEscrita: z.number().default(-1),

  pedidoDy: z.number().default(0),
  rotulos: z.array(z.string()).default([]),
});
type Props = z.infer<typeof quemEscreveOAgenteSchema>;

const CAIXA_PADRAO: Caixa = [340, 385, 1050, 645];

const R = { x0: 12, y0: 55, x1: 212, y1: 205, dx: 26, dy: -26 };
const BAIA = { y0: 100, y1: 162 };
const NO_Y = 131;
const NO_X0 = 112;
const NO_DX = 31;
const LAJE_Y = 217;
export const A = { cx: 458, cy: 107, r: 62 };
const NUCA: [number, number] = [A.cx - A.r, A.cy];
const SAIDA_FIO: [number, number] = [R.x1, NO_Y];
const TAIL_A: [number, number] = [A.cx + A.r * 0.866, A.cy + A.r * 0.5];
const TAIL_T: [number, number] = [544, 191];
const TAIL_B: [number, number] = [A.cx + A.r * 0.208, A.cy + A.r * 0.978];

export const D_AGENTE =
  `M ${NUCA[0]} ${NUCA[1]} A ${A.r} ${A.r} 0 1 1 ${TAIL_A[0].toFixed(1)} ${TAIL_A[1].toFixed(1)}` +
  ` L ${TAIL_T[0]} ${TAIL_T[1]} L ${TAIL_B[0].toFixed(1)} ${TAIL_B[1].toFixed(1)}` +
  ` A ${A.r} ${A.r} 0 0 1 ${NUCA[0]} ${NUCA[1]} Z`;

export const rnd = (i: number, s: number) => {
  const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

const bez = (a: [number, number], c: [number, number], b: [number, number], t: number) => {
  const u = 1 - t;
  return {
    x: u * u * a[0] + 2 * u * t * c[0] + t * t * b[0],
    y: u * u * a[1] + 2 * u * t * c[1] + t * t * b[1],
  };
};

const No: React.FC<{ x: number; y: number; cor: string; vivo: number; frame: number; i: number }> = ({
  x, y, cor, vivo, frame, i,
}) => {
  if (vivo <= 0.01) return null;
  const r = 13 * vivo;
  const bate = 0.5 + 0.5 * Math.sin(frame * 0.34 + i * 1.7);
  return (
    <g opacity={vivo}>
      <circle cx={x} cy={y} r={r + 12} fill={cor} fillOpacity={0.14 + 0.08 * bate} />
      <circle cx={x} cy={y} r={r} fill={cor} fillOpacity={0.9} />
      <circle cx={x} cy={y} r={r + 5} fill="none" stroke={cor} strokeOpacity={0.75} strokeWidth={2.2} />
      {[0, 1, 2, 3].map((k) => {
        const ang = (k / 4) * Math.PI * 2 + i * 0.5 + frame * 0.012;
        const L = 10 + 5 * (0.5 + 0.5 * Math.sin(frame * 0.42 + k * 1.9 + i));
        return (
          <line key={k}
            x1={x + Math.cos(ang) * (r + 3)} y1={y + Math.sin(ang) * (r + 3)}
            x2={x + Math.cos(ang) * (r + 3 + L)} y2={y + Math.sin(ang) * (r + 3 + L)}
            stroke={cor} strokeOpacity={0.85} strokeWidth={2.4} strokeLinecap="round" />
        );
      })}
    </g>
  );
};

export const MotionQuemEscreveOAgente: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);
  const fade = useFade(p.durF, p.fadeSaidaF);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: 3.0, pulse: 0.08,
  });

  const drawRack = interpolate(frame, [0, 10], [0, 1], { ...clamp, easing: OUT });
  const volume = interpolate(frame, [4, 14], [0, 1], { ...clamp, easing: OUT });
  const pedido = interpolate(frame, [0, 6], [0, 1], { ...clamp, easing: SUCK });
  const no1 = interpolate(frame, [p.fNo - 4, p.fNo], [0, 1], { ...clamp, easing: SNAP });
  const grossa = interpolate(frame, [p.fMaquina - 6, p.fMaquina], [2, 5], { ...clamp, easing: OUT });
  const laje = interpolate(frame, [p.fMaquina - 6, p.fMaquina], [0, 1], { ...clamp, easing: SNAP });
  const flashRack = interpolate(frame - (p.fMaquina - 3), [0, 2, 6], [0, 0.5, 0], clamp);
  const dupla = interpolate(frame, [p.fDuplica - 9, p.fDuplica], [0, 1], { ...clamp, easing: SNAP });
  const contem = interpolate(frame, [p.fContem - 6, p.fContem, p.fContem + 12], [0, 1, 0], clamp);

  const noX1 = NO_X0 - NO_DX * dupla;
  const noX2 = NO_X0 + NO_DX * dupla;
  const respiraR = 1 + 0.02 * Math.sin(frame * 0.09);
  const respiraA = 1 + 0.02 * Math.sin(frame * 0.09 + Math.PI);

  const CTRL: [number, number] = [(SAIDA_FIO[0] + NUCA[0]) / 2, NO_Y - 26];
  const viagem = interpolate(frame, [p.fFio, p.fFio + 9], [0, 1], { ...clamp, easing: SUCK });
  const solta = interpolate(frame, [p.fSolta, p.fSolta + 12], [0, 1], { ...clamp, easing: SUCK });

  const velFio = Math.abs(
    viagem - interpolate(frame - 1, [p.fFio, p.fFio + 9], [0, 1], { ...clamp, easing: SUCK }),
  );
  const blurFio = Math.min(16, velFio * 190);
  const pontaT = viagem;
  const raizT = 0.88 * solta;
  const fioOp = interpolate(frame, [p.fFio, p.fFio + 2], [0, 1], clamp)
    * interpolate(solta, [0.55, 1], [1, 0], clamp);
  const sag = 30 * solta;

  const contorno = interpolate(frame, [p.fContorno, p.fContorno + 13], [0, 1], { ...clamp, easing: OUT });

  const fEscrita = p.fEscrita >= 0 ? p.fEscrita : p.impactFrame - 15;
  const desce = interpolate(frame, [fEscrita - 2, fEscrita + 8], [0, 1], { ...clamp, easing: SUCK });
  const ignita = interpolate(frame, [p.impactFrame - 8, p.impactFrame], [0, 1], { ...clamp, easing: OUT });

  const gira = interpolate(frame, [p.fEmite - 6, p.fEmite + 10], [0, -8], { ...clamp, easing: SNAP });
  const emite = interpolate(frame, [p.fEmite + 6, p.fEmite + 26], [0, 1], { ...clamp, easing: OUT });
  const dirTail = Math.atan2(TAIL_T[1] - TAIL_B[1], TAIL_T[0] - TAIL_B[0]);

  const pulsoX = TAIL_T[0] + Math.cos(dirTail) * 56 * emite;
  const pulsoY = TAIL_T[1] + Math.sin(dirTail) * 56 * emite;

  const escalaA = respiraA * (1 + pulse);

  const scrimOp = interpolate(frame, [0, 8], [0, 1], clamp) * fade;

  const CAMA = { x: caixa[0] - 72, y: caixa[1] - 7, w: 720, h: 264, queda: 50 };
  const abs = (lx: number, ly: number) => ({ x: caixa[0] + lx, y: caixa[1] + ly });
  const picoA = abs(A.cx, A.cy);
  const picoR = abs((R.x0 + R.x1) / 2, (R.y0 + R.y1) / 2);

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <ScrimBox x={CAMA.x} y={CAMA.y} w={CAMA.w} h={CAMA.h}
        fadeL={CAMA.queda} fadeR={CAMA.queda} fadeT={CAMA.queda} fadeB={CAMA.queda}
        op={p.scrim * scrimOp} />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <filter id="q7blur" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={`${blurFio} 0`} />
          </filter>
          <clipPath id="q7cav">
            <path d={D_AGENTE} />
          </clipPath>
          <radialGradient id="q7cama">
            <stop offset="0%" stopColor={KIN.bg} stopOpacity={0.9} />
            <stop offset="44%" stopColor={KIN.bg} stopOpacity={0.86} />
            <stop offset="100%" stopColor={KIN.bg} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="q7nuc">
            <stop offset="0%" stopColor={p.corMaquina} stopOpacity={0.55} />
            <stop offset="100%" stopColor={p.corMaquina} stopOpacity={0} />
          </radialGradient>
        </defs>

        <g transform={`translate(${caixa[0] + shakeX} ${caixa[1] + shakeY})`} opacity={fade}>

          <g opacity={drawRack * 0.9}>
            <line x1={2 - 60 * laje} y1={LAJE_Y} x2={222 + 60 * laje} y2={LAJE_Y}
              stroke={KIN.grid} strokeOpacity={0.95} strokeWidth={7} strokeLinecap="round" />
            <line x1={2 - 60 * laje} y1={LAJE_Y} x2={222 + 60 * laje} y2={LAJE_Y}
              stroke={p.corMaquina} strokeOpacity={0.34} strokeWidth={2.4} strokeLinecap="round" />
          </g>

          {pedido < 1 && (
            <g opacity={interpolate(pedido, [0, 0.2, 1], [0, 1, 0], clamp)}>
              <line x1={NO_X0} y1={LAJE_Y + 26 - 40 * pedido + p.pedidoDy}
                x2={NO_X0} y2={LAJE_Y + 52 - 40 * pedido + p.pedidoDy}
                stroke={p.corIa} strokeOpacity={0.9} strokeWidth={4} strokeLinecap="round" />
            </g>
          )}

          <g transform={`translate(${(R.x0 + R.x1) / 2} ${(R.y0 + R.y1) / 2}) scale(${respiraR}) translate(${-(R.x0 + R.x1) / 2} ${-(R.y0 + R.y1) / 2})`}>
            <path opacity={volume}
              d={`M ${R.x0} ${R.y1} L ${R.x1} ${R.y1} L ${R.x1 + R.dx} ${R.y1 + R.dy}` +
                 ` L ${R.x1 + R.dx} ${R.y0 + R.dy} L ${R.x0 + R.dx} ${R.y0 + R.dy} L ${R.x0} ${R.y0} Z`}
              fill={KIN.bg} fillOpacity={0.74} />

            <g opacity={volume * 0.55}>
              <path d={`M ${R.x0 + R.dx} ${R.y1 + R.dy} L ${R.x0 + R.dx} ${R.y0 + R.dy}` +
                       ` L ${R.x1 + R.dx} ${R.y0 + R.dy} L ${R.x1 + R.dx} ${R.y1 + R.dy}`}
                fill="none" stroke={p.corMaquina} strokeOpacity={0.6} strokeWidth={2} />
              {[[R.x0, R.y0], [R.x1, R.y0], [R.x1, R.y1]].map(([x, y], i) => (
                <line key={i} x1={x} y1={y} x2={x! + R.dx} y2={y! + R.dy}
                  stroke={p.corMaquina} strokeOpacity={0.45} strokeWidth={2} />
              ))}
            </g>

            <g opacity={volume}>
              {[[66, 90], [BAIA.y0, BAIA.y1], [172, 196]].map(([a, b], i) => (
                <g key={i} opacity={i === 1 ? 0.34 : 0.72}>
                  <line x1={R.x0 + 14} y1={a!} x2={R.x1 - 14} y2={a!}
                    stroke={p.corMaquina} strokeOpacity={0.8} strokeWidth={2.2} />
                  <line x1={R.x0 + 14} y1={b!} x2={R.x1 - 14} y2={b!}
                    stroke={p.corMaquina} strokeOpacity={0.8} strokeWidth={2.2} />
                </g>
              ))}
              {[0, 1, 2].map((k) => {
                const on = interpolate(frame, [p.fMaquina - 6 + k * 3 - 4, p.fMaquina - 6 + k * 3],
                  [0, 1], { ...clamp, easing: OUT });
                return (
                  <g key={k} opacity={on}>
                    <circle cx={R.x0 + 16 + k * 18} cy={184} r={9} fill={p.corVivo} fillOpacity={0.2} />
                    <circle cx={R.x0 + 16 + k * 18} cy={184} r={4.6} fill={p.corVivo} />
                  </g>
                );
              })}
            </g>

            {[
              `M 112 ${R.y1} L ${R.x1} ${R.y1} L ${R.x1} ${R.y0} L 112 ${R.y0}`,
              `M 112 ${R.y1} L ${R.x0} ${R.y1} L ${R.x0} ${R.y0} L 112 ${R.y0}`,
            ].map((d, i) => (
              <g key={i}>
                <path d={d} pathLength={1} fill="none" stroke={KIN.bg} strokeOpacity={0.5}
                  strokeWidth={grossa + 7} strokeLinecap="round"
                  strokeDasharray="1 1" strokeDashoffset={1 - drawRack} />
                <path d={d} pathLength={1} fill="none" stroke={p.corMaquina} strokeOpacity={0.22}
                  strokeWidth={grossa + 6} strokeLinecap="round"
                  strokeDasharray="1 1" strokeDashoffset={1 - drawRack} />
                <path d={d} pathLength={1} fill="none" stroke={p.corMaquina} strokeOpacity={0.98}
                  strokeWidth={grossa} strokeLinecap="round" strokeLinejoin="round"
                  strokeDasharray="1 1" strokeDashoffset={1 - drawRack} />
              </g>
            ))}

            {contem > 0.01 && (
              <rect x={R.x0 + 6 - 10 * contem} y={BAIA.y0 - 6 - 8 * contem}
                width={R.x1 - R.x0 - 12 + 20 * contem} height={BAIA.y1 - BAIA.y0 + 12 + 16 * contem}
                rx={10} fill="none" stroke={p.corMaquina} strokeOpacity={0.85 * contem} strokeWidth={3} />
            )}

            <No x={noX1} y={NO_Y} cor={p.corIa} vivo={no1} frame={frame} i={0} />
            <No x={noX2} y={NO_Y} cor={p.corIa} vivo={no1 * dupla} frame={frame} i={1} />
          </g>

          <g transform={`translate(${A.cx} ${A.cy}) rotate(${gira}) scale(${escalaA}) translate(${-A.cx} ${-A.cy})`}>
            <path d={D_AGENTE} fill={KIN.bg} fillOpacity={0.82 * volume} />
            <path d={D_AGENTE} pathLength={1} fill="none" stroke={KIN.bg}
              strokeOpacity={0.5 * volume * (1 - contorno)} strokeWidth={9}
              strokeDasharray="0.022 0.026" />
            <path d={D_AGENTE} pathLength={1} fill="none" stroke="#AEBCCB"
              strokeOpacity={0.98 * volume * (1 - contorno)} strokeWidth={4}
              strokeDasharray="0.022 0.026" />

            <g clipPath="url(#q7cav)">
              {Array.from({ length: p.linhasEscrita }, (_, i) => {
                const y = A.cy + 43 - i * 12;
                const meia = Math.sqrt(Math.max(0, A.r * A.r - (y - A.cy) * (y - A.cy))) - 9;
                if (meia <= 6) return null;
                const t = interpolate(frame, [fEscrita + i * 1.5, fEscrita + i * 1.5 + 4], [0, 1],
                  { ...clamp, easing: OUT });
                if (t <= 0.01) return null;
                const deriva = 2.2 * Math.sin(frame * 0.05 + i);
                const x0 = A.cx - meia + rnd(i, 1) * 9 + deriva;
                const larg = (2 * meia - 10) * (0.42 + 0.55 * rnd(i, 2));
                const corte = rnd(i, 3) > 0.55 ? larg * (0.5 + 0.2 * rnd(i, 4)) : larg;
                return (
                  <g key={i} opacity={0.55 + 0.45 * t}>
                    <line x1={x0} y1={y} x2={x0 + corte * t} y2={y} stroke={p.corMaquina}
                      strokeOpacity={0.95} strokeWidth={4.4} strokeLinecap="round" />
                    {corte < larg && (
                      <line x1={x0 + corte + 12} y1={y} x2={x0 + larg * t} y2={y}
                        stroke={p.corMaquina} strokeOpacity={0.72} strokeWidth={4.4} strokeLinecap="round" />
                    )}
                  </g>
                );
              })}
              <circle cx={A.cx} cy={A.cy} r={A.r} fill="url(#q7nuc)" opacity={ignita} />
            </g>

            {contorno > 0.001 && (
              <>
                <path d={D_AGENTE} pathLength={1} fill="none" stroke={KIN.bg} strokeOpacity={0.55}
                  strokeWidth={12} strokeLinecap="round"
                  strokeDasharray="1 1" strokeDashoffset={1 - contorno} />
                <path d={D_AGENTE} pathLength={1} fill="none" stroke={p.corMaquina}
                  strokeOpacity={0.24} strokeWidth={11} strokeLinecap="round"
                  strokeDasharray="1 1" strokeDashoffset={1 - contorno} />
                <path d={D_AGENTE} pathLength={1} fill="none" stroke={p.corMaquina}
                  strokeOpacity={1} strokeWidth={4.4} strokeLinecap="round" strokeLinejoin="round"
                  strokeDasharray="1 1" strokeDashoffset={1 - contorno} />
              </>
            )}

            {emite > 0.01 && (
              <g opacity={interpolate(emite, [0, 0.12, 0.8, 1], [0, 1, 1, 0.25], clamp)}>
                <line x1={TAIL_T[0]} y1={TAIL_T[1]} x2={pulsoX} y2={pulsoY}
                  stroke={KIN.bg} strokeOpacity={0.38} strokeWidth={11} strokeLinecap="round" />
                <line x1={TAIL_T[0]} y1={TAIL_T[1]} x2={pulsoX} y2={pulsoY}
                  stroke={p.corMaquina} strokeOpacity={0.4} strokeWidth={3} strokeLinecap="round" />
                <circle cx={pulsoX} cy={pulsoY} r={26} fill="url(#q7cama)" />
                <circle cx={pulsoX} cy={pulsoY} r={7.5} fill={p.corMaquina} />
              </g>
            )}
          </g>

          {fioOp > 0.01 && (
            <g opacity={fioOp}>
              {(() => {
                const raiz = bez(SAIDA_FIO, CTRL, NUCA, raizT);
                const ponta = bez(SAIDA_FIO, CTRL, NUCA, pontaT);
                const ctrl: [number, number] = [CTRL[0], CTRL[1] + sag];
                const d = `M ${raiz.x.toFixed(1)} ${raiz.y.toFixed(1)} Q ${ctrl[0]} ${(ctrl[1]).toFixed(1)} ${ponta.x.toFixed(1)} ${ponta.y.toFixed(1)}`;
                return (
                  <g filter={blurFio > 0.5 ? "url(#q7blur)" : undefined}
                    transform={solta > 0.01
                      ? `translate(${ponta.x} ${ponta.y}) scale(${interpolate(solta, [0.35, 1], [1, 0.12], clamp)}) translate(${-ponta.x} ${-ponta.y})`
                      : undefined}>
                    <path d={d} fill="none" stroke={KIN.bg} strokeOpacity={0.5} strokeWidth={9}
                      strokeLinecap="round" />
                    <path d={d} fill="none" stroke={p.corIa} strokeOpacity={0.28} strokeWidth={7}
                      strokeLinecap="round" />
                    <path d={d} fill="none" stroke={p.corIa} strokeOpacity={1} strokeWidth={2.6}
                      strokeLinecap="round" />
                    {desce > 0.01 && desce < 1 && [0, 1, 2].map((k) => {
                      const t = Math.min(1, Math.max(0, desce * 1.25 - k * 0.16));
                      if (t <= 0 || t >= 1) return null;
                      const q = bez(SAIDA_FIO, CTRL, NUCA, t);
                      return (
                        <line key={k} x1={q.x - 9} y1={q.y} x2={q.x + 9} y2={q.y}
                          stroke={p.corMaquina} strokeOpacity={0.95} strokeWidth={4}
                          strokeLinecap="round" />
                      );
                    })}
                  </g>
                );
              })()}
            </g>
          )}

        </g>
      </svg>

      <FlashLocal x={picoR.x} y={picoR.y} r={150} opacity={flashRack * 0.55 * fade} color={p.corMaquina} />

      <div style={{ position: "absolute", left: picoA.x, top: picoA.y, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
          colors={[p.corIa, p.corMaquina]} count={8} spread={118} />
      </div>
      <FlashLocal x={picoA.x} y={picoA.y} r={182} opacity={flash * 0.7 * fade} color={p.corMaquina} />
    </AbsoluteFill>
  );
};

export const quemEscreveOAgenteDefaults: Props = quemEscreveOAgenteSchema.parse({});

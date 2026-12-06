import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SUCK, useImpact } from "./fx";

export const G = {
  no: { x: 1616, y: 224, r: 13, sw: 4, haloR: 20 },

  cima: "M1616 224 C1682 216 1712 180 1746 140",

  baixo: "M1616 224 C1682 232 1712 268 1746 308 C1770 330 1796 352 1820 372",

  fracBase: 0.6198,

  voltaLen: 278.7,

  volta: "M1826 380 C1838 290 1830 160 1746 134",

  cluster: { cx: 1826, cy: 380, r: 3.5, haloR: 14 },
  pontos: [
    [0, 0], [-12, -7], [12, -5], [-7, 10], [9, 11], [-14, 3], [15, 3], [2, -14], [0, 14],
  ] as ReadonlyArray<readonly [number, number]>,

  placa: { x: 1596, y: 117, w: 120, h: 34, sw: 3 },

  haste: { x: 1616, y0: 211, y1: 151 },

  ponta: { x: 1746, y: 308 },
} as const;

export const duasHipotesesUmCreditoSchema = z.object({
  durF: z.number().default(313),

  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),

  fadeOutF: z.number().default(8),

  zonaX: z.number().default(1540),
  zonaY: z.number().default(40),
  zonaW: z.number().default(360),
  zonaH: z.number().default(420),

  corFato: z.string().default(KIN.gold),
  corComunidade: z.string().default(KIN.cyan),
  corFalha: z.string().default(KIN.red),

  haloLargoOp: z.number().default(0.3),
  haloCurtoOp: z.number().default(0.52),
  haloLargoStd: z.number().default(12),
  haloCurtoStd: z.number().default(5),

  fNo: z.number().default(0),
  fRamos: z.number().default(12),
  staggerRamo: z.number().default(3),
  durRamo: z.number().default(22),
  fPulso: z.number().default(62),
  durPulso: z.number().default(18),
  fEngrossa: z.number().default(105),
  fAvanco: z.number().default(118),
  fPico: z.number().default(152),
  durRetrai: z.number().default(15),
  fCluster: z.number().default(181),
  staggerPonto: z.number().default(2),
  fPlaca: z.number().default(232),
  durPlaca: z.number().default(6),
  fVolta: z.number().default(232),
  fChega: z.number().default(295),
  recuoPx: z.number().default(12),
  swRamo: z.number().default(4),
  swVivo: z.number().default(8),
  swVolta: z.number().default(3),
});

export type DuasHipotesesUmCreditoProps = z.infer<typeof duasHipotesesUmCreditoSchema>;
export const duasHipotesesUmCreditoDefaults: DuasHipotesesUmCreditoProps =
  duasHipotesesUmCreditoSchema.parse({});

const RAMPA = Easing.bezier(0.32, 0, 0.68, 1);

const bump = (f: number, at: number, dur: number) =>
  f < at || f > at + dur ? 0 : Math.sin(((f - at) / dur) * Math.PI);

const Traco: React.FC<{
  d: string; p: number; sw: number; cor: string; op?: number;
  haloL: number; haloC: number; glow: string; brilho?: number;
}> = ({ d, p, sw, cor, op = 1, haloL, haloC, glow, brilho = 0 }) => {
  if (p <= 0.004 || op <= 0.004) return null;
  const dash = `${p} 1`;
  return (
    <g opacity={op}>
      <path d={d} pathLength={1} strokeDasharray={dash} fill="none" stroke={KIN.bg}
            strokeWidth={sw + 44} strokeLinecap="round" opacity={haloL} filter="url(#dh-halL)" />
      <path d={d} pathLength={1} strokeDasharray={dash} fill="none" stroke={KIN.bg}
            strokeWidth={sw + 16} strokeLinecap="round" opacity={haloC} filter="url(#dh-halC)" />
      <path d={d} pathLength={1} strokeDasharray={dash} fill="none" stroke={cor}
            strokeWidth={sw} strokeLinecap="round" filter={glow} />
      {brilho > 0.01 && (
        <path d={d} pathLength={1} strokeDasharray={dash} fill="none" stroke="#FFFFFF"
              strokeWidth={sw * 0.42} strokeLinecap="round" opacity={brilho} />
      )}
    </g>
  );
};

export const MotionDuasHipotesesUmCredito: React.FC<DuasHipotesesUmCreditoProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const last = p.durF - 1;

  const fade = interpolate(frame, [last - p.fadeOutF, last], [1, 0], clamp);

  const fadePlaca = interpolate(frame, [last - p.fadeOutF + 3, last], [1, 0], clamp);

  const imp = useImpact(frame, fps, p.impactFrame, { shake: 2.4, pulse: 0.12, flashDur: 6 });
  const pico = useImpact(frame, fps, p.fPico, { shake: 3, pulse: 0.14, flashDur: 5 });
  const shakeX = imp.shakeX + pico.shakeX;
  const shakeY = imp.shakeY + pico.shakeY;

  const noP = interpolate(frame, [p.fNo, p.impactFrame], [0, 1], { ...clamp, easing: OUT });
  const noEsc = (0.6 + 0.4 * noP) * (1 + imp.pulse);

  const ramoCima = interpolate(frame, [p.fRamos, p.fRamos + p.durRamo], [0, 1], { ...clamp, easing: SUCK });
  const ramoBaixo = interpolate(
    frame, [p.fRamos + p.staggerRamo, p.fRamos + p.staggerRamo + p.durRamo], [0, 1],
    { ...clamp, easing: SUCK },
  );

  const retrai = interpolate(frame, [p.fPico, p.fPico + p.durRetrai], [1, 0], { ...clamp, easing: SUCK });
  const pCima = ramoCima * retrai;

  const engrossa = interpolate(frame, [p.fEngrossa - 8, p.fEngrossa], [0, 1], { ...clamp, easing: OUT });
  const swBaixo = p.swRamo + (p.swVivo - p.swRamo) * engrossa;
  const pAvanco = interpolate(frame, [p.fEngrossa, p.fAvanco], [G.fracBase, 1], { ...clamp, easing: SUCK });

  const pBaixo = ramoBaixo >= 1 ? pAvanco : ramoBaixo * G.fracBase;

  const flashPico = bump(frame, p.fPico - 1, 2);
  const brilhoVivo = engrossa * 0.22 + flashPico * 0.8;

  const tPulso = interpolate(frame, [p.fPulso, p.fPulso + p.durPulso], [0, 1], { ...clamp, easing: SUCK });
  const pulsoVivo = frame >= p.fPulso && frame <= p.fPulso + p.durPulso + 1;

  const segPulso = 0.05 + 0.10 * Math.min(1, tPulso * 1.25);
  const offPulso = Math.min(tPulso, 1 - segPulso);

  const nasceuPonto = (i: number) =>
    interpolate(frame, [p.fCluster + i * p.staggerPonto, p.fCluster + i * p.staggerPonto + 8],
      [0, 1], { ...clamp, easing: SUCK });

  const placaP = interpolate(frame, [p.fPlaca - p.durPlaca, p.fPlaca], [0, 1], { ...clamp, easing: SUCK });

  const voltaP = interpolate(frame, [p.fVolta, p.fChega], [0, 1], { ...clamp, easing: RAMPA });
  const recuo = interpolate(frame, [p.fChega, p.fChega + 2], [0, p.recuoPx / G.voltaLen], { ...clamp, easing: OUT });
  const pVolta = Math.max(0, voltaP - recuo);
  const pulsoFalha = bump(frame, p.fChega - 1, 2);

  const clip = "url(#dh-zona)";
  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
           style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <clipPath id="dh-zona">
            <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
          </clipPath>
          <filter id="dh-halL" filterUnits="userSpaceOnUse" x={1490} y={0} width={450} height={540}>
            <feGaussianBlur stdDeviation={p.haloLargoStd} />
          </filter>
          <filter id="dh-halC" filterUnits="userSpaceOnUse" x={1490} y={0} width={450} height={540}>
            <feGaussianBlur stdDeviation={p.haloCurtoStd} />
          </filter>
          <filter id="dh-glow" filterUnits="userSpaceOnUse" x={1490} y={0} width={450} height={540}>
            <feGaussianBlur stdDeviation={3.2} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <radialGradient id="dh-flash">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.5} />
            <stop offset="45%" stopColor="#FFE9BE" stopOpacity={0.24} />
            <stop offset="100%" stopColor="#FFE9BE" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="dh-nucleo">
            <stop offset="0%" stopColor={p.corFato} stopOpacity={0.55} />
            <stop offset="100%" stopColor={p.corFato} stopOpacity={0} />
          </radialGradient>
        </defs>

        <g clipPath={clip} transform={`translate(${shakeX.toFixed(2)} ${shakeY.toFixed(2)})`}>
         <g opacity={fade}>
          <Traco d={G.cima} p={pCima} sw={p.swRamo} cor={p.corFato} glow="url(#dh-glow)"
                 haloL={p.haloLargoOp} haloC={p.haloCurtoOp} />
          <Traco d={G.baixo} p={pBaixo} sw={swBaixo} cor={p.corFato} glow="url(#dh-glow)"
                 haloL={p.haloLargoOp} haloC={p.haloCurtoOp} brilho={brilhoVivo} />

          {pulsoVivo && (
            <g filter="url(#dh-glow)">
              {[G.cima, G.baixo].map((d, i) => {

                const k = i === 0 ? 1 : G.fracBase;
                const seg = segPulso * k;
                return (
                  <path key={i} d={d} pathLength={1}
                        strokeDasharray={`${seg} ${1 - seg}`}
                        strokeDashoffset={-(offPulso * k)}
                        fill="none" stroke="#FFF0CE" strokeWidth={p.swRamo + 1}
                        strokeLinecap="round"
                        opacity={(i === 0 ? pCima : 1) * 0.95} />
                );
              })}
            </g>
          )}

          {noP > 0.004 && (
            <g transform={`translate(${G.no.x} ${G.no.y}) scale(${noEsc.toFixed(3)}) translate(${-G.no.x} ${-G.no.y})`}
               opacity={noP}>
              <circle cx={G.no.x} cy={G.no.y} r={G.no.r + G.no.haloR} fill={KIN.bg}
                      opacity={p.haloLargoOp + 0.12} filter="url(#dh-halL)" />
              <circle cx={G.no.x} cy={G.no.y} r={G.no.r + 10} fill={KIN.bg}
                      opacity={p.haloCurtoOp} filter="url(#dh-halC)" />
              <circle cx={G.no.x} cy={G.no.y} r={G.no.r * 2.1} fill="url(#dh-nucleo)"
                      opacity={0.5 + 0.5 * imp.flash / 0.42} />
              <circle cx={G.no.x} cy={G.no.y} r={G.no.r} fill="none" stroke={p.corFato}
                      strokeWidth={G.no.sw} filter="url(#dh-glow)" />
              <circle cx={G.no.x} cy={G.no.y} r={G.no.r * 0.36} fill={p.corFato} opacity={0.9} />
            </g>
          )}

          <g>
            {G.pontos.map(([dx, dy], i) => {
              const n = nasceuPonto(i);
              if (n <= 0.01) return null;
              const cx = G.cluster.cx + dx;
              const cy = G.cluster.cy + dy;
              return (
                <g key={i} opacity={n}>
                  <circle cx={cx} cy={cy} r={G.cluster.r + G.cluster.haloR} fill={KIN.bg}
                          opacity={p.haloLargoOp} filter="url(#dh-halL)" />
                  <circle cx={cx} cy={cy} r={G.cluster.r + 8} fill={KIN.bg}
                          opacity={p.haloCurtoOp} filter="url(#dh-halC)" />
                  <circle cx={cx} cy={cy} r={G.cluster.r * (0.5 + 0.5 * n)}
                          fill={p.corComunidade} filter="url(#dh-glow)" />
                </g>
              );
            })}
          </g>

          <Traco d={G.volta} p={pVolta} sw={p.swVolta} cor={p.corComunidade} glow="url(#dh-glow)"
                 haloL={p.haloLargoOp} haloC={p.haloCurtoOp} />

          {placaP > 0.01 && (
            <g opacity={fadePlaca}>
              <Traco d={`M${G.haste.x} ${G.haste.y0} L${G.haste.x} ${G.haste.y1}`} p={placaP}
                     sw={p.swVolta} cor={p.corFato} glow="url(#dh-glow)"
                     haloL={p.haloLargoOp} haloC={p.haloCurtoOp} />
              <g transform={`translate(${G.placa.x + G.placa.w / 2} ${G.placa.y + G.placa.h / 2}) scale(${(0.55 + 0.45 * placaP).toFixed(3)}) translate(${-(G.placa.x + G.placa.w / 2)} ${-(G.placa.y + G.placa.h / 2)})`}
                 opacity={placaP}>
                <rect x={G.placa.x} y={G.placa.y} width={G.placa.w} height={G.placa.h} rx={5}
                      fill={KIN.bg} opacity={p.haloLargoOp + 0.1} filter="url(#dh-halL)" />
                <rect x={G.placa.x} y={G.placa.y} width={G.placa.w} height={G.placa.h} rx={5}
                      fill={KIN.bg} opacity={p.haloCurtoOp} filter="url(#dh-halC)" />
                <rect x={G.placa.x} y={G.placa.y} width={G.placa.w} height={G.placa.h} rx={5}
                      fill="none" strokeWidth={G.placa.sw} filter="url(#dh-glow)"
                      stroke={pulsoFalha > 0.02 ? p.corFalha : p.corFato} />
                {pulsoFalha > 0.02 && (
                  <rect x={G.placa.x} y={G.placa.y} width={G.placa.w} height={G.placa.h} rx={5}
                        fill={p.corFalha} opacity={pulsoFalha * 0.28} />
                )}
              </g>
            </g>
          )}

          {flashPico > 0.01 && (
            <circle cx={G.ponta.x - 16} cy={G.ponta.y - 8} r={104} fill="url(#dh-flash)"
                    opacity={flashPico} />
          )}
         </g>
        </g>
      </svg>

      {frame >= p.fPico && frame < p.fPico + 22 && (
        <div style={{ position: "absolute", left: G.ponta.x - 1, top: G.ponta.y - 1, width: 2, height: 2 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={p.fPico}
                    colors={[p.corFato, "#FFF0CE"]} count={8} spread={44} />
        </div>
      )}
    </AbsoluteFill>
  );
};

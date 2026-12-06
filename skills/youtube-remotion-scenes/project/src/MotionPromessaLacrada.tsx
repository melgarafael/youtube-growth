import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Glifo } from "./glifosV2";
import { useFade } from "./kitAgenda";
import { ScrimBox } from "./scrimBox";
import { Caixa, FlashLocal, parseCaixa } from "./zonaAgenda";

const LARG = 410;
const ALT = 440;

const G = {
  fendaY: 90, fendaCx: 204, fendaMeia: 132,
  fichaCx: 156, fichaW: 132, fichaH: 100,
  fichaCyIni: 32,
  fichaCyFim: 300,
  bandCx: 204, bandTopoY: 352, bandBaseY: 404, bandMeiaT: 128, bandMeiaB: 104, bandRimY: 376,
  tagCx: 288, tagCy: 300,
  tieX: 222, tieY: 256,
  lacreCyIni: 150,
} as const;

export const promessaLacradaSchema = z.object({
  durF: z.number().default(99),

  impactFrame: z.number().default(84),

  fichaFrame: z.number().default(12),

  quedaF: z.number().default(16),

  etiquetaFrame: z.number().default(37),

  lacreFrame: z.number().default(52),

  zona: z.string().default("30,60,440,500"),
  scrim: z.number().default(0.92),

  feather: z.number().default(48),
  fadeOutF: z.number().default(9),

  tagGiro: z.number().default(168),
  tagTam: z.number().default(72),
  lacreTam: z.number().default(78),
  corFicha: z.string().default(KIN.gold),
  corBandeja: z.string().default(KIN.ink),
  corErro: z.string().default(KIN.red),
  corOco: z.string().default(KIN.ink),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof promessaLacradaSchema>;

const ZONA_PADRAO: Caixa = [30, 60, 440, 500];

const mix = (a: string, b: string, t: number) => {
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const [ar, ag, ab] = h(a);
  const [br, bg, bb] = h(b);
  const c = (x: number, y: number) => Math.round(x + (y - x) * Math.max(0, Math.min(1, t)));
  return `rgb(${c(ar, br)},${c(ag, bg)},${c(ab, bb)})`;
};

export const MotionPromessaLacrada: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useFade(p.durF, p.fadeOutF);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: 3.4, pulse: 0.14, flashDur: 7,
  });

  const zona = parseCaixa(p.zona, ZONA_PADRAO);
  const zw = zona[2] - zona[0];
  const zh = zona[3] - zona[1];
  const esc = Math.min(zw / LARG, zh / ALT);
  const offX = zona[0] + (zw - LARG * esc) / 2;
  const offY = zona[1] + (zh - ALT * esc) / 2;
  const abs = (lx: number, ly: number) => ({ x: offX + lx * esc, y: offY + ly * esc });

  const pFenda = interpolate(frame, [1, 9], [0, 1], { ...clamp, easing: OUT });
  const pBand = interpolate(frame, [4, 15], [0, 1], { ...clamp, easing: OUT });

  const quente = interpolate(frame, [p.fichaFrame - 6, p.fichaFrame], [0, 1], clamp);

  const fPousa = p.fichaFrame + p.quedaF;
  const tQueda = interpolate(frame, [p.fichaFrame, fPousa], [0, 1], clamp);
  const cyFicha = G.fichaCyIni + (G.fichaCyFim - G.fichaCyIni) * tQueda;
  const dy = cyFicha - G.fichaCyFim;
  const caindo = frame > p.fichaFrame && frame < fPousa;

  const baque = interpolate(frame, [fPousa, fPousa + 2, fPousa + 5], [1, 0.62, 1], clamp);

  const giro = interpolate(frame, [p.etiquetaFrame - 7, p.etiquetaFrame], [0, p.tagGiro], {
    ...clamp, easing: SNAP,
  });
  const travada = interpolate(frame, [p.etiquetaFrame - 4, p.etiquetaFrame + 2], [0, 1], clamp);
  const corTag = mix(p.corFicha, p.corErro, travada);

  const furo = ((7.6 - 12) / 24) * p.tagTam;
  const hx = G.tagCx + furo;
  const hy = G.tagCy + furo;

  const balanco = frame > p.impactFrame
    ? Math.sin((frame - p.impactFrame) * 0.62) * 11 * Math.exp(-(frame - p.impactFrame) / 14)
    : 0;

  const tLacre = interpolate(frame, [p.lacreFrame - 9, p.lacreFrame], [0, 1], {
    ...clamp, easing: SUCK,
  });
  const afunda = interpolate(frame, [p.lacreFrame, p.lacreFrame + 2, p.lacreFrame + 6],
    [0, 7, 0], { ...clamp, easing: OUT });
  const cyLacre = G.lacreCyIni + (G.fichaCyFim - G.lacreCyIni) * tLacre + afunda;
  const lacreVivo = interpolate(frame, [p.lacreFrame - 9, p.lacreFrame - 8], [0, 1], clamp);
  const acende = interpolate(frame, [p.lacreFrame, p.lacreFrame + 6], [0, 1], { ...clamp, easing: OUT });
  const cravou = interpolate(frame, [p.lacreFrame, p.lacreFrame + 2, p.lacreFrame + 6],
    [1, 0.955, 1], clamp);

  const tCede = interpolate(frame, [p.impactFrame - 4, p.impactFrame + 1], [0, 1], { ...clamp, easing: OUT });
  const tAbre = interpolate(frame, [p.impactFrame - 3, p.impactFrame + 10], [0, 1], { ...clamp, easing: OUT });
  const tOco = interpolate(frame, [p.impactFrame - 1, p.impactFrame + 8], [0, 1], { ...clamp, easing: OUT });

  const xE = G.fichaCx - G.fichaW / 2;
  const xD = G.fichaCx + G.fichaW / 2;
  const yT = G.fichaCyFim - G.fichaH / 2;
  const yB = G.fichaCyFim + G.fichaH / 2;
  const abre = 1 - 0.84 * tAbre;

  const centroAbs = abs(G.fichaCx, G.fichaCyFim);
  const rG = "b307-glow";

  const corpoFicha = (op: number, folhas: boolean) => (
    <g opacity={op}>
      {folhas && tAbre > 0.004 ? (
        <>
          <g transform={`translate(${xE} 0) scale(${abre} 1) translate(${-xE} 0)`} opacity={1 - 0.42 * tAbre}>
            <path d={`M ${xE} ${yT} H ${G.fichaCx} V ${yB} H ${xE} Z`}
                  fill={p.corFicha} fillOpacity={0.28 * (1 - tAbre)}
                  stroke={p.corFicha} strokeWidth={3.4} strokeLinejoin="round" />
          </g>
          <g transform={`translate(${xD} 0) scale(${abre} 1) translate(${-xD} 0)`} opacity={1 - 0.42 * tAbre}>
            <path d={`M ${G.fichaCx} ${yT} H ${xD} V ${yB} H ${G.fichaCx} Z`}
                  fill={p.corFicha} fillOpacity={0.28 * (1 - tAbre)}
                  stroke={p.corFicha} strokeWidth={3.4} strokeLinejoin="round" />
          </g>
        </>
      ) : folhas ? (
        <rect x={xE} y={yT} width={G.fichaW} height={G.fichaH} rx={6}
              fill={p.corFicha} fillOpacity={0.28} stroke={p.corFicha} strokeWidth={3.4} />
      ) : (
        <rect x={xE} y={yT} width={G.fichaW} height={G.fichaH} rx={6}
              fill="none" stroke={p.corFicha} strokeWidth={3.4} />
      )}
    </g>
  );

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <ScrimBox
        x={zona[0]} y={zona[1]} w={zw} h={zh}
        fadeL={p.feather} fadeR={p.feather} fadeT={p.feather} fadeB={p.feather}
        op={p.scrim * interpolate(frame, [0, 8], [0, 1], clamp) * fade}
      />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
           style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <GlowDefs id={rG} std={4} />
          <clipPath id="b307-boca">
            <rect x={0} y={G.fendaY + 3} width={LARG} height={ALT - G.fendaY} />
          </clipPath>
        </defs>

        <g transform={`translate(${offX + shakeX} ${offY + shakeY}) scale(${esc})`} opacity={fade}>
          <g opacity={0.55 * pFenda}>
            <path d={`M ${G.fendaCx - G.fendaMeia - 34} ${G.fendaY} H ${G.fendaCx - G.fendaMeia - 6}`}
                  stroke={p.corBandeja} strokeWidth={2} strokeDasharray="7 7" opacity={0.8} />
            <path d={`M ${G.fendaCx + G.fendaMeia + 6} ${G.fendaY} H ${G.fendaCx + G.fendaMeia + 34}`}
                  stroke={p.corBandeja} strokeWidth={2} strokeDasharray="7 7" opacity={0.8} />
          </g>
          <g opacity={pFenda}>
            <rect x={G.fendaCx - G.fendaMeia * pFenda} y={G.fendaY - 8}
                  width={2 * G.fendaMeia * pFenda} height={16} rx={8}
                  fill="none" stroke={p.corFicha} strokeWidth={2.6} opacity={0.52} />
            <path d={`M ${G.fendaCx - G.fendaMeia} ${G.fendaY - 8} V ${G.fendaY - 22}
                      M ${G.fendaCx + G.fendaMeia} ${G.fendaY - 8} V ${G.fendaY - 22}`}
                  stroke={p.corFicha} strokeWidth={2.6} strokeLinecap="round" opacity={0.4} />
            <path d={`M ${G.fendaCx - G.fendaMeia + 12} ${G.fendaY} H ${G.fendaCx + G.fendaMeia - 12}`}
                  stroke={p.corFicha} strokeWidth={3} strokeLinecap="round"
                  opacity={0.2 + 0.7 * quente} filter={`url(#${rG})`} />
          </g>

          <g opacity={0.78 * pBand * baque} stroke={p.corBandeja} fill="none"
             strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
            <path pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pBand}
                  d={`M ${G.bandCx - G.bandMeiaT} ${G.bandTopoY} H ${G.bandCx + G.bandMeiaT}
                      L ${G.bandCx + G.bandMeiaB} ${G.bandBaseY} H ${G.bandCx - G.bandMeiaB} Z`} />
            <path pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pBand} opacity={0.75}
                  d={`M ${G.bandCx - G.bandMeiaT + 14} ${G.bandRimY} H ${G.bandCx + G.bandMeiaT - 14}`} />
            <path opacity={0.8}
                  d={`M ${G.bandCx - G.bandMeiaT} ${G.bandTopoY} V ${G.bandTopoY - 18}
                      M ${G.bandCx + G.bandMeiaT} ${G.bandTopoY} V ${G.bandTopoY - 18}`} />
          </g>

          <g clipPath="url(#b307-boca)">
            {caindo && (
              <>
                <g transform={`translate(0 ${dy - 26})`}>{corpoFicha(0.07, false)}</g>
                <g transform={`translate(0 ${dy - 13})`}>{corpoFicha(0.15, false)}</g>
              </>
            )}

            <g transform={`translate(0 ${dy})`}>
              {tOco > 0.01 && (
                <g opacity={0.85 * tOco}
                   transform={`translate(${G.fichaCx} ${G.fichaCyFim}) scale(${1 + pulse * 0.5}) translate(${-G.fichaCx} ${-G.fichaCyFim})`}>
                  <rect x={xE + 10} y={yT + 10} width={G.fichaW - 20} height={G.fichaH - 20} rx={4}
                        fill="none" stroke={p.corOco} strokeWidth={2.2} strokeDasharray="9 8" />
                </g>
              )}

              <g transform={`translate(${G.fichaCx} ${G.fichaCyFim}) scale(1 ${cravou}) translate(${-G.fichaCx} ${-G.fichaCyFim})`}>
                {corpoFicha(1, true)}
                {tAbre < 0.02 && (
                  <path d={`M ${G.fichaCx} ${yT + 12} V ${yB - 12}`} stroke={p.corFicha}
                        strokeWidth={1.6} strokeDasharray="5 7" opacity={0.32} />
                )}
              </g>

              <g transform={`translate(${G.tieX} ${G.tieY}) rotate(${balanco}) translate(${-G.tieX} ${-G.tieY})`}>
                <path d={`M ${G.tieX} ${G.tieY} Q 234 286 ${hx} ${hy}`} fill="none"
                      stroke={corTag} strokeWidth={2.2} strokeLinecap="round" opacity={0.8} />
                <circle cx={G.tieX} cy={G.tieY} r={3.2} fill={p.corFicha} opacity={0.9} />
                <g transform={`translate(${hx} ${hy}) rotate(${giro}) translate(${-hx} ${-hy})`}>
                  <Glifo nome="etiquetapreco" cor={corTag} tam={p.tagTam}
                         x={G.tagCx} y={G.tagCy} peso={2.4} opacidade={0.95} />
                </g>
              </g>

              {lacreVivo > 0.01 && (
                <g opacity={lacreVivo * (1 - tCede)} transform={`translate(0 ${-44 * tCede}) rotate(${-9 * tCede} ${G.fichaCx} ${G.fichaCyFim})`}>
                  {tLacre < 0.98 && (
                    <g opacity={0.18 * tLacre} transform={`translate(0 ${-16 - 18 * tLacre})`}>
                      <Glifo nome="lacre" cor={p.corFicha} tam={p.lacreTam}
                             x={G.fichaCx} y={cyLacre} peso={2.4} />
                    </g>
                  )}
                  <g transform={`translate(${G.fichaCx} ${cyLacre}) scale(${1 + 0.3 * tCede}) translate(${-G.fichaCx} ${-cyLacre})`}>
                    <Glifo nome="lacre" cor={mix(p.corFicha, p.corErro, tCede)} tam={p.lacreTam}
                           x={G.fichaCx} y={cyLacre} peso={2.6 + 0.8 * acende}
                           filtro={acende > 0.05 ? `url(#${rG})` : undefined} />
                  </g>
                </g>
              )}
            </g>
          </g>
        </g>
      </svg>

      <div style={{ position: "absolute", left: centroAbs.x, top: centroAbs.y, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                  colors={[p.corFicha, p.corErro]} count={9} spread={72} />
      </div>
      <FlashLocal x={centroAbs.x} y={centroAbs.y} r={132}
                  opacity={flash * 0.5 * fade} color={p.corErro} />
    </AbsoluteFill>
  );
};

export const promessaLacradaDefaults: Props = {
  durF: 99,
  impactFrame: 84,
  fichaFrame: 12,
  quedaF: 16,
  etiquetaFrame: 37,
  lacreFrame: 52,
  zona: "30,60,440,500",
  scrim: 0.92,
  feather: 48,
  fadeOutF: 9,
  tagGiro: 168,
  tagTam: 72,
  lacreTam: 78,
  corFicha: KIN.gold,
  corBandeja: KIN.ink,
  corErro: KIN.red,
  corOco: KIN.ink,
  transparent: true,
};

import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { useFade } from "./kitAgenda";
import { MORTO, Rastro } from "./kitB3";

const W = 600, H = 680;

const NO = { cx: 300, cy: 258, r: 74 };
const D_PLUG = NO.r + 30;
const R_PLUG = 15;
const ANGS = [-90, 0, 90, 180];
const COL_Y = 430, COL_H = 178, COL_W = 149, COL_GAP = 20;
const COL_X = [56, 225, 394];
const CARD_W = 110, CARD_H = 42, CARD_Y = 492;
const rad = (g: number) => (g * Math.PI) / 180;
const pol = (a: number, d: number): [number, number] => [NO.cx + d * Math.cos(rad(a)), NO.cy + d * Math.sin(rad(a))];

const balao = (w: number, h: number, cai: boolean) => {
  const x0 = -w / 2, y0 = -h / 2, x1 = w / 2, y1 = h / 2, r = 16;
  const corpo = `M ${x0 + r} ${y0} L ${x1 - r} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y0 + r} L ${x1} ${y1 - r} A ${r} ${r} 0 0 1 ${x1 - r} ${y1} L ${x0 + r} ${y1} A ${r} ${r} 0 0 1 ${x0} ${y1 - r} L ${x0} ${y0 + r} A ${r} ${r} 0 0 1 ${x0 + r} ${y0} Z`;
  const rabo = cai
    ? `M -14 ${y1} L 0 ${y1 + 22} L 14 ${y1} Z`
    : `M ${x0} -6 L ${x0 - 24} 4 L ${x0} 18 Z`;
  return corpo + " " + rabo;
};

const ETIQUETA = "M -26 -26 L 10 -26 L 30 -6 L -6 30 L -26 10 Z";

export const agenteAcionaSchema = z.object({

  fAtender: z.number().default(53),

  fResponder: z.number().default(74),

  fVender: z.number().default(86),

  fFunil: z.number().default(97),
  impactFrame: z.number().default(97),
  durF: z.number().default(126),
  zx: z.number().default(80),
  zy: z.number().default(260),

  placa: z.number().default(0.92),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof agenteAcionaSchema>;

export const MotionAgenteAciona: React.FC<Props> = ({
  fAtender, fResponder, fVender, fFunil, impactFrame, durF, zx, zy, placa, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const op = useFade(durF);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 2.6, pulse: 0.06 });

  const C_NO = 2 * Math.PI * NO.r;
  const pNo = interpolate(frame, [0, 14], [0, 1], { ...clamp, easing: OUT });
  const pPlug = (i: number) => interpolate(frame - (6 + i * 4), [0, 7], [0, 1], { ...clamp, easing: SNAP });
  const pCol = (i: number) => interpolate(frame - (4 + i * 4), [0, 9], [0, 1], { ...clamp, easing: OUT });
  const pTrilho = interpolate(frame - 16, [0, 12], [0, 1], { ...clamp, easing: OUT });

  const tCai = interpolate(frame - (fAtender - 16), [0, 16], [0, 1], { ...clamp, easing: SUCK });
  const yBalao = interpolate(tCai, [0, 1], [-140, 79]);
  const vBalao = tCai > 0 && tCai < 1 ? (yBalao - interpolate(interpolate(frame - 1 - (fAtender - 16), [0, 16], [0, 1], { ...clamp, easing: SUCK }), [0, 1], [-140, 79])) : 0;

  const engole = interpolate(frame - fAtender, [0, 7], [0, 1], { ...clamp, easing: SUCK });
  const escBalao = interpolate(tCai, [0, 0.25], [0.6, 1], clamp) * (1 - 0.88 * engole);
  const opBalao = interpolate(tCai, [0, 0.12], [0, 1], clamp) * (1 - engole);
  const bateNo = spring({ frame: frame - fAtender, fps, config: { damping: 9, mass: 0.5, stiffness: 210 } });
  const escNo = frame >= fAtender ? interpolate(bateNo, [0, 0.45, 1], [1, 1.13, 1], clamp) : 1;

  const tSai = interpolate(frame - fResponder, [0, 20], [0, 1], { ...clamp, easing: OUT });
  const [pxOut, pyOut] = pol(0, D_PLUG);
  const xSai = interpolate(tSai, [0, 1], [pxOut, 466]);
  const ySai = interpolate(tSai, [0, 1], [pyOut, 168]);
  const tSaiAnt = interpolate(frame - 1 - fResponder, [0, 20], [0, 1], { ...clamp, easing: OUT });
  const vxSai = xSai - interpolate(tSaiAnt, [0, 1], [pxOut, 466]);
  const vySai = ySai - interpolate(tSaiAnt, [0, 1], [pyOut, 168]);
  const opSai = frame >= fResponder ? interpolate(frame - fResponder, [0, 4], [0, 1], clamp) : 0;
  const escSai = interpolate(tSai, [0, 0.3], [0.55, 1], clamp);

  const pSelo = spring({ frame: frame - fVender, fps, config: { damping: 10, mass: 0.5, stiffness: 200 } });
  const escSelo = frame >= fVender ? interpolate(pSelo, [0, 0.55, 1], [0.2, 1.22, 1], clamp) : 0;
  const rotSelo = interpolate(pSelo, [0, 1], [-52, -18], clamp);
  const tPulsoV = interpolate(frame - (fVender + 3), [0, 10], [0, 1], { ...clamp, easing: SUCK });
  const [pxD, pyD] = pol(90, D_PLUG);
  const yPulsoV = interpolate(tPulsoV, [0, 1], [pyD, COL_Y]);
  const pulsoVivo = frame >= fVender + 3 && frame <= fVender + 13;

  const acende = interpolate(frame - fFunil, [0, 8], [0, 1], { ...clamp, easing: OUT });
  const pSalto = spring({ frame: frame - fFunil, fps, config: { damping: 12, mass: 0.6, stiffness: 190 } });
  const xCard = frame >= fFunil
    ? interpolate(pSalto, [0, 1], [COL_X[0] + 20, COL_X[1] + 20], clamp)
    : COL_X[0] + 20;
  const yCard = CARD_Y - 34 * Math.sin(Math.PI * Math.min(1, Math.max(0, pSalto)));
  const opCard = interpolate(frame - 30, [0, 8], [0, 1], clamp);

  const fVida = fFunil + 10;
  const respira = frame >= fVida ? 0.4 + 0.24 * (1 + Math.sin(((frame - fVida) / 30) * Math.PI * 2)) : 0.34;
  const tCorr = frame >= fVida ? ((frame - fVida) % 34) / 34 : -1;

  const plugAceso = (i: number) =>
    i === 0 ? interpolate(frame - fAtender, [0, 5], [0, 1], clamp)
    : i === 1 ? interpolate(frame - fResponder, [0, 5], [0, 1], clamp)
    : i === 2 ? interpolate(frame - (fVender + 3), [0, 5], [0, 1], clamp)
    : 0;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, opacity: op, transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`, transformOrigin: `${zx + W / 2}px ${zy + H / 2}px` }}>
        <defs>
          <GlowDefs id="aaGlow" std={4.5} />
          <linearGradient id="aaPulso" gradientUnits="userSpaceOnUse" x1={0} y1={yPulsoV} x2={0} y2={yPulsoV + 54}>
            <stop offset="0%" stopColor={KIN.green} stopOpacity="1" />
            <stop offset="100%" stopColor={KIN.green} stopOpacity="0" />
          </linearGradient>
          <filter id="aaFeather" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation={26} />
          </filter>
        </defs>

        <g transform={`translate(${zx} ${zy})`}>
          {placa > 0.01 && (
            <>
              <rect x={14} y={14} width={W - 28} height={H - 28} rx={30} fill="#070A0E" opacity={placa * 0.62} filter="url(#aaFeather)" />
              <rect x={26} y={26} width={W - 52} height={H - 52} rx={26} fill="#070A0E" opacity={placa} />
            </>
          )}

          {COL_X.map((x, i) => {
            const cor = acende > 0.02 ? KIN.gold : MORTO;
            return (
              <g key={`c${i}`} opacity={pCol(i)}>
                <rect x={x} y={COL_Y} width={COL_W} height={COL_H} rx={14}
                  fill={KIN.gold} fillOpacity={acende * 0.07}
                  stroke={cor} strokeWidth={acende > 0.02 ? 3 : 2.5}
                  strokeDasharray={acende > 0.5 ? undefined : "12 10"}
                  strokeOpacity={acende > 0.02 ? 0.45 + 0.55 * acende : 0.85}
                  filter={acende > 0.5 ? "url(#aaGlow)" : undefined} />
                <line x1={x + 20} y1={COL_Y + 30} x2={x + COL_W - 20} y2={COL_Y + 30}
                  stroke={cor} strokeWidth={5} strokeLinecap="round" opacity={0.3 + 0.6 * acende} />
              </g>
            );
          })}
          <g opacity={opCard}>
            <rect x={xCard} y={yCard} width={CARD_W} height={CARD_H} rx={11}
              fill={KIN.gold} fillOpacity={0.16} stroke={KIN.gold} strokeWidth={3} filter="url(#aaGlow)" />
            <line x1={xCard + 16} y1={yCard + 17} x2={xCard + CARD_W - 40} y2={yCard + 17} stroke={KIN.gold} strokeWidth={4} strokeLinecap="round" opacity={0.9} />
            <line x1={xCard + 16} y1={yCard + 31} x2={xCard + CARD_W - 62} y2={yCard + 31} stroke={KIN.gold} strokeWidth={4} strokeLinecap="round" opacity={0.55} />
          </g>

          <line x1={NO.cx} y1={pyD} x2={NO.cx} y2={COL_Y}
            stroke={acende > 0.3 ? KIN.gold : MORTO} strokeWidth={4} strokeLinecap="round"
            strokeDasharray={98} strokeDashoffset={98 * (1 - pTrilho)} opacity={0.55 + 0.45 * acende} />
          {tCorr >= 0 && (
            <circle cx={NO.cx} cy={interpolate(tCorr, [0, 1], [pyD, COL_Y])} r={5} fill={KIN.gold} filter="url(#aaGlow)" opacity={0.9} />
          )}
          {pulsoVivo && (
            <line x1={NO.cx} y1={yPulsoV} x2={NO.cx} y2={yPulsoV + 54} stroke="url(#aaPulso)" strokeWidth={9} strokeLinecap="round" />
          )}

          <g transform={`translate(${NO.cx} ${NO.cy}) scale(${escNo}) translate(${-NO.cx} ${-NO.cy})`}>
            <circle cx={NO.cx} cy={NO.cy} r={NO.r} fill={KIN.cyan} fillOpacity={0.06 + 0.05 * respira} />
            <circle cx={NO.cx} cy={NO.cy} r={NO.r} fill="none" stroke={KIN.cyan} strokeWidth={5}
              strokeDasharray={C_NO} strokeDashoffset={C_NO * (1 - pNo)} filter="url(#aaGlow)" opacity={0.75 + 0.25 * respira} />
            <circle cx={NO.cx} cy={NO.cy} r={NO.r - 22} fill="none" stroke={KIN.cyan} strokeWidth={2.5}
              strokeDasharray="10 14" opacity={0.35 + 0.4 * respira} />
            <circle cx={NO.cx} cy={NO.cy} r={13} fill={KIN.cyan} opacity={0.55 + 0.45 * respira} filter="url(#aaGlow)" />
            {ANGS.map((a, i) => {
              const [x0, y0] = pol(a, NO.r + 2);
              const [x1, y1] = pol(a, D_PLUG - R_PLUG);
              const [cx, cy] = pol(a, D_PLUG);
              const on = plugAceso(i);
              return (
                <g key={`p${i}`} opacity={pPlug(i)}>
                  <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={on > 0.02 ? KIN.cyan : MORTO} strokeWidth={5} strokeLinecap="round" opacity={0.6 + 0.4 * on} />
                  <circle cx={cx} cy={cy} r={R_PLUG} fill={KIN.cyan} fillOpacity={on * 0.5}
                    stroke={on > 0.02 ? KIN.cyan : MORTO} strokeWidth={4}
                    filter={on > 0.4 ? "url(#aaGlow)" : undefined} opacity={0.7 + 0.3 * on} />
                </g>
              );
            })}
          </g>

          {opBalao > 0.01 && (
            <>
              <Rastro x={NO.cx} y={yBalao + 40} vx={0} vy={vBalao} cor={KIN.paper} r={16} />
              <g transform={`translate(${NO.cx} ${yBalao}) scale(${escBalao})`} opacity={opBalao}>
                <path d={balao(116, 76, true)} fill={KIN.paper} fillOpacity={0.14} stroke={KIN.paper} strokeWidth={4} strokeLinejoin="round" />
                <line x1={-32} y1={-12} x2={32} y2={-12} stroke={KIN.paper} strokeWidth={5} strokeLinecap="round" opacity={0.8} />
                <line x1={-32} y1={8} x2={10} y2={8} stroke={KIN.paper} strokeWidth={5} strokeLinecap="round" opacity={0.5} />
              </g>
            </>
          )}

          {opSai > 0.01 && (
            <>
              <Rastro x={xSai} y={ySai} vx={vxSai} vy={vySai} cor={KIN.cyan} r={20} />
              <g transform={`translate(${xSai} ${ySai}) scale(${escSai})`} opacity={opSai}>
                <path d={balao(104, 68, false)} fill={KIN.cyan} fillOpacity={0.16} stroke={KIN.cyan} strokeWidth={4} strokeLinejoin="round" filter="url(#aaGlow)" />
                <line x1={-28} y1={-10} x2={28} y2={-10} stroke={KIN.cyan} strokeWidth={5} strokeLinecap="round" opacity={0.85} />
                <line x1={-28} y1={8} x2={6} y2={8} stroke={KIN.cyan} strokeWidth={5} strokeLinecap="round" opacity={0.55} />
              </g>
            </>
          )}
          {escSelo > 0.01 && (
            <g transform={`translate(${xSai + 48} ${ySai - 42}) scale(${escSelo}) rotate(${rotSelo})`}>
              <path d={ETIQUETA} fill={KIN.green} fillOpacity={0.2} stroke={KIN.green} strokeWidth={5} strokeLinejoin="round" filter="url(#aaGlow)" />
              <circle cx={-14} cy={-14} r={6.5} fill="none" stroke={KIN.green} strokeWidth={4} />
            </g>
          )}
        </g>
      </svg>

      {flash > 0.002 && (
        <div style={{ position: "absolute", left: zx + 20, top: zy + COL_Y - 90, width: W - 40, height: COL_H + 180, borderRadius: 40, overflow: "hidden", opacity: op }}>
          <Flash opacity={flash} color={KIN.gold} at="42% 50%" />
        </div>
      )}
      <div style={{ position: "absolute", left: zx + COL_X[1] + 20 + CARD_W / 2, top: zy + CARD_Y + CARD_H / 2, width: 0, height: 0, opacity: op }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.gold, KIN.green]} count={10} spread={120} />
      </div>
    </AbsoluteFill>
  );
};

export const agenteAcionaDefaults: Props = {
  fAtender: 53,
  fResponder: 74,
  fVender: 86,
  fFunil: 97,
  impactFrame: 97,
  durF: 126,
  zx: 80,
  zy: 260,
  placa: 0.92,
  transparent: true,
};

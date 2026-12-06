import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SUCK, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const terrenoAlugadoSchema = z.object({
  durF: z.number(),

  beats: z.array(z.number()),

  labels: z.array(z.string()),
});
export type TerrenoAlugadoProps = z.infer<typeof terrenoAlugadoSchema>;
export const terrenoAlugadoDefaults: TerrenoAlugadoProps = {
  durF: 482,
  beats: [19, 40, 127, 141, 167, 178, 206, 277, 291, 319, 346, 362, 391, 428],
  labels: ["DE GRAÇA", "TERRENO", "VPS", "PARCEIRO", "COMISSÃO", "CANAL"],
};

const SW = 5;
const CANAL = { x: 250, y: 430 };
const PARC = { x: 1670, y: 420 };
const AR = { x: 960, y: 370 };
const CHAO = { x: 960, y: 700 };
const LOTE = "M 600 870 H 1290 L 1400 745 H 710 Z";
const FONT = { fontFamily: SANS, fontWeight: 800, textAnchor: "middle" as const, dominantBaseline: "central" as const };

export const MotionTerrenoAlugado: React.FC<TerrenoAlugadoProps> = ({ durF, beats, labels }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [bEnt, bGraca, bAlugar, bTerreno, bColocar, bPouso, bSob, bParc, bForn, bVps, bGanha, bCom, bViaja, bCanal] = beats;
  const imp1 = Math.min(bSob, durF - 8);
  const imp2 = Math.min(bCanal, durF - 8);
  const i1 = useImpact(frame, fps, imp1, { shake: 4, pulse: 0.12 });
  const i2 = useImpact(frame, fps, imp2, { shake: 4, pulse: 0.18 });
  const sp = (f: number, d = 10) => spring({ frame: frame - f, fps, config: { damping: d, mass: 0.6, stiffness: 160 } });

  const sai = interpolate(frame - bEnt, [0, bGraca - bEnt], [0, 1], { ...clamp, easing: OUT });
  const desce = interpolate(frame - bColocar, [0, bPouso - bColocar], [0, 1], { ...clamp, easing: SUCK });
  const boia = (1 - desce) * Math.sin(frame * 0.12) * 10;
  const casaX = interpolate(sai, [0, 1], [CANAL.x + 60, AR.x]);
  const casaY = interpolate(sai, [0, 1], [CANAL.y, AR.y]) + desce * (CHAO.y - AR.y) + boia;
  const casaS = interpolate(sai, [0, 1], [0.2, 1]) * (1 + 0.12 * sp(bPouso, 8) * (1 - sp(bPouso + 5, 14)) + i1.pulse * 0.5);
  const tagSwing = Math.sin(frame * 0.15) * 7;

  const loteDraw = interpolate(frame - bAlugar, [0, bTerreno - bAlugar], [0, 1], clamp);
  const aceso = frame >= bTerreno;
  const band = sp(bSob, 9);
  const linha = interpolate(frame - bForn, [0, bVps - bForn], [0, 1], { ...clamp, easing: OUT });

  const t = interpolate(frame - bViaja, [0, bCanal - bViaja], [0, 1], { ...clamp, easing: SUCK });
  const P0 = { x: PARC.x, y: PARC.y - 235 }, P1 = { x: 960, y: -40 }, P2 = { x: CANAL.x, y: CANAL.y - 40 };
  const moedaX = (1 - t) * (1 - t) * P0.x + 2 * (1 - t) * t * P1.x + t * t * P2.x;
  const moedaY = (1 - t) * (1 - t) * P0.y + 2 * (1 - t) * t * P1.y + t * t * P2.y + (t === 0 ? Math.sin(frame * 0.2) * 6 : 0);
  const moedaS = sp(bGanha, 8) * (frame >= bCanal ? Math.max(0, 1 - (frame - bCanal) / 5) : 1);

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.gold} />
      <AbsoluteFill style={{ transform: `translate(${i1.shakeX + i2.shakeX}px, ${i1.shakeY + i2.shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="ta-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <g filter="url(#ta-glow)" strokeLinecap="round" strokeLinejoin="round">
            <path d={LOTE} fill="none" stroke={KIN.grid} strokeWidth={4} strokeDasharray="16 16" strokeDashoffset={-frame * 0.7} />
            {frame >= bAlugar ? (
              <>
                <path d={LOTE} fill={aceso ? `${KIN.gold}${Math.round(26 + 14 * Math.sin(frame * 0.18)).toString(16).padStart(2, "0")}` : "none"}
                  stroke={KIN.gold} strokeWidth={SW + 1} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - loteDraw} />
                {[[600, 870], [1290, 870], [1400, 745], [710, 745]].map(([x, y], k) => (
                  <path key={k} d={`M ${x} ${y} v ${-46 * Math.min(1, sp(bAlugar + k * 3))}`} stroke={KIN.gold} strokeWidth={8} />
                ))}
              </>
            ) : null}
            {aceso ? (
              <text {...FONT} x={950} y={950} fontSize={62 * Math.min(1.1, sp(bTerreno, 8))} fill={KIN.gold} letterSpacing={5}>
                {labels[1]}
              </text>
            ) : null}
            {frame >= bGraca + 20 && frame < bPouso ? (
              <path d={`M ${AR.x} ${AR.y + 150} V ${AR.y + 290} m -26 -30 l 26 30 l 26 -30`} fill="none" stroke={KIN.ink} strokeWidth={5}
                strokeDasharray="14 14" strokeDashoffset={-frame * 1.6} opacity={(1 - desce) * (0.45 + 0.4 * Math.sin(frame * 0.25))} />
            ) : null}

            <g transform={`translate(${CANAL.x} ${CANAL.y}) scale(${1 + i2.pulse + 0.02 * Math.sin(frame * 0.14)})`}>
              <rect x={-120} y={-80} width={180} height={160} rx={18} fill={KIN.bg} stroke={KIN.paper} strokeWidth={SW} />
              <path d="M 60 -28 L 130 -70 V 70 L 60 28" fill={KIN.bg} stroke={KIN.paper} strokeWidth={SW} />
              <circle cx={-30} cy={0} r={38} fill="none" stroke={KIN.paper} strokeWidth={SW} />
              <circle cx={-88} cy={-52} r={8} fill={KIN.red} opacity={Math.sin(frame * 0.3) > 0 ? 1 : 0.3} />
              {frame >= bCanal ? (
                <text {...FONT} x={0} y={150} fontSize={56 * Math.min(1.12, sp(bCanal, 8))} fill={KIN.green} letterSpacing={4}>
                  {labels[5]}
                </text>
              ) : null}
            </g>
            {frame >= bEnt && frame < bColocar ? (
              <path d={`M ${CANAL.x + 150} ${CANAL.y - 20} Q 560 300 ${AR.x - 190} ${AR.y}`} fill="none" stroke={KIN.green} strokeWidth={4}
                strokeDasharray="6 20" strokeDashoffset={-frame * 2.4} opacity={0.7 * sai} />
            ) : null}

            {frame >= bParc ? (
              <g transform={`translate(${PARC.x} ${PARC.y}) scale(${Math.min(1.08, sp(bParc, 9))})`}>
                <rect x={-100} y={-150} width={200} height={290} rx={10} fill={KIN.bg} stroke={KIN.cyan} strokeWidth={SW} />
                {[-100, -30, 40].map((y, k) => (
                  <g key={y}>
                    <rect x={-74} y={y} width={148} height={46} rx={6} fill="none" stroke={KIN.cyan} strokeWidth={4} />
                    <circle cx={-50} cy={y + 23} r={6} fill={KIN.green} opacity={0.35 + 0.65 * Math.max(0, Math.sin(frame * 0.3 - k * 1.5))} />
                    <path d={`M -24 ${y + 23} H 52`} stroke={KIN.cyan} strokeWidth={4} />
                  </g>
                ))}
                <text {...FONT} x={0} y={196} fontSize={52} fill={KIN.cyan} letterSpacing={3}>{labels[3]}</text>
              </g>
            ) : (
              <g stroke={KIN.grid} strokeWidth={3} fill="none">
                {[-1, 1].flatMap((sx) => [-1, 1].map((sy) => (
                  <path key={`${sx}${sy}`} d={`M ${PARC.x + sx * 100} ${PARC.y - 5 + sy * 145} v ${-sy * 30} m 0 ${sy * 30} h ${-sx * 30}`} />
                )))}
              </g>
            )}
            {frame >= bForn ? (
              <path d={`M ${PARC.x - 40} ${PARC.y + 240} Q 1600 700 1440 790`} fill="none" stroke={KIN.cyan} strokeWidth={5}
                pathLength={1} strokeDasharray={`${linha} 1`} />
            ) : null}
            {frame >= bVps ? (
              <g transform={`translate(1300 800) scale(${Math.min(1.1, sp(bVps, 8))})`}>
                <path d="M 0 0 V -150" stroke={KIN.cyan} strokeWidth={7} />
                <rect x={-88} y={-212} width={176} height={84} rx={8} fill={KIN.bg} stroke={KIN.cyan} strokeWidth={SW} />
                <text {...FONT} x={0} y={-168} fontSize={54} fill={KIN.cyan} letterSpacing={3}>{labels[2]}</text>
              </g>
            ) : null}

            {frame >= bEnt ? (
              <g transform={`translate(${casaX} ${casaY}) scale(${casaS})`}>
                {frame >= bSob ? (
                  <g>
                    <path d={`M 0 -190 V ${-190 - 150 * Math.min(1, band)}`} stroke={KIN.paper} strokeWidth={6} />
                    <path d={`M 0 ${-190 - 150 * Math.min(1, band)} q 40 ${-14 + 8 * Math.sin(frame * 0.3)} 80 0 t 70 0 v 62 q -35 ${10 * Math.sin(frame * 0.3)} -70 0 t -80 0 Z`}
                      fill={`${KIN.gold}55`} stroke={KIN.gold} strokeWidth={SW} opacity={Math.min(1, band)} />
                  </g>
                ) : null}
                <path d="M -160 -70 L 0 -190 L 160 -70" fill="none" stroke={KIN.green} strokeWidth={SW + 2} />
                <rect x={-125} y={-70} width={250} height={155} fill={KIN.bg} stroke={KIN.green} strokeWidth={SW} />
                <rect x={-30} y={-5} width={60} height={90} fill="none" stroke={KIN.green} strokeWidth={4} />
                <rect x={-100} y={-35} width={48} height={48} fill={`${KIN.green}33`} stroke={KIN.green} strokeWidth={4} />
                <rect x={52} y={-35} width={48} height={48} fill={`${KIN.green}33`} stroke={KIN.green} strokeWidth={4} />
                {frame >= bGraca ? (
                  <g transform={`translate(-125 -60) rotate(${tagSwing}) scale(${Math.min(1.1, sp(bGraca, 8))})`}>
                    <path d="M 0 0 L -60 40" stroke={KIN.paper} strokeWidth={4} />
                    <path d="M -60 40 l -34 -40 h -290 v 80 h 290 Z" fill={KIN.bg} stroke={KIN.paper} strokeWidth={SW} />
                    <text {...FONT} x={-240} y={42} fontSize={48} fill={KIN.paper} letterSpacing={2}>{labels[0]}</text>
                  </g>
                ) : null}
              </g>
            ) : null}

            {frame >= bGanha && moedaS > 0.01 ? (
              <g transform={`translate(${moedaX} ${moedaY}) scale(${moedaS})`}>
                <circle r={50} fill={`${KIN.green}33`} stroke={KIN.green} strokeWidth={SW + 1} />
                <circle r={34} fill="none" stroke={KIN.green} strokeWidth={3} strokeDasharray="8 8" transform={`rotate(${frame * 3})`} />
                <path d="M 0 -18 V 18 M -12 -8 H 12 M -12 8 H 12" stroke={KIN.green} strokeWidth={5} />
                {frame >= bCom ? (
                  <text {...FONT} x={t > 0 ? 0 : -40} y={t > 0 ? 100 : -98} fontSize={52} fill={KIN.green} letterSpacing={3} opacity={sp(bCom, 14)}>
                    {labels[4]}
                  </text>
                ) : null}
              </g>
            ) : null}
            {frame >= bCanal ? (
              <path d={`M ${P0.x} ${P0.y} Q ${P1.x} ${P1.y} ${P2.x} ${P2.y}`} fill="none" stroke={KIN.green} strokeWidth={5}
                strokeDasharray="8 26" strokeDashoffset={frame * 3} opacity={0.75} />
            ) : null}
          </g>
        </svg>
        <div style={{ position: "absolute", left: CHAO.x, top: CHAO.y - 300 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={imp1} colors={[KIN.gold, KIN.green]} count={14} spread={220} />
        </div>
        <div style={{ position: "absolute", left: CANAL.x, top: CANAL.y }}>
          <Ricochet frame={frame} fps={fps} impactFrame={imp2} colors={[KIN.green, KIN.gold]} count={16} spread={240} />
        </div>
      </AbsoluteFill>
      <Flash opacity={i1.flash * 0.6} color={KIN.gold} at="50% 40%" />
      <Flash opacity={i2.flash * 0.7} color={KIN.green} at="13% 40%" />
    </AbsoluteFill>
  );
};

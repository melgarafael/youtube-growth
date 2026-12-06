import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const avaliadorDesligaSchema = z.object({
  durF: z.number(),

  beats: z.array(z.number()),

  impactFrame: z.number(),
});
export type AvaliadorDesligaProps = z.infer<typeof avaliadorDesligaSchema>;
export const avaliadorDesligaDefaults: AvaliadorDesligaProps = {
  durF: 517,
  beats: [88, 148, 223, 254, 422],
  impactFrame: 486,
};

const WY = 690;
const PH = { x: 330, y: WY };
const C = { x: 1590, y: WY, r: 120 };
const X0 = 430, X1 = 1450, XM = 940;
const EV = { x: 940, y: 270, r: 92 };
const TM = { x: 500, y: 250 };
const SC = { x: 1380, y: 300, r: 110 };

const mix = (hex: string, on: number, other: string) => (on > 0.5 ? other : hex);

export const MotionAvaliadorDesliga: React.FC<AvaliadorDesligaProps> = ({ durF, beats, impactFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [bAval, bMotor, bTemp, bScore, bEnrola] = beats;
  const imp = Math.min(impactFrame, durF - 8);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, imp, { shake: 6, pulse: 0.2 });
  const cut = frame >= imp;
  const boost = interpolate(frame - imp, [0, 3, 24], [0, 1, 0.4], clamp);
  const recua = interpolate(frame - imp, [0, 12], [0, 1], { ...clamp, easing: OUT });
  const sp = (b: number) => (frame >= b ? spring({ frame: frame - b, fps, config: { damping: 11, mass: 0.6, stiffness: 150 } }) : 0);
  const lab = (b: number) => interpolate(frame - b, [0, 7], [0, 1], clamp);
  const enr = interpolate(frame - bEnrola, [0, 16], [0, 1], { ...clamp, easing: OUT });
  const aval = sp(bAval);
  const motor = interpolate(frame - bMotor, [0, 20], [0, 1], clamp);
  const temp = sp(bTemp);
  const score = sp(bScore);
  const alerta = enr > 0.5;

  const metade = (lado: 0 | 1) => {
    const a = lado === 0 ? X0 : XM, b = lado === 0 ? XM : X1;
    const tMax = lado === 0 ? 1 - recua : 1, tMin = lado === 0 ? 0 : recua;
    const pts: string[] = [];
    for (let k = 0; k <= 70; k++) {
      const u = k / 70;
      if (u < tMin || u > tMax) continue;
      const env = Math.min(1, u * 5, (1 - u) * 5);
      const wx = a + (b - a) * u;
      const wy = WY + Math.sin(u * 8 * Math.PI - (lado === 0 ? 1 : -1) * frame * 0.42) * 30 * env;
      if (lado === 1) { pts.push(`${wx.toFixed(1)} ${wy.toFixed(1)}`); continue; }
      const th = u * 2 * Math.PI * 6 - frame * 0.38;
      const sx = wx + 40 * env * Math.cos(th), sy = WY + 44 * env * Math.sin(th);
      pts.push(`${(wx + (sx - wx) * enr).toFixed(1)} ${(wy + (sy - wy) * enr).toFixed(1)}`);
    }
    return pts.length > 1 ? `M ${pts.join(" L ")}` : null;
  };
  const ondaTel = metade(0), ondaAg = metade(1);

  const livre = EV.x + 330 * Math.sin((frame - bAval) * 0.075);
  const travado = 690 + 40 * Math.sin(frame * 0.5);
  const preCorte = interpolate(frame - (imp - 8), [0, 8], [0, 1], clamp);
  const scanX = (livre + (travado - livre) * enr) * (1 - preCorte) + XM * preCorte;
  const corAval = mix(KIN.gold, enr, KIN.red);
  const olhar = Math.max(-26, Math.min(26, (scanX - EV.x) * 0.09));

  const nivel = (0.6 + 0.28 * Math.sin((frame - bTemp) * 0.13)) * (1 - enr) + (0.1 + 0.03 * Math.sin(frame * 0.8)) * enr;
  const gira = interpolate(frame - bScore, [0, 10, 22], [0, 1, 0.72], clamp);
  const val = (gira + 0.12 * Math.sin((frame - bScore) * 0.15) * (frame > bScore + 22 ? 1 : 0)) * (1 - enr) + (0.08 + 0.03 * Math.sin(frame * 0.9)) * enr;
  const ang = Math.PI * (1 - Math.max(0.02, Math.min(0.98, val)));
  const arco = (v0: number, v1: number) => {
    const p = (v: number) => `${(SC.r * Math.cos(Math.PI * (1 - v))).toFixed(1)} ${(-SC.r * Math.sin(Math.PI * (1 - v))).toFixed(1)}`;
    return `M ${p(v0)} A ${SC.r} ${SC.r} 0 0 1 ${p(v1)}`;
  };

  const respira = 1 + 0.03 * Math.sin(frame * 0.16) + (cut ? pulse + 0.1 * recua : 0);
  const corTel = cut ? KIN.ink : KIN.paper;
  const txt = { textAnchor: "middle" as const, dominantBaseline: "central" as const, fontFamily: SANS, fontWeight: 800, letterSpacing: 3 };

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="ad-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <radialGradient id="ad-core">
              <stop offset="0%" stopColor={KIN.cyan} stopOpacity={0.6} />
              <stop offset="60%" stopColor={KIN.cyan} stopOpacity={0.15} />
              <stop offset="100%" stopColor={KIN.cyan} stopOpacity={0} />
            </radialGradient>
            <linearGradient id="ad-beam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={corAval} stopOpacity={0.5} />
              <stop offset="100%" stopColor={corAval} stopOpacity={0.06} />
            </linearGradient>
          </defs>

          <g filter="url(#ad-glow)">
            {aval > 0.5 && !cut ? (
              <g>
                <path d={`M ${EV.x - 22 + olhar} ${EV.y + EV.r - 6} L ${scanX - 95} ${WY - 62} H ${scanX + 95} L ${EV.x + 22 + olhar} ${EV.y + EV.r - 6} Z`}
                  fill="url(#ad-beam)" />
                <rect x={scanX - 95} y={WY - 62} width={190} height={124} rx={12} fill="none" stroke={corAval} strokeWidth={4}
                  strokeDasharray="26 18" strokeDashoffset={-frame * 2} />
              </g>
            ) : null}

            {ondaTel ? <path d={ondaTel} fill="none" stroke={mix(KIN.gold, enr, KIN.red)} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={1 - recua * 0.6} /> : null}
            {ondaAg ? <path d={ondaAg} fill="none" stroke={KIN.cyan} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={1 - recua} /> : null}

            <g transform={`translate(${PH.x} ${PH.y}) rotate(${cut ? interpolate(recua, [0, 1], [0, -7]) : enr * 3 * Math.sin(frame * 0.7)})`}
              fill="none" stroke={corTel} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={cut ? 1 - recua * 0.35 : 1}>
              <rect x={-80} y={-150} width={160} height={300} rx={26} fill={KIN.bg} />
              <path d="M -22 -122 H 22" strokeWidth={4} />
              <circle r={52 + (cut ? 0 : 4 * Math.sin(frame * 0.2))} stroke={cut ? KIN.red : KIN.green} strokeWidth={3} fill={cut ? `${KIN.red}22` : "none"} />
              <g stroke={cut ? KIN.red : KIN.green} transform={`rotate(${cut ? 135 * recua : 0})`}>
                <path d="M -24 8 Q 0 -30 24 8" strokeWidth={11} />
                <rect x={-33} y={2} width={16} height={18} rx={5} fill={KIN.bg} strokeWidth={4} />
                <rect x={17} y={2} width={16} height={18} rx={5} fill={KIN.bg} strokeWidth={4} />
              </g>
            </g>

            <g transform={`translate(${C.x} ${C.y})`}>
              {[0, 1, 2].map((k) => {
                const t = ((frame + k * 20) % 60) / 60;
                return <circle key={k} r={C.r + 8 + t * (cut ? 190 : 80)} fill="none" stroke={KIN.cyan} strokeWidth={3} opacity={(1 - t) * (cut ? 0.7 : 0.35)} />;
              })}
              <g transform={`scale(${respira})`}>
                <circle r={C.r * 2} fill="url(#ad-core)" opacity={cut ? 1 : 0.7} />
                <circle r={C.r} fill="none" stroke={KIN.cyan} strokeWidth={14} strokeDasharray="23.5 23.62" transform={`rotate(${frame * 1.2})`} />
                <circle r={C.r - 12} fill={KIN.bg} stroke={KIN.cyan} strokeWidth={5} />
                {[[-46, -34], [44, -46], [0, 4], [-40, 48], [50, 40]].map(([x, y], k) => (
                  <g key={k}>
                    {k !== 2 ? <path d={`M 0 4 L ${x} ${y}`} stroke={KIN.cyan} strokeWidth={3} opacity={0.5 + 0.5 * Math.max(0, Math.sin(frame * 0.25 - k * 1.1))} /> : null}
                    <circle cx={x} cy={y} r={k === 2 ? 14 : 9} fill={KIN.paper} opacity={0.6 + 0.4 * Math.sin(frame * 0.3 + k * 1.7) ** 2} />
                  </g>
                ))}
              </g>
            </g>

            {aval > 0 ? (
              <g transform={`translate(${EV.x} ${EV.y + interpolate(aval, [0, 1], [-70, 0])}) scale(${interpolate(aval, [0, 1], [0.5, 1]) * (1 + boost * 0.12)})`}
                opacity={Math.min(1, aval * 1.6)} fill="none" stroke={corAval} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
                <path d={`M -150 0 Q 0 -128 150 0 Q 0 128 -150 0 Z`} fill={KIN.bg} />
                <circle r={EV.r - 24} strokeWidth={10} strokeDasharray="13 13.7" transform={`translate(${olhar} 0) rotate(${frame * (1 + motor * 5)})`} />
                <circle cx={olhar} r={EV.r - 44} strokeWidth={4} />
                <circle cx={olhar * 1.25} r={17 + 4 * Math.sin(frame * 0.3)} fill={KIN.paper} stroke="none" />
                <path d="M -150 0 H -186 M 150 0 H 186" />
              </g>
            ) : (

              <g transform={`translate(${EV.x} ${EV.y})`} fill="none" stroke={KIN.ink} strokeWidth={4} strokeLinecap="round"
                strokeDasharray="14 14" strokeDashoffset={-frame * 1.2} opacity={0.75}>
                <path d="M -150 0 Q 0 -128 150 0 Q 0 128 -150 0 Z" />
                <path d="M -150 0 Q 0 60 150 0" />
              </g>
            )}
            <text {...txt} x={EV.x} y={EV.y - 150} fontSize={46} fill={corAval} opacity={lab(bAval + 4)}>AVALIAÇÃO</text>

            {temp > 0 ? (
              <g transform={`translate(${TM.x} ${TM.y}) scale(${interpolate(temp, [0, 1], [0.5, 1])})`} opacity={Math.min(1, temp * 1.6)}
                fill="none" stroke={KIN.paper} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
                <path d="M -20 70 V -110 A 20 20 0 0 1 20 -110 V 70 A 40 40 0 1 1 -20 70 Z" fill={KIN.bg} />
                <circle cy={104} r={24} fill={alerta ? KIN.red : KIN.gold} stroke="none" />
                <rect x={-8} y={84 - nivel * 180} width={16} height={nivel * 180 + 6} rx={8} fill={alerta ? KIN.red : KIN.gold} stroke="none" />
                {[-90, -45, 0, 45].map((y) => <path key={y} d={`M 34 ${y} H 56`} strokeWidth={4} opacity={0.7} />)}
              </g>
            ) : null}
            <text {...txt} x={TM.x} y={TM.y + 196} fontSize={38} fill={KIN.paper} opacity={lab(bTemp + 3)}>TEMPERATURA</text>

            {score > 0 ? (
              <g transform={`translate(${SC.x} ${SC.y}) scale(${interpolate(score, [0, 1], [0.5, 1])})`} opacity={Math.min(1, score * 1.6)}
                fill="none" strokeLinecap="round">
                <path d={arco(0, 0.3)} stroke={KIN.red} strokeWidth={14} />
                <path d={arco(0.36, 0.64)} stroke={KIN.gold} strokeWidth={14} />
                <path d={arco(0.7, 1)} stroke={KIN.green} strokeWidth={14} />
                <path d={`M 0 0 L ${(SC.r - 22) * Math.cos(ang)} ${-(SC.r - 22) * Math.sin(ang)}`} stroke={KIN.paper} strokeWidth={7} />
                <circle r={13} fill={KIN.paper} />
              </g>
            ) : null}
            <text {...txt} x={SC.x} y={SC.y + 62} fontSize={42} fill={KIN.paper} opacity={lab(bScore + 3)}>SCORE</text>

            {cut ? (
              <g>
                <path d={`M ${XM} ${EV.y + EV.r} V ${EV.y + EV.r + (WY + 90 - EV.y - EV.r) * interpolate(frame - imp, [0, 4], [0, 1], clamp)}`}
                  stroke={KIN.red} strokeWidth={8 + boost * 8} strokeLinecap="round" opacity={0.55 + boost * 0.45} />
                <g transform={`translate(${XM} ${WY}) scale(${1 + boost * 0.3})`} stroke={KIN.red} strokeWidth={10} strokeLinecap="round">
                  <path d="M -34 -34 L 34 34 M 34 -34 L -34 34" />
                </g>
              </g>
            ) : null}
            <text {...txt} fontWeight={900} x={XM} y={WY + 170} fontSize={66} fill={KIN.red} opacity={lab(imp)}
              transform={`translate(${XM} ${WY + 170}) scale(${1 + boost * 0.2}) translate(${-XM} ${-(WY + 170)})`}>DESLIGA</text>
          </g>
        </svg>
        <div style={{ position: "absolute", left: XM - 960, top: WY - 540, width: 1920, height: 1080 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={imp} colors={[KIN.red, KIN.gold]} count={16} spread={240} />
        </div>
      </AbsoluteFill>
      <Flash opacity={flash * 0.8} color={KIN.red} at="49% 64%" />
    </AbsoluteFill>
  );
};

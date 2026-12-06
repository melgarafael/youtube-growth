import React from "react";
import {
  AbsoluteFill, interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { Rot } from "./kitB3";

export const usuarioSoDoTimeSchema = z.object({
  durF: z.number(),
  fUsuario: z.number(),
  fTime: z.number(),
  fAcessar: z.number(),
  fPlaca: z.number(),
  fRootEntra: z.number(),
  fBarra: z.number(),
  fRoot: z.number(),
  fVps: z.number(),
  fCria: z.number(),
  fNasce: z.number(),
  fPassa: z.number(),
  fAbre: z.number(),
  rotuloRoot: z.string(),
  rotuloPorta: z.string(),
  rotuloTime: z.string(),
});
export type UsuarioSoDoTimeProps = z.infer<typeof usuarioSoDoTimeSchema>;

export const usuarioSoDoTimeDefaults: UsuarioSoDoTimeProps = {
  durF: 329,
  fUsuario: 40,
  fTime: 77,
  fAcessar: 103,
  fPlaca: 116,
  fRootEntra: 153,
  fBarra: 172,
  fRoot: 188,
  fVps: 208,
  fCria: 249,
  fNasce: 263,
  fPassa: 289,
  fAbre: 311,
  rotuloRoot: "root",
  rotuloPorta: "Paperclip",
  rotuloTime: "usuário do time",
};

const FLOOR = 840;
const DOOR = { x: 1300, y: 250, w: 320, h: 590 };
const DCX = DOOR.x + DOOR.w / 2;
const ESC = 1.2;
const BLUR = { x: -200, y: -200, w: 2320, h: 1480 };

const Pessoa: React.FC<{ cor: string; dash?: number }> = ({ cor, dash }) => (
  <g fill={cor} fillOpacity={0.1} stroke={cor} strokeWidth={5} strokeLinecap="round"
     strokeLinejoin="round" strokeDasharray={dash === undefined ? undefined : "14 12"}
     strokeDashoffset={dash}>
    <circle cx={0} cy={-250} r={46} />
    <path d="M -72 0 L -72 -128 Q -72 -192 0 -192 Q 72 -192 72 -128 L 72 0" />
  </g>
);

export const MotionUsuarioSoDoTime: React.FC<UsuarioSoDoTimeProps> = (p) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = (at: number, damping = 14) =>
    spring({ frame: f - at, fps, config: { damping, mass: 0.6, stiffness: 170 } });

  const iBarra = useImpact(f, fps, p.fBarra, { shake: 6 });
  const iNasce = useImpact(f, fps, p.fNasce, { shake: 2.2 });
  const iAbre = useImpact(f, fps, p.fAbre, { shake: 4.2 });
  const sx = iBarra.shakeX + iNasce.shakeX + iAbre.shakeX;
  const sy = iBarra.shakeY + iNasce.shakeY + iAbre.shakeY;

  const aberta = sp(p.fAbre, 13);
  const placaOn = sp(p.fPlaca);
  const ferrolho = sp(p.fBarra, 9) * (1 - aberta);
  const corPorta = f >= p.fAbre
    ? KIN.green
    : f < p.fPlaca
      ? KIN.ink
      : interpolateColors(f, [p.fBarra - 1, p.fBarra, p.fVps, p.fVps + 24],
          [KIN.gold, KIN.red, KIN.red, KIN.gold]);
  const folhaW = (DOOR.w - 40) * (1 - 0.8 * aberta);

  const rootOn = f >= p.fRootEntra - 3;
  const rootY = interpolate(f, [p.fRootEntra - 3, p.fRootEntra + 6], [-900, 0], { ...clamp, easing: SNAP });
  const rootX =
    interpolate(f, [p.fRootEntra + 6, p.fBarra], [800, 1150], { ...clamp, easing: SUCK }) +
    interpolate(f, [p.fBarra, p.fBarra + 9], [0, -190], { ...clamp, easing: OUT }) +
    interpolate(f, [p.fVps + 8, p.fVps + 30], [0, -150], { ...clamp, easing: OUT });
  const rootTilt = interpolate(f, [p.fBarra, p.fBarra + 4, p.fBarra + 16], [8, -14, 0], clamp);
  const rootOp = interpolate(f, [p.fCria - 8, p.fCria + 10], [1, 0.34], clamp);
  const rootCor = interpolateColors(f, [p.fBarra - 1, p.fBarra, p.fBarra + 22], [KIN.gold, KIN.red, KIN.gold]);
  const coroa = 1 + 0.22 * Math.max(0, Math.sin(((f - p.fVps) / 26) * Math.PI)) * (f >= p.fVps && f < p.fVps + 26 ? 1 : 0);

  const ghostIn = interpolate(f, [p.fUsuario - 4, p.fUsuario + 8], [0.5, 1], { ...clamp, easing: OUT });
  const nasce = sp(p.fNasce, 10);
  const real = f >= p.fNasce;
  const teamX = interpolate(f, [p.fPassa, p.fAbre, p.fAbre + 15], [360, 1150, DCX], { ...clamp, easing: Easing_inOut });
  const teamS = ESC * (1 + 0.14 * interpolate(nasce, [0, 0.5, 1], [0, 1, 0], clamp)) *
    interpolate(f, [p.fAbre, p.fAbre + 15], [1, 0.86], clamp);
  const teamCor = f >= p.fAbre ? KIN.green : KIN.cyan;
  const teamOp = real ? 1 : ghostIn * (0.42 + 0.1 * Math.sin(f / 7)) +
    interpolate(f, [p.fCria, p.fNasce], [0, 0.4], clamp);
  const bob = Math.sin(f / 9) * 3;

  const corre = interpolate(f, [p.fAcessar, p.fPlaca], [0, 1], clamp);

  const desenho = (
    <>
      <line x1={120} y1={FLOOR} x2={1800} y2={FLOOR} stroke={KIN.grid} strokeWidth={4} />
      <line x1={140} y1={FLOOR + 26} x2={DOOR.x - 30} y2={FLOOR + 26} stroke={KIN.ink} strokeOpacity={0.55}
            strokeWidth={4} strokeDasharray="20 26" strokeDashoffset={-f * 3.2} strokeLinecap="round" />
      {corre > 0 && corre < 1 ? (
        <circle cx={360 + (DOOR.x - 360) * corre} cy={FLOOR + 26} r={13} fill={KIN.gold} />
      ) : null}

      {aberta > 0.01 ? (
        <g opacity={aberta}>
          <rect x={DOOR.x + 20} y={DOOR.y + 20} width={DOOR.w - 40} height={DOOR.h - 20} fill={KIN.green}
                fillOpacity={0.2} />
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={DOOR.x + 70 + i * 60} y1={DOOR.y + 50 + ((f * 5 + i * 90) % 300)}
                  x2={DOOR.x + 70 + i * 60} y2={DOOR.y + 120 + ((f * 5 + i * 90) % 300)}
                  stroke={KIN.green} strokeWidth={4} strokeOpacity={0.7} strokeLinecap="round" />
          ))}
        </g>
      ) : null}

      <path d={`M ${DOOR.x} ${FLOOR} L ${DOOR.x} ${DOOR.y} L ${DOOR.x + DOOR.w} ${DOOR.y} L ${DOOR.x + DOOR.w} ${FLOOR}`}
            fill="none" stroke={corPorta} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
      <rect x={DOOR.x + 20} y={DOOR.y + 20} width={folhaW} height={DOOR.h - 20} rx={4} fill={corPorta}
            fillOpacity={0.09} stroke={corPorta} strokeWidth={5} />
      <circle cx={DOOR.x + 20 + folhaW - 34 * (1 - 0.6 * aberta)} cy={640} r={12} fill="none" stroke={corPorta}
              strokeWidth={5} />

      {ferrolho > 0.01 ? (
        <g>
          <rect x={DCX - 205 * ferrolho} y={505} width={410 * ferrolho} height={36} rx={8} fill={KIN.red}
                fillOpacity={0.3} stroke={KIN.red} strokeWidth={6} />
          <line x1={DCX - 26} y1={470} x2={DCX + 26} y2={576} stroke={KIN.red} strokeWidth={7} strokeLinecap="round"
                opacity={ferrolho} />
          <line x1={DCX + 26} y1={470} x2={DCX - 26} y2={576} stroke={KIN.red} strokeWidth={7} strokeLinecap="round"
                opacity={ferrolho} />
        </g>
      ) : null}

      <rect x={DCX - 170} y={140} width={340} height={84} rx={10} fill={corPorta} fillOpacity={0.08 + 0.1 * placaOn}
            stroke={corPorta} strokeWidth={5} strokeOpacity={0.5 + 0.5 * placaOn}
            transform={`translate(${DCX} 182) scale(${1 + 0.1 * interpolate(placaOn, [0, 0.5, 1], [0, 1, 0], clamp) + 0.015 * Math.sin(f / 8)}) translate(${-DCX} -182)`} />

      {rootOn ? (
        <g opacity={rootOp}
           transform={`translate(${rootX} ${FLOOR + rootY + bob}) rotate(${rootTilt}) scale(${ESC})`}>
          <Pessoa cor={rootCor} />
          <path d="M -42 -306 L -46 -352 L -22 -328 L 0 -360 L 22 -328 L 46 -352 L 42 -306 Z" fill={rootCor}
                fillOpacity={0.25} stroke={rootCor} strokeWidth={5} strokeLinejoin="round"
                transform={`translate(0 -306) scale(${coroa}) translate(0 306)`} />
          <g fill="none" stroke={rootCor} strokeWidth={5} strokeLinecap="round"
             transform={`translate(112 -96) scale(${coroa}) translate(-112 96)`}>
            <circle cx={112} cy={-152} r={24} />
            <path d="M 112 -128 L 112 -40 M 112 -64 L 136 -64 M 112 -42 L 132 -42" />
          </g>
        </g>
      ) : null}

      {teamOp > 0.01 ? (
        <g opacity={Math.min(1, teamOp)} transform={`translate(${teamX} ${FLOOR + (real ? bob : 0)}) scale(${teamS})`}>
          <Pessoa cor={teamCor} dash={real ? undefined : -f * 1.4} />
          <g fill="none" stroke={teamCor} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round"
             strokeDasharray={real ? undefined : "10 10"}>
            <path d="M -30 -194 L 0 -138 L 30 -194" />
            <rect x={-30} y={-138} width={60} height={80} rx={8} fill={teamCor} fillOpacity={real ? 0.28 : 0.05} />
            <circle cx={0} cy={-110} r={10} />
            <path d="M -16 -80 L 16 -80" />
          </g>
        </g>
      ) : null}
    </>
  );

  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <Vignette color={f >= p.fAbre ? KIN.green : f >= p.fBarra && f < p.fVps ? KIN.red : KIN.gold} />
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="ust-blur" filterUnits="userSpaceOnUse" x={BLUR.x} y={BLUR.y} width={BLUR.w} height={BLUR.h}>
              <feGaussianBlur stdDeviation={9} />
            </filter>
          </defs>
          <g filter="url(#ust-blur)" opacity={0.75}>{desenho}</g>
          {desenho}

          <Rot t={p.rotuloPorta} x={DCX} y={182} fs={50} anchor="middle" o={placaOn}
               fill={f >= p.fAbre ? KIN.green : f >= p.fBarra && f < p.fVps + 12 ? KIN.red : KIN.gold} />
          <Rot t={p.rotuloRoot} x={rootX} y={FLOOR - 360 * ESC - 52 + bob} fs={52} anchor="middle"
               o={sp(p.fRoot) * rootOp} fill={KIN.gold} />
          <Rot t={p.rotuloTime} x={teamX} y={FLOOR + 78} fs={46} anchor="middle"
               o={interpolate(f, [p.fTime, p.fTime + 6], [0, 1], clamp) * (real ? 1 : 0.72)} fill={teamCor} />
        </svg>
        {f >= p.fBarra && f < p.fBarra + 30 ? (
          <div style={{ position: "absolute", left: DOOR.x, top: 520, width: 0, height: 0 }}>
            <Ricochet frame={f} fps={fps} impactFrame={p.fBarra} colors={[KIN.red, KIN.gold]} count={14} spread={170} />
          </div>
        ) : null}
        {f >= p.fAbre && f < p.fAbre + 30 ? (
          <div style={{ position: "absolute", left: DCX, top: 540, width: 0, height: 0 }}>
            <Ricochet frame={f} fps={fps} impactFrame={p.fAbre} colors={[KIN.green, KIN.cyan]} count={16} spread={230} />
          </div>
        ) : null}
      </AbsoluteFill>
      {iBarra.flash > 0.004 ? <Flash opacity={iBarra.flash * 0.8} color={KIN.red} at="70% 50%" /> : null}
      {iNasce.flash > 0.004 ? <Flash opacity={iNasce.flash * 0.5} color={KIN.cyan} at="19% 55%" /> : null}
      {iAbre.flash > 0.004 ? <Flash opacity={iAbre.flash * 0.8} color={KIN.green} at="76% 50%" /> : null}
    </AbsoluteFill>
  );
};

function Easing_inOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

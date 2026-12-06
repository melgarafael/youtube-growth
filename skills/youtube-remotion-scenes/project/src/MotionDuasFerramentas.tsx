import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, Ricochet, SNAP, useImpact, Vignette } from "./fx";
import { Rot } from "./kitB3";

export const duasFerramentasSchema = z.object({
  durF: z.number(),
  fDuas: z.number(),
  fRecem: z.number(),
  fOpenBot: z.number(),
  fUtilizo: z.number(),
  fPaperclip: z.number(),
  fAntiga: z.number(),
  rotuloEsq: z.string(),
  rotuloDir: z.string(),
  seloEsq: z.string(),
  seloDir: z.string(),
});
export type DuasFerramentasProps = z.infer<typeof duasFerramentasSchema>;

export const duasFerramentasDefaults: DuasFerramentasProps = {
  durF: 274,
  fDuas: 12,
  fRecem: 90,
  fOpenBot: 115,
  fUtilizo: 166,
  fPaperclip: 217,
  fAntiga: 259,
  rotuloEsq: "OPENBOT",
  rotuloDir: "PAPERCLIP",
  seloEsq: "RECÉM-LANÇADA",
  seloDir: "MAIS ANTIGA",
};

const LX = 500;
const RX = 1420;
const CY = 590;
const W = 190;
const TOP = -90;
const BOT = 170;

const gear = (r: number, n: number) => {
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const d = (Math.PI * 2) / n / 4;
    const P = (ang: number, rr: number) => `${(Math.cos(ang) * rr).toFixed(1)} ${(Math.sin(ang) * rr).toFixed(1)}`;
    pts.push(P(a - d, r * 0.8), P(a - d * 0.6, r), P(a + d * 0.6, r), P(a + d, r * 0.8));
  }
  return `M ${pts.join(" L ")} Z`;
};
const hex = (r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");
const star = (r: number) => `M 0 ${-r} L ${r * 0.22} ${-r * 0.22} L ${r} 0 L ${r * 0.22} ${r * 0.22} L 0 ${r} L ${-r * 0.22} ${r * 0.22} L ${-r} 0 L ${-r * 0.22} ${-r * 0.22} Z`;

const Bancada: React.FC<{ x: number; cor: string }> = ({ x, cor }) => (
  <g stroke={cor} strokeWidth={4} strokeLinecap="round" fill="none">
    <line x1={x - 290} y1={CY + BOT + 6} x2={x + 290} y2={CY + BOT + 6} />
    <line x1={x - 250} y1={CY + BOT + 6} x2={x - 270} y2={CY + BOT + 110} />
    <line x1={x + 250} y1={CY + BOT + 6} x2={x + 270} y2={CY + BOT + 110} />
    <line x1={x - 262} y1={CY + BOT + 70} x2={x + 262} y2={CY + BOT + 70} opacity={0.5} />
  </g>
);

export const MotionDuasFerramentas: React.FC<DuasFerramentasProps> = (p) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = (at: number, c = { damping: 10, mass: 0.6, stiffness: 190 }) =>
    spring({ frame: f - at, fps, config: c });
  const rot = (at: number, d = 7) => interpolate(f, [at, at + d], [0, 1], clamp);

  const iAbre = useImpact(f, fps, p.fRecem + 8, { shake: 2.4 });
  const iOB = useImpact(f, fps, p.fOpenBot, { shake: 2.6 });
  const iPC = useImpact(f, fps, p.fPaperclip, { shake: 3.2 });
  const shX = iAbre.shakeX + iOB.shakeX + iPC.shakeX;
  const shY = iAbre.shakeY + iOB.shakeY + iPC.shakeY;

  const pop = sp(p.fDuas);
  const vis = 0.35 + 0.65 * Math.min(pop, 1);
  const boxS = 0.9 + 0.1 * pop;

  const abre = interpolate(f, [p.fRecem, p.fRecem + 10], [0, 1], { ...clamp, easing: SNAP });
  const treme = f < p.fRecem && f > p.fDuas + 14 ? Math.sin(f * 0.9) * 2.2 * ((f - p.fDuas) / (p.fRecem - p.fDuas)) : 0;
  const sobe = sp(p.fRecem + 6, { damping: 11, mass: 0.7, stiffness: 150 });
  const nodeY = TOP + 40 - 190 * Math.min(sobe, 1.08);
  const aberto = f >= p.fRecem + 6;

  const uso = interpolate(f, [p.fUtilizo, p.fUtilizo + 10], [0, 1], clamp);
  const corDir = uso > 0.5 ? KIN.gold : KIN.ink;
  const ang = f * 1.1 + Math.max(0, f - p.fUtilizo) * 1.6;
  const usoPop = sp(p.fUtilizo);
  const antiga = sp(p.fAntiga);

  const flapL = -128 * abre;
  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <Vignette color={f >= p.fUtilizo ? KIN.gold : KIN.cyan} />
      <svg viewBox="0 0 1920 1080" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="duasGlow" filterUnits="userSpaceOnUse" x={-200} y={-200} width={2320} height={1480}>
            <feGaussianBlur stdDeviation={5} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g transform={`translate(${shX} ${shY})`}>
          <g filter="url(#duasGlow)">
            <Bancada x={LX} cor={KIN.grid} />
            <Bancada x={RX} cor={KIN.grid} />
            <line x1={960} y1={250} x2={960} y2={870} stroke={KIN.grid} strokeWidth={3} strokeDasharray="6 14"
                  strokeDashoffset={-f * 0.8} />

            <g opacity={vis} transform={`translate(${LX + treme} ${CY}) scale(${boxS})`}>
              {aberto
                ? Array.from({ length: 9 }, (_, i) => {
                    const a = (-170 + i * 20) * (Math.PI / 180);
                    const k = 78 + 10 * Math.sin(f * 0.22 + i * 1.3);
                    return (
                      <line key={i} x1={Math.cos(a) * k} y1={nodeY + Math.sin(a) * k}
                            x2={Math.cos(a) * (k + 34)} y2={nodeY + Math.sin(a) * (k + 34)}
                            stroke={KIN.cyan} strokeWidth={4} strokeLinecap="round"
                            opacity={Math.min(sobe, 1) * (0.5 + 0.5 * Math.sin(f * 0.3 + i))} />
                    );
                  })
                : null}
              {aberto ? (
                <g transform={`translate(0 ${nodeY}) rotate(${Math.sin(f * 0.05) * 6})`}>
                  <polygon points={hex(58)} fill={`${KIN.cyan}22`} stroke={KIN.cyan} strokeWidth={5} />
                  <polygon points={hex(30)} fill="none" stroke={KIN.cyan} strokeWidth={3} opacity={0.7} />
                  <circle r={10} fill={KIN.cyan} opacity={0.6 + 0.4 * Math.sin(f * 0.35)} />
                </g>
              ) : null}
              <rect x={-W} y={TOP} width={W * 2} height={BOT - TOP} rx={6} fill={KIN.bg} stroke={KIN.cyan}
                    strokeWidth={5} />
              <rect x={-W} y={TOP} width={W * 2} height={BOT - TOP} rx={6} fill={`${KIN.cyan}12`} stroke="none" />
              {abre < 0.3 ? (
                <rect x={-26} y={TOP - 6} width={52} height={70} fill={`${KIN.paper}30`} stroke={KIN.paper}
                      strokeWidth={3} />
              ) : (
                <>
                  <path d={`M -26 ${TOP + 6} l 0 52 l 12 -8 l 14 8 l 14 -8 l 12 8 l 0 -52`} fill="none"
                        stroke={KIN.paper} strokeWidth={3} opacity={0.6} />
                </>
              )}
              <g transform={`translate(${-W} ${TOP}) rotate(${flapL})`}>
                <path d={`M 0 0 L ${W} 0 L ${W - 14} -16 L 14 -16 Z`} fill={`${KIN.cyan}20`} stroke={KIN.cyan}
                      strokeWidth={5} strokeLinejoin="round" />
              </g>
              <g transform={`translate(${W} ${TOP}) rotate(${-flapL})`}>
                <path d={`M 0 0 L ${-W} 0 L ${-W + 14} -16 L -14 -16 Z`} fill={`${KIN.cyan}20`} stroke={KIN.cyan}
                      strokeWidth={5} strokeLinejoin="round" />
              </g>
              {[[-230, -40, 22, 0], [236, 60, 18, 2], [-150, -210, 16, 4], [170, -230, 24, 1], [250, -120, 14, 3]].map(
                ([x, y, r, k], i) => (
                  <path key={i} d={star(r)} transform={`translate(${x} ${y}) scale(${aberto ? 0.5 + 0.7 * Math.abs(Math.sin(f * 0.16 + k)) : 0})`}
                        fill={KIN.paper} />
                ),
              )}
            </g>

            <g opacity={vis} transform={`translate(${RX} ${CY}) scale(${boxS * (1 + 0.04 * Math.sin(Math.min(usoPop, 1) * Math.PI))})`}>
              <g transform={`translate(-66 ${TOP - 96}) rotate(${ang})`}>
                <path d={gear(84, 10)} fill={`${corDir}18`} stroke={corDir} strokeWidth={5} strokeLinejoin="round" />
                <circle r={24} fill="none" stroke={corDir} strokeWidth={4} />
                <line x1={-24} y1={0} x2={-60} y2={0} stroke={corDir} strokeWidth={3} opacity={0.6} />
                <line x1={24} y1={0} x2={60} y2={0} stroke={corDir} strokeWidth={3} opacity={0.6} />
              </g>
              <g transform={`translate(72 ${TOP - 52}) rotate(${-ang * (10 / 7) + 12})`}>
                <path d={gear(58, 7)} fill={`${corDir}18`} stroke={corDir} strokeWidth={5} strokeLinejoin="round" />
                <circle r={16} fill="none" stroke={corDir} strokeWidth={4} />
              </g>
              <path d={`M ${-W} ${TOP} l -74 96 l 10 14 l 64 -84`} fill="none" stroke={corDir} strokeWidth={5}
                    strokeLinejoin="round" />
              <path d={`M ${W} ${TOP} l 80 84 l -12 14 l -68 -72`} fill="none" stroke={corDir} strokeWidth={5}
                    strokeLinejoin="round" />
              <path d={`M ${-W} ${TOP} L ${W} ${TOP} L ${W} ${BOT - 34} L ${W - 30} ${BOT} L ${-W} ${BOT} Z`}
                    fill={KIN.bg} stroke={corDir} strokeWidth={5} strokeLinejoin="round" />
              <path d={`M ${-W} ${TOP} L ${W} ${TOP} L ${W} ${BOT - 34} L ${W - 30} ${BOT} L ${-W} ${BOT} Z`}
                    fill={`${corDir}12`} stroke="none" />
              <g stroke={corDir} strokeWidth={3} strokeLinecap="round" opacity={0.75} fill="none">
                <path d={`M ${-W + 22} ${TOP + 26} l 44 30 M ${-W + 40} ${TOP + 20} l 30 22`} />
                <path d={`M ${W - 96} ${BOT - 60} l 36 18 M ${W - 120} ${BOT - 30} l 50 10`} />
                <path d={`M ${-W + 30} ${BOT - 24} l 60 -8`} />
                <rect x={W - 104} y={TOP + 18} width={74} height={54} rx={4} />
                <path d={`M ${W - 104} ${TOP + 30} l -10 0 M ${W - 104} ${TOP + 58} l -10 0 M ${W - 30} ${TOP + 30} l 10 0 M ${W - 30} ${TOP + 58} l 10 0`} />
                <path d={`M -34 ${TOP} l 8 62 l 54 -6 l -8 -56`} />
              </g>
              {uso > 0
                ? [0, 1, 2, 3].map((i) => {
                    const t = ((f * 0.045 + i / 4) % 1);
                    return (
                      <circle key={i} cx={6 + t * (60 + i * 30) * (i % 2 ? 1 : -1)} cy={TOP - 60 - t * 150 + t * t * 90}
                              r={5} fill={KIN.gold} opacity={(1 - t) * uso} />
                    );
                  })
                : null}
            </g>
          </g>

          <Rot t={p.seloEsq} x={LX} y={176} fs={46} anchor="middle" fill={KIN.paper} o={rot(p.fRecem + 2)} />
          <Rot t={p.rotuloEsq} x={LX} y={CY + 60} fs={64 * (0.8 + 0.2 * Math.min(sp(p.fOpenBot), 1.1))}
               anchor="middle" fill={KIN.cyan} o={rot(p.fOpenBot, 4)} />
          <Rot t={p.rotuloDir} x={RX} y={CY + 60} fs={64 * (0.8 + 0.2 * Math.min(sp(p.fPaperclip), 1.1))}
               anchor="middle" fill={KIN.gold} o={rot(p.fPaperclip, 4)} />
          <Rot t={p.seloDir} x={RX} y={176} fs={46 * (0.85 + 0.15 * Math.min(antiga, 1.1))} anchor="middle"
               fill={KIN.paper} o={rot(p.fAntiga, 4)} />
        </g>
      </svg>

      {f >= p.fOpenBot && f < p.fOpenBot + 30 ? (
        <div style={{ position: "absolute", left: LX, top: CY + 60, width: 0, height: 0 }}>
          <Ricochet frame={f} fps={fps} impactFrame={p.fOpenBot} colors={[KIN.cyan, KIN.paper]} count={14} spread={240} />
        </div>
      ) : null}
      {f >= p.fPaperclip && f < p.fPaperclip + 30 ? (
        <div style={{ position: "absolute", left: RX, top: CY + 60, width: 0, height: 0 }}>
          <Ricochet frame={f} fps={fps} impactFrame={p.fPaperclip} colors={[KIN.gold, KIN.paper]} count={14} spread={240} />
        </div>
      ) : null}
      {iAbre.flash > 0.004 ? <Flash opacity={iAbre.flash * 0.6} color={KIN.cyan} at="26% 40%" /> : null}
      {iOB.flash > 0.004 ? <Flash opacity={iOB.flash * 0.4} color={KIN.cyan} at="26% 60%" /> : null}
      {iPC.flash > 0.004 ? <Flash opacity={iPC.flash * 0.6} color={KIN.gold} at="74% 55%" /> : null}
    </AbsoluteFill>
  );
};

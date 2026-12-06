import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const promptViraTimeSchema = z.object({
  durF: z.number(),

  beats: z.array(z.number()),
  impactFrame: z.number(),
  labels: z.array(z.string()),
});
export type PromptViraTimeProps = z.infer<typeof promptViraTimeSchema>;
export const promptViraTimeDefaults: PromptViraTimeProps = {
  durF: 556,
  beats: [95, 128, 187, 223, 279, 301, 320, 352, 395],
  impactFrame: 449,
  labels: ["YouTube", "credenciais", "roteirista", "editor", "diretor de artes", "objetivo"],
};

const SW = 4;
const BOX = { x: 70, y: 150, w: 490, h: 780 };
const LY = (i: number) => 250 + i * 52;
const YT = { x: 1060, y: 255 };
const TG = { x: 1650, y: 330 };
const BADGES = [820, 1080, 1340];
const BY = 690;
const KEYP = { x: 751, y: 330 };

const CAB = { x: [560, 700, 800, 945], y: [LY(3), LY(3), 255, 255] };
const cub = (t: number, p: number[]) => {
  const u = 1 - t;
  return u * u * u * p[0] + 3 * u * u * t * p[1] + 3 * u * t * t * p[2] + t * t * t * p[3];
};

const LINES: { w: number[]; key?: number; cor?: string }[] = [
  { w: [120, 70, 150] }, { w: [90, 160, 60] }, { w: [70, 150, 110], key: 1, cor: KIN.red },
  { w: [150, 60, 120] }, { w: [60, 190, 90], key: 1, cor: KIN.gold }, { w: [130, 100] },
  { w: [80, 130, 90] }, { w: [50, 170], key: 1, cor: KIN.cyan }, { w: [50, 120, 80], key: 1, cor: KIN.cyan },
  { w: [50, 210], key: 1, cor: KIN.cyan }, { w: [70, 150, 120], key: 1, cor: KIN.green },
  { w: [140, 90, 100] }, { w: [100, 170] },
];

const Cantos: React.FC<{ x: number; y: number; hw: number; hh: number; cor: string; op: number }> = ({ x, y, hw, hh, cor, op }) => (
  <g stroke={cor} strokeWidth={3} fill="none" opacity={op}>
    {[-1, 1].flatMap((sx) => [-1, 1].map((sy) => (
      <path key={`${sx}${sy}`} d={`M ${x + sx * hw} ${y + sy * (hh - 26)} v ${sy * 26} h ${-sx * 26}`} />
    )))}
  </g>
);

const Instrumento: React.FC<{ i: number }> = ({ i }) => {
  const s = { fill: "none", stroke: KIN.gold, strokeWidth: SW, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (i === 0)
    return (
      <g {...s}>
        <path d="M -17 -24 H 8 L 18 -14 V 24 H -17 Z" />
        <path d="M -8 -6 H 9 M -8 5 H 9 M -8 16 H 3" strokeWidth={3} />
      </g>
    );
  if (i === 1)
    return (
      <g {...s}>
        <rect x={-23} y={-6} width={46} height={28} rx={3} />
        <path d="M -23 -10 L 21 -24 L 23 -16 L -21 -3 Z" fill={`${KIN.gold}44`} />
        <path d="M -8 -15 L -4 -7 M 6 -19 L 10 -11" strokeWidth={3} />
      </g>
    );
  return (
    <g {...s}>
      <path d="M -22 22 L 4 -4" strokeWidth={6} />
      <path d="M 2 -10 L 10 -2 L 24 -24 Z" fill={`${KIN.gold}66`} />
      <path d="M -24 24 q -4 6 2 8" strokeWidth={3} />
    </g>
  );
};

export const MotionPromptViraTime: React.FC<PromptViraTimeProps> = ({ durF, beats, impactFrame, labels }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [bCanal, bCabo, bCred, bLiga, bTime, bRot, bEdi, bDir, bObj] = beats;
  const bBadge = [bRot, bEdi, bDir];
  const imp = Math.min(impactFrame, durF - 8);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, imp, { shake: 5, pulse: 0.16 });
  const sp = (b: number) => spring({ frame: frame - b, fps, config: { damping: 11, mass: 0.6, stiffness: 150 } });
  const lineStart = [-14, 47, bCanal, bCabo, bCred, bLiga, bTime, bRot, bEdi, bDir, bObj, imp, durF - 26];
  const atual = lineStart.reduce((acc, s, i) => (frame >= s ? i : acc), 0);

  const cabo = interpolate(frame - bCabo, [0, 18], [0, 1], { ...clamp, easing: OUT });
  const ligado = frame >= bLiga;
  const corCabo = ligado ? KIN.green : KIN.cyan;
  const keyIn = interpolate(frame - bCred, [0, 13], [0, 1], { ...clamp, easing: SNAP });
  const keyRot = interpolate(frame - bLiga, [0, 9], [0, 90], { ...clamp, easing: SNAP });
  const canal = sp(bCanal);
  const alvo = sp(bObj);
  const hit = frame >= imp;
  const lab = (b: number) => interpolate(frame - b, [0, 7], [0, 1], clamp);
  const txt = { fontFamily: SANS, fontWeight: 800, textAnchor: "middle" as const, dominantBaseline: "central" as const, fill: KIN.paper };

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="pvt-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <g filter="url(#pvt-glow)" transform="translate(45 0)">
            <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} rx={22} fill={`${KIN.grid}55`} stroke={KIN.ink} strokeWidth={SW} />
            <path d={`M ${BOX.x} ${BOX.y + 62} H ${BOX.x + BOX.w}`} stroke={KIN.ink} strokeWidth={3} opacity={0.6} />
            {[0, 1, 2].map((k) => <circle key={k} cx={BOX.x + 36 + k * 30} cy={BOX.y + 32} r={8} fill={KIN.ink} opacity={0.7} />)}
            <path d={`M ${BOX.x + BOX.w - 62} ${BOX.y + 20} l 14 12 l -14 12 M ${BOX.x + BOX.w - 40} ${BOX.y + 44} h 18`}
              fill="none" stroke={KIN.gold} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" />
            {LINES.map((ln, i) => {
              const s = lineStart[i];
              if (frame < s) return null;
              const total = ln.w.reduce((a, b) => a + b + 16, 0);
              const vis = interpolate(frame - s, [0, 20], [0, total], clamp);
              let off = 0;
              const aceso = ln.key !== undefined ? 0.75 + 0.25 * Math.sin((frame - s) * 0.18) : 0;
              return (
                <g key={i}>
                  {ln.w.map((w, k) => {
                    const x = BOX.x + 34 + off;
                    const vw = Math.max(0, Math.min(w, vis - off));
                    off += w + 16;
                    const chave = ln.key === k;
                    return vw > 0 ? (
                      <rect key={k} x={x} y={LY(i) - 9} width={vw} height={18} rx={9}
                        fill={chave ? ln.cor : KIN.ink} opacity={chave ? aceso : 0.45} />
                    ) : null;
                  })}
                  {i === atual ? (
                    <rect x={BOX.x + 34 + Math.min(vis, total) + 4} y={LY(i) - 16} width={12} height={32} fill={KIN.gold}
                      opacity={Math.sin(frame * 0.5) > -0.3 ? 1 : 0.15} />
                  ) : null}
                </g>
              );
            })}

            {frame < bCanal ? <Cantos x={YT.x} y={YT.y} hw={130} hh={92} cor={KIN.ink} op={0.5} /> : null}
            {BADGES.map((bx, i) => frame < bBadge[i] ? (
              <Cantos key={i} x={bx} y={BY} hw={100} hh={124}
                cor={frame >= lineStart[1] ? KIN.cyan : KIN.ink}
                op={frame >= bTime ? 0.6 + 0.4 * Math.sin((frame - bTime) * 0.4 - i) : frame >= lineStart[1] ? 0.4 + 0.25 * Math.sin((frame - lineStart[1]) * 0.2 - i) : 0.5} />
            ) : null)}
            {frame < bObj ? <Cantos x={TG.x} y={TG.y} hw={112} hh={112} cor={KIN.ink} op={0.5} /> : null}

            {cabo > 0 ? (
              <g>
                <path d={`M ${CAB.x[0]} ${CAB.y[0]} C ${CAB.x[1]} ${CAB.y[1]}, ${CAB.x[2]} ${CAB.y[2]}, ${CAB.x[3]} ${CAB.y[3]}`}
                  fill="none" stroke={corCabo} strokeWidth={7} strokeLinecap="round" pathLength={1}
                  strokeDasharray="1" strokeDashoffset={1 - cabo} opacity={ligado ? 1 : 0.75} />
                {cabo >= 1 ? <rect x={CAB.x[3] - 14} y={CAB.y[3] - 16} width={22} height={32} rx={5} fill={KIN.bg} stroke={corCabo} strokeWidth={SW} /> : null}
                {ligado ? [0, 0.33, 0.66].map((o) => {
                  const t = ((frame - bLiga) * 0.022 + o) % 1;
                  return <circle key={o} cx={cub(t, CAB.x)} cy={cub(t, CAB.y)} r={9} fill={KIN.paper} />;
                }) : null}
                {cabo >= 1 ? (
                  <g transform={`translate(${KEYP.x} ${KEYP.y})`}>
                    <circle r={30 + (ligado ? 0 : 3 * Math.sin(frame * 0.3))} fill={KIN.bg} stroke={ligado ? KIN.green : KIN.gold} strokeWidth={SW} />
                    {frame < bCred ? <path d="M 0 -8 a 7 7 0 1 1 0.1 0 M 0 4 V 16" fill="none" stroke={KIN.gold} strokeWidth={SW} strokeLinecap="round" /> : null}
                  </g>
                ) : null}
              </g>
            ) : null}
            {frame >= bCred ? (
              <g>
                <g transform={`translate(${KEYP.x} ${KEYP.y + (keyIn - 1) * 190}) rotate(${keyRot})`}
                  fill="none" stroke={KIN.gold} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M 0 0 V -72 M 0 -22 H 16 M 0 -40 H 16" />
                  <circle cy={-96} r={24} fill={`${KIN.gold}33`} />
                </g>
                <text {...txt} x={KEYP.x} y={KEYP.y + 112} fontSize={38} letterSpacing={1} opacity={lab(bCred)}>{labels[1] ?? ""}</text>
              </g>
            ) : null}

            {frame >= bCanal ? (
              <g>
                <path d={`M ${BOX.x + BOX.w} ${LY(2)} L ${YT.x - 120} ${YT.y}`} stroke={KIN.red} strokeWidth={3}
                  opacity={interpolate(frame - bCanal, [0, 22], [0.9, 0], clamp)} />
                <g transform={`translate(${YT.x} ${YT.y}) scale(${interpolate(canal, [0, 1], [0.5, 1]) * (1 + (ligado ? 0.03 * Math.sin(frame * 0.25) : 0))})`}
                  opacity={Math.min(1, canal * 1.6)}>
                  <rect x={-115} y={-78} width={230} height={156} rx={36} fill={`${KIN.red}2E`} stroke={KIN.red} strokeWidth={6} />
                  <path d="M -26 -38 L 44 0 L -26 38 Z" fill={KIN.paper} />
                </g>
                <text {...txt} x={YT.x} y={YT.y + 128} fontSize={42} opacity={lab(bCanal + 8)}>{labels[0] ?? ""}</text>
              </g>
            ) : null}

            {BADGES.map((bx, i) => {
              const s0 = bObj + 10 + i * 6;
              if (frame < s0) return null;
              const A = { x: bx, y: BY - 132 };
              const d = Math.hypot(TG.x - A.x, TG.y - A.y);
              const ux = (TG.x - A.x) / d, uy = (TG.y - A.y) / d;
              const g = interpolate(frame - s0, [0, 22], [0, 1], { ...clamp, easing: OUT });
              const L = (d - 128) * g;
              const E = { x: A.x + ux * L, y: A.y + uy * L };
              const dart = interpolate(frame, [imp - 11, imp], [0, 1], clamp);
              const lp = ((frame - imp) * 0.03 + i * 0.33) % 1;
              return (
                <g key={i} stroke={KIN.green} strokeLinecap="round" fill="none">
                  <path d={`M ${A.x} ${A.y} L ${E.x} ${E.y}`} strokeWidth={SW} strokeDasharray="16 14" strokeDashoffset={-frame * 2.2} />
                  <path d={`M ${E.x - ux * 24 - uy * 14} ${E.y - uy * 24 + ux * 14} L ${E.x} ${E.y} L ${E.x - ux * 24 + uy * 14} ${E.y - uy * 24 - ux * 14}`} strokeWidth={5} />
                  {frame >= imp - 11 && !hit ? (
                    <circle cx={A.x + (TG.x - A.x) * dart} cy={A.y + (TG.y - A.y) * dart} r={11} fill={KIN.paper} stroke="none" />
                  ) : null}
                  {hit ? <circle cx={A.x + ux * (d - 128) * lp} cy={A.y + uy * (d - 128) * lp} r={8} fill={KIN.paper} stroke="none" /> : null}
                </g>
              );
            })}

            {BADGES.map((bx, i) => i === 0 && frame >= bBadge[i] ? (
              <path key={i} d={`M ${BOX.x + BOX.w} ${LY(7 + i)} L ${bx - 95} ${BY - 60}`} stroke={KIN.cyan} strokeWidth={3}
                opacity={interpolate(frame - bBadge[i], [0, 22], [0.9, 0], clamp)} />
            ) : null)}
            {BADGES.map((bx, i) => {
              const b = bBadge[i];
              if (frame < b) return null;
              const e = sp(b);
              const mira = frame >= bObj + 10 + i * 6;
              const vida = 1 + 0.02 * Math.sin(frame * 0.15 + i * 1.7) + (hit ? pulse * 0.5 : 0);
              return (
                <g key={i}>
                  <g transform={`translate(${bx} ${BY}) scale(${interpolate(e, [0, 1], [0.4, 1]) * vida}) rotate(${mira ? -3 : 0})`} opacity={Math.min(1, e * 1.6)}
                    fill="none" stroke={KIN.cyan} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round">
                    <rect x={-95} y={-120} width={190} height={240} rx={20} fill={`${KIN.cyan}14`} />
                    <rect x={-24} y={-134} width={48} height={24} rx={7} fill={KIN.bg} />
                    <circle cx={-14} cy={-36} r={32} />
                    <path d="M -74 70 Q -72 14 -14 14 Q 30 14 40 44" />
                    <circle cx={-24 + (mira ? 8 : 0)} cy={-40 - (mira ? 5 : 0)} r={4} fill={KIN.paper} stroke="none" />
                    <circle cx={-4 + (mira ? 8 : 0)} cy={-40 - (mira ? 5 : 0)} r={4} fill={KIN.paper} stroke="none" />
                    <g transform="translate(50 70)">
                      <circle r={46} fill={KIN.bg} stroke={KIN.gold} />
                      <g transform={`rotate(${Math.sin(frame * 0.2 + i) * 7})`}><Instrumento i={i} /></g>
                    </g>
                  </g>
                  <text {...txt} x={bx} y={BY + 172} fontSize={38} opacity={lab(b)}>{labels[2 + i] ?? ""}</text>
                </g>
              );
            })}

            {frame >= bObj ? (
              <g>
                <path d={`M ${BOX.x + BOX.w} ${LY(10)} L ${TG.x - 110} ${TG.y + 40}`} stroke={KIN.green} strokeWidth={3}
                  opacity={interpolate(frame - bObj, [0, 22], [0.7, 0], clamp)} />
                {hit ? [0, 1, 2].map((k) => {
                  const t = ((frame - imp + k * 15) % 45) / 45;
                  return <circle key={k} cx={TG.x} cy={TG.y} r={112 + t * 90} fill="none" stroke={KIN.green} strokeWidth={3} opacity={(1 - t) * 0.6} />;
                }) : null}
                <g transform={`translate(${TG.x} ${TG.y}) scale(${interpolate(alvo, [0, 1], [0.4, 1]) * (1 + pulse + 0.02 * Math.sin(frame * 0.2))})`}
                  opacity={Math.min(1, alvo * 1.6)} fill="none" stroke={KIN.green} strokeWidth={5}>
                  <circle r={110} fill={`${KIN.green}12`} />
                  <circle r={72} />
                  <circle r={34} fill={hit ? KIN.green : `${KIN.green}33`} />
                  <path d="M -128 0 H -96 M 96 0 H 128 M 0 -128 V -96 M 0 96 V 128" strokeWidth={SW} strokeLinecap="round" />
                </g>
                <text {...txt} x={TG.x} y={TG.y + 172} fontSize={42} opacity={lab(bObj)}>{labels[5] ?? ""}</text>
              </g>
            ) : null}
          </g>
        </svg>
        <AbsoluteFill style={{ transform: `translate(${TG.x + 45 - 960}px, ${TG.y - 540}px)` }}>
          <Ricochet frame={frame} fps={fps} impactFrame={imp} colors={[KIN.green, KIN.gold]} count={16} spread={220} />
        </AbsoluteFill>
      </AbsoluteFill>
      <Flash opacity={flash * 0.7} color={KIN.green} at="86% 31%" />
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SUCK, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const voceEInvestidorSchema = z.object({
  durF: z.number(),
  zeroFrame: z.number(),

  pieceBeats: z.array(z.number()),
  runFrame: z.number(),
  investorFrame: z.number(),
  moneyFrame: z.number(),

  choiceBeats: z.array(z.number()),
  handoffFrame: z.number(),
  impactFrame: z.number(),
  digitalFrame: z.number(),
  lastFrame: z.number(),
  labels: z.array(z.string()),
});
export type VoceEInvestidorProps = z.infer<typeof voceEInvestidorSchema>;
export const voceEInvestidorDefaults: VoceEInvestidorProps = {
  durF: 636,
  zeroFrame: 100,
  pieceBeats: [124, 152],
  runFrame: 188,
  investorFrame: 243,
  moneyFrame: 282,
  choiceBeats: [346, 395, 428],
  handoffFrame: 469,
  impactFrame: 503,
  digitalFrame: 562,
  lastFrame: 620,
  labels: ["INVESTIDOR", "ASSINATURA", "VPS", "FERRAMENTAS", "NEGÓCIO", "PÚBLICO-ALVO"],
};

const INV = { x: 250, y: 500 };
const PCS: [number, number][] = [[650, 310], [650, 700]];
const PAN = { x: 1070, w: 330, h: 200, ys: [290, 530, 770] };
const CORE = { x: 1540, y: 530, r: 118 };
const SW = 4;
const hex = (r: number) =>
  Array.from({ length: 6 }, (_, k) => {
    const a = (Math.PI / 3) * k - Math.PI / 2;
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");

const Icone: React.FC<{ i: number; frame: number; cor: string }> = ({ i, frame, cor }) => {
  const s = { fill: "none", stroke: cor, strokeWidth: SW, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (i === 0)
    return (
      <g {...s}>
        <rect x={-92} y={-56} width={184} height={112} rx={12} fill={`${cor}14`} />
        <path d="M -92 -24 H 92" />
        <g transform={`translate(44 22) rotate(${frame * 3})`}>
          <path d="M 20 0 A 20 20 0 1 1 6 -19" /><path d="M 6 -30 L 8 -18 L -4 -14" />
        </g>
        <path d="M -70 14 H -20 M -70 34 H -40" strokeWidth={3} />
      </g>
    );
  if (i === 1)
    return (
      <g {...s}>
        {[-54, -14, 26].map((y, k) => (
          <g key={k}>
            <rect x={-92} y={y} width={184} height={32} rx={6} fill={`${cor}14`} />
            <circle cx={-68} cy={y + 16} r={6} stroke="none" fill={KIN.green}
              opacity={0.35 + 0.65 * (Math.sin(frame * 0.4 + k * 2) > 0 ? 1 : 0)} />
            <path d={`M -40 ${y + 16} H 66`} strokeWidth={3} opacity={0.6} />
          </g>
        ))}
      </g>
    );
  if (i === 2)
    return (
      <g {...s} transform={`rotate(${frame * 1.2})`}>
        <circle r={22} />
        <circle r={40} />
        {Array.from({ length: 8 }, (_, k) => {
          const a = (k * Math.PI) / 4;
          return <path key={k} d={`M ${Math.cos(a) * 40} ${Math.sin(a) * 40} L ${Math.cos(a) * 56} ${Math.sin(a) * 56}`} strokeWidth={10} />;
        })}
      </g>
    );
  if (i === 3)
    return (
      <g {...s}>
        <path d="M -70 -20 L -56 -54 H 56 L 70 -20 Z" fill={`${cor}22`} />
        <path d="M -35 -20 L -28 -54 M 0 -20 V -54 M 35 -20 L 28 -54" strokeWidth={3} />
        <path d="M -60 -20 V 52 H 60 V -20" />
        <rect x={-14} y={8} width={28} height={44} />
      </g>
    );
  return (
    <g {...s}>
      <circle r={54} /><circle r={34} /><circle r={12} fill={cor} />
      <path d="M 12 -12 L 62 -62 M 62 -62 h -18 M 62 -62 v 18" stroke={KIN.paper} />
    </g>
  );
};

const Moeda: React.FC<{ x: number; y: number; r?: number; cor?: string }> = ({ x, y, r = 16, cor = KIN.green }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={`${cor}33`} stroke={cor} strokeWidth={4} />
    <path d={`M 0 ${-r * 0.5} V ${r * 0.5}`} stroke={cor} strokeWidth={3} />
  </g>
);

export const MotionVoceEInvestidor: React.FC<VoceEInvestidorProps> = ({
  durF, zeroFrame, pieceBeats, runFrame, investorFrame, moneyFrame, choiceBeats, handoffFrame,
  impactFrame, digitalFrame, lastFrame, labels,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = Math.min(impactFrame, durF - 8);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, imp, { shake: 4, pulse: 0.14 });
  const sp = (b: number) => spring({ frame: frame - b, fps, config: { damping: 11, mass: 0.6, stiffness: 150 } });
  const txt = { fontFamily: SANS, fontWeight: 800, letterSpacing: 3, textAnchor: "middle" as const, dominantBaseline: "central" as const };

  const scan = interpolate(frame, [0, zeroFrame], [120, 1800], clamp);
  const zero = interpolate(frame - zeroFrame, [0, 4, 20], [0, 1, 0], clamp);
  const inv = sp(investorFrame);
  const corInv = frame >= investorFrame ? KIN.gold : KIN.paper;
  const give = interpolate(frame - handoffFrame, [0, imp - handoffFrame], [0, 1], { ...clamp, easing: SUCK });
  const live = frame >= imp;
  const corCore = live ? KIN.cyan : KIN.grid;
  const spin = live ? (frame - imp) * 2.2 : 0;
  const last = interpolate(frame - lastFrame, [0, 4, 16], [0, 1, 0.3], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="vei-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <g filter="url(#vei-glow)">
            {frame < zeroFrame + 20 ? (
              <path d={`M ${scan} 120 V 960`} stroke={KIN.cyan} strokeWidth={3} opacity={0.55 + zero * 0.45} />
            ) : null}

            <g transform={`translate(${INV.x} ${INV.y}) scale(${1 + inv * 0.08})`} fill="none" stroke={corInv}
              strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
              <circle cx={0} cy={-110} r={56} />
              <path d="M -110 150 V 40 Q -110 -30 0 -30 Q 110 -30 110 40 V 150 Z" fill={`${corInv}12`} />
              <path d="M 0 -30 L -18 40 L 0 70 L 18 40 Z" strokeWidth={3} />
              <path d={`M 110 30 L ${178 + Math.sin(frame * 0.18) * 5} ${60 + Math.cos(frame * 0.18) * 4}`} />
            </g>
            {frame < moneyFrame ? <Moeda x={INV.x + 196} y={INV.y + 62 + Math.sin(frame * 0.18) * 5} r={20} /> : null}
            <text {...txt} x={INV.x} y={INV.y + 220} fontSize={44} fill={KIN.gold}
              opacity={interpolate(frame - investorFrame, [0, 6], [0, 1], clamp)}>{labels[0]}</text>

            {PCS.map(([x, y], i) => {
              const b = pieceBeats[i] ?? 0;
              if (frame < b)
                return <rect key={i} x={x - 120} y={y - 85} width={240} height={170} rx={14} fill="none"
                  stroke={KIN.grid} strokeWidth={3} strokeDasharray="10 14" opacity={0.6 + zero * 0.4} />;
              const e = sp(b);
              return (
                <g key={i}>
                  <g transform={`translate(${x} ${y}) scale(${interpolate(e, [0, 1], [0.5, 1])})`}>
                    <Icone i={i} frame={frame} cor={KIN.gold} />
                  </g>
                  <text {...txt} x={x} y={y + 118} fontSize={42} fill={KIN.paper} opacity={Math.min(1, e * 1.5)}>{labels[i + 1]}</text>
                </g>
              );
            })}
            {frame >= runFrame ? (
              <g>
                <path d={`M ${PCS[0][0]} 470 V ${interpolate(frame - runFrame, [0, 12], [470, 626], { ...clamp, easing: OUT })}`}
                  stroke={KIN.gold} strokeWidth={4} strokeDasharray="8 12" strokeDashoffset={-frame * 3} fill="none" />
                <circle cx={PCS[0][0]} cy={470 + (((frame - runFrame) * 6) % 156)} r={8} fill={KIN.paper} />
              </g>
            ) : null}
            {live ? PCS.map(([x, y], i) => {
              const x0 = x + 130, x1 = CORE.x - 300, y1 = CORE.y + (i ? 60 : -60);
              const t = ((frame - imp) * 0.03 + i * 0.5) % 1;
              const fio = interpolate(frame - imp, [0, 12], [0, 1], clamp);
              return (
                <g key={i}>
                  <path d={`M ${x0} ${y} L ${x0 + (x1 - x0) * fio} ${y + (y1 - y) * fio}`} stroke={KIN.cyan} strokeWidth={4}
                    strokeDasharray="8 12" strokeDashoffset={-frame * 3} fill="none" />
                  {fio >= 1 ? <circle cx={x0 + (x1 - x0) * t} cy={y + (y1 - y) * t} r={8} fill={KIN.paper} /> : null}
                </g>
              );
            }) : null}

            {frame >= moneyFrame && frame < imp ? [0, 1, 2, 3].map((k) => {
              const t = (((frame - moneyFrame) * 0.022 + k * 0.25) % 1);
              const x0 = INV.x + 190, y0 = INV.y + 60, x1 = PCS[0][0] - 120, y1 = PCS[0][1];
              return <Moeda key={k} x={x0 + (x1 - x0) * t} y={y0 + (y1 - y0) * t - Math.sin(Math.PI * t) * 110} />;
            }) : null}

            <g transform={`translate(${give * (CORE.x - PAN.x)} ${give * 0}) translate(${PAN.x} 530) scale(${1 - give * 0.86}) translate(${-PAN.x} -530)`}
              opacity={1 - Math.max(0, give - 0.8) * 5}>
              <rect x={PAN.x - PAN.w / 2 - 26} y={160} width={PAN.w + 52} height={740} rx={20} fill="none"
                stroke={frame >= (choiceBeats[0] ?? 0) ? KIN.paper : KIN.grid} strokeWidth={3} opacity={0.7} />
              {PAN.ys.map((y, i) => {
                const b = choiceBeats[i] ?? 0;
                if (frame < b)
                  return <rect key={i} x={PAN.x - PAN.w / 2} y={y - PAN.h / 2} width={PAN.w} height={PAN.h} rx={14}
                    fill="none" stroke={KIN.grid} strokeWidth={3} strokeDasharray="10 14" opacity={0.6 + zero * 0.4} />;
                const e = spring({ frame: frame - b, fps, config: { damping: 9, mass: 0.5, stiffness: 190 } });
                const dx = interpolate(e, [0, 1], [-260, 0]);
                return (
                  <g key={i} transform={`translate(${dx} 0)`} opacity={Math.min(1, e * 2)}>
                    <rect x={PAN.x - PAN.w / 2} y={y - PAN.h / 2} width={PAN.w} height={PAN.h} rx={14}
                      fill={`${KIN.gold}14`} stroke={KIN.gold} strokeWidth={SW} />
                    <g transform={`translate(${PAN.x} ${y - 30}) scale(0.82)`}><Icone i={i + 2} frame={frame} cor={KIN.gold} /></g>
                    <text {...txt} x={PAN.x} y={y + 66} fontSize={38} fill={KIN.paper}>{labels[i + 3]}</text>
                  </g>
                );
              })}
            </g>

            <g transform={`translate(${CORE.x} ${CORE.y})`}>
              {live ? [0, 1, 2].map((k) => {
                const t = ((frame + k * 20) % 60) / 60;
                return <circle key={k} r={CORE.r + t * 190} fill="none" stroke={KIN.cyan} strokeWidth={3} opacity={(1 - t) * 0.45} />;
              }) : null}
              {live ? (
                <g>
                  <circle r={262} fill="none" stroke={KIN.cyan} strokeWidth={3} strokeDasharray="6 16" opacity={0.6}
                    transform={`rotate(${-spin * 0.5})`} />
                  {[0, 1, 2].map((k) => {
                    const a = ((spin + k * 120) * Math.PI) / 180 - Math.PI / 2;
                    const e = sp(imp + k * 3);
                    return (
                      <g key={k} transform={`translate(${Math.cos(a) * 262 * e} ${Math.sin(a) * 262 * e})`}>
                        <circle r={70} fill={KIN.bg} stroke={KIN.gold} strokeWidth={SW} />
                        <g transform="scale(0.72)"><Icone i={k + 2} frame={frame} cor={KIN.gold} /></g>
                      </g>
                    );
                  })}
                </g>
              ) : null}
              <g transform={`scale(${1 + pulse + last * 0.1 + (live ? 0.03 * Math.sin(frame * 0.2) : 0)})`}>
                <polygon points={hex(CORE.r)} fill={live ? `${KIN.cyan}1F` : KIN.bg} stroke={corCore} strokeWidth={6}
                  strokeDasharray={live ? undefined : "12 14"} />
                <g transform={`rotate(${live ? spin * 1.4 : frame * 0.4})`} stroke={corCore} strokeWidth={4} fill={KIN.bg}>
                  <path d="M 0 -52 L 45 26 L -45 26 Z" fill="none" />
                  <circle cx={0} cy={-52} r={12} /><circle cx={45} cy={26} r={12} /><circle cx={-45} cy={26} r={12} />
                </g>
                <circle r={live ? 13 + 5 * Math.sin(frame * 0.5) : 8} fill={live ? KIN.paper : KIN.grid} />
              </g>
            </g>

            {frame >= digitalFrame ? (
              <g>
                <path d={`M ${CORE.x} ${CORE.y + 300} Q 900 1010 ${INV.x + 60} ${INV.y + 290}`} fill="none" stroke={KIN.green}
                  strokeWidth={3} strokeDasharray="8 14" strokeDashoffset={frame * 3} opacity={0.7} />
                {[0, 1, 2, 3, 4].map((k) => {
                  const raw = (frame - digitalFrame) * 0.016 - k * 0.2;
                  if (raw < 0) return null;
                  const t = raw % 1;
                  const u = 1 - t;
                  const x = u * u * CORE.x + 2 * u * t * 900 + t * t * (INV.x + 60);
                  const y = u * u * (CORE.y + 300) + 2 * u * t * 1010 + t * t * (INV.y + 290);
                  return <Moeda key={k} x={x} y={y} r={17 + last * 5} />;
                })}
              </g>
            ) : null}
          </g>
        </svg>
        <Ricochet frame={frame} fps={fps} impactFrame={imp} colors={[KIN.cyan, KIN.gold]} count={16} spread={260} />
      </AbsoluteFill>
      <Flash opacity={flash * 0.7} color={KIN.cyan} at="80% 49%" />
    </AbsoluteFill>
  );
};

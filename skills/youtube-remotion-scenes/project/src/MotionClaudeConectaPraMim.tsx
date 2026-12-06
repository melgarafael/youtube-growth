import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const claudeConectaPraMimSchema = z.object({
  durF: z.number(),
  beats: z.array(z.number()),

  variavelLag: z.number(),
  impactFrame: z.number(),
  labels: z.array(z.string()),
});
export type ClaudeConectaPraMimProps = z.infer<typeof claudeConectaPraMimSchema>;
export const claudeConectaPraMimDefaults: ClaudeConectaPraMimProps = {
  durF: 602,
  beats: [34, 44, 76, 121, 164, 211, 320, 396, 476, 545],
  variavelLag: 75,
  impactFrame: 322,
  labels: ["Claude", "variável", "YouTube"],
};

const EU = { x: 210, y: 560 };
const CL = { x: 720, y: 540, r: 96 };
const CARD = { x: 1110, y: 370, w: 350, h: 340 };
const SLOT = { x: CARD.x + CARD.w / 2, y: CARD.y + 236, w: 230, h: 86 };
const YT = { x: 1700, y: 290, w: 190, h: 132 };
const SAIDA = { x: CARD.x + CARD.w, y: CARD.y + CARD.h / 2 };
const EXTRAS = [
  { x: 1700, y: 560 },
  { x: 1700, y: 720 },
  { x: 1700, y: 880 },
];

const CABO = { p0: { x: CL.x + CL.r, y: CL.y + 20 }, p1: { x: 930, y: 760 }, p2: { x: 960, y: SLOT.y }, p3: { x: CARD.x, y: SLOT.y } };
const bez = (t: number) => {
  const u = 1 - t;
  const { p0, p1, p2, p3 } = CABO;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  };
};
const CABO_D = `M${CABO.p0.x} ${CABO.p0.y} C${CABO.p1.x} ${CABO.p1.y} ${CABO.p2.x} ${CABO.p2.y} ${CABO.p3.x} ${CABO.p3.y}`;

const Balao: React.FC<{ frame: number; s: number }> = ({ frame, s }) => (
  <g transform={`scale(${s})`}>
    <path d="M-70 -48 H70 a16 16 0 0 1 16 16 V26 a16 16 0 0 1 -16 16 H-20 L-48 70 L-42 42 H-70 a16 16 0 0 1 -16 -16 V-32 a16 16 0 0 1 16 -16 Z" fill={KIN.bg} fillOpacity={0.9} stroke={KIN.gold} strokeWidth={4} strokeLinejoin="round" />
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={-34 + i * 34} cy={-3} r={8} fill={KIN.gold} opacity={0.4 + 0.6 * Math.abs(Math.sin(frame * 0.25 - i * 0.9))} />
    ))}
  </g>
);

const Glifo: React.FC<{ i: number; cor: string }> = ({ i, cor }) => {
  if (i === 0)
    return (
      <g fill="none" stroke={cor} strokeWidth={4} strokeLinejoin="round">
        <rect x={-30} y={-20} width={60} height={40} rx={5} />
        <path d="M-30 -18 L0 6 L30 -18" />
      </g>
    );
  if (i === 1)
    return (
      <g fill="none" stroke={cor} strokeWidth={4}>
        <ellipse cx={0} cy={-18} rx={26} ry={9} />
        <path d="M-26 -18 V18 a26 9 0 0 0 52 0 V-18" />
        <path d="M-26 0 a26 9 0 0 0 52 0" />
      </g>
    );
  return (
    <g fill="none" stroke={cor} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
      <path d="M-20 -8 H20 V4 a20 20 0 0 1 -40 0 Z" />
      <path d="M-10 -8 V-26 M10 -8 V-26 M0 24 V34" />
    </g>
  );
};

export const MotionClaudeConectaPraMim: React.FC<ClaudeConectaPraMimProps> = ({
  durF, beats, variavelLag, impactFrame, labels,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [bPedi, bClaude, bNao, bCabo, bAgente, bSecret, bYT, bPC, bAjuda, bQualquer] = beats;
  const bVar = bSecret + variavelLag;
  const imp = Math.min(impactFrame, durF - 8);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, imp, { shake: 4, pulse: 0.12 });
  const sp = (f: number, damping = 12) => spring({ frame: frame - f, fps, config: { damping, stiffness: 150 } });
  const lin = (a: number, b: number) => interpolate(frame, [a, b], [0, 1], { ...clamp, easing: OUT });

  const balaoT = (ini: number) => {
    const nasce = sp(ini, 10);
    const vai = interpolate(frame, [ini + 8, ini + 26], [0, 1], { ...clamp, easing: OUT });
    return {
      on: frame >= ini && vai < 1,
      x: interpolate(vai, [0, 1], [EU.x + 150, CL.x - 30]),
      y: interpolate(vai, [0, 1], [EU.y - 210, CL.y - 20]),
      s: Math.min(1, nasce) * interpolate(vai, [0.6, 1], [1, 0.2], clamp),
    };
  };
  const baloes = [bPedi, bAjuda, bAjuda + 14, bAjuda + 28].map(balaoT);
  const engole = Math.max(...[bPedi, bAjuda, bAjuda + 14, bAjuda + 28].map((b) => interpolate(frame - b - 24, [0, 3, 14], [0, 1, 0], clamp)));

  const clOn = lin(bClaude, bClaude + 8);
  const corCl = clOn > 0.5 ? KIN.cyan : KIN.ink;
  const clLabel = sp(bClaude);
  const pc = lin(bPC, bPC + 22);

  const atalho = lin(bNao - 16, bNao);
  const atalhoSome = 1 - lin(bNao + 24, bNao + 40);
  const xis = sp(bNao, 9);

  const cabo = interpolate(frame, [bCabo, bAgente], [0, 1], { ...clamp, easing: OUT });
  const ponta = bez(cabo);
  const cardOn = lin(bAgente - 2, bAgente + 8);
  const cardBate = interpolate(frame - bAgente, [0, 3, 16], [0, 1, 0], clamp);
  const corCard = cardOn > 0.5 ? KIN.paper : KIN.ink;
  const gaveta = sp(bSecret, 11);

  const vVai = interpolate(frame, [bVar - 26, bVar], [0, 1], { ...clamp, easing: OUT });
  const vPos = bez(Math.min(1, vVai / 0.85));
  const vDentro = interpolate(vVai, [0.85, 1], [0, 1], clamp);
  const vx = vPos.x + (SLOT.x - CARD.x) * vDentro;
  const vBate = interpolate(frame - bVar, [0, 3, 16], [0, 1, 0], clamp);
  const varLabel = sp(bVar);
  const encaixou = frame >= bVar;

  const fio = lin(bYT - 14, bYT);
  const ytOn = frame >= bYT ? 1 : 0;
  const ytSnap = sp(bYT, 9);
  const ytLabel = sp(bYT + 2);

  const extra = EXTRAS.map((_, i) => ({ fio: lin(bQualquer + i * 10 - 8, bQualquer + i * 10 + 2), on: sp(bQualquer + i * 10 + 2, 9), bate: interpolate(frame - (bQualquer + i * 10 + 2), [0, 3, 16], [0, 1, 0], clamp) }));

  const raios = 10;
  const giro = frame * 0.5;

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="cc-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          <g filter="url(#cc-glow)">
            <g transform={`translate(${EU.x}, ${EU.y + 4 * Math.sin(frame * 0.08)})`} fill="none" stroke={KIN.gold} strokeWidth={5} strokeLinecap="round">
              <circle cx={0} cy={-92} r={56} />
              <path d="M-116 150 V86 a116 108 0 0 1 232 0 V150" />
              <line x1={-116} y1={150} x2={116} y2={150} />
            </g>

            {atalho > 0 && atalhoSome > 0 && (
              <g opacity={atalhoSome}>
                <path d={`M${CL.x + 80} ${CL.y - 60} C 980 160 1350 110 ${YT.x - YT.w / 2 - 14} ${YT.y - 20}`} fill="none" stroke={KIN.red} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - atalho} opacity={0.85} />
                {frame >= bNao && (
                  <g transform={`translate(1172, 195) scale(${Math.min(1.15, xis)})`} stroke={KIN.red} strokeWidth={9} strokeLinecap="round">
                    <line x1={-28} y1={-28} x2={28} y2={28} />
                    <line x1={-28} y1={28} x2={28} y2={-28} />
                  </g>
                )}
              </g>
            )}

            <g transform={`translate(${CL.x}, ${CL.y}) scale(${1 + 0.03 * Math.sin(frame * 0.14) + 0.1 * engole + pulse * 0.5})`}>
              <circle r={CL.r} fill={KIN.cyan} fillOpacity={0.06 + 0.1 * clOn + 0.2 * engole} stroke={corCl} strokeWidth={5} />
              {Array.from({ length: raios }, (_, i) => {
                const a = ((giro + (i * 360) / raios) * Math.PI) / 180;
                const r1 = 14;
                const r2 = (i % 2 ? 52 : 70) + 6 * Math.sin(frame * 0.2 + i);
                return <line key={i} x1={Math.cos(a) * r1} y1={Math.sin(a) * r1} x2={Math.cos(a) * r2} y2={Math.sin(a) * r2} stroke={corCl} strokeWidth={9} strokeLinecap="round" />;
              })}
            </g>
            {pc > 0 && (
              <g fill="none" stroke={KIN.gold} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
                <rect x={CL.x - 170} y={CL.y - 136} width={340} height={272} rx={18} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pc} />
                <path d={`M${CL.x - 40} ${CL.y + 136} V${CL.y + 178} M${CL.x + 40} ${CL.y + 136} V${CL.y + 178} M${CL.x - 96} ${CL.y + 178} H${CL.x + 96}`} opacity={pc} />
              </g>
            )}
            <text x={CL.x} y={CL.y - 190 + (1 - Math.min(1, clLabel)) * 18} opacity={Math.min(1, clLabel)} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800} fontSize={52} fill={KIN.cyan} letterSpacing={2}>
              {labels[0]}
            </text>

            {cabo > 0 && (
              <g>
                <path d={CABO_D} fill="none" stroke={KIN.cyan} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cabo} />
                <circle cx={ponta.x} cy={ponta.y} r={13} fill={KIN.bg} stroke={KIN.cyan} strokeWidth={5} />
                {cabo >= 1 && [0, 1, 2].map((i) => {
                  const q = bez(((frame * 0.012 + i / 3) % 1));
                  return <circle key={i} cx={q.x} cy={q.y} r={7} fill={KIN.paper} opacity={0.85} />;
                })}
              </g>
            )}

            <g transform={`translate(${CARD.x + CARD.w / 2}, ${CARD.y + CARD.h / 2}) scale(${1 + 0.04 * cardBate + 0.04 * vBate}) translate(${-(CARD.x + CARD.w / 2)}, ${-(CARD.y + CARD.h / 2)})`}>
              <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx={24} fill={KIN.bg} fillOpacity={0.85} stroke={corCard} strokeWidth={5} />
              <circle cx={CARD.x + 76} cy={CARD.y + 84} r={38} fill="none" stroke={corCard} strokeWidth={4} />
              <circle cx={CARD.x + 62} cy={CARD.y + 78} r={5} fill={corCard} />
              <circle cx={CARD.x + 90} cy={CARD.y + 78} r={5} fill={corCard} />
              <line x1={CARD.x + 140} y1={CARD.y + 68} x2={CARD.x + 300} y2={CARD.y + 68} stroke={corCard} strokeWidth={6} strokeLinecap="round" />
              <line x1={CARD.x + 140} y1={CARD.y + 102} x2={CARD.x + 250} y2={CARD.y + 102} stroke={corCard} strokeWidth={6} strokeLinecap="round" opacity={0.55} />
              <rect x={SLOT.x - SLOT.w / 2 - 12} y={SLOT.y - SLOT.h / 2 - 12} width={SLOT.w + 24} height={SLOT.h + 24} rx={18} fill={KIN.gold} fillOpacity={0.1 * Math.min(1, gaveta)}
                stroke={gaveta > 0.05 ? KIN.gold : KIN.grid} strokeWidth={4} strokeDasharray={encaixou ? undefined : "14 12"} strokeDashoffset={-frame * 0.9} />
            </g>

            {frame >= bVar - 26 && (
              <g transform={`translate(${vx}, ${vPos.y}) scale(${interpolate(vVai, [0, 0.3, 1], [0.3, 0.8, 1], clamp) + 0.12 * vBate})`}>
                <rect x={-SLOT.w / 2} y={-SLOT.h / 2} width={SLOT.w} height={SLOT.h} rx={12} fill={KIN.bg} stroke={KIN.gold} strokeWidth={5} />
                <g fill="none" stroke={KIN.gold} strokeWidth={6} strokeLinecap="round">
                  <circle cx={-62} cy={0} r={19} />
                  <path d="M-43 0 H74 M44 0 V20 M68 0 V16" />
                </g>
              </g>
            )}
            <text x={CARD.x + CARD.w / 2} y={CARD.y + CARD.h + 58 + (1 - Math.min(1, varLabel)) * 18} opacity={Math.min(1, varLabel)} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800} fontSize={46} fill={KIN.gold} letterSpacing={2}>
              {labels[1]}
            </text>

            <path d={`M${SAIDA.x} ${SAIDA.y - 60} C ${SAIDA.x + 90} ${SAIDA.y - 60} ${YT.x - 190} ${YT.y} ${YT.x - YT.w / 2} ${YT.y}`} fill="none" stroke={ytOn ? KIN.red : KIN.gold} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - fio} opacity={fio > 0 ? 1 : 0} />
            <g transform={`translate(${YT.x}, ${YT.y}) scale(${ytOn ? 0.8 + 0.2 * ytSnap + pulse : 1})`}>
              <rect x={-YT.w / 2} y={-YT.h / 2} width={YT.w} height={YT.h} rx={34} fill={KIN.red} fillOpacity={ytOn ? 0.9 : 0} stroke={ytOn ? KIN.red : KIN.ink} strokeWidth={5} />
              <path d="M-24 -32 L38 0 L-24 32 Z" fill={ytOn ? KIN.paper : "none"} stroke={ytOn ? KIN.paper : KIN.ink} strokeWidth={5} strokeLinejoin="round" />
            </g>
            <text x={YT.x} y={YT.y + YT.h / 2 + 50} opacity={Math.min(1, ytLabel)} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800} fontSize={44} fill={KIN.paper} letterSpacing={1}>
              {labels[2]}
            </text>

            {EXTRAS.map((e, i) => {
              const x = extra[i];
              if (x.fio <= 0) return null;
              const aceso = x.on > 0.01;
              return (
                <g key={i}>
                  <path d={`M${SAIDA.x} ${SAIDA.y + i * 44} C ${SAIDA.x + 110} ${SAIDA.y + i * 44} ${e.x - 200} ${e.y} ${e.x - 62} ${e.y}`} fill="none" stroke={KIN.green} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - x.fio} />
                  <g transform={`translate(${e.x}, ${e.y}) scale(${aceso ? 0.7 + 0.3 * x.on + 0.15 * x.bate : 0})`}>
                    <circle r={60} fill={KIN.green} fillOpacity={0.14 + 0.3 * x.bate} stroke={KIN.green} strokeWidth={5} />
                    <Glifo i={i} cor={KIN.green} />
                  </g>
                </g>
              );
            })}

            {baloes.map((b, i) => b.on && (
              <g key={i} transform={`translate(${b.x}, ${b.y})`}>
                <Balao frame={frame} s={b.s} />
              </g>
            ))}
          </g>
        </svg>
        <AbsoluteFill style={{ transform: `translate(${YT.x - 960}px, ${YT.y - 540}px)` }}>
          <Ricochet frame={frame} fps={fps} impactFrame={imp} colors={[KIN.red, KIN.gold]} count={16} spread={220} />
        </AbsoluteFill>
      </AbsoluteFill>
      <Flash opacity={flash * 0.7} color={KIN.red} at="88% 27%" />
    </AbsoluteFill>
  );
};

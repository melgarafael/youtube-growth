import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const iaCuidaDosPullRequestsSchema = z.object({
  durF: z.number().int().default(165),

  beats: z.array(z.number().int()).default([31, 68, 104, 130]),
  fIA: z.number().int().default(22),
  fPull: z.number().int().default(110),
  fContrib: z.number().int().default(148),

  impactFrame: z.number().int().default(150),
  rotuloIA: z.string().default("IA"),
  rotuloPull: z.string().default("pull requests"),
  rotuloContrib: z.string().default("contribuidores"),
});
export type IaCuidaDosPullRequestsProps = z.infer<typeof iaCuidaDosPullRequestsSchema>;
export const iaCuidaDosPullRequestsDefaults: IaCuidaDosPullRequestsProps = {
  durF: 165,
  beats: [31, 68, 104, 130],
  fIA: 22,
  fPull: 110,
  fContrib: 148,
  impactFrame: 150,
  rotuloIA: "IA",
  rotuloPull: "pull requests",
  rotuloContrib: "contribuidores",
};

const C = { x: 960, y: 560 };
const TX = 1590;
const FIG_X = 210;
const ROWS = [215, 415, 615, 815];
const SLOTS = [800, 630, 460, 290];
const CW = 150;
const CH = 100;
const FLY = 40;
const EXAM = 11;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const Ramo: React.FC<{ cor: string }> = ({ cor }) => (
  <g fill="none" stroke={cor} strokeWidth={5} strokeLinecap="round">
    <path d="M-16 -18V18" />
    <path d="M16 -14C16 4 -16 0 -16 12" />
    <circle cx={-16} cy={-26} r={8} fill={KIN.bg} />
    <circle cx={-16} cy={26} r={8} fill={KIN.bg} />
    <circle cx={16} cy={-22} r={8} fill={KIN.bg} />
  </g>
);

const hex = (r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");

export const MotionIaCuidaDosPullRequests: React.FC<IaCuidaDosPullRequestsProps> = ({
  durF, beats, fIA, fPull, fContrib, impactFrame, rotuloIA, rotuloPull, rotuloContrib,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = Math.min(beats.length, ROWS.length);
  const imp = useImpact(frame, fps, impactFrame, { shake: 3.2 });

  const iaOn = spring({ frame: frame - fIA, fps, config: { damping: 11, mass: 0.5, stiffness: 180 } });
  const iaK = frame >= fIA ? iaOn : 0;
  const pop = (f: number) => interpolate(frame, [f, f + 5], [0, 1], { ...clamp, easing: SNAP });
  const contribOn = pop(fContrib);

  const cards = Array.from({ length: n }, (_, i) => {
    const a = beats[i];
    const last = i === n - 1;
    const sai = a + EXAM;
    const fit = last ? impactFrame : sai + 9;
    const S = { x: FIG_X + 190, y: ROWS[i] };
    const T = { x: TX, y: SLOTS[i] };
    const voo = interpolate(frame, [a - FLY, a], [0, 1], { ...clamp, easing: SUCK });
    const enc = interpolate(frame, [sai, fit], [0, 1], { ...clamp, easing: SUCK });
    const x = enc > 0 ? lerp(C.x, T.x, enc) : lerp(S.x, C.x, voo);
    const arco = Math.sin(voo * Math.PI) * -46;
    const y = enc > 0 ? lerp(C.y, T.y, enc) : lerp(S.y, C.y, voo) + arco + (voo === 0 ? Math.sin((frame + i * 9) / 7) * 5 : 0);
    const exam = frame >= a && frame < sai;
    const ok = frame >= a + EXAM - 3;
    const selo = spring({ frame: frame - (a + EXAM - 3), fps, config: { damping: 9, mass: 0.4, stiffness: 220 } });
    const assenta = spring({ frame: frame - fit, fps, config: { damping: 10, mass: 0.5, stiffness: 200 } });
    const s = frame >= fit ? 0.86 + 0.14 * (1 - Math.min(1, assenta)) + (last ? imp.pulse : 0) : voo === 0 ? 0.82 : 1;
    return { x, y, exam, ok, selo: ok ? selo : 0, s, lupa: interpolate(frame, [a, sai], [-70, 70], clamp), fit };
  });
  const examinando = cards.some((c) => c.exam);
  const giro = frame * 2.2;
  const pulsoNucleo = 1 + 0.035 * Math.sin(frame / 5) + (examinando ? 0.05 : 0);
  const troncoCresce = interpolate(frame, [0, 14], [0.55, 1], { ...clamp, easing: SNAP });

  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <Vignette color={frame >= impactFrame ? KIN.green : KIN.cyan} />
      <AbsoluteFill style={{ transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="iaPrGlow" filterUnits="userSpaceOnUse" x={-200} y={-200} width={2320} height={1480}>
              <feGaussianBlur stdDeviation={7} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <g filter="url(#iaPrGlow)">
            {ROWS.slice(0, n).map((y, i) => (
              <path key={i} d={`M${FIG_X + 270} ${y}Q${620} ${y} ${C.x - 150} ${C.y + (y - C.y) * 0.18}`} fill="none"
                stroke={KIN.grid} strokeWidth={3} strokeDasharray="10 16" strokeDashoffset={-frame * 2.4} />
            ))}
            <path d={`M${C.x + 150} ${C.y}H${TX - 20}`} fill="none" stroke={KIN.grid} strokeWidth={3}
              strokeDasharray="10 16" strokeDashoffset={-frame * 2.4} />

            <g transform={`translate(${TX} 0)`}>
              <path d={`M0 ${930}V${lerp(930, 150, troncoCresce)}`} stroke={KIN.gold} strokeWidth={8} strokeLinecap="round" />
              <path d={`M0 ${930}V${lerp(930, 150, troncoCresce)}`} stroke={KIN.paper} strokeWidth={3} strokeLinecap="round"
                strokeDasharray="6 54" strokeDashoffset={frame * 3} opacity={0.8} />
              <circle cx={0} cy={930} r={15} fill={KIN.bg} stroke={KIN.gold} strokeWidth={6} />
              {SLOTS.slice(0, n).map((y, i) => (
                <circle key={i} cx={0} cy={y} r={11} fill={KIN.bg} stroke={KIN.gold} strokeWidth={4}
                  opacity={frame >= cards[i].fit ? 0 : 0.75} />
              ))}
            </g>

            {ROWS.slice(0, n).map((y, i) => {
              const cor = contribOn > 0 ? KIN.gold : KIN.ink;
              const k = 1 + 0.1 * contribOn * (1 - pop(fContrib + 6)) + 0.02 * Math.sin((frame + i * 11) / 9);
              return (
                <g key={i} transform={`translate(${FIG_X} ${y}) scale(${k})`} fill="none" stroke={cor} strokeWidth={5}
                  strokeLinecap="round" opacity={0.7 + 0.3 * contribOn}>
                  <circle cx={0} cy={-26} r={24} />
                  <path d="M-48 52C-48 10 48 10 48 52" />
                </g>
              );
            })}

            <g transform={`translate(${C.x} ${C.y}) scale(${(0.9 + 0.1 * iaK) * pulsoNucleo})`} opacity={0.45 + 0.55 * Math.min(1, iaK)}>
              <polygon points={hex(150)} fill="#0E1620" stroke={KIN.cyan} strokeWidth={6} strokeLinejoin="round" />
              <polygon points={hex(118)} fill="none" stroke={KIN.cyan} strokeWidth={3} opacity={0.5} />
              <circle r={134} fill="none" stroke={KIN.cyan} strokeWidth={4} strokeDasharray="40 170"
                transform={`rotate(${giro})`} />
              {[0, 60, 120, 180, 240, 300].map((a) => (
                <path key={a} d="M0 -150V-176" stroke={KIN.cyan} strokeWidth={5} strokeLinecap="round"
                  transform={`rotate(${a + 30})`} />
              ))}
            </g>

            {cards.map((c, i) => {
              const cor = c.ok ? KIN.green : KIN.paper;
              return (
                <g key={i} transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) scale(${c.s.toFixed(3)})`}>
                  <rect x={-CW / 2} y={-CH / 2} width={CW} height={CH} rx={14} fill="#121823" stroke={cor} strokeWidth={5} />
                  <g transform="translate(-36 0)"><Ramo cor={cor} /></g>
                  <path d="M6 -16H52M6 4H52M6 24H34" stroke={cor} strokeWidth={5} strokeLinecap="round" opacity={0.55} />
                  {c.exam ? (
                    <g transform={`translate(${c.lupa.toFixed(1)} -4)`} fill="none" stroke={KIN.cyan} strokeWidth={6} strokeLinecap="round">
                      <circle r={40} fill={`${KIN.cyan}22`} />
                      <path d="M29 29L58 58" />
                    </g>
                  ) : null}
                  {c.selo > 0 ? (
                    <g transform={`translate(${CW / 2 - 8} ${-CH / 2 + 8}) scale(${Math.min(1.25, c.selo).toFixed(3)})`}>
                      <circle r={28} fill={KIN.green} />
                      <path d="M-13 1L-4 10L14 -9" fill="none" stroke={KIN.bg} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                  ) : null}
                </g>
              );
            })}
          </g>

          <text x={C.x} y={C.y - 250} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800}
            fontSize={92} fill={KIN.cyan} opacity={pop(fIA)}
            transform={`translate(0 ${(1 - pop(fIA)) * 14})`}>{rotuloIA}</text>
          <text x={TX} y={84} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800}
            fontSize={52} fill={KIN.paper} opacity={pop(fPull)} transform={`translate(0 ${(1 - pop(fPull)) * 14})`}>{rotuloPull}</text>
          <text x={FIG_X + 60} y={990} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800}
            fontSize={50} fill={KIN.gold} opacity={contribOn} transform={`translate(0 ${(1 - contribOn) * 14})`}>{rotuloContrib}</text>
        </svg>
        <div style={{ position: "absolute", left: TX, top: SLOTS[n - 1], width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.green, KIN.gold]} count={16} spread={170} />
        </div>
      </AbsoluteFill>
      {imp.flash > 0.004 ? <Flash opacity={imp.flash * 0.8} color={KIN.green} at="83% 27%" /> : null}
    </AbsoluteFill>
  );
};

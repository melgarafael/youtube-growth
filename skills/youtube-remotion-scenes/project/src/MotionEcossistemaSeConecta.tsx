import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const ecossistemaSeConectaSchema = z.object({
  durF: z.number(),

  beats: z.array(z.number()),
  impactFrame: z.number(),
  labels: z.array(z.string()),
});
export type EcossistemaSeConectaProps = z.infer<typeof ecossistemaSeConectaSchema>;
export const ecossistemaSeConectaDefaults: EcossistemaSeConectaProps = {
  durF: 623,
  beats: [58, 157, 200, 247, 295, 345, 448, 488, 506, 577],
  impactFrame: 593,
  labels: ["ECOSSISTEMA", "WHATSAPP", "LIGAÇÃO", "COBRANÇA", "COMUNIDADE"],
};

type Pt = { x: number; y: number };
const SW = 4;
const E: Pt = { x: 960, y: 490 };
const M: Pt[] = [
  { x: 330, y: 300 },
  { x: 1590, y: 300 },
  { x: 960, y: 870 },
];
const MW = 110, MH = 95;

const W: [Pt, Pt, Pt][] = [
  [{ x: 440, y: 340 }, { x: 645, y: 390 }, { x: 850, y: 440 }],
  [{ x: 1480, y: 340 }, { x: 1275, y: 390 }, { x: 1070, y: 440 }],
  [{ x: 440, y: 262 }, { x: 960, y: 120 }, { x: 1480, y: 262 }],
  [{ x: 960, y: 775 }, { x: 960, y: 715 }, { x: 960, y: 655 }],
  [{ x: 1590, y: 395 }, { x: 1590, y: 840 }, { x: 1070, y: 840 }],
  [{ x: 330, y: 395 }, { x: 330, y: 840 }, { x: 850, y: 840 }],
];
const quad = ([a, c, b]: [Pt, Pt, Pt], t: number): Pt => ({
  x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * c.x + t * t * b.x,
  y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * c.y + t * t * b.y,
});
const dPath = ([a, c, b]: [Pt, Pt, Pt]) => `M ${a.x} ${a.y} Q ${c.x} ${c.y} ${b.x} ${b.y}`;

const PEOPLE: [number, number, Pt][] = [
  [96, 190, { x: 220, y: 270 }],
  [96, 470, { x: 220, y: 340 }],
  [1824, 190, { x: 1700, y: 270 }],
  [1824, 470, { x: 1700, y: 340 }],
  [600, 975, { x: 850, y: 920 }],
  [1320, 975, { x: 1070, y: 920 }],
];

export const MotionEcossistemaSeConecta: React.FC<EcossistemaSeConectaProps> = ({
  durF, beats, impactFrame, labels,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = Math.min(impactFrame, durF - 8);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, imp, { shake: 4, pulse: 0.12 });
  const boost = interpolate(frame - imp, [0, 3, 20], [0, 1, 0.4], clamp);
  const [bEco = 0, bEmp = 0, bCon = 0, bZap = 0, bLig = 0, bCob = 0, bLigar = 0, bMsg = 0, bAcende = 0, bGente = 0] = beats;

  const sp = (f: number) => spring({ frame: frame - f, fps, config: { damping: 11, mass: 0.6, stiffness: 150 } });
  const fade = (f: number, d = 8) => interpolate(frame - f, [0, d], [0, 1], clamp);
  const draw = (f: number, d = 16) => interpolate(frame - f, [0, d], [0, 1], { ...clamp, easing: OUT });

  const empOn = fade(bEmp, 10);
  const cobOn = fade(bAcende, 8);
  const mBeat = [bZap, bLig, bCob];
  const mCor = [KIN.green, KIN.cyan, KIN.gold];

  const wBeat = [bZap + 8, bLig + 8, bLig + 12, bCob + 10, bLigar, bMsg];
  const wCor = [KIN.green, KIN.cyan, KIN.paper, KIN.gold, KIN.cyan, KIN.green];

  const Icone: React.FC<{ i: number; cor: string }> = ({ i, cor }) => {
    const s = { fill: "none", stroke: cor, strokeWidth: 5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
    if (i === 0)
      return (
        <g {...s}>
          <path d="M -62 -48 H 62 Q 76 -48 76 -34 V 22 Q 76 36 62 36 H -18 L -50 62 V 36 H -62 Q -76 36 -76 22 V -34 Q -76 -48 -62 -48 Z" fill={`${cor}22`} />
          {[-34, 0, 34].map((x, k) => (
            <circle key={x} cx={x} cy={-6} r={9} fill={cor} stroke="none" opacity={0.35 + 0.65 * Math.max(0, Math.sin(frame * 0.3 - k * 1.1))} />
          ))}
        </g>
      );
    if (i === 1)
      return (
        <g {...s}>
          <g transform={`rotate(${Math.sin(frame * 0.45) * 5})`}>
            <path d="M -50 14 Q 0 -52 50 14" strokeWidth={16} />
            <rect x={-66} y={6} width={32} height={34} rx={9} fill={KIN.bg} />
            <rect x={34} y={6} width={32} height={34} rx={9} fill={KIN.bg} />
          </g>
          {[0, 1].map((k) => {
            const t = ((frame + k * 20) % 40) / 40;
            return <path key={k} d={`M ${-30 - t * 26} ${-44 - t * 16} Q 0 ${-70 - t * 26} ${30 + t * 26} ${-44 - t * 16}`} strokeWidth={3} opacity={(1 - t) * 0.8} />;
          })}
        </g>
      );
    return (
      <g {...s}>
        <path d="M -46 -66 H 30 L 50 -46 V 66 H -46 Z" fill={`${cor}${cobOn > 0.5 ? "22" : "00"}`} />
        <path d="M -26 34 H 30 M -26 50 H 10" strokeWidth={4} />
        <path d="M 16 -30 Q 2 -42 -10 -32 Q -20 -20 0 -12 Q 20 -4 10 8 Q -2 18 -18 6 M 0 -48 V 22" />
      </g>
    );
  };

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="es-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          <g filter="url(#es-glow)" strokeLinecap="round" strokeLinejoin="round">
            {W.map((w, i) => (
              <path key={i} d={dPath(w)} fill="none" stroke={KIN.grid} strokeWidth={3} strokeDasharray="4 14"
                strokeDashoffset={-frame * 0.8} opacity={0.35 + 0.65 * fade(bCon, 12)} />
            ))}

            {W.map((w, i) => {
              if (frame < wBeat[i]) return null;
              const p = draw(wBeat[i]);

              const obra = i === 3 && cobOn < 1;
              const tp = ((frame - wBeat[i]) * 0.022 + i * 0.17) % 1;
              const pk = quad(w, tp);
              return (
                <g key={i}>
                  <path d={dPath(w)} fill="none" stroke={wCor[i]} strokeWidth={5 + boost * 5}
                    pathLength={1} strokeDasharray={obra ? "0.06 0.08" : "1"} strokeDashoffset={obra ? 0 : 1 - p}
                    opacity={obra ? 0.7 * p : 1} />
                  {p >= 1 && !obra ? <circle cx={pk.x} cy={pk.y} r={8 + boost * 5} fill={KIN.paper} /> : null}
                </g>
              );
            })}

            <g transform={`translate(${E.x} ${E.y}) scale(${1 + 0.012 * Math.sin(frame * 0.15) + pulse})`}>
              {[0, 1].map((k) => {
                const t = ((frame + k * 35) % 70) / 70;
                return <circle key={k} r={170 + t * 90} fill="none" stroke={KIN.gold} strokeWidth={3} opacity={(1 - t) * (0.25 + 0.35 * empOn)} />;
              })}
              <g fill="none" stroke={KIN.gold} strokeWidth={SW + boost * 3} opacity={0.6 + 0.4 * empOn}>
                <rect x={-110} y={-150} width={220} height={310} rx={6} fill={`${KIN.gold}${empOn > 0.5 ? "1C" : "0A"}`} />
                <path d="M -128 -150 H 128 M -150 160 H 150" />
                <path d="M -60 -150 V -184 H 60 V -150" />
                {Array.from({ length: 9 }, (_, k) => {
                  const c = k % 3, r = Math.floor(k / 3);
                  const on = frame >= bEmp + k * 3;
                  const pisca = 0.55 + 0.45 * Math.sin(frame * 0.12 + k * 1.7);
                  return (
                    <rect key={k} x={-82 + c * 60} y={-122 + r * 62} width={44} height={40} rx={4} strokeWidth={3}
                      fill={on ? KIN.gold : "none"} fillOpacity={on ? 0.25 + 0.5 * pisca : 0} />
                  );
                })}
                <rect x={-24} y={84} width={48} height={76} rx={4} fill={KIN.bg} />
              </g>
            </g>

            {M.map((m, i) => {
              const b = mBeat[i];
              if (frame < b) {
                return (
                  <g key={i} stroke={KIN.grid} strokeWidth={3} fill="none" opacity={0.9 + 0.1 * Math.sin(frame * 0.2)}>
                    {[-1, 1].flatMap((sx) => [-1, 1].map((sy) => (
                      <path key={`${sx}${sy}`} d={`M ${m.x + sx * MW} ${m.y + sy * MH} v ${-sy * 30} m 0 ${sy * 30} h ${-sx * 30}`} />
                    )))}
                  </g>
                );
              }
              const e = sp(b);
              const obra = i === 2 && cobOn < 1;
              const cor = mCor[i];
              const ring = interpolate(frame - (i === 2 ? bAcende : b), [0, 20], [0, 1], clamp);
              return (
                <g key={i} transform={`translate(${m.x} ${m.y}) scale(${(0.55 + 0.45 * e) * (1 + pulse + 0.01 * Math.sin(frame * 0.17 + i))})`}
                  opacity={Math.min(1, e * 1.6)}>
                  {ring > 0 && ring < 1 ? (
                    <rect x={-MW - ring * 50} y={-MH - ring * 50} width={(MW + ring * 50) * 2} height={(MH + ring * 50) * 2} rx={24 + ring * 30}
                      fill="none" stroke={cor} strokeWidth={4} opacity={1 - ring} />
                  ) : null}
                  <rect x={-MW} y={-MH} width={MW * 2} height={MH * 2} rx={24}
                    fill={obra ? KIN.bg : `${cor}1F`} stroke={cor} strokeWidth={SW + boost * 3}
                    strokeDasharray={obra ? "16 14" : undefined} strokeDashoffset={obra ? -frame * 0.9 : undefined}
                    opacity={obra ? 0.8 : 1} />
                  <g opacity={obra ? 0.6 : 1}><Icone i={i} cor={obra ? cor : KIN.paper} /></g>
                </g>
              );
            })}

            {PEOPLE.map(([x, y, to], i) => {
              const b = bGente + i * 3;
              if (frame < b) return null;
              const e = sp(b);
              const p = draw(b + 2, 10);
              return (
                <g key={i}>
                  <path d={`M ${x} ${y} L ${to.x} ${to.y}`} fill="none" stroke={KIN.paper} strokeWidth={3 + boost * 3}
                    pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} opacity={0.8} />
                  <g transform={`translate(${x} ${y}) scale(${(0.5 + 0.5 * e) * (1 + pulse)})`} opacity={Math.min(1, e * 1.6)}>
                    <circle r={62} fill={KIN.bg} stroke={KIN.paper} strokeWidth={SW} />
                    <circle cy={-14} r={18} fill={KIN.paper} />
                    <path d="M -34 40 Q -34 10 0 10 Q 34 10 34 40 Z" fill={KIN.paper} />
                  </g>
                </g>
              );
            })}

            {([
              [960, 64, labels[0], KIN.gold, bEco, 50],
              [330, 166, labels[1], KIN.paper, bZap, 40],
              [1590, 166, labels[2], KIN.paper, bLig, 40],
              [960, 1010, labels[3], KIN.paper, bCob, 40],
            ] as [number, number, string | undefined, string, number, number][]).map(([x, y, t, cor, b, size], k) => (
              <text key={k} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800}
                fontSize={size} letterSpacing={3} fill={cor} opacity={fade(b, 7) * (k === 0 ? 1 - fade(bGente, 6) : 1)}>
                {t ?? ""}
              </text>
            ))}
            <text x={960} y={64} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800}
              fontSize={50} letterSpacing={3} fill={KIN.paper} opacity={fade(bGente + 4, 6)}>
              {labels[4] ?? ""}
            </text>
          </g>
        </svg>
        <Ricochet frame={frame} fps={fps} impactFrame={imp} colors={[KIN.cyan, KIN.gold]} count={20} spread={340} />
      </AbsoluteFill>
      <Flash opacity={flash * 0.7} color={KIN.gold} at="50% 50%" />
    </AbsoluteFill>
  );
};

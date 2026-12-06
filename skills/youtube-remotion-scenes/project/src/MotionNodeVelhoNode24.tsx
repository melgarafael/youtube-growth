import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const nodeVelhoNode24Schema = z.object({
  durF: z.number().int().default(307),
  beats: z.array(z.number().int()).default([59, 122, 170, 205, 235, 269, 281, 286]),
  rotuloServidor: z.string().default("VPS"),
  rotuloIdade: z.string().default("6 meses"),
  rotuloVelho: z.string().default("Node"),
  rotuloNovo: z.string().default("Node 24"),
});
export type NodeVelhoNode24Props = z.infer<typeof nodeVelhoNode24Schema>;
export const nodeVelhoNode24Defaults: NodeVelhoNode24Props = {
  durF: 307,
  beats: [59, 122, 170, 205, 235, 269, 281, 286],
  rotuloServidor: "VPS",
  rotuloIdade: "6 meses",
  rotuloVelho: "Node",
  rotuloNovo: "Node 24",
};

const glow = (c: string, r = 8) => ({ filter: `drop-shadow(0 0 ${r}px ${c})` });
const BAY = { x: 960, y: 530 };

const gearPath = (R: number, h: number, n: number) => {
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const w = (Math.PI * 2) / n;
    [[R, 0.0], [R + h, 0.12], [R + h, 0.38], [R, 0.5]].forEach(([r, k]) => {
      pts.push(`${(Math.cos(a + w * k) * r).toFixed(1)} ${(Math.sin(a + w * k) * r).toFixed(1)}`);
    });
  }
  return `M ${pts.join(" L ")} Z`;
};
const GEAR = gearPath(140, 34, 10);

const Gear: React.FC<{ cor: string; rot: number; fill?: number; sw?: number }> = ({ cor, rot, fill = 0.08, sw = 6 }) => (
  <g transform={`rotate(${rot})`}>
    <path d={GEAR} fill={cor} fillOpacity={fill} stroke={cor} strokeWidth={sw} strokeLinejoin="round" />
    <circle r={48} fill={KIN.bg} stroke={cor} strokeWidth={sw} />
    {[0, 72, 144, 216, 288].map((a) => (
      <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 94} cy={Math.sin((a * Math.PI) / 180) * 94} r={13}
        fill={KIN.bg} stroke={cor} strokeWidth={4} />
    ))}
  </g>
);

export const MotionNodeVelhoNode24: React.FC<NodeVelhoNode24Props> = ({
  beats, rotuloServidor, rotuloIdade, rotuloVelho, rotuloNovo,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [bVps, bIdade, bTem, bNode, bSolta, bTroca, bRot24, bSnap] = beats;
  const P = (f: number, d = 12, e: (n: number) => number = OUT) =>
    interpolate(frame, [f, f + d], [0, 1], { ...clamp, easing: e });

  const impVelho = useImpact(frame, fps, bNode, { shake: 2.4, pulse: 0.08 });
  const imp = useImpact(frame, fps, bSnap, { shake: 4.2 });
  const ok = P(bSnap, 8);
  const blink = 0.5 + 0.5 * Math.sin(frame / 3);

  const jerk = interpolate(frame % 24, [0, 8, 10, 24], [0, 9, 0, 0], clamp);
  const velha = P(bNode, 8);
  const solta = P(bSolta, 20);
  const sai = P(bTroca, 13, SUCK);
  const vx = BAY.x - 520 * sai + (frame >= bSolta && sai === 0 ? Math.sin(frame * 1.7) * 5 * solta : 0);
  const vy = BAY.y + 780 * sai;
  const vrot = jerk * (1 - velha * 0.6) - 14 * solta - 170 * sai;

  const chega = P(bTroca, 9, OUT);
  const encaixa = interpolate(frame, [bSnap - 8, bSnap], [0, 1], { ...clamp, easing: SUCK });
  const nx = 2150 + (1650 - 2150) * chega + (BAY.x - 1650) * encaixa;
  const nrot = frame * 5;

  const calT = P(bIdade - 6, 10, SNAP);
  const k = Math.max(0, Math.min(6, Math.floor((frame - bIdade) / 7) + 1));
  const fp = frame >= bIdade && frame < bIdade + 42 ? ((frame - bIdade) % 7) / 7 : 1;
  const tem = P(bTem, 8);

  const corChassi = KIN.ink;
  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={ok > 0.5 ? KIN.green : velha > 0.5 ? KIN.red : KIN.gold} />
      <AbsoluteFill style={{ transform: `translate(${imp.shakeX + impVelho.shakeX}px, ${imp.shakeY + impVelho.shakeY}px)` }}>
        <svg viewBox="0 0 1920 1080" width="100%" height="100%">
          <g transform={`translate(${BAY.x} 550) scale(${1 + imp.pulse * 0.25}) translate(${-BAY.x} -550)`}
            style={glow(ok > 0.5 ? KIN.green : corChassi, 6 + ok * 12)}>
            <rect x={520} y={200} width={880} height={700} rx={30} fill={KIN.bg} stroke={corChassi} strokeWidth={5} />
            <rect x={520} y={200} width={880} height={700} rx={30} fill="none" stroke={KIN.green} strokeWidth={6} opacity={ok} />
            {[486, 1400].map((x) => (
              <g key={x}>
                <rect x={x} y={330} width={34} height={440} rx={8} fill={KIN.bg} stroke={ok > 0.5 ? KIN.green : corChassi}
                  strokeWidth={4} />
                <circle cx={x + 17} cy={370} r={7} fill={ok > 0.5 ? KIN.green : corChassi} />
                <circle cx={x + 17} cy={730} r={7} fill={ok > 0.5 ? KIN.green : corChassi} />
              </g>
            ))}
            <line x1={520} x2={1400} y1={280} y2={280} stroke={ok > 0.5 ? KIN.green : KIN.grid} strokeWidth={4} />
            {[1350, 1308, 1266].map((x, i) => (
              <circle key={x} cx={x} cy={240} r={12}
                fill={ok > 0.5 ? KIN.green : i === 0 ? KIN.red : KIN.grid}
                opacity={ok > 0.5 ? 0.6 + 0.4 * Math.sin(frame / 2 + i) : i === 0 ? 0.35 + 0.65 * blink : 0.9} />
            ))}
            {[570, 620, 670, 720].map((x) => (
              <line key={x} x1={x} x2={x} y1={222} y2={258} stroke={ok > 0.5 ? KIN.green : KIN.grid} strokeWidth={5}
                strokeLinecap="round" />
            ))}
            {[570, 1190].map((x, i) => {
              const u = interpolate(frame, [bTem + i * 5, bTem + i * 5 + 8], [0, 1], clamp);
              const c = u > 0.5 ? KIN.green : KIN.grid;
              return (
                <g key={x} opacity={0.75 + 0.25 * u}>
                  <rect x={x} y={440} width={160} height={190} rx={14} fill={KIN.green} fillOpacity={0.07 * u} stroke={c}
                    strokeWidth={4} />
                  <circle cx={x + 30} cy={472} r={10} fill={c} opacity={u > 0.5 ? 0.6 + 0.4 * Math.sin(frame / 3 + i * 2) : 0.8} />
                  {[510, 545, 580].map((y, j) => (
                    <line key={y} x1={x + 24} x2={x + 24 + (u > 0.5 ? 60 + 50 * (0.5 + 0.5 * Math.sin(frame / 5 + j * 2 + i)) : 112)}
                      y1={y} y2={y} stroke={c} strokeWidth={4} strokeLinecap="round" />
                  ))}
                </g>
              );
            })}
            <circle cx={BAY.x} cy={BAY.y} r={200} fill="none" stroke={ok > 0.5 ? KIN.green : velha > 0.5 ? KIN.red : KIN.grid}
              strokeWidth={4} strokeDasharray="14 12" strokeDashoffset={ok > 0.5 ? -frame * 4 : 0}
              opacity={0.55 + 0.35 * (velha > 0.5 && ok < 0.5 ? blink : 1)} />
          </g>

          <text x={BAY.x} y={130} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800}
            fontSize={68 * interpolate(P(bVps, 10, SNAP), [0, 1], [0.6, 1])} fill={ok > 0.5 ? KIN.green : KIN.paper}
            opacity={P(bVps, 5)}>{rotuloServidor}</text>

          <g opacity={P(bIdade - 6, 5)}>
            <line x1={385} x2={486} y1={470} y2={470} stroke={KIN.gold} strokeWidth={4} strokeDasharray="8 8" />
            <g transform={`translate(270 470) scale(${calT})`} style={glow(KIN.gold, 8 + (1 - fp) * 10)}>
              <rect x={-112} y={-100} width={224} height={204} rx={18} fill={KIN.bg} stroke={KIN.gold} strokeWidth={5} />
              <rect x={-112} y={-100} width={224} height={46} rx={18} fill={KIN.gold} opacity={0.9} />
              <rect x={-62} y={-122} width={12} height={38} rx={6} fill={KIN.paper} />
              <rect x={50} y={-122} width={12} height={38} rx={6} fill={KIN.paper} />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <rect key={i} x={-84 + (i % 3) * 60} y={-30 + Math.floor(i / 3) * 60} width={48} height={46} rx={8}
                  fill={i < k ? KIN.gold : "none"} fillOpacity={0.9} stroke={i < k ? KIN.gold : KIN.grid} strokeWidth={4} />
              ))}
              <rect x={-106} y={-54} width={212} height={152 * (1 - fp)} rx={10} fill={KIN.gold} opacity={0.32 * (1 - fp)} />
            </g>
            <text x={270} y={650} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800}
              fontSize={56} fill={KIN.gold} opacity={P(bIdade, 6)}>{rotuloIdade}</text>
          </g>

          <g transform={`translate(${vx} ${vy}) scale(${1 + solta * 0.05 + impVelho.pulse})`} opacity={1 - sai}>
            <g opacity={1 - velha} style={glow(KIN.ink, 4)}>
              <Gear cor={KIN.ink} rot={vrot} fill={0.05} />
            </g>
            <g opacity={velha * (0.82 + 0.18 * blink)} style={glow(KIN.red, 10)}>
              <Gear cor={KIN.red} rot={vrot} fill={0.14} />
              <g transform={`rotate(${vrot})`}>
                <path d="M -150 -70 L -92 -40 L -108 -4 L -40 22 L -58 60 L 10 82 L -6 124 L 60 160" fill="none"
                  stroke={KIN.paper} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" pathLength={1}
                  strokeDasharray="1" strokeDashoffset={1 - P(bNode + 2, 10)} />
              </g>
            </g>
          </g>
          <text x={BAY.x} y={820} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800}
            fontSize={58} fill={KIN.red} opacity={P(bNode, 5) * (1 - P(bTroca, 6))}>{rotuloVelho}</text>

          <g opacity={P(bTroca, 4)}>
            <g transform={`translate(${nx} ${BAY.y}) scale(${1 + imp.pulse})`} style={glow(KIN.green, 10 + imp.pulse * 80)}>
              <Gear cor={KIN.green} rot={nrot} fill={0.14} sw={7} />
            </g>
            <text x={nx} y={820} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800}
              fontSize={58 * (1 + imp.pulse)} fill={KIN.green} opacity={P(bRot24, 4)}>{rotuloNovo}</text>
          </g>
          {[730, 1190].map((x, i) => (
            <line key={x} x1={i === 0 ? 758 : 1162} x2={x} y1={BAY.y} y2={BAY.y} stroke={KIN.green} strokeWidth={5}
              strokeDasharray="8 8" strokeDashoffset={-frame * 3} opacity={ok * tem} />
          ))}
        </svg>
        <div style={{ position: "absolute", left: BAY.x, top: BAY.y, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={bSnap} colors={[KIN.green, KIN.gold]} spread={260} count={18} />
        </div>
      </AbsoluteFill>
      <Flash opacity={imp.flash} color={KIN.green} at="50% 49%" />
      <Flash opacity={impVelho.flash * 0.6} color={KIN.red} at="50% 49%" />
    </AbsoluteFill>
  );
};

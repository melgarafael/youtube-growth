import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const assinaturaOuChaveSchema = z.object({
  durF: z.number().int().default(369),
  beats: z.array(z.number().int()).default([46, 74, 93, 133, 201, 226, 254, 293, 310, 346]),
  rotuloAssinatura: z.string().default("assinatura"),
  rotuloA: z.string().default("Claude"),
  rotuloB: z.string().default("Codex"),
  rotuloChave: z.string().default("chave"),
});
export type AssinaturaOuChaveProps = z.infer<typeof assinaturaOuChaveSchema>;
export const assinaturaOuChaveDefaults: AssinaturaOuChaveProps = {
  durF: 369,
  beats: [46, 74, 93, 133, 201, 226, 254, 293, 310, 346],
  rotuloAssinatura: "assinatura",
  rotuloA: "Claude",
  rotuloB: "Codex",
  rotuloChave: "chave",
};

const glow = (c: string, r = 8) => ({ filter: `drop-shadow(0 0 ${r}px ${c})` });
const SOCK = { x: 1295, y: 470 };
const PLUGADO = { x: 1179, y: 470 };

const Plug: React.FC<{ x: number; y: number; s: number; cor: string; rot: string; g: number; op: number }> = ({
  x, y, s, cor, rot, g, op,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op} style={glow(cor, 6 + g * 18)}>
    <rect x={95} y={-26} width={36} height={12} rx={4} fill={cor} />
    <rect x={95} y={14} width={36} height={12} rx={4} fill={cor} />
    <rect x={-95} y={-48} width={190} height={96} rx={18} fill={KIN.bg} stroke={cor} strokeWidth={5} />
    <text x={0} y={2} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800}
      fontSize={40} fill={cor}>{rot}</text>
  </g>
);

export const MotionAssinaturaOuChave: React.FC<AssinaturaOuChaveProps> = ({
  beats, rotuloAssinatura, rotuloA, rotuloB, rotuloChave,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [bAss, bA, bB, bCon, bMes, bPagaA, bPagaB, bMesma, bOu, bChave] = beats;
  const P = (f: number, d = 12, e: (n: number) => number = OUT) =>
    interpolate(frame, [f, f + d], [0, 1], { ...clamp, easing: e });
  const bump = (f: number) => interpolate(frame - f, [0, 4, 18], [0, 1, 0], clamp);

  const imp = useImpact(frame, fps, bCon, { shake: 3.4 });
  const imp2 = useImpact(frame, fps, bMesma, { shake: 1.6, pulse: 0.08 });

  const cardT = P(bAss - 4, 12, SNAP);

  const aPark = P(bA, 12, SNAP);
  const aPlug = P(bCon - 10, 10, SUCK);
  const ax = 460 + (800 - 460) * aPark + (PLUGADO.x - 800) * aPlug;
  const ay = 470 + (300 - 470) * aPark + (PLUGADO.y - 300) * aPlug;
  const bPark = P(bB, 12, SNAP);
  const bx = 460 + (800 - 460) * bPark;
  const by = 530 + (640 - 530) * bPark;

  const on = P(bCon, 10);
  const veloz = frame >= bMesma ? 18 : 10;
  const blink = 0.5 + 0.5 * Math.sin(frame / 4);

  const calT = P(bMes - 4, 12, SNAP);
  const loc = frame >= bMes ? (frame - bMes) % 30 : 99;
  const calPulse = 1 + 0.12 * Math.exp(-loc / 5);
  const flip = interpolate(loc, [0, 10], [0, 1], clamp);
  const dotY = interpolate(loc, [0, 9], [372, 470], clamp);

  const ramoT = P(bOu, 14);
  const keyT = P(bChave - 6, 10, SNAP);
  const keyLab = P(bChave, 5);

  const corSrv = KIN.ink;
  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={on > 0.5 ? KIN.green : KIN.gold} />
      <AbsoluteFill style={{ transform: `translate(${imp.shakeX + imp2.shakeX}px, ${imp.shakeY + imp2.shakeY}px)` }}>
        <svg viewBox="0 0 1920 1080" width="100%" height="100%">
          <path d={`M 460 470 C 610 470, ${ax - 245} ${ay}, ${ax - 95} ${ay}`} fill="none" stroke={KIN.gold}
            strokeWidth={6} opacity={P(bA, 6) * 0.85} strokeLinecap="round" />
          <path d={`M 460 530 C 600 530, ${bx - 235} ${by}, ${bx - 95} ${by}`} fill="none" stroke={KIN.cyan}
            strokeWidth={6} opacity={P(bB, 6) * 0.85} strokeLinecap="round" />
          <path d={`M 460 470 C 610 470, ${ax - 245} ${ay}, ${ax - 95} ${ay}`} fill="none" stroke={KIN.green}
            strokeWidth={7} strokeDasharray="26 24" strokeDashoffset={-frame * veloz} opacity={on}
            strokeLinecap="round" style={glow(KIN.green, 10)} />
          <path d={`M ${bx + 135} ${by} C 1120 640, 1180 520, 1262 492`} fill="none" stroke={KIN.cyan}
            strokeWidth={4} strokeDasharray="10 14" strokeDashoffset={-frame * 2}
            opacity={P(bCon + 12, 12) * (0.45 + 0.5 * bump(bPagaB))} strokeLinecap="round" />

          <g style={glow(on > 0.5 ? KIN.green : corSrv, 6 + on * 10 + imp.pulse * 40)}>
            <rect x={1320} y={210} width={420} height={580} rx={26} fill={KIN.bg} stroke={corSrv} strokeWidth={5} />
            <rect x={1320} y={210} width={420} height={580} rx={26} fill="none" stroke={KIN.green} strokeWidth={5}
              opacity={on} />
            {[240, 375, 510, 645].map((y, i) => {
              const u = P(bCon + 3 + i * 5, 8);
              return (
                <g key={y}>
                  <rect x={1350} y={y} width={360} height={110} rx={14} fill="none" stroke={KIN.grid} strokeWidth={4} />
                  <rect x={1350} y={y} width={360} height={110} rx={14} fill={KIN.green} fillOpacity={0.08 * u}
                    stroke={KIN.green} strokeWidth={4} opacity={u} />
                  <circle cx={1390} cy={y + 55} r={11} fill={u > 0.5 ? KIN.green : KIN.gold}
                    opacity={u > 0.5 ? 0.6 + 0.4 * Math.sin(frame / 3 + i) : 0.2 + 0.25 * blink} />
                  <circle cx={1428} cy={y + 55} r={11} fill={u > 0.5 ? KIN.green : KIN.grid}
                    opacity={u > 0.5 ? 0.6 + 0.4 * Math.cos(frame / 4 + i) : 0.8} />
                  {[35, 55, 75].map((dy, j) => (
                    <line key={dy} x1={1480} x2={1480 + (u > 0.5 ? 120 + 80 * (0.5 + 0.5 * Math.sin(frame / 5 + i + j * 2)) : 200)}
                      y1={y + dy} y2={y + dy} stroke={u > 0.5 ? KIN.green : KIN.grid} strokeWidth={4} strokeLinecap="round" />
                  ))}
                </g>
              );
            })}
          </g>

          <Plug x={bx} y={by} s={0.4 + 0.6 * bPark} cor={KIN.cyan} rot={rotuloB} g={bump(bB) + bump(bPagaB)} op={P(bB, 4)} />
          <Plug x={ax} y={ay} s={0.4 + 0.6 * aPark + imp.pulse * 0.5} cor={KIN.gold} rot={rotuloA}
            g={bump(bA) + bump(bPagaA) + imp.pulse * 4} op={P(bA, 4)} />

          <g style={glow(on > 0.5 ? KIN.green : KIN.gold, 8)}>
            <rect x={1270} y={415} width={56} height={110} rx={12} fill={KIN.bg}
              stroke={on > 0.5 ? KIN.green : KIN.gold} strokeWidth={5} />
            <rect x={1284} y={444} width={26} height={12} rx={4} fill={on > 0.5 ? KIN.green : KIN.gold} opacity={0.9} />
            <rect x={1284} y={484} width={26} height={12} rx={4} fill={on > 0.5 ? KIN.green : KIN.gold} opacity={0.9} />
            <rect x={1270 - 14 * blink} y={415 - 14 * blink} width={56 + 28 * blink} height={110 + 28 * blink} rx={18}
              fill="none" stroke={KIN.gold} strokeWidth={3} opacity={(1 - on) * (1 - blink) * 0.9} />
          </g>

          <g transform={`translate(300 500) scale(${(0.9 + 0.1 * cardT) * (1 + imp2.pulse)})`} opacity={0.3 + 0.7 * P(bAss - 4, 5)}
            style={glow(KIN.gold, 8 + bump(bMesma) * 16)}>
            <rect x={-160} y={-105} width={320} height={210} rx={24} fill={KIN.bg} stroke={KIN.gold} strokeWidth={5} />
            <g transform={`rotate(${frame * 2.4})`}>
              <path d="M -52 -18 A 55 55 0 0 1 50 -22" fill="none" stroke={KIN.gold} strokeWidth={7} strokeLinecap="round" />
              <path d="M 52 18 A 55 55 0 0 1 -50 22" fill="none" stroke={KIN.gold} strokeWidth={7} strokeLinecap="round" />
              <path d="M 36 -40 L 54 -20 L 28 -12 Z" fill={KIN.gold} />
              <path d="M -36 40 L -54 20 L -28 12 Z" fill={KIN.gold} />
            </g>
            <circle cx={160} cy={-30} r={9} fill={KIN.gold} />
            <circle cx={160} cy={30} r={9} fill={KIN.cyan} opacity={P(bB, 4)} />
          </g>
          <text x={300} y={672} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800}
            fontSize={48 * (1 + imp2.pulse)} fill={KIN.gold} opacity={P(bAss, 6)}>{rotuloAssinatura}</text>

          <g opacity={P(bMes - 4, 5)}>
            <line x1={770} x2={770} y1={372} y2={470} stroke={KIN.green} strokeWidth={4} strokeDasharray="6 8" />
            <circle cx={770} cy={dotY} r={9} fill={KIN.green} opacity={loc < 10 ? 1 : 0} style={glow(KIN.green, 10)} />
            <g transform={`translate(770 280) scale(${calT * calPulse})`} style={glow(KIN.green, 8 + (calPulse - 1) * 120)}>
              <rect x={-88} y={-78} width={176} height={160} rx={16} fill={KIN.bg} stroke={KIN.green} strokeWidth={5} />
              <rect x={-88} y={-78} width={176} height={38} rx={16} fill={KIN.green} opacity={0.85} />
              <rect x={-50} y={-96} width={10} height={32} rx={5} fill={KIN.paper} />
              <rect x={40} y={-96} width={10} height={32} rx={5} fill={KIN.paper} />
              {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => (
                <rect key={`${r}${c}`} x={-66 + c * 36} y={-24 + r * 32} width={22} height={20} rx={5}
                  fill={r === 1 && c === 2 ? KIN.gold : KIN.grid} />
              )))}
              <rect x={-84} y={-40} width={168} height={118 * (1 - flip)} rx={8} fill={KIN.green} opacity={0.3 * (1 - flip)} />
            </g>
          </g>

          <g opacity={ramoT}>
            <path d="M 800 905 C 1080 905, 1180 760, 1308 742" fill="none" stroke={KIN.ink} strokeWidth={4}
              strokeDasharray="12 14" strokeDashoffset={-frame * 3} strokeLinecap="round" />
            <circle cx={1320} cy={740} r={13 + 3 * blink} fill={KIN.bg} stroke={KIN.paper} strokeWidth={4} />
          </g>
          <g transform={`translate(${700 - 90 * (1 - keyT)} 905) scale(0.9)`} opacity={P(bChave - 6, 5)}
            style={glow(KIN.paper, 8)}>
            <circle cx={-60} cy={0} r={34} fill="none" stroke={KIN.paper} strokeWidth={7} />
            <path d="M -26 0 L 100 0 M 62 0 L 62 28 M 88 0 L 88 22" fill="none" stroke={KIN.paper} strokeWidth={7}
              strokeLinecap="round" />
          </g>
          <text x={700} y={990} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800}
            fontSize={42} fill={KIN.paper} opacity={keyLab}>{rotuloChave}</text>
        </svg>
        <div style={{ position: "absolute", left: SOCK.x, top: SOCK.y, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={bCon} colors={[KIN.green, KIN.gold]} />
        </div>
      </AbsoluteFill>
      <Flash opacity={imp.flash} color={KIN.green} at="67% 44%" />
    </AbsoluteFill>
  );
};

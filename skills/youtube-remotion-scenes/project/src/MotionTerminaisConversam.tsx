import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK } from "./fx";
import { dBolha } from "./kitEnxameLoja";

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

export const terminaisConversamSchema = z.object({
  durF: z.number().int(),
  transparent: z.boolean(),
  impactFrame: z.number().int(),
  portoX: z.array(z.number()),
  portoY: z.number(),
  portoTam: z.number(),
  fadeOutF: z.number().int(),
  corTinta: z.string(), corAureola: z.string(), corIda: z.string(), corVolta: z.string(),
  sw: z.number(),
});
export const terminaisConversamDefaults: z.infer<typeof terminaisConversamSchema> = {
  durF: 117, transparent: true, impactFrame: 89,
  portoX: [620, 1012, 1400], portoY: 360, portoTam: 32,
  fadeOutF: 10,
  corTinta: "#141922", corAureola: "#F4F2EC", corIda: KIN.cyan, corVolta: KIN.gold,
  sw: 3.4,
};

const Tinta: React.FC<{ d: string; tinta: string; aureola: string; sw: number; draw?: number; op?: number }> =
  ({ d, tinta, aureola, sw, draw = 1, op = 1 }) => {
    if (draw <= 0.005 || op <= 0.005) return null;
    const cortado = draw < 0.999;
    const dash = cortado
      ? { pathLength: 1, strokeDasharray: "1 1", strokeDashoffset: 1 - draw }
      : {};
    return (
      <g opacity={op} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={d} stroke={aureola} strokeWidth={sw * 2.6} strokeOpacity={0.75} {...dash} />
        <path d={d} stroke={tinta} strokeWidth={sw} strokeOpacity={0.95} {...dash} />
      </g>
    );
  };

const arco = (x0: number, x1: number, y: number, topo: number) => ({
  d: `M ${x0} ${y} Q ${(x0 + x1) / 2} ${topo * 2 - y} ${x1} ${y}`,
  at: (t: number) => {
    const u = 1 - t;
    return {
      x: u * u * x0 + 2 * u * t * ((x0 + x1) / 2) + t * t * x1,
      y: u * u * y + 2 * u * t * (topo * 2 - y) + t * t * y,
    };
  },
});

export const MotionTerminaisConversam: React.FC<z.infer<typeof terminaisConversamSchema>> = ({
  durF, transparent, impactFrame, portoX, portoY, portoTam, fadeOutF,
  corTinta, corAureola, corIda, corVolta, sw,
}) => {
  const frame = useCurrentFrame();
  const fade = c01(ip(frame, [durF - fadeOutF, durF - 1], [1, 0]));
  const vivo = fade;
  const [x1, x2, x3] = [portoX[0] ?? 620, portoX[1] ?? 1012, portoX[2] ?? 1400];

  const B = { portos: 3, unissono: 20, conversar: 36, entre: 60 };
  const portos = [0, 1, 2].map((i) => c01(ip(frame, [B.portos + i * 5, B.portos + i * 5 + 8], [0, 1], SNAP)));
  const unissono = ip(frame, [B.unissono, B.unissono + 4, B.unissono + 12], [0, 1, 0]);

  const a12 = arco(x1, x2, portoY, 220);
  const draw12 = c01(ip(frame, [B.conversar, B.conversar + 6], [0, 1], OUT));
  const bal12 = ip(frame, [B.conversar + 2, impactFrame], [0, 1], SUCK);
  const recebe2 = ip(frame, [impactFrame, impactFrame + 3, impactFrame + 11], [0, 1, 0]);

  const a23 = arco(x2, x3, portoY, 230);
  const a31 = arco(x3, x1, portoY, 175);
  const draw23 = c01(ip(frame, [B.entre, B.entre + 6], [0, 1], OUT));
  const draw31 = c01(ip(frame, [B.entre + 2, B.entre + 9], [0, 1], OUT));
  const bal23 = ip(frame, [B.entre + 3, B.entre + 22], [0, 1], SUCK);
  const bal31 = ip(frame, [B.entre + 5, B.entre + 26], [0, 1], SUCK);
  const recebe3 = ip(frame, [B.entre + 22, B.entre + 25, B.entre + 33], [0, 1, 0]);
  const recebe1 = ip(frame, [B.entre + 26, B.entre + 29, B.entre + 37], [0, 1, 0]);

  const Porto: React.FC<{ x: number; p: number; brilho: number }> = ({ x, p, brilho }) => {
    if (p <= 0.01) return null;
    const m = portoTam / 2;
    const esc = (0.7 + 0.3 * p) * (1 + 0.18 * unissono + 0.25 * brilho);
    return (
      <g transform={`translate(${x} ${portoY}) scale(${esc})`} opacity={c01(p * 1.4)}>
        <Tinta d={`M ${-m} ${10} L ${-m} 0 L ${m} 0 L ${m} 10`} tinta={corTinta} aureola={corAureola} sw={sw} />
        <circle cx={0} cy={0} r={4.6 + 2.6 * brilho} fill={brilho > 0.15 ? corIda : corTinta}
          stroke={corAureola} strokeWidth={1.6} />
      </g>
    );
  };

  const Balao: React.FC<{ pt: { x: number; y: number }; cor: string; op: number; w?: number }> =
    ({ pt, cor, op, w = 34 }) => {
      if (op <= 0.01) return null;
      const d = dBolha(pt.x, pt.y, w, w * 0.7, 7);
      return (
        <g opacity={op}>
          <path d={d} fill="none" stroke={corAureola} strokeWidth={5.4} strokeOpacity={0.8} strokeLinejoin="round" />
          <path d={d} fill={cor} fillOpacity={0.92} stroke={corTinta} strokeWidth={2} strokeLinejoin="round" />
        </g>
      );
    };

  return (
    <AbsoluteFill style={transparent ? undefined : { backgroundColor: KIN.bg }}>
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <g opacity={vivo}>
          <Tinta d={a12.d} tinta={corTinta} aureola={corAureola} sw={sw} draw={draw12} op={0.9} />
          <Tinta d={a23.d} tinta={corTinta} aureola={corAureola} sw={sw} draw={draw23} op={0.9} />
          <Tinta d={a31.d} tinta={corTinta} aureola={corAureola} sw={sw} draw={draw31} op={0.9} />

          <Porto x={x1} p={portos[0]!} brilho={recebe1} />
          <Porto x={x2} p={portos[1]!} brilho={recebe2} />
          <Porto x={x3} p={portos[2]!} brilho={recebe3} />

          {bal12 > 0.001 && bal12 < 1 ? <Balao pt={a12.at(bal12)} cor={corIda} op={1} /> : null}
          {bal23 > 0.001 && bal23 < 1 ? <Balao pt={a23.at(bal23)} cor={corIda} op={1} /> : null}
          {bal31 > 0.001 && bal31 < 1 ? <Balao pt={a31.at(bal31)} cor={corVolta} op={1} w={30} /> : null}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

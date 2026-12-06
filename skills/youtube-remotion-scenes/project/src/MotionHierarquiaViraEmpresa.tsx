import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const hierarquiaViraEmpresaSchema = z.object({
  durF: z.number(),

  beats: z.array(z.number()),
  labels: z.array(z.string()),
});
export type HierarquiaViraEmpresaProps = z.infer<typeof hierarquiaViraEmpresaSchema>;
export const hierarquiaViraEmpresaDefaults: HierarquiaViraEmpresaProps = {
  durF: 704,
  beats: [65, 82, 165, 268, 353, 367, 427, 487, 508, 546, 587, 603, 627, 680],
  labels: ["HIERARQUIA", "LÍDER", "GERENTE", "DIRETOR", "FUNCIONÁRIOS"],
};

const FINAL: [number, number][] = [[960, 290], [620, 540], [1300, 540], [460, 790], [780, 790], [1140, 790], [1460, 790]];
const START: [number, number][] = [[1150, 650], [420, 350], [1500, 330], [330, 770], [760, 520], [1560, 760], [940, 860]];
const PARENT = [-1, 0, 0, 1, 1, 2, 2];
const NIVEL = [0, 1, 1, 2, 2, 2, 2];
const R = [58, 50, 50, 44, 44, 44, 44];

const Agente: React.FC<{ r: number; cor: string; sw?: number }> = ({ r, cor, sw = 4 }) => (
  <g fill="none" stroke={cor} strokeWidth={sw} strokeLinecap="round">
    <circle r={r} fill={KIN.bg} />
    <circle cy={-r * 0.22} r={r * 0.25} />
    <path d={`M ${-r * 0.52} ${r * 0.5} Q 0 ${-r * 0.12} ${r * 0.52} ${r * 0.5}`} />
  </g>
);

export const MotionHierarquiaViraEmpresa: React.FC<HierarquiaViraEmpresaProps> = ({ durF, beats, labels }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [bAg, bSub, bHier, bHq, bEmp, bAut, bComp, bLider, bCeo, bFunc, bGer, bDir, bCargos, bRep] = beats;
  const i1 = useImpact(frame, fps, bHier, { shake: 4, pulse: 0.1 });
  const i2 = useImpact(frame, fps, Math.min(bAut, durF - 8), { shake: 5, pulse: 0.1 });
  const flash = i1.flash + i2.flash;

  const pos = (i: number): [number, number] => {
    const t = interpolate(frame, [bSub + i * 6, bSub + i * 6 + 48], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    const bob = 1 - t * 0.85;
    return [
      START[i][0] + (FINAL[i][0] - START[i][0]) * t + Math.sin(frame * 0.07 + i * 1.7) * 12 * bob,
      START[i][1] + (FINAL[i][1] - START[i][1]) * t + Math.cos(frame * 0.09 + i * 2.3) * 10 * bob,
    ];
  };
  const P = FINAL.map((_, i) => pos(i));

  const lit = [bLider, bDir, bGer, bFunc, bFunc + 3, bFunc + 6, bFunc + 9];
  const predio = interpolate(frame, [bEmp, bAut + 6], [0, 1], { ...clamp, easing: OUT });
  const reporta = frame >= bRep;
  const lab = (b: number) => interpolate(frame - b, [0, 6], [0, 1], clamp);
  const cargos = interpolate(frame - bCargos, [0, 4, 16], [0, 1, 0], clamp);
  const txt = { fontFamily: SANS, fontWeight: 800, letterSpacing: 3, dominantBaseline: "central" as const };

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <AbsoluteFill style={{ transform: `translate(${i1.shakeX + i2.shakeX}px, ${i1.shakeY + i2.shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="hve-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <g filter="url(#hve-glow)">
            {predio > 0 ? (
              <g fill="none" stroke={KIN.gold} strokeLinejoin="round" strokeLinecap="round">
                <path d="M 300 1010 V 150 H 860 V 92 H 1060 V 150 H 1620 V 1010" strokeWidth={6}
                  pathLength={1} strokeDasharray="1" strokeDashoffset={1 - predio} />
                <path d="M 210 1010 H 1710" strokeWidth={6} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - predio} />
                {predio >= 1 ? [0, 1, 2, 3].map((k) => (
                  <rect key={k} x={884 + k * 40} y={108} width={22} height={26} strokeWidth={3}
                    fill={KIN.gold} fillOpacity={0.25 + 0.5 * Math.max(0, Math.sin(frame * 0.18 + k * 1.4))} />
                )) : null}
              </g>
            ) : null}

            {[290, 540, 790].map((y, k) => {
              const a = interpolate(frame - bHq - k * 6, [0, 6], [0, 1], clamp);
              return a > 0 ? <path key={y} d={`M 262 ${y} h ${36 * a}`} stroke={KIN.gold} strokeWidth={5} strokeLinecap="round" /> : null;
            })}

            {PARENT.map((p, i) => {
              if (p < 0) return null;
              const e = interpolate(frame, [bSub + (i - 1) * 6, bSub + (i - 1) * 6 + 22], [0, 1], { ...clamp, easing: OUT });
              if (e <= 0) return null;
              const [cx, cy] = P[i];
              const [px, py] = P[p];
              const d = Math.hypot(px - cx, py - cy) || 1;
              const ux = (px - cx) / d, uy = (py - cy) / d;
              const A = [cx + ux * R[i], cy + uy * R[i]];
              const B = [px - ux * R[p], py - uy * R[p]];
              const sobe = reporta && frame >= bRep + (NIVEL[i] === 1 ? 9 : 0);
              const t = sobe
                ? ((frame - bRep) * 0.06 + (i % 2) * 0.5) % 1
                : 1 - ((frame * 0.022 + i * 0.19) % 1);
              return (
                <g key={i}>
                  <line x1={A[0]} y1={A[1]} x2={A[0] + (B[0] - A[0]) * e} y2={A[1] + (B[1] - A[1]) * e}
                    stroke={reporta ? KIN.green : KIN.cyan} strokeWidth={reporta ? 6 : 4} strokeLinecap="round" opacity={0.9} />
                  {frame >= bHier ? (
                    <circle cx={A[0] + (B[0] - A[0]) * t} cy={A[1] + (B[1] - A[1]) * t}
                      r={sobe ? 13 : 7} fill={sobe ? KIN.green : KIN.gold} />
                  ) : null}
                </g>
              );
            })}

            {P.map(([x, y], i) => {
              const on = frame >= lit[i];
              const pop = spring({ frame: frame - lit[i], fps, config: { damping: 9, mass: 0.5, stiffness: 190 } });
              const primeiro = i === 4 ? interpolate(frame - bAg, [0, 4, 22], [0, 1, 0], clamp) : 0;
              const onda = interpolate(frame - bHq - NIVEL[i] * 6, [0, 14], [0, 1], clamp);
              const comp = interpolate(frame - bComp - NIVEL[i] * 8, [0, 16], [0, 1], clamp);
              const ceo = i === 0 ? interpolate(frame - bCeo, [0, 16], [0, 1], clamp) : 1;
              const s = 1 + (on ? interpolate(pop, [0, 0.5, 1], [0, 0.28, 0]) : 0) + primeiro * 0.25 + cargos * 0.12
                + (i === 0 ? i1.pulse : 0) + 0.02 * Math.sin(frame * 0.13 + i);
              return (
                <g key={i} transform={`translate(${x} ${y})`}>
                  {[onda, comp, ceo].map((w, k) => (w > 0 && w < 1 ? (
                    <circle key={k} r={R[i] + w * 46} fill="none" stroke={k === 2 ? KIN.gold : KIN.cyan} strokeWidth={3} opacity={1 - w} />
                  ) : null))}
                  <g transform={`scale(${s})`}>
                    {on ? <circle r={R[i] + 10} fill={`${KIN.gold}22`} stroke="none" /> : null}
                    <Agente r={R[i]} cor={on || primeiro > 0.3 ? KIN.gold : KIN.cyan} sw={on ? 5 : 4} />
                  </g>
                </g>
              );
            })}
          </g>

          <text x={350} y={222} fontSize={46} fill={KIN.gold} opacity={lab(bHier)} {...txt}>{labels[0]}</text>
          <text x={1048} y={290} fontSize={48} fill={KIN.paper} opacity={lab(bLider)} {...txt}>{labels[1]}</text>
          <text x={1378} y={540} fontSize={40} fill={KIN.paper} opacity={lab(bGer)} {...txt}>{labels[2]}</text>
          <text x={542} y={540} fontSize={40} fill={KIN.paper} textAnchor="end" opacity={lab(bDir)} {...txt}>{labels[3]}</text>
          <text x={960} y={900} fontSize={42} fill={KIN.paper} textAnchor="middle" opacity={lab(bFunc)} {...txt}>{labels[4]}</text>
        </svg>
        <Ricochet frame={frame} fps={fps} impactFrame={Math.min(bAut, durF - 8)} colors={[KIN.gold, KIN.cyan]} count={16} spread={300} />
      </AbsoluteFill>
      <Flash opacity={flash * 0.6} color={KIN.gold} at="50% 50%" />
    </AbsoluteFill>
  );
};

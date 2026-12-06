import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

const P = { x: 250, y: 470 };
const A = { x: 780, y: 470 };
const H = { x: 1080, y: 470 };
const COL = { x: 1400, y0: 130, dy: 205 };
const FS = 36;

export const avisoNoMeioDaLigacaoSchema = z.object({
  durF: z.number().int().default(394),

  fManda: z.number().int().default(53),

  fWhats: z.number().int().default(88),

  beats: z.array(z.number().int()).default([136, 162, 184, 219, 241]),

  impactFrame: z.number().int().default(320),
  rotulos: z.array(z.string()).default(["VOCÊ", "ATENDENTE X", "ATENDENTE Y", "GERENTE", "JURÍDICO"]),
});
export type AvisoNoMeioDaLigacaoProps = z.infer<typeof avisoNoMeioDaLigacaoSchema>;
export const avisoNoMeioDaLigacaoDefaults: AvisoNoMeioDaLigacaoProps = {
  durF: 394,
  fManda: 53,
  fWhats: 88,
  beats: [136, 162, 184, 219, 241],
  impactFrame: 320,
  rotulos: ["VOCÊ", "ATENDENTE X", "ATENDENTE Y", "GERENTE", "JURÍDICO"],
};

const CORES = [KIN.gold, KIN.paper, KIN.paper, KIN.gold, KIN.paper];

const Balao: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) =>
  o <= 0.01 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <path d="M-44 -30H44Q56 -30 56 -18V14Q56 26 44 26H-14L-36 46L-32 26H-44Q-56 26 -56 14V-18Q-56 -30 -44 -30Z"
            fill={KIN.green} fillOpacity={0.22} stroke={KIN.green} strokeWidth={5} strokeLinejoin="round" />
      <path d="M-32 -10H32M-32 8H10" stroke={KIN.green} strokeWidth={5} strokeLinecap="round" />
    </g>
  );

const Cracha: React.FC<{ i: number; c: string }> = ({ i, c }) => {
  const p = { fill: "none", stroke: c, strokeWidth: 4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (i === 0) return <path d="M0 14L5 26L18 27L8 35L11 48L0 41L-11 48L-8 35L-18 27L-5 26Z" {...p} fill={c} fillOpacity={0.5} />;
  if (i === 1 || i === 2)
    return (
      <g transform={i === 2 ? "scale(-1 1)" : undefined}>
        <path d="M-30 -30A30 30 0 0 1 30 -30" {...p} />
        <rect x={-38} y={-34} width={12} height={22} rx={5} {...p} fill={c} />
        <path d="M-32 -12Q-32 6 -12 6" {...p} />
      </g>
    );
  if (i === 3) return <path d="M-8 12H8L5 20L10 44L0 54L-10 44L-5 20Z" {...p} fill={c} fillOpacity={0.5} />;
  return (
    <g>
      <path d="M0 14V50M-22 22H22M-12 50H12" {...p} />
      <path d="M-22 22L-30 38H-14ZM22 22L14 38H30Z" {...p} />
    </g>
  );
};

export const MotionAvisoNoMeioDaLigacao: React.FC<AvisoNoMeioDaLigacaoProps> = ({
  durF, fManda, fWhats, beats, impactFrame, rotulos,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  void durF;

  const iM = useImpact(frame, fps, fManda, { shake: 2 });
  const iR = useImpact(frame, fps, impactFrame, { shake: 5, pulse: 0.2 });
  const shakeX = iM.shakeX + iR.shakeX;
  const shakeY = iM.shakeY + iR.shakeY;

  const callDx = interpolate(frame, [fManda - 16, fManda - 2], [330, 0], { ...clamp, easing: SUCK });

  const onda = (fase: number, vel: number, amp: number) => {
    const x0 = P.x + 80, x1 = A.x - 110;
    const pts: string[] = [];
    for (let k = 0; k <= 60; k++) {
      const u = k / 60;
      const env = Math.sin(u * Math.PI);
      const fala = 0.45 + 0.55 * Math.abs(Math.sin(frame * 0.07 + fase));
      const y = P.y + env * fala * amp *
        (Math.sin(u * 22 - frame * vel + fase) * 0.65 + Math.sin(u * 9 + frame * vel * 0.6) * 0.35);
      pts.push(`${k ? "L" : "M"}${(x0 + (x1 - x0) * u).toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join("");
  };
  const ampBoost = 1 + iR.pulse * 2;

  const tMsg = interpolate(frame, [fManda, fWhats], [0, 1], { ...clamp, easing: OUT });
  const hubIn = spring({ frame: frame - (fManda - 4), fps, config: { damping: 12, stiffness: 160, mass: 0.6 } });
  const hubDock = spring({ frame: frame - fWhats, fps, config: { damping: 8, stiffness: 200, mass: 0.5 } });
  const hubPulse = 1 + interpolate(hubDock, [0, 0.5, 1], [0, 0.18, 0], clamp) + iR.pulse;

  const ponteiro = frame * 6;
  const rec = 0.45 + 0.55 * Math.abs(Math.sin(frame * 0.16));

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="aml-glow" filterUnits="userSpaceOnUse" x={-200} y={-200} width={2320} height={1480}>
            <feGaussianBlur stdDeviation={4} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g transform={`translate(${shakeX} ${shakeY})`} filter="url(#aml-glow)">
          <g transform={`translate(${callDx} 0)`}>
            <g transform={`translate(${(P.x + A.x) / 2 - 150} 250)`}>
              <circle r={34} fill="none" stroke={KIN.paper} strokeWidth={4} />
              <path d="M-8 -44H8M0 -44V-34" stroke={KIN.paper} strokeWidth={4} strokeLinecap="round" />
              <line x1={0} y1={0} x2={0} y2={-24} stroke={KIN.red} strokeWidth={4} strokeLinecap="round"
                    transform={`rotate(${ponteiro})`} />
              <circle r={4} fill={KIN.red} />
            </g>
            <text x={(P.x + A.x) / 2 - 96} y={252} dominantBaseline="central" fontFamily={SANS}
                  fontWeight={800} fontSize={44} fill={KIN.paper} letterSpacing={3}>LIGAÇÃO</text>
            <circle cx={(P.x + A.x) / 2 + 140} cy={250} r={10} fill={KIN.red} opacity={rec} />

            <g transform={`translate(${P.x} ${P.y})`}>
              <rect x={-58} y={-108} width={116} height={216} rx={22} fill={KIN.gold} fillOpacity={0.07}
                    stroke={KIN.gold} strokeWidth={5} />
              <path d="M-16 -86H16" stroke={KIN.gold} strokeWidth={5} strokeLinecap="round" />
              <path d="M-24 -28Q-30 -6 -8 22Q10 40 28 30L20 12L8 16Q-4 6 -8 -8L0 -18L-10 -34Z"
                    fill={KIN.gold} fillOpacity={0.35} stroke={KIN.gold} strokeWidth={4} strokeLinejoin="round" />
              {[0, 1].map((k) => {
                const t = ((frame + k * 15) % 30) / 30;
                return <path key={k} d={`M${70 + t * 26} -34A${40} ${40} 0 0 1 ${70 + t * 26} 34`} fill="none"
                             stroke={KIN.gold} strokeWidth={4} strokeLinecap="round" opacity={(1 - t) * 0.8} />;
              })}
            </g>

            <path d={onda(0, 0.34, 62 * ampBoost)} fill="none" stroke={KIN.gold} strokeWidth={4} opacity={0.85} />
            <path d={onda(1.6, 0.27, 78 * ampBoost)} fill="none" stroke={KIN.cyan} strokeWidth={5} />

            <g transform={`translate(${A.x} ${A.y}) scale(${1 + iM.pulse + iR.pulse * 0.6})`}>
              <path d="M0 -104L90 -52V52L0 104L-90 52V-52Z" fill={KIN.cyan} fillOpacity={0.08}
                    stroke={KIN.cyan} strokeWidth={6} strokeLinejoin="round" />
              <path d="M0 -76L66 -38V38L0 76L-66 38V-38Z" fill="none" stroke={KIN.cyan} strokeWidth={3}
                    opacity={0.4} transform={`rotate(${frame * 0.8})`} />
              {[-36, -18, 0, 18, 36].map((bx, k) => {
                const h = 12 + 30 * Math.abs(Math.sin(frame * 0.31 + k * 1.3));
                return <line key={k} x1={bx} y1={-h} x2={bx} y2={h} stroke={KIN.cyan} strokeWidth={8}
                             strokeLinecap="round" />;
              })}
            </g>
          </g>

          {frame >= fManda - 4 ? (
            <g opacity={Math.min(1, hubIn)}>
              <line x1={A.x + 96} y1={A.y} x2={H.x - 74} y2={H.y} stroke={KIN.green} strokeWidth={4}
                    strokeDasharray="10 12" strokeDashoffset={-frame * 2} opacity={0.6} />
              <g transform={`translate(${H.x} ${H.y}) scale(${hubPulse})`}>
                <circle r={72} fill={KIN.green} fillOpacity={0.07} stroke={KIN.green} strokeWidth={5} />
                <circle r={72 + ((frame % 40) / 40) * 30} fill="none" stroke={KIN.green} strokeWidth={3}
                        opacity={(1 - (frame % 40) / 40) * 0.5} />
              </g>
              <Balao x={A.x + 96 + (H.x - A.x - 96) * tMsg} y={H.y - (1 - tMsg) * tMsg * 160}
                     s={0.55 + 0.4 * tMsg} />
              <text x={H.x} y={H.y + 122} textAnchor="middle" dominantBaseline="central" fontFamily={SANS}
                    fontWeight={800} fontSize={FS} fill={KIN.green} letterSpacing={2}
                    opacity={interpolate(frame, [fWhats - 4, fWhats + 4], [0, 1], clamp)}>WHATSAPP</text>
            </g>
          ) : null}

          {beats.map((b, i) => {
            if (frame < b) return null;
            const y = COL.y0 + i * COL.dy;
            const c = CORES[i];
            const ent = spring({ frame: frame - b, fps, config: { damping: 11, stiffness: 170, mass: 0.6 } });
            const tFio = interpolate(frame, [b, b + 8], [0, 1], { ...clamp, easing: OUT });
            const tBal = interpolate(frame, [b + 2, b + 13], [0, 1], { ...clamp, easing: SUCK });
            const chegou = spring({ frame: frame - (b + 13), fps, config: { damping: 7, stiffness: 220, mass: 0.5 } });
            const x0 = H.x + 74, x1 = COL.x - 70;
            const fio = `M${x0} ${H.y}C${x0 + 110} ${H.y} ${x1 - 110} ${y} ${x1} ${y}`;

            const tR = frame >= impactFrame ? ((frame - impactFrame) % 22) / 22 : -1;
            const bez = (t: number) => {
              const u = 1 - t;
              return {
                x: u * u * u * x0 + 3 * u * u * t * (x0 + 110) + 3 * u * t * t * (x1 - 110) + t * t * t * x1,
                y: u * u * u * H.y + 3 * u * u * t * H.y + 3 * u * t * t * y + t * t * t * y,
              };
            };
            const pb = bez(tBal);
            const anel = frame >= impactFrame
              ? ((frame - impactFrame) % 22) / 22
              : interpolate(frame, [b + 13, b + 30], [0, 1], clamp);
            return (
              <g key={i}>
                <path d={fio} fill="none" stroke={KIN.green} strokeWidth={4} strokeDasharray="10 12"
                      strokeDashoffset={-frame * 2.4} opacity={0.75 * tFio} pathLength={undefined} />
                <g transform={`translate(${COL.x + (1 - ent) * 120} ${y}) scale(${0.6 + 0.4 * ent + iR.pulse * 0.5})`}
                   opacity={Math.min(1, ent * 1.4)}>
                  <circle r={62 + anel * 34} fill="none" stroke={KIN.green} strokeWidth={4}
                          opacity={anel > 0 && anel < 1 ? (1 - anel) * 0.9 : 0} />
                  <circle cy={-30} r={24} fill={c} fillOpacity={0.1} stroke={c} strokeWidth={5} />
                  <path d="M-52 62V40Q-52 6 0 6Q52 6 52 40V62Z" fill={c} fillOpacity={0.1} stroke={c}
                        strokeWidth={5} strokeLinejoin="round" />
                  <Cracha i={i} c={c} />
                </g>
                <text x={COL.x + 84 + (1 - ent) * 120} y={y + 6} dominantBaseline="central" fontFamily={SANS}
                      fontWeight={800} fontSize={FS} fill={c} letterSpacing={1.5}
                      opacity={Math.min(1, ent * 1.4)}>{rotulos[i] ?? ""}</text>
                {tBal < 1 ? <Balao x={pb.x} y={pb.y} s={0.5} o={tBal > 0 ? 1 : 0} /> : (
                  <Balao x={COL.x - 62} y={y - 52 + Math.sin(frame * 0.12 + i) * 3}
                         s={0.5 + interpolate(chegou, [0, 0.5, 1], [0, 0.22, 0], clamp) + iR.pulse * 0.8} />
                )}
                {tR >= 0 ? <Balao x={bez(tR).x} y={bez(tR).y} s={0.36} o={tR < 0.9 ? 0.95 : 0} /> : null}
              </g>
            );
          })}

          {frame >= impactFrame ? (
            <text x={(P.x + A.x) / 2} y={720} textAnchor="middle" dominantBaseline="central" fontFamily={SANS}
                  fontWeight={800} fontSize={76} fill={KIN.gold} letterSpacing={4}
                  transform={`translate(${(P.x + A.x) / 2} 720) scale(${interpolate(frame, [impactFrame, impactFrame + 7], [1.5, 1], { ...clamp, easing: SNAP })}) translate(${-(P.x + A.x) / 2} -720)`}
                  opacity={interpolate(frame, [impactFrame, impactFrame + 4], [0, 1], clamp)}>TEMPO REAL</text>
          ) : null}
        </g>
      </svg>

      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {frame >= impactFrame && frame < impactFrame + 30 ? (
          <div style={{ position: "absolute", left: H.x, top: H.y, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.green, KIN.gold]}
                      count={16} spread={190} />
          </div>
        ) : null}
      </div>
      {iR.flash > 0.004 ? <Flash opacity={iR.flash * 0.7} color={KIN.green} at="56% 44%" /> : null}
    </AbsoluteFill>
  );
};

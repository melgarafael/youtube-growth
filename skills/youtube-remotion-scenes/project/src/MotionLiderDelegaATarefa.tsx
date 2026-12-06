import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SUCK, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const liderDelegaATarefaSchema = z.object({
  durF: z.number(),

  beats: z.array(z.number()),
  labels: z.array(z.string()),
});
export type LiderDelegaATarefaProps = z.infer<typeof liderDelegaATarefaSchema>;
export const liderDelegaATarefaDefaults: LiderDelegaATarefaProps = {
  durF: 679,
  beats: [32, 53, 121, 167, 290, 327, 365, 422, 464, 491, 525, 580, 631],
  labels: ["TAREFA", "LÍDER", "PESQUISADOR", "REDATOR", "PAUTAS"],
};

const L = { x: 960, y: 340, r: 72 };
const CARD = { x: 960, y: 140 };
const FX = [330, 750, 1170, 1590];
const FY = 660;
const FW = 300, FH = 240;
const ESC = [1, 2];
const st = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const LINHAS = [200, 150, 220, 120];

export const MotionLiderDelegaATarefa: React.FC<LiderDelegaATarefaProps> = ({ durF, beats, labels }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [bManda, bTar, bLider, bEnc, bQual, bDel, bRep, bTime, bPesq, bRed, bEscr, bPautas, bDelg] = beats;
  const i1 = useImpact(frame, fps, bTar, { shake: 5, pulse: 0.14 });
  const i2 = useImpact(frame, fps, bTime, { shake: 4, pulse: 0.1 });
  const i3 = useImpact(frame, fps, Math.min(bPautas, durF - 8), { shake: 4, pulse: 0.1 });
  const txt = { fontFamily: SANS, fontWeight: 800, letterSpacing: 2, dominantBaseline: "central" as const };

  const cardY = interpolate(frame, [bManda, bTar], [-120, CARD.y], { ...clamp, easing: SUCK });
  const sel = frame >= bLider;
  const selPop = spring({ frame: frame - bLider, fps, config: { damping: 9, mass: 0.5, stiffness: 190 } });

  const passo = (bQual - bEnc) / 4;
  const varrendo = frame >= bEnc && frame < bQual;
  const alvo = Math.min(3, Math.floor((frame - bEnc) / passo));
  const tAlvo = ((frame - bEnc) % passo) / passo;
  const escolhido = frame >= bQual;
  const some3 = interpolate(frame, [bPautas - 22, bPautas - 4], [1, 0], clamp);
  const lab = (b: number) => interpolate(frame - b, [0, 6], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <AbsoluteFill style={{ transform: `translate(${i1.shakeX + i2.shakeX + i3.shakeX}px, ${i1.shakeY + i2.shakeY + i3.shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="ldt-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <g filter="url(#ldt-glow)">
            {varrendo ? (
              <path d={`M ${L.x - 20} ${L.y + L.r} L ${FX[alvo] - FW / 2} ${FY - FH / 2} H ${FX[alvo] + FW / 2} L ${L.x + 20} ${L.y + L.r} Z`}
                fill={KIN.cyan} fillOpacity={0.14 + 0.06 * Math.sin(frame * 0.8)} stroke={KIN.cyan} strokeWidth={3} strokeLinejoin="round" />
            ) : null}

            {ESC.map((i, k) => {
              const p = interpolate(frame - bDel - k * 6, [0, 18], [0, 1], { ...clamp, easing: OUT });
              if (p <= 0) return null;
              const A = { x: L.x + (k ? 40 : -40), y: L.y + L.r + 4 };
              const B = { x: FX[i], y: FY - FH / 2 - 34 };
              const X = (t: number) => A.x + (B.x - A.x) * t, Y = (t: number) => A.y + (B.y - A.y) * t;
              const sobe = 1 - (((frame - bRep) * 0.03 + k * 0.5) % 1);
              const desce = ((frame - bDelg) * 0.035 + k * 0.5) % 1;
              return (
                <g key={i}>
                  <line x1={A.x} y1={A.y} x2={X(p)} y2={Y(p)} stroke={KIN.gold} strokeWidth={5} strokeLinecap="round" />
                  {frame >= bRep ? <circle cx={X(sobe)} cy={Y(sobe)} r={11} fill={KIN.green} /> : null}
                  {frame >= bDelg ? <rect x={X(desce) - 14} y={Y(desce) - 10} width={28} height={20} rx={4} fill={KIN.gold} /> : null}
                  <g transform={`translate(${X(p)} ${Y(p)})`}>
                    <rect x={-46} y={-26} width={92} height={52} rx={8} fill={KIN.bg} stroke={KIN.gold} strokeWidth={5} />
                    <path d="M -26 -6 H 26 M -26 10 H 8" stroke={KIN.gold} strokeWidth={4} strokeLinecap="round" />
                  </g>
                </g>
              );
            })}

            {(() => {
              const p = interpolate(frame - bRep - 10, [0, 14], [0, 1], { ...clamp, easing: OUT });
              if (p <= 0) return null;
              const x0 = FX[1] + FW / 2 + 6, x1 = FX[2] - FW / 2 - 6;
              const vai = frame >= bRed ? ((frame - bRed) * 0.04) % 1 : (Math.sin((frame - bRep) * 0.2) + 1) / 2;
              return (
                <g>
                  <line x1={x0} y1={FY} x2={x0 + (x1 - x0) * p} y2={FY} stroke={KIN.green} strokeWidth={frame >= bTime ? 8 : 5} strokeLinecap="round" />
                  <circle cx={x0 + (x1 - x0) * vai} cy={FY} r={13} fill={frame >= bRed ? KIN.gold : KIN.green} />
                </g>
              );
            })()}

            {FX.map((x, i) => {
              const esc = ESC.includes(i);
              const lendo = varrendo && alvo === i;
              const lido = frame >= bEnc + (i + 1) * passo;
              const op = (escolhido && !esc ? 0.3 : 1) * (i === 3 ? some3 : 1);
              if (op <= 0) return null;
              const cor = escolhido && esc ? KIN.green : lendo ? KIN.paper : KIN.cyan;
              const pop = esc ? spring({ frame: frame - bQual - (i - 1) * 5, fps, config: { damping: 9, mass: 0.5, stiffness: 190 } }) : 0;
              const ativo = i === 1 ? frame >= bPesq : i === 2 ? frame >= bRed : false;
              const aPop = spring({ frame: frame - (i === 1 ? bPesq : bRed), fps, config: { damping: 9, mass: 0.5, stiffness: 190 } });
              const escreve = i === 2 ? interpolate(frame, [bEscr, bPautas], [0, 1], clamp) : 0;
              const s = 1 + (escolhido && esc ? interpolate(pop, [0, 0.5, 1], [0, 0.12, 0]) : 0) + (lendo ? 0.04 : 0)
                + (esc ? i2.pulse * 0.6 : 0) + (ativo ? interpolate(aPop, [0, 0.5, 1], [0, 0.1, 0]) : 0);
              return (
                <g key={i} transform={`translate(${x} ${FY}) scale(${s})`} opacity={op}>
                  <rect x={-FW / 2} y={-FH / 2} width={FW} height={FH} rx={14} fill={KIN.bg} stroke={cor} strokeWidth={5} />
                  <g {...st} stroke={cor} strokeWidth={4} transform="translate(-92 -62)">
                    <circle r={34} /><circle cy={-8} r={9} /><path d="M -18 18 Q 0 -4 18 18" />
                  </g>
                  {ativo ? (
                    <g transform="translate(70 -62)" {...st} stroke={KIN.gold} strokeWidth={5}>
                      {i === 1 ? (
                        <g transform={`translate(${Math.sin(frame * 0.14) * 14} ${Math.cos(frame * 0.11) * 6})`}>
                          <circle cx={-6} cy={-6} r={24} /><path d="M 12 12 L 36 36" strokeWidth={9} />
                        </g>
                      ) : (
                        <g transform={`translate(${Math.sin(frame * 0.45) * (frame >= bEscr ? 12 : 3)} 0)`}>
                          <path d="M -30 30 L -23 7 L 20 -36 L 36 -20 L -7 23 Z M -30 30 L -7 23" />
                        </g>
                      )}
                    </g>
                  ) : escolhido && esc ? (
                    <path d="M 46 -62 L 64 -44 L 98 -84" {...st} stroke={KIN.green} strokeWidth={8} />
                  ) : null}
                  {LINHAS.map((w, k) => {
                    const y = 4 + k * 28;
                    const li = lendo ? interpolate(tAlvo, [k * 0.2, k * 0.2 + 0.25], [0, 1], clamp) : lido ? 1 : 0;
                    const wr = interpolate(escreve, [k * 0.25, k * 0.25 + 0.25], [0, 1], clamp);
                    return (
                      <g key={k}>
                        <path d={`M -120 ${y} h ${w}`} stroke={KIN.grid} strokeWidth={8} strokeLinecap="round" />
                        {li > 0 ? <path d={`M -120 ${y} h ${w * li}`} stroke={cor} strokeWidth={8} strokeLinecap="round" opacity={lendo ? 1 : 0.55} /> : null}
                        {wr > 0 ? <path d={`M -120 ${y} h ${w * wr}`} stroke={KIN.gold} strokeWidth={8} strokeLinecap="round" /> : null}
                      </g>
                    );
                  })}
                  {lendo ? <path d={`M ${-FW / 2 + 8} ${-FH / 2 + tAlvo * FH} h ${FW - 16}`} stroke={KIN.paper} strokeWidth={3} opacity={0.8} /> : null}
                </g>
              );
            })}

            {frame >= bPautas - 2 ? (
              <g>
                {(() => {
                  const p = interpolate(frame - bPautas, [0, 14], [0, 1], { ...clamp, easing: OUT });
                  const x0 = FX[2] + FW / 2 + 6, x1 = FX[3] - 130;
                  const t = ((frame - bPautas) * 0.04) % 1;
                  return (
                    <g>
                      <line x1={x0} y1={FY} x2={x0 + (x1 - x0) * p} y2={FY} stroke={KIN.gold} strokeWidth={5} strokeLinecap="round" />
                      {p >= 1 ? <circle cx={x0 + (x1 - x0) * t} cy={FY} r={11} fill={KIN.gold} /> : null}
                    </g>
                  );
                })()}
                {[0, 1, 2].map((k) => {
                  const t = spring({ frame: frame - bPautas - k * 7, fps, config: { damping: 11, mass: 0.6, stiffness: 150 } });
                  if (frame < bPautas + k * 7) return null;
                  const dx = (k - 1) * 26, dy = (1 - k) * 22;
                  return (
                    <g key={k} transform={`translate(${FX[3] - 200 * (1 - t) + dx} ${FY + dy}) scale(${0.4 + 0.6 * t + i3.pulse})`} {...st} stroke={KIN.gold} strokeWidth={5}>
                      <path d="M -80 -110 H 46 L 80 -76 V 110 H -80 Z" fill={KIN.bg} />
                      <path d="M 46 -110 V -76 H 80" />
                      <path d="M -52 -50 H 30 M -52 -14 H 52 M -52 22 H 52 M -52 58 H 10" strokeWidth={6} opacity={0.5 + 0.5 * Math.max(0, Math.sin(frame * 0.2 + k))} />
                    </g>
                  );
                })}
              </g>
            ) : null}

            <g transform={`translate(${L.x} ${L.y}) scale(${1 + i1.pulse + 0.02 * Math.sin(frame * 0.15) + (sel ? interpolate(selPop, [0, 0.5, 1], [0, 0.2, 0]) : 0)})`}>
              {sel ? (
                <g {...st} stroke={KIN.gold} strokeWidth={5}>
                  {[-1, 1].flatMap((sx) => [-1, 1].map((sy) => (
                    <path key={`${sx}${sy}`} d={`M ${sx * 104} ${sy * 70} v ${sy * 34} h ${-sx * 34}`} />
                  )))}
                  <circle r={L.r + 12} strokeWidth={3} strokeDasharray="10 14" transform={`rotate(${frame * 1.6})`} />
                </g>
              ) : null}
              <g {...st} stroke={sel ? KIN.gold : KIN.cyan} strokeWidth={6}>
                <circle r={L.r} fill={KIN.bg} />
                <circle cy={-16} r={18} />
                <path d="M -38 36 Q 0 -8 38 36" />
              </g>
            </g>

            <g transform={`translate(${CARD.x} ${cardY}) scale(${1 + i1.pulse})`}>
              <rect x={-150} y={-50} width={300} height={100} rx={12} fill={KIN.bg} stroke={KIN.gold} strokeWidth={6} />
            </g>
            {frame >= bTar ? <path d={`M ${L.x} ${CARD.y + 54} V ${L.y - L.r - 8}`} stroke={KIN.gold} strokeWidth={5} strokeDasharray="6 12" strokeLinecap="round" strokeDashoffset={-frame * 1.5} /> : null}
          </g>

          <text x={CARD.x} y={cardY} fontSize={46} fill={KIN.gold} textAnchor="middle" {...txt}>{labels[0]}</text>
          <text x={L.x - 130} y={L.y} fontSize={50} fill={KIN.paper} textAnchor="end" opacity={lab(bLider)} {...txt}>{labels[1]}</text>
          <text x={FX[1]} y={FY + FH / 2 + 56} fontSize={38} fill={KIN.paper} textAnchor="middle" opacity={lab(bPesq)} {...txt}>{labels[2]}</text>
          <text x={FX[2]} y={FY + FH / 2 + 56} fontSize={38} fill={KIN.paper} textAnchor="middle" opacity={lab(bRed)} {...txt}>{labels[3]}</text>
          <text x={FX[3]} y={FY + FH / 2 + 56} fontSize={44} fill={KIN.gold} textAnchor="middle" opacity={lab(bPautas)} {...txt}>{labels[4]}</text>
        </svg>
        <Ricochet frame={frame} fps={fps} impactFrame={bTime} colors={[KIN.green, KIN.gold]} count={14} spread={260} />
      </AbsoluteFill>
      <Flash opacity={(i1.flash + i2.flash + i3.flash) * 0.6} color={KIN.gold} at="50% 40%" />
    </AbsoluteFill>
  );
};

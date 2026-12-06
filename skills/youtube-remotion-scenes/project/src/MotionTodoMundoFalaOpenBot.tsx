import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, SNAP, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const todoMundoFalaOpenBotSchema = z.object({
  durF: z.number().int().default(120),
  beats: z.array(z.number()).default([47, 62, 93]),
  rotulo: z.string().default("OPENBOT"),
});
export type TodoMundoFalaOpenBotProps = z.infer<typeof todoMundoFalaOpenBotSchema>;
export const todoMundoFalaOpenBotDefaults: TodoMundoFalaOpenBotProps = {
  durF: 120, beats: [47, 62, 93], rotulo: "OPENBOT",
};

const COLS = 5;
const ROWS = 4;
const CW = 352;
const CH = 236;
const GX = (1920 - COLS * CW) / (COLS + 1);
const GY = (1080 - ROWS * CH) / (ROWS + 1);

const ORDEM = [7, 12, 6, 13, 2, 17, 8, 11, 1, 18, 5, 14, 3, 16, 9, 10, 0, 19, 4, 15];

export const MotionTodoMundoFalaOpenBot: React.FC<TodoMundoFalaOpenBotProps> = ({ durF, beats, rotulo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [fMonte, fFalando, fOpen] = beats;
  const imp = useImpact(frame, fps, fOpen, { shake: 6 });

  const nasceEm = (ord: number) =>
    ord < 3 ? -12 : ord < 8 ? interpolate(ord, [3, 7], [8, fMonte - 6]) : interpolate(ord, [8, 19], [fMonte, fOpen - 12]);
  const vivo = interpolate(frame, [fOpen + 12, durF], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.gold} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="tmf-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
            <feGaussianBlur stdDeviation={3} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g transform={`translate(${imp.shakeX} ${imp.shakeY})`} filter="url(#tmf-glow)">
          {ORDEM.map((idx, ord) => {
            const c = idx % COLS;
            const r = Math.floor(idx / COLS);
            const x = GX + c * (CW + GX);
            const y = GY + r * (CH + GY);
            const f0 = nasceEm(ord);
            const t = interpolate(frame, [f0, f0 + 9], [0, 1], { ...clamp, easing: SNAP });
            if (t <= 0) return null;
            const carimbo = interpolate(frame, [fOpen + (ord % 5), fOpen + (ord % 5) + 6], [0, 1], { ...clamp, easing: SNAP });
            const cor = carimbo > 0 ? KIN.gold : KIN.ink;
            const fala = frame >= fFalando || ord < 8;
            const boca = fala ? 5 + Math.abs(Math.sin(frame * 0.7 + ord * 1.9)) * 15 : 5;
            const pulso = 1 + imp.pulse * 0.6 + Math.sin(frame * 0.2 + ord) * 0.012 * vivo;
            return (
              <g key={idx} opacity={Math.min(1, t)}
                 transform={`translate(${x + CW / 2} ${y + CH / 2}) scale(${t * pulso}) translate(${-CW / 2} ${-CH / 2})`}>
                <rect x={0} y={0} width={CW} height={CH} rx={18} fill={KIN.grid} fillOpacity={0.3} stroke={cor} strokeWidth={4.5} />
                <g opacity={1 - carimbo * 0.72}>
                  <circle cx={92} cy={86} r={38} fill="none" stroke={KIN.paper} strokeWidth={4} />
                  <ellipse cx={92} cy={100} rx={13} ry={boca / 2} fill={KIN.paper} />
                  <path d="M30 196A62 62 0 0 1 154 196" fill="none" stroke={KIN.paper} strokeWidth={4} />
                  {[0, 1, 2].map((k) => {
                    const a = fala ? Math.abs(Math.sin(frame * 0.5 + ord + k * 1.3)) : 0.2;
                    return (
                      <path key={k} d={`M${176 + k * 26} ${100 - 18 - k * 12}A${40 + k * 22} ${40 + k * 22} 0 0 1 ${176 + k * 26} ${100 + 18 + k * 12}`}
                            fill="none" stroke={KIN.cyan} strokeWidth={4} strokeLinecap="round" opacity={0.25 + a * 0.75} />
                    );
                  })}
                </g>
                <g transform={`translate(${CW - 58} 54)`} opacity={1 - carimbo * 0.5}>
                  <circle cx={0} cy={0} r={28} fill="none" stroke={KIN.red} strokeWidth={4.5} />
                  <path d="M-9 -14L15 0L-9 14Z" fill={KIN.red} />
                </g>
                <line x1={20} y1={CH - 20} x2={CW - 20} y2={CH - 20} stroke={KIN.grid} strokeWidth={5} strokeLinecap="round" />
                <line x1={20} y1={CH - 20} x2={20 + (CW - 40) * ((frame * 0.006 + ord * 0.13) % 1)} y2={CH - 20}
                      stroke={KIN.red} strokeWidth={5} strokeLinecap="round" />
                {carimbo > 0 ? (
                  <text x={0} y={0} textAnchor="middle" dominantBaseline="central" fontFamily={SANS}
                        fontWeight={800} fontSize={62} fill={KIN.gold}
                        transform={`translate(${CW / 2} ${CH / 2 - 4}) rotate(-6) scale(${2 - carimbo})`}>
                    {rotulo}
                  </text>
                ) : null}
              </g>
            );
          })}
        </g>
      </svg>
      {imp.flash > 0.004 ? <Flash opacity={imp.flash * 0.8} color={KIN.gold} at="50% 50%" /> : null}
    </AbsoluteFill>
  );
};

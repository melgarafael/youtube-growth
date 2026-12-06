import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { Glifo } from "./glifosV2";
import { MORTO } from "./kitB3";
import { ScrimBox } from "./scrimBox";
import { Pilula, TimeMini } from "./timeAgencia";

export const soEscreviOPromptSchema = z.object({
  durF: z.number(), transparent: z.boolean(), impactFrame: z.number(),
  fadeInF: z.number(), fadeOutF: z.number(), scrimOp: z.number(),
});
export type SoEscreviOPromptProps = z.infer<typeof soEscreviOPromptSchema>;
export const soEscreviOPromptDefaults: SoEscreviOPromptProps = {
  durF: 156, transparent: true, impactFrame: 140, fadeInF: 5, fadeOutF: 8, scrimOp: 0.7,
};

const ID = "sep";
const c01 = (v: number) => Math.max(0, Math.min(1, v));
const PAG = { x: 380, y: 750, w: 120, h: 150 };
const COL = { x: 640, yTime: 645, yFila: 800, yPil: 878 };

export const MotionSoEscreviOPrompt: React.FC<SoEscreviOPromptProps> = ({ durF, transparent, impactFrame, fadeInF, fadeOutF, scrimOp }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const full = !transparent;
  const p = (f0: number, dur: number, e: (t: number) => number = SNAP) =>
    interpolate(frame, [f0, f0 + dur], [0, 1], { ...clamp, easing: e });
  const fade = full ? 1 : Math.min(
    fadeInF > 0 ? interpolate(frame, [0, fadeInF], [0, 1], clamp) : 1,
    fadeOutF > 0 ? interpolate(frame, [durF - fadeOutF, durF - 1], [1, 0], clamp) : 1,
  );
  const imp = useImpact(frame, fps, impactFrame, { shake: 0, pulse: 0.14 });

  const trilho = p(12, 40, SUCK);
  const pulsoX = PAG.x + PAG.w / 2 + (520 - PAG.x - PAG.w / 2) * trilho;
  const cursor = p(109, 14, OUT);
  const curY = 960 - 120 * cursor;
  const curOp = 1 - c01((frame - 123) / 8);
  const volta = frame >= 130 ? p(130, 10, SUCK) : -1;
  const pecas: { x: number; y: number }[] = [
    { x: COL.x, y: COL.yTime }, { x: COL.x - 84, y: COL.yTime + 60 }, { x: COL.x + 84, y: COL.yTime + 60 },
    { x: 570, y: COL.yFila }, { x: 640, y: COL.yFila }, { x: 710, y: COL.yFila },
  ];
  const glifos = ["kanban", "gradedias", "livro"];
  return (
    <AbsoluteFill style={{ background: full ? KIN.bg : undefined }}>
      <ScrimBox x={296} y={536} w={478} h={428} fadeL={24} fadeR={24} fadeT={24} fadeB={24} op={scrimOp * fade} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs><GlowDefs id={`${ID}-glow`} std={3.2} /></defs>
        <g opacity={fade}>
          <g transform={`translate(${PAG.x} ${PAG.y}) scale(${1 + imp.pulse})`}>
            <rect x={-PAG.w / 2} y={-PAG.h / 2} width={PAG.w} height={PAG.h} rx={8} fill={KIN.bg} fillOpacity={0.35}
                  stroke={KIN.gold} strokeWidth={2.4} filter={`url(#${ID}-glow)`} />
            {[0, 1, 2].map((i) => (
              <line key={i} x1={-PAG.w / 2 + 18} y1={-30 + i * 26} x2={-PAG.w / 2 + 18 + (PAG.w - 36) * (0.9 - i * 0.18) * c01(p(i * 3, 6, OUT))}
                    y2={-30 + i * 26} stroke={KIN.gold} strokeWidth={3.2} strokeLinecap="round" />
            ))}
          </g>
          {frame >= 12 && (
            <g>
              <line x1={PAG.x + PAG.w / 2} y1={PAG.y} x2={pulsoX} y2={PAG.y} stroke={KIN.cyan} strokeWidth={1.6} strokeOpacity={0.55} strokeDasharray="6 5" />
              {trilho < 1 && <circle cx={pulsoX} cy={PAG.y} r={6} fill={KIN.cyan} filter={`url(#${ID}-glow)`} />}
            </g>
          )}
          <TimeMini x={COL.x} y={COL.yTime} tam={34} dx={62} dy={60} roteadorP={p(52, 10)}
                    nos={[p(76, 8), p(79, 8), p(82, 8), p(85, 8)]} arestasP={p(78, 14, OUT)}
                    aceso={0.9} filtro={`url(#${ID}-glow)`} />
          {glifos.map((g, i) => (
            <g key={g} transform={`translate(${570 + i * 70} ${COL.yFila}) scale(${0.6 + 0.4 * Math.min(p(95 + i * 3, 8), 1.3)})`}
               opacity={c01(p(95 + i * 3, 8) * 1.6)}>
              <rect x={-24} y={-24} width={48} height={48} rx={9} fill="none" stroke={KIN.cyan} strokeWidth={1.6} strokeOpacity={0.7} />
              <Glifo nome={g} cor={KIN.cyan} tam={30} peso={1.8} />
            </g>
          ))}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i} transform={`translate(${556 + i * 34} ${COL.yPil}) scale(0.44)`} opacity={c01(p(99 + (i % 2) * 4, 8) * 1.6)}>
              <Pilula i={0} x={0} y={0} estado="vazia" cor={KIN.cyan} />
            </g>
          ))}
          {frame >= 109 && (
            <g opacity={curOp}>
              <Glifo nome="cursor" cor={curOp > 0.7 ? "#D8D4C8" : MORTO} tam={44} x={COL.x - 20} y={curY} peso={1.8} />
            </g>
          )}
          {volta >= 0 && pecas.map((q, i) => (
            <line key={i} x1={q.x} y1={q.y} x2={q.x + (PAG.x + PAG.w / 2 - q.x) * c01(volta * 1.4 - i * 0.06)}
                  y2={q.y + (PAG.y - q.y) * c01(volta * 1.4 - i * 0.06)} stroke={KIN.gold} strokeWidth={1.4} strokeOpacity={0.75} />
          ))}
        </g>
      </svg>
      {imp.flash > 0.004 && <Flash opacity={imp.flash * 0.4 * fade} color={KIN.gold} at="22% 70%" />}
    </AbsoluteFill>
  );
};

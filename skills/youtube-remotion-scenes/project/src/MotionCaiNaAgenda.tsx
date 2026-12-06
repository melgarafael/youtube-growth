import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, SNAP, SUCK, clamp, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { BRACKET, Bracket, CARTAO, Cartao, POSES_CARTAO, voo } from "./cartaoDaCall";

export const caiNaAgendaSchema = z.object({
  durF: z.number(),
  impactFrame: z.number(),
  transparent: z.boolean(),
  fadeOutF: z.number(),
  scrimOp: z.number(),
  zonaX: z.number(), zonaY: z.number(), zonaW: z.number(), zonaH: z.number(),

  decolaF: z.number(),

  pousoX: z.number(), pousoY: z.number(), arcoTopoY: z.number(),

  braX: z.number(), braY: z.number(), braW: z.number(), braH: z.number(),

  rotuloBarra: z.string(),
});
export type CaiNaAgendaProps = z.infer<typeof caiNaAgendaSchema>;
export const caiNaAgendaDefaults: CaiNaAgendaProps = {
  durF: 242, impactFrame: 200, transparent: true, fadeOutF: 11, scrimOp: 1,
  zonaX: 1560, zonaY: 30, zonaW: 340, zonaH: 620,
  decolaF: 171,
  pousoX: 1170, pousoY: 600, arcoTopoY: 200,
  braX: BRACKET.b9_09.x, braY: BRACKET.b9_09.y, braW: BRACKET.w, braH: BRACKET.h,
  rotuloBarra: "",
};

const c01 = (v: number) => Math.max(0, Math.min(1, v));

export const MotionCaiNaAgenda: React.FC<CaiNaAgendaProps> = ({
  durF, impactFrame, transparent, fadeOutF, scrimOp, zonaX, zonaY, zonaW, zonaH,
  decolaF, pousoX, pousoY, arcoTopoY, braX, braY, braW, braH, rotuloBarra,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 3 });
  const fade = fadeOutF > 0 ? c01(interpolate(frame, [durF - fadeOutF, durF - 1], [1, 0], clamp)) : 1;

  const P = POSES_CARTAO.b9_09;
  const cxCard = P.x + (CARTAO.w * P.escala) / 2;
  const cyCard = P.y + (CARTAO.h * P.escala) / 2;

  const nasce = prog01(frame, 12, 8, SUCK);
  const slot = prog01(frame, 20, 6, SNAP);
  const barra = prog01(frame, 26, 10);
  const l1 = prog01(frame, 71, 8);
  const l2 = prog01(frame, 108, 8);
  const chega = prog01(frame, 134, 6, SNAP);
  const voa = prog01(frame, decolaF, 14, SUCK);
  const bra = prog01(frame, 200, 6, SNAP);
  const pulsaBra = frame >= 212 ? Math.max(0, Math.sin(((frame - 212) / 12) * Math.PI * 2)) : 0;
  const grade = prog01(frame, 224, 6, SNAP);

  const q = voo(voa, [cxCard, cyCard], [pousoX, pousoY], arcoTopoY);
  const esc = P.escala * (1 - 0.65 * voa);
  const cardOp = 1 - c01((voa - 0.86) / 0.14);
  const blur = 12 * Math.sin(Math.PI * voa) * (voa > 0 && voa < 1 ? 1 : 0);
  const scrim = c01(frame / 12) * (1 - prog01(frame, decolaF, 6));

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox x={zonaX - 20} y={zonaY - 10} w={1920 - (zonaX - 20)} h={zonaH + 30} fadeL={150} fadeR={0} fadeT={90} fadeB={140} op={0.6 * fade * scrimOp * scrim} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <g opacity={fade} transform={`translate(${imp.shakeX},${imp.shakeY})`}>
          {nasce > 0.01 && cardOp > 0.01 ? (
            <g style={blur > 0.3 ? { filter: `blur(${blur.toFixed(2)}px)` } : undefined}>
              <Cartao
                id="cna"
                x={q.x - (CARTAO.w * esc) / 2}
                y={q.y - (CARTAO.h * esc) / 2}
                escala={esc}
                p={nasce}
                slot={slot}
                barra={barra}
                rotuloBarra={rotuloBarra}
                video={0}
                postos={[0, 0, 0]}
                linhas={[l1, l2]}
                emailChega={chega}
                glow={0.3 + 0.7 * chega}
                op={cardOp}
              />
            </g>
          ) : null}
          {bra > 0.01 ? (
            <Bracket x={braX} y={braY} w={braW} h={braH} p={bra} pulso={pulsaBra + imp.pulse * 2} gradedias={grade} />
          ) : null}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

function prog01(frame: number, f0: number, frames: number, easing: (t: number) => number = (t) => t) {
  return interpolate(frame, [f0, f0 + Math.max(1, frames)], [0, 1], { ...clamp, easing });
}

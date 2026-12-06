import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, SNAP, SUCK, useImpact } from "./fx";
import {
  AGENDA, celDia, COR, Janela, Marca, ReguaDia, ScrimBox, Soleira, xNoDia,
} from "./agendaJanela";

const B = {
  regua: 0,
  no: 12,
  facho: 25,
  nomeia: 70,
  parede1: 90,
  parede2: 94,
  barra: 124,
  oito: 163,
  nove: 202,
  dia: 231,
  corre: 278,
} as const;

const ESCALA = 0.76;
const OX = 20;
const OY = 58;
const MARCA_X = 442;

const CEL = celDia(AGENDA.idxLarga);
const DE = CEL.x - 28;
const ATE = CEL.x + CEL.w - 28;
const sx = (v: number) => OX + (v - AGENDA.x) * ESCALA;
const REG_X0 = sx(AGENDA.x);
const REG_X1 = sx(xNoDia(1));
const REG_Y1 = OY + AGENDA.celH * ESCALA;
const PAR_L = sx(DE);
const PAR_R = sx(ATE);
const NO_X = (PAR_L + PAR_R) / 2;

export const janelaDoAgendamentoSchema = z.object({
  durF: z.number().default(331),
  impactFrame: z.number().default(94),
  transparent: z.boolean().default(true),
  x: z.number().default(0),
  y: z.number().default(0),
  w: z.number().default(500),
  h: z.number().default(230),
  scrimOp: z.number().default(0.86),
  fadeOutF: z.number().default(0),
  escala: z.number().default(1),
  rotuloDe: z.string().default(""),
  rotuloAte: z.string().default(""),
  rotuloDia: z.string().default(""),
});
export type JanelaDoAgendamentoProps = z.infer<typeof janelaDoAgendamentoSchema>;
export const janelaDoAgendamentoDefaults: JanelaDoAgendamentoProps =
  janelaDoAgendamentoSchema.parse({});

const Etiqueta: React.FC<{
  x: number; y: number; t: string; nasce: number; frame: number; anchor: "start" | "end";
}> = ({ x, y, t, nasce, frame, anchor }) => {
  if (!t || frame < nasce) return null;
  const p = interpolate(frame, [nasce, nasce + 4], [0, 1], { ...clamp, easing: SUCK });
  return (
    <text x={x} y={y + (1 - p) * 14} textAnchor={anchor} opacity={p}
      fill={COR.corpo} fontFamily="Inter, sans-serif" fontWeight={800} fontSize={30}
      letterSpacing={0.5}>{t}</text>
  );
};

export const MotionJanelaDoAgendamento: React.FC<JanelaDoAgendamentoProps> = ({
  durF, impactFrame, transparent, x, y, w, h, scrimOp, fadeOutF, escala,
  rotuloDe, rotuloAte, rotuloDia,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 2.6, pulse: 0.1 });

  const entrada = interpolate(frame, [0, 5], [0, 1], clamp);
  const saida = fadeOutF > 0
    ? interpolate(frame, [durF - fadeOutF, durF - 2], [1, 0], clamp)
    : 1;
  const fade = entrada * saida;

  const pSol = interpolate(frame, [B.regua, B.regua + 10], [0, 1], { ...clamp, easing: SUCK });
  const opSol = interpolate(frame, [16, 26], [1, 0], clamp);
  const pReg = interpolate(frame, [B.regua + 2, B.regua + 16], [0, 1], { ...clamp, easing: SUCK });

  const pNo = interpolate(frame, [B.no - 8, B.no], [0, 1], { ...clamp, easing: SUCK });
  const noY = interpolate(pNo, [0, 1], [-46, 22]);
  const noS = interpolate(frame, [B.no - 8, B.no - 2, B.no + 3], [1.25, 0.94, 1], { ...clamp, easing: SNAP });

  const pFacho = interpolate(frame, [B.facho, B.facho + 10], [0, 1], { ...clamp, easing: SUCK })
    * interpolate(frame, [B.barra, B.barra + 12], [1, 0.42], clamp);
  const col = interpolate(frame, [impactFrame - 8, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const baseL = interpolate(col, [0, 1], [REG_X0 - 6, PAR_L]);
  const baseR = interpolate(col, [0, 1], [REG_X1 + 6, PAR_R]);

  const fora = interpolate(col, [0, 1], [1, 0.3]);

  const w1 = interpolate(frame, [B.parede1 - 8, B.parede1], [0, 1], clamp);
  const w2 = interpolate(frame, [B.parede2 - 8, B.parede2], [0, 1], clamp);
  const pBarra = interpolate(frame, [B.barra, B.barra + 10], [0, 1], { ...clamp, easing: SUCK });

  const nomeado = frame >= B.nomeia;
  const pisca = 0.86 + 0.14 * Math.sin((frame / fps) * 0.8 * Math.PI * 2);
  const marcaOp = nomeado ? 1 : pisca;
  const marcaS = interpolate(frame, [B.nomeia, B.nomeia + 2, B.nomeia + 7], [1, 1.12, 1], { ...clamp, easing: SNAP });
  const marcaFlash = interpolate(frame, [B.nomeia, B.nomeia + 1, B.nomeia + 8], [0, 1, 0], clamp);

  const pulsoP = (b: number) => interpolate(frame, [b, b + 2, b + 9], [0, 1, 0], clamp);
  const pulsoBarra = interpolate(frame, [B.corre, B.corre + 3, B.corre + 14], [0, 1, 0], clamp);
  const corre = interpolate(frame, [B.corre, B.corre + 15], [0, 1], { ...clamp, easing: SUCK });

  const G = "jag";

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
        <ScrimBox x={0} y={0} w={w} h={h} fadeL={0} fadeT={0} fadeR={44} fadeB={46}
          op={scrimOp * fade} />
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}
          style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <defs>
            <GlowDefs id={G} std={3} />
            <linearGradient id={`fx-${G}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={COR.ia} stopOpacity="0.30" />
              <stop offset="1" stopColor={COR.ia} stopOpacity="0.05" />
            </linearGradient>
            <radialGradient id={`fl-${G}`}>
              <stop offset="0" stopColor={COR.ia} stopOpacity="0.75" />
              <stop offset="1" stopColor={COR.ia} stopOpacity="0" />
            </radialGradient>
          </defs>

          <g opacity={fade}
            transform={`translate(${imp.shakeX} ${imp.shakeY}) translate(${(w / 2) * (1 - escala)} ${(h / 2) * (1 - escala)}) scale(${escala})`}>

            {pFacho > 0.01 && (
              <polygon opacity={pFacho}
                points={`${NO_X},${28} ${baseL},${REG_Y1 + 6} ${baseR},${REG_Y1 + 6}`}
                fill={`url(#fx-${G})`} />
            )}

            <g opacity={fora}
              transform={`translate(${OX} ${OY}) scale(${ESCALA}) translate(${-AGENDA.x} ${-AGENDA.y})`}>
              <Soleira p={pSol} opacity={opSol} filtro={`url(#${G})`} />
              <ReguaDia p={pReg} aberta={1} filtro={`url(#${G})`} />
            </g>
            {col > 0.01 && (
              <g transform={`translate(${OX} ${OY}) scale(${ESCALA}) translate(${-AGENDA.x} ${-AGENDA.y})`}>
                <line x1={DE} y1={AGENDA.y + AGENDA.celH} x2={ATE} y2={AGENDA.y + AGENDA.celH}
                  stroke={COR.corpo} strokeWidth={AGENDA.stroke * 1.5} strokeLinecap="butt"
                  opacity={col} filter={`url(#${G})`} />
              </g>
            )}

            <g transform={`translate(${OX} ${OY}) scale(${ESCALA}) translate(${-AGENDA.x} ${-AGENDA.y})`}>
              <Janela de={DE} ate={ATE} estado="aberta"
                pTrava={w1} pTrava2={w2} pBarra={pBarra} filtro={`url(#${G})`} />
              {corre > 0.01 && (
                <line x1={DE + 8} y1={AGENDA.y + AGENDA.celH / 2}
                  x2={DE + 8 + (ATE - DE - 16) * corre} y2={AGENDA.y + AGENDA.celH / 2}
                  stroke={COR.corpo} strokeWidth={3} strokeLinecap="round" opacity={0.95} />
              )}
              {pulsoBarra > 0.01 && (
                <rect x={DE} y={AGENDA.y} width={ATE - DE} height={AGENDA.celH}
                  fill={COR.corpo} fillOpacity={0.16 * pulsoBarra} />
              )}
            </g>

            {[{ px: PAR_L, b: B.oito }, { px: PAR_R, b: B.nove }].map((p) =>
              pulsoP(p.b) > 0.01 ? (
                <line key={p.b} x1={p.px} y1={OY} x2={p.px} y2={REG_Y1}
                  stroke={COR.corpo} strokeWidth={AGENDA.paredeW * ESCALA + 2 * pulsoP(p.b)}
                  strokeLinecap="round" opacity={pulsoP(p.b)} filter={`url(#${G})`} />
              ) : null,
            )}

            {pNo > 0.01 && (
              <g opacity={pNo}>
                <line x1={NO_X} y1={noY + 7} x2={NO_X} y2={OY} stroke={COR.ia} strokeWidth={1.2}
                  opacity={0.7} />
                <g transform={`translate(${NO_X} ${noY}) scale(${noS})`}>
                  <circle r={11} fill={COR.ia} fillOpacity={0.16} />
                  <circle r={6.5} fill="none" stroke={COR.ia} strokeWidth={2.4} filter={`url(#${G})`} />
                  <circle r={2.4} fill={COR.ia} />
                </g>
              </g>
            )}

            <g transform={`translate(${MARCA_X} 92) scale(${marcaS}) translate(${-MARCA_X} -92)`}>
              <Marca x={MARCA_X} y={92} lado={28} estado={nomeado ? "ativa" : "vazia"}
                opacity={marcaOp} brilho={marcaFlash * 1.4 + imp.pulse * 2} />
            </g>

            <Etiqueta x={PAR_L - 10} y={REG_Y1 + 36} t={rotuloDe} nasce={B.oito} frame={frame} anchor="end" />
            <Etiqueta x={PAR_R + 10} y={REG_Y1 + 36} t={rotuloAte} nasce={B.nove} frame={frame} anchor="start" />
            {rotuloDia && frame >= B.dia && (
              <g transform={`translate(${REG_X0} ${OY - 14}) scale(${interpolate(
                frame, [B.dia, B.dia + 3, B.dia + 9], [1.4, 0.98, 1], { ...clamp, easing: SNAP },
              )}) translate(${-REG_X0} ${-(OY - 14)})`}>
                <text x={REG_X0} y={OY - 14} fill={COR.corpo} fontFamily="Inter, sans-serif"
                  fontWeight={800} fontSize={30} letterSpacing={0.5}
                  opacity={interpolate(frame, [B.dia, B.dia + 3], [0, 1], clamp)}>{rotuloDia}</text>
              </g>
            )}

            {imp.flash > 0.005 && (
              <ellipse cx={(PAR_L + PAR_R) / 2} cy={(OY + REG_Y1) / 2} rx={150} ry={84}
                fill={`url(#fl-${G})`} opacity={imp.flash} style={{ mixBlendMode: "screen" }} />
            )}
          </g>
        </svg>
      </div>
    </AbsoluteFill>
  );
};

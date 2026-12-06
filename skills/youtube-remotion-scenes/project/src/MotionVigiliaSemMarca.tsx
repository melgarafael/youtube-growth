import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, SNAP, SUCK, useImpact } from "./fx";
import {
  AGENDA, Contagem, COR, Janela, Marca, Palco, PulsoDeVigilia, ReguaDia, Vigilia, xNoDia,
} from "./agendaJanela";

export const motionVigiliaSemMarcaSchema = z.object({
  durF: z.number().default(246),
  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),
  x: z.number().default(0),
  y: z.number().default(0),
  w: z.number().default(500),
  h: z.number().default(230),
  scrimOp: z.number().default(0.78),
  fadeInF: z.number().default(2),
  fadeOutF: z.number().default(6),
  estado: z.string().default("vigiando"),
  fase: z.string().default("vazio"),
  fCursor: z.number().default(39),
  fRecuo: z.number().default(76),
  fCone: z.number().default(102),
  batidas: z.array(z.number()).default([121, 146, 170, 196, 224]),
  rotuloInicio: z.string().default(""),
});
export type VigiliaSemMarcaProps = z.infer<typeof motionVigiliaSemMarcaSchema>;
export const motionVigiliaSemMarcaDefaults: VigiliaSemMarcaProps = motionVigiliaSemMarcaSchema.parse({});

const S = 0.8;
const TX = 40;
const TY = 45;
const loc = (gx: number) => TX + (gx - AGENDA.x) * S;
const locY = (gy: number) => TY + (gy - AGENDA.y) * S;

const JAN_DE = xNoDia(0.28);
const JAN_ATE = xNoDia(0.68);
const SUB_DE = xNoDia(0.36);
const SUB_ATE = xNoDia(0.6);
const SUB_Y = AGENDA.y + 16;
const SUB_H = AGENDA.celH - 32;
const MARCA_X = loc(SUB_DE) + 46;
const MARCA_Y = locY(AGENDA.y + AGENDA.celH) + 46;
const NO_X = loc((SUB_DE + SUB_ATE) / 2);
const NO_Y = 36;

export const MotionVigiliaSemMarca: React.FC<VigiliaSemMarcaProps> = ({
  durF, impactFrame, x, y, w, h, scrimOp, fadeInF, fadeOutF,
  fCursor, fRecuo, fCone, batidas, rotuloInicio,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fade =
    interpolate(frame, [0, fadeInF], [0, 1], clamp) *
    interpolate(frame, [durF - fadeOutF - 2, durF - 2], [1, 0], clamp);

  const imp = useImpact(frame, fps, impactFrame, { shake: 2.4, pulse: 0.1 });

  const pSub = interpolate(frame, [impactFrame - 10, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const pSub2 = interpolate(frame, [impactFrame - 6, impactFrame + 4], [0, 1], { ...clamp, easing: SUCK });
  const snapEsq = interpolate(frame - impactFrame, [0, 2, 9], [1, 0.55, 0], clamp);
  const respiro = (frame / fps) * 1.2;

  const fParada = batidas[batidas.length - 1] ?? 224;
  const tVarre = interpolate(
    frame,
    [fCursor, fRecuo, fRecuo + 10, fParada],
    [0, 0.34, 0.24, 0.92],
    clamp,
  );
  const subAteViva = SUB_ATE - interpolate(frame, [fRecuo, fRecuo + 10], [0, 14], clamp);
  const xCursor = loc(SUB_DE) + (loc(subAteViva) - loc(SUB_DE)) * tVarre;

  const tanQueda = (MARCA_X - xCursor) / (MARCA_Y - 18 - locY(SUB_Y + SUB_H));
  const angQueda = (Math.atan(tanQueda) * 180) / Math.PI;

  const pCone = interpolate(frame, [fCone, fCone + 12], [0, 1], { ...clamp, easing: SNAP });

  const dur = 16;
  let bat = 0;
  let iBat = -1;
  batidas.forEach((b, i) => {
    if (frame >= b && frame < b + dur) {
      bat = (frame - b) / dur;
      iBat = i;
    }
  });
  const nContagem = batidas.slice(0, 4).filter((b) => frame >= b + dur * 0.5).length;
  const falhou = frame >= (batidas[4] ?? 224);
  const flashFalha = interpolate(frame - (batidas[4] ?? 224), [0, 1, 8], [0, 1, 0], clamp);
  const corFalha = falhou ? COR.falha : COR.corpo;
  const brilhoCampo = iBat >= 0 ? Math.sin(bat * Math.PI) * (iBat === 4 ? 1.6 : 0.9) : 0;

  if (fade <= 0.004) return null;

  return (
    <AbsoluteFill>
      <Palco x={x} y={y} w={w} h={h} scrimOp={scrimOp * fade} fadeBorda={28} glowId="vsm">
        <g opacity={fade} transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
          <g transform={`translate(${TX} ${TY}) scale(${S}) translate(${-AGENDA.x} ${-AGENDA.y})`}>
            <ReguaDia p={1} aberta={1} acesas={[0, 1, 5]} opacity={0.42} />

            <Janela de={JAN_DE} ate={JAN_ATE} estado="aberta" pTrava={1} pTrava2={1} pBarra={1} opacity={0.72}
              filtro="url(#vsm)" />

            <Janela de={SUB_DE} ate={subAteViva} estado="vigiando" y={SUB_Y} h={SUB_H}
              pTrava={pSub} pTrava2={pSub2} pBarra={pSub} respiro={respiro} filtro="url(#vsm)" />

            {snapEsq > 0.01 && (
              <line x1={SUB_DE} y1={SUB_Y - 6} x2={SUB_DE} y2={SUB_Y + SUB_H + 6}
                stroke={KIN.paper} strokeWidth={AGENDA.paredeW * 2.4} strokeLinecap="round"
                opacity={snapEsq * 0.75} filter="url(#vsm)" />
            )}

            <Vigilia t={tVarre} de={SUB_DE} ate={subAteViva} y={SUB_Y} h={SUB_H}
              opacity={interpolate(frame, [fCursor - 4, fCursor + 4], [0, 1], clamp)} id="u403" />
          </g>

          <g opacity={0.95}>
            {pCone > 0.01 && (
              <path
                d={`M ${NO_X - 9} ${NO_Y + 6} L ${xCursor - 7 * pCone} ${NO_Y + (locY(SUB_Y) - NO_Y) * pCone} ` +
                  `L ${xCursor + 7 * pCone} ${NO_Y + (locY(SUB_Y) - NO_Y) * pCone} L ${NO_X + 9} ${NO_Y + 6} Z`}
                fill={COR.ia} fillOpacity={0.16 * pCone} stroke={COR.ia} strokeWidth={1.4}
                strokeOpacity={0.5 * pCone} />
            )}
            <circle cx={NO_X} cy={NO_Y} r={7 + imp.pulse * 10} fill={COR.ia} fillOpacity={0.9}
              filter="url(#vsm)" />
            <circle cx={NO_X} cy={NO_Y} r={13 + Math.sin(frame / 6) * 2} fill="none"
              stroke={COR.ia} strokeWidth={1.6} opacity={0.45} />
          </g>

          <g transform={`translate(${xCursor - locY(SUB_Y + SUB_H) * tanQueda} 0) skewX(${angQueda})`}>
            <PulsoDeVigilia x={0} y0={locY(SUB_Y + SUB_H)} y1={MARCA_Y - 18} b={bat}
              cor={iBat === 4 ? COR.falha : COR.ia} />
          </g>

          <Marca x={MARCA_X} y={MARCA_Y} estado={falhou ? "falha" : "vazia"} lado={30}
            brilho={brilhoCampo} filtro="url(#vsm)" />
          <Contagem x={MARCA_X + 26} y={MARCA_Y} n={nContagem} cor={corFalha} h={18}
            opacity={falhou ? 0.5 + flashFalha * 0.5 : 0.85} />

          {rotuloInicio !== "" && (
            <text x={loc(SUB_DE) - 8} y={locY(SUB_Y + SUB_H) + 32} textAnchor="end" fill={COR.ia}
              fontFamily="Inter, sans-serif" fontWeight={800} fontSize={30} letterSpacing={0.6}
              opacity={interpolate(frame, [impactFrame, impactFrame + 6], [0, 1], clamp)}>
              {rotuloInicio}
            </text>
          )}
        </g>
      </Palco>
    </AbsoluteFill>
  );
};

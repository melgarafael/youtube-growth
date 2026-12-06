import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { parseCaixa, type Caixa } from "./zonaAgenda";
import { Glifo } from "./glifosV2";

export const agendaSemJornadaSchema = z.object({
  durF: z.number(), transparent: z.boolean(), anchor: z.string(), scrim: z.number(),
  fadeInF: z.number(), fadeOutIniF: z.number(), fadeOutF: z.number(), impactFrame: z.number(),
  fGrade: z.number(), fPip: z.number(), fBanda: z.number(), fApaga: z.number(), fVolta: z.number(),
  colunas: z.number(), linhas: z.number(),
  corSistema: z.string(), corIa: z.string(), corFalha: z.string(), rotulos: z.array(z.string()),
});
type Props = z.infer<typeof agendaSemJornadaSchema>;

const CAIXA_PADRAO: Caixa = [30, 150, 460, 950];
const APAGADO = "#5A6470";
const S = { sil: { x: 245, y: 252, tam: 96 }, pip: { x: 292, y: 214 },
  grade: { x0: 62, y0: 344, w: 366, h: 420 }, banda: { y: 470, h: 68 }, nuc: { x: 245, y: 838, tam: 62 } };

export const MotionAgendaSemJornada: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [zx, zy, zx1, zy1] = parseCaixa(p.anchor, CAIXA_PADRAO);
  const entrada = interpolate(frame, [0, Math.max(1, p.fadeInF)], [0, 1], clamp);
  const saida = interpolate(frame, [p.fadeOutIniF, p.fadeOutIniF + p.fadeOutF], [1, 0], { ...clamp, easing: OUT });
  const fade = entrada * saida;

  const pSil = interpolate(frame, [0, 7], [0, 1], { ...clamp, easing: SNAP });
  const drawGrade = interpolate(frame, [p.fGrade, p.fGrade + 12], [0, 1], { ...clamp, easing: OUT });
  const pip = frame >= p.fPip && frame < p.fPip + 10
    ? interpolate(frame, [p.fPip, p.fPip + 5, p.fPip + 10], [0.4, 1, 0.4], clamp) : 0.4;
  const banda = interpolate(frame, [p.fBanda, p.fBanda + 8], [0, 1], { ...clamp, easing: OUT });

  const pisca = frame >= p.fApaga && frame < p.fApaga + 5
    ? interpolate(frame, [p.fApaga, p.fApaga + 2, p.fApaga + 5], [1, 0.15, 1], clamp) : 1;
  const apagada = interpolate(frame, [p.fApaga + 5, p.fApaga + 8], [1, 0], clamp);

  const tSobe = interpolate(frame, [p.fApaga, p.fVolta], [0, 1], { ...clamp, easing: SUCK });
  const tVolta = interpolate(frame, [p.fVolta, p.fVolta + 9], [0, 1], { ...clamp, easing: OUT });
  const colX = S.grade.x0 + S.grade.w * 0.5;
  const pulsoY = S.nuc.y - 44 + (S.grade.y0 + 30 - (S.nuc.y - 44)) * tSobe;
  const voltaY = S.grade.y0 + 30 + (S.nuc.y - 44 - (S.grade.y0 + 30)) * tVolta;
  const { flash, shakeX, shakeY } = useImpact(frame, fps, p.impactFrame, { shake: 2, pulse: 0 });

  const cw = S.grade.w / p.colunas, ch = S.grade.h / p.linhas;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <ScrimBox x={zx} y={zy} w={zx1 - zx} h={zy1 - zy}
        fadeL={0} fadeR={54} fadeT={44} fadeB={54} op={p.scrim * fade} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} opacity={fade}>
        <defs>
          <filter id="asj-g" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={3} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g transform={`translate(${shakeX} ${shakeY})`}>
          <g opacity={Math.min(1, pSil * 1.6)}>
            <Glifo nome="silhueta" cor={KIN.paper} tam={S.sil.tam} x={S.sil.x} y={S.sil.y} peso={1.8} />
            <circle cx={S.pip.x} cy={S.pip.y} r={9} fill={p.corSistema} opacity={pip} filter="url(#asj-g)" />
          </g>
          {Array.from({ length: p.colunas }, (_, c) =>
            Array.from({ length: p.linhas }, (_, r) => {
              const q = Math.min(1, Math.max(0, drawGrade * (p.colunas + 1) - c));
              if (q <= 0.01) return null;
              return (
                <rect key={`${c}-${r}`} x={S.grade.x0 + c * cw} y={S.grade.y0 + r * ch}
                  width={cw} height={ch} fill="none" stroke={APAGADO} strokeWidth={1.8} opacity={0.85 * q} />
              );
            }),
          )}
          {banda > 0.02 && apagada > 0.01 && (
            <rect x={S.grade.x0} y={S.banda.y} width={S.grade.w * Math.min(1, banda)} height={S.banda.h}
              fill="none" stroke={p.corSistema} strokeWidth={3} strokeDasharray="12 9"
              opacity={0.9 * pisca * apagada} />
          )}
          {tSobe > 0.01 && tVolta <= 0.005 && (
            <circle cx={colX} cy={pulsoY} r={9} fill={p.corIa} filter="url(#asj-g)" />
          )}
          {tVolta > 0.005 && tVolta < 0.995 && (
            <g>
              <circle cx={colX} cy={voltaY} r={16 - 8 * tVolta} fill="none" stroke={p.corIa}
                strokeWidth={3} opacity={0.9} />
              <line x1={colX - 11} y1={voltaY - 11} x2={colX + 11} y2={voltaY + 11}
                stroke={p.corFalha} strokeWidth={4} strokeLinecap="round" opacity={Math.min(1, tVolta * 3)} />
            </g>
          )}
          <g transform={`translate(${S.nuc.x} ${S.nuc.y})`} opacity={Math.min(1, drawGrade * 1.4)}>
            <Glifo nome="nucleo" cor={p.corIa} tam={S.nuc.tam} peso={2} filtro="url(#asj-g)" />
          </g>
        </g>
      </svg>
      <div style={{ position: "absolute", left: colX, top: S.nuc.y - 44, width: 0, height: 0 }} />
    </AbsoluteFill>
  );
};

export const agendaSemJornadaDefaults: Props = {
  durF: 85, transparent: true, anchor: "30,150,460,950", scrim: 0.7,
  fadeInF: 5, fadeOutIniF: 79, fadeOutF: 6, impactFrame: 73,
  fGrade: 12, fPip: 27, fBanda: 53, fApaga: 73, fVolta: 78,
  colunas: 5, linhas: 6,
  corSistema: KIN.gold, corIa: KIN.cyan, corFalha: KIN.red, rotulos: [],
};

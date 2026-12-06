import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { AGENDA, celDia, COR, ReguaDia, ScrimBox } from "./agendaJanela";

export const motionCadeiraVaziaSemRegistroSchema = z.object({
  durF: z.number().default(378),

  impactFrame: z.number().default(76),
  transparent: z.boolean().default(true),
  x: z.number().default(0),
  y: z.number().default(0),
  w: z.number().default(620),
  h: z.number().default(170),
  scrimOp: z.number().default(0.9),
  fadeInF: z.number().default(5),
  fadeOutF: z.number().default(14),

  agendouF: z.number().default(12),

  pacienteF: z.number().default(26),

  vizinhasF: z.number().default(30),

  noShowF: z.number().default(114),

  followUpF: z.number().default(161),

  pulsoF: z.number().default(245),

  esmaeceF: z.number().default(282),

  apagaF: z.number().default(302),

  renasceF: z.number().default(350),

  flashCianoF: z.number().default(364),

  succaoF: z.number().default(368),

  rotuloNoShow: z.string().default(""),
  corpoRotulo: z.number().default(28),

  idxCel: z.number().default(3),
});
export const motionCadeiraVaziaSemRegistroDefaults = motionCadeiraVaziaSemRegistroSchema.parse({});
export type CadeiraVaziaSemRegistroProps = z.infer<typeof motionCadeiraVaziaSemRegistroSchema>;

const FADE_L = 6;
const FADE_T = 6;
const FADE_R = 46;
const FADE_B = 30;

const CAD = { w: 66, h: 74, encostoH: 30, assentoY: 34, assentoH: 14 } as const;

export const MotionCadeiraVaziaSemRegistro: React.FC<CadeiraVaziaSemRegistroProps> = ({
  durF,
  impactFrame,
  x,
  y,
  w,
  h,
  scrimOp,
  fadeInF,
  fadeOutF,
  agendouF,
  pacienteF,
  vizinhasF,
  noShowF,
  followUpF,
  pulsoF,
  esmaeceF,
  apagaF,
  renasceF,
  flashCianoF,
  succaoF,
  rotuloNoShow,
  corpoRotulo,
  idxCel,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = fadeInF > 0 ? interpolate(frame, [0, fadeInF], [0, 1], clamp) : 1;
  const fadeOut =
    fadeOutF > 0 ? interpolate(frame, [durF - fadeOutF, durF - 2], [1, 0], clamp) : 1;
  const fade = fadeIn * fadeOut;

  const imp = useImpact(frame, fps, impactFrame - 3, { shake: 2.8, pulse: 0.12, flashDur: 9 });

  const pRegua = interpolate(frame, [1, 13], [0, 1], { ...clamp, easing: OUT });
  const aberta = interpolate(frame, [agendouF, agendouF + 12], [0, 1], { ...clamp, easing: SNAP });
  const cel = celDia(idxCel, aberta);
  const celCheia = celDia(idxCel, 1);

  const vizinhas = [0, 1, 2, 4, 5, 6].filter(
    (_, k) => frame >= vizinhasF + k * 5,
  );
  const acesas = frame >= agendouF + 2 && frame < impactFrame
    ? [...vizinhas, idxCel]
    : vizinhas;
  const eVao = frame >= impactFrame + 10;
  const reguaOp = interpolate(frame, [esmaeceF, esmaeceF + 8], [1, 0.45], clamp);

  const pEscreve = interpolate(frame, [agendouF, agendouF + 6], [0, 1], { ...clamp, easing: OUT });

  const cadX = celCheia.x + celCheia.w / 2 - CAD.w / 2;
  const cadY = celCheia.y + 14;
  const pCad = interpolate(frame, [pacienteF, pacienteF + 9], [0, 1], { ...clamp, easing: SNAP });

  const respiro = 1 + Math.sin((frame - pacienteF) * 0.14) * 0.012;

  const drena = interpolate(frame, [impactFrame, impactFrame + 10], [0, 1], {
    ...clamp,
    easing: SUCK,
  });

  const pTracejado = interpolate(frame, [impactFrame + 2, impactFrame + 10], [0, 1], clamp);

  const cadOp = pCad * interpolate(frame, [apagaF, apagaF + 8], [1, 0], clamp);
  const rubro = frame >= impactFrame && frame < impactFrame + 2 ? 1 : 0;

  const pRot = interpolate(frame, [noShowF - 6, noShowF], [0, 1], { ...clamp, easing: SNAP });
  const rotOp = pRot * Math.max(reguaOp, 0.62);
  const pulsoVao = frame >= noShowF && frame < noShowF + 2 ? 1 : 0;

  const arcoDe = celDia(idxCel - 1, 1);
  const arcoX0 = arcoDe.x + arcoDe.w / 2;
  const arcoX1 = 596;
  const ARCO = `M ${arcoX0} ${AGENDA.y} C ${arcoX0 + 100} ${13} ${arcoX1 - 140} ${12} ${arcoX1} ${AGENDA.y - 3}`;
  const LEN = 430;
  const pArco = interpolate(frame, [followUpF, followUpF + 30], [0, 1], { ...clamp, easing: OUT });
  const arcoOp = interpolate(
    frame,
    [followUpF, followUpF + 5, followUpF + 36, followUpF + 50],
    [0, 1, 1, 0],
    clamp,
  );

  const rico = spring({
    frame: frame - (followUpF + 30),
    fps,
    config: { damping: 9, mass: 0.4, stiffness: 170 },
  });
  const ricoDx = interpolate(rico, [0, 0.45, 1], [0, 14, 0], clamp);

  const baseY = AGENDA.y + AGENDA.celH;
  const pulsoX = interpolate(frame, [pulsoF, pulsoF + 14], [AGENDA.x, 556], clamp);
  const pulsoOp = interpolate(
    frame,
    [pulsoF - 2, pulsoF + 2, pulsoF + 14, pulsoF + 20],
    [0, 1, 1, 0],
    clamp,
  );

  const pRenasce = interpolate(frame, [renasceF, renasceF + 10], [0, 1], { ...clamp, easing: SNAP });
  const flashCiano = interpolate(frame, [flashCianoF, flashCianoF + 1, flashCianoF + 7], [0, 1, 0], clamp);

  const succao = interpolate(frame, [succaoF, durF], [0, -230], { ...clamp, easing: SUCK });

  const dx = imp.shakeX + succao;
  const dy = imp.shakeY;

  return (
    <AbsoluteFill>
      <ScrimBox
        x={x}
        y={y}
        w={w}
        h={h}
        fadeL={FADE_L}
        fadeR={FADE_R}
        fadeT={FADE_T}
        fadeB={FADE_B}
        op={scrimOp * Math.pow(fade, 2.2)}
      />
      <svg
        width={w}
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        style={{ position: "absolute", left: x, top: y, overflow: "visible" }}
      >
        <defs>
          <GlowDefs id="cvsr" std={3} />
        </defs>
        <g opacity={fade} transform={`translate(${dx.toFixed(3)} ${dy.toFixed(3)})`}>
          <ReguaDia
            p={pRegua}
            aberta={aberta}
            acesas={acesas}
            vao={eVao ? idxCel : -1}
            opacity={reguaOp}
            filtro="url(#cvsr)"
          />

          {pulsoOp > 0.02 &&
            acesas.map((i) => {
              const c = celDia(i, aberta);
              const d = Math.abs(pulsoX - (c.x + c.w / 2));
              if (d > 28) return null;
              return (
                <rect
                  key={`ac${i}`}
                  x={c.x + 2}
                  y={c.y + 2}
                  width={c.w - 4}
                  height={c.h - 4}
                  rx={2}
                  fill={COR.corpo}
                  fillOpacity={0.55 * (1 - d / 28) * reguaOp}
                />
              );
            })}

          {pEscreve > 0.01 && frame < impactFrame + 10 && (
            <rect
              x={cel.x + 12}
              y={AGENDA.y + 3.8}
              width={Math.max(0, (cel.w - 24) * pEscreve)}
              height={2.6}
              rx={1.3}
              fill={COR.corpo}
              opacity={0.95 * (1 - drena) * reguaOp}
              filter="url(#cvsr)"
            />
          )}

          {cadOp > 0.01 && (
            <g
              opacity={cadOp}
              transform={
                `translate(${cadX + CAD.w / 2} ${cadY + CAD.h / 2}) ` +
                `scale(${(interpolate(pCad, [0, 0.62, 1], [0.62, 1.09, 1], { ...clamp, easing: SNAP }) * respiro * (1 + imp.pulse * 0.5)).toFixed(4)}) ` +
                `translate(${-(cadX + CAD.w / 2)} ${-(cadY + CAD.h / 2)})`
              }
            >
              <defs>
                <clipPath id="cvsr-nivel">
                  <rect
                    x={cadX - 4}
                    y={cadY + CAD.h * drena}
                    width={CAD.w + 8}
                    height={Math.max(0, CAD.h * (1 - drena)) + 4}
                  />
                </clipPath>
              </defs>
              <g clipPath="url(#cvsr-nivel)" opacity={1 - drena * 0.15}>
                <rect
                  x={cadX + 8}
                  y={cadY}
                  width={CAD.w - 16}
                  height={CAD.encostoH}
                  rx={3}
                  fill={COR.corpo}
                  fillOpacity={0.22}
                />
                <rect
                  x={cadX}
                  y={cadY + CAD.assentoY}
                  width={CAD.w}
                  height={CAD.assentoH}
                  rx={2}
                  fill={COR.corpo}
                  fillOpacity={0.22}
                />
              </g>

              {rubro > 0 && (
                <rect
                  x={cadX + 8}
                  y={cadY}
                  width={CAD.w - 16}
                  height={CAD.encostoH}
                  rx={3}
                  fill={COR.falha}
                  fillOpacity={0.65}
                />
              )}

              {[false, true].map((tracejado) => {
                const op = tracejado ? pTracejado : 1 - pTracejado;
                if (op <= 0.01) return null;
                return (
                  <g
                    key={tracejado ? "d" : "s"}
                    opacity={op}
                    fill="none"
                    stroke={COR.ia}
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={tracejado ? "5 4.5" : undefined}
                    filter="url(#cvsr)"
                  >
                    <rect x={cadX + 8} y={cadY} width={CAD.w - 16} height={CAD.encostoH} rx={3} />
                    <rect
                      x={cadX}
                      y={cadY + CAD.assentoY}
                      width={CAD.w}
                      height={CAD.assentoH}
                      rx={2}
                    />
                    <line
                      x1={cadX + 8}
                      y1={cadY + CAD.assentoY + CAD.assentoH}
                      x2={cadX + 4}
                      y2={cadY + CAD.h}
                    />
                    <line
                      x1={cadX + CAD.w - 8}
                      y1={cadY + CAD.assentoY + CAD.assentoH}
                      x2={cadX + CAD.w - 4}
                      y2={cadY + CAD.h}
                    />
                  </g>
                );
              })}
            </g>
          )}

          {pulsoVao > 0 && (
            <rect
              x={celCheia.x}
              y={celCheia.y}
              width={celCheia.w}
              height={celCheia.h}
              rx={2}
              fill={COR.falha}
              fillOpacity={0.3}
              stroke={COR.falha}
              strokeWidth={2.5}
            />
          )}

          {arcoOp > 0.01 && (
            <g opacity={arcoOp}>
              <path
                d={ARCO}
                fill="none"
                stroke={COR.ok}
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeDasharray={LEN}
                strokeDashoffset={LEN * (1 - pArco)}
                filter="url(#cvsr)"
              />
              {pArco > 0.985 && (
                <circle
                  cx={arcoX1 + ricoDx}
                  cy={AGENDA.y - 3}
                  r={4}
                  fill={COR.ok}
                  filter="url(#cvsr)"
                />
              )}
            </g>
          )}

          {pulsoOp > 0.01 && (
            <g opacity={pulsoOp}>
              <defs>
                <linearGradient id="cvsr-rastro" x1="0" x2="1">
                  <stop offset="0" stopColor={COR.corpo} stopOpacity="0" />
                  <stop offset="1" stopColor={COR.corpo} stopOpacity="0.9" />
                </linearGradient>
              </defs>
              <rect
                x={Math.max(AGENDA.x, pulsoX - 62)}
                y={baseY - 4}
                width={Math.max(0, pulsoX - Math.max(AGENDA.x, pulsoX - 62))}
                height={8}
                fill="url(#cvsr-rastro)"
              />
              <rect
                x={pulsoX - 2}
                y={baseY - 11}
                width={4}
                height={22}
                rx={2}
                fill={COR.corpo}
                filter="url(#cvsr)"
              />
              <circle cx={pulsoX} cy={baseY} r={6} fill={COR.corpo} filter="url(#cvsr)" />
            </g>
          )}

          {pRenasce > 0.01 && (
            <g opacity={pRenasce}>
              <rect
                x={celCheia.x}
                y={celCheia.y}
                width={celCheia.w}
                height={celCheia.h}
                rx={2}
                fill={COR.ia}
                fillOpacity={0.1 + 0.22 * flashCiano}
                stroke={COR.ia}
                strokeWidth={3}
                filter="url(#cvsr)"
                transform={
                  `translate(${celCheia.x + celCheia.w / 2} ${celCheia.y + celCheia.h / 2}) ` +
                  `scale(${interpolate(pRenasce, [0, 0.62, 1], [0.82, 1.07, 1], { ...clamp, easing: SNAP }).toFixed(4)}) ` +
                  `translate(${-(celCheia.x + celCheia.w / 2)} ${-(celCheia.y + celCheia.h / 2)})`
                }
              />
            </g>
          )}

          {rotOp > 0.01 && rotuloNoShow ? (
            <g opacity={rotOp}>
              <line
                x1={celCheia.x + celCheia.w / 2}
                y1={AGENDA.y + AGENDA.celH}
                x2={celCheia.x + celCheia.w / 2}
                y2={AGENDA.y + AGENDA.celH + 10}
                stroke={COR.falha}
                strokeWidth={2.5}
                strokeLinecap="round"
                opacity={interpolate(pRot, [0, 1], [0, 0.9], clamp)}
              />
              <text
                x={celCheia.x + celCheia.w / 2}
                y={148}
                textAnchor="middle"
                fill={COR.falha}
                stroke="#070910"
                strokeWidth={5}
                paintOrder="stroke"
                strokeLinejoin="round"
                fontFamily="Inter, sans-serif"
                fontWeight={800}
                fontSize={corpoRotulo}
                letterSpacing={0.4}
                transform={
                  `translate(${celCheia.x + celCheia.w / 2} 148) ` +
                  `scale(${(0.92 + 0.08 * pRot).toFixed(4)}) ` +
                  `translate(${-(celCheia.x + celCheia.w / 2)} -148)`
                }
              >
                {rotuloNoShow}
              </text>
            </g>
          ) : null}
        </g>
      </svg>

      {imp.flash > 0.005 && (
        <div
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: w,
            height: h,
            background: `radial-gradient(46% 60% at ${(((celCheia.x + celCheia.w / 2) / w) * 100).toFixed(1)}% 42%, ${KIN.red}, transparent 68%)`,
            opacity: imp.flash * 0.62 * fade,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      )}

      {flashCiano > 0.005 && (
        <div
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: w,
            height: h,
            background: `radial-gradient(34% 46% at ${(((celCheia.x + celCheia.w / 2) / w) * 100).toFixed(1)}% 42%, ${KIN.cyan}, transparent 66%)`,
            opacity: flashCiano * 0.5 * fade,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

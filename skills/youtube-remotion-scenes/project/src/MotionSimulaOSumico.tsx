import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { BalaoFala, ChipCliente, FIO, Fio, MarcasDoVao, NoBalao, Toco, Vao, type FaseVao, type Pt } from "./fioDoAssunto";
import { KIN, OUT, SNAP, SUCK, clamp, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";

export const simulaOSumicoSchema = z.object({
  durF: z.number(),

  impactFrame: z.number(),
  transparent: z.boolean(),

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),

  scrimOp: z.number(),

  fadeInF: z.number(),
  fadeOutF: z.number(),

  fMedido: z.number(),
  fMarcas: z.number(),
  fSumiu: z.number(),
  fPersist: z.number(),
  fFantasma: z.number(),
  fSeta: z.number(),
  fAcende: z.number(),
  fAssunto: z.number(),
});

type Props = z.infer<typeof simulaOSumicoSchema>;

export const simulaOSumicoDefaults: Props = {
  durF: 198,
  impactFrame: 143,
  transparent: true,
  zonaX: 0,
  zonaY: 0,
  zonaW: 620,
  zonaH: 170,
  scrimOp: 0.88,
  fadeInF: 6,
  fadeOutF: 8,
  fMedido: 12,
  fMarcas: 44,
  fSumiu: 77,
  fPersist: 107,
  fFantasma: 132,
  fSeta: 157,
  fAcende: 168,
  fAssunto: 187,
};

const B = FIO.banda;
const seg = (x1: number, x2: number, y: number): Pt[] => [
  { x: x1, y },
  { x: x2, y },
];

const PULSO_Y0 = B.toco.y + B.toco.h;
const PULSO_Y1 = B.balao.y + B.balao.h;
const PULSO_X = B.no.x + B.no.w / 2;
const BALAO_CX = B.balao.x + B.balao.w / 2;

export const MotionSimulaOSumico: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const imp = useImpact(frame, 30, p.impactFrame, { shake: 2.4, pulse: 0.12, flashDur: 6 });

  const nasce = interpolate(frame, [0, p.fadeInF], [0, 1], { ...clamp, easing: SUCK });
  const fSaida = p.durF - p.fadeOutF - 2;
  const sai = interpolate(frame, [fSaida, fSaida + p.fadeOutF], [0, 1], { ...clamp, easing: SUCK });
  const fade = nasce * (1 - sai);
  if (fade <= 0.004) return null;
  const dx = interpolate(nasce, [0, 1], [-130, 0]) - 150 * sai;
  const dy = interpolate(nasce, [0, 1], [-72, 0]);
  const k = interpolate(nasce, [0, 1], [0.84, 1]);

  const forca = interpolate(frame, [p.fMedido, p.fMedido + 6], [0.6, 1], clamp) * fade;

  const fase: FaseVao = frame >= p.fAssunto ? "assunto" : frame >= p.fMedido ? "medido" : "buraco";
  const formiga = Math.max(0, frame - p.fMedido) * 0.55;

  const ts = B.marcasX.map((_, i) =>
    interpolate(frame - p.fMarcas - i * 4, [0, 6], [0, 1], { ...clamp, easing: SNAP }),
  );

  const respiro =
    frame >= p.fPersist && frame < p.fFantasma
      ? (Math.sin(((frame - p.fPersist) / 33) * Math.PI * 2) + 1) / 2
      : 1;

  const brilhoMarca = (i: number) =>
    Math.max(
      interpolate(frame - p.fAcende - i * 3, [0, 4, 16], [0, 1, 0], clamp),
      interpolate(frame - p.fAssunto, [0, 3, 9], [0, 1, 0], clamp),
    );

  const opChip = interpolate(frame, [p.fSumiu, p.fSumiu + 6, p.fPersist], [1, 0.3, 0.12], clamp);
  const opFioEsq = interpolate(frame, [p.fSumiu, p.fSumiu + 8], [1, 0.45], clamp);
  const falha = frame >= p.fSumiu + 2 && frame < p.fSumiu + 3;

  const aceso = Math.max(
    interpolate(frame, [p.fPersist, p.fPersist + 20], [0, 0.133], clamp),
    interpolate(frame, [p.fFantasma, p.impactFrame], [0.133, 1], { ...clamp, easing: OUT }) *
      (frame >= p.fFantasma ? 1 : 0),
  ) * interpolate(frame - p.impactFrame, [0, 20], [1, 0.34], clamp);

  const pFantasma = interpolate(frame, [p.fFantasma, p.impactFrame - 3], [0, 1], { ...clamp, easing: OUT });
  const pPulso = interpolate(frame, [p.impactFrame - 8, p.impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const yPulso = PULSO_Y0 + (PULSO_Y1 - PULSO_Y0) * pPulso;
  const vel = Math.max(0, pPulso - interpolate(frame - 1, [p.impactFrame - 8, p.impactFrame], [0, 1], { ...clamp, easing: SUCK }));
  const blur = 1 + Math.min(2.6, vel * 22);

  const tinta = interpolate(frame, [p.impactFrame - 4, p.impactFrame - 1], [0, 1], clamp);

  const pSeta = interpolate(frame, [p.fSeta, p.fAcende], [0, 1], { ...clamp, easing: OUT });
  const setaX = interpolate(pSeta, [0, 1], [B.balao.x + 2, B.vao.x2 + 2]);

  const flash = frame === p.impactFrame ? 0.55 : frame === p.impactFrame + 1 ? 0.18 : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <div style={{ position: "absolute", left: p.zonaX, top: p.zonaY, width: p.zonaW, height: p.zonaH }}>
        <ScrimBox x={0} y={0} w={p.zonaW} h={p.zonaH} fadeL={4} fadeR={48} fadeT={2} fadeB={28} op={p.scrimOp * fade} />
        <svg
          width={p.zonaW}
          height={p.zonaH}
          viewBox={`0 0 ${p.zonaW} ${p.zonaH}`}
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${dx + imp.shakeX}px, ${dy + imp.shakeY}px) scale(${k})`,
            transformOrigin: "20% 40%",
          }}
        >
          <g opacity={forca}>
            <Fio nos={seg(B.x1, B.vao.x1, B.fioY)} opacity={opFioEsq} />
            <Fio nos={seg(B.vao.x2, B.x2, B.fioY)} />
            <g opacity={opChip}>
              <ChipCliente />
            </g>

            <Vao x1={B.vao.x1} x2={B.vao.x2} y={B.fioY} h={34} fase={fase} formiga={formiga} />
            <MarcasDoVao xs={B.marcasX} y={B.fioY} ts={ts} respiro={respiro} />
            {B.marcasX.map((x, i) => {
              const b = brilhoMarca(i) * (ts[i] ?? 0);
              return b <= 0.02 ? null : (
                <g key={x}>
                  <line x1={x} y1={B.fioY - B.marcaH / 2} x2={x} y2={B.fioY + B.marcaH / 2} stroke={KIN.cyan} strokeWidth={7} opacity={0.3 * b} strokeLinecap="round" />
                  <line x1={x} y1={B.fioY - B.marcaH / 2} x2={x} y2={B.fioY + B.marcaH / 2} stroke={KIN.cyan} strokeWidth={2.6} opacity={b} strokeLinecap="round" />
                </g>
              );
            })}
            {falha && (
              <line x1={B.marcasX[0]} y1={B.fioY - B.marcaH / 2} x2={B.marcasX[0]} y2={B.fioY + B.marcaH / 2} stroke={KIN.red} strokeWidth={3.4} strokeLinecap="round" />
            )}

            <Toco aceso={aceso} />

            {pFantasma > 0.01 && pPulso < 0.02 && (
              <circle
                cx={PULSO_X}
                cy={PULSO_Y0 + (PULSO_Y1 - PULSO_Y0) * pFantasma}
                r={7}
                fill="none"
                stroke={KIN.cyan}
                strokeWidth={2}
                opacity={0.25}
              />
            )}
            {pPulso > 0.02 && pPulso < 1 && (
              <g transform={`translate(${PULSO_X} ${yPulso}) scale(${1 / Math.sqrt(blur)} ${blur})`}>
                <circle r={11} fill={KIN.green} opacity={0.22} />
                <circle r={6} fill={KIN.green} />
              </g>
            )}

            <NoBalao
              x={PULSO_X}
              y={B.fioY}
              estado={frame >= p.impactFrame - 1 ? "cheio" : tinta > 0.01 ? "tinta" : "aceso"}
              tinta={tinta}
              brilho={interpolate(frame - p.impactFrame, [-4, 0, 10], [0, 1, 0], clamp)}
            />

            {pSeta > 0.01 && (
              <g opacity={Math.min(1, pSeta * 3)} stroke={KIN.gold} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" fill="none">
                <line x1={setaX + 58} y1={44} x2={setaX} y2={44} />
                <path d={`M ${setaX + 11} ${38} L ${setaX} ${44} L ${setaX + 11} ${50}`} />
              </g>
            )}

            <g transform={`translate(${BALAO_CX} ${B.balao.y + B.balao.h / 2}) scale(${1 + imp.pulse}) translate(${-BALAO_CX} ${-(B.balao.y + B.balao.h / 2)})`}>
              {(pFantasma > 0.01 || frame >= p.impactFrame) && (
                <BalaoFala
                  x={B.balao.x}
                  y={B.balao.y}
                  w={B.balao.w}
                  h={B.balao.h}
                  estado={frame >= p.impactFrame ? "solido" : "fantasma"}
                  cor={frame >= p.impactFrame ? KIN.gold : KIN.cyan}
                  caudaX={472}
                />
              )}
            </g>

            {Array.from({ length: 8 }, (_, i) => {
              const t = interpolate(frame - p.impactFrame - (i % 3), [0, 12], [0, 1], clamp);
              if (t <= 0.01 || t >= 1) return null;
              const a = (i / 8) * Math.PI * 2 + 0.4;
              const d = interpolate(t, [0, 1], [4, 26], { easing: OUT, ...clamp });
              return (
                <circle
                  key={i}
                  cx={BALAO_CX + Math.cos(a) * d * 1.6}
                  cy={B.balao.y + B.balao.h / 2 + Math.sin(a) * d}
                  r={interpolate(t, [0, 1], [3, 1])}
                  fill={i % 2 ? KIN.gold : KIN.green}
                  opacity={interpolate(t, [0, 0.2, 1], [0, 0.9, 0], clamp)}
                />
              );
            })}
          </g>
        </svg>

        {flash > 0 && (
          <div
            style={{
              position: "absolute",
              left: BALAO_CX - 110,
              top: B.balao.y + B.balao.h / 2 - 90,
              width: 220,
              height: 180,
              background: `radial-gradient(50% 50% at 50% 50%, rgba(255,255,255,${flash * fade}), rgba(255,255,255,0) 68%)`,
              pointerEvents: "none",
            }}
          />
        )}
      </div>
    </AbsoluteFill>
  );
};

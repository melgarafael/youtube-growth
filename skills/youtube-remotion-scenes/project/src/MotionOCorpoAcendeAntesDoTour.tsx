import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { GlowDefs, KIN, Ricochet, SNAP, SUCK, clamp, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { CS, Chassi, EstadoBaia, Pose, baiasEm, emZona } from "./chassiSoVendas";

export const oCorpoAcendeAntesDoTourSchema = z.object({
  durF: z.number(),
  impactFrame: z.number(),
  transparent: z.boolean(),
  fadeInF: z.number(),
  fadeOutF: z.number(),

  scrimOp: z.number(),
  scrimX: z.number(), scrimY: z.number(), scrimW: z.number(), scrimH: z.number(),
  fadeL: z.number(), fadeR: z.number(), fadeT: z.number(), fadeB: z.number(),

  poseX: z.number(), poseY: z.number(), poseW: z.number(), poseH: z.number(),
  nBaias: z.number(),

  glifos: z.array(z.string()),

  fCortina: z.number(), staggerF: z.number(), rampaF: z.number(),

  fBus: z.number(), busDurF: z.number(),

  fDegraus: z.number(), fSubida: z.number(), passoF: z.number(),
  nDegraus: z.number(), degrauH: z.number(), degrauGap: z.number(), degrauW: z.number(),

  fTrava: z.number(),

  cresc: z.number(),

  opApagado: z.number(),

  opLastro: z.number(),
  telaPx: z.number(),
  corCorpo: z.string(), corBus: z.string(),
});
export type OCorpoAcendeAntesDoTourProps = z.infer<typeof oCorpoAcendeAntesDoTourSchema>;

export const oCorpoAcendeAntesDoTourDefaults: OCorpoAcendeAntesDoTourProps = {
  durF: 130,
  impactFrame: 12,
  transparent: true,
  fadeInF: 6,
  fadeOutF: 8,
  scrimOp: 0.9,
  scrimX: 1580, scrimY: 0, scrimW: 340, scrimH: 620,
  fadeL: 64, fadeR: 0, fadeT: 0, fadeB: 76,
  poseX: 1645, poseY: 70, poseW: 250, poseH: 420,
  nBaias: 6,
  glifos: ["engrenagem", "planilha", "agente", "peneira", "calendario", "balao"],
  fCortina: 12, staggerF: 6, rampaF: 9,
  fBus: 29, busDurF: 8,
  fDegraus: 94, fSubida: 97, passoF: 6,
  nDegraus: 3, degrauH: 24, degrauGap: 5, degrauW: 196,
  fTrava: 115,
  cresc: 0.12,
  opApagado: 0.78,
  opLastro: 0.17,
  telaPx: 2.6,
  corCorpo: KIN.gold, corBus: KIN.cyan,
};

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (frame: number, at: number, dur: number, easing?: (t: number) => number) =>
  interpolate(frame - at, [0, Math.max(1, dur)], [0, 1], easing ? { ...clamp, easing } : clamp);

export const MotionOCorpoAcendeAntesDoTour: React.FC<OCorpoAcendeAntesDoTourProps> = ({
  durF, impactFrame, transparent, fadeInF, fadeOutF,
  scrimOp, scrimX, scrimY, scrimW, scrimH, fadeL, fadeR, fadeT, fadeB,
  poseX, poseY, poseW, poseH, nBaias, glifos,
  fCortina, staggerF, rampaF, fBus, busDurF,
  fDegraus, fSubida, passoF, nDegraus, degrauH, degrauGap, degrauW,
  fTrava, cresc, opApagado, opLastro, telaPx, corCorpo, corBus,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const imp = useImpact(frame, fps, impactFrame, { shake: 2.2, pulse: 0.014, flashDur: 9 });
  const entra = fadeInF > 0 ? c01(interpolate(frame, [0, fadeInF], [0, 1], clamp)) : 1;
  const sai = fadeOutF > 0 ? c01(interpolate(frame, [durF - fadeOutF, durF - 1], [1, 0], clamp)) : 1;
  const fade = entra * sai;

  let subida = 0;
  for (let k = 0; k < nDegraus; k++) {
    subida += prog(frame, fSubida + k * passoF, passoF, SNAP);
  }
  subida = Math.min(nDegraus, subida);
  const tSubida = nDegraus > 0 ? subida / nDegraus : 0;

  const poseBase: Pose = emZona({ x: poseX, y: poseY, w: poseW, h: poseH }, 0);
  const baseBottom = poseBase.cy + (CS.h * poseBase.escala) / 2;
  const esc = poseBase.escala * (1 + cresc * tSubida);
  const bottom = baseBottom + (nDegraus - subida) * degrauH;
  const pose: Pose = { cx: poseBase.cx, cy: bottom - (CS.h * esc) / 2, escala: esc, rot: 0 };
  const transfPose =
    `translate(${pose.cx} ${pose.cy}) rotate(0) scale(${pose.escala}) translate(${-CS.w / 2} ${-CS.h / 2})`;

  const baias = baiasEm(nBaias);
  const acende = baias.map((_, i) => prog(frame, fCortina + (nBaias - 1 - i) * staggerF, rampaF, SUCK));
  const estados: EstadoBaia[] = baias.map(() => "acesa" as EstadoBaia);

  const fimCortina = fCortina + (nBaias - 1) * staggerF + rampaF;
  const tCortina = prog(frame, fCortina, Math.max(1, fimCortina - fCortina), SUCK);
  const yFrente = CS.trilho.y + (CS.carc.y - CS.trilho.y) * tCortina;

  const opDesenho = opApagado + (1 - opApagado) * c01(tCortina * 1.6);

  const busOn = prog(frame, fBus, busDurF, SUCK);
  const pulsos =
    busOn > 0.99
      ? [((frame - (fBus + busDurF)) / 26) % 1, (((frame - (fBus + busDurF)) / 26) + 0.5) % 1]
      : [];

  const degraus = Array.from({ length: nDegraus }, (_, k) => {

    const topo = baseBottom + (nDegraus - 1 - k) * degrauH;
    const t = prog(frame, fDegraus + (nDegraus - 1 - k) * 2, 6, SUCK);
    return { topo, alt: degrauH - degrauGap, t, pisado: subida >= k + 1 ? 1 : 0 };
  });

  const flash = c01(interpolate(frame, [impactFrame - 2, impactFrame, impactFrame + 9], [0, 1, 0], clamp));
  const travaFlash = c01(interpolate(frame, [fTrava - 2, fTrava, fTrava + 8], [0, 1, 0], clamp));
  const gl = "url(#ocaGlow)";
  const sw = Math.max(1.4, telaPx);

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={scrimX} y={scrimY} w={scrimW} h={scrimH}
        fadeL={fadeL} fadeR={fadeR} fadeT={fadeT} fadeB={fadeB}
        op={scrimOp * fade}
      />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <GlowDefs id="ocaGlow" std={3.2} />
        <defs>
          <linearGradient id="oca-cortina" gradientUnits="userSpaceOnUse" x1={0} y1={CS.trilho.y} x2={0} y2={CS.carc.y}>
            <stop offset="0%" stopColor={corCorpo} stopOpacity={0.30} />
            <stop offset="100%" stopColor={corCorpo} stopOpacity={0.05} />
          </linearGradient>
          <linearGradient id="oca-baia" gradientUnits="userSpaceOnUse" x1={CS.faixa.x} y1={0} x2={CS.faixa.x + CS.faixa.w} y2={0}>
            <stop offset="0%" stopColor={corCorpo} stopOpacity={0.26} />
            <stop offset="22%" stopColor={corCorpo} stopOpacity={0.44} />
            <stop offset="78%" stopColor={corCorpo} stopOpacity={0.44} />
            <stop offset="100%" stopColor={corCorpo} stopOpacity={0.26} />
          </linearGradient>
        </defs>
        <g opacity={fade} transform={`translate(${imp.shakeX},${imp.shakeY})`}>
          {degraus.map((d, k) =>
            d.t <= 0.01 ? null : (
              <g key={`deg${k}`} opacity={d.t}>
                <rect
                  x={pose.cx - (degrauW * (1 - k * 0.06)) / 2}
                  y={d.topo}
                  width={degrauW * (1 - k * 0.06)}
                  height={d.alt}
                  rx={3}
                  fill={corCorpo}
                  opacity={d.pisado ? 0.5 : 0.26}
                />
                <rect
                  x={pose.cx - (degrauW * (1 - k * 0.06)) / 2}
                  y={d.topo}
                  width={degrauW * (1 - k * 0.06)}
                  height={d.alt}
                  rx={3}
                  fill="none"
                  stroke={corCorpo}
                  strokeWidth={2.4}
                  opacity={0.95}
                  filter={d.pisado ? gl : undefined}
                />
              </g>
            ),
          )}

          <g transform={transfPose}>
            <rect
              x={CS.carc.x} y={CS.carc.y} width={CS.carc.w} height={CS.carc.h} rx={CS.carc.ch}
              fill={corCorpo} opacity={opLastro}
            />
          </g>
          <g transform={transfPose} opacity={opDesenho}>
            {tCortina > 0.005 && tCortina < 0.999 ? (
              <>
                <rect
                  x={CS.carc.x} y={yFrente} width={CS.carc.w} height={Math.max(0, CS.trilho.y - yFrente)}
                  fill="url(#oca-cortina)"
                />
                <line
                  x1={CS.carc.x} x2={CS.carc.x + CS.carc.w} y1={yFrente} y2={yFrente}
                  stroke={corCorpo} strokeWidth={2.2} opacity={0.9} filter={gl}
                />
              </>
            ) : null}
            {baias.map((b, i) =>
              acende[i]! <= 0.02 ? null : (
                <rect
                  key={`mat${i}`}
                  x={b.x} y={b.y} width={b.w} height={b.h} rx={3}
                  fill="url(#oca-baia)"
                  opacity={c01(acende[i]! * 1.4)}
                />
              ),
            )}
          </g>

          <Chassi
            pose={pose}
            estados={estados}
            acende={acende}
            glifos={glifos}
            nasce={1}
            paredes={1}
            trilhoOn={1}
            busOn={busOn}
            pulsos={pulsos}
            pulse={imp.pulse}
            respiroOn
            op={opDesenho}
            telaPx={sw}
            glowId="ocaGlow"
          />
        </g>
      </svg>

      {flash * 0.4 + travaFlash * 0.28 > 0.004 ? (
        <div
          style={{
            position: "absolute",
            left: scrimX, top: scrimY, width: scrimW, height: scrimH,
            background: `radial-gradient(54% 40% at 55% ${((bottom - scrimY) / scrimH) * 100}%, ${corCorpo}, transparent 70%)`,
            opacity: (flash * 0.4 + travaFlash * 0.28) * fade,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      ) : null}

      <div style={{ position: "absolute", left: pose.cx, top: pose.cy, width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={fTrava} colors={[corCorpo, corBus]} count={6} spread={34} />
      </div>
    </AbsoluteFill>
  );
};

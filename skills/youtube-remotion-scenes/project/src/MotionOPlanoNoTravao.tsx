import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, Ricochet, SNAP, SUCK, clamp, useImpact } from "./fx";
import {
  BarraDeEspera, Berco, ILHA, NUCLEO_D, Nucleo, POSE, Peca, PlanoDefs, Travao, descidaNucleo,
} from "./planoTravado";

export const oPlanoNoTravaoSchema = z.object({

  durF: z.number().default(70),

  impactFrame: z.number().default(51),

  estado: z.enum(["travado", "liberado"]).default("travado"),

  fase: z.string().default("chega"),
  transparent: z.boolean().default(true),

  scrimOp: z.number().default(0.88),

  fadeOutF: z.number().default(6),

  entradaF: z.number().default(4),

  batida1F: z.number().default(12),
  batida2F: z.number().default(24),

  barraIniF: z.number().default(32),

  sugaF: z.number().default(26),

  barraFechaF: z.number().default(41),

  disparoF: z.number().default(48),

  saidaF: z.number().default(55),

  ilhaX: z.number().default(ILHA.x),
  ilhaY: z.number().default(ILHA.y),
  ilhaW: z.number().default(ILHA.w),
  ilhaH: z.number().default(ILHA.h),

  rotulo: z.string().default(""),
});
export type OPlanoNoTravaoProps = z.infer<typeof oPlanoNoTravaoSchema>;
export const oPlanoNoTravaoDefaults: OPlanoNoTravaoProps = oPlanoNoTravaoSchema.parse({});

const investida = (frame: number, f0: number, subida: number, volta: number) =>
  interpolate(frame, [f0 - subida, f0, f0 + volta], [0, 1, 0], { ...clamp, easing: SUCK });

export const MotionOPlanoNoTravao: React.FC<OPlanoNoTravaoProps> = ({
  durF, impactFrame, estado, transparent, scrimOp, fadeOutF, entradaF,
  batida1F, batida2F, barraIniF, sugaF, barraFechaF, disparoF, saidaF,
  ilhaX, ilhaY, ilhaW, ilhaH, rotulo,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const liberado = estado === "liberado";
  const imp = useImpact(frame, fps, impactFrame, {
    shake: 2, flashDur: liberado ? 9 : 8, pulse: 0.1,
  });

  const fade = interpolate(frame, [durF - fadeOutF - 1, durF - 1], [1, 0], clamp);

  const bercoP = interpolate(frame, [0, liberado ? 2 : entradaF], [0, 1], clamp);
  const drawP = liberado ? 1 : interpolate(frame, [1, entradaF + 9], [0, 1], clamp);
  const acende = interpolate(frame, [0, liberado ? 4 : entradaF + 2], [0, 1], clamp);
  const op = acende * fade;

  const i1 = liberado ? 0 : investida(frame, batida1F, 4, 4);
  const i2 = liberado ? 0 : investida(frame, batida2F, 4, 4);
  const i3 = liberado ? 0 : investida(frame, impactFrame, 4, 6);
  const dxTravado = POSE.avanco * Math.max(i1, i2) + POSE.avancoFinal * i3;

  const rampa = (f0: number) =>
    frame >= f0 && frame < f0 + 4 ? (frame - f0) / 3 : 0;
  const bate = liberado ? 0 : Math.max(rampa(batida1F), rampa(batida2F), rampa(impactFrame));

  const nucP = interpolate(frame, [impactFrame - 10, impactFrame], [0, 1], clamp);
  const nucOver = interpolate(frame, [impactFrame - 2, impactFrame, impactFrame + 9],
    [0.96, 1.04, 1], { ...clamp, easing: SNAP });
  const nucBlur = interpolate(frame, [impactFrame - 10, impactFrame - 2, impactFrame],
    [9, 5, 0], clamp);
  const encolhe = interpolate(frame, [saidaF, saidaF + 6], [1, 0.94], clamp);

  const suga = liberado ? interpolate(frame, [sugaF, barraFechaF], [0, 1], clamp) : 0;

  const rastro = liberado ? interpolate(frame, [disparoF, disparoF + 7], [0, 1], clamp) : 0;

  const barraT = liberado
    ? interpolate(frame, [barraFechaF, barraFechaF + 3], [POSE.encheAte, 1], clamp)
    : interpolate(frame, [barraIniF, impactFrame], [0, POSE.encheAte], { ...clamp, easing: SUCK });
  const barraFlash = liberado
    ? interpolate(frame, [barraFechaF + 2, barraFechaF + 9], [1, 0], clamp)
    : 0;

  const corPico = liberado ? KIN.cyan : KIN.red;
  const flashOp = imp.flash * ((liberado ? 0.42 : 0.35) / 0.42) * fade;
  const picoX = liberado ? POSE.nucleoX : POSE.travaoX + POSE.travaoGap / 2;
  const picoY = liberado ? POSE.nucleoY : POSE.eixoY;
  const shakeOn = frame >= impactFrame && frame < impactFrame + 6;
  const sx = shakeOn ? imp.shakeX : 0;
  const sy = shakeOn ? imp.shakeY : 0;
  const pulso = 1 + Math.max(0, imp.pulse);

  const CLIP = `pt-clip-${estado}`;
  const FL = `pt-flash-${estado}`;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <clipPath id={CLIP}>
            <rect x={ilhaX} y={ilhaY} width={ilhaW} height={ilhaH} rx={6} />
          </clipPath>
          <filter id="pt-mb" x="-60%" y="-80%" width="220%" height="260%">
            <feGaussianBlur stdDeviation={`0 ${nucBlur.toFixed(2)}`} />
          </filter>
          <radialGradient id={FL} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={corPico} stopOpacity={0.9} />
            <stop offset="100%" stopColor={corPico} stopOpacity={0} />
          </radialGradient>
        </defs>
        <PlanoDefs />

        <g clipPath={`url(#${CLIP})`}>
          <g transform={`translate(${sx} ${sy})`}>
            <Berco x={ilhaX} y={ilhaY} w={ilhaW} h={ilhaH} p={bercoP} op={scrimOp * fade} />
          </g>
          <g transform={`translate(${ilhaX + sx} ${ilhaY + sy})`}>
            {liberado && nucP > 0.001 ? (
              <g filter={nucBlur > 0.4 ? "url(#pt-mb)" : undefined}>
                <Nucleo
                  x={POSE.nucleoX}
                  y={descidaNucleo(nucP)}
                  d={NUCLEO_D}
                  estado="respira"
                  p={1}
                  escala={nucOver * encolhe * pulso}
                  aneis={2 * suga}
                  op={op}
                />
              </g>
            ) : null}

            <Travao estado={estado} p={drawP} bate={bate} suga={suga} op={op} />
            <Peca
              estado={estado}
              p={drawP}
              dx={liberado ? POSE.avancoFinal : dxTravado}
              escala={liberado ? 1 : 1 + 0.06 * i3}
              rastro={rastro}
              tiro={260}
              op={op}
            />
            <BarraDeEspera estado={estado} p={drawP} t={barraT} flash={barraFlash} op={op} />

            {flashOp > 0.01 ? (
              <rect
                x={picoX - 150} y={picoY - 150} width={300} height={300}
                fill={`url(#${FL})`} opacity={flashOp}
                style={{ mixBlendMode: "screen" }}
              />
            ) : null}
          </g>
        </g>
      </svg>

      <div
        style={{
          position: "absolute", left: ilhaX, top: ilhaY, width: ilhaW, height: ilhaH,
          overflow: "hidden", opacity: fade, pointerEvents: "none",
        }}
      >
        <div style={{ position: "absolute", left: picoX + sx, top: picoY + sy, width: 0, height: 0 }}>
          <Ricochet
            frame={frame} fps={fps} impactFrame={impactFrame}
            colors={liberado ? [KIN.cyan, KIN.gold] : [KIN.red, KIN.gold]}
            count={8} spread={46}
          />
        </div>
      </div>

      {rotulo ? (
        <div
          style={{
            position: "absolute", left: ilhaX + 20, top: ilhaY + ilhaH - 52,
            fontFamily: "Inter, sans-serif", fontWeight: 800, fontSize: 30, letterSpacing: 0.6,
            color: KIN.gold, opacity: op, textShadow: "0 2px 16px rgba(0,0,0,0.92)",
          }}
        >
          {rotulo}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, Ricochet, useImpact } from "./fx";
import {
  FaseVidro,
  MascaraApaga,
  Materia,
  N_BOLHAS,
  N_LINGOTES,
  POSES,
  SCRIM_ILHA,
  T,
  T0_FASE,
  VIDRO,
  Vidro,
  VidroDefs,
  X0,
  Y0,
  fisicaEm,
  swDaPose,
  transf,
} from "./vidroUnico";

export const fofocaEValorNoMesmoVidroSchema = z.object({

  durF: z.number().default(41),

  fase: z.enum(["fofoca", "valor", "fusao"]).default("fofoca"),

  impactFrame: z.number().default(12),

  picoFrame: z.number().default(25),

  picoShake: z.number().default(2),

  picoPulse: z.number().default(0),

  flashOp: z.number().default(0.45),
  transparent: z.boolean().default(true),

  fadeOutF: z.number().default(0),

  scrimOp: z.number().default(SCRIM_ILHA.op),

  zonaX: z.number().default(180),
  zonaY: z.number().default(30),
  zonaW: z.number().default(280),
  zonaH: z.number().default(350),

  nBolhas: z.number().default(N_BOLHAS),
  nLingotes: z.number().default(N_LINGOTES),

  ricoCount: z.number().default(0),
  ricoSpread: z.number().default(60),
});

export type FofocaEValorNoMesmoVidroProps = z.infer<typeof fofocaEValorNoMesmoVidroSchema>;
export const fofocaEValorNoMesmoVidroDefaults: FofocaEValorNoMesmoVidroProps =
  fofocaEValorNoMesmoVidroSchema.parse({});

const CX = POSES.ilha.dx + (X0 + VIDRO.w / 2) * POSES.ilha.k;
const CY = POSES.ilha.dy + (Y0 + VIDRO.h / 2) * POSES.ilha.k;

export const MotionFofocaEValorNoMesmoVidro: React.FC<FofocaEValorNoMesmoVidroProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fase = p.fase as FaseVidro;
  const F = frame + T0_FASE[fase];
  const fis = fisicaEm(F, fps);
  const sw = swDaPose("ilha");

  const imp = useImpact(frame, fps, p.picoFrame, { shake: p.picoShake, pulse: p.picoPulse });

  const flashPico = useImpact(frame, fps, p.picoFrame - 3, { shake: 0, pulse: 0 }).flash;

  const shakeY = Math.min(0, imp.shakeY);

  const espera = Math.min(1, Math.max(0, (F - T.trava) / (T.leveCai - T.trava)));
  const respiro = 1 + 0.012 * Math.sin(Math.pow(espera, 0.7) * Math.PI) ** 2;
  const escala = (0.6 + 0.4 * fis.nasce) * (1 + imp.pulse) * respiro;
  const ancoraY = (VIDRO.h / 2) * (1 - escala);

  const funde = interpolate(F, [T.vortice + 4, T.vorticeFim], [0, 1], clamp);

  const veios = interpolate(F, [T.vortice + 5, T.vorticeFim], [0, 1], clamp);

  const borrao = Math.abs(fis.giro - fisicaEm(F - 1, fps).giro) * 0.05;

  const fade =
    p.fadeOutF > 0
      ? interpolate(frame, [p.durF - p.fadeOutF, p.durF - 1], [1, 0], { ...clamp })
      : 1;

  if (fade <= 0.002) return <AbsoluteFill />;

  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <VidroDefs id="fv" />
        <MascaraApaga id="fv" t={fis.apaga} pose="ilha" />
        <defs>
          <clipPath id="fv-zona">
            <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
          </clipPath>
        </defs>

        <g clipPath="url(#fv-zona)">
          <g mask="url(#fv-apaga)" opacity={fade}>
            <g transform={`translate(${imp.shakeX.toFixed(2)} ${shakeY.toFixed(2)})`}>
              <g transform={`${transf("ilha")} translate(0 ${ancoraY.toFixed(2)})`}>
                <Vidro
                  p={fis.nasce}
                  fase={fase}
                  nivel={fis.nivel}
                  fecha={fis.fecha}
                  veios={veios}
                  fundo={p.scrimOp}
                  pulso={1 + imp.pulse}
                  sw={sw}
                  glow="url(#fv-glow)"
                  id="fv-corpo"
                />
                <Materia
                  tipo="densa"
                  p={fis.pDensa}
                  nivel={fis.nivel}
                  giro={fis.giro}
                  funde={funde}
                  borrao={borrao}
                  clip="url(#fv-dentro)"
                  n={p.nLingotes}
                  sw={sw}
                  glow="url(#fv-glow)"
                />
                <Materia
                  tipo="leve"
                  p={fis.pLeve}
                  nivel={fis.nivel}
                  giro={fis.giro}
                  funde={funde}
                  borrao={borrao}
                  clip="url(#fv-dentro)"
                  n={p.nBolhas}
                  sw={sw}
                  glow="url(#fv-glow)"
                />
              </g>
            </g>
          </g>
        </g>
      </svg>

      {flashPico > 0.004 && (
        <div
          style={{
            position: "absolute",
            left: p.zonaX,
            top: p.zonaY,
            width: p.zonaW,
            height: p.zonaH,
            overflow: "hidden",
            opacity: fade,
          }}
        >
          <Flash
            opacity={flashPico * p.flashOp}

            color={fase === "fofoca" ? KIN.paper : KIN.gold}
            at={`${(((CX - p.zonaX) / p.zonaW) * 100).toFixed(0)}% ${(((CY - p.zonaY) / p.zonaH) * 100).toFixed(0)}%`}
          />
        </div>
      )}

      {p.ricoCount > 0 && frame >= p.picoFrame && frame < p.picoFrame + 26 && (
        <div
          style={{
            position: "absolute",
            left: p.zonaX,
            top: p.zonaY,
            width: p.zonaW,
            height: p.zonaH,
            overflow: "hidden",
            opacity: fade,
          }}
        >
          <div style={{ position: "absolute", left: CX - p.zonaX, top: CY - p.zonaY, width: 2, height: 2 }}>
            <Ricochet
              frame={frame}
              fps={fps}
              impactFrame={p.picoFrame}
              colors={[KIN.gold, KIN.red]}
              count={p.ricoCount}
              spread={p.ricoSpread}
            />
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

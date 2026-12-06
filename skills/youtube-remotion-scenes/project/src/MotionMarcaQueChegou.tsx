import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, SNAP, useImpact } from "./fx";
import { AGENDA, COR, Marca, Palco, Soleira } from "./agendaJanela";
import { Glifo } from "./glifosV2";

export const motionMarcaQueChegouSchema = z.object({
  durF: z.number().default(168),

  impactFrame: z.number().default(12),

  tique1F: z.number().default(19),

  sil1F: z.number().default(56),

  tique2F: z.number().default(71),

  sil2F: z.number().default(85),

  sil3F: z.number().default(119),

  tremorF: z.number().default(138),

  picoF: z.number().default(157),
  transparent: z.boolean().default(true),
  x: z.number().default(0),
  y: z.number().default(0),
  w: z.number().default(500),
  h: z.number().default(230),
  scrimOp: z.number().default(0.88),
  fadeInF: z.number().default(5),
  fadeOutF: z.number().default(8),

  soleiraY: z.number().default(150),

  larguraFrac: z.number().default(0.836),

  marcaX1: z.number().default(185),
  marcaX2: z.number().default(265),
  marcaX3: z.number().default(350),
  marcaX4: z.number().default(430),

  maoHomeX: z.number().default(95),
});
export const motionMarcaQueChegouDefaults = motionMarcaQueChegouSchema.parse({});
export type MarcaQueChegouProps = z.infer<typeof motionMarcaQueChegouSchema>;

const VIAJA = Easing.bezier(0.45, 0, 0.32, 1);

const MAO: React.FC<{ op?: number; sw?: number }> = ({ op = 1, sw = 3 }) => (
  <g fill="none" stroke={COR.corpo} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" opacity={op}>
    <path d="M 0 0 V -14" />
    <path d="M -6 -14 Q -14 -14 -14 -21 V -30 Q -14 -37 -7 -37 H 3 Q 10 -37 10 -30 V -21 Q 10 -14 4 -14 Z" />
    <path d="M 10 -32 q 7 1 6.5 5" />
    <path d="M 10 -26 q 7 1 6.5 5" />
    <path d="M 10 -20 q 6 1 5.5 4" />
    <path d="M -14 -28 q -7 3 -5.5 9" />
    <path d="M -8 -35 q -4 -8 -12 -12" />
  </g>
);

export const MotionMarcaQueChegou: React.FC<MarcaQueChegouProps> = ({
  durF,
  impactFrame,
  tique1F,
  sil1F,
  tique2F,
  sil2F,
  sil3F,
  tremorF,
  picoF,
  x,
  y,
  w,
  h,
  scrimOp,
  fadeInF,
  fadeOutF,
  soleiraY,
  larguraFrac,
  marcaX1,
  marcaX2,
  marcaX3,
  marcaX4,
  maoHomeX,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = fadeInF > 0 ? interpolate(frame, [0, fadeInF], [0, 1], clamp) : 1;
  const fadeOut =
    fadeOutF > 0 ? interpolate(frame, [durF - fadeOutF - 2, durF - 2], [1, 0], clamp) : 1;
  const fade = fadeIn * fadeOut;

  const imp = useImpact(frame, fps, impactFrame, { shake: 2, pulse: 0.18, flashDur: 8 });

  const imp2 = useImpact(frame, fps, tique2F, { shake: 0, pulse: 0.12 });

  const marcasX = [marcaX1, marcaX2, marcaX3, marcaX4];
  const marcaY = soleiraY - 38;
  const alturaSil = 26;

  const pSoleira = interpolate(
    frame,
    [0, 3, 4, 7, 8, 12],
    [0, 0.34, 0.34, 0.67, 0.67, 1],
    { ...clamp, easing: Easing.out(Easing.quad) },
  );

  const KF = [4, 12, 30, 40, 60, 70, 78, 88, 96, tremorF, durF];
  const KX = [
    marcaX1, marcaX1, marcaX1, maoHomeX, maoHomeX, marcaX2, marcaX2, maoHomeX, maoHomeX,
    (marcaX3 + marcaX4) / 2, (marcaX3 + marcaX4) / 2,
  ];
  const KY = [44, 96, 96, 74, 74, 96, 96, 74, 74, 80, 80];
  const maoX = (f: number) => interpolate(f, KF, KX, { ...clamp, easing: VIAJA });
  const maoY = (f: number) => interpolate(f, KF, KY, { ...clamp, easing: VIAJA });

  const amp = interpolate(frame, [tremorF, picoF], [0, 3], clamp);
  const tremX = amp * Math.sin((frame / fps) * 2 * Math.PI * 6);
  const tremY = amp * 0.5 * Math.cos((frame / fps) * 2 * Math.PI * 6);

  const hx = maoX(frame) + tremX;
  const hy = maoY(frame) + tremY;
  const vel = Math.hypot(maoX(frame) - maoX(frame - 1), maoY(frame) - maoY(frame - 1));
  const maoOp = interpolate(frame, [4, 10], [0, 1], clamp);

  const rastro: string[] = [];
  for (let f = impactFrame; f <= frame; f += 3) rastro.push(`${maoX(f).toFixed(1)},${maoY(f).toFixed(1)}`);
  if (rastro.length) rastro.push(`${maoX(frame).toFixed(1)},${maoY(frame).toFixed(1)}`);

  const sils = [
    { f0: sil1F, dur: 10, alvo: marcaX2 },
    { f0: sil2F, dur: 12, alvo: marcaX3 },
    { f0: sil3F, dur: 12, alvo: marcaX4 },
  ];

  const nasceF = [6, sil1F + sils[0].dur, sil2F + sils[1].dur, sil3F + sils[2].dur];

  const pulsoFinal = interpolate(
    spring({ frame: frame - (picoF - 5), fps, config: { damping: 10, mass: 0.5, stiffness: 190 } }),
    [0, 0.45, 1],
    [0, 1, 0],
    clamp,
  );

  return (
    <AbsoluteFill>
      <Palco
        x={x}
        y={y}
        w={w}
        h={h}
        scrimOp={scrimOp * Math.pow(fade, 2.2)}
        fadeBorda={AGENDA.scrimFade}
      >
        <g opacity={fade} transform={`translate(${imp.shakeX.toFixed(3)} ${imp.shakeY.toFixed(3)})`}>
          <Soleira p={pSoleira} larguraFrac={larguraFrac} y={soleiraY} stroke={AGENDA.stroke} />

          {rastro.length > 1 && (
            <polyline
              points={rastro.join(" ")}
              fill="none"
              stroke={COR.corpo}
              strokeWidth={1.2}
              strokeLinejoin="round"
              strokeLinecap="round"
              opacity={0.35}
            />
          )}

          {sils.map((s, i) => {
            const p = interpolate(frame, [s.f0, s.f0 + s.dur], [0, 1], { ...clamp, easing: VIAJA });
            const morre = interpolate(frame, [s.f0 + s.dur, s.f0 + s.dur + 6], [1, 0], clamp);
            if (p <= 0 || morre <= 0.01) return null;
            const sx = interpolate(p, [0, 1], [AGENDA.x + 14, s.alvo]);
            const nasce = interpolate(frame, [s.f0, s.f0 + 4], [0, 1], { ...clamp, easing: SNAP });
            const esc = interpolate(morre, [0, 1], [0.12, 1]) * interpolate(nasce, [0, 1], [0.6, 1]);
            const v = (s.alvo - (AGENDA.x + 14)) / s.dur;
            return (
              <g key={i} opacity={Math.min(nasce, morre)}>
                {p < 1 &&
                  [1, 2].map((k) => (
                    <Glifo
                      key={k}
                      nome="silhueta"
                      cor={COR.corpo}
                      tam={alturaSil * esc}
                      x={sx - v * k * 0.55}
                      y={soleiraY - alturaSil / 2 - 1}
                      peso={2}
                      opacidade={0.16 / k}
                    />
                  ))}
                <Glifo
                  nome="silhueta"
                  cor={COR.corpo}
                  tam={alturaSil * esc}
                  x={sx}
                  y={soleiraY - alturaSil / 2 - 1}
                  peso={2}
                  opacidade={0.92}
                />
              </g>
            );
          })}

          {marcasX.map((mx, i) => {
            const t = interpolate(frame, [nasceF[i], nasceF[i] + 6], [0, 1], { ...clamp, easing: SNAP });
            if (t <= 0.01) return null;
            const marcada = i === 0 ? frame >= tique1F : i === 1 ? frame >= tique2F : false;
            const tique =
              i === 0
                ? interpolate(frame, [tique1F - 3, tique1F], [0, 1], clamp)
                : i === 1
                  ? interpolate(frame, [tique2F - 3, tique2F], [0, 1], clamp)
                  : 0;
            const brilho =
              i === 0 ? imp.pulse * 4 : i === 1 ? imp2.pulse * 5 : i >= 2 ? pulsoFinal * 3 : 0;
            const puxa = i === 0 ? imp.pulse : i === 1 ? imp2.pulse : i >= 2 ? pulsoFinal * 0.12 : 0;

            const opMarca = marcada ? 1 : 1.6;
            return (
              <g key={i} transform={`translate(${mx} ${marcaY}) scale(${1 + puxa}) translate(${-mx} ${-marcaY})`}>
                <Marca
                  x={mx}
                  y={marcaY}
                  estado={marcada ? "marcada" : "vazia"}
                  t={t}
                  tique={tique}
                  brilho={brilho}
                  opacity={opMarca}
                />
              </g>
            );
          })}

          {maoOp > 0.01 && (
            <>
              {vel > 2.5 &&
                [1, 2].map((k) => (
                  <g key={k} transform={`translate(${maoX(frame - k * 0.55)} ${maoY(frame - k * 0.55)})`}>
                    <MAO op={maoOp * Math.min(0.12, vel / 160) * (1 / k)} sw={2} />
                  </g>
                ))}
              <g transform={`translate(${hx} ${hy})`}>
                <MAO op={maoOp} sw={3} />
              </g>
            </>
          )}
        </g>
      </Palco>

      {imp.flash > 0.005 && (
        <div
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: w,
            height: h,
            background: `radial-gradient(38% 46% at ${((marcaX1 / w) * 100).toFixed(1)}% ${((marcaY / h) * 100).toFixed(1)}%, ${KIN.gold}, transparent 68%)`,
            opacity: imp.flash * 0.55 * fade,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

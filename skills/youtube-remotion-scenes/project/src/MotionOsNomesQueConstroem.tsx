import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, PISO, SNAP, SUCK, useImpact } from "./fx";
import { Avatar, Rotulo, nasce } from "./avatarHumanoXIa";

export const osNomesQueConstroemSchema = z.object({
  durF: z.number().int().default(444),

  impactFrame: z.number().int().default(12),

  picoFrame: z.number().int().default(415),
  transparent: z.boolean().default(true),
  fadeInF: z.number().int().default(5),
  fadeOutF: z.number().int().default(12),

  linhas: z.number().int().default(12),
  linhaY0: z.number().default(312),
  linhaY1: z.number().default(938),
  avatarCx: z.number().default(146),
  tam: z.number().default(44),
  nasceF: z.number().int().default(10),
  staggerF: z.number().int().default(2),
  subida: z.number().default(46),

  pilulaX0: z.number().default(122),
  pilulaX1: z.number().default(394),
  pilulaH: z.number().default(40),
  pilulaRx: z.number().default(14),

  textoDx: z.number().default(52),
  pilulaOp: z.number().default(0.94),
  corpo: z.number().default(PISO),
  snapF: z.number().int().default(3),

  nomes: z.array(z.string()).default(["", "", "", "", "", "", "", ""]),
  nomeF: z.array(z.number()).default([113, 134, 161, 193, 232, 264, 365, 386]),
  nomeLinha: z.array(z.number()).default([0, 1, 2, 3, 4, 5, 10, 11]),

  empresaLinha: z.array(z.number()).default([10, 11]),

  anonimaLinha: z.array(z.number()).default([6, 7, 8, 9]),
  anonimaF: z.number().int().default(302),
  anonimaW: z.number().default(124),

  fileteDy: z.number().default(27),
  fileteX1: z.number().default(400),
  fileteSw: z.number().default(3),
  fileteCresceF: z.number().int().default(10),
  pulsoF: z.number().int().default(9),

  haloR: z.number().default(7),
  haloBlur: z.number().default(8),
  haloOp: z.number().default(0.9),
});
export type OsNomesQueConstroemProps = z.infer<typeof osNomesQueConstroemSchema>;
export const osNomesQueConstroemDefaults: OsNomesQueConstroemProps =
  osNomesQueConstroemSchema.parse({});

export const MotionOsNomesQueConstroem: React.FC<OsNomesQueConstroemProps> = ({
  durF, impactFrame, picoFrame, fadeInF, fadeOutF,
  linhas, linhaY0, linhaY1, avatarCx, tam, nasceF, staggerF, subida,
  pilulaX0, pilulaX1, pilulaH, pilulaRx, textoDx, pilulaOp, corpo, snapF,
  nomes, nomeF, nomeLinha, empresaLinha, anonimaLinha, anonimaF, anonimaW,
  fileteDy, fileteX1, fileteSw, fileteCresceF, pulsoF,
  haloR, haloBlur, haloOp,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, fadeInF], [0, 1], { ...clamp, easing: SUCK });
  const fadeOut = Math.pow(interpolate(frame, [durF - fadeOutF, durF - 2], [1, 0], clamp), 2.2);
  const fade = fadeIn * fadeOut;

  const ign = useImpact(frame, fps, impactFrame, { shake: 0, pulse: 0.1 });
  const pico = useImpact(frame, fps, picoFrame, { shake: 2, flashDur: 6, pulse: 0.12 });

  const dq = frame - picoFrame;
  const rico = dq > 0 ? Math.sin(dq * 0.62) * Math.exp(-dq / 9) * 3.4 : 0;

  const passo = linhas > 1 ? (linhaY1 - linhaY0) / (linhas - 1) : 0;
  const linhaY = (i: number) => linhaY0 + i * passo;
  const xa = avatarCx + tam / 2 + 4;
  const textoX = pilulaX0 + textoDx;

  const nomeDaLinha = (i: number) => nomeLinha.findIndex((l) => l === i);

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="onq-halo" x="-16%" y="-8%" width="132%" height="116%">
            <feMorphology in="SourceAlpha" operator="dilate" radius={Math.max(0.01, haloR)} result="hd" />
            <feGaussianBlur in="hd" stdDeviation={Math.max(0.01, haloBlur)} result="hb" />
            <feFlood floodColor={KIN.bg} floodOpacity={Math.max(0, Math.min(1, haloOp))} result="hf" />
            <feComposite in="hf" in2="hb" operator="in" result="halo" />
            <feMerge>
              <feMergeNode in="halo" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="onq-fagulha">
            <stop offset="0%" stopColor={KIN.cyan} stopOpacity={0.95} />
            <stop offset="100%" stopColor={KIN.cyan} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="onq-flash-nome">
            <stop offset="0%" stopColor={KIN.gold} stopOpacity={0.9} />
            <stop offset="100%" stopColor={KIN.gold} stopOpacity={0} />
          </radialGradient>
        </defs>

        <g opacity={fade} transform={`translate(${pico.shakeX} ${pico.shakeY + rico})`}>
          <g filter="url(#onq-halo)">
            {Array.from({ length: linhas }, (_, i) => {

              const t = nasce(frame, (linhas - 1 - i) * staggerF, nasceF);
              if (t <= 0.004) return null;
              const dy = interpolate(t, [0, 1], [subida, 0], { ...clamp, easing: SUCK });
              const y = linhaY(i);

              const fIgn = impactFrame + (linhas - 1 - i) * staggerF;

              const ig = interpolate(frame, [fIgn - 5, fIgn, fIgn + 6], [0, 1, 0], clamp);
              const ext = interpolate(frame, [fIgn - 4, fIgn + fileteCresceF - 4], [0, 1], { ...clamp, easing: SUCK });
              const fx = xa + (fileteX1 - xa) * ext;

              const u = interpolate(frame, [picoFrame, picoFrame + pulsoF], [0, 1], { ...clamp, easing: SUCK });
              const pOn = frame >= picoFrame && u < 1;
              const px = xa + (fileteX1 - xa) * u;

              const ni = nomeDaLinha(i);
              const temNome = ni >= 0 && !!nomes[ni];
              const fNome = ni >= 0 ? nomeF[ni] ?? 0 : 0;
              const sn = temNome
                ? interpolate(frame, [fNome, fNome + snapF], [0, 1], { ...clamp, easing: SNAP })
                : 0;
              const flashNome = temNome
                ? interpolate(frame, [fNome, fNome + 1, fNome + 7], [0, 1, 0], clamp)
                : 0;
              const empresa = empresaLinha.includes(i);
              const morf = empresa && temNome
                ? interpolate(frame, [fNome, fNome + 7], [0, 1], { ...clamp, easing: SNAP })
                : 0;
              const anon = anonimaLinha.includes(i)
                ? interpolate(frame, [anonimaF, anonimaF + 5], [0, 1], { ...clamp, easing: SNAP })
                : 0;

              const resp = frame / 44 + i * 0.17;
              const op = Math.min(1, t * 1.2);
              const pulso = 1 + (frame >= picoFrame ? pico.pulse : ign.pulse) * 0.6;
              const cTam = tam * 0.55;

              return (
                <g key={i} transform={`translate(0 ${dy})`}>
                  {ext > 0.01 && (
                    <>
                      <line
                        x1={xa} y1={y + fileteDy} x2={fx} y2={y + fileteDy}
                        stroke={KIN.cyan} strokeWidth={fileteSw} strokeLinecap="round"
                        opacity={0.62 + 0.22 * ig}
                      />
                      <circle cx={fx} cy={y + fileteDy} r={fileteSw * 1.35} fill={KIN.cyan} opacity={0.55 + 0.45 * ig} />
                    </>
                  )}
                  {ig > 0.02 && (
                    <circle cx={xa} cy={y + fileteDy} r={9 + 10 * ig} fill="url(#onq-fagulha)" opacity={ig} />
                  )}
                  {pOn && (
                    <>
                      <line
                        x1={Math.max(xa, px - 44)} y1={y + fileteDy} x2={px} y2={y + fileteDy}
                        stroke={KIN.cyan} strokeWidth={fileteSw + 7} strokeLinecap="round"
                        opacity={interpolate(u, [0, 0.12, 0.8, 1], [0, 0.45, 0.45, 0], clamp)}
                      />
                      <line
                        x1={Math.max(xa, px - 32)} y1={y + fileteDy} x2={px} y2={y + fileteDy}
                        stroke={KIN.paper} strokeWidth={fileteSw + 3} strokeLinecap="round"
                        opacity={interpolate(u, [0, 0.12, 0.8, 1], [0, 1, 1, 0], clamp)}
                      />
                    </>
                  )}

                  {sn > 0.01 && (
                    <rect
                      x={pilulaX0} y={y - pilulaH / 2}
                      width={interpolate(sn, [0, 1], [tam + 16, pilulaX1 - pilulaX0], { ...clamp, easing: SNAP })}
                      height={pilulaH} rx={pilulaRx}
                      fill={KIN.bg} fillOpacity={pilulaOp * sn}
                      stroke={KIN.gold} strokeOpacity={0.4 * sn} strokeWidth={1.4}
                    />
                  )}

                  {flashNome > 0.02 && (
                    <circle cx={avatarCx} cy={y} r={tam * 0.9} fill="url(#onq-flash-nome)" opacity={flashNome * 0.75} />
                  )}

                  {morf < 0.99 && (
                    <Avatar
                      x={avatarCx} y={y} tam={tam * pulso} estado="acesa" dono="humano"
                      t={t} respiro={resp} op={op * (1 - morf)}
                    />
                  )}
                  {morf > 0.01 && (
                    <g opacity={1}>
                      <Avatar x={avatarCx} y={y - 9} tam={cTam * 0.92 * pulso} estado="acesa" dono="humano"
                        t={morf} respiro={resp + 0.4} op={op * morf * 0.8} />
                      <Avatar x={avatarCx - 12} y={y + 5} tam={cTam * pulso} estado="acesa" dono="humano"
                        t={morf} respiro={resp} op={op * morf} />
                      <Avatar x={avatarCx + 12} y={y + 5} tam={cTam * pulso} estado="acesa" dono="humano"
                        t={morf} respiro={resp + 0.2} op={op * morf} />
                    </g>
                  )}

                  {sn > 0.01 && (
                    <Rotulo
                      x={textoX} y={y + corpo * 0.36} texto={nomes[ni]} corpo={corpo}
                      ancora="start" cor={KIN.paper} op={sn} peso={600}
                    />
                  )}

                  {anon > 0.01 && (
                    <line
                      x1={textoX} y1={y} x2={textoX + anonimaW * anon} y2={y}
                      stroke={KIN.gold} strokeWidth={4} strokeLinecap="round"
                      opacity={0.85 * anon}
                    />
                  )}
                </g>
              );
            })}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, OUT, Ricochet, SNAP, SUCK, clamp, useImpact } from "./fx";
import {
  MostradorDefs,
  Mostrador24,
  REGUAS,
  glowMostrador,
  mioloR,
  pontoNoAnel,
} from "./mostradorDeTempo";
import { Moldura, Nucleo, TC, TerminalDefs, Varredura, glowUrl } from "./terminalCodex";

export const tresBancadasNoTurnoDe24hSchema = z.object({
  durF: z.number().default(322),

  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),
  fadeInF: z.number().default(5),

  fadeOutF: z.number().default(16),

  zonaX: z.number().default(1385),
  zonaY: z.number().default(200),
  zonaW: z.number().default(467),
  zonaH: z.number().default(440),

  cx: z.number().default(1618),
  cy: z.number().default(420),
  anelD: z.number().default(REGUAS.vinteQuatro.d),
  anelN: z.number().default(REGUAS.vinteQuatro.n),

  anelSw: z.number().default(2),

  fAnelFim: z.number().default(22),
  fNasce: z.number().default(10),

  faceOp: z.number().default(0.86),
  faceR: z.number().default(192),
  faceSolidoR: z.number().default(162),

  fPonteiro: z.number().default(64),
  voltaF: z.number().default(90),
  rastroGraus: z.number().default(44),

  bancadaAng: z.array(z.number()).default([0, 120, 240]),

  bancadaGrande: z.array(z.number()).default([1, 1, 0]),
  bancadaW: z.number().default(112),
  bancadaH: z.number().default(52),
  bancadaStaggerF: z.number().default(4),
  nucleoD: z.number().default(22),

  fCresce: z.number().default(105),
  crescePassoF: z.number().default(6),
  cresceFr: z.number().default(0.22),

  fTerceira: z.number().default(179),

  lajeW: z.number().default(132),
  lajeH: z.number().default(8),
  lajePasso: z.number().default(14),
  lajeBaseY: z.number().default(470),
  lajesMax: z.number().default(6),
  lajeVooF: z.number().default(12),

  fTrava: z.number().default(306),

  corAnel: z.string().default(KIN.gold),
  corNucleo: z.string().default(KIN.cyan),
  corLaje: z.string().default(KIN.gold),
  corAcende: z.string().default(KIN.cyan),
});

export type TresBancadasNoTurnoDe24hProps = z.infer<typeof tresBancadasNoTurnoDe24hSchema>;
export const tresBancadasNoTurnoDe24hDefaults: TresBancadasNoTurnoDe24hProps =
  tresBancadasNoTurnoDe24hSchema.parse({});

const bump = (f: number, at: number, dur: number) =>
  f < at || f > at + dur ? 0 : Math.sin(((f - at) / dur) * Math.PI);

const cl01 = (v: number) => Math.max(0, Math.min(1, v));

export const MotionTresBancadasNoTurnoDe24h: React.FC<TresBancadasNoTurnoDe24hProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fade = Math.min(
    interpolate(frame, [0, p.fadeInF], [0, 1], { ...clamp, easing: OUT }),
    interpolate(frame, [p.durF - p.fadeOutF - 1, p.durF - 1], [1, 0], clamp),
  );

  const imp = useImpact(frame, fps, p.impactFrame, { shake: 2.4, pulse: 0.09 });
  const impTrava = useImpact(frame, fps, p.fTrava, { shake: 3, pulse: 0.06 });
  const sx = imp.shakeX + impTrava.shakeX;
  const sy = imp.shakeY + impTrava.shakeY;
  const flashLocal = Math.max(imp.flash, impTrava.flash);

  const nasce = interpolate(frame, [0, p.fNasce], [0, 1], { ...clamp, easing: SUCK });
  const pAnel = interpolate(frame, [1, p.fAnelFim], [0, 1], { ...clamp, easing: OUT });

  const voltas = Math.max(0, (frame - p.fPonteiro) / p.voltaF);
  const volta = ((voltas * 360) % 360 + 360) % 360;

  const casas = p.bancadaAng.map((a) => pontoNoAnel(p.cx, p.cy, p.anelD, a));

  const trocas: { f: number; i: number }[] = [];
  for (let k = 0; k < 6; k++) {
    p.bancadaAng.forEach((a, i) => {
      const f = p.fPonteiro + p.voltaF * k + (p.voltaF * a) / 360;
      if (f <= p.durF) trocas.push({ f, i });
    });
  }
  trocas.sort((A, B) => A.f - B.f);

  const rodizio = cl01((frame - p.fPonteiro) / 8);
  const acesa = (i: number) => {
    const d = ((volta - p.bancadaAng[i]!) % 360 + 360) % 360;
    const viva = voltas <= 0 ? 1 : 0.4 + 0.6 * cl01((120 - d) / 20);
    return 0.85 * (1 - rodizio) + viva * rodizio;
  };

  const emVoo = trocas.slice(1, 1 + Math.round(p.lajesMax));
  const lajes = emVoo
    .map((t, k) => {
      const u = interpolate(frame, [t.f, t.f + p.lajeVooF], [0, 1], { ...clamp, easing: SUCK });
      if (u <= 0.002) return null;
      const de = casas[t.i]!;
      const alvoY = p.lajeBaseY - k * p.lajePasso;
      return {
        k,
        x: de.x + (p.cx - de.x) * u,
        y: de.y + (alvoY - de.y) * u,
        esc: 0.42 + 0.58 * u,
        op: Math.min(1, u * 5),
        borra: u > 0.04 && u < 0.86,
        pousa: bump(frame, t.f + p.lajeVooF, 7),
      };
    })
    .filter(Boolean) as {
    k: number; x: number; y: number; esc: number; op: number; borra: boolean; pousa: number;
  }[];

  const press = trocas
    .slice(1 + Math.round(p.lajesMax))
    .reduce((s, t) => s + bump(frame, t.f, 9) * 0.055, 0);

  const rMiolo = mioloR(p.anelD);

  if (fade <= 0.004) return null;

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0 }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
          <MostradorDefs />
          <TerminalDefs />
          <defs>
            <clipPath id="tb24-zona">
              <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
            </clipPath>
            <radialGradient id="tb24-face" gradientUnits="userSpaceOnUse"
                            cx={p.cx} cy={p.cy} r={p.faceR}>
              <stop offset="0%" stopColor="#07090E" stopOpacity={p.faceOp} />
              <stop offset={`${((p.faceSolidoR / p.faceR) * 100).toFixed(1)}%`}
                    stopColor="#07090E" stopOpacity={p.faceOp} />
              <stop offset={`${(((p.anelD / 2) / p.faceR) * 100).toFixed(1)}%`}
                    stopColor="#07090E" stopOpacity={p.faceOp * 0.93} />
              <stop offset={`${((((p.anelD / 2) + (p.faceR - p.anelD / 2) * 0.5) / p.faceR) * 100).toFixed(1)}%`}
                  stopColor="#07090E" stopOpacity={p.faceOp * 0.64} />
              <stop offset="100%" stopColor="#07090E" stopOpacity={0} />
            </radialGradient>
            <radialGradient id="tb24-flash" gradientUnits="objectBoundingBox">
              <stop offset="0%" stopColor="#FFE6B0" stopOpacity={0.9} />
              <stop offset="55%" stopColor={KIN.gold} stopOpacity={0.25} />
              <stop offset="100%" stopColor={KIN.gold} stopOpacity={0} />
            </radialGradient>
            <filter id="tb24-mb" x="-60%" y="-160%" width="220%" height="420%">
              <feGaussianBlur stdDeviation="1.1 5" />
            </filter>
            <filter id="tb24-soft" x="-80%" y="-160%" width="260%" height="420%">
              <feGaussianBlur stdDeviation="11" />
            </filter>
          </defs>

          <g clipPath="url(#tb24-zona)" opacity={fade}>
            <g transform={`translate(${sx.toFixed(2)} ${sy.toFixed(2)})`}>
              <g
                opacity={nasce}
                transform={`translate(${p.cx} ${p.cy}) scale(${(0.84 + 0.16 * nasce + imp.pulse * 0.25).toFixed(4)}) translate(${-p.cx} ${-p.cy})`}
              >
                <circle cx={p.cx} cy={p.cy} r={p.faceR} fill="url(#tb24-face)" />
                <g
                  transform={`translate(${p.cx} ${p.lajeBaseY}) scale(1 ${(1 - press).toFixed(4)}) translate(${-p.cx} ${-p.lajeBaseY})`}
                >
                  {lajes.map((l) => {

                    const meia = (p.lajeW * l.esc * (1 - 0.045 * l.k)) / 2;
                    const alt = p.lajeH * l.esc;
                    return (
                      <g key={`laje${l.k}`} opacity={l.op}
                         filter={l.borra ? "url(#tb24-mb)" : undefined}>
                        <rect x={l.x - meia} y={l.y - alt / 2} width={meia * 2} height={alt}
                              rx={2.5} fill="#1A1408" />
                        <rect x={l.x - meia} y={l.y - alt / 2} width={meia * 2} height={alt}
                              rx={2.5} fill="none" stroke={p.corLaje}
                              strokeWidth={1.8 + 1.6 * l.pousa}
                              strokeOpacity={0.55 + 0.45 * l.pousa} />
                        <rect x={l.x - meia + 5} y={l.y - alt / 2 + 2} width={meia * 2 - 10}
                              height={Math.max(1.6, alt - 4)} rx={1.4} fill={p.corLaje}
                              opacity={0.24 + 0.5 * l.pousa} />
                      </g>
                    );
                  })}
                </g>

                <Mostrador24
                  cx={p.cx}
                  cy={p.cy}
                  d={p.anelD}
                  n={p.anelN}
                  p={pAnel}
                  ponteiro={voltas}
                  acende={1}
                  rastro={p.rastroGraus}
                  pulso={impTrava.pulse * 0.4}
                  sw={p.anelSw}
                  cor={p.corAnel}
                  corPonteiro={p.corAnel}
                  glow={glowMostrador}
                />
              </g>

              {casas.map((c, i) => {
                const f0 = p.impactFrame - 4 + i * p.bancadaStaggerF;
                const ent = interpolate(frame, [f0, f0 + 4], [0, 1], { ...clamp, easing: SUCK });
                if (ent <= 0.004) return null;
                const grande = (p.bancadaGrande[i] ?? 0) > 0.5;

                const ordem = p.bancadaGrande.slice(0, i).filter((v) => v > 0.5).length;
                const fG = p.fCresce + ordem * p.crescePassoF;
                const cresce = grande
                  ? interpolate(frame, [fG - 6, fG], [1, 1 + p.cresceFr], { ...clamp, easing: SNAP })
                  : 1;
                const fBeat = grande ? fG : p.fTerceira;
                const pico = bump(frame, fBeat, 7);

                const flashCiano =
                  frame === fBeat ? 1 : frame === fBeat + 1 ? 0.45 : frame === fBeat + 2 ? 0.15 : 0;
                const fileira2 = grande
                  ? interpolate(frame, [fG - 4, fG + 2], [0, 1], { ...clamp, easing: OUT })
                  : 0;
                const a = acesa(i);
                const a01 = cl01((a - 0.4) / 0.6);
                const ativo = a > 0.72;
                const esc = (0.62 + 0.38 * ent) * cresce * (1 + imp.pulse * (i === 0 ? 1 : 0.6));
                const cicloVarr = ((frame * (1 + i * 0.18) + i * 21) % (46 + i * 9)) / (46 + i * 9);
                const marcas = [0, 1, 2, 3];
                const linha = (y: number, op: number) =>
                  marcas.map((m) => (
                    <rect key={`m${y}${m}`} x={-12 + m * 15} y={y} width={10} height={5} rx={1.6}
                          fill={p.corLaje} opacity={op} />
                  ));
                return (
                  <g key={`bc${i}`} opacity={Math.min(1, ent * 1.4)}
                     transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) scale(${esc.toFixed(4)})`}>
                    {a01 > 0.02 && (
                      <rect x={-p.bancadaW / 2 - 6} y={-p.bancadaH / 2 - 6}
                            width={p.bancadaW + 12} height={p.bancadaH + 12} rx={14}
                            fill={p.corAnel} opacity={0.13 * a01 + 0.18 * pico}
                            filter="url(#tb24-soft)" />
                    )}

                    <rect x={-p.bancadaW / 2} y={-p.bancadaH / 2} width={p.bancadaW}
                          height={p.bancadaH} rx={TC.moldura.r} fill={TC.moldura.fill}
                          opacity={Math.min(1, ent * 1.6)} />

                    <g opacity={0.4 + 0.6 * a01}>
                      <Moldura
                        x={0}
                        y={0}
                        w={p.bancadaW}
                        h={p.bancadaH}
                        estado={ativo ? "trabalha" : "parada"}
                        p={ent}
                        linhas={0}
                        sw={2.2}
                      />
                    </g>

                    <g opacity={0.45 + 0.55 * a01}>
                      <Nucleo x={-32} y={9} d={p.nucleoD} estado="trabalha" p={ent}
                              sw={1.7} escala={1 + 0.1 * pico} cor={p.corNucleo} />
                    </g>

                    {ativo && (
                      <Varredura x0={-p.bancadaW / 2 + 10} x1={p.bancadaW / 2 - 10}
                                 yDe={-p.bancadaH / 2 + 6} yPara={p.bancadaH / 2 - 6}
                                 t={cicloVarr} sw={2} op={0.85 * a01} />
                    )}

                    <g opacity={0.4 + 0.6 * a01}>
                      {linha(0, 0.9)}
                      {fileira2 > 0.02 && (
                        <g opacity={fileira2}>{linha(11, 0.9)}</g>
                      )}
                    </g>

                    {flashCiano > 0.02 && (
                      <rect x={-p.bancadaW / 2} y={-p.bancadaH / 2} width={p.bancadaW}
                            height={p.bancadaH} rx={4} fill="none" stroke={p.corAcende}
                            strokeWidth={2.6} strokeOpacity={0.95 * flashCiano} filter={glowUrl} />
                    )}
                  </g>
                );
              })}

              {flashLocal > 0.005 && (
                <circle cx={p.cx} cy={p.cy} r={rMiolo * 1.9} fill="url(#tb24-flash)"
                        opacity={flashLocal * 1.3} />
              )}
            </g>
          </g>
        </svg>

        <div
          style={{
            position: "absolute",
            left: p.zonaX,
            top: p.zonaY,
            width: p.zonaW,
            height: p.zonaH,
            overflow: "hidden",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: p.cx - p.zonaX - 1,
              top: p.cy - p.zonaY - 1,
              width: 2,
              height: 2,
              opacity:
                fade *
                (1 - interpolate(frame, [p.impactFrame + 3, p.impactFrame + 12], [0, 1], clamp)),
            }}
          >
            <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                      colors={[p.corAnel, p.corNucleo]} count={10} spread={70} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

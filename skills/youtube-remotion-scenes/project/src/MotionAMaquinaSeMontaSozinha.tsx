import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SUCK, Ricochet, useImpact } from "./fx";
import { Chao, LAJE, LajeDefs, MaquinaVps, lajeGeo, pousaNaLaje } from "./lajeVps";
import { Glifo } from "./glifosV2";
import { Tr } from "./kitEnxameLoja";
import type { FaseVps } from "./lajeVps";

const placaD = (x: number, y: number, w: number, h: number) => {
  const x0 = x - w / 2, y0 = y - h, r = h * 0.14;
  return `M${x0 + r} ${y0} H${x0 + w - r} Q${x0 + w} ${y0} ${x0 + w} ${y0 + r} V${y - r} ` +
    `Q${x0 + w} ${y} ${x0 + w - r} ${y} H${x0 + r} Q${x0} ${y} ${x0} ${y - r} V${y0 + r} ` +
    `Q${x0} ${y0} ${x0 + r} ${y0} Z`;
};

export const aMaquinaSeMontaSozinhaSchema = z.object({
  durF: z.number().default(132),
  transparent: z.boolean().default(true),

  impactFrame: z.number().default(98),
  fadeInF: z.number().default(3),
  fadeOutF: z.number().default(6),

  zonaX: z.number().default(150),
  zonaY: z.number().default(200),
  zonaW: z.number().default(1300),
  zonaH: z.number().default(360),

  barraX: z.number().default(230),
  barraY: z.number().default(498),
  barraW: z.number().default(1100),
  barraH: z.number().default(46),
  barraSw: z.number().default(2.5),
  barraOp: z.number().default(0.94),
  barraEntraDurF: z.number().default(6),
  barraDeslocaX: z.number().default(460),

  dentes: z.number().default(5),
  denteNasceF: z.number().default(12),
  denteStaggerF: z.number().default(3),
  denteGap: z.number().default(10),
  dentePad: z.number().default(8),

  denteAcendeF: z.array(z.number()).default([12, 19, 46, 68, 98]),

  chaoF: z.number().default(19),
  chaoDurF: z.number().default(27),
  chaoLargaDurF: z.number().default(5),

  lajeCx: z.number().default(780),
  lajeY: z.number().default(390),
  lajeW: z.number().default(320),
  lajeSw: z.number().default(4.6),
  nasceF: z.number().default(46),
  nasceDurF: z.number().default(14),
  nascePAlvo: z.number().default(0.55),
  fechaF: z.number().default(68),
  fechaDurF: z.number().default(12),
  acendeF: z.number().default(84),
  acendeDurF: z.number().default(8),
  carcacaOp: z.number().default(0.9),
  camaraCorpoOp: z.number().default(0.55),

  camaraH1: z.number().default(34),
  camaraH2: z.number().default(48),
  camaraH3: z.number().default(72),
  camaraH4: z.number().default(86),

  sobeF: z.number().default(125),
  sobeY: z.number().default(110),
  sobeDurF: z.number().default(8),
  respiroAmp: z.number().default(2),

  haloR: z.number().default(3),
  haloBlur: z.number().default(2.5),
  haloOp: z.number().default(0.97),

  corBarra: z.string().default(KIN.cyan),
  corDente: z.string().default(KIN.gold),
  corAceso: z.string().default(KIN.green),
});
export type AMaquinaSeMontaSozinhaProps = z.infer<typeof aMaquinaSeMontaSozinhaSchema>;
export const aMaquinaSeMontaSozinhaDefaults: AMaquinaSeMontaSozinhaProps =
  aMaquinaSeMontaSozinhaSchema.parse({});

export const MotionAMaquinaSeMontaSozinha: React.FC<AMaquinaSeMontaSozinhaProps> = ({
  durF, transparent, impactFrame, fadeInF, fadeOutF,
  zonaX, zonaY, zonaW, zonaH,
  barraX, barraY, barraW, barraH, barraSw, barraOp, barraEntraDurF, barraDeslocaX,
  dentes, denteNasceF, denteStaggerF, denteGap, dentePad, denteAcendeF,
  chaoF, chaoDurF, chaoLargaDurF,
  lajeCx, lajeY, lajeW, lajeSw, nasceF, nasceDurF, nascePAlvo, fechaF, fechaDurF,
  acendeF, acendeDurF, carcacaOp, camaraCorpoOp, camaraH1, camaraH2, camaraH3, camaraH4,
  sobeF, sobeY, sobeDurF, respiroAmp,
  haloR, haloBlur, haloOp,
  corBarra, corDente, corAceso,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrada = interpolate(frame, [0, fadeInF], [0, 1], clamp);

  const fade = interpolate(frame, [durF - fadeOutF, durF - 2], [1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const vida = entrada * fade;

  const imp = useImpact(frame, fps, impactFrame, { shake: 2.0, flashDur: 6, pulse: 0.11 });

  const entraP = interpolate(frame, [0, barraEntraDurF], [0, 1], { ...clamp, easing: SUCK });

  const saiP = interpolate(frame, [sobeF, sobeF + sobeDurF], [0, 1], { ...clamp, easing: OUT });
  const barraOff = -barraDeslocaX * (1 - entraP) - barraDeslocaX * saiP;
  const barraBlur = Math.min(10, 10 * Math.sin(entraP * Math.PI) + 10 * saiP);

  const denteW = (barraW - dentePad * 2 - denteGap * (dentes - 1)) / dentes;
  const denteH = barraH - dentePad * 2;

  const g = lajeGeo(lajeCx, lajeY, lajeW);
  const chaoP =
    interpolate(frame, [chaoF, chaoF + chaoDurF], [0, 1], clamp) *
    interpolate(frame, [sobeF, sobeF + chaoLargaDurF], [1, 0], clamp);
  const chaoY = g.pes[0]!.y1 + 6;
  const chaoX0 = g.x0 - g.w * 0.02;
  const chaoX1 = g.xf1 + g.w * 0.04;

  const p =
    frame < fechaF
      ? interpolate(frame, [nasceF, nasceF + nasceDurF], [0, nascePAlvo], { ...clamp, easing: OUT })
      : interpolate(frame, [fechaF, fechaF + fechaDurF], [nascePAlvo, 1], { ...clamp, easing: OUT });
  const fase: FaseVps =
    frame >= impactFrame ? "cheia" : frame >= acendeF ? "acesa" : frame >= fechaF ? "apagada" : "nascendo";

  const carcaca = interpolate(frame, [fechaF, fechaF + fechaDurF], [0, carcacaOp], clamp);
  const camaraH = interpolate(
    frame,
    [nasceF, nasceF + nasceDurF, fechaF + fechaDurF, acendeF + acendeDurF, impactFrame],
    [0, camaraH1, camaraH2, camaraH3, camaraH4],
    clamp,
  );
  const camaraW = g.w * 0.78;
  const camaraCx = pousaNaLaje(g, 0.5).x;
  const corpoCamara = interpolate(frame, [fechaF, fechaF + fechaDurF], [0, camaraCorpoOp], clamp);
  const costura = interpolate(frame, [fechaF + 4, fechaF + fechaDurF + 4], [0, 1], clamp);

  const varre = interpolate(frame, [acendeF, acendeF + acendeDurF], [0, 1], { ...clamp, easing: OUT });

  const tSeg = (frame - acendeF) / fps;
  const tPonto =
    frame >= impactFrame ? 0.5 + 0.5 * Math.sin(tSeg * Math.PI)
      : frame >= acendeF ? 0.5 + 0.5 * Math.sin(tSeg * Math.PI * 4)
        : 0;

  const modP = interpolate(frame, [impactFrame - 4, impactFrame], [0, 1], { ...clamp, easing: OUT });
  const modW = g.w * 0.46, modH = g.w * 0.2;

  const respiro = frame >= impactFrame ? respiroAmp * Math.sin((frame / fps) * 0.42 * Math.PI * 2) : 0;
  const dy = respiro - sobeY * saiP;
  const blurSobe = Math.min(9, 9 * saiP);

  const clipId = "u501-zona";
  const pctX = (x: number) => ((x - zonaX) / zonaW) * 100;
  const pctY = (y: number) => ((y - zonaY) / zonaH) * 100;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <LajeDefs id="u501" />
          <clipPath id={clipId}>
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
          <linearGradient id="u501-corte-g" gradientUnits="userSpaceOnUse" x1={zonaX} y1={0} x2={barraX - 4} y2={0}>
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity="1" />
          </linearGradient>
          <mask id="u501-corte" maskUnits="userSpaceOnUse" x={zonaX} y={zonaY} width={zonaW} height={zonaH}>
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} fill="url(#u501-corte-g)" />
          </mask>
          <filter id="u501-halo" x="-12%" y="-24%" width="124%" height="148%" colorInterpolationFilters="sRGB">
            <feMorphology in="SourceAlpha" operator="dilate" radius={haloR} result="dil" />
            <feGaussianBlur in="dil" stdDeviation={haloBlur} result="sombra" />
            <feFlood floodColor={KIN.bg} floodOpacity={haloOp} result="tinta" />
            <feComposite in="tinta" in2="sombra" operator="in" result="halo" />
            <feMerge>
              <feMergeNode in="halo" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="u501-halo-chao" filterUnits="userSpaceOnUse"
                  x={chaoX0 - 24} y={chaoY - 24} width={chaoX1 - chaoX0 + 48} height={48}
                  colorInterpolationFilters="sRGB">
            <feMorphology in="SourceAlpha" operator="dilate" radius={haloR} result="dil" />
            <feGaussianBlur in="dil" stdDeviation={haloBlur} result="sombra" />
            <feFlood floodColor={KIN.bg} floodOpacity={haloOp} result="tinta" />
            <feComposite in="tinta" in2="sombra" operator="in" result="halo" />
            <feMerge>
              <feMergeNode in="halo" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>

            {chaoP > 0.001 && (
              <g opacity={vida} filter="url(#u501-halo-chao)">
                <Chao x0={chaoX0} x1={chaoX1} y={chaoY} p={chaoP} sw={3.2} />
              </g>
            )}

            {p > 0.001 && (
              <g opacity={vida} style={{ filter: blurSobe > 0.3 ? `blur(${blurSobe}px)` : undefined }}>
                <g filter="url(#u501-halo)"
                   transform={`translate(0 ${dy}) translate(${g.centro.x} ${g.centro.y}) scale(${1 + imp.pulse}) translate(${-g.centro.x} ${-g.centro.y})`}>
                  {corpoCamara > 0.005 && camaraH > 2 && (
                    <rect x={camaraCx - camaraW / 2} y={g.y - camaraH} width={camaraW} height={camaraH}
                          rx={10} fill={KIN.bg} opacity={corpoCamara} />
                  )}
                  <MaquinaVps g={g} fase={fase} p={p} carcaca={carcaca} camara={camaraH}
                              modulo={false} chao={0} corCostura={KIN.cyan} costura={costura}
                              tPonto={tPonto} sw={lajeSw} glow="url(#u501-glow)" />
                  {varre > 0.002 && (
                    <g>
                      <line x1={g.xf0} y1={g.yf} x2={g.xf0 + (g.xf1 - g.xf0) * varre} y2={g.yf}
                            stroke={corAceso} strokeWidth={lajeSw * 2.2} strokeOpacity={0.24} strokeLinecap="round" />
                      <line x1={g.xf0} y1={g.yf} x2={g.xf0 + (g.xf1 - g.xf0) * varre} y2={g.yf}
                            stroke={corAceso} strokeWidth={Math.max(2.4, lajeSw * 0.75)} strokeLinecap="round" />
                    </g>
                  )}
                  {modP > 0.002 && (
                    <>
                      <rect x={camaraCx - modW / 2} y={g.y - 2 - modH} width={modW} height={modH}
                            rx={modH * 0.14} fill={KIN.bg} opacity={0.92 * modP} />
                      <Tr d={placaD(camaraCx, g.y - 2, modW, modH)} cor={LAJE.cor}
                          sw={Math.max(2, lajeSw - 0.6)} draw={modP} fill={0.1} halo={3} />
                      {modP > 0.5 && (
                        <Glifo nome="painel" cor={LAJE.cor} tam={modH * 0.62}
                               x={camaraCx} y={g.y - 2 - modH / 2} peso={1.6}
                               filtro="url(#u501-glow)" />
                      )}
                    </>
                  )}
                </g>
              </g>
            )}

            <g mask="url(#u501-corte)">
            <g opacity={vida} transform={`translate(${barraOff} 0)`}
               style={{ filter: barraBlur > 0.3 ? `blur(${barraBlur}px)` : undefined }}>
              <rect x={barraX} y={barraY} width={barraW} height={barraH} rx={9}
                    fill={KIN.bg} fillOpacity={barraOp} stroke={corBarra} strokeWidth={barraSw}
                    strokeOpacity={0.8} />
              {Array.from({ length: dentes }, (_, i) => {
                const nasceEm = denteNasceF + i * denteStaggerF;
                const nasce = interpolate(frame, [nasceEm, nasceEm + 5], [0, 1], { ...clamp, easing: OUT });
                if (nasce <= 0.002) return null;
                const aceso = interpolate(frame, [(denteAcendeF[i] ?? 0) - 4, denteAcendeF[i] ?? 0], [0, 1], { ...clamp, easing: OUT });
                const x = barraX + dentePad + i * (denteW + denteGap);
                const cy = barraY + barraH / 2;
                const s = 0.6 + 0.4 * nasce;
                return (
                  <g key={i} opacity={nasce}
                     transform={`translate(${x + denteW / 2} ${cy}) scale(${s}) translate(${-(x + denteW / 2)} ${-cy})`}>
                    <rect x={x} y={barraY + dentePad} width={denteW} height={denteH} rx={5}
                          fill={corDente} fillOpacity={0.18 + 0.64 * aceso}
                          stroke={corDente} strokeWidth={2} strokeOpacity={0.4 + 0.5 * aceso} />
                  </g>
                );
              })}
            </g>
            </g>
          </g>
        </g>
      </svg>

      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        pointerEvents: "none", mixBlendMode: "screen", opacity: imp.flash * vida,
        background:
          `radial-gradient(16% 34% at ${pctX(g.centro.x)}% ${pctY(g.centro.y)}%, #FFFFFF, transparent 70%), ` +
          `radial-gradient(44% 16% at ${pctX(barraX + barraW / 2)}% ${pctY(barraY + barraH / 2)}%, #FFFFFF, transparent 72%)`,
      }} />

      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        overflow: "hidden", pointerEvents: "none", opacity: vida,
      }}>
        <div style={{ position: "absolute", left: g.centro.x - zonaX, top: g.centro.y - zonaY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
                    colors={[corAceso, corDente]} count={9} spread={62} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

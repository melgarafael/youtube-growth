import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK, Ricochet, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Chao, Laje, LajeDefs, ModuloSistema, MORTO, TileCliente, lajeGeo } from "./lajeVps";

export const osVizinhosDaLajeSchema = z.object({
  durF: z.number().default(360),
  transparent: z.boolean().default(true),

  impactFrame: z.number().default(12),
  fadeInF: z.number().default(3),
  fadeOutF: z.number().default(11),

  zonaX: z.number().default(88),
  zonaY: z.number().default(300),
  zonaW: z.number().default(312),
  zonaH: z.number().default(700),

  scrimX: z.number().default(88),
  scrimY: z.number().default(622),
  scrimW: z.number().default(312),
  scrimH: z.number().default(228),
  scrimFadeH: z.number().default(50),
  scrimFadeT: z.number().default(34),
  scrimFadeB: z.number().default(34),
  scrimOp: z.number().default(0.55),

  lajeCx: z.number().default(232),
  lajeY: z.number().default(640),
  lajeW: z.number().default(286),
  lajeH: z.number().default(190),

  peLen: z.number().default(34),

  corpoOp: z.number().default(0.92),
  nasceF: z.number().default(9),
  nasceDy: z.number().default(16),
  chaoX0: z.number().default(100),
  chaoX1: z.number().default(386),

  moduloCx: z.number().default(320),
  moduloBaseY: z.number().default(693),
  moduloW: z.number().default(68),
  moduloH: z.number().default(38),

  hachN: z.number().default(16),
  hachOp: z.number().default(0.34),
  varreF: z.number().default(8),
  reguaF: z.number().default(12),
  reguaDurF: z.number().default(12),
  reguaN: z.number().default(8),
  reguaAlt: z.number().default(10),

  costuraF: z.number().default(113),
  costuraDurF: z.number().default(4),

  marcasF: z.number().default(145),
  marcasStaggerF: z.number().default(4),
  marcasDurF: z.number().default(10),
  marcasBrilhoF: z.number().default(184),
  marcaT1: z.number().default(0.18),
  marcaT2: z.number().default(0.40),
  marcaT3: z.number().default(0.62),

  tileTam: z.number().default(38),
  tileDx: z.number().default(44),
  tileStartX: z.number().default(56),
  tileGlifo: z.string().default("bloco"),
  tileViajaF: z.number().default(16),
  tileSentaF: z.number().default(5),
  tileSenta: z.number().default(0.16),
  tileRicoche: z.number().default(3),
  picoF1: z.number().default(227),
  picoF2: z.number().default(251),
  picoF3: z.number().default(283),

  rotulo1: z.string().default(""),
  rotulo2: z.string().default(""),
  rotulo3: z.string().default(""),
  rotuloDx: z.number().default(28),
  rotuloPx: z.number().default(30),
  rotuloEscreveF: z.number().default(6),

  pulsoDurF: z.number().default(8),
  ecoF: z.number().default(314),
  ecoDurF: z.number().default(20),

  sobraF: z.number().default(326),
  sobraDurF: z.number().default(14),
  sobraFolga: z.number().default(20),
});
export type OsVizinhosDaLajeProps = z.infer<typeof osVizinhosDaLajeSchema>;
export const osVizinhosDaLajeDefaults: OsVizinhosDaLajeProps = osVizinhosDaLajeSchema.parse({});

export const MotionOsVizinhosDaLaje: React.FC<OsVizinhosDaLajeProps> = ({
  durF, transparent, impactFrame, fadeInF, fadeOutF,
  zonaX, zonaY, zonaW, zonaH,
  scrimX, scrimY, scrimW, scrimH, scrimFadeH, scrimFadeT, scrimFadeB, scrimOp,
  lajeCx, lajeY, lajeW, lajeH, peLen, corpoOp, nasceF, nasceDy, chaoX0, chaoX1,
  moduloCx, moduloBaseY, moduloW, moduloH,
  hachN, hachOp, varreF, reguaF, reguaDurF, reguaN, reguaAlt,
  costuraF, costuraDurF,
  marcasF, marcasStaggerF, marcasDurF, marcasBrilhoF, marcaT1, marcaT2, marcaT3,
  tileTam, tileDx, tileStartX, tileGlifo, tileViajaF, tileSentaF, tileSenta, tileRicoche,
  picoF1, picoF2, picoF3,
  rotulo1, rotulo2, rotulo3, rotuloDx, rotuloPx, rotuloEscreveF,
  pulsoDurF, ecoF, ecoDurF, sobraF, sobraDurF, sobraFolga,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrada = interpolate(frame, [0, fadeInF], [0.35, 1], clamp);
  const fade = interpolate(frame, [durF - fadeOutF, durF - 2], [1, 0], { ...clamp, easing: OUT });
  const vida = entrada * fade;

  const g = lajeGeo(lajeCx, lajeY, lajeW, { h: lajeH });

  const gL = { ...g, pes: g.pes.map((pe) => ({ ...pe, y1: pe.y0 + peLen })) };

  const nasce = interpolate(frame, [0, nasceF], [0, 1], { ...clamp, easing: SUCK });
  const dyNasce = nasceDy * (1 - nasce);

  const imp = useImpact(frame, fps, impactFrame, { shake: 2.4, flashDur: 7, pulse: 0.10 });
  const imp3 = useImpact(frame, fps, picoF3, { shake: 3.0, flashDur: 6, pulse: 0.12 });
  const shakeX = imp.shakeX + imp3.shakeX;
  const shakeY = imp.shakeY + imp3.shakeY;

  const varre = interpolate(frame, [impactFrame - varreF, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const regua = interpolate(frame, [reguaF, reguaF + reguaDurF], [0, 1], { ...clamp, easing: OUT });
  const costura = interpolate(frame, [costuraF - costuraDurF, costuraF], [0, 1], clamp);

  const marcaTs = [marcaT1, marcaT2, marcaT3];
  const marcas = marcaTs.map((_, i) =>
    interpolate(frame, [marcasF + i * marcasStaggerF, marcasF + i * marcasStaggerF + marcasDurF], [0, 1], { ...clamp, easing: OUT }),
  );
  const marcasBrilho = interpolate(frame, [marcasBrilhoF, marcasBrilhoF + 3, marcasBrilhoF + 9], [0, 1, 0], clamp);

  const picos = [picoF1, picoF2, picoF3];
  const vizinhos = marcaTs.map((t, i) => {
    const B = picos[i]!;
    const yy = g.y + g.h * t;
    const xL = g.x0 + g.skew * t;
    const xR = g.x1 + g.skew * t;
    const alvoX = xL + tileDx;

    const via = (f: number) => (
      interpolate(f, [B - tileViajaF, B - tileSentaF], [0, 1 - tileSenta], { ...clamp, easing: SUCK })
      + interpolate(f, [B - tileSentaF, B], [0, tileSenta], { ...clamp, easing: SNAP })
    );
    const p = via(frame);
    const vel = p - via(frame - 1);
    return {
      B, yy, xL, xR, alvoX,
      x: tileStartX + (alvoX - tileStartX) * p,

      blur: Math.min(7, Math.max(0, vel * (alvoX - tileStartX) * 0.55)) * Math.max(0, 1 - p),
      nasceu: frame >= B - tileViajaF,
      aceso: frame >= B ? 1 : 0,

      ric: interpolate(frame, [B, B + 3, B + 10], [0, -tileRicoche, 0], { ...clamp, easing: SNAP }),
      flash: interpolate(frame, [B, B + 1, B + 5], [0, 0.9, 0], clamp),
      escreve: interpolate(frame, [B, B + rotuloEscreveF], [0, 1], { ...clamp, easing: OUT }),
      pulso: i === 2 ? imp3.pulse : 0,
    };
  });

  const pulsoCiano = interpolate(frame, [picoF3, picoF3 + 1, picoF3 + 4, picoF3 + pulsoDurF], [0, 1, 1, 0], clamp);
  const eco = interpolate(frame, [ecoF, ecoF + 4, ecoF + ecoDurF - 6, ecoF + ecoDurF], [0, 0.5, 0.5, 0], clamp);
  const ciano = Math.max(pulsoCiano, eco);

  const sobra = interpolate(frame, [sobraF, sobraF + sobraDurF], [0, 1], { ...clamp, easing: OUT });
  const dimOutros = 1 - 0.45 * sobra;
  const sobraY0 = g.y + g.h * marcaT3 + sobraFolga;

  const rotulos = [rotulo1, rotulo2, rotulo3];
  const estiloRotulo: React.CSSProperties = {
    fontFamily: "Inter, system-ui, -apple-system, sans-serif",
    fontWeight: 800,
    fontSize: rotuloPx,
    letterSpacing: 0.3,
    paintOrder: "stroke",
  };

  const hach = Array.from({ length: Math.round(hachN) }, (_, i) => (i + 0.5) / Math.round(hachN));

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox x={scrimX} y={scrimY} w={scrimW} h={scrimH}
                fadeL={scrimFadeH} fadeR={scrimFadeH} fadeT={scrimFadeT} fadeB={scrimFadeB}
                op={scrimOp * vida * nasce} />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0 }}>
        <LajeDefs id="vzl" />
        <defs>
          <clipPath id="vzl-zona">
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
          <clipPath id="vzl-face">
            <path d={g.d} />
          </clipPath>
          <clipPath id="vzl-varre">
            <rect x={g.x0 - 24} y={g.y - 10} width={(g.xf1 + 24 - (g.x0 - 24)) * varre} height={g.h + 20} />
          </clipPath>
          <clipPath id="vzl-sobra">
            <rect x={g.x0 - 24} y={sobraY0} width={g.w + g.skew + 48} height={g.yf - sobraY0 + 2} />
          </clipPath>
          {rotulos.map((_, i) => (
            <clipPath key={i} id={`vzl-lbl${i}`}>
              <rect x={vizinhos[i]!.alvoX} y={vizinhos[i]!.yy - rotuloPx}
                    width={260 * vizinhos[i]!.escreve} height={rotuloPx * 2} />
            </clipPath>
          ))}
        </defs>

        <g clipPath="url(#vzl-zona)" opacity={vida}>
          <g transform={`translate(${shakeX} ${shakeY + dyNasce})`}>

            <path d={g.d} fill={KIN.bg} opacity={corpoOp * nasce} />

            <Chao x0={chaoX0} x1={chaoX1} y={gL.pes[0]!.y1} p={nasce} cor={MORTO} sw={2.4} op={0.9} />
            <Laje g={gL} p={nasce} estado="solida" costura={costura} grade={0} sw={3} />

            <g clipPath="url(#vzl-face)">
              <g clipPath="url(#vzl-varre)">
                {hach.map((u, i) => (
                  <line key={i}
                        x1={g.x0 + g.w * u} y1={g.y} x2={g.xf0 + g.w * u} y2={g.yf}
                        stroke={KIN.gold} strokeWidth={1.4} opacity={hachOp} />
                ))}
              </g>
              {sobra > 0.01 && (
                <g clipPath="url(#vzl-sobra)">
                  <path d={g.d} fill={KIN.gold} opacity={0.05 * sobra} />
                  {hach.map((u, i) => (
                    <line key={i}
                          x1={g.x0 + g.w * u} y1={g.y} x2={g.xf0 + g.w * u} y2={g.yf}
                          stroke={KIN.gold} strokeWidth={1.4} opacity={0.42 * sobra} />
                  ))}
                </g>
              )}
              {ciano > 0.01 && <path d={g.d} fill={KIN.cyan} opacity={0.16 * ciano} />}
              {imp.flash > 0.005 && <path d={g.d} fill="#FFF3D6" opacity={imp.flash * 0.55} />}
            </g>

            {regua > 0.01 && (
              <g stroke={KIN.gold} strokeLinecap="round">
                {Array.from({ length: Math.round(reguaN) - 1 }, (_, i) => {
                  const u = (i + 1) / Math.round(reguaN);
                  const on = interpolate(regua, [u * 0.9, u * 0.9 + 0.14], [0, 1], clamp);
                  const alto = (i + 1) % 4 === 0 ? reguaAlt * 1.7 : reguaAlt;
                  return on <= 0.01 ? null : (
                    <line key={i} x1={g.xf0 + g.w * u} y1={g.yf} x2={g.xf0 + g.w * u} y2={g.yf - alto * on}
                          strokeWidth={2} opacity={0.85 * on} />
                  );
                })}
              </g>
            )}

            {costura > 0.01 && costura < 0.999 && (
              <line x1={g.xf0} y1={g.yf} x2={g.xf0 + (g.xf1 - g.xf0) * costura} y2={g.yf}
                    stroke={KIN.cyan} strokeWidth={5} strokeLinecap="round" opacity={0.9} />
            )}

            <g clipPath="url(#vzl-face)">
              {marcaTs.map((t, i) => {
                const p = marcas[i]!;
                if (p <= 0.01) return null;
                const yy = g.y + g.h * t;
                const xL = g.x0 + g.skew * t;
                const xR = g.x1 + g.skew * t;
                const op = (0.7 + 0.3 * marcasBrilho) * dimOutros;
                return (
                  <g key={i} stroke={KIN.gold} strokeLinecap="round" opacity={op}>
                    <line x1={xL} y1={yy} x2={xL + (xR - xL) * p} y2={yy} strokeWidth={2.2} strokeDasharray="9 7" />
                    {p > 0.9 && (
                      <>
                        <line x1={xL + 2} y1={yy - 7} x2={xL + 2} y2={yy + 7} strokeWidth={2.4} />
                        <line x1={xR - 2} y1={yy - 7} x2={xR - 2} y2={yy + 7} strokeWidth={2.4} />
                      </>
                    )}
                  </g>
                );
              })}
            </g>

            <g opacity={dimOutros}>
              <ModuloSistema x={moduloCx} y={moduloBaseY} w={moduloW} h={moduloH}
                             p={nasce} pulso={1 + imp3.pulse * 0.6} whats={0.15 + 0.85 * ciano}
                             glow={ciano > 0.2 ? "url(#vzl-glow)" : undefined} />
              {ciano > 0.01 && (
                <rect x={moduloCx - moduloW / 2} y={moduloBaseY - moduloH} width={moduloW} height={moduloH} rx={6}
                      fill={KIN.cyan} opacity={0.22 * ciano} />
              )}
            </g>

            {vizinhos.map((v, i) => {
              if (!v.nasceu) return null;
              const texto = rotulos[i] ?? "";
              return (
                <g key={i} opacity={dimOutros}>
                  <g style={v.blur > 0.2 ? { filter: `blur(${v.blur}px)` } : undefined}>
                    <g transform={`translate(${v.x} ${v.yy + v.ric}) scale(${1 + v.pulso}) translate(${-v.x} ${-v.yy - v.ric})`}>
                      <rect x={v.x - tileTam / 2} y={v.yy + v.ric - tileTam / 2} width={tileTam} height={tileTam} rx={tileTam * 0.18}
                            fill={KIN.bg} opacity={0.9} />
                      <TileCliente x={v.x} y={v.yy + v.ric} tam={tileTam} aceso={v.aceso} glifo={tileGlifo}
                                   corAceso={ciano > 0.2 ? KIN.cyan : KIN.gold}
                                   glow={v.aceso > 0.5 ? "url(#vzl-glow)" : undefined} />
                    </g>
                  </g>
                  {v.flash > 0.01 && (
                    <circle cx={v.x} cy={v.yy + v.ric} r={tileTam * 0.72} fill="#FFF3D6" opacity={v.flash * 0.3} />
                  )}
                  {texto !== "" && v.escreve > 0.01 && (
                    <g clipPath={`url(#vzl-lbl${i})`}>
                      <text x={v.alvoX + rotuloDx} y={v.yy} style={estiloRotulo}
                            fill={KIN.gold} stroke={KIN.bg} strokeWidth={7} strokeLinejoin="round"
                            dominantBaseline="central">
                        {texto}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        </g>
      </svg>

      <div style={{ position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH, overflow: "hidden", opacity: vida }}>
        <div style={{ position: "absolute", left: vizinhos[2]!.alvoX + 24 - zonaX, top: vizinhos[2]!.yy - zonaY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={picoF3} colors={[KIN.gold, KIN.cyan]} count={10} spread={44} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

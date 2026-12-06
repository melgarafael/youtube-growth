import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK, Ricochet, useImpact } from "./fx";
import { LAJE, LajeDefs, Laje, lajeGeo } from "./lajeVps";

export const PACOTE = { razao: 180 / 132, sw: 3, dentes: 13 } as const;

export const PacoteZip: React.FC<{
  w: number;
  h: number;
  cor?: string;
  corDentes?: string;
  op?: number;
}> = ({ w, h, cor = KIN.gold, corDentes = KIN.gold, op = 1 }) => {
  if (op <= 0.005) return null;
  const m = Math.min(w, h) * 0.1;

  const ax = -w / 2 + m, ay = h / 2 - m, bx = w / 2 - m, by = -h / 2 + m;
  const L = Math.hypot(bx - ax, by - ay);
  const ux = (bx - ax) / L, uy = (by - ay) / L;
  const nx = -uy, ny = ux;
  const dente = Math.max(9, L / (PACOTE.dentes * 1.9));
  return (
    <g opacity={op}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.045}
            fill={KIN.bg} stroke={cor} strokeWidth={PACOTE.sw} />
      <line x1={ax} y1={ay} x2={bx} y2={by} stroke={cor} strokeWidth={1.4} opacity={0.5} />
      {Array.from({ length: PACOTE.dentes }, (_, i) => {
        const t = (i + 0.5) / PACOTE.dentes;
        const px = ax + (bx - ax) * t, py = ay + (by - ay) * t;
        const s = i % 2 ? 1 : -1;
        const o0 = 2.5 * s, o1 = (2.5 + dente * 0.62) * s;
        return (
          <line key={i}
                x1={px + nx * o0} y1={py + ny * o0}
                x2={px + nx * o1} y2={py + ny * o1}
                stroke={corDentes} strokeWidth={4} strokeLinecap="round" />
        );
      })}
      <g transform={`translate(${ax + (bx - ax) * 0.55} ${ay + (by - ay) * 0.55}) rotate(${(Math.atan2(by - ay, bx - ax) * 180) / Math.PI})`}>
        <path d={`M${-dente * 0.5} ${-dente * 0.42} L${dente * 0.5} ${-dente * 0.28} L${dente * 0.5} ${dente * 0.28} L${-dente * 0.5} ${dente * 0.42} Z`}
              fill={KIN.bg} stroke={corDentes} strokeWidth={2.4} strokeLinejoin="round" />
      </g>
    </g>
  );
};

export const zipNaoSobeComandoSchema = z.object({
  durF: z.number().default(154),
  transparent: z.boolean().default(true),

  impactFrame: z.number().default(25),
  fadeInF: z.number().default(3),
  fadeOutF: z.number().default(15),

  zonaX: z.number().default(117),
  zonaY: z.number().default(353),
  zonaW: z.number().default(424),
  zonaH: z.number().default(566),
  cx: z.number().default(329),

  pacoteW: z.number().default(180),
  pacoteH: z.number().default(132),
  pacoteTopY: z.number().default(430),
  quebraY: z.number().default(392),
  giroDeg: z.number().default(18),
  gravidade: z.number().default(1.07),
  caiAteF: z.number().default(48),
  lascasAteF: z.number().default(57),

  lajeSobeF: z.number().default(79),
  lajeTravaF: z.number().default(91),
  lajeY: z.number().default(700),
  lajeW: z.number().default(300),
  lajeSobe: z.number().default(220),
  overshoot: z.number().default(0.06),

  fileteF: z.number().default(97),
  fileteDigitaF: z.number().default(6),
  fileteY: z.number().default(640),
  fileteW: z.number().default(300),
  sugaF: z.number().default(119),

  acendeF: z.number().default(124),

  corpoOp: z.number().default(0.94),
  haloW: z.number().default(10),

  corFilete: z.string().default(KIN.gold),
  corDentes: z.string().default(KIN.gold),
  corFlash: z.string().default(KIN.red),
  cursorW: z.number().default(14),
  cursorH: z.number().default(22),

  sw: z.number().default(LAJE.sw),
});
export type ZipNaoSobeComandoProps = z.infer<typeof zipNaoSobeComandoSchema>;
export const zipNaoSobeComandoDefaults: ZipNaoSobeComandoProps =
  zipNaoSobeComandoSchema.parse({});

export const MotionZipNaoSobeComando: React.FC<ZipNaoSobeComandoProps> = ({
  durF, transparent, impactFrame, fadeInF, fadeOutF,
  zonaX, zonaY, zonaW, zonaH, cx,
  pacoteW, pacoteH, pacoteTopY, quebraY, giroDeg, gravidade, caiAteF, lascasAteF,
  lajeSobeF, lajeTravaF, lajeY, lajeW, lajeSobe, overshoot,
  fileteF, fileteDigitaF, fileteY, fileteW, sugaF, acendeF,
  corpoOp, haloW, corFilete, corDentes, corFlash, cursorW, cursorH, sw,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrada = interpolate(frame, [0, fadeInF], [0.55, 1], clamp);
  const fade = interpolate(frame, [durF - fadeOutF, durF - 1], [1, 0], { ...clamp, easing: OUT });
  const vida = entrada * fade;

  const imp = useImpact(frame, fps, impactFrame, { shake: 3.0, flashDur: 7, pulse: 0.12 });
  const imp2 = useImpact(frame, fps, acendeF, { shake: 2.2, flashDur: 6, pulse: 0.1 });
  const shakeX = imp.shakeX + imp2.shakeX;
  const shakeY = imp.shakeY + imp2.shakeY;

  const caindo = frame >= impactFrame;
  const tq = Math.max(0, frame - impactFrame);
  const quedaY = gravidade * tq * tq;
  const pacoteCy = pacoteTopY + pacoteH / 2 + quedaY;
  const giro = interpolate(frame, [impactFrame, impactFrame + 15], [0, giroDeg], { ...clamp, easing: OUT });
  const vel = 2 * gravidade * tq;
  const blur = caindo ? Math.min(7, vel * 0.16) : 0;

  const opPacote = frame > caiAteF ? 0
    : interpolate(pacoteCy - pacoteH / 2, [pacoteTopY + 250, pacoteTopY + 430], [1, 0], clamp);

  const balanco = caindo ? 0 : Math.sin(frame / 13) * 0.7;

  const tocoY = caindo
    ? interpolate(frame, [impactFrame, impactFrame + 9], [quebraY, zonaY + 8], { ...clamp, easing: SUCK })
    : pacoteTopY;
  const dentesCor = frame >= impactFrame && frame < impactFrame + 3 ? corFlash : corDentes;

  const lascaP = interpolate(frame, [impactFrame, lascasAteF], [0, 1], clamp);
  const lascas = [-1, 1, -1].map((s, i) => {

    const t = Math.max(0, Math.min(1, (lascaP - i * 0.05) / 0.85));
    return {
      x: cx + s * (10 + i * 16) * t * 2.4,
      y: quebraY + 40 * t + 260 * t * t,
      r: s * 120 * t,
      op: (1 - t) * (t > 0 ? 1 : 0),
      s: 15 + i * 6,
    };
  });

  const sobeP = interpolate(frame, [lajeSobeF, lajeTravaF], [0, 1], { ...clamp, easing: SUCK });
  const rebote = interpolate(frame, [lajeTravaF, lajeTravaF + 4, lajeTravaF + 11],
    [0, -lajeSobe * overshoot, 0], { ...clamp, easing: SNAP });
  const lajeYAtual = lajeY + lajeSobe * (1 - sobeP) + rebote;
  const g = lajeGeo(cx, lajeYAtual, lajeW);
  const gFinal = lajeGeo(cx, lajeY, lajeW);
  const lajeNoAr = sobeP > 0.001;
  const blurLaje = Math.min(9, Math.abs(interpolate(frame, [lajeSobeF, lajeTravaF], [lajeSobe, 0], { ...clamp, easing: SUCK })) * 0.05);

  const digitado = interpolate(frame, [fileteF, fileteF + fileteDigitaF], [0, 1], { ...clamp, easing: OUT });
  const sug = interpolate(frame, [sugaF, acendeF], [0, 1], { ...clamp, easing: SUCK });
  const fileteX0 = cx - fileteW / 2;
  const alvo = { x: cx + g.skew / 2, y: g.y + g.h / 2 };
  const filX = interpolate(sug, [0, 1], [0, alvo.x - cx], clamp);
  const filY = interpolate(sug, [0, 1], [0, alvo.y - fileteY], clamp);
  const filS = interpolate(sug, [0, 1], [1, 0.12], clamp);
  const filOp = digitado > 0.001 ? interpolate(sug, [0, 0.86, 1], [1, 1, 0], clamp) : 0;
  const cursorOn = digitado > 0.001 && digitado < 1.001 && sug < 0.05 && frame % 15 < 8;
  const filBlur = Math.min(7, sug > 0 && sug < 1 ? 7 * Math.sin(sug * Math.PI) : 0);

  const varre = interpolate(frame, [acendeF, acendeF + 9], [0, 1], { ...clamp, easing: OUT });
  const acesa = frame >= acendeF;

  const costura = lajeNoAr
    ? (acesa ? 1 : interpolate(frame, [lajeTravaF, lajeTravaF + 8], [0.45, 1], clamp))
    : 0;
  const corCostura = acesa ? LAJE.corNoAr : LAJE.corCostura;

  const clipId = "zipnsc-casa";
  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
           style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <LajeDefs id="zipnsc" />
          <clipPath id={clipId}>
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
          <linearGradient id="zipnsc-varre" x1="0" x2="1">
            <stop offset="0" stopColor={LAJE.corNoAr} stopOpacity="0" />
            <stop offset="0.45" stopColor={LAJE.corNoAr} stopOpacity="0.85" />
            <stop offset="1" stopColor={LAJE.corNoAr} stopOpacity="0" />
          </linearGradient>
          <clipPath id="zipnsc-face">
            <path d={gFinal.d} />
          </clipPath>
        </defs>

        <g clipPath={`url(#${clipId})`} opacity={vida}>
          <g transform={`translate(${shakeX} ${shakeY})`}>

          {tocoY > zonaY + 10 && (
            <g opacity={caindo ? interpolate(frame, [impactFrame, impactFrame + 12], [1, 0], clamp) : 1}>
              <line x1={cx} y1={zonaY} x2={cx} y2={tocoY} stroke={KIN.bg} strokeWidth={11} opacity={0.9} />
              <line x1={cx} y1={zonaY} x2={cx} y2={tocoY} stroke={KIN.gold} strokeWidth={3} />
            </g>
          )}

          {opPacote > 0.005 && (
            <g style={{ filter: blur > 0.2 ? `blur(${blur}px)` : undefined }}>
              <g transform={`translate(${cx} ${pacoteCy}) rotate(${giro + balanco}) scale(${1 + imp.pulse})`}>
                <PacoteZip w={pacoteW} h={pacoteH} cor={corDentes} corDentes={dentesCor} op={opPacote} />
              </g>
            </g>
          )}

          {lascas.map((l, i) => l.op <= 0.02 ? null : (
            <g key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.r})`} opacity={l.op}>
              <rect x={-l.s / 2} y={-l.s / 2} width={l.s} height={l.s * 0.7} rx={1.5}
                    fill={KIN.bg} stroke={KIN.gold} strokeWidth={2} />
            </g>
          ))}

          {lajeNoAr && (
            <g style={{ filter: blurLaje > 0.3 ? `blur(${blurLaje}px)` : undefined }}>
              <g transform={`translate(${cx} ${g.centro.y}) scale(${1 + imp2.pulse}) translate(${-cx} ${-g.centro.y})`}>
                <path d={g.d} fill={KIN.bg} opacity={corpoOp} />
                {g.pes.map((pe, i) => (
                  <line key={i} x1={pe.x} y1={pe.y0 - 2} x2={pe.x} y2={pe.y1 + 1}
                        stroke={KIN.bg} strokeWidth={haloW} strokeOpacity={corpoOp}
                        strokeLinecap="round" />
                ))}
                <Laje g={g} p={1} estado="solida" costura={costura} corCostura={corCostura}
                      grade={acesa ? 0.9 : 0.45} sw={sw} />
                {acesa && varre < 1 && (
                  <g clipPath="url(#zipnsc-face)">
                    <rect x={g.x0 - 120 + (g.w + 240) * varre} y={g.y - 10}
                          width={150} height={g.h + 20} fill="url(#zipnsc-varre)" />
                  </g>
                )}
                {acesa && (
                  <path d={g.d} fill={LAJE.corNoAr} opacity={0.1 + 0.05 * Math.sin(frame / 5)} />
                )}
              </g>
            </g>
          )}

          {filOp > 0.005 && (
            <g opacity={filOp}
               style={{ filter: filBlur > 0.3 ? `blur(${filBlur}px)` : undefined }}
               transform={`translate(${cx + filX} ${fileteY + filY}) scale(${filS}) translate(${-cx} ${-fileteY})`}>
              <line x1={fileteX0 - 4} y1={fileteY} x2={fileteX0 + fileteW * digitado + 4} y2={fileteY}
                    stroke={KIN.bg} strokeWidth={haloW} strokeOpacity={corpoOp} strokeLinecap="butt" />
              <line x1={fileteX0} y1={fileteY} x2={fileteX0 + fileteW * digitado} y2={fileteY}
                    stroke={corFilete} strokeWidth={4} strokeLinecap="round" />
              {cursorOn && (
                <g>
                  <rect x={fileteX0 + fileteW * digitado - 3} y={fileteY - cursorH / 2 - 3}
                        width={cursorW + 6} height={cursorH + 6} rx={2}
                        fill={KIN.bg} opacity={corpoOp} />
                  <rect x={fileteX0 + fileteW * digitado} y={fileteY - cursorH / 2}
                        width={cursorW} height={cursorH} fill={corFilete} />
                </g>
              )}
            </g>
          )}
          </g>
        </g>
      </svg>

      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        pointerEvents: "none", mixBlendMode: "screen", opacity: imp.flash * vida,
        background: `radial-gradient(26% 16% at ${((cx - zonaX) / zonaW) * 100}% ` +
          `${((pacoteTopY + pacoteH / 2 - zonaY) / zonaH) * 100}%, ${corFlash}, transparent 70%)`,
      }} />
      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        pointerEvents: "none", mixBlendMode: "screen", opacity: imp2.flash * vida,
        background: `radial-gradient(30% 12% at ${((cx - zonaX) / zonaW) * 100}% ` +
          `${((lajeY - zonaY) / zonaH) * 100}%, ${LAJE.corNoAr}, transparent 72%)`,
      }} />

      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        overflow: "hidden", pointerEvents: "none", opacity: vida,
      }}>
        <div style={{ position: "absolute", left: cx - zonaX, top: quebraY - zonaY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
                    colors={[corFlash, corDentes]} count={8} spread={54} />
        </div>
        <div style={{ position: "absolute", left: cx - zonaX, top: lajeY + 15 - zonaY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={acendeF}
                    colors={[LAJE.corNoAr, KIN.cyan]} count={8} spread={44} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

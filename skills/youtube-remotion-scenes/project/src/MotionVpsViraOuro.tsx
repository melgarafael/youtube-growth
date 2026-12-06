import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, countUp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const vpsViraOuroSchema = z.object({
  durF: z.number().int().default(438),

  beats: z.array(z.number().int()).default([12, 109, 208, 227, 328, 382, 398, 418]),
  preco: z.number().default(29.90),
});
export type VpsViraOuroProps = z.infer<typeof vpsViraOuroSchema>;
export const vpsViraOuroDefaults: VpsViraOuroProps = {
  durF: 438,
  beats: [12, 109, 208, 227, 328, 382, 398, 418],
  preco: 29.90,
};

const ACO = "#8A94A3";
const R = { x: 800, y: 190, w: 500, h: 720 };
const SLAB = { h: 112, gap: 22, y0: 226, pad: 28 };
const N = 5;
const slabY = (i: number) => SLAB.y0 + i * (SLAB.h + SLAB.gap);
const FILA_Y = 560;
const FRENTE = 700;
const br = (v: number) => v.toFixed(2).replace(".", ",");
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const MotionVpsViraOuro: React.FC<VpsViraOuroProps> = ({ durF, beats, preco }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [fVps, fOuro, fPreco, fMes, fDemanda, fSobe, fCheio, fTodos] = beats;

  const imp = useImpact(frame, fps, fOuro, { shake: 5 });
  const imp2 = useImpact(frame, fps, fTodos, { shake: 3 });

  const ouro = interpolate(frame, [fOuro - 4, fOuro + 4], [0, 1], clamp);
  const corLaje = interpolateColors(ouro, [0, 1], [ACO, KIN.gold]);
  const brilho = (frame - fOuro) % 56;

  const balanco = Math.sin(frame / 11) * 3.2 + (frame > fPreco + 50 && frame < fDemanda ? Math.sin(frame * 1.9) * 0.7 : 0);
  const estica = interpolate(frame, [fSobe, fSobe + 16], [0, 1], { ...clamp, easing: SNAP });
  const tagTop = lerp(330, 150, estica);
  const girando = frame >= fSobe;
  const valor = girando
    ? preco
    : countUp(frame, fPreco, 16, preco);
  const blurNum = 0;
  const seta = interpolate(frame, [fSobe + 2, fSobe + 16], [0, 1], { ...clamp, easing: OUT });
  const setaLoop = girando ? ((frame - fSobe) % 18) / 18 : 0;

  const chega = (i: number) => fDemanda + 18 + i * 12;
  const dots = Array.from({ length: 14 }, (_, i) => {
    if (i < N) {
      const a = chega(i);
      const p1 = interpolate(frame, [fDemanda + i * 6, a - 10], [0, 1], { ...clamp, easing: OUT });
      const p2 = interpolate(frame, [a - 10, a], [0, 1], { ...clamp, easing: SUCK });
      const sx = R.x + 62;
      const sy = slabY(i) + SLAB.h / 2;
      return {
        x: lerp(lerp(-40, FRENTE, p1), sx, p2),
        y: lerp(FILA_Y, sy, p2),
        fora: false,
        on: frame >= fDemanda + i * 6,
      };
    }
    const k = i - N;
    const s = fDemanda + 8 + k * 7;
    const p = interpolate(frame, [s, s + 24], [0, 1], { ...clamp, easing: OUT });
    return { x: lerp(-40, FRENTE - k * 68, p), y: FILA_Y, fora: true, on: frame >= s };
  });
  const barrado = interpolate(frame, [fTodos - 3, fTodos + 3], [0, 1], clamp);
  const corFora = interpolateColors(barrado, [0, 1], [KIN.cyan, KIN.red]);

  const op = (f: number, d = 8) => interpolate(frame, [f, f + d], [0, 1], { ...clamp, easing: OUT });
  const pulso = 1 + imp.pulse * 0.5;

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={ouro > 0.5 ? KIN.gold : KIN.cyan} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="vo-lajes">
            {Array.from({ length: N }, (_, i) => (
              <rect key={i} x={R.x + SLAB.pad} y={slabY(i)} width={R.w - SLAB.pad * 2} height={SLAB.h} rx={12} />
            ))}
          </clipPath>
          <linearGradient id="vo-brilho" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity={0} />
            <stop offset="0.5" stopColor="#FFF3C9" stopOpacity={0.55} />
            <stop offset="1" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
          <filter id="vo-blur" filterUnits="userSpaceOnUse" x={1340} y={100} width={540} height={520}>
            <feGaussianBlur stdDeviation={`0 ${Math.max(0.001, blurNum)}`} />
          </filter>
        </defs>

        <g transform={`translate(${imp.shakeX + imp2.shakeX} ${imp.shakeY + imp2.shakeY})`}>
          <g transform={`translate(1050 550) scale(${pulso}) translate(-1050 -550)`}>
            <rect x={R.x} y={R.y} width={R.w} height={R.h} rx={22} fill="#0F131B"
              stroke={interpolateColors(ouro, [0, 1], ["#5A6675", "#B8892E"])} strokeWidth={5} />
            {[R.x + 90, R.x + R.w - 90].map((x) => (
              <line key={x} x1={x} y1={R.y + R.h} x2={x} y2={R.y + R.h + 34} stroke="#5A6675" strokeWidth={8} strokeLinecap="round" />
            ))}
            <g style={{ filter: ouro > 0.05 ? `drop-shadow(0 0 ${6 + ouro * 12 + imp.pulse * 60}px ${KIN.gold})` : undefined }}>
              {Array.from({ length: N }, (_, i) => {
                const nasce = interpolate(frame, [i * 4, i * 4 + 10], [0.55, 1], { ...clamp, easing: SNAP });
                const y = slabY(i);
                const ocupada = frame >= chega(i);
                const pop = interpolate(frame, [chega(i), chega(i) + 5, chega(i) + 12], [0, 1, 0], clamp);
                const led = 0.35 + 0.65 * Math.abs(Math.sin(frame / 7 + i * 1.7));
                return (
                  <g key={i} opacity={nasce}>
                    <rect x={R.x + SLAB.pad} y={y} width={R.w - SLAB.pad * 2} height={SLAB.h} rx={12}
                      fill={ouro > 0 ? `rgba(255,194,75,${0.07 + ouro * 0.09})` : "rgba(138,148,163,0.05)"}
                      stroke={corLaje} strokeWidth={4.5} />
                    <circle cx={R.x + 62} cy={y + SLAB.h / 2} r={20} fill="none" stroke={ocupada ? KIN.cyan : corLaje}
                      strokeWidth={3.5} strokeDasharray={ocupada ? undefined : "7 7"} opacity={ocupada ? 1 : 0.7} />
                    {pop > 0 ? <circle cx={R.x + 62} cy={y + SLAB.h / 2} r={20 + pop * 26} fill="none" stroke={KIN.cyan} strokeWidth={3} opacity={pop} /> : null}
                    {[0, 1, 2, 3, 4, 5].map((k) => (
                      <line key={k} x1={R.x + 120 + k * 34} y1={y + 30} x2={R.x + 120 + k * 34} y2={y + SLAB.h - 30}
                        stroke={ocupada ? KIN.cyan : corLaje} strokeWidth={3.5} strokeLinecap="round"
                        opacity={ocupada ? 0.55 + 0.45 * Math.abs(Math.sin(frame / 5 + k)) : 0.5} />
                    ))}
                    {[0, 1, 2].map((k) => (
                      <circle key={k} cx={R.x + R.w - 150 + k * 34} cy={y + SLAB.h / 2} r={8}
                        fill={ocupada ? KIN.cyan : k === 0 ? KIN.green : corLaje}
                        opacity={k === 0 || ocupada ? led : 0.45} />
                    ))}
                  </g>
                );
              })}
            </g>
            {frame >= fOuro ? (
              <g clipPath="url(#vo-lajes)">
                <rect x={R.x - 200 + (brilho / 56) * (R.w + 400)} y={R.y} width={170} height={R.h}
                  fill="url(#vo-brilho)" transform={`skewX(-18)`} style={{ transformOrigin: "1050px 550px" }} />
              </g>
            ) : null}
            {barrado > 0 ? (
              <line x1={R.x - 14} y1={R.y + 40} x2={R.x - 14} y2={R.y + R.h - 40} stroke={KIN.red} strokeWidth={9}
                strokeLinecap="round" opacity={barrado * (0.6 + 0.4 * Math.abs(Math.sin(frame / 3)))}
                style={{ filter: `drop-shadow(0 0 14px ${KIN.red})` }} />
            ) : null}
          </g>

          <text x={1050} y={128} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800}
            fontSize={72} letterSpacing={6} fill={interpolateColors(ouro, [0, 1], [KIN.paper, KIN.gold])} opacity={op(fVps, 6)}>
            VPS
          </text>

          <g transform={`rotate(${balanco * (1 - estica * 0.7)} 1300 236)`}>
            <path d={`M1300 236 Q1370 ${lerp(250, 200, estica)} 1452 ${tagTop + 44}`} fill="none" stroke={KIN.ink} strokeWidth={4} strokeLinecap="round" />
            <circle cx={1300} cy={236} r={9} fill={KIN.ink} />
            <path
              d={`M1420 ${tagTop + 44} L1472 ${tagTop} H1820 Q1840 ${tagTop} 1840 ${tagTop + 20} V520 Q1840 540 1820 540 H1472 L1420 496 Z`}
              fill="rgba(59,208,122,0.08)" stroke={girando ? KIN.red : KIN.green} strokeWidth={5} strokeLinejoin="round"
              style={{ filter: `drop-shadow(0 0 10px ${girando ? KIN.red : KIN.green})` }} />
            <circle cx={1452} cy={tagTop + 44} r={11} fill={KIN.bg} stroke={girando ? KIN.red : KIN.green} strokeWidth={4} />
            {frame < fPreco ? (
              [0, 1].map((k) => (
                <line key={k} x1={1520} y1={410 + k * 44} x2={1780 - k * 90} y2={410 + k * 44} stroke={KIN.green}
                  strokeWidth={5} strokeLinecap="round" strokeDasharray="14 12" opacity={0.35 + 0.2 * Math.sin(frame / 6 + k)} />
              ))
            ) : (
              <>
                <text x={1650} y={420} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800}
                  fontSize={104} fill={KIN.paper} filter={blurNum > 0.2 ? "url(#vo-blur)" : undefined}
                  style={{ fontVariantNumeric: "tabular-nums" }}>
                  {br(valor)}
                </text>
                <text x={1812} y={500} textAnchor="end" dominantBaseline="central" fontFamily={SANS} fontWeight={600}
                  fontSize={40} fill={KIN.green} opacity={op(fMes, 6)}>
                  /mês
                </text>
              </>
            )}
            {seta > 0 ? (
              <g opacity={seta} transform={`translate(0 ${-setaLoop * 14})`} style={{ filter: `drop-shadow(0 0 10px ${KIN.red})` }}>
                <path d={`M1650 ${tagTop + 180} V${tagTop + 180 - 120 * seta}`} stroke={KIN.red} strokeWidth={12} strokeLinecap="round" />
                <path d={`M1606 ${tagTop + 104} L1650 ${tagTop + 50} L1694 ${tagTop + 104}`} fill="none" stroke={KIN.red}
                  strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            ) : null}
          </g>

          <text x={400} y={452} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800}
            fontSize={60} letterSpacing={4} fill={KIN.cyan} opacity={op(fDemanda, 6)}>
            DEMANDA
          </text>
          {frame >= fDemanda ? (
            <line x1={60} y1={FILA_Y + 46} x2={lerp(60, FRENTE + 30, op(fDemanda, 30))} y2={FILA_Y + 46} stroke={KIN.cyan}
              strokeWidth={3} strokeDasharray="4 14" strokeLinecap="round" opacity={0.5} />
          ) : null}
          {dots.map((d, i) =>
            d.on ? (
              <g key={i} transform={`translate(${d.x + (d.fora && barrado ? Math.sin(frame * 1.3 + i) * 3 * barrado : 0)} ${d.y + Math.sin(frame / 6 + i) * 4})`}
                style={{ filter: `drop-shadow(0 0 10px ${d.fora ? corFora : KIN.cyan})` }}>
                <circle r={17} fill={d.fora ? corFora : KIN.cyan} opacity={0.22} />
                <circle r={17} fill="none" stroke={d.fora ? corFora : KIN.cyan} strokeWidth={4} />
                <circle r={6} fill={d.fora ? corFora : KIN.cyan} />
              </g>
            ) : null,
          )}
        </g>
      </svg>

      <div style={{ position: "absolute", left: 1050, top: 550, width: 0, height: 0 }}>
        {frame >= fOuro && frame < fOuro + 34 ? (
          <Ricochet frame={frame} fps={fps} impactFrame={fOuro} colors={[KIN.gold, "#FFF3C9"]} count={18} spread={330} />
        ) : null}
      </div>
      <Flash opacity={imp.flash} color={KIN.gold} at="55% 50%" />
      <Flash opacity={imp2.flash * 0.5} color={KIN.red} at="30% 52%" />
      {durF < 0 ? null : null}
    </AbsoluteFill>
  );
};

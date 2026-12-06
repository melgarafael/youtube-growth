import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, useImpact } from "./fx";
import { Chao, FASE_VPS, LAJE, Laje, MORTO, Onda, lajeGeo } from "./lajeVps";
import { Glifo } from "./glifosV2";

export const aMoedaSoPousaNoAcesoSchema = z.object({
  durF: z.number().default(264),
  transparent: z.boolean().default(true),

  impactFrame: z.number().default(196),

  ancoraF: z.number().default(12),
  fadeInF: z.number().default(4),
  fadeOutF: z.number().default(12),

  zonaX: z.number().default(1540),
  zonaY: z.number().default(40),
  zonaW: z.number().default(360),
  zonaH: z.number().default(420),

  lajeCx: z.number().default(1712),
  lajeY: z.number().default(300),
  lajeW: z.number().default(290),

  corpoOp: z.number().default(0.9),
  lajeAssentaDy: z.number().default(26),
  lajeDrawF: z.number().default(9),
  laminaF: z.number().default(3),
  laminaStaggerF: z.number().default(2),
  nLaminas: z.number().default(6),

  ondaCadenciaF: z.number().default(30),
  ondaVidaF: z.number().default(45),
  ondaR0: z.number().default(26),
  ondaR1: z.number().default(120),
  ondaEscalaX: z.number().default(1.25),
  ondaEscalaY: z.number().default(0.42),

  rotulo: z.string().default(""),
  rotuloX: z.number().default(1712),
  rotuloY: z.number().default(400),
  rotuloTam: z.number().default(40),

  laptopX: z.number().default(1706),
  laptopY: z.number().default(148),
  laptopTam: z.number().default(216),

  laptopSw: z.number().default(8),
  laptopF: z.number().default(78),
  laptopDrawF: z.number().default(14),
  telaAcendeF: z.number().default(107),
  telaLaminas: z.number().default(4),
  drenaF: z.number().default(150),
  drenaStaggerF: z.number().default(2),
  laptopAfunda: z.number().default(8),
  laptopSaiF: z.number().default(232),
  laptopSaiDurF: z.number().default(6),

  moedaR: z.number().default(24),
  moedaNasceF: z.number().default(172),
  moedaBateF: z.number().default(183),
  moedaCaiFimF: z.number().default(191),
  moedaEntraX: z.number().default(1570),
  moedaEntraY: z.number().default(222),
  moedaBateX: z.number().default(1614),
  moedaBateY: z.number().default(130),
  moedaCaiX: z.number().default(1866),
  moedaCaiY: z.number().default(392),
  moedaPousaX: z.number().default(1790),
  moedaPousaY: z.number().default(276),
  moedaGiroHz: z.number().default(2.6),

  corLaje: z.string().default(KIN.gold),
  corOnda: z.string().default(KIN.green),
  corLaptop: z.string().default(KIN.cyan),
  corTela: z.string().default(KIN.green),
  corMoeda: z.string().default(KIN.gold),
  corRotulo: z.string().default(KIN.gold),
});
export type AMoedaSoPousaNoAcesoProps = z.infer<typeof aMoedaSoPousaNoAcesoSchema>;
export const aMoedaSoPousaNoAcesoDefaults: AMoedaSoPousaNoAcesoProps =
  aMoedaSoPousaNoAcesoSchema.parse({});

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const bez2 = (
  p0: { x: number; y: number }, c: { x: number; y: number }, p1: { x: number; y: number }, t: number,
) => ({
  x: (1 - t) ** 2 * p0.x + 2 * (1 - t) * t * c.x + t * t * p1.x,
  y: (1 - t) ** 2 * p0.y + 2 * (1 - t) * t * c.y + t * t * p1.y,
});

export const MotionAMoedaSoPousaNoAceso: React.FC<AMoedaSoPousaNoAcesoProps> = ({
  durF, transparent, impactFrame, ancoraF, fadeInF, fadeOutF,
  zonaX, zonaY, zonaW, zonaH,
  lajeCx, lajeY, lajeW, corpoOp, lajeAssentaDy, lajeDrawF, laminaF, laminaStaggerF, nLaminas,
  ondaCadenciaF, ondaVidaF, ondaR0, ondaR1, ondaEscalaX, ondaEscalaY,
  rotulo, rotuloX, rotuloY, rotuloTam,
  laptopX, laptopY, laptopTam, laptopSw, laptopF, laptopDrawF, telaAcendeF, telaLaminas,
  drenaF, drenaStaggerF, laptopAfunda, laptopSaiF, laptopSaiDurF,
  moedaR, moedaNasceF, moedaBateF, moedaCaiFimF,
  moedaEntraX, moedaEntraY, moedaBateX, moedaBateY, moedaCaiX, moedaCaiY,
  moedaPousaX, moedaPousaY, moedaGiroHz,
  corLaje, corOnda, corLaptop, corTela, corMoeda, corRotulo,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrada = interpolate(frame, [0, fadeInF], [0, 1], clamp);
  const fade = interpolate(frame, [durF - fadeOutF, durF - 2], [1, 0], clamp);
  const vida = entrada * fade;

  const imp = useImpact(frame, fps, impactFrame, { shake: 3.0, flashDur: 7, pulse: 0.11 });

  const g = lajeGeo(lajeCx, lajeY, lajeW);
  const assenta = interpolate(frame, [0, lajeDrawF], [0, 1], { ...clamp, easing: OUT });
  const lajeDy = lajeAssentaDy * (1 - assenta);
  const lajeP = interpolate(frame, [0, lajeDrawF], [0.25, 1], { ...clamp, easing: OUT });
  const faseAcesa = FASE_VPS.acesa;

  const laminas = Array.from({ length: nLaminas }, (_, i) => {
    const u = (i + 0.5) / nLaminas;
    const on = interpolate(frame, [laminaF + i * laminaStaggerF, laminaF + i * laminaStaggerF + 4],
      [0, 1], { ...clamp, easing: OUT });
    return {
      x1: lerp(g.x0, g.x1, u), y1: g.y, x2: lerp(g.xf0, g.xf1, u), y2: g.yf, on,
    };
  });

  const ondas: { t: number; forte: number }[] = [];
  for (let s = ancoraF; s < durF; s += ondaCadenciaF) {
    const t = (frame - s) / ondaVidaF;
    if (t > 0 && t < 1) ondas.push({ t, forte: 0 });
  }
  const tForte = (frame - impactFrame) / ondaVidaF;
  if (tForte > 0 && tForte < 1) ondas.push({ t: tForte, forte: 1 });
  const ondaCx = g.centro.x;
  const ondaCy = g.y + 5;

  const rotP = interpolate(frame, [ancoraF - 5, ancoraF - 1], [0, 1], { ...clamp, easing: OUT });
  const rotEscala = interpolate(frame, [ancoraF - 6, ancoraF - 2, ancoraF, ancoraF + 3],
    [0.7, 1.09, 1.02, 1], clamp);
  const rotDy = interpolate(frame, [ancoraF - 6, ancoraF], [10, 0], { ...clamp, easing: OUT });

  const lapP = interpolate(frame, [laptopF, laptopF + laptopDrawF], [0, 1], { ...clamp, easing: OUT });
  const morte = interpolate(frame, [drenaF, drenaF + 14], [0, 1], { ...clamp, easing: OUT });
  const afunda = interpolate(frame, [drenaF, drenaF + 16], [0, laptopAfunda], { ...clamp, easing: OUT });
  const lapSai = interpolate(frame, [laptopSaiF, laptopSaiF + laptopSaiDurF], [1, 0], clamp);
  const lapOp = Math.min(lapP, lapSai);

  const s = laptopTam / 24;
  const telaX = laptopX - laptopTam / 2 + 4.6 * s;
  const telaY = laptopY - laptopTam / 2 + 4.4 * s;
  const telaW = 14.8 * s;
  const telaH = 10 * s;

  const gx = (u: number) => laptopX - laptopTam / 2 + u * s;
  const gy = (v: number) => laptopY - laptopTam / 2 + v * s;
  const baseD = `M${gx(2.6)} ${gy(19.4)} L${gx(5.2)} ${gy(14.4)} H${gx(18.8)} L${gx(21.4)} ${gy(19.4)} Z`;

  const pesoLaptop = (laptopSw * 24) / laptopTam;
  const acende = interpolate(frame, [telaAcendeF - 6, telaAcendeF], [0, 1], { ...clamp, easing: OUT });

  const ordemDreno = Array.from({ length: telaLaminas }, (_, i) => i)
    .sort((a, b) => Math.abs(a - (telaLaminas - 1) / 2) - Math.abs(b - (telaLaminas - 1) / 2));
  const telaLams = Array.from({ length: telaLaminas }, (_, i) => {
    const ordem = ordemDreno.indexOf(i);
    const off = interpolate(frame, [drenaF + ordem * drenaStaggerF, drenaF + ordem * drenaStaggerF + 5],
      [1, 0], { ...clamp, easing: OUT });
    const h = (telaH - 8) / telaLaminas;
    return { y: telaY + 4 + i * h, h: h - 1, on: acende * off };
  });

  const moedaEm = (f: number) => {
    if (f <= moedaBateF) {
      const t = interpolate(f, [moedaNasceF, moedaBateF], [0, 1], clamp);
      const tt = 1 - (1 - t) ** 2;
      return bez2({ x: moedaEntraX, y: moedaEntraY },
        { x: lerp(moedaEntraX, moedaBateX, 0.45), y: moedaBateY - 44 },
        { x: moedaBateX, y: moedaBateY }, tt);
    }
    if (f <= moedaCaiFimF) {
      const t = interpolate(f, [moedaBateF, moedaCaiFimF], [0, 1], clamp);
      const p = bez2({ x: moedaBateX, y: moedaBateY },
        { x: moedaBateX + 26, y: lerp(moedaBateY, moedaCaiY, 0.72) },
        { x: moedaCaiX, y: moedaCaiY }, t * t);

      return { x: p.x + Math.sin(t * Math.PI * 3) * 9 * (1 - t), y: p.y };
    }
    const t = interpolate(f, [moedaCaiFimF, impactFrame], [0, 1], clamp);
    const tt = t ** 1.9;
    return { x: lerp(moedaCaiX, moedaPousaX, tt), y: lerp(moedaCaiY, moedaPousaY, tt) };
  };
  const moedaViva = frame >= moedaNasceF;
  const pos = frame <= impactFrame ? moedaEm(frame) : { x: moedaPousaX, y: moedaPousaY };
  const nascendo = interpolate(frame, [moedaNasceF, moedaNasceF + 4], [0, 1], clamp);

  const giroT = Math.min(frame, impactFrame + 6);
  const giro = giroT * moedaGiroHz * 0.18;
  const paraDeGirar = interpolate(frame, [impactFrame, impactFrame + 6], [1, 0], clamp);
  const achata = Math.max(0.2, Math.abs(Math.cos(giro)) * paraDeGirar + (1 - paraDeGirar));
  const pousa = interpolate(frame, [impactFrame, impactFrame + 4, impactFrame + 10],
    [1.2, 0.93, 1], clamp);
  const escalaMoeda = (frame >= impactFrame ? pousa : 1) * nascendo;
  const velocidade = Math.hypot(pos.x - moedaEm(frame - 1).x, pos.y - moedaEm(frame - 1).y);
  const rastro = frame > moedaNasceF && frame < impactFrame && velocidade > 4
    ? [1.6, 3.2, 4.8].map((d) => ({ p: moedaEm(frame - d), op: 0.34 - d * 0.055 }))
    : [];

  const clipId = "moeda-zona";
  const glowId = "moeda-glow";
  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
           style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <clipPath id={clipId}>
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
          <filter id={glowId} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="3.4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="moeda-flash">
            <stop offset="0" stopColor="#FFF3D6" stopOpacity="0.95" />
            <stop offset="0.55" stopColor={corLaje} stopOpacity="0.35" />
            <stop offset="1" stopColor={corLaje} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="moeda-face" x1="0" y1="0" x2="0.2" y2="1">
            <stop offset="0" stopColor="#FFE6AE" />
            <stop offset="0.55" stopColor={corMoeda} />
            <stop offset="1" stopColor="#C88A22" />
          </linearGradient>
        </defs>

        <g clipPath={`url(#${clipId})`} opacity={vida}
           transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
          <g transform={`translate(${ondaCx} ${ondaCy}) scale(${ondaEscalaX} ${ondaEscalaY}) translate(${-ondaCx} ${-ondaCy})`}>
            {ondas.map((o, i) => {

              const r1 = ondaR1 * (1 + 0.18 * o.forte);
              const r = ondaR0 + (r1 - ondaR0) * OUT(o.t);
              return (
                <g key={i}>
                  <circle cx={ondaCx} cy={ondaCy} r={r} fill="none" stroke={KIN.bg}
                          strokeWidth={7 + 2 * o.forte} opacity={0.5 * (1 - o.t)} />
                  <Onda x={ondaCx} y={ondaCy} r0={ondaR0} r1={r1}
                        t={o.t} cor={corOnda} sw={2.8 + 1.6 * o.forte} opMax={0.62 + 0.38 * o.forte} />
                </g>
              );
            })}
          </g>

          <g transform={`translate(0 ${lajeDy}) translate(${g.centro.x} ${g.centro.y}) scale(${1 + imp.pulse * 0.5}) translate(${-g.centro.x} ${-g.centro.y})`}>
            {g.pes.map((pe, i) => (
              <line key={i} x1={pe.x} y1={pe.y0} x2={pe.x} y2={pe.y1} stroke={KIN.bg}
                    strokeWidth={9} opacity={corpoOp * 0.6 * assenta} strokeLinecap="round" />
            ))}
            <line x1={g.x0 - 14} y1={g.pes[0]!.y1 + 6} x2={g.xf1 + 14} y2={g.pes[0]!.y1 + 6}
                  stroke={KIN.bg} strokeWidth={8} opacity={corpoOp * 0.55 * assenta} strokeLinecap="round" />
            <path d={g.d} fill={KIN.bg} opacity={corpoOp * Math.min(1, assenta * 1.6)} />
            <path d={g.d} fill="none" stroke={KIN.bg} strokeWidth={12} strokeLinejoin="round"
                  opacity={corpoOp * 0.55 * Math.min(1, assenta * 1.6)} />
            <Chao x0={g.x0 - 10} x1={g.xf1 + 10} y={g.pes[0]!.y1 + 6} p={assenta} />
            <Laje g={g} p={lajeP} estado="solida"
                  costura={faseAcesa.costura * Math.min(1, assenta * 1.4)}
                  corCostura={faseAcesa.corCostura} grade={faseAcesa.grade * 0.5}
                  cor={corLaje} sw={LAJE.sw} />
            {laminas.map((l, i) => (
              l.on <= 0.01 ? null : (
                <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2}
                      stroke={corLaje} strokeWidth={3} strokeLinecap="round"
                      opacity={0.35 + 0.5 * l.on} />
              )
            ))}
          </g>

          {rotulo !== "" && rotP > 0.01 && (
            <text x={rotuloX} y={rotuloY + rotDy} textAnchor="middle"
                  fontFamily="Inter, system-ui, -apple-system, sans-serif"
                  fontWeight={800} fontSize={rotuloTam} letterSpacing={0.6}
                  fill={corRotulo} stroke={KIN.bg} strokeWidth={9} paintOrder="stroke"
                  strokeLinejoin="round" opacity={rotP}
                  transform={`translate(${rotuloX} ${rotuloY}) scale(${rotEscala}) translate(${-rotuloX} ${-rotuloY})`}>
              {rotulo}
            </text>
          )}

          {lapOp > 0.005 && (
            <g opacity={lapOp} transform={`translate(0 ${afunda})`}>
              <rect x={telaX} y={telaY} width={telaW} height={telaH} rx={1.2 * s}
                    fill={KIN.bg} opacity={corpoOp * lapP} />
              <path d={baseD} fill={KIN.bg} opacity={corpoOp * lapP} />
              <Glifo nome="laptop" cor={KIN.bg} tam={laptopTam} x={laptopX} y={laptopY}
                     peso={pesoLaptop * 1.9} opacidade={0.5 * lapP} />
              {telaLams.map((l, i) => (
                l.on <= 0.01 ? null : (
                  <rect key={i} x={telaX + 4} y={l.y} width={telaW - 8} height={l.h} rx={2}
                        fill={corTela} opacity={0.16 + 0.62 * l.on} />
                )
              ))}
              <Glifo nome="laptop" cor={corLaptop} tam={laptopTam} x={laptopX} y={laptopY}
                     peso={pesoLaptop} opacidade={(1 - morte) * Math.min(1, lapP * 1.2)} />
              <Glifo nome="laptop" cor={MORTO} tam={laptopTam} x={laptopX} y={laptopY}
                     peso={pesoLaptop} opacidade={morte} />
            </g>
          )}

          {moedaViva && (
            <g>
              {rastro.map((r, i) => (
                <ellipse key={i} cx={r.p.x} cy={r.p.y} rx={moedaR * achata} ry={moedaR}
                         fill={corMoeda} opacity={Math.max(0, r.op)} />
              ))}
              <g transform={`translate(${pos.x} ${pos.y}) scale(${escalaMoeda})`}
                 filter={frame >= impactFrame ? `url(#${glowId})` : undefined}>
                <ellipse rx={moedaR * achata} ry={moedaR} fill="url(#moeda-face)" />
                <ellipse rx={moedaR * achata} ry={moedaR} fill="none" stroke="#8A5E12"
                         strokeWidth={2} opacity={0.85} />
                <ellipse rx={moedaR * achata * 0.58} ry={moedaR * 0.58} fill="none"
                         stroke="#8A5E12" strokeWidth={2} opacity={0.55 * achata} />
              </g>
            </g>
          )}

          {imp.flash > 0.01 && (
            <circle cx={moedaPousaX} cy={moedaPousaY} r={96} fill="url(#moeda-flash)"
                    opacity={imp.flash} style={{ mixBlendMode: "screen" }} />
          )}
        </g>
      </svg>

      <div style={{ position: "absolute", left: moedaPousaX, top: moedaPousaY, width: 0, height: 0, opacity: vida }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
                  colors={[corMoeda, corOnda]} count={10} spread={58} />
      </div>
    </AbsoluteFill>
  );
};

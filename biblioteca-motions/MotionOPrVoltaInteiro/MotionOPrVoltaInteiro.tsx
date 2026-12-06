import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, OUT, Ricochet, SNAP, SUCK, clamp, useImpact } from "./fx";
import { Moldura, Nucleo, TC, TerminalDefs, Varredura, glowUrl } from "./terminalCodex";

export const oPrVoltaInteiroSchema = z.object({
  durF: z.number().default(210),

  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),
  fadeInF: z.number().default(5),

  fadeOutF: z.number().default(8),

  zonaX: z.number().default(220),
  zonaY: z.number().default(215),
  zonaW: z.number().default(1470),
  zonaH: z.number().default(147),

  bancadaX: z.array(z.number()).default([620, 960, 1300]),

  bancadaGrande: z.array(z.number()).default([1, 1, 0]),
  bancadaCy: z.number().default(322),
  bancadaW: z.number().default(112),
  bancadaH: z.number().default(52),
  bancadaEscGrande: z.number().default(1.22),
  bancadaStaggerF: z.number().default(3),
  bancadaEntraF: z.number().default(4),
  nucleoD: z.number().default(22),

  lajeW: z.number().default(120),
  lajeH: z.number().default(18),

  lajeFolga: z.number().default(1),

  fSai1: z.number().default(44),
  fChegaMeio: z.number().default(68),
  costuraF: z.number().default(12),
  fSaiMeio: z.number().default(86),
  fChegaDir: z.number().default(94),
  viraF: z.number().default(6),
  fCostura2: z.number().default(96),
  fVolta: z.number().default(112),

  fAssenta: z.number().default(133),

  fNasce2: z.number().default(162),

  fFimVoo2: z.number().default(214),

  flechaCurta: z.number().default(44),

  flechaLonga: z.number().default(46),

  corLaje: z.string().default(KIN.gold),
  corCostura: z.string().default(KIN.green),
  corBancada: z.string().default(KIN.gold),
  corNucleo: z.string().default(KIN.cyan),

  corTrinca: z.string().default("#EDE9DF"),

  corAureola: z.string().default(KIN.paper),
});

export type OPrVoltaInteiroProps = z.infer<typeof oPrVoltaInteiroSchema>;
export const oPrVoltaInteiroDefaults: OPrVoltaInteiroProps = oPrVoltaInteiroSchema.parse({});

const cl01 = (v: number) => Math.max(0, Math.min(1, v));

const bump = (f: number, at: number, dur: number) =>
  f < at || f > at + dur ? 0 : Math.sin(((f - at) / dur) * Math.PI);

const arco = (x0: number, x1: number, y0: number, y1: number, fl: number, u: number) => ({
  x: x0 + (x1 - x0) * u,
  y: y0 + (y1 - y0) * u - 4 * fl * u * (1 - u),
});

type Voo = { x: number; y: number; u: number; v: number };

const voo = (
  f: number, fDe: number, fAte: number,
  x0: number, x1: number, y0: number, y1: number, fl: number,
  suave: boolean,
): Voo => {
  const e = suave ? { ...clamp, easing: SUCK } : clamp;
  const u = interpolate(f, [fDe, fAte], [0, 1], e);
  const un = interpolate(f + 1, [fDe, fAte], [0, 1], e);
  const a = arco(x0, x1, y0, y1, fl, u);
  const b = arco(x0, x1, y0, y1, fl, un);
  return { x: a.x, y: a.y, u, v: Math.hypot(b.x - a.x, b.y - a.y) };
};

const D_FRENTE = "M-34 -9 L-27 -3 L-36 2 L-29 9";
const D_VERSO = "M28 -9 L35 -3 L26 2 L33 9";
const PONTOS_FRENTE: [number, number][] = [[-30.5, -6], [-31.5, -0.5], [-32.5, 5.5]];
const PONTOS_VERSO: [number, number][] = [[31.5, -6], [30.5, -0.5], [29.5, 5.5]];

const Peca: React.FC<{
  w: number; h: number;
   trincaF: number; trincaV: number;
   costuraF: number; costuraV: number;
   acende: number;
  esc: number; op: number;
  corLaje: string; corCostura: string; corTrinca: string; corAureola: string;
}> = ({ w, h, trincaF, trincaV, costuraF, costuraV, acende, esc, op,
        corLaje, corCostura, corTrinca, corAureola }) => {
  if (op <= 0.005) return null;
  const costura = (
    d: string, pontos: [number, number][], t: number,
  ) =>
    t <= 0.004 ? null : (
      <g>
        <path d={d} pathLength={100} fill="none" stroke={corCostura}
              strokeWidth={2.6 + 1.4 * acende} strokeLinecap="round" strokeLinejoin="round"
              strokeDasharray="100" strokeDashoffset={100 * (1 - t)}
              strokeOpacity={0.85 + 0.15 * acende} filter={glowUrl} />
        {pontos.map(([px, py], i) => {
          const on = cl01((t - (i + 0.4) / pontos.length) * 5);
          return on <= 0.02 ? null : (
            <rect key={`st${i}`} x={px - 7} y={py - 1.2} width={14} height={2.4} rx={1.2}
                  fill={corCostura} opacity={(0.6 + 0.4 * acende) * on} />
          );
        })}
      </g>
    );
  return (
    <g transform={`scale(${esc.toFixed(4)})`} opacity={op}>
      <rect x={-w / 2 - 3} y={-h / 2 - 3} width={w + 6} height={h + 6} rx={6}
            fill="none" stroke={corAureola} strokeWidth={3} strokeOpacity={0.4} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={4} fill={KIN.bg} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={4} fill="none"
            stroke={corLaje} strokeWidth={2.4} strokeOpacity={0.95} filter={glowUrl} />
      <rect x={-w / 2 + 8} y={-h / 2 + 5} width={w - 16} height={h - 10} rx={2}
            fill={corLaje} opacity={0.22} />
      {trincaF > 0.01 && (
        <path d={D_FRENTE} fill="none" stroke={corTrinca} strokeWidth={3.2}
              strokeLinecap="round" strokeLinejoin="round" strokeOpacity={trincaF} />
      )}
      {trincaV > 0.01 && (
        <path d={D_VERSO} fill="none" stroke={corTrinca} strokeWidth={3.2}
              strokeLinecap="round" strokeLinejoin="round" strokeOpacity={trincaV} />
      )}
      {costura(D_FRENTE, PONTOS_FRENTE, costuraF)}
      {costura(D_VERSO, PONTOS_VERSO, costuraV)}
    </g>
  );
};

export const MotionOPrVoltaInteiro: React.FC<OPrVoltaInteiroProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fade = Math.min(
    interpolate(frame, [0, p.fadeInF], [0, 1], { ...clamp, easing: OUT }),
    interpolate(frame, [p.durF - p.fadeOutF - 1, p.durF - 1], [1, 0], clamp),
  );

  const impNasce = useImpact(frame, fps, p.impactFrame, { shake: 1.6, pulse: 0.14 });
  const impAssenta = useImpact(frame, fps, p.fAssenta, { shake: 4, pulse: 0.12 });
  const sx = impNasce.shakeX * 0.5 + impAssenta.shakeX;
  const sy = impNasce.shakeY * 0.5 + impAssenta.shakeY;

  const bancadas = p.bancadaX.map((x, i) => {
    const esc = (p.bancadaGrande[i] ?? 0) > 0.5 ? p.bancadaEscGrande : 1;
    const w = p.bancadaW * esc;
    const h = p.bancadaH * esc;
    const tampo = p.bancadaCy - h / 2;
    return { i, x, w, h, esc, tampo, pouso: tampo - p.lajeH / 2 - p.lajeFolga };
  });
  const B0 = bancadas[0]!, B1 = bancadas[1]!, B2 = bancadas[2]!;

  const c1 = interpolate(frame, [p.fChegaMeio, p.fChegaMeio + p.costuraF], [0, 1],
                         { ...clamp, easing: OUT });
  const c2 = interpolate(frame, [p.fCostura2, p.fCostura2 + p.costuraF], [0, 1],
                         { ...clamp, easing: OUT });
  const fFlash1 = p.fChegaMeio + p.costuraF;
  const fFlash2 = p.fCostura2 + p.costuraF;

  const flashCostura =
    frame === fFlash1 || frame === fFlash2 ? 1
      : frame === fFlash1 + 1 || frame === fFlash2 + 1 ? 0.4 : 0;

  const vira = cl01((frame - p.fChegaDir) / p.viraF);
  const escVira = frame < p.fChegaDir || frame > p.fChegaDir + p.viraF
    ? 1 : Math.max(0.06, Math.abs(Math.cos(vira * Math.PI)));

  const versoVisivel = frame >= p.fChegaDir + p.viraF / 2 ? 1 : 0;

  let l1: { x: number; y: number; blur: number; esc: number; op: number } | null = null;
  if (frame >= p.impactFrame - 3) {
    const nasce = interpolate(frame, [p.impactFrame - 3, p.impactFrame], [0, 1],
                              { ...clamp, easing: SNAP });
    let pos: Voo;
    if (frame < p.fSai1) pos = { x: B0.x, y: B0.pouso, u: 0, v: 0 };
    else if (frame < p.fChegaMeio)
      pos = voo(frame, p.fSai1, p.fChegaMeio, B0.x, B1.x, B0.pouso, B1.pouso, p.flechaCurta, true);
    else if (frame < p.fSaiMeio) pos = { x: B1.x, y: B1.pouso, u: 1, v: 0 };
    else if (frame < p.fChegaDir)
      pos = voo(frame, p.fSaiMeio, p.fChegaDir, B1.x, B2.x, B1.pouso, B2.pouso, p.flechaCurta, true);
    else if (frame < p.fVolta) pos = { x: B2.x, y: B2.pouso, u: 1, v: 0 };
    else
      pos = voo(frame, p.fVolta, p.fAssenta, B2.x, B0.x, B2.pouso, B0.pouso, p.flechaLonga, true);

    const encaixa = interpolate(frame, [p.fAssenta, p.fAssenta + 8], [0, 3], clamp);
    l1 = {
      x: pos.x,
      y: pos.y + encaixa,
      blur: Math.min(7, pos.v * 0.13),
      esc: (0.5 + 0.5 * nasce) * (1 + impNasce.pulse * 0.8 + impAssenta.pulse),
      op: Math.min(1, nasce * 1.6),
    };
  }

  let l2: { x: number; y: number; blur: number; esc: number; op: number } | null = null;
  if (frame >= p.fNasce2 - 3) {
    const nasce = interpolate(frame, [p.fNasce2 - 3, p.fNasce2 + 2], [0, 1],
                              { ...clamp, easing: SNAP });
    const pos = voo(frame, p.fNasce2, p.fFimVoo2, B0.x, B1.x, B0.pouso, B1.pouso,
                    p.flechaCurta, false);
    l2 = { x: pos.x, y: pos.y, blur: Math.min(7, pos.v * 0.13), esc: 0.5 + 0.5 * nasce,
           op: Math.min(1, nasce * 1.6) };
  }

  const docada =
    frame >= p.fAssenta ? 0
      : frame >= p.fVolta ? -1
        : frame >= p.fChegaDir ? 2
          : frame >= p.fSaiMeio ? -1
            : frame >= p.fChegaMeio ? 1
              : frame >= p.fSai1 ? -1 : 0;
  const ativa = (i: number) =>
    i === docada || (i === 0 && frame >= p.fNasce2 - 6 && frame <= p.fNasce2 + 10);

  const acende = Math.max(flashCostura, bump(frame, p.fAssenta, 14));

  if (fade <= 0.004) return null;

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0 }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
          <TerminalDefs />
          <defs>
            <clipPath id="pv-zona">
              <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
            </clipPath>
            <filter id="pv-mb1" x="-70%" y="-120%" width="240%" height="340%">
              <feGaussianBlur stdDeviation={`${(l1?.blur ?? 0).toFixed(2)} 0.5`} />
            </filter>
            <filter id="pv-mb2" x="-70%" y="-120%" width="240%" height="340%">
              <feGaussianBlur stdDeviation={`${(l2?.blur ?? 0).toFixed(2)} 0.5`} />
            </filter>
            <filter id="pv-soft" x="-90%" y="-200%" width="280%" height="500%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
            <radialGradient id="pv-flash" gradientUnits="objectBoundingBox">
              <stop offset="0%" stopColor="#FFF6E2" stopOpacity={0.92} />
              <stop offset="52%" stopColor={KIN.gold} stopOpacity={0.24} />
              <stop offset="100%" stopColor={KIN.gold} stopOpacity={0} />
            </radialGradient>
          </defs>

          <g clipPath="url(#pv-zona)" opacity={fade}>
            <g transform={`translate(${sx.toFixed(2)} ${sy.toFixed(2)})`}>
              {bancadas.map((b) => {
                const f0 = b.i * p.bancadaStaggerF;

                const ent = interpolate(frame, [f0, f0 + p.bancadaEntraF], [0, 1],
                                        { ...clamp, easing: SNAP });
                if (ent <= 0.004) return null;
                const on = ativa(b.i);
                const a01 = interpolate(
                  frame, [0, 6], [0, 1], clamp,
                ) * (on ? 1 : 0.55);
                const ciclo = ((frame * (1 + b.i * 0.2) + b.i * 17) % (40 + b.i * 8)) / (40 + b.i * 8);
                const esc = 0.7 + 0.3 * ent;
                return (
                  <g key={`bc${b.i}`} opacity={Math.min(1, ent * 2.4)}
                     transform={`translate(${b.x} ${p.bancadaCy}) scale(${esc.toFixed(4)})`}>
                    {on && (
                      <rect x={-b.w / 2 - 8} y={-b.h / 2 - 8} width={b.w + 16} height={b.h + 16}
                            rx={16} fill={p.corBancada} opacity={0.15} filter="url(#pv-soft)" />
                    )}
                    <rect x={-b.w / 2} y={-b.h / 2} width={b.w} height={b.h} rx={TC.moldura.r}
                          fill={TC.moldura.fill} opacity={Math.min(1, ent * 2.6)} />
                    <g opacity={0.45 + 0.55 * a01}>
                      <Moldura x={0} y={0} w={b.w} h={b.h}
                               estado={on ? "trabalha" : "parada"} p={ent} linhas={0} sw={2.2} />
                    </g>
                    <g opacity={0.5 + 0.5 * a01}>
                      <Nucleo x={-b.w * 0.25} y={b.h * 0.173} d={p.nucleoD * b.esc}
                              estado="trabalha" p={ent} sw={1.7} cor={p.corNucleo} />
                    </g>
                    {on && (
                      <Varredura x0={-b.w / 2 + 10} x1={b.w / 2 - 10}
                                 yDe={-b.h / 2 + 6} yPara={b.h / 2 - 6}
                                 t={ciclo} sw={2} op={0.85} />
                    )}
                  </g>
                );
              })}

              {l2 && (
                <g transform={`translate(${l2.x.toFixed(1)} ${l2.y.toFixed(1)})`}
                   filter={l2.blur > 0.35 ? "url(#pv-mb2)" : undefined}>
                  <Peca w={p.lajeW} h={p.lajeH} trincaF={1} trincaV={0}
                        costuraF={0} costuraV={0} acende={0} esc={l2.esc} op={l2.op}
                        corLaje={p.corLaje} corCostura={p.corCostura}
                        corTrinca={p.corTrinca} corAureola={p.corAureola} />
                </g>
              )}

              {l1 && (
                <g transform={`translate(${l1.x.toFixed(1)} ${l1.y.toFixed(1)}) scale(${escVira.toFixed(3)} 1)`}
                   filter={l1.blur > 0.35 ? "url(#pv-mb1)" : undefined}>
                  <Peca w={p.lajeW} h={p.lajeH}
                        trincaF={1 - c1} trincaV={versoVisivel * (1 - c2)}
                        costuraF={c1} costuraV={versoVisivel * c2}
                        acende={acende} esc={l1.esc} op={l1.op}
                        corLaje={p.corLaje} corCostura={p.corCostura}
                        corTrinca={p.corTrinca} corAureola={p.corAureola} />
                </g>
              )}

              {impAssenta.flash > 0.005 && l1 && (
                <ellipse cx={B0.x} cy={l1.y} rx={170} ry={56} fill="url(#pv-flash)"
                         opacity={impAssenta.flash * 1.25} />
              )}
            </g>
          </g>
        </svg>

        <div style={{ position: "absolute", left: p.zonaX, top: p.zonaY, width: p.zonaW,
                      height: p.zonaH, overflow: "hidden", pointerEvents: "none" }}>
          <div
            style={{
              position: "absolute",
              left: B0.x - p.zonaX - 1,
              top: B0.pouso - p.zonaY - 1,
              width: 2,
              height: 2,
              opacity:
                fade *
                (1 - interpolate(frame, [p.fAssenta + 3, p.fAssenta + 12], [0, 1], clamp)),
            }}
          >
            <div style={{ transform: "scale(0.35)", transformOrigin: "0 0" }}>
              <Ricochet frame={frame} fps={fps} impactFrame={p.fAssenta}
                        colors={[p.corCostura, p.corLaje]} count={12} spread={40} />
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

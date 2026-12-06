import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, fit, Flash, KIN, OUT, PISO, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { SANS } from "./kitB3";

const G = {
  x0: 1398,
  gateX: 1672,
  mergeX: 1714,
  endX: 1820,
  destX: 1852,
  destY: 332,
  cardW: 60,
  cardH: 44,
  lanes: [200, 332, 464],
  rotuloW: 244,
  railFolga: 48,
};

const GLOW = { x: 1320, y: 20, w: 600, h: 600 };

const ZONA = { x: 1380, y: 40, w: 520, h: 520 };

const retaLen = G.mergeX - G.x0;
const ctrl = (y: number): [number, number][] => [
  [G.mergeX, y],
  [G.mergeX + 48, y],
  [G.endX - 44, G.destY],
  [G.endX, G.destY],
];
const curvaLen = (y: number) => Math.hypot(G.endX - G.mergeX, G.destY - y) * 1.14;
const kReta = (y: number) => retaLen / (retaLen + curvaLen(y));

const via = (y: number) => {
  const c = ctrl(y);
  return `M${G.x0} ${y}L${G.mergeX} ${y}C${c[1][0]} ${c[1][1]} ${c[2][0]} ${c[2][1]} ${c[3][0]} ${c[3][1]}`;
};

const ponto = (y: number, s: number) => {
  const k = kReta(y);
  const sc = Math.max(0, Math.min(1, s));
  if (sc <= k) return { x: G.x0 + (sc / k) * retaLen, y };
  const t = (sc - k) / (1 - k);
  const c = ctrl(y);
  const u = 1 - t;
  const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return {
    x: w[0] * c[0][0] + w[1] * c[1][0] + w[2] * c[2][0] + w[3] * c[3][0],
    y: w[0] * c[0][1] + w[1] * c[1][1] + w[2] * c[2][1] + w[3] * c[3][1],
  };
};

const sDaCancela = (y: number, muroW: number) =>
  ((G.gateX - muroW / 2 - 6 - G.x0) / retaLen) * kReta(y);

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Via = { y: number; rotulo: string; muroW: number; muroH: number; barras: number };
const VIAS: Via[] = [
  { y: G.lanes[0], rotulo: "alto ticket", muroW: 28, muroH: 78, barras: 3 },
  { y: G.lanes[1], rotulo: "baixo ticket", muroW: 20, muroH: 32, barras: 1 },
  { y: G.lanes[2], rotulo: "gratuito", muroW: 0, muroH: 0, barras: 0 },
];

const ROTULO_PX = Math.min(
  ...VIAS.map((v) => fit(v.rotulo.length, G.rotuloW, PISO, 34, 0.58)),
);

export const asTresPortasSchema = z.object({
  durF: z.number().int().default(120),
  impactFrame: z.number().int().default(24),
  fase: z.enum(["cancelas", "abertas"]).default("cancelas"),
  transparent: z.boolean().default(true),
  fadeOutF: z.number().int().default(8),

  haloR: z.number().default(6),
  haloBlur: z.number().default(6),
  haloOp: z.number().default(0.8),
  casing: z.number().default(7),

  rotulos: z.boolean().default(true),
});
export type AsTresPortasProps = z.infer<typeof asTresPortasSchema>;
export const asTresPortasDefaults: AsTresPortasProps = asTresPortasSchema.parse({});

export const MotionAsTresPortas: React.FC<AsTresPortasProps> = ({
  durF, impactFrame, fase, transparent, fadeOutF, haloR, haloBlur, haloOp, casing, rotulos,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const I = Math.max(6, impactFrame);
  const cancelas = fase === "cancelas";

  const fadeIn = interpolate(frame, [0, 5], [0, 1], { ...clamp, easing: SUCK });

  const fadeOut = Math.pow(
    interpolate(frame, [durF - fadeOutF, durF - 2], [1, 0], clamp),
    2.2,
  );
  const fade = fadeIn * fadeOut;
  const imp = useImpact(frame, fps, I, { shake: cancelas ? 3.4 : 2.4 });

  const nasce = (i: number) => Math.round(i * I * 0.22);
  const cresceF = Math.max(8, Math.round(I * 0.6));
  const desce1: [number, number] = [I - Math.round(I * 0.62), I];
  const desce2: [number, number] = [I - Math.round(I * 0.42), I - Math.round(I * 0.08)];
  const p1Sai = I - Math.round(I * 0.58);
  const p2Sai = I + Math.round(I * 0.58);
  const p2Bate = p2Sai + Math.max(6, Math.round(I * 0.64));
  const p3Sai = I + Math.round(I * 1.52);
  const p3Chega = p3Sai + Math.max(8, Math.round(I * 1.06));
  const levas3: [number, number][] = [
    [p3Sai, p3Chega],
    [p3Chega + 5, Math.max(p3Chega + 22, durF - fadeOutF - 3)],
  ];

  const sobeF: [number, number] = [I, I + Math.max(6, Math.round(I * 0.95))];
  const quebraF = I + Math.max(4, Math.round(I * 0.55));
  const goldF = I + Math.max(6, Math.round(I * 1.15));
  const fluxoF = I + Math.max(8, Math.round(I * 1.35));
  const fluxoN = [4, 5, 11];
  const fluxoVel = [0.015, 0.017, 0.024];
  const fluxoW = [2.6, 3.2, 5.4];
  const fluxoLen = [0.026, 0.032, 0.052];
  const fluxoOp = cancelas ? 0 : interpolate(frame, [fluxoF, fluxoF + 8], [0, 1], clamp);

  const abre = cancelas ? 0 : interpolate(frame, sobeF, [0, 1], { ...clamp, easing: SNAP });
  const someMuro = cancelas ? 1 : 1 - interpolate(frame, [quebraF, quebraF + 14], [0, 1], clamp);

  const estados = VIAS.map((v, i) => {
    const sGate = v.muroW > 0 ? sDaCancela(v.y, v.muroW) : 1;
    const nascimento = cancelas
      ? interpolate(frame, [nasce(i), nasce(i) + cresceF], [0, 1], { ...clamp, easing: SUCK })
      : 1;

    const descida =
      v.muroW === 0
        ? 0
        : cancelas
          ? interpolate(frame, i === 0 ? desce1 : desce2, [0, 1], {
              ...clamp,
              easing: i === 0 ? SUCK : SNAP,
            })
          : 1;

    const tetoZona = v.y - v.muroH - 64;
    const tetoVizinha = i === 0 ? Infinity : v.y - G.lanes[i - 1] - v.muroH - 30;
    const subida = Math.max(18, Math.min(v.muroH + 62, tetoZona, tetoVizinha));
    const muroDy = cancelas ? (1 - descida) * -42 : -subida * abre;
    const muroOp =
      v.muroW === 0
        ? 0
        : (cancelas ? interpolate(descida, [0, 0.35], [0, 1], clamp) : someMuro) * fade;

    let aceso = 0;
    let sPulso = -1;
    let dyPulso = 0;
    let vel = 0;
    let opPulso = 0;
    let esmaga = 0;

    if (cancelas && i === 0) {
      const ap = interpolate(frame, [p1Sai, I], [0, 1], { ...clamp, easing: SUCK });
      const t = frame - I;
      const recuo = interpolate(t, [0, 4, 16], [0, 0.035, 0.018], clamp);
      esmaga = interpolate(t, [0, 2, 8], [0, 0.55, 0], clamp);
      sPulso = sGate * ap - (t > 0 ? recuo : 0);
      aceso = sGate * ap;
      vel = frame > p1Sai && frame <= I ? sGate / Math.max(1, I - p1Sai) : 0;
      opPulso = interpolate(frame, [p1Sai - 1, p1Sai + 2, I + 14, I + 22], [0, 1, 1, 0], clamp);
    } else if (cancelas && i === 1) {
      const ap = interpolate(frame, [p2Sai, p2Bate], [0, 1], { ...clamp, easing: SUCK });
      const t = frame - p2Bate;

      const sobe = interpolate(t, [0, 7], [0, 1], { ...clamp, easing: OUT });
      const cai = interpolate(t, [9, 22], [0, 1], { ...clamp, easing: SUCK });
      const arco = sobe * (1 - cai);
      sPulso = sGate * ap + 0.012 * arco - 0.04 * cai;
      dyPulso = -(v.muroH + 8) * arco;
      aceso = sGate * ap;
      vel = frame > p2Sai && frame <= p2Bate ? sGate / Math.max(1, p2Bate - p2Sai) : 0;
      opPulso = interpolate(
        frame, [p2Sai - 1, p2Sai + 2, p2Bate + 16, p2Bate + 26], [0, 1, 1, 0], clamp,
      );
    } else if (cancelas) {
      const l = levas3.find(([a, b]) => frame >= a - 1 && frame <= b + 20) ?? levas3[0];
      const ap = interpolate(frame, l, [0, 1], { ...clamp, easing: SUCK });
      const apAnt = interpolate(frame - 1, l, [0, 1], { ...clamp, easing: SUCK });
      sPulso = ap;
      vel = Math.max(0, ap - apAnt);
      aceso = interpolate(frame, levas3[0], [0, 1], { ...clamp, easing: SUCK });
      opPulso = interpolate(frame, [l[0] - 1, l[0] + 2, l[1], l[1] + 7], [0, 1, 1, 0], clamp);
    } else {

      const antes = v.muroW > 0 ? sDaCancela(v.y, v.muroW) : 1;
      aceso = lerp(antes, 1, interpolate(frame, [sobeF[0], sobeF[1] + 6], [0, 1], { ...clamp, easing: SUCK }));
    }

    return { v, i, sGate, nascimento, muroDy, muroOp, aceso, sPulso, dyPulso, vel, opPulso, esmaga };
  });

  const chegou = cancelas
    ? interpolate(frame, [p3Chega - 2, p3Chega + 3], [0, 1], clamp)
    : interpolate(frame, [fluxoF, fluxoF + 10], [0, 1], clamp);
  const anel = cancelas ? interpolate(frame, [p3Chega, p3Chega + 18], [0, 1], clamp) : 0;
  const respira = 1 + 0.06 * Math.sin(((frame - (cancelas ? p3Chega : fluxoF)) / fps) * Math.PI * 2.2);
  const gold = cancelas ? 0 : interpolate(frame, [goldF, goldF + 14], [0, 1], { ...clamp, easing: SUCK });

  const flashAt = `${((G.gateX / 1920) * 100).toFixed(1)}% ${((G.lanes[cancelas ? 0 : 1] / 1080) * 100).toFixed(1)}%`;

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="tp-glow" filterUnits="userSpaceOnUse" x={GLOW.x} y={GLOW.y} width={GLOW.w} height={GLOW.h}>
            <feGaussianBlur stdDeviation={3.2} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="tp-glow-forte" filterUnits="userSpaceOnUse" x={GLOW.x} y={GLOW.y} width={GLOW.w} height={GLOW.h}>
            <feGaussianBlur stdDeviation={5.5} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="tp-halo" x="-22%" y="-26%" width="144%" height="152%">
            <feMorphology in="SourceAlpha" operator="dilate" radius={Math.max(0.01, haloR)} result="hd" />
            <feGaussianBlur in="hd" stdDeviation={Math.max(0.01, haloBlur)} result="hb" />
            <feFlood floodColor={KIN.bg} floodOpacity={Math.max(0, Math.min(1, haloOp))} result="hf" />
            <feComposite in="hf" in2="hb" operator="in" result="halo" />
            <feMerge>
              <feMergeNode in="halo" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          {estados.map((e) => (
            <filter key={e.i} id={`tp-blur-${e.i}`} filterUnits="userSpaceOnUse"
                    x={GLOW.x} y={GLOW.y} width={GLOW.w} height={GLOW.h}>
              <feGaussianBlur stdDeviation={`${Math.max(0.001, Math.min(5, e.vel * retaLen * 0.36))} 0`} />
            </filter>
          ))}
          <radialGradient id="tp-brilho">
            <stop offset="0%" stopColor={KIN.green} stopOpacity={0.9} />
            <stop offset="100%" stopColor={KIN.green} stopOpacity={0} />
          </radialGradient>
        </defs>

        <g transform={`translate(${imp.shakeX} ${imp.shakeY})`} opacity={fade}>
          <g filter="url(#tp-halo)">
            {estados.map((e) => {
              const d = via(e.v.y);
              const p = e.nascimento;
              if (p <= 0.001) return null;
              const litFim = Math.min(p, e.aceso);
              return (
                <g key={`via-${e.i}`}>
                  <path d={d} pathLength={1} fill="none" stroke={KIN.bg} strokeWidth={5 + casing}
                        strokeLinecap="round" strokeDasharray={`${p} 1`} opacity={0.9} />
                  <path d={d} pathLength={1} fill="none" stroke={KIN.cyan} strokeWidth={4}
                        strokeLinecap="round" strokeDasharray={`${p} 1`} opacity={0.3} />
                  {litFim > 0.004 ? (
                    <path d={d} pathLength={1} fill="none" stroke={KIN.cyan} strokeWidth={5.4}
                          strokeLinecap="round" strokeDasharray={`${litFim} 1`}
                          filter="url(#tp-glow)" />
                  ) : null}
                  {!cancelas && e.i === 2 && gold > 0.01 ? (
                    <g transform="translate(0 10)">
                      <path d={d} pathLength={1} fill="none" stroke={KIN.bg} strokeWidth={3 + casing}
                            strokeLinecap="round" strokeDasharray={`${gold} 1`} opacity={0.9} />
                      <path d={d} pathLength={1} fill="none" stroke={KIN.gold} strokeWidth={3.4}
                            strokeLinecap="round" strokeDasharray={`${gold} 1`} filter="url(#tp-glow)" />
                    </g>
                  ) : null}
                </g>
              );
            })}

            {estados.map((e) =>
              e.v.muroW === 0 || e.muroOp <= 0.01 ? null : (
                <g key={`muro-${e.i}`} opacity={e.muroOp}>
                  {[-1, 1].map((s) => (
                    <line key={s} x1={G.gateX + s * (e.v.muroW / 2 + 8)} y1={e.v.y - e.v.muroH - G.railFolga}
                          x2={G.gateX + s * (e.v.muroW / 2 + 8)} y2={e.v.y}
                          stroke={KIN.grid} strokeWidth={3} strokeLinecap="round" opacity={0.55} />
                  ))}
                  <g transform={`translate(0 ${e.muroDy})`}>
                    <rect x={G.gateX - e.v.muroW / 2} y={e.v.y - e.v.muroH} width={e.v.muroW}
                          height={e.v.muroH} rx={4} fill={KIN.red} fillOpacity={0.24}
                          stroke={KIN.red} strokeWidth={3.2} />
                    {Array.from({ length: e.v.barras }, (_, k) => {
                      const by = e.v.y - (e.v.muroH * (k + 1)) / (e.v.barras + 1);
                      return (
                        <line key={k} x1={G.gateX - e.v.muroW / 2 + 3} y1={by}
                              x2={G.gateX + e.v.muroW / 2 - 3} y2={by}
                              stroke={KIN.red} strokeWidth={2.6} strokeLinecap="round" opacity={0.95} />
                      );
                    })}
                    <rect x={G.gateX - e.v.muroW / 2 - 6} y={e.v.y - e.v.muroH - 9}
                          width={e.v.muroW + 12} height={9} rx={4} fill={KIN.red} />
                  </g>
                </g>
              ),
            )}

            {estados.map((e) => {
              if (!cancelas || e.sPulso < 0 || e.opPulso <= 0.01) return null;
              const pt = ponto(e.v.y, e.sPulso);

              const rastro = Math.min(0.09, 0.02 + e.vel * 1.4);
              const tr = ponto(e.v.y, Math.max(0, e.sPulso - rastro));
              const r = 8.5;
              return (
                <g key={`pulso-${e.i}`} opacity={e.opPulso}>
                  <line x1={tr.x} y1={tr.y + e.dyPulso} x2={pt.x} y2={pt.y + e.dyPulso}
                        stroke={KIN.green} strokeWidth={4.4} strokeLinecap="round" opacity={0.6}
                        filter={e.vel * retaLen > 3 ? `url(#tp-blur-${e.i})` : undefined} />
                  <ellipse cx={pt.x} cy={pt.y + e.dyPulso} rx={r * (1 + e.esmaga)}
                           ry={r * (1 - e.esmaga * 0.8)} fill={KIN.green}
                           filter="url(#tp-glow-forte)" />
                </g>
              );
            })}

            {!cancelas && fluxoOp > 0.004
              ? estados.map((e) =>
                  Array.from({ length: fluxoN[e.i] }, (_, k) => {
                    const s = (random(`tp-${e.i}-${k}`) + (frame - fluxoF) * fluxoVel[e.i]) % 1;
                    if (s > e.aceso) return null;
                    const a = ponto(e.v.y, s);
                    const b = ponto(e.v.y, Math.max(0, s - fluxoLen[e.i]));
                    return (
                      <line key={`fx-${e.i}-${k}`} x1={b.x} y1={b.y} x2={a.x} y2={a.y}
                            stroke={KIN.green} strokeWidth={fluxoW[e.i]} strokeLinecap="round"
                            opacity={fluxoOp * (0.5 + 0.5 * random(`tp-o${e.i}${k}`))}
                            filter="url(#tp-glow)" />
                    );
                  }),
                )
              : null}

            <g transform={`translate(${G.destX} ${G.destY}) scale(${(1 + imp.pulse * 0.4) * (chegou > 0.5 ? respira : 1)}) translate(${-G.destX} ${-G.destY})`}>
              <rect x={G.destX - G.cardW / 2} y={G.destY - G.cardH / 2} width={G.cardW}
                    height={G.cardH} rx={9} fill={KIN.bg} fillOpacity={0.92}
                    stroke={chegou > 0.02 ? KIN.green : KIN.cyan} strokeWidth={4}
                    opacity={0.45 + 0.55 * chegou} filter={chegou > 0.3 ? "url(#tp-glow)" : undefined} />
              <path d={`M${G.destX - 8} ${G.destY - 11}L${G.destX + 13} ${G.destY}L${G.destX - 8} ${G.destY + 11}Z`}
                    fill={chegou > 0.02 ? KIN.green : KIN.cyan} opacity={0.5 + 0.5 * chegou} />
            </g>
            {anel > 0.01 && anel < 0.99 ? (
              <circle cx={G.destX} cy={G.destY} r={26 + anel * 42} fill="none" stroke={KIN.green}
                      strokeWidth={3.4 * (1 - anel)} opacity={(1 - anel) * 0.9} />
            ) : null}

            {estados.map((e) => {
              const g = cancelas
                ? interpolate(frame, [nasce(e.i) + 3, nasce(e.i) + 3 + cresceF], [0, 1], { ...clamp, easing: SUCK })
                : 1;
              if (!rotulos || g <= 0.02) return null;
              const cor =
                e.i < 2 ? KIN.paper : cancelas ? (chegou > 0.5 ? KIN.green : KIN.paper) : gold > 0.4 ? KIN.gold : KIN.paper;
              return (
                <text key={`rot-${e.i}`} x={G.x0} y={e.v.y - 22 + (1 - g) * 10} fill={cor}
                      stroke={KIN.bg} strokeWidth={7} paintOrder="stroke" strokeLinejoin="round"
                      fontFamily={SANS} fontWeight={800} fontSize={ROTULO_PX} letterSpacing={0.5}
                      opacity={0.35 + 0.65 * g}>
                  {e.v.rotulo}
                </text>
              );
            })}
          </g>

          {cancelas && imp.flash > 0.004 ? (
            <circle cx={G.gateX - 20} cy={G.lanes[0]} r={56} fill="url(#tp-brilho)"
                    opacity={imp.flash * 0.7} />
          ) : null}
        </g>
      </svg>

      {imp.flash > 0.004 ? (
        <Flash opacity={imp.flash * fade * 0.36} color={cancelas ? KIN.red : KIN.gold} at={flashAt} />
      ) : null}

      <div style={{
        position: "absolute", left: ZONA.x, top: ZONA.y, width: ZONA.w, height: ZONA.h,
        overflow: "hidden", pointerEvents: "none", opacity: fade,
      }}>
        {cancelas && frame >= I && frame < I + 26 ? (
          <div style={{ position: "absolute", left: G.gateX - 22 - ZONA.x, top: G.lanes[0] - ZONA.y, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={I} colors={[KIN.green, KIN.red]}
                      count={12} spread={74} />
          </div>
        ) : null}
        {!cancelas && frame >= quebraF && frame < quebraF + 30
          ? VIAS.filter((v) => v.muroW > 0).map((v, k) => (
              <div key={k} style={{ position: "absolute", left: G.gateX - ZONA.x, top: v.y - v.muroH / 2 - ZONA.y, width: 0, height: 0 }}>
                <Ricochet frame={frame} fps={fps} impactFrame={quebraF} colors={[KIN.red, KIN.gold]}
                          count={k === 0 ? 11 : 7} spread={k === 0 ? 88 : 58} />
              </div>
            ))
          : null}
      </div>
    </AbsoluteFill>
  );
};

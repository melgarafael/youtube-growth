import React from "react";
import {
  AbsoluteFill, interpolate, interpolateColors, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, useImpact } from "./fx";
import { ArvoreDefs, berco, corpo, flanco, POSES, Tronco, type Corpo } from "./arvoreDoRepo";
import { Tr } from "./kitEnxameLoja";

export const correcoesTodoDiaSchema = z.object({
  durF: z.number().int().default(96),
  transparent: z.boolean().default(true),
  pose: z
    .enum(["ZONA", "FULL", "CALHA", "BASE", "ILHA", "LATERAL", "COLUNA", "ZONA_CHEIA", "FAIXA", "ESTREITA"])
    .default("COLUNA"),

  impactFrame: z.number().int().default(67),
  bBug: z.number().int().default(12),
  bArquitetura: z.number().int().default(41),

  bLasca: z.number().int().default(7),
  revelaF: z.number().int().default(8),

  fadeInF: z.number().int().default(0),
  fadeOutF: z.number().int().default(6),

  periodoBatida: z.number().int().default(22),

  periodoFluxo: z.number().int().default(6),

  subidaF: z.number().int().default(8),

  staggerChuva: z.number().int().default(2),
  chuvaQuedaF: z.number().int().default(11),
  chuvaTam: z.number().default(30),

  aneis: z.number().int().default(4),
   grossura0: z.number().default(1),
   grossura1: z.number().default(1.102),
   grossura2: z.number().default(1.288),
  grossuraF: z.number().int().default(5),
  brilho0: z.number().default(0.35),

  alvoT: z.array(z.number()).default([0.66, 0.44, 0.24]),

  alvoLado: z.array(z.number()).default([-1, 0, 1]),
  quedaF: z.array(z.number()).default([10, 13, 12]),
  absorveF: z.array(z.number()).default([11, 12, 13]),
  materiaTam: z.array(z.number()).default([62, 104, 52]),
  corMateria: z.array(z.string()).default([KIN.red, KIN.cyan, KIN.green]),

  linhaF: z.number().int().default(12),
  linhaSw: z.number().default(4),

  leitoOp: z.number().default(0.95),
  leitoAuraOp: z.number().default(0.5),
  leitoMargem: z.number().default(7),
  leitoAura: z.number().default(16),
  leitoBlur: z.number().default(9),
  corLeito: z.string().default(KIN.bg),

  zonaX: z.number().default(1040),
  zonaY: z.number().default(300),
  zonaW: z.number().default(430),
  zonaH: z.number().default(700),

  zonaFeather: z.number().default(46),

  zonaFeatherBase: z.number().default(24),

  shake: z.number().default(3),
  pulse: z.number().default(0.13),
  flashR: z.number().default(88),
  ricochete: z.number().int().default(10),

  corCorpo: z.string().default(KIN.gold),
  corPulso: z.string().default(KIN.cyan),
});
export const correcoesTodoDiaDefaults: z.infer<typeof correcoesTodoDiaSchema> =
  correcoesTodoDiaSchema.parse({});

const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const h = (i: number, s: number) => {
  const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const gravidade = (u: number) => u * u * (1.24 - 0.24 * u);

const leitoD = (c: Corpo, G: number, m: number) => {
  const half = (t: number) => Math.abs(flanco(c, t, 1, G).x) + m;
  const rr = c.W * G * 0.3 + m;
  const pe = c.W * G * 0.3;
  const topo = -c.L - c.W * G * 0.24 - m;
  return [
    `M ${(-rr).toFixed(1)} 0`,
    `Q ${(-half(0)).toFixed(1)} ${(-pe).toFixed(1)} ${(-half(0.09)).toFixed(1)} ${(-c.L * 0.09).toFixed(1)}`,
    `L ${(-half(1)).toFixed(1)} ${(-c.L).toFixed(1)}`,
    `Q 0 ${topo.toFixed(1)} ${half(1).toFixed(1)} ${(-c.L).toFixed(1)}`,
    `L ${half(0.09).toFixed(1)} ${(-c.L * 0.09).toFixed(1)}`,
    `Q ${half(0).toFixed(1)} ${(-pe).toFixed(1)} ${rr.toFixed(1)} 0`,
    "Z",
  ].join(" ");
};

const formaD = (i: number, s: number) => {
  if (i === 1) {
    const w = s / 2, hh = Math.max(8, s * 0.17);
    return `M ${-w} ${-hh} L ${w} ${-hh} L ${w} ${hh} L ${-w} ${hh} Z`;
  }
  if (i === 2) {
    const r = s / 2;
    return `M 0 ${-r} L ${(r * 0.88).toFixed(1)} ${(-r * 0.5).toFixed(1)} L ${(r * 0.88).toFixed(1)} ${(r * 0.5).toFixed(1)} L 0 ${r} L ${(-r * 0.88).toFixed(1)} ${(r * 0.5).toFixed(1)} L ${(-r * 0.88).toFixed(1)} ${(-r * 0.5).toFixed(1)} Z`;
  }
  const w = s / 2;
  return `M ${-w} ${(-w * 0.42).toFixed(1)} L ${(-w * 0.2).toFixed(1)} ${(-w * 0.76).toFixed(1)} L ${w} ${(-w * 0.26).toFixed(1)} L ${(w * 0.7).toFixed(1)} ${(w * 0.66).toFixed(1)} L ${(-w * 0.4).toFixed(1)} ${(w * 0.74).toFixed(1)} Z`;
};

export const MotionCorrecoesTodoDia: React.FC<z.infer<typeof correcoesTodoDiaSchema>> = ({
  durF, transparent, pose,
  impactFrame, bBug, bArquitetura, bLasca, revelaF, fadeInF, fadeOutF,
  periodoBatida, periodoFluxo, subidaF, staggerChuva, chuvaQuedaF, chuvaTam,
  aneis, grossura0, grossura1, grossura2, grossuraF, brilho0,
  alvoT, alvoLado, quedaF, absorveF, materiaTam, corMateria,
  linhaF, linhaSw,
  leitoOp, leitoAuraOp, leitoMargem, leitoAura, leitoBlur, corLeito,
  zonaX, zonaY, zonaW, zonaH, zonaFeather, zonaFeatherBase,
  shake, pulse, flashR, ricochete,
  corCorpo, corPulso,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = "u305";

  const imp = useImpact(frame, fps, impactFrame, { shake, pulse, flashDur: 5 });

  const entra = fadeInF <= 0 ? 1 : ip(frame, [0, fadeInF], [0, 1]);

  const sai = Math.pow(ip(frame, [durF - fadeOutF, durF - 1], [1, 0]), 1.9);
  const fade = entra * sai;

  const g = POSES[pose];
  const c = corpo(g);

  const G =
    (grossura0 +
      (grossura1 - grossura0) * ip(frame, [bArquitetura - grossuraF, bArquitetura], [0, 1], SNAP) +
      (grossura2 - grossura1) * ip(frame, [impactFrame, durF - 1], [0, 1])) *

    (1 + imp.pulse * 0.42);

  const pulsos: number[] = [];
  for (let s = 0; s < impactFrame; s += periodoBatida) {
    const t = (frame - s) / subidaF;
    if (t >= 0 && t <= 1) pulsos.push(t);
  }
  for (let s = impactFrame; s < durF; s += periodoFluxo) {
    const t = (frame - s) / subidaF;
    if (t >= 0 && t <= 1) pulsos.push(t);
  }

  const revelado = ip(frame, [0, revelaF], [0, 1], OUT);

  const meia = (t: number) => Math.abs(flanco(c, t, 1, G).x);
  const dentro = (t: number, lado: number, tam: number) =>
    lado === 0 ? 0 : Math.sign(lado) * Math.max(0, meia(t) - tam / 2 - 3);

  const beats = [bBug, bArquitetura, impactFrame];
  const materias = beats.map((chega, i) => {
    const t = alvoT[i] ?? 0.5;
    const lado = alvoLado[i] ?? 0;
    const dur = quedaF[i] ?? 13;
    const abs = absorveF[i] ?? 12;
    const tam = materiaTam[i] ?? 60;
    const cor = corMateria[i] ?? corCorpo;

    const pouso = { x: dentro(t, lado, tam), y: -c.L * t };
    const largada = { x: dentro(1, lado, tam) * 0.62, y: -c.L };

    const u = ip(frame, [chega - dur, chega], [0, 1]);
    const q = gravidade(u);
    const qAnt = gravidade(Math.max(0, u - 1 / dur));
    const vel = (q - qAnt) * Math.hypot(pouso.x - largada.x, pouso.y - largada.y);

    const absorve = ip(frame, [chega, chega + abs], [0, 1], OUT);
    const afunda = 1 - 0.45 * absorve;
    const x = largada.x + (pouso.x - largada.x) * q;
    const y = largada.y + (pouso.y - largada.y) * q;

    return {
      i, cor, tam, chega, pt: pouso, x, y: y + 6 * absorve, vel, absorve,
      viva: u > 0.001 && absorve < 0.999,
      op: (u <= 0 ? 0 : 1) * (1 - absorve),
      esc: (0.72 + 0.28 * Math.min(1, u * 2.2)) * afunda,
      tinta: interpolateColors(absorve, [0, 1], [cor, corCorpo]),
      onda: frame >= chega && frame < chega + 5 ? (frame - chega) / 5 : -1,
    };
  });

  const lascaU = ip(frame, [bLasca - 7, bLasca], [0, 1]);
  const lascaAbs = ip(frame, [bLasca, bLasca + 8], [0, 1], OUT);
  const lascaX0 = dentro(1, 1, 26) * 0.62;
  const lascaX1 = dentro(0.52, 1, 26);
  const lasca = {
    x: lascaX0 + (lascaX1 - lascaX0) * gravidade(lascaU),
    y: -c.L + c.L * 0.48 * gravidade(lascaU),
    op: (lascaU <= 0 ? 0 : 1) * (1 - lascaAbs) * 0.62,
  };

  const chuva: { x: number; y: number; op: number; s: number; vel: number }[] = [];
  for (let k = 0; k * staggerChuva + impactFrame < durF; k += 1) {
    const nasce = impactFrame + k * staggerChuva;
    const t = 0.16 + 0.68 * h(k, 3);
    const lado = h(k, 11) < 0.5 ? -1 : 1;
    const u = ip(frame, [nasce, nasce + chuvaQuedaF], [0, 1]);
    if (u <= 0.001) continue;
    const abs = ip(frame, [nasce + chuvaQuedaF, nasce + chuvaQuedaF + 7], [0, 1], OUT);
    if (abs >= 0.999) continue;
    const q = gravidade(u);
    const tam = chuvaTam * (0.7 + 0.5 * h(k, 47));
    const x1 = dentro(t, lado, tam);
    const x0 = x1 * 0.5;
    chuva.push({
      x: x0 + (x1 - x0) * q,
      y: -c.L + c.L * (1 - t) * q,
      op: (1 - abs) * (0.5 + 0.34 * h(k, 29)),
      s: tam,
      vel: (q - gravidade(Math.max(0, u - 1 / chuvaQuedaF))) * (c.L * (1 - t)),
    });
  }

  const linhaDraw = ip(frame, [impactFrame, impactFrame + linhaF], [0, 1], OUT);
  const pts = [materias[2]!.pt, materias[1]!.pt, materias[0]!.pt, { x: 0, y: -c.L * 0.97 }];
  const linhaPath = pts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const naX = (x: number) => g.cx + x;
  const naY = (y: number) => g.base + y;
  const flashPt = { x: naX(materias[2]!.pt.x), y: naY(materias[2]!.pt.y) };

  const flashLocal = ip(frame, [impactFrame - 2, impactFrame, impactFrame + 4], [0, 1, 0], OUT);

  if (fade <= 0.004) return <AbsoluteFill />;

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? undefined : "#EFEEEA" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <ArvoreDefs id={uid} />
          <filter id={`${uid}-bl`} x="-40%" y="-20%" width="180%" height="140%">
            <feGaussianBlur stdDeviation={leitoBlur} />
          </filter>
          <radialGradient id={`${uid}-fl`}>
            <stop offset="0%" stopColor="#FFF3D6" stopOpacity="0.95" />
            <stop offset="46%" stopColor={corCorpo} stopOpacity="0.45" />
            <stop offset="100%" stopColor={corCorpo} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}-fg`} x1="0" y1={zonaY} x2="0" y2={zonaY + zonaFeather}
                          gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#000000" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>
          <linearGradient id={`${uid}-fb`} x1="0" y1={zonaY + zonaH - zonaFeatherBase} x2="0"
                          y2={zonaY + zonaH} gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#000000" />
          </linearGradient>
          <mask id={`${uid}-mk`} maskUnits="userSpaceOnUse"
                x={zonaX} y={zonaY} width={zonaW} height={zonaH}>
            <rect x={zonaX} y={zonaY + zonaFeather} width={zonaW}
                  height={zonaH - zonaFeather - zonaFeatherBase} fill="#FFFFFF" />
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaFeather} fill={`url(#${uid}-fg)`} />
            <rect x={zonaX} y={zonaY + zonaH - zonaFeatherBase} width={zonaW}
                  height={zonaFeatherBase} fill={`url(#${uid}-fb)`} />
          </mask>
        </defs>

        <g mask={`url(#${uid}-mk)`}>
          <g transform={`translate(${imp.shakeX.toFixed(2)} ${imp.shakeY.toFixed(2)})`}>
            <g transform={berco(g)}>
              <path d={leitoD(c, G, leitoMargem + leitoAura)} fill={corLeito}
                    fillOpacity={leitoAuraOp * fade} filter={`url(#${uid}-bl)`} />
              <path d={leitoD(c, G, leitoMargem)} fill={corLeito} fillOpacity={leitoOp * fade} />

              <g opacity={fade}>
                <Tronco c={c} p={1} aneis={aneis} grossura={G} cor={corCorpo}
                        brilho={brilho0} pulsos={[]} />
                <g clipPath={`url(#${uid}-rev)`}>
                  <Tronco c={c} p={1} aneis={aneis} grossura={G} cor={corCorpo}
                          brilho={1} pulsos={[]} />
                </g>
                <Tronco c={c} p={1} aneis={0} grossura={G} cor={corCorpo} brilho={0}
                        raiz={false} pulsos={pulsos} />
              </g>

              {linhaDraw > 0.004 ? (
                <g opacity={fade}>
                  <Tr d={linhaPath} cor={corPulso} sw={linhaSw} op={0.9} draw={linhaDraw} halo={3.4} />
                  {(() => {
                    const u = ((frame - impactFrame) % periodoFluxo) / periodoFluxo;
                    const seg = Math.min(pts.length - 2, Math.floor(u * (pts.length - 1)));
                    const uu = u * (pts.length - 1) - seg;
                    const a = pts[seg]!, b = pts[seg + 1]!;
                    return (
                      <circle cx={a.x + (b.x - a.x) * uu} cy={a.y + (b.y - a.y) * uu}
                              r={7} fill={corPulso} fillOpacity={0.95 * linhaDraw} />
                    );
                  })()}
                </g>
              ) : null}

              {lasca.op > 0.004 ? (
                <path d={formaD(0, 26)} transform={`translate(${lasca.x.toFixed(1)} ${lasca.y.toFixed(1)})`}
                      fill={corCorpo} fillOpacity={lasca.op * 0.5 * fade}
                      stroke={corCorpo} strokeOpacity={lasca.op * fade} strokeWidth={2.4} />
              ) : null}

              {chuva.map((p, i) => (
                <g key={`ch${i}`} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(1 ${(1 + Math.min(1.8, p.vel / 20)).toFixed(2)})`}
                   opacity={p.op * fade}>
                  <line x1={0} y1={-p.s * 0.3} x2={0} y2={p.s * 0.3} stroke={corCorpo}
                        strokeWidth={p.s * 0.3} strokeOpacity={0.9} strokeLinecap="round" />
                </g>
              ))}

              {materias.map((m) =>
                !m.viva ? null : (
                  <g key={`m${m.i}`} opacity={fade}>
                    {[0.55, 1.05].map((k, j) => (
                      <g key={j}
                         transform={`translate(${m.x.toFixed(1)} ${(m.y - m.vel * k * 0.6).toFixed(1)}) scale(${m.esc.toFixed(3)})`}
                         opacity={m.op * (j === 0 ? 0.26 : 0.13)}>
                        <path d={formaD(m.i, m.tam)} fill={m.tinta} fillOpacity={0.5} />
                      </g>
                    ))}
                    <g transform={`translate(${m.x.toFixed(1)} ${m.y.toFixed(1)}) scale(${m.esc.toFixed(3)} ${(m.esc * (1 + Math.min(0.9, m.vel / 44))).toFixed(3)})`}
                       opacity={m.op}>
                      <path d={formaD(m.i, m.tam)} fill={m.tinta} fillOpacity={m.i === 2 ? 0.62 : 0.42}
                            stroke={m.tinta} strokeOpacity={0.98} strokeWidth={m.i === 1 ? 3.4 : 3} />
                      {m.i === 2 ? (
                        <circle cx={0} cy={0} r={m.tam * 0.2} fill={m.tinta} fillOpacity={0.95} />
                      ) : null}
                    </g>
                  </g>
                ),
              )}

              {materias.map((m) => {
                if (m.onda < 0) return null;
                const w = meia(-m.pt.y / c.L) * 0.9;
                return (
                  <path key={`o${m.i}`}
                        d={`M ${(-w).toFixed(1)} ${m.pt.y.toFixed(1)} Q 0 ${(m.pt.y + 14 + 24 * m.onda).toFixed(1)} ${w.toFixed(1)} ${m.pt.y.toFixed(1)}`}
                        fill="none" stroke={m.cor} strokeWidth={3.4}
                        strokeOpacity={(1 - m.onda) * 0.85 * fade} strokeLinecap="round" />
                );
              })}

              {materias.map((m) =>
                m.absorve < 0.35 ? null : (
                  <g key={`n${m.i}`} opacity={fade}>
                    <circle cx={m.pt.x} cy={m.pt.y} r={13} fill={corCorpo}
                            fillOpacity={0.16 * m.absorve} />
                    <circle cx={m.pt.x} cy={m.pt.y} r={6.5} fill={corCorpo}
                            fillOpacity={0.9 * m.absorve} stroke={corCorpo}
                            strokeOpacity={0.95 * m.absorve} strokeWidth={2.4} />
                  </g>
                ),
              )}
            </g>

            {flashLocal > 0.004 ? (
              <circle cx={flashPt.x} cy={flashPt.y} r={flashR} fill={`url(#${uid}-fl)`}
                      opacity={flashLocal * fade} />
            ) : null}
          </g>
        </g>

        <defs>
          <clipPath id={`${uid}-rev`} clipPathUnits="userSpaceOnUse">
            <rect x={-c.W * 2} y={-c.L * revelado - 4} width={c.W * 4} height={c.L * revelado + 60} />
          </clipPath>
        </defs>
      </svg>

      {frame >= impactFrame && frame < impactFrame + 24 ? (
        <div style={{
          position: "absolute", left: flashPt.x - 70, top: flashPt.y - 70,
          width: 140, height: 140, overflow: "hidden", opacity: fade, pointerEvents: "none",
        }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
                    colors={[corCorpo, corPulso]} count={ricochete} spread={26} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

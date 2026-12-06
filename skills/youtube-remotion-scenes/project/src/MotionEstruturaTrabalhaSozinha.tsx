import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const estruturaTrabalhaSozinhaSchema = z.object({ durF: z.number() });
export type EstruturaTrabalhaSozinhaProps = z.infer<typeof estruturaTrabalhaSozinhaSchema>;
export const estruturaTrabalhaSozinhaDefaults: EstruturaTrabalhaSozinhaProps = { durF: 187 };

const F_FERRAMENTAS = 19, F_CONSTRUIR = 71, F_ESTRUTURA = 95, F_TRABALHAR = 123, F_AUTONOMA = 142;

type Pt = [number, number];
const W = 300, H = 190;
const TOPO: Pt = [700, 260];
const BASE_Y = 650, BARRA_Y = 458;

const PECAS: { solto: Pt; giro: number; fim: Pt; entra: number }[] = [
  { solto: [640, 330], giro: -5, fim: TOPO, entra: -18 },
  { solto: [1290, 300], giro: 4, fim: [300, BASE_Y], entra: F_FERRAMENTAS - 4 },
  { solto: [560, 690], giro: 3, fim: [700, BASE_Y], entra: F_FERRAMENTAS },
  { solto: [1240, 700], giro: -4, fim: [1100, BASE_Y], entra: F_FERRAMENTAS + 4 },
];

const FIOS: Pt[][] = [300, 700, 1100].map((x) => [
  [TOPO[0], TOPO[1] + H / 2], [TOPO[0], BARRA_Y], [x, BARRA_Y], [x, BASE_Y - H / 2],
]);
const dFio = (p: Pt[]) => p.map(([x, y], i) => `${i ? "L" : "M"} ${x} ${y}`).join(" ");
const noFio = (p: Pt[], t: number): Pt => {
  const seg = p.slice(1).map(([x, y], i) => Math.abs(x - p[i][0]) + Math.abs(y - p[i][1]));
  let resto = t * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) {
    if (resto <= seg[i] || i === seg.length - 1) {
      const k = seg[i] ? resto / seg[i] : 0;
      return [p[i][0] + (p[i + 1][0] - p[i][0]) * k, p[i][1] + (p[i + 1][1] - p[i][1]) * k];
    }
    resto -= seg[i];
  }
  return p[0];
};
const vaiVolta = (x: number) => 1 - Math.abs(((x % 2) + 2) % 2 - 1);

const GLIFOS: React.ReactNode[] = [
  <><circle cx={96} cy={95} r={17} /><circle cx={204} cy={58} r={17} /><circle cx={204} cy={132} r={17} /><path d="M 113 89 L 187 64 M 113 101 L 187 126" /></>,
  <path d="M 84 52 H 216 a 14 14 0 0 1 14 14 V 112 a 14 14 0 0 1 -14 14 H 138 L 106 150 V 126 H 84 a 14 14 0 0 1 -14 -14 V 66 a 14 14 0 0 1 14 -14 Z" />,
  <><rect x={72} y={50} width={44} height={90} rx={8} /><rect x={128} y={50} width={44} height={58} rx={8} /><rect x={184} y={50} width={44} height={76} rx={8} /></>,
  <><path d="M 84 62 L 124 95 L 84 128" /><path d="M 146 128 H 216" /></>,
];

const rotulo: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, fontSize: 64, letterSpacing: -1.5,
  textAlign: "center", whiteSpace: "nowrap", textShadow: "0 4px 18px #000C" };

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();
  const monta = interpolate(f, [F_CONSTRUIR - 4, F_CONSTRUIR + 19], [0, 1], { ...clamp, easing: PASSEIO });
  const fio = interpolate(f, [F_ESTRUTURA - 4, F_ESTRUTURA + 17], [0, 1], { ...clamp, easing: PASSEIO });
  const roda = interpolate(f, [F_AUTONOMA - 4, F_AUTONOMA + 8], [0, 1], clamp);
  const assenta = interpolate(f, [F_ESTRUTURA - 6, F_ESTRUTURA + 8], [0, 1], clamp);
  const corGlifo = interpolateColors(assenta, [0, 1], [VIDRO.acento, VIDRO.apagado]);
  const corFio = interpolateColors(roda, [0, 1], [VIDRO.acento, VIDRO.apagado]);
  const tPulso = (i: number) => vaiVolta((f - F_AUTONOMA + 4) * 0.045 + i * 0.66);
  const chegou = (t: number) => Math.max(0, 1 - Math.abs(t) * 5);
  const mesa = deslize(f, { entra: F_TRABALHAR - 4, de: "dir", dist: 120 });

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="estrutura" />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round"
           style={{ position: "absolute", inset: 0 }}>
        {FIOS.map((p, i) => (
          <path key={i} d={dFio(p)} stroke={corFio} strokeWidth={3.5} opacity={1 - 0.3 * roda}
                pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - fio} />
        ))}
        {roda > 0 ? FIOS.map((p, i) => {
          const [x, y] = noFio(p, tPulso(i));
          return (
            <g key={i} opacity={roda}>
              <circle cx={x} cy={y} r={30} fill={VIDRO.acento} opacity={0.2} />
              <circle cx={x} cy={y} r={13} fill={VIDRO.acento} />
            </g>
          );
        }) : null}
      </svg>

      {PECAS.map((c, i) => {
        const d = deslize(f, { entra: c.entra, de: i % 2 ? "dir" : "esq", dist: 150 });
        const x = c.solto[0] + (c.fim[0] - c.solto[0]) * monta;
        const y = c.solto[1] + (c.fim[1] - c.solto[1]) * monta + (1 - monta) * Math.sin(f / 14 + i * 1.7) * 9;

        const toque = roda * (i === 0 ? Math.max(...FIOS.map((_, k) => chegou(tPulso(k)))) : chegou(1 - tPulso(i - 1)));
        return (
          <div key={i} style={{ position: "absolute", left: x - W / 2, top: y - H / 2, width: W, height: H,
            transform: `${d.transform} rotate(${c.giro * (1 - monta)}deg)` }}>
            <Vidro densidade={0.8} brilho={interpolate(f - c.entra, [0, 26], [0.2, 1], { ...clamp, easing: DESLIZE })}
                   style={{ opacity: Number(d.opacity), height: H }}>
              <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} fill="none" stroke={corGlifo} strokeWidth={6}
                   strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
                {GLIFOS[i]}
              </svg>
            </Vidro>
            <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: toque,
              boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 44px ${VIDRO.acento}77` }} />
          </div>
        );
      })}

      <div style={{ position: "absolute", left: 1350, top: 330, width: 460, height: 440, ...mesa }}>
        <svg viewBox="0 0 460 440" width={460} height={440} fill="none" stroke={VIDRO.apagado} strokeWidth={5}
             strokeLinecap="round" strokeLinejoin="round">
          <path d="M 44 96 Q 30 190 52 282 H 168" />
          <path d="M 110 282 V 372 M 44 408 L 110 372 L 176 408" />
          <circle cx={44} cy={420} r={9} /><circle cx={176} cy={420} r={9} />
          <path d="M 214 232 H 446 M 420 232 V 426 M 240 232 V 426" />
          <path d="M 262 226 H 352 L 384 132" />
        </svg>
      </div>

      <div style={{ ...rotulo, left: 560, width: 800, top: 868, color: VIDRO.acento,
        ...deslize(f, { entra: F_FERRAMENTAS - 4, sai: F_CONSTRUIR - 4, de: "baixo", dist: 40 }) }}>
        ferramentas
      </div>
      <div style={{ ...rotulo, left: 300, width: 800, top: 800, color: VIDRO.acento,
        ...deslize(f, { entra: F_ESTRUTURA - 4, sai: F_AUTONOMA - 8, durSai: 8, de: "baixo", dist: 40 }) }}>
        estrutura
      </div>
      <div style={{ ...rotulo, left: 300, width: 800, top: 800, color: VIDRO.acento,
        ...deslize(f, { entra: F_AUTONOMA - 2, de: "baixo", dist: 40 }) }}>
        autônoma
      </div>
    </AbsoluteFill>
  );
};

export const MotionEstruturaTrabalhaSozinha: React.FC<EstruturaTrabalhaSozinhaProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);

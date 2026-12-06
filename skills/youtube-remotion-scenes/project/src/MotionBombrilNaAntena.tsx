import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, random, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const bombrilNaAntenaSchema = z.object({ durF: z.number() });
export type BombrilNaAntenaProps = z.infer<typeof bombrilNaAntenaSchema>;
export const bombrilNaAntenaDefaults: BombrilNaAntenaProps = { durF: 225 };

const F_BOMBRIL = 15, F_ANTENA = 56, F_DA = 66, F_SOLUCAO = 135, F_MELHOR = 149;

type Pt = [number, number];
const TX = 250, TY = 430, TW = 700, TH = 470;
const SW = 460, SH = 390;
const BASE: Pt = [600, TY], PONTA_E: Pt = [430, 170], PONTA_D: Pt = [770, 170];
const FIO: [Pt, Pt, Pt, Pt] = [[1500, 820], [1380, 900], [1120, 880], [TX + TW + 2, 800]];
const MX = 1500;

const bz = (t: number, [a, b, c, d]: [Pt, Pt, Pt, Pt]): Pt => {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]];
};
const dPath = ([a, b, c, d]: [Pt, Pt, Pt, Pt]) => `M ${a[0]} ${a[1]} C ${b[0]} ${b[1]}, ${c[0]} ${c[1]}, ${d[0]} ${d[1]}`;
const vis = (f: number, at: number, d = 8) => interpolate(f - at, [0, d], [0, 1], clamp);

const aceso = (f: number, a: number, b?: number) => Math.min(vis(f, a), b === undefined ? 1 : 1 - vis(f, b, 12));
const rotulo: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, fontSize: 60, letterSpacing: -1.5,
  whiteSpace: "nowrap", textShadow: "0 4px 18px #000C" };

const PALHA = Array.from({ length: 64 }, (_, k) => {
  const r = 20 + 50 * random(`palha-r${k}`);
  return `${(Math.cos(k * 2.4) * r).toFixed(1)},${(Math.sin(k * 2.4) * r * 0.82).toFixed(1)}`;
}).join(" ");

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();
  const pulso = 0.5 + 0.5 * Math.sin(f / 9);

  const desloca = interpolate(f, [F_SOLUCAO - 15, F_SOLUCAO + 7], [330, 0], { ...clamp, easing: PASSEIO });
  const tv = deslize(f, { entra: -8, de: "baixo", dist: 90 });

  const ruido = interpolate(f, [F_DA - 2, F_DA + 12, F_MELHOR, F_MELHOR + 22], [1, 0.45, 0.45, 0], clamp);
  const nitido = vis(f, F_MELHOR, 22);
  const contorno = interpolate(f, [F_DA, F_DA + 12, F_MELHOR, F_MELHOR + 22], [0, 0.55, 0.55, 1], clamp);
  const q = Math.floor(f / 2);

  const palha = interpolate(f - (F_BOMBRIL - 4), [0, 16], [0, 1], { ...clamp, easing: DESLIZE });
  const lBombril = aceso(f, F_BOMBRIL - 4, F_ANTENA - 4);
  const lAntena = aceso(f, F_ANTENA - 4, F_DA + 24);
  const corPalha = interpolateColors(lBombril, [0, 1], [VIDRO.apagado, VIDRO.acento]);
  const corAntena = interpolateColors(lAntena, [0, 1], [VIDRO.tinta, VIDRO.acento]);

  const real = deslize(f, { entra: F_SOLUCAO - 4, de: "baixo", dist: 160 });
  const fio = interpolate(f, [F_SOLUCAO + 4, F_MELHOR + 10], [0, 1], { ...clamp, easing: PASSEIO });

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="bombril" />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round"
           style={{ position: "absolute", inset: 0 }}>
        <g style={{ filter: `drop-shadow(0 0 ${8 + 10 * pulso}px ${VIDRO.acento}AA)` }}>
          <path d={dPath(FIO)} stroke={VIDRO.acento} strokeWidth={5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - fio} />
          {fio > 0 ? [0, 1, 2].map((i) => {
            const t = (f * 0.016 + i / 3) % 1;
            if (t > fio) return null;
            const [x, y] = bz(t, FIO);
            return <circle key={i} cx={x} cy={y} r={9} fill={VIDRO.tinta} opacity={Math.min(1, t * 8, (1 - t) * 8)} />;
          }) : null}
        </g>
        <g opacity={Number(real.opacity)} style={{ transform: real.transform, transformOrigin: `${MX}px 900px`,
             filter: `drop-shadow(0 0 ${10 + 8 * pulso}px ${VIDRO.acento}88)` }}
           stroke={VIDRO.acento} strokeWidth={6}>
          <path d={`M ${MX} 900 V 250 M ${MX - 70} 900 H ${MX + 70} M ${MX - 50} 900 L ${MX} 790 L ${MX + 50} 900`} />
          <path d={`M ${MX - 200} 250 H ${MX + 210}`} strokeWidth={7} />
          {[-180, -120, -60, 0, 60, 120, 180].map((dx, i) => {
            const h = 118 - i * 11;
            return <path key={i} d={`M ${MX + dx} ${250 - h} V ${250 + h}`} />;
          })}
        </g>
      </svg>
      <div style={{ ...rotulo, left: MX - 320, width: 640, top: 932, textAlign: "center", color: VIDRO.acento,
        ...deslize(f, { entra: F_SOLUCAO, de: "baixo", dist: 40 }) }}>
        solução melhor
      </div>

      <div style={{ position: "absolute", inset: 0, transform: `translateX(${desloca}px)` }}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round"
             style={{ position: "absolute", inset: 0, opacity: Number(tv.opacity), transform: tv.transform }}>
          <path d={`M ${TX + 110} ${TY + TH} l -22 34 M ${TX + TW - 110} ${TY + TH} l 22 34`} stroke={VIDRO.apagado} strokeWidth={6} />
          <g stroke={corAntena} strokeWidth={5} opacity={0.6 + 0.4 * lAntena}
             style={{ filter: lAntena > 0 ? `drop-shadow(0 0 ${14 * lAntena}px ${VIDRO.acento})` : undefined }}>
            <path d={`M ${BASE[0]} ${BASE[1]} L ${PONTA_E[0]} ${PONTA_E[1]} M ${BASE[0]} ${BASE[1]} L ${PONTA_D[0]} ${PONTA_D[1]}`} />
            <path d={`M ${BASE[0] - 44} ${BASE[1]} a 44 30 0 0 1 88 0`} fill="rgba(9,15,20,0.96)" />
            <circle cx={PONTA_E[0]} cy={PONTA_E[1]} r={8} fill={corAntena} />
          </g>
          <g transform={`translate(${PONTA_D[0]} ${PONTA_D[1] - (1 - palha) * 130}) rotate(${Math.sin(f / 22) * 5})`}
             opacity={Math.min(1, palha * 3) * (0.6 + 0.4 * lBombril)}
             style={{ filter: lBombril > 0 ? `drop-shadow(0 0 ${16 * lBombril}px ${VIDRO.acento})` : undefined }}>
            <polyline points={PALHA} stroke={corPalha} strokeWidth={2.5} />
            <ellipse rx={62} ry={50} stroke={corPalha} strokeWidth={2.5} strokeDasharray="14 9" opacity={0.7} />
          </g>
        </svg>

        <div style={{ ...rotulo, left: PONTA_D[0] + 96, top: PONTA_D[1] - 44, color: corPalha,
          opacity: Number(deslize(f, { entra: F_BOMBRIL - 2, de: "dir", dist: 50 }).opacity) * (0.6 + 0.4 * lBombril),
          transform: deslize(f, { entra: F_BOMBRIL - 2, de: "dir", dist: 50 }).transform }}>
          bombril
        </div>
        <div style={{ ...rotulo, left: PONTA_E[0] - 330, width: 300, top: PONTA_E[1] + 40, textAlign: "right", color: corAntena,
          opacity: Number(deslize(f, { entra: F_ANTENA - 2, de: "esq", dist: 50 }).opacity) * (0.6 + 0.4 * lAntena),
          transform: deslize(f, { entra: F_ANTENA - 2, de: "esq", dist: 50 }).transform }}>
          antena
        </div>

        <div style={{ position: "absolute", left: TX, top: TY, width: TW, height: TH, transform: tv.transform }}>
          <Vidro densidade={0.8} raio={44} brilho={interpolate(f, [0, 26], [0.2, 1], { ...clamp, easing: DESLIZE })}
                 style={{ opacity: Number(tv.opacity), height: TH }}>
            <svg viewBox={`0 0 ${TW} ${TH}`} width={TW} height={TH} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
              <defs><clipPath id="bombril-tela"><rect x={40} y={40} width={SW} height={SH} rx={54} /></clipPath></defs>
              <rect x={40} y={40} width={SW} height={SH} rx={54} fill="rgba(4,7,10,0.92)" />
              <g clipPath="url(#bombril-tela)">
                <rect x={40} y={40} width={SW} height={SH} fill={VIDRO.acento} opacity={0.05 + 0.1 * nitido + 0.03 * nitido * pulso} />
                <g transform={`translate(${40 + Math.sin(f * 0.9) * 9 * ruido} ${40 + Math.sin(f * 0.37) * 5 * ruido})`}
                   stroke={VIDRO.acento} strokeWidth={6} opacity={contorno}>
                  <circle cx={230} cy={140} r={62} />
                  <path d="M 80 392 C 80 290, 150 244, 230 244 C 310 244, 380 290, 380 392" />
                  <path d="M 196 300 H 264" opacity={0.6} />
                </g>
                {ruido > 0 ? Array.from({ length: 13 }, (_, i) => {
                  const amp = 4 + 15 * ruido;
                  const pts = Array.from({ length: 21 }, (_, j) =>
                    `${40 + j * 23},${(58 + i * 30 + (random(`ch-${q}-${i}-${j}`) - 0.5) * 2 * amp).toFixed(1)}`).join(" ");
                  return <polyline key={i} points={pts} stroke={VIDRO.tinta} strokeWidth={2.5} opacity={0.8 * ruido} />;
                }) : null}
                <path d={`M 40 ${40 + ((f * 2.2) % SH)} H ${40 + SW}`} stroke={VIDRO.tinta} strokeWidth={3} opacity={0.14} />
              </g>
              <rect x={40} y={40} width={SW} height={SH} rx={54}
                    stroke={interpolateColors(nitido, [0, 1], [VIDRO.tinta, VIDRO.acento])} strokeWidth={5} opacity={0.85} />
              <circle cx={600} cy={120} r={40} stroke={VIDRO.tinta} strokeWidth={5} opacity={0.8} />
              <path d={`M 600 120 L ${600 + 26 * Math.cos(-1 + 0.5 * nitido)} ${120 + 26 * Math.sin(-1 + 0.5 * nitido)}`} stroke={VIDRO.tinta} strokeWidth={5} />
              <circle cx={600} cy={232} r={28} stroke={VIDRO.apagado} strokeWidth={5} opacity={0.8} />
              {[322, 350, 378, 406].map((y) => <path key={y} d={`M 556 ${y} H 644`} stroke={VIDRO.apagado} strokeWidth={5} opacity={0.55} />)}
            </svg>
          </Vidro>
          <div style={{ position: "absolute", inset: 0, borderRadius: 44, pointerEvents: "none", opacity: Number(tv.opacity) * nitido,
            boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${36 + 20 * pulso}px ${VIDRO.acento}55` }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const MotionBombrilNaAntena: React.FC<BombrilNaAntenaProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);

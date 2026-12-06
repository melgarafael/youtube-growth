import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const investidorEAgentesSchema = z.object({ durF: z.number() });
export type InvestidorEAgentesProps = z.infer<typeof investidorEAgentesSchema>;
export const investidorEAgentesDefaults: InvestidorEAgentesProps = { durF: 329 };

const F_INVESTIDOR = 68, F_PAGA = 87, F_FERRAMENTAS = 99, F_DA = 121, F_ORDENS = 140,
  F_DIRECAO = 155, F_OBJETIVO = 171, F_QUEM = 208, F_EXECUTAR = 218, F_DECISOES = 252, F_IA = 293;

type Pt = [number, number];
type Bz = [Pt, Pt, Pt, Pt];
const bz = (t: number, [a, b, c, d]: Bz): Pt => {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]];
};
const dPath = ([a, b, c, d]: Bz) => `M ${a[0]} ${a[1]} C ${b[0]} ${b[1]}, ${c[0]} ${c[1]}, ${d[0]} ${d[1]}`;
const sobe = (f: number, de: number, ate: number) => interpolate(f, [de, ate], [0, 1], { ...clamp, easing: PASSEIO });

const vez = (f: number, a: number, b: number) => interpolate(f, [a - 4, a + 6, b, b + 14], [0, 1, 1, 0], clamp);
const cor = (a: number) => interpolateColors(a, [0, 1], [VIDRO.apagado, VIDRO.acento]);

const XS = [480, 960, 1440];
const PW = 300, PH = 170, PY = 400;
const FIO = (x: number): Bz => [[960, 222], [960, 320], [x, 300], [x, PY - 4]];
const NOS: Pt[] = [[480, 770], [720, 770], [960, 770], [1200, 770], [1440, 770], [600, 880], [840, 880], [1080, 880], [1320, 880]];
const ELOS: [number, number][] = [[0, 5], [5, 1], [1, 6], [6, 2], [2, 7], [7, 3], [3, 8], [8, 4]];
const rotulo: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, letterSpacing: -1,
  textAlign: "center", whiteSpace: "nowrap", textShadow: "0 4px 18px #000C" };

const Peca: React.FC<{ f: number; x: number; entra: number; a: number; children: React.ReactNode }> = ({ f, x, entra, a, children }) => {
  const d = deslize(f, { entra, de: "cima", dist: 70, dur: 16 });
  return (
    <div style={{ position: "absolute", left: x - PW / 2, top: PY, width: PW, height: PH, transform: d.transform }}>
      <Vidro densidade={0.8} brilho={interpolate(f - entra, [0, 24], [0.1, 1], { ...clamp, easing: DESLIZE })}
             style={{ height: PH, opacity: Number(d.opacity) * (0.6 + 0.4 * a) }}>
        <svg viewBox={`0 0 ${PW} ${PH}`} width={PW} height={PH} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
          {children}
        </svg>
      </Vidro>
      <div style={{ position: "absolute", inset: 0, borderRadius: 30, opacity: Number(d.opacity) * a,
        boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 46px ${VIDRO.acento}55` }} />
    </div>
  );
};

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();
  const aHum = Math.max(vez(f, 0, F_PAGA - 6), 0);
  const aFer = vez(f, F_PAGA, F_DA - 4);
  const aOrd = vez(f, F_DA, F_DIRECAO - 4);
  const aAlvo = vez(f, F_DIRECAO, F_QUEM - 6);
  const aIA = interpolate(f, [F_QUEM - 4, F_EXECUTAR + 8], [0, 1], clamp);
  const as = [aFer, aOrd, aAlvo];
  const fios = [sobe(f, F_PAGA - 4, F_FERRAMENTAS), sobe(f, F_DA - 4, F_ORDENS - 4), sobe(f, F_DIRECAO - 6, F_DIRECAO + 10)];
  const desce = sobe(f, F_QUEM - 8, F_EXECUTAR);
  const hum = deslize(f, { entra: -12, de: "cima", dist: 90 });
  const flecha = interpolate(f, [F_OBJETIVO - 4, F_OBJETIVO + 8], [0, 1], { ...clamp, easing: DESLIZE });
  const trocaRot = interpolate(f, [F_OBJETIVO - 4, F_OBJETIVO + 4], [0, 1], clamp);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="investidor" />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
        {XS.map((x, i) => (
          <g key={i}>
            <path d={dPath(FIO(x))} stroke={cor(as[i])} strokeWidth={3} opacity={0.5 + 0.5 * as[i]} pathLength={1}
                  strokeDasharray="1 1" strokeDashoffset={1 - fios[i]} />
            {fios[i] >= 1 ? (() => {
              const t = (f * 0.012 + i / 3) % 1;
              const [px, py] = bz(t, FIO(x));
              return <circle cx={px} cy={py} r={6} fill={i === 0 ? VIDRO.tinta : cor(Math.max(as[i], 0.4))} opacity={Math.sin(t * Math.PI) * (i === 0 ? 0 : 0.9)} />;
            })() : null}
          </g>
        ))}
        {[0, 1].map((i) => {
          const t = i === 0 ? sobe(f, F_PAGA - 4, F_FERRAMENTAS + 2) : (f > F_FERRAMENTAS + 20 ? ((f - F_FERRAMENTAS - 20) / 70) % 1 : -1);
          if (t <= 0 || t >= 1) return null;
          const [px, py] = bz(t, FIO(XS[0]));
          const c = cor(Math.max(aFer, 0.35));
          return (
            <g key={i} transform={`translate(${px} ${py})`} opacity={Math.min(1, t * 8, (1 - t) * 8)}>
              <circle r={26} fill="rgba(9,15,20,0.96)" stroke={c} strokeWidth={4} />
              <text y={11} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={30} fill={c}>$</text>
            </g>
          );
        })}

        {XS.map((x, i) => (
          <g key={i} opacity={0.35 + 0.65 * aIA}>
            <path d={`M ${x} 650 V 732`} stroke={cor(aIA)} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - desce} />
            {desce >= 1 ? <circle cx={x} cy={650 + ((f * 1.6 + i * 27) % 82)} r={5} fill={VIDRO.acento} /> : null}
          </g>
        ))}

        {ELOS.map(([a, b], i) => {
          const liga = interpolate(f - (F_EXECUTAR - 4 + i * 3), [0, 12], [0, 1], clamp);
          const t = (f * 0.022 + i * 0.37) % 1;
          const [A, B] = i % 2 ? [NOS[b], NOS[a]] : [NOS[a], NOS[b]];
          return (
            <g key={i}>
              <path d={`M ${NOS[a][0]} ${NOS[a][1]} L ${NOS[b][0]} ${NOS[b][1]}`} stroke={cor(liga)} strokeWidth={3} opacity={0.3 + 0.5 * liga} />
              {f > F_EXECUTAR + 14 ? <circle cx={A[0] + (B[0] - A[0]) * t} cy={A[1] + (B[1] - A[1]) * t} r={6} fill={VIDRO.tinta}
                opacity={Math.sin(t * Math.PI) * liga} /> : null}
            </g>
          );
        })}
        {NOS.map(([x, y], i) => {
          const ent = interpolate(f - (-22 + i), [0, 14], [0, 1], { ...clamp, easing: DESLIZE });
          const liga = interpolate(f - (F_EXECUTAR - 4 + i * 3), [0, 12], [0, 1], { ...clamp, easing: DESLIZE });

          const decide = f > F_DECISOES - 4 ? 0.5 + 0.5 * Math.sin(f / 5 + i * 1.9) : 0.5;
          return (
            <g key={i} transform={`translate(${x} ${y + (1 - ent) * 30}) scale(${1 + 0.06 * liga})`} opacity={ent * (0.4 + 0.6 * liga)}>
              <circle r={36} fill="rgba(9,15,20,0.96)" stroke={cor(liga)} strokeWidth={3.5} />
              {liga > 0 ? <circle r={36} stroke={VIDRO.acento} strokeWidth={10} opacity={0.22 * liga * decide} /> : null}
              <path d="M 0 -19 Q 3 -3 19 0 Q 3 3 0 19 Q -3 3 -19 0 Q -3 -3 0 -19 Z" fill={cor(liga)} opacity={0.55 + 0.45 * liga * decide} />
            </g>
          );
        })}
      </svg>

      <div style={{ position: "absolute", left: 700, top: 36, width: 520, height: 182, transform: hum.transform }}>
        <Vidro densidade={0.8} brilho={interpolate(f, [0, 28], [0.25, 1], { ...clamp, easing: DESLIZE })}
               style={{ height: 182, opacity: Number(hum.opacity) * (0.7 + 0.3 * aHum) }}>
          <svg viewBox="0 0 520 182" width={520} height={182} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
            <g transform={`translate(${interpolate(f, [F_INVESTIDOR - 6, F_INVESTIDOR + 10], [260, 96], { ...clamp, easing: PASSEIO })} 0)`}>
              <circle cx={0} cy={66} r={30} stroke={cor(aHum)} strokeWidth={5} />
              <path d="M -56 152 C -56 112 -30 104 0 104 C 30 104 56 112 56 152" stroke={cor(aHum)} strokeWidth={5} />
            </g>
          </svg>
        </Vidro>
        <div style={{ ...rotulo, left: 176, top: 56, fontSize: 58, color: VIDRO.tinta,
          ...deslize(f, { entra: F_INVESTIDOR - 4, de: "dir", dist: 60, dur: 16 }) }}>
          investidor
        </div>
      </div>

      <Peca f={f} x={XS[0]} entra={F_FERRAMENTAS - 6} a={aFer}>
        {[0, 1, 2].map((i) => {
          const e = interpolate(f - (F_FERRAMENTAS - 2 + i * 4), [0, 14], [0, 1], { ...clamp, easing: DESLIZE });
          return (
            <g key={i} transform={`translate(${42 + i * 76} ${47 + (1 - e) * 26})`} opacity={e}>
              <rect width={64} height={76} rx={14} stroke={cor(aFer)} strokeWidth={4} fill={VIDRO.acento} fillOpacity={0.14 * aFer} />
              <path d={`M 16 26 H ${34 + i * 6} M 16 42 H 48 M 16 58 H ${40 - i * 6}`} stroke={cor(aFer)} strokeWidth={4} opacity={0.75} />
            </g>
          );
        })}
      </Peca>
      <Peca f={f} x={XS[1]} entra={F_DA - 2} a={aOrd}>
        {[0, 1, 2].map((i) => {
          const e = interpolate(f - (F_ORDENS - 8 + i * 5), [0, 12], [0, 1], { ...clamp, easing: DESLIZE });
          const y = 48 + i * 37;
          return (
            <g key={i} opacity={Math.min(1, e * 3)}>
              <path d={`M 52 ${y - 11} L 66 ${y} L 52 ${y + 11}`} stroke={cor(aOrd)} strokeWidth={5} />
              <path d={`M 90 ${y} H ${90 + (150 - i * 30) * e}`} stroke={i === 0 ? cor(aOrd) : VIDRO.apagado} strokeWidth={6} opacity={i === 0 ? 1 : 0.7} />
            </g>
          );
        })}
      </Peca>
      <Peca f={f} x={XS[2]} entra={F_DIRECAO - 8} a={aAlvo}>
        {[58, 38, 18].map((r, i) => (
          <circle key={i} cx={150} cy={85} r={r} stroke={i === 2 && flecha > 0.5 ? VIDRO.acento : cor(aAlvo * (i === 2 ? 1 : 0.5))} strokeWidth={4.5}
                  fill={i === 2 ? VIDRO.acento : "none"} fillOpacity={i === 2 ? 0.75 * flecha : 0} />
        ))}
        <g transform={`translate(${(1 - flecha) * 110} ${-(1 - flecha) * 62})`} opacity={Math.min(1, flecha * 3)}>
          <path d="M 150 85 L 232 39 M 232 39 l -2 -20 M 232 39 l 18 6" stroke={VIDRO.tinta} strokeWidth={5} />
        </g>
      </Peca>

      {["ferramentas", "ordens"].map((t, i) => (
        <div key={t} style={{ ...rotulo, left: XS[i] - 220, width: 440, top: PY + PH + 12, fontSize: 42, color: cor(as[i]),
          opacity: Number(deslize(f, { entra: [F_FERRAMENTAS, F_ORDENS][i] - 4, de: "baixo", dist: 30 }).opacity) * (0.6 + 0.4 * as[i]),
          transform: deslize(f, { entra: [F_FERRAMENTAS, F_ORDENS][i] - 4, de: "baixo", dist: 30 }).transform }}>
          {t}
        </div>
      ))}
      {["direção", "objetivo"].map((t, i) => (
        <div key={t} style={{ ...rotulo, left: XS[2] - 220, width: 440, top: PY + PH + 12, fontSize: 42, color: cor(aAlvo),
          opacity: Number(deslize(f, { entra: F_DIRECAO - 4, de: "baixo", dist: 30 }).opacity) * (0.6 + 0.4 * aAlvo) * (i ? trocaRot : 1 - trocaRot),
          transform: `translateY(${(i ? 1 - trocaRot : -trocaRot) * 18}px)` }}>
          {t}
        </div>
      ))}

      <div style={{ ...rotulo, left: 460, width: 1000, top: 944, fontSize: 60, color: VIDRO.acento,
        textShadow: `0 0 40px ${VIDRO.acento}66, 0 4px 18px #000C`,
        ...deslize(f, { entra: F_IA - 4, de: "baixo", dist: 40 }) }}>
        inteligência artificial
      </div>
    </AbsoluteFill>
  );
};

export const MotionInvestidorEAgentes: React.FC<InvestidorEAgentesProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);

import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const naoDelegavelSchema = z.object({ durF: z.number() });
export type NaoDelegavelProps = z.infer<typeof naoDelegavelSchema>;
export const naoDelegavelDefaults: NaoDelegavelProps = { durF: 1204 };

const F_NAO = 18, F_DELEGAVEL = 39, F_NEGOCIO = 178, F_FUNCIONA = 230, F_VOCE = 539, F_PRECISA = 605, F_PROPRIA = 632,
  F_DELEGAR = 661, F_ESTRUTURA = 703, F_FOCAR = 789, F_CORPO = 827, F_AGORA = 927, F_OPERACAO = 947,
  F_SETOR = 1010, F_PERGUNTAS = 1098, F_GUIAR = 1150;

type Pt = [number, number];
type Bz = [Pt, Pt, Pt, Pt];
const bz = (t: number, [a, b, c, d]: Bz): Pt => {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]];
};
const dPath = ([a, b, c, d]: Bz) => `M ${a[0]} ${a[1]} C ${b[0]} ${b[1]}, ${c[0]} ${c[1]}, ${d[0]} ${d[1]}`;
const entra = (f: number, at: number, d = 14) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });
const vez = (f: number, a: number, b: number) => interpolate(f, [a - 4, a + 6, b, b + 14], [0, 1, 1, 0], clamp);
const cor = (a: number) => interpolateColors(a, [0, 1], [VIDRO.apagado, VIDRO.acento]);

const CW = 420, CH = 200;
const PECAS: { t: string; f: number; ate: number; col: 0 | 1; lin: number }[] = [
  { t: "regras", f: 167, ate: 250, col: 0, lin: 0 },
  { t: "modelo de negócios", f: 268, ate: 296, col: 0, lin: 1 },
  { t: "metas", f: 305, ate: 340, col: 0, lin: 2 },
  { t: "público-alvo", f: 354, ate: 400, col: 1, lin: 0 },
  { t: "objetivo", f: 410, ate: 448, col: 1, lin: 1 },
  { t: "visão", f: 458, ate: 500, col: 1, lin: 2 },
];
const pecaXY = (col: number, lin: number): Pt => [col ? 1620 : 300, 200 + lin * 340];
const fioPeca = (col: number, lin: number): Bz => {
  const [x, y] = pecaXY(col, lin);
  const d = col ? -1 : 1;
  const x0 = x + d * (CW / 2), x1 = col ? 1170 : 750, y1 = 540 + (lin - 1) * 70;
  return [[x0, y], [x0 + d * 120, y], [x1 - d * 120, y1], [x1, y1]];
};

const ICONE: React.FC<{ i: number; c: string }> = ({ i, c }) => {
  const s = { stroke: c, strokeWidth: 5 };
  if (i === 0) return <g {...s}><rect x={28} y={6} width={64} height={88} rx={10} />
    {[30, 50, 70].map((y) => <path key={y} d={`M 44 ${y} h 2 M 58 ${y} H 78`} />)}</g>;
  if (i === 1) return <g {...s}><rect x={4} y={34} width={30} height={32} rx={7} /><rect x={45} y={34} width={30} height={32} rx={7} />
    <circle cx={102} cy={50} r={15} /><path d="M 34 50 H 45 M 75 50 H 87" /></g>;
  if (i === 2) return <g {...s}><path d="M 14 78 L 46 48 L 66 62 L 104 22 M 104 22 h -20 M 104 22 v 20" /><path d="M 10 92 H 110" opacity={0.5} /></g>;
  if (i === 3) return <g {...s}><circle cx={60} cy={34} r={14} /><path d="M 34 88 C 34 64 46 56 60 56 C 74 56 86 64 86 88" />
    <circle cx={22} cy={46} r={9} /><path d="M 6 86 C 6 72 12 64 22 64" /><circle cx={98} cy={46} r={9} /><path d="M 114 86 C 114 72 108 64 98 64" /></g>;
  if (i === 4) return <g {...s}><circle cx={60} cy={50} r={42} /><circle cx={60} cy={50} r={26} /><circle cx={60} cy={50} r={9} fill={c} /></g>;
  return <g {...s}><path d="M 8 50 Q 60 2 112 50 Q 60 98 8 50 Z" /><circle cx={60} cy={50} r={17} /><circle cx={60} cy={50} r={5} fill={c} /></g>;
};

const RX = 1780, RY = 990;
const SETORES = [180, 220, 320, 0, 40, 90, 140].map((g): Pt => [960 + RX * Math.cos(g * Math.PI / 180), 540 + RY * Math.sin(g * Math.PI / 180)]);
const borda = ([x, y]: Pt): Pt => [Math.max(40, Math.min(1880, x)), Math.max(20, Math.min(1060, y))];
const rot: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, letterSpacing: -1, textAlign: "center",
  whiteSpace: "nowrap", textShadow: "0 4px 18px #000C" };

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();

  const s = interpolate(f, [0, 138, 182, F_ESTRUTURA - 8, F_ESTRUTURA + 50, F_FOCAR - 4, F_FOCAR + 50, F_AGORA, F_AGORA + 60],
    [1.5, 1.42, 1, 1, 0.86, 0.86, 1, 1, 0.46], { ...clamp, easing: PASSEIO });
  const cy = interpolate(f, [0, 138, 182], [400, 400, 540], { ...clamp, easing: PASSEIO }) + Math.sin(f / 70) * 5;
  const cx = 960 + Math.sin(f / 95) * 7;
  const longe = interpolate(f, [F_AGORA, F_AGORA + 60], [0, 1], { ...clamp, easing: PASSEIO });

  const aCorpo = interpolate(f, [F_CORPO - 4, F_CORPO + 10, 915, 935], [0, 1, 1, 0], clamp);
  const aAgente = Math.max(vez(f, F_NAO - 4, 150), vez(f, F_DELEGAR - 8, 692));
  const aHum = vez(f, F_VOCE, 648);
  const aNuc = Math.max(interpolate(f, [10, 24], [1, 0], clamp), vez(f, F_NEGOCIO - 4, 250), vez(f, F_PRECISA, 648), aCorpo);
  const aMoldura = Math.max(vez(f, F_ESTRUTURA, F_FOCAR), aCorpo);
  const aOp = vez(f, F_OPERACAO, 1004);

  const fioAg = interpolate(f, [F_NAO - 4, F_DELEGAVEL - 2], [0, 1], { ...clamp, easing: PASSEIO });
  const barra = entra(f, F_DELEGAVEL - 4, 10);
  const tPulso = (f * 0.028) % 1;
  const bate = Math.max(0, 1 - Math.abs(tPulso - 0.97) * 14) * barra;
  const onda = interpolate(f, [F_FUNCIONA - 4, F_FUNCIONA + 34], [0, 1], clamp);
  const berco = interpolate(f, [F_PRECISA - 4, F_PROPRIA + 4], [0, 1], { ...clamp, easing: PASSEIO });
  const hum = entra(f, F_VOCE - 4, 16);
  const moldura = interpolate(f, [F_ESTRUTURA - 4, F_ESTRUTURA + 52], [0, 1], { ...clamp, easing: PASSEIO });
  const anel = interpolate(f, [F_OPERACAO - 6, F_OPERACAO + 46], [0, 1], { ...clamp, easing: PASSEIO });
  const nuc = deslize(f, { entra: -14, de: "baixo", dist: 60 });
  const play = cor(aNuc);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="naodelegavel" />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "0 0",
        transform: `translate(960px, 540px) scale(${s}) translate(${-cx}px, ${-cy}px)` }}>

        <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round"
             style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <ellipse cx={960} cy={540} rx={RX} ry={RY} stroke={cor(aOp)} strokeWidth={6} opacity={0.45 + 0.55 * aOp}
                   pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - anel} />
          {anel >= 1 ? [0, 1, 2].map((i) => {
            const a = f * 0.012 + i * 2.1;
            return <circle key={i} cx={960 + RX * Math.cos(a)} cy={540 + RY * Math.sin(a)} r={12} fill={VIDRO.tinta} opacity={0.8} />;
          }) : null}
          {SETORES.map((p, i) => {
            const vaga = entra(f, F_SETOR - 4 + i * 4);
            const perg = entra(f, F_PERGUNTAS - 4 + i * 4, 10);
            const vira = entra(f, F_GUIAR - 4 + i * 6, 16);
            const [bx, by] = borda(p);
            const t = (f * 0.016 + i * 0.23) % 1;
            if (vaga <= 0) return null;
            return (
              <g key={i}>
                <path d={`M ${p[0]} ${p[1]} L ${bx} ${by}`} stroke={VIDRO.acento} strokeWidth={6} opacity={0.75} pathLength={1}
                      strokeDasharray="1 1" strokeDashoffset={1 - vira} />
                {vira >= 1 ? <circle cx={p[0] + (bx - p[0]) * t} cy={p[1] + (by - p[1]) * t} r={11} fill={VIDRO.tinta} opacity={Math.sin(t * Math.PI)} /> : null}
                <g transform={`translate(${p[0]} ${p[1]}) scale(${0.7 + 0.3 * vaga + 0.08 * perg * (1 - vira)})`} opacity={Math.min(1, vaga * 3)}>
                  <circle r={118} fill="rgba(9,15,20,0.96)" stroke={perg > 0 ? VIDRO.acento : VIDRO.apagado} strokeWidth={7}
                          strokeDasharray={vira > 0.5 ? undefined : "26 20"} strokeDashoffset={f * 1.2} />
                  <text y={56} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={160} fill={VIDRO.acento}
                        opacity={perg * (1 - vira)} transform={`translate(0 ${(1 - perg) * 30})`}>?</text>
                  <g opacity={vira} transform={`scale(${0.8 + 0.2 * vira})`} stroke={VIDRO.acento} strokeWidth={8}>
                    <rect x={-50} y={-58} width={100} height={116} rx={20} fill={VIDRO.acento} fillOpacity={0.16} />
                    <path d={`M -24 -22 H ${10 + (i % 3) * 8} M -24 4 H 26 M -24 30 H ${16 - (i % 3) * 8}`} />
                  </g>
                </g>
              </g>
            );
          })}

          <rect x={40} y={20} width={1840} height={1040} rx={64} stroke={cor(aMoldura)} strokeWidth={4 + 3 * longe}
                opacity={0.4 + 0.6 * Math.max(aMoldura, longe * 0.5)} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - moldura} />

          {PECAS.map((p, i) => {
            const b = fioPeca(p.col, p.lin);
            const a = Math.max(vez(f, p.f, p.ate), aCorpo);
            const des = interpolate(f, [p.f + 2, p.f + 20], [0, 1], { ...clamp, easing: PASSEIO });
            const t = (f * 0.011 + i * 0.31) % 1;
            const [px, py] = bz(t, b);
            return (
              <g key={i}>
                <path d={dPath(b)} stroke={cor(a)} strokeWidth={3} opacity={0.5 + 0.5 * a} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - des} />
                {des >= 1 ? <circle cx={px} cy={py} r={6} fill={a > 0.5 ? VIDRO.acento : VIDRO.tinta} opacity={Math.sin(t * Math.PI) * 0.9} /> : null}
              </g>
            );
          })}

          <g opacity={0.55 + 0.45 * aAgente}>
            <path d="M 960 176 V 292" stroke={cor(aAgente)} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - fioAg} />
            <path d="M 960 312 V 388" stroke={VIDRO.apagado} strokeWidth={3} strokeDasharray="4 12" opacity={0.5 * barra} />
            <path d={`M ${960 - 44 * barra} 302 H ${960 + 44 * barra}`} stroke={VIDRO.tinta} strokeWidth={7 + 4 * bate} opacity={barra} />
            {fioAg >= 1 ? <circle cx={960} cy={176 + 116 * tPulso} r={6} fill={VIDRO.acento} opacity={Math.sin(tPulso * Math.PI) * 0.9 + bate * 0.1} /> : null}
            <g transform="translate(960 130)">
              <circle r={44} fill="rgba(9,15,20,0.96)" stroke={cor(aAgente)} strokeWidth={3.5} />
              <path d="M 0 -24 Q 4 -4 24 0 Q 4 4 0 24 Q -4 4 -24 0 Q -4 -4 0 -24 Z" fill={cor(aAgente)} />
            </g>
          </g>

          <g opacity={hum * (0.55 + 0.45 * Math.max(aHum, aNuc))} transform={`translate(0 ${(1 - hum) * 50})`}>
            <path d="M 736 640 V 700 Q 736 740 776 740 H 1144 Q 1184 740 1184 700 V 640 M 960 740 V 808" stroke={cor(Math.max(aHum, aCorpo))} strokeWidth={5}
                  pathLength={1} strokeDasharray="1 1" strokeDashoffset={-(1 - berco)} />
            <circle cx={960} cy={842} r={32} stroke={cor(Math.max(aHum, aCorpo))} strokeWidth={5} fill="rgba(9,15,20,0.9)" />
            <path d="M 900 936 C 900 892 930 882 960 882 C 990 882 1020 892 1020 936" stroke={cor(Math.max(aHum, aCorpo))} strokeWidth={5} />
          </g>

          {onda > 0 && onda < 1 ? <rect x={750 - 90 * onda} y={390 - 70 * onda} width={420 + 180 * onda} height={300 + 140 * onda} rx={30 + 40 * onda}
            stroke={VIDRO.acento} strokeWidth={4} opacity={(1 - onda) * 0.8} /> : null}
        </svg>

        <div style={{ position: "absolute", left: 750, top: 390, width: 420, height: 300, transform: nuc.transform }}>
          <Vidro densidade={0.82} brilho={interpolate(f, [0, 30], [0.2, 1], { ...clamp, easing: DESLIZE })}
                 style={{ height: 300, opacity: Number(nuc.opacity) }}>
            <svg viewBox="0 0 420 300" width={420} height={300} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
              <g transform={`translate(${210 - 78} ${interpolate(f, [F_NEGOCIO - 6, F_NEGOCIO + 10], [58, 22], { ...clamp, easing: PASSEIO }) + 22 * longe}) scale(0.54)`}
                 stroke={play} strokeWidth={9}>
                <path d="M 26 110 H 264 V 322 H 26 Z" />
                <path d="M 40 8 H 250 L 284 96 a 28 26 0 0 1 -56 0 a 28 26 0 0 1 -56 0 a 28 26 0 0 1 -56 0 a 28 26 0 0 1 -56 0 a 28 26 0 0 1 -54 0 Z"
                      fill={VIDRO.acento} fillOpacity={0.12 + 0.3 * aNuc} />
                <path d="M 58 322 V 190 a 10 10 0 0 1 10 -10 H 122 a 10 10 0 0 1 10 10 V 322" fill={VIDRO.acento}
                      fillOpacity={0.2 * (0.5 + 0.5 * Math.sin(f / 11))} />
                <rect x={160} y={180} width={78} height={78} rx={10} />
              </g>
            </svg>
          </Vidro>
          <div style={{ position: "absolute", inset: 0, borderRadius: 30, opacity: Number(nuc.opacity) * (0.25 + 0.75 * aNuc),
            boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${40 + 20 * Math.sin(f / 13)}px ${VIDRO.acento}55` }} />
          <div style={{ ...rot, left: 0, width: 420, top: 222, fontSize: 48, color: VIDRO.tinta,
            opacity: entra(f, F_NEGOCIO - 6, 12) * (1 - longe), transform: `translateY(${(1 - entra(f, F_NEGOCIO - 6, 12)) * 20}px)` }}>
            seu negócio
          </div>
        </div>

        {PECAS.map((p, i) => {
          const [x, y] = pecaXY(p.col, p.lin);
          const a = Math.max(vez(f, p.f, p.ate), interpolate(f - i * 3, [F_CORPO - 4, F_CORPO + 10, 915, 935], [0, 1, 1, 0], clamp));
          const d = deslize(f, { entra: p.f - 6, de: p.col ? "dir" : "esq", dist: 130, dur: 17 });
          return (
            <div key={i} style={{ position: "absolute", left: x - CW / 2, top: y - CH / 2, width: CW, height: CH, transform: d.transform }}>
              <Vidro densidade={0.8} brilho={interpolate(f - p.f + 6, [0, 26], [0.1, 1], { ...clamp, easing: DESLIZE })}
                     style={{ height: CH, opacity: Number(d.opacity) * (0.62 + 0.38 * a) }}>
                <svg viewBox="0 0 120 100" width={144} height={120} fill="none" strokeLinecap="round" strokeLinejoin="round"
                     style={{ display: "block", margin: "14px auto 0", transform: `translateY(${26 * longe}px) scale(${1 + 0.25 * longe})` }}>
                  <ICONE i={i} c={cor(a)} />
                </svg>
              </Vidro>
              <div style={{ position: "absolute", inset: 0, borderRadius: 30, opacity: Number(d.opacity) * a,
                boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 44px ${VIDRO.acento}55` }} />
              <div style={{ ...rot, left: 0, width: CW, top: 138, fontSize: 40, color: cor(a), opacity: Number(d.opacity) * (0.7 + 0.3 * a) * (1 - longe) }}>
                {p.t}
              </div>
            </div>
          );
        })}

        <div style={{ ...rot, left: 1016, top: 256, fontSize: 40, color: cor(aAgente),
          opacity: entra(f, F_DELEGAVEL - 4, 12) * (0.55 + 0.45 * aAgente) * (1 - longe),
          transform: `translateX(${(1 - entra(f, F_DELEGAVEL - 4, 12)) * 40}px)` }}>
          não delegável
        </div>
        <div style={{ ...rot, left: 1040, top: 838, fontSize: 46, color: cor(aHum),
          opacity: entra(f, F_VOCE - 2, 12) * (0.6 + 0.4 * aHum) * (1 - longe), transform: `translateX(${(1 - entra(f, F_VOCE - 2, 12)) * 40}px)` }}>
          você
        </div>
        <div style={{ ...rot, left: 460, width: 1000, top: -215, fontSize: 124, letterSpacing: -3, color: cor(Math.max(aOp, 0.0)),
          opacity: entra(f, F_OPERACAO + 8, 14) * (0.7 + 0.3 * aOp), transform: `translateY(${(1 - entra(f, F_OPERACAO + 8, 14)) * 60}px)` }}>
          operação
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const MotionNaoDelegavel: React.FC<NaoDelegavelProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);

import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const escopoViraProdutoSchema = z.object({ durF: z.number() });
export type EscopoViraProdutoProps = z.infer<typeof escopoViraProdutoSchema>;
export const escopoViraProdutoDefaults: EscopoViraProdutoProps = { durF: 457 };

const F_ESCOPO = 37, F_PLAN = 70, F_TIME = 151, F_MONTOU = 248, F_COMPLETO = 296, F_TOCANDO = 341, F_CEM = 386, F_AUTONOMA = 417;

type Pt = [number, number];
const FW = 220, FH = 300, FTOP = 330, FX = [60, 300];
const TX = 700, TY = 280, TS = 400;
const TC: Pt = [TX + TS / 2, TY + TS / 2];
const NOS: Pt[] = Array.from({ length: 6 }, (_, i) => {
  const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
  return [TC[0] + Math.cos(a) * 128, TC[1] + Math.sin(a) * 128];
});
const ELOS: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 3], [1, 4], [2, 5]];
const WX = 1400, WY = 290, WW = 440, WH = 380;
const BLOCOS = [
  [24, 78, 96, 278], [140, 78, 276, 70], [140, 168, 128, 90], [288, 168, 128, 90], [140, 278, 276, 78],
];
const F_BLOCO = [250, 259, 268, 278, 288];
const IDA: [Pt, Pt, Pt, Pt] = [[TX + TS, 400], [1200, 300], [1300, 300], [WX, 400]];
const VOLTA: [Pt, Pt, Pt, Pt] = [[WX, 560], [1300, 660], [1200, 660], [TX + TS, 560]];

const bz = (t: number, [a, b, c, d]: [Pt, Pt, Pt, Pt]): Pt => {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]];
};
const dPath = ([a, b, c, d]: [Pt, Pt, Pt, Pt]) => `M ${a[0]} ${a[1]} C ${b[0]} ${b[1]}, ${c[0]} ${c[1]}, ${d[0]} ${d[1]}`;
const rotulo: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, fontSize: 38, letterSpacing: -0.5,
  textAlign: "center", whiteSpace: "nowrap", textShadow: "0 4px 18px #000C" };

const Conteudo: React.FC<EscopoViraProdutoProps> = () => {
  const f = useCurrentFrame();
  const sobe = (at: number, d = 12) => interpolate(f - at, [0, d], [0, 1], clamp);

  const prot = (a: number, b: number) => sobe(a - 4) - sobe(b - 4);
  const apagaEsq = 1 - 0.5 * interpolate(f, [F_CEM - 16, F_CEM + 6], [0, 1], { ...clamp, easing: PASSEIO });
  const pEsc = 1 - sobe(F_PLAN - 4), pPlan = prot(F_PLAN, F_TIME - 8);
  const pTime = prot(F_TIME, F_MONTOU) + sobe(F_TOCANDO - 4), pProd = prot(F_MONTOU, 9999);
  const fio = interpolate(f, [F_TIME - 18, F_TIME - 4], [0, 1], { ...clamp, easing: PASSEIO });
  const ida = interpolate(f, [F_MONTOU - 14, F_MONTOU + 4], [0, 1], { ...clamp, easing: PASSEIO });
  const volta = interpolate(f, [F_TOCANDO - 6, F_TOCANDO + 20], [0, 1], { ...clamp, easing: PASSEIO });
  const completo = sobe(F_COMPLETO - 4, 16);
  const pulso = 0.5 + 0.5 * Math.sin(f / 8);
  const cem = Math.round(interpolate(f, [F_CEM - 4, F_CEM + 14], [0, 100], { ...clamp, easing: DESLIZE }));
  const tinta = (p: number) => interpolateColors(p, [0, 1], [VIDRO.tinta, VIDRO.acento]);

  const folhas = [
    { e: deslize(f, { entra: -18, de: "esq", dist: 160 }), p: pEsc, nome: "escopo", fNome: F_ESCOPO - 4 },
    { e: deslize(f, { entra: F_PLAN - 6, de: "dir", dist: 130 }), p: pPlan, nome: "planejamento", fNome: F_PLAN - 4 },
  ];

  const recolhe = interpolate(f, [F_TIME - 46, F_TIME - 12], [0, 1], { ...clamp, easing: PASSEIO });
  const painel = deslize(f, { entra: F_TIME - 10, de: "esq", dist: -110 });
  const janela = deslize(f, { entra: F_MONTOU - 6, de: "esq", dist: -110 });

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="escopoproduto" />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
        <g opacity={apagaEsq * apagaEsq}>
          <path d={`M ${FX[1] + FW} 480 H ${TX}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - fio} />
          {fio > 0.9 ? [0, 1].map((i) => {
            const t = ((f - F_TIME) * 0.018 + i / 2 + 2) % 1;
            return <rect key={i} x={FX[1] + FW + t * (TX - FX[1] - FW) - 15} y={460} width={30} height={40} rx={6} fill="rgba(9,15,20,0.96)"
                         stroke={VIDRO.acento} strokeWidth={3} opacity={Math.min(1, t * 6, (1 - t) * 6) * (f < F_CEM - 16 ? 1 : 0)} />;
          }) : null}
        </g>
        <g style={{ filter: `drop-shadow(0 0 ${6 + 14 * volta + 6 * volta * pulso}px ${VIDRO.acento})` }}>
          <path d={dPath(IDA)} stroke={VIDRO.acento} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ida} />
          <path d={dPath(VOLTA)} stroke={VIDRO.acento} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - volta} />
          {ida > 0.9 ? [0, 1, 2].map((i) => {
            const t = (f * (0.016 + 0.01 * volta) + i / 3) % 1;
            const [x, y] = bz(t, IDA);
            return <circle key={i} cx={x} cy={y} r={8} fill={VIDRO.tinta} stroke={VIDRO.acento} strokeWidth={3} opacity={Math.min(1, t * 8, (1 - t) * 8)} />;
          }) : null}
          {volta > 0.9 ? [0, 1, 2].map((i) => {
            const t = (f * 0.026 + i / 3) % 1;
            const [x, y] = bz(t, VOLTA);
            return <circle key={i} cx={x} cy={y} r={8} fill={VIDRO.tinta} stroke={VIDRO.acento} strokeWidth={3} opacity={Math.min(1, t * 8, (1 - t) * 8)} />;
          }) : null}
        </g>
      </svg>

      <div style={{ position: "absolute", inset: 0, transformOrigin: "290px 520px",
        transform: `translateX(${(1 - recolhe) * 670}px) scale(${1.75 - 0.75 * recolhe})` }}>
      {folhas.map((fo, i) => (
        <React.Fragment key={i}>
          <div style={{ position: "absolute", left: FX[i], top: FTOP, width: FW, height: FH, transform: fo.e.transform }}>
            <Vidro densidade={0.72} raio={22} brilho={sobe(i ? F_PLAN - 6 : 0, 24)}
                   style={{ height: FH, opacity: Number(fo.e.opacity) * (0.55 + 0.45 * fo.p) * apagaEsq }}>
              <svg viewBox={`0 0 ${FW} ${FH}`} width={FW} height={FH} fill="none" strokeLinecap="round" style={{ display: "block" }}>
                {i === 0 ? [0, 1, 2, 3, 4, 5].map((k) => {
                  const w = (FW - 64) * [1, 0.7, 0.9, 0.5, 0.8, 0.6][k] * interpolate(f - (-8 + k * 5), [0, 12], [0, 1], { ...clamp, easing: DESLIZE });
                  return <path key={k} d={`M 32 ${50 + k * 40} h ${w}`} stroke={k === 0 ? tinta(fo.p) : VIDRO.apagado} strokeWidth={k === 0 ? 8 : 5} opacity={k === 0 ? 1 : 0.7} />;
                }) : (
                  <>
                    <path d={`M 48 56 V ${56 + 188 * interpolate(f, [F_PLAN, F_PLAN + 26], [0, 1], clamp)}`} stroke={tinta(fo.p)} strokeWidth={3} />
                    {[0, 1, 2].map((k) => {
                      const a = interpolate(f - (F_PLAN + 2 + k * 9), [0, 12], [0, 1], { ...clamp, easing: DESLIZE });
                      return (
                        <g key={k} opacity={a} transform={`translate(0 ${56 + k * 94})`}>
                          <circle cx={48} cy={0} r={13} fill="rgba(9,15,20,1)" stroke={tinta(fo.p)} strokeWidth={3} />
                          <circle cx={48} cy={0} r={5} fill={tinta(fo.p)} />
                          <path d={`M 80 -8 h ${100 * a} M 80 12 h ${62 * a}`} stroke={VIDRO.apagado} strokeWidth={5} opacity={0.75} />
                        </g>
                      );
                    })}
                  </>
                )}
              </svg>
            </Vidro>
          </div>
          <div style={{ ...rotulo, left: FX[i] - 40, width: FW + 80, top: FTOP + FH + 22, color: tinta(fo.p),
            opacity: Number(deslize(f, { entra: fo.fNome, de: "baixo", dist: 30 }).opacity) * (0.55 + 0.45 * fo.p) * apagaEsq,
            transform: deslize(f, { entra: fo.fNome, de: "baixo", dist: 30 }).transform }}>
            {fo.nome}
          </div>
        </React.Fragment>
      ))}
      </div>

      <div style={{ position: "absolute", left: TX, top: TY, width: TS, height: TS, transform: painel.transform }}>
        <Vidro densidade={0.66} raio={56} brilho={sobe(F_TIME - 10, 26)} style={{ height: TS, opacity: Number(painel.opacity) }}>
          <svg viewBox={`${TX} ${TY} ${TS} ${TS}`} width={TS} height={TS} fill="none" strokeLinecap="round" style={{ display: "block", opacity: 0.6 + 0.4 * Math.min(1, pTime) }}>
            {ELOS.map(([a, b], k) => {
              const on = sobe(F_TIME + 8 + k * 3, 10);
              const t = (f * 0.022 + k * 0.37) % 1;
              const [x1, y1] = NOS[a], [x2, y2] = NOS[b];
              return (
                <g key={k} opacity={on}>
                  <path d={`M ${x1} ${y1} L ${x2} ${y2}`} stroke={VIDRO.apagado} strokeWidth={2.5} opacity={0.4} />
                  <circle cx={x1 + (x2 - x1) * t} cy={y1 + (y2 - y1) * t} r={6} fill={VIDRO.acento} opacity={Math.sin(t * Math.PI)} />
                </g>
              );
            })}
            {NOS.map(([x, y], i) => {
              const a = interpolate(f - (F_TIME - 4 + i * 4), [0, 14], [0, 1], { ...clamp, easing: DESLIZE });
              const bate = 0.5 + 0.5 * Math.sin(f / 6 - i * 1.05);
              return (
                <g key={i} opacity={Math.min(1, a * 3)} transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * a})`}>
                  <circle r={40} fill="rgba(9,15,20,0.96)" stroke={VIDRO.acento} strokeWidth={3} />
                  <circle r={26} stroke={VIDRO.acento} strokeWidth={2.5} strokeDasharray="9 13" opacity={0.6} transform={`rotate(${f * 2 + i * 60})`} />
                  <circle r={10 + 4 * bate} fill={VIDRO.acento} style={{ filter: `drop-shadow(0 0 ${6 + 10 * bate}px ${VIDRO.acento})` }} />
                </g>
              );
            })}
          </svg>
        </Vidro>
      </div>
      <div style={{ ...rotulo, fontSize: 46, left: TX - 60, width: TS + 120, top: TY - 84, color: tinta(Math.min(1, pTime)),
        ...deslize(f, { entra: F_TIME - 4, de: "cima", dist: 30 }) }}>
        time de IA
      </div>

      <div style={{ position: "absolute", left: WX, top: WY, width: WW, height: WH, transform: janela.transform }}>
        <Vidro densidade={0.72} raio={26} brilho={sobe(F_COMPLETO - 4, 26)} style={{ height: WH, opacity: Number(janela.opacity) }}>
          <svg viewBox={`0 0 ${WW} ${WH}`} width={WW} height={WH} fill="none" strokeLinecap="round" style={{ display: "block" }}>
            <path d={`M 0 54 H ${WW}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.6} />
            {[0, 1, 2].map((d) => <circle key={d} cx={30 + d * 26} cy={28} r={7} fill={VIDRO.apagado} opacity={0.8} />)}
            {BLOCOS.map(([x, y, w, h], k) => {
              const a = interpolate(f - (F_BLOCO[k] - 4), [0, 15], [0, 1], { ...clamp, easing: DESLIZE });
              const novo = 1 - sobe(F_BLOCO[k] + 10, 12);
              const vivo = sobe(F_TOCANDO, 20) * Math.max(0, Math.sin(f / 7 - k * 1.2));
              const cor = tinta(Math.max(novo, completo * 0.85));
              return (
                <g key={k} opacity={Math.min(1, a * 3)} transform={`translate(${-(1 - a) * 90} 0)`}>
                  <rect x={x} y={y} width={w} height={h} rx={12} stroke={cor} strokeWidth={3}
                        fill={VIDRO.acento} fillOpacity={0.08 + 0.3 * novo + 0.14 * completo + 0.26 * vivo} />
                  <path d={`M ${x + 16} ${y + 24} h ${w * 0.5}`} stroke={cor} strokeWidth={5} opacity={0.8} />
                </g>
              );
            })}
          </svg>
        </Vidro>
        <div style={{ position: "absolute", inset: 0, borderRadius: 26, pointerEvents: "none", opacity: Number(janela.opacity) * completo,
          boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${36 + 24 * pulso}px ${VIDRO.acento}66` }} />
      </div>

      <div style={{ position: "absolute", left: 760, width: 1080, top: 760, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 30,
        fontFamily: SANS, fontWeight: 800, whiteSpace: "nowrap" }}>
        <span style={{ fontSize: 150, letterSpacing: -5, color: VIDRO.acento, fontVariantNumeric: "tabular-nums",
          textShadow: `0 0 ${40 + 20 * pulso}px ${VIDRO.acento}88, 0 4px 18px #000C`, ...deslize(f, { entra: F_CEM - 4, de: "baixo", dist: 50 }) }}>
          {cem}%
        </span>
        <span style={{ fontSize: 84, letterSpacing: -2, color: VIDRO.tinta, textShadow: "0 4px 18px #000C",
          ...deslize(f, { entra: F_AUTONOMA - 4, de: "dir", dist: 60 }) }}>
          autônoma
        </span>
      </div>
    </AbsoluteFill>
  );
};

export const MotionEscopoViraProduto: React.FC<EscopoViraProdutoProps> = (p) => <Borrao amostras={5}><Conteudo {...p} /></Borrao>;

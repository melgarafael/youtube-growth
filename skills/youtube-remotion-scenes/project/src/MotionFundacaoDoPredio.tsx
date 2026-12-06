import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const fundacaoDoPredioSchema = z.object({ durF: z.number() });
export type FundacaoDoPredioProps = z.infer<typeof fundacaoDoPredioSchema>;
export const fundacaoDoPredioDefaults: FundacaoDoPredioProps = { durF: 364 };

const F_PREDIO = 20;
const F_FUNDACAO = 95;
const F_BURACOS = 146;
const F_MONTAR = 186;
const F_LAJE = 197;
const F_ANDARES = 240;
const F_NAO_CAIR = 272;
const F_PILASTRAS = 319;

const CHAO = 670;
const PX = 580, PW = 760;
const N = 5, AH = 92, GAP = 9;
const BASE = CHAO - 6;
const PH = N * AH + (N - 1) * GAP;
const TOPO = BASE - PH;
const LX = 540, LW = 840, LY = CHAO + 6, LH = 48;
const ESTACAS = [640, 853, 1067, 1280];
const EW = 84, EFUNDO = 985;
const ED = EFUNDO - CHAO - 2;

const rotulo: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, fontSize: 58, letterSpacing: -1.5,
  whiteSpace: "nowrap", textShadow: "0 4px 18px #000C" };
const sobe = (f: number, at: number, d = 16) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });

const Conteudo: React.FC<FundacaoDoPredioProps> = () => {
  const f = useCurrentFrame();
  const pulso = 0.5 + 0.5 * Math.sin(f / 8);

  const chao = interpolate(f, [0, 22], [0.45, 1], { ...clamp, easing: DESLIZE });
  const fantasma = sobe(f, F_PREDIO - 4, 18) * (1 - interpolate(f, [F_ANDARES, F_ANDARES + 30], [0, 1], clamp));
  const marcas = sobe(f, F_FUNDACAO - 4, 18);
  const laje = interpolate(f - F_LAJE + 4, [0, 20], [0, 1], { ...clamp, easing: DESLIZE });

  const tb = f - F_NAO_CAIR;
  const env = interpolate(tb, [0, 9, 46], [0, 1, 0], { ...clamp, easing: PASSEIO });
  const ang = 1.7 * env * Math.sin((tb / 25) * Math.PI * 2);

  const assenta = interpolate(f, [F_ANDARES, F_ANDARES + 22], [0, 1], clamp);
  const fundOp = 1 - 0.42 * assenta + 0.42 * env;
  const brilho = 8 + 10 * laje * pulso + 30 * env;

  const pilastra = (i: number) => interpolate(f - (F_PILASTRAS - 4 + i * 4), [0, 20], [0, 1], { ...clamp, easing: PASSEIO });
  const viga = sobe(f, F_PILASTRAS + 24, 16);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="fundacao" />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="solo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.07" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect x={0} y={CHAO} width={1920} height={1080 - CHAO} fill="url(#solo)" />
        {Array.from({ length: 41 }, (_, i) => {
          const x = 160 + i * 40;
          const dentro = Math.abs(x - 960) <= 800 * chao;
          return dentro ? <path key={i} d={`M ${x} ${CHAO} l -16 24`} stroke={VIDRO.apagado} strokeWidth={2.5} opacity={0.45} /> : null;
        })}
        <path d={`M ${960 - 800 * chao} ${CHAO} H ${960 + 800 * chao}`} stroke={VIDRO.tinta} strokeWidth={3} />
        <circle cx={160 + ((f * 6) % 1600)} cy={CHAO} r={5} fill={VIDRO.tinta} opacity={0.75 * chao} />

        <g opacity={fantasma * 0.75} transform={`translate(0 ${(1 - sobe(f, F_PREDIO - 4, 18)) * 40})`}
           stroke={VIDRO.apagado} strokeWidth={3} strokeDasharray="16 13" strokeDashoffset={-f * 0.5}>
          <rect x={PX} y={TOPO} width={PW} height={PH} rx={14} />
          {Array.from({ length: N - 1 }, (_, i) => {
            const y = BASE - (i + 1) * (AH + GAP) + GAP / 2;
            return <path key={i} d={`M ${PX} ${y} H ${PX + PW}`} opacity={0.6} />;
          })}
        </g>

        <g opacity={fundOp} style={{ filter: `drop-shadow(0 0 ${brilho}px ${VIDRO.acento})` }}>
          <g opacity={marcas * (1 - 0.6 * laje)} stroke={VIDRO.acento} strokeWidth={3} strokeDasharray="12 10">
            <rect x={LX} y={LY} width={LW} height={LH} rx={8} />
            {ESTACAS.map((cx) => <rect key={cx} x={cx - EW / 2} y={CHAO + 2} width={EW} height={ED} rx={8} />)}
          </g>
          {ESTACAS.map((cx, i) => {
            const cava = sobe(f, F_BURACOS - 4 + i * 5, 18);
            const enche = interpolate(f - (F_MONTAR - 2 + i * 4), [0, 20], [0, 1], { ...clamp, easing: PASSEIO });
            if (cava <= 0) return null;
            return (
              <g key={cx}>
                <rect x={cx - EW / 2} y={CHAO + 2} width={EW} height={ED * cava} rx={8} fill="rgba(2,5,8,0.92)" stroke={VIDRO.acento} strokeWidth={3} />
                {enche > 0 ? (
                  <>
                    <rect x={cx - EW / 2 + 5} y={EFUNDO - 5 - (ED - 10) * enche} width={EW - 10} height={(ED - 10) * enche} rx={5}
                          fill={VIDRO.acento} fillOpacity={0.34} />
                    {[-16, 16].map((dx) => (
                      <path key={dx} d={`M ${cx + dx} ${EFUNDO - 14} V ${EFUNDO - 14 - (ED - 28) * enche}`} stroke={VIDRO.acento} strokeWidth={2.5} opacity={0.8} />
                    ))}
                  </>
                ) : null}
              </g>
            );
          })}
          {laje > 0 ? (
            <g opacity={Math.min(1, laje * 3)}>
              <rect x={960 - (LW / 2) * laje} y={LY} width={LW * laje} height={LH} rx={8} fill="#06222A" stroke={VIDRO.acento} strokeWidth={3.5} />
              <rect x={960 - (LW / 2) * laje + 5} y={LY + 5} width={Math.max(0, LW * laje - 10)} height={LH - 10} rx={5}
                    fill={VIDRO.acento} fillOpacity={0.4 + 0.25 * env} />
            </g>
          ) : null}
        </g>
      </svg>

      <div style={{ position: "absolute", left: PX, top: TOPO, width: PW, height: PH, transformOrigin: "50% 100%", transform: `rotate(${ang}deg)` }}>
        {Array.from({ length: N }, (_, i) => {
          const entra = F_ANDARES - 4 + i * 5;
          const d = deslize(f, { entra, dur: 17, de: "cima", dist: 230 });
          const anel = interpolate(f - entra, [0, 12, 34], [0, 1, 0], clamp);
          return (
            <div key={i} style={{ position: "absolute", left: 0, top: PH - (i + 1) * AH - i * GAP, width: PW, height: AH, transform: d.transform }}>
              <Vidro raio={14} densidade={0.7} brilho={interpolate(f - entra, [0, 26], [0.1, 1], clamp)} style={{ opacity: Number(d.opacity), height: AH }}>
                <svg viewBox={`0 0 ${PW} ${AH}`} width={PW} height={AH} fill="none" style={{ display: "block" }}>
                  {Array.from({ length: 9 }, (_, k) => (
                    <rect key={k} x={38 + k * 78} y={26} width={48} height={40} rx={6} stroke={VIDRO.tinta} strokeWidth={2.5}
                          opacity={0.5} fill={VIDRO.tinta} fillOpacity={(k * 3 + i * 5) % 4 === 0 ? 0.22 : 0.04} />
                  ))}
                </svg>
              </Vidro>
              <div style={{ position: "absolute", inset: 0, borderRadius: 14, pointerEvents: "none", opacity: Number(d.opacity) * anel,
                boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 30px ${VIDRO.acento}77` }} />
            </div>
          );
        })}
        <svg viewBox={`0 0 ${PW} ${PH}`} width={PW} height={PH} fill="none" strokeLinecap="round"
             style={{ position: "absolute", inset: 0, overflow: "visible", filter: `drop-shadow(0 0 12px ${VIDRO.acento})` }}>
          {ESTACAS.map((cx, i) => {
            const a = pilastra(i);
            if (a <= 0) return null;
            const x = cx - PX;
            const t = ((f - F_PILASTRAS) * 0.022 + i * 0.23) % 1;
            return (
              <g key={cx}>
                <path d={`M ${x} ${PH + 8} V ${PH + 8 - (PH + 8) * a}`} stroke={VIDRO.acento} strokeWidth={6} />
                {a >= 1 ? <circle cx={x} cy={PH - PH * t} r={7} fill={VIDRO.tinta} opacity={Math.sin(t * Math.PI)} /> : null}
              </g>
            );
          })}
          {viga > 0 ? (
            <path d={`M ${PW / 2 - (PW / 2 - 60) * viga} 0 H ${PW / 2 + (PW / 2 - 60) * viga}`} stroke={VIDRO.acento} strokeWidth={6} opacity={viga} />
          ) : null}
        </svg>
      </div>

      <div style={{ ...rotulo, left: 1400, top: 372, color: VIDRO.tinta, ...deslize(f, { entra: F_PREDIO, sai: F_FUNDACAO - 8, de: "dir", dist: 60 }) }}>prédio</div>
      <div style={{ ...rotulo, left: 1420, top: 790, color: VIDRO.acento, textShadow: `0 0 26px ${VIDRO.acento}66, 0 4px 18px #000C`,
        ...deslize(f, { entra: F_FUNDACAO, sai: F_ANDARES - 8, de: "dir", dist: 60 }) }}>fundação</div>
      <div style={{ ...rotulo, left: 1400, top: 372, color: VIDRO.tinta, ...deslize(f, { entra: F_ANDARES + 8, sai: F_PILASTRAS - 12, de: "dir", dist: 60 }) }}>prédio</div>
      <div style={{ ...rotulo, left: 1400, top: 372, color: VIDRO.acento, textShadow: `0 0 26px ${VIDRO.acento}66, 0 4px 18px #000C`,
        ...deslize(f, { entra: F_PILASTRAS, de: "dir", dist: 60 }) }}>pilastras</div>
    </AbsoluteFill>
  );
};

export const MotionFundacaoDoPredio: React.FC<FundacaoDoPredioProps> = (p) => <Borrao amostras={5}><Conteudo {...p} /></Borrao>;

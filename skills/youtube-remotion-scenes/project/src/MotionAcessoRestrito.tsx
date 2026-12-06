import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const acessoRestritoSchema = z.object({ durF: z.number() });
export type AcessoRestritoProps = z.infer<typeof acessoRestritoSchema>;
export const acessoRestritoDefaults: AcessoRestritoProps = { durF: 206 };

const F_AGENTE = 14;
const F_COMPUTADOR = 102;
const F_RECUA = 134;
const F_MAQUINA = 147;
const F_VIAJA = 152;
const F_CHEGA = 176;
const F_CADEADO = 160;
const F_ROTULO_MAQ = 170;

type Pt = [number, number];
const LCX = 510, LCY = 480;
const GW = 220, GH = 200;
const GAVETAS: Pt[] = [[150, 225], [400, 225], [650, 225], [275, 480], [525, 480]];
const TOCA = [40, 58, 74, 110, 92];

const T = [F_AGENTE, 40, 58, 74, 92, 110, 128, 146];
const P: Pt[] = [[40, 110], [260, 325], [510, 325], [760, 325], [635, 580], [385, 580], [510, 452], [760, 325]];
const BX = 1170, BY = 250, BW = 540, BH = 440;
const BC: Pt = [BX + BW / 2, BY + BH / 2];

const vis = (f: number, at: number, d = 8) => interpolate(f - at, [0, d], [0, 1], clamp);
const tri = (s: number) => (2 / Math.PI) * Math.asin(Math.sin(2 * Math.PI * s));
const recuo = (f: number) => interpolate(f, [F_RECUA, F_VIAJA], [0, 1], { ...clamp, easing: PASSEIO });
const noComputador = (f: number): Pt => {
  let i = 0;
  while (i < T.length - 2 && f >= T[i + 1]) i++;
  const u = PASSEIO(Math.min(1, Math.max(0, (f - T[i]) / (T[i + 1] - T[i]))));
  return [P[i][0] + (P[i + 1][0] - P[i][0]) * u, P[i][1] + (P[i + 1][1] - P[i][1]) * u];
};

const agente = (f: number): [number, number, number] => {
  const r = recuo(f);
  const dx = 450 * (1 - r), s = 1.3 - 0.3 * r;
  const [lx, ly] = noComputador(f);
  const gx = LCX + dx + (lx - LCX) * s, gy = LCY + (ly - LCY) * s;
  if (f < F_VIAJA) return [gx, gy, s];
  const u = PASSEIO(Math.min(1, (f - F_VIAJA) / (F_CHEGA - F_VIAJA)));
  const t = Math.max(0, f - F_CHEGA);
  const bx = BC[0] + 200 * tri(t / 38), by = BC[1] + 112 * tri(t / 27);
  return [gx + (bx - gx) * u, gy + (by - gy) * u, 1];
};
const rotulo: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, fontSize: 54, letterSpacing: -1.2,
  textAlign: "center", whiteSpace: "nowrap", textShadow: "0 4px 18px #000C" };

const Conteudo: React.FC<AcessoRestritoProps> = () => {
  const f = useCurrentFrame();
  const r = recuo(f);
  const virou = interpolate(f, [F_MAQUINA, F_MAQUINA + 20], [0, 1], { ...clamp, easing: PASSEIO });
  const dentro = vis(f, F_CHEGA - 6, 10);
  const pulso = 0.5 + 0.5 * Math.sin(f / 8);
  const [ax, ay, as] = agente(f);
  const corAgente = interpolateColors(virou, [0, 1], [VIDRO.tinta, VIDRO.acento]);
  const corRastro = interpolateColors(dentro, [0, 1], [VIDRO.perigo, VIDRO.acento]);
  const [lx, ly] = noComputador(f);
  const feitos = P.filter((_, i) => T[i] <= f);
  const rastro = [...feitos, [lx, ly] as Pt].map(([x, y], i) => `${i ? "L" : "M"} ${x} ${y}`).join(" ");
  const pc = deslize(f, { entra: -16, de: "baixo", dist: 60 });
  const maq = deslize(f, { entra: F_MAQUINA, de: "dir", dist: 180 });
  const cad = interpolate(f - F_CADEADO, [0, 16], [0, 1], { ...clamp, easing: DESLIZE });
  const assenta = 1 - 0.4 * virou;

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="acessorestrito" />

      <div style={{ position: "absolute", inset: 0, transformOrigin: `${LCX}px ${LCY}px`,
        transform: `translateX(${450 * (1 - r)}px) scale(${1.3 - 0.3 * r})` }}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinejoin="round" strokeLinecap="round"
             style={{ position: "absolute", inset: 0, overflow: "visible", opacity: Number(pc.opacity) * assenta, transform: pc.transform }}>
          <rect x={110} y={190} width={800} height={540} rx={26} fill="rgba(9,15,20,0.4)" stroke={VIDRO.tinta} strokeWidth={3} />
          <path d="M 60 744 H 960 L 928 776 H 92 Z" fill="rgba(9,15,20,0.6)" stroke={VIDRO.tinta} strokeWidth={3} />
          <path d="M 450 760 H 570" stroke={VIDRO.apagado} strokeWidth={3} />
        </svg>

        {GAVETAS.map(([x, y], i) => {
          const g = deslize(f, { entra: -20 + i * 3, de: "baixo", dist: 50 });
          const tocada = vis(f, TOCA[i] - 3, 8) * (1 - virou);
          const cor = interpolateColors(tocada, [0, 1], [VIDRO.tinta, VIDRO.perigo]);
          return (
            <div key={i} style={{ position: "absolute", left: x, top: y, width: GW, height: GH, transform: g.transform }}>
              <Vidro raio={22} densidade={0.7} style={{ opacity: Number(g.opacity) * assenta, height: GH }}>
                <svg viewBox={`0 0 ${GW} ${GH}`} width={GW} height={GH} fill="none" strokeLinejoin="round" strokeLinecap="round" style={{ display: "block" }}>
                  <path d="M 50 62 H 96 L 110 78 H 170 V 124 H 50 Z" stroke={cor} strokeWidth={3} />
                  <path d="M 50 150 H 170" stroke={cor} strokeWidth={3} opacity={0.7} />
                  <path d="M 50 170 H 128" stroke={cor} strokeWidth={3} opacity={0.4} />
                </svg>
              </Vidro>
              <div style={{ position: "absolute", inset: 0, borderRadius: 22, pointerEvents: "none", opacity: tocada,
                background: `${VIDRO.perigo}22`, boxShadow: `inset 0 0 0 3px ${VIDRO.perigo}, 0 0 34px ${VIDRO.perigo}66` }} />
            </div>
          );
        })}

        <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinejoin="round" strokeLinecap="round"
             style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <path d={rastro} stroke={VIDRO.perigo} strokeWidth={3} strokeDasharray="2 12" opacity={0.9 * vis(f, F_AGENTE, 8) * (1 - virou)} />
          <g transform={`translate(${LCX} ${456 + (1 - cad) * 30}) scale(${0.9 + 0.1 * cad})`} opacity={Math.min(1, cad * 3)}>
            <circle r={98} fill="rgba(9,15,20,0.92)" stroke={VIDRO.tinta} strokeWidth={3} />
            <path d="M -26 -8 V -30 a 26 26 0 0 1 52 0 V -8" stroke={VIDRO.tinta} strokeWidth={5} />
            <rect x={-42} y={-8} width={84} height={64} rx={12} stroke={VIDRO.tinta} strokeWidth={5} />
            <path d="M 0 16 V 34" stroke={VIDRO.tinta} strokeWidth={5} />
          </g>
        </svg>

        <div style={{ ...rotulo, left: LCX - 400, width: 800, top: 800,
          color: interpolateColors(vis(f, F_COMPUTADOR + 26, 14), [0, 1], [VIDRO.acento, VIDRO.tinta]),
          ...deslize(f, { entra: F_COMPUTADOR, de: "baixo", dist: 40 }) }}>
          seu computador
        </div>
      </div>

      <div style={{ position: "absolute", left: BX, top: BY, width: BW, height: BH, transform: maq.transform }}>
        <Vidro densidade={0.72} brilho={interpolate(f, [F_MAQUINA, F_MAQUINA + 26], [0.1, 1], { ...clamp, easing: DESLIZE })}
               style={{ opacity: Number(maq.opacity), height: BH }}>
          <svg viewBox={`0 0 ${BW} ${BH}`} width={BW} height={BH} fill="none" strokeLinecap="round" style={{ display: "block" }}>
            <path d={`M 0 62 H ${BW}`} stroke={VIDRO.apagado} strokeWidth={2.5} opacity={0.5} />
            <path d={`M 0 ${BH - 62} H ${BW}`} stroke={VIDRO.apagado} strokeWidth={2.5} opacity={0.5} />
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={BW - 44 - i * 30} cy={32} r={7} fill={VIDRO.acento} opacity={0.35 + 0.65 * (0.5 + 0.5 * Math.sin(f / 6 + i * 2))} />
            ))}
            {[0, 1, 2].map((i) => (
              <rect key={i} x={36 + i * 74} y={18} width={60} height={28} rx={6} stroke={VIDRO.apagado} strokeWidth={2.5} opacity={0.6} />
            ))}
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <path key={i} d={`M ${44 + i * 26} ${BH - 44} V ${BH - 20}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.6} />
            ))}
          </svg>
        </Vidro>
        <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: Number(maq.opacity),
          boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${36 + 30 * dentro * pulso}px ${VIDRO.acento}66` }} />
      </div>
      <div style={{ ...rotulo, left: BX - 100, width: BW + 200, top: BY - 104,
        color: interpolateColors(vis(f, F_ROTULO_MAQ, 12), [0, 1], [VIDRO.acento, VIDRO.tinta]),
        ...deslize(f, { entra: F_MAQUINA, de: "cima", dist: 40 }) }}>
        acesso restrito
      </div>
      <div style={{ ...rotulo, left: BX - 100, width: BW + 200, top: BY + BH + 30, color: VIDRO.acento,
        ...deslize(f, { entra: F_ROTULO_MAQ, de: "baixo", dist: 40 }) }}>
        uma máquina
      </div>

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none"
           style={{ position: "absolute", inset: 0, opacity: vis(f, F_AGENTE, 8) }}>
        {[4, 3, 2, 1].map((k) => {
          const [x, y, s] = agente(f - k * 1.6);
          return <circle key={k} cx={x} cy={y} r={9 * s} fill={corRastro} opacity={0.5 - k * 0.1} />;
        })}
        <g transform={`translate(${ax} ${ay}) scale(${as})`} style={{ filter: `drop-shadow(0 0 ${12 + 10 * pulso}px ${corRastro})` }}>
          <circle r={32} fill="rgba(9,15,20,0.85)" stroke={corAgente} strokeWidth={3} />
          <circle r={32} stroke={corRastro} strokeWidth={3} strokeDasharray="34 167" transform={`rotate(${f * 7})`} />
          <circle r={11 + 2 * pulso} fill={corAgente} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const MotionAcessoRestrito: React.FC<AcessoRestritoProps> = (p) => <Borrao amostras={5}><Conteudo {...p} /></Borrao>;

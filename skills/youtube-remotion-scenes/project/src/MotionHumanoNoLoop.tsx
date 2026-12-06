import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, PASSEIO, SANS, VIDRO, Vidro, comAlfa } from "./vidro";

export const humanoNoLoopSchema = z.object({ durF: z.number(), transparent: z.boolean().optional() });
export type HumanoNoLoopProps = z.infer<typeof humanoNoLoopSchema>;
export const humanoNoLoopDefaults: HumanoNoLoopProps = { durF: 347 };

const MSGS = [6, 17, 33];
const F_TRAVA = 54;
const F_DUVIDA = 81;
const ERRADAS = [
  { t: "não sabe", f: 146, risca: 160 },
  { t: "sem resposta", f: 183, risca: 206 },
  { t: "promessa", f: 219, risca: 249 },
];
const F_ELA = 285;
const F_ABRIR = 293;
const F_CHAT = 304;
const F_VOCE = 316;

const CARD = { x: 90, y: 100, w: 480, h: 330 };
const LIN = [30, 105, 180, 255];
const J = { x: 435, y: 522, r: 46 };
const PILL = { x: 70, w: 310, h: 64 };
const pillY = (i: number) => 632 + i * 92;
const V = { x: 512, y: 905, r: 56 };
const TRONCO = J.y + J.r;
const CAMINHO_VOCE = `M ${J.x} ${TRONCO} V ${V.y - 120} C ${J.x} ${V.y - 70}, ${V.x} ${V.y - 110}, ${V.x} ${V.y - V.r}`;

const ent = (f: number, at: number, d = 14) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const Conteudo: React.FC<HumanoNoLoopProps> = ({ durF }) => {
  const f = useCurrentFrame();
  const mestre = deslize(f, { entra: 0, sai: durF - 11, dur: 16, durSai: 7, de: "baixo", dist: 90 });
  const M = Number(mestre.opacity);
  const pulso = 0.5 + 0.5 * Math.sin(f / 5);

  const trava = ent(f, F_TRAVA - 3, 10);
  const desce = interpolate(f, [F_TRAVA + 2, F_TRAVA + 14], [0, 1], { ...clamp, easing: PASSEIO });
  const no = ent(f, F_TRAVA + 8, 12);
  const duvida = interpolate(f - F_DUVIDA, [-3, 4, 30], [0, 1, 0.35], clamp);
  const assenta = lin(f, F_ELA - 2, F_ELA + 10);
  const abre = interpolate(f, [F_ABRIR - 2, F_CHAT + 2], [0, 1], { ...clamp, easing: PASSEIO });
  const viagem = interpolate(f, [F_CHAT - 2, F_VOCE], [0, 1], { ...clamp, easing: PASSEIO });
  const voce = ent(f, F_ABRIR + 2, 14);
  const aceso = ent(f, F_VOCE, 10);
  const resolvido = lin(f, F_ABRIR - 2, F_ABRIR + 10);
  const corNo = interpolateColors(resolvido, [0, 1], [VIDRO.tinta, VIDRO.acento]);

  const yCurva = V.y - 120;
  const tronco = yCurva - TRONCO;
  const curva = 160;
  const s = viagem * (tronco + curva);
  let bx = J.x, by = TRONCO + s;
  if (s > tronco) {
    const t = (s - tronco) / curva, u = 1 - t;
    bx = u * u * u * J.x + 3 * u * u * t * J.x + 3 * u * t * t * V.x + t * t * t * V.x;
    by = u * u * u * yCurva + 3 * u * u * t * (V.y - 70) + 3 * u * t * t * (V.y - 110) + t * t * t * (V.y - V.r);
  }

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, top: 0, width: 700, height: 1080, opacity: M,
        background: "linear-gradient(90deg, rgba(4,9,13,0.74) 0%, rgba(4,9,13,0.74) 78%, rgba(4,9,13,0) 100%)" }} />

      <div style={{ position: "absolute", inset: 0, transform: mestre.transform }}>
        <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h }}>
          <Vidro densidade={0.8} brilho={interpolate(f, [2, 30], [0, 1], { ...clamp, easing: DESLIZE })} style={{ opacity: M, height: CARD.h }}>
            <svg viewBox={`0 0 ${CARD.w} ${CARD.h}`} width={CARD.w} height={CARD.h} fill="none" strokeLinecap="round" style={{ display: "block" }}>
              {MSGS.map((t, i) => {
                const a = ent(f, t, 12);
                if (a <= 0) return null;
                const ia = i % 2 === 1;
                const x = ia ? 230 : 22, w = 230, y = LIN[i];
                return (
                  <g key={i} transform={`translate(0 ${(1 - a) * 16})`} opacity={Math.min(1, a * 2.5) * (1 - 0.35 * trava)}>
                    <rect x={x} y={y} width={w} height={56} rx={18} fill={ia ? comAlfa(VIDRO.acento, 0.16) : "rgba(255,255,255,0.09)"}
                          stroke={ia ? VIDRO.acento : VIDRO.apagado} strokeWidth={2} strokeOpacity={0.55} />
                    <path d={`M ${x + 22} ${y + 21} H ${x + 170} M ${x + 22} ${y + 37} H ${x + (ia ? 120 : 140)}`}
                          stroke={ia ? VIDRO.acento : VIDRO.tinta} strokeWidth={5} opacity={0.8} />
                  </g>
                );
              })}
              {trava > 0 ? (
                <g opacity={trava}>
                  <rect x={230} y={LIN[3]} width={230} height={56} rx={18} stroke={VIDRO.tinta} strokeWidth={3}
                        strokeDasharray="12 9" strokeDashoffset={-f * 0.8} opacity={0.6 + 0.4 * pulso} />
                  <text x={345} y={LIN[3] + 42} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={40} fill={VIDRO.tinta}>?</text>
                </g>
              ) : null}
            </svg>
          </Vidro>
        </div>

        <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round"
             style={{ position: "absolute", inset: 0, opacity: M }}>
          <path d={`M ${J.x} ${CARD.y + CARD.h} V ${J.y - J.r}`} stroke={VIDRO.tinta} strokeWidth={3} opacity={0.6}
                pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - desce} />
          {ERRADAS.map((e, i) => {
            const y = pillY(i);
            const t = interpolate(f, [e.f - 6, e.f + 4], [0, 1], { ...clamp, easing: PASSEIO });
            return (
              <path key={i} d={`M ${J.x} ${TRONCO} V ${y - 30} C ${J.x} ${y - 6}, ${J.x - 20} ${y}, ${PILL.x + PILL.w + 4} ${y}`}
                    stroke={VIDRO.perigo} strokeWidth={3} opacity={(0.8 - 0.5 * lin(f, e.risca, e.risca + 8)) * (1 - 0.6 * assenta)}
                    pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} />
            );
          })}
          <path d={CAMINHO_VOCE} stroke={VIDRO.acento} strokeWidth={4.5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - abre}
                style={{ filter: `drop-shadow(0 0 8px ${VIDRO.acento})` }} />
          {viagem > 0 && viagem < 1 ? (
            <g transform={`translate(${bx} ${by})`}>
              <path d="M -24 -18 h 48 a 8 8 0 0 1 8 8 v 18 a 8 8 0 0 1 -8 8 H -6 L -16 22 V 16 h -8 a 8 8 0 0 1 -8 -8 V -10 a 8 8 0 0 1 8 -8 Z"
                    fill={VIDRO.acento} style={{ filter: `drop-shadow(0 0 12px ${VIDRO.acento})` }} />
            </g>
          ) : null}

          {no > 0 ? (
            <g transform={`translate(${J.x} ${J.y}) scale(${0.7 + 0.3 * no})`} opacity={no}>
              {resolvido < 1 ? [0, 14].map((d) => {
                const k = (((f - F_TRAVA + d) % 28) + 28) % 28 / 28;
                return <circle key={d} r={J.r + k * (30 + 40 * duvida)} stroke={VIDRO.tinta} strokeWidth={2.5} opacity={(1 - k) * (0.35 + 0.5 * duvida) * (1 - resolvido)} />;
              }) : null}
              <circle r={J.r} fill="rgba(9,15,20,0.92)" stroke={corNo} strokeWidth={3.5} />
              <text y={19} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={54} fill={corNo}>?</text>
            </g>
          ) : null}

          {voce > 0 ? (
            <g transform={`translate(${V.x} ${V.y + (1 - voce) * 30})`} opacity={voce}>
              <circle r={V.r + 12 * aceso} fill={VIDRO.acento} opacity={0.18 * aceso} />
              <circle r={V.r} fill="rgba(9,15,20,0.92)" stroke={interpolateColors(aceso, [0, 1], [VIDRO.apagado, VIDRO.acento])} strokeWidth={4}
                      style={{ filter: aceso > 0 ? `drop-shadow(0 0 ${18 * aceso}px ${VIDRO.acento})` : undefined }} />
              <circle cy={-14} r={17} stroke={VIDRO.tinta} strokeWidth={4} />
              <path d="M -30 34 a 30 26 0 0 1 60 0" stroke={VIDRO.tinta} strokeWidth={4} />
              {aceso > 0 ? (
                <g transform={`translate(44 -44) scale(${0.5 + 0.5 * aceso})`}>
                  <circle r={24 + ((f - F_VOCE) % 26) * 1.1} stroke={VIDRO.acento} strokeWidth={3} opacity={1 - ((f - F_VOCE) % 26) / 26} />
                  <circle r={22 + 2 * pulso} fill={VIDRO.acento} />
                  <path d="M 0 -11 V 3" stroke="#03161A" strokeWidth={5.5} />
                  <circle cy={11} r={3.4} fill="#03161A" />
                </g>
              ) : null}
            </g>
          ) : null}
        </svg>

        <div style={{ position: "absolute", left: 140, width: V.x - V.r - 26 - 140, top: V.y - 34, textAlign: "right",
          fontFamily: SANS, fontWeight: 800, fontSize: 56, letterSpacing: -1.2, whiteSpace: "nowrap",
          color: interpolateColors(aceso, [0, 1], [VIDRO.tinta, VIDRO.acento]),
          opacity: M * ent(f, F_ABRIR + 6, 12), textShadow: "0 4px 18px #000C" }}>você</div>

        {ERRADAS.map((e, i) => {
          const a = ent(f, e.f, 14);
          if (a <= 0) return null;
          const r = interpolate(f, [e.risca, e.risca + 8], [0, 1], { ...clamp, easing: PASSEIO });
          const op = M * Math.min(1, a * 2.5) * (1 - 0.4 * r) * (1 - 0.45 * assenta);
          return (
            <div key={i} style={{ position: "absolute", left: PILL.x, top: pillY(i) - PILL.h / 2, width: PILL.w, height: PILL.h,
              transform: `translateX(${-(1 - a) * 50}px)`, opacity: op, borderRadius: PILL.h / 2,
              border: `3px solid ${VIDRO.perigo}`, background: "rgba(255,90,77,0.14)",
              display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 38, letterSpacing: -0.6, color: VIDRO.perigo, whiteSpace: "nowrap" }}>{e.t}</div>
              <div style={{ position: "absolute", left: 18, top: PILL.h / 2 - 3, height: 6, borderRadius: 3,
                width: (PILL.w - 36) * r, background: VIDRO.perigo }} />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const MotionHumanoNoLoop: React.FC<HumanoNoLoopProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

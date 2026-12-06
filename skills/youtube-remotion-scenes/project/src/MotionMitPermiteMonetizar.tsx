import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Rotulo, SANS, VIDRO, Vidro, comAlfa } from "./vidro";

export const mitPermiteMonetizarSchema = z.object({
  durF: z.number().int().default(283),

  beats: z.array(z.number().int()).default([12, 101, 133, 162, 176, 214, 229, 244]),
  rotulos: z.array(z.string()).default(["clonar", "fork", "monetizar"]),
  selo: z.string().default("MIT"),
});
export type MitPermiteMonetizarProps = z.infer<typeof mitPermiteMonetizarSchema>;
export const mitPermiteMonetizarDefaults: MitPermiteMonetizarProps = {
  durF: 283,
  beats: [12, 101, 133, 162, 176, 214, 229, 244],
  rotulos: ["clonar", "fork", "monetizar"],
  selo: "MIT",
};

const PORTAS = [1010, 1340, 1670];
const PW = 280;
const PY0 = 310;
const PH = 590;
const CARTAO = { x: 110, y: 350, w: 470, h: 430 };
const CARIMBO = { x: CARTAO.x + CARTAO.w - 84, y: CARTAO.y + 20 };
const HASTE = 128;
const PAIRA = 150;
const ENFIA = 196;
const acende = (frame: number, b: number, d = 10) =>
  interpolate(frame - b, [0, d], [0, 1], { ...clamp, easing: DESLIZE });

const Arte: React.FC<{ i: number; t: number; frame: number }> = ({ i, t, frame }) => {
  const C = VIDRO.acento;
  const W = VIDRO.tinta;
  if (i === 0) {

    const d = interpolate(t, [2, 20], [0, 1], { ...clamp, easing: DESLIZE });
    return (
      <g fill="none" strokeLinecap="round" strokeWidth={3}>
        {[0, 1].map((k) => (
          <g key={k} transform={`translate(${52 + k * d * 62} ${48 + k * d * 78})`}>
            <rect width={112} height={146} rx={14} fill="#0A1218" stroke={k ? C : W} opacity={k ? 1 : 0.55} />
            {[36, 64, 92, 120].map((y, n) => (
              <line key={n} x1={20} y1={y} x2={n === 3 ? 58 : 92 - (n % 2) * 22} y2={y} stroke={k ? C : W}
                opacity={k ? 0.9 : 0.4} strokeDasharray={k ? `${Math.max(0, t - 8 - n * 3) * 8} 200` : undefined} />
            ))}
          </g>
        ))}
      </g>
    );
  }
  if (i === 1) {

    return (
      <g fill="none" strokeLinecap="round" strokeWidth={3}>
        <path d="M104 262L104 30" stroke={W} opacity={0.6} strokeDasharray={`${t * 26} 800`} />
        <path d="M104 190C104 120 190 140 190 62" stroke={C} strokeDasharray={`${Math.max(0, t - 7) * 20} 800`} />
        <circle cx={104} cy={262} r={13} fill="#0A1218" stroke={W} opacity={0.75} />
        <circle cx={104} cy={30} r={13} fill="#0A1218" stroke={W} opacity={t > 9 ? 0.75 : 0} />
        <circle cx={190} cy={62} r={15 + Math.sin(frame * 0.18) * 1.5} fill={C} opacity={t > 15 ? 1 : 0} />
      </g>
    );
  }

  return (
    <g fill="#0A1218" strokeWidth={3}>
      {Array.from({ length: 5 }, (_, k) => {
        const a = interpolate(t - 2 - k * 4, [0, 12], [0, 1], { ...clamp, easing: DESLIZE });
        const topo = k === 4;
        return (
          <g key={k} opacity={Math.min(1, a * 3)} transform={`translate(140 ${248 - k * 46 - (1 - a) * 70})`}>
            <path d="M-70 0v20a70 20 0 0 0 140 0v-20" stroke={VIDRO.acento} opacity={topo ? 1 : 0.6} />
            <ellipse rx={70} ry={20} stroke={VIDRO.acento} fill={topo ? VIDRO.acento : "#0A1218"}
              fillOpacity={topo ? 0.35 + 0.15 * Math.sin(frame * 0.2) : 1} opacity={topo ? 1 : 0.6} />
          </g>
        );
      })}
    </g>
  );
};

const Conteudo: React.FC<MitPermiteMonetizarProps> = ({ beats, rotulos, selo }) => {
  const frame = useCurrentFrame();
  const [bEntrego, bMit, bPorQue, bChave, bPermite, b1, b2, b3] = beats;
  const bp = [b1, b2, b3];

  const entrega = acende(frame, bEntrego, 18);
  const passou = interpolate(frame, [bPermite, bPermite + 14], [1, 0.55], clamp);
  const deriva = Math.sin(frame * 0.05) * 5;

  const carimbo = acende(frame, bMit - 6, 14);
  const hasteT = interpolate(frame, [bChave, bPermite], [0, 1], { ...clamp, easing: DESLIZE });
  const pts = [
    { f: bChave, x: CARIMBO.x, y: CARIMBO.y },
    { f: bPermite + 4, x: 760, y: PAIRA },
    { f: b1 - 5, x: PORTAS[0], y: PAIRA },
    { f: b1, x: PORTAS[0], y: ENFIA },
    { f: b1 + 4, x: PORTAS[0], y: ENFIA },
    { f: b2 - 4, x: PORTAS[1], y: PAIRA },
    { f: b2, x: PORTAS[1], y: ENFIA },
    { f: b2 + 4, x: PORTAS[1], y: ENFIA },
    { f: b3 - 4, x: PORTAS[2], y: PAIRA },
    { f: b3, x: PORTAS[2], y: ENFIA },
  ];
  const fs = pts.map((p) => p.f);
  const kx = interpolate(frame, fs, pts.map((p) => p.x), { ...clamp, easing: PASSEIO });
  const ky = interpolate(frame, fs, pts.map((p) => p.y), { ...clamp, easing: PASSEIO });
  const seloX = frame < bChave ? CARIMBO.x + (1 - entrega) * -70 : kx;
  const seloY = frame < bChave ? CARIMBO.y + deriva : ky;
  const pulso = interpolate(frame - bPorQue, [0, 26], [0, 1], clamp);
  const brasa = Math.max(acende(frame, bMit), 1 - Math.abs(pulso - 0.25) * 4, ...bp.map((b) => 1 - Math.abs(frame - b) / 8));

  return (
    <AbsoluteFill>
      <Fundo frame={frame} />

      <div style={{ position: "absolute", left: CARTAO.x, top: CARTAO.y, width: CARTAO.w,
        transform: `translate(${(1 - entrega) * -70}px, ${deriva}px)` }}>
        <Vidro brilho={interpolate(frame - bMit, [0, 26], [0, 1], clamp)}
          style={{ height: CARTAO.h, padding: "40px 44px", opacity: passou, boxSizing: "border-box" }}>
          <Rotulo corpo={30}>open source</Rotulo>
          <div style={{ marginTop: 44, display: "flex", flexDirection: "column", gap: 26 }}>
            {[0.78, 0.52, 0.9, 0.44, 0.66].map((w, n) => {
              const a = interpolate(frame, [n * 4, n * 4 + 16], [0.25, 1], { ...clamp, easing: DESLIZE });
              const vivo = (Math.floor(frame / 22) + 5 - n) % 5 === 0;
              return (
                <div key={n} style={{ height: 16, borderRadius: 8, width: `${w * a * 100}%`,
                  marginLeft: n === 1 || n === 3 ? 44 : 0,
                  background: vivo ? VIDRO.acento : VIDRO.apagado, opacity: vivo ? 0.9 : 0.4 }} />
              );
            })}
          </div>
        </Vidro>
      </div>

      {PORTAS.map((px, i) => {
        const a = acende(frame, bp[i], 16);
        const t = Math.max(0, frame - bp[i]);
        const prox = bp[i + 1];
        const op = (0.72 + 0.28 * a) * (prox === undefined ? 1 : interpolate(frame, [prox, prox + 12], [1, 0.55], clamp));
        return (
          <div key={i} style={{ position: "absolute", left: px - PW / 2, top: PY0, width: PW,
            transform: `translateY(${Math.sin(frame * 0.05 + i * 1.3) * 4 - a * 10}px)` }}>
            <Vidro brilho={interpolate(frame - bp[i], [0, 24], [0, 1], clamp)}
              style={{ height: PH, opacity: op,
                boxShadow: `0 34px 90px rgba(0,0,0,0.46), inset 0 1.5px 0 rgba(255,255,255,0.42), inset 0 0 0 ${1 + a * 1.5}px ${comAlfa(VIDRO.acento, 0.09 + a * 0.75)}, 0 0 ${a * 60}px ${comAlfa(VIDRO.acento, a * 0.35)}` }}>
              <svg width={PW} height={PH} viewBox={`0 0 ${PW} ${PH}`} style={{ display: "block" }}>
                <g transform={`translate(${PW / 2} ${290 - a * 194}) scale(${3 - a * 1.3})`} fill="none" strokeWidth={2.2} strokeLinecap="round"
                  stroke={a > 0.05 ? VIDRO.acento : VIDRO.apagado}>
                  <path d="M-11 -2V-12a11 11 0 0 1 22 0V-2" transform={`translate(0 ${-a * 7}) rotate(${-a * 28} -11 -2)`} />
                  <rect x={-17} y={-2} width={34} height={26} rx={6} fill="#0A1218" />
                  <line x1={0} y1={8} x2={0} y2={15} />
                </g>
                <g transform="translate(0 160)" opacity={Math.min(1, a * 2.5)}>
                  {a > 0.01 ? <Arte i={i} t={t} frame={frame} /> : null}
                </g>
              </svg>
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center",
                fontFamily: SANS, fontWeight: 800, fontSize: 42, letterSpacing: -1,
                color: VIDRO.acento, textShadow: `0 0 ${a * 28}px ${VIDRO.acento}88`,
                ...deslize(frame, { entra: bp[i] + 2, dur: 15, de: "baixo", dist: 22 }) }}>
                {rotulos[i] ?? ""}
              </div>
            </Vidro>
          </div>
        );
      })}

      <div style={{ position: "absolute", left: seloX, top: seloY, width: 0, height: 0,
        opacity: Math.min(1, carimbo * 3), transform: `scale(${1.5 - 0.5 * carimbo})` }}>
        {pulso > 0 && pulso < 1 ? (
          <div style={{ position: "absolute", left: -60 - pulso * 90, top: -60 - pulso * 90,
            width: 120 + pulso * 180, height: 120 + pulso * 180, borderRadius: "50%",
            border: `3px solid ${VIDRO.acento}`, opacity: (1 - pulso) * 0.8, boxSizing: "border-box" }} />
        ) : null}
        <svg width={80} height={HASTE + 10} style={{ position: "absolute", left: -40, top: 0, overflow: "visible" }}>
          <path d={`M40 50L40 ${50 + (HASTE - 50) * hasteT}M40 ${50 + (HASTE - 78) * hasteT}l${18 * hasteT} 0M40 ${50 + (HASTE - 56) * hasteT}l${13 * hasteT} 0`}
            fill="none" stroke={VIDRO.acento} strokeWidth={6} strokeLinecap="round" opacity={hasteT > 0.01 ? 1 : 0} />
        </svg>
        <div style={{ position: "absolute", left: -58, top: -58, width: 116, height: 116, borderRadius: "50%",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: -1, color: "#03161A",
          background: `linear-gradient(180deg, #FFFFFF66 0%, transparent 50%), ${VIDRO.acento}`,
          boxShadow: `0 10px 34px ${VIDRO.acento}55, 0 0 ${20 + Math.max(0, brasa) * 70}px ${VIDRO.acento}, inset 0 1px 0 #FFFFFF99` }}>
          {selo}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const MotionMitPermiteMonetizar: React.FC<MitPermiteMonetizarProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

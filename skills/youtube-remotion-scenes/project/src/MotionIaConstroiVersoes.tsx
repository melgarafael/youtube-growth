import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

const BEATS = [22, 38, 65, 125, 214, 237, 321, 332, 346];
const P = { x: 290, y: 560 };
const C = { x: 830, y: 540, r: 122 };
const T = { x: 1440, base: 950, rowH: 32, w: 300, rows: 20 };
const APAGADO = "#4A5866";

export const iaConstroiVersoesSchema = z.object({
  durF: z.number().int().default(365),
  beats: z.array(z.number().int()).default(BEATS),
  rotuloAprendizados: z.string().default("aprendizados"),
  rotuloSozinha: z.string().default("sozinha"),
  rotuloIa: z.string().default("IA"),
  versao: z.array(z.string()).default(["0", ".20", ".0"]),
});
export type IaConstroiVersoesProps = z.infer<typeof iaConstroiVersoesSchema>;
export const iaConstroiVersoesDefaults: IaConstroiVersoesProps = {
  durF: 365,
  beats: BEATS,
  rotuloAprendizados: "aprendizados",
  rotuloSozinha: "sozinha",
  rotuloIa: "IA",
  versao: ["0", ".20", ".0"],
};

const tr = (f: number, a: number, b: number, easing = OUT) =>
  interpolate(f, [a, b], [0, 1], { ...clamp, easing });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const hex = (r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = ((-90 + i * 60) * Math.PI) / 180;
    return `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  }).join("") + "Z";

export const MotionIaConstroiVersoes: React.FC<IaConstroiVersoesProps> = ({
  beats, rotuloAprendizados, rotuloSozinha, rotuloIa, versao,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const B = beats && beats.length >= BEATS.length ? beats : BEATS;
  const V = versao && versao.length >= 3 ? versao : ["0", ".20", ".0"];
  const [bExp, bIa, bEnt, bApr, bCon, bSoz, bV0, bV1, bV2] = B;

  const pico = useImpact(frame, fps, bV1, { shake: 6, pulse: 0.16 });
  const fecho = useImpact(frame, fps, bV2, { shake: 2.5, pulse: 0.07 });
  const engole = bApr + 40;
  const gole = useImpact(frame, fps, engole, { shake: 2, pulse: 0.12 });

  const recuo = tr(frame, bSoz, bSoz + 16);
  const pessoaOp = lerp(1, 0.26, recuo);
  const pessoaDx = -46 * recuo;

  const aceso = tr(frame, bIa, bIa + 8);
  const giro = frame * 1.6;
  const construindo = frame >= bCon;

  const vai = tr(frame, bEnt, bApr - 6, SUCK);
  const some = tr(frame, engole - 16, engole, SUCK);
  const blocoX = lerp(lerp(P.x + 170, C.x - 235, vai), C.x, some);
  const blocoY = lerp(lerp(P.y + 30, C.y, vai), C.y, some) + Math.sin(frame / 9) * 5 * (1 - some);
  const blocoS = lerp(1, 0.15, some);
  const rotAprOp = tr(frame, bApr, bApr + 6) * lerp(1, 0.5, tr(frame, bCon, bCon + 20));
  const rotAprX = lerp(C.x - 235, C.x, some);
  const rotAprY = lerp(C.y + 132, C.y + 218, some);

  const passo = (bV0 - 6 - bCon) / T.rows;
  const fRow = (i: number) => bCon + i * passo;
  const feitas = Math.min(T.rows, Math.max(0, Math.floor((frame - bCon) / passo) + 1));
  const topoY = T.base - (construindo ? feitas : 0) * T.rowH;

  const vOp = [bV0, bV1, bV2].map((b) => tr(frame, b, b + 3));
  const vScale = 1 + pico.pulse + fecho.pulse + 0.1 * (1 - tr(frame, bV0, bV0 + 6)) * vOp[0];
  const vivo = 1 + 0.025 * Math.sin(frame / 5);

  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <AbsoluteFill
        style={{ transform: `translate(${pico.shakeX + fecho.shakeX + gole.shakeX}px, ${pico.shakeY + fecho.shakeY + gole.shakeY}px)` }}
      >
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="icv-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <g filter="url(#icv-glow)" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <line x1={150} y1={T.base} x2={1770} y2={T.base} stroke={KIN.grid} strokeWidth={3}
              strokeDasharray="18 14" strokeDashoffset={-frame * 1.2} />

            <g transform={`translate(${P.x + pessoaDx},${P.y})`} opacity={pessoaOp} stroke={KIN.paper} strokeWidth={6}>
              <circle cx={0} cy={-150 + Math.sin(frame / 14) * 3} r={52} />
              <path d="M-104 130 Q-104 -62 0 -62 Q104 -62 104 130" />
              <line x1={-140} y1={130} x2={140} y2={130} />
              <path d={`M60 20 Q${110 + 40 * vai} ${30 - 20 * vai} ${150 + 30 * vai * (1 - recuo)} ${40 - 30 * vai}`} strokeWidth={5} />
            </g>

            {frame >= bExp && frame < bEnt + 10 &&
              [0, 1, 2].map((i) => {
                const t = (((frame - bExp - i * 8) % 26) + 26) % 26 / 26;
                if (frame - bExp - i * 8 < 0) return null;
                const x = lerp(P.x + 90, C.x - 170, t);
                const h = 34 + t * 30;
                return (
                  <path key={i} d={`M${x} ${P.y - 150 - h} Q${x + 26} ${P.y - 150} ${x} ${P.y - 150 + h}`}
                    stroke={KIN.paper} strokeWidth={5} opacity={Math.sin(Math.PI * t) * 0.9} />
                );
              })}

            {some < 1 && (
              <g transform={`translate(${blocoX},${blocoY}) scale(${blocoS})`} opacity={1 - some * 0.6}>
                {[0, 1, 2].map((i) => (
                  <g key={i}>
                    <rect x={-70} y={-54 + i * 38} width={140} height={30} rx={6}
                      stroke={KIN.gold} strokeWidth={4} fill={KIN.gold} fillOpacity={0.14} />
                    <line x1={-52} y1={-39 + i * 38} x2={-10 + i * 16} y2={-39 + i * 38} stroke={KIN.gold} strokeWidth={4} />
                  </g>
                ))}
              </g>
            )}

            <g transform={`translate(${C.x},${C.y}) scale(${1 + gole.pulse + (construindo ? 0.02 * Math.sin(frame * 1.2) : 0)})`}>
              <path d={hex(C.r)} stroke={APAGADO} strokeWidth={5} />
              <g opacity={aceso}>
                <path d={hex(C.r)} stroke={KIN.cyan} strokeWidth={6} fill={KIN.cyan} fillOpacity={0.07} />
                <path d={hex(C.r + 22)} stroke={KIN.cyan} strokeWidth={3} strokeDasharray="10 16"
                  strokeDashoffset={-frame * (construindo ? 3 : 1)} opacity={0.6} />
              </g>
              {[0, 1, 2].map((i) => {
                const a = ((giro + i * 120) * Math.PI) / 180;
                const x = Math.cos(a) * 62, y = Math.sin(a) * 62;
                const cor = aceso > 0.5 ? KIN.cyan : APAGADO;
                return (
                  <g key={i} stroke={cor}>
                    <line x1={0} y1={0} x2={x} y2={y} strokeWidth={4} />
                    <circle cx={x} cy={y} r={11 + 3 * Math.sin(frame / 4 + i * 2)} strokeWidth={4} fill={KIN.bg} />
                  </g>
                );
              })}
              <circle r={17} fill={some >= 1 ? KIN.gold : aceso > 0.5 ? KIN.cyan : APAGADO} />
            </g>

            <rect x={T.x - T.w / 2} y={T.base - T.rows * T.rowH} width={T.w} height={T.rows * T.rowH}
              stroke={KIN.grid} strokeWidth={3} strokeDasharray="12 12" strokeDashoffset={frame * 0.8} />
            {Array.from({ length: T.rows }, (_, i) => {
              const f0 = fRow(i);
              if (frame < f0) return null;
              const cai = tr(frame, f0, f0 + 6, SNAP);
              const novo = 1 - tr(frame, f0, f0 + 9);
              const y = T.base - (i + 1) * T.rowH - (1 - cai) * 46;
              const juntas = i % 2 ? [T.w * 0.25, T.w * 0.75] : [T.w * 0.5];
              const x0 = T.x - T.w / 2;
              return (
                <g key={i} opacity={Math.min(1, cai * 1.4)}>
                  <rect x={x0} y={y + 2} width={T.w} height={T.rowH - 4} rx={3}
                    stroke={KIN.gold} strokeWidth={3} fill={KIN.gold} fillOpacity={0.1 + novo * 0.5} />
                  {juntas.map((j) => (
                    <line key={j} x1={x0 + j} y1={y + 4} x2={x0 + j} y2={y + T.rowH - 4} stroke={KIN.gold} strokeWidth={3} />
                  ))}
                  {novo > 0.02 && (
                    <line x1={C.x + C.r + 16} y1={C.y} x2={x0 - 8} y2={y + T.rowH / 2}
                      stroke={KIN.cyan} strokeWidth={5} opacity={novo} />
                  )}
                </g>
              );
            })}
            {construindo && (
              <g transform={`translate(${T.x + T.w / 2 - 18},${topoY})`} stroke={KIN.cyan} strokeWidth={4}>
                <line x1={0} y1={0} x2={0} y2={-38} />
                <path d="M0 -38 L30 -29 L0 -20 Z" fill={KIN.cyan} fillOpacity={0.5} />
              </g>
            )}
          </g>

          <text x={C.x} y={C.y - 178} textAnchor="middle" dominantBaseline="central" fontFamily={SANS}
            fontWeight={800} fontSize={46} fill={KIN.cyan} opacity={aceso}>{rotuloIa}</text>
          <text x={rotAprX} y={rotAprY} textAnchor="middle" dominantBaseline="central" fontFamily={SANS}
            fontWeight={800} fontSize={44} fill={KIN.gold} opacity={rotAprOp}>{rotuloAprendizados}</text>
          <text x={T.x} y={T.base + 58} textAnchor="middle" dominantBaseline="central" fontFamily={SANS}
            fontWeight={800} fontSize={46} fill={KIN.cyan} opacity={tr(frame, bSoz, bSoz + 6)}
            transform={`translate(0,${(1 - tr(frame, bSoz, bSoz + 8, SNAP)) * 20})`}>{rotuloSozinha}</text>
          <g transform={`translate(${T.x},186) scale(${vScale * vivo})`}>
            <text x={0} y={0} textAnchor="middle" dominantBaseline="central" fontFamily={SANS}
              fontWeight={800} fontSize={128} fill={KIN.gold}
              style={{ fontVariantNumeric: "tabular-nums", filter: `drop-shadow(0 0 ${14 + pico.pulse * 120}px ${KIN.gold}99)` }}>
              {V.slice(0, 3).map((s, i) => (
                <tspan key={i} fillOpacity={vOp[i]}>{s}</tspan>
              ))}
            </text>
          </g>
        </svg>
        <div style={{ position: "absolute", left: T.x, top: 186, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={bV1} colors={[KIN.gold, KIN.cyan]} count={18} spread={240} />
        </div>
      </AbsoluteFill>
      <Flash opacity={pico.flash * 0.8} color={KIN.gold} at="75% 18%" />
      <Flash opacity={gole.flash * 0.45} color={KIN.cyan} at="43% 50%" />
    </AbsoluteFill>
  );
};

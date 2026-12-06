import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Rotulo, SANS, VIDRO, Vidro } from "./vidro";

export const skillMontaClienteSchema = z.object({ durF: z.number(), transparent: z.boolean().optional() });
export type SkillMontaClienteProps = z.infer<typeof skillMontaClienteSchema>;
export const skillMontaClienteDefaults: SkillMontaClienteProps = { durF: 485, transparent: true };

const F_SKILL = 12;
const F_CLIENTE = 38;
const F_MONTA = 64;
const F_NUMERO = 159;
const F_CANAL = 202;
const F_AGENTES = 234;
const F_ROTEADORES = 258;
const F_FOLLOW = 284;
const F_BASE = 321;
const F_TEXTOS = 381;
const F_TESTAR = 431;
const F_CONVERSAS = 450;

const PX = 1300, PY = 24, PW = 560, PH = 426;
const NO = { x: 74, y: 226, r: 46 };
const QX = 210, QW = 322, QH = 44;
const qy = (i: number) => 76 + i * 51;
const ITENS = ["número", "canal", "agentes", "roteadores", "follow-ups", "base", "textos"];
const BEAT = [F_NUMERO, F_CANAL, F_AGENTES, F_ROTEADORES, F_FOLLOW, F_BASE, F_TEXTOS];

const noBraco = (i: number, t: number): [number, number] => {
  const y = qy(i);
  const P = [[NO.x + NO.r, NO.y], [NO.x + NO.r + 40, NO.y], [QX - 50, y], [QX, y]];
  const u = 1 - t, w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [0, 1].map((k) => w.reduce((acc, wj, j) => acc + wj * P[j][k], 0)) as [number, number];
};
const A = VIDRO.acento, T = VIDRO.tinta, G = VIDRO.apagado;
const L = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

const Icone: React.FC<{ i: number; cor: string }> = ({ i, cor }) => {
  const s = { ...L, stroke: cor, strokeWidth: 3 };
  if (i === 0) return <g {...s}><rect x={-11} y={-18} width={22} height={36} rx={5} /><path d="M-3 12H3" /></g>;
  if (i === 1) return <g {...s}><path d="M-17 -12H17V8H-2L-10 16V8H-17Z" /></g>;
  if (i === 2) return <g {...s}><rect x={-15} y={-10} width={30} height={24} rx={7} /><path d="M0 -10V-17" /><circle cx={-6} cy={2} r={2.5} fill={cor} /><circle cx={6} cy={2} r={2.5} fill={cor} /></g>;
  if (i === 3) return <g {...s}><path d="M-17 0H-3M-3 0L14 -13M-3 0H14M-3 0L14 13" /><circle cx={-3} cy={0} r={3} fill={cor} /></g>;
  if (i === 4) return <g {...s}><path d="M14 -6A15 15 0 1 0 15 6" /><path d="M8 -12L14 -6L20 -12" /><path d="M0 -6V1L5 5" /></g>;
  if (i === 5) return <g {...s}><ellipse cx={0} cy={-11} rx={15} ry={5} /><path d="M-15 -11V11A15 5 0 0 0 15 11V-11M-15 0A15 5 0 0 0 15 0" /></g>;
  return <g {...s}><path d="M-12 -17H6L13 -10V17H-12Z" /><path d="M-6 -6H7M-6 2H7M-6 10H2" /></g>;
};

const Conteudo: React.FC<SkillMontaClienteProps> = ({ durF }) => {
  const f = useCurrentFrame();
  const on = (at: number, d = 14) => interpolate(f, [at, at + d], [0, 1], { ...clamp, easing: DESLIZE });
  const painel = deslize(f, { entra: 0, sai: durF - 14, dur: 16, durSai: 10, de: "dir", dist: 120 });
  const brilho = interpolate(f, [2, 30], [0, 1], { ...clamp, easing: DESLIZE });
  const fim = on(F_TESTAR, 16);
  const no = on(F_SKILL, 16);
  const pulsoNo = 0.5 + 0.5 * Math.sin(f / 6);

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: PX, top: PY, width: PW, height: PH, transform: painel.transform }}>
        <Vidro brilho={brilho} densidade={0.86} raio={34} style={{ width: PW, height: PH, opacity: Number(painel.opacity) }}>
          <div style={{ position: "absolute", left: 28, top: 20, ...deslize(f, { entra: F_CLIENTE - 4, dur: 14, de: "esq", dist: 30 }) }}>
            <Rotulo corpo={24}>cliente novo</Rotulo>
          </div>
          <svg width={PW} height={PH} viewBox={`0 0 ${PW} ${PH}`} style={{ display: "block" }}>
            {ITENS.map((_, i) => {
              const y = qy(i);
              const d = `M${NO.x + NO.r} ${NO.y}C${NO.x + NO.r + 40} ${NO.y} ${QX - 50} ${y} ${QX} ${y}`;
              const toco = 0.18 * on(F_MONTA + i * 3, 14);
              const cresce = Math.max(toco, on(BEAT[i] - 10, 12));
              const vivo = f >= BEAT[i];
              const dim = vivo ? Math.max(1 - 0.45 * on(BEAT[i + 1] ?? 9999, 14), fim) : 0.6;
              return (
                <g key={i} opacity={dim}>
                  <path d={d} {...L} stroke={vivo ? A : G} strokeWidth={vivo ? 3 : 2.5} pathLength={1}
                    strokeDasharray={`${cresce} 1`} />
                  {vivo
                    ? [0, 1].map((k) => {
                        const u = (f * 0.025 + k * 0.5 + i * 0.17) % 1;
                        const [cx, cy] = noBraco(i, u);
                        return <circle key={k} cx={cx} cy={cy} r={4.5} fill={T} opacity={Math.sin(u * Math.PI)} />;
                      })
                    : null}
                </g>
              );
            })}

            {ITENS.map((rot, i) => {
              const y = qy(i);
              const vaga = on(F_MONTA + 4 + i * 3, 12) * (1 - on(BEAT[i] - 2, 8));
              const a = on(BEAT[i], 16);
              const vivo = f >= BEAT[i];
              const acende = Math.max(1 - on(BEAT[i] + 18, 24) * 0.55, fim);
              const dim = vivo ? Math.max(1 - 0.45 * on(BEAT[i + 1] ?? 9999, 14), fim) : 0;
              const c = vivo ? A : G;
              return (
                <g key={i}>
                  {vaga > 0 ? (
                    <rect x={QX} y={y - QH / 2} width={QW} height={QH} rx={14} {...L} stroke={G} strokeWidth={2}
                      strokeDasharray="12 10" strokeDashoffset={-f * 0.6} opacity={0.55 * vaga} />
                  ) : null}
                  {vivo ? (
                    <g transform={`translate(${(1 - a) * -26} 0)`} opacity={Math.min(1, a * 3) * dim}>
                      <rect x={QX} y={y - QH / 2} width={QW} height={QH} rx={14} fill={A} fillOpacity={0.06 + 0.12 * acende}
                        stroke={c} strokeWidth={2.5 + acende} style={{ filter: `drop-shadow(0 0 ${14 * acende}px ${A})` }} />
                      <g transform={`translate(${QX + 30} ${y}) scale(0.78)`}><Icone i={i} cor={c} /></g>
                      <text x={QX + 58} y={y + 1} dominantBaseline="central" fontFamily={SANS} fontWeight={700} fontSize={29}
                        fill={T}>{rot}</text>
                    </g>
                  ) : null}
                </g>
              );
            })}

            {[F_TESTAR, F_CONVERSAS].map((b, k) => {
              const o = on(b, 12);
              if (o <= 0) return null;
              const y = qy(6) + (k === 0 ? -5 : 5);
              const x = k === 0 ? QX + 172 : QX + 238;
              return (
                <g key={k} transform={`translate(${x} ${y + (1 - o) * 10})`} opacity={o}>
                  <rect x={0} y={-12} width={54} height={24} rx={12} fill={k ? A : "none"} fillOpacity={k ? 0.9 : 0}
                    stroke={k ? A : T} strokeWidth={2.5} />
                  <path d="M13 0H41" stroke={k ? "#03161A" : T} strokeWidth={3} strokeLinecap="round" />
                </g>
              );
            })}

            <g transform={`translate(${NO.x} ${NO.y}) scale(${(NO.r / 58) * (0.8 + 0.2 * no + 0.05 * fim * pulsoNo)})`} opacity={no}>
              <circle r={58} fill="rgba(5,8,12,0.9)" stroke={A} strokeWidth={3}
                style={{ filter: `drop-shadow(0 0 ${16 + 22 * Math.max(on(F_MONTA, 8) * (1 - on(F_MONTA + 20, 20)), fim * pulsoNo)}px ${A})` }} />
              <g transform={`rotate(${f * 1.1})`}>
                <circle r={40} {...L} stroke={A} strokeWidth={2.5} strokeDasharray="34 28" />
              </g>
              <path d="M5 -24L-12 4H2L-4 24L13 -6H0Z" fill={A} />
            </g>
            <text x={NO.x} y={NO.y + NO.r + 32} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={29} fill={A}
              opacity={on(F_SKILL + 2, 12)}>skill</text>
          </svg>
        </Vidro>
      </div>
    </AbsoluteFill>
  );
};

export const MotionSkillMontaCliente: React.FC<SkillMontaClienteProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

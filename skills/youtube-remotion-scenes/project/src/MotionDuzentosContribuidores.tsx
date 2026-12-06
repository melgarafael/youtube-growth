import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp, countUp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const duzentosContribuidoresSchema = z.object({ durF: z.number(), transparent: z.boolean().optional() });
export type DuzentosContribuidoresProps = z.infer<typeof duzentosContribuidoresSchema>;
export const duzentosContribuidoresDefaults: DuzentosContribuidoresProps = { durF: 146 };

const F_5 = 12;
const F_MIL = 37;
const F_ESTRELAS = 42;
const F_200 = 72;
const F_PESSOAS = 83;
const F_TRABALHANDO = 103;
const F_TODOS = 120;

const ES = { x: 590, y: 235, r: 78 };
const RX = 960, RY = 720, RW = 440, RH = 250;
const DY = RY + RH / 2 + 46;
const A = VIDRO.acento, T = VIDRO.tinta, G = VIDRO.apagado;

const estrela = (r: number) =>
  Array.from({ length: 10 }, (_, k) => {
    const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = k % 2 ? r * 0.45 : r;
    return `${k ? "L" : "M"}${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`;
  }).join("") + "Z";

const GENTE = (() => {
  const out: { x: number; y: number; ux: number; uy: number; chega: number; fio: boolean }[] = [];
  let k = 0;
  while (out.length < 200) {
    const a = random(`dz-a${k}`) * Math.PI * 2, t = 0.32 + 0.68 * Math.sqrt(random(`dz-r${k}`));
    k++;
    const x = RX + Math.cos(a) * 900 * t, y = RY + Math.sin(a) * 330 * t;
    if (y < 430 || y > 1040 || x < 60 || x > 1860) continue;
    if (x > 690 && x < 1230 && y > 560 && y < 950) continue;
    if (out.some((p) => Math.hypot(p.x - x, (p.y - y) * 1.3) < 34)) continue;
    const dx = x - RX, dy = y - RY, len = Math.hypot(dx, dy);
    out.push({ x, y, ux: dx / len, uy: dy / len, chega: 0, fio: false });
  }
  return out.map((p, i) => ({ ...p, chega: Math.round(F_200 - 10 + 30 * Math.sqrt(((i * 37) % 200) / 200)), fio: i % 3 === 0 }));
})();

const borda = (p: { x: number; y: number }) => {
  const dx = p.x - RX, dy = p.y - RY;
  const t = Math.min((RW / 2) / Math.abs(dx || 1e-6), (RH / 2) / Math.abs(dy || 1e-6));
  return [RX + dx * t, RY + dy * t];
};

const Conteudo: React.FC<DuzentosContribuidoresProps> = () => {
  const f = useCurrentFrame();
  const on = (at: number, d = 14) => interpolate(f, [at, at + d], [0, 1], { ...clamp, easing: DESLIZE });

  const v = countUp(f, F_5 - 2, F_ESTRELAS - F_5 + 4, 5.6);
  const cai = Array.from({ length: 16 }, (_, i) => ({ t0: 2 + i * 2.4, x: ES.x + (random(`dz-sx${i}`) - 0.5) * 260 }));
  const pulsoE = Math.max(0, ...cai.map((c) => interpolate(f - c.t0 - 14, [0, 2, 8], [0, 1, 0], clamp)));
  const estrelaAc = Math.max(pulsoE * 0.7, on(F_ESTRELAS, 8) * (1 - on(F_ESTRELAS + 16, 20) * 0.5));

  const n200 = Math.round(countUp(f, F_200 - 2, 30, 200));
  const trab = on(F_TRABALHANDO, 10);
  const repo = deslize(f, { entra: -14, de: "baixo", dist: 80 });

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="duzentos" />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }} fill="none" strokeLinecap="round">
        {GENTE.map((p, i) => {
          const e = interpolate(f - p.chega, [0, 16], [0, 1], { ...clamp, easing: DESLIZE });
          if (e <= 0) return null;
          const fora = (1 - e) * 320;
          const x = p.x + p.ux * fora, y = p.y + p.uy * fora + Math.sin(f / 24 + i) * 2;
          const [bx, by] = borda(p);
          const fio = p.fio ? interpolate(f - p.chega - 8, [0, 10], [0, 1], { ...clamp, easing: PASSEIO }) : 0;
          const u = (f * 0.03 + i * 0.37) % 1;
          return (
            <g key={i}>
              {fio > 0 ? (
                <path d={`M${p.x} ${p.y}L${bx} ${by}`} stroke={A} strokeWidth={1.5} opacity={0.16 + 0.14 * trab}
                  pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - fio} />
              ) : null}
              {p.fio && trab > 0 ? (
                <circle cx={p.x + (bx - p.x) * u} cy={p.y + (by - p.y) * u} r={4} fill={A} opacity={trab * Math.sin(u * Math.PI)} />
              ) : null}
              <g transform={`translate(${x} ${y})`} opacity={Math.min(1, e * 3)}>
                <circle r={11} fill="rgba(9,15,20,0.92)" stroke={A} strokeWidth={2} />
                <circle cy={-3} r={3} fill={T} />
                <path d="M-5.5 6a5.5 5 0 0 1 11 0" stroke={T} strokeWidth={2} />
              </g>
            </g>
          );
        })}
      </svg>

      <div style={{ position: "absolute", left: RX - RW / 2, top: RY - RH / 2, width: RW, height: RH, transform: repo.transform }}>
        <Vidro densidade={0.82} brilho={interpolate(f, [0, 28], [0.25, 1], { ...clamp, easing: DESLIZE })}
          style={{ height: RH, opacity: Number(repo.opacity) }}>
          <svg viewBox={`0 0 ${RW} ${RH}`} width={RW} height={RH} fill="none" strokeLinecap="round" style={{ display: "block" }}>
            <g stroke={A} strokeWidth={3}>
              <circle cx={38} cy={30} r={7} /><circle cx={38} cy={62} r={7} /><circle cx={64} cy={40} r={7} />
              <path d="M38 37V55M64 47q0 9-18 12" />
            </g>
            {[[0, 230], [30, 280], [30, 180], [0, 250]].map(([rec, w], i) => (
              <path key={i} d={`M${110 + rec} ${70 + i * 40}h${w}`} stroke={T} strokeWidth={10} opacity={0.4 * (1 - on(F_200 - 8, 10))} />
            ))}
          </svg>
          <div style={{ position: "absolute", left: 0, right: 0, top: 30, textAlign: "center", fontFamily: SANS, fontWeight: 800,
            fontSize: 150, lineHeight: 1, letterSpacing: -4, color: A, textShadow: `0 0 50px ${A}66`, fontVariantNumeric: "tabular-nums",
            ...deslize(f, { entra: F_200 - 4, dur: 14, de: "baixo", dist: 40 }) }}>
            {n200}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 182, textAlign: "center", fontFamily: SANS, fontWeight: 700,
            fontSize: 44, color: T, ...deslize(f, { entra: F_PESSOAS - 2, dur: 14, de: "baixo", dist: 24 }) }}>
            pessoas
          </div>
        </Vidro>
        <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none",
          boxShadow: `inset 0 0 0 3px ${A}, 0 0 ${40 + 20 * Math.sin(f / 4)}px ${A}66`, opacity: trab * (0.6 + 0.4 * Math.sin(f / 4)) }} />
      </div>

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 7 }, (_, k) => {
          const e = on(F_TODOS - 4 + k * 2, 10);
          const vez = f >= F_TODOS + 16 ? (Math.floor((f - F_TODOS - 16) / 4) % 7 === k ? 1 : 0) : 0;
          const ac = Math.max(on(F_TODOS + k * 2, 6) * (1 - on(F_TODOS + 12 + k * 2, 10) * 0.8), vez);
          return (
            <rect key={k} x={RX - 217 + k * 64} y={DY - 22 + (1 - e) * 20} width={50} height={44} rx={10}
              fill={A} fillOpacity={0.1 + 0.6 * ac} stroke={ac > 0.3 ? A : G} strokeWidth={2.5} opacity={e}
              style={{ filter: `drop-shadow(0 0 ${14 * ac}px ${A})` }} />
          );
        })}
      </svg>

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }} strokeLinejoin="round">
        {cai.map((c, i) => {
          const u = interpolate(f - c.t0, [0, 14], [0, 1], { ...clamp, easing: PASSEIO });
          if (u <= 0 || u >= 1) return null;
          return (
            <path key={i} d={estrela(14)} fill={A} opacity={Math.min(1, u * 4) * (1 - u * 0.6)}
              transform={`translate(${c.x + (ES.x - c.x) * u} ${-30 + (ES.y + 30) * u}) rotate(${u * 180})`} />
          );
        })}
        <g transform={`translate(${ES.x} ${ES.y}) scale(${1 + 0.08 * pulsoE})`}>
          <path d={estrela(ES.r)} fill={A} fillOpacity={0.12 + 0.5 * estrelaAc} stroke={A} strokeWidth={5}
            style={{ filter: `drop-shadow(0 0 ${12 + 26 * estrelaAc}px ${A})` }} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 710, top: 148, fontFamily: SANS, fontWeight: 800, fontSize: 170, lineHeight: 1,
        letterSpacing: -5, color: T, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums", textShadow: "0 6px 26px #000C",
        ...deslize(f, { entra: F_5 - 4, dur: 14, de: "dir", dist: 60 }) }}>
        {v.toFixed(1).replace(".", ",")}
        <span style={{ color: A, marginLeft: 26, opacity: on(F_MIL - 2, 8) }}>mil</span>
      </div>
      <div style={{ position: "absolute", left: 716, top: 330, fontFamily: SANS, fontWeight: 700, fontSize: 46, color: G,
        ...deslize(f, { entra: F_ESTRELAS - 2, dur: 14, de: "baixo", dist: 24 }) }}>
        estrelas
      </div>
    </AbsoluteFill>
  );
};

export const MotionDuzentosContribuidores: React.FC<DuzentosContribuidoresProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

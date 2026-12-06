import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, deslize, DESLIZE, Fundo, PASSEIO, Rotulo, SANS, VIDRO, Vidro } from "./vidro";

export const empresaDePecasSchema = z.object({ durF: z.number() });
export type EmpresaDePecasProps = z.infer<typeof empresaDePecasSchema>;
export const empresaDePecasDefaults: EmpresaDePecasProps = { durF: 148 };

const F_PECAS = 12, F_ENTREGANDO = 35, F_AUTONOMIZAR = 77, F_EMPRESA = 126;

type Lado = "esq" | "dir" | "cima" | "baixo";
type Peca = { x: number; y: number; w: number; h: number; entra: number; de: Lado };
const ROW2_Y = 500, ROW3_Y = 750, W = 300, H = 140;

const PECAS: Peca[] = [
  { x: 960, y: 250, w: 340, h: 160, entra: -40, de: "cima" },
  { x: 470, y: ROW2_Y, w: W, h: H, entra: -24, de: "esq" },
  { x: 960, y: ROW2_Y, w: W, h: H, entra: -19, de: "cima" },
  { x: 1450, y: ROW2_Y, w: W, h: H, entra: -14, de: "dir" },
  { x: 470, y: ROW3_Y, w: W, h: H, entra: F_PECAS - 4, de: "esq" },
  { x: 1450, y: ROW3_Y, w: W, h: H, entra: F_ENTREGANDO - 4, de: "dir" },
];
const VOZ: Peca = { x: 960, y: ROW3_Y, w: W, h: H, entra: F_AUTONOMIZAR - 4, de: "baixo" };

type Pt = [number, number];
const BUS_Y = 410;

const FIOS_FIXOS: Pt[][] = [
  [[960, 330], [960, BUS_Y]],
  [[470, BUS_Y], [1450, BUS_Y]],
  [[470, BUS_Y], [470, 430]], [[960, BUS_Y], [960, 430]], [[1450, BUS_Y], [1450, 430]],
];
const desce = (x: number): Pt[] => [[x, ROW2_Y + H / 2], [x, ROW3_Y - H / 2]];

const CORRIDA: Pt[][] = [desce(960).slice().reverse(), [[960, BUS_Y], [470, BUS_Y]], [[960, BUS_Y], [1450, BUS_Y]], [[960, BUS_Y], [960, 330]]];
const ponto = ([a, b]: Pt[], t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const d = (pts: Pt[]) => pts.map((p, i) => `${i ? "L" : "M"} ${p[0]} ${p[1]}`).join(" ");

const Pessoa: React.FC<{ w: number; h: number; s?: number }> = ({ w, h, s = 1 }) => (
  <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} fill="none" strokeLinecap="round" style={{ display: "block" }}>
    <circle cx={62 * s} cy={h / 2 - 14 * s} r={17 * s} stroke={VIDRO.tinta} strokeWidth={3} opacity={0.85} />
    <path d={`M ${32 * s} ${h / 2 + 34 * s} a ${30 * s} ${26 * s} 0 0 1 ${60 * s} 0`} stroke={VIDRO.tinta} strokeWidth={3} opacity={0.85} />
    <path d={`M ${120 * s} ${h / 2 - 12} H ${w - 34}`} stroke={VIDRO.apagado} strokeWidth={9} opacity={0.55} />
    <path d={`M ${120 * s} ${h / 2 + 16} H ${w - 80}`} stroke={VIDRO.apagado} strokeWidth={9} opacity={0.3} />
  </svg>
);

const Onda: React.FC<{ f: number; w: number; h: number; forca: number }> = ({ f, w, h, forca }) => {
  const n = 19, gap = (w - 80) / (n - 1);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} style={{ display: "block" }}>
      {Array.from({ length: n }, (_, i) => {
        const env = Math.sin(((i + 0.5) / n) * Math.PI);
        const a = 0.25 + 0.75 * Math.abs(Math.sin(f * 0.21 + i * 0.83) * Math.cos(f * 0.07 + i * 0.31));
        const bh = 10 + (h - 46) * env * a * forca;
        return <rect key={i} x={40 + i * gap - 4} y={h / 2 - bh / 2} width={8} height={bh} rx={4} fill={VIDRO.acento} />;
      })}
    </svg>
  );
};

const Conteudo: React.FC<EmpresaDePecasProps> = ({ durF }) => {
  const f = useCurrentFrame();
  const todaAcesa = interpolate(f, [F_EMPRESA - 4, F_EMPRESA + 12], [0, 1], { ...clamp, easing: DESLIZE });
  const deriva = interpolate(f, [0, durF], [1, 1.035], { ...clamp, easing: PASSEIO });
  const lista = [...PECAS, VOZ];

  const nivel = (i: number) => {
    const prox = lista[i + 1];
    const assenta = prox ? interpolate(f - prox.entra, [0, 10], [0, 1], clamp) : 0;
    return Math.max(1 - 0.45 * assenta, 0.55 + 0.4 * todaAcesa);
  };
  const vozIn = interpolate(f - VOZ.entra, [0, 18], [0, 1], { ...clamp, easing: DESLIZE });
  const encaixou = interpolate(f - VOZ.entra, [12, 22], [0, 1], clamp);
  const fio = (p: Peca) => interpolate(f - p.entra, [6, 20], [0, 1], { ...clamp, easing: DESLIZE });

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="empresadepecas" />
      <AbsoluteFill style={{ transform: `scale(${deriva})` }}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
          {FIOS_FIXOS.map((s, i) => (
            <path key={i} d={d(s)} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.5 + 0.3 * todaAcesa} />
          ))}
          {[PECAS[4], PECAS[5]].map((p, i) => (
            <path key={i} d={d(desce(p.x))} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.5 + 0.3 * todaAcesa}
                  pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - fio(p)} />
          ))}
          <path d={d(desce(960))} stroke={VIDRO.acento} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - fio(VOZ)}
                style={{ filter: `drop-shadow(0 0 8px ${VIDRO.acento})` }} />
          {encaixou > 0 ? CORRIDA.flatMap((s, k) => [0, 0.5].map((o) => {
            const t = (Math.max(0, f - VOZ.entra - 16) * 0.035 + o + k * 0.13) % 1;
            const [x, y] = ponto(s, t);
            return <circle key={`${k}-${o}`} cx={x} cy={y} r={6} fill={VIDRO.acento} opacity={encaixou * Math.sin(t * Math.PI)}
                           style={{ filter: `drop-shadow(0 0 6px ${VIDRO.acento})` }} />;
          })) : null}
        </svg>

        <div style={{ position: "absolute", left: VOZ.x - W / 2, top: VOZ.y - H / 2, width: W, height: H, borderRadius: 30,
          border: `3px dashed ${VIDRO.apagado}`, opacity: (0.45 + 0.2 * Math.sin(f / 6)) * (1 - vozIn) }} />

        {PECAS.map((p, i) => {
          const dz = deslize(f, { entra: p.entra, de: p.de, dist: 120 });
          return (
            <div key={i} style={{ position: "absolute", left: p.x - p.w / 2, top: p.y - p.h / 2, width: p.w, height: p.h, transform: dz.transform }}>
              <Vidro densidade={0.72} brilho={interpolate(f - p.entra, [0, 26], [0.1, 1], clamp)}
                     style={{ height: p.h, opacity: Number(dz.opacity) * nivel(i) }}>
                <Pessoa w={p.w} h={p.h} s={i === 0 ? 1.15 : 1} />
              </Vidro>
            </div>
          );
        })}

        {(() => {
          const dz = deslize(f, { entra: VOZ.entra, de: "baixo", dist: 160 });
          return (
            <div style={{ position: "absolute", left: VOZ.x - W / 2, top: VOZ.y - H / 2, width: W, height: H, transform: dz.transform }}>
              <Vidro densidade={0.72} brilho={interpolate(f - VOZ.entra, [0, 26], [0.1, 1], clamp)}
                     style={{ height: H, opacity: Number(dz.opacity),
                       boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${30 + 20 * encaixou}px ${VIDRO.acento}66, 0 34px 90px rgba(0,0,0,0.46)` }}>
                <Onda f={f} w={W} h={H} forca={0.4 + 0.6 * encaixou} />
              </Vidro>
            </div>
          );
        })()}

        <div style={{ position: "absolute", left: VOZ.x - 300, width: 600, top: VOZ.y + H / 2 + 28, display: "flex", justifyContent: "center",
          ...deslize(f, { entra: F_AUTONOMIZAR, de: "baixo", dist: 30 }) }}>
          <Rotulo corpo={34}>autonomizar</Rotulo>
        </div>
        <div style={{ position: "absolute", left: 560, width: 800, top: 70, textAlign: "center", fontFamily: SANS, fontWeight: 800,
          fontSize: 64, letterSpacing: -1.5, color: VIDRO.tinta, textShadow: `0 0 ${24 * todaAcesa}px ${VIDRO.acento}88, 0 4px 18px #000C`,
          ...deslize(f, { entra: F_EMPRESA - 4, de: "cima", dist: 40 }) }}>
          empresa
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const MotionEmpresaDePecas: React.FC<EmpresaDePecasProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

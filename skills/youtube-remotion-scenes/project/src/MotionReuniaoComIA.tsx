import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, deslize, DESLIZE, Fundo, PASSEIO, Rotulo, VIDRO, Vidro, comAlfa } from "./vidro";

export const reuniaoComIASchema = z.object({ durF: z.number() });
export type ReuniaoComIAProps = z.infer<typeof reuniaoComIASchema>;
export const reuniaoComIADefaults: ReuniaoComIAProps = { durF: 127 };

const F_CHAMADA = 35;
const JANELAS = [
  { nome: "Google Meet", x: 420, f: 68, de: "esq" as const },
  { nome: "Zoom", x: 960, f: 85, de: "cima" as const },
  { nome: "Teams", x: 1500, f: 102, de: "dir" as const },
];
const JW = 440, JH = 270, JY = 340;
const NX = 960, NY = 790, NW = 380, NH = 180;

type Pt = [number, number];
const curva = (x: number): [Pt, Pt, Pt, Pt] => [[NX, NY - NH / 2], [NX, NY - 190], [x, JY + JH / 2 + 110], [x, JY + JH / 2]];
const bz = (t: number, [a, b, c, e]: [Pt, Pt, Pt, Pt]): Pt => {
  const u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * e[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * e[1]];
};
const dPath = ([a, b, c, e]: [Pt, Pt, Pt, Pt]) => `M ${a[0]} ${a[1]} C ${b[0]} ${b[1]}, ${c[0]} ${c[1]}, ${e[0]} ${e[1]}`;

const Onda: React.FC<{ f: number; w: number; h: number; n?: number; forca?: number; fase?: number }> = ({ f, w, h, n = 21, forca = 1, fase = 0 }) => {
  const gap = (w - 60) / (n - 1);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} style={{ display: "block" }}>
      {Array.from({ length: n }, (_, i) => {
        const env = Math.sin(((i + 0.5) / n) * Math.PI);
        const a = 0.25 + 0.75 * Math.abs(Math.sin(f * 0.21 + i * 0.83 + fase) * Math.cos(f * 0.07 + i * 0.31));
        const bh = 8 + (h - 36) * env * a * forca;
        return <rect key={i} x={30 + i * gap - 4} y={h / 2 - bh / 2} width={8} height={bh} rx={4} fill={VIDRO.acento} />;
      })}
    </svg>
  );
};

const Janela: React.FC<{ f: number; fase: number }> = ({ f, fase }) => (
  <div style={{ width: JW, height: JH, padding: "14px 18px 18px", boxSizing: "border-box" }}>
    <div style={{ display: "flex", gap: 9, height: 24, alignItems: "center" }}>
      {[0, 1, 2].map((i) => <div key={i} style={{ width: 12, height: 12, borderRadius: 6, background: VIDRO.apagado, opacity: 0.5 }} />)}
    </div>
    <div style={{ display: "flex", gap: 14, marginTop: 10 }}>
      <div style={{ flex: 1, height: 186, borderRadius: 16, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}>
        <svg viewBox="0 0 190 186" width="100%" height={186} fill="none" strokeLinecap="round">
          <circle cx={95} cy={74} r={26} stroke={VIDRO.tinta} strokeWidth={3} opacity={0.8} />
          <path d="M 47 150 a 48 40 0 0 1 96 0" stroke={VIDRO.tinta} strokeWidth={3} opacity={0.8} />
        </svg>
      </div>
      <div style={{ flex: 1, height: 186, borderRadius: 16, background: comAlfa(VIDRO.acento, 0.08), border: `1.5px solid ${VIDRO.acento}88`,
        display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Onda f={f} w={180} h={120} n={11} fase={fase} />
      </div>
    </div>
  </div>
);

const Conteudo: React.FC<ReuniaoComIAProps> = ({ durF }) => {
  const f = useCurrentFrame();
  const deriva = interpolate(f, [0, durF], [1, 1.03], { ...clamp, easing: PASSEIO });
  const nucleo = deslize(f, { entra: -8, de: "baixo", dist: 120 });
  const toca = interpolate(f, [F_CHAMADA - 4, F_CHAMADA + 6], [0, 1], clamp);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="reuniaocomia" />
      <AbsoluteFill style={{ transform: `scale(${deriva})` }}>
        {JANELAS.map((j, i) => {
          const some = interpolate(f - (j.f - 4), [0, 12], [0, 1], clamp);
          return <div key={i} style={{ position: "absolute", left: j.x - JW / 2, top: JY - JH / 2, width: JW, height: JH, borderRadius: 30,
            border: `3px dashed ${VIDRO.apagado}`, opacity: (0.28 + 0.08 * Math.sin(f / 7 + i)) * (1 - some) }} />;
        })}

        <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
          {toca > 0 ? [0, 1, 2].map((k) => {
            const t = ((f - F_CHAMADA + 4) / 36 + k / 3) % 1;
            return <ellipse key={k} cx={NX} cy={NY} rx={NW / 2 + 20 + t * 150} ry={NH / 2 + 20 + t * 90} stroke={VIDRO.acento}
                            strokeWidth={2.5} opacity={toca * (1 - t) * 0.5} />;
          }) : null}
          {JANELAS.map((j, i) => {
            const c = curva(j.x);
            const desenha = interpolate(f - j.f, [-4, 12], [0, 1], { ...clamp, easing: DESLIZE });
            const prox = JANELAS[i + 1];
            const ativo = prox ? 1 - interpolate(f - (prox.f - 4), [0, 10], [0, 1], clamp) : 1;
            if (desenha <= 0) return null;
            return (
              <g key={i}>
                <path d={dPath(c)} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - desenha} />
                <path d={dPath(c)} stroke={VIDRO.acento} strokeWidth={3} opacity={ativo} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - desenha}
                      style={{ filter: `drop-shadow(0 0 8px ${VIDRO.acento})` }} />
                {desenha >= 1 ? [0, 0.5].map((o) => {
                  const t = ((f - j.f - 12) * 0.03 + o) % 1;
                  const [x, y] = bz(t, c);
                  return <circle key={o} cx={x} cy={y} r={7} fill={VIDRO.acento} opacity={Math.sin(t * Math.PI) * (0.55 + 0.45 * ativo)}
                                 style={{ filter: `drop-shadow(0 0 6px ${VIDRO.acento})` }} />;
                }) : null}
              </g>
            );
          })}
        </svg>

        {JANELAS.map((j, i) => {
          const dz = deslize(f, { entra: j.f - 4, de: j.de, dist: 140 });
          const prox = JANELAS[i + 1];
          const nivel = prox ? 1 - 0.45 * interpolate(f - (prox.f - 4), [0, 10], [0, 1], clamp) : 1;
          const rot = deslize(f, { entra: j.f - 2, de: "cima", dist: 30 });
          return (
            <React.Fragment key={i}>
              <div style={{ position: "absolute", left: j.x - JW / 2, top: JY - JH / 2, width: JW, height: JH, transform: dz.transform }}>
                <Vidro densidade={0.72} brilho={interpolate(f - j.f, [-4, 22], [0.1, 1], clamp)}
                       style={{ height: JH, opacity: Number(dz.opacity) * nivel }}>
                  <Janela f={f} fase={i * 1.7} />
                </Vidro>
              </div>
              <div style={{ position: "absolute", left: j.x - JW / 2, width: JW, top: JY - JH / 2 - 66, display: "flex", justifyContent: "center",
                transform: rot.transform, opacity: Number(rot.opacity) * nivel }}>
                <Rotulo corpo={34} cor={nivel > 0.9 ? VIDRO.acento : VIDRO.apagado}>{j.nome}</Rotulo>
              </div>
            </React.Fragment>
          );
        })}

        <div style={{ position: "absolute", left: NX - NW / 2, top: NY - NH / 2, width: NW, height: NH, transform: nucleo.transform }}>
          <Vidro densidade={0.72} brilho={interpolate(f, [0, 24], [0.15, 1], clamp)}
                 style={{ height: NH, opacity: Number(nucleo.opacity),
                   boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${30 + 16 * toca}px ${VIDRO.acento}66, 0 34px 90px rgba(0,0,0,0.46)` }}>
            <Onda f={f} w={NW} h={NH} forca={0.55 + 0.45 * toca} />
          </Vidro>
        </div>
        <div style={{ position: "absolute", left: NX - 300, width: 600, top: NY + NH / 2 + 24, display: "flex", justifyContent: "center",
          ...deslize(f, { entra: F_CHAMADA - 2, de: "baixo", dist: 30 }) }}>
          <Rotulo corpo={32}>chamada</Rotulo>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const MotionReuniaoComIA: React.FC<ReuniaoComIAProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

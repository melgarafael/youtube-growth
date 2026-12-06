import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const cercaDoDonoSchema = z.object({ durF: z.number() });
export type CercaDoDonoProps = z.infer<typeof cercaDoDonoSchema>;
export const cercaDoDonoDefaults: CercaDoDonoProps = { durF: 272 };

const F_CERCA = 36, F_DONO = 111, F_VAI = 152, F_NAO = 236;

type Pt = [number, number];
const X0 = 150, X1 = 1270, Y0 = 170, Y1 = 860;
const FOLGA = 26;
const BX = X0 + FOLGA, BY = Y0 + FOLGA, LX = X1 - X0 - 2 * FOLGA, LY = Y1 - Y0 - 2 * FOLGA;
const DX = 1480, DY = 395, DL = 240;
const MAO: Pt = [X1, 515];

const ESTACAS: Pt[] = [
  ...Array.from({ length: 11 }, (_, i): Pt => [X0 + i * 112, Y0]),
  ...Array.from({ length: 5 }, (_, i): Pt => [X1, Y0 + (i + 1) * 115]),
  ...Array.from({ length: 11 }, (_, i): Pt => [X1 - i * 112, Y1]),
  ...Array.from({ length: 5 }, (_, i): Pt => [X0, Y1 - (i + 1) * 115]),
];
const N = ESTACAS.length, I_MAO = 13;
const dist = (i: number) => Math.min(Math.abs(i - I_MAO), N - Math.abs(i - I_MAO));
const ordem = (i: number) => { const d = dist(i); return d === 0 ? 0 : 2 * d - (i > I_MAO && i - I_MAO === d ? 1 : 0); };

const AGENTES = [
  { x: 520, y: 330, vx: -3.2, vy: 6.4, alvo: [-60, 1060] as Pt },
  { x: 620, y: 300, vx: 7.0, vy: -2.2, alvo: [-100, 60] as Pt },
  { x: 430, y: 280, vx: -5.6, vy: -3.4, alvo: [1900, 1050] as Pt },
  { x: 600, y: 380, vx: 4.2, vy: 2.8, alvo: [1560, 20] as Pt },
  { x: 540, y: 290, vx: 2.6, vy: -5.2, alvo: [1330, 1090] as Pt },
  { x: 480, y: 360, vx: -4.4, vy: 3.6, alvo: [640, -70] as Pt },
];
type Agente = (typeof AGENTES)[number];
const T_SOLTA = F_NAO + 2;

const tri = (u: number, L: number) => { const m = ((u % (2 * L)) + 2 * L) % (2 * L); return m <= L ? m : 2 * L - m; };
const preso = (a: Agente, g: number): Pt => [BX + tri(a.x + a.vx * g, LX), BY + tri(a.y + a.vy * g, LY)];
const pos = (a: Agente, g: number): Pt => {
  if (g <= T_SOLTA) return preso(a, g);
  const [x, y] = preso(a, T_SOLTA);
  const t = Math.min(1, (g - T_SOLTA) / 50);
  const e = 1 - (1 - t) * (1 - t);
  return [x + (a.alvo[0] - x) * e, y + (a.alvo[1] - y) * e];
};

const batidas = (a: Agente, g: number) => ([["x", a.x, a.vx, LX], ["y", a.y, a.vy, LY]] as const).flatMap(([eixo, s, v, L]) => {
  const u = s + v * g;
  const k = v > 0 ? Math.floor(u / L) : Math.ceil(u / L);
  if (v > 0 ? k < 1 : k > 0) return [];
  const fh = (k * L - s) / v;
  const noFim = ((k % 2) + 2) % 2 === 1;
  const [px, py] = preso(a, fh);
  return [{ ha: g - fh, fh, vertical: eixo === "x", x: eixo === "x" ? (noFim ? X1 : X0) : px, y: eixo === "y" ? (noFim ? Y1 : Y0) : py }];
});

const vis = (f: number, at: number, d = 10) => interpolate(f - at, [0, d], [0, 1], clamp);
const rotulo: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, fontSize: 56, letterSpacing: -1.2,
  textAlign: "center", whiteSpace: "nowrap", textShadow: "0 4px 18px #000C" };

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();
  const pulso = 0.5 + 0.5 * Math.sin(f / 8);
  const some = interpolate(f, [F_NAO - 4, F_NAO + 10], [0, 1], { ...clamp, easing: PASSEIO });
  const abre = interpolate(f, [F_NAO, F_NAO + 28], [1, 0.8], { ...clamp, easing: PASSEIO });
  const donoVeio = vis(f, F_DONO - 2, 14);
  const apagando = vis(f, F_VAI - 2, 12);
  const livre = vis(f, T_SOLTA, 12);

  const agenteAceso = Math.max(1 - vis(f, F_CERCA - 6, 12), livre);
  const corAgente = interpolateColors(agenteAceso, [0, 1], [VIDRO.apagado, VIDRO.acento]);

  const estado = ESTACAS.map((_, i) => ({
    veio: interpolate(f - (F_CERCA - 16 + i * 0.7), [0, 10], [0, 1], { ...clamp, easing: DESLIZE }),
    acesa: vis(f, F_DONO - 2 + dist(i) * 1.1, 10),
    off: vis(f, F_VAI - 2 + ordem(i) * 2.5, 8),
  }));
  const cor = (acesa: number, off: number) => off > 0
    ? interpolateColors(off, [0, 1], [VIDRO.acento, VIDRO.apagado])
    : interpolateColors(acesa, [0, 1], [VIDRO.tinta, VIDRO.acento]);

  const dono = deslize(f, { entra: F_DONO - 6, de: "dir", dist: 130 });
  const corDono = interpolateColors(apagando, [0, 1], [VIDRO.acento, VIDRO.apagado]);
  const segura = vis(f, F_DONO + 2, 12) * (1 - vis(f, F_VAI, 76));

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="cercadodono" />

      <div style={{ position: "absolute", inset: 0, transformOrigin: "960px 540px", transform: `scale(${abre})` }}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round"
             style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} fill={VIDRO.tinta} opacity={0.05} />

          {segura > 0 ? (
            <g opacity={segura}>
              <path d={`M ${DX} ${MAO[1]} H ${MAO[0] + 14}`} stroke={VIDRO.acento} strokeWidth={3} />
              {[0, 1].map((i) => {
                const t = (f * 0.03 + i / 2) % 1;
                return <circle key={i} cx={DX - (DX - MAO[0] - 14) * t} cy={MAO[1]} r={6} fill={VIDRO.acento} opacity={Math.sin(t * Math.PI)} />;
              })}
              <circle cx={MAO[0]} cy={MAO[1]} r={20 + 6 * pulso} stroke={VIDRO.acento} strokeWidth={3} opacity={0.7 - 0.3 * pulso} />
            </g>
          ) : null}

          <g opacity={1 - some}>
            {ESTACAS.map(([x, y], i) => {
              const j = (i + 1) % N, a = estado[i], b = estado[j];
              const veio = Math.min(a.veio, b.veio), acesa = Math.min(a.acesa, b.acesa), off = Math.max(a.off, b.off);
              const d = `M ${x} ${y} L ${ESTACAS[j][0]} ${ESTACAS[j][1]}`;
              return (
                <g key={`fio${i}`}>
                  <path d={d} stroke={VIDRO.acento} strokeWidth={13} opacity={(0.16 + 0.08 * pulso) * acesa * (1 - off) * veio} />
                  <path d={d} stroke={cor(acesa, off)} strokeWidth={3} opacity={veio * (0.9 - 0.74 * off)}
                        strokeDasharray={off > 0.5 ? "4 12" : undefined} />
                </g>
              );
            })}
            {f < T_SOLTA ? AGENTES.flatMap((a, i) => batidas(a, f).map((b, k) => {
              if (b.ha > 14 || b.fh < F_CERCA) return null;
              const forca = 1 - b.ha / 14;
              return (
                <g key={`bat${i}${k}`} opacity={forca}>
                  <path d={b.vertical ? `M ${b.x} ${b.y - 50} V ${b.y + 50}` : `M ${b.x - 50} ${b.y} H ${b.x + 50}`}
                        stroke={VIDRO.tinta} strokeWidth={7} />
                  <circle cx={b.x} cy={b.y} r={12 + b.ha * 1.6} stroke={VIDRO.tinta} strokeWidth={2.5} opacity={0.7} />
                </g>
              );
            })) : null}
            {ESTACAS.map(([x, y], i) => {
              const e = estado[i], c = cor(e.acesa, e.off);
              return (
                <g key={`est${i}`} transform={`translate(${x} ${y}) scale(${0.4 + 0.6 * e.veio})`} opacity={e.veio * (1 - 0.6 * e.off)}>
                  <circle r={10} fill={VIDRO.bg} stroke={c} strokeWidth={3} />
                  <circle r={4} fill={c} opacity={1 - e.off} />
                </g>
              );
            })}
          </g>
          {some > 0 ? ESTACAS.map(([x, y], i) => <circle key={`furo${i}`} cx={x} cy={y} r={5} fill={VIDRO.apagado} opacity={0.55 * some} />) : null}

          {AGENTES.map((a, i) => {
            const [x, y] = pos(a, f), [rx, ry] = pos(a, f - 5), [sx, sy] = preso(a, T_SOLTA);
            return (
              <g key={`ag${i}`}>
                {livre > 0 ? <path d={`M ${sx} ${sy} L ${x} ${y}`} stroke={VIDRO.acento} strokeWidth={3} opacity={0.45 * livre} /> : null}
                <path d={`M ${rx} ${ry} L ${x} ${y}`} stroke={corAgente} strokeWidth={4} opacity={0.55} />
                <circle cx={x} cy={y} r={32 + 6 * Math.sin(f / 7 + i * 1.7)} fill={VIDRO.acento} opacity={0.1 + 0.16 * agenteAceso} />
                <circle cx={x} cy={y} r={17} fill={VIDRO.tinta} stroke={corAgente} strokeWidth={6} />
              </g>
            );
          })}
        </svg>

        <div style={{ ...rotulo, left: X0, width: X1 - X0, top: Y1 + 26,
          color: interpolateColors(agenteAceso, [0, 1], [VIDRO.tinta, VIDRO.acento]), opacity: 0.55 + 0.45 * agenteAceso }}>
          trabalho autônomo
        </div>
        <div style={{ ...rotulo, left: X0, width: X1 - X0, top: Y0 - 100,
          color: cor(estado[2].acesa, apagando),
          opacity: Number(deslize(f, { entra: F_CERCA - 4, de: "cima", dist: 40 }).opacity) * (1 - some) * (1 - 0.45 * apagando),
          transform: deslize(f, { entra: F_CERCA - 4, de: "cima", dist: 40 }).transform }}>
          cerca
        </div>

        <div style={{ position: "absolute", left: DX, top: DY, width: DL, height: DL, transform: dono.transform }}>
          <Vidro densidade={0.8} brilho={interpolate(f, [F_DONO - 6, F_DONO + 22], [0.2, 1], { ...clamp, easing: DESLIZE })}
                 style={{ opacity: Number(dono.opacity) * (1 - 0.4 * apagando), height: DL }}>
            <svg viewBox={`0 0 ${DL} ${DL}`} width={DL} height={DL} fill="none" strokeLinecap="round" style={{ display: "block" }}>
              <circle cx={120} cy={88} r={34} stroke={corDono} strokeWidth={5} />
              <path d="M 50 196 C 50 150, 84 136, 120 136 C 156 136, 190 150, 190 196" stroke={corDono} strokeWidth={5} />
            </svg>
          </Vidro>
          <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none",
            opacity: Number(dono.opacity) * donoVeio * (1 - apagando),
            boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${34 + 16 * pulso}px ${VIDRO.acento}66` }} />
        </div>
        <div style={{ ...rotulo, left: DX - 60, width: DL + 120, top: DY + DL + 22, color: corDono,
          opacity: Number(deslize(f, { entra: F_DONO - 2, de: "baixo", dist: 40 }).opacity) * (1 - 0.45 * apagando),
          transform: deslize(f, { entra: F_DONO - 2, de: "baixo", dist: 40 }).transform }}>
          dono
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const MotionCercaDoDono: React.FC<CercaDoDonoProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);

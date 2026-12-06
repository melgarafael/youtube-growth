import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, deslize, DESLIZE, Fundo, PASSEIO, Pilula, Rotulo, VIDRO, Vidro } from "./vidro";

export const vozComFerramentasSchema = z.object({ durF: z.number() });
export type VozComFerramentasProps = z.infer<typeof vozComFerramentasSchema>;
export const vozComFerramentasDefaults: VozComFerramentasProps = { durF: 380 };

const F_VOZ = 47, F_FERRAMENTAS = 89, F_AUTONOMA = 125, F_LIDANDO = 167, F_CLIENTE = 206, F_TUDO = 345;
const PAPEIS = [
  { t: "vendedora", f: 244, x: 700, y: 285 },
  { t: "SDR", f: 261, x: 960, y: 285 },
  { t: "consultora", f: 279, x: 1220, y: 285 },
  { t: "professora", f: 301, x: 800, y: 735 },
  { t: "suporte", f: 324, x: 1120, y: 735 },
];

const NX = 960, NY = 510, NW = 380, NH = 200;
const TX = 330, TW = 190, TH = 140;
const TOOLS_Y = [300, 510, 720];
const CX = 1600, CW = 230, CH = 260;

type Pt = [number, number];
type Bz = [Pt, Pt, Pt, Pt];
const fioTool = (y: number): Bz => [[NX - NW / 2, NY], [NX - NW / 2 - 170, NY], [TX + TW / 2 + 170, y], [TX + TW / 2, y]];
const LINHA: Bz = [[NX + NW / 2, NY], [NX + NW / 2 + 100, NY], [CX - CW / 2 - 100, NY], [CX - CW / 2, NY]];
const bz = (t: number, [a, b, c, e]: Bz): Pt => {
  const u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * e[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * e[1]];
};
const dPath = ([a, b, c, e]: Bz) => `M ${a[0]} ${a[1]} C ${b[0]} ${b[1]}, ${c[0]} ${c[1]}, ${e[0]} ${e[1]}`;
const brilhoDot = { filter: `drop-shadow(0 0 6px ${VIDRO.acento})` };

const Onda: React.FC<{ f: number; w: number; h: number; forca: number }> = ({ f, w, h, forca }) => {
  const n = 23, gap = (w - 70) / (n - 1);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} style={{ display: "block" }}>
      {Array.from({ length: n }, (_, i) => {
        const env = Math.sin(((i + 0.5) / n) * Math.PI);
        const a = 0.25 + 0.75 * Math.abs(Math.sin(f * 0.21 + i * 0.83) * Math.cos(f * 0.07 + i * 0.31));
        const bh = 8 + (h - 40) * env * a * forca;
        return <rect key={i} x={35 + i * gap - 4} y={h / 2 - bh / 2} width={8} height={bh} rx={4} fill={VIDRO.acento} />;
      })}
    </svg>
  );
};

const ICONES = [
  <g key="plug"><path d="M 80 34 V 52 M 110 34 V 52" /><rect x={66} y={52} width={58} height={40} rx={10} /><path d="M 95 92 V 106 q 0 12 -14 12 H 70" /></g>,
  <g key="agenda"><rect x={58} y={36} width={74} height={70} rx={10} /><path d="M 58 58 H 132 M 78 28 V 44 M 112 28 V 44" /><path d="M 76 76 h 6 M 92 76 h 6 M 108 76 h 6 M 76 92 h 6 M 92 92 h 6" /></g>,
  <g key="db"><ellipse cx={95} cy={40} rx={34} ry={11} /><path d="M 61 40 V 98 a 34 11 0 0 0 68 0 V 40 M 61 69 a 34 11 0 0 0 68 0" /></g>,
];

const Conteudo: React.FC<VozComFerramentasProps> = ({ durF }) => {
  const f = useCurrentFrame();
  const tudo = interpolate(f, [F_TUDO - 4, F_TUDO + 10], [0, 1], { ...clamp, easing: DESLIZE });
  const deriva = interpolate(f, [0, durF], [1, 1.03], { ...clamp, easing: PASSEIO });

  const recua = interpolate(f, [F_FERRAMENTAS - 30, F_FERRAMENTAS + 6], [0, 1], { ...clamp, easing: PASSEIO });
  const nucleo = deslize(f, { entra: -8, de: "baixo", dist: 100 });
  const vozViva = interpolate(f, [F_VOZ - 4, F_VOZ + 8], [0, 1], clamp);
  const autonoma = interpolate(f, [F_AUTONOMA - 4, F_AUTONOMA + 8], [0, 1], clamp);
  const linha = interpolate(f, [F_LIDANDO - 4, F_CLIENTE - 2], [0, 1], { ...clamp, easing: PASSEIO });
  const chegou = interpolate(f, [F_CLIENTE, F_CLIENTE + 10], [0, 1], clamp);

  const nivelTools = Math.max(1 - 0.45 * interpolate(f, [F_LIDANDO - 4, F_LIDANDO + 6], [0, 1], clamp), 0.55 + 0.3 * tudo);
  const nivelCliente = Math.max(1 - 0.45 * interpolate(f, [PAPEIS[0].f - 4, PAPEIS[0].f + 6], [0, 1], clamp), 0.55 + 0.3 * tudo);
  const fioIn = (i: number) => interpolate(f - (F_FERRAMENTAS + i * 4), [0, 14], [0, 1], { ...clamp, easing: DESLIZE });

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="vozcomferramentas" />
      <AbsoluteFill style={{ transform: `scale(${deriva})` }}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
          {TOOLS_Y.map((y, i) => {
            const c = fioTool(y);
            return (
              <g key={i}>
                <path d={dPath(c)} stroke={nivelTools > 0.9 ? VIDRO.acento : VIDRO.apagado} strokeWidth={3} opacity={nivelTools}
                      pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - fioIn(i)} />
                {autonoma > 0 ? [0, 0.5].map((o) => {
                  const raw = ((f - F_AUTONOMA) * 0.022 + o + i * 0.21) % 1;
                  const t = o === 0 ? raw : 1 - raw;
                  const [x, yy] = bz(t, c);
                  return <circle key={o} cx={x} cy={yy} r={6} fill={VIDRO.acento} opacity={autonoma * Math.sin(raw * Math.PI)} style={brilhoDot} />;
                }) : null}
              </g>
            );
          })}
          <path d={dPath(LINHA)} stroke={nivelCliente > 0.9 ? VIDRO.acento : VIDRO.apagado} strokeWidth={3} opacity={Math.max(nivelCliente, 0.6)}
                pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - linha} />
          {chegou > 0 ? [0, 0.33, 0.66].map((o, k) => {
            const raw = ((f - F_CLIENTE) * 0.026 + o) % 1;
            const t = k % 2 ? 1 - raw : raw;
            const [x, y] = bz(t, LINHA);
            return <circle key={o} cx={x} cy={y} r={7} fill={VIDRO.acento} opacity={chegou * Math.sin(raw * Math.PI)} style={brilhoDot} />;
          }) : null}
        </svg>

        {TOOLS_Y.map((y, i) => {
          const dz = deslize(f, { entra: F_FERRAMENTAS - 4 + i * 4, de: "esq", dist: 160 });
          return (
            <div key={i} style={{ position: "absolute", left: TX - TW / 2, top: y - TH / 2, width: TW, height: TH, transform: dz.transform }}>
              <Vidro densidade={0.72} raio={26} brilho={interpolate(f - (F_FERRAMENTAS + i * 4), [-4, 22], [0.1, 1], clamp)}
                     style={{ height: TH, opacity: Number(dz.opacity) * nivelTools }}>
                <svg viewBox="0 0 190 140" width={TW} height={TH} fill="none" stroke={VIDRO.tinta} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                  {ICONES[i]}
                </svg>
              </Vidro>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: TX - 200, width: 400, top: TOOLS_Y[0] - TH / 2 - 62, display: "flex", justifyContent: "center",
          transform: deslize(f, { entra: F_FERRAMENTAS - 2, de: "cima", dist: 30 }).transform,
          opacity: Number(deslize(f, { entra: F_FERRAMENTAS - 2, de: "cima", dist: 30 }).opacity) * nivelTools }}>
          <Rotulo corpo={32} cor={nivelTools > 0.9 ? VIDRO.acento : VIDRO.apagado}>ferramentas</Rotulo>
        </div>

        {(() => {
          const dz = deslize(f, { entra: F_CLIENTE - 4, de: "dir", dist: 160 });
          const rot = deslize(f, { entra: F_CLIENTE, de: "baixo", dist: 30 });
          return (
            <>
              <div style={{ position: "absolute", left: CX - CW / 2, top: NY - CH / 2, width: CW, height: CH, transform: dz.transform }}>
                <Vidro densidade={0.72} brilho={interpolate(f - F_CLIENTE, [-4, 22], [0.1, 1], clamp)}
                       style={{ height: CH, opacity: Number(dz.opacity) * nivelCliente }}>
                  <svg viewBox={`0 0 ${CW} ${CH}`} width={CW} height={CH} fill="none" stroke={VIDRO.tinta} strokeWidth={3} strokeLinecap="round">
                    <circle cx={CW / 2} cy={100} r={38} />
                    <path d={`M ${CW / 2 - 72} 214 a 72 60 0 0 1 144 0`} />
                  </svg>
                </Vidro>
              </div>
              <div style={{ position: "absolute", left: CX - 200, width: 400, top: NY + CH / 2 + 24, display: "flex", justifyContent: "center",
                transform: rot.transform, opacity: Number(rot.opacity) * nivelCliente }}>
                <Rotulo corpo={32} cor={nivelCliente > 0.9 ? VIDRO.acento : VIDRO.apagado}>cliente</Rotulo>
              </div>
            </>
          );
        })()}

        {PAPEIS.map((p, i) => {
          const dz = deslize(f, { entra: p.f - 4, de: p.y < NY ? "cima" : "baixo", dist: 50 });
          const prox = PAPEIS[i + 1];
          const nivel = Math.max(prox ? 1 - 0.45 * interpolate(f - (prox.f - 4), [0, 10], [0, 1], clamp) : 1, 0.55 + 0.45 * tudo);
          return (
            <div key={i} style={{ position: "absolute", left: p.x - 250, width: 500, top: p.y - 36, display: "flex", justifyContent: "center",
              transform: dz.transform, opacity: Number(dz.opacity) * nivel }}>
              <Pilula corpo={40}>{p.t}</Pilula>
            </div>
          );
        })}

        <div style={{ position: "absolute", left: NX - NW / 2, top: NY - NH / 2, width: NW, height: NH,
          transform: `${nucleo.transform} scale(${1.9 - 0.9 * recua})` }}>
          <Vidro densidade={0.72} brilho={interpolate(f, [0, 24], [0.15, 1], clamp)}
                 style={{ height: NH, opacity: Number(nucleo.opacity),
                   boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${24 + 24 * vozViva}px ${VIDRO.acento}66, 0 34px 90px rgba(0,0,0,0.46)` }}>
            <Onda f={f} w={NW} h={NH} forca={0.3 + 0.7 * vozViva} />
          </Vidro>
          <div style={{ position: "absolute", left: 0, width: NW, top: NH + 18, display: "flex", justifyContent: "center",
            ...deslize(f, { entra: F_VOZ - 4, de: "baixo", dist: 24 }),
            ...(f >= PAPEIS[3].f - 8 ? { opacity: Math.max(0, 1 - (f - (PAPEIS[3].f - 8)) / 8) } : {}) }}>
            <Rotulo corpo={30}>voz</Rotulo>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const MotionVozComFerramentas: React.FC<VozComFerramentasProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

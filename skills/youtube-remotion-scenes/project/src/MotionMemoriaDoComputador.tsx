import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Rotulo, SANS, VIDRO, Vidro } from "./vidro";

export const memoriaDoComputadorSchema = z.object({ durF: z.number() });
export type MemoriaDoComputadorProps = z.infer<typeof memoriaDoComputadorSchema>;
export const memoriaDoComputadorDefaults: MemoriaDoComputadorProps = { durF: 809 };

const F_MEDIDOR = 78;
const F_RAM = 142;
const F_16 = 154;
const F_LENTO = 416;
const F_TRAVAR = 439;
const F_32 = 661;
const F_VOLTA = 722;
const F_ASSENTA = 600;

const BLOCOS = [
  { nome: "Nod", gb: 8, f: 246 },
  { nome: "Chrome", gb: 7, f: 302 },
  { nome: "doc", gb: 2, f: 513 },
  { nome: "outras", gb: 3, f: 546 },
];

const VEZ: [number, number][] = [[246, 0], [302, 1], [331, 0], [350, 1], [488, 1], [513, 2], [546, 3]];

const U = 54;
const MY = 700, MH = 230, FOLGA = 12;
const NW = 760, NH = 440, NE = 1.15, NX = 960 - (NW * NE) / 2, NY = 34;

const on = (f: number, at: number, d = 18) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });
const lin = (f: number, at: number, d = 8) => interpolate(f - at, [0, d], [0, 1], clamp);

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();

  const cap = 16 + 16 * (interpolate(f, [F_32, F_32 + 24], [0, 1], { ...clamp, easing: PASSEIO })
    - interpolate(f, [F_VOLTA, F_VOLTA + 22], [0, 1], { ...clamp, easing: PASSEIO }));
  const capPx = cap * U;
  const esq = 960 - capPx / 2;
  const limite = esq + capPx;

  const larg = BLOCOS.map((b) => b.gb * U * on(f, b.f - 4));
  const usado = larg.reduce((a, b) => a + b, 0);
  const vermelho = interpolate(usado - capPx, [0, 50], [0, 1], clamp);

  const rgba = (a: number) => `rgba(${Math.round(63 + 192 * vermelho)},${Math.round(224 - 134 * vermelho)},${Math.round(240 - 163 * vermelho)},${a})`;
  const cor = rgba(1);
  const assenta = lin(f, F_ASSENTA, 12);
  const pulso = 0.5 + 0.5 * Math.sin(f / 8);

  const passo = f < F_LENTO ? 1 : f < F_TRAVAR ? 5 : f < BLOCOS[2].f ? 9 : f < F_32 ? 16 : f < F_VOLTA ? 1 : 16;
  const tn = Math.floor(f / passo) * passo;
  const giro = tn * 9;
  const px = 300 + Math.cos(tn / 21) * 150, py = 215 + Math.sin(tn / 13) * 90;

  const note = deslize(f, { entra: -12, de: "cima", dist: 90 });
  const noteAtivo = 1 - lin(f, F_MEDIDOR, 14);
  const traco = interpolateColors(Math.max(noteAtivo, 0), [0, 1], [VIDRO.apagado, VIDRO.acento]);
  const corTela = cor;

  const medidor = deslize(f, { entra: F_MEDIDOR - 4, de: "baixo", dist: 80 });
  const numAtivo = Math.max(lin(f, F_16, 6) - lin(f, BLOCOS[0].f, 12), lin(f, F_32, 6) - lin(f, F_VOLTA + 30, 12));
  const lento = on(f, F_LENTO - 4, 14) * (1 - 0.85 * (cap - 16) / 16);

  let x = esq;
  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="memoria" />

      <div style={{ position: "absolute", left: NX, top: NY, width: NW * NE, height: NH * NE, ...note }}>
        <svg viewBox={`0 0 ${NW} ${NH}`} width={NW * NE} height={NH * NE} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x={70} y={8} width={620} height={384} rx={22} fill="rgba(9,15,20,0.92)" stroke={traco} strokeWidth={5} />
          <path d={`M 4 404 H ${NW - 4} L ${NW - 40} 434 H 40 Z`} fill="rgba(9,15,20,0.92)" stroke={traco} strokeWidth={5} />
          <path d={`M ${NW / 2 - 60} 404 v 8 h 120 v -8`} stroke={traco} strokeWidth={4} />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M 120 ${92 + i * 58} h ${90 + ((tn * 3 + i * 70) % 200)}`} stroke={VIDRO.apagado} strokeWidth={10} opacity={0.4} />
          ))}
          <circle cx={560} cy={200} r={58} stroke={VIDRO.apagado} strokeWidth={10} opacity={0.25} />
          <path d="M 560 142 a 58 58 0 0 1 58 58" stroke={corTela} strokeWidth={10} transform={`rotate(${giro} 560 200)`} />
          <path d="M 0 0 V 44 L 12 33 L 21 52 L 30 48 L 21 30 H 37 Z" transform={`translate(${px} ${py})`} fill={VIDRO.tinta} stroke="#05080C" strokeWidth={3} />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 1425, top: 225, fontFamily: SANS, fontWeight: 800, fontSize: 84, letterSpacing: -2,
        color: interpolateColors(vermelho, [0, 1], [VIDRO.tinta, VIDRO.perigo]), textShadow: "0 4px 18px #000C",
        opacity: lento, transform: `translateX(${(1 - on(f, F_LENTO - 4, 14)) * 60}px)` }}>
        lento
      </div>

      <div style={{ position: "absolute", left: esq - FOLGA, top: MY, width: capPx + FOLGA * 2, height: MH, transform: medidor.transform }}>
        <Vidro densidade={0.8} raio={34} brilho={interpolate(f, [F_MEDIDOR, F_MEDIDOR + 28], [0.2, 1], { ...clamp, easing: DESLIZE })}
               style={{ opacity: Number(medidor.opacity), height: MH }}>
          {Array.from({ length: 33 }, (_, i) => (
            <div key={i} style={{ position: "absolute", left: FOLGA + i * U - 1, top: i % 4 === 0 ? MH - 34 : MH - 22, width: 2,
              height: i % 4 === 0 ? 22 : 10, background: VIDRO.apagado, opacity: 0.45 }} />
          ))}
        </Vidro>
        <div style={{ position: "absolute", inset: 0, borderRadius: 34, pointerEvents: "none", opacity: Number(medidor.opacity),
          boxShadow: `inset 0 0 0 3px ${rgba(0.55 + 0.45 * vermelho)}, 0 0 ${24 + 30 * vermelho * pulso}px ${rgba(0.33)}` }} />
      </div>
      {[MY - 48, MY + MH + 8].map((top) => (
        <div key={top} style={{ position: "absolute", left: limite + FOLGA - 2, top, width: 4, height: 40, borderRadius: 2,
          background: VIDRO.tinta, opacity: Number(medidor.opacity) * 0.9 }} />
      ))}

      {BLOCOS.map((b, i) => {
        const w = larg[i];
        const bx = x;
        x += w;
        if (w < 2) return null;
        const vez = VEZ.reduce((a, [fv, iv], k) => iv !== i ? a
          : a + lin(f, fv - 4) - (k + 1 < VEZ.length ? lin(f, VEZ[k + 1][0] - 4) : assenta), 0);
        const forca = 0.55 + 0.45 * Math.max(vez, 0) + 0.3 * assenta;
        const fora = bx + w > limite + 4 ? vermelho : 0;
        return (
          <div key={b.nome} style={{ position: "absolute", left: bx + 4, top: MY + 14, width: Math.max(w - 8, 0), height: MH - 60,
            borderRadius: 20, overflow: "hidden", opacity: Math.min(forca, 1), display: "flex", alignItems: "center", justifyContent: "center",
            background: rgba(0.18 + 0.16 * fora),
            boxShadow: `inset 0 0 0 3px ${cor}, 0 0 ${(18 + 16 * pulso) * Math.max(vez, fora, 0)}px ${rgba(0.53)}`,
            fontFamily: SANS, fontWeight: 800, fontSize: b.gb >= 7 ? 62 : 38, letterSpacing: -1, color: VIDRO.tinta, whiteSpace: "nowrap" }}>
            <span style={{ opacity: lin(w, b.gb * U * 0.6, b.gb * U * 0.3) }}>{b.nome}</span>
          </div>
        );
      })}

      <div style={{ position: "absolute", left: esq - FOLGA + 6, top: MY - 62, ...deslize(f, { entra: F_RAM - 4, de: "esq", dist: 50 }) }}>
        <Rotulo corpo={36}>RAM</Rotulo>
      </div>
      <div style={{ position: "absolute", left: limite + FOLGA - 620, width: 600, top: MY - 164, textAlign: "right", whiteSpace: "nowrap",
        fontFamily: SANS, fontWeight: 800, fontSize: 116, letterSpacing: -3,
        color: interpolateColors(numAtivo, [0, 1], [VIDRO.tinta, VIDRO.acento]),
        textShadow: `0 0 ${40 * numAtivo}px ${VIDRO.acento}77, 0 4px 18px #000C`,
        opacity: Number(deslize(f, { entra: F_16 - 4, de: "dir", dist: 60 }).opacity) * (0.6 + 0.4 * numAtivo),
        transform: deslize(f, { entra: F_16 - 4, de: "dir", dist: 60 }).transform }}>
        {cap > 24 ? "32 GB" : "16 GB"}
      </div>
    </AbsoluteFill>
  );
};

export const MotionMemoriaDoComputador: React.FC<MemoriaDoComputadorProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);

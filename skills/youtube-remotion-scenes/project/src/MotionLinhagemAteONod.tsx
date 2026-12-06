import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, MONO, PASSEIO, Rotulo, SANS, VIDRO, Vidro } from "./vidro";

export const linhagemAteONodSchema = z.object({ durF: z.number() });
export type LinhagemAteONodProps = z.infer<typeof linhagemAteONodSchema>;
export const linhagemAteONodDefaults: LinhagemAteONodProps = { durF: 499 };

const F_UPGRADE = 135, F_NOD = 475;
const FIM = 9999;

type Cartao = { nome: string; x: number; cy: number; w: number; h: number; f: number; prox: number; corpo: number };
const C: Cartao[] = [
  { nome: "OpenClaw", x: 65, cy: 700, w: 300, h: 190, f: -16, prox: 102, corpo: 52 },
  { nome: "Hermes", x: 435, cy: 610, w: 300, h: 190, f: 102, prox: 268, corpo: 52 },
  { nome: "Paperclip", x: 805, cy: 520, w: 300, h: 190, f: 268, prox: 315, corpo: 52 },
  { nome: "OpenBot", x: 1175, cy: 383, w: 250, h: 96, f: 315, prox: 338, corpo: 40 },
  { nome: "GrokBot", x: 1175, cy: 497, w: 250, h: 96, f: 338, prox: 394, corpo: 40 },
  { nome: "Nod", x: 1495, cy: 430, w: 360, h: 330, f: 394, prox: FIM, corpo: 132 },
];
const FIOS: [number, number, number][] = [[0, 1, 0], [1, 2, 0], [2, 3, 0], [2, 4, 0], [3, 5, -44], [4, 5, 44]];

const entra = (f: number, c: Cartao) => deslize(f, { entra: c.f - 4, dur: 17, de: "esq", dist: 90 });
const assentou = (f: number, c: Cartao) => interpolate(f, [c.prox - 4, c.prox + 12], [0, 1], { ...clamp, easing: PASSEIO });

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();
  const nod = interpolate(f - (F_NOD - 4), [0, 15], [0, 1], { ...clamp, easing: DESLIZE });
  const pulso = 0.5 + 0.5 * Math.sin(f / 8);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="linhagem" />
      <AbsoluteFill style={{ transform: `translate(${-f * 0.03}px, ${f * 0.012}px) scale(${1 + f * 0.00004})` }}>

        <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
          {FIOS.map(([a, b, dy], i) => {
            const de = C[a], para = C[b];
            const x1 = de.x + de.w, y1 = de.cy, x2 = para.x, y2 = para.cy + dy, mx = (x1 + x2) / 2;
            const tracado = interpolate(f, [para.f - 14, para.f + 3], [0, 1], { ...clamp, easing: PASSEIO });
            if (tracado <= 0) return null;
            const cor = interpolateColors(assentou(f, para), [0, 1], [VIDRO.acento, VIDRO.apagado]);
            const t = (f * 0.022 + i * 0.19) % 1;
            const u = 1 - t;
            const px = u * u * u * x1 + 3 * u * u * t * mx + 3 * u * t * t * mx + t * t * t * x2;
            const py = u * u * u * y1 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y2;
            return (
              <g key={i}>
                <path d={`M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`} stroke={cor} strokeWidth={3}
                      opacity={0.75 - 0.3 * assentou(f, para)} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tracado} />
                {tracado >= 1 ? <circle cx={px} cy={py} r={6} fill={cor} opacity={Math.min(1, t * 6, u * 6)} /> : null}
              </g>
            );
          })}
        </svg>

        {C.map((c, i) => (
          <div key={`vaga-${c.nome}`} style={{ position: "absolute", left: c.x, top: c.cy - c.h / 2, width: c.w, height: c.h, boxSizing: "border-box",
            borderRadius: i === 5 ? 36 : 26, border: `2.5px dashed ${VIDRO.apagado}`,
            opacity: (0.3 + 0.08 * Math.sin(f / 14 - i)) * (1 - Number(entra(f, c).opacity)) }} />
        ))}

        {C.map((c, i) => {
          const e = entra(f, c);
          const op = Number(e.opacity);
          const ass = assentou(f, c);
          const ehNod = i === 5;
          return (
            <div key={c.nome} style={{ position: "absolute", left: c.x, top: c.cy - c.h / 2, width: c.w, height: c.h, transform: e.transform }}>
              <Vidro densidade={0.8} raio={ehNod ? 36 : 26}
                     brilho={interpolate(f - c.f, [0, 26], [0.1, 1], { ...clamp, easing: DESLIZE })}
                     style={{ opacity: op * (1 - 0.45 * ass), height: c.h }}>
                <div style={{ height: c.h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                  {ehNod ? (
                    <>
                      <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, fontWeight: 500, fontSize: 44, color: VIDRO.apagado }}>
                        <span style={{ width: 16, height: 16, borderRadius: "50%", background: VIDRO.acento, boxShadow: `0 0 20px ${VIDRO.acento}` }} />
                        n8n
                      </div>
                      <div style={{ position: "relative", height: 170, width: c.w, marginTop: 10 }}>
                        <div style={{ position: "absolute", left: 70, right: 70, top: 62, height: 46, borderRadius: 23,
                          border: `3px dashed ${VIDRO.acento}`, opacity: (1 - nod) * (0.35 + 0.45 * pulso) }} />
                        <div style={{ position: "absolute", inset: 0, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: c.corpo,
                          lineHeight: "170px", letterSpacing: -4, color: VIDRO.acento, opacity: Math.min(1, nod * 3),
                          transform: `translateY(${(1 - nod) * 40}px)`, textShadow: `0 0 ${30 + 14 * pulso}px ${VIDRO.acento}88` }}>
                          {c.nome}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: c.corpo, letterSpacing: -1.5, color: VIDRO.tinta, textShadow: "0 3px 14px #000A" }}>
                      {c.nome}
                    </div>
                  )}
                </div>
              </Vidro>
              <div style={{ position: "absolute", inset: 0, borderRadius: ehNod ? 36 : 26, pointerEvents: "none", opacity: op * (1 - ass),
                boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${34 + 16 * pulso}px ${VIDRO.acento}66` }} />
            </div>
          );
        })}

        <div style={{ position: "absolute", left: C[0].x + 6, top: C[0].cy + C[0].h / 2 + 24,
          ...deslize(f, { entra: 46, dur: 15, de: "baixo", dist: 30 }),
          opacity: Number(deslize(f, { entra: 46, dur: 15 }).opacity) * (1 - 0.45 * assentou(f, C[0])) }}>
          <Rotulo corpo={30}>assistente pessoal</Rotulo>
        </div>
        <div style={{ position: "absolute", left: C[1].x + 6, top: C[1].cy + C[1].h / 2 + 24,
          ...deslize(f, { entra: F_UPGRADE - 4, dur: 15, de: "baixo", dist: 30 }),
          opacity: Number(deslize(f, { entra: F_UPGRADE - 4, dur: 15 }).opacity) * (1 - 0.45 * assentou(f, C[1])) }}>
          <Rotulo corpo={30}>upgrade</Rotulo>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const MotionLinhagemAteONod: React.FC<LinhagemAteONodProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, PASSEIO, Rotulo, SANS, VIDRO, Vidro, comAlfa } from "./vidro";

export const modulosOpcionaisSchema = z.object({ durF: z.number(), transparent: z.boolean().optional() });
type Props = z.infer<typeof modulosOpcionaisSchema>;
export const modulosOpcionaisDefaults: Props = { durF: 449 };

const F_RECURSO = 43;
const MODULOS = [
  { t: "setores", f: 92 },
  { t: "avisos", f: 123 },
  { t: "prospecção", f: 168 },
  { t: "ferramentas", f: 192 },
  { t: "cold call", f: 246 },
  { t: "fila de ligações", f: 271 },
  { t: "integração", f: 325 },
  { t: "aparelho", f: 345 },
  { t: "link de pagamento", f: 396 },
];

const P = { x: 1300, y: 30, w: 560, h: 420 };
const CAB = 78, LIN = 66, VISTA = P.h - CAB;
const SLOT = 2;

const Interruptor: React.FC<{ on: number; vez: number }> = ({ on, vez }) => (
  <div style={{ position: "relative", width: 76, height: 40, borderRadius: 20, flex: "none",
    background: on > 0.5 ? `${comAlfa(VIDRO.acento, 0.55 + 0.45 * vez)}` : "rgba(169,187,196,0.22)",
    boxShadow: on > 0.5 && vez > 0.5 ? `0 0 22px ${VIDRO.acento}88` : "inset 0 0 0 1.5px rgba(169,187,196,0.4)" }}>
    <div style={{ position: "absolute", top: 5, left: 5 + 36 * on, width: 30, height: 30, borderRadius: 15,
      background: on > 0.5 ? "#03161A" : VIDRO.apagado }} />
  </div>
);

const Conteudo: React.FC<Props> = ({ durF }) => {
  const f = useCurrentFrame();
  const mov = deslize(f, { entra: F_RECURSO - 6, sai: durF - 14, de: "dir", dist: 160 });
  const op = f >= durF - 5 ? 0 : Number(mov.opacity);

  let rol = 0;
  MODULOS.forEach((m, i) => {
    if (i > SLOT) rol += interpolate(f, [m.f - 8, m.f + 6], [0, 1], { ...clamp, easing: PASSEIO });
  });

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: P.x, top: P.y, width: P.w, height: P.h, transform: mov.transform }}>
        <Vidro densidade={0.86} raio={30} brilho={interpolate(f - F_RECURSO, [-4, 26], [0.1, 1], { ...clamp, easing: DESLIZE })}
               style={{ opacity: op, height: P.h }}>
          <div style={{ height: CAB, display: "flex", alignItems: "center", padding: "0 32px", borderBottom: "1.5px solid rgba(255,255,255,0.12)" }}>
            <Rotulo corpo={26}>recursos opcionais</Rotulo>
          </div>
          <div style={{ position: "relative", height: VISTA, overflow: "hidden",
            maskImage: "linear-gradient(180deg, transparent 0, #000 22px, #000 calc(100% - 40px), transparent 100%)",
            WebkitMaskImage: "linear-gradient(180deg, transparent 0, #000 22px, #000 calc(100% - 40px), transparent 100%)" }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 12 - rol * LIN }}>
              {MODULOS.map((m, i) => {
                const prox = MODULOS[i + 1]?.f ?? durF;
                const nome = interpolate(f - m.f + 4, [0, 10], [0, 1], { ...clamp, easing: DESLIZE });
                const on = interpolate(f - m.f, [2, 9], [0, 1], { ...clamp, easing: PASSEIO });
                const vez = interpolate(f, [m.f - 4, m.f + 2, prox - 4, prox + 6], [0, 1, 1, 0], clamp);
                return (
                  <div key={m.t} style={{ position: "relative", height: LIN, margin: "0 18px", padding: "0 16px", display: "flex",
                    alignItems: "center", justifyContent: "space-between", borderRadius: 18,
                    background: `${comAlfa(VIDRO.acento, 0.1 * vez)}`, boxShadow: vez > 0.05 ? `inset 0 0 0 ${2 * vez}px ${VIDRO.acento}` : "none" }}>
                    <div style={{ position: "relative", flex: 1, height: LIN, display: "flex", alignItems: "center" }}>
                      <div style={{ position: "absolute", left: 0, width: 150 + (i % 3) * 40, height: 12, borderRadius: 6,
                        background: "rgba(169,187,196,0.28)", opacity: 1 - nome }} />
                      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, whiteSpace: "nowrap",
                        color: vez > 0.5 ? VIDRO.tinta : "#D5E0E6", opacity: nome, transform: `translateX(${(1 - nome) * 24}px)` }}>{m.t}</div>
                    </div>
                    <Interruptor on={on} vez={vez} />
                  </div>
                );
              })}
            </div>
          </div>
        </Vidro>
      </div>
    </AbsoluteFill>
  );
};

export const MotionModulosOpcionais: React.FC<Props> = (p) => <Borrao amostras={5}><Conteudo {...p} /></Borrao>;

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Rotulo, SANS, VIDRO, Vidro } from "./vidro";

const CANAL = { x: 330, w: 300, h: 190 };
const SLOTS = [1090, 1330, 1570];
const REGUA = { x0: 300, x1: 1620, y: 830, x100: 440, x1000: 1480 };
const TAG = { w: 184, h: 72 };
const luzVidro = (cor: string, a: number) =>
  `0 34px 90px rgba(0,0,0,0.46), inset 0 1.5px 0 rgba(255,255,255,0.42), inset 0 0 0 1px rgba(255,255,255,0.09), 0 0 ${70 * a}px ${cor}${a > 0.05 ? "88" : "00"}`;

export const tresVendasCincoDiasSchema = z.object({
  durF: z.number().int().default(784),

  beats: z.array(z.number().int()).default(
    [95, 142, 206, 221, 236, 300, 382, 428, 469, 492, 501, 559, 566, 617, 737, 760],
  ),
  rotInscritos: z.string().default("37 inscritos"),
  rotDias: z.string().default("5 dias"),
  rotTres: z.string().default("3"),
  rotCem: z.string().default("R$ 100"),
  rotMil: z.string().default("R$ 1.000"),
});
export type TresVendasCincoDiasProps = z.infer<typeof tresVendasCincoDiasSchema>;
export const tresVendasCincoDiasDefaults: TresVendasCincoDiasProps = {
  durF: 784,
  beats: [95, 142, 206, 221, 236, 300, 382, 428, 469, 492, 501, 559, 566, 617, 737, 760],
  rotInscritos: "37 inscritos", rotDias: "5 dias", rotTres: "3", rotCem: "R$ 100", rotMil: "R$ 1.000",
};

const Etiqueta: React.FC<{ frame: number; x: number; y: number; semente: number; op: number; transform?: string;
  tarja: React.CSSProperties; aceso: number }> = ({ frame, x, y, semente, op, transform, tarja, aceso }) => (
  <div style={{ position: "absolute", left: x - TAG.w / 2, top: y - TAG.h / 2, width: TAG.w, transform }}>
    <Vidro raio={16} style={{ opacity: op, height: TAG.h }}>
      <div style={{ display: "flex", gap: 11, justifyContent: "center", alignItems: "center", height: TAG.h }}>
        {[0, 1, 2, 3].map((j) => (
          <div key={j} style={{ width: 26, height: 28, borderRadius: 5, background: VIDRO.tinta,
            opacity: 0.25 + 0.5 * Math.abs(Math.sin(frame * 0.3 + j * 1.9 + semente)) }} />
        ))}
      </div>
    </Vidro>
    <div style={{ position: "absolute", left: -10, top: 14, width: TAG.w + 20, height: 44, ...tarja }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 8, transform: "rotate(-3deg)",
        border: `2.5px solid ${VIDRO.perigo}`,
        background: `repeating-linear-gradient(115deg, #06080B 0 26px, ${VIDRO.perigo}55 26px 30px)`,
        boxShadow: `0 0 ${10 + 34 * aceso}px ${VIDRO.perigo}${aceso > 0.2 ? "CC" : "55"}` }} />
    </div>
  </div>
);

const Conteudo: React.FC<TresVendasCincoDiasProps> = ({ beats, rotInscritos, rotDias, rotTres, rotCem, rotMil }) => {
  const frame = useCurrentFrame();
  const [f37, fDias, fV1, fV2, fV3, fCanal, fCom, fTarja, fRegua, fCem, fBemMais, fMil, fMuito, fNao, fComFim, fDiasFim] = beats;
  const fVenda = [fV1, fV2, fV3];

  const ap = (f: number, d = 14) => interpolate(frame, [f, f + d], [0, 1], { ...clamp, easing: DESLIZE });
  const pico = (f: number) => interpolate(frame - f, [0, 10, 40], [0, 1, 0], clamp);

  const Y = 540 + interpolate(frame, [fRegua - 16, fRegua + 6], [0, -215], { ...clamp, easing: PASSEIO });
  const TAGY = Y + 175;

  const dim = 1 - 0.42 * (ap(fRegua, 16) - ap(fComFim - 8, 14));

  const luzCanal = Math.max(pico(f37), pico(fCanal), pico(fDiasFim));
  const luzDias = Math.max(pico(fDias), pico(fDiasFim));
  const luzTres = Math.max(pico(fV1), pico(fV2), pico(fV3));

  const centro = interpolate(frame, [fRegua, fBemMais, fBemMais + 16, fMuito, fMuito + 18], [620, 620, 940, 940, 1100], { ...clamp, easing: PASSEIO });
  const mx = centro + Math.sin(frame * 0.05) * 90 + Math.sin(frame * 0.13) * 30;
  const regua = ap(fRegua, 18);
  const faixa = ap(fMil, 18);

  return (
    <AbsoluteFill>
      <Fundo frame={frame} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <g opacity={dim}>
          {SLOTS.map((sx, k) => {
            const vend = frame >= fVenda[k];
            const t = interpolate(frame, [fVenda[k] - 10, fVenda[k]], [0, 1], { ...clamp, easing: PASSEIO });

            const x0 = CANAL.x + CANAL.w / 2 + 10, x1 = k === 0 ? sx - 86 : sx;
            const yy = k === 0 ? Y : Y - 88;
            const cym = Y - [120, 270, 390][k];
            const cxm = (x0 + x1) / 2;
            return (
              <g key={k}>
                <path d={`M${x0} ${Y}Q${cxm} ${cym} ${x1} ${yy}`} fill="none"
                      stroke={vend ? VIDRO.acento : VIDRO.apagado} strokeWidth={2.5} strokeDasharray="10 14"
                      strokeDashoffset={-frame * 1.2} opacity={vend ? 0.8 : 0.4} />
                {t > 0 && t < 1 ? (
                  <circle cx={(1 - t) ** 2 * x0 + 2 * (1 - t) * t * cxm + t * t * x1}
                          cy={(1 - t) ** 2 * Y + 2 * (1 - t) * t * cym + t * t * yy} r={11} fill={VIDRO.acento}
                          style={{ filter: `drop-shadow(0 0 12px ${VIDRO.acento})` }} />
                ) : null}
              </g>
            );
          })}
          {SLOTS.map((sx, k) => {
            const f = fCom + k * 4;
            const s = ap(f);
            if (s <= 0) return null;
            const tm = (((frame - f) + k * 11) % 44) / 44;
            const ex = CANAL.x + CANAL.w / 2 + 20, ey = Y + 40, qx = (sx + ex) / 2, qy = TAGY + 130;
            return (
              <g key={k}>
                <line x1={sx} y1={Y + 84} x2={sx} y2={TAGY - 38} stroke={VIDRO.apagado} strokeWidth={2.5} opacity={s * 0.8} />
                <circle cx={(1 - tm) ** 2 * (sx - 100) + 2 * (1 - tm) * tm * qx + tm * tm * ex}
                        cy={(1 - tm) ** 2 * TAGY + 2 * (1 - tm) * tm * qy + tm * tm * ey} r={8}
                        fill={VIDRO.acento} opacity={Math.sin(tm * Math.PI) * 0.9} />
              </g>
            );
          })}
        </g>

        {regua > 0 ? (
          <g>
            <line x1={REGUA.x0} y1={REGUA.y} x2={REGUA.x0 + (REGUA.x1 - REGUA.x0) * regua} y2={REGUA.y}
                  stroke={VIDRO.tinta} strokeWidth={3} strokeLinecap="round" opacity={0.85} />
            {Array.from({ length: 34 }, (_, i) => {
              const x = REGUA.x0 + (i * (REGUA.x1 - REGUA.x0)) / 33;
              return <line key={i} x1={x} y1={REGUA.y} x2={x} y2={REGUA.y + (i % 4 === 0 ? 26 : 14)} stroke={VIDRO.apagado}
                           strokeWidth={2.5} opacity={interpolate(regua, [i / 34, i / 34 + 0.05], [0, 0.7], clamp)} />;
            })}
            {faixa > 0 ? (
              <rect x={REGUA.x100} y={REGUA.y - 16} width={(REGUA.x1000 - REGUA.x100) * faixa} height={12} rx={6} fill={VIDRO.acento}
                    opacity={0.85 + 0.1 * Math.sin(frame * 0.1)} style={{ filter: `drop-shadow(0 0 ${14 + 16 * pico(fMil)}px ${VIDRO.acento})` }} />
            ) : null}
            {[{ x: REGUA.x100, f: fCem }, { x: REGUA.x1000, f: fMil }].map((m) => (
              frame >= m.f ? <line key={m.x} x1={m.x} y1={REGUA.y - 54 * ap(m.f)} x2={m.x} y2={REGUA.y + 44 * ap(m.f)}
                                   stroke={VIDRO.acento} strokeWidth={3} strokeLinecap="round" /> : null
            ))}
            <path d={`M${mx} ${REGUA.y - 22}L${mx - 16} ${REGUA.y - 52}L${mx + 16} ${REGUA.y - 52}Z`} fill={VIDRO.acento} opacity={regua} />
          </g>
        ) : null}
      </svg>

      <div style={{ position: "absolute", left: CANAL.x - CANAL.w / 2, top: Y - CANAL.h / 2, width: CANAL.w }}>
        <Vidro raio={28} brilho={interpolate(frame - fCanal, [0, 28], [0, 1], clamp)}
               style={{ opacity: dim, height: CANAL.h, boxShadow: luzVidro(VIDRO.acento, luzCanal) }}>
          <svg width={CANAL.w} height={CANAL.h} viewBox={`${-CANAL.w / 2} ${-CANAL.h / 2} ${CANAL.w} ${CANAL.h}`} style={{ display: "block" }}>
            <path d="M-24 -40L44 -4L-24 32Z" fill={VIDRO.acento} fillOpacity={0.14} stroke={VIDRO.acento} strokeWidth={3} strokeLinejoin="round" />
            <line x1={-CANAL.w / 2 + 30} y1={CANAL.h / 2 - 28} x2={CANAL.w / 2 - 30} y2={CANAL.h / 2 - 28} stroke={VIDRO.apagado} strokeWidth={3} strokeLinecap="round" opacity={0.4} />
            <line x1={-CANAL.w / 2 + 30} y1={CANAL.h / 2 - 28} x2={-CANAL.w / 2 + 30 + ((frame * 0.9) % (CANAL.w - 60))} y2={CANAL.h / 2 - 28}
                  stroke={VIDRO.tinta} strokeWidth={3} strokeLinecap="round" />
          </svg>
        </Vidro>
      </div>
      {frame >= fDias ? (
        <div style={{ position: "absolute", left: CANAL.x - 200, top: Y - CANAL.h / 2 - 96, width: 400, textAlign: "center",
          ...deslize(frame, { entra: fDias, dur: 16, de: "baixo", dist: 30 }),
          fontFamily: SANS, fontWeight: 800, fontSize: 60, letterSpacing: -1,
          color: luzDias > 0.05 || frame >= fDiasFim ? VIDRO.acento : VIDRO.tinta,
          textShadow: `0 0 ${50 * luzDias}px ${VIDRO.acento}AA` }}>{rotDias}</div>
      ) : null}
      {frame >= f37 ? (
        <div style={{ position: "absolute", left: CANAL.x - 220, top: Y + CANAL.h / 2 + 22, width: 440, textAlign: "center",
          ...deslize(frame, { entra: f37, dur: 16, de: "cima", dist: 30 }),
          fontFamily: SANS, fontWeight: 700, fontSize: 46, color: VIDRO.tinta }}>
          <span style={{ opacity: dim }}>{rotInscritos}</span>
        </div>
      ) : null}

      {SLOTS.map((sx, k) => {
        const s = ap(fVenda[k], 16);
        const a = 46;
        return (
          <div key={k} style={{ position: "absolute", left: sx - 80, top: Y - 80, width: 160,
            transform: `translateY(${(1 - s) * (frame >= fVenda[k] ? -18 : 0)}px) scale(${0.94 + 0.06 * s})` }}>
            <Vidro raio={24} brilho={interpolate(frame - fVenda[k], [0, 24], [0, 1], clamp)}
                   style={{ opacity: (0.3 + 0.7 * s) * dim, height: 160, boxShadow: luzVidro(VIDRO.acento, pico(fVenda[k])) }}>
              <svg width={160} height={160} viewBox="-80 -80 160 160" style={{ display: "block", opacity: s }}>
                <path d={`M${-a} ${-a * 0.45}L0 ${-a * 0.95}L${a} ${-a * 0.45}L${a} ${a * 0.55}L0 ${a}L${-a} ${a * 0.55}Z`}
                      fill={VIDRO.tinta} fillOpacity={0.06} stroke={VIDRO.tinta} strokeWidth={3} strokeLinejoin="round" />
                <path d={`M${-a} ${-a * 0.45}L0 0L${a} ${-a * 0.45}M0 0L0 ${a}`} fill="none" stroke={VIDRO.tinta} strokeWidth={2.5} strokeLinejoin="round" />
              </svg>
            </Vidro>
          </div>
        );
      })}
      {frame >= fV1 ? (
        <div style={{ position: "absolute", left: 1690, top: Y - 86, width: 170, textAlign: "center",
          ...deslize(frame, { entra: fV1, dur: 16, de: "dir", dist: 60 }),
          fontFamily: SANS, fontWeight: 800, fontSize: 140, lineHeight: 1.2, color: VIDRO.acento,
          textShadow: `0 0 ${20 + 50 * luzTres}px ${VIDRO.acento}AA` }}>
          <span style={{ opacity: dim }}>{rotTres}</span>
        </div>
      ) : null}

      {frame >= fCom ? (
        <div style={{ position: "absolute", left: 770, top: TAGY - 84,...deslize(frame, { entra: fCom, dur: 16, de: "esq", dist: 40 }) }}>
          <div style={{ opacity: dim }}><Rotulo corpo={30}>comissão</Rotulo></div>
        </div>
      ) : null}
      {SLOTS.map((sx, k) => {
        const f = fCom + k * 4;
        if (frame < f) return null;
        const mov = deslize(frame, { entra: f, dur: 16, de: "cima", dist: 36 });
        return (
          <Etiqueta key={k} frame={frame} x={sx} y={TAGY} semente={k} op={(mov.opacity as number) * dim} transform={mov.transform as string}
                    tarja={deslize(frame, { entra: fTarja + k * 4, dur: 14, de: "esq", dist: 70 })}
                    aceso={Math.max(pico(fTarja + k * 4), pico(fNao), pico(fComFim + k * 4))} />
        );
      })}

      {[{ x: REGUA.x100, f: fCem, r: rotCem }, { x: REGUA.x1000, f: fMil, r: rotMil }].map((m) => (
        frame >= m.f ? (
          <div key={m.x} style={{ position: "absolute", left: m.x - 200, top: REGUA.y + 56, width: 400, textAlign: "center",
            ...deslize(frame, { entra: m.f, dur: 16, de: "baixo", dist: 26 }),
            fontFamily: SANS, fontWeight: 800, fontSize: 60, letterSpacing: -1, color: VIDRO.tinta,
            textShadow: `0 0 ${40 * pico(m.f)}px ${VIDRO.acento}` }}>{m.r}</div>
        ) : null
      ))}
      {regua > 0 ? (
        <Etiqueta frame={frame} x={mx} y={REGUA.y - 100} semente={7} op={regua} transform={`translateY(${(1 - regua) * 30}px)`}
                  tarja={{}} aceso={pico(fNao)} />
      ) : null}
    </AbsoluteFill>
  );
};

export const MotionTresVendasCincoDias: React.FC<TresVendasCincoDiasProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

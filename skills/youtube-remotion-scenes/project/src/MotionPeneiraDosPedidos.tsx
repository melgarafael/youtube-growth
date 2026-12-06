import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, SUCK, OUT, SNAP, clamp, useImpact, GlowDefs } from "./fx";
import { ScrimBox } from "./scrimBox";
import { GEO_BC, escalaIlha, bocaDoCampo, Campo, contornoPedido } from "./balaoComentario";
import { Chassi, emZona, Etiqueta } from "./chassiSoVendas";
import type { EstadoBaia } from "./chassiSoVendas";

export const motionPeneiraDosPedidosSchema = z.object({
  durF: z.number().default(108),

  impactFrame: z.number().default(12),

  picoF: z.number().default(86),
  transparent: z.boolean().default(true),
  x: z.number().default(1600),
  y: z.number().default(16),
  w: z.number().default(300),
  h: z.number().default(376),
  scrimOp: z.number().default(0.84),
  fadeInF: z.number().default(4),
  fadeOutF: z.number().default(12),

  faseF: z.number().default(235),
  opChassi: z.number().default(0.55),
  rotulo: z.string().default(""),
});

export const motionPeneiraDosPedidosDefaults = {
  durF: 108,
  impactFrame: 12,
  picoF: 86,
  transparent: true,
  x: 1600,
  y: 16,
  w: 300,
  h: 376,
  scrimOp: 0.84,
  fadeInF: 4,
  fadeOutF: 12,
  faseF: 235,
  opChassi: 0.55,
  rotulo: "",
};

const MALHA = { x0: 18, x1: 282, y: 196, esp: 11, dente: 6 };
const GAPS_CRUS = [16, 30, 12, 24, 18, 34, 14, 22];

const VAOS = (() => {
  const larg = MALHA.x1 - MALHA.x0;
  const soma = GAPS_CRUS.reduce((a, b) => a + b, 0);
  const k = (larg - (GAPS_CRUS.length + 1) * MALHA.dente) / soma;
  let pos = MALHA.x0;
  return GAPS_CRUS.map((g0) => {
    pos += MALHA.dente;
    const g = g0 * k;
    const centro = pos + g / 2;
    pos += g;
    return { x: centro, g };
  });
})();

const CASCATA = [
  { nasce: 9, vao: 5, s: 24, queda: 48 },
  { nasce: 15, vao: 1, s: 20, queda: 45 },
  { nasce: 17, vao: 3, s: 34, queda: 45 },
  { nasce: 19, vao: 7, s: 18, queda: 45 },
  { nasce: 21, vao: 6, s: 14, queda: 45 },
  { nasce: 23, vao: 4, s: 17, queda: 45 },
  { nasce: 26, vao: 2, s: 26, queda: 44 },
  { nasce: 28, vao: 7, s: 22, queda: 44 },
  { nasce: 31, vao: 0, s: 15, queda: 44 },
  { nasce: 33, vao: 5, s: 30, queda: 45 },

  { nasce: 34, vao: 5, s: 52, queda: 52 },
].map((p) => ({ ...p, passa: p.s <= VAOS[p.vao]!.g - 4 }));

const BOCA = bocaDoCampo();
const CHAO = 291;
const QUEDA_2 = 10;

const POUSOS = (() => {
  const pilha = new Map<number, number>();
  return CASCATA.map((p) => {
    if (!p.passa) return { y: 0, chega: p.nasce + p.queda };
    const acum = pilha.get(p.vao) ?? 0;
    pilha.set(p.vao, acum + p.s + 2);
    return { y: CHAO - acum - p.s / 2, chega: p.nasce + p.queda };
  });
})();

export const MotionPeneiraDosPedidos: React.FC<
  z.infer<typeof motionPeneiraDosPedidosSchema>
> = ({
  durF,
  impactFrame,
  picoF,
  transparent,
  x,
  y,
  w,
  h,
  scrimOp,
  fadeInF,
  fadeOutF,
  faseF,
  opChassi,
  rotulo,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const imp = useImpact(frame, fps, picoF, { shake: 3, flashDur: 5, pulse: 0.1 });

  const fIn = fadeInF > 0 ? interpolate(frame, [0, fadeInF], [0, 1], { ...clamp, easing: SUCK }) : 1;
  const fOut =
    fadeOutF > 0 ? interpolate(frame, [durF - fadeOutF, durF - 1], [1, 0], clamp) : 1;
  const fade = fIn * fOut;

  const s = escalaIlha(w, h);
  const ox = (w - GEO_BC.w * s) / 2;
  const oy = (h - GEO_BC.h * s) / 2;
  const swL = GEO_BC.sw / s;

  const banda = { x: ox + 12 * s, y: oy + GEO_BC.chassi.y0 * s, w: 276 * s, h: 92 * s };
  const pose = emZona(banda, -90, 8);
  const estados: EstadoBaia[] = Array.from({ length: 6 }, () => "acesa");
  const respiro = 0.02 * Math.sin((2 * Math.PI * 0.6 * (frame + faseF)) / fps);

  const lift = POUSOS.reduce((a, p, i) => {
    if (!CASCATA[i]!.passa) return a;
    const t = p.chega + QUEDA_2;
    return a + interpolate(frame, [t, t + 3, t + 10], [0, 0.05, 0], clamp);
  }, 0);

  const desce = interpolate(frame, [2, 7], [-150, 0], { ...clamp, easing: SUCK });
  const ric = interpolate(frame, [7, 9, 11], [0, -4, 0], clamp);
  const sobe = interpolate(frame, [96, 107], [0, -230], { ...clamp, easing: SUCK });
  const malhaY = desce + ric + sobe;
  const acesa = interpolate(frame, [57, 62], [0, 1], { ...clamp, easing: OUT });
  const corMalha = frame >= picoF && frame < picoF + 2 ? KIN.red : KIN.cyan;
  const brasa = frame < picoF ? 0 : interpolate(frame, [picoF, picoF + 6], [1, 0], clamp);

  const pulsoCampo = CASCATA.reduce(
    (a, p) => a + interpolate(frame, [p.nasce, p.nasce + 2, p.nasce + 7], [0, 1, 0], clamp),
    0,
  );
  const campoOp = interpolate(frame, [34, 41], [1, 0], { ...clamp, easing: OUT });
  const campoDraw = interpolate(frame, [0, 6], [0, 1], { ...clamp, easing: SNAP });

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden" }}>
        <ScrimBox x={0} y={0} w={w} h={h} fadeL={52} fadeR={52} fadeT={42} fadeB={46} op={scrimOp * fade} />
        <svg
          width={w}
          height={h}
          viewBox={`0 0 ${w} ${h}`}
          style={{ position: "absolute", left: 0, top: 0, opacity: fade }}
        >
          <defs>
            <GlowDefs id="pnrGlow" std={3} />
          </defs>

          <Chassi
            pose={pose}
            estados={estados}
            acende={Array.from({ length: 6 }, () => 1)}
            nasce={interpolate(frame, [0, 4], [0.55, 1], { ...clamp, easing: SNAP })}
            paredes={1}
            trilhoOn={1}
            busOn={1}
            pulsos={[((frame + faseF) % 54) / 54]}
            pulse={respiro}
            respiroOn={false}
            op={Math.max(0, opChassi + lift)}
            glowId="pnrGlow"
          />

          <g transform={`translate(${ox},${oy}) scale(${s})`}>
            <g
              transform={`translate(${GEO_BC.w / 2},${GEO_BC.campo.y + GEO_BC.campo.h / 2}) scale(${1 + Math.min(0.06, pulsoCampo * 0.06)}) translate(${-GEO_BC.w / 2},${-(GEO_BC.campo.y + GEO_BC.campo.h / 2)})`}
            >
              <Campo
                draw={campoDraw}
                cursor={campoOp > 0.5 && (frame + faseF) % 24 < 13 ? 1 : 0.12}
                sw={swL}
                op={campoOp}
                brilho={1 + Math.min(1, pulsoCampo)}
              />
            </g>

            {CASCATA.map((p, i) => {
              const pou = POUSOS[i]!;
              const vao = VAOS[p.vao]!;
              const tQ = interpolate(frame, [p.nasce, pou.chega], [0, 1], clamp);
              if (frame < p.nasce) return null;
              const yMalha = MALHA.y + malhaY - p.s / 2 - MALHA.esp / 2;

              let px = BOCA.x + (vao.x - BOCA.x) * interpolate(tQ, [0, 1], [0, 1], { ...clamp, easing: OUT });
              const g = Math.pow(tQ, 1.6);
              let py = BOCA.y + (yMalha - BOCA.y) * g;
              let vel = 1.6 * Math.pow(Math.max(tQ, 0.06), 0.6);
              let op = interpolate(frame, [p.nasce, p.nasce + 3], [0, 1], clamp);
              let nasce = interpolate(frame, [p.nasce, p.nasce + 6], [0.55, 1], { ...clamp, easing: SNAP });
              let giro = 0;
              if (frame > pou.chega) {
                const d = frame - pou.chega;
                if (p.passa) {

                  const t2 = interpolate(d, [0, QUEDA_2], [0, 1], { ...clamp, easing: SUCK });
                  py = yMalha + (pou.y - yMalha) * t2;
                  py += interpolate(d, [QUEDA_2, QUEDA_2 + 2, QUEDA_2 + 5], [0, -3.5, 0], clamp);

                  px = vao.x + (150 + (vao.x - 150) * 0.45 - vao.x) * t2;
                  vel = 2 * (1 - t2);
                } else {

                  const lado = vao.x < GEO_BC.w / 2 ? -1 : 1;
                  const t3 = interpolate(d, [0, 16], [0, 1], { ...clamp, easing: OUT });
                  px = vao.x + lado * 70 * t3;
                  py = yMalha - 2 + 30 * t3 * t3;
                  giro = lado * 34 * t3;
                  vel = 0;
                  op *= interpolate(d, [0, 10], [1, 0], clamp);
                }
              }
              if (op <= 0.01) return null;
              const estica = 1 + Math.min(0.55, vel * 0.3);
              const d = contornoPedido(p.s, p.s / 1.3, Math.min(6, p.s * 0.13), 0);
              const cor = !p.passa && frame >= pou.chega ? KIN.red : KIN.gold;
              return (
                <g key={i} transform={`translate(${px},${py}) rotate(${giro})`} opacity={op}>
                  {vel > 0.35 ? (
                    <rect
                      x={-p.s * 0.28}
                      y={-p.s * (0.4 + vel * 0.5)}
                      width={p.s * 0.56}
                      height={p.s * vel * 0.6}
                      fill={KIN.gold}
                      opacity={0.14}
                    />
                  ) : null}
                  <g transform={`scale(${nasce},${nasce * estica})`}>
                    <path d={d} fill={cor} fillOpacity={0.16} />
                    <path d={d} fill="none" stroke={cor} strokeWidth={swL * 1.1} strokeLinejoin="round" filter="url(#pnrGlow)" />
                  </g>
                </g>
              );
            })}

            <g transform={`translate(0,${malhaY}) translate(${imp.shakeX},${imp.shakeY})`}>
              {VAOS.map((v, i) => (
                <rect
                  key={i}
                  x={v.x - v.g / 2 - MALHA.dente}
                  y={MALHA.y - MALHA.esp / 2}
                  width={MALHA.dente}
                  height={MALHA.esp}
                  fill={corMalha}
                  opacity={0.28 + acesa * 0.5}
                />
              ))}
              <rect
                x={MALHA.x1 - MALHA.dente}
                y={MALHA.y - MALHA.esp / 2}
                width={MALHA.dente}
                height={MALHA.esp}
                fill={corMalha}
                opacity={0.28 + acesa * 0.5}
              />
              {[-MALHA.esp / 2, MALHA.esp / 2].map((dy, i) => (
                <g key={i}>
                  <line
                    x1={MALHA.x0}
                    x2={MALHA.x1}
                    y1={MALHA.y + dy}
                    y2={MALHA.y + dy}
                    stroke={corMalha}
                    strokeWidth={swL * 3.2}
                    strokeLinecap="round"
                    opacity={0.12 + acesa * 0.22}
                  />
                  <line
                    x1={MALHA.x0}
                    x2={MALHA.x1}
                    y1={MALHA.y + dy}
                    y2={MALHA.y + dy}
                    stroke={corMalha}
                    strokeWidth={swL * (1 + acesa * 0.5)}
                    strokeLinecap="round"
                    opacity={0.6 + acesa * 0.4}
                  />
                </g>
              ))}
              {brasa > 0.01 ? (
                <line
                  x1={MALHA.x0}
                  x2={MALHA.x1}
                  y1={MALHA.y}
                  y2={MALHA.y}
                  stroke={KIN.red}
                  strokeWidth={swL * 5}
                  opacity={0.5 * brasa}
                />
              ) : null}
            </g>
            <Etiqueta texto={rotulo} x={GEO_BC.w / 2} y={GEO_BC.transito.y0 - 12} cor={KIN.ink} corpo={30} op={fade} />
          </g>
        </svg>
      </div>
    </AbsoluteFill>
  );
};

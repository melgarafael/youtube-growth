import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Traco, useFade } from "./kitAgenda";
import { Balao } from "./MotionHorarioCapturado";
import { Caixa, FlashLocal, Palco, Placa, parseCaixa } from "./zonaAgenda";
import { Glifo } from "./glifosV2";

const POSTO_COR = KIN.ink;

const POSTO = { x: 20, y: 250, w: 170, h: 60 };
const SOQUETE = { x: 105, y: 250, r: 32, tam: 62 };
const PILHA = { x: 230, w: 250, h: 34, passo: 54, base: 252 };
const RISCO = { x: 250, dy: 40, h: 5, max: 270 };
const N = 5;

const ESPERA0 = [150, 120, 92, 64, 0] as const;

const slotY = (s: number) => PILHA.base - s * PILHA.passo;

export const postoAssumidoSchema = z.object({
  durF: z.number().default(51),

  impactFrame: z.number().default(38),

  chegaFrame: z.number().default(12),

  escoaGap: z.number().default(5),
  transparent: z.boolean().default(true),
  anchor: z.string().default("700,690,1450,1030"),
  fadeOutF: z.number().default(7),
  scrimIntensity: z.number().default(0.92),
  corNucleo: z.string().default(KIN.cyan),
  corFila: z.string().default(KIN.ink),
  corEspera: z.string().default(KIN.red),
  corResolvido: z.string().default(KIN.green),
  rotulos: z.array(z.string()).default([]),
});
type Props = z.infer<typeof postoAssumidoSchema>;

const CAIXA_PADRAO: Caixa = [700, 690, 1450, 1030];

export const MotionPostoAssumido: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);
  const fade = useFade(p.durF, p.fadeOutF);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, { shake: 3.2, pulse: 0.16 });

  const pPosto = interpolate(frame, [0, 8], [0, 1], { ...clamp, easing: OUT });

  const tChega = interpolate(frame, [p.chegaFrame - 6, p.chegaFrame], [0, 1], { ...clamp, easing: SNAP });

  const tDesce = interpolate(frame, [p.impactFrame - 10, p.impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const nucleoY = interpolate(tDesce, [0, 1], [-40, SOQUETE.y], clamp);
  const tAceso = interpolate(frame, [p.impactFrame - 4, p.impactFrame], [0, 1], { ...clamp, easing: SNAP });

  const fSai = (j: number) => p.impactFrame + j * p.escoaGap;

  const sai = (j: number) => interpolate(frame, [fSai(j), fSai(j) + 9], [0, 1], { ...clamp, easing: OUT });

  const desceu = (j: number) => interpolate(frame, [fSai(j), fSai(j) + 6], [0, 1], { ...clamp, easing: SUCK });
  const slotDe = (j: number) => {
    let s = j;
    for (let k = 0; k < j; k++) s -= desceu(k);
    return s;
  };

  const risco = (j: number) => {
    const inicio = j === N - 1 ? p.chegaFrame : 0;
    const t = Math.max(0, frame - inicio);
    const extra = Math.max(0, frame - p.chegaFrame) * 1.7;
    return Math.min(RISCO.max, ESPERA0[j] + t * 0.85 + extra);
  };

  const foco: [number, number, number, number] = [16, 16, 508, 300];
  const picoAbs = { x: caixa[0] + SOQUETE.x, y: caixa[1] + SOQUETE.y };
  const scrimOp = interpolate(frame, [0, 8], [0, 1], clamp) * fade;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Palco caixa={caixa} foco={foco} intensity={0} margem={[14, 34]}
             centro={[caixa[0] + 300, caixa[1] + 245]}
             scrimOp={scrimOp} shakeX={shakeX} shakeY={shakeY}>
        <defs>
          <GlowDefs id="pa-glow" std={3.6} />
        </defs>

        <Placa id="pa-placa" x={-6} y={-80} w={566} h={425}
               opacity={p.scrimIntensity * scrimOp} feather={17} />

        <g opacity={fade}>
          {(() => {
            const L = 2 * (POSTO.w + POSTO.h);
            return (
              <rect x={POSTO.x} y={POSTO.y} width={POSTO.w} height={POSTO.h} rx={8}
                    fill="none" stroke={POSTO_COR} strokeWidth={2.8}
                    strokeDasharray={L} strokeDashoffset={L * (1 - pPosto)} opacity={0.95} />
            );
          })()}
          <g opacity={pPosto * 0.85}>
            <Traco x1={POSTO.x + 24} y1={POSTO.y + POSTO.h} x2={POSTO.x + 24} y2={POSTO.y + POSTO.h + 18}
                   w={2.6} cor={POSTO_COR} linecap="butt" />
            <Traco x1={POSTO.x + POSTO.w - 24} y1={POSTO.y + POSTO.h} x2={POSTO.x + POSTO.w - 24}
                   y2={POSTO.y + POSTO.h + 18} w={2.6} cor={POSTO_COR} linecap="butt" />
          </g>

          {tAceso < 0.99 && (
            <circle cx={SOQUETE.x} cy={SOQUETE.y} r={SOQUETE.r} fill="none"
                    stroke={POSTO_COR} strokeWidth={2.6} strokeDasharray="10 8"
                    opacity={pPosto * (1 - tAceso) * interpolate(Math.sin(frame * 0.28), [-1, 1], [0.42, 0.78])} />
          )}
          {tAceso > 0.01 && (
            <circle cx={SOQUETE.x} cy={SOQUETE.y} r={SOQUETE.r * (1 + pulse * 0.5)} fill={p.corNucleo}
                    fillOpacity={0.13 * tAceso} stroke={p.corNucleo}
                    strokeWidth={interpolate(tAceso, [0, 0.5, 1], [7, 3.4, 2.8], clamp)}
                    opacity={tAceso} filter="url(#pa-glow)" />
          )}
        </g>

        <g opacity={fade}>
          {Array.from({ length: N }, (_, j) => {
            const novo = j === N - 1;
            const nasce = novo ? tChega : interpolate(frame, [1 + j, 8 + j], [0, 1], { ...clamp, easing: SNAP });
            if (nasce <= 0.01) return null;
            const s = sai(j);
            if (s >= 0.999) return null;
            const y = slotY(slotDe(j));
            const dx = 158 * s;
            const esc = interpolate(s, [0, 1], [1, 0.36], { ...clamp, easing: SUCK })
              * interpolate(nasce, [0, 0.62, 1], [0.86, 1.06, 1], clamp);
            const cor = s > 0.02 ? p.corResolvido : p.corFila;
            const cx = PILHA.x + dx + PILHA.w / 2;
            const cy = y + PILHA.h / 2;
            const L = risco(j) * (1 - Math.min(1, s * 2.4));
            return (
              <g key={j} opacity={interpolate(s, [0, 0.6, 1], [1, 0.9, 0], clamp)}>
                {L > 2 && (
                  <g opacity={0.9 * (1 - s)}>
                    <rect x={RISCO.x + dx} y={y + RISCO.dy} width={L} height={RISCO.h} rx={2.5}
                          fill={p.corEspera} opacity={0.85} />
                    <circle cx={RISCO.x + dx + L} cy={y + RISCO.dy + RISCO.h / 2} r={4.6} fill={p.corEspera} />
                  </g>
                )}
                <g transform={`translate(${cx} ${cy}) scale(${esc}) translate(${-cx} ${-cy})`}>
                  <Balao x={PILHA.x + dx} y={y} w={PILHA.w} h={PILHA.h} cor={cor}
                         fillOp={s > 0.02 ? 0.2 * s : 0} peso={2.4} linhas={2}
                         opacity={s > 0.02 ? 1 : 0.88} />
                </g>
              </g>
            );
          })}
        </g>

        {Array.from({ length: N }, (_, j) => {
          const s = sai(j);
          if (s <= 0.01 || s > 0.55) return null;
          const y = slotY(slotDe(j)) + PILHA.h / 2;
          return (
            <g key={j} opacity={fade * interpolate(s, [0, 0.18, 0.55], [0, 1, 0], clamp)}>
              <Traco x1={SOQUETE.x + SOQUETE.r} y1={SOQUETE.y} x2={PILHA.x + 158 * s} y2={y}
                     p={1} w={4.2} cor={p.corNucleo} halo />
            </g>
          );
        })}

        {tDesce > 0.005 && (
          <g opacity={fade}>
            {tDesce < 0.98 &&
              [1, 2, 3].map((k) => (
                <circle key={k} cx={SOQUETE.x} cy={nucleoY - k * 16 * (1 - tDesce) - k * 6}
                        r={SOQUETE.tam * 0.3 * (1 - k * 0.2)} fill={p.corNucleo}
                        opacity={0.16 * (1 - k * 0.25) * (1 - tDesce)} />
              ))}
            <g transform={`translate(${SOQUETE.x} ${nucleoY}) scale(${1 + pulse}) translate(${-SOQUETE.x} ${-nucleoY})`}>
              <circle cx={SOQUETE.x} cy={nucleoY} r={SOQUETE.tam * 0.56} fill={p.corNucleo}
                      fillOpacity={0.1 + 0.16 * tAceso} />
              <Glifo nome="nucleo" cor={p.corNucleo} tam={SOQUETE.tam} x={SOQUETE.x} y={nucleoY}
                     peso={2.3} filtro="url(#pa-glow)" />
            </g>
          </g>
        )}
      </Palco>

      <div style={{ position: "absolute", left: picoAbs.x, top: picoAbs.y, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                  colors={[p.corNucleo, p.corResolvido]} count={14} spread={140} />
      </div>
      <FlashLocal x={picoAbs.x} y={picoAbs.y} r={175} opacity={flash * 0.8 * fade} color={p.corNucleo} />
    </AbsoluteFill>
  );
};

export const postoAssumidoDefaults: Props = {
  durF: 51,
  impactFrame: 38,
  chegaFrame: 12,
  escoaGap: 5,
  transparent: true,
  anchor: "700,690,1450,1030",
  fadeOutF: 7,
  scrimIntensity: 0.92,
  corNucleo: KIN.cyan,
  corFila: KIN.ink,
  corEspera: KIN.red,
  corResolvido: KIN.green,
  rotulos: [],
};

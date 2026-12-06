import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Bolha, Faixa, NoIA, Prateleira } from "./faixaEPrateleira";
import { Glifo } from "./glifosV2";
import { ScrimBox } from "./scrimBox";

export const casoNasceSchema = z.object({

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),
  durF: z.number(),

  impactFrame: z.number(),

  fCerca: z.number(),

  fTrava: z.number(),

  fEsvazia: z.number(),

  fEmite: z.number(),

  fEncosto: z.number(),

  bolhas: z.number(),
  corFaixa: z.string(),
  corSistema: z.string(),
  corMorta: z.string(),

  placa: z.number(),
  transparent: z.boolean(),
});
type Props = z.infer<typeof casoNasceSchema>;

const VW = 296, VH = 376;
const SHELF_Y = 96, SHELF_X0 = 46, SHELF_X1 = 250;
const CARD_W = 96, CARD_H = 58, CARD_X = 148;
const CARD_Y = SHELF_Y - CARD_H / 2 - 3;
const BAND_X = 16, BAND_Y = 280, BAND_W = 264, BAND_H = 70;
const BCY = BAND_Y + BAND_H / 2;
const NO_X = 148, NO_R = 21;
const CERCA_X = 100;
const PENTA_R = 16, PENTA_PARADO = 78;
const RESP_X0 = 176, RESP_Y = 190;
const RESP_WF = 150, RESP_H = 62;

const penta = (r: number) =>
  Array.from({ length: 5 }, (_, i) => {
    const a = (i / 5) * Math.PI * 2;
    return `${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`;
  }).join(" ");

export const MotionCasoNasce: React.FC<Props> = ({
  zonaX, zonaY, zonaW, zonaH, durF, impactFrame, fCerca, fTrava, fEsvazia, fEmite, fEncosto,
  bolhas, corFaixa, corSistema, corMorta, placa, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 2.6, pulse: 0 });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(10, durF - SAIDA);
  const op = interpolate(frame, [0, 6, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const CICLO = 46;
  const corrente = (n: number, x0: number, x1: number, off: number) =>
    Array.from({ length: n }, (_, i) => {
      const t = (((frame + off + i * (CICLO / n)) % CICLO) / CICLO);
      return { x: x0 + (x1 - x0) * t, op: interpolate(t, [0, 0.12, 0.8, 1], [0, 1, 1, 0], clamp) };
    });

  const chegando = corrente(bolhas, 22, NO_X - NO_R - 8, 0);
  const saindo = corrente(bolhas, NO_X + NO_R + 8, 262, 23);

  const pentaX = interpolate(frame, [0, fCerca], [-18, PENTA_PARADO], { ...clamp, easing: OUT });

  const acende = interpolate(frame, [fCerca - 3, fCerca], [0, 1], { ...clamp, easing: OUT });
  const recuo = interpolate(frame - fCerca, [0, 3, 9], [0, -5, 0], clamp);
  const trepida = frame >= fCerca && frame < fCerca + 3 ? Math.sin(frame * 4.1) * 1.8 : 0;

  const infla = interpolate(frame, [4, fTrava], [0, 0.52], { ...clamp, easing: OUT });
  const cresce = frame < fTrava ? infla : 0.52;
  const drena = interpolate(frame, [fTrava, fEsvazia], [1, 0], { ...clamp, easing: OUT });
  const morta = interpolate(frame, [fEsvazia - 4, fEsvazia], [0, 1], { ...clamp, easing: OUT });
  const rw = RESP_WF * cresce;

  const poeira = Array.from({ length: 16 }, (_, i) => {
    const t = interpolate(frame - fEsvazia - (i % 6) * 3, [0, 26], [0, 1], { ...clamp, easing: SUCK });
    const x0 = RESP_X0 + 10 + ((i * 11.7) % Math.max(8, rw - 20));
    return {
      x: x0 + (NO_X + 40 - x0) * t * 0.55 + Math.sin(i * 2.1) * 8 * t,
      y: RESP_Y - 12 + ((i * 7.3) % 24) + (BCY - RESP_Y) * t,
      op: t <= 0 || t >= 1 ? 0 : interpolate(t, [0, 0.12, 0.72, 1], [0, 1, 0.75, 0], clamp),
      r: 3.4 - 1.4 * t,
    };
  });

  const sobe = interpolate(frame, [fEmite, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const encaixe = spring({ frame: frame - impactFrame, fps, config: { damping: 11, mass: 0.5, stiffness: 210 } });
  const dobra = interpolate(frame, [fEmite, fEmite + 9], [0, 1], { ...clamp, easing: OUT });
  const cardX = interpolate(sobe, [0, 0.45, 1], [PENTA_PARADO, CARD_X - 14, CARD_X], clamp);
  const cardY = interpolate(sobe, [0, 1], [BCY, CARD_Y], clamp) +
    interpolate(encaixe, [0, 1], [14, 0], clamp);
  const cardG = interpolate(sobe, [0, 0.25, 1], [0.34, 0.6, 1], clamp);
  const gira = interpolate(sobe, [0, 0.5, 1], [0, -9, -6], clamp);
  const velCard = sobe > 0 && sobe < 1 ? Math.abs(BCY - CARD_Y) / Math.max(1, impactFrame - fEmite) : 0;
  const blurCard = sobe > 0.15 && sobe < 0.97 ? Math.min(5, velCard * 0.42 * interpolate(sobe, [0.15, 0.7, 1], [0, 1, 0.2], clamp)) : 0;

  const encosto = interpolate(frame, [fEncosto - 6, fEncosto], [0, 1], { ...clamp, easing: SNAP });

  const shx = shakeX + trepida, shy = shakeY;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        overflow: "hidden",
      }}>
        <ScrimBox x={0} y={0} w={zonaW} h={zonaH} fadeL={18} fadeR={18} fadeT={18} fadeB={18}
          op={placa * op} />

        <svg width={zonaW} height={zonaH} viewBox={`0 0 ${VW} ${VH}`}
          style={{ position: "absolute", left: 0, top: 0, overflow: "hidden", opacity: op }}>
          <defs>
            <GlowDefs id="cn-glow" std={2.6} />
            <GlowDefs id="cn-glow-s" std={1.5} />
          </defs>

          <g transform={`translate(${shx}, ${shy})`}>
            <line x1={CARD_X} y1={SHELF_Y + 16} x2={CARD_X} y2={BAND_Y - 8} stroke={KIN.grid}
              strokeWidth={2} strokeDasharray="4 9"
              opacity={interpolate(frame, [0, 8], [0, 0.5], clamp) * (1 - sobe * 0.55)} />
            <rect x={CARD_X - CARD_W / 2} y={CARD_Y - CARD_H / 2} width={CARD_W} height={CARD_H}
              rx={8} fill="none" stroke={KIN.ink} strokeWidth={2} strokeDasharray="7 7"
              opacity={interpolate(frame, [0, 6], [0, 0.5], clamp) * (1 - dobra * 0.85)} />
            <Prateleira x0={SHELF_X0} x1={SHELF_X1} y={SHELF_Y} cor={KIN.ink}
              op={0.8} sw={3.6} perna={12} />
            {encosto > 0.01 ? (
              <rect x={SHELF_X0 + 2 + (SHELF_X1 - SHELF_X0 - 4) * (1 - encosto) * 0.5}
                y={SHELF_Y + 3} width={(SHELF_X1 - SHELF_X0 - 4) * encosto} height={6} rx={3}
                fill={corSistema} opacity={0.95} filter="url(#cn-glow-s)" />
            ) : null}

            {cresce > 0.02 ? (
              <g>
                <path d={`M${NO_X + 15},${BCY - NO_R - 2} Q${RESP_X0 - 4},${RESP_Y + RESP_H / 2 + 42} ${RESP_X0 + 12},${RESP_Y + RESP_H / 2 - 2}`}
                  fill="none" stroke={morta > 0.5 ? corMorta : corFaixa} strokeWidth={2}
                  opacity={(morta > 0.5 ? 0.42 : 0.55) * interpolate(cresce, [0, 0.12], [0, 1], clamp)} />
                <rect x={RESP_X0} y={RESP_Y - RESP_H / 2} width={Math.max(2, rw)} height={RESP_H}
                  rx={11} fill={corFaixa} fillOpacity={0.15 * drena}
                  stroke={morta > 0.5 ? corMorta : corFaixa} strokeWidth={2.8}
                  opacity={interpolate(morta, [0, 1], [0.95, 0.5], clamp)}
                  filter={morta > 0.5 ? undefined : "url(#cn-glow-s)"} />
                {[0, 1].map((i) => (
                  <rect key={i} x={RESP_X0 + 11} y={RESP_Y - 9 + i * 13}
                    width={Math.max(0, (rw - 24) * (1 - i * 0.34))} height={4} rx={2}
                    fill={corFaixa} opacity={0.62 * drena} />
                ))}
              </g>
            ) : null}
            {poeira.map((p, i) => p.op <= 0.01 ? null : (
              <circle key={i} cx={p.x} cy={p.y} r={Math.max(0.7, p.r)} fill={corMorta} opacity={p.op} />
            ))}

            {[0, 7].map((d) => (
              <line key={d} x1={CERCA_X + d} y1={BAND_Y - 22} x2={CERCA_X + d} y2={BAND_Y + BAND_H + 22}
                stroke={KIN.grid} strokeWidth={2.4} strokeDasharray="6 7" opacity={0.6} />
            ))}
            {[0, 7].map((d) => (
              <line key={`a${d}`} x1={CERCA_X + d} y1={BAND_Y - 22} x2={CERCA_X + d} y2={BAND_Y + BAND_H + 22}
                stroke={corSistema} strokeWidth={3.4} strokeDasharray="6 7"
                opacity={acende * interpolate(frame - fEmite, [0, 12], [1, 0.25], clamp)}
                filter="url(#cn-glow)" />
            ))}
            <rect x={CERCA_X - 6} y={BAND_Y - 16} width={19} height={BAND_H + 32} rx={9}
              fill={corSistema}
              opacity={0.3 * interpolate(frame - fCerca, [-2, 0, 9], [0, 1, 0], clamp)} />

            <Faixa x={BAND_X} y={BAND_Y} w={BAND_W} h={BAND_H} cor={corFaixa} glow="url(#cn-glow)"
              rx={19} sw={2.6} swTick={1.4} ticks={5} passo={54} tickOff={30} inset={14} />
            {chegando.map((b, i) => b.op <= 0.01 ? null :
              <Bolha key={`a${i}`} x={b.x} y={BCY} cor={corFaixa} op={b.op * 0.85} w={30} h={17} rx={8.5} sw={2.2} />)}
            {saindo.map((b, i) => b.op <= 0.01 ? null :
              <Bolha key={`b${i}`} x={b.x} y={BCY} cor={corFaixa} op={b.op * 0.85} w={30} h={17} rx={8.5} sw={2.2} />)}
            <NoIA x={NO_X} y={BCY} cor={corFaixa} r={NO_R} glow="url(#cn-glow)"
              esc={1 + 0.075 * Math.sin(frame * 0.24)} />

            <g transform={`translate(${sobe > 0 ? cardX : pentaX + recuo}, ${sobe > 0 ? cardY : BCY}) rotate(${gira * dobra}) scale(${1 + 0.06 * interpolate(encaixe, [0, 0.5, 1], [0, 1, 0], clamp)})`}
              style={blurCard > 0.25 ? { filter: `blur(${blurCard}px)` } : undefined}>
              <g opacity={(1 - dobra) * interpolate(frame, [0, 4], [0, 1], clamp)}>
                <circle r={PENTA_R + 3} fill={KIN.bg} opacity={0.92} />
                <polygon points={penta(PENTA_R)} fill="none" stroke={corSistema} strokeWidth={2.8}
                  filter="url(#cn-glow-s)" />
              </g>
              {dobra > 0.02 ? (
                <g opacity={dobra}>
                  <rect x={-CARD_W / 2 * cardG} y={-CARD_H / 2 * cardG}
                    width={CARD_W * cardG} height={CARD_H * cardG} rx={8 * cardG}
                    fill={KIN.bg} fillOpacity={0.9}
                    stroke={corSistema} strokeWidth={2.8} filter="url(#cn-glow)" />
                  <Glifo nome="lacre" cor={corSistema} tam={34 * cardG} peso={2.1} />
                </g>
              ) : null}
            </g>
          </g>
        </svg>

        {frame >= impactFrame ? (
          <div style={{
            position: "absolute",
            left: (NO_X / VW) * zonaW,
            top: (CARD_Y / VH) * zonaH,
            opacity: op,
          }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
              colors={[corSistema, corFaixa]} count={10} spread={54} />
          </div>
        ) : null}

        <Flash opacity={flash * 0.55 * op} color={corSistema}
          at={`${(NO_X / VW) * 100}% ${(CARD_Y / VH) * 100}%`} />
      </div>
    </AbsoluteFill>
  );
};

export const casoNasceDefaults: Props = {
  zonaX: 400,
  zonaY: 568,
  zonaW: 296,
  zonaH: 376,
  durF: 126,
  impactFrame: 87,
  fCerca: 12,
  fTrava: 38,
  fEsvazia: 48,
  fEmite: 72,
  fEncosto: 116,
  bolhas: 3,
  corFaixa: KIN.cyan,
  corSistema: KIN.gold,
  corMorta: KIN.red,
  placa: 1,
  transparent: true,
};

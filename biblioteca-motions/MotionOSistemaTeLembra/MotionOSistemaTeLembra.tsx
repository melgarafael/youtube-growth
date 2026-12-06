import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";

export const REGUA = {
  railX: 360,
  tickW: 110,
  tickY0: 952,
  tickGap: 74,
  ticks: 7,
} as const;

export const tickY = (i: number) => REGUA.tickY0 - i * REGUA.tickGap;

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const QUEDA = Easing.bezier(0.5, 0, 0.25, 1);

export const oSistemaTeLembraSchema = z.object({
  durF: z.number().int().default(129),

  impactFrame: z.number().int().default(12),

  picoF: z.number().int().default(117),
  transparent: z.boolean().default(true),

  zonaX: z.number().default(340),
  zonaY: z.number().default(380),
  zonaW: z.number().default(380),
  zonaH: z.number().default(620),

  railX: z.number().default(REGUA.railX),
  railSw: z.number().default(3),
  railOp: z.number().default(0.34),
  tickW: z.number().default(REGUA.tickW),

  fichaX: z.number().default(470),
  tickY0: z.number().default(REGUA.tickY0),
  tickGap: z.number().default(REGUA.tickGap),
  ticks: z.number().int().default(REGUA.ticks),
  tickSw: z.number().default(5),
  tickOp: z.number().default(0.62),
  tickStaggerF: z.number().int().default(3),
  tickDrawF: z.number().int().default(5),

  tickHeadStartF: z.number().int().default(4),

  fichaW: z.number().default(225),
  fichaH: z.number().default(96),
  fichaR: z.number().default(10),
  fichaSw: z.number().default(4),

  fichaGap: z.number().default(0),

  quedaF: z.number().int().default(2),
  quedaAlturaPx: z.number().default(260),
  overshootPx: z.number().default(10),
  ricocheteF: z.number().int().default(8),

  fioF: z.number().int().default(42),
  fioDrawF: z.number().int().default(10),
  fioSw: z.number().default(3),
  fioFimY: z.number().default(970),
  fioCtrlX: z.number().default(700),

  saltosF: z.array(z.number().int()).default([82, 95, 107]),
  saltoDurF: z.number().int().default(10),
  saltoTicks: z.number().default(2),

  apagaF: z.array(z.number().int()).default([93, 93, 106, 106, 118, 118]),
  apagaDurF: z.number().int().default(6),

  aneisN: z.number().int().default(3),
  anelIntervaloF: z.number().int().default(3),
  anelDurF: z.number().int().default(12),
  anelRMax: z.number().default(100),
  anelSw: z.number().default(4),
  anelCX: z.number().default(460),

  respiraHz: z.number().default(0.9),
  respiraAmp: z.number().default(0.04),

  flashOp: z.number().default(0.30),
  flashR: z.number().default(96),
  flashCX: z.number().default(480),
  flashCY: z.number().default(512),
  shakePx: z.number().default(6),
  blurMax: z.number().default(5),
  fadeOutF: z.number().int().default(9),

  corRegua: z.string().default(KIN.gold),
  corFicha: z.string().default(KIN.gold),
  corFio: z.string().default(KIN.cyan),
  corPico: z.string().default(KIN.cyan),

  haloStd: z.number().default(5),
  haloOp: z.number().default(0.72),
  haloGanho: z.number().default(3.4),
});
export type OSistemaTeLembraProps = z.infer<typeof oSistemaTeLembraSchema>;
export const oSistemaTeLembraDefaults: OSistemaTeLembraProps = oSistemaTeLembraSchema.parse({});

export const calculateMetadata = ({ props }: { props: OSistemaTeLembraProps }) => ({
  durationInFrames: Math.max(1, Math.round(props.durF ?? 129)),
});

const Traco: React.FC<{
  x: number; y: number; w: number; sw: number; cor: string; op: number; p: number; apaga: number;
}> = ({ x, y, w, sw, cor, op, p, apaga }) => {
  const visivel = c01(p) - c01(apaga);
  if (visivel <= 0.01) return null;
  return (
    <line
      x1={x}
      y1={y}
      x2={x + w * visivel}
      y2={y}
      stroke={cor}
      strokeWidth={sw}
      strokeOpacity={op}
      strokeLinecap="round"
    />
  );
};

const Ficha: React.FC<{
  x: number; y: number; w: number; h: number; r: number; sw: number;
  cor: string; op: number; esc: number; blur: number;
}> = ({ x, y, w, h, r, sw, cor, op, esc, blur }) => {
  if (op <= 0.01) return null;
  const cx = x + w / 2;
  const cy = y + h / 2;
  return (
    <g opacity={op} filter={blur > 0.4 ? "url(#ostlBlur)" : undefined}>
      <g transform={`translate(${cx} ${cy}) scale(${esc}) translate(${-cx} ${-cy})`}>
        <rect
          x={x} y={y} width={w} height={h} rx={r}
          fill="none" stroke={cor} strokeWidth={sw}
        />
        <line
          x1={x + 22} y1={y + h - 22} x2={x + 96} y2={y + h - 22}
          stroke={cor} strokeWidth={sw - 1} strokeOpacity={0.55} strokeLinecap="round"
        />
      </g>
    </g>
  );
};

export const MotionOSistemaTeLembra: React.FC<OSistemaTeLembraProps> = ({
  durF,
  impactFrame,
  picoF,
  railX,
  railSw,
  railOp,
  tickW,
  fichaX: fichaXProp,
  tickY0,
  tickGap,
  ticks,
  tickSw,
  tickOp,
  tickStaggerF,
  tickDrawF,
  tickHeadStartF,
  fichaW,
  fichaH,
  fichaR,
  fichaSw,
  fichaGap,
  quedaF,
  quedaAlturaPx,
  overshootPx,
  ricocheteF,
  fioF,
  fioDrawF,
  fioSw,
  fioFimY,
  fioCtrlX,
  saltosF,
  saltoDurF,
  saltoTicks,
  apagaF,
  apagaDurF,
  aneisN,
  anelIntervaloF,
  anelDurF,
  anelRMax,
  anelSw,
  anelCX,
  respiraHz,
  respiraAmp,
  flashOp,
  flashR,
  flashCX,
  flashCY,
  shakePx,
  blurMax,
  fadeOutF,
  corRegua,
  corFicha,
  corFio,
  corPico,
  haloStd,
  haloOp,
  haloGanho,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fade = interpolate(f, [durF - 1 - fadeOutF, durF - 1], [1, 0], clamp);

  const yDoTick = (i: number) => tickY0 - i * tickGap;

  const idxEm = (fr: number) => {
    let idx = 0;
    for (const s of saltosF) {
      idx += saltoTicks * interpolate(fr, [s, s + saltoDurF], [0, 1], { ...clamp, easing: SUCK });
    }
    return idx;
  };

  const quedaEm = (fr: number) => {
    const cai = interpolate(fr, [quedaF, impactFrame], [-quedaAlturaPx, overshootPx], {
      ...clamp,
      easing: QUEDA,
    });
    const ric = interpolate(fr, [impactFrame, impactFrame + ricocheteF], [0, -overshootPx], {
      ...clamp,
      easing: SNAP,
    });
    return cai + ric;
  };

  const fichaTopoEm = (fr: number) => yDoTick(idxEm(fr)) - fichaGap - fichaH + quedaEm(fr);

  const fichaTopo = fichaTopoEm(f);
  const vel = Math.abs(fichaTopo - fichaTopoEm(f - 1));
  const blur = vel < 6 ? 0 : Math.min(blurMax, vel * 0.22);

  const fichaX = fichaXProp;
  const fichaCY = fichaTopo + fichaH / 2;

  const batida = useImpact(f, fps, impactFrame, { shake: 2.2, pulse: 0.06, flashDur: 5 });
  const pico = useImpact(f, fps, picoF, { shake: shakePx, pulse: 0.12, flashDur: 6 });
  const flash = interpolate(f - picoF, [-1, 0, 5], [0, flashOp, 0], clamp);

  const troca = interpolate(f, [picoF - 2, picoF], [0, 1], clamp);

  const respira =
    f < picoF ? 0 : respiraAmp * (0.5 - 0.5 * Math.cos((2 * Math.PI * respiraHz * (f - picoF)) / fps));

  const esc = 1 + batida.pulse + pico.pulse + respira;
  const fichaOp = interpolate(f, [quedaF, quedaF + 4], [0, 1], clamp);

  const apagou = Array.from({ length: ticks }, (_, i) =>
    i >= apagaF.length
      ? 0
      : interpolate(f, [apagaF[i] ?? 9999, (apagaF[i] ?? 9999) + apagaDurF], [0, 1], clamp),
  );
  const somaApagou = apagou.reduce((a, b) => a + b, 0);
  const railCresce = interpolate(f, [-tickHeadStartF, tickStaggerF * (ticks - 1) + tickDrawF], [0, 1], {
    ...clamp,
    easing: SUCK,
  });
  const railBase = tickY0 - tickGap * somaApagou;
  const railTopo = Math.min(railBase, tickY0 - tickGap * (ticks - 1) * railCresce);

  const fioP = interpolate(f, [fioF, fioF + fioDrawF], [0, 1], { ...clamp, easing: SUCK });
  const fioX0 = fichaX + fichaW;
  const fioY1 = fichaCY + (fioFimY - fichaCY) * fioP;

  const shakeX = batida.shakeX + pico.shakeX;
  const shakeY = batida.shakeY + pico.shakeY;

  if (fade <= 0.004) return <AbsoluteFill style={{ backgroundColor: "transparent" }} />;

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <filter id="ostlHalo" x="-30%" y="-12%" width="160%" height="124%">
            <feGaussianBlur in="SourceAlpha" stdDeviation={haloStd} result="b" />
            <feComponentTransfer in="b" result="d">
              <feFuncA type="linear" slope={haloGanho} intercept={0} />
            </feComponentTransfer>
            <feFlood floodColor={KIN.bg} floodOpacity={haloOp} result="cor" />
            <feComposite in="cor" in2="d" operator="in" result="s" />
            <feMerge>
              <feMergeNode in="s" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="ostlBlur" x="-60%" y="-120%" width="220%" height="340%">
            <feGaussianBlur stdDeviation={`0 ${blur}`} />
          </filter>
          <linearGradient id="ostlFio" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={corFio} stopOpacity={0.95} />
            <stop offset="76%" stopColor={corFio} stopOpacity={0.85} />
            <stop offset="100%" stopColor={corFio} stopOpacity={0} />
          </linearGradient>
          <radialGradient id="ostlFlash" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={corPico} stopOpacity={1} />
            <stop offset="100%" stopColor={corPico} stopOpacity={0} />
          </radialGradient>
        </defs>

        <g opacity={fade} transform={`translate(${shakeX} ${shakeY})`} filter="url(#ostlHalo)">
          {railBase - railTopo > 2 ? (
            <line
              x1={railX}
              y1={railBase}
              x2={railX}
              y2={railTopo}
              stroke={corRegua}
              strokeWidth={railSw}
              strokeOpacity={railOp}
              strokeLinecap="round"
            />
          ) : null}

          {Array.from({ length: ticks }, (_, i) => {
            const ini = i * tickStaggerF - tickHeadStartF;
            const nasce = interpolate(f, [ini, ini + tickDrawF], [0, 1], { ...clamp, easing: SUCK });
            return (
              <Traco
                key={i}
                x={railX}
                y={yDoTick(i)}
                w={tickW}
                sw={tickSw}
                cor={corRegua}
                op={tickOp}
                p={nasce}
                apaga={apagou[i] ?? 0}
              />
            );
          })}

          {fioP > 0.01 ? (
            <path
              d={`M ${fioX0} ${fichaCY} Q ${fioCtrlX} ${(fichaCY + fioY1) / 2} ${fioX0} ${fioY1}`}
              fill="none"
              stroke="url(#ostlFio)"
              strokeWidth={fioSw}
              strokeLinecap="round"
            />
          ) : null}

          {troca < 0.99 ? (
            <Ficha
              x={fichaX} y={fichaTopo} w={fichaW} h={fichaH} r={fichaR} sw={fichaSw}
              cor={corFicha} op={fichaOp * (1 - troca)} esc={esc} blur={blur}
            />
          ) : null}
          {troca > 0.01 ? (
            <Ficha
              x={fichaX} y={fichaTopo} w={fichaW} h={fichaH} r={fichaR} sw={fichaSw}
              cor={corPico} op={fichaOp * troca} esc={esc} blur={blur}
            />
          ) : null}

          {Array.from({ length: aneisN }, (_, i) => {
            const t = f - picoF - i * anelIntervaloF;
            if (t < 0 || t > anelDurF) return null;
            const r = interpolate(t, [0, anelDurF], [10, anelRMax], { ...clamp, easing: OUT });
            const op = interpolate(t, [0, 2, anelDurF], [0, 0.85 - i * 0.24, 0], clamp);
            return (
              <circle
                key={i}
                cx={anelCX}
                cy={yDoTick(ticks - 1)}
                r={r}
                fill="none"
                stroke={corPico}
                strokeWidth={anelSw}
                strokeOpacity={op}
              />
            );
          })}
        </g>

        {flash > 0.01 ? (
          <g opacity={flash * fade} style={{ mixBlendMode: "screen" }}>
            <circle cx={flashCX + shakeX} cy={flashCY + shakeY} r={flashR} fill="url(#ostlFlash)" />
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

export default MotionOSistemaTeLembra;

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, SNAP, SUCK, useImpact } from "./fx";
import { TRILHA, noX } from "./MotionAFichaChegaVazia";

const c01 = (v: number) => Math.max(0, Math.min(1, v));

export const BANCADA = {

  y: 953,
  cx: 1414,
  w: 134,
  esp: 11,
  pernaW: 13,
  pernaH: 30,
} as const;

export const PLACA = { w: 104, h: 18, gap: 3, n: 5 } as const;

export const pilhaTopo = (n: number) => (n <= 0 ? BANCADA.y : BANCADA.y - n * PLACA.h - (n - 1) * PLACA.gap);

export const placaY = (i: number) => pilhaTopo(i + 1);

export const oClienteGanhaCorpoSchema = z.object({
  durF: z.number().int().default(87),

  impactFrame: z.number().int().default(12),
  transparent: z.boolean().default(true),
  zonaX: z.number().default(1020),
  zonaY: z.number().default(720),

  anelX: z.number().default(noX(TRILHA.nos - 1)),
  anelYIni: z.number().default(TRILHA.cy),
  anelR: z.number().default(TRILHA.anelR),
  anelSw: z.number().default(7),
  anelSwCheio: z.number().default(9.4),

  entraF: z.number().int().default(5),

  bancY: z.number().default(BANCADA.y),
  bancCx: z.number().default(BANCADA.cx),
  bancW: z.number().default(BANCADA.w),
  bancEsp: z.number().default(BANCADA.esp),
  bancSw: z.number().default(3.4),
  bancPernaW: z.number().default(BANCADA.pernaW),
  bancPernaH: z.number().default(BANCADA.pernaH),
  bancCursoPx: z.number().default(44),

  pernasF: z.number().int().default(6),
  bancEntraF: z.number().int().default(8),

  pousoDurF: z.number().int().default(9),
  ricochetePx: z.number().default(3),

  fioF: z.number().int().default(26),
  fioDurF: z.number().int().default(6),

  placasF: z.array(z.number().int()).default([38, 44, 50, 56, 62]),
  placaVooF: z.number().int().default(7),
  placaCursoPx: z.number().default(112),
  placaW: z.number().default(PLACA.w),
  placaH: z.number().default(PLACA.h),
  placaGap: z.number().default(PLACA.gap),
  placas: z.number().int().default(PLACA.n),
  estaloPx: z.number().default(2),

  fechaIniF: z.number().int().default(50),
  fechaFimF: z.number().int().default(78),
  assentaF: z.number().int().default(74),
  assentaPx: z.number().default(3),
  fadeOutF: z.number().int().default(7),

  corAnel: z.string().default(KIN.cyan),
  corBanc: z.string().default(KIN.gold),
  corPlaca: z.string().default(KIN.gold),

  haloStd: z.number().default(9),
  haloOp: z.number().default(0.92),
  haloGanho: z.number().default(3.4),

  shakePx: z.number().default(2.6),
  blurMax: z.number().default(16),
});
export type OClienteGanhaCorpoProps = z.infer<typeof oClienteGanhaCorpoSchema>;
export const oClienteGanhaCorpoDefaults: OClienteGanhaCorpoProps = oClienteGanhaCorpoSchema.parse({});

export const calculateMetadata = ({ props }: { props: OClienteGanhaCorpoProps }) => ({
  durationInFrames: Math.max(1, Math.round(props.durF ?? 87)),
});

const Anel: React.FC<{
  x: number; y: number; r: number; sw: number; swCheio: number; cor: string; op: number; corpo: number; luz: number;
}> = ({ x, y, r, sw, swCheio, cor, op, corpo, luz }) => {
  if (op <= 0.01) return null;
  const k = c01(corpo);
  const s = sw + (swCheio - sw) * k;
  const ri = r - s / 2 - 3;
  return (
    <g opacity={op}>
      {k > 0.01 ? (
        <circle cx={x} cy={y} r={ri * k} fill={cor} fillOpacity={0.30 + 0.55 * k} />
      ) : null}
      {luz > 0.01 && k < 0.99 ? (
        <circle cx={x} cy={y} r={ri * 0.82} fill={cor} fillOpacity={0.16 * luz * (1 - k)} />
      ) : null}
      <circle cx={x} cy={y} r={r} fill="none" stroke={cor} strokeWidth={s} />
      <circle cx={x} cy={y} r={r + s * 0.9} fill="none" stroke={cor} strokeWidth={2} strokeOpacity={0.5} />
      <circle cx={x} cy={y} r={ri} fill="none" stroke={cor} strokeWidth={2.4} strokeOpacity={0.55 * (1 - k)} />
    </g>
  );
};

const Bancada: React.FC<{
  y: number; cx: number; w: number; esp: number; sw: number; pernaW: number; pernaH: number; cor: string; op: number; pernas: number;
}> = ({ y, cx, w, esp, sw, pernaW, pernaH, cor, op, pernas }) => {
  if (op <= 0.01) return null;
  const x0 = cx - w / 2;
  const px = [x0 + w * 0.10, x0 + w * 0.90 - pernaW];
  const h = pernaH * c01(pernas);
  return (
    <g opacity={op}>
      <rect
        x={x0} y={y} width={w} height={esp} rx={esp / 2}
        fill={cor} fillOpacity={0.10} stroke={cor} strokeWidth={sw}
      />
      {h > 1
        ? px.map((x, i) => (
            <rect
              key={i} x={x} y={y + esp} width={pernaW} height={h} rx={3}
              fill="none" stroke={cor} strokeWidth={sw * 0.85} strokeOpacity={0.85}
            />
          ))
        : null}
    </g>
  );
};

const Placa: React.FC<{
  x: number; y: number; w: number; h: number; cor: string; op: number; blur: number; acende: number;
}> = ({ x, y, w, h, cor, op, blur, acende }) => {
  if (op <= 0.01) return null;
  return (
    <g opacity={op} filter={blur > 0.4 ? "url(#ocgcBlur)" : undefined}>
      <rect x={x} y={y} width={w} height={h} rx={3} fill={cor} fillOpacity={0.62 + 0.3 * c01(acende)} />
      <rect x={x} y={y} width={w} height={2.4} rx={1.2} fill={cor} fillOpacity={0.95} />
    </g>
  );
};

export const MotionOClienteGanhaCorpo: React.FC<OClienteGanhaCorpoProps> = ({
  durF,
  impactFrame,
  anelX,
  anelYIni,
  anelR,
  anelSw,
  anelSwCheio,
  entraF,
  bancY,
  bancCx,
  bancW,
  bancEsp,
  bancSw,
  bancPernaW,
  bancPernaH,
  bancCursoPx,
  bancEntraF,
  pernasF,
  pousoDurF,
  ricochetePx,
  fioF,
  fioDurF,
  placasF,
  placaVooF,
  placaCursoPx,
  placaW,
  placaH,
  placaGap,
  placas,
  estaloPx,
  fechaIniF,
  fechaFimF,
  assentaF,
  assentaPx,
  fadeOutF,
  corAnel,
  corBanc,
  corPlaca,
  haloStd,
  haloOp,
  haloGanho,
  shakePx,
  blurMax,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fade = interpolate(f, [durF - 1 - fadeOutF, durF - 1], [1, 0], clamp);

  const entra = interpolate(f, [-2, entraF], [0, 1], clamp);

  const bancP = interpolate(f, [impactFrame - bancEntraF, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const bancDy = (1 - bancP) * bancCursoPx;
  const bancOp = interpolate(f, [impactFrame - bancEntraF, impactFrame - bancEntraF + 3], [0, 1], clamp);

  const pernasP = interpolate(f, [impactFrame, impactFrame + pernasF], [0, 1], { ...clamp, easing: SNAP });

  const topoPilha = (n: number) => (n <= 0 ? bancY : bancY - n * placaH - (n - 1) * placaGap);
  const yPlaca = (i: number) => topoPilha(i + 1);
  const nPilha = (fr: number) => {
    let n = 0;
    for (let i = 0; i < placas; i++) {
      const s = placasF[i] ?? 9999;
      n += interpolate(fr, [s + 2, s + placaVooF], [0, 1], { ...clamp, easing: SNAP });
    }
    return n;
  };

  const anelYEm = (fr: number) => {
    const pousa = interpolate(fr, [impactFrame, impactFrame + pousoDurF], [0, 1], { ...clamp, easing: SUCK });
    const ric = interpolate(
      fr,
      [impactFrame + pousoDurF, impactFrame + pousoDurF + 2, impactFrame + pousoDurF + 5],
      [0, -ricochetePx, 0],
      clamp,
    );
    const noChao = bancY - anelR;
    const base = anelYIni + (noChao - anelYIni) * pousa + ric;
    const sobe = (bancY - topoPilha(nPilha(fr))) * pousa;
    const assenta = interpolate(fr, [assentaF, assentaF + 5], [0, assentaPx], { ...clamp, easing: SNAP });
    return base - sobe + assenta;
  };
  const anelY = anelYEm(f);

  const batida = useImpact(f, fps, impactFrame, { shake: shakePx, pulse: 0.06, flashDur: 5 });

  const fioP = interpolate(f, [fioF, fioF + fioDurF], [0, 1], { ...clamp, easing: SUCK });
  const fioOp = fioP * (1 - interpolate(f, [(placasF[0] ?? 38) + 2, (placasF[0] ?? 38) + 8], [0, 1], clamp));
  const luz = interpolate(f, [fioF + 2, fioF + fioDurF + 3], [0, 1], clamp);

  const corpo = interpolate(f, [fechaIniF, fechaFimF], [0, 1], { ...clamp, easing: SUCK });

  if (fade <= 0.004 || entra <= 0.004) return <AbsoluteFill style={{ backgroundColor: "transparent" }} />;

  const opGeral = fade * entra;

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <filter id="ocgcHalo" x="-30%" y="-30%" width="160%" height="160%">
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
          <filter id="ocgcBlur" x="-90%" y="-60%" width="280%" height="220%">
            <feGaussianBlur stdDeviation={`${Math.min(blurMax, 12)} 0`} />
          </filter>
        </defs>

        <g
          opacity={opGeral}
          transform={`translate(${batida.shakeX} ${batida.shakeY})`}
          filter="url(#ocgcHalo)"
        >
          <g transform={`translate(0 ${bancDy})`}>
            <Bancada
              y={bancY} cx={bancCx} w={bancW} esp={bancEsp} sw={bancSw}
              pernaW={bancPernaW} pernaH={bancPernaH} cor={corBanc} op={bancOp} pernas={pernasP}
            />
          </g>

          {fioOp > 0.01 ? (
            <line
              x1={anelX} y1={anelY} x2={anelX} y2={anelY + (bancY - anelY) * fioP}
              stroke={corAnel} strokeWidth={3.4} strokeOpacity={0.85 * fioOp} strokeLinecap="round"
            />
          ) : null}

          {Array.from({ length: placas }, (_, i) => {
            const s = placasF[i] ?? 9999;
            const voo = interpolate(f, [s, s + placaVooF], [0, 1], { ...clamp, easing: SUCK });
            if (voo <= 0.001) return null;
            const op = interpolate(f, [s, s + 2], [0, 1], clamp);
            const x0 = bancCx - placaW / 2;
            const estalo = interpolate(
              f, [s + placaVooF, s + placaVooF + 2, s + placaVooF + 4], [0, estaloPx, 0], clamp,
            );
            const x = x0 - placaCursoPx * (1 - voo) + estalo;
            const vel = Math.abs(placaCursoPx * (1 - voo) - placaCursoPx * (1 - interpolate(
              f - 1, [s, s + placaVooF], [0, 1], { ...clamp, easing: SUCK },
            )));
            return (
              <Placa
                key={i}
                x={x} y={yPlaca(i)} w={placaW} h={placaH} cor={corPlaca} op={op}
                blur={Math.min(blurMax, vel * 0.5)} acende={c01(corpo)}
              />
            );
          })}

          <Anel
            x={anelX} y={anelY} r={anelR * (1 + batida.pulse)} sw={anelSw} swCheio={anelSwCheio}
            cor={corAnel} op={1} corpo={corpo} luz={luz}
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export default MotionOClienteGanhaCorpo;

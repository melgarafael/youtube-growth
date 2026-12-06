import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { FlashLocal } from "./zonaAgenda";
import { Glifo } from "./glifosV2";
import { Cartao } from "./cartaoDaCall";

export const fechouSozinhoSchema = z.object({
  durF: z.number(),
  transparent: z.boolean(),
  impactFrame: z.number(),
  fCartao: z.number(),
  fBloco: z.number(),
  fHumano: z.number(),
  fRespira: z.number(),
  nBolhas: z.number(),
  cartaoX: z.number(),
  cartaoY: z.number(),
  cartaoEscala: z.number(),

  rotuloBarra: z.string(),
  corSistema: z.string(),
  corIa: z.string(),
  corOk: z.string(),
  rotulos: z.array(z.string()),
});
type Props = z.infer<typeof fechouSozinhoSchema>;

const CINZA = "#5A6470";
const COL = { x: 560, w: 500, bw: 260, bh: 64, y0: 180, pitch: 118 };
const LACRE = { x: 810, y: 900, tam: 96 };

const AV = { x: 1700, y: 540, tam: 96, peso: 3, dash: [8, 6], op: 0.45 };

export const MotionFechouSozinho: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = interpolate(frame, [0, 3], [0, 1], { ...clamp, easing: SNAP });

  const laco = interpolate(frame, [p.impactFrame - 8, p.impactFrame], [0, 1], { ...clamp, easing: OUT });
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, { shake: 4, pulse: 0.1 });

  const pCartao = interpolate(frame, [p.fCartao, p.fCartao + 10], [0, 1], { ...clamp, easing: SNAP });
  const tBloco = interpolate(frame, [p.fBloco, p.fBloco + 8], [0, 1], { ...clamp, easing: SUCK });
  const velBloco = Math.abs(tBloco - interpolate(frame - 1, [p.fBloco, p.fBloco + 8], [0, 1], { ...clamp, easing: SUCK }));
  const trava = interpolate(frame, [p.fBloco + 8, p.fBloco + 14], [0, 1], { ...clamp, easing: SNAP });

  const pAv = interpolate(frame, [p.fHumano, p.fHumano + 8], [0, 1], { ...clamp, easing: OUT });
  const tCursor = interpolate(frame, [p.fHumano + 4, p.fHumano + 14], [0, 1], { ...clamp, easing: SUCK });
  const cursorOp = interpolate(frame, [p.fHumano + 14, p.fHumano + 16], [1, 0], clamp);
  const pulsoVerde = interpolate(frame, [p.fHumano + 16, p.fHumano + 22, p.fHumano + 30], [0, 1, 0], clamp);

  const respira = 1 + 0.012 * Math.sin((frame - p.fRespira) * 0.11);

  const slotXY = { x: p.cartaoX + 150 * p.cartaoEscala, y: p.cartaoY + 150 * p.cartaoEscala };
  const bx = LACRE.x + (slotXY.x - LACRE.x) * tBloco;
  const by = LACRE.y - 40 + (slotXY.y - (LACRE.y - 40)) * tBloco;

  const cursorDe = { x: LACRE.x + 90, y: LACRE.y - 90 };
  const cursorPara = { x: AV.x - 60, y: AV.y + 40 };
  const cx = cursorDe.x + (cursorPara.x - cursorDe.x) * tCursor;
  const cy = cursorDe.y + (cursorPara.y - cursorDe.y) * tCursor;

  const bolhas = Array.from({ length: p.nBolhas }, (_, i) => {
    const dir = i % 2 === 0 ? 0 : 1;
    const x = dir ? COL.x + COL.w - COL.bw : COL.x;
    const y = COL.y0 + i * COL.pitch;

    const q = interpolate(frame, [i, i + 4], [0, 1], { ...clamp, easing: SNAP });
    return { x, y, dir, q };
  });

  const LX0 = COL.x - 40, LX1 = COL.x + COL.w + 40;
  const LY0 = COL.y0 - 40, LY1 = COL.y0 + (p.nBolhas - 1) * COL.pitch + COL.bh + 34;
  const D_LACO =
    `M ${LACRE.x} ${LY1 + 26} L ${LX0 + 26} ${LY1} Q ${LX0} ${LY1} ${LX0} ${LY1 - 26}` +
    ` L ${LX0} ${LY0 + 26} Q ${LX0} ${LY0} ${LX0 + 26} ${LY0}` +
    ` L ${LX1 - 26} ${LY0} Q ${LX1} ${LY0} ${LX1} ${LY0 + 26}` +
    ` L ${LX1} ${LY1 - 26} Q ${LX1} ${LY1} ${LX1 - 26} ${LY1} L ${LACRE.x} ${LY1 + 26}`;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <filter id="fs-g" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={4} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="fs-mb" x="-70%" y="-70%" width="240%" height="240%">
            <feGaussianBlur stdDeviation={`0 ${Math.min(9, velBloco * 500)}`} />
          </filter>
          <radialGradient id="fs-vin">
            <stop offset="0%" stopColor="#151A24" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#0B0D12" stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect x={0} y={0} width={1920} height={1080} fill="url(#fs-vin)" opacity={0.5} />

        <g transform={`translate(${shakeX} ${shakeY})`}>
          <g transform={`scale(${respira})`} style={{ transformOrigin: `${COL.x + COL.w / 2}px ${(LY0 + LY1) / 2}px` }}>
            {bolhas.map((b, i) => {
              const cor = b.dir ? p.corOk : CINZA;
              const sc = 0.72 + 0.28 * Math.min(b.q, 1.3);
              return (
                <g key={i} opacity={Math.min(1, b.q * 1.6) * Math.min(1, pop * 2)}
                  transform={`translate(${b.x + COL.bw / 2} ${b.y + COL.bh / 2}) scale(${sc}) translate(${-(b.x + COL.bw / 2)} ${-(b.y + COL.bh / 2)})`}>
                  <rect x={b.x} y={b.y} width={COL.bw} height={COL.bh} rx={16}
                    fill={cor} fillOpacity={0.12} stroke={cor} strokeWidth={2.6} />
                  {[0, 1, 2].map((k) => (
                    <line key={k} x1={b.x + 22} y1={b.y + 18 + k * 14}
                      x2={b.x + 22 + (COL.bw - 44) * (k === 2 ? 0.55 : 1)} y2={b.y + 18 + k * 14}
                      stroke={cor} strokeWidth={4} strokeOpacity={0.72} strokeLinecap="round" />
                  ))}
                </g>
              );
            })}
            <line x1={COL.x + COL.w / 2} y1={COL.y0 + COL.bh / 2}
              x2={COL.x + COL.w / 2} y2={COL.y0 + (p.nBolhas - 1) * COL.pitch + COL.bh / 2}
              stroke={p.corIa} strokeWidth={2} strokeOpacity={0.45} strokeDasharray="8 8" />
          </g>

          {laco > 0.005 && (
            <path d={D_LACO} fill="none" stroke={p.corIa} strokeWidth={4.4} strokeLinecap="round"
              pathLength={1} strokeDasharray={`${laco} 1`} filter="url(#fs-g)" />
          )}
          {frame >= p.impactFrame - 2 && (
            <g transform={`translate(${LACRE.x} ${LACRE.y}) scale(${(0.5 + 0.5 * Math.min(1, (frame - p.impactFrame + 2) / 5)) * (1 + pulse)})`}>
              <Glifo nome="lacre" cor={p.corSistema} tam={LACRE.tam} peso={1.9} filtro="url(#fs-g)" />
            </g>
          )}

          {pCartao > 0.01 && (
            <g opacity={Math.min(1, pCartao * 1.6)}>
              <Cartao id="b907" x={p.cartaoX} y={p.cartaoY} escala={p.cartaoEscala}
                p={Math.min(1, pCartao)} slot={trava} barra={Math.min(1, trava)} rotuloBarra={p.rotuloBarra}
                video={Math.min(1, pCartao)} postos={[0, 0, 0]} linhas={[0, 0]} emailChega={0}
                glow={0.4 + 0.6 * trava * (1 + pulsoVerde)} />
            </g>
          )}
          {tBloco > 0.002 && trava < 0.99 && (
            <g filter={velBloco > 0.01 ? "url(#fs-mb)" : undefined}>
              <rect x={bx - 30} y={by - 20} width={60} height={40} rx={7}
                fill={p.corIa} fillOpacity={0.22} stroke={p.corIa} strokeWidth={3} />
            </g>
          )}
          {trava > 0.02 && (
            <g transform={`translate(${slotXY.x} ${slotXY.y}) scale(${0.5 + 0.5 * Math.min(trava, 1.3)})`} opacity={Math.min(1, trava * 1.6)}>
              <Glifo nome="lacre" cor={p.corOk} tam={44} peso={2.2} filtro="url(#fs-g)" />
            </g>
          )}

          {pAv > 0.01 && (() => {
            const k = AV.tam / 24;
            return (
              <g strokeDasharray={`${AV.dash[0]! / k} ${AV.dash[1]! / k}`} opacity={AV.op * Math.min(1, pAv)}>
                <Glifo nome="silhueta" cor="#7C8797" tam={AV.tam} x={AV.x} y={AV.y} peso={AV.peso / k} />
              </g>
            );
          })()}
          {tCursor > 0.01 && cursorOp > 0.01 && (
            <g opacity={cursorOp}>
              <line x1={cursorDe.x} y1={cursorDe.y} x2={cx} y2={cy}
                stroke={p.corIa} strokeWidth={2.6} strokeOpacity={0.7} strokeDasharray="7 7" />
              <circle cx={cx} cy={cy} r={7} fill={p.corIa} />
            </g>
          )}
          {pulsoVerde > 0.02 && (
            <path d={D_LACO} fill="none" stroke={p.corOk} strokeWidth={6} strokeOpacity={0.4 * pulsoVerde}
              strokeLinecap="round" filter="url(#fs-g)" />
          )}
        </g>
      </svg>

      <div style={{ position: "absolute", left: LACRE.x, top: LACRE.y, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame} colors={[p.corIa, p.corSistema]} count={12} spread={110} />
      </div>
      <FlashLocal x={LACRE.x} y={LACRE.y} r={260} opacity={flash * 0.55} color={p.corSistema} />
    </AbsoluteFill>
  );
};

export const fechouSozinhoDefaults: Props = {
  durF: 102,
  transparent: false,
  impactFrame: 12,
  fCartao: 31,
  fBloco: 36,
  fHumano: 43,
  fRespira: 78,
  nBolhas: 6,
  cartaoX: 1180,
  cartaoY: 400,
  cartaoEscala: 1.15,
  rotuloBarra: "",
  corSistema: KIN.gold,
  corIa: KIN.cyan,
  corOk: KIN.green,
  rotulos: [],
};

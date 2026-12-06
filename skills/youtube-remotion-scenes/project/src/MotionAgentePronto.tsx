import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Caixa, FlashLocal, parseCaixa } from "./zonaAgenda";
import { A, D_AGENTE, rnd } from "./MotionQuemEscreveOAgente";

export const agentePronoSchema = z.object({
  durF: z.number().default(113),

  impactFrame: z.number().default(80),
  transparent: z.boolean().default(true),

  anchor: z.string().default("40,80,430,520"),
  scrim: z.number().default(0.9),

  fEntra: z.number().default(12),

  entraDX: z.number().default(44),

  fAssenta: z.number().default(45),

  fMoldura: z.number().default(70),

  molduraDrawF: z.number().default(10),

  corpoX: z.number().default(136),
  corpoY: z.number().default(156),

  molduraX: z.number().default(216),
  molduraY: z.number().default(188),

  molduraW: z.number().default(148),
  molduraH: z.number().default(146),

  anelR: z.number().default(100),

  respiraCiclos: z.number().default(2),

  giro: z.number().default(-8),

  linhasEscrita: z.number().default(8),
  corMaquina: z.string().default(KIN.gold),
  corIa: z.string().default(KIN.cyan),
  rotulos: z.array(z.string()).default([]),
});
type Props = z.infer<typeof agentePronoSchema>;

const CAIXA_PADRAO: Caixa = [40, 80, 430, 520];

const TAIL_DX = 97;

export const MotionAgentePronto: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);

  const entrada = interpolate(frame, [0, 8], [0, 1], clamp);

  const bx = caixa[0] + p.corpoX;
  const by = caixa[1] + p.corpoY;
  const mx = caixa[0] + p.molduraX;
  const my = caixa[1] + p.molduraY;
  const mcx = mx + p.molduraW / 2;
  const mcy = my + p.molduraH / 2;

  const chega = interpolate(frame, [p.fEntra - 12, p.fEntra], [0, 1], { ...clamp, easing: SUCK });
  const dx = -p.entraDX * (1 - chega);
  const nasceEsc = interpolate(frame, [p.fEntra - 12, p.fEntra], [0.78, 1], { ...clamp, easing: SNAP });
  const corpoOp = interpolate(frame, [0, 7], [0, 1], clamp);

  const velCorpo = Math.abs(
    chega - interpolate(frame - 1, [p.fEntra - 12, p.fEntra], [0, 1], { ...clamp, easing: SUCK }),
  );

  const blurCorpo = Math.min(8, velCorpo * p.entraDX * 2.0);

  const volta = interpolate(frame, [p.fEntra - 6, p.fAssenta], [0.06, 1], { ...clamp, easing: OUT });
  const travado = interpolate(frame, [p.fAssenta, p.fAssenta + 7], [0, 1], { ...clamp, easing: OUT });
  const cabeca = 2 * Math.PI * volta;
  const cabecaX = bx + p.anelR * Math.cos(cabeca);
  const cabecaY = by + p.anelR * Math.sin(cabeca);

  const { pulse: assenta } = useImpact(frame, fps, p.fAssenta, { shake: 0, pulse: 0.06 });
  const escalaCorpo = nasceEsc * (1 + assenta);

  const desenha = interpolate(frame, [p.fMoldura, p.fMoldura + p.molduraDrawF], [0, 1],
    { ...clamp, easing: OUT });
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: 2.0, pulse: 0.08,
  });

  const respira = frame < p.impactFrame
    ? 1
    : 1 + 0.018 * Math.sin((2 * Math.PI * p.respiraCiclos * (frame - p.impactFrame)) /
        Math.max(1, p.durF - p.impactFrame));
  const escalaMold = (1 + pulse) * respira;

  const abre = interpolate(frame, [p.fMoldura - 6, p.fMoldura + 4], [0, 1], { ...clamp, easing: OUT });
  const corpoX1 = bx + TAIL_DX;
  const corpoY1 = by + p.anelR;
  const inkX0 = Math.min(bx - p.anelR, mx);
  const inkY0 = Math.min(by - p.anelR, my);
  const inkX1 = corpoX1 + (Math.max(mx + p.molduraW, corpoX1) - corpoX1) * abre;
  const inkY1 = corpoY1 + (Math.max(my + p.molduraH, corpoY1) - corpoY1) * abre;
  const Q = { L: 36, R: 26, T: 36, B: 36 };
  const CAMA = {
    x: inkX0 - Q.L, y: inkY0 - Q.T,
    w: inkX1 + Q.R - (inkX0 - Q.L), h: inkY1 + Q.B - (inkY0 - Q.T),
  };

  const rr = 10;
  const D_MOLD =
    `M ${mx + rr} ${my} L ${mx + p.molduraW - rr} ${my} Q ${mx + p.molduraW} ${my} ${mx + p.molduraW} ${my + rr}` +
    ` L ${mx + p.molduraW} ${my + p.molduraH - rr} Q ${mx + p.molduraW} ${my + p.molduraH} ${mx + p.molduraW - rr} ${my + p.molduraH}` +
    ` L ${mx + rr} ${my + p.molduraH} Q ${mx} ${my + p.molduraH} ${mx} ${my + p.molduraH - rr}` +
    ` L ${mx} ${my + rr} Q ${mx} ${my} ${mx + rr} ${my} Z`;

  const B_IN = 15, B_ARM = 27;
  const cantos: [number, number, number, number][] = [
    [mx + B_IN, my + B_IN, 1, 1],
    [mx + p.molduraW - B_IN, my + B_IN, -1, 1],
    [mx + p.molduraW - B_IN, my + p.molduraH - B_IN, -1, -1],
    [mx + B_IN, my + p.molduraH - B_IN, 1, -1],
  ];

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <ScrimBox x={CAMA.x} y={CAMA.y} w={CAMA.w} h={CAMA.h}
        fadeL={Q.L} fadeR={Q.R} fadeT={Q.T} fadeB={Q.B}
        op={p.scrim * entrada} />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <filter id="apblur" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={`${blurCorpo} 0`} />
          </filter>
          <clipPath id="apcav">
            <path d={D_AGENTE} />
          </clipPath>
          <radialGradient id="apnuc">
            <stop offset="0%" stopColor={p.corMaquina} stopOpacity={0.55} />
            <stop offset="100%" stopColor={p.corMaquina} stopOpacity={0} />
          </radialGradient>
        </defs>

        <g transform={`translate(${dx} 0)`} opacity={corpoOp}
          filter={blurCorpo > 0.5 ? "url(#apblur)" : undefined}>

          <g transform={`translate(${bx} ${by}) scale(${escalaCorpo}) translate(${-bx} ${-by})`}>
            <circle cx={bx} cy={by} r={p.anelR} pathLength={1} fill="none"
              stroke={KIN.bg} strokeOpacity={0.5} strokeWidth={9} strokeLinecap="round"
              strokeDasharray="1 1" strokeDashoffset={1 - volta} />
            <circle cx={bx} cy={by} r={p.anelR} pathLength={1} fill="none"
              stroke={p.corMaquina} strokeOpacity={0.26 + 0.24 * travado} strokeWidth={7}
              strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - volta} />
            <circle cx={bx} cy={by} r={p.anelR} pathLength={1} fill="none"
              stroke={p.corMaquina} strokeOpacity={0.95} strokeWidth={2.6 + 1.2 * travado}
              strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - volta} />
            {travado < 1 && (
              <g opacity={1 - travado}>
                <circle cx={cabecaX} cy={cabecaY} r={13} fill={p.corIa} fillOpacity={0.18} />
                <circle cx={cabecaX} cy={cabecaY} r={5.2} fill={p.corIa} />
              </g>
            )}
          </g>

          <g transform={`translate(${bx} ${by}) rotate(${p.giro}) scale(${escalaCorpo}) translate(${-A.cx} ${-A.cy})`}>
            <path d={D_AGENTE} fill={KIN.bg} fillOpacity={0.82} />

            <g clipPath="url(#apcav)">
              {Array.from({ length: p.linhasEscrita }, (_, i) => {
                const y = A.cy + 43 - i * 12;
                const meia = Math.sqrt(Math.max(0, A.r * A.r - (y - A.cy) * (y - A.cy))) - 9;
                if (meia <= 6) return null;
                const deriva = 2.2 * Math.sin(frame * 0.05 + i);
                const x0 = A.cx - meia + rnd(i, 1) * 9 + deriva;
                const larg = (2 * meia - 10) * (0.42 + 0.55 * rnd(i, 2));
                const corte = rnd(i, 3) > 0.55 ? larg * (0.5 + 0.2 * rnd(i, 4)) : larg;
                return (
                  <g key={i}>
                    <line x1={x0} y1={y} x2={x0 + corte} y2={y} stroke={p.corMaquina}
                      strokeOpacity={0.95} strokeWidth={4.4} strokeLinecap="round" />
                    {corte < larg && (
                      <line x1={x0 + corte + 12} y1={y} x2={x0 + larg} y2={y}
                        stroke={p.corMaquina} strokeOpacity={0.72} strokeWidth={4.4} strokeLinecap="round" />
                    )}
                  </g>
                );
              })}
              <circle cx={A.cx} cy={A.cy} r={A.r} fill="url(#apnuc)" />
            </g>

            <path d={D_AGENTE} fill="none" stroke={KIN.bg} strokeOpacity={0.55} strokeWidth={12}
              strokeLinecap="round" strokeLinejoin="round" />
            <path d={D_AGENTE} fill="none" stroke={p.corMaquina} strokeOpacity={0.24} strokeWidth={11}
              strokeLinecap="round" strokeLinejoin="round" />
            <path d={D_AGENTE} fill="none" stroke={p.corMaquina} strokeOpacity={1} strokeWidth={4.4}
              strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>

        {desenha > 0.001 && (
          <g transform={`translate(${shakeX} ${shakeY})`}>
            <g transform={`translate(${mcx} ${mcy}) scale(${escalaMold}) translate(${-mcx} ${-mcy})`}>
              <path d={D_MOLD} fill={KIN.bg} fillOpacity={0.94 * desenha} />
              <path d={D_MOLD} pathLength={1} fill="none" stroke={KIN.bg} strokeOpacity={0.55}
                strokeWidth={12} strokeLinecap="round"
                strokeDasharray="1 1" strokeDashoffset={1 - desenha} />
              <path d={D_MOLD} pathLength={1} fill="none" stroke={p.corMaquina} strokeOpacity={0.24}
                strokeWidth={11} strokeLinecap="round"
                strokeDasharray="1 1" strokeDashoffset={1 - desenha} />
              <path d={D_MOLD} pathLength={1} fill="none" stroke={p.corMaquina} strokeOpacity={1}
                strokeWidth={4.4} strokeLinecap="round" strokeLinejoin="round"
                strokeDasharray="1 1" strokeDashoffset={1 - desenha} />
              {cantos.map(([cx, cy, sx, sy], i) => {
                const on = interpolate(frame,
                  [p.fMoldura + 4 + i * 3, p.fMoldura + 4 + i * 3 + 5], [0, 1],
                  { ...clamp, easing: SNAP });
                if (on <= 0.01) return null;
                return (
                  <g key={i} opacity={on}>
                    <path d={`M ${cx! + sx! * B_ARM * on} ${cy} L ${cx} ${cy} L ${cx} ${cy! + sy! * B_ARM * on}`}
                      fill="none" stroke={KIN.bg} strokeOpacity={0.5} strokeWidth={9} strokeLinecap="round" />
                    <path d={`M ${cx! + sx! * B_ARM * on} ${cy} L ${cx} ${cy} L ${cx} ${cy! + sy! * B_ARM * on}`}
                      fill="none" stroke={p.corMaquina} strokeOpacity={0.95} strokeWidth={3.4}
                      strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                );
              })}
            </g>
          </g>
        )}
      </svg>

      <div style={{ position: "absolute", left: bx + dx, top: by, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.fAssenta}
          colors={[p.corMaquina, p.corIa]} count={6} spread={34} />
      </div>

      <FlashLocal x={mcx} y={mcy} r={100} opacity={flash * 0.65} color={p.corMaquina} />
    </AbsoluteFill>
  );
};

export const agentePronoDefaults: Props = agentePronoSchema.parse({});

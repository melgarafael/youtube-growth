import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, useImpact, Vignette } from "./fx";
import { Bancada, Chassi, GEO, useTrilho } from "./chassiEnxame";

export const atravessaEPagaSchema = z.object({
  durF: z.number().default(69),

  impactFrame: z.number().default(40),

  escala: z.number().default(0.815),

  fVoce: z.number().default(5),

  fParte: z.number().default(20),
  fPousa: z.number().default(30),

  fCliente: z.number().default(31),
  cercaX: z.number().default(900),
  chaoY: z.number().default(620),
  bancadaX: z.number().default(470),
  pedestalX: z.number().default(1250),
  clienteX: z.number().default(1700),
  clienteY: z.number().default(720),
  corCorpo: z.string().default(KIN.gold),
  corPulso: z.string().default(KIN.cyan),
  corDinheiro: z.string().default(KIN.green),
  corCerca: z.string().default("#4A5766"),
  rotulos: z.array(z.string()).default([]),
});
type Props = z.infer<typeof atravessaEPagaSchema>;

const bez = (a: [number, number], c: [number, number], b: [number, number], t: number) => {
  const u = 1 - t;
  return {
    x: u * u * a[0] + 2 * u * t * c[0] + t * t * b[0],
    y: u * u * a[1] + 2 * u * t * c[1] + t * t * b[1],
  };
};
const dBez = (a: [number, number], c: [number, number], b: [number, number]) =>
  `M ${a[0]} ${a[1]} Q ${c[0]} ${c[1]} ${b[0]} ${b[1]}`;

const Pedestal: React.FC<{
  x: number; y: number; w: number; h: number; cor: string; aceso: number; escala?: number;
}> = ({ x, y, w, h, cor, aceso, escala = 1 }) => {
  const c = aceso > 0.02 ? cor : "#5A6470";
  const d = `M ${x - w / 2} ${y} L ${x + w / 2} ${y} L ${x + w / 2 - 16} ${y + h} L ${x - w / 2 + 16} ${y + h} Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${escala}) translate(${-x} ${-y})`}>
      <path d={d} fill={c} fillOpacity={0.04 + aceso * 0.05} stroke={c}
        strokeOpacity={0.2 + aceso * 0.2} strokeWidth={3} strokeLinejoin="round" />
      <line x1={x - w / 2 - 6} y1={y} x2={x + w / 2 + 6} y2={y} stroke={c}
        strokeOpacity={0.16 + aceso * 0.3} strokeWidth={16} strokeLinecap="round" />
      <line x1={x - w / 2 - 6} y1={y} x2={x + w / 2 + 6} y2={y} stroke={c}
        strokeOpacity={0.45 + aceso * 0.55} strokeWidth={4.5} strokeLinecap="round" />
      <line x1={x - w / 4} y1={y - 9} x2={x + w / 4} y2={y - 9} stroke={cor}
        strokeOpacity={0.85 * aceso} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};

const Copia: React.FC<{
  x: number; y: number; esc: number; cor: string; borrado?: boolean; id: string;
}> = ({ x, y, esc, cor, borrado = false, id }) => (
  <g filter={borrado ? "url(#mbA)" : undefined}>
    <Chassi
      posicao={{ x: x - (GEO.w * esc) / 2, y: y - (GEO.h * esc) / 2 }}
      escala={esc} cor={cor} aceso={0.9} baiasAcesas={3} saidaAberta={1} sw={3.4} glowId={id}
    />
  </g>
);

export const MotionAtravessaEPaga: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: 4.2, pulse: 0.15,
  });

  const E = p.escala;
  const larg = GEO.w * E;
  const alt = GEO.h * E;

  const { pulsos } = useTrilho({ n: 4, vel: () => 0.011, fase0: 0.15 });

  const acende = interpolate(frame, [p.fVoce - 5, p.fVoce], [0, 1], { ...clamp, easing: OUT });
  const grampo = interpolate(frame, [p.fParte - 6, p.fParte], [0, 1], { ...clamp, easing: SNAP });

  const viagem = interpolate(frame, [p.fParte, p.fPousa], [0, 1], { ...clamp, easing: SNAP });
  const nasceCli = interpolate(frame, [p.fCliente - 6, p.fCliente], [0, 1], { ...clamp, easing: SNAP });

  const cxViagem = p.bancadaX + (p.pedestalX - p.bancadaX) * viagem;
  const cyViagem = (p.chaoY - alt / 2) - 74 * Math.sin(Math.PI * Math.min(1, viagem));

  const vAnt = interpolate(frame - 1, [p.fParte, p.fPousa], [0, 1], { ...clamp, easing: SNAP });
  const blur = Math.min(14, Math.abs(viagem - vAnt) * (p.pedestalX - p.bancadaX) * 0.34);

  const A: [number, number] = [p.pedestalX, p.chaoY - alt / 2];
  const B: [number, number] = [p.clienteX, p.clienteY - 60];
  const cEntrega: [number, number] = [(A[0] + B[0]) / 2, Math.min(A[1], B[1]) - 196];
  const cPaga: [number, number] = [(A[0] + B[0]) / 2, Math.max(A[1], B[1]) + 216];

  const I = p.impactFrame;
  const entregas = [
    [I - 9, I],
    [I + 10, I + 19],
    [I + 24, I + 33],
  ];
  const pagamentos = [
    [I, I + 10],
    [I + 19, I + 29],
    [I + 33, I + 43],
  ];

  const pago = pagamentos
    .map(([f0, f1]) => (frame >= f1! ? spring({
      frame: frame - f1!, fps, config: { damping: 11, mass: 0.5, stiffness: 190 },
    }) : 0))
    .reduce((s, v) => s + interpolate(v, [0, 0.5, 1], [0, 1, 0], clamp), 0);

  const svg = `translate(${shakeX} ${shakeY})`;

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.gold} />
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="mbA" x="-60%" y="-30%" width="220%" height="160%">
            <feGaussianBlur stdDeviation={`${blur} 0`} />
          </filter>
        </defs>

        <g transform={svg}>
          <g>
            <line x1={p.cercaX} y1={196} x2={p.cercaX} y2={952} stroke={p.corCerca}
              strokeOpacity={0.95} strokeWidth={3.4} />
            {Array.from({ length: 15 }, (_, i) => 206 + i * 52).map((y) => (
              <line key={y} x1={p.cercaX - 13} y1={y} x2={p.cercaX + 13} y2={y}
                stroke={p.corCerca} strokeOpacity={0.62} strokeWidth={2.8} strokeLinecap="round" />
            ))}
          </g>

          <g opacity={nasceCli}>
            <path d={dBez(A, cEntrega, B)} fill="none" stroke={p.corCorpo} strokeOpacity={0.5}
              strokeWidth={3} strokeDasharray="12 13"
              strokeDashoffset={-((frame * 1.6) % 25)} />
            <path d={dBez(B, cPaga, A)} fill="none" stroke={p.corDinheiro} strokeOpacity={0.5}
              strokeWidth={3} strokeDasharray="12 13"
              strokeDashoffset={(frame * 1.6) % 25} />
          </g>

          {viagem > 0.02 && (
            <line x1={p.bancadaX + larg / 2} y1={p.chaoY - alt / 2} x2={cxViagem - larg / 2}
              y2={p.chaoY - alt / 2} stroke={p.corCorpo} strokeOpacity={0.22} strokeWidth={2.4}
              strokeDasharray="8 12" />
          )}

          <Bancada posicao={{ x: p.bancadaX, y: p.chaoY }} escala={E} largura={GEO.w * 1.3}
            cor={p.corCorpo} brilho={0.72} sw={3.6} />
          <Chassi
            posicao={{ x: p.bancadaX - larg / 2, y: p.chaoY - alt }}
            escala={E} cor={p.corCorpo} aceso={0.82} baiasAcesas={3} saidaAberta={1}
            pulsos={pulsos} sw={3.9} glowId="b004a"
          />

          {grampo < 1 && [-1, 1].map((s) => {
            const xb = p.bancadaX + s * (larg / 2);
            const yT = p.chaoY - alt * 0.74;
            const yB = p.chaoY - alt * 0.26;
            return (
              <g key={s} opacity={1 - grampo}
                transform={`translate(${s * grampo * 78} ${grampo * 30}) rotate(${s * grampo * 40} ${xb} ${(yT + yB) / 2})`}>
                <path d={`M ${xb - s * 24} ${yT} L ${xb + s * 30} ${yT} L ${xb + s * 30} ${yB} L ${xb - s * 24} ${yB}`}
                  fill="none" stroke={KIN.red} strokeOpacity={0.92} strokeWidth={6}
                  strokeLinecap="round" strokeLinejoin="round" />
                <circle cx={xb + s * 30} cy={(yT + yB) / 2} r={7} fill={KIN.red} fillOpacity={0.9} />
              </g>
            );
          })}

          <Pedestal x={p.pedestalX} y={p.chaoY} w={508} h={86} cor={p.corDinheiro}
            aceso={acende} escala={1 + Math.min(0.09, pago * 0.09)} />

          {nasceCli > 0.01 && (
            <g opacity={nasceCli}>
              <Pedestal x={p.clienteX} y={p.clienteY} w={262} h={62} cor={p.corCorpo}
                aceso={nasceCli} escala={interpolate(nasceCli, [0, 1], [0.55, 1], clamp)} />
            </g>
          )}

          {viagem > 0.001 && (
            <g transform={`translate(${cxViagem} ${cyViagem}) scale(${1 + pulse * 0.35 + Math.min(0.1, pago * 0.1)}) translate(${-cxViagem} ${-cyViagem})`}>
              <Copia x={cxViagem} y={cyViagem} esc={E} cor={p.corCorpo}
                borrado={blur > 0.4} id="b004b" />
            </g>
          )}

          {entregas.map(([f0, f1], i) => {
            if (frame < f0! || frame > f1!) return null;
            const t = interpolate(frame, [f0!, f1!], [0, 1], clamp);
            const q = bez(A, cEntrega, B, t);
            return (
              <g key={`e${i}`} opacity={interpolate(t, [0, 0.12], [0, 1], clamp)}>
                <Copia x={q.x} y={q.y} esc={E * 0.4} cor={p.corCorpo} id={`b004e${i}`} />
              </g>
            );
          })}

          {frame >= I && (
            <g transform={`translate(${B[0]} ${B[1]}) scale(${1 + pulse * 0.5}) translate(${-B[0]} ${-B[1]})`}>
              <Copia x={B[0]} y={B[1]} esc={E * 0.4} cor={p.corCorpo} id="b004r" />
            </g>
          )}

          {pagamentos.map(([f0, f1], i) => {
            if (frame < f0! || frame > f1!) return null;
            const t = interpolate(frame, [f0!, f1!], [0, 1], clamp);
            const q = bez(B, cPaga, A, t);
            const r = bez(B, cPaga, A, Math.max(0, t - 0.1));
            return (
              <g key={`p${i}`} opacity={interpolate(t, [0, 0.06], [0.4, 1], clamp)}>
                <line x1={r.x} y1={r.y} x2={q.x} y2={q.y} stroke={p.corDinheiro}
                  strokeOpacity={0.45} strokeWidth={17} strokeLinecap="round" />
                <circle cx={q.x} cy={q.y} r={30} fill={p.corDinheiro} fillOpacity={0.16} />
                <circle cx={q.x} cy={q.y} r={13} fill={p.corDinheiro} />
                <circle cx={q.x} cy={q.y} r={22} fill="none" stroke={p.corDinheiro}
                  strokeOpacity={0.8} strokeWidth={3} />
              </g>
            );
          })}

        </g>
      </svg>

      <div style={{ position: "absolute", left: B[0], top: B[1], width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
          colors={[p.corDinheiro, p.corCorpo]} count={16} spread={190} />
      </div>
      <Flash opacity={flash * 0.66} color={p.corDinheiro}
        at={`${((B[0] / 1920) * 100).toFixed(1)}% ${((B[1] / 1080) * 100).toFixed(1)}%`} />
    </AbsoluteFill>
  );
};

export const atravessaEPagaDefaults: Props = atravessaEPagaSchema.parse({});

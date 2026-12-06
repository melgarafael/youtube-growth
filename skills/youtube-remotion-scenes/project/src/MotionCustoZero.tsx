import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Pilula, SANS, VIDRO, Vidro } from "./vidro";

export const custoZeroSchema = z.object({ durF: z.number() });
export type CustoZeroProps = z.infer<typeof custoZeroSchema>;
export const custoZeroDefaults: CustoZeroProps = { durF: 148 };

const FTODAS = 12, FGRAT = 29, FCUSTO = 66, FVPS = 91, FPLANO = 117;

const MW = 170, MH = 210, GAP = 30, MX0 = 275, MY = 84;
const mx = (i: number) => MX0 + i * (MW + GAP);
const FILA = 7 * MW + 6 * GAP;
const CH_Y = MY + MH + 26;
const CW = 600, CHT = 420, CY = 548, CX = [300, 1020];
const vis = (f: number, at: number, d = 8) => interpolate(f - at, [0, d], [0, 1], clamp);

const Chip: React.FC<{ cor: string; cheio: number }> = ({ cor, cheio }) => (
  <g stroke={cor} strokeWidth={5}>
    <rect x={-38} y={-38} width={76} height={76} rx={14} />
    <rect x={-14} y={-14} width={28} height={28} rx={5} fill={cor} fillOpacity={0.25 + 0.6 * cheio} />
    {[-20, 0, 20].map((d) => (
      <path key={d} d={`M ${d} -38 V -54 M ${d} 38 V 54 M -38 ${d} H -54 M 38 ${d} H 54`} />
    ))}
  </g>
);

const Modulo: React.FC<{ x: number; y: number; w: number; h: number; aceso: number; op: number; led: number; transform?: string }> = ({
  x, y, w, h, aceso, op, led, transform,
}) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform }}>
    <Vidro raio={22} densidade={0.8} style={{ opacity: op, height: h }}>
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
        <g transform={`translate(${w / 2} ${h * 0.42})`}>
          <Chip cor={interpolateColors(aceso, [0, 1], [VIDRO.tinta, VIDRO.acento])} cheio={aceso} />
        </g>
        <path d={`M 28 ${h - 34} H ${w - 64}`} stroke={VIDRO.apagado} strokeWidth={5} opacity={0.45} />
        <circle cx={w - 34} cy={h - 34} r={7} fill={VIDRO.acento} opacity={0.25 + 0.75 * led} />
      </svg>
    </Vidro>
    <div style={{ position: "absolute", inset: 0, borderRadius: 22, pointerEvents: "none", opacity: op * aceso,
      boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 34px ${VIDRO.acento}66` }} />
  </div>
);

const Conta: React.FC<{ f: number; x: number; entra: number; acende: number; rotulo: string; fRotulo: number; children: (cor: string) => React.ReactNode }> = ({
  f, x, entra, acende, rotulo, fRotulo, children,
}) => {
  const d = deslize(f, { entra, de: "baixo", dist: 120 });
  const cor = interpolateColors(acende, [0, 1], [VIDRO.apagado, VIDRO.acento]);
  const pulso = 0.5 + 0.5 * Math.sin(f / 7);
  const r = deslize(f, { entra: fRotulo, dur: 15, de: "baixo", dist: 30 });
  return (
    <div style={{ position: "absolute", left: x, top: CY, width: CW, height: CHT, transform: d.transform }}>
      <Vidro raio={34} densidade={0.74} brilho={interpolate(f - entra, [0, 28], [0.1, 1], { ...clamp, easing: DESLIZE })}
             style={{ opacity: Number(d.opacity) * (0.6 + 0.4 * acende), height: CHT }}>
        <svg viewBox={`0 0 ${CW} ${CHT}`} width={CW} height={CHT} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
          <g transform="translate(205 150)">{children(cor)}</g>
          <g transform="translate(400 50)" stroke={cor} strokeWidth={5}>
            <path d="M 0 0 H 130 V 196 l -16.25 -14 l -16.25 14 l -16.25 -14 l -16.25 14 l -16.25 -14 l -16.25 14 l -16.25 -14 l -16.25 14 Z"
                  fill={cor} fillOpacity={0.06 + 0.1 * acende} />
            <circle cx={65} cy={62} r={34} fill={cor} fillOpacity={acende * (0.12 + 0.14 * pulso)} />
            <text x={65} y={79} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={46} fill={cor} stroke="none">$</text>
            <path d="M 24 124 H 106 M 24 150 H 80" opacity={0.7} />
          </g>
        </svg>
      </Vidro>
      <div style={{ position: "absolute", inset: 0, borderRadius: 34, pointerEvents: "none", opacity: Number(d.opacity) * acende,
        boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${50 + 26 * pulso}px ${VIDRO.acento}66` }} />
      <div style={{ position: "absolute", left: 0, width: CW, top: 292, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 66,
        lineHeight: 1.2, letterSpacing: -1, whiteSpace: "nowrap", color: VIDRO.acento, textShadow: `0 0 22px ${VIDRO.acento}66, 0 4px 18px #000C`, ...r }}>
        {rotulo}
      </div>
    </div>
  );
};

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();
  const custo = interpolate(f, [FCUSTO - 4, FCUSTO + 12], [0, 1], { ...clamp, easing: PASSEIO });
  const chave = interpolate(f, [FGRAT - 6, FGRAT + 10], [0, 1], { ...clamp, easing: PASSEIO });
  const aVps = interpolate(f, [FVPS - 4, FVPS + 10], [0, 1], { ...clamp, easing: PASSEIO });
  const aPlano = interpolate(f, [FPLANO - 4, FPLANO + 10], [0, 1], { ...clamp, easing: PASSEIO });
  const meio = MX0 + FILA / 2;

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="custozero" />

      {Array.from({ length: 7 }, (_, i) => {
        const d = deslize(f, { entra: -26 + i * 3, dur: 16, de: "esq", dist: 120 });
        const onda = vis(f, FTODAS - 4 + i * 2, 4) * (1 - vis(f, FTODAS + 6 + i * 2, 10));
        return (
          <Modulo key={i} x={mx(i)} y={MY} w={MW} h={MH} transform={d.transform} aceso={onda}
                  op={Number(d.opacity) * (1 - 0.45 * custo)} led={Math.max(onda, 0.5 + 0.5 * Math.sin(f / 5 + i * 1.7))} />
        );
      })}

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round"
           style={{ position: "absolute", inset: 0, opacity: 1 - 0.45 * custo }}>
        <path d={`M ${meio} ${CH_Y + 26} V ${CH_Y + 14} M ${meio - (FILA / 2) * chave} ${CH_Y - 12} v 12 a 14 14 0 0 0 14 14 H ${meio + (FILA / 2) * chave - 14} a 14 14 0 0 0 14 -14 v -12`}
              stroke={VIDRO.acento} strokeWidth={3} opacity={chave} />
      </svg>
      <div style={{ position: "absolute", left: meio - 300, width: 600, top: CH_Y + 34, textAlign: "center",
        ...deslize(f, { entra: FGRAT - 4, de: "cima", dist: 40 }) }}>
        <Pilula corpo={48} style={{ opacity: 1 - 0.45 * custo }}>gratuitas</Pilula>
      </div>

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" style={{ position: "absolute", inset: 0 }}>
        {CX.map((x, k) => (
          <rect key={k} x={x} y={CY} width={CW} height={CHT} rx={34} stroke={VIDRO.apagado} strokeWidth={3} strokeDasharray="10 12"
                strokeDashoffset={-f * 0.6} opacity={(0.2 + 0.2 * vis(f, k * 4, 14)) * (1 - vis(f, FCUSTO + k * 4, 8))} />
        ))}
      </svg>

      <Conta f={f} x={CX[0]} entra={FCUSTO - 4} acende={aVps} rotulo="VPS" fRotulo={FVPS - 4}>
        {(cor) => (
          <g stroke={cor} strokeWidth={5}>
            <rect x={-150} y={-78} width={300} height={156} rx={20} fill={cor} fillOpacity={0.06} />
            {Array.from({ length: 7 }, (_, i) => <rect key={i} x={-128 + i * 37.5} y={-54} width={28} height={58} rx={6} />)}
            <path d="M -128 26 H 128" strokeWidth={3} />
            {[0, 1, 2].map((k) => <circle key={k} cx={-118 + k * 22} cy={52} r={6} fill={cor} stroke="none" opacity={0.4 + 0.6 * Math.max(0, Math.sin(f / 5 + k * 2.1))} />)}
            <path d="M -30 52 H 128" strokeWidth={3} strokeDasharray="2 10" />
          </g>
        )}
      </Conta>
      <Conta f={f} x={CX[1]} entra={FCUSTO} acende={aPlano} rotulo="plano de IA" fRotulo={FPLANO - 4}>
        {(cor) => <g transform="scale(1.7)"><Chip cor={cor} cheio={aPlano} /></g>}
      </Conta>
    </AbsoluteFill>
  );
};

export const MotionCustoZero: React.FC<CustoZeroProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);

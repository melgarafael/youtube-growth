import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Pilula, Rotulo, VIDRO, Vidro, comAlfa } from "./vidro";

export const janelaDoLancamentoSchema = z.object({
  durF: z.number(),
  fVoce: z.number(),
  fSorte: z.number(),
  fVideo: z.number(),
  fLancou: z.number(),
  fSemana: z.number(),
  fMes: z.number(),
  fLancou2: z.number(),
  fPorque: z.number(),
  fAnotar: z.number(),
  fDeixar: z.number(),
  fMuita: z.number(),
  fBem: z.number(),
  rotulos: z.array(z.string()),
});
export type JanelaDoLancamentoProps = z.infer<typeof janelaDoLancamentoSchema>;

export const janelaDoLancamentoDefaults: JanelaDoLancamentoProps = {
  durF: 393,
  fVoce: 23,
  fSorte: 62,
  fVideo: 100,
  fLancou: 130,
  fSemana: 190,
  fMes: 213,
  fLancou2: 242,
  fPorque: 254,
  fAnotar: 303,
  fDeixar: 331,
  fMuita: 349,
  fBem: 377,
  rotulos: ["LANÇOU", "1 SEMANA", "1 MÊS"],
};

const TY = 830;
const WY = 480;
const WH = 40;
const X0 = 110;
const X1 = 1810;
const DX = [380, 900, 1380];
const GAP0 = 230;
const GAPF = [230, 124, 54];
const FORA = 660;
const DENTRO = 300;

const Figura: React.FC<{
  x: number; y: number; s?: number; sx?: number; o?: number; aceso?: number; cor?: string;
}> = ({ x, y, s = 1, sx = 1, o = 1, aceso = 0, cor = VIDRO.tinta }) => {
  const c = interpolateColors(aceso, [0, 1], [cor, VIDRO.acento]);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * sx} ${s})`} opacity={o}
       style={aceso > 0 ? { filter: `drop-shadow(0 0 ${16 * aceso}px ${VIDRO.acento})` } : undefined}>
      <circle cx={0} cy={-34} r={13} fill={c} fillOpacity={0.1 + 0.25 * aceso} stroke={c} strokeWidth={3} />
      <path d="M -22 22 q 0 -38 22 -38 q 22 0 22 38" fill={c} fillOpacity={0.06 + 0.2 * aceso} stroke={c}
            strokeWidth={3} strokeLinecap="round" />
    </g>
  );
};

const Seta: React.FC<{ x: number; y: number; f: number; i: number; o: number }> = ({ x, y, f, i, o }) => (
  <path d={`M ${x - 14} ${y - 4 * Math.sin(f * 0.25 + i)} l 14 -18 l 14 18`} fill="none" stroke={VIDRO.acento}
        strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
);

const EXTRAS = [
  { d: 0, x: 240, df: 0 }, { d: 0, x: 530, df: 4 }, { d: 1, x: 770, df: 8 }, { d: 1, x: 1040, df: 12 },
  { d: 0, x: 660, df: 16 }, { d: 1, x: 1180, df: 20 },
];
const ATRASADOS = [1490, 1560, 1630, 1700, 1770];

const Conteudo: React.FC<JanelaDoLancamentoProps> = (p) => {
  const f = useCurrentFrame();

  const cur = interpolate(
    f,
    [p.fLancou, p.fLancou + 22, p.fSemana, p.fSemana + 10, p.fMes + 4, p.durF],
    [DX[0], DX[0], DX[1], DX[1], DX[2], X1 - 20],
    { ...clamp, easing: PASSEIO },
  );

  const gap = [
    GAP0,
    interpolate(f, [p.fLancou + 22, p.fSemana], [GAP0, GAPF[1]], { ...clamp, easing: PASSEIO }),
    interpolate(f, [p.fLancou + 22, p.fMes + 4], [GAP0, GAPF[2]], { ...clamp, easing: PASSEIO }),
  ];

  const aceso = [p.fSorte, p.fSemana - 6, p.fMes].map((b, k) =>
    interpolate(f, [b, b + 10], [k === 0 ? 0.45 : 0, 1], clamp));
  const eixoIn = interpolate(f, [0, 44], [0.5, 1], { ...clamp, easing: PASSEIO });
  const segs: [number, number][] = [
    [X0, DX[0] - gap[0] / 2],
    [DX[0] + gap[0] / 2, DX[1] - gap[1] / 2],
    [DX[1] + gap[1] / 2, DX[2] - gap[2] / 2],
    [DX[2] + gap[2] / 2, X1],
  ];
  const bem = interpolate(f, [p.fBem, p.fBem + 12], [0, 1], { ...clamp, easing: DESLIZE });
  const sobe = -70 * bem;
  const quente = interpolate(f, [p.fDeixar, p.fDeixar + 10], [0, 1], clamp);
  const brilhoDentro = 0.6 + 0.15 * quente + 0.25 * bem;
  const lancou = interpolate(f, [p.fLancou, p.fLancou + 10], [0, 1], clamp);
  const lanc2 = interpolate(f, [p.fLancou2, p.fLancou2 + 6, p.fLancou2 + 18], [0, 1, 0], clamp);

  const atravessa = (b: number, dur: number) =>
    interpolate(f, [b, b + dur], [0, 1], { ...clamp, easing: PASSEIO });
  const entrantes = [
    { b: p.fLancou + 2, dur: 18, x: DX[0], aperto: 1 },
    { b: p.fSemana + 4, dur: 18, x: DX[1], aperto: 0.78 },
    { b: p.fMes + 9, dur: 26, x: DX[2], aperto: 0.42 },
  ];

  const bate = f < p.fAnotar + 8
    ? interpolate(f, [p.fAnotar, p.fAnotar + 8], [0, 1], { ...clamp, easing: PASSEIO })
    : interpolate(f, [p.fAnotar + 8, p.fAnotar + 26], [1, 0.3], { ...clamp, easing: DESLIZE });
  const fecha = interpolate(f, [p.fAnotar + 6, p.fAnotar + 16], [0, 1], clamp);

  const recua = interpolate(f, [p.fMuita, p.fMuita + 12], [1, 0.6], clamp);

  return (
    <AbsoluteFill>
      <Fundo frame={f} />

      {segs.map(([a, b], i) => (
        <div key={i} style={{ position: "absolute", left: a, top: WY - WH, width: Math.max(0, b - a), height: WH * 2 }}>
          <Vidro raio={14}
                 brilho={i === 3
                   ? interpolate(f - p.fAnotar, [6, 28], [0, 1], clamp)
                   : interpolate(f, [2 + i * 4, 34 + i * 4], [0.2, 1], { ...clamp, easing: DESLIZE })}
                 style={{ height: WH * 2, ...(i === 3 && fecha > 0 ? {
                   boxShadow: `0 0 ${50 * fecha}px rgba(255,90,77,${0.4 * fecha * recua}), inset 0 0 0 2.5px rgba(255,90,77,${fecha * recua}), inset 0 1.5px 0 rgba(255,255,255,0.3)`,
                 } : {}) }} />
        </div>
      ))}

      <svg viewBox="0 0 1920 1080" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="janLuz" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={VIDRO.acento} stopOpacity={0.34} />
            <stop offset="1" stopColor={VIDRO.acento} stopOpacity={0} />
          </linearGradient>
        </defs>

        <line x1={X0} y1={TY} x2={X0 + (X1 - X0) * eixoIn} y2={TY} stroke={VIDRO.apagado} strokeWidth={3}
              strokeLinecap="round" opacity={0.7} />
        {Array.from({ length: 34 }, (_, i) => {
          const x = X0 + 20 + i * 50;
          return x < X0 + (X1 - X0) * eixoIn ? (
            <line key={i} x1={x} y1={TY - 9} x2={x} y2={TY + 9} stroke={VIDRO.apagado} strokeWidth={2.5}
                  opacity={0.35} />
          ) : null;
        })}
        {f >= p.fLancou ? (
          <line x1={DX[0]} y1={TY} x2={cur} y2={TY} stroke={VIDRO.acento} strokeWidth={4} strokeLinecap="round"
                style={{ filter: `drop-shadow(0 0 8px ${VIDRO.acento})` }} />
        ) : null}
        {[1, 2].map((k) => {
          const b = k === 1 ? p.fSemana : p.fMes;
          const s = interpolate(f, [b, b + 14], [0, 1], { ...clamp, easing: DESLIZE });
          return f >= b ? (
            <g key={k}>
              <line x1={DX[k]} y1={TY - 30 * s} x2={DX[k]} y2={TY + 30 * s} stroke={VIDRO.tinta} strokeWidth={3}
                    strokeLinecap="round" />
              <circle cx={DX[k]} cy={TY} r={10 * s} fill={VIDRO.tinta} />
            </g>
          ) : null;
        })}
        {[0, 1].map((i) => {
          const t = (f * 0.03 + i / 2) % 1;
          return (
            <circle key={i} cx={DX[0]} cy={TY} r={20 + 64 * t} fill="none" stroke={VIDRO.acento} strokeWidth={3}
                    opacity={(1 - t) * (0.5 + 0.4 * lancou)} />
          );
        })}
        {f < p.fVideo + 6 ? (
          <circle cx={DX[0]} cy={TY} r={15 + 2 * Math.sin(f * 0.3)} fill={VIDRO.bg} stroke={VIDRO.acento}
                  strokeWidth={3} />
        ) : null}

        {f >= p.fLancou ? (
          <g>
            <line x1={cur} y1={WY + WH + 14} x2={cur} y2={TY - 50} stroke={VIDRO.tinta} strokeWidth={2.5}
                  strokeDasharray="6 12" opacity={0.5} />
            <path d={`M ${cur - 14} ${TY - 60} L ${cur + 14} ${TY - 60} L ${cur} ${TY - 38} Z`} fill={VIDRO.tinta} />
          </g>
        ) : null}

        {DX.map((x, k) => (
          <g key={k}>
            <path d={`M ${x - gap[k] / 2} ${WY + WH} L ${x + gap[k] / 2} ${WY + WH} L ${x + gap[k] / 2 + 46} ${WY + 260} L ${x - gap[k] / 2 - 46} ${WY + 260} Z`}
                  fill="url(#janLuz)" opacity={aceso[k] * (0.8 + 0.2 * Math.sin(f * 0.14 + k))} />
            {[-1, 1].map((sd) => (
              <line key={sd} x1={x + (sd * gap[k]) / 2} y1={WY - WH - 16} x2={x + (sd * gap[k]) / 2}
                    y2={WY + WH + 16} stroke={interpolateColors(aceso[k], [0, 1], [VIDRO.apagado, VIDRO.acento])}
                    strokeWidth={3} strokeLinecap="round" />
            ))}
          </g>
        ))}

        {entrantes.map((e, k) => {

          const chega = k === 0
            ? interpolate(f, [p.fVoce, p.fVideo - 8], [0, 1], { ...clamp, easing: PASSEIO })
            : interpolate(f, [e.b - 22, e.b - 4], [0, 1], { ...clamp, easing: DESLIZE });
          if (k > 0 && f < e.b - 22) return null;
          const t = atravessa(e.b, e.dur);
          const x0 = k === 0 ? 200 + (e.x - 200) * chega : e.x;
          const y0 = k === 0 ? FORA : FORA + 130 * (1 - chega);
          const y = y0 + (DENTRO - y0) * t + (t >= 1 ? sobe : 0);
          const noMuro = Math.sin(Math.min(1, Math.max(0, (t - 0.25) / 0.5)) * Math.PI);
          const dentro = interpolate(t, [0.6, 1], [0, 1], clamp);
          return (
            <g key={k}>
              <Figura x={x0} y={y} s={1.3} sx={1 - (1 - e.aperto) * noMuro} aceso={dentro * brilhoDentro}
                      o={k === 0 ? 1 : interpolate(chega, [0, 0.35], [0, 1], clamp)} />
              {bem > 0 ? <Seta x={x0} y={y - 92} f={f} i={k} o={bem} /> : null}
            </g>
          );
        })}
        {EXTRAS.map((e, i) => {
          const b = p.fMuita + e.df;
          if (f < b - 10) return null;
          const t = atravessa(b, 13);
          const x = DX[e.d] + (e.x - DX[e.d]) * interpolate(t, [0.55, 1], [0, 1], clamp);
          const y = FORA + (DENTRO + 20 + (i % 2) * 70 - FORA) * t + (t >= 1 ? sobe : 0);
          return (
            <g key={i}>
              <Figura x={x} y={y} s={1.1} aceso={interpolate(t, [0.6, 1], [0, 1], clamp) * brilhoDentro}
                      o={interpolate(f, [b - 10, b - 4], [0, 1], clamp)} />
              {bem > 0 && t >= 1 ? <Seta x={x} y={y - 78} f={f} i={i + 3} o={bem} /> : null}
            </g>
          );
        })}
        {ATRASADOS.map((x, i) => {
          const b = p.fPorque + i * 4;
          if (f < b) return null;
          const t = interpolate(f, [b, b + 26], [0, 1], { ...clamp, easing: DESLIZE });
          const y = FORA + 200 * (1 - t) - 86 * bate;
          return <Figura key={i} x={x} y={y} s={1.05} cor={VIDRO.apagado}
                         o={interpolate(t, [0, 0.35], [0, 0.85], clamp) * recua} />;
        })}
        {fecha > 0
          ? [1520, 1720].map((x) => (
              <g key={x} stroke={VIDRO.perigo} strokeWidth={4} strokeLinecap="round" opacity={fecha * recua}>
                <line x1={x - 13} y1={WY - 13} x2={x + 13} y2={WY + 13} />
                <line x1={x + 13} y1={WY - 13} x2={x - 13} y2={WY + 13} />
              </g>
            ))
          : null}
      </svg>

      <div style={{ position: "absolute", left: DX[0] - 70, top: TY - 46, width: 140,
        transform: `${deslize(f, { entra: p.fVideo, dur: 16, de: "baixo", dist: 40 }).transform} scale(${1 + 0.06 * lanc2})` }}>
        <Vidro raio={18} brilho={interpolate(f - p.fLancou, [0, 22], [0, 1], clamp)}
               style={{ height: 92, opacity: deslize(f, { entra: p.fVideo, dur: 16 }).opacity,
                 boxShadow: `0 0 ${(40 * lancou) + 30 * lanc2}px ${VIDRO.acento}88, inset 0 1.5px 0 rgba(255,255,255,0.42), inset 0 0 0 1.5px ${comAlfa(VIDRO.acento, 0.35 + 0.65 * lancou)}` }}>
          <svg viewBox="-70 -46 140 92" width={140} height={92} style={{ display: "block" }}>
            <path d="M -13 -19 L 21 0 L -13 19 Z" fill={VIDRO.acento} fillOpacity={0.15 + 0.85 * lancou}
                  stroke={VIDRO.acento} strokeWidth={3} strokeLinejoin="round" />
          </svg>
        </Vidro>
      </div>

      {[p.fLancou, p.fSemana, p.fMes].map((b, k) => (
        <div key={k} style={{ position: "absolute", left: DX[k] - 200, top: TY + 66, width: 400, display: "flex",
          justifyContent: "center", ...deslize(f, { entra: b, dur: 15, de: "baixo", dist: 24 }) }}>
          <Rotulo corpo={32} cor={k === 0 ? VIDRO.acento : VIDRO.tinta}>{p.rotulos[k] ?? ""}</Rotulo>
        </div>
      ))}

      <div style={{ position: "absolute", left: 420, top: 34, width: 600, textAlign: "center",
        ...deslize(f, { entra: p.fBem, dur: 14, de: "baixo", dist: 30 }) }}>
        <Pilula corpo={40}>BEM DE VIDA</Pilula>
      </div>
    </AbsoluteFill>
  );
};

export const MotionJanelaDoLancamento: React.FC<JanelaDoLancamentoProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

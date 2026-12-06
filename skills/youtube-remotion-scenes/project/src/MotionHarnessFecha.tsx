import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, Ricochet, SUCK, useImpact } from "./fx";
import { useFade } from "./kitAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const harnessFechaSchema = z.object({
  durF: z.number().default(90),
  impactFrame: z.number().default(67),
  fragmentos: z.number().default(5),
  fFitaCodigo: z.number().default(12),
  fCascaEntra: z.number().default(50),
  costelas: z.number().default(6),

  pulsoAntes: z.number().default(1),

  pulsoDepois: z.number().default(2),
  rotulo: z.string().default("harness"),
  rotuloEntraF: z.number().default(57),
  rotuloPx: z.number().default(48),
  rotuloXY: z.array(z.number()).default([1300, 850]),
  corMiolo: z.string().default(KIN.cyan),
  corCasca: z.string().default(KIN.gold),
  corFita: z.string().default(KIN.grid),
});
type Props = z.infer<typeof harnessFechaSchema>;

const CX = 960, CY = 540;
const NOS: { x: number; y: number; f: number; r: number }[] = [
  { x: 900, y: 340, f: 0, r: 24 }, { x: 1060, y: 322, f: 0, r: 18 },
  { x: 700, y: 452, f: 1, r: 21 }, { x: 640, y: 610, f: 1, r: 16 },
  { x: 1200, y: 420, f: 2, r: 21 }, { x: 1284, y: 570, f: 2, r: 16 },
  { x: 852, y: 640, f: 3, r: 21 }, { x: 722, y: 742, f: 3, r: 16 },
  { x: 1082, y: 690, f: 4, r: 19 }, { x: 960, y: 520, f: 4, r: 35 },
  { x: 1146, y: 748, f: 4, r: 15 },
];
const LIGACOES: [number, number][] = [
  [9, 0], [9, 2], [9, 4], [9, 6], [9, 8],
  [0, 1], [2, 3], [4, 5], [6, 7], [8, 10], [1, 4], [3, 6],
];

const VINDA: [number, number][] = [[0.2, -1], [-1, -0.25], [1, -0.2], [-0.6, 1], [0.85, 0.9]];
const F_SAI = 3;
const F_VOO = 12;
const F_LARGADA = 350;

const FITA = { x1: 300, x2: 1620, y: 920, h: 60 };

const EXT: [number, number][] = [[960, 180], [1250, 232], [1440, 452], [1440, 628], [1250, 848], [960, 900]];
const INT: [number, number][] = [[960, 252], [1214, 297], [1368, 476], [1368, 604], [1214, 783], [960, 828]];

const COSTELA_IDX: [number, number][] = [[1, 1], [-1, -1], [4, 4]];
const espelha = (pt: [number, number], lado: 1 | -1): [number, number] =>
  [CX + lado * (pt[0] - CX), pt[1]];
const poli = (pts: [number, number][], lado: 1 | -1) =>
  pts.map((q) => espelha(q, lado)).map((q, i) => `${i === 0 ? "M" : "L"} ${q[0]} ${q[1]}`).join(" ");

export const MotionHarnessFecha: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useFade(p.durF, 11);
  const F = p.impactFrame;
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, F, { shake: 3.4, pulse: 0.18 });

  const fAntes = Math.min(frame, F);
  const fDepois = Math.max(0, frame - F);
  const fase = ((fAntes * p.pulsoAntes + fDepois * p.pulsoDepois) / fps) * Math.PI * 2;
  const respira = 0.5 + 0.5 * Math.sin(fase);

  const frag = Array.from({ length: p.fragmentos }, (_, k) => {
    const f0 = k * F_SAI;
    const t = interpolate(frame, [f0, f0 + F_VOO], [0, 1], { ...clamp, easing: SUCK });
    const d = VINDA[k % VINDA.length];
    return {
      dx: d[0] * F_LARGADA * (1 - t), dy: d[1] * F_LARGADA * (1 - t),
      s: interpolate(t, [0, 1], [0.62, 1]),

      op: interpolate(frame, [f0 - 4, f0 - 1], [0, 1], clamp),
      t,
    };
  });
  const posNo = (i: number) => {
    const n = NOS[i], f = frag[n.f % frag.length];

    return { x: CX + (n.x - CX) * f.s + f.dx, y: CY + (n.y - CY) * f.s + f.dy, r: n.r, op: f.op, t: f.t };
  };

  const cabeca = interpolate(frame, [p.fFitaCodigo, p.fFitaCodigo + 50], [FITA.x1, FITA.x2], clamp);
  const opFita = interpolate(frame, [p.fFitaCodigo, p.fFitaCodigo + 5], [0, 1], clamp);
  const TIQUES = Array.from({ length: 84 }, (_, i) => {
    const x = FITA.x1 + i * ((FITA.x2 - FITA.x1) / 84);
    const w = 6 + ((i * 37) % 5) * 5;
    const linha = (i * 7) % 3;
    return { x, w, y: FITA.y + 8 + linha * 18 };
  });

  const PACOTES = Array.from({ length: 9 }, (_, i) => {
    const f0 = p.fFitaCodigo + 4 + i * 6;
    const t = interpolate(frame, [f0, f0 + 14], [0, 1], { ...clamp, easing: OUT });
    const alvo = NOS[[2, 3, 6, 9, 0, 7, 9, 2, 6][i]];
    const x0 = FITA.x1 + 40 + i * 70;
    return { t, x: x0 + (alvo.x - x0) * t, y: FITA.y + 20 + (alvo.y - FITA.y - 20) * t,
             op: interpolate(t, [0, 0.1, 0.86, 1], [0, 1, 1, 0], clamp) };
  });
  const ligacaoAcesa = (k: number) =>
    Math.max(0, ...PACOTES.map((pk, i) => (i % LIGACOES.length === k ? interpolate(pk.t, [0.6, 0.85, 1], [0, 1, 0], clamp) : 0)));

  const tc = interpolate(frame, [p.fCascaEntra, F], [0, 1], { ...clamp, easing: SUCK });
  const opCasca = interpolate(frame, [p.fCascaEntra, p.fCascaEntra + 4], [0, 1], clamp);
  const desloc = 470 * (1 - tc);
  const giro = 18 * (1 - tc);

  const meiaCasca = (lado: 1 | -1, key: string) => {
    const costelas = COSTELA_IDX.map(([ie]) => {
      if (ie < 0) return [espelha([1440, 540], lado), espelha([1368, 540], lado)] as const;
      return [espelha(EXT[ie], lado), espelha(INT[ie], lado)] as const;
    });
    const tx = lado === 1 ? 0 : -52;
    return (
      <g key={key}>
        <path d={poli(EXT, lado)} fill="none" stroke={p.corCasca} strokeWidth={8}
              strokeLinejoin="round" strokeLinecap="round" />
        <path d={poli(INT, lado)} fill="none" stroke={p.corCasca} strokeWidth={4.5}
              strokeLinejoin="round" strokeLinecap="round" opacity={0.72} />
        {costelas.map(([a, b], j) => {
          const i = lado === 1 ? j : j + 3;
          const f0 = F + i * 2;
          const acende = interpolate(frame, [f0, f0 + 2, f0 + 8], [0, 1, 0], clamp);
          return (
            <g key={j}>
              <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={p.corCasca} strokeWidth={9} strokeLinecap="round" />
              {acende > 0.01 && (
                <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={p.corMiolo} strokeWidth={15}
                      strokeLinecap="round" opacity={acende} />
              )}
            </g>
          );
        })}
        {[180, 900].map((y) => (
          <rect key={y} x={CX + tx} y={y - 17} width={52} height={34} rx={4}
                fill={KIN.bg} stroke={p.corCasca} strokeWidth={4} />
        ))}
      </g>
    );
  };

  const rotIn = spring({ frame: frame - p.rotuloEntraF, fps, config: { damping: 15, mass: 0.5, stiffness: 180 } });
  const rx = p.rotuloXY[0] ?? 1300, ry = p.rotuloXY[1] ?? 850;
  const ancoraCasca = { x: EXT[4][0], y: EXT[4][1] };

  return (
    <AbsoluteFill style={{ background: KIN.bg, fontFamily: SANS }}>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080">
        <defs>
          <clipPath id="hf-fita">
            <rect x={FITA.x1} y={FITA.y} width={FITA.x2 - FITA.x1} height={FITA.h} />
          </clipPath>
        </defs>
        <g opacity={fade} transform={`translate(${shakeX} ${shakeY})`}>
          {opFita > 0.01 && (
            <g opacity={opFita} clipPath="url(#hf-fita)">
              {TIQUES.map((t, i) => (
                <rect key={i} x={t.x} y={t.y} width={t.w} height={7} rx={1.5}
                      fill={t.x < cabeca ? p.corMiolo : p.corFita}

                      opacity={t.x < cabeca ? 0.55 + 0.45 * Math.max(0, 1 - (cabeca - t.x) / 220) : 1} />
              ))}
              <rect x={cabeca - 3} y={FITA.y} width={6} height={FITA.h} fill={p.corMiolo} opacity={0.9} />
              <rect x={cabeca - 34} y={FITA.y} width={34} height={FITA.h} fill={p.corMiolo} opacity={0.14} />
            </g>
          )}
          {opFita > 0.01 && (
            <line x1={FITA.x1} y1={FITA.y + FITA.h + 6} x2={FITA.x2} y2={FITA.y + FITA.h + 6}
                  stroke={p.corMiolo} strokeWidth={2} opacity={0.3 * opFita} />
          )}

          {PACOTES.map((pk, i) => pk.op <= 0.02 ? null : (
            <g key={i} opacity={pk.op}>
              <line x1={pk.x} y1={pk.y + 16} x2={pk.x} y2={pk.y - 8} stroke={p.corMiolo} strokeWidth={2.5} opacity={0.5} />
              <circle cx={pk.x} cy={pk.y} r={6} fill={p.corMiolo} />
            </g>
          ))}

          <g transform={`translate(${CX} ${CY}) scale(${1 + pulse + 0.028 * respira}) translate(${-CX} ${-CY})`}>
            {LIGACOES.map(([a, b], k) => {
              const na = posNo(a), nb = posNo(b);
              const op = Math.min(na.op, nb.op) * Math.min(na.t, nb.t);
              if (op <= 0.02) return null;
              const acesa = ligacaoAcesa(k);
              return (
                <g key={k}>
                  <line x1={na.x} y1={na.y} x2={nb.x} y2={nb.y} stroke={p.corMiolo} strokeWidth={4}
                        opacity={op * (0.5 + 0.3 * respira)} />
                  {acesa > 0.01 && (
                    <line x1={na.x} y1={na.y} x2={nb.x} y2={nb.y} stroke={p.corMiolo} strokeWidth={8}
                          opacity={op * acesa * 0.9} />
                  )}
                </g>
              );
            })}
            {NOS.map((_, i) => {
              const n = posNo(i);
              if (n.op <= 0.02) return null;
              const rr = n.r * (0.9 + 0.16 * respira);
              return (
                <g key={i} opacity={n.op}>
                  <circle cx={n.x} cy={n.y} r={rr * 2.1} fill={p.corMiolo} opacity={0.1 + 0.08 * respira} />
                  <circle cx={n.x} cy={n.y} r={rr} fill={KIN.bg} stroke={p.corMiolo} strokeWidth={5} />
                  <circle cx={n.x} cy={n.y} r={rr * 0.34} fill={p.corMiolo} opacity={0.55 + 0.45 * respira} />
                </g>
              );
            })}
          </g>

          {opCasca > 0.01 && (
            <g opacity={opCasca}>
              {tc < 0.97 && [0.34, 0.66].map((k, j) => (
                <g key={j} opacity={(1 - tc) * (j === 0 ? 0.1 : 0.2)}>
                  <g transform={`translate(${desloc * (1 + k * 0.5)} ${-40 * (1 - tc)}) rotate(${giro} ${CX} ${CY})`}>
                    {meiaCasca(1, `gr${j}`)}
                  </g>
                  <g transform={`translate(${-desloc * (1 + k * 0.5)} ${40 * (1 - tc)}) rotate(${-giro} ${CX} ${CY})`}>
                    {meiaCasca(-1, `gl${j}`)}
                  </g>
                </g>
              ))}
              <g transform={`translate(${CX} ${CY}) scale(${1 + pulse * 0.6}) translate(${-CX} ${-CY})`}>
                <g transform={`translate(${desloc} ${-40 * (1 - tc)}) rotate(${giro} ${CX} ${CY})`}>
                  {meiaCasca(1, "dir")}
                </g>
                <g transform={`translate(${-desloc} ${40 * (1 - tc)}) rotate(${-giro} ${CX} ${CY})`}>
                  {meiaCasca(-1, "esq")}
                </g>
              </g>
            </g>
          )}

          {rotIn > 0.01 && (
            <g opacity={interpolate(rotIn, [0, 1], [0, 1], clamp)}>
              {frame >= F && (
                <line x1={ancoraCasca.x + 8} y1={ancoraCasca.y - 2} x2={rx - 12} y2={ry - 14}
                      stroke={p.corCasca} strokeWidth={2.4} opacity={0.75} />
              )}
              <text x={rx} y={ry} fontFamily={SANS} fontWeight={600} fontSize={p.rotuloPx}
                    fill={p.corCasca} stroke={KIN.bg} strokeWidth={7} paintOrder="stroke"
                    strokeLinejoin="round" letterSpacing={1.5}
                    transform={`translate(0 ${interpolate(rotIn, [0, 1], [16, 0], clamp)})`}>
                {p.rotulo}
              </text>
            </g>
          )}
        </g>
      </svg>

      <div style={{ position: "absolute", left: CX, top: CY }}>
        <Ricochet frame={frame} fps={fps} impactFrame={F} colors={[p.corCasca, p.corMiolo]} count={16} spread={150} />
      </div>
      <Flash opacity={flash * fade} color={p.corCasca} at="50% 50%" />
    </AbsoluteFill>
  );
};

export const harnessFechaDefaults: Props = harnessFechaSchema.parse({});

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, cobre, KIN, OUT, Ricochet, Scrim, SNAP, SUCK, useImpact } from "./fx";
import { CELULA, Traco } from "./kitAgenda";
import { FlashLocal } from "./zonaAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const BASE_Y = 196;
const PISTA_BAIXA = 123;
const PISTA_ALTA = 41;
const CENTRO_X = 575;

export const reguaDuracaoSchema = z.object({
  durF: z.number().default(180),
  impactFrame: z.number().default(110),
  transparent: z.boolean().optional(),
  anchor: z.string().default("bottom"),
  caixa: z.array(z.number()).default([340, 775, 1490, 1035]),
  vaos: z.number().default(4),
  celulaW: z.number().default(CELULA.w),
  celulaH: z.number().default(CELULA.h),
  celulaGap: z.number().default(14),
  blocosRigidos: z.number().default(4),
  carimbo: z.string().default("30"),
  carimboPx: z.number().default(34),

  punhoNoBloco: z.number().default(1),

  estiraSequencia: z.array(z.number()).default([2, 1, 3]),
  corRegua: z.string().default(KIN.ink),
  corRigido: z.string().default(KIN.cyan),
  corElastico: z.string().default(KIN.gold),
  scrim: z.object({
    cx: z.number().default(915),
    cy: z.number().default(905),
    meiaCaixa: z.array(z.number()).default([381, 95]),
    raioPorCobre: z.boolean().default(true),
    intensity: z.number().default(0.9),
  }).default({ cx: 915, cy: 905, meiaCaixa: [381, 95], raioPorCobre: true, intensity: 0.9 }),
  fadeF: z.array(z.number()).default([1, 9, 169, 178]),
});
type Props = z.infer<typeof reguaDuracaoSchema>;

const BlocoRegua: React.FC<{
  x: number; y: number; w: number; h: number;
  cor: string; rigido: boolean;

  punho: number;

  soltou: number;
  carimbo: string; carimboPx: number;
  opacity: number;
}> = ({ x, y, w, h, cor, rigido, punho, soltou, carimbo, carimboPx, opacity }) => (
  <g opacity={opacity}>
    <rect x={x} y={y} width={w} height={h} rx={3}
          fill={cor} fillOpacity={0.16} stroke={cor} strokeWidth={2.6} />
    {[-1, 1].map((s) => {
      const bx = s < 0 ? x : x + w;
      const fuga = soltou * 90 * s;
      return soltou >= 1 ? null : (
        <path key={s}
              d={`M ${bx + fuga} ${y - 9} L ${bx + fuga + s * 15} ${y + h / 2} L ${bx + fuga} ${y + h + 9} Z`}
              fill={cor} fillOpacity={0.55} stroke={cor} strokeWidth={2}
              opacity={1 - soltou} />
      );
    })}
    {punho > 0.01 && (
      <g opacity={punho}>
        <Traco x1={x + w - 13} y1={y + h * 0.28} x2={x + w - 13} y2={y + h * 0.72} w={3.4} cor={KIN.gold} />
        <Traco x1={x + w - 6} y1={y + h * 0.28} x2={x + w - 6} y2={y + h * 0.72} w={3.4} cor={KIN.gold} />
      </g>
    )}
    {rigido && (
      <text x={x + w / 2} y={y + h / 2 + carimboPx * 0.36} textAnchor="middle"
            fontFamily={SANS} fontWeight={800} fontSize={carimboPx} fill={cor}
            stroke={KIN.bg} strokeWidth={5} paintOrder="stroke" strokeLinejoin="round">
        {carimbo}
      </text>
    )}
  </g>
);

export const MotionReguaDuracao: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cx0 = p.caixa[0] ?? 340, cy0 = p.caixa[1] ?? 775;
  const cx1 = p.caixa[2] ?? 1490, cy1 = p.caixa[3] ?? 1035;
  const [f0, f1, f2, f3] = p.fadeF as [number, number, number, number];
  const fade = interpolate(frame, [f0, f1, f2, f3], [0, 1, 1, 0], clamp);

  const passo = p.celulaW + p.celulaGap;
  const larguraDe = (n: number) => n * p.celulaW + (n - 1) * p.celulaGap;
  const total = larguraDe(p.vaos);
  const X0 = CENTRO_X - total / 2;
  const vaoX = (i: number) => X0 + i * passo;

  const { flash, shakeX, shakeY } = useImpact(frame, fps, p.impactFrame, { shake: 3.2, pulse: 0 });

  const carimboPx = Math.max(p.carimboPx, 40);

  const F_BLOCO = [7, 22, 26, 45];
  const F_PUNHO = p.impactFrame - 12;
  const F_OUTROS = p.impactFrame + 15;
  const F_ARRUMA = p.impactFrame + 40;

  const pRegua = interpolate(frame, [0, 9], [0, 1], { ...clamp, easing: OUT });
  const nasce = (fb: number) => interpolate(frame, [fb - 7, fb], [0, 1], { ...clamp, easing: SNAP });

  const seq = p.estiraSequencia.length ? p.estiraSequencia : [2, 1, 3];
  const repouso = seq[0];
  const iA = Math.max(0, p.punhoNoBloco - 1);
  const tSobe = interpolate(frame, [p.impactFrame, p.impactFrame + 8], [0, 1], { ...clamp, easing: SUCK });
  const soltouA = interpolate(frame, [p.impactFrame, p.impactFrame + 7], [0, 1], clamp);
  const nA = interpolate(
    frame,
    [p.impactFrame, p.impactFrame + 8, p.impactFrame + 14, p.impactFrame + 20, p.impactFrame + 28],
    [1, seq[0], seq[1] ?? 1, seq[2] ?? seq[0], repouso],
    { ...clamp, easing: SUCK },
  );

  const COMP_ALTA = [repouso, 1, 0.5];
  const tSobeOutro = (k: number) =>
    interpolate(frame, [F_OUTROS + k * 4, F_OUTROS + k * 4 + 8], [0, 1], { ...clamp, easing: SUCK });

  const respira = frame > F_ARRUMA ? Math.sin((frame - F_ARRUMA) * 0.22) * 6 : 0;

  const sobeK = [tSobe, tSobeOutro(0), tSobeOutro(1)];
  const wFinal = [larguraDe(nA), larguraDe(COMP_ALTA[1]), larguraDe(COMP_ALTA[2])];
  const larguras = [0, 1, 2].map((k) =>
    interpolate(sobeK[k], [0, 1], [p.celulaW, wFinal[k]], clamp));
  const contrib = [0, 1, 2].map((k) => larguras[k] * sobeK[k]);
  const somaAlta = contrib.reduce((a, b) => a + (b > 0.5 ? b + p.celulaGap : 0), -p.celulaGap);
  const altaX: number[] = [];
  let acc = CENTRO_X - Math.max(0, somaAlta) / 2;
  for (let k = 0; k < 3; k++) {
    altaX.push(acc);
    if (contrib[k] > 0.5) acc += contrib[k] + p.celulaGap;
  }
  const xDoBloco = (k: number, vao: number) =>
    interpolate(sobeK[k], [0, 1], [vaoX(vao), altaX[k]], clamp);
  const yDoBloco = (k: number) =>
    interpolate(sobeK[k], [0, 1], [PISTA_BAIXA, PISTA_ALTA], clamp);

  const tArruma = interpolate(frame, [F_ARRUMA, F_ARRUMA + 10], [0, 1], { ...clamp, easing: SUCK });
  const dX = interpolate(tArruma, [0, 1], [vaoX(3), vaoX(0)], clamp);

  const mc = p.scrim.meiaCaixa as number[];
  const picoAbs = { x: cx0 + CENTRO_X, y: cy0 + PISTA_BAIXA + p.celulaH / 2 };

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Scrim
        cx={(p.scrim.cx / 1920) * 100}
        cy={(p.scrim.cy / 1080) * 100}
        rx={cobre(mc[0] ?? 381, 1920)}
        ry={cobre(mc[1] ?? 95, 1080)}
        intensity={p.scrim.intensity * fade}
      />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
           style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <g transform={`translate(${cx0 + shakeX} ${cy0 + shakeY})`} opacity={fade}>
          <Traco x1={X0} y1={BASE_Y} x2={X0 + total} y2={BASE_Y} p={pRegua} w={3} cor={p.corRegua} linecap="butt" />
          {Array.from({ length: p.vaos + 1 }, (_, i) => {
            const x = i < p.vaos ? vaoX(i) : vaoX(p.vaos - 1) + p.celulaW;
            const q = interpolate(pRegua * (p.vaos + 1) - i, [0, 1], [0, 1], clamp);
            return q <= 0 ? null : (
              <Traco key={i} x1={x} y1={BASE_Y} x2={x} y2={BASE_Y + 26 * q} w={2.4} cor={p.corRegua} linecap="butt" />
            );
          })}

          {[1, 2].map((k) => {
            const t = nasce(F_BLOCO[k]);
            if (t <= 0) return null;
            return (
              <BlocoRegua key={k} x={xDoBloco(k, k)} y={yDoBloco(k) + (1 - t) * -80}
                          w={larguras[k] + (frame > F_ARRUMA ? respira : 0)} h={p.celulaH}
                          cor={sobeK[k] > 0.4 ? p.corElastico : p.corRigido}
                          rigido={sobeK[k] < 0.4}
                          punho={sobeK[k]}
                          soltou={sobeK[k]}
                          carimbo={p.carimbo} carimboPx={carimboPx} opacity={t} />
            );
          })}
          {nasce(F_BLOCO[3]) > 0 && (
            <BlocoRegua x={dX} y={PISTA_BAIXA + (1 - nasce(F_BLOCO[3])) * -80}
                        w={p.celulaW} h={p.celulaH} cor={p.corRigido} rigido
                        punho={0} soltou={0}
                        carimbo={p.carimbo} carimboPx={carimboPx} opacity={nasce(F_BLOCO[3])} />
          )}
          {nasce(F_BLOCO[iA]) > 0 && (
            <BlocoRegua
              x={xDoBloco(0, iA)}
              y={yDoBloco(0) + (1 - nasce(F_BLOCO[iA])) * -80}
              w={larguras[0] + (frame > F_ARRUMA ? respira : 0)}
              h={p.celulaH}
              cor={tSobe > 0.35 ? p.corElastico : p.corRigido}
              rigido={tSobe < 0.35}
              punho={interpolate(frame, [F_PUNHO, F_PUNHO + 8], [0, 1], clamp)}
              soltou={soltouA}
              carimbo={p.carimbo} carimboPx={carimboPx}
              opacity={nasce(F_BLOCO[iA])} />
          )}

          {tArruma > 0 && [0, 1, 2].map((k) =>
            larguras[k] <= 0 ? null : (
              <g key={k} opacity={tArruma * 0.85}>
                <Traco x1={altaX[k]} y1={PISTA_ALTA + p.celulaH + 13}
                       x2={altaX[k] + larguras[k] * tArruma} y2={PISTA_ALTA + p.celulaH + 13}
                       w={2} cor={p.corElastico} linecap="butt" />
                <Traco x1={altaX[k]} y1={PISTA_ALTA + p.celulaH + 6} x2={altaX[k]} y2={PISTA_ALTA + p.celulaH + 20}
                       w={2} cor={p.corElastico} linecap="butt" />
                <Traco x1={altaX[k] + larguras[k]} y1={PISTA_ALTA + p.celulaH + 6}
                       x2={altaX[k] + larguras[k]} y2={PISTA_ALTA + p.celulaH + 20}
                       w={2} cor={p.corElastico} linecap="butt" opacity={tArruma} />
              </g>
            ),
          )}
        </g>
      </svg>

      <div style={{ position: "absolute", left: picoAbs.x, top: picoAbs.y, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                  colors={[p.corElastico, p.corRigido]} count={14} spread={140} />
      </div>
      <FlashLocal x={picoAbs.x} y={picoAbs.y} r={300} opacity={flash * 0.8 * fade} color={p.corElastico} />
    </AbsoluteFill>
  );
};

export const reguaDuracaoDefaults: Props = {
  durF: 180,
  impactFrame: 110,
  transparent: true,
  anchor: "bottom",
  caixa: [340, 775, 1490, 1035],
  vaos: 4,
  celulaW: CELULA.w,
  celulaH: CELULA.h,
  celulaGap: 14,
  blocosRigidos: 4,
  carimbo: "30",
  carimboPx: 34,
  punhoNoBloco: 1,
  estiraSequencia: [2, 1, 3],
  corRegua: KIN.ink,
  corRigido: KIN.cyan,
  corElastico: KIN.gold,
  scrim: { cx: 915, cy: 905, meiaCaixa: [381, 95], raioPorCobre: true, intensity: 0.9 },
  fadeF: [1, 9, 169, 178],
};

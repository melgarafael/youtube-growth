import React from "react";
import {
  AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { FlashLocal, parseCaixa, type Caixa } from "./zonaAgenda";
import { pecasNaMesaDefaults } from "./MotionPecasNaMesa";

const GLOW = "odz-glow";
const ZONA_PADRAO: Caixa = [60, 60, 660, 560];

const PALCO = (() => {
  const [x0, , x1, y1] = parseCaixa(pecasNaMesaDefaults.zona, [80, 80, 620, 540]);
  const meia = pecasNaMesaDefaults.bancadaLargura / 2;
  const cx = (x0 + x1) / 2;
  return {
    chaoY: y1 - pecasNaMesaDefaults.bancadaOffsetY,
    chaoX0: cx - meia,
    chaoX1: cx + meia,
  };
})();

export const obraDoZeroSchema = z.object({
  durF: z.number().default(84),

  impactFrame: z.number().default(47),
  transparent: z.boolean().default(true),

  zona: z.string().default("60,60,660,560"),

  chaoY: z.number().default(PALCO.chaoY),
  chaoX0: z.number().default(PALCO.chaoX0),
  chaoX1: z.number().default(PALCO.chaoX1),

  prof: z.number().default(118),

  fugaW: z.number().default(0.685),

  skew: z.number().default(14),
  malhaLinhas: z.number().default(4),
  malhaColunas: z.number().default(6),

  malhaDash: z.string().default("14 16"),

  estacaU: z.array(z.number()).default([0.17, 0.39, 0.61, 0.83]),

  estacaV: z.number().default(0.3),
  estacaW: z.number().default(44),
  estacaH: z.number().default(130),

  ferrosN: z.number().default(3),

  varreduraF: z.number().default(11),

  fEstacas: z.number().default(12),
  staggerF: z.number().default(3),

  fOnda: z.number().default(35),

  fMorte: z.number().default(70),
  afundaF: z.number().default(14),
  fadeEntradaF: z.number().default(5),

  fadeSaidaF: z.number().default(9),

  corCorpo: z.string().default(KIN.gold),
  corPulso: z.string().default(KIN.cyan),
  corMorto: z.string().default("#48525F"),

  corSombra: z.string().default("#07090E"),
  corFundo: z.string().default("#0B0D12"),
  sombraOp: z.number().default(0.74),
  sombraW: z.number().default(4.2),

  sw: z.number().default(2.4),
  swMalha: z.number().default(2.2),
  shake: z.number().default(2),
  flashR: z.number().default(62),
  ricochetN: z.number().default(12),
  ricochetSpread: z.number().default(40),
});
type Props = z.infer<typeof obraDoZeroSchema>;
export const obraDoZeroDefaults: Props = obraDoZeroSchema.parse({});

const Traco: React.FC<{
  d: string; cor: string; sw: number; op?: number;
  sombra: string; sombraOp: number; sombraW: number;
  dash?: string; cap?: "round" | "butt";
}> = ({ d, cor, sw, op = 0.9, sombra, sombraOp, sombraW, dash, cap = "round" }) => (
  <>
    <path d={d} fill="none" stroke={sombra} strokeOpacity={sombraOp * op} strokeWidth={sw * sombraW}
          strokeLinejoin="round" strokeLinecap={cap} strokeDasharray={dash} />
    <path d={d} fill="none" stroke={cor} strokeOpacity={0.16 * op} strokeWidth={sw * 3.2}
          strokeLinejoin="round" strokeLinecap={cap} strokeDasharray={dash} />
    <path d={d} fill="none" stroke={cor} strokeOpacity={op} strokeWidth={sw}
          strokeLinejoin="round" strokeLinecap={cap} strokeDasharray={dash} />
  </>
);

const mix = (a: string, b: string, t: number): string => {
  const hx = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const [r1, g1, b1] = hx(a);
  const [r2, g2, b2] = hx(b);
  const c = (x: number, y: number) => Math.round(x + (y - x) * t).toString(16).padStart(2, "0");
  return `#${c(r1, r2)}${c(g1, g2)}${c(b1, b2)}`;
};

export const MotionObraDoZero: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [zx0, zy0, zx1, zy1] = parseCaixa(p.zona, ZONA_PADRAO);

  const cxFrente = (p.chaoX0 + p.chaoX1) / 2;
  const meiaFrente = (p.chaoX1 - p.chaoX0) / 2;
  const fug = (v: number) => Math.pow(Math.max(0, Math.min(1, v)), 0.8);
  const linhaY = (v: number) => p.chaoY - p.prof * fug(v);
  const meiaEm = (v: number) => meiaFrente * (1 + (p.fugaW - 1) * fug(v));
  const centroEm = (v: number) => cxFrente + p.skew * fug(v);
  const px = (u: number, v: number) => centroEm(v) + (u - 0.5) * 2 * meiaEm(v);

  const draw = interpolate(frame, [0, p.varreduraF], [0, 1], {
    ...clamp, easing: Easing.out(Easing.cubic),
  });
  const frenteX = p.chaoX0 - 18 + (p.chaoX1 - p.chaoX0 + 36) * draw;

  const fade = interpolate(
    frame, [0, p.fadeEntradaF, p.durF - p.fadeSaidaF, p.durF - 1], [0, 1, 1, 0], clamp,
  );
  const morte = interpolate(frame, [p.fMorte, p.fMorte + 6], [0, 1], clamp);
  const fimMalha = interpolate(frame, [p.fMorte + 2, p.durF - 6], [1, 0], { ...clamp, easing: SUCK });

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: p.shake, pulse: 0.1,
  });

  const vEst = p.estacaV;
  const ondaX0 = px(0, vEst) - 18;
  const ondaX1 = px(1, vEst) + 18;
  const ondaT = interpolate(frame, [p.fOnda, p.impactFrame], [0, 1], {
    ...clamp, easing: Easing.bezier(0.3, 0, 0.7, 1),
  });
  const ondaX = ondaX0 + (ondaX1 - ondaX0) * ondaT;

  const ondaViva = frame >= p.fOnda - 3 && frame <= p.impactFrame + 4;
  const ondaOp = interpolate(frame, [p.fOnda - 3, p.fOnda, p.impactFrame, p.impactFrame + 4],
    [0, 1, 1, 0], clamp);
  const nasce = interpolate(frame, [p.fOnda - 3, p.fOnda], [0, 1], { ...clamp, easing: SNAP });

  const vel = Math.max(0, ondaT - interpolate(frame - 1, [p.fOnda, p.impactFrame], [0, 1],
    { ...clamp, easing: Easing.bezier(0.3, 0, 0.7, 1) }));
  const blur = Math.min(1, (vel * (ondaX1 - ondaX0)) / 60);

  const escEst = 1 + (p.fugaW - 1) * fug(vEst);
  const baseY = linhaY(vEst);
  const estW = p.estacaW * escEst;
  const estH = p.estacaH * escEst;
  const ondaTopo = baseY - estH - 26;
  const ondaBase = p.chaoY + 12;

  const sombra = { sombra: p.corSombra, sombraOp: p.sombraOp, sombraW: p.sombraW };
  const corViva = mix(p.corCorpo, p.corMorto, morte);

  const fileiras = Array.from({ length: p.malhaLinhas + 1 }, (_, i) => {
    const v = i / p.malhaLinhas;
    return `M ${px(0, v)} ${linhaY(v)} L ${px(1, v)} ${linhaY(v)}`;
  });
  const colunas = Array.from({ length: p.malhaColunas }, (_, i) => {
    const u = i / (p.malhaColunas - 1);
    return `M ${px(u, 0)} ${linhaY(0)} L ${px(u, 1)} ${linhaY(1)}`;
  });

  return (
    <AbsoluteFill
      style={{ background: p.transparent ? "transparent" : p.corFundo, overflow: "hidden" }}
    >
      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
           style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <GlowDefs id={GLOW} std={3.2} />
          <clipPath id="odz-varre">
            <rect x={zx0 - 40} y={zy0 - 40} width={Math.max(0, frenteX - (zx0 - 40))}
                  height={zy1 - zy0 + 80} />
          </clipPath>
          <clipPath id="odz-chao">
            <rect x={zx0 - 40} y={zy0 - 60} width={zx1 - zx0 + 80} height={baseY - (zy0 - 60)} />
          </clipPath>
        </defs>

        <g transform={`translate(${shakeX} ${shakeY})`} opacity={fade}>
          <g clipPath="url(#odz-varre)" opacity={fimMalha}>
            {fileiras.map((d, i) => (
              <Traco key={`f${i}`} d={d} cor={corViva} sw={p.swMalha}
                     op={0.54 + 0.18 * (1 - i / p.malhaLinhas)} dash={p.malhaDash} cap="butt"
                     {...sombra} />
            ))}
            {colunas.map((d, i) => (
              <Traco key={`c${i}`} d={d} cor={corViva} sw={p.swMalha} op={0.5}
                     dash={p.malhaDash} cap="butt" {...sombra} />
            ))}
            <Traco d={`M ${px(0, 1)} ${linhaY(1)} L ${px(1, 1)} ${linhaY(1)}`} cor={corViva}
                   sw={p.sw * 0.9} op={0.8} {...sombra} />
            <Traco d={`M ${px(0, 0)} ${linhaY(0)} L ${px(0, 1)} ${linhaY(1)}`} cor={corViva}
                   sw={p.sw * 0.9} op={0.8} {...sombra} />
            <Traco d={`M ${px(1, 0)} ${linhaY(0)} L ${px(1, 1)} ${linhaY(1)}`} cor={corViva}
                   sw={p.sw * 0.9} op={0.8} {...sombra} />
            <Traco d={`M ${p.chaoX0} ${p.chaoY} L ${p.chaoX1} ${p.chaoY}`} cor={corViva}
                   sw={p.sw * 1.6} op={0.96} {...sombra} />
          </g>

          {draw > 0.02 && draw < 1 && (
            <g>
              <line x1={frenteX - 64} y1={p.chaoY} x2={frenteX} y2={p.chaoY} stroke={p.corCorpo}
                    strokeWidth={10} strokeOpacity={0.18} strokeLinecap="round" />
              <line x1={frenteX - 26} y1={p.chaoY} x2={frenteX} y2={p.chaoY} stroke={p.corCorpo}
                    strokeWidth={5} strokeOpacity={0.6} strokeLinecap="round" />
              <line x1={frenteX} y1={linhaY(1) - 6} x2={frenteX} y2={p.chaoY + 6}
                    stroke={p.corCorpo} strokeWidth={2.2} strokeOpacity={0.34} />
            </g>
          )}

          {ondaViva && (
            <g opacity={ondaOp}>
              {[4, 3, 2, 1].map((k) => (
                <line key={k} x1={ondaX - k * 9 * (0.35 + blur)} y1={ondaTopo + k * 4}
                      x2={ondaX - k * 9 * (0.35 + blur)} y2={ondaBase - k * 3}
                      stroke={p.corPulso} strokeWidth={3.6 + k * 1.8}
                      strokeOpacity={0.30 / k} strokeLinecap="round" />
              ))}
              <line x1={ondaX} y1={ondaTopo} x2={ondaX} y2={ondaBase} stroke={p.corPulso}
                    strokeWidth={3.6} strokeOpacity={0.92} strokeLinecap="round"
                    filter={`url(#${GLOW})`} />
              <circle cx={ondaX} cy={baseY} r={(6 + pulse * 10) * nasce} fill={p.corPulso}
                      filter={`url(#${GLOW})`} />
            </g>
          )}

          <g clipPath="url(#odz-chao)">
            {p.estacaU.map((u, i) => {
              const f0 = p.fEstacas + i * p.staggerF;
              const sub = spring({
                frame: frame - f0, fps,
                config: { damping: 11, mass: 0.6, stiffness: 170 },
              });
              const h = estH * interpolate(sub, [0, 1], [0, 1], clamp);
              if (h < 1.5) return null;
              const cx = px(u, vEst);
              const afunda = interpolate(frame, [p.fMorte, p.fMorte + p.afundaF], [0, 1],
                { ...clamp, easing: SUCK });
              const dy = afunda * (estH + 46);
              const opEst = interpolate(frame, [p.durF - 6, p.durF - 1], [1, 0], clamp);

              const dist = Math.abs(ondaX - cx);
              const toque = ondaViva ? Math.max(0, 1 - dist / (estW * 0.9)) : 0;
              const cor = mix(corViva, p.corPulso, toque * 0.55);
              const meia = estW / 2;
              const dentro = meia - 7 * escEst;
              const topo = baseY - h;
              return (
                <g key={i} transform={`translate(0 ${dy})`} opacity={opEst}>
                  {afunda > 0.02 && afunda < 1 && [1, 2].map((k) => (
                    <rect key={k} x={cx - meia} y={topo - k * 9 * afunda} width={estW} height={h}
                          fill="none" stroke={cor} strokeOpacity={0.12 / k} strokeWidth={p.sw} />
                  ))}
                  <Traco d={`M ${cx - meia} ${baseY} L ${cx - meia} ${topo} L ${cx + meia} ${topo} `
                          + `L ${cx + meia} ${baseY}`} cor={cor} sw={p.sw}
                         op={1 - morte * 0.3} {...sombra} />
                  <Traco d={`M ${cx - dentro} ${baseY} L ${cx - dentro} ${topo + 7 * escEst} `
                          + `L ${cx + dentro} ${topo + 7 * escEst} L ${cx + dentro} ${baseY}`}
                         cor={cor} sw={p.sw * 0.7} op={0.68 - morte * 0.26} {...sombra} />
                  {Array.from({ length: p.ferrosN }, (_, k) => {
                    const fx = cx - dentro + ((k + 0.5) / p.ferrosN) * dentro * 2;
                    const fh = (11 + (k % 2) * 7) * escEst * interpolate(sub, [0.5, 1], [0, 1], clamp);
                    return fh < 1 ? null : (
                      <line key={k} x1={fx} y1={topo} x2={fx + (k - 1) * 2.5} y2={topo - fh}
                            stroke={cor} strokeOpacity={0.92 - morte * 0.4} strokeWidth={p.sw * 0.9}
                            strokeLinecap="round" />
                    );
                  })}
                  <ellipse cx={cx} cy={baseY} rx={meia + 7 * escEst} ry={5 * escEst} fill="none"
                           stroke={p.corSombra} strokeOpacity={p.sombraOp * 0.8}
                           strokeWidth={p.sw * 2.6} />
                  <ellipse cx={cx} cy={baseY} rx={meia + 7 * escEst} ry={5 * escEst} fill="none"
                           stroke={cor} strokeOpacity={0.62 - morte * 0.2} strokeWidth={p.sw * 1.1} />
                </g>
              );
            })}
          </g>
        </g>
      </svg>

      <div style={{
        position: "absolute", left: zx0, top: zy0, width: zx1 - zx0, height: zy1 - zy0,
        overflow: "hidden", opacity: fade,
      }}>
        <FlashLocal x={ondaX1 - zx0} y={baseY - estH * 0.45 - zy0} r={p.flashR}
                    opacity={flash * 0.8} color={p.corPulso} />
        <div style={{
          position: "absolute", left: ondaX1 - zx0, top: baseY - estH * 0.45 - zy0,
          width: 0, height: 0,
        }}>
          <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                    colors={[p.corPulso, p.corCorpo]} count={p.ricochetN}
                    spread={p.ricochetSpread} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

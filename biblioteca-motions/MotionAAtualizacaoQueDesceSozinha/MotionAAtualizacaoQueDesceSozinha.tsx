import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SUCK, useImpact } from "./fx";
import {
  Anel, ArvoreDefs, CONGELADO, Corpo, Enxerto, POSES, RAMO, Ramo, TRONCO, Tronco,
  anelY, berco, corpo, flanco,
} from "./arvoreDoRepo";
import { Celulas, LAJE, Laje, LajeDefs, flutua, lajeGeo, pousaNaLaje } from "./lajeVps";
import { ScrimBox } from "./scrimBox";

export const aAtualizacaoQueDesceSozinhaSchema = z.object({
  durF: z.number().default(131),

  transparent: z.boolean().default(true),

  pose: z.enum(["CALHA"]).default("CALHA"),

  impactFrame: z.number().default(80),
  fadeInF: z.number().default(6),

  fadeOutF: z.number().default(8),

  zonaX: z.number().default(80),
  zonaY: z.number().default(330),
  zonaW: z.number().default(300),
  zonaH: z.number().default(690),

  aneis: z.number().default(4),

  grossura: z.number().default(1.2),

  degrauGrossura: z.number().default(0.07),

  nEnxertos: z.number().default(8),

  manivelaX: z.number().default(146),
  manivelaY: z.number().default(415),
  manivelaR: z.number().default(26),

  ramoT: z.number().default(0.99),

  fManivelaGira: z.number().default(2),

  fManivelaSolta: z.number().default(12),
  durQueda: z.number().default(26),

  quedaY: z.number().default(660),
  quedaX: z.number().default(-46),

  fDente: z.number().default(4),

  fAnel: z.number().default(43),
  durAnel: z.number().default(11),
  fLamina: z.number().default(48),

  fAnel2: z.number().default(107),
  fLamina2: z.number().default(112),

  durLamina2: z.number().default(18),

  laminaFrac: z.number().default(0.82),
  laminaSw: z.number().default(8.5),

  laminaDeita: z.number().default(0.34),

  lajeCx: z.number().default(272),
  lajeY: z.number().default(956),
  lajeW: z.number().default(146),
  lajeH: z.number().default(40),

  laminaSaida: z.number().default(130),

  flutuaAmp: z.number().default(6),
  flutuaHz: z.number().default(0.42),
  nCelulas: z.number().default(6),

  raioTroca: z.number().default(215),
  durTroca: z.number().default(13),

  fPulso1: z.number().default(28),
  fPulso2: z.number().default(90),
  durPulso: z.number().default(20),

  escuroOp: z.number().default(0.95),
  escuroMult: z.number().default(2.4),
  escuroHaloOp: z.number().default(0.55),
  escuroHaloStd: z.number().default(6),

  scrimOp: z.number().default(0.88),

  scrimX: z.number().default(80),
  scrimY: z.number().default(360),
  scrimW: z.number().default(292),
  scrimH: z.number().default(660),
  scrimFadeL: z.number().default(20),
  scrimFadeR: z.number().default(28),
  scrimFadeT: z.number().default(24),
  scrimFadeB: z.number().default(40),

  corTronco: z.string().default(KIN.gold),

  corFibra: z.string().default(KIN.green),
  corSeiva: z.string().default(KIN.cyan),
  corNoAr: z.string().default(KIN.green),
  corCongelado: z.string().default(CONGELADO),
});
export type AAtualizacaoQueDesceSozinhaProps = z.infer<typeof aAtualizacaoQueDesceSozinhaSchema>;
export const aAtualizacaoQueDesceSozinhaDefaults: AAtualizacaoQueDesceSozinhaProps =
  aAtualizacaoQueDesceSozinhaSchema.parse({});

type Pt = { x: number; y: number };

const DESCE = (t: number) => 0.35 * t + 0.65 * t * t;

const bump = (f: number, at: number, dur: number) =>
  f < at || f > at + dur ? 0 : Math.sin(((f - at) / dur) * Math.PI);

const quad = (a: Pt, c: Pt, b: Pt, u: number): Pt => ({
  x: (1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * c.x + u * u * b.x,
  y: (1 - u) * (1 - u) * a.y + 2 * (1 - u) * u * c.y + u * u * b.y,
});

export const MotionAAtualizacaoQueDesceSozinha: React.FC<AAtualizacaoQueDesceSozinhaProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const last = p.durF - 1;

  const fadeIn = p.fadeInF > 0 ? interpolate(frame, [0, p.fadeInF], [0, 1], clamp) : 1;
  const fadeOut = p.fadeOutF > 0 ? interpolate(frame, [last - p.fadeOutF, last], [1, 0], clamp) : 1;
  const fade = p.transparent ? fadeIn * fadeOut : 1;

  const imp = useImpact(frame, fps, p.impactFrame, { shake: 4, pulse: 0.13, flashDur: 5 });
  const flash = bump(frame, p.impactFrame - 1, 2);

  const g = POSES[p.pose];
  const c = corpo(g);

  const cEsc: Corpo = { ...c, sw: c.sw * p.escuroMult };

  const passoAnel = (at: number) => interpolate(frame, [at, at + p.durAnel], [0, 1], { ...clamp, easing: OUT });
  const pAnelNovo = passoAnel(p.fAnel);
  const pAnelNovo2 = passoAnel(p.fAnel2);
  const G = p.grossura + p.degrauGrossura * (pAnelNovo + pAnelNovo2);
  const nA = Math.max(0, Math.round(p.aneis));

  const pulsos = ([p.fPulso1, p.fPulso2] as const)
    .map((at) => (frame < at || frame > at + p.durPulso
      ? -1
      : interpolate(frame, [at, at + p.durPulso], [0.06, 0.96], { ...clamp, easing: SUCK })))
    .filter((t) => t >= 0);

  const giro = interpolate(frame, [p.fManivelaGira, p.fManivelaSolta], [0, 360], { ...clamp, easing: OUT });
  const rawQueda = interpolate(frame, [p.fManivelaSolta, p.fManivelaSolta + p.durQueda], [0, 1], clamp);

  const GRAV = Easing.in(Easing.quad);
  const posQueda = (t: number) =>
    `translate(${(p.quedaX * OUT(t)).toFixed(1)} ${(p.quedaY * GRAV(t)).toFixed(1)})`;
  const queda = GRAV(rawQueda);

  const yQueda = p.quedaY * queda;
  const opManivela = interpolate(yQueda, [p.quedaY - 70, p.quedaY], [1, 0], clamp);

  const pDente = interpolate(frame, [p.fDente, p.fManivelaSolta], [0, 1], { ...clamp, easing: OUT });

  const saidaRamo = flanco(c, p.ramoT, -1, G);
  const hub: Pt = { x: p.manivelaX - g.cx, y: p.manivelaY - g.base };

  const bal = flutua(frame, p.flutuaAmp, p.flutuaHz);

  const lg = { ...lajeGeo(p.lajeCx, p.lajeY + bal, p.lajeW, { h: p.lajeH }), pes: [] };
  const yChao = lg.yf + p.lajeH * 0.95;
  const pouso = pousaNaLaje(lg, 0.5);

  const rx = (c.W * G * p.laminaFrac) / 2;
  const bojo = Math.min(c.W * G * 0.16, c.passo * 0.42);
  const laminaD = `M ${-rx.toFixed(1)} 0 Q 0 ${bojo.toFixed(1)} ${rx.toFixed(1)} 0`;

  const lamina = (iAnel: number, at: number, chega: number) => {
    const y0 = g.base + anelY(c, iAnel);
    const a: Pt = { x: g.cx, y: y0 };
    const b: Pt = { x: pouso.x, y: pouso.y - 6 };
    const ctrl: Pt = { x: g.cx + p.laminaSaida, y: y0 + (b.y - y0) * 0.42 };
    const u = interpolate(frame, [at, chega], [0, 1], { ...clamp, easing: DESCE });
    const uAnt = interpolate(frame - 1, [at, chega], [0, 1], { ...clamp, easing: DESCE });
    const pt = quad(a, ctrl, b, u);
    return {
      u,

      vel: u < 0.94 ? Math.max(0, u - uAnt) : 0,

      op: interpolate(frame, [chega + 2, chega + p.durTroca], [1, 0], clamp),
      pt,

      xform: `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${(u * 7).toFixed(2)}) ` +
        `scale(${(1 - 0.1 * u).toFixed(3)} ${(1 - (1 - p.laminaDeita) * u).toFixed(3)})`,

      rastro: (k: number) => {
        const uu = Math.max(0, u - Math.max(0, u - uAnt) * k * 2.2);
        const q = quad(a, ctrl, b, uu);
        return `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${(uu * 7).toFixed(2)}) ` +
          `scale(${(1 - 0.1 * uu).toFixed(3)} ${(1 - (1 - p.laminaDeita) * uu).toFixed(3)})`;
      },
    };
  };
  const L1 = lamina(nA, p.fLamina, p.impactFrame);
  const L2 = lamina(nA + 1, p.fLamina2, p.fLamina2 + p.durLamina2);

  const raio = interpolate(frame, [p.impactFrame, p.impactFrame + p.durTroca], [0, p.raioTroca], { ...clamp, easing: OUT });
  const acesas = interpolate(frame, [p.impactFrame + 2, p.impactFrame + 18], [0, p.nCelulas], clamp);
  const shimmer = frame >= p.impactFrame && frame <= p.impactFrame + 16
    ? interpolate(frame, [p.impactFrame, p.impactFrame + 16], [0, 1], clamp) : -1;
  const costuraViva = 0.62 + 0.38 * Math.sin(frame * 0.22);

  const escuro = p.escuroOp * fade;
  const larg = Math.max(2.2, RAMO.sw * Math.sqrt(c.esc));

  const Desenho = ({ cor, swMul, escura }: { cor?: string; swMul: number; escura: boolean }) => {
    const tinta = cor ?? p.corTronco;
    const cc: Corpo = escura ? { ...cEsc, sw: cEsc.sw * swMul } : c;
    return (
      <>
        <g transform={berco(g)}>
          <Tronco c={cc} p={1} aneis={0} grossura={G} pulsos={escura ? [] : pulsos} sulco={0}
                  cor={escura ? KIN.bg : tinta} raiz />
          {Array.from({ length: nA }, (_, i) => (
            <Anel key={i} c={c} i={i} p={1} cor={escura ? KIN.bg : tinta} grossura={G}
                  sw={escura ? TRONCO.anelSw * Math.sqrt(c.esc) * p.escuroMult * swMul : undefined}
                  op={escura ? 1 : 0.85} />
          ))}
          {pAnelNovo > 0.01 && (
            <Anel c={c} i={nA} p={pAnelNovo} cor={escura ? KIN.bg : tinta} grossura={G}
                  sw={escura ? TRONCO.anelSw * Math.sqrt(c.esc) * p.escuroMult * swMul : undefined}
                  op={escura ? 1 : 0.95} />
          )}
          {Array.from({ length: Math.max(0, Math.round(p.nEnxertos)) }, (_, i) => {
            const lado: -1 | 1 = i % 2 === 0 ? -1 : 1;
            const f = flanco(c, 0.14 + i * 0.08, lado, G);
            return (
              <Enxerto key={`x${i}`} c={c} x={f.x} y={f.y} p={1} soldado={1}
                       cor={escura ? KIN.bg : p.corFibra} op={escura ? 1 : 0.85} />
            );
          })}

          <Ramo c={cc} de={saidaRamo} para={hub} p={1} estado="congelado"
                cor={escura ? KIN.bg : p.corCongelado}
                sw={escura ? larg * p.escuroMult * swMul : larg} op={escura ? 1 : 0.72} />
          {pDente > 0.01 && (() => {
            const meio = quad(saidaRamo, { x: (saidaRamo.x + hub.x) / 2 + 8, y: (saidaRamo.y + hub.y) / 2 }, hub, 0.62);
            return (
              <line x1={meio.x} y1={meio.y} x2={meio.x + 16 * pDente} y2={meio.y - 9 * pDente}
                    stroke={escura ? KIN.bg : p.corCongelado}
                    strokeWidth={escura ? 4.4 * swMul : 3.2} strokeOpacity={escura ? 1 : 0.85 * pDente}
                    strokeLinecap="round" />
            );
          })()}
          {opManivela > 0.01 && (
            <g opacity={escura ? 1 : opManivela}>
              {(rawQueda > 0.02 && rawQueda < 0.995 ? [0.55, 1] : []).map((k) => (
                <g key={k} opacity={0.22} transform={posQueda(Math.max(0, rawQueda - 0.055 * k))}>
                  <Manivela hub={hub} r={p.manivelaR} giro={giro + queda * 190} cor={escura ? KIN.bg : p.corCongelado}
                            sw={escura ? 4.6 * swMul : 3.4} />
                </g>
              ))}
              <g transform={posQueda(rawQueda)}>
                <Manivela hub={hub} r={p.manivelaR} giro={giro + queda * 190} cor={escura ? KIN.bg : p.corCongelado}
                          sw={escura ? 4.6 * swMul : 3.4} />
              </g>
            </g>
          )}

        </g>

        {escura ? (
          <path d={lg.d} fill={KIN.bg} fillOpacity={0.95} stroke={KIN.bg}
                strokeWidth={LAJE.sw * p.escuroMult * swMul} strokeLinejoin="round" />
        ) : (
          <>
            <path d={lg.d} fill={KIN.bg} fillOpacity={0.92} />
            <g mask="url(#aqd-pele-velha)">
              <path d={lg.d} fill={tinta} fillOpacity={0.07} />
              <Laje g={lg} p={1} estado="solida" costura={0.3} grade={0.9} cor={tinta} sw={LAJE.sw}
                    op={0.9} sombra={0.75} yChao={yChao} />
            </g>
            <g mask="url(#aqd-pele-nova)">
              <path d={lg.d} fill={tinta} fillOpacity={0.24} />
              <Laje g={lg} p={1} estado="solida" costura={costuraViva} corCostura={p.corSeiva}
                    grade={0} cor={tinta} sw={LAJE.sw * 1.15} shimmer={shimmer}
                    sombra={0.75} yChao={yChao} />
              <Celulas x={lg.centro.x} y={lg.centro.y} n={Math.max(1, Math.round(p.nCelulas))}
                       acesas={acesas} w={14} h={9} gap={5} cor={tinta} />
            </g>
          </>
        )}

        {[L1, L2].map((L, k) => L.u <= 0.001 || L.op <= 0.01 ? null : (
          <g key={k} opacity={L.op}>
            {!escura && (L.vel > 0.012 ? [0.5, 1] : []).map((kk) => (
              <g key={kk} transform={L.rastro(kk)}>
                <path d={laminaD} fill="none" stroke={KIN.bg} strokeWidth={p.laminaSw * 2}
                      strokeOpacity={0.18 * (1 - kk * 0.35)} strokeLinecap="round" />
                <path d={laminaD} fill="none" stroke={tinta} strokeWidth={p.laminaSw * 0.9}
                      strokeOpacity={0.34 * (1 - kk * 0.35)} strokeLinecap="round" />
              </g>
            ))}
            <g transform={L.xform}>
              <path d={laminaD} fill="none" stroke={escura ? KIN.bg : tinta}
                    strokeWidth={escura ? p.laminaSw * p.escuroMult * swMul : p.laminaSw * 3.2}
                    strokeOpacity={escura ? 1 : 0.16} strokeLinecap="round" />
              {!escura && (
                <path d={laminaD} fill="none" stroke={tinta} strokeWidth={p.laminaSw}
                      strokeOpacity={0.98} strokeLinecap="round" />
              )}
            </g>
          </g>
        ))}
      </>
    );
  };

  return (
    <AbsoluteFill style={{ backgroundColor: p.transparent ? "transparent" : KIN.bg }}>
      {p.scrimOp > 0.004 && (
        <ScrimBox x={p.scrimX} y={p.scrimY} w={p.scrimW} h={p.scrimH}
                  fadeL={p.scrimFadeL} fadeR={p.scrimFadeR} fadeT={p.scrimFadeT} fadeB={p.scrimFadeB}
                  op={p.scrimOp * fade} />
      )}

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "relative" }}>
        <ArvoreDefs id="aqd" />
        <LajeDefs id="aqdlaje" />
        <defs>
          <filter id="aqd-halo" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={p.escuroHaloStd} />
          </filter>
          <filter id="aqd-suave" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation={9} />
          </filter>
          <mask id="aqd-zona" maskUnits="userSpaceOnUse"
                x={p.zonaX - 40} y={p.zonaY - 40} width={p.zonaW + 80} height={p.zonaH + 80}>
            <rect x={p.zonaX + 6} y={p.zonaY + 6} width={p.zonaW - 12} height={p.zonaH - 12}
                  fill="#FFFFFF" filter="url(#aqd-suave)" />
          </mask>
          <mask id="aqd-pele-nova" maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
            <rect x={0} y={0} width={1920} height={1080} fill="#000000" />
            <ellipse cx={pouso.x} cy={pouso.y} rx={raio} ry={raio * 0.55} fill="#FFFFFF" />
          </mask>
          <mask id="aqd-pele-velha" maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
            <rect x={0} y={0} width={1920} height={1080} fill="#FFFFFF" />
            <ellipse cx={pouso.x} cy={pouso.y} rx={raio} ry={raio * 0.55} fill="#000000" />
          </mask>
          <radialGradient id="aqd-flash">
            <stop offset="0%" stopColor={p.corTronco} stopOpacity="0.62" />
            <stop offset="52%" stopColor={p.corTronco} stopOpacity="0.18" />
            <stop offset="100%" stopColor={p.corTronco} stopOpacity="0" />
          </radialGradient>
        </defs>

        <g mask="url(#aqd-zona)">
          <g transform={`translate(${imp.shakeX.toFixed(2)} ${imp.shakeY.toFixed(2)})`}>
            {p.escuroOp > 0.004 && (
              <>
                <g filter="url(#aqd-halo)" opacity={p.escuroHaloOp * escuro}>
                  <Desenho swMul={1.35} escura />
                </g>
                <g opacity={escuro}>
                  <Desenho swMul={1} escura />
                </g>
              </>
            )}

            <g opacity={fade}>
              <Desenho swMul={1} escura={false} />

              {flash > 0.01 && (
                <g opacity={flash}>
                  <ellipse cx={pouso.x} cy={pouso.y + p.lajeH * 0.4} rx={p.lajeW * 0.66} ry={p.lajeH * 1.5}
                           fill="url(#aqd-flash)" />
                  <path d={lg.d} fill="none" stroke={p.corNoAr} strokeWidth={LAJE.sw * 1.3}
                        strokeOpacity={0.7} strokeLinejoin="round" />
                </g>
              )}
            </g>
          </g>
        </g>
      </svg>

      {frame >= p.impactFrame && frame < p.impactFrame + 20 && (
        <div style={{ position: "absolute", inset: 0, opacity: fade, pointerEvents: "none" }}>
          <div style={{ position: "absolute", left: pouso.x + imp.shakeX, top: pouso.y + imp.shakeY, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                      colors={[p.corNoAr, p.corTronco]} count={10} spread={40} />
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const Manivela: React.FC<{ hub: Pt; r: number; giro: number; cor: string; sw: number }> = ({ hub, r, giro, cor, sw }) => (
  <g transform={`translate(${hub.x.toFixed(1)} ${hub.y.toFixed(1)})`}>
    <circle cx={0} cy={0} r={r * 0.36} fill="none" stroke={cor} strokeWidth={sw} />
    <g transform={`rotate(${giro.toFixed(1)})`}>
      <line x1={0} y1={0} x2={r} y2={0} stroke={cor} strokeWidth={sw} strokeLinecap="round" />
      <circle cx={r} cy={0} r={r * 0.22} fill="none" stroke={cor} strokeWidth={sw} />
    </g>
  </g>
);

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Glifo } from "./glifosV2";
import { Laje, lajeGeo, LajeDefs, ModuloSistema, MORTO } from "./lajeVps";

const PALCO = { w: 390, h: 440 };
const CAIXA = { x: 210, y: 330, w: 90, h: 90, r: 10 };
const BOCA = { x: CAIXA.x + CAIXA.w / 2, y: CAIXA.y };
const SILH = { ys: 60, xs: [60, 150, 240, 330], tam: 44 };

export const carteiroDoSistemaSchema = z.object({
  durF: z.number().int().default(757),
  transparent: z.boolean().default(true),
  impactFrame: z.number().int().default(738),

  zonaX: z.number().default(1470),
  zonaY: z.number().default(210),
  zonaW: z.number().default(390),
  zonaH: z.number().default(440),
  scrimOp: z.number().default(0.9),
  fadeL: z.number().default(56),
  fadeR: z.number().default(56),
  fadeT: z.number().default(48),
  fadeB: z.number().default(60),
  fadeOutF: z.number().int().default(12),

  bCaixa: z.number().int().default(12),
  bServidor: z.number().int().default(35),
  bEnvelope: z.number().int().default(78),
  bLeque: z.number().int().default(94),
  bRisco: z.number().int().default(128),
  bDissolve: z.number().int().default(163),
  bEssencial: z.number().int().default(186),

  bNasce: z.array(z.number()).default([230, 306, 362, 430]),

  bEjeta: z.array(z.number()).default([248, 332, 394, 439]),
  bRecua: z.number().int().default(489),
  bCopias: z.number().int().default(549),

  bReplay: z.array(z.number()).default([582, 614, 636, 654]),
  bJuntas: z.number().int().default(696),

  shake: z.number().default(3),
  pulse: z.number().default(0.12),
});
export const carteiroDoSistemaDefaults: z.infer<typeof carteiroDoSistemaSchema> =
  carteiroDoSistemaSchema.parse({});

const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const Mola: React.FC<{ c: number }> = ({ c }) => {
  const x0 = CAIXA.x + 20, x1 = CAIXA.x + CAIXA.w - 20;
  const yTop = CAIXA.y + 26 + 18 * c, yBot = CAIXA.y + CAIXA.h - 12;
  const n = 5;
  const pts = Array.from({ length: n * 2 + 1 }, (_, i) => {
    const t = i / (n * 2);
    return `${i % 2 ? x1 : x0} ${yTop + (yBot - yTop) * t}`;
  });
  return <polyline points={pts.join(" ")} fill="none" stroke={KIN.cyan} strokeWidth={2}
                   strokeLinejoin="round" opacity={0.9} />;
};

export const MotionCarteiroDoSistema: React.FC<z.infer<typeof carteiroDoSistemaSchema>> = ({
  durF, transparent, impactFrame,
  zonaX, zonaY, zonaW, zonaH, scrimOp, fadeL, fadeR, fadeT, fadeB, fadeOutF,
  bCaixa, bServidor, bEnvelope, bLeque, bRisco, bDissolve, bEssencial,
  bNasce, bEjeta, bRecua, bCopias, bReplay, bJuntas, shake, pulse,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake, pulse });
  const fade = ip(frame, [durF - fadeOutF, durF - 1], [1, 0]);
  const alfa = fade * ip(frame, [0, 6], [0, 1]);
  const G = "url(#carteiro-glow)";

  const pCaixa = ip(frame, [bCaixa, bCaixa + 9], [0, 1], SNAP);
  const pServ = ip(frame, [bServidor, bServidor + 8], [0, 1], OUT);
  const recua = ip(frame, [bRecua, bRecua + 12], [0, 1], OUT);
  const esc = 1 - 0.14 * recua;

  const compressao = Math.max(
    ip(frame, [bEssencial, bEssencial + 7, bEssencial + 18], [0, 0.3, 0]),
    ...bEjeta.map((e) => ip(frame, [e - 5, e - 1, e + 3], [0, 1, 0])),
    ...bReplay.map((e) => ip(frame, [e - 5, e - 1, e + 3], [0, 0.8, 0])),
  );

  const voos = [
    ...bEjeta.map((f0, i) => ({ f0, alvo: i })),
    ...bReplay.map((f0, i) => ({ f0, alvo: [1, 3, 2, 0][i]! })),
  ];
  const voo = voos.find((v) => frame >= v.f0 && frame < v.f0 + 16);
  const tVoo = voo ? ip(frame, [voo.f0, voo.f0 + 14], [0, 1], SUCK) : -1;

  const pEnvParado = frame >= bEnvelope && tVoo < 0 ? ip(frame, [bEnvelope, bEnvelope + 8], [0, 1], OUT) : 0;
  const acesoEnv = ip(frame, [bEssencial, bEssencial + 8], [0, 1], OUT);

  const opLeque = ip(frame, [bLeque, bLeque + 8], [0, 1], OUT) * (1 - ip(frame, [bDissolve, bDissolve + 12], [0, 1]));
  const pulsoRisco = 1 + 0.14 * ip(frame, [bRisco, bRisco + 5, bRisco + 18], [0, 1, 0]);

  const g = lajeGeo(120, 430, 140);

  const aparelho = (fantasma: number, dx: number, dy: number) => (
    <g opacity={fantasma} transform={`translate(${dx} ${dy})`}>
      <Laje g={g} costura={0.7 + 0.3 * Math.sin((frame / 30) * 2 * Math.PI)} sw={2.4} />
      <ModuloSistema x={g.centro.x} y={430} w={105} h={63} whats={0.9} />
      {pCaixa > 0.01 && (
        <g opacity={pCaixa} transform={`translate(${BOCA.x} ${BOCA.y + CAIXA.h / 2}) scale(${Math.min(1, pCaixa)}) translate(${-BOCA.x} ${-(BOCA.y + CAIXA.h / 2)})`}>
          <rect x={CAIXA.x} y={CAIXA.y} width={CAIXA.w} height={CAIXA.h} rx={CAIXA.r}
                fill={KIN.gold} fillOpacity={0.07} stroke={KIN.gold} strokeWidth={3} />
          <line x1={CAIXA.x + 22} y1={CAIXA.y} x2={CAIXA.x + CAIXA.w - 22} y2={CAIXA.y}
                stroke={KIN.bg} strokeWidth={6} />
          <Mola c={compressao} />
          {pServ > 0.01 && (
            <>
              <g opacity={pServ} transform={`translate(${CAIXA.x + 22} ${CAIXA.y + CAIXA.h - 22})`}>
                <Glifo nome="rack" cor={KIN.gold} tam={20} peso={2} opacidade={0.8} />
              </g>
              {[0, 1].map((k) => (
                <circle key={k} cx={CAIXA.x + CAIXA.w - 26 + k * 12} cy={CAIXA.y + CAIXA.h - 14}
                        r={3.4} fill={KIN.green} opacity={pServ * (0.5 + 0.5 * Math.abs(Math.sin(frame * 0.14 + k)))} />
              ))}
            </>
          )}
          <line x1={g.centro.x + 46} y1={410} x2={CAIXA.x} y2={CAIXA.y + CAIXA.h - 20}
                stroke={KIN.cyan} strokeWidth={2} opacity={0.55 * pCaixa} />
        </g>
      )}
    </g>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox x={zonaX} y={zonaY} w={zonaW} h={zonaH} fadeL={fadeL} fadeR={fadeR}
                fadeT={fadeT} fadeB={fadeB} op={scrimOp * alfa} />
      <AbsoluteFill style={{ opacity: alfa }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
          <defs><GlowDefs id="carteiro-glow" std={3.5} /></defs>
          <LajeDefs id="carteiro" />
          <g transform={`translate(${zonaX + imp.shakeX} ${zonaY + imp.shakeY})`}>
            <g transform={`translate(${PALCO.w / 2} ${PALCO.h / 2}) scale(${esc}) translate(${-PALCO.w / 2} ${-PALCO.h / 2})`}>
              {frame >= bCopias && (
                <>
                  {aparelho(0.3 * ip(frame, [bCopias, bCopias + 12], [0, 1]), 22, -18)}
                  {aparelho(0.18 * ip(frame, [bCopias + 6, bCopias + 18], [0, 1]), 44, -36)}
                </>
              )}
              {aparelho(1, 0, 0)}

              {opLeque > 0.01 && (
                <g opacity={opLeque} style={{ filter: `blur(${ip(frame, [bDissolve, bDissolve + 12], [0, 4])}px)` }}>
                  {Array.from({ length: 12 }, (_, k) => {
                    const a = -Math.PI / 2 + (k - 5.5) * 0.17;
                    const r = 96;
                    const p = ip(frame, [bLeque + k, bLeque + k + 8], [0, 1], OUT);
                    return (
                      <g key={k} opacity={0.35 * p}
                         transform={`translate(${BOCA.x + Math.cos(a) * r * p} ${BOCA.y + Math.sin(a) * r * p})`}>
                        <Glifo nome="envelope" cor={KIN.cyan} tam={16} peso={2} />
                      </g>
                    );
                  })}
                  <g transform={`translate(${BOCA.x} ${BOCA.y - 60}) scale(${pulsoRisco}) translate(${-BOCA.x} ${-(BOCA.y - 60)})`}>
                    <line x1={BOCA.x - 116} y1={BOCA.y - 12} x2={BOCA.x + 116} y2={BOCA.y - 112}
                          stroke={KIN.red} strokeWidth={5} strokeLinecap="round" opacity={0.95} />
                  </g>
                </g>
              )}

              {pEnvParado > 0.01 && (
                <g opacity={pEnvParado} transform={`translate(${BOCA.x} ${BOCA.y - 20})`}
                   filter={acesoEnv > 0.5 ? G : undefined}>
                  <Glifo nome="envelope" cor={acesoEnv > 0.5 ? KIN.gold : KIN.paper} tam={28} peso={2} />
                </g>
              )}
              {voo && tVoo >= 0 && tVoo < 1 && (() => {
                const ax = SILH.xs[voo.alvo]!, ay = SILH.ys;
                const x = BOCA.x + (ax - BOCA.x) * tVoo;
                const y = BOCA.y - 20 + (ay - (BOCA.y - 20)) * tVoo - 70 * Math.sin(Math.PI * tVoo);
                return (
                  <g transform={`translate(${x} ${y})`} style={{ filter: `blur(${Math.sin(Math.PI * tVoo) * 2.4}px)` }}>
                    <Glifo nome="envelope" cor={KIN.gold} tam={28} peso={2} filtro={G} />
                  </g>
                );
              })()}

              {[0, 1, 2, 3].map((i) => {
                const nasce = ip(frame, [bNasce[i]!, bNasce[i]! + 9], [0, 1], OUT);
                if (nasce <= 0.01) return null;
                const chegou = ip(frame, [bEjeta[i]! + 12, bEjeta[i]! + 20], [0, 1], OUT);
                const x = SILH.xs[i]!, y = SILH.ys;
                const rep = bReplay[[3, 0, 2, 1][i]!]!;
                const pulsa = 1 + 0.16 * Math.max(
                  ip(frame, [rep, rep + 16, rep + 26], [0, 1, 0]),
                  ip(frame, [bJuntas, bJuntas + 6, bJuntas + 20], [0, 1, 0]),
                );
                const cor = i === 3 && chegou > 0.5 ? KIN.green : chegou > 0.5 ? KIN.gold : MORTO;
                return (
                  <g key={i} transform={`translate(${x} ${y}) scale(${pulsa})`}
                     opacity={nasce} filter={chegou > 0.5 ? G : undefined}>
                    {i === 2 && chegou > 0.02 && (
                      <circle r={SILH.tam * 0.52 * chegou} fill={KIN.gold} opacity={0.22} />
                    )}
                    <Glifo nome={i === 2 ? "avatar" : "silhueta"} cor={cor} tam={SILH.tam} peso={2.2}
                           opacidade={chegou > 0.5 ? 1 : 0.75} />
                    {i === 1 && (
                      <g transform="translate(16 14)">
                        <Glifo nome="cadeado" cor={chegou > 0.5 ? KIN.gold : MORTO} tam={18} peso={2.2} />
                        {chegou > 0.4 && (
                          <g opacity={ip(frame, [bEjeta[1]! + 14, bEjeta[1]! + 20], [0, 1])}>
                            <Glifo nome="chave" cor={KIN.gold} tam={22} peso={2} />
                          </g>
                        )}
                      </g>
                    )}
                    {i === 3 && chegou > 0.02 && (
                      <path d={`M-13 2 L-4 11 L14 -10`} fill="none" stroke={KIN.green} strokeWidth={4}
                            strokeLinecap="round" strokeLinejoin="round"
                            pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - chegou)} />
                    )}
                  </g>
                );
              })}

              {frame >= impactFrame && frame < impactFrame + 22 && (
                <>
                  <circle cx={BOCA.x} cy={CAIXA.y + CAIXA.h / 2} r={70 * imp.flash * 2.4}
                          fill={KIN.gold} opacity={0.4 * imp.flash * 2.4} />
                  {Array.from({ length: 10 }, (_, k) => {
                    const a = (k / 10) * Math.PI * 2;
                    const d = ip(frame, [impactFrame, impactFrame + 18], [0, 90], OUT);
                    const o = ip(frame, [impactFrame, impactFrame + 4, impactFrame + 18], [0, 1, 0]);
                    return <circle key={k} cx={BOCA.x + Math.cos(a) * d} cy={CAIXA.y + CAIXA.h / 2 + Math.sin(a) * d}
                                   r={3.4} fill={KIN.gold} opacity={o} />;
                  })}
                </>
              )}
            </g>
          </g>
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Glifo } from "./glifosV2";
import { MORTO } from "./lajeVps";

const FOLHA = { x: 840, y: 330, w: 610, h: 130, argolasY: 318, celW: 120, celH: 130, n: 5 };
const BALAO = { x: 980, y: 230, w: 160, h: 48 };
const NUCLEO = { x: 1380, y: 572, r: 32 };
const FANTASMA = { x: 1000, y: 572, r: 20 };

export const nocaoDeTempoSchema = z.object({
  durF: z.number().int().default(338),
  transparent: z.boolean().default(true),
  impactFrame: z.number().int().default(170),

  rotuloHoje: z.string().default(""),
  rotuloAmanha: z.string().default(""),
  rotuloHora: z.string().default(""),
  corpoDia: z.number().default(34),
  corpoHora: z.number().default(30),

  zonaX: z.number().default(800),
  zonaY: z.number().default(140),
  zonaW: z.number().default(690),
  zonaH: z.number().default(510),
  scrimOp: z.number().default(0.86),
  fadeL: z.number().default(46),
  fadeR: z.number().default(46),
  fadeT: z.number().default(40),
  fadeB: z.number().default(52),
  fadeOutF: z.number().int().default(13),

  bBalao: z.number().int().default(12),
  bHora: z.number().int().default(38),
  bFolha: z.number().int().default(80),
  bHoje: z.number().int().default(91),
  bPino: z.number().int().default(109),
  bAmanha: z.number().int().default(158),
  bEtiqueta: z.number().int().default(178),
  bRelogio: z.number().int().default(208),
  bFantasma: z.number().int().default(292),
  bAgora: z.number().int().default(324),

  shake: z.number().default(3),
  pulse: z.number().default(0.12),
});
export const nocaoDeTempoDefaults: z.infer<typeof nocaoDeTempoSchema> = nocaoDeTempoSchema.parse({});

const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);
const celX = (i: number) => FOLHA.x + FOLHA.celW * i + FOLHA.celW / 2;

export const MotionNocaoDeTempo: React.FC<z.infer<typeof nocaoDeTempoSchema>> = ({
  durF, transparent, impactFrame, rotuloHoje, rotuloAmanha, rotuloHora, corpoDia, corpoHora,
  zonaX, zonaY, zonaW, zonaH, scrimOp, fadeL, fadeR, fadeT, fadeB, fadeOutF,
  bBalao, bHora, bFolha, bHoje, bPino, bAmanha, bEtiqueta, bRelogio, bFantasma, bAgora,
  shake, pulse,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake, pulse });
  const fade = ip(frame, [durF - fadeOutF, durF - 1], [1, 0]);
  const alfa = fade * ip(frame, [0, 14], [0, 1]);
  const G = "url(#tempo-glow)";

  const pBalao = ip(frame, [bBalao, bBalao + 10], [0, 1], OUT);
  const entraBalao = (1 - pBalao) * -260;
  const pFolha = ip(frame, [bFolha, bFolha + 12], [0, 1], OUT);

  const encaixa = ip(frame, [impactFrame - 10, impactFrame], [0, 1], SUCK);
  const alvoX = celX(2), alvoY = FOLHA.y + 34;
  const bx = BALAO.x + entraBalao + (alvoX - BALAO.x) * encaixa;
  const by = BALAO.y + (alvoY - BALAO.y) * encaixa;
  const escBalao = 1 - 0.42 * encaixa;

  const pPino = ip(frame, [bPino, bPino + 8], [0, 1], SUCK);
  const quiquePino = ip(frame, [bPino + 8, bPino + 10, bPino + 14], [0, -5, 0]);
  const pEtiqueta = ip(frame, [bEtiqueta, bEtiqueta + 12], [0, 1], SNAP);
  const pSeta = ip(frame, [bRelogio, bRelogio + 12], [0, 1], OUT);
  const pNucleo = ip(frame, [bRelogio, bRelogio + 10], [0, 1], SNAP);
  const ponteiro = ip(frame, [bRelogio + 4, bRelogio + 18], [0, 360], OUT);
  const pFant = ip(frame, [bFantasma, bFantasma + 10], [0, 1], OUT) * (1 - ip(frame, [bAgora, bAgora + 8], [0, 1]));
  const treme = frame >= bFantasma && frame < bFantasma + 12 ? Math.sin(frame * 3.2) * 3 : 0;
  const verde = ip(frame, [bAgora, bAgora + 6, bAgora + 12, bAgora + 18, bAgora + 24], [0, 1, 0, 1, 0]);
  const mostrador = ip(frame, [bHora, bHora + 12], [0, 1], SNAP);

  const Etiqueta: React.FC<{ x: number; y: number; t: string; corpo: number; cor: string; op: number }> =
    ({ x, y, t, corpo, cor, op }) => {
      if (!t.trim() || op <= 0.01) return null;
      const linhas = t.split(" ");
      return (
        <text x={x} y={y} textAnchor="middle" opacity={op}
              style={{ fontFamily: "Inter, system-ui, sans-serif", fontWeight: 800, fontSize: corpo, fill: cor }}>
          {linhas.map((l, k) => (
            <tspan key={k} x={x} dy={k === 0 ? 0 : corpo * 1.05}>{l}</tspan>
          ))}
        </text>
      );
    };

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox x={zonaX} y={zonaY} w={zonaW} h={zonaH} fadeL={fadeL} fadeR={fadeR}
                fadeT={fadeT} fadeB={fadeB} op={scrimOp * alfa} />
      <AbsoluteFill style={{ opacity: alfa }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
          <defs><GlowDefs id="tempo-glow" std={3.5} /></defs>
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>

            {pFolha > 0.01 && (
              <g transform={`translate(0 ${treme})`}>
                <line x1={FOLHA.x} y1={FOLHA.argolasY} x2={FOLHA.x + FOLHA.w * pFolha} y2={FOLHA.argolasY}
                      stroke={KIN.gold} strokeWidth={3} strokeLinecap="round" />
                {Array.from({ length: 6 }, (_, k) => (
                  <circle key={k} cx={FOLHA.x + 50 + k * 102} cy={FOLHA.argolasY - 6} r={7} fill="none"
                          stroke={KIN.gold} strokeWidth={2.4}
                          opacity={ip(frame, [bFolha + k, bFolha + k + 8], [0, 0.95], OUT)} />
                ))}
                {Array.from({ length: FOLHA.n }, (_, i) => {
                  const p = ip(frame, [bFolha + 4 + i * 2, bFolha + 12 + i * 2], [0, 1], OUT);
                  const marcada = i === 1 || i === 2;
                  const cor = i === 1 ? KIN.cyan : i === 2 ? KIN.gold : MORTO;
                  return (
                    <rect key={i} x={FOLHA.x + i * FOLHA.celW} y={FOLHA.y} width={FOLHA.celW} height={FOLHA.celH}
                          fill={marcada ? cor : "none"} fillOpacity={marcada ? 0.08 : 0}
                          stroke={cor} strokeWidth={2.2} opacity={p * (marcada ? 1 : 0.88)} />
                  );
                })}
                <Etiqueta x={celX(1)} y={FOLHA.y + 66} t={rotuloHoje} corpo={corpoDia} cor={KIN.cyan}
                          op={ip(frame, [bHoje, bHoje + 8], [0, 1], OUT)} />
                <Etiqueta x={celX(2)} y={FOLHA.y + 66} t={rotuloAmanha} corpo={corpoDia} cor={KIN.gold}
                          op={ip(frame, [bAmanha, bAmanha + 8], [0, 1], OUT)} />
                <Etiqueta x={celX(2)} y={FOLHA.y + 125} t={rotuloHora} corpo={corpoHora}
                          cor={KIN.gold} op={pEtiqueta} />
              </g>
            )}

            {pPino > 0.01 && (
              <g opacity={pPino} filter={G}
                 transform={`translate(${celX(1)} ${FOLHA.y + 20 + quiquePino - 46 * (1 - pPino)})`}>
                <Glifo nome="pinolocal" cor={KIN.cyan} tam={40} peso={2.2} />
              </g>
            )}
            {pPino > 0.9 && (
              <circle cx={celX(1)} cy={FOLHA.y + 34} r={16 + 10 * Math.abs(Math.sin(frame * 0.1))}
                      fill="none" stroke={KIN.cyan} strokeWidth={2} opacity={0.5} />
            )}

            {pSeta > 0.01 && (
              <g opacity={pSeta}>
                <path d={`M${celX(1) + 30} ${FOLHA.y + FOLHA.celH + 28} L${celX(2) - 26 - 14 * (1 - pSeta)} ${FOLHA.y + FOLHA.celH + 28}`}
                      stroke={KIN.gold} strokeWidth={3} strokeLinecap="round" />
                <path d={`M${celX(2) - 40} ${FOLHA.y + FOLHA.celH + 20} L${celX(2) - 26} ${FOLHA.y + FOLHA.celH + 28} L${celX(2) - 40} ${FOLHA.y + FOLHA.celH + 36}`}
                      fill="none" stroke={KIN.gold} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}

            {pBalao > 0.01 && (
              <g opacity={pBalao} transform={`translate(${bx} ${by}) scale(${escBalao})`}
                 style={{ filter: `blur(${encaixa > 0.02 && encaixa < 0.98 ? 2.4 : 0}px)` }}>
                <rect x={-BALAO.w / 2} y={-BALAO.h / 2} width={BALAO.w} height={BALAO.h} rx={16}
                      fill={KIN.green} fillOpacity={0.14} stroke={KIN.green} strokeWidth={2.6} />
                {[0, 1, 2].map((k) => (
                  <rect key={k} x={-BALAO.w / 2 + 16} y={-14 + k * 10} width={(BALAO.w - 74) * (k === 1 ? 0.7 : 1)}
                        height={4} rx={2} fill={KIN.green} opacity={0.55} />
                ))}
                {mostrador > 0.01 && (
                  <g transform={`translate(${BALAO.w / 2 - 24} 0) scale(${Math.min(1, mostrador)})`}
                     opacity={1 - pEtiqueta}>
                    <circle r={12} fill="none" stroke={KIN.gold} strokeWidth={2.2} />
                    <line x1={0} y1={0} x2={0} y2={-8} stroke={KIN.gold} strokeWidth={2.2} strokeLinecap="round" />
                    <line x1={0} y1={0} x2={5} y2={3} stroke={KIN.gold} strokeWidth={2.2} strokeLinecap="round" />
                  </g>
                )}
              </g>
            )}

            {pNucleo > 0.01 && (
              <g opacity={pNucleo} transform={`translate(${NUCLEO.x} ${NUCLEO.y}) scale(${1 + 0.14 * verde})`}
                 filter={G}>
                <circle r={NUCLEO.r} fill={verde > 0.3 ? KIN.green : KIN.cyan} fillOpacity={0.12}
                        stroke={verde > 0.3 ? KIN.green : KIN.cyan} strokeWidth={2.8} />
                <circle r={NUCLEO.r * 0.58} fill="none" stroke={verde > 0.3 ? KIN.green : KIN.cyan} strokeWidth={2} />
                <line x1={0} y1={0} x2={0} y2={-NUCLEO.r * 0.5}
                      stroke={verde > 0.3 ? KIN.green : KIN.cyan} strokeWidth={2.6} strokeLinecap="round"
                      transform={`rotate(${ponteiro})`} />
                <line x1={0} y1={0} x2={NUCLEO.r * 0.34} y2={0}
                      stroke={verde > 0.3 ? KIN.green : KIN.cyan} strokeWidth={2.2} strokeLinecap="round" />
              </g>
            )}

            {pFant > 0.01 && (
              <g opacity={pFant * 0.4} transform={`translate(${FANTASMA.x} ${FANTASMA.y})`}>
                <circle r={FANTASMA.r} fill="none" stroke={MORTO} strokeWidth={2.4} strokeDasharray="6 5" />
                <circle r={FANTASMA.r * 0.55} fill="none" stroke={MORTO} strokeWidth={1.8} />
              </g>
            )}
          </g>
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

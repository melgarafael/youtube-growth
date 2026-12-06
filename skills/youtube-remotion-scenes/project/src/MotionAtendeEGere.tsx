import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Funil, faixaCentro, funilGeo } from "./funilEstagios";
import { TILE, Tile, TimeDefs, glow as glowId } from "./timeAgencia";
import { dBolha } from "./kitEnxameLoja";

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

export const atendeEGereSchema = z.object({
  durF: z.number().int(),
  transparent: z.boolean(),
  impactFrame: z.number().int(),
  zx: z.number(), zy: z.number(), zw: z.number(), zh: z.number(),
  scrimOp: z.number(),
  scrimFadeL: z.number(), scrimFadeR: z.number(), scrimFadeT: z.number(), scrimFadeB: z.number(),
  fadeOutF: z.number().int(),
  bolhaX: z.number(), tileXp: z.number(), parY: z.number(), tileEscala: z.number(),
  funilCx: z.number(), funilTopo: z.number(), funilEscala: z.number(),
  kanbanCy: z.number(),
  corBase: z.string(), corPulso: z.string(), corViva: z.string(), corMorta: z.string(),
});
export const atendeEGereDefaults: z.infer<typeof atendeEGereSchema> = {
  durF: 174, transparent: true, impactFrame: 97,
  zx: 1020, zy: 300, zw: 470, zh: 700,
  scrimOp: 0.8, scrimFadeL: 30, scrimFadeR: 24, scrimFadeT: 24, scrimFadeB: 30,
  fadeOutF: 4,
  bolhaX: 1110, tileXp: 1400, parY: 400, tileEscala: 0.6,
  funilCx: 1255, funilTopo: 600, funilEscala: 0.55,
  kanbanCy: 740,
  corBase: KIN.gold, corPulso: KIN.cyan, corViva: KIN.green, corMorta: "#5A6470",
};

export const MotionAtendeEGere: React.FC<z.infer<typeof atendeEGereSchema>> = ({
  durF, transparent, impactFrame, zx, zy, zw, zh,
  scrimOp, scrimFadeL, scrimFadeR, scrimFadeT, scrimFadeB, fadeOutF,
  bolhaX, tileXp, parY, tileEscala, funilCx, funilTopo, funilEscala, kanbanCy,
  corBase, corPulso, corViva, corMorta,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 2, pulse: 0.1 });
  const fade = c01(ip(frame, [durF - fadeOutF, durF - 1], [1, 0]));
  const entra = c01(ip(frame, [0, 6], [0, 1], OUT));
  const vivo = fade * entra;
  const g = "url(#ag-glow)";

  const B = { par: 12, pulso1: 28, responde: 49, desprende: 81, pousa: 97, cascata: 119, gira: 163 };

  const nasce = c01(ip(frame, [B.par, B.par + 9], [0, 1], SNAP));
  const responde = c01(ip(frame, [B.responde, B.responde + 4], [0, 1], OUT));
  const segunda = c01(ip(frame, [B.responde + 2, B.responde + 10], [0, 1], SNAP));

  const ciclo = frame >= B.responde ? ((frame - B.responde) % 30) / 30 : -1;
  const idaBeat = frame >= B.pulso1 && frame < B.responde ? (frame - B.pulso1) / (B.responde - B.pulso1) : -1;
  const t = ciclo >= 0 ? ciclo : idaBeat;
  const sentido = ciclo >= 0 ? (Math.floor((frame - B.responde) / 30) % 2 === 0 ? 1 : -1) : 1;
  const pulX = sentido > 0 ? bolhaX + (tileXp - bolhaX) * c01(t) : tileXp + (bolhaX - tileXp) * c01(t);

  const geo = funilGeo(funilCx, funilTopo, funilEscala, 9);
  const bocaY = geo.topoY;
  const f1 = faixaCentro(geo, 0);
  const f2 = faixaCentro(geo, 1);
  const cai = c01(ip(frame, [B.desprende, B.pousa], [0, 1], SUCK));
  const solidifica = c01(ip(frame, [B.desprende, B.desprende + 8], [0, 1], OUT));
  const cardX = bolhaX + (funilCx - bolhaX) * cai;
  const cardY = parY + 24 + (bocaY + 14 - (parY + 24)) * cai;
  const desceFaixa = c01(ip(frame, [B.cascata + 6, B.cascata + 16], [0, 1], SNAP));

  const funilP = c01(ip(frame, [B.desprende + 6, B.pousa], [0, 1], OUT));
  const acesas = Array.from({ length: 9 }, (_, i) => {
    const casc = ip(frame, [B.cascata + i, B.cascata + i + 3, B.cascata + i + 14], [0, 1, 0.12]);
    const primeira = i === 0 ? ip(frame, [B.pousa, B.pousa + 3, B.pousa + 14], [0, 1, 0.12]) : 0;
    return c01(Math.max(casc, primeira));
  });
  const giro = c01(ip(frame, [B.gira, B.gira + 7], [0, 1], SNAP));
  const flashGiro = ip(frame, [B.gira + 5, B.gira + 7, B.gira + 14], [0, 1, 0]);

  const colX = funilCx - 420 / 2 + 1 * (40 + (420 - 9 * 40) / 8) + 20;
  const alvo = desceFaixa > 0.5 ? f2 : f1;
  const cardPos = {
    x: (cai >= 1 ? alvo.x : cardX) + ((colX) - (cai >= 1 ? alvo.x : cardX)) * giro,
    y: (cai >= 1 ? alvo.y : cardY) + (kanbanCy - 46 - (cai >= 1 ? alvo.y : cardY)) * giro,
  };
  const ric = ip(frame, [B.pousa, B.pousa + 3, B.pousa + 9], [0, -7, 0]);

  return (
    <AbsoluteFill style={transparent ? undefined : { backgroundColor: KIN.bg }}>
      {scrimOp > 0.005 ? (
        <ScrimBox x={zx} y={zy} w={zw} h={zh}
          fadeL={scrimFadeL} fadeR={scrimFadeR} fadeT={scrimFadeT} fadeB={scrimFadeB}
          op={scrimOp * vivo} />
      ) : null}

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs><GlowDefs id="ag-glow" std={3} /></defs>
        <TimeDefs id="ag" />

        <g opacity={vivo} transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
          {nasce > 0.01 ? (
            <g opacity={c01(nasce * 1.4)}>
              <line x1={bolhaX + 62} y1={parY} x2={tileXp - TILE.tam * tileEscala / 2 - 6} y2={parY}
                stroke={corMorta} strokeWidth={2} opacity={0.7} />
              <g transform={`translate(${bolhaX} ${parY}) scale(${nasce})  translate(${-bolhaX} ${-parY})`}>
                <path d={dBolha(bolhaX, parY, 120, 64, 10)} fill={corViva} fillOpacity={0.16}
                  stroke={corViva} strokeWidth={2.4} strokeLinejoin="round" filter={g} />
                <line x1={bolhaX - 40} y1={parY - 10} x2={bolhaX + 34} y2={parY - 10} stroke={corViva} strokeWidth={4} strokeLinecap="round" opacity={0.75} />
                <line x1={bolhaX - 40} y1={parY + 8} x2={bolhaX + 10} y2={parY + 8} stroke={corViva} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
              </g>
              {segunda > 0.01 ? (
                <g opacity={c01(segunda * 1.4)} transform={`translate(${bolhaX} ${parY + 72}) scale(${Math.min(1.06, segunda)}) translate(${-bolhaX} ${-(parY + 72)})`}>
                  <path d={dBolha(bolhaX + 8, parY + 72, 100, 52, 9)} fill={corBase} fillOpacity={0.16}
                    stroke={corBase} strokeWidth={2.2} strokeLinejoin="round" />
                  <line x1={bolhaX - 30} y1={parY + 68} x2={bolhaX + 32} y2={parY + 68} stroke={corBase} strokeWidth={3.4} strokeLinecap="round" opacity={0.7} />
                </g>
              ) : null}
              <g>
                <rect x={tileXp - TILE.tam * tileEscala / 2 - 5} y={parY - TILE.tam * tileEscala / 2 - 5}
                  width={TILE.tam * tileEscala + 10} height={TILE.tam * tileEscala + 10}
                  rx={TILE.r * tileEscala + 5} fill="none" stroke={corPulso}
                  strokeWidth={2.4} strokeOpacity={0.85 - 0.35 * responde} filter={g} />
                <Tile agente="comercial" x={tileXp} y={parY} escala={tileEscala * nasce}
                  estado={responde > 0.5 ? "ativo" : "apagado"} p={nasce}
                  filtro={glowId("ag")} glowOp={responde} />
              </g>
              {t >= 0 && t <= 1 ? (
                <circle cx={pulX} cy={parY} r={5} fill={sentido > 0 ? corPulso : corBase} filter={g}
                  opacity={0.9 * c01(ip(t, [0, 0.08, 0.9, 1], [0, 1, 1, 0]))} />
              ) : null}
            </g>
          ) : null}

          {funilP > 0.01 ? (
            <g opacity={funilP}>
              <Funil geo={geo} p={funilP} cor={corBase} aceso={1} acesas={acesas} fillOp={0.08}
                giro={giro} kanban={{ cx: funilCx, cy: kanbanCy }} glow={flashGiro} />
            </g>
          ) : null}

          {solidifica > 0.01 ? (
            <g opacity={c01(solidifica * 1.5)}
               style={cai > 0.05 && cai < 0.94 ? { filter: "blur(2px)" } : undefined}>
              <g transform={`translate(${cardPos.x} ${cardPos.y + (cai >= 1 ? ric : 0)}) rotate(${90 * giro}) scale(${1 + imp.pulse * 0.5})`}>
                <rect x={-30} y={-20} width={60} height={40} rx={5} fill={corBase}
                  fillOpacity={0.14 * solidifica} stroke={corBase} strokeWidth={2.2} />
                <line x1={-18} y1={-6} x2={18} y2={-6} stroke={corBase} strokeWidth={3} strokeLinecap="round" opacity={0.8} />
                <line x1={-18} y1={6} x2={4} y2={6} stroke={corBase} strokeWidth={3} strokeLinecap="round" opacity={0.6} />
              </g>
            </g>
          ) : null}
        </g>

        {imp.flash > 0.005 || flashGiro > 0.02 ? (
          <rect x={zx} y={zy} width={zw} height={zh} fill={corBase}
            opacity={(imp.flash * 0.4 + flashGiro * 0.18) * vivo} style={{ mixBlendMode: "screen" }} />
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

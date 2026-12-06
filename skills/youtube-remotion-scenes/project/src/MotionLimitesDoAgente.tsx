import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Tile } from "./timeAgencia";

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const TILE = { x: 235, y: 330 };
const CERCA = { x: 120, y: 215, w: 230, h: 230, r: 14 };
const MEDIDOR = { cx: 235, cy: 530, r: 62 };
const FITA = { x0: 62, x1: 410, y: 660, h: 26, n: 24, aceso: [8, 16] as const };
const PULSOS = [
  { col: 11, atrasa: 0 },
  { col: 3, atrasa: 8 },
  { col: 20, atrasa: 16 },
  { col: 13, atrasa: 24 },
  { col: 1, atrasa: 32 },
  { col: 22, atrasa: 40 },
];

export const limitesDoAgenteSchema = z.object({
  durF: z.number().int(),
  transparent: z.boolean(),
  impactFrame: z.number().int(),
  zx: z.number(), zy: z.number(), zw: z.number(), zh: z.number(),
  scrimOp: z.number(),
  scrimFadeL: z.number(), scrimFadeR: z.number(), scrimFadeT: z.number(), scrimFadeB: z.number(),
  fadeOutF: z.number().int(),
  corBase: z.string(), corPulso: z.string(), corMorta: z.string(),
});
export const limitesDoAgenteDefaults: z.infer<typeof limitesDoAgenteSchema> = {
  durF: 136, transparent: true, impactFrame: 24,
  zx: 30, zy: 150, zw: 410, zh: 800,
  scrimOp: 0.7, scrimFadeL: 24, scrimFadeR: 60, scrimFadeT: 40, scrimFadeB: 60,
  fadeOutF: 10,
  corBase: KIN.gold, corPulso: KIN.cyan, corMorta: "#5A6470",
};

export const MotionLimitesDoAgente: React.FC<z.infer<typeof limitesDoAgenteSchema>> = ({
  durF, transparent, impactFrame, zx, zy, zw, zh,
  scrimOp, scrimFadeL, scrimFadeR, scrimFadeT, scrimFadeB, fadeOutF,
  corBase, corPulso, corMorta,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 1.8, pulse: 0.06, flashDur: 7 });

  const fade = c01(ip(frame, [durF - fadeOutF, durF - 1], [1, 0]));
  const entra = c01(ip(frame, [0, 5], [0, 1], OUT));
  const vivo = fade * entra;
  const glow = "url(#lm-glow)";

  const F = { medidor: 12, janela: 38, antiban: 46, consent: 77, saida: 113, tile: 124 };

  const medP = c01(ip(frame, [F.medidor, F.medidor + 6], [0, 1], OUT));
  const sobe = ip(frame, [F.medidor + 2, impactFrame], [0, 1], OUT);
  const quica = ip(frame, [impactFrame, impactFrame + 4, impactFrame + 9, impactFrame + 14, impactFrame + 20],
    [0, -0.13, 0.05, -0.04, 0]);
  const ang = -90 + 150 * c01(sobe + quica);

  const fitaP = c01(ip(frame, [F.janela, F.janela + 10], [0, 1], OUT));
  const acesoP = c01(ip(frame, [F.antiban, F.antiban + 8], [0, 1], OUT));
  const passo = (FITA.x1 - FITA.x0) / FITA.n;
  const colX = (i: number) => FITA.x0 + i * passo + passo / 2;

  const vao = c01(ip(frame, [F.consent, F.saida + 10], [0, 1], OUT));
  const setaFora = c01(ip(frame, [F.saida, F.saida + 8], [0, 1], OUT));
  const pulsaTile = ip(frame, [F.tile - 3, F.tile, F.tile + 10], [0, 1, 0]);

  return (
    <AbsoluteFill style={transparent ? undefined : { backgroundColor: KIN.bg }}>
      {scrimOp > 0.005 ? (
        <ScrimBox x={zx} y={zy} w={zw} h={zh}
          fadeL={scrimFadeL} fadeR={scrimFadeR} fadeT={scrimFadeT} fadeB={scrimFadeB}
          op={scrimOp * vivo} />
      ) : null}

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs><GlowDefs id="lm-glow" std={3} /></defs>

        <g opacity={vivo} transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
          {(() => {
            const abertura = 62 * vao;
            const yMeio = CERCA.y + CERCA.h / 2;
            const xd = CERCA.x + CERCA.w;
            return (
              <g stroke={corPulso} strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.9}>
                <path d={`M${xd} ${CERCA.y + CERCA.r} V${yMeio - abertura / 2}`} />
                <path d={`M${xd} ${yMeio + abertura / 2} V${CERCA.y + CERCA.h - CERCA.r}`} />
                <path
                  d={`M${xd} ${CERCA.y + CERCA.r} A${CERCA.r} ${CERCA.r} 0 0 0 ${xd - CERCA.r} ${CERCA.y} ` +
                    `H${CERCA.x + CERCA.r} A${CERCA.r} ${CERCA.r} 0 0 0 ${CERCA.x} ${CERCA.y + CERCA.r} ` +
                    `V${CERCA.y + CERCA.h - CERCA.r} A${CERCA.r} ${CERCA.r} 0 0 0 ${CERCA.x + CERCA.r} ${CERCA.y + CERCA.h} ` +
                    `H${xd - CERCA.r} A${CERCA.r} ${CERCA.r} 0 0 0 ${xd} ${CERCA.y + CERCA.h - CERCA.r}`} />
                {setaFora > 0.02 ? (
                  <g opacity={setaFora}>
                    <line x1={xd + 6} y1={yMeio} x2={xd + 42} y2={yMeio} />
                    <path d={`M${xd + 30} ${yMeio - 9} L${xd + 44} ${yMeio} L${xd + 30} ${yMeio + 9}`} />
                  </g>
                ) : null}
              </g>
            );
          })()}

          <g transform={`translate(0 0)`}>
            <Tile agente="suporte" estado="vivo" p={1} x={TILE.x} y={TILE.y}
              escala={1 + 0.1 * pulsaTile + imp.pulse * 0.5} filtro={glow} />
          </g>

          {medP > 0.01 ? (
            <g opacity={medP}>
              <path d={`M${MEDIDOR.cx - MEDIDOR.r} ${MEDIDOR.cy} A${MEDIDOR.r} ${MEDIDOR.r} 0 0 1 ${MEDIDOR.cx + MEDIDOR.r} ${MEDIDOR.cy}`}
                fill="none" stroke={corBase} strokeOpacity={0.45} strokeWidth={3} strokeLinecap="round" />
              {(() => {
                const a = (60 * Math.PI) / 180;
                const dx = Math.cos(a - Math.PI / 2), dy = Math.sin(a - Math.PI / 2);
                return (
                  <line x1={MEDIDOR.cx + dx * (MEDIDOR.r - 12)} y1={MEDIDOR.cy + dy * (MEDIDOR.r - 12)}
                    x2={MEDIDOR.cx + dx * (MEDIDOR.r + 14)} y2={MEDIDOR.cy + dy * (MEDIDOR.r + 14)}
                    stroke={corBase} strokeWidth={4} strokeLinecap="round" filter={glow} />
                );
              })()}
              <line x1={MEDIDOR.cx} y1={MEDIDOR.cy}
                x2={MEDIDOR.cx + Math.cos((ang * Math.PI) / 180) * (MEDIDOR.r - 10)}
                y2={MEDIDOR.cy + Math.sin((ang * Math.PI) / 180) * (MEDIDOR.r - 10)}
                stroke={corPulso} strokeWidth={3.2} strokeLinecap="round" filter={glow} />
              <circle cx={MEDIDOR.cx} cy={MEDIDOR.cy} r={6} fill={corPulso} />
            </g>
          ) : null}

          {fitaP > 0.01 ? (
            <g opacity={fitaP}>
              {Array.from({ length: FITA.n }, (_, i) => {
                const dentro = i >= FITA.aceso[0] && i <= FITA.aceso[1];
                const p = c01(ip(frame, [F.janela + i * 0.5, F.janela + i * 0.5 + 6], [0, 1]));
                return (
                  <rect key={`b${i}`} x={FITA.x0 + i * passo + 1} y={FITA.y - FITA.h / 2}
                    width={passo - 2} height={FITA.h} rx={2}
                    fill={dentro ? corBase : corMorta}
                    fillOpacity={(dentro ? 0.14 + 0.5 * acesoP : 0.1) * p}
                    stroke={dentro ? corBase : corMorta}
                    strokeOpacity={(dentro ? 0.5 + 0.45 * acesoP : 0.4) * p} strokeWidth={1.4} />
                );
              })}
              {PULSOS.map((p, k) => {
                const f0 = F.antiban + p.atrasa;
                const t = c01(ip(frame, [f0, f0 + 14], [0, 1], OUT));
                if (t <= 0.01) return null;
                const dentro = p.col >= FITA.aceso[0] && p.col <= FITA.aceso[1];
                const yFim = dentro ? FITA.y + FITA.h / 2 + 24 : FITA.y - FITA.h / 2 - 6;
                const y = TILE.y + 56 + (yFim - (TILE.y + 56)) * t;
                const espera = !dentro && t > 0.98;
                const resp = espera ? 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(frame / 5 + k)) : 1;
                return (
                  <circle key={`pl${k}`} cx={colX(p.col)} cy={y} r={5}
                    fill={dentro ? corPulso : corMorta} opacity={0.9 * resp}
                    filter={dentro ? glow : undefined} />
                );
              })}
            </g>
          ) : null}
        </g>

        {imp.flash > 0.005 ? (
          <rect x={zx} y={zy} width={zw} height={zh} fill={corBase}
            opacity={imp.flash * 0.32 * vivo} style={{ mixBlendMode: "screen" }} />
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Glifo } from "./glifosV2";
import { BlocoDeNotas, Ficha, FICHAS, Fita, gradeXY, linhaXY } from "./fichasSupabase";

export const quatroFichasSchema = z.object({
  durF: z.number().int().default(219),
  transparent: z.boolean().default(true),
  estado: z.enum(["slots", "chavesString"]).default("slots"),
  impactFrame: z.number().int().default(154),

  zonaX: z.number().default(1500),
  zonaY: z.number().default(300),
  zonaW: z.number().default(290),
  zonaH: z.number().default(350),
  scrimOp: z.number().default(0.9),
  fadeL: z.number().default(48),
  fadeR: z.number().default(48),
  fadeT: z.number().default(44),
  fadeB: z.number().default(52),
  fadeOutF: z.number().int().default(9),

  bSalta: z.number().int().default(12),
  bTrava: z.number().int().default(19),
  bPrimeira: z.number().int().default(52),
  bCursor: z.number().int().default(118),
  bSegunda: z.number().int().default(183),

  bVazada: z.number().int().default(52),
  bMestra: z.number().int().default(77),
  bSobem: z.number().int().default(98),
  bBloco: z.number().int().default(119),
  bGuarda1: z.number().int().default(128),
  bGuarda2: z.number().int().default(154),
  bGuarda3: z.number().int().default(174),
  bQuarta: z.number().int().default(200),
  bConnect: z.number().int().default(229),
  bFita: z.number().int().default(299),
  bPlugue: z.number().int().default(314),
  bTomada: z.number().int().default(344),
  bPulso: z.number().int().default(382),
  bPulsoInv: z.number().int().default(424),
  staggerF: z.number().int().default(2),

  shake: z.number().default(2.4),
  pulse: z.number().default(0.1),
});
export const quatroFichasDefaults: z.infer<typeof quatroFichasSchema> = quatroFichasSchema.parse({});

const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

export const MotionQuatroFichas: React.FC<z.infer<typeof quatroFichasSchema>> = ({
  durF, transparent, estado, impactFrame,
  zonaX, zonaY, zonaW, zonaH, scrimOp, fadeL, fadeR, fadeT, fadeB, fadeOutF,
  bSalta, bTrava, bPrimeira, bCursor, bSegunda,
  bVazada, bMestra, bSobem, bBloco, bGuarda1, bGuarda2, bGuarda3, bQuarta, bConnect,
  bFita, bPlugue, bTomada, bPulso, bPulsoInv, staggerF,
  shake, pulse,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake, pulse });
  const fade = ip(frame, [durF - fadeOutF, durF - 1], [1, 0]);
  const entra = ip(frame, [0, 5], [0, 1]);
  const alfa = fade * entra;
  const G = "url(#fichas-glow)";
  const shakeT = `translate(${imp.shakeX} ${imp.shakeY})`;

  let corpo: React.ReactNode = null;

  if (estado === "slots") {
    const C = FICHAS.grade.cilindro;
    const pCil = ip(frame, [0, 9], [0, 1], OUT);
    const pulsaCil = 1 + 0.12 * ip(frame, [9, 14, 22], [0, 1, 0]);
    const pPino = ip(frame, [impactFrame - 8, impactFrame], [0, 1], SNAP);
    corpo = (
      <g transform={shakeT}>
        <g opacity={pCil} transform={`translate(${C.x} ${C.y}) scale(${pulsaCil})`}>
          <Glifo nome={FICHAS.glifos.cilindro} cor={KIN.cyan} tam={C.tam} peso={2.2} filtro={G} />
        </g>
        {[0, 1, 2, 3].map((i) => {
          const f0 = bSalta + i * staggerF;
          const nasce = ip(frame, [f0, f0 + 8], [0, 1], OUT);
          if (nasce <= 0.01) return null;
          const trava = ip(frame, [bTrava + i * staggerF, bTrava + i * staggerF + 8], [0, 1], SNAP);
          const alvo = gradeXY(i);
          const x = C.x + (alvo.x - C.x) * trava;
          const y = C.y + (alvo.y - C.y) * trava;
          const aceso = i === 0
            ? ip(frame, [bPrimeira, bPrimeira + 6, bPrimeira + 20], [0, 1, 0.45])
            : i === 1 ? ip(frame, [bSegunda, bSegunda + 6, bSegunda + 20], [0, 1, 0.4]) : 0;
          const conteudo = i === 0 && pPino > 0.5 ? "pino" : "vazia";
          return (
            <g key={i} transform={i === 0 && pPino > 0.02 && pPino < 1
              ? `translate(${x} ${y}) scale(${1 + 0.1 * pPino}) translate(${-x} ${-y})` : undefined}>
              <Ficha x={x} y={y} conteudo={conteudo} p={nasce * (1 + 0.12 * (1 - trava))}
                     aceso={aceso} glow={G} />
            </g>
          );
        })}
        {frame >= bCursor && (() => {
          const a = gradeXY(0), b = gradeXY(1);
          const desce = ip(frame, [bCursor, bCursor + 10], [0, 1], OUT);
          const vai = ip(frame, [bSegunda, bSegunda + 12], [0, 1], OUT);
          const x = a.x + 22 + (b.x - a.x) * vai;
          const y = a.y + 40 - 26 * desce + (b.y - a.y) * vai;
          return (
            <g opacity={0.85 * desce} transform={`translate(${x} ${y})`}>
              <Glifo nome={FICHAS.glifos.cursor} cor={KIN.paper} tam={20} peso={2} />
            </g>
          );
        })()}
      </g>
    );
  }

  if (estado === "chavesString") {
    const L = FICHAS.linha;
    const rePose = ip(frame, [0, 8], [0, 1], SUCK);
    const dx = (1 - rePose) * 300;
    const dy = (1 - rePose) * -420;
    const pBloco = ip(frame, [bBloco, bBloco + 9], [0, 1], OUT);
    const guardas = [bGuarda1, bGuarda2, bGuarda3];
    const marcas = guardas.filter((g) => frame >= g + 9).length;
    const pisca = frame >= bBloco ? guardas.reduce((m, g) => Math.max(m, ip(frame, [g + 7, g + 10, g + 18], [0, 1, 0])), 0) : 0;
    const pFita = ip(frame, [bFita, bFita + 15], [0, 1], SUCK);
    const pPlugue = ip(frame, [bPlugue, bPlugue + 8], [0, 1], SNAP);
    const morfe = ip(frame, [bPlugue, bPlugue + 8], [0, 1]);
    const pulso = frame >= bPulso && frame < bPulso + 12 ? ip(frame, [bPulso, bPulso + 12], [0, 1])
      : frame >= bPulsoInv && frame < bPulsoInv + 12 ? ip(frame, [bPulsoInv, bPulsoInv + 12], [0, 1]) : -1;
    const inverso = frame >= bPulsoInv;
    const fitaX0 = L.cilindro.x + 26;
    const fitaW = linhaXY(3).x + 14 - fitaX0;
    return (
      <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
        <ScrimBox x={zonaX} y={zonaY} w={zonaW} h={zonaH} fadeL={fadeL} fadeR={fadeR}
                  fadeT={fadeT} fadeB={fadeB} op={scrimOp * alfa} />
        <AbsoluteFill style={{ opacity: alfa }}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
            <defs><GlowDefs id="fichas-glow" std={3.5} /></defs>
            <g transform={`${shakeT} translate(${dx} ${dy})`}>
              <g transform={`translate(${L.cilindro.x} ${L.cilindro.y})`}>
                <Glifo nome={FICHAS.glifos.cilindro} cor={KIN.cyan} tam={L.cilindro.tam} peso={2.2} filtro={G} />
              </g>
              {frame >= bTomada && (
                <g opacity={ip(frame, [bTomada, bTomada + 8], [0, 1], OUT)}
                   transform={`translate(${L.cilindro.x} ${L.cilindro.y + 40})`}>
                  <Glifo nome={FICHAS.glifos.tomada} cor={KIN.cyan} tam={24} peso={2}
                         filtro={frame >= bTomada + 8 && frame < bTomada + 20 ? G : undefined} />
                </g>
              )}
              {pFita > 0.01 && (
                <Fita x0={fitaX0} y={L.y} w={fitaW} p={pFita} celulas={4}
                      vao={{ estado: "vazio", w: 74, fx: 0.52 }}
                      plugue={pPlugue} pulso={pulso} pulsoInverso={inverso} glow={G} />
              )}
              {[0, 1, 2, 3].map((i) => {
                const pos = linhaXY(i);
                const conteudo = i === 0 ? "pino"
                  : i === 1 ? (frame >= bVazada + 6 ? "chaveVazada" : "vazia")
                  : i === 2 ? (frame >= bMestra + 6 ? "chaveMestra" : "vazia") : "vazia";
                const guardada = i < 3 ? ip(frame, [guardas[i]!, guardas[i]! + 9], [0, 1], SUCK) : 0;
                if (i < 3 && guardada > 0.99) return null;
                if (i === 3 && morfe > 0.99) return null;
                const sobe = i < 3 ? ip(frame, [bSobem, bSobem + 8], [0, 6], OUT) : 0;
                const desliza = i === 3 ? ip(frame, [bConnect, bConnect + 10], [0, 20], OUT) : 0;
                const bx = L.bloco.x + 26, by = L.bloco.y + 60;
                const x = pos.x + (bx - pos.x) * guardada + desliza;
                const y = pos.y - sobe + (by - pos.y) * guardada;
                const nasceu = i === 1 ? ip(frame, [bVazada, bVazada + 8], [0, 1], SNAP)
                  : i === 2 ? ip(frame, [bMestra, bMestra + 8], [0, 1], SNAP) : 1;
                const piscaVaga = i === 3 && frame >= bQuarta
                  ? 0.45 + 0.55 * Math.abs(Math.sin((frame - bQuarta) * 0.16)) : 0;
                return (
                  <Ficha key={i} x={x} y={y} conteudo={conteudo}
                         p={(1 - guardada * 0.75) * (1 + 0.1 * (1 - nasceu))}
                         aceso={i === 1 || i === 2 ? ip(frame, [i === 1 ? bVazada : bMestra, (i === 1 ? bVazada : bMestra) + 6, (i === 1 ? bVazada : bMestra) + 22], [0, 1, 0.3]) : 0}
                         piscando={piscaVaga} op={i === 3 ? 1 - morfe : 1} glow={G} />
                );
              })}
              {pBloco > 0.01 && (
                <BlocoDeNotas x={L.bloco.x} y={L.bloco.y} w={L.bloco.w} h={L.bloco.h}
                              marcas={marcas} p={pBloco} pisca={pisca} glow={G} />
              )}
            </g>
          </svg>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox x={zonaX} y={zonaY} w={zonaW} h={zonaH} fadeL={fadeL} fadeR={fadeR}
                fadeT={fadeT} fadeB={fadeB} op={scrimOp * alfa} />
      <AbsoluteFill style={{ opacity: alfa }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
          <defs><GlowDefs id="fichas-glow" std={3.5} /></defs>
          {corpo}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, SNAP, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Glifo } from "./glifosV2";
import { MORTO } from "./lajeVps";

const ARCO = 270;
const ARCO0 = 225;

const MARCAS = 11;

export const botaoNoMaximoSchema = z.object({
  durF: z.number().int().default(246),
  transparent: z.boolean().default(true),
  impactFrame: z.number().int().default(12),

  rotulo: z.string().default(""),
  corpoRotulo: z.number().default(38),

  placaX: z.number().default(330),
  placaY: z.number().default(520),
  placaW: z.number().default(420),
  placaH: z.number().default(300),
  scrimOp: z.number().default(0.94),
  fadeL: z.number().default(52),
  fadeR: z.number().default(52),
  fadeT: z.number().default(46),
  fadeB: z.number().default(58),
  fadeOutF: z.number().int().default(10),

  knob1X: z.number().default(430),
  knob2X: z.number().default(620),
  knobY: z.number().default(660),
  knobR: z.number().default(48),

  bGira1: z.number().int().default(12),
  bLacre1: z.number().int().default(82),
  bGira2: z.number().int().default(193),
  bRotulo: z.number().int().default(202),
  bLacre2: z.number().int().default(209),

  shake: z.number().default(2.2),
  pulse: z.number().default(0.1),
});
export const botaoNoMaximoDefaults: z.infer<typeof botaoNoMaximoSchema> = botaoNoMaximoSchema.parse({});

const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const Knob: React.FC<{
  x: number; y: number; r: number; p: number; giro: number; travado: number; lacre: number;
  respiro: number; glow: string;
}> = ({ x, y, r, p, giro, travado, lacre, respiro, glow }) => {
  const ang = ARCO0 + ARCO * giro;
  const corFim = travado > 0.5 ? KIN.green : KIN.gold;
  return (
    <g transform={`translate(${x} ${y}) scale(${respiro})`} filter={travado > 0.5 ? glow : undefined}>
      <circle r={r} fill={KIN.gold} fillOpacity={0.06} stroke={KIN.gold} strokeWidth={3}
              pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - p)} />
      {Array.from({ length: MARCAS }, (_, k) => {
        const a = ((ARCO0 + (ARCO / (MARCAS - 1)) * k) * Math.PI) / 180;
        const ultima = k === MARCAS - 1;
        const c = ultima && travado > 0.5 ? KIN.green : ultima ? KIN.gold : MORTO;
        const r0 = r + 7, r1 = r + (ultima ? 19 : 14);
        return (
          <line key={k} x1={Math.sin(a) * r0} y1={-Math.cos(a) * r0}
                x2={Math.sin(a) * r1} y2={-Math.cos(a) * r1}
                stroke={c} strokeWidth={ultima ? 4 : 2.4} strokeLinecap="round"
                opacity={p * (ultima ? 1 : 0.8)} />
        );
      })}
      <line x1={0} y1={0} x2={Math.sin((ang * Math.PI) / 180) * (r - 10)}
            y2={-Math.cos((ang * Math.PI) / 180) * (r - 10)}
            stroke={corFim} strokeWidth={4.5} strokeLinecap="round" opacity={p} />
      <circle r={5} fill={corFim} opacity={p} />
      {travado > 0.02 && (
        <circle r={r + 26 - 12 * travado} fill="none" stroke={KIN.green} strokeWidth={2.6}
                opacity={0.75 * travado * (1 - 0.3 * travado)} />
      )}
      {lacre > 0.02 && (
        <g transform={`translate(0 ${-r - 34 + 34 * lacre}) scale(${Math.min(1, lacre)})`}>
          <Glifo nome="lacre" cor={KIN.green} tam={28} peso={2.2} filtro={glow} />
        </g>
      )}
    </g>
  );
};

export const MotionBotaoNoMaximo: React.FC<z.infer<typeof botaoNoMaximoSchema>> = ({
  durF, transparent, impactFrame, rotulo, corpoRotulo,
  placaX, placaY, placaW, placaH,
  scrimOp, fadeL, fadeR, fadeT, fadeB, fadeOutF,
  knob1X, knob2X, knobY, knobR,
  bGira1, bLacre1, bGira2, bRotulo, bLacre2, shake, pulse,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const imp = useImpact(frame, fps, impactFrame, { shake, pulse });
  const fade = ip(frame, [durF - fadeOutF, durF - 1], [1, 0]);
  const alfa = fade * ip(frame, [0, 5], [0, 1]);
  const G = "url(#knob-glow)";

  const p = ip(frame, [0, 8], [0, 1], OUT);

  const giro1 = ip(frame, [bGira1 - 13, bGira1 + 1], [0, 1], SNAP);
  const giro2 = ip(frame, [bGira2, bGira2 + 14], [0, 1], SNAP);
  const trav1 = ip(frame, [bGira1 - 1, bGira1 + 6], [0, 1], OUT);
  const trav2 = ip(frame, [bGira2 + 12, bGira2 + 19], [0, 1], OUT);
  const lac1 = ip(frame, [bLacre1, bLacre1 + 9], [0, 1], SNAP);
  const lac2 = ip(frame, [bLacre2, bLacre2 + 9], [0, 1], SNAP);
  const ric1 = 1 + 0.05 * ip(frame, [bGira1 + 1, bGira1 + 5, bGira1 + 12], [0, 1, 0]);
  const resp = 1 + 0.02 * Math.sin((frame / 30) * 1.2 * Math.PI * 2);
  const pRot = ip(frame, [bRotulo, bRotulo + 8], [0, 1], SNAP);

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox x={placaX} y={placaY} w={placaW} h={placaH} fadeL={fadeL} fadeR={fadeR}
                fadeT={fadeT} fadeB={fadeB} op={scrimOp * alfa} />
      <AbsoluteFill style={{ opacity: alfa }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
          <defs><GlowDefs id="knob-glow" std={3.5} /></defs>
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
          <Knob x={knob1X} y={knobY} r={knobR} p={p} giro={giro1} travado={trav1} lacre={lac1}
                respiro={ric1 * resp} glow={G} />
          <Knob x={knob2X} y={knobY} r={knobR} p={p} giro={giro2} travado={trav2} lacre={lac2}
                respiro={resp} glow={G} />
          {rotulo.trim() !== "" && pRot > 0.01 && (
            <text x={knob2X} y={knobY + knobR + 62} textAnchor="middle" opacity={pRot}
                  style={{ fontFamily: "Inter, system-ui, sans-serif", fontWeight: 600,
                           fontSize: corpoRotulo, fill: KIN.gold }}>
              {rotulo}
            </text>
          )}
          </g>
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

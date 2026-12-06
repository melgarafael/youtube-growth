import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, useImpact } from "./fx";
import { celulaXY, Regua, Traco, useFade } from "./kitAgenda";
import { Caixa, FlashLocal, Palco, parseCaixa } from "./zonaAgenda";
import { Glifo } from "./glifosV2";

const F_PALAVRA = 12;

const BEATS = {
  vertical: { b1: -41, b2: -24, espinha: +7 },
  horizontal: { b1: -12, b2: 0, espinha: +14 },
} as const;

const SLOTS = {
  vertical: { col0: [1, 4], col1: [2] },
  horizontal: { col0: [2, 6], col1: [] as number[] },
} as const;

export const agendaNegocioSchema = z.object({
  durF: z.number().default(110),
  impactFrame: z.number().default(83),
  transparent: z.boolean().optional(),
  anchor: z.string().default("40,180,460,900"),
  eixo: z.enum(["vertical", "horizontal"]).default("vertical"),
  fadeOutF: z.number().default(11),
  scrimIntensity: z.number().default(0.9),
  slotW: z.number().default(180),
  slotH: z.number().default(62),
  slotGap: z.number().default(8),
  slots: z.number().default(8),

  colunas: z.number().default(2),
  colunaX: z.array(z.number()).default([20, 220]),
  colunaTopY: z.number().default(90),

  fitaX: z.number().default(21),
  fitaY: z.number().default(200),

  estruturaStroke: z.number().default(2),
  corEstrutura: z.string().default("#5A6470"),
  corBloco: z.string().default(KIN.gold),
  corEspinha: z.string().default(KIN.cyan),
  espinhaW: z.number().default(3),
  glifos: z.array(z.string()).default(["pulso", "bisturi", "chave-porta"]),
  glifoStroke: z.number().default(3),
  glifoW: z.number().default(40),
  rotulos: z.array(z.string()).default([]),
});
type Props = z.infer<typeof agendaNegocioSchema>;

const CAIXA_PADRAO: Caixa = [40, 180, 460, 900];

const Bloco: React.FC<{
  c: { x: number; y: number; w: number; h: number };
  t: number;
  tGlifo: number;
  vem: [number, number];
  cor: string; glifo: string; glifoW: number; glifoStroke: number;
}> = ({ c, t, tGlifo, vem, cor, glifo, glifoW, glifoStroke }) => {
  if (t <= 0) return null;
  const dx = vem[0] * (1 - t);
  const dy = vem[1] * (1 - t);

  const vel = Math.max(0, 1 - t) ;
  return (
    <g transform={`translate(${dx} ${dy})`}>
      {[3, 2, 1].map((k) => (
        <rect key={k} x={c.x + (vem[0] * vel * k) / 9} y={c.y + (vem[1] * vel * k) / 9}
              width={c.w} height={c.h} rx={2}
              fill={cor} fillOpacity={0.12 * vel} stroke="none" />
      ))}
      <rect x={c.x} y={c.y} width={c.w} height={c.h} rx={2}
            fill={cor} fillOpacity={0.26} stroke={cor} strokeWidth={2.4} />
      {tGlifo > 0.01 && (
        <g opacity={tGlifo}>
          <Glifo nome={glifo} cor={cor} tam={glifoW * (0.7 + 0.3 * tGlifo)}
                 x={c.x + c.w / 2} y={c.y + c.h / 2} peso={(glifoStroke / glifoW) * 24} />
        </g>
      )}
    </g>
  );
};

export const MotionAgendaDoNegocio: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);
  const fade = useFade(p.durF, p.fadeOutF);
  const vert = p.eixo === "vertical";
  const B = BEATS[p.eixo];
  const S = SLOTS[p.eixo];

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: 3.0, pulse: vert ? 0.14 : 0.15,
  });

  const geo0 = vert
    ? { x: p.colunaX[0] ?? 20, y: p.colunaTopY, eixo: "vertical" as const, w: p.slotW, h: p.slotH, gap: p.slotGap }
    : { x: p.fitaX, y: p.fitaY, eixo: "horizontal" as const, w: p.slotW, h: p.slotH, gap: p.slotGap };
  const geo1 = { ...geo0, x: p.colunaX[1] ?? 220 };

  const pRegua = interpolate(frame, [F_PALAVRA, F_PALAVRA + p.slots * 1.5], [0, 1], clamp);

  const respira = interpolate(
    Math.sin((frame - (p.impactFrame + B.b1)) * 0.28), [-1, 1], [0, 1], clamp);
  const pulso = frame > p.impactFrame + B.b1 ? respira : 0;

  const chegada = (f0: number) =>
    interpolate(frame, [f0 - 7, f0], [0, 1], { ...clamp, easing: SNAP });

  const tCol1 = vert
    ? interpolate(frame, [p.impactFrame - 7, p.impactFrame], [0, 1], { ...clamp, easing: SNAP })
    : 0;
  const col1Dy = 240 * (1 - tCol1);

  const fEsp = p.impactFrame + B.espinha;
  const pEsp = interpolate(frame, [fEsp, fEsp + 10], [0, 1], { ...clamp, easing: OUT });

  const espX = vert ? ((geo0.x + p.slotW) + geo1.x) / 2 : 0;
  const alturaCol = p.slots * (p.slotH + p.slotGap) - p.slotGap;
  const larguraFita = p.slots * (p.slotW + p.slotGap) - p.slotGap;
  const espY = vert ? 0 : p.fitaY + p.slotH + 14;

  const foco: [number, number, number, number] = vert
    ? [geo0.x - 14, p.colunaTopY - 14, (geo1.x + p.slotW) - geo0.x + 28, alturaCol + 28]
    : [p.fitaX - 14, p.fitaY - 16, larguraFita + 28, p.slotH + 46];

  const picoAbs = vert
    ? { x: caixa[0] + geo1.x + p.slotW / 2, y: caixa[1] + p.colunaTopY + alturaCol / 2 }
    : { x: caixa[0] + celulaXY(S.col0[1], geo0).x + p.slotW / 2, y: caixa[1] + p.fitaY + p.slotH / 2 };

  const scrimOp = interpolate(frame, [F_PALAVRA - 2, F_PALAVRA + 6], [0, 1], clamp) * fade;

  const glifoDe = (i: number) => p.glifos[i] ?? "";

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Palco caixa={caixa} foco={foco} intensity={p.scrimIntensity} margem={[18, 14]}
             scrimOp={scrimOp} shakeX={shakeX} shakeY={shakeY}>
        <g opacity={fade}
           transform={`translate(${(geo0.x + (vert ? p.slotW : larguraFita) / 2)} ${(geo0.y + (vert ? alturaCol : p.slotH) / 2)}) scale(${1 + pulse}) translate(${-(geo0.x + (vert ? p.slotW : larguraFita) / 2)} ${-(geo0.y + (vert ? alturaCol : p.slotH) / 2)})`}>
          <Regua {...geo0} n={p.slots} p={pRegua} pulso={pulso} preenchidos={[]}
                 stroke={p.estruturaStroke} cor={p.corEstrutura} />
          {S.col0.map((s, i) => {
            const f0 = p.impactFrame + (i === 0 ? B.b1 : B.b2);
            return (
              <Bloco key={s} c={celulaXY(s, geo0)} t={chegada(f0)} tGlifo={chegada(f0 + 3)}
                     vem={vert ? [-140, 0] : [0, -170]}
                     cor={p.corBloco} glifo={glifoDe(i)} glifoW={p.glifoW} glifoStroke={p.glifoStroke} />
            );
          })}
        </g>

        {vert && tCol1 > 0 && (
          <g opacity={fade} transform={`translate(0 ${col1Dy})`}>
            {[3, 2, 1].map((k) => (
              <g key={k} opacity={0.13 * (1 - tCol1)} transform={`translate(0 ${(col1Dy * k) / 8})`}>
                <Regua {...geo1} n={p.slots} p={1} preenchidos={[]} stroke={p.estruturaStroke} cor={p.corBloco} />
              </g>
            ))}
            <Regua {...geo1} n={p.slots} p={1} pulso={0} preenchidos={[]}
                   stroke={p.estruturaStroke} cor={p.corEstrutura} />
            {S.col1.map((s) => (
              <Bloco key={s} c={celulaXY(s, geo1)} t={1} tGlifo={interpolate(frame, [p.impactFrame - 4, p.impactFrame + 3], [0, 1], clamp)}
                     vem={[0, 0]} cor={p.corBloco} glifo={glifoDe(2)} glifoW={p.glifoW} glifoStroke={p.glifoStroke} />
            ))}
          </g>
        )}

        {pEsp > 0 && (
          <g opacity={fade}>
            {vert ? (
              <Traco x1={espX} y1={p.colunaTopY} x2={espX} y2={p.colunaTopY + alturaCol * pEsp}
                     w={p.espinhaW} cor={p.corEspinha} halo />
            ) : (
              <Traco x1={p.fitaX} y1={espY} x2={p.fitaX + larguraFita * pEsp} y2={espY}
                     w={p.espinhaW} cor={p.corEspinha} halo />
            )}
          </g>
        )}
      </Palco>

      <div style={{ position: "absolute", left: picoAbs.x, top: picoAbs.y, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                  colors={[p.corBloco, p.corEspinha]} count={12} spread={vert ? 130 : 120} />
      </div>
      <FlashLocal x={picoAbs.x} y={picoAbs.y} r={vert ? 300 : 220}
                  opacity={flash * (vert ? 0.86 : 0.81) * fade} color={p.corBloco} />
    </AbsoluteFill>
  );
};

export const agendaNegocioDefaults: Props = {
  durF: 110,
  impactFrame: 83,
  transparent: true,
  anchor: "40,180,460,900",
  eixo: "vertical",
  fadeOutF: 11,
  scrimIntensity: 0.9,
  slotW: 180, slotH: 62, slotGap: 8, slots: 8,
  colunas: 2, colunaX: [20, 220], colunaTopY: 90,
  fitaX: 21, fitaY: 200,
  estruturaStroke: 2,
  corEstrutura: "#5A6470",
  corBloco: KIN.gold,
  corEspinha: KIN.cyan,
  espinhaW: 3,
  glifos: ["pulso", "bisturi", "chave-porta"],
  glifoStroke: 3,
  glifoW: 40,
  rotulos: [],
};

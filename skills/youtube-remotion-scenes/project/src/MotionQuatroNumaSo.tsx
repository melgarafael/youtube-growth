import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet } from "./fx";
import { CONVERGENCIA, convergir, Regua, Traco, useEncontro, useFade } from "./kitAgenda";
import { Caixa, FlashLocal, Palco, parseCaixa } from "./zonaAgenda";
import { Glifo } from "./glifosV2";

const CAIXA_PADRAO: Caixa = [40, 180, 460, 900];

const ESPINHA_X = 210;
const ESPINHA_Y0 = 90;
const ESPINHA_Y1 = 670;
const RAMO_W = 100;
const RAMO_H = 123;
const RAMO = [
  { lado: -1, y: 100 },
  { lado: +1, y: 250 },
  { lado: -1, y: 400 },
  { lado: +1, y: 520 },
] as const;
const ramoX = (lado: number) => (lado < 0 ? ESPINHA_X - 14 - RAMO_W : ESPINHA_X + 14);

export const quatroNumaSoSchema = z.object({
  durF: z.number().default(49),
  impactFrame: z.number().default(25),
  transparent: z.boolean().optional(),
  anchor: z.string().default("40,180,460,900"),
  fadeOutF: z.number().default(11),
  scrimIntensity: z.number().default(0.9),
  colunasFantasma: z.number().default(3),
  fantasmaW: z.number().default(100),
  fantasmaStroke: z.number().default(1.5),
  fantasmaOp: z.number().default(0.45),
  fantasmaGlifos: z.array(z.string()).default(["pulso", "chave-porta", "balao-fala"]),
  colunaNovaW: z.number().default(180),
  colunaNovaStroke: z.number().default(2.5),
  colunaNovaGlifo: z.string().default("chip"),
  slotW: z.number().default(180),
  slotH: z.number().default(62),
  convergeEasing: z.string().default("SUCK"),
  convergeF: z.number().default(CONVERGENCIA.frames.e05),
  convergeFlash: z.number().default(CONVERGENCIA.flashPico),
  espinhaW: z.number().default(6),
  corEspinha: z.string().default(KIN.green),
  corColunaNova: z.string().default(KIN.gold),
  corFantasma: z.string().default("#5A6470"),
  rotulos: z.array(z.string()).default([]),
});
type Props = z.infer<typeof quatroNumaSoSchema>;

export const MotionQuatroNumaSo: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);
  const fade = useFade(p.durF, p.fadeOutF);
  const { flash, shakeX, shakeY, pulse } = useEncontro(frame, fps, p.impactFrame);

  const t = convergir(frame, p.impactFrame, p.convergeF);

  const geoF = { x: 0, y: 0, eixo: "vertical" as const, w: p.fantasmaW, h: 34, gap: 5 };
  const geoN = { x: 0, y: 0, eixo: "vertical" as const, w: p.colunaNovaW, h: p.slotH, gap: 8 };
  const hF = 8 * (34 + 5) - 5;
  const hN = 5 * (p.slotH + 8) - 8;

  const fFantasma = 5;
  const fNova = 12;

  const entraF = (i: number) =>
    interpolate(frame, [fFantasma + i * 2, fFantasma + i * 2 + 6], [0, 1], { ...clamp, easing: OUT });
  const entraN = interpolate(frame, [fNova, fNova + 6], [0, 1], { ...clamp, easing: OUT });

  const pEsp = interpolate(frame, [p.impactFrame - 3, p.impactFrame + 3], [0, 1], { ...clamp, easing: OUT });

  const bombeia = frame > p.impactFrame + 8 ? Math.max(0, Math.sin((frame - p.impactFrame - 8) * 0.42)) : 0;
  const luzT = interpolate(frame, [p.impactFrame + 9, p.impactFrame + 20], [0, 1], clamp);
  const luzY = ESPINHA_Y1 - (ESPINHA_Y1 - ESPINHA_Y0 + 60) * luzT;

  const colunas = [
    ...Array.from({ length: p.colunasFantasma }, (_, i) => ({
      fantasma: true as const,
      x0: 4 + i * 48, y0: 240, w: p.fantasmaW, h: hF,
      glifo: p.fantasmaGlifos[i] ?? "",
      entra: entraF(i),
      cor: p.corFantasma,
      stroke: p.fantasmaStroke,
      geo: geoF, n: 8,
      preenchidos: [] as number[],
      dyEntrada: 0, dxEntrada: -60,
    })),
    {
      fantasma: false as const,
      x0: 225, y0: 190, w: p.colunaNovaW, h: hN,
      glifo: p.colunaNovaGlifo,
      entra: entraN,
      cor: p.corColunaNova,
      stroke: p.colunaNovaStroke,
      geo: geoN, n: 5,
      preenchidos: [3],
      dyEntrada: -200, dxEntrada: 0,
    },
  ];

  const foco: [number, number, number, number] = [0, 84, 412, 586];
  const espAbs = { x: caixa[0] + ESPINHA_X, y: caixa[1] + (ESPINHA_Y0 + ESPINHA_Y1) / 2 };
  const scrimOp = interpolate(frame, [fFantasma - 2, fFantasma + 6], [0, 1], clamp) * fade;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Palco caixa={caixa} foco={foco} intensity={p.scrimIntensity} margem={[16, 14]}
             scrimOp={scrimOp} shakeX={shakeX} shakeY={shakeY}>
        {pEsp > 0 && (
          <g opacity={fade}>
            <Traco x1={ESPINHA_X} y1={ESPINHA_Y1} x2={ESPINHA_X} y2={ESPINHA_Y0} p={pEsp}
                   w={p.espinhaW + 1.4 * bombeia} cor={p.corEspinha} halo />
            {luzT > 0 && luzT < 1 && (
              <Traco x1={ESPINHA_X} y1={luzY + 42} x2={ESPINHA_X} y2={luzY - 42}
                     w={p.espinhaW + 4} cor="#EAFFF2" opacity={0.85 * (1 - luzT)} />
            )}
          </g>
        )}

        {colunas.map((c, i) => {
          if (c.entra <= 0) return null;
          const r = RAMO[i];
          const xf = ramoX(r.lado);
          const sxf = RAMO_W / c.w;
          const syf = RAMO_H / c.h;

          const x = interpolate(t, [0, 1], [c.x0 + c.dxEntrada * (1 - c.entra), xf], clamp);
          const y = interpolate(t, [0, 1], [c.y0 + c.dyEntrada * (1 - c.entra), r.y], clamp);
          const sx = interpolate(t, [0, 1], [1, sxf], clamp);
          const sy = interpolate(t, [0, 1], [1, syf], clamp);
          const veloc = t > 0 && t < 1 ? 1 : 0;
          const dxBlur = (xf - c.x0) * 0.06 * veloc;
          const gx = interpolate(t, [0, 1], [c.x0 + c.w / 2, xf + (r.lado < 0 ? -34 : RAMO_W + 34)], clamp);
          const gy = interpolate(t, [0, 1], [c.y0 - 30, r.y + RAMO_H / 2], clamp);
          const gTam = c.fantasma ? 46 : 52;
          return (
            <g key={i} opacity={fade * c.entra}>
              <g opacity={c.fantasma ? p.fantasmaOp + (1 - p.fantasmaOp) * t * 0.5 : 1}>
              {veloc > 0 && [3, 2, 1].map((k) => (
                <g key={k} opacity={0.14}
                   transform={`translate(${x - dxBlur * k} ${y}) scale(${sx} ${sy})`}>
                  <Regua {...c.geo} n={c.n} p={1} preenchidos={c.preenchidos}
                         stroke={c.stroke} cor={c.cor} corBloco={c.cor} />
                </g>
              ))}
              <g transform={`translate(${x} ${y}) scale(${sx * (1 + pulse)} ${sy * (1 + pulse)})`}>
                <Regua {...c.geo} n={c.n} p={c.entra} preenchidos={c.preenchidos}
                       stroke={c.stroke} cor={c.cor} corBloco={c.cor} />
              </g>
              </g>
              <Glifo nome={c.glifo} cor={c.fantasma ? KIN.ink : p.corColunaNova}
                     tam={gTam} x={gx} y={gy} opacidade={c.fantasma ? 0.92 : 1} />
            </g>
          );
        })}
      </Palco>

      <div style={{ position: "absolute", left: espAbs.x, top: espAbs.y, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                  colors={[p.corEspinha, p.corColunaNova]}
                  count={CONVERGENCIA.ricochetN} spread={CONVERGENCIA.ricochetSpread} />
      </div>
      <FlashLocal x={espAbs.x} y={espAbs.y} r={330}
                  opacity={(flash / CONVERGENCIA.flashPico) * p.convergeFlash * fade}
                  color={p.corEspinha} />
    </AbsoluteFill>
  );
};

export const quatroNumaSoDefaults: Props = {
  durF: 49,
  impactFrame: 25,
  transparent: true,
  anchor: "40,180,460,900",
  fadeOutF: 11,
  scrimIntensity: 0.9,
  colunasFantasma: 3,
  fantasmaW: 100,
  fantasmaStroke: 1.5,
  fantasmaOp: 0.45,
  fantasmaGlifos: ["pulso", "chave-porta", "balao-fala"],
  colunaNovaW: 180,
  colunaNovaStroke: 2.5,
  colunaNovaGlifo: "chip",
  slotW: 180,
  slotH: 62,
  convergeEasing: "SUCK",
  convergeF: CONVERGENCIA.frames.e05,
  convergeFlash: CONVERGENCIA.flashPico,
  espinhaW: 6,
  corEspinha: KIN.green,
  corColunaNova: KIN.gold,
  corFantasma: "#5A6470",
  rotulos: [],
};

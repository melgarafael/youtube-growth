import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, useImpact } from "./fx";
import { Arco, pontoNoArco, Traco, useFade } from "./kitAgenda";
import { Caixa, FlashLocal, Palco, parseCaixa } from "./zonaAgenda";
import { Glifo } from "./glifosV2";

const PULSOS = [-8, 3, 14, 25, 36, 47, 58, 69, 80, 91];
const T_HORIZ = 9;
const T_STUB = 5;
const T_ARCO = 17;

export const chamaAtendenteSchema = z.object({
  durF: z.number().default(108),
  impactFrame: z.number().default(32),
  transparent: z.boolean().optional(),
  anchor: z.string().default("120,200,800,1000"),

  foco: z.string().default("40,186,620,392"),
  fadeOutF: z.number().default(11),
  scrimIntensity: z.number().default(0.92),
  clienteX: z.number().default(78),
  linhaY: z.number().default(520),
  corteX: z.number().default(262),
  noX: z.number().default(400),
  noTam: z.number().default(78),
  humanoX: z.number().default(588),
  humanoY: z.number().default(268),
  humanoTam: z.number().default(80),
  arcoTopoY: z.number().default(214),
  corCliente: z.string().default(KIN.green),
  corIa: z.string().default(KIN.cyan),
  corHumano: z.string().default(KIN.gold),
  corCorte: z.string().default(KIN.red),
  corMorta: z.string().default("#48525F"),
  rotulos: z.array(z.string()).default([]),
});
type Props = z.infer<typeof chamaAtendenteSchema>;

const CAIXA_PADRAO: Caixa = [120, 200, 800, 1000];
const FOCO_PADRAO: Caixa = [40, 186, 620, 392];

export const MotionChamaAtendente: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);
  const fade = useFade(p.durF, p.fadeOutF);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: 3.8, pulse: 0.16,
  });

  const xIni = p.clienteX + 40;
  const xNo = p.noX - p.noTam / 2 - 4;
  const A: [number, number] = [p.corteX, p.linhaY];
  const C: [number, number] = [p.humanoX, p.humanoY + p.humanoTam / 2 + 6];

  const fCorte = p.impactFrame;

  const tCorte = interpolate(frame, [fCorte - 2, fCorte], [0, 1], { ...clamp, easing: SNAP });

  const brilhoIa = interpolate(frame, [fCorte - 1, fCorte + 3], [1, 0.05], { ...clamp, easing: OUT });
  const pArco = interpolate(frame, [fCorte - 1, fCorte + 17], [0, 1], { ...clamp, easing: OUT });

  const acendeHum = interpolate(frame, [fCorte + 14, fCorte + 26], [0, 1], { ...clamp, easing: SNAP });

  const pulsos = PULSOS.map((f0, i) => {
    const tH = interpolate(frame, [f0, f0 + T_HORIZ], [0, 1], clamp);
    if (tH <= 0) return null;
    if (tH < 1) return { i, tipo: "h" as const, x: xIni + (p.corteX - xIni) * tH, y: p.linhaY, op: 1 };
    const chegouNaJuncao = f0 + T_HORIZ;
    if (chegouNaJuncao < fCorte) {
      const tS = interpolate(frame, [chegouNaJuncao, chegouNaJuncao + T_STUB], [0, 1], clamp);
      const som = interpolate(frame, [chegouNaJuncao + T_STUB, chegouNaJuncao + T_STUB + 4], [1, 0], clamp);
      if (som <= 0) return null;
      return { i, tipo: "h" as const, x: p.corteX + (xNo - p.corteX) * tS, y: p.linhaY, op: som };
    }

    const parte = Math.max(chegouNaJuncao, fCorte + 19);
    const tA = interpolate(frame, [parte, parte + T_ARCO], [0, 1], clamp);
    if (tA <= 0) return { i, tipo: "h" as const, x: p.corteX, y: p.linhaY, op: 1 };
    const som = interpolate(frame, [parte + T_ARCO, parte + T_ARCO + 4], [1, 0], clamp);
    if (som <= 0) return null;
    const q = pontoNoArco(A, C, p.arcoTopoY, tA);
    return { i, tipo: "a" as const, x: q.x, y: q.y, op: som };
  });

  const piscaHum = acendeHum > 0.9
    ? 0.85 + 0.15 * Math.sin((frame - (fCorte + 34)) * 0.2)
    : acendeHum;

  const foco = parseCaixa(p.foco, FOCO_PADRAO);
  const corteAbs = { x: caixa[0] + p.corteX, y: caixa[1] + p.linhaY };
  const scrimOp = interpolate(frame, [0, 8], [0, 1], clamp) * fade;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Palco caixa={caixa} foco={foco} intensity={p.scrimIntensity} margem={[22, 18]} contido
             scrimOp={scrimOp} shakeX={shakeX} shakeY={shakeY}>
        <g opacity={fade}>
          <Traco x1={xIni} y1={p.linhaY} x2={p.corteX} y2={p.linhaY}
                 p={interpolate(frame, [0, 7], [0, 1], { ...clamp, easing: OUT })}
                 w={3} cor={p.corCliente} opacity={0.85} halo />
        </g>

        <g opacity={fade}>
          <Traco x1={p.corteX} y1={p.linhaY} x2={xNo} y2={p.linhaY}
                 p={interpolate(frame, [0, 7], [0, 1], { ...clamp, easing: OUT })}
                 w={3} cor={tCorte > 0.5 ? p.corMorta : p.corIa}
                 dash={tCorte > 0.5 ? "9 9" : undefined}
                 opacity={tCorte > 0.5 ? 0.55 : 0.9} />
        </g>

        {tCorte > 0.01 && (
          <g opacity={fade}>
            <line x1={p.corteX} y1={p.linhaY - 34 * tCorte} x2={p.corteX} y2={p.linhaY + 34 * tCorte}
                  stroke={p.corCorte} strokeWidth={5} strokeLinecap="round"
                  opacity={interpolate(frame - fCorte, [0, 6, 26], [1, 1, 0.6], clamp)} />
          </g>
        )}

        <g opacity={fade}>
          <Glifo nome="balao" cor={p.corCliente} tam={68} x={p.clienteX} y={p.linhaY} peso={2.0} />
        </g>

        <g opacity={fade * brilhoIa}
           transform={`translate(${p.noX} ${p.linhaY}) scale(${1 + pulse * 0.4}) translate(${-p.noX} ${-p.linhaY})`}>
          <Glifo nome="nucleo" cor={p.corIa} tam={p.noTam} x={p.noX} y={p.linhaY} peso={2.2}
                 opacidade={frame < fCorte ? 0.72 + 0.28 * Math.abs(Math.sin(frame * 0.29)) : 1} />
        </g>

        {pArco > 0.005 && (
          <g opacity={fade}>
            <Arco a={A} c={C} topoY={p.arcoTopoY} p={pArco} w={9} cor={p.corHumano} opacity={0.16} />
            <Arco a={A} c={C} topoY={p.arcoTopoY} p={pArco} w={3} cor={p.corHumano} />
          </g>
        )}

        <g opacity={fade}>
          {acendeHum > 0.02 && (
            <circle cx={p.humanoX} cy={p.humanoY} r={p.humanoTam * 1.05}
                    fill={p.corHumano} opacity={0.16 * acendeHum} />
          )}
          <Glifo nome="silhueta" cor={acendeHum > 0.02 ? p.corHumano : "#94A1B0"}
                 tam={p.humanoTam * (1 + 0.14 * acendeHum)} x={p.humanoX} y={p.humanoY}
                 peso={2.1 + 1.5 * acendeHum}
                 opacidade={0.62 + 0.38 * piscaHum} />
          {acendeHum > 0.02 && (
            <circle cx={p.humanoX} cy={p.humanoY} r={p.humanoTam * 0.86} fill="none"
                    stroke={p.corHumano} strokeWidth={2.6} opacity={0.55 * acendeHum} />
          )}
        </g>

        <g opacity={fade}>
          {pulsos.map((q) => q && (
            <g key={q.i} opacity={q.op}>
              <circle cx={q.x} cy={q.y} r={13} fill={p.corCliente} opacity={0.2} />
              <circle cx={q.x} cy={q.y} r={6} fill={p.corCliente} />
            </g>
          ))}
        </g>
      </Palco>

      <div style={{ position: "absolute", left: corteAbs.x, top: corteAbs.y, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                  colors={[p.corCorte, p.corHumano]} count={14} spread={140} />
      </div>
      <FlashLocal x={corteAbs.x} y={corteAbs.y} r={210} opacity={flash * 0.78 * fade} color={p.corCorte} />
    </AbsoluteFill>
  );
};

export const chamaAtendenteDefaults: Props = {
  durF: 108,
  impactFrame: 32,
  transparent: true,
  anchor: "120,200,800,1000",
  foco: "40,186,620,392",
  fadeOutF: 11,
  scrimIntensity: 0.92,
  clienteX: 78, linhaY: 520, corteX: 262,
  noX: 400, noTam: 78,
  humanoX: 588, humanoY: 268, humanoTam: 80,
  arcoTopoY: 214,
  corCliente: KIN.green,
  corIa: KIN.cyan,
  corHumano: KIN.gold,
  corCorte: KIN.red,
  corMorta: "#48525F",
  rotulos: [],
};

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Traco, useFade } from "./kitAgenda";
import { Caixa, FlashLocal, Palco, parseCaixa } from "./zonaAgenda";
import { Glifo } from "./glifosV2";

export const Freio: React.FC<{
  x: number; y: number; largura: number; cor: string;
  t: number; brilho?: number; glifoTam?: number; espessura?: number;
}> = ({ x, y, largura, cor, t, brilho = 0, glifoTam = 44, espessura = 13 }) => {
  if (t <= 0.004) return null;
  const dy = interpolate(t, [0, 1], [-78, 0], { ...clamp, easing: SNAP });
  const op = interpolate(t, [0, 0.25], [0, 1], clamp);
  const meia = largura / 2;
  return (
    <g opacity={op} transform={`translate(${x} ${y + dy})`}>
      {brilho > 0.01 && (
        <rect x={-meia - 4} y={-espessura / 2 - 4} width={largura + 8} height={espessura + 8} rx={7}
              fill="none" stroke={cor} strokeWidth={9} opacity={0.2 * brilho} />
      )}
      <rect x={-meia} y={-espessura / 2} width={largura} height={espessura} rx={espessura / 2}
            fill={cor} fillOpacity={0.3} stroke={cor} strokeWidth={2.6} />
      <path d={`M ${-meia} ${-espessura / 2 - 20} V ${espessura / 2 + 8} M ${meia} ${-espessura / 2 - 20} V ${espessura / 2 + 8}`}
            fill="none" stroke={cor} strokeWidth={2.6} strokeLinecap="round" opacity={0.75} />
      <path d={`M 0 ${-espessura / 2 - 2} V ${-espessura / 2 - 20}`} stroke={cor} strokeWidth={2.4}
            strokeLinecap="round" opacity={0.8} />
      <Glifo nome="freio" cor={cor} tam={glifoTam} x={0} y={-espessura / 2 - 20 - glifoTam / 2} peso={2.2} />
    </g>
  );
};

const Msg: React.FC<{ x: number; y: number; cor: string; s?: number; op?: number; blur?: number }> =
  ({ x, y, cor, s = 1, op = 1, blur = 0 }) => (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
      {blur > 0.02 && [3, 2, 1].map((k) => (
        <rect key={k} x={-27} y={-11 - (blur * 26 * k) / 3} width={54} height={22} rx={6}
              fill={cor} fillOpacity={0.11 * blur} stroke="none" />
      ))}
      <rect x={-27} y={-11} width={54} height={22} rx={6} fill={cor} fillOpacity={0.26}
            stroke={cor} strokeWidth={2.2} />
      <path d="M -13 11 L -17 21 L -3 11 Z" fill={cor} fillOpacity={0.26} stroke={cor} strokeWidth={2.2}
            strokeLinejoin="round" />
    </g>
  );

const RAJADA = [2, 4, 6];

const SOLTAS = [22, 38, 54, 70, 86, 102, 118, 134];
const F_FREIO = 12;

export const cadenciaSeguraSchema = z.object({
  durF: z.number().default(138),
  impactFrame: z.number().default(120),
  transparent: z.boolean().optional(),
  anchor: z.string().default("70,470,600,1030"),
  fadeOutF: z.number().default(11),
  scrimIntensity: z.number().default(0.92),
  linhaX: z.number().default(200),
  noY: z.number().default(56),
  noTam: z.number().default(46),
  destinoY: z.number().default(500),
  destinoTam: z.number().default(54),
  freioY: z.number().default(286),
  freioW: z.number().default(140),
  medidorX: z.number().default(390),
  medidorY: z.number().default(300),
  medidorR: z.number().default(92),

  limiar: z.number().default(0.72),
  corNo: z.string().default(KIN.cyan),
  corFreio: z.string().default(KIN.gold),
  corRisco: z.string().default(KIN.red),
  corSeguro: z.string().default(KIN.green),
  rotulos: z.array(z.string()).default([]),
});
type Props = z.infer<typeof cadenciaSeguraSchema>;

const CAIXA_PADRAO: Caixa = [70, 470, 600, 1030];

export const MotionCadenciaSegura: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);
  const fade = useFade(p.durF, p.fadeOutF);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: 2.6, pulse: 0.13,
  });

  const yTopo = p.noY + p.noTam / 2 + 6;
  const yFim = p.destinoY - p.destinoTam / 2 - 8;

  const pLinha = interpolate(frame, [0, 9], [0, 1], { ...clamp, easing: OUT });
  const pArco = interpolate(frame, [2, 12], [0, 1], { ...clamp, easing: OUT });
  const tFreio = interpolate(frame, [F_FREIO - 8, F_FREIO], [0, 1], { ...clamp, easing: SNAP });

  const v = frame < 3
    ? 0.18
    : frame < 11
      ? interpolate(frame, [3, 11], [0.18, 0.9], { ...clamp, easing: OUT })
      : frame < 20
        ? 0.9 - 0.012 * Math.sin((frame - 11) * 0.9)
        : frame < 56
          ? interpolate(frame, [20, 56], [0.9, 0.6], { ...clamp, easing: SUCK })
          : 0.6 + 0.028 * Math.sin((frame - 56) * 0.22);
  const noVermelho = v > p.limiar;
  const corPonteiro = noVermelho ? p.corRisco : p.corSeguro;

  const pt = (t: number, r: number) => {
    const a = Math.PI + t * Math.PI;
    return { x: p.medidorX + Math.cos(a) * r, y: p.medidorY + Math.sin(a) * r };
  };
  const arcoD = (t0: number, t1: number, r: number) => {
    const A = pt(t0, r), B = pt(t1, r);
    return `M ${A.x.toFixed(2)} ${A.y.toFixed(2)} A ${r} ${r} 0 0 1 ${B.x.toFixed(2)} ${B.y.toFixed(2)}`;
  };
  const ponta = pt(v, p.medidorR * 0.84);

  const treme = noVermelho ? interpolate(frame, [8, 30], [2.4, 0.6], clamp) : 0;
  const jitter = treme * Math.sin(frame * 2.9);

  const pulsoRisco = interpolate(frame - p.impactFrame, [-3, 2, 14], [0, 1, 0], clamp);

  const msgRajada = RAJADA.map((f0, i) => {
    const t = interpolate(frame, [f0, f0 + 14], [0, 1], clamp);
    const chegou = interpolate(frame, [f0 + 14, f0 + 20], [0, 1], { ...clamp, easing: SUCK });
    if (t <= 0 || chegou >= 1) return null;
    return { i, y: yTopo + (yFim - yTopo) * t, s: 1 - chegou * 0.88, op: 1 - chegou, blur: 1 - t * 0.55 };
  });
  const msgSoltas = SOLTAS.map((f0, i) => {

    const t = interpolate(frame, [f0, f0 + 22], [0, 1], clamp);
    const chegou = interpolate(frame, [f0 + 22, f0 + 28], [0, 1], { ...clamp, easing: SUCK });
    if (t <= 0 || chegou >= 1) return null;
    return { i, y: p.freioY + (yFim - p.freioY) * t, s: 1 - chegou * 0.88, op: 1 - chegou, blur: 0.16 };
  });

  const ultimaSolta = SOLTAS.filter((f) => f <= frame).slice(-1)[0] ?? -99;
  const empurra = interpolate(frame - ultimaSolta, [0, 6], [13, 0], clamp);
  const filaViva = interpolate(frame, [F_FREIO - 4, F_FREIO + 2], [0, 1], clamp);

  const destinoAcende = interpolate(frame, [SOLTAS[0] + 22, SOLTAS[0] + 30], [0, 1], clamp);

  const foco: [number, number, number, number] = [118, 24, 382, 516];
  const freioAbs = { x: caixa[0] + p.linhaX, y: caixa[1] + p.freioY };
  const medidorAbs = { x: caixa[0] + p.medidorX, y: caixa[1] + p.medidorY };
  const scrimOp = interpolate(frame, [0, 8], [0, 1], clamp) * fade;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Palco caixa={caixa} foco={foco} intensity={p.scrimIntensity} margem={[22, 16]}
             scrimOp={scrimOp} shakeX={shakeX} shakeY={shakeY}>
        <g opacity={fade}>
          <Traco x1={p.linhaX} y1={yTopo} x2={p.linhaX} y2={yFim} p={pLinha} w={2.6} cor="#5A6470" />
        </g>

        <g opacity={fade}
           transform={`translate(${p.linhaX} ${p.noY}) scale(${1 + pulse * 0.5}) translate(${-p.linhaX} ${-p.noY})`}>
          <Glifo nome="nucleo" cor={p.corNo} tam={p.noTam} x={p.linhaX} y={p.noY} peso={2.1} />
        </g>
        <g opacity={fade}>
          <Glifo nome="whatsapp" cor={destinoAcende > 0.5 ? p.corSeguro : "#7C8794"}
                 tam={p.destinoTam} x={p.linhaX} y={p.destinoY} peso={2.0} />
        </g>

        <g opacity={fade}>
          <path d={arcoD(0, 1, p.medidorR)} fill="none" stroke="#5A6470" strokeWidth={4}
                strokeLinecap="round" strokeDasharray={Math.PI * p.medidorR}
                strokeDashoffset={Math.PI * p.medidorR * (1 - pArco)} />
          <g transform={`rotate(${jitter} ${p.medidorX} ${p.medidorY})`}>
            <path d={arcoD(p.limiar, 1, p.medidorR)} fill="none" stroke={p.corRisco}
                  strokeWidth={4 + 6 * pulsoRisco} strokeLinecap="round"
                  opacity={(0.55 + 0.45 * pulsoRisco) * pArco} />
            <path d={arcoD(p.limiar, 1, p.medidorR)} fill="none" stroke={p.corRisco}
                  strokeWidth={16 + 12 * pulsoRisco} strokeLinecap="round"
                  opacity={0.14 * pArco + 0.3 * pulsoRisco} />
            <line x1={pt(p.limiar, p.medidorR - 16).x} y1={pt(p.limiar, p.medidorR - 16).y}
                  x2={pt(p.limiar, p.medidorR + 14).x} y2={pt(p.limiar, p.medidorR + 14).y}
                  stroke={p.corRisco} strokeWidth={3} strokeLinecap="round" opacity={0.9 * pArco} />
          </g>
          <g opacity={pArco}>
            <line x1={p.medidorX} y1={p.medidorY} x2={ponta.x} y2={ponta.y}
                  stroke={corPonteiro} strokeWidth={11} strokeLinecap="round" opacity={0.18} />
            <line x1={p.medidorX} y1={p.medidorY} x2={ponta.x} y2={ponta.y}
                  stroke={corPonteiro} strokeWidth={4} strokeLinecap="round" />
            <circle cx={p.medidorX} cy={p.medidorY} r={7} fill={corPonteiro} />
          </g>
        </g>

        <g opacity={fade * filaViva}>
          {[0, 1, 2].map((k) => (
            <Msg key={k} x={p.linhaX} y={p.freioY - 98 - k * 30 + empurra} cor={p.corNo} op={0.9 - k * 0.14} />
          ))}
        </g>

        <g opacity={fade}>
          <Freio x={p.linhaX} y={p.freioY} largura={p.freioW} cor={p.corFreio} t={tFreio}
                 brilho={interpolate(frame - p.impactFrame, [0, 5, 18], [0, 1, 0], clamp)} />
        </g>

        <g opacity={fade}>
          {msgRajada.map((m) => m && (
            <Msg key={`r${m.i}`} x={p.linhaX} y={m.y} cor={p.corNo} s={m.s} op={m.op} blur={m.blur} />
          ))}
          {msgSoltas.map((m) => m && (
            <Msg key={`s${m.i}`} x={p.linhaX} y={m.y} cor={p.corNo} s={m.s} op={m.op} blur={m.blur} />
          ))}
        </g>
      </Palco>

      <div style={{ position: "absolute", left: freioAbs.x, top: freioAbs.y, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                  colors={[p.corFreio, p.corSeguro]} count={12} spread={120} />
      </div>
      <FlashLocal x={medidorAbs.x} y={medidorAbs.y} r={240}
                  opacity={flash * 0.7 * fade} color={p.corRisco} />
    </AbsoluteFill>
  );
};

export const cadenciaSeguraDefaults: Props = {
  durF: 138,
  impactFrame: 120,
  transparent: true,
  anchor: "70,470,600,1030",
  fadeOutF: 11,
  scrimIntensity: 0.92,
  linhaX: 200,
  noY: 56, noTam: 46,
  destinoY: 500, destinoTam: 54,
  freioY: 286, freioW: 140,
  medidorX: 390, medidorY: 300, medidorR: 92,
  limiar: 0.72,
  corNo: KIN.cyan,
  corFreio: KIN.gold,
  corRisco: KIN.red,
  corSeguro: KIN.green,
  rotulos: [],
};

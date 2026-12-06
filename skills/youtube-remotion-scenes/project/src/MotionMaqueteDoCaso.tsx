import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, useImpact } from "./fx";
import { Bancada, GEO } from "./chassiEnxame";
import { useFade } from "./kitAgenda";
import { Glifo } from "./glifosV2";
import { Caixa, FlashLocal, Palco, parseCaixa } from "./zonaAgenda";

export const maqueteDoCasoSchema = z.object({
  durF: z.number().default(69),

  impactFrame: z.number().default(55),
  transparent: z.boolean().default(true),
  anchor: z.string().default("1200,80,1870,640"),
  scrim: z.number().default(0.92),
  fadeSaidaF: z.number().default(9),

  chaoX: z.number().default(310),
  chaoY: z.number().default(450),

  escalaChao: z.number().default(0.42),

  fPrimeira: z.number().default(12),

  fResto: z.number().default(34),
  staggerF: z.number().default(3),
  tam: z.number().default(80),
  passoX: z.number().default(104),
  x0: z.number().default(160),
  corPeca: z.string().default(KIN.gold),
  corPulso: z.string().default(KIN.cyan),
  rotulos: z.array(z.string()).default([]),
});
type Props = z.infer<typeof maqueteDoCasoSchema>;

const CAIXA_PADRAO: Caixa = [1200, 80, 1870, 640];

const PECAS = ["silhueta", "agente", "gradedias", "selo"] as const;

export const MotionMaqueteDoCaso: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);
  const fade = useFade(p.durF, p.fadeSaidaF);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: 2.2, pulse: 0.12,
  });

  const I = p.impactFrame;
  const cy = p.chaoY - p.tam / 2 - 2;
  const xs = PECAS.map((_, i) => p.x0 + i * p.passoX);
  const xIni = xs[0]! - 46;
  const xFim = xs[PECAS.length - 1]! + 46;

  const chegada = PECAS.map((_, i) => {
    const alvo = i === 0 ? p.fPrimeira : p.fResto + (i - 1) * p.staggerF;
    return interpolate(frame, [alvo - 8, alvo], [0, 1], { ...clamp, easing: SNAP });
  });

  const corrida = interpolate(frame, [I - 13, I], [0, 1], clamp);

  const desfaz = interpolate(frame, [I + 2, I + 5], [0, 1], { ...clamp, easing: OUT });
  const recomeca = interpolate(frame, [I + 6, p.durF], [0, 0.34], clamp);
  const t = desfaz > 0.5 ? recomeca : corrida;
  const pulsoX = xIni + (xFim - xIni) * t;
  const pulsoVivo = (corrida > 0.001 && desfaz < 0.5) || recomeca > 0.001;

  const aceso = (i: number) =>
    interpolate(pulsoX, [xs[i]! - 44, xs[i]!], [0, 1], clamp) * (1 - desfaz);

  const presenca = chegada.reduce((a, b) => a + b, 0) / PECAS.length;
  const yTopo = interpolate(presenca, [0, 1], [p.chaoY - 30, cy - p.tam * 0.86], clamp);
  const foco: [number, number, number, number] =
    [xIni - 10, yTopo, xFim - xIni + 20, p.chaoY + 26 - yTopo];
  const scrimOp = interpolate(frame, [0, 7], [0, 1], clamp) * fade;
  const centroAbs = { x: caixa[0] + (xIni + xFim) / 2, y: caixa[1] + cy };

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Palco caixa={caixa} foco={foco} intensity={p.scrim} margem={[24, 20]}
        scrimOp={scrimOp} shakeX={shakeX} shakeY={shakeY}>
        <g opacity={fade}>
          <Bancada
            posicao={{ x: p.chaoX, y: p.chaoY }}
            escala={p.escalaChao}
            largura={GEO.w * 1.7}
            cor={p.corPeca}
            brilho={0.6}
            draw={interpolate(frame, [0, 9], [0, 1], { ...clamp, easing: OUT })}
            sw={3.4}
          />

          {PECAS.map((nome, i) => {
            const ent = chegada[i]!;
            if (ent <= 0.001) return null;
            const on = aceso(i);
            const cor = on > 0.5 ? p.corPulso : p.corPeca;
            const cai = interpolate(ent, [0, 1], [-34, 0], clamp);
            const esc = interpolate(ent, [0, 1], [0.55, 1], clamp) * (1 + pulse * 0.4 * on);
            const x = xs[i]!;
            return (
              <g key={nome} opacity={ent}
                transform={`translate(${x} ${cy + cai}) scale(${esc}) translate(${-x} ${-cy})`}>
                <rect x={x - p.tam * 0.56} y={cy - p.tam * 0.6} width={p.tam * 1.12}
                  height={p.tam * 1.2} rx={12} fill={KIN.bg} fillOpacity={0.55} stroke="none" />
                <g strokeDasharray={on > 0.5 ? undefined : "2.2 1.9"}>
                  <Glifo nome={nome} cor={cor} tam={p.tam} x={x} y={cy}
                    peso={on > 0.5 ? 2.1 : 1.9} opacidade={0.72 + 0.28 * on} />
                </g>
                <line x1={x - p.tam * 0.38} y1={p.chaoY - 1} x2={x + p.tam * 0.38} y2={p.chaoY - 1}
                  stroke={cor} strokeOpacity={0.3 + 0.5 * on} strokeWidth={3} strokeLinecap="round" />
              </g>
            );
          })}

          {chegada[0]! > 0.4 && (
            <g opacity={chegada[0]! * (0.65 + 0.35 * aceso(0))}
              strokeDasharray={aceso(0) > 0.5 ? undefined : "2.2 1.9"}>
              <Glifo nome="balao" cor={aceso(0) > 0.5 ? p.corPulso : p.corPeca} tam={p.tam * 0.46}
                x={xs[0]! + p.tam * 0.44} y={cy - p.tam * 0.52} peso={2.1} />
            </g>
          )}

          {pulsoVivo && (
            <g>
              <line x1={xIni} y1={p.chaoY + 12} x2={Math.max(xIni, pulsoX)} y2={p.chaoY + 12}
                stroke={p.corPulso} strokeOpacity={0.34 * (1 - desfaz)} strokeWidth={3}
                strokeLinecap="round" />
              <circle cx={pulsoX} cy={p.chaoY + 12} r={19} fill={p.corPulso} fillOpacity={0.2} />
              <circle cx={pulsoX} cy={p.chaoY + 12} r={8} fill={p.corPulso} />
            </g>
          )}
        </g>
      </Palco>

      <div style={{ position: "absolute", left: centroAbs.x, top: centroAbs.y, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={I} colors={[p.corPulso, p.corPeca]}
          count={9} spread={86} />
      </div>
      <FlashLocal x={centroAbs.x} y={centroAbs.y} r={260} opacity={flash * 0.8 * fade}
        color={p.corPulso} />
    </AbsoluteFill>
  );
};

export const maqueteDoCasoDefaults: Props = maqueteDoCasoSchema.parse({});

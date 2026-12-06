import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Bancada, Chassi, GEO } from "./chassiEnxame";
import { useFade } from "./kitAgenda";
import { Caixa, FlashLocal, Palco, parseCaixa } from "./zonaAgenda";

export const bancadaFinalizaSchema = z.object({
  durF: z.number().default(69),

  impactFrame: z.number().default(60),
  transparent: z.boolean().default(true),
  anchor: z.string().default("1200,80,1870,640"),
  scrim: z.number().default(0.92),
  fadeSaidaF: z.number().default(9),

  escala: z.number().default(0.78),
  engorda: z.number().default(1.045),

  chaoX: z.number().default(310),
  chaoY: z.number().default(450),

  fAssenta: z.number().default(12),

  fBase: z.number().default(34),

  fCascas: z.number().default(49),
  corCorpo: z.string().default(KIN.gold),
  corProduto: z.string().default(KIN.green),
  rotulos: z.array(z.string()).default([]),
});
type Props = z.infer<typeof bancadaFinalizaSchema>;

const CAIXA_PADRAO: Caixa = [1200, 80, 1870, 640];

const PLINTO = 20;

const Aplicador: React.FC<{
  x: number; y: number; ang: number; t: number; cor: string; comp: number;
}> = ({ x, y, ang, t, cor, comp }) => {
  if (t <= 0.001 || t >= 1) return null;
  const dist = interpolate(t, [0, 1], [92, 0], { easing: SUCK, ...clamp });
  const op = interpolate(t, [0, 0.15, 0.8, 1], [0, 1, 1, 0], clamp);
  const quente = interpolate(t, [0.55, 0.9], [0, 1], clamp);
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang}) translate(${dist} 0)`} opacity={op}>
      <rect x={-4} y={-comp / 2} width={26} height={comp} rx={5} fill={KIN.bg} fillOpacity={0.9} />
      <rect x={-4} y={-comp / 2} width={26} height={comp} rx={5} fill="none"
        stroke={cor} strokeOpacity={0.95} strokeWidth={3} />
      <circle cx={-6} cy={0} r={5 + 4 * quente} fill="#FFFFFF" opacity={quente} />
      <circle cx={-6} cy={0} r={12 + 10 * quente} fill={cor} opacity={0.28 * quente} />
    </g>
  );
};

export const MotionBancadaFinaliza: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);
  const fade = useFade(p.durF, p.fadeSaidaF);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: 2.4, pulse: 0.14,
  });

  const nasce = interpolate(frame, [0, 10], [0, 1], { ...clamp, easing: OUT });
  const assenta = interpolate(frame, [p.fAssenta - 8, p.fAssenta], [0, 1], { ...clamp, easing: SNAP });
  const base = interpolate(frame, [p.fBase - 9, p.fBase], [0, 1], { ...clamp, easing: OUT });
  const esq = interpolate(frame, [p.fCascas - 9, p.fCascas], [0, 1], { ...clamp, easing: OUT });
  const dir = interpolate(frame, [p.fCascas - 6, p.fCascas + 3], [0, 1], { ...clamp, easing: OUT });
  const saida = interpolate(frame, [p.impactFrame - 6, p.impactFrame], [0, 1], { ...clamp, easing: OUT });

  const casca: [number, number, number] = [base, esq, dir];

  const cheia = Math.min(esq, dir);
  const esc = p.escala * (1 + (p.engorda - 1) * cheia) * (1 + pulse * 0.5);

  const flutua = interpolate(base, [0, 1], [-19, 0], { ...clamp, easing: SNAP })
    + interpolate(assenta, [0, 1], [-26, 0], clamp);

  const pos = {
    x: p.chaoX - (GEO.w * esc) / 2,
    y: p.chaoY - PLINTO - GEO.h * esc + flutua,
  };

  const respiro = 0.42 + 0.09 * Math.sin(frame * 0.36) * (1 - base);
  const aceso = respiro + 0.62 * cheia;

  const saidaX = pos.x + GEO.w * esc;
  const saidaY = pos.y + (GEO.saida.y + GEO.saida.h / 2) * esc;

  const tProd = interpolate(frame, [p.impactFrame, p.impactFrame + 9], [0, 1], clamp);
  const prodX = saidaX + 14 + tProd * 260;
  const prodPrev = saidaX + 14 + Math.max(0, tProd - 0.16) * 260;
  const prodW = 62;
  const prodH = 44;

  const tBase = interpolate(frame, [p.fBase - 13, p.fBase], [0, 1], { ...clamp, easing: SNAP });
  const plX = p.chaoX + interpolate(tBase, [0, 1], [-GEO.w * esc * 0.92, 0], clamp);
  const plY = p.chaoY - PLINTO / 2 + interpolate(tBase, [0, 1], [-168, 0], clamp);

  const foco: [number, number, number, number] = [110, 168, 420, 306];
  const scrimOp = interpolate(frame, [0, 7], [0, 1], clamp) * fade;
  const picoAbs = { x: caixa[0] + saidaX, y: caixa[1] + saidaY };

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Palco caixa={caixa} foco={foco} intensity={p.scrim} margem={[24, 20]}
        scrimOp={scrimOp} shakeX={shakeX} shakeY={shakeY}>
        <g opacity={fade}>
          <Bancada
            posicao={{ x: p.chaoX, y: p.chaoY }}
            escala={p.escala}
            largura={GEO.w * 1.25}
            cor={p.corCorpo}
            brilho={0.55 + 0.4 * cheia}
            draw={interpolate(frame, [0, 11], [0, 1], { ...clamp, easing: OUT })}
            sw={3.6}
          />

          <g opacity={nasce} transform={`translate(${p.chaoX} ${p.chaoY}) scale(${interpolate(nasce, [0, 1], [0.72, 1], clamp)}) translate(${-p.chaoX} ${-p.chaoY})`}>
            <Chassi
              posicao={pos}
              escala={esc}
              cor={p.corCorpo}
              aceso={aceso}
              baiasAcesas={cheia * 3}
              saidaAberta={saida}
              casca={casca}
              cru
              sw={3.9}
              glowId="b003"
            />
          </g>

          {tBase > 0.001 && (
            <g>
              <rect x={plX - GEO.w * esc * 0.44} y={plY - 9} width={GEO.w * esc * 0.88} height={18}
                rx={7} fill={KIN.bg} fillOpacity={0.92} />
              <rect x={plX - GEO.w * esc * 0.44} y={plY - 9} width={GEO.w * esc * 0.88} height={18}
                rx={7} fill={p.corCorpo} fillOpacity={0.16} stroke={p.corCorpo}
                strokeOpacity={0.9} strokeWidth={3.2} />
              {[-0.3, 0, 0.3].map((u) => (
                <line key={u} x1={plX + GEO.w * esc * u} y1={plY - 9} x2={plX + GEO.w * esc * u}
                  y2={plY + 9} stroke={p.corCorpo} strokeOpacity={0.5} strokeWidth={2.4} />
              ))}
            </g>
          )}
          <Aplicador x={pos.x - 6} y={pos.y + GEO.h * esc * 0.5} ang={180}
            t={interpolate(frame, [p.fCascas - 15, p.fCascas + 4], [0, 1], clamp)}
            cor={p.corCorpo} comp={GEO.h * esc * 0.62} />
          <Aplicador x={pos.x + GEO.w * esc + 6} y={pos.y + GEO.h * esc * 0.5} ang={0}
            t={interpolate(frame, [p.fCascas - 12, p.fCascas + 7], [0, 1], clamp)}
            cor={p.corCorpo} comp={GEO.h * esc * 0.62} />

          {tProd > 0.001 && (
            <g opacity={interpolate(tProd, [0, 0.06], [0, 1], clamp)}>
              <line x1={prodPrev} y1={saidaY} x2={prodX} y2={saidaY} stroke={p.corProduto}
                strokeOpacity={0.34} strokeWidth={prodH * 0.8} strokeLinecap="round" />
              <rect x={prodX - prodW / 2 - 5} y={saidaY - prodH / 2 - 5} width={prodW + 10}
                height={prodH + 10} rx={11} fill={KIN.bg} fillOpacity={0.92} />
              <rect x={prodX - prodW / 2} y={saidaY - prodH / 2} width={prodW} height={prodH}
                rx={8} fill={p.corProduto} fillOpacity={0.26} stroke={p.corProduto}
                strokeOpacity={1} strokeWidth={4} />
              <line x1={prodX - prodW * 0.26} y1={saidaY} x2={prodX + prodW * 0.26} y2={saidaY}
                stroke={p.corProduto} strokeWidth={5} strokeLinecap="round" />
            </g>
          )}
        </g>
      </Palco>

      <div style={{ position: "absolute", left: picoAbs.x, top: picoAbs.y, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
          colors={[p.corProduto, p.corCorpo]} count={13} spread={122} />
      </div>
      <FlashLocal x={picoAbs.x} y={picoAbs.y} r={196} opacity={flash * 0.72 * fade}
        color={p.corProduto} />
    </AbsoluteFill>
  );
};

export const bancadaFinalizaDefaults: Props = bancadaFinalizaSchema.parse({});

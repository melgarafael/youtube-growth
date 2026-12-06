import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { CELULA, Horario, HORARIO, Traco, useFade } from "./kitAgenda";
import { Caixa, FlashLocal, Palco, Placa, parseCaixa } from "./zonaAgenda";
import { Glifo } from "./glifosV2";

export const Balao: React.FC<{
  x: number; y: number; w: number; h: number;
  cor: string; opacity?: number; fillOp?: number; peso?: number; linhas?: number;
}> = ({ x, y, w, h, cor, opacity = 1, fillOp = 0, peso = 2.2, linhas = 0 }) => {
  const r = Math.min(10, h * 0.28);
  const rabo = Math.min(13, h * 0.34);
  return (
    <g opacity={opacity}>
      <path
        d={`M ${x + r} ${y} H ${x + w - r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} V ${y + h - r}
            A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} H ${x + r + rabo}
            L ${x + r} ${y + h + rabo} V ${y + h} A ${r} ${r} 0 0 1 ${x} ${y + h - r} V ${y + r}
            A ${r} ${r} 0 0 1 ${x + r} ${y} Z`}
        fill={cor} fillOpacity={fillOp} stroke={cor} strokeWidth={peso} strokeLinejoin="round"
      />
      {Array.from({ length: linhas }, (_, i) => (
        <line key={i} x1={x + w * 0.1} y1={y + h * (0.34 + i * 0.3)}
              x2={x + w * (0.1 + (i === 0 ? 0.62 : 0.4))} y2={y + h * (0.34 + i * 0.3)}
              stroke={cor} strokeWidth={peso * 0.9} strokeLinecap="round" opacity={0.55} />
      ))}
    </g>
  );
};

const RAIL = { y: 122, x1: 16, x2: 900 };
const NO = { x: 470, y: 150, tam: 52 };
const BLOCO_Y = 12;
const BLOCOS_X = [60, 330, 600] as const;
const DOCA = { x: NO.x - CELULA.w / 2, y: RAIL.y - CELULA.h - 8 };
const BAL = { w: 46, h: 30, passo: 240, v: 5.6, span: 1020, off: -60 };

export const horarioCapturadoSchema = z.object({
  durF: z.number().default(69),

  impactFrame: z.number().default(43),

  noFrame: z.number().default(12),

  feixeFrame: z.number().default(27),
  transparent: z.boolean().default(true),
  anchor: z.string().default("140,40,1180,235"),
  fadeOutF: z.number().default(11),
  scrimIntensity: z.number().default(0.92),
  corNo: z.string().default(KIN.cyan),
  corLivre: z.string().default(KIN.green),
  corTomado: z.string().default(KIN.gold),
  corConversa: z.string().default(KIN.ink),
  rotulos: z.array(z.string()).default([]),
});
type Props = z.infer<typeof horarioCapturadoSchema>;

const CAIXA_PADRAO: Caixa = [140, 40, 1180, 235];

export const MotionHorarioCapturado: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);
  const fade = useFade(p.durF, p.fadeOutF);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, { shake: 3.0, pulse: 0.15 });

  const pRail = interpolate(frame, [0, 7], [0, 1], { ...clamp, easing: OUT });
  const balaoX = (k: number) => ((frame * BAL.v + k * BAL.passo) % BAL.span) + BAL.off;

  const tNo = interpolate(frame, [p.noFrame - 5, p.noFrame], [0, 1], { ...clamp, easing: SNAP });
  const perto = Math.min(...[0, 1, 2, 3].map((k) => Math.abs(balaoX(k) + BAL.w / 2 - NO.x)));
  const batida = tNo * Math.exp(-Math.pow(perto / 70, 2));

  const tFeixe = interpolate(frame, [p.feixeFrame - 6, p.feixeFrame], [0, 1], { ...clamp, easing: OUT });

  const tPuxa = interpolate(frame, [p.impactFrame - 10, p.impactFrame], [0, 1], { ...clamp, easing: SUCK });

  const tVira = interpolate(frame, [p.impactFrame - 6, p.impactFrame], [0, 1], { ...clamp, easing: OUT });
  const tLacre = interpolate(frame, [p.impactFrame - 3, p.impactFrame + 4], [0, 1], { ...clamp, easing: SNAP });
  const tOrbita = interpolate(frame, [p.impactFrame - 3, p.impactFrame + 4], [0, 1], { ...clamp, easing: SNAP });

  const tPulso = interpolate(frame, [p.impactFrame, p.impactFrame + 13], [0, 1], { ...clamp, easing: OUT });

  const deriva = (i: number) => ({
    dx: 3.4 * Math.sin(frame * 0.062 + i * 2.1),
    dy: 4.2 * Math.sin(frame * 0.091 + i * 1.3),
  });
  const nasceBloco = (i: number) => interpolate(frame, [2 + i * 2, 9 + i * 2], [0, 1], { ...clamp, easing: SNAP });

  const d1 = deriva(1);
  const capX = (BLOCOS_X[1] + d1.dx * (1 - tPuxa)) + (DOCA.x - BLOCOS_X[1]) * tPuxa;
  const capY = (BLOCO_Y + d1.dy * (1 - tPuxa)) + (DOCA.y - BLOCO_Y) * tPuxa;
  const capS = interpolate(tPuxa, [0, 0.7, 1], [1, 1.09, 1], { ...clamp, easing: SNAP });

  const foco: [number, number, number, number] = [4, 4, 906, 188];
  const picoAbs = { x: caixa[0] + DOCA.x + CELULA.w / 2, y: caixa[1] + DOCA.y + CELULA.h / 2 };
  const scrimOp = interpolate(frame, [0, 8], [0, 1], clamp) * fade;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Palco caixa={caixa} foco={foco} intensity={0} margem={[14, 12]}
             scrimOp={scrimOp} shakeX={shakeX} shakeY={shakeY}>
        <defs>
          <GlowDefs id="hc-glow" std={3.4} />
        </defs>

        <Placa id="hc-placa" x={-260} y={-160} w={2160} h={345}
               opacity={p.scrimIntensity * scrimOp} feather={11} />

        <g opacity={fade}>
          <Traco x1={RAIL.x1} y1={RAIL.y} x2={RAIL.x2} y2={RAIL.y} p={pRail} w={2.6}
                 cor={HORARIO.neutro} opacity={0.9} halo linecap="butt" />
          {pRail > 0.99 &&
            [0, 1, 2, 3].map((k) => {
              const x = balaoX(k);
              if (x < RAIL.x1 - BAL.w || x > RAIL.x2) return null;

              const borda = Math.min(1, (x - (RAIL.x1 - BAL.w)) / 70, (RAIL.x2 - x) / 70);
              return (
                <Balao key={k} x={x} y={RAIL.y - BAL.h - 14} w={BAL.w} h={BAL.h}
                       cor={p.corConversa} opacity={0.82 * Math.max(0, borda)} peso={2.2} />
              );
            })}
        </g>

        <g opacity={fade}>
          {BLOCOS_X.map((bx, i) => {
            if (i === 1) return null;
            const t = nasceBloco(i);
            if (t <= 0.01) return null;
            const d = deriva(i);
            return (
              <g key={i}>
                <rect x={bx + d.dx + 1} y={BLOCO_Y + d.dy + 1} width={CELULA.w - 2} height={CELULA.h - 2}
                      rx={2} fill={KIN.bg} opacity={0.62 * t} />
                <Horario x={bx + d.dx} y={BLOCO_Y + d.dy} w={CELULA.w} h={CELULA.h}
                         estado="livre" t={t} opacity={0.82} />
              </g>
            );
          })}
        </g>

        {tOrbita > 0.01 && (
          <ellipse cx={NO.x} cy={NO.y} rx={112 * interpolate(tOrbita, [0, 1], [0.72, 1], clamp)}
                   ry={60 * interpolate(tOrbita, [0, 1], [0.72, 1], clamp)}
                   fill="none" stroke={p.corNo} strokeWidth={1.8} strokeDasharray="9 11"
                   opacity={fade * 0.5 * tOrbita} />
        )}

        {tFeixe > 0.01 && tLacre < 0.6 && (
          <g opacity={fade * tFeixe * (1 - tLacre)}>
            <Traco x1={NO.x} y1={NO.y - NO.tam / 2 - 2}
                   x2={capX + CELULA.w / 2} y2={capY + CELULA.h}
                   p={tFeixe} w={3} cor={p.corNo} halo />
          </g>
        )}

        <g opacity={fade}
           transform={`translate(${capX + CELULA.w / 2} ${capY + CELULA.h / 2}) scale(${capS * (1 + pulse * 0.4)}) translate(${-(capX + CELULA.w / 2)} ${-(capY + CELULA.h / 2)})`}>
          {tVira > 0.001 && (
            <rect x={capX + 1} y={capY + 1} width={CELULA.w - 2} height={CELULA.h - 2} rx={2}
                  fill={KIN.bg} opacity={0.93 * tVira} />
          )}
          {tVira < 0.999 && (
            <Horario x={capX} y={capY} w={CELULA.w} h={CELULA.h} estado="livre"
                     t={nasceBloco(1)} opacity={(1 - tVira) * 0.9} />
          )}
          {tVira > 0.001 && (
            <Horario x={capX} y={capY} w={CELULA.w} h={CELULA.h} estado="tomado"
                     t={nasceBloco(1)} lacre={tLacre} opacity={tVira}
                     brilho={interpolate(frame, [p.impactFrame - 2, p.impactFrame + 3, p.impactFrame + 14], [0, 1, 0], clamp)} />
          )}
        </g>

        {tNo > 0.01 && (
          <g opacity={fade}
             transform={`translate(${NO.x} ${NO.y}) scale(${interpolate(tNo, [0, 0.6, 1], [0.4, 1.15, 1], clamp) * (1 + 0.1 * batida + pulse)}) translate(${-NO.x} ${-NO.y})`}>
            <circle cx={NO.x} cy={NO.y} r={NO.tam * 0.62} fill={p.corNo}
                    fillOpacity={0.1 + 0.22 * batida} />
            <Glifo nome="nucleo" cor={p.corNo} tam={NO.tam} x={NO.x} y={NO.y} peso={2.2}
                   filtro="url(#hc-glow)" opacidade={0.72 + 0.28 * batida} />
          </g>
        )}

        {tPulso > 0.01 && (
          <g opacity={fade * interpolate(tPulso, [0, 0.12, 0.86, 1], [0, 1, 1, 0], clamp)}>
            <Traco x1={NO.x} y1={DOCA.y + CELULA.h}
                   x2={NO.x} y2={DOCA.y + CELULA.h + 132 * tPulso} w={4.4} cor={p.corLivre} halo />
            <circle cx={NO.x} cy={DOCA.y + CELULA.h + 132 * tPulso} r={9} fill={p.corLivre} />
          </g>
        )}
      </Palco>

      <div style={{ position: "absolute", left: picoAbs.x, top: picoAbs.y, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                  colors={[p.corTomado, p.corNo]} count={13} spread={130} />
      </div>
      <FlashLocal x={picoAbs.x} y={picoAbs.y} r={190} opacity={flash * 0.82 * fade} color={p.corTomado} />
    </AbsoluteFill>
  );
};

export const horarioCapturadoDefaults: Props = {
  durF: 69,
  impactFrame: 43,
  noFrame: 12,
  feixeFrame: 27,
  transparent: true,
  anchor: "140,40,1180,235",
  fadeOutF: 11,
  scrimIntensity: 0.92,
  corNo: KIN.cyan,
  corLivre: KIN.green,
  corTomado: KIN.gold,
  corConversa: KIN.ink,
  rotulos: [],
};

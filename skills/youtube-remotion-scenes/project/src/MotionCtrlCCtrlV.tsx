import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { useFade } from "./kitAgenda";
import { Keycap, Painel, tresAtalhosUmaTelinhaDefaults as TEL } from "./MotionTresAtalhosUmaTelinha";
import { Caixa, FlashLocal, Palco, parseCaixa } from "./zonaAgenda";

const CAIXA_PADRAO: Caixa = [1150, 230, 1860, 840];

const FOLHA = { x: 25, y: 14, w: 430, h: 226 };
const LINHAS: readonly (readonly [number, number])[] = [[54, 330], [86, 372], [118, 250], [214, 300]];
const CAPS = { x: 70, y: 150, w: 276, h: 48 };
const CELULAS: readonly (readonly [number, number])[] = [[40, 70], [122, 96], [230, 46]];

const ESCALA_TELA = 1.35;
const TELA_C = { x: 330, y: 450 };
const PW = TEL.painelW, PH = TEL.painelH;
const PX = TELA_C.x - PW / 2, PY = TELA_C.y - PH / 2;

const curX0 = TELA_C.x + (PX + 26 - TELA_C.x) * ESCALA_TELA;
const curY = TELA_C.y + (PY + 30 - TELA_C.y) * ESCALA_TELA;
const curW = 18 * ESCALA_TELA, curH = 40 * ESCALA_TELA;
const POUSO = { x: 185, y: curY + curH / 2 - CAPS.h / 2 };
const KEY = { tam: 90, cy: 137, cx1: 530, cx2: 630 };

export const ctrlCCtrlVSchema = z.object({
  durF: z.number().default(90),
  impactFrame: z.number().default(36),
  transparent: z.boolean().default(true),
  anchor: z.string().default("1150,230,1860,840"),
  scrim: z.number().default(0.85),

  rotuloModificador: z.string().default("CTRL"),

  rotuloCopia: z.string().default("C"),
  rotuloCola: z.string().default("V"),
  corpoTecla: z.number().default(30),
  corpoTeclaLetra: z.number().default(44),
  celulas: z.number().default(3),
  fCopia: z.number().default(12),
  fCola: z.number().default(32),
  fCursorVolta: z.number().default(60),
  destacaPx: z.number().default(14),
  corFolha: z.string().default(KIN.gold),
  corCapsula: z.string().default(KIN.gold),
  corPainel: z.string().default(KIN.bg),
  corAresta: z.string().default(KIN.cyan),
  corKeycap: z.string().default(KIN.paper),
  corFundo: z.string().default("#0B0D12"),
  opacidadeFundo: z.number().default(0.92),
  hzCursor: z.number().default(1.5),
  shake: z.number().default(2.4),
  ricochetN: z.number().default(12),
  fadeSaidaF: z.number().default(5),
});
type Props = z.infer<typeof ctrlCCtrlVSchema>;
export const ctrlCCtrlVDefaults: Props = ctrlCCtrlVSchema.parse({});

export const MotionCtrlCCtrlV: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);
  const fade = useFade(p.durF, p.fadeSaidaF);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, { shake: p.shake });

  const nasce = (f0: number) => interpolate(frame, [f0, f0 + 8], [0, 1], { ...clamp, easing: OUT });
  const eFolha = nasce(0);
  const eTela = nasce(4);

  const afunda = (f0: number) =>
    interpolate(frame, [f0, f0 + 3], [0, 10], { ...clamp, easing: OUT }) -
    interpolate(frame, [f0 + 3, f0 + 10], [0, 6], { ...clamp, easing: SNAP });

  const destaca = interpolate(frame, [p.fCopia, p.fCopia + 7], [0, 1], { ...clamp, easing: SNAP });
  const voo = spring({ frame: frame - p.fCola, fps, config: { damping: 12, mass: 0.55, stiffness: 210 } });
  const voando = frame >= p.fCola;
  const capX = interpolate(voo, [0, 1], [CAPS.x, POUSO.x], { ...clamp, easing: SUCK });
  const capY = interpolate(voo, [0, 1], [CAPS.y - destaca * p.destacaPx, POUSO.y], { ...clamp, easing: SUCK });
  const capAnteriorY = interpolate(
    spring({ frame: frame - 1 - p.fCola, fps, config: { damping: 12, mass: 0.55, stiffness: 210 } }),
    [0, 1], [CAPS.y - p.destacaPx, POUSO.y], { ...clamp, easing: SUCK });
  const borrao = Math.min(1, Math.abs(capY - capAnteriorY) / 16);

  const semiciclo = Math.max(1, Math.round(fps / (2 * p.hzCursor)));
  const piscando = frame % (2 * semiciclo) < semiciclo ? 1 : 0.35;
  const encaixou = frame >= p.impactFrame;
  const cursorX = encaixou ? POUSO.x + CAPS.w + 16 : curX0;

  const cursorOp = voando && !encaixou ? 0 : encaixou && frame < p.fCursorVolta ? 1 : piscando;

  const escalaTela = ESCALA_TELA * (1 + pulse * 0.5);
  const foco: [number, number, number, number] = [(710 - 394) / 2, 10, 394, 580];
  const impactoAbs = { x: caixa[0] + POUSO.x + CAPS.w / 2, y: caixa[1] + POUSO.y + CAPS.h / 2 };

  const Capsula: React.FC<{ x: number; y: number; sombra: boolean }> = ({ x, y, sombra }) => (
    <g>
      {sombra && (
        <rect x={x + 3} y={y + 9} width={CAPS.w} height={CAPS.h} rx={9} fill="#05070B" opacity={0.6} />
      )}
      <rect x={x} y={y} width={CAPS.w} height={CAPS.h} rx={9} fill={p.corFundo} opacity={p.opacidadeFundo} />
      <rect x={x} y={y} width={CAPS.w} height={CAPS.h} rx={9} fill="none"
            stroke={p.corCapsula} strokeWidth={3} />
      <path d={`M ${x + 14} ${y + 16} L ${x + 26} ${y + CAPS.h / 2} L ${x + 14} ${y + CAPS.h - 16}`}
            fill="none" stroke={p.corCapsula} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      {CELULAS.slice(0, Math.max(1, Math.round(p.celulas))).map(([dx, w], k) => (
        <rect key={k} x={x + dx} y={y + 14} width={w} height={CAPS.h - 28} rx={4}
              fill={p.corCapsula} opacity={[0.85, 0.62, 0.45][k] ?? 0.5} />
      ))}
    </g>
  );

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Palco caixa={caixa} foco={foco} intensity={p.scrim} margem={[0, 0]} contido
             scrimOp={interpolate(frame, [0, 8], [0, 1], clamp) * fade} shakeX={shakeX} shakeY={shakeY}>
        <g opacity={fade * eFolha}
           transform={`translate(${FOLHA.x + FOLHA.w / 2} ${FOLHA.y + FOLHA.h / 2}) scale(${interpolate(eFolha, [0, 1], [0.6, 1], clamp)}) translate(${-(FOLHA.x + FOLHA.w / 2)} ${-(FOLHA.y + FOLHA.h / 2)})`}>
          <rect x={FOLHA.x} y={FOLHA.y} width={FOLHA.w} height={FOLHA.h} rx={10}
                fill={p.corFundo} opacity={p.opacidadeFundo} />
          <rect x={FOLHA.x} y={FOLHA.y} width={FOLHA.w} height={FOLHA.h} rx={10}
                fill="none" stroke={p.corFolha} strokeWidth={3} />
          {LINHAS.map(([y, w], k) => (
            <rect key={k} x={FOLHA.x + 30} y={y} width={w} height={11} rx={3}
                  fill={p.corFolha} opacity={0.26} />
          ))}
          {destaca > 0 && (
            <rect x={CAPS.x} y={CAPS.y} width={CAPS.w} height={CAPS.h} rx={9}
                  fill="#05070B" opacity={0.55 * destaca} stroke={p.corFolha} strokeWidth={2}
                  strokeDasharray="7 7" strokeOpacity={0.4 * destaca} />
          )}
        </g>

        <g opacity={fade * eTela}
           transform={`translate(${TELA_C.x} ${TELA_C.y}) scale(${escalaTela * interpolate(eTela, [0, 1], [0.7, 1], clamp)}) translate(${-TELA_C.x} ${-TELA_C.y})`}>
          <Painel
            x={PX} y={PY} w={PW} h={PH} cor={p.corPainel} aresta={p.corAresta} strokeW={2}

            brilho={interpolate(frame, [p.impactFrame - 2, p.impactFrame, p.impactFrame + 9], [0, 0.55, 0], clamp)}
            cursorOp={0} corCursor={p.corKeycap}
          />
        </g>

        {eTela > 0.4 && (
          <rect x={cursorX} y={curY} width={curW} height={curH} rx={2}
                fill={p.corKeycap} opacity={fade * cursorOp} />
        )}

        <g opacity={fade * eFolha}>
          {voando && borrao > 0.1 && [2, 1].map((k) => (
            <g key={k} opacity={0.18 * borrao}>
              <Capsula x={capX - (capX - CAPS.x) * 0.05 * k} y={capY - (capY - CAPS.y) * 0.05 * k} sombra={false} />
            </g>
          ))}
          <Capsula x={capX} y={capY} sombra={destaca > 0.02 && !encaixou} />
        </g>

        <g opacity={fade * nasce(6)}>
          <Keycap cx={KEY.cx1} cy={KEY.cy} tam={KEY.tam}
                  press={afunda(p.fCopia) + afunda(p.fCola)}
                  cor={p.corKeycap} aresta={p.corFolha}
                  legenda={p.rotuloModificador} corLegenda={p.corPainel} corpoLegenda={p.corpoTecla} />
          <Keycap cx={KEY.cx2} cy={KEY.cy} tam={KEY.tam}
                  press={frame >= p.fCola ? afunda(p.fCola) : afunda(p.fCopia)}
                  cor={p.corKeycap} aresta={p.corFolha}
                  legenda={frame >= p.fCola ? p.rotuloCola : p.rotuloCopia}
                  corLegenda={p.corPainel} corpoLegenda={p.corpoTeclaLetra} />
        </g>
      </Palco>

      <div style={{ position: "absolute", left: impactoAbs.x, top: impactoAbs.y, width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame} colors={[p.corCapsula, p.corAresta]}
                  count={p.ricochetN} spread={130} />
      </div>
      <FlashLocal x={impactoAbs.x} y={impactoAbs.y} r={210} opacity={flash * fade} color={p.corCapsula} />
    </AbsoluteFill>
  );
};

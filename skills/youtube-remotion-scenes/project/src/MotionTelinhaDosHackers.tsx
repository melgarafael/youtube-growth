import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, KIN, Ricochet, SNAP, useImpact } from "./fx";
import { useFade } from "./kitAgenda";
import { Painel, tresAtalhosUmaTelinhaDefaults as TEL } from "./MotionTresAtalhosUmaTelinha";
import { Caixa, FlashLocal, Palco, parseCaixa } from "./zonaAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const CAIXA_PADRAO: Caixa = [1180, 260, 1830, 800];

const ZW = 650;
const ZH = 540;
const ESCALA = 1.5;
const PW = TEL.painelW;
const PH = TEL.painelH;
const PX = (ZW - PW) / 2;
const PY = (ZH - PH) / 2;
const CXP = PX + PW / 2;
const CYP = PY + PH / 2;

const GLIFOS = "01ABCDEFGHJKLMNPQRSTUVXZ#$%&*+=<>/\\|";

export const telinhaDosHackersSchema = z.object({
  durF: z.number().default(78),
  impactFrame: z.number().default(30),
  transparent: z.boolean().default(true),
  anchor: z.string().default("1180,260,1830,800"),
  scrim: z.number().default(0.7),

  fChuva: z.number().default(12),
  colunas: z.number().default(16),
  staggerColuna: z.number().default(2),

  corpoGlifo: z.number().default(16),
  corChuva: z.string().default(KIN.green),
  corCabeca: z.string().default("#D8FFE8"),
  corPainel: z.string().default(KIN.bg),
  corAresta: z.string().default(KIN.cyan),
  corCursor: z.string().default(KIN.paper),
  hzCursor: z.number().default(1.5),
  shake: z.number().default(2.4),
  ricochetN: z.number().default(10),
  fadeSaidaF: z.number().default(5),
});
type Props = z.infer<typeof telinhaDosHackersSchema>;
export const telinhaDosHackersDefaults: Props = telinhaDosHackersSchema.parse({});

const ruido = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const MotionTelinhaDosHackers: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);
  const fade = useFade(p.durF, p.fadeSaidaF);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, { shake: p.shake });

  const entra = interpolate(frame, [0, 8], [0.92, 1], { ...clamp, easing: SNAP });
  const escala = ESCALA * entra * (1 + pulse);

  const semiciclo = Math.max(1, Math.round(fps / (2 * p.hzCursor)));
  const cursorOp = frame % (2 * semiciclo) < semiciclo ? 1 : 0.35;

  const nCol = Math.max(1, Math.round(p.colunas));
  const passo = PW / nCol;
  const linhaH = p.corpoGlifo * 1.12;

  const colunas = Array.from({ length: nCol }, (_, c) => {
    const t = frame - p.fChuva - c * p.staggerColuna;
    if (t < 0) return null;
    const vel = 5.5 + ruido(c, 7) * 4.2;
    const cauda = 6 + Math.floor(ruido(c, 13) * 5);
    const ciclo = PH + linhaH * (cauda + 3);
    const cabeca = (t * vel + ruido(c, 3) * ciclo) % ciclo;
    const op = interpolate(t, [0, 4], [0, 1], clamp);
    return { x: passo * (c + 0.5), cabeca, cauda, vel, c, op };
  });

  const foco: [number, number, number, number] = [(ZW - 300) / 2, (ZH - 300) / 2, 300, 300];
  const centroAbs = { x: caixa[0] + CXP, y: caixa[1] + CYP };

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Palco caixa={caixa} foco={foco} intensity={p.scrim} margem={[0, 0]}
             scrimOp={interpolate(frame, [0, 6], [0, 1], clamp) * fade} shakeX={shakeX} shakeY={shakeY}>
        <defs>
          <clipPath id="b407-tela">
            <rect x={PX} y={PY} width={PW} height={PH} rx={8} />
          </clipPath>
        </defs>

        <g opacity={fade}
           transform={`translate(${CXP} ${CYP}) scale(${escala}) translate(${-CXP} ${-CYP})`}>
          <Painel
            x={PX} y={PY} w={PW} h={PH}
            cor={p.corPainel} aresta={p.corAresta} strokeW={2}
            brilho={interpolate(frame, [p.impactFrame - 2, p.impactFrame, p.impactFrame + 8], [0, 0.5, 0], clamp)}
            cursorOp={cursorOp} corCursor={p.corCursor}
          />

          <g clipPath="url(#b407-tela)">
            {colunas.map((col) =>
              col === null ? null : (
                <g key={col.c} opacity={col.op}>
                  {Array.from({ length: col.cauda }, (_, k) => {
                    const y = PY + col.cabeca - k * linhaH;
                    if (y < PY - linhaH || y > PY + PH + linhaH) return null;
                    const g = GLIFOS[Math.floor(ruido(col.c * 31 + k, Math.floor(frame / 3) + k) * GLIFOS.length)];
                    const op = k === 0 ? 1 : Math.max(0, 1 - k / col.cauda) * 0.78;
                    return (
                      <g key={k}>
                        {k === 0 && (
                          <text x={PX + col.x} y={y - col.vel * 0.55} textAnchor="middle"
                                fontFamily={SANS} fontWeight={600} fontSize={p.corpoGlifo}
                                fill={p.corCabeca} opacity={0.3 * Math.min(1, col.vel / 5)}>
                            {g}
                          </text>
                        )}
                        <text x={PX + col.x} y={y} textAnchor="middle"
                              fontFamily={SANS} fontWeight={k === 0 ? 800 : 600} fontSize={p.corpoGlifo}
                              fill={k === 0 ? p.corCabeca : p.corChuva} opacity={op}>
                          {g}
                        </text>
                      </g>
                    );
                  })}
                </g>
              ))}
          </g>
        </g>
      </Palco>

      <div style={{ position: "absolute", left: centroAbs.x, top: centroAbs.y, width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame} colors={[p.corChuva, p.corAresta]}
                  count={p.ricochetN} spread={120} />
      </div>
      <FlashLocal x={centroAbs.x} y={centroAbs.y} r={200} opacity={flash * fade} color={p.corChuva} />
    </AbsoluteFill>
  );
};

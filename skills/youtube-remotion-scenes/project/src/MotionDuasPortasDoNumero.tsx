import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Glifo } from "./glifosV2";
import { MORTO } from "./lajeVps";

const CX = 255;
const Y_CHAVE = 330, Y_NUM = 600, Y_SOQ = 830, Y_WHATS = 900;
const X_ESQ = 150, X_DIR = 360;

export const duasPortasDoNumeroSchema = z.object({
  durF: z.number().int().default(156),
  transparent: z.boolean().default(true),
  impactFrame: z.number().int().default(106),

  zonaX: z.number().default(90),
  zonaY: z.number().default(250),
  zonaW: z.number().default(330),
  zonaH: z.number().default(750),
  scrimOp: z.number().default(0.78),
  fadeL: z.number().default(40),
  fadeR: z.number().default(40),
  fadeT: z.number().default(56),
  fadeB: z.number().default(64),
  fadeOutF: z.number().int().default(12),

  bChave: z.number().int().default(12),
  bNumero: z.number().int().default(36),
  bConduite: z.number().int().default(44),
  bSelo: z.number().int().default(49),
  bQr: z.number().int().default(89),
  bMira: z.number().int().default(92),

  shake: z.number().default(2.4),
  pulse: z.number().default(0.12),
});
export const duasPortasDoNumeroDefaults: z.infer<typeof duasPortasDoNumeroSchema> =
  duasPortasDoNumeroSchema.parse({});

const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

export const MotionDuasPortasDoNumero: React.FC<z.infer<typeof duasPortasDoNumeroSchema>> = ({
  durF, transparent, impactFrame,
  zonaX, zonaY, zonaW, zonaH, scrimOp, fadeL, fadeR, fadeT, fadeB, fadeOutF,
  bChave, bNumero, bConduite, bSelo, bQr, bMira, shake, pulse,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake, pulse });
  const fade = ip(frame, [durF - fadeOutF, durF - 1], [1, 0]);
  const alfa = fade * ip(frame, [0, 6], [0, 1]);
  const G = "url(#portas-glow)";

  const pPe = ip(frame, [0, 10], [0, 1], OUT);
  const pChave = ip(frame, [bChave, bChave + 9], [0, 1], SNAP);
  const giroChave = ip(frame, [bChave + 3, bChave + 12], [0, 90], SNAP);
  const pNum = ip(frame, [bNumero, bNumero + 9], [0, 1], SNAP);
  const pCond = ip(frame, [bConduite, bConduite + 8], [0, 1], OUT);
  const pSelo = ip(frame, [bSelo, bSelo + 8], [0, 1], SNAP);
  const brilhoSelo = 0.6 + 0.4 * Math.sin((frame / 30) * 0.9 * Math.PI * 2);
  const pQr = ip(frame, [bQr, bQr + 8], [0, 1], SNAP);
  const pMira = ip(frame, [bMira, bMira + 8], [0, 1], OUT);
  const varre = ip(frame, [bMira + 2, bMira + 8], [0, 1]);
  const pPont = ip(frame, [bMira + 2, bMira + 10], [0, 1], OUT);

  const encaixa = ip(frame, [impactFrame - 10, impactFrame], [0, 1], SUCK);
  const yChip = Y_NUM + (Y_SOQ - Y_NUM) * encaixa;
  const fechou = ip(frame, [impactFrame, impactFrame + 6], [0, 1], OUT);
  const respira = 1 + 0.04 * Math.sin((frame / 30) * 1.1 * Math.PI * 2) * fechou;

  const tPulso = frame >= impactFrame ? ip(frame, [impactFrame, impactFrame + 14], [0, 1]) : -1;

  const yPulsoA = Y_CHAVE + 40 + (Y_SOQ - Y_CHAVE - 40) * (tPulso < 0 ? 0 : tPulso);
  const yPulsoB = Y_NUM + (Y_SOQ - Y_NUM) * (tPulso < 0 ? 0 : tPulso);

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox x={zonaX} y={zonaY} w={zonaW} h={zonaH} fadeL={fadeL} fadeR={fadeR}
                fadeT={fadeT} fadeB={fadeB} op={scrimOp * alfa} />
      <AbsoluteFill style={{ opacity: alfa }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
          <defs><GlowDefs id="portas-glow" std={3.5} /></defs>
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>

            {pCond > 0.01 && (
              <>
                <path d={`M${CX - 34} ${Y_CHAVE + 44} L${X_ESQ} ${Y_CHAVE + 92} L${X_ESQ} ${Y_SOQ - 40} L${CX - 30} ${Y_SOQ}`}
                      fill="none" stroke={KIN.cyan} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"
                      pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - pCond)} />
                {pSelo > 0.02 && (
                  <g transform={`translate(${X_ESQ} 620) scale(${Math.min(1, pSelo)})`}
                     filter={pSelo > 0.6 ? G : undefined} opacity={0.7 + 0.3 * brilhoSelo}>
                    <Glifo nome="selo" cor={KIN.cyan} tam={40} peso={2.2} />
                  </g>
                )}
              </>
            )}

            {pQr > 0.01 && (
              <g>
                <g transform={`translate(${X_DIR} ${Y_NUM}) scale(${Math.min(1, pQr)})`} filter={G}>
                  <Glifo nome="qr" cor={KIN.gold} tam={76} peso={2.4} />
                </g>
                {pMira > 0.01 && frame < bMira + 20 && (
                  <g opacity={pMira * (1 - ip(frame, [bMira + 10, bMira + 19], [0, 1]))}
                     transform={`translate(${X_DIR} ${Y_NUM - 60 + 60 * pMira})`}>
                    <Glifo nome="mira" cor={KIN.gold} tam={84} peso={2} opacidade={0.85} />
                  </g>
                )}
                {varre > 0.01 && varre < 1 && (
                  <line x1={X_DIR - 36} y1={Y_NUM - 34 + 68 * varre} x2={X_DIR + 36} y2={Y_NUM - 34 + 68 * varre}
                        stroke={KIN.gold} strokeWidth={3} opacity={0.85} />
                )}
                {pPont > 0.01 && (
                  <path d={`M${X_DIR} ${Y_NUM + 44} L${X_DIR} ${Y_SOQ - 40} L${CX + 30} ${Y_SOQ}`}
                        fill="none" stroke={KIN.gold} strokeWidth={3} strokeLinecap="round"
                        strokeDasharray="9 7"
                        pathLength={100} strokeDashoffset={0} opacity={pPont} />
                )}
              </g>
            )}

            {pChave > 0.01 && (
              <g opacity={pChave} filter={pChave > 0.6 ? G : undefined}
                 transform={`translate(${CX} ${Y_CHAVE}) scale(${Math.min(1.08, pChave)}) rotate(${giroChave})`}>
                <Glifo nome="chave" cor={KIN.cyan} tam={72} peso={2.4} />
              </g>
            )}

            <g opacity={pPe}>
              <circle cx={CX} cy={Y_SOQ} r={26} fill="none"
                      stroke={fechou > 0.5 ? KIN.green : MORTO} strokeWidth={3}
                      strokeDasharray={fechou > 0.5 ? undefined : "8 6"}
                      filter={fechou > 0.5 ? G : undefined} />
              {fechou > 0.02 && (
                <circle cx={CX} cy={Y_SOQ} r={26 + 60 * fechou} fill="none" stroke={KIN.green}
                        strokeWidth={3} opacity={0.7 * (1 - fechou)} />
              )}
            </g>

            <g opacity={pPe} transform={`translate(${CX} ${Y_WHATS}) scale(${respira})`} filter={G}>
              <Glifo nome="whatsapp" cor={KIN.green} tam={84} peso={2.2} />
            </g>

            {pNum > 0.01 && (
              <g opacity={pNum} transform={`translate(${CX} ${yChip}) scale(${Math.min(1.06, pNum)})`}
                 style={{ filter: `blur(${encaixa > 0.02 && encaixa < 0.96 ? 2.2 : 0}px)` }}>
                <rect x={-32} y={-20} width={64} height={40} rx={9} fill={KIN.gold} fillOpacity={0.12}
                      stroke={KIN.gold} strokeWidth={2.6} />
                <Glifo nome="celular" cor={KIN.gold} tam={28} peso={2} />
              </g>
            )}

            {tPulso > 0 && tPulso < 1 && (
              <>
                <circle cx={X_ESQ} cy={yPulsoA} r={6} fill={KIN.cyan} opacity={1 - tPulso} filter={G} />
                <circle cx={X_DIR} cy={yPulsoB} r={6} fill={KIN.gold} opacity={1 - tPulso} filter={G} />
              </>
            )}

            {frame >= impactFrame && frame < impactFrame + 20 && Array.from({ length: 12 }, (_, k) => {
              const a = (k / 12) * Math.PI * 2;
              const d = ip(frame, [impactFrame, impactFrame + 16], [0, 80], OUT);
              const o = ip(frame, [impactFrame, impactFrame + 4, impactFrame + 18], [0, 1, 0]);
              return <circle key={k} cx={CX + Math.cos(a) * d} cy={Y_SOQ + Math.sin(a) * d}
                             r={3.2} fill={KIN.green} opacity={o} />;
            })}
          </g>
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

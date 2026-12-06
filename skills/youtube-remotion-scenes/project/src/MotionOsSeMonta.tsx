import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, PISO, Scrim, SNAP, useImpact } from "./fx";
import { Glifo } from "./glifosV2";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const osSeMontaSchema = z.object({

  pecaFrames: z.array(z.number()),
  pecaRotulos: z.array(z.string()),
  pecaGlifos: z.array(z.string()),
  caboContinuoFrame: z.number(),
  caboTracejadoFrame: z.number(),
  pulsoAtravessaFrames: z.array(z.number()),
  cardsAndamFrame: z.number(),
  impactFrame: z.number(),
  durF: z.number(),
  corPrimaria: z.string(),
  corSinal: z.string(),
  corIa: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof osSeMontaSchema>;

const VW = 880;
const VH = 372;
const CH = { x: 326, y: 88.9, w: 250, h: 182.3 };
const CHC = { x: CH.x + CH.w / 2, y: CH.y + CH.h / 2 };
const CH_T = CH.w / 0.8;
const WA = { x: 44, y: CHC.y };
const CABO_X0 = 86;
const CABO_X1 = 312;
const CABO1_Y = CHC.y - 30;
const CABO2_Y = CHC.y + 30;
const RAIL = { y: 100, x0: CH.x + CH.w, x1: 700 };
const KB = { x: 630, y: 150, w: 240, h: 190 };
const COL = [KB.x + 40, KB.x + 120, KB.x + 200];
const LINHAS = [180, 310];
const CHIP = { x: KB.x + KB.w / 2, y: KB.y + KB.h / 2 };
const CHAO = VH - 14;

const PESO_CHASSI = (4.4 * 24) / CH_T;

export const MotionOsSeMonta: React.FC<Props> = ({
  pecaFrames, pecaRotulos, pecaGlifos,
  caboContinuoFrame, caboTracejadoFrame, pulsoAtravessaFrames, cardsAndamFrame,
  impactFrame, durF, corPrimaria, corSinal, corIa,
  transparent, anchor, padTop, padLeft, scrim, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: transparent ? 1.4 : 2.6, pulse: 0,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(8, durF - SAIDA);
  const op = interpolate(frame, [0, 6, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const P = (i: number, fallback: number) =>
    Number.isFinite(pecaFrames[i]) ? pecaFrames[i] : fallback;

  const nasce = (f0: number, d = 10) =>
    interpolate(frame - f0, [0, d], [0, 1], { ...clamp, easing: OUT });
  const pop = (f0: number) =>
    interpolate(spring({ frame: frame - f0, fps, config: { damping: 11, mass: 0.5, stiffness: 210 } }),
      [0, 0.5, 1], [0.55, 1.14, 1], clamp);

  const fSistema = P(0, 12);
  const fMalha = P(1, 23);
  const fTrilho = P(2, 39);
  const fSoquete = P(3, 84);
  const fWhats = P(4, 97);
  const fCabo1 = Number.isFinite(caboContinuoFrame) ? caboContinuoFrame : P(5, 111);
  const fCabo2 = Number.isFinite(caboTracejadoFrame) ? caboTracejadoFrame : P(6, 133);
  const fCrm = P(7, 158);
  const fIa = P(8, 175);

  const [pA, pB, pC] = [
    pulsoAtravessaFrames[0] ?? fWhats + 1,
    pulsoAtravessaFrames[1] ?? fWhats + 32,
    pulsoAtravessaFrames[2] ?? fCrm + 2,
  ];
  const pD = pC + 14;

  const resp = (k: number) => 1 + 0.008 * Math.sin(frame * 0.09 + k);

  let luz: { x: number; y: number; on: boolean } = { x: WA.x, y: WA.y, on: false };
  if (frame >= pA && frame < pB) {
    const t = interpolate(frame - pA, [0, pB - pA], [0, 1], { ...clamp, easing: OUT });
    luz = { x: WA.x + (CH.x - WA.x) * t, y: WA.y, on: true };
  } else if (frame >= pB && frame < pC) {
    const t = interpolate(frame - pB, [0, pC - pB], [0, 1], clamp);
    luz = { x: CH.x + CH.w * t, y: CHC.y + Math.sin(t * Math.PI * 2) * 26, on: true };
  } else if (frame >= pC && frame < pD) {
    const t = interpolate(frame - pC, [0, pD - pC], [0, 1], { ...clamp, easing: OUT });
    luz = {
      x: CH.x + CH.w + (CHIP.x - CH.x - CH.w) * t,
      y: CHC.y + (CHIP.y - CHC.y) * t - Math.sin(t * Math.PI) * 46,
      on: true,
    };
  }

  const S = escala;
  const fLab = Math.max(30, Math.ceil(PISO / Math.max(0.2, S)));

  const scrimRx = Math.min(44, (((VW * S) / 2 / 1920) / 0.38) * 100);
  const scrimRy = Math.min(66, (((VH * S) / 2 / 1080) / 0.38) * 100);

  const rot = (i: number) => pecaRotulos[i] ?? "";

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        overflow: "hidden",
        justifyContent: atTop ? "flex-start" : "center",
        alignItems: atTop ? "flex-start" : "center",
        paddingTop: atTop ? padTop : 0,
        paddingLeft: atTop ? padLeft : 0,
      }}
    >
      {scrim > 0 ? (
        <Scrim
          cx={atTop ? ((padLeft + (VW * S) / 2) / 1920) * 100 : 50}
          cy={atTop ? ((padTop + (VH * S) / 2) / 1080) * 100 : 50}
          rx={scrimRx}
          ry={scrimRy}
          intensity={scrim * op}
        />
      ) : null}

      <div
        style={{
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${S})`,
          transformOrigin: atTop ? "top left" : "center",
          opacity: op,
          fontFamily: SANS,
        }}
      >
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ display: "block", overflow: "visible" }}>
          <defs>
            <GlowDefs id="osmGlow" std={4} />
            <GlowDefs id="osmForte" std={8} />
          </defs>

          {(() => {
            const b = interpolate(frame, [0, 8], [0, 1], clamp);
            return (
              <g opacity={b}>
                <path d={`M 14 ${CHAO} H ${VW - 14}`} stroke="#4A566A" strokeWidth={3} opacity={0.9} />
                {Array.from({ length: 15 }, (_, i) => (
                  <path key={`t${i}`} d={`M ${26 + i * 60} ${CHAO} v 11`} stroke="#4A566A" strokeWidth={2.4} opacity={0.6} />
                ))}
                <path d={`M 14 ${CHAO + 10} H ${VW - 14}`} stroke="#4A566A" strokeWidth={2} opacity={0.45} />
              </g>
            );
          })()}

          <g transform={`translate(${CHC.x} ${CHC.y}) scale(${resp(0)}) translate(${-CHC.x} ${-CHC.y})`}>
            {frame >= fSistema && (
              <>
                <rect
                  x={CH.x} y={CH.y} width={CH.w} height={CH.h} rx={28}
                  fill="none" stroke={corPrimaria} strokeWidth={4}
                  filter="url(#osmGlow)"
                  pathLength={1} strokeDasharray={1}
                  strokeDashoffset={1 - nasce(fSistema + 3, 14)}
                />
                {[[CH.x, CH.y, 1, 1], [CH.x + CH.w, CH.y, -1, 1],
                  [CH.x, CH.y + CH.h, 1, -1], [CH.x + CH.w, CH.y + CH.h, -1, -1]].map((c, i) => {
                  const k = pop(fSistema + i * 2);
                  return (
                    <path
                      key={`c${i}`}
                      d={`M ${c[0] + c[2] * 46} ${c[1]} H ${c[0]} V ${c[1] + c[3] * 46}`}
                      fill="none" stroke={corPrimaria} strokeWidth={5.4} strokeLinecap="round"
                      opacity={nasce(fSistema + i * 2, 6)}
                      transform={`translate(${CH.x + CH.w / 2} ${CH.y + CH.h / 2}) scale(${k}) translate(${-(CH.x + CH.w / 2)} ${-(CH.y + CH.h / 2)})`}
                    />
                  );
                })}
              </>
            )}

            {frame >= fMalha && (
              <g opacity={nasce(fMalha, 12) * 0.92} filter="url(#osmGlow)">
                <Glifo nome="chassi" cor={corPrimaria} tam={CH_T} x={CHC.x} y={CHC.y} peso={PESO_CHASSI} />
                {[0, 1, 2].map((i) => {
                  const y = CH.y + 52 + i * 54;
                  const t = interpolate(frame - fMalha - i * 4, [0, 16], [0, 1], { ...clamp, easing: OUT });
                  return (
                    <path
                      key={`m${i}`}
                      d={`M ${CH.x + 26} ${y} H ${CH.x + CH.w - 26}`}
                      stroke={corSinal} strokeWidth={2.4} opacity={0.55}
                      pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t}
                    />
                  );
                })}
                {[0, 1, 2].map((i) => {
                  const y = CH.y + 52 + i * 54;
                  const u = ((frame * 0.014 + i * 0.33) % 1);
                  return frame < fMalha + 8 ? null : (
                    <circle key={`d${i}`} cx={CH.x + 26 + (CH.w - 52) * u} cy={y} r={4} fill={corSinal} opacity={0.9} />
                  );
                })}
              </g>
            )}
          </g>

          {frame >= fTrilho && (
            <g opacity={nasce(fTrilho, 8)}>
              <path
                d={`M ${RAIL.x0} ${RAIL.y} H ${RAIL.x1}`}
                stroke={corPrimaria} strokeWidth={3.6} opacity={0.9}
                pathLength={1} strokeDasharray={1} strokeDashoffset={1 - nasce(fTrilho, 10)}
              />
              <path
                d={`M ${RAIL.x0} ${RAIL.y + 13} H ${RAIL.x1}`}
                stroke={corPrimaria} strokeWidth={2} opacity={0.4}
                pathLength={1} strokeDasharray={1} strokeDashoffset={1 - nasce(fTrilho + 3, 10)}
              />
              {(() => {
                const t = interpolate(frame - fTrilho - 6, [0, 26], [0, 1], { ...clamp, easing: SNAP });
                const x = RAIL.x0 + 26 + (RAIL.x1 - RAIL.x0 - 40) * t;
                const bob = Math.sin(frame * 0.11) * 2.4;
                return (
                  <g filter="url(#osmGlow)">
                    <Glifo nome="selo" cor={corSinal} tam={62} x={x} y={RAIL.y - 18 + bob} peso={1.9} />
                  </g>
                );
              })()}
            </g>
          )}

          {frame >= fSoquete && (
            <g opacity={nasce(fSoquete, 7)}>
              <path
                d={`M ${CH.x + 6} ${CABO1_Y - 20} H ${CH.x - 14} V ${CABO2_Y + 20} H ${CH.x + 6}`}
                fill="none" stroke={corPrimaria} strokeWidth={3.2} strokeLinejoin="round"
              />
              {[-18, 0, 18].map((dy, i) => (
                <path key={`p${i}`} d={`M ${CH.x - 10} ${CHC.y + dy} h 14`}
                  stroke={corPrimaria} strokeWidth={3} strokeLinecap="round"
                  opacity={interpolate(frame - fSoquete - i * 2, [0, 6], [0, 0.9], clamp)} />
              ))}
            </g>
          )}

          {frame >= fWhats && (
            <g
              transform={`translate(${WA.x} ${WA.y}) scale(${pop(fWhats) * resp(1.7)}) translate(${-WA.x} ${-WA.y})`}
              opacity={nasce(fWhats, 6)}
              filter="url(#osmGlow)"
            >
              <Glifo nome={pecaGlifos[4] || "whatsapp"} cor={corPrimaria} tam={88} x={WA.x} y={WA.y} peso={1.8} />
            </g>
          )}

          {frame >= fWhats && (() => {
            const nasceu = nasce(fWhats + 2, 10);
            const engrossa = interpolate(frame - fCabo1, [0, 10], [0, 1], { ...clamp, easing: OUT });
            return (
              <g>
                <path
                  d={`M ${CABO_X0} ${CABO1_Y} H ${CABO_X1}`}
                  stroke={corPrimaria} strokeWidth={(2.4 + engrossa * 3.4) * 3.4}
                  opacity={(0.1 + engrossa * 0.16)} strokeLinecap="round"
                  pathLength={1} strokeDasharray={1} strokeDashoffset={1 - nasceu}
                />
                <path
                  d={`M ${CABO_X0} ${CABO1_Y} H ${CABO_X1}`}
                  stroke={corPrimaria} strokeWidth={2.4 + engrossa * 3.4}
                  opacity={0.55 + engrossa * 0.45} strokeLinecap="round"
                  pathLength={1} strokeDasharray={1} strokeDashoffset={1 - nasceu}
                />
                {frame >= fWhats && frame < fCabo1 + 6 && (
                  <circle
                    cx={CABO_X0 + (CABO_X1 - CABO_X0) * (((frame - fWhats) * 0.055) % 1)}
                    cy={CABO1_Y} r={6} fill={corSinal} filter="url(#osmGlow)"
                  />
                )}
                {rot(5) ? (
                  <text x={CABO_X0 + 4} y={CABO1_Y - 26} textAnchor="start"
                    fontFamily={SANS} fontWeight={800} fontSize={fLab} fill={corPrimaria}
                    stroke="#000" strokeWidth={6} paintOrder="stroke"
                    opacity={nasce(fCabo1, 8)}>
                    {rot(5)}
                  </text>
                ) : null}
              </g>
            );
          })()}

          {frame >= fCabo2 && (
            <g opacity={nasce(fCabo2, 9)}>
              <path
                d={`M ${CABO_X0} ${CABO2_Y} H ${CABO_X1}`}
                stroke={corPrimaria} strokeWidth={2.6} strokeLinecap="round"
                strokeDasharray="13 11" opacity={0.9}
                strokeDashoffset={-frame * 0.9}
              />
              {rot(6) ? (
                <text x={CABO_X0 + 4} y={CABO2_Y + 42} textAnchor="start"
                  fontFamily={SANS} fontWeight={800} fontSize={fLab} fill={corPrimaria}
                  stroke="#000" strokeWidth={6} paintOrder="stroke">
                  {rot(6)}
                </text>
              ) : null}
            </g>
          )}

          {frame >= fCrm && (() => {
            const k = pop(fCrm);
            const ap = nasce(fCrm, 8);
            const anda = (i: number) =>
              interpolate(frame - cardsAndamFrame - i * 5, [0, 16], [0, 1], { ...clamp, easing: SNAP });
            const cards = [
              { col: 0, linha: 0 },
              { col: 1, linha: 0 },
              { col: 0, linha: 1 },
            ];
            return (
              <g
                transform={`translate(${KB.x + KB.w / 2} ${KB.y + KB.h / 2}) scale(${k * resp(3.1)}) translate(${-(KB.x + KB.w / 2)} ${-(KB.y + KB.h / 2)})`}
                opacity={ap}
              >
                <rect x={KB.x} y={KB.y} width={KB.w} height={KB.h} rx={12}
                  fill="none" stroke={corPrimaria} strokeWidth={3.8} filter="url(#osmGlow)" />
                <path d={`M ${KB.x + 80} ${KB.y} V ${KB.y + KB.h} M ${KB.x + 160} ${KB.y} V ${KB.y + KB.h}`}
                  stroke={corPrimaria} strokeWidth={2} opacity={0.55} />
                {cards.map((c, i) => {
                  const cx = COL[c.col] + (COL[c.col + 1] - COL[c.col]) * anda(i);
                  return (
                    <rect key={`k${i}`} x={cx - 32} y={LINHAS[c.linha] - 15} width={64} height={30} rx={6}
                      fill="none" stroke={anda(i) > 0.05 ? corIa : corPrimaria} strokeWidth={3.4}
                      opacity={0.95} />
                  );
                })}
              </g>
            );
          })()}

          {frame >= fIa && (
            <g
              transform={`translate(${CHIP.x} ${CHIP.y}) scale(${pop(fIa) * (1 + 0.035 * Math.abs(Math.sin(frame * 0.2)))}) translate(${-CHIP.x} ${-CHIP.y})`}
              filter="url(#osmForte)"
              opacity={nasce(fIa, 6)}
            >
              <Glifo nome={pecaGlifos[8] || "chip"} cor={corIa} tam={92} x={CHIP.x} y={CHIP.y} peso={1.5} />
            </g>
          )}

          {luz.on && (
            <g filter="url(#osmForte)">
              <circle cx={luz.x} cy={luz.y} r={9} fill={corSinal} />
              <circle cx={luz.x - 20} cy={luz.y} r={4.5} fill={corSinal} opacity={0.4} />
            </g>
          )}
        </svg>
      </div>

      <Flash opacity={flash * 0.4} color={corIa} at={atTop ? "78% 22%" : "50% 44%"} />
    </AbsoluteFill>
  );
};

export const osSeMontaDefaults: Props = {
  pecaFrames: [12, 23, 39, 84, 97, 111, 133, 158, 175],
  pecaRotulos: ["", "", "", "", "", "OFICIAL", "NÃO OFICIAL", "", ""],
  pecaGlifos: ["", "", "", "", "whatsapp", "", "", "kanban", "chip"],
  caboContinuoFrame: 111,
  caboTracejadoFrame: 133,
  pulsoAtravessaFrames: [98, 130, 160],
  cardsAndamFrame: 178,
  impactFrame: 175,
  durF: 207,
  corPrimaria: KIN.gold,
  corSinal: KIN.green,
  corIa: KIN.cyan,
  transparent: true,
  anchor: "top",
  padTop: 55,
  padLeft: 1100,
  scrim: 0.85,
  escala: 0.886,
};

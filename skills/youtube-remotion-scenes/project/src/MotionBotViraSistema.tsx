import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, PISO, Scrim, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const botViraSistemaSchema = z.object({
  pecaFrames: z.array(z.number()),
  pecaRotulos: z.array(z.string()),
  pingPongCiclos: z.number(),
  afastaFrame: z.number(),
  zoomDe: z.number(),
  zoomPara: z.number(),
  recursoFrames: z.array(z.number()),
  impactFrame: z.number(),
  durF: z.number(),
  corPrimaria: z.string(),
  corSinal: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof botViraSistemaSchema>;

const VW = 1200;
const VH = 680;
const CX = VW / 2;
const CY = VH / 2;
const MEIO = 46;
const RNO = 15;

const SLOTS = Array.from({ length: 46 }, (_, i) => {
  const a = (i * 2.399963) % (Math.PI * 2);
  const r = 130 + ((i * 97) % 560);
  const w = 46 + ((i * 37) % 58);
  const h = 15 + ((i * 53) % 16);
  return {
    x: Math.cos(a) * r * 1.35,
    y: Math.sin(a) * r * 0.82,
    w, h,
    onda: i % 4,
    ciano: i % 3 === 0,
  };
});

export const MotionBotViraSistema: React.FC<Props> = ({
  pecaFrames, pecaRotulos, pingPongCiclos, afastaFrame, zoomDe, zoomPara, recursoFrames,
  impactFrame, durF, corPrimaria, corSinal,
  transparent, anchor, padTop, padLeft, scrim, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: transparent ? 1.4 : 3.0, pulse: 0,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(8, durF - SAIDA);
  const op = interpolate(frame, [0, 6, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const fIni = Number.isFinite(pecaFrames[0]) ? pecaFrames[0] : 12;
  const fAfasta = Number.isFinite(afastaFrame) ? afastaFrame : (pecaFrames[3] ?? 170);

  const T = Math.max(1, fAfasta - fIni);
  const u = interpolate(frame - fIni, [0, T], [0, 1], clamp);
  const velFinal = (pingPongCiclos * (0.45 + 1.1)) / T;
  const fase = frame <= fAfasta
    ? pingPongCiclos * (0.45 * u + 0.55 * u * u)
    : pingPongCiclos + (frame - fAfasta) * velFinal;
  const s = 0.5 - 0.5 * Math.cos(Math.PI * 2 * fase);
  const bolaX = -MEIO + 2 * MEIO * s;
  const viva = frame >= fIni;

  const bateuEsq = Math.abs(s) < 0.06;
  const bateuDir = Math.abs(1 - s) < 0.06;

  const zoom = interpolate(frame - fAfasta, [0, 34], [zoomDe, zoomPara], { ...clamp, easing: SUCK });

  const ondaF = (k: number) =>
    Number.isFinite(recursoFrames[k]) ? recursoFrames[k] : (pecaFrames[4] ?? 209) + k * 7;
  const nascidoSlot = (i: number) => {
    const f0 = ondaF(SLOTS[i].onda);
    return interpolate(frame - f0 - (i % 5) * 2, [0, 12], [0, 1], { ...clamp, easing: OUT });
  };
  const placaOp = interpolate(frame - fAfasta, [0, 22], [0, 1], clamp);

  const S = escala;
  const fLab = Math.max(30, Math.ceil(PISO / Math.max(0.2, S)));
  const scrimRx = Math.min(58, (((VW * S) / 2 / 1920) / 0.38) * 100);
  const scrimRy = Math.min(80, (((VH * S) / 2 / 1080) / 0.38) * 100);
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
      {!transparent ? <Vignette color={corSinal} /> : null}
      {scrim > 0 ? (
        <Scrim
          cx={atTop ? ((padLeft + (VW * S) / 2) / 1920) * 100 : 50}
          cy={atTop ? ((padTop + (VH * S) / 2) / 1080) * 100 : 50}
          rx={scrimRx} ry={scrimRy} intensity={scrim * op}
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
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ display: "block", overflow: "hidden" }}>
          <defs>
            <GlowDefs id="bvsGlow" std={4} />
            <GlowDefs id="bvsForte" std={9} />
            <clipPath id="bvsCorte">
              <rect x={0} y={0} width={VW} height={VH} />
            </clipPath>
          </defs>

          <g clipPath="url(#bvsCorte)">
            <g transform={`translate(${CX} ${CY}) scale(${zoom})`}>

              {placaOp > 0.01 && (
                <g opacity={placaOp}>
                  {Array.from({ length: 9 }, (_, i) => {
                    const y = (i - 4) * 92;
                    return <path key={`gh${i}`} d={`M -1100 ${y} H 1100`} stroke={corPrimaria}
                      strokeWidth={1.6} opacity={Math.abs(y) < 140 ? 0 : 0.16} />;
                  })}
                  {Array.from({ length: 13 }, (_, i) => {
                    const x = (i - 6) * 150;
                    return <path key={`gv${i}`} d={`M ${x} -700 V 700`} stroke={corPrimaria}
                      strokeWidth={1.6} opacity={Math.abs(x) < 260 ? 0 : 0.16} />;
                  })}
                  {[86, 120].map((r, i) => (
                    <rect key={`b${i}`} x={-r * 1.9} y={-r} width={r * 3.8} height={r * 2} rx={10}
                      fill="none" stroke={corPrimaria} strokeWidth={i ? 2 : 3} opacity={i ? 0.35 : 0.6} />
                  ))}
                  {SLOTS.map((sl, i) => {
                    const n = nascidoSlot(i);
                    if (n <= 0.01) return null;
                    const cor = sl.ciano ? corSinal : corPrimaria;
                    return (
                      <g key={`s${i}`} opacity={n * 0.92}>
                        <path
                          d={`M ${sl.x + (sl.x > 0 ? -sl.w / 2 : sl.w / 2)} ${sl.y} h ${sl.x > 0 ? -26 : 26} v ${sl.y > 0 ? -18 : 18}`}
                          fill="none" stroke={cor} strokeWidth={1.8} opacity={0.5}
                          pathLength={1} strokeDasharray={1} strokeDashoffset={1 - n}
                        />
                        <rect
                          x={sl.x - sl.w / 2} y={sl.y - sl.h / 2}
                          width={sl.w} height={sl.h} rx={4}
                          fill="none" stroke={cor} strokeWidth={2.6}
                          transform={`translate(${sl.x} ${sl.y}) scale(${0.6 + n * 0.4}) translate(${-sl.x} ${-sl.y})`}
                        />
                        <circle cx={sl.x - sl.w / 2 + 7} cy={sl.y} r={2.4} fill={cor} opacity={0.9} />
                      </g>
                    );
                  })}
                </g>
              )}

              {viva && (
                <g filter="url(#bvsGlow)">
                  <path d={`M ${-MEIO} 0 H ${MEIO}`} stroke={corPrimaria} strokeWidth={2.6} opacity={0.75} />
                  <circle cx={-MEIO} cy={0} r={RNO} fill="none" stroke={corPrimaria}
                    strokeWidth={bateuEsq ? 4.4 : 2.8} opacity={bateuEsq ? 1 : 0.7} />
                  <circle cx={MEIO} cy={0} r={RNO} fill="none" stroke={corPrimaria}
                    strokeWidth={bateuDir ? 4.4 : 2.8} opacity={bateuDir ? 1 : 0.7} />
                  <circle cx={bolaX} cy={0} r={7.5} fill={corSinal} />
                </g>
              )}

              {placaOp > 0.01 && (
                <rect x={-MEIO - 26} y={-34} width={(MEIO + 26) * 2} height={68} rx={7}
                  fill="none" stroke={corSinal} strokeWidth={2.4} opacity={placaOp * 0.85} />
              )}
            </g>
          </g>

          {rot(3) ? (
            <text x={CX} y={VH - 34} textAnchor="middle" fontFamily={SANS} fontWeight={800}
              fontSize={fLab} fill={corPrimaria} stroke="#000" strokeWidth={6} paintOrder="stroke"
              opacity={interpolate(frame - fAfasta, [0, 10], [0, 1], clamp)}>
              {rot(3)}
            </text>
          ) : null}
        </svg>
      </div>

      <Flash opacity={flash * 0.45} color={corSinal} />
    </AbsoluteFill>
  );
};

export const botViraSistemaDefaults: Props = {
  pecaFrames: [12, 62, 127, 170, 209],
  pecaRotulos: ["", "", "", "", ""],
  pingPongCiclos: 5,
  afastaFrame: 170,
  zoomDe: 7.5,
  zoomPara: 1,
  recursoFrames: [209, 215, 222, 230],
  impactFrame: 170,
  durF: 237,
  corPrimaria: KIN.gold,
  corSinal: KIN.cyan,
  transparent: false,
  anchor: "center",
  padTop: 172,
  padLeft: 1000,
  scrim: 0,
  escala: 1.4,
};

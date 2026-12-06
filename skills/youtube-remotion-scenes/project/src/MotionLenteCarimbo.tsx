import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, Scrim, SNAP, SUCK, useImpact } from "./fx";

export const lenteCarimboSchema = z.object({

  pecaFrames: z.array(z.number()),
  nBarras: z.number(),
  durF: z.number(),
  impactFrame: z.number(),
  corEntrada: z.string(),
  corCarimbo: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof lenteCarimboSchema>;

const VW = 600;
const VH = 300;
const BX0 = 96, BX1 = 306, BY0 = 16, BY1 = 284;
const Y_ALTO = 96;
const Y_BAIXO = 216;
const MEIA = 30;
const PAREDE = 404;
const PIVO_Y = (Y_ALTO + Y_BAIXO) / 2;

const VEST = 350;
const ACO = "#8090A2";
const FECHADO = "#A8B6C8";
const ESCURO = "rgba(7,9,14,0.9)";

const q2 = (p0: [number, number], c: [number, number], p1: [number, number], t: number): [number, number] => [
  (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0],
  (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1],
];

const T: React.FC<{ d: string; cor: string; w?: number; op?: number }> = ({ d, cor, w = 4, op = 1 }) => (
  <>
    <path d={d} fill="none" stroke={ESCURO} strokeWidth={w + 7} strokeLinecap="round"
      strokeLinejoin="round" opacity={op * 0.85} />
    <path d={d} fill="none" stroke={cor} strokeWidth={w} strokeLinecap="round"
      strokeLinejoin="round" opacity={op} />
  </>
);

const Capsula: React.FC<{ x: number; y: number; cor: string; k: number; op: number }> = ({ x, y, cor, k, op }) => (
  <g transform={`translate(${x} ${y}) scale(${k} 1)`} opacity={op}>
    <rect x={-37} y={-19} width={74} height={38} rx={19} fill={ESCURO} stroke={ESCURO} strokeWidth={7} />
    <g filter="url(#lcGlow)">
      <rect x={-37} y={-19} width={74} height={38} rx={19} fill="rgba(11,13,18,0.9)" stroke={cor} strokeWidth={4.2} />
      <path d="M -17 -6 H 17 M -17 6 H 6" stroke={cor} strokeWidth={3.4} strokeLinecap="round" />
    </g>
  </g>
);

export const MotionLenteCarimbo: React.FC<Props> = ({
  pecaFrames, nBarras, durF, impactFrame, corEntrada, corCarimbo,
  transparent, anchor, padTop, padLeft, scrim, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: transparent ? 1.6 : 3, pulse: 0,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(8, durF - SAIDA);
  const op = interpolate(frame, [0, 6, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const pf = (i: number, fb: number) => (pecaFrames.length > i ? pecaFrames[i] : fb);
  const ENTRA = pf(0, 12);
  const BARRAS = pf(1, 70);
  const VARRE = pf(2, 147);
  const SAI = pf(3, 176);
  const PORTA = pf(4, impactFrame);

  const tIn = interpolate(frame - ENTRA, [0, 34], [0, 1], { ...clamp, easing: SUCK });
  const xIn = -70 + tIn * (BX0 + 24 + 70);
  const engole = interpolate(tIn, [0.78, 1], [1, 0.05], clamp);
  const opIn = interpolate(tIn, [0, 0.06, 0.86, 1], [0, 1, 1, 0], clamp);

  const n = Math.max(2, Math.round(nBarras));
  const passo = 7;
  const largura = [0.94, 0.62, 0.86, 0.48, 0.76, 0.58, 0.9, 0.44];

  const varrendo = frame >= VARRE && frame < SAI + 8;
  const ciclo = 26;
  const varr = ((frame - VARRE) % ciclo) / ciclo;

  const giro = interpolate(frame - PORTA, [0, 16], [0, 180], { ...clamp, easing: SNAP });
  const abertoBaixo = frame >= PORTA + 9;

  const tOut = interpolate(frame - SAI, [0, 16], [0, 1], { ...clamp, easing: OUT });
  const xOut = BX1 - 26 + tOut * (VEST - (BX1 - 26));
  const tGo = interpolate(frame - (PORTA + 16), [0, 40], [0, 1], { ...clamp, easing: OUT });
  let cx = xOut, cy = Y_ALTO;
  if (tGo > 0) {
    if (tGo < 0.4) {
      const [gx, gy] = q2([VEST, Y_ALTO], [VEST - 14, PIVO_Y], [VEST, Y_BAIXO], tGo / 0.4);
      cx = gx; cy = gy;
    } else {
      cx = VEST + ((tGo - 0.4) / 0.6) * 262;
      cy = Y_BAIXO;
    }
  }
  const carimbada = frame >= SAI;
  const opOut = interpolate(tGo, [0.92, 1], [1, 0.2], clamp);

  const resp = 1 + 0.018 * Math.sin(frame * 0.09);
  const brilhoCorpo = varrendo ? 1 : 0.62;
  const S = escala * (atTop ? 1 : 1.9);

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
          rx={((VW * S) / 1920) * 100 * 0.82}
          ry={((VH * S) / 1080) * 100 * 1.05}
          intensity={scrim * op}
        />
      ) : null}

      <div
        style={{
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${S})`,
          transformOrigin: atTop ? "top left" : "center",
          opacity: op,
        }}
      >
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ display: "block", overflow: "visible" }}>
          <defs>
            <GlowDefs id="lcGlow" std={4} />
            <clipPath id="lcVidro">
              <rect x={BX0} y={BY0} width={BX1 - BX0} height={BY1 - BY0} rx={22} />
            </clipPath>
          </defs>

          <T d={`M -70 ${Y_ALTO - MEIA} H ${BX0 - 26} L ${BX0} ${Y_ALTO - 14}`} cor={ACO} />
          <T d={`M -70 ${Y_ALTO + MEIA} H ${BX0 - 26} L ${BX0} ${Y_ALTO + 14}`} cor={ACO} />

          {[Y_ALTO, Y_BAIXO].map((yc, i) => {
            const aberto = i === 0 ? !abertoBaixo : abertoBaixo;
            const c = aberto ? corCarimbo : FECHADO;
            const o = aberto ? 1 : 0.7;
            return (
              <g key={`c${i}`}>
                <T d={`M ${PAREDE + 10} ${yc - MEIA} H ${VW - 46}`} cor={c} op={o} />
                <T d={`M ${PAREDE + 10} ${yc + MEIA} H ${VW - 46}`} cor={c} op={o} />
                <T d={`M ${VW - 62} ${yc - 21} L ${VW - 22} ${yc} L ${VW - 62} ${yc + 21}`} cor={c} op={o} w={5} />
              </g>
            );
          })}

          <g transform={`translate(${(BX0 + BX1) / 2} ${(BY0 + BY1) / 2}) scale(${resp}) translate(${-(BX0 + BX1) / 2} ${-(BY0 + BY1) / 2})`}>
            <rect x={BX0} y={BY0} width={BX1 - BX0} height={BY1 - BY0} rx={22}
              fill="rgba(9,11,16,0.86)" stroke={ESCURO} strokeWidth={9} />
            <rect x={BX0} y={BY0} width={BX1 - BX0} height={BY1 - BY0} rx={22}
              fill="none" stroke={corEntrada} strokeWidth={4.6}
              opacity={brilhoCorpo} filter="url(#lcGlow)" />
            <path d={`M ${BX0 + 22} ${BY1 - 26} L ${BX1 - 38} ${BY0 + 22}`}
              stroke={corEntrada} strokeWidth={2.4} opacity={0.22} strokeLinecap="round" />

            <g clipPath="url(#lcVidro)">
              {Array.from({ length: n }, (_, i) => {
                const nasce = BARRAS + i * passo;
                const on = interpolate(frame - nasce, [0, 7], [0, 1], clamp);
                if (on <= 0.01) return null;
                const w = (BX1 - BX0 - 62) * largura[i % largura.length];
                const y = BY0 + 40 + i * ((BY1 - BY0 - 80) / Math.max(1, n - 1));
                const vivo = 0.66 + 0.34 * Math.abs(Math.sin(frame * 0.07 + i));
                return (
                  <rect key={`b${i}`} x={BX0 + 31} y={y - 8} width={w * on} height={16} rx={8}
                    fill={corEntrada} opacity={on * vivo * 0.9} />
                );
              })}

              {varrendo && [0, 1, 2].map((k) => {
                const t = varr - k * 0.05;
                if (t < 0 || t > 1) return null;
                const y = BY0 + t * (BY1 - BY0);
                return (
                  <rect key={`v${k}`} x={BX0} y={y - (k === 0 ? 3.5 : 2)} width={BX1 - BX0}
                    height={k === 0 ? 7 : 4} fill={corCarimbo}
                    opacity={(k === 0 ? 1 : 0.36 - k * 0.11) * interpolate(t, [0, 0.06, 0.94, 1], [0, 1, 1, 0], clamp)} />
                );
              })}
            </g>
          </g>

          <T d={`M ${PAREDE} ${BY0 + 18} V ${Y_ALTO - MEIA}`} cor={ACO} w={5} />
          <T d={`M ${PAREDE} ${Y_ALTO + MEIA} V ${Y_BAIXO - MEIA}`} cor={ACO} w={5} />
          <T d={`M ${PAREDE} ${Y_BAIXO + MEIA} V ${BY1 - 18}`} cor={ACO} w={5} />
          <g transform={`rotate(${giro} ${PAREDE} ${PIVO_Y})`}>
            <rect x={PAREDE - 11} y={Y_BAIXO - MEIA - 3} width={22} height={MEIA * 2 + 6} rx={11}
              fill={ESCURO} stroke={ESCURO} strokeWidth={7} />
            <rect x={PAREDE - 11} y={Y_BAIXO - MEIA - 3} width={22} height={MEIA * 2 + 6} rx={11}
              fill="rgba(11,13,18,0.92)" stroke={KIN.red} strokeWidth={4} filter="url(#lcGlow)" />
          </g>
          <circle cx={PAREDE} cy={PIVO_Y} r={11} fill={ESCURO} />
          <circle cx={PAREDE} cy={PIVO_Y} r={7} fill={corCarimbo} filter="url(#lcGlow)" />

          {frame >= ENTRA && tIn < 1 ? (
            <Capsula x={xIn} y={Y_ALTO} cor={corEntrada} k={engole} op={opIn} />
          ) : null}
          {carimbada ? (
            <>
              {tGo > 0.02 ? (
                <g opacity={0.32 * opOut}>
                  <circle cx={cx - 42} cy={cy} r={8} fill={corCarimbo} />
                  <circle cx={cx - 68} cy={cy} r={5} fill={corCarimbo} />
                </g>
              ) : null}
              <Capsula x={cx} y={cy} cor={corCarimbo} k={1} op={opOut} />
            </>
          ) : null}
        </svg>
      </div>

      {atTop ? (
        <div style={{ position: "absolute", left: padLeft + PAREDE * S, top: padTop + PIVO_Y * S }}>
          <Ricochet frame={frame} fps={fps} impactFrame={PORTA} colors={[corCarimbo, KIN.red]}
            spread={70} count={7} />
        </div>
      ) : (
        <div style={{ position: "absolute", left: "50%", top: "50%" }}>
          <Ricochet frame={frame} fps={fps} impactFrame={PORTA} colors={[corCarimbo, KIN.red]}
            spread={120} count={9} />
        </div>
      )}
      <Flash opacity={flash * 0.5} color={corCarimbo} />
    </AbsoluteFill>
  );
};

export const lenteCarimboDefaults: Props = {
  pecaFrames: [12, 70, 147, 176, 192],
  nBarras: 5,
  durF: 240,
  impactFrame: 192,
  corEntrada: KIN.cyan,
  corCarimbo: KIN.gold,
  transparent: false,
  anchor: "center",
  padTop: 300,
  padLeft: 80,
  scrim: 0,
  escala: 1,
};

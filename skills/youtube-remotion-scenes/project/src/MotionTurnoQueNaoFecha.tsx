import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, GlowDefs, KIN, OUT, PISO, SNAP, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const RIPA = "#39424F";
const APAGADO = "#7D8794";
const COTA = "#CFE0E6";

export const turnoNaoFechaSchema = z.object({

  linha1: z.string(),

  linha2: z.string(),

  rotuloAgente: z.string(),

  rotuloHumano: z.string(),

  impactFrame: z.number(),

  humanoFrame: z.number(),
  durF: z.number(),
  corAgente: z.string(),
  corHumano: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof turnoNaoFechaSchema>;

export const MotionTurnoQueNaoFecha: React.FC<Props> = ({
  linha1, linha2, rotuloAgente, rotuloHumano, impactFrame, humanoFrame, durF,
  corAgente, corHumano, transparent, anchor, padTop, padLeft, scrim, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: atTop ? 1.7 : 3.4, pulse: 0 });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(10, durF - SAIDA);
  const op = interpolate(frame, [1, 8, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const VW = 1300, VH = 410;
  const LBL_R = 190;
  const BX0 = 210, BX1 = 1250;
  const BY0 = 164, BY1 = 244;
  const ABRE = 1120;
  const AX = 560, AY = 122;
  const HX = ABRE, HY = 292;
  const COTA_Y = 338;

  const inBar = interpolate(frame, [0, 7], [0, 1], clamp);
  const inRow = interpolate(frame, [3, 10], [0, 1], clamp);
  const inTit = interpolate(frame, [1, 9], [0, 1], clamp);

  const disp = spring({ frame: frame - impactFrame, fps, config: { damping: 11, mass: 0.5, stiffness: 210 } });
  const anelR = interpolate(disp, [0, 1], [16, 54], clamp);
  const anelOp = interpolate(frame - impactFrame, [0, 3, 22], [0, 0.85, 0], clamp);

  const msgT = interpolate(frame - impactFrame - 2, [0, 34], [0, 1], { ...clamp, easing: OUT });
  const pisca = frame < impactFrame ? 0.45 + 0.45 * Math.abs(Math.sin(frame * 0.42)) : 1;

  const acende = interpolate(spring({ frame: frame - humanoFrame, fps, config: { damping: 13, mass: 0.5, stiffness: 190 } }), [0, 1], [0, 1], clamp);

  const cotaIni = humanoFrame + 4;
  const cotaT = interpolate(frame - cotaIni, [0, 13], [0, 1], { ...clamp, easing: SNAP });
  const cotaX1 = AX + (HX - AX) * cotaT;
  const chamada = interpolate(frame - impactFrame, [4, 16], [0, 1], { ...clamp, easing: OUT });
  const tTxt = interpolate(frame - cotaIni - 8, [0, 13], [0, 1], { ...clamp, easing: OUT });

  const minFS = PISO / Math.max(0.5, escala);
  const FS1 = fit(linha1.length, 1240, minFS, 42, 0.6);
  const FS2 = fit(linha2.length, HX - AX + 300, minFS, 40, 0.6);
  const FSR = Math.max(minFS, 29);
  const halo = { paintOrder: "stroke" as const, stroke: "#05070B", strokeWidth: 7, strokeLinejoin: "round" as const };

  const seta = (x: number, dir: -1 | 1) =>
    `M${x},${COTA_Y} l${dir * 20},-8 l0,16 z`;

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg, overflow: "hidden",
      justifyContent: atTop ? "flex-start" : "center", alignItems: atTop ? "flex-start" : "center",
    }}>
      {!transparent && <Vignette color={corAgente} />}
      {transparent && scrim > 0 ? (
        <AbsoluteFill style={{
          background: `linear-gradient(to bottom, rgba(7,9,14,0) 7%, rgba(7,9,14,${scrim}) 14%, rgba(7,9,14,${scrim}) 58%, rgba(7,9,14,0) 67%)`,
          WebkitMaskImage: "linear-gradient(to right, #000 0%, #000 71%, transparent 78%)",
          maskImage: "linear-gradient(to right, #000 0%, #000 71%, transparent 78%)",
          opacity: op, pointerEvents: "none",
        }} />
      ) : null}

      <div style={{
        position: "absolute", left: atTop ? padLeft : "50%", top: atTop ? padTop : "50%",
        transform: `${atTop ? "" : "translate(-50%,-50%) "}translate(${shakeX}px, ${shakeY}px) scale(${escala})`,
        transformOrigin: atTop ? "top left" : "center", opacity: op,
      }}>
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ overflow: "visible" }}>
          <defs>
            <GlowDefs id="tf-glow" std={4} />
            <GlowDefs id="tf-glow-s" std={2.2} />
          </defs>

          <text x={30} y={50} fontFamily={SANS} fontWeight={800} fontSize={FS1} fill="#FFFFFF"
            {...halo} opacity={inTit}>{linha1}</text>

          <g opacity={inBar}>
            {Array.from({ length: 25 }, (_, i) => {
              const x = BX0 + ((BX1 - BX0) / 24) * i;
              return <line key={i} x1={x} y1={BY0 - 13} x2={x} y2={BY0 - 2}
                stroke={APAGADO} strokeWidth={i % 6 === 0 ? 3 : 1.6} opacity={i % 6 === 0 ? 0.75 : 0.4} />;
            })}
            {Array.from({ length: Math.floor((ABRE - BX0) / 26) }, (_, i) => {
              const x = BX0 + 8 + i * 26;
              return <line key={i} x1={x} y1={BY0 + 6} x2={x} y2={BY1 - 6} stroke={RIPA} strokeWidth={9} />;
            })}
            <rect x={BX0} y={BY0} width={ABRE - BX0} height={BY1 - BY0} rx={6} fill="none"
              stroke={APAGADO} strokeWidth={2.4} opacity={0.55} />
            <line x1={ABRE} y1={BY0} x2={BX1} y2={BY0} stroke={corHumano} strokeWidth={3}
              opacity={0.35 + 0.5 * acende} />
            <line x1={ABRE} y1={BY1} x2={BX1} y2={BY1} stroke={corHumano} strokeWidth={3}
              opacity={0.35 + 0.5 * acende} />
          </g>

          <g opacity={inRow}>
            <text x={LBL_R} y={AY + 10} textAnchor="end" fontFamily={SANS} fontWeight={800}
              fontSize={FSR} fill={corAgente} {...halo}>{rotuloAgente}</text>
            <line x1={BX0} y1={AY} x2={AX - 26} y2={AY} stroke={corAgente} strokeWidth={2}
              strokeDasharray="7 9" opacity={0.5} />
            {msgT > 0 ? (
              <g opacity={interpolate(msgT, [0, 0.1, 0.8, 1], [0, 1, 1, 0], clamp)}
                transform={`translate(${AX + msgT * 400}, ${AY})`}>
                <rect x={-46} y={-17} width={92} height={34} rx={12} fill="none"
                  stroke={corAgente} strokeWidth={3} filter="url(#tf-glow-s)" />
              </g>
            ) : null}
            <circle cx={AX} cy={AY} r={anelR} fill="none" stroke={corAgente} strokeWidth={3} opacity={anelOp} />
            <circle cx={AX} cy={AY} r={22} fill="none" stroke={corAgente} strokeWidth={4}
              filter="url(#tf-glow)" opacity={pisca} />
            <circle cx={AX} cy={AY} r={9} fill={corAgente} opacity={pisca} />
          </g>

          <g opacity={inRow}>
            <text x={LBL_R} y={HY + 10} textAnchor="end" fontFamily={SANS} fontWeight={800}
              fontSize={FSR} fill={acende > 0.4 ? corHumano : APAGADO} {...halo}>{rotuloHumano}</text>
            <line x1={BX0} y1={HY} x2={HX - 28} y2={HY} stroke={APAGADO} strokeWidth={2}
              strokeDasharray="7 9" opacity={0.42} />
            <circle cx={HX} cy={HY} r={22} fill="none"
              stroke={acende > 0.05 ? corHumano : APAGADO} strokeWidth={4}
              filter={acende > 0.05 ? "url(#tf-glow)" : undefined} opacity={0.5 + 0.5 * acende} />
            <circle cx={HX} cy={HY} r={9 * acende} fill={corHumano} opacity={acende} />
          </g>

          <g opacity={chamada}>
            <line x1={AX} y1={AY + 34} x2={AX} y2={COTA_Y + 22} stroke={COTA} strokeWidth={2} opacity={0.6} />
            <line x1={HX} y1={HY + 34} x2={HX} y2={COTA_Y + 22} stroke={COTA} strokeWidth={2}
              opacity={0.6 * Math.max(acende, cotaT)} />
          </g>
          {cotaT > 0.02 ? (
            <g>
              <line x1={AX} y1={COTA_Y} x2={cotaX1} y2={COTA_Y} stroke={COTA} strokeWidth={3} />
              <path d={seta(AX, 1)} fill={COTA} />
              {cotaT > 0.96 ? <path d={seta(HX, -1)} fill={COTA} /> : null}
            </g>
          ) : null}

          <text x={(AX + HX) / 2} y={COTA_Y + 58} textAnchor="middle" fontFamily={SANS}
            fontWeight={800} fontSize={FS2} fill="#FFFFFF" {...halo}
            opacity={tTxt} transform={`translate(0, ${(1 - tTxt) * 12})`}>{linha2}</text>
        </svg>
      </div>
      <Flash opacity={flash * 0.75} color={corAgente}
        at={`${((padLeft + AX * escala) / 1920) * 100}% ${((padTop + AY * escala) / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

export const turnoNaoFechaDefaults: Props = {
  linha1: "O COMERCIAL DELE NÃO FECHOU A NOITE",
  linha2: "R$ 40.000 DE VOLTA EM JOGO",
  rotuloAgente: "AGENTE",
  rotuloHumano: "COMERCIAL",
  impactFrame: 12,
  humanoFrame: 38,
  durF: 84,
  corAgente: KIN.green,
  corHumano: KIN.gold,
  transparent: true,
  anchor: "top",
  padTop: 172,
  padLeft: 70,
  scrim: 0.9,
  escala: 1,
};

import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, Scrim, SNAP, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const grafoAgentesSchema = z.object({

  agentes: z.array(z.string()),
  rotuloHub: z.string(),
  destino: z.number(),

  impactFrame: z.number(),
  durF: z.number(),
  corSinal: z.string(),
  corHub: z.string(),
  corDestino: z.string(),
  mostrarRetorno: z.boolean(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof grafoAgentesSchema>;

const VW = 1200;
const VH = 620;
const HUB = { x: 330, y: VH / 2 };
const ENTRADA = { x: 40, y: VH / 2 };
const leque = (n: number, i: number) => {
  const span = Math.min(150, 60 + n * 34);
  const t = n === 1 ? 0.5 : i / (n - 1);
  return { x: 900, y: VH / 2 - span + t * span * 2 };
};

export const MotionGrafoAgentes: React.FC<Props> = ({
  agentes, rotuloHub, destino, impactFrame, durF,
  corSinal, corHub, corDestino, mostrarRetorno,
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

  const n = Math.max(1, agentes.length || 3);
  const alvo = Math.min(Math.max(0, destino), n - 1);

  const CHEGA = Math.max(6, impactFrame - 22);
  const ANALISA = Math.max(8, impactFrame - 12);
  const DISPARA = impactFrame;
  const ACENDE = impactFrame + 8;
  const VOLTA = impactFrame + 20;

  const tEntrada = interpolate(frame - CHEGA, [0, 14], [0, 1], { ...clamp, easing: OUT });
  const msg = {
    x: ENTRADA.x + (HUB.x - ENTRADA.x) * tEntrada,
    y: ENTRADA.y,
    vis: frame >= CHEGA && frame < ANALISA + 6,
  };

  const analisando = frame >= ANALISA && frame < DISPARA;
  const pulsoHub = analisando ? 1 + 0.14 * Math.abs(Math.sin((frame - ANALISA) * 0.42)) : 1;
  const hubOn = interpolate(frame - CHEGA, [0, 10], [0.45, 1], clamp);

  const tFeixe = interpolate(frame - DISPARA, [0, 10], [0, 1], { ...clamp, easing: OUT });

  const tVolta = mostrarRetorno
    ? interpolate(frame - VOLTA, [0, 12], [0, 1], { ...clamp, easing: OUT })
    : 0;

  const BOXW = VW;
  const BOXH = VH;
  const S = escala * (atTop ? 0.78 : 1);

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
          cx={atTop ? ((padLeft + (BOXW * S) / 2) / 1920) * 100 : 50}
          cy={atTop ? ((padTop + (BOXH * S) / 2) / 1080) * 100 : 50}
          rx={((BOXW * S) / 1920) * 100 * 0.72}
          ry={((BOXH * S) / 1080) * 100 * 0.78}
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
            <GlowDefs id="gaGlow" std={4} />
            <GlowDefs id="gaGlowForte" std={7} />
          </defs>

          {Array.from({ length: n }, (_, i) => {
            const p = leque(n, i);
            const ehAlvo = i === alvo;
            const acesa = ehAlvo ? tFeixe : 0;
            return (
              <g key={`e${i}`}>
                <path
                  d={`M ${HUB.x} ${HUB.y} Q ${(HUB.x + p.x) / 2} ${HUB.y + (p.y - HUB.y) * 0.15} ${p.x} ${p.y}`}
                  fill="none" stroke="#3A4553" strokeWidth={2.4} opacity={0.85}
                />
                {acesa > 0.01 && (
                  <path
                    d={`M ${HUB.x} ${HUB.y} Q ${(HUB.x + p.x) / 2} ${HUB.y + (p.y - HUB.y) * 0.15} ${p.x} ${p.y}`}
                    fill="none" stroke={corDestino} strokeWidth={4} filter="url(#gaGlow)"
                    strokeLinecap="round"
                    pathLength={1} strokeDasharray={1} strokeDashoffset={1 - acesa}
                  />
                )}
              </g>
            );
          })}

          <path d={`M ${ENTRADA.x} ${ENTRADA.y} L ${HUB.x} ${HUB.y}`}
            fill="none" stroke="#3A4553" strokeWidth={2.4} opacity={0.85} />

          {msg.vis && (
            <g filter="url(#gaGlow)">
              <circle cx={msg.x} cy={msg.y} r={11} fill={corSinal} />
              <circle cx={msg.x - 26} cy={msg.y} r={5} fill={corSinal} opacity={0.45} />
              <circle cx={msg.x - 48} cy={msg.y} r={3} fill={corSinal} opacity={0.22} />
            </g>
          )}

          {tVolta > 0.01 && tVolta < 1 && (() => {
            const p = leque(n, alvo);
            const x = p.x + (HUB.x - p.x) * tVolta;
            const y = p.y + (HUB.y - p.y) * tVolta;
            return (
              <g filter="url(#gaGlow)">
                <circle cx={x} cy={y} r={9} fill={corDestino} />
              </g>
            );
          })()}

          {Array.from({ length: n }, (_, i) => {
            const p = leque(n, i);
            const ehAlvo = i === alvo;
            const respiro = 1 + 0.05 * Math.sin(frame * 0.11 + i * 2.1);
            const on = ehAlvo
              ? interpolate(frame - ACENDE, [0, 8], [0.4, 1], clamp)
              : 0.4;
            const cor = ehAlvo && frame >= ACENDE ? corDestino : "#7C8A9C";
            const pop = ehAlvo
              ? interpolate(
                  spring({ frame: frame - ACENDE, fps, config: { damping: 10, mass: 0.5, stiffness: 220 } }),
                  [0, 0.5, 1], [1, 1.22, 1], clamp)
              : 1;
            return (
              <g key={`n${i}`} transform={`translate(${p.x} ${p.y}) scale(${respiro * pop})`}>
                <circle r={40} fill="rgba(11,13,18,0.9)" stroke={cor} strokeWidth={3.2}
                  opacity={on} filter={ehAlvo && frame >= ACENDE ? "url(#gaGlowForte)" : undefined} />
                <g opacity={on * 0.9}>
                  <path d="M -17 -9 H 17" stroke={cor} strokeWidth={3} strokeLinecap="round" />
                  <path d="M -17 1 H 9" stroke={cor} strokeWidth={3} strokeLinecap="round" />
                  <path d="M -17 11 H 14" stroke={cor} strokeWidth={3} strokeLinecap="round" />
                </g>
                {agentes[i] ? (
                  <text x={0} y={68} textAnchor="middle" fontFamily={SANS} fontWeight={800}
                    fontSize={30} fill={ehAlvo && frame >= ACENDE ? corDestino : "#95A3B4"}
                    stroke="#000" strokeWidth={5} paintOrder="stroke" opacity={on}>
                    {agentes[i]}
                  </text>
                ) : null}
              </g>
            );
          })}

          <g transform={`translate(${HUB.x} ${HUB.y}) scale(${pulsoHub})`} opacity={hubOn}>
            <circle r={54} fill="rgba(11,13,18,0.94)" stroke={corHub} strokeWidth={3.6}
              filter="url(#gaGlow)" />
            <circle r={70} fill="none" stroke={corHub} strokeWidth={2} opacity={analisando ? 0.75 : 0.28}
              strokeDasharray="14 12"
              transform={`rotate(${frame * 1.7})`} />
            <rect x={-15} y={-15} width={30} height={30} fill="none" stroke={corHub} strokeWidth={3}
              transform={`rotate(${interpolate(frame - DISPARA, [0, 9], [0, 45], { ...clamp, easing: SNAP })})`} />
            {rotuloHub ? (
              <text x={0} y={-84} textAnchor="middle" fontFamily={SANS} fontWeight={800}
                fontSize={30} fill={corHub} stroke="#000" strokeWidth={5} paintOrder="stroke">
                {rotuloHub}
              </text>
            ) : null}
          </g>
        </svg>
      </div>

      {!atTop && (
        <div style={{ position: "absolute", left: "50%", top: "50%" }}>
          <Ricochet frame={frame} fps={fps} impactFrame={ACENDE} colors={[corDestino, corSinal]}
            spread={130} count={9} />
        </div>
      )}
      <Flash opacity={flash * 0.55} color={corHub} />
    </AbsoluteFill>
  );
};

export const grafoAgentesDefaults: Props = {
  agentes: ["COMERCIAL", "SUPORTE", "FINANCEIRO"],
  rotuloHub: "ROTEADOR",
  destino: 0,
  impactFrame: 40,
  durF: 130,
  corSinal: KIN.cyan,
  corHub: KIN.gold,
  corDestino: KIN.green,
  mostrarRetorno: true,
  transparent: false,
  anchor: "center",
  padTop: 172,
  padLeft: 120,
  scrim: 0,
  escala: 1,
};

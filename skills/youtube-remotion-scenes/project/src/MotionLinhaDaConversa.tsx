import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, PISO, Ricochet, Scrim, SUCK, useImpact } from "./fx";
import { Glifo } from "./glifosV2";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const linhaConversaSchema = z.object({
  pecaFrames: z.array(z.number()),
  pecaRotulos: z.array(z.string()),
  pecaGlifos: z.array(z.string()),
  bolhaFrames: z.array(z.number()),
  ramoFrame: z.number(),
  ramoDestinoGlifo: z.string(),
  ramoDevolveFrame: z.number(),
  principalContinua: z.boolean(),
  morreFrame: z.number(),
  apagaEmissorFrame: z.number(),
  barreiraFrame: z.number(),
  maquinarioAbaixo: z.number(),
  varreduraFrame: z.number(),
  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
  corPrimaria: z.string(),
  corSinal: z.string(),
  corAlerta: z.string(),
});
type Props = z.infer<typeof linhaConversaSchema>;

const VW = 1200;
const VH = 420;
const LINHA_Y = 300;
const X0 = 96;
const X1 = 1104;
const APAGADO = "#3A4553";
const MORNO = "#7C8A9C";

export const MotionLinhaDaConversa: React.FC<Props> = ({
  pecaFrames, pecaRotulos, pecaGlifos, bolhaFrames,
  ramoFrame, ramoDestinoGlifo, ramoDevolveFrame, principalContinua,
  morreFrame, apagaEmissorFrame, barreiraFrame, maquinarioAbaixo, varreduraFrame,
  impactFrame, durF, transparent, anchor, padTop, padLeft, scrim, escala,
  corPrimaria, corSinal, corAlerta,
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

  const S = escala * (atTop ? 0.78 : 1);
  const corpo = Math.max(Math.round(PISO / Math.max(0.2, S)), 30);

  const PERIODO = 46;
  const morta = morreFrame >= 0 && frame >= morreFrame;
  const paradoEm = principalContinua ? 1e9 : (ramoFrame >= 0 ? ramoFrame + 14 : 0);
  const fSinal = Math.min(frame, morta ? morreFrame : paradoEm);
  const fase = (fSinal % PERIODO) / PERIODO;
  const sinalX = X0 + fase * (X1 - X0);
  const lado = Math.floor(fSinal / PERIODO) % 2 === 0 ? -1 : 1;
  const sinalY = LINHA_Y + lado * Math.sin(fase * Math.PI) * 78;

  const bolhas = bolhaFrames.map((bf, i) => {
    const t = interpolate(frame - bf, [0, 10], [0, 1], { ...clamp, easing: OUT });
    const cima = i % 2 === 0;
    const x = X0 + 82 + ((i * 151) % Math.max(1, X1 - X0 - 230));
    const y = LINHA_Y + (cima ? -96 : 96);

    const ordem = bolhaFrames.length - 1 - i;
    const md = morreFrame >= 0 ? interpolate(frame - (morreFrame + ordem * 7), [0, 26], [0, 1], clamp) : 0;
    return { x, y, t, cima, md, i };
  });

  const temRamo = ramoFrame >= 0;
  const noRamo = { x: X1 - 336, y: LINHA_Y };
  const destino = { x: X1 - 118, y: 104 };

  const tRamo = temRamo ? interpolate(frame - ramoFrame, [0, 18], [0, 1], { ...clamp, easing: OUT }) : 0;
  const tCarga = temRamo ? interpolate(frame - (ramoFrame + 6), [0, 20], [0, 1], { ...clamp, easing: SUCK }) : 0;
  const tDevolve = ramoDevolveFrame >= 0
    ? interpolate(frame - ramoDevolveFrame, [0, 20], [0, 1], { ...clamp, easing: SUCK }) : 0;

  const calou = apagaEmissorFrame >= 0
    ? interpolate(frame - apagaEmissorFrame, [0, 16], [0, 1], clamp) : 0;
  const respiroIA = 1 + (1 - calou) * 0.06 * Math.sin(frame * 0.13);

  const varre = varreduraFrame >= 0
    ? interpolate(frame - varreduraFrame, [0, 11], [0, 1], { ...clamp, easing: SUCK }) : 0;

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
          rx={((VW * S) / 1920) * 100 * 0.8}
          ry={((VH * S) / 1080) * 100 * 1.45}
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
            <GlowDefs id="lcGlow" std={4} />
            <GlowDefs id="lcForte" std={8} />
          </defs>

          <path d={`M ${X0} ${LINHA_Y} H ${X1}`} stroke={APAGADO} strokeWidth={3.4} strokeLinecap="round" />
          <path d={`M ${X0} ${LINHA_Y} H ${X1}`} stroke={corSinal} strokeWidth={3.6}
            strokeLinecap="round" opacity={morta ? 0.14 : 0.3} />
          {varre > 0.01 ? (
            <path d={`M ${X0} ${LINHA_Y} H ${X1}`} stroke={corSinal} strokeWidth={6.5}
              strokeLinecap="round" opacity={0.95} pathLength={1} strokeDasharray={1}
              strokeDashoffset={1 - varre} />
          ) : null}

          {maquinarioAbaixo >= 0 ? (() => {
            const t = interpolate(frame - maquinarioAbaixo, [0, 16], [0, 1], { ...clamp, easing: OUT });
            if (t <= 0.01) return null;
            return (
              <g opacity={t}>
                <path d={`M ${X0} ${LINHA_Y + 34} H ${X1}`} stroke={APAGADO} strokeWidth={2} opacity={0.7} />
                {Array.from({ length: 40 }, (_, k) => {
                  const x = X0 + 12 + (k / 39) * (X1 - X0 - 24);
                  const h = 22 + 18 * Math.max(0, Math.sin(frame * 0.26 - k * 0.5));
                  return (
                    <g key={`mq${k}`}>
                      <path d={`M ${x} ${LINHA_Y + 72} V ${LINHA_Y + 72 - h}`} stroke={corPrimaria}
                        strokeWidth={4} strokeLinecap="round" opacity={0.45 + 0.5 * (h - 22) / 18} />
                      <circle cx={x} cy={LINHA_Y + 72 - h} r={3.4} fill={corPrimaria}
                        opacity={0.5 + 0.5 * (h - 22) / 18} />
                    </g>
                  );
                })}
                <path d={`M ${X0} ${LINHA_Y + 78} H ${X1}`} stroke={APAGADO} strokeWidth={3} opacity={0.8} />
              </g>
            );
          })() : null}

          {temRamo && tRamo > 0.01 ? (
            <>
              <path d={`M ${noRamo.x} ${noRamo.y} C ${noRamo.x} ${noRamo.y - 104} ${destino.x - 96} ${destino.y + 122} ${destino.x} ${destino.y + 56}`}
                fill="none" stroke={corPrimaria} strokeWidth={4} strokeLinecap="round"
                filter="url(#lcGlow)" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tRamo} />
              <circle cx={noRamo.x} cy={noRamo.y} r={11} fill={corPrimaria} filter="url(#lcGlow)" />
            </>
          ) : null}

          {temRamo && tCarga > 0.01 && tCarga < 1 ? (
            <circle cx={noRamo.x + (destino.x - noRamo.x) * tCarga * tCarga}
              cy={noRamo.y + (destino.y + 56 - noRamo.y) * tCarga} r={13}
              fill={corPrimaria} filter="url(#lcForte)" />
          ) : null}
          {tDevolve > 0.01 && tDevolve < 1 ? (
            <circle cx={destino.x + (noRamo.x - destino.x) * tDevolve}
              cy={destino.y + 56 + (noRamo.y - (destino.y + 56)) * tDevolve * tDevolve} r={11}
              fill={corSinal} filter="url(#lcForte)" />
          ) : null}

          {temRamo ? (() => {
            const nasce = Math.min(ramoFrame, pecaFrames[0] ?? ramoFrame);
            const pop = interpolate(
              spring({ frame: frame - nasce, fps, config: { damping: 12, mass: 0.6, stiffness: 200 } }),
              [0, 0.5, 1], [0, 1.16, 1], clamp);
            if (pop <= 0.02) return null;
            const acesa = interpolate(frame - (ramoFrame + 16), [0, 10], [0.5, 1], clamp);
            const bate = barreiraFrame >= 0
              ? interpolate(frame - barreiraFrame, [0, 10, 16, 22], [0, 1, 0, 0.35], clamp) : 0;

            const dentro = pecaGlifos
              .map((gl, i) => ({ gl, i }))
              .filter((o) => o.i >= 1 && o.gl && o.gl !== ramoDestinoGlifo);
            const nGl = (ramoDestinoGlifo ? 1 : 0) + dentro.length;
            const passo = nGl > 1 ? 58 : 0;
            return (
              <g transform={`translate(${destino.x} ${destino.y + (barreiraFrame >= 0 ? bate * 26 : 0)}) scale(${pop})`}
                opacity={acesa}>
                <rect x={-104} y={-62} width={208} height={124} rx={10} fill="rgba(11,13,18,0.9)"
                  stroke={corPrimaria} strokeWidth={3.4} filter="url(#lcGlow)" />
                {ramoDestinoGlifo ? (
                  <Glifo nome={ramoDestinoGlifo} cor={corPrimaria} tam={80} peso={1.8}
                    x={-passo * (nGl - 1) / 2} y={0} />
                ) : null}
                {dentro.map((o, k) => {
                  const tt = interpolate(frame - (pecaFrames[o.i] ?? nasce), [0, 10], [0, 1], { ...clamp, easing: OUT });
                  if (tt <= 0.02) return null;
                  const px = -passo * (nGl - 1) / 2 + passo * ((ramoDestinoGlifo ? 1 : 0) + k);
                  return (
                    <g key={`dg${o.i}`} opacity={tt} transform={`translate(${px} 0) scale(${0.7 + 0.3 * tt})`}>
                      <Glifo nome={o.gl} cor={corSinal} tam={80} peso={1.9} filtro="url(#lcGlow)" />
                    </g>
                  );
                })}
              </g>
            );
          })() : null}

          {barreiraFrame >= 0 ? (() => {
            const t = interpolate(frame - barreiraFrame, [0, 14], [0, 1], { ...clamp, easing: OUT });
            if (t <= 0.01) return null;
            const bate = interpolate(frame - barreiraFrame, [4, 10, 15], [0, 1, 0], clamp);
            return (
              <g transform={`translate(${destino.x} ${destino.y + 116}) scale(${t} 1)`}>
                <path d="M -232 0 H 232" stroke={corAlerta} strokeWidth={16} opacity={bate * 0.26} />
                <path d="M -232 0 H 232" stroke={corAlerta} strokeWidth={5.5}
                  strokeDasharray="20 15" strokeLinecap="round" opacity={0.62 + 0.38 * bate} />
              </g>
            );
          })() : null}

          {bolhas.map((b) => {
            if (b.t <= 0.01) return null;
            const pop = interpolate(
              spring({ frame: frame - bolhaFrames[b.i], fps, config: { damping: 12, mass: 0.5, stiffness: 220 } }),
              [0, 0.5, 1], [0, 1.14, 1], clamp);
            const cor = b.cima ? corSinal : corPrimaria;
            const vivo = 1 - b.md;
            if (vivo <= 0.02) return null;
            const cai = b.md * b.md * 190;
            return (
              <g key={`b${b.i}`}
                transform={`translate(${b.x} ${b.y + cai}) scale(${pop}) rotate(${b.md * 34 * (b.cima ? 1 : -1)})`}
                opacity={vivo}>
                <Glifo nome="balao" cor={cor} tam={92} peso={2} filtro="url(#lcGlow)" />
                <path d={`M 0 ${b.cima ? 38 : -38} V ${b.cima ? 86 : -86}`} stroke={APAGADO}
                  strokeWidth={2.4} opacity={0.8 * vivo} />
              </g>
            );
          })}

          {!morta ? (
            <g filter="url(#lcGlow)">
              <circle cx={sinalX} cy={sinalY} r={12} fill={corSinal} />
              <circle cx={sinalX - 26} cy={LINHA_Y + (sinalY - LINHA_Y) * 0.72} r={6} fill={corSinal} opacity={0.4} />
              <circle cx={sinalX - 46} cy={LINHA_Y + (sinalY - LINHA_Y) * 0.5} r={3.4} fill={corSinal} opacity={0.2} />
            </g>
          ) : null}

          <g transform={`translate(${X0} ${LINHA_Y}) scale(${1 + 0.04 * Math.sin(frame * 0.1)})`}>
            <circle r={54} fill="rgba(11,13,18,0.9)" stroke={MORNO} strokeWidth={3.4} />
            <Glifo nome="silhueta" cor={MORNO} tam={62} peso={1.9} />
          </g>
          <g transform={`translate(${X1} ${LINHA_Y}) scale(${respiroIA})`} opacity={1 - calou * 0.55}>
            <circle r={60} fill={`rgba(11,13,18,${0.92 - calou * 0.55})`}
              stroke={calou > 0.5 ? APAGADO : corSinal} strokeWidth={3.4}
              filter={calou > 0.5 ? undefined : "url(#lcGlow)"} />
            <Glifo nome="agente" cor={calou > 0.5 ? APAGADO : corSinal} tam={70} peso={1.9} />
            {calou < 0.5
              ? [0, 1, 2].map((k) => (
                  <circle key={k} cx={-16 + k * 16} cy={76} r={5} fill={corSinal}
                    opacity={0.3 + 0.7 * Math.max(0, Math.sin(frame * 0.3 - k * 0.8))} />
                ))
              : null}
          </g>

          {pecaRotulos
            .map((r, i) => ({ r, i }))
            .filter((o) => o.r)
            .map((o, k, arr) => {
              const t = interpolate(frame - (pecaFrames[o.i] ?? 0), [0, 9], [0, 1], clamp);
              if (t <= 0.02) return null;

              const ax = temRamo ? destino.x : X0 + 300;
              const ay = (temRamo ? destino.y - 78 : LINHA_Y - 132) - (arr.length - 1 - k) * (corpo + 12);
              return (
                <text key={`r${o.i}`} x={ax} y={ay} textAnchor="middle" opacity={t}
                  fontFamily={SANS} fontWeight={800} fontSize={corpo} fill={corPrimaria}
                  stroke="#000" strokeWidth={corpo * 0.17} paintOrder="stroke" letterSpacing={1}>
                  {o.r}
                </text>
              );
            })}
        </svg>
      </div>

      {!transparent ? (
        <>
          <div style={{ position: "absolute", left: "50%", top: "50%" }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corPrimaria, corSinal]}
              spread={140} count={9} />
          </div>
          <Flash opacity={flash * 0.45 * op} color={corPrimaria} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

export const linhaConversaDefaults: Props = {
  pecaFrames: [12],
  pecaRotulos: [""],
  pecaGlifos: [""],
  bolhaFrames: [8, 34, 62, 92, 124, 152],
  ramoFrame: 115,
  ramoDestinoGlifo: "silhueta",
  ramoDevolveFrame: 152,
  principalContinua: true,
  morreFrame: -1,
  apagaEmissorFrame: -1,
  barreiraFrame: -1,
  maquinarioAbaixo: -1,
  varreduraFrame: -1,
  impactFrame: 139,
  durF: 189,
  transparent: false,
  anchor: "center",
  padTop: 172,
  padLeft: 110,
  scrim: 0,
  escala: 1,
  corPrimaria: KIN.gold,
  corSinal: KIN.cyan,
  corAlerta: KIN.red,
};

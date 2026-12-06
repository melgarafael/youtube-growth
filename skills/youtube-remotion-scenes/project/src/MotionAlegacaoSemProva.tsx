import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, PISO, Scrim, SNAP, useImpact } from "./fx";
import { Glifo } from "./glifosV2";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const alegacaoSemProvaSchema = z.object({
  pecaFrames: z.array(z.number()),
  pecaRotulos: z.array(z.string()),
  pecaGlifos: z.array(z.string()),
  seloFrame: z.number(),
  varreduraFrames: z.array(z.number()),
  carimboFrame: z.number(),
  poFrame: z.number(),
  agulhaTravaFrame: z.number(),
  impactFrame: z.number(),
  durF: z.number(),
  corPrimaria: z.string(),
  corSinal: z.string(),
  corAlerta: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof alegacaoSemProvaSchema>;

const VW = 800;
const VH = 400;
const PIVO = { x: 248, y: 168 };
const BRACO = 128;
const HASTE = 104;
const IA = { x: 600, y: 92 };
const PILHA = { x: 660, y: 262, w: 116, n: 5 };
const CARD = { w: 112, h: 66 };
const PRATO_MEIO = 58;

export const MotionAlegacaoSemProva: React.FC<Props> = ({
  pecaFrames, pecaRotulos, pecaGlifos, seloFrame, varreduraFrames, carimboFrame, poFrame,
  agulhaTravaFrame, impactFrame, durF, corPrimaria, corSinal, corAlerta,
  transparent, anchor, padTop, padLeft, scrim, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: transparent ? 1.2 : 2.4, pulse: 0,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(8, durF - SAIDA);
  const op = interpolate(frame, [0, 6, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const fCard = Number.isFinite(pecaFrames[0]) ? pecaFrames[0] : 12;
  const fSelo = Number.isFinite(seloFrame) ? seloFrame : fCard + 5;
  const fIda = Number.isFinite(varreduraFrames[0]) ? varreduraFrames[0] : fCard + 18;
  const fVolta = Number.isFinite(varreduraFrames[1]) ? varreduraFrames[1] : fIda + 18;
  const fCarimbo = Number.isFinite(carimboFrame) ? carimboFrame : (pecaFrames[1] ?? 65);
  const fPo = Number.isFinite(poFrame) ? poFrame : fCarimbo + 13;
  const fTrava = Number.isFinite(agulhaTravaFrame) ? agulhaTravaFrame : fPo + 10;

  const impulso = (f0: number, amp: number) =>
    frame < f0 ? 0 : amp * Math.exp(-(frame - f0) * 0.055) * Math.cos((frame - f0) * 0.30);
  const travado = interpolate(frame - fTrava, [0, 14], [0, 1], { ...clamp, easing: OUT });
  const ang =
    (impulso(fCard, -9.5) + impulso(fVolta, 4.2) + impulso(fCarimbo, 5.6) + impulso(fPo, -3.4))
    * (1 - travado);
  const rad = (ang * Math.PI) / 180;

  const ponta = (lado: number) => ({
    x: PIVO.x + lado * BRACO * Math.cos(rad),
    y: PIVO.y + lado * BRACO * Math.sin(rad),
  });
  const pratoE = ponta(-1);
  const pratoD = ponta(1);

  const desce = interpolate(frame - (fCard - 9), [0, 12], [0, 1], { ...clamp, easing: OUT });
  const cardY = interpolate(desce, [0, 1], [-96, 0]);
  const selo = interpolate(frame - fSelo, [0, 9], [0, 1], { ...clamp, easing: SNAP });
  const respiro = 1 + 0.012 * Math.sin(frame * 0.1);

  const tIda = interpolate(frame - fIda, [0, fVolta - fIda], [0, 1], { ...clamp, easing: OUT });
  const tVolta = interpolate(frame - fVolta, [0, 20], [0, 1], { ...clamp, easing: OUT });
  const varrendo = frame >= fIda && frame < fVolta + 20;
  const feixe = tVolta > 0
    ? { x: PILHA.x + (IA.x - PILHA.x) * tVolta, y: PILHA.y + (IA.y - PILHA.y) * tVolta, oco: true }
    : { x: IA.x + (PILHA.x - IA.x) * tIda, y: IA.y + (PILHA.y - IA.y) * tIda, oco: false };

  const formando = interpolate(frame - fCarimbo, [0, 9], [0, 1], { ...clamp, easing: SNAP });
  const cai = interpolate(frame - fCarimbo - 6, [0, fPo - fCarimbo - 6], [0, 1], { ...clamp, easing: OUT });
  const po = interpolate(frame - fPo, [0, 18], [0, 1], { ...clamp, easing: OUT });
  const carimboY = interpolate(cai, [0, 1], [-125, -(CARD.h / 2 + 26)]);

  const S = escala;
  const fLab = Math.max(30, Math.ceil(PISO / Math.max(0.2, S)));
  const scrimRx = Math.min(48, (((VW * S) / 2 / 1920) / 0.38) * 100);
  const scrimRy = Math.min(70, (((VH * S) / 2 / 1080) / 0.38) * 100);
  const rot = (i: number) => pecaRotulos[i] ?? "";
  const gl = (i: number, padrao: string) => (pecaGlifos[i] === undefined ? padrao : pecaGlifos[i] || padrao);

  const prato = (p: { x: number; y: number }, k: string) => (
    <g key={k}>
      <path d={`M ${p.x} ${p.y} V ${p.y + HASTE - CARD.h - 4}`} stroke={corPrimaria} strokeWidth={2.2} opacity={0.75} />
      <path d={`M ${p.x - PRATO_MEIO} ${p.y + HASTE} H ${p.x + PRATO_MEIO} l -15 24 H ${p.x - PRATO_MEIO + 15} Z`}
        fill="none" stroke={corPrimaria} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );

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
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ display: "block", overflow: "visible" }}>
          <defs>
            <GlowDefs id="aspGlow" std={4} />
            <GlowDefs id="aspForte" std={9} />
          </defs>

          <g opacity={interpolate(frame, [0, 8], [0, 1], clamp)}>
            <path d={`M ${PIVO.x - 62} ${VH - 42} H ${PIVO.x + 62}`} stroke={corPrimaria} strokeWidth={4} strokeLinecap="round" />
            <path d={`M ${PIVO.x - 34} ${VH - 42} L ${PIVO.x} ${PIVO.y + 16} L ${PIVO.x + 34} ${VH - 42}`}
              fill="none" stroke={corPrimaria} strokeWidth={3} strokeLinejoin="round" />
            <path d={`M ${pratoE.x} ${pratoE.y} L ${pratoD.x} ${pratoD.y}`}
              stroke={corPrimaria} strokeWidth={5} strokeLinecap="round" />
            {prato(pratoE, "pe")}
            {prato(pratoD, "pd")}
            <path d={`M ${PIVO.x} ${PIVO.y - 8} V ${PIVO.y - 62}`} stroke="#7C8A9C" strokeWidth={2.4} opacity={0.7} />
            <g transform={`rotate(${ang * 2.1} ${PIVO.x} ${PIVO.y})`}>
              <path d={`M ${PIVO.x} ${PIVO.y} V ${PIVO.y - 58}`}
                stroke={travado > 0.5 ? corSinal : corPrimaria} strokeWidth={4} strokeLinecap="round" />
            </g>
            <circle cx={PIVO.x} cy={PIVO.y} r={9} fill="none" stroke={corPrimaria} strokeWidth={3.4} filter="url(#aspGlow)" />
            {travado > 0.02 && (
              <circle cx={PIVO.x} cy={PIVO.y - 58} r={9 * travado} fill="none"
                stroke={corSinal} strokeWidth={3} opacity={travado} filter="url(#aspGlow)" />
            )}
          </g>

          {desce > 0.01 && (
            <g
              opacity={desce}
              transform={`translate(${pratoE.x} ${pratoE.y + HASTE - CARD.h / 2 - 4 + cardY}) scale(${respiro})`}
              filter={selo > 0.4 ? "url(#aspGlow)" : undefined}
            >
              <rect x={-CARD.w / 2} y={-CARD.h / 2} width={CARD.w} height={CARD.h} rx={9}
                fill="none" stroke={corPrimaria} strokeWidth={3.6 + selo * 1.4} />
              {selo > 0.01 && (
                <g transform={`scale(${interpolate(selo, [0, 1], [1.9, 1])})`} opacity={selo}>
                  <Glifo nome={gl(0, "selo")} cor={corSinal} tam={48} x={0} y={0} peso={1.9} />
                </g>
              )}
            </g>
          )}

          <g opacity={interpolate(frame, [0, 10], [0, 1], clamp)}>
            <g transform={`translate(${IA.x} ${IA.y}) scale(${1 + 0.03 * Math.sin(frame * 0.13)}) translate(${-IA.x} ${-IA.y})`}>
              <Glifo nome={gl(1, "agente")} cor={corSinal} tam={78} x={IA.x} y={IA.y} peso={1.8}
                filtro="url(#aspGlow)" />
            </g>
            {Array.from({ length: PILHA.n }, (_, i) => {
              const y = PILHA.y - ((PILHA.n - 1) * 22) / 2 + i * 22;
              const desalinho = ((i * 37) % 19) - 9;
              const w = PILHA.w - ((i * 23) % 17);
              const varrido = varrendo
                ? interpolate(frame - fIda - i * 2.2, [0, 6, 14], [0, 1, 0], clamp)
                : 0;
              return (
                <rect key={`r${i}`} x={PILHA.x - w / 2 + desalinho} y={y - 8} width={w} height={16} rx={4}
                  fill="none" stroke={varrido > 0.1 ? corSinal : "#AFBBCA"}
                  strokeWidth={2.6 + varrido * 1.8} opacity={0.7 + varrido * 0.3} />
              );
            })}
          </g>

          {varrendo && (
            <g filter="url(#aspForte)">
              <path d={`M ${IA.x} ${IA.y} L ${PILHA.x} ${PILHA.y}`} stroke={corSinal} strokeWidth={2}
                opacity={0.25} />
              {feixe.oco ? (
                <circle cx={feixe.x} cy={feixe.y} r={11} fill="none" stroke={corSinal} strokeWidth={3} />
              ) : (
                <circle cx={feixe.x} cy={feixe.y} r={9} fill={corSinal} />
              )}
            </g>
          )}

          {formando > 0.01 && po < 1 && (
            <g
              transform={`translate(${pratoE.x} ${pratoE.y + HASTE - CARD.h / 2 - 4 + carimboY})`}
              opacity={formando * (1 - po)}
            >
              <g transform={`scale(${interpolate(formando, [0, 1], [1.7, 1]) * (1 + po * 0.5)})`}>
                <circle r={34} fill="none" stroke={corAlerta} strokeWidth={3.4}
                  strokeDasharray="7 6" transform={`rotate(${frame * 1.6})`} />
                <path d="M -15 -15 L 15 15 M 15 -15 L -15 15" stroke={corAlerta} strokeWidth={6.4}
                  strokeLinecap="round" opacity={1 - po} />
              </g>
            </g>
          )}
          {po > 0.01 && po < 1 && (
            <g>
              {Array.from({ length: 14 }, (_, i) => {
                const a = (i / 14) * Math.PI * 2 + 0.4;
                const p = spring({ frame: frame - fPo - (i % 4) * 2, fps, config: { damping: 16, mass: 0.4, stiffness: 90 } });
                return (
                  <circle key={`po${i}`}
                    cx={pratoE.x + Math.cos(a) * (14 + p * (30 + (i % 3) * 16))}
                    cy={pratoE.y + HASTE - CARD.h / 2 - 4 + carimboY + Math.sin(a) * 12 + p * (46 + (i % 4) * 12)}
                    r={3.2} fill={corAlerta} opacity={(1 - p) * 0.85} />
                );
              })}
            </g>
          )}

          {rot(0) ? (
            <text x={pratoE.x} y={VH - 8} textAnchor="middle" fontFamily={SANS} fontWeight={800}
              fontSize={fLab} fill={corPrimaria} stroke="#000" strokeWidth={6} paintOrder="stroke"
              opacity={desce}>
              {rot(0)}
            </text>
          ) : null}
        </svg>
      </div>

      <Flash opacity={flash * 0.35} color={corAlerta} at={atTop ? "70% 34%" : "50% 44%"} />
    </AbsoluteFill>
  );
};

export const alegacaoSemProvaDefaults: Props = {
  pecaFrames: [12, 65],
  pecaRotulos: ["", ""],
  pecaGlifos: ["selo", "agente"],
  seloFrame: 17,
  varreduraFrames: [30, 48],
  carimboFrame: 65,
  poFrame: 78,
  agulhaTravaFrame: 88,
  impactFrame: 78,
  durF: 117,
  corPrimaria: KIN.gold,
  corSinal: KIN.cyan,
  corAlerta: KIN.red,
  transparent: true,
  anchor: "top",
  padTop: 172,
  padLeft: 960,
  scrim: 0.85,
  escala: 1,
};

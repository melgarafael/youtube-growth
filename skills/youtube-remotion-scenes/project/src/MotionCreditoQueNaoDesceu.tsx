import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SUCK, useImpact } from "./fx";
import { ArvoreDefs, berco, corpo, POSES, RAMO, Ramo, Sulco, Tronco, verificaArvoreDoRepo } from "./arvoreDoRepo";

const _violacoes = verificaArvoreDoRepo();
if (_violacoes.length) console.warn("[u2-06] arvoreDoRepo:", _violacoes.join(" · "));

export const creditoQueNaoDesceuSchema = z.object({
  durF: z.number().int().default(79),
  transparent: z.boolean().default(true),

  pose: z
    .enum(["ZONA", "FULL", "CALHA", "BASE", "ILHA", "LATERAL", "COLUNA", "ZONA_CHEIA", "FAIXA", "ESTREITA"])
    .default("BASE"),

  impactFrame: z.number().int().default(12),

  bCongela: z.number().int().default(46),

  bRecuoFim: z.number().int().default(54),

  bSome: z.number().int().default(64),

  bPulsoAnel: z.number().int().default(64),
  bPulsoFim: z.number().int().default(70),
  sulcoInicioF: z.number().int().default(4),
  entradaF: z.number().int().default(8),
  fadeInF: z.number().int().default(6),

  fadeOutF: z.number().int().default(9),

  grossura: z.number().default(1.12),

  aneis: z.number().int().default(2),

  entradaPx: z.number().default(60),

  tintaMaxY: z.number().default(855),

  mascaraSolida: z.number().default(0.5),

  mascaraFim: z.number().default(0.8),

  fioDeX: z.number().default(508),
  fioDeY: z.number().default(452),

  alcanceFio: z.number().default(0.6),

  arcoFio: z.number().default(-70),

  cascoSw: z.number().default(RAMO.sw),

  cascoCorpo: z.number().default(2.6),
  mioloSw: z.number().default(2.2),

  recuoFrac: z.number().default(0.25),

  shake: z.number().default(2),
  tremor0: z.number().default(12),
  tremor1: z.number().default(4),
  tremorCiclos: z.number().default(2),
  ricochetePx: z.number().default(3),
  pulsoAnelEsc: z.number().default(0.075),

  zonaX: z.number().default(150),
  zonaY: z.number().default(380),
  zonaW: z.number().default(370),
  zonaH: z.number().default(490),

  corLinha: z.string().default(KIN.bg),

  corMiolo: z.string().default(KIN.cyan),
});
export const creditoQueNaoDesceuDefaults: z.infer<typeof creditoQueNaoDesceuSchema> =
  creditoQueNaoDesceuSchema.parse({});

const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const FREIA = Easing.bezier(0.12, 0.55, 0.55, 0.92);

const CRUZETA = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]] as const;
const Casco: React.FC<{ px: number; children: React.ReactNode }> = ({ px, children }) => (
  <>
    {CRUZETA.map(([dx, dy], i) => (
      <g key={i} transform={`translate(${(dx * px).toFixed(2)} ${(dy * px).toFixed(2)})`}>
        {children}
      </g>
    ))}
  </>
);

export const MotionCreditoQueNaoDesceu: React.FC<z.infer<typeof creditoQueNaoDesceuSchema>> = ({
  durF, transparent, pose,
  impactFrame, bCongela, bRecuoFim, bSome, bPulsoAnel, bPulsoFim,
  sulcoInicioF, entradaF, fadeInF, fadeOutF,
  grossura, aneis, entradaPx, tintaMaxY, mascaraSolida, mascaraFim,
  fioDeX, fioDeY, alcanceFio, arcoFio, cascoSw, cascoCorpo, mioloSw, recuoFrac,
  shake, tremor0, tremor1, tremorCiclos, ricochetePx, pulsoAnelEsc,
  zonaX, zonaY, zonaW, zonaH,
  corLinha, corMiolo,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = "u206";

  const g = POSES[pose];
  const c = corpo(g);
  const G = Math.max(1, grossura);

  const sulcoR = c.W * G * 0.3;
  const sulcoY = -c.passo * 0.45;
  const offY = Math.min(0, tintaMaxY - (g.base + sulcoY + sulcoR));
  const baseY = g.base + offY;

  const fade = ip(frame, [0, fadeInF], [0, 1]) * ip(frame, [durF - fadeOutF, durF - 1], [1, 0]);
  const entra = ip(frame, [0, entradaF], [0, 1], SUCK);
  const desliza = -entradaPx * (1 - entra);

  const sulcoP = ip(frame, [sulcoInicioF, impactFrame], [0, 1], OUT);

  const neg = useImpact(frame, fps, bCongela, { shake, pulse: 0 });

  const de = { x: fioDeX - g.cx, y: fioDeY - baseY };
  const para = { x: 0, y: sulcoY };
  const avanco = ip(frame, [impactFrame, bCongela], [0, 1], FREIA);
  const recuo = ip(frame, [bCongela + 1, bRecuoFim], [0, 1], OUT);
  const sumico = ip(frame, [bRecuoFim, bSome], [0, 1], SUCK);
  const pFio = alcanceFio * avanco * (1 - recuoFrac * recuo) * (1 - sumico);

  const dur = Math.max(1, bRecuoFim - bCongela - 1);
  const tremorAmp =
    frame > bCongela && frame <= bRecuoFim
      ? Math.sin(((frame - bCongela - 1) / dur) * Math.PI * 2 * tremorCiclos) *
        ip(frame, [bCongela + 1, bRecuoFim], [tremor0, tremor1])
      : 0;
  const vidaRico = 10;
  const rico =
    frame > bRecuoFim && frame < bRecuoFim + vidaRico
      ? Math.sin((frame - bRecuoFim) * 0.9) * ricochetePx * (1 - (frame - bRecuoFim) / vidaRico)
      : 0;
  const raioPonta = Math.max(1, Math.hypot(para.x - de.x, para.y - de.y) * alcanceFio);
  const giroFio = ((tremorAmp + rico) / raioPonta) * (180 / Math.PI);

  const pulsoAnel =
    frame >= bPulsoAnel && frame <= bPulsoFim
      ? 1 + pulsoAnelEsc * Math.sin(((frame - bPulsoAnel) / Math.max(1, bPulsoFim - bPulsoAnel)) * Math.PI)
      : 1;

  const solidaY = baseY - g.h * mascaraSolida;
  const fimY = baseY - g.h * mascaraFim;

  const escAnel = sulcoP * pulsoAnel;

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <ArvoreDefs id={uid} />
          <clipPath id={`${uid}-zona`}>
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
          <linearGradient id={`${uid}-topoG`} gradientUnits="userSpaceOnUse" x1={0} y1={fimY} x2={0} y2={solidaY}>
            <stop offset="0%" stopColor="#000000" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>
          <mask
            id={`${uid}-corpo`} maskUnits="userSpaceOnUse"
            x={zonaX - entradaPx - 24} y={zonaY} width={zonaW + entradaPx + 48} height={zonaH}
          >
            <rect
              x={zonaX - entradaPx - 24} y={zonaY} width={zonaW + entradaPx + 48} height={zonaH}
              fill={`url(#${uid}-topoG)`}
            />
          </mask>
        </defs>

        <g clipPath={`url(#${uid}-zona)`} opacity={fade}>
          <g transform={`translate(${(desliza + neg.shakeX).toFixed(2)} ${neg.shakeY.toFixed(2)})`}>
            <g mask={`url(#${uid}-corpo)`}>
              <g transform={`translate(0 ${offY.toFixed(1)})`}>
                <g transform={berco(g)}>
                  <Casco px={cascoCorpo}>
                    <Tronco c={c} p={1} aneis={aneis} grossura={G} cor={corLinha} raiz />
                  </Casco>
                </g>
              </g>
            </g>

            <g transform={`translate(0 ${offY.toFixed(1)})`}>
              <g transform={berco(g)}>
                <g transform={`translate(0 ${sulcoY.toFixed(1)}) scale(${escAnel.toFixed(4)}) translate(0 ${(-sulcoY).toFixed(1)})`}>
                  <Casco px={cascoCorpo}>
                    <Sulco c={c} p={sulcoP} vazio cor={corLinha} grossura={G} />
                  </Casco>
                </g>

                {pFio > 0.004 ? (
                  <g transform={`rotate(${giroFio.toFixed(3)} ${de.x.toFixed(1)} ${de.y.toFixed(1)})`}>
                    <Casco px={cascoCorpo}>
                      <Ramo c={c} de={de} para={para} p={pFio} arco={arcoFio} cor={corLinha} sw={cascoSw} pulso={-1} />
                    </Casco>
                    <Ramo c={c} de={de} para={para} p={pFio} arco={arcoFio} cor={corMiolo} sw={mioloSw} op={0.95} pulso={-1} />
                  </g>
                ) : null}
              </g>
            </g>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

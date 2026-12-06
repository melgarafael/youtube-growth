import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, useImpact } from "./fx";
import {
  BERCO,
  Berco,
  CALHAS,
  DuasCalhas,
  KitDefs,
  LOJA,
  Pulso,
  Quadrante,
  ScrimBerco,
  pulsoComParada,
  transf,
} from "./kitEnxameLoja";

export const duasCalhasDoComercialSchema = z.object({
  durF: z.number().int().default(69),

  transparent: z.boolean().default(true),

  zonaX: z.number().default(0),
  zonaY: z.number().default(0),
  zonaW: z.number().default(440),
  zonaH: z.number().default(520),
  scrimOp: z.number().default(1),

  scrimObjOp: z.number().default(0.5),
  bercoBrilho: z.number().default(0.4),

  escalaChega: z.number().default(2.36),

  escalaPousa: z.number().default(2.2155),
  chegaCX: z.number().default(220),
  chegaCY: z.number().default(264),
  succaoF: z.number().int().default(5),
  blurChega: z.number().default(2.2),
  entradaF: z.number().int().default(2),
  swQuadrante: z.number().default(1.05),

  marcadoPousa: z.number().default(0.35),

  fCorte: z.number().int().default(4),
  corteF: z.number().int().default(7),
  fOco: z.number().int().default(2),
  ocoF: z.number().int().default(9),

  fCima: z.number().int().default(12),
  cimaF: z.number().int().default(7),

  periodoFluxoF: z.number().int().default(18),
  rastroPx: z.number().default(22),

  impactFrame: z.number().int().default(32),
  baixoF: z.number().int().default(4),
  shake: z.number().default(4),
  pulse: z.number().default(0.07),
  flashDurF: z.number().int().default(8),
  flashOp: z.number().default(0.55),
  ricochetN: z.number().int().default(10),
  ricochetSpread: z.number().default(26),
  fichaStartsF: z.array(z.number()).default([32, 39, 49]),
  fichaPercursoF: z.number().int().default(26),
  fichaParadaF: z.number().int().default(2),

  fCliente: z.number().int().default(47),
  nasceF: z.number().int().default(4),
  duplicaF: z.number().int().default(8),
  pulsoDuploF: z.number().int().default(4),
  pulsoDuploAmp: z.number().default(0.035),

  fSaida: z.number().int().default(63),
  escSaida: z.number().default(0.97),

  corCorpo: z.string().default(KIN.gold),
  corPulso: z.string().default(KIN.cyan),
  sw: z.number().default(4.2),
});

export const duasCalhasDoComercialDefaults = duasCalhasDoComercialSchema.parse({});

const ip = (f: number, a: number[], b: number[], easing?: (n: number) => number) =>
  interpolate(f, a, b, easing ? { ...clamp, easing } : clamp);

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const QI = 1;
const QUAD = LOJA.quadrantes[QI] as { x: number; y: number; w: number; h: number };
const QC = { x: QUAD.x + QUAD.w / 2, y: QUAD.y + QUAD.h / 2 };

const TRILHO_X0 = CALHAS.baixo.x + 16;
const TRILHO_W = CALHAS.baixo.w - 32;
const PARADAS = CALHAS.postosX.map((px) => (px - TRILHO_X0) / TRILHO_W);

const CAIXA = {
  x: CALHAS.cima.x - 32,
  y: CALHAS.cima.y - 16,
  w: CALHAS.cima.w + 64,
  h: CALHAS.baixo.y + CALHAS.baixo.h + 16 - (CALHAS.cima.y - 16),
};

export const MotionDuasCalhasDoComercial: React.FC<
  z.infer<typeof duasCalhasDoComercialSchema>
> = ({
  transparent, zonaX, zonaY, zonaW, zonaH, scrimOp, scrimObjOp, bercoBrilho,
  escalaChega, escalaPousa, chegaCX, chegaCY, succaoF, blurChega, entradaF, swQuadrante,
  marcadoPousa,
  fCorte, corteF, fOco, ocoF,
  fCima, cimaF, periodoFluxoF, rastroPx,
  impactFrame, baixoF, shake, pulse, flashDurF, flashOp, ricochetN, ricochetSpread,
  fichaStartsF, fichaPercursoF, fichaParadaF,
  fCliente, nasceF, duplicaF, pulsoDuploF, pulsoDuploAmp,
  fSaida, escSaida, corCorpo, corPulso, sw,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake, pulse, flashDur: flashDurF });

  const ent = ip(frame, [0, entradaF], [0, 1], OUT);
  const saida = ip(frame, [fSaida, fSaida + 6], [0, 1], OUT);
  const fade = ent * (1 - saida);

  const eA = (f: number) => ip(f, [0, succaoF], [0, 1], OUT);
  const pA = eA(frame);
  const escQ = escalaChega + (escalaPousa - escalaChega) * pA;
  const pose = {
    x: chegaCX + (BERCO.centro.x - chegaCX) * pA - QC.x * escQ,
    y: chegaCY + (CALHAS.frisoY - chegaCY) * pA - QC.y * escQ,
    escala: escQ,
    blur: blurChega * c01(Math.abs(eA(frame + 0.5) - eA(frame - 0.5)) / (3 / Math.max(1, succaoF))),
  };

  const abertura = ip(frame, [fCorte, fCorte + corteF], [0, 1], SNAP);
  const oco = ip(frame, [fOco, fOco + ocoF], [0, 1], OUT);
  const marcado = ip(frame, [fOco, fOco + ocoF], [1, marcadoPousa], OUT);

  const cima = ip(frame, [fCima, fCima + cimaF], [0, 1], OUT);
  const fluxo = (frame - fCima) / Math.max(1, periodoFluxoF);

  const baixo = ip(frame, [impactFrame - baixoF, impactFrame], [0, 1], SNAP);
  const fichas = fichaStartsF
    .filter((s) => frame >= s)
    .map((s) => pulsoComParada(frame, s, fichaPercursoF, PARADAS, fichaParadaF));

  const nasce = ip(frame, [fCliente - nasceF, fCliente], [0, 1], SNAP);

  const cliente = frame < fCliente ? 0 : ip(frame, [fCliente, fCliente + duplicaF], [0.05, 1], SNAP);

  const bat = (f0: number) => ip(frame, [f0 - 1, f0, f0 + 3], [0, 1, 0]);
  const duplo = Math.max(bat(fCliente), bat(fCliente + pulsoDuploF));

  const esc = (1 + imp.pulse + pulsoDuploAmp * duplo) * (1 - (1 - escSaida) * saida);
  const cx = BERCO.centro.x;
  const cy = CALHAS.frisoY;

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? undefined : KIN.bg }}>
      <ScrimBerco op={scrimOp * fade} x={zonaX} y={zonaY} w={zonaW} h={zonaH} />

      <ScrimBerco
        op={scrimObjOp * fade}
        x={zonaX + 10}
        y={zonaY + 120}
        w={420}
        h={290}
        fadeL={70}
        fadeT={80}
        fadeR={70}
        fadeB={80}
      />

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <KitDefs />
        <g transform={`translate(${zonaX + imp.shakeX},${zonaY + imp.shakeY})`} opacity={fade}>
          <Berco draw={1} brilho={bercoBrilho} />

          <g transform={`translate(${cx},${cy}) scale(${esc}) translate(${-cx},${-cy})`}>
            <g
              transform={transf(pose)}
              style={pose.blur > 0.05 ? { filter: `blur(${pose.blur}px)` } : undefined}
            >
              <Quadrante
                i={QI}
                giro={1}
                marcado={marcado}
                solto={0}
                oco={oco}
                cor={corCorpo}
                sw={swQuadrante}
              />
            </g>

            <DuasCalhas
              cima={cima}
              baixo={baixo}
              fluxo={fluxo}
              fichas={fichas}
              cliente={cliente}
              abertura={abertura}
              rastro={rastroPx}
              cor={corCorpo}
              sw={sw}
            />

            {frame < fCliente && nasce > 0.02 ? (
              <Pulso
                x={CALHAS.bocaPt.x}
                y={CALHAS.bocaPt.y}
                r={9 * nasce}
                cor={corPulso}
                op={nasce}
              />
            ) : null}
          </g>
        </g>
      </svg>

      {imp.flash > 0.004 ? (
        <div
          style={{
            position: "absolute",
            left: zonaX + CAIXA.x,
            top: zonaY + CAIXA.y,
            width: CAIXA.w,
            height: CAIXA.h,
            background: `radial-gradient(58% 58% at 50% 66%, ${corCorpo}, transparent 70%)`,
            opacity: imp.flash * flashOp * fade,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      ) : null}

      <div
        style={{
          position: "absolute",
          left: zonaX + CALHAS.baixo.x,
          top: zonaY + CALHAS.baixo.y,
          width: CALHAS.baixo.w,
          height: CALHAS.baixo.h,
          opacity: fade,
          pointerEvents: "none",
        }}
      >
        <Ricochet
          frame={frame}
          fps={fps}
          impactFrame={impactFrame}
          colors={[corCorpo, corPulso]}
          count={ricochetN}
          spread={ricochetSpread}
        />
      </div>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import {
  BERCO,
  ChassiSO,
  Fachada,
  Grafo,
  KitDefs,
  LOJA,
  POSE_CHASSI_LETREIRO,
  ScrimBerco,
} from "./kitEnxameLoja";
import { Glifo } from "./glifosV2";

export const sistemaPousaNaLojaSchema = z.object({
  durF: z.number().int().default(57),

  transparent: z.boolean().default(true),

  zonaX: z.number().default(0),
  zonaY: z.number().default(0),
  zonaW: z.number().default(440),
  zonaH: z.number().default(520),

  scrimOp: z.number().default(1),

  scrimFadeL: z.number().default(BERCO.scrim.fadeL),
  scrimFadeT: z.number().default(BERCO.scrim.fadeT),

  entraF: z.number().int().default(8),
  escalaEntrada: z.number().default(1.32),
  blurEntradaPx: z.number().default(7),

  fSobe: z.number().int().default(9),
  sobeF: z.number().int().default(7),
  hoverPx: z.number().default(44),

  fFachada: z.number().int().default(12),
  staggerPecaF: z.number().int().default(3),
  pecasDurF: z.array(z.number()).default([7, 7, 6, 3]),

  fDesce: z.number().int().default(16),
  blurDescePx: z.number().default(2.6),
  impactFrame: z.number().int().default(25),
  shake: z.number().default(5),
  pulse: z.number().default(0.06),
  ricochetN: z.number().int().default(12),
  ricochetSpread: z.number().default(30),

  fAcende: z.number().int().default(39),
  acendeF: z.number().int().default(11),
  raioLuz: z.number().default(132),

  velSinal: z.number().default(0.026),

  fadeEntradaF: z.number().int().default(4),

  opEntrada: z.number().default(0.35),

  fadeSaidaF: z.number().int().default(0),

  glifoId: z.string().default(""),
  glifoTam: z.number().default(92),

  escalaSaida: z.number().default(1),

  corCorpo: z.string().default(KIN.gold),
  corPulso: z.string().default(KIN.cyan),
  corAcesa: z.string().default(KIN.green),

  corFaisca: z.string().default(KIN.paper),
  sw: z.number().default(3),
});

export const sistemaPousaNaLojaDefaults = sistemaPousaNaLojaSchema.parse({});

const ip = (f: number, a: number[], b: number[], easing?: (n: number) => number) =>
  interpolate(f, a, b, easing ? { ...clamp, easing } : clamp);

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const VAO = {
  cx: LOJA.letreiro.x + LOJA.letreiro.w / 2,
  cy: LOJA.letreiro.y + LOJA.letreiro.h / 2,
};
const VIT = {
  cx: LOJA.vitrine.x + LOJA.vitrine.w / 2,
  cy: LOJA.vitrine.y + LOJA.vitrine.h / 2,
};

export const MotionSistemaPousaNaLoja: React.FC<
  z.infer<typeof sistemaPousaNaLojaSchema>
> = ({
  durF, transparent, zonaX, zonaY, zonaW, zonaH, scrimOp, scrimFadeL, scrimFadeT,
  entraF, escalaEntrada, blurEntradaPx, fSobe, sobeF, hoverPx,
  fFachada, staggerPecaF, pecasDurF, fDesce, blurDescePx, impactFrame,
  shake, pulse, ricochetN, ricochetSpread, fAcende, acendeF, raioLuz, velSinal,
  fadeEntradaF, opEntrada, fadeSaidaF, glifoId, glifoTam, escalaSaida,
  corCorpo, corPulso, corAcesa, corFaisca, sw,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const k = Math.min(zonaW / BERCO.w, zonaH / BERCO.h);

  const fadeIn = fadeEntradaF > 0 ? ip(frame, [0, fadeEntradaF], [opEntrada, 1], OUT) : 1;
  const fadeOut = fadeSaidaF > 0 ? ip(frame, [durF - fadeSaidaF, durF - 1], [1, 0], OUT) : 1;
  const fade = Math.min(fadeIn, fadeOut);

  const imp = useImpact(frame, fps, impactFrame, { shake, pulse, flashDur: 9 });

  const escEntrada = ip(frame, [0, entraF], [escalaEntrada, 1], SNAP);
  const blurEntrada = ip(frame, [0, entraF * 0.75], [blurEntradaPx, 0], OUT);

  const fTopo = fSobe + sobeF;
  const yEspera = POSE_CHASSI_LETREIRO.y - hoverPx;
  const cx = ip(frame, [fSobe, fTopo], [0, POSE_CHASSI_LETREIRO.x], OUT);
  const cs = ip(frame, [fSobe, fTopo], [1, POSE_CHASSI_LETREIRO.escala], OUT);
  const cy =
    frame <= fTopo
      ? ip(frame, [fSobe, fTopo], [0, yEspera], OUT)
      : ip(frame, [fDesce, impactFrame], [yEspera, POSE_CHASSI_LETREIRO.y], SUCK);

  const blurDesce =
    frame > fTopo ? ip(frame, [fDesce, impactFrame - 5, impactFrame], [0, blurDescePx, 0]) : 0;
  const blur = Math.max(blurEntrada, blurDesce);

  const pecas = [0, 1, 2, 3].map((i) => {
    const f0 = fFachada + i * staggerPecaF;
    const d = pecasDurF[i] ?? 7;
    return c01(ip(frame, [f0, f0 + d], [0, 1], SNAP));
  }) as [number, number, number, number];

  const acesa = ip(frame, [fAcende, fAcende + acendeF], [0, 1], OUT);
  const rLuz = ip(frame, [fAcende, fAcende + acendeF], [6, raioLuz], OUT);

  const escSaida =
    fadeSaidaF > 0 && escalaSaida !== 1
      ? ip(frame, [durF - fadeSaidaF, durF - 1], [1, escalaSaida], SUCK)
      : 1;

  const zonaT = `translate(${zonaX},${zonaY}) scale(${k})`;
  const poseT = `translate(${cx},${cy}) scale(${cs})`;
  const entradaT = `translate(${BERCO.centro.x},${BERCO.centro.y}) scale(${escEntrada}) translate(${-BERCO.centro.x},${-BERCO.centro.y})`;
  const saidaT = `translate(${BERCO.centro.x},${BERCO.centro.y}) scale(${escSaida}) translate(${-BERCO.centro.x},${-BERCO.centro.y})`;
  const pulsoT = `translate(${VAO.cx},${VAO.cy}) scale(${1 + imp.pulse}) translate(${-VAO.cx},${-VAO.cy})`;

  const sinal = (frame * velSinal) % 1;
  const flash = imp.flash * fade;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <div
        style={{
          position: "absolute",
          left: zonaX,
          top: zonaY,
          width: BERCO.w,
          height: BERCO.h,
          transform: `scale(${k})`,
          transformOrigin: "0 0",
          pointerEvents: "none",
        }}
      >
        <ScrimBerco op={fade * scrimOp} fadeL={scrimFadeL} fadeT={scrimFadeT} />

        {flash > 0.004 ? (
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: BERCO.w,
              height: 340,
              background: `radial-gradient(42% 46% at ${VAO.cx}px ${VAO.cy}px, rgba(255,255,255,${
                flash * 0.9
              }), rgba(255,194,75,${flash * 0.35}) 45%, transparent 72%)`,
              mixBlendMode: "screen",
            }}
          />
        ) : null}

        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: VAO.cx * 2,
            height: (LOJA.letreiro.y + LOJA.letreiro.h) * 2,
            opacity: fade,
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={impactFrame}
            colors={[corFaisca, corPulso]}
            count={ricochetN}
            spread={ricochetSpread}
          />
        </div>
      </div>

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <KitDefs />
        <defs>
          <radialGradient id="pousa-luz">
            <stop offset="0%" stopColor={corAcesa} stopOpacity="0.58" />
            <stop offset="58%" stopColor={corAcesa} stopOpacity="0.17" />
            <stop offset="100%" stopColor={corAcesa} stopOpacity="0" />
          </radialGradient>
          <clipPath id="pousa-vitrine">
            <rect
              x={LOJA.vitrine.x + 3}
              y={LOJA.vitrine.y + 3}
              width={LOJA.vitrine.w - 6}
              height={LOJA.vitrine.h - 6}
              rx={4}
            />
          </clipPath>
        </defs>

        <g transform={`translate(${imp.shakeX},${imp.shakeY})`}>
          <g transform={`${zonaT} ${saidaT}`} opacity={fade}>
            {acesa > 0.01 ? (
              <g clipPath="url(#pousa-vitrine)" opacity={acesa}>
                <circle cx={VIT.cx} cy={VIT.cy} r={rLuz} fill="url(#pousa-luz)" />
              </g>
            ) : null}

            <Fachada
              glifo={
                glifoId ? (
                  <Glifo
                    nome={glifoId}
                    cor={corCorpo}
                    tam={glifoTam}
                    x={VIT.cx}
                    y={VIT.cy}
                    filtro="url(#kel-glow)"
                  />
                ) : undefined
              }
              pecas={pecas}
              acesa={acesa}
              cor={corCorpo}
              corAcesa={corAcesa}
              sw={sw}
              interior={0}
              fiacao={0}
              postos={[]}
              sombra={0}
            />

            <g
              transform={entradaT}
              style={blur > 0.05 ? { filter: `blur(${blur}px)` } : undefined}
            >
              <g transform={pulsoT}>
                <g transform={poseT}>
                  <ChassiSO
                    fecha={1}
                    barramento={1}
                    baias={[1, 1, 1, 1, 1]}
                    trilho={1}
                    aceso={1 + imp.pulse * 2.5}
                    cor={corCorpo}
                    sw={sw}
                  />
                  <Grafo
                    abertura={1}
                    arestas={[1, 1, 1, 1]}
                    replicas={[1, 1, 1, 1, 1]}
                    sinal={sinal}
                    cor={corPulso}
                    corNucleo={corCorpo}
                  />
                </g>
              </g>
            </g>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import {
  Chapa,
  LayoutVitrine,
  Linha,
  POSE_VIT_B402,
  POSE_VIT_B705,
  Porta,
  Produto,
  Quadra,
  TrioDefs,
  Toldo,
  Vitrine,
  glow,
  recuoFachada,
  slotVitrine,
  transf,
  vitrineGeo,
} from "./trioAgentesLoja";

export const vitrineImportadosSchema = z.object({
  durF: z.number().int().default(282),

  transparent: z.boolean().default(true),

  layout: z.enum(["vitrine", "prateleira"]).default("vitrine"),

  defsId: z.string().default("vitb402"),

  zonaX: z.number().default(1452),
  zonaY: z.number().default(40),
  zonaW: z.number().default(448),
  zonaH: z.number().default(480),

  plano: z.enum(["scrim", "chapa"]).default("scrim"),

  scrimOp: z.number().default(0.9),
  scrimX: z.number().default(0),
  scrimY: z.number().default(0),
  scrimW: z.number().default(448),
  scrimH: z.number().default(462),
  scrimFadeL: z.number().default(44),
  scrimFadeT: z.number().default(40),
  scrimFadeR: z.number().default(44),
  scrimFadeB: z.number().default(58),

  scrimRampaF: z.number().int().default(10),

  chapaEntraF: z.number().int().default(5),
  chapaSaiF: z.number().int().default(144),
  chapaR: z.number().default(10),

  fVitrine: z.number().int().default(0),
  vitrineF: z.number().default(16),

  fFecha: z.number().int().default(12),
  fechaF: z.number().default(9),

  fBrilho: z.number().int().default(7),
  brilhoF: z.number().default(26),

  fToldo: z.number().int().default(27),
  toldoF: z.number().default(13),

  prodGlifos: z.array(z.string()).default(["celular", "perfume", "maquiagem", "fone", "celular", "celular"]),

  prodFrames: z.array(z.number()).default([60, 79, 97, 124, 157, 169]),

  prodTombo: z.array(z.number()).default([0, 0, 0, 0, 0, 7]),

  prodEscala: z.array(z.number()).default([1, 1, 1, 1, 1, 0.82]),

  prodLeadF: z.number().default(7),

  prodF: z.number().default(12),

  prodQueda: z.number().default(40),

  prodApoioK: z.number().default(0.11),

  solido: z.number().default(0),
  solidoF: z.number().default(9),

  glowProdutos: z.boolean().default(true),

  impactFrame: z.number().int().default(199),
  shake: z.number().default(3),
  pulse: z.number().default(0.02),

  pulsoSobeF: z.number().default(6),
  pulsoCaiF: z.number().default(17),
  flashF: z.number().default(4),

  bumpStaggerF: z.number().default(0.5),
  bumpAmp: z.number().default(0.055),
  ricochetN: z.number().int().default(12),
  ricochetSpread: z.number().default(44),

  fRecuo: z.number().int().default(227),
  recuoF: z.number().default(15),

  fPorta: z.number().int().default(234),
  portaF: z.number().default(11),
  fCalcada: z.number().int().default(234),
  calcadaF: z.number().default(11),

  calcadaP1: z.number().default(0.63),

  fCalcada2: z.number().int().default(257),
  calcada2F: z.number().default(13),

  fSegunda: z.number().int().default(266),
  segundaF: z.number().default(10),

  derivaAmp: z.number().default(1.2),

  scrimY2: z.number().default(62),
  scrimH2: z.number().default(400),

  fechoOn: z.boolean().default(false),
  fechoY: z.number().default(9),
  fechoX0: z.number().default(20),
  fechoX1: z.number().default(1370),

  peso: z.number().default(3.6),
  cor: z.string().default(KIN.gold),
  corRico: z.string().default(KIN.paper),
  fadeSaidaF: z.number().int().default(6),
});

export const vitrineImportadosDefaults = vitrineImportadosSchema.parse({});

const ip = (f: number, a: number[], b: number[], easing?: (n: number) => number) =>
  interpolate(f, a, b, easing ? { ...clamp, easing } : clamp);
const c01 = (v: number) => Math.max(0, Math.min(1, v));

export const MotionVitrineImportados: React.FC<z.infer<typeof vitrineImportadosSchema>> = ({
  durF, transparent, layout, defsId,
  zonaX, zonaY, zonaW, zonaH,
  plano, scrimOp, scrimX, scrimY, scrimW, scrimH,
  scrimFadeL, scrimFadeT, scrimFadeR, scrimFadeB, scrimRampaF,
  chapaEntraF, chapaSaiF, chapaR,
  fVitrine, vitrineF, fFecha, fechaF, fBrilho, brilhoF, fToldo, toldoF,
  prodGlifos, prodFrames, prodTombo, prodEscala, prodLeadF, prodF, prodQueda, prodApoioK,
  solido, solidoF, glowProdutos,
  impactFrame, shake, pulse, pulsoSobeF, pulsoCaiF, flashF, bumpStaggerF, bumpAmp,
  ricochetN, ricochetSpread,
  fRecuo, recuoF, fPorta, portaF, fCalcada, calcadaF, calcadaP1,
  fCalcada2, calcada2F, fSegunda, segundaF, derivaAmp, scrimY2, scrimH2,
  fechoOn, fechoY, fechoX0, fechoX1,
  peso, cor, corRico, fadeSaidaF,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const lay: LayoutVitrine = layout;
  const geo = vitrineGeo(lay);

  const pose = lay === "vitrine" ? POSE_VIT_B402 : POSE_VIT_B705;
  const filtro = glow(defsId);

  const fadeGeral = fadeSaidaF > 0 ? ip(frame, [durF - fadeSaidaF, durF - 1], [1, 0], OUT) : 1;
  const chapaP =
    plano === "chapa"
      ? Math.min(
          c01(ip(frame, [0, chapaEntraF], [0, 1], SUCK)),
          c01(ip(frame, [chapaSaiF, durF - 1], [1, 0], SUCK)),
        )
      : 0;
  const fade =
    plano === "chapa" ? c01(ip(frame, [chapaSaiF, chapaSaiF + 4], [1, 0], OUT)) : fadeGeral;

  const imp = useImpact(frame, fps, impactFrame, { shake, pulse });

  const flash = ip(frame, [impactFrame - 1, impactFrame, impactFrame + flashF], [0, 1, 0]) * fade;

  const vitP = c01(ip(frame, [fVitrine, fVitrine + vitrineF], [0, 1], OUT));
  const fechaP = c01(ip(frame, [fFecha, fFecha + fechaF], [0, 1], SNAP));
  const brilho = c01(ip(frame, [fBrilho, fBrilho + brilhoF], [0, 1], OUT));
  const toldoP = c01(ip(frame, [fToldo, fToldo + toldoF], [0, 1], OUT));

  const pulsoP = ip(
    frame,
    [impactFrame - pulsoSobeF, impactFrame, impactFrame + pulsoCaiF],
    [0, 1, 0],
  );

  const n = prodGlifos.length;
  const produtos = prodGlifos.map((g, i) => {
    const pousa = prodFrames[i] ?? 0;
    const nasce = pousa - prodLeadF;

    const p = c01(ip(frame, [nasce, nasce + prodF], [0, 1 / 0.62], OUT));
    const base = slotVitrine(i, n, lay);
    const k = prodEscala[i] ?? 1;

    const tam = base.tam * k;
    const slot = { x: base.x, y: base.y + base.tam * (1 - k) / 2 + tam * prodApoioK, tam };

    const tombo = (prodTombo[i] ?? 0) * (1 - c01(ip(frame, [pousa - 4, pousa + 5], [0, 1], SNAP)));

    const fb = impactFrame + i * bumpStaggerF;
    const bump = ip(frame, [fb - 3, fb, fb + 8], [0, 1, 0]);
    const sol = solido > 0 ? solido * c01(ip(frame, [pousa, pousa + solidoF], [0, 1], OUT)) : 0;
    return { g, p, slot, tombo, bump, sol };
  });

  const recuoP = c01(ip(frame, [fRecuo, fRecuo + recuoF], [0, 1], SUCK));
  const portaP = c01(ip(frame, [fPorta, fPorta + portaF], [0, 1], SNAP));

  const calcadaP =
    frame < fCalcada2
      ? c01(ip(frame, [fCalcada, fCalcada + calcadaF], [0, calcadaP1], OUT))
      : c01(ip(frame, [fCalcada2, fCalcada2 + calcada2F], [calcadaP1, 1], OUT));
  const segundaP = c01(ip(frame, [fSegunda, fSegunda + segundaF], [0, 1], SNAP));

  const deriva = recuoP > 0.2 ? Math.sin((frame - fRecuo) * 0.11) * derivaAmp : 0;

  const fechoP = fechoOn ? c01(ip(frame, [impactFrame - 8, impactFrame], [0, 1], OUT)) : 0;
  const fcx = (fechoX0 + fechoX1) / 2;

  const centroX = pose.x + geo.w / 2;
  const centroY = pose.y + geo.h / 2;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <div
        style={{
          position: "absolute",
          left: zonaX,
          top: zonaY,
          width: zonaW,
          height: zonaH,
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        {plano === "scrim" ? (
          <ScrimBox
            x={scrimX}
            y={scrimY + (scrimY2 - scrimY) * recuoP}
            w={scrimW}
            h={scrimH + (scrimH2 - scrimH) * recuoP}
            fadeL={scrimFadeL}
            fadeT={scrimFadeT}
            fadeR={scrimFadeR}
            fadeB={scrimFadeB}
            op={scrimOp * c01(ip(frame, [1, scrimRampaF], [0, 1], OUT)) * fadeGeral}
          />
        ) : null}

        {flash > 0.004 ? (
          <div
            style={{
              position: "absolute",
              left: centroX - zonaX - geo.w * 0.6,
              top: centroY - zonaY - geo.h * 0.7,
              width: geo.w * 1.2,
              height: geo.h * 1.4,
              background:
                `radial-gradient(46% 46% at 50% 50%, rgba(255,255,255,${flash * 0.34}), ` +
                `rgba(255,194,75,${flash * 0.22}) 44%, transparent 72%)`,
              mixBlendMode: "screen",
            }}
          />
        ) : null}

        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: (centroX - zonaX) * 2,
            height: (centroY - zonaY) * 2,
            opacity: fade,
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={impactFrame}
            colors={[cor, corRico]}
            count={ricochetN}
            spread={ricochetSpread}
          />
        </div>
      </div>

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <TrioDefs id={defsId} />
        <defs>
          <clipPath id={`vit-zona-${defsId}`}>
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
        </defs>

        <g clipPath={`url(#vit-zona-${defsId})`}>
          {plano === "chapa" ? (
            <Chapa x={zonaX} y={zonaY} w={zonaW} h={zonaH} p={chapaP} r={chapaR} />
          ) : null}

          <g transform={`translate(${imp.shakeX} ${imp.shakeY + deriva})`} opacity={fade}>
            <g transform={transf(pose)}>
              <Quadra layout={lay} p={calcadaP} segunda={segundaP} cor={cor} peso={peso} />

              <g transform={recuoFachada(recuoP)}>
                <Vitrine
                  layout={lay}
                  p={vitP}
                  fecha={fechaP}
                  pulso={pulsoP}
                  brilhoVidro={brilho}
                  cor={cor}
                  peso={peso}
                  filtro={filtro}
                />
                <Toldo layout={lay} p={toldoP} cor={cor} peso={peso} filtro={filtro} />

                {produtos.map((pr, i) => (
                  <g
                    key={i}
                    transform={
                      `translate(${pr.slot.x} ${pr.slot.y}) ` +
                      `rotate(${pr.tombo}) ` +
                      `translate(0 ${-pr.bump * 6}) scale(${1 + pr.bump * bumpAmp}) ` +
                      `translate(${-pr.slot.x} ${-pr.slot.y})`
                    }
                  >
                    <Produto
                      glifo={pr.g}
                      slot={pr.slot}
                      p={pr.p}
                      solido={pr.sol}
                      cor={cor}
                      queda={prodQueda}
                      filtro={glowProdutos ? filtro : undefined}
                    />
                  </g>
                ))}

                <Porta layout={lay} p={portaP} cor={cor} peso={peso} filtro={filtro} />
              </g>

              {fechoP > 0.01 ? (
                <Linha
                  x1={fcx - (fcx - fechoX0) * fechoP}
                  y1={fechoY}
                  x2={fcx + (fechoX1 - fcx) * fechoP}
                  y2={fechoY}
                  cor={cor}

                  peso={peso * 1.1}
                  op={0.95}
                  halo={0.2}
                />
              ) : null}
            </g>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

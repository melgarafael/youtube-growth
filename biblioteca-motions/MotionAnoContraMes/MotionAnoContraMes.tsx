import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import {
  ancoraRotulo,
  Colchete,
  COTA_Y,
  ENTALHE,
  PilhasDefs,
  Regua,
  ROTULO_H,
  SEP,
  tijoloGeo,
  TIJOLO,
  swDaPose,
  Tijolo,
  Torre,
  transf,
  verificaPilhasDeTempo,
} from "./pilhasDeTempo";
import { ScrimBox } from "./scrimBox";
import { SANS } from "./kitB3";

export const anoContraMesSchema = z.object({
  durF: z.number().default(152),

  fase: z.enum(["torre", "margem"]).default("torre"),
  transparent: z.boolean().default(false),

  impactFrame: z.number().default(12),

  poseX: z.number().default(960),
  poseY: z.number().default(1030),
  poseEsc: z.number().default(1.85),

  nCheia: z.number().default(18),

  fPlintoF: z.number().default(6),

  fPrimeiraFatia: z.number().default(12),

  fFatiaEntra: z.number().default(-14),

  chaoMeia: z.number().default(320),
  fChaoF: z.number().default(6),
  passoLento: z.number().default(7),

  fAcelera: z.number().default(82),
  passoRapido: z.number().default(3),

  ritmoEntrada: z.number().default(0.5),
  ritmoBase: z.number().default(0.25),
  ritmoAlto: z.number().default(0.9),

  fTijolo0: z.number().default(90),
  fTijolo1: z.number().default(102),

  quedaTijolo: z.number().default(420),
  fColchete0: z.number().default(106),
  fColchete1: z.number().default(120),

  fResidual0: z.number().default(114),
  fResidual1: z.number().default(144),

  zonaX: z.number().default(96),
  zonaY: z.number().default(420),
  zonaW: z.number().default(324),
  zonaH: z.number().default(580),

  scrimX: z.number().default(100),
  scrimY: z.number().default(798),
  scrimW: z.number().default(316),
  scrimH: z.number().default(132),
  scrimOp: z.number().default(0.86),
  featherL: z.number().default(62),
  featherR: z.number().default(62),
  featherT: z.number().default(58),
  featherB: z.number().default(44),

  fEntraF: z.number().default(12),

  fAno: z.number().default(12),
  staggerAnoF: z.number().default(2),
  entalhesAno: z.number().default(12),

  fMes: z.number().default(62),
  entalhesMes: z.number().default(1),

  fSaida: z.number().default(102),
  fadeOutF: z.number().default(8),

  rotuloAno: z.string().default(""),
  rotuloMes: z.string().default(""),

  rotuloLocalPx: z.number().default(ROTULO_H),

  corFatia: z.string().default(KIN.gold),
  corTijolo: z.string().default(KIN.gold),
  corCota: z.string().default(KIN.cyan),
});

export type AnoContraMesProps = z.infer<typeof anoContraMesSchema>;
export const anoContraMesDefaults: AnoContraMesProps = anoContraMesSchema.parse({});

const framesDeCarimbo = (
  n: number, ini: number, lento: number, acelera: number, rapido: number,
): number[] => {
  const out: number[] = [];
  let f = ini;
  for (let i = 0; i < Math.max(1, Math.round(n)); i++) {
    out.push(f);
    f += f < acelera ? lento : rapido;
  }
  return out;
};

export const MotionAnoContraMes: React.FC<AnoContraMesProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const margem = p.fase === "margem";
  const pose = { x: p.poseX, y: p.poseY, esc: p.poseEsc };
  const sw = swDaPose(pose);
  const G = "url(#acm-glow)";
  const ip = (r: [number, number], o: [number, number], easing?: (t: number) => number) =>
    interpolate(frame, r, o, easing ? { ...clamp, easing } : clamp);

  if (frame === 0) {
    const erros = verificaPilhasDeTempo();
    if (erros.length) console.warn("[MotionAnoContraMes] pilhasDeTempo:", erros.join(" · "));
  }

  const impA = useImpact(frame, fps, p.impactFrame, { shake: 1.6, pulse: 0.05 });
  const impT = useImpact(frame, fps, p.fTijolo1, { shake: 4, pulse: 0.12 });
  const impM = useImpact(frame, fps, p.fMes, { shake: 3, pulse: 0.05 });

  const L = framesDeCarimbo(p.nCheia, p.fPrimeiraFatia, p.passoLento, p.fAcelera, p.passoRapido);
  const iVoo = L.findIndex((l) => frame < l);
  let nFatias = Math.round(p.nCheia);
  let qFatia = 1;
  if (frame >= p.fResidual0) {

    nFatias = Math.round(p.nCheia) + 1;
    qFatia = ip([p.fResidual0, p.fResidual1], [0, 1], SUCK);
  } else if (iVoo >= 0) {
    nFatias = iVoo + 1;
    const ini = iVoo === 0 ? p.fFatiaEntra : L[iVoo - 1]!;
    qFatia = ip([ini, L[iVoo]!], [0, 1], SUCK);
  }
  const ritmo = interpolate(
    frame,
    [0, p.fPrimeiraFatia, p.fAcelera, p.fAcelera + 6, p.fResidual0, p.fResidual0 + 8],
    [p.ritmoEntrada, p.ritmoBase, p.ritmoBase, p.ritmoAlto, p.ritmoAlto, 0.12],
    clamp,
  );

  const plinto = ip([-3, p.fPlintoF], [0, 1], OUT);
  const chao = ip([-3, p.fChaoF], [0, 1], OUT);
  const tijQ = ip([p.fTijolo0, p.fTijolo1], [0, 1], SUCK);
  const tijDraw = ip([p.fTijolo0, p.fTijolo0 + 8], [0, 1], OUT);
  const dyTij = (1 - tijQ) * -p.quedaTijolo;
  const borraTij = tijQ > 0.22 && tijQ < 0.93;
  const colQ = ip([p.fColchete0, p.fColchete1], [0, 1], SNAP);
  const costura = ip([p.fTijolo1 - 2, p.fTijolo1 + 8], [0, 1], OUT);

  const entra = ip([0, p.fEntraF], [0, 1], SUCK);
  const fCorpo = ip([p.fSaida, p.fSaida + p.fadeOutF], [1, 0]);
  const fCota = ip([p.fSaida + 2, p.fSaida + p.fadeOutF + 1], [1, 0]);
  const vive = Math.max(fCorpo, fCota) * entra;
  const pAno = ip([p.fAno, p.fAno + 10], [0, 1], OUT);
  const acesosAno = Array.from({ length: Math.max(0, Math.round(p.entalhesAno)) }, (_, i) =>
    ip([p.fAno + 2 + i * p.staggerAnoF, p.fAno + 8 + i * p.staggerAnoF], [0, 1], OUT),
  );
  const aMes = ip([p.fMes - 4, p.fMes], [0, 1], OUT);
  const flareMes = frame === p.fMes ? 1 : frame === p.fMes + 1 ? 0.45 : 0;
  const opAno = ip([p.fAno - 6, p.fAno], [0, 1], OUT);
  const dyAno = (1 - ip([p.fAno - 9, p.fAno], [0, 1], SNAP)) * 12;
  const opMes = ip([p.fMes - 6, p.fMes], [0, 1], OUT);
  const dyMes = (1 - ip([p.fMes - 9, p.fMes], [0, 1], SNAP)) * 12;
  const tg = tijoloGeo();
  const dFrenteTijolo =
    `M${tg.frente.x} ${tg.frente.y} L${tg.frente.x + tg.frente.w} ${tg.frente.y} ` +
    `L${tg.frente.x + tg.frente.w} ${tg.frente.y + tg.frente.h} L${tg.frente.x} ${tg.frente.y + tg.frente.h} Z`;
  const ancAno = ancoraRotulo("tijolo");
  const ancMes = ancoraRotulo("torre");

  if (margem && vive <= 0.004) return null;

  const sx = margem ? impM.shakeX : impA.shakeX + impT.shakeX;
  const sy = margem ? impM.shakeY : impA.shakeY + impT.shakeY;

  const rotulo = (t: string, x: number, y: number, op: number) =>
    t === "" || op <= 0.004 ? null : (
      <text
        x={x}
        y={y}
        fontFamily={SANS}
        fontWeight={800}
        fontSize={p.rotuloLocalPx}
        fill={p.corCota}
        textAnchor="middle"
        dominantBaseline="hanging"
        opacity={op}
        style={{
          paintOrder: "stroke",
          stroke: "rgba(7,9,14,0.92)",
          strokeWidth: 9,
          strokeLinejoin: "round",
        }}
      >
        {t}
      </text>
    );

  return (
    <AbsoluteFill style={{ background: p.transparent ? undefined : KIN.bg }}>
      {!margem && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(52% 38% at 50% 97%, ${p.corTijolo}55, transparent 72%)`,
          }}
        />
      )}

      {margem && (
        <ScrimBox
          x={p.scrimX}
          y={p.scrimY}
          w={p.scrimW}
          h={p.scrimH}
          fadeL={p.featherL}
          fadeR={p.featherR}
          fadeT={p.featherT}
          fadeB={p.featherB}
          op={p.scrimOp * vive}
        />
      )}

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <PilhasDefs id="acm" />
        <defs>
          <clipPath id="acm-zona">
            <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
          </clipPath>
          <filter id="acm-mb" x="-60%" y="-180%" width="220%" height="460%">
            <feGaussianBlur stdDeviation="0 7" />
          </filter>
          <filter id="acm-ink" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="0" stdDeviation="2.6" floodColor="#05070B" floodOpacity="0.95" />
          </filter>
        </defs>

        <g
          transform={`translate(${sx.toFixed(2)} ${sy.toFixed(2)})`}
          clipPath={margem ? "url(#acm-zona)" : undefined}
          filter={margem ? "url(#acm-ink)" : undefined}
        >
          <g transform={transf(pose)}>
            {margem ? (
              <g opacity={entra} transform={`scale(${(0.94 + 0.06 * entra).toFixed(4)})`}>
                <g opacity={fCorpo}>
                  <Torre
                    n={p.nCheia}
                    p={1}
                    ritmo={0}
                    plinto={1}
                    cor={p.corFatia}
                    sw={sw}
                  />
                  <g opacity={0.94}>
                    {[tg.topo.d, dFrenteTijolo, tg.lado].map((d, i) => (
                      <path key={i} d={d} fill={KIN.bg} stroke="none" />
                    ))}
                  </g>
                  <Tijolo p={1} costura={1} cor={p.corTijolo} sw={sw} glow={G} />
                </g>

                <g opacity={fCota}>
                  <Regua
                    entalhes={p.entalhesAno}
                    p={pAno}
                    alvo="tijolo"
                    acesos={acesosAno}
                    overshoot={2}
                    cor={p.corCota}
                    sw={sw * 0.75}
                  />
                  <Regua
                    entalhes={p.entalhesMes}
                    p={aMes}
                    alvo="torre"
                    acesos={[aMes]}
                    overshoot={2}
                    cor={p.corCota}
                    sw={sw * 0.75}
                  />
                  {flareMes > 0.01 && (
                    <>
                      <circle
                        cx={SEP}
                        cy={COTA_Y + ENTALHE.h * 0.5}
                        r={ENTALHE.h * 0.9}
                        fill={p.corCota}
                        fillOpacity={0.34 * flareMes}
                      />
                      <line
                        x1={SEP}
                        y1={COTA_Y}
                        x2={SEP}
                        y2={COTA_Y + ENTALHE.h}
                        stroke="#FFFFFF"
                        strokeWidth={sw * 0.9}
                        strokeLinecap="round"
                        opacity={0.9 * flareMes}
                      />
                    </>
                  )}
                  {rotulo(p.rotuloAno, ancAno.x, ancAno.y + dyAno, opAno)}
                  {rotulo(p.rotuloMes, ancMes.x, ancMes.y + dyMes, opMes)}
                </g>
              </g>
            ) : (
              <>
                {chao > 0.004 && (
                  <line
                    x1={-p.chaoMeia * chao}
                    y1={0}
                    x2={p.chaoMeia * chao}
                    y2={0}
                    stroke={p.corCota}
                    strokeWidth={sw * 1.8}
                    strokeLinecap="round"
                    opacity={0.55}
                  />
                )}

                <g transform={`scale(1 ${(1 + impT.pulse).toFixed(4)})`}>
                  <Torre
                    n={nFatias}
                    p={qFatia}
                    ritmo={ritmo}
                    plinto={plinto}
                    cor={p.corFatia}
                    sw={sw}
                    glow={G}
                  />
                </g>

                {tijDraw > 0.001 && (
                  <g
                    transform={`translate(0 ${dyTij.toFixed(2)})`}
                    filter={borraTij ? "url(#acm-mb)" : undefined}
                  >
                    <Tijolo
                      p={tijDraw}
                      costura={costura}
                      cor={p.corTijolo}
                      sw={sw}
                      glow={G}
                    />
                  </g>
                )}

                <Colchete n={p.nCheia} p={colQ} cor={p.corCota} sw={sw * 0.8} glow={G} />
              </>
            )}
          </g>
        </g>
      </svg>

      {!margem && (
        <div
          style={{
            position: "absolute",
            left: p.poseX - SEP * p.poseEsc,
            top: p.poseY - TIJOLO.h * p.poseEsc,
            width: 0,
            height: 0,
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={p.fTijolo1}
            colors={[p.corTijolo, p.corCota]}
            count={12}
            spread={90}
          />
        </div>
      )}

      {!margem && impT.flash > 0.004 && (
        <Flash opacity={impT.flash} color={p.corTijolo} at="39% 84%" />
      )}
      {!margem && impA.flash > 0.004 && (
        <Flash opacity={impA.flash * 0.5} color={p.corFatia} at="61% 92%" />
      )}
    </AbsoluteFill>
  );
};

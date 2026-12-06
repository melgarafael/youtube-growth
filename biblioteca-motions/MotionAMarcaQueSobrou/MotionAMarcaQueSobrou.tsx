import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import {
  ArvoreDefs, arvoreGeo, berco, CONGELADO, Copa, corpo, Sulco, Tronco, verificaArvoreDoRepo,
} from "./arvoreDoRepo";
import { Tr } from "./kitEnxameLoja";

const _violacoes = verificaArvoreDoRepo();
if (_violacoes.length) console.warn("[u8-01] arvoreDoRepo:", _violacoes.join(" · "));

export const aMarcaQueSobrouSchema = z.object({
  durF: z.number().int().default(330),
  transparent: z.boolean().default(true),

  impactFrame: z.number().int().default(12),
  bPatina: z.number().int().default(70),
  bPainel: z.number().int().default(84),
  bPulso: z.number().int().default(113),
  bMao1: z.number().int().default(156),
  bMao2: z.number().int().default(177),
  maoDurF: z.number().int().default(21),
  bMais3: z.number().int().default(219),
  bPlaqueta: z.number().int().default(275),
  plaqDescF: z.number().int().default(21),
  nasceF: z.number().int().default(12),
  varreF: z.number().int().default(8),
  fadeInF: z.number().int().default(6),
  fadeOutF: z.number().int().default(14),
  staggerF: z.number().int().default(4),

  arvX: z.number().default(1450),
  arvBase: z.number().default(607),
  arvW: z.number().default(104),
  arvH: z.number().default(300),
  copaAlcance: z.number().default(132),

  copaN: z.number().int().default(4),
  copaSeed: z.number().int().default(7),
  copaSw: z.number().default(3.4),

  copaAbertura: z.number().default(2.4),

  sulcoG: z.number().default(1.25),

  sulcoUp: z.number().default(33),
  painelT: z.number().default(0.66),
  painelW: z.number().default(72),
  painelH: z.number().default(48),
  painelAnelR: z.number().default(14),
  gravsT: z.array(z.number()).default([0.44, 0.8, 0.9]),

  gravsX: z.array(z.number()).default([-24, 24, -22]),
  gravR: z.number().default(12),
  patina0: z.number().default(0.85),
  patina1: z.number().default(0.55),
  patina2: z.number().default(0.28),

  skidW: z.number().default(96),
  skidH: z.number().default(20),
  skidY: z.number().default(-117),
  skidX0: z.number().default(-52),
  skidX1: z.number().default(52),
  sombraRx: z.number().default(46),
  sombraRy: z.number().default(26),
  prensaW: z.number().default(64),
  prensaH: z.number().default(24),
  prensaY0: z.number().default(-226),
  contatoF: z.number().int().default(10),

  plaqW: z.number().default(120),
  plaqH: z.number().default(34),
  plaqY0: z.number().default(-412),
  plaqY1: z.number().default(-100),
  plaqFioTopo: z.number().default(-424),
  plaqAnelR: z.number().default(12),

  scrimOp: z.number().default(0.88),
  scrimBlur: z.number().default(7),
  scrimGrossura: z.number().default(1.28),
  scrimCopaSw: z.number().default(10),
  scrimCor: z.string().default("#06080C"),

  zonaX: z.number().default(1250),
  zonaY: z.number().default(150),
  zonaW: z.number().default(606),
  zonaH: z.number().default(486),

  balancoG: z.number().default(0.42),

  shakePulso: z.number().default(3),
  shakePlaq: z.number().default(4),
  pulse: z.number().default(0.14),
  flashR: z.number().default(58),
  ricochete: z.number().int().default(12),

  corCorpo: z.string().default(KIN.cyan),
  corMarca: z.string().default(KIN.gold),
  corMao: z.string().default(CONGELADO),
});
export const aMarcaQueSobrouDefaults: z.infer<typeof aMarcaQueSobrouSchema> =
  aMarcaQueSobrouSchema.parse({});

const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const circD = (x: number, y: number, r: number) =>
  `M ${(x - r).toFixed(1)} ${y.toFixed(1)} a ${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0 ` +
  `a ${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0`;

const rectD = (x: number, y: number, w: number, h: number) => {
  const e = x - w / 2, d = x + w / 2, t = y - h / 2, b = y + h / 2;
  return `M ${e.toFixed(1)} ${t.toFixed(1)} L ${d.toFixed(1)} ${t.toFixed(1)} ` +
         `L ${d.toFixed(1)} ${b.toFixed(1)} L ${e.toFixed(1)} ${b.toFixed(1)} Z`;
};

const Gravura: React.FC<{
  x: number; y: number; r: number; cor: string; p?: number; patina?: number; acesa?: number; sw?: number;
}> = ({ x, y, r, cor, p = 1, patina = 0, acesa = 0, sw = 2.6 }) => {
  if (p <= 0.004) return null;
  const rr = r * (0.74 + 0.26 * Math.min(1, p));
  return (
    <g>
      <Tr d={circD(x, y, rr)} cor={cor} sw={sw} op={(0.55 + 0.42 * acesa) * p} halo={3.2} />
      <circle cx={x} cy={y} r={rr * 0.44} fill={cor}
              fillOpacity={0.2 * p * (1 - patina) * (0.45 + 0.55 * acesa)} />
      {patina > 0.004 ? (
        <circle cx={x} cy={y} r={rr * 1.3} fill={KIN.bg} fillOpacity={0.6 * patina * p} />
      ) : null}
    </g>
  );
};

export const MotionAMarcaQueSobrou: React.FC<z.infer<typeof aMarcaQueSobrouSchema>> = ({
  durF, transparent,
  impactFrame, bPatina, bPainel, bPulso, bMao1, bMao2, maoDurF, bMais3, bPlaqueta,
  plaqDescF, nasceF, varreF, fadeInF, fadeOutF, staggerF,
  arvX, arvBase, arvW, arvH, copaAlcance, copaN, copaSeed, copaSw, copaAbertura,
  sulcoG, sulcoUp, painelT, painelW, painelH, painelAnelR, gravsT, gravsX, gravR,
  patina0, patina1, patina2,
  skidW, skidH, skidY, skidX0, skidX1, sombraRx, sombraRy, prensaW, prensaH, prensaY0, contatoF,
  plaqW, plaqH, plaqY0, plaqY1, plaqFioTopo, plaqAnelR,
  scrimOp, scrimBlur, scrimGrossura, scrimCopaSw, scrimCor,
  zonaX, zonaY, zonaW, zonaH, balancoG,
  shakePulso, shakePlaq, pulse, flashR, ricochete,
  corCorpo, corMarca, corMao,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = "u801";

  const impA = useImpact(frame, fps, impactFrame, { shake: 0, pulse: 0.06, flashDur: 5 });
  const impB = useImpact(frame, fps, bPulso, { shake: shakePulso, pulse: 0.1, flashDur: 5 });
  const impC = useImpact(frame, fps, bPlaqueta, { shake: shakePlaq, pulse });
  const shakeX = impB.shakeX + impC.shakeX;
  const shakeY = impB.shakeY + impC.shakeY;

  const entra = ip(frame, [0, fadeInF], [0, 1]);
  const sai = ip(frame, [durF - fadeOutF, durF - 1], [1, 0]);
  const fade = entra * sai;

  const g = arvoreGeo(arvX, arvBase, arvW, arvH);
  const c = corpo(g);
  const nasce = ip(frame, [0, nasceF], [0, 1], SUCK);

  const copaP = ip(frame, [nasceF - 4, nasceF + 7], [0, 1], OUT);

  const sy = -c.passo * 0.45 - sulcoUp;
  const sr = c.W * sulcoG * 0.3;

  const varre = ip(frame, [impactFrame - varreF, impactFrame], [0, 1], OUT);
  const luzX = ip(varre, [0, 1], [-sr * 2.1, sr * 2.1]);

  const patina =
    frame < bPatina ? patina0
    : frame < bPulso ? ip(frame, [bPatina - 8, bPatina], [patina0, patina1], OUT)
    : frame < bMais3 ? ip(frame, [bPulso - 6, bPulso], [patina1, patina2], OUT)
    : ip(frame, [bMais3 - 8, bMais3], [patina2, 0], OUT);

  const respira =
    1 + (frame >= bPatina && frame < bPulso ? 0.02 : 0.012) * Math.sin((frame - bPatina) * 0.26);

  const balanco = balancoG * Math.sin(((frame - nasceF) * Math.PI * 2) / 107);

  const painelY = -c.L * painelT;
  const painelP = ip(frame, [bPainel - 8, bPainel], [0, 1], OUT);
  const painelGlow = ip(frame, [bPainel, bPainel + 12], [1, 0], OUT);

  const pulsoT = ip(frame, [bPulso - 8, bPulso], [0, 1], SUCK);
  const pulsoVivo = frame >= bPulso - 8 && frame <= bPulso + 2;
  const pulsoY = painelY + (sy - painelY) * pulsoT;
  const acesa = ip(frame, [bPulso - 2, bPulso], [0, 1], OUT);

  const m1 = ip(frame, [bMao1, bMao1 + maoDurF], [0, 1]);
  const m1Vivo = frame >= bMao1 && frame < bMao1 + maoDurF;

  const m1Op = ip(m1, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);
  const skidX = skidX0 + (skidX1 - skidX0) * m1;

  const contato = bMao2 + contatoF;
  const m2Vivo = frame >= bMao2 && frame < bMao2 + maoDurF;
  const m2Op = ip(frame, [bMao2, bMao2 + 3, bMao2 + maoDurF - 3, bMao2 + maoDurF], [0, 1, 1, 0]);
  const prensaFim = sy - sr - prensaH / 2 + 5;

  const prensaY = frame < contato
    ? ip(frame, [bMao2, contato], [prensaY0, prensaFim], SUCK)
    : ip(frame, [contato, bMao2 + maoDurF], [prensaFim, prensaY0], OUT);
  const encosta = ip(frame, [contato - 1, contato, contato + 5], [0, 1, 0]);

  const gravP = (i: number) => ip(frame, [bMais3 + i * staggerF, bMais3 + i * staggerF + 8], [0, 1], OUT);

  const plaqDesce = ip(frame, [bPlaqueta - plaqDescF, bPlaqueta], [0, 1], SUCK);
  const plaqViva = frame >= bPlaqueta - plaqDescF;
  const plaqY = plaqY0 + (plaqY1 - plaqY0) * plaqDesce;

  const plaqPreenche = ip(frame, [bPlaqueta - 5, bPlaqueta + 3], [0, 1], SNAP);

  const fioOp = 0.45 * (1 - ip(frame, [bPlaqueta - 8, bPlaqueta], [0, 1], OUT));
  const plaqEsc = 1 + 0.14 * (impC.pulse / Math.max(0.001, pulse));

  const matriz = ip(frame, [bPlaqueta, bPlaqueta + 22], [0, 1], OUT);
  const pulsos = frame >= bPlaqueta && frame < bPlaqueta + 24 ? [matriz] : [];

  const trava = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
  const naZonaX = (x: number) => trava(x, zonaX + flashR + 6, zonaX + zonaW - flashR - 6);
  const naZonaY = (y: number) => trava(y, zonaY + flashR + 6, zonaY + zonaH - flashR - 6);
  const plaqCx = naZonaX(arvX), plaqCy = naZonaY(arvBase + plaqY1);
  const anelCx = naZonaX(arvX), anelCy = naZonaY(arvBase + sy);

  const B =
    `${berco(g)} translate(${shakeX.toFixed(2)} ${shakeY.toFixed(2)}) rotate(${balanco.toFixed(3)})`;

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <ArvoreDefs id={uid} />
          <filter id={`${uid}-sombra`} x="-40%" y="-24%" width="180%" height="148%">
            <feGaussianBlur stdDeviation={scrimBlur} />
          </filter>
          <radialGradient id={`${uid}-fl`}>
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
            <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-fo`}>
            <stop offset="0%" stopColor={corMarca} stopOpacity="0.95" />
            <stop offset="52%" stopColor={corMarca} stopOpacity="0.30" />
            <stop offset="100%" stopColor={corMarca} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-luz`}>
            <stop offset="0%" stopColor={corMarca} stopOpacity="0.85" />
            <stop offset="45%" stopColor={corMarca} stopOpacity="0.24" />
            <stop offset="100%" stopColor={corMarca} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-sb`}>
            <stop offset="0%" stopColor="#04060A" stopOpacity="0.88" />
            <stop offset="58%" stopColor="#04060A" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#04060A" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g filter={`url(#${uid}-sombra)`} opacity={scrimOp * fade}>
          <g transform={B}>
            <g transform={`scale(1 ${Math.max(0.02, nasce).toFixed(3)})`}>
              <Tronco c={c} p={1} grossura={scrimGrossura} silhueta corSilhueta={scrimCor} raiz={false} />
            </g>
            <Copa c={c} p={copaP} alcance={copaAlcance} n={copaN} seed={copaSeed}
                  abertura={copaAbertura} cor={scrimCor} sw={scrimCopaSw} />
            <circle cx={0} cy={sy} r={sr * 1.0} fill={scrimCor} opacity={varre} />
            {m1Vivo && m1Op > 0.01 ? (
              <rect x={skidX - skidW * 0.68} y={skidY - skidH * 1.2}
                    width={skidW * 1.36} height={skidH * 2.4} fill={scrimCor} opacity={m1Op} />
            ) : null}
            {painelP > 0.02 ? (
              <rect x={-painelW * 0.62} y={painelY - painelH * 0.62} width={painelW * 1.24}
                    height={painelH * 1.24} fill={scrimCor} opacity={painelP} />
            ) : null}
            {plaqViva ? (
              <rect x={-plaqW * 0.58} y={plaqY - plaqH * 0.72} width={plaqW * 1.16}
                    height={plaqH * 1.44} fill={scrimCor} />
            ) : null}
            {plaqViva && fioOp > 0.01 ? (
              <rect x={-5} y={plaqFioTopo} width={10}
                    height={Math.max(0, plaqY - plaqH / 2 - plaqFioTopo)} fill={scrimCor} opacity={fioOp} />
            ) : null}
            {m2Vivo && m2Op > 0.01 ? (
              <rect x={-prensaW * 0.6} y={prensaY - prensaH * 0.8} width={prensaW * 1.2}
                    height={prensaH * 1.6} fill={scrimCor} opacity={m2Op} />
            ) : null}
          </g>
        </g>

        <g opacity={fade}>
          <g transform={B}>
            <Tronco c={c} p={nasce} aneis={0} cor={corCorpo} pulsos={pulsos} sulco={0} />
            <Copa c={c} p={copaP} alcance={copaAlcance} n={copaN} seed={copaSeed}
                  abertura={copaAbertura} cor={corCorpo} sw={copaSw} op={0.92} />

            <g transform={`translate(0 ${(-sulcoUp).toFixed(1)}) translate(0 ${sy.toFixed(1)}) scale(${respira.toFixed(4)}) translate(0 ${(-sy).toFixed(1)})`}>
              <Sulco c={c} p={varre} patina={patina} cor={corMarca} grossura={sulcoG}
                     op={0.9 + 0.1 * acesa} />
            </g>

            {varre > 0.01 && varre < 0.999 ? (
              <circle cx={luzX} cy={sy} r={sr * 1.5} fill={`url(#${uid}-luz)`} opacity={0.9} />
            ) : null}

            {painelP > 0.01 ? (
              <g opacity={painelP}>
                <Tr d={rectD(0, painelY, painelW, painelH)} cor={corMarca}
                    sw={2.8} op={0.5 + 0.45 * acesa} halo={3.2} />
                <path d={`M ${(-painelW / 2 + 3).toFixed(1)} ${(painelY - painelH / 2 + 3).toFixed(1)} L ${(painelW / 2 - 3).toFixed(1)} ${(painelY - painelH / 2 + 3).toFixed(1)}`}
                      stroke={corMarca} strokeWidth={1.8} strokeOpacity={0.34 + 0.5 * painelGlow}
                      strokeLinecap="round" fill="none" />
                <Gravura x={0} y={painelY} r={painelAnelR} cor={corMarca}
                         patina={patina * 0.6} acesa={acesa} sw={2.4} />
              </g>
            ) : null}

            {pulsoVivo ? (
              <g opacity={ip(frame, [bPulso - 8, bPulso - 6], [0, 1], OUT)}>
                <line x1={0} y1={pulsoY + 13} x2={0} y2={pulsoY - 13} stroke={corMarca}
                      strokeWidth={11} strokeOpacity={0.2} strokeLinecap="round" />
                <line x1={0} y1={pulsoY + 9} x2={0} y2={pulsoY - 9} stroke={corMarca}
                      strokeWidth={4.4} strokeOpacity={0.95} strokeLinecap="round" />
              </g>
            ) : null}

            {gravsT.map((t, i) => (
              <Gravura key={i} x={gravsX[i] ?? 0} y={-c.L * (t ?? 0)} r={gravR} cor={corMarca}
                       p={gravP(i)} patina={patina} acesa={1} sw={2.4} />
            ))}

            {m1Vivo ? (
              <g opacity={m1Op}>
                <ellipse cx={skidX} cy={sy} rx={sombraRx} ry={sombraRy} fill={`url(#${uid}-sb)`} />
                <Tr d={rectD(skidX, skidY, skidW, skidH)} cor={corMao} sw={3.6} op={1} halo={2.6} fill={0.26} />
                <path d={`M ${(skidX - skidW / 2 + 6).toFixed(1)} ${(skidY + skidH / 2 + 6).toFixed(1)} L ${(skidX + skidW / 2 - 6).toFixed(1)} ${(skidY + skidH / 2 + 6).toFixed(1)}`}
                      stroke={corMao} strokeWidth={1.6} strokeOpacity={0.45} strokeLinecap="round" fill="none" />
              </g>
            ) : null}
            {m2Vivo ? (
              <g opacity={m2Op}>
                <path d={`M 0 ${(prensaY - prensaH / 2 - 46).toFixed(1)} L 0 ${(prensaY - prensaH / 2).toFixed(1)}`}
                      stroke={corMao} strokeWidth={5} strokeOpacity={0.8} strokeLinecap="round" fill="none" />
                <Tr d={rectD(0, prensaY, prensaW, prensaH)} cor={corMao} sw={3.6} op={1} halo={2.8} fill={0.26} />
                <path d={`M ${(-prensaW / 2 + 5).toFixed(1)} ${(prensaY + prensaH / 2 - 4).toFixed(1)} L ${(prensaW / 2 - 5).toFixed(1)} ${(prensaY + prensaH / 2 - 4).toFixed(1)}`}
                      stroke={corMao} strokeWidth={1.8} strokeOpacity={0.5} strokeLinecap="round" fill="none" />
                {encosta > 0.01 ? (
                  <circle cx={0} cy={sy} r={sr * 1.28} fill="none" stroke={corMarca}
                          strokeWidth={3} strokeOpacity={0.5 * encosta} />
                ) : null}
              </g>
            ) : null}
          </g>

          {impB.flash > 0.004 ? (
            <circle cx={anelCx} cy={anelCy} r={flashR} fill={`url(#${uid}-fo)`} opacity={impB.flash * 2} />
          ) : null}
          {impA.flash > 0.004 ? (
            <circle cx={anelCx} cy={anelCy} r={flashR * 0.8} fill={`url(#${uid}-fo)`} opacity={impA.flash * 1.7} />
          ) : null}
        </g>

        {plaqViva ? (
          <g opacity={fade} transform={B}>
            <path d={`M 0 ${plaqFioTopo.toFixed(1)} L 0 ${(plaqY - plaqH / 2).toFixed(1)}`}
                  stroke={corMarca} strokeWidth={1.8} strokeOpacity={fioOp} fill="none" />
            <g transform={`translate(0 ${plaqY.toFixed(1)}) scale(${plaqEsc.toFixed(3)})`}>
              <Tr d={rectD(0, 0, plaqW, plaqH)} cor={corMarca} sw={3}
                  op={0.72 + 0.26 * plaqPreenche} halo={3.4} />
              <rect x={-plaqW / 2} y={-plaqH / 2} width={plaqW} height={plaqH}
                    fill={corMarca} fillOpacity={0.13 * plaqPreenche} />
              <Gravura x={0} y={0} r={plaqAnelR} cor={corMarca} p={plaqPreenche} acesa={1} sw={2.4} />
            </g>
          </g>
        ) : null}

        {impC.flash > 0.004 ? (
          <circle cx={plaqCx} cy={plaqCy} r={flashR} fill={`url(#${uid}-fl)`}
                  opacity={impC.flash * 2.2 * fade} />
        ) : null}
      </svg>

      {frame >= bPlaqueta && frame < bPlaqueta + 26 ? (
        <div style={{
          position: "absolute", left: plaqCx - 64, top: plaqCy - 64,
          width: 128, height: 128, overflow: "hidden", opacity: fade, pointerEvents: "none",
        }}>
          <Ricochet frame={frame} fps={fps} impactFrame={bPlaqueta}
                    colors={[corMarca, corCorpo]} count={ricochete} spread={26} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

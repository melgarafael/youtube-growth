import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ArvoreDefs, berco, Copa, corpo, POSES, Tronco, verificaArvoreDoRepo } from "./arvoreDoRepo";
import { Tr } from "./kitEnxameLoja";

const _violacoes = verificaArvoreDoRepo();
if (_violacoes.length) console.warn("[u8-02] arvoreDoRepo:", _violacoes.join(" · "));

export const etiquetaNovaEmMadeiraParadaSchema = z.object({
  durF: z.number().int().default(136),
  transparent: z.boolean().default(true),

  impactFrame: z.number().int().default(118),
  bEtiqueta: z.number().int().default(12),
  bPulsa: z.number().int().default(50),
  bBusca: z.number().int().default(107),
  nasceF: z.number().int().default(10),
  fadeInF: z.number().int().default(6),
  fadeOutF: z.number().int().default(6),

  deitaDrop: z.number().default(8),
  escCross0: z.number().default(0.84),

  copaAlcance: z.number().default(66),
  copaN: z.number().int().default(4),
  copaSeed: z.number().int().default(7),
  copaAbertura: z.number().default(2.1),
  copaSw: z.number().default(4),

  canalSw: z.number().default(18),
  canalOp: z.number().default(0.82),
  canalParedeX: z.number().default(11),
  canalParedeSw: z.number().default(2.6),
  canalParedeOp: z.number().default(0.85),

  veioXs: z.array(z.number()).default([-33, -22, 22, 33]),
  veioSw: z.number().default(1.8),
  veioOp: z.number().default(0.34),
  canalMargemBase: z.number().default(22),
  canalMargemTopo: z.number().default(40),

  tagCx: z.number().default(312),
  tagCy: z.number().default(252),
  tagW: z.number().default(76),
  tagH: z.number().default(40),
  tagPonta: z.number().default(18),
  tagFuroR: z.number().default(5.5),
  tagSw: z.number().default(3.2),
  tagRicoPx: z.number().default(4),
  tagEntraF: z.number().int().default(7),

  tagRespira: z.number().default(0.016),
  tagRespiraPer: z.number().default(41),

  fileteY: z.number().default(262),
  fileteLen: z.number().default(60),
  fileteCorreF: z.number().int().default(8),
  fileteMorreF: z.number().int().default(9),

  luzP0x: z.number().default(350),
  luzP0y: z.number().default(246),
  luzP1x: z.number().default(392),
  luzP1y: z.number().default(225),
  luzCabecaLen: z.number().default(26),
  luzCabecaSw: z.number().default(7),
  luzGlowR: z.number().default(30),
  vaoTraco: z.number().default(12),
  vaoVao: z.number().default(8),
  vaoSw: z.number().default(5),
  vaoOpTravessia: z.number().default(0.22),

  vaoOpAceso: z.number().default(0.58),

  barX: z.number().default(1054),
  barW: z.number().default(84),
  barY: z.number().default(225),
  barSw: z.number().default(8),
  barHaloSw: z.number().default(20),
  barGlowR: z.number().default(40),

  scrimOp: z.number().default(0.88),
  scrimBlur: z.number().default(6),
  scrimGrossura: z.number().default(1.24),
  scrimCopaSw: z.number().default(10),
  scrimCor: z.string().default("#06080C"),

  zonaX: z.number().default(180),
  zonaY: z.number().default(158),
  zonaW: z.number().default(1060),
  zonaH: z.number().default(140),

  featherY: z.number().default(14),

  shake: z.number().default(3),
  pulse: z.number().default(0.14),
  flashR: z.number().default(54),
  ricochete: z.number().int().default(10),

  corCorpo: z.string().default(KIN.ink),
  corNovo: z.string().default(KIN.green),
  corSeiva: z.string().default(KIN.cyan),
  corMedida: z.string().default(KIN.gold),
});
export const etiquetaNovaEmMadeiraParadaDefaults: z.infer<typeof etiquetaNovaEmMadeiraParadaSchema> =
  etiquetaNovaEmMadeiraParadaSchema.parse({});

const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const naPolilinha = (pts: [number, number][], u: number): [number, number] => {
  const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1]));
  const tot = segs.reduce((a, b) => a + b, 0) || 1;
  let d = Math.max(0, Math.min(1, u)) * tot;
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i]!;
    if (d <= s || i === segs.length - 1) {
      const t = s > 0 ? Math.min(1, d / s) : 1;
      const a = pts[i]!, b = pts[i + 1]!;
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    }
    d -= s;
  }
  return pts[pts.length - 1]!;
};

export const MotionEtiquetaNovaEmMadeiraParada: React.FC<
  z.infer<typeof etiquetaNovaEmMadeiraParadaSchema>
> = ({
  durF, transparent, impactFrame, bEtiqueta, bPulsa, bBusca, nasceF, fadeInF, fadeOutF,
  deitaDrop, escCross0, copaAlcance, copaN, copaSeed, copaAbertura, copaSw,
  canalSw, canalOp, canalParedeX, canalParedeSw, canalParedeOp, veioXs, veioSw, veioOp,
  canalMargemBase, canalMargemTopo,
  tagCx, tagCy, tagW, tagH, tagPonta, tagFuroR, tagSw, tagRicoPx, tagEntraF, tagRespira, tagRespiraPer,
  fileteY, fileteLen, fileteCorreF, fileteMorreF,
  luzP0x, luzP0y, luzP1x, luzP1y, luzCabecaLen, luzCabecaSw, luzGlowR,
  vaoTraco, vaoVao, vaoSw, vaoOpTravessia, vaoOpAceso,
  barX, barW, barY, barSw, barHaloSw, barGlowR,
  scrimOp, scrimBlur, scrimGrossura, scrimCopaSw, scrimCor,
  zonaX, zonaY, zonaW, zonaH, featherY,
  shake, pulse, flashR, ricochete,
  corCorpo, corNovo, corSeiva, corMedida,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = "u802";

  const impTag = useImpact(frame, fps, bEtiqueta, { shake: 0, pulse, flashDur: 4 });
  const imp = useImpact(frame, fps, impactFrame, { shake, pulse, flashDur: 5 });

  const entra = ip(frame, [0, fadeInF], [0, 1]);

  const sai = ip(frame, [durF - fadeOutF, durF - 1], [1, 0], OUT);
  const fade = entra * sai;

  const g = POSES.FAIXA;
  const c = corpo(g, true);
  const deita = ip(frame, [0, nasceF], [0, 1], SUCK);
  const drop = -(1 - deita) * deitaDrop;
  const escCross = escCross0 + (1 - escCross0) * deita;
  const corpoOp = ip(frame, [0, Math.round(nasceF * 0.7)], [0, 1], OUT);
  const B =
    `translate(${imp.shakeX.toFixed(2)} ${imp.shakeY.toFixed(2)})`;
  const BERCO =
    `${berco(g, true)} translate(${drop.toFixed(2)} 0) scale(${escCross.toFixed(3)} 1)`;

  const tagP = ip(frame, [bEtiqueta - tagEntraF, bEtiqueta], [0, 1], SNAP);
  const tagRico = tagRicoPx * (impTag.pulse / Math.max(0.001, pulse));

  const tagBreath =
    1 + tagRespira * Math.sin(((frame - bEtiqueta) * Math.PI * 2) / Math.max(1, tagRespiraPer));
  const tagEsc = (1 + 0.5 * impTag.pulse) * tagBreath;

  const pulsa = ip(frame, [bPulsa - 2, bPulsa, bPulsa + 11], [0, 1, 0]);
  const tagOp = tagP * (frame < bPulsa + 11 ? 1 : 0.86);

  const fileteP = ip(frame, [bPulsa, bPulsa + fileteCorreF], [0, 1], OUT);
  const fileteOp = ip(
    frame,
    [bPulsa, bPulsa + 2, bPulsa + fileteCorreF, bPulsa + fileteCorreF + fileteMorreF],
    [0, 1, 0.9, 0],
  );

  const PTS: [number, number][] = [[luzP0x, luzP0y], [luzP1x, luzP1y], [barX, barY]];
  const busca = ip(frame, [bBusca, impactFrame], [0, 1], SUCK);
  const buscaViva = frame >= bBusca && frame <= impactFrame + 2;
  const luzLen =
    Math.hypot(PTS[1]![0] - PTS[0]![0], PTS[1]![1] - PTS[0]![1]) +
    Math.hypot(PTS[2]![0] - PTS[1]![0], PTS[2]![1] - PTS[1]![1]);
  const cab = naPolilinha(PTS, busca);
  const cauda = naPolilinha(PTS, Math.max(0, busca - luzCabecaLen / Math.max(1, luzLen)));
  const trilhaD =
    `M ${PTS[0]![0]} ${PTS[0]![1]} L ${PTS[1]![0]} ${PTS[1]![1]} L ${PTS[2]![0]} ${PTS[2]![1]}`;
  const trilhaOp = frame < bBusca ? 0
    : ip(frame, [impactFrame - 2, impactFrame + 1], [vaoOpTravessia, vaoOpAceso]);
  const trilhaW = Math.max(1, cab[0] - (zonaX - 40));

  const seiva = ip(frame, [impactFrame - 1, impactFrame + 3], [0, 1], SNAP);
  const seivaResp = 1 + 0.06 * Math.sin((frame - impactFrame) * 0.34);
  const barCx = barX + barW / 2;

  const yBase = -canalMargemBase;
  const yTopo = -(c.L - canalMargemTopo);

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <ArvoreDefs id={uid} />
          <filter id={`${uid}-sombra`} x="-8%" y="-90%" width="116%" height="280%">
            <feGaussianBlur stdDeviation={scrimBlur} />
          </filter>
          <clipPath id={`${uid}-zona`}>
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
          <linearGradient id={`${uid}-mv`} x1={0} y1={zonaY} x2={0} y2={zonaY + zonaH}
                          gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#000000" />
            <stop offset={featherY / zonaH} stopColor="#FFFFFF" />
            <stop offset={1 - featherY / zonaH} stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#000000" />
          </linearGradient>
          <mask id={`${uid}-m`} maskUnits="userSpaceOnUse"
                x={zonaX} y={zonaY} width={zonaW} height={zonaH}>
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} fill={`url(#${uid}-mv)`} />
          </mask>
          <clipPath id={`${uid}-trilha`}>
            <rect x={zonaX - 40} y={0} width={trilhaW} height={1080} />
          </clipPath>
          <radialGradient id={`${uid}-fl`}>
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
            <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-fv`}>
            <stop offset="0%" stopColor={corNovo} stopOpacity="0.9" />
            <stop offset="52%" stopColor={corNovo} stopOpacity="0.26" />
            <stop offset="100%" stopColor={corNovo} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-fc`}>
            <stop offset="0%" stopColor={corSeiva} stopOpacity="0.95" />
            <stop offset="48%" stopColor={corSeiva} stopOpacity="0.3" />
            <stop offset="100%" stopColor={corSeiva} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-fo`}>
            <stop offset="0%" stopColor={corMedida} stopOpacity="0.95" />
            <stop offset="50%" stopColor={corMedida} stopOpacity="0.28" />
            <stop offset="100%" stopColor={corMedida} stopOpacity="0" />
          </radialGradient>
        </defs>

        <g clipPath={`url(#${uid}-zona)`} mask={`url(#${uid}-m)`}>
          <g transform={B}>

            <g filter={`url(#${uid}-sombra)`} opacity={scrimOp * fade * corpoOp}>
              <g transform={BERCO}>
                <Tronco c={c} p={1} aneis={0} grossura={scrimGrossura} silhueta
                        corSilhueta={scrimCor} raiz={false} />
                <Copa c={c} p={1} alcance={copaAlcance} n={copaN} seed={copaSeed}
                      abertura={copaAbertura} cor={scrimCor} sw={scrimCopaSw} />
              </g>
            </g>

            <g opacity={fade * corpoOp}>
              <g transform={BERCO}>
                <Tronco c={c} p={1} aneis={0} cor={corCorpo} pulsos={[]} sulco={0} />
                <Copa c={c} p={1} alcance={copaAlcance} n={copaN} seed={copaSeed}
                      abertura={copaAbertura} cor={corCorpo} sw={copaSw} op={0.92} />

                <line x1={0} y1={yBase} x2={0} y2={yTopo} stroke={KIN.bg}
                      strokeWidth={canalSw} strokeOpacity={canalOp} strokeLinecap="round" />
                {([-1, 1] as const).map((lado) => (
                  <line key={lado} x1={lado * canalParedeX} y1={yBase} x2={lado * canalParedeX}
                        y2={yTopo} stroke={corCorpo} strokeWidth={canalParedeSw}
                        strokeOpacity={canalParedeOp} strokeLinecap="round" />
                ))}

                {veioXs.map((vx, i) => (
                  <path key={`v${i}`}
                        d={`M ${vx} ${(yBase - 6).toFixed(1)} Q ${(vx + (i % 2 ? 3.5 : -3.5)).toFixed(1)} ${((yBase + yTopo) / 2).toFixed(1)} ${vx} ${(yTopo + 8).toFixed(1)}`}
                        fill="none" stroke={corCorpo} strokeWidth={veioSw}
                        strokeOpacity={veioOp} strokeLinecap="round" />
                ))}
              </g>

              {frame >= bBusca ? (
                <g clipPath={`url(#${uid}-trilha)`}>
                  <path d={trilhaD} fill="none" stroke={corMedida} strokeWidth={vaoSw}
                        strokeOpacity={trilhaOp} strokeDasharray={`${vaoTraco} ${vaoVao}`}
                        strokeLinecap="butt" />
                </g>
              ) : null}

              {seiva > 0.01 ? (
                <g transform={`translate(${barCx} ${barY}) scale(${seivaResp.toFixed(3)}) translate(${-barCx} ${-barY})`}>
                  <circle cx={barCx} cy={barY} r={barGlowR * seiva} fill={`url(#${uid}-fc)`}
                          opacity={0.55 * seiva} />
                  <line x1={barX} y1={barY} x2={barX + barW} y2={barY} stroke={corSeiva}
                        strokeWidth={barHaloSw} strokeOpacity={0.2 * seiva} strokeLinecap="round" />
                  <line x1={barX} y1={barY} x2={barX + barW} y2={barY} stroke={corSeiva}
                        strokeWidth={barSw} strokeOpacity={0.97 * seiva} strokeLinecap="round" />
                </g>
              ) : null}

              {buscaViva ? (
                <g opacity={ip(frame, [bBusca, bBusca + 2], [0, 1], OUT)}>
                  <circle cx={cab[0]} cy={cab[1]} r={luzGlowR} fill={`url(#${uid}-fo)`} opacity={0.85} />
                  <line x1={cauda[0]} y1={cauda[1]} x2={cab[0]} y2={cab[1]} stroke={corMedida}
                        strokeWidth={luzCabecaSw * 2.4} strokeOpacity={0.18} strokeLinecap="round" />
                  <line x1={cauda[0]} y1={cauda[1]} x2={cab[0]} y2={cab[1]} stroke={corMedida}
                        strokeWidth={luzCabecaSw} strokeOpacity={0.95} strokeLinecap="round" />
                </g>
              ) : null}

              {fileteOp > 0.01 ? (
                <g opacity={fileteOp}>
                  <line x1={luzP0x} y1={fileteY} x2={luzP0x + fileteLen * fileteP} y2={fileteY}
                        stroke={corNovo} strokeWidth={9} strokeOpacity={0.2} strokeLinecap="round" />
                  <line x1={luzP0x} y1={fileteY} x2={luzP0x + fileteLen * fileteP} y2={fileteY}
                        stroke={corNovo} strokeWidth={4} strokeOpacity={0.95} strokeLinecap="round" />
                </g>
              ) : null}

              {tagP > 0.01 ? (
                <g opacity={tagOp}
                   transform={`translate(${tagCx} ${tagCy + tagRico}) scale(${(tagEsc * (0.62 + 0.38 * tagP)).toFixed(3)}) translate(${-tagCx} ${-tagCy})`}>
                  <line x1={tagCx + tagW * 0.22} y1={tagCy - tagH / 2} x2={tagCx + tagW * 0.22}
                        y2={tagCy - tagH / 2 - 13} stroke={corCorpo} strokeWidth={3}
                        strokeOpacity={0.75} strokeLinecap="round" />
                  <Tr
                    d={
                      `M ${tagCx - tagW / 2} ${tagCy} ` +
                      `L ${tagCx - tagW / 2 + tagPonta} ${tagCy - tagH / 2} ` +
                      `L ${tagCx + tagW / 2} ${tagCy - tagH / 2} ` +
                      `L ${tagCx + tagW / 2} ${tagCy + tagH / 2} ` +
                      `L ${tagCx - tagW / 2 + tagPonta} ${tagCy + tagH / 2} Z`
                    }
                    cor={corNovo} sw={tagSw} op={0.95 + 0.05 * pulsa} halo={3.2}
                    fill={0.2 + 0.16 * pulsa}
                  />
                  <circle cx={tagCx - tagW / 2 + tagPonta + 6} cy={tagCy} r={tagFuroR}
                          fill="none" stroke={corNovo} strokeWidth={2.4} strokeOpacity={0.95} />
                  <line x1={tagCx - tagW / 2 + tagPonta + 4} y1={tagCy - tagH / 2 + 5}
                        x2={tagCx + tagW / 2 - 6} y2={tagCy - tagH / 2 + 5} stroke={corNovo}
                        strokeWidth={2}
                        strokeOpacity={0.4 + 0.45 * pulsa + 0.12 * (tagBreath - 1) / Math.max(1e-6, tagRespira)}
                        strokeLinecap="round" />
                </g>
              ) : null}
            </g>

            {impTag.flash > 0.004 ? (
              <circle cx={tagCx} cy={tagCy} r={flashR * 0.8} fill={`url(#${uid}-fv)`}
                      opacity={impTag.flash * 1.9 * fade} />
            ) : null}
            {imp.flash > 0.004 ? (
              <circle cx={barCx} cy={barY} r={flashR} fill={`url(#${uid}-fl)`}
                      opacity={imp.flash * 2.2 * fade} />
            ) : null}
          </g>
        </g>
      </svg>

      {frame >= impactFrame && frame < impactFrame + 24 ? (
        <div style={{
          position: "absolute", left: barCx - 54, top: barY - 54,
          width: 108, height: 108, overflow: "hidden", opacity: fade, pointerEvents: "none",
        }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
                    colors={[corSeiva, corMedida]} count={ricochete} spread={24} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

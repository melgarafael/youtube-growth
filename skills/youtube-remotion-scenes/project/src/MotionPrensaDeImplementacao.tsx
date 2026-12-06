import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK } from "./fx";
import { baiaRect, Chassi, useFade } from "./kitAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const prensaImplementacaoSchema = z.object({
  durF: z.number().default(198),
  impactFrame: z.number().default(144),
  fPipOperador: z.number().default(26),
  fViraMolde: z.number().default(101),
  fPrensaTraversa: z.number().default(168),
  impressoes: z.number().default(3),
  impressoesX: z.array(z.number()).default([420, 900, 1380]),
  faixaY: z.number().default(800),
  faixaAltura: z.number().default(160),
  bolhas: z.number().default(5),
  bolhaIntervaloF: z.number().default(14),
  encaixesCorpo: z.number().default(4),
  encaixesCheios: z.number().default(4),
  rotulo: z.string().default("empresas"),
  rotuloEntraF: z.number().default(144),
  rotuloPx: z.number().default(48),
  rotuloXY: z.array(z.number()).default([900, 1010]),
  corCorpo: z.string().default(KIN.gold),
  corConversa: z.string().default(KIN.cyan),
  corVenda: z.string().default(KIN.green),
  corMolde: z.string().default(KIN.gold),

  corteSeco: z.boolean().default(false),
});
type Props = z.infer<typeof prensaImplementacaoSchema>;
export const prensaImplementacaoDefaults: Props = prensaImplementacaoSchema.parse({});

const CORPO = { x: 470, y: 170, w: 620, h: 560 };
const CABO = { x: 1090, y: 435, w: 90, h: 30 };
const COLUNA = { x: 1180, y: 170, w: 350, h: 560 };
const UNIDADE = { x: 470, y: 170, w: 1060, h: 560 };
const PAD_MOLDE = 46;
const SLAB = {
  x: UNIDADE.x - PAD_MOLDE, y: UNIDADE.y - PAD_MOLDE,
  w: UNIDADE.w + 2 * PAD_MOLDE, h: UNIDADE.h + 2 * PAD_MOLDE,
};
const CX = UNIDADE.x + UNIDADE.w / 2;
const CY = UNIDADE.y + UNIDADE.h / 2;
const PIP = { x: 300, y: 380, w: 130, h: 130 };
const VIGA = { x: 150, y: 168, w: 1660, h: 58 };
const MONTANTE_W = 58;
const MONTANTE_Y2 = 1000;
const PISTAO_W = 76;
const FAIXA_X1 = 240, FAIXA_X2 = 1720;
const ESCALA = 0.34;
const SLOT_H = 112;

const D_ESCOA = 20;
const D_ENGROSSA = 18;
const D_DESCE = 16;
const D_MINI = 6;

const cxDe = (r: { x: number; w: number }) => r.x + r.w / 2;

export const MotionPrensaDeImplementacao: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fadeAuto = useFade(p.durF, 11);
  const fade = p.corteSeco ? 1 : fadeAuto;

  const push = interpolate(frame, [0, 18], [0.94, 1], { ...clamp, easing: OUT });

  const tEscoa = interpolate(frame, [p.fViraMolde, p.fViraMolde + D_ESCOA], [0, 1], { ...clamp, easing: SUCK });
  const escoaY = -tEscoa * 900;
  const escoaOp = interpolate(tEscoa, [0, 0.55, 1], [1, 0.75, 0], clamp);
  const escoaBlur = interpolate(tEscoa, [0, 0.35, 1], [0, 5, 26], clamp);

  const fEngrossa = p.fViraMolde + D_ESCOA - 6;
  const massa = interpolate(frame, [fEngrossa, fEngrossa + D_ENGROSSA], [0, 1], { ...clamp, easing: OUT });
  const strokeContorno = interpolate(massa, [0, 1], [3, 9], clamp);

  const fViga = p.impactFrame - D_DESCE + 2;
  const pViga = interpolate(frame, [fViga, fViga + 12], [0, 1], { ...clamp, easing: OUT });
  const pMontante = interpolate(frame, [fViga + 6, fViga + 20], [0, 1], { ...clamp, easing: OUT });

  const fDesce = p.impactFrame - D_DESCE;
  const tDesce = interpolate(frame, [fDesce, p.impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const xs = p.impressoesX.slice(0, p.impressoes);
  const xIni = xs[0];
  const xFim = xs[xs.length - 1];
  const tTravessa = interpolate(frame, [p.impactFrame, p.fPrensaTraversa], [0, 1], clamp);
  const tSobe = interpolate(frame, [p.fPrensaTraversa, p.fPrensaTraversa + 12], [0, 1], { ...clamp, easing: OUT });
  const yFaixa = p.faixaY + p.faixaAltura / 2;

  const moldeX = interpolate(tDesce, [0, 1], [CX, xIni], clamp) + (xFim - xIni) * tTravessa;
  const moldeY = interpolate(tDesce, [0, 1], [CY, yFaixa], clamp)
    - 280 * tSobe + (tSobe >= 1 ? Math.sin((frame - p.fPrensaTraversa) * 0.18) * 6 : 0);
  const moldeS = interpolate(tDesce, [0, 1], [1, ESCALA], clamp);

  const golpe = interpolate(frame - p.impactFrame, [0, 2, 8], [0, 14, 0], clamp)
    + interpolate(frame - p.impactFrame, [-3, 0], [-16, 0], clamp);
  const topoMatriz = moldeY + golpe - (SLAB.h / 2 + 74) * moldeS;

  const fImpressao = (i: number) =>
    p.impactFrame + (xFim === xIni ? 0 : ((xs[i] - xIni) / (xFim - xIni)) * (p.fPrensaTraversa - p.impactFrame));

  const amt = interpolate(frame - p.impactFrame, [0, 7], [3.4, 0], clamp);
  const noPico = frame >= p.impactFrame && frame < p.impactFrame + 7;
  const shakeX = noPico ? Math.sin(frame * 3.1) * amt : 0;
  const shakeY = noPico ? Math.cos(frame * 2.7) * amt : 0;
  const flash = interpolate(frame - p.impactFrame, [-1, 0, 2, 9], [0, 0.22, 0.4, 0], clamp);

  const k = Math.floor(frame / p.bolhaIntervaloF);
  const jVenda = Math.floor(p.fPipOperador / p.bolhaIntervaloF);
  const bolhas = Array.from({ length: p.bolhas + 3 }, (_, n) => k - n);

  const pipEntra = spring({ frame: frame - p.fPipOperador, fps, config: { damping: 13, mass: 0.6, stiffness: 190 } });
  const pipAnel = interpolate(frame - p.fPipOperador, [0, 3, 16], [0, 0.9, 0], clamp);

  const rotOp = interpolate(frame - p.rotuloEntraF, [-1, 4], [0, 1], clamp);
  const rotIn = spring({ frame: frame - p.rotuloEntraF, fps, config: { damping: 14, mass: 0.5, stiffness: 200 } });

  const silhueta = `M ${CORPO.x} ${CORPO.y} H ${CORPO.x + CORPO.w} V ${CORPO.y + CORPO.h} H ${CORPO.x} Z
     M ${CABO.x} ${CABO.y} H ${CABO.x + CABO.w} V ${CABO.y + CABO.h} H ${CABO.x} Z
     M ${COLUNA.x} ${COLUNA.y} H ${COLUNA.x + COLUNA.w} V ${COLUNA.y + COLUNA.h} H ${COLUNA.x} Z`;

  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ display: "block" }}>
        <defs>
          <pattern id="pri-hachura" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
            <rect width="26" height="26" fill={p.corMolde} fillOpacity={0.16} />
            <line x1="0" y1="0" x2="0" y2="26" stroke={p.corMolde} strokeWidth="10" strokeOpacity={0.6} />
          </pattern>
          <filter id="pri-escoa" x="-30%" y="-60%" width="160%" height="260%">
            <feGaussianBlur stdDeviation={`0 ${escoaBlur}`} />
          </filter>
          <clipPath id="pri-coluna">
            <rect x={COLUNA.x} y={COLUNA.y} width={COLUNA.w} height={COLUNA.h} rx={10} />
          </clipPath>
          <clipPath id="pri-colunaImpressa">
            <rect x={COLUNA.x + 24} y={COLUNA.y + 24} width={COLUNA.w - 48} height={COLUNA.h - 48} rx={8} />
          </clipPath>
        </defs>

        <g opacity={fade} transform={`translate(${shakeX} ${shakeY})`}>
          <rect x={FAIXA_X1} y={p.faixaY} width={FAIXA_X2 - FAIXA_X1} height={p.faixaAltura} rx={6}
                fill="#202B3A" stroke="#4C5B70" strokeWidth={3} />
          {Array.from({ length: 25 }, (_, i) => {
            const x = FAIXA_X1 + 28 + i * ((FAIXA_X2 - FAIXA_X1 - 56) / 24);
            return <line key={i} x1={x} y1={p.faixaY + 14} x2={x} y2={p.faixaY + p.faixaAltura - 14}
                         stroke="#4C5B70" strokeWidth={2.5} />;
          })}

          {xs.map((x, i) => {
            const f0 = fImpressao(i);
            if (frame < f0) return null;
            const t = interpolate(frame - f0, [0, 5], [0, 1], { ...clamp, easing: SNAP });
            const s = ESCALA * interpolate(t, [0, 0.6, 1], [1.12, 1.02, 1], clamp);
            return (
              <g key={i} transform={`translate(${x} ${yFaixa}) scale(${s}) translate(${-CX} ${-CY})`}
                 opacity={interpolate(frame - f0, [0, 2], [0.55, 1], clamp)}>
                <path d={silhueta} fill={p.corMolde} fillOpacity={0.94} stroke={p.corMolde} strokeWidth={7} />
                {Array.from({ length: p.encaixesCorpo }, (_, b) => {
                  const r = baiaRect(b, { ...CORPO, padX: 46, padY: 46, gap: 34 });
                  return <rect key={b} x={r.x} y={r.y} width={r.w} height={r.h} rx={10}
                               fill={KIN.bg} fillOpacity={0.85} />;
                })}
                <rect x={COLUNA.x + 24} y={COLUNA.y + 24} width={COLUNA.w - 48} height={COLUNA.h - 48} rx={8}
                      fill={KIN.bg} fillOpacity={0.9} />
                <g clipPath="url(#pri-colunaImpressa)">
                  {[0, 1, 2].map((b) => {
                    const nasce = f0 + D_MINI + b * 7;
                    if (frame < nasce) return null;
                    const entra = interpolate(frame, [nasce, nasce + 5], [0, 1], { ...clamp, easing: OUT });
                    const rola = interpolate(frame - f0, [0, 54], [0, 46], clamp);
                    const larg = b === 1 ? 250 : 196;
                    return (
                      <rect key={b}
                            x={b === 1 ? COLUNA.x + COLUNA.w - 46 - larg : COLUNA.x + 46}
                            y={COLUNA.y + COLUNA.h - 40 - (b + 1) * 130 - rola + (1 - entra) * 46}
                            width={larg * entra} height={104} rx={34}
                            fill={p.corConversa} fillOpacity={0.95} opacity={entra} />
                    );
                  })}
                </g>
              </g>
            );
          })}

          {pMontante > 0.002 &&
            [VIGA.x, VIGA.x + VIGA.w - MONTANTE_W].map((mx, i) => (
              <g key={i}>
                <rect x={mx} y={VIGA.y} width={MONTANTE_W}
                      height={(MONTANTE_Y2 - VIGA.y) * pMontante} rx={5}
                      fill="url(#pri-hachura)" stroke={p.corMolde} strokeWidth={5} />
                {pMontante > 0.98 && (
                  <rect x={mx - 26} y={MONTANTE_Y2 - 26} width={MONTANTE_W + 52} height={34} rx={6}
                        fill="url(#pri-hachura)" stroke={p.corMolde} strokeWidth={5} />
                )}
              </g>
            ))}
          {pViga > 0.002 && (
            <g>
              <rect x={VIGA.x} y={VIGA.y} width={VIGA.w * pViga} height={VIGA.h} rx={6}
                    fill="url(#pri-hachura)" stroke={p.corMolde} strokeWidth={5} />
              {Array.from({ length: 18 }, (_, i) => {
                const x = VIGA.x + 40 + i * ((VIGA.w - 80) / 17);
                return x > VIGA.x + VIGA.w * pViga - 12 ? null : (
                  <circle key={i} cx={x} cy={VIGA.y + VIGA.h + 12} r={5} fill={p.corMolde} opacity={0.55} />
                );
              })}
            </g>
          )}
          {massa > 0.5 && topoMatriz > VIGA.y + VIGA.h + 14 && (
            <g>
              <rect x={moldeX - PISTAO_W / 2} y={VIGA.y + VIGA.h - 4} width={PISTAO_W}
                    height={topoMatriz - VIGA.y - VIGA.h + 8} rx={4}
                    fill="url(#pri-hachura)" stroke={p.corMolde} strokeWidth={4} />
              <rect x={moldeX - PISTAO_W / 2 - 18} y={VIGA.y + VIGA.h - 4} width={PISTAO_W + 36} height={34} rx={6}
                    fill="url(#pri-hachura)" stroke={p.corMolde} strokeWidth={4} />
            </g>
          )}

          {massa < 0.999 && (
            <g transform={`translate(${CX} ${CY}) scale(${push}) translate(${-CX} ${-CY})`}>
              <g transform={`translate(0 ${escoaY})`} opacity={escoaOp}
                 filter={escoaBlur > 0.4 ? "url(#pri-escoa)" : undefined}>
                <Chassi {...CORPO} baias={Array.from({ length: p.encaixesCorpo }, (_, i) =>
                          i < p.encaixesCheios ? ("cheia" as const) : ("vazia" as const))}
                        cor="transparent" stroke={0} />
                <rect x={CABO.x + 6} y={CABO.y + 8} width={CABO.w - 12} height={CABO.h - 16} rx={7}
                      fill={p.corConversa} fillOpacity={0.8} />
                <g clipPath="url(#pri-coluna)">
                  {bolhas.map((j) => {
                    const y = COLUNA.y + COLUNA.h - 86 - ((frame - j * p.bolhaIntervaloF) / p.bolhaIntervaloF) * SLOT_H;
                    const esq = j % 2 === 0;
                    const w = esq ? 250 : 200;
                    const venda = j === jVenda && frame >= p.fPipOperador;
                    const cor = venda ? p.corVenda : p.corConversa;
                    const brilho = venda ? interpolate(frame - p.fPipOperador, [0, 4, 20], [0, 1, 0.45], clamp) : 0;
                    return (
                      <rect key={j} x={esq ? COLUNA.x + 22 : COLUNA.x + COLUNA.w - 22 - w} y={y}
                            width={w} height={74} rx={22}
                            fill={cor} fillOpacity={0.18 + brilho * 0.55}
                            stroke={cor} strokeWidth={brilho > 0.05 ? 4 : 2.5} />
                    );
                  })}
                </g>
                <g opacity={interpolate(pipEntra, [0, 1], [0, 1], clamp)}
                   transform={`translate(${cxDe(PIP)} ${PIP.y + PIP.h / 2}) scale(${interpolate(pipEntra, [0, 1], [0.7, 1], clamp)}) translate(${-cxDe(PIP)} ${-(PIP.y + PIP.h / 2)})`}>
                  <line x1={PIP.x + PIP.w} y1={PIP.y + PIP.h / 2} x2={CORPO.x} y2={PIP.y + PIP.h / 2}
                        stroke={p.corCorpo} strokeWidth={2.5} strokeDasharray="10 8" opacity={0.7} />
                  <rect x={PIP.x} y={PIP.y} width={PIP.w} height={PIP.h} rx={26}
                        fill={p.corCorpo} fillOpacity={0.1} stroke={p.corCorpo} strokeWidth={3} />
                  <circle cx={cxDe(PIP)} cy={PIP.y + 46} r={20} fill={p.corCorpo} fillOpacity={0.8} />
                  <path d={`M ${PIP.x + 26} ${PIP.y + PIP.h - 16} a 39 34 0 0 1 78 0`}
                        fill={p.corCorpo} fillOpacity={0.8} />
                  {pipAnel > 0.02 && (
                    <rect x={PIP.x - 12} y={PIP.y - 12} width={PIP.w + 24} height={PIP.h + 24} rx={34}
                          fill="none" stroke={p.corVenda} strokeWidth={4} opacity={pipAnel} />
                  )}
                </g>
              </g>

              <g opacity={1 - massa * 0.55}>
                <Chassi {...CORPO} baias={[]} cor={p.corCorpo} stroke={strokeContorno} />
                <rect x={CABO.x} y={CABO.y} width={CABO.w} height={CABO.h}
                      fill="none" stroke={p.corCorpo} strokeWidth={strokeContorno} />
                <rect x={COLUNA.x} y={COLUNA.y} width={COLUNA.w} height={COLUNA.h} rx={10}
                      fill="none" stroke={p.corCorpo} strokeWidth={strokeContorno} />
              </g>
            </g>
          )}

          {massa > 0.001 && (
            <g opacity={massa}
               transform={`translate(${moldeX} ${moldeY + golpe}) scale(${moldeS}) translate(${-CX} ${-CY})`}>
              <rect x={CX - 100} y={SLAB.y - 74} width={200} height={78} rx={8}
                    fill="url(#pri-hachura)" stroke={p.corMolde} strokeWidth={5} />
              <path
                d={`M ${SLAB.x} ${SLAB.y} H ${SLAB.x + SLAB.w} V ${SLAB.y + SLAB.h} H ${SLAB.x} Z ${silhueta}`}
                fillRule="evenodd" fill="url(#pri-hachura)" stroke={p.corMolde} strokeWidth={5}
              />
              <path d={silhueta} fill="none" stroke={p.corMolde} strokeWidth={6} />
            </g>
          )}

          {rotOp > 0.001 && (
            <text x={p.rotuloXY[0]} y={p.rotuloXY[1] + interpolate(rotIn, [0, 1], [22, 0], clamp)}
                  textAnchor="middle" fontFamily={SANS} fontWeight={600} fontSize={p.rotuloPx}
                  fill={KIN.paper} opacity={rotOp} letterSpacing={1.5}>
              {p.rotulo}
            </text>
          )}
        </g>
      </svg>

      <div style={{ position: "absolute", left: xIni, top: yFaixa, width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                  colors={[p.corMolde, p.corConversa]} count={16} spread={190} />
      </div>
      <Flash opacity={flash * fade} color={p.corMolde} at="22% 81%" />
    </AbsoluteFill>
  );
};

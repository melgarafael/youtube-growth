import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { FlashLocal, parseCaixa, type Caixa } from "./zonaAgenda";
import { Glifo } from "./glifosV2";
import { BolhaMsg } from "./kitEnxameLoja";

export const promptViraRoteiroSchema = z.object({
  durF: z.number(), transparent: z.boolean(), anchor: z.string(), scrim: z.number(),
  fadeInF: z.number(), fadeOutIniF: z.number(), fadeOutF: z.number(), impactFrame: z.number(),
  fFolha: z.number(), fFio: z.number(), fBalao: z.number(), fMira: z.number(),
  fPercorre: z.number(), passoF: z.number(), fEntrega: z.number(),
  nLinhas: z.number(), linhaPreco: z.number(),
  corSistema: z.string(), corIa: z.string(), corOk: z.string(), rotulos: z.array(z.string()),
});
type Props = z.infer<typeof promptViraRoteiroSchema>;

const CAIXA_PADRAO: Caixa = [0, 0, 440, 520];
const FO = { cx: 150, y0: 130, w: 200, h: 260 };
const BAL = { cx: 330, cy: 250, w: 118, h: 44 };
const NUC = { x: 350, y: 400, tam: 60 };

export const MotionPromptViraRoteiro: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [zx, zy, zx1, zy1] = parseCaixa(p.anchor, CAIXA_PADRAO);
  const entrada = interpolate(frame, [0, Math.max(1, p.fadeInF)], [0, 1], clamp);
  const saida = interpolate(frame, [p.fadeOutIniF, p.fadeOutIniF + p.fadeOutF], [1, 0], { ...clamp, easing: OUT });
  const fade = entrada * saida;

  const hairY = (i: number) => FO.y0 + 34 + i * ((FO.h - 62) / (p.nLinhas - 1));
  const hx0 = FO.cx - FO.w / 2 + 22, hx1 = FO.cx + FO.w / 2 - 18;

  const pFolha = interpolate(frame, [p.fFolha - 8, p.fFolha], [0, 1], { ...clamp, easing: SNAP });
  const acende2 = interpolate(frame, [p.fFio, p.fFio + 6], [0, 1], { ...clamp, easing: OUT });
  const pFio = interpolate(frame, [p.fFio, p.fFio + 10], [0, 1], { ...clamp, easing: OUT });

  const tEtiq = interpolate(frame, [p.fBalao, p.impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const velEt = Math.abs(tEtiq - interpolate(frame - 1, [p.fBalao, p.impactFrame], [0, 1], { ...clamp, easing: SUCK }));
  const blur = Math.min(8, velEt * 260);
  const pBalao = interpolate(frame, [p.fBalao, p.fBalao + 8], [0, 1], { ...clamp, easing: SNAP });
  const mira = frame >= p.fMira && frame < p.fMira + 22
    ? (Math.floor((frame - p.fMira) / 5) % 2 === 0 ? 1 : 0.15) : 0;

  const encolhe = interpolate(frame, [p.fPercorre, p.fPercorre + 7], [0, 1], { ...clamp, easing: SUCK });
  const salto = Math.max(0, Math.min(p.nLinhas - 1, (frame - (p.fPercorre + 7)) / p.passoF));
  const idx = Math.floor(salto);
  const fr = salto - idx;
  const pontoX = hx0 - 14;
  const pontoY = hairY(Math.min(p.nLinhas - 1, idx)) + (hairY(Math.min(p.nLinhas - 1, idx + 1)) - hairY(Math.min(p.nLinhas - 1, idx))) * fr;
  const tiques = Array.from({ length: p.nLinhas }, (_, i) => (salto >= i + 0.4 ? Math.min(1, (salto - i) * 3) : 0));

  const entrega = interpolate(frame, [p.fEntrega, p.fEntrega + 21], [0, 1], { ...clamp, easing: SUCK });
  const folhaEsc = 1 - 0.8 * entrega;
  const folhaX = FO.cx + (NUC.x - FO.cx) * entrega;
  const folhaY = (FO.y0 + FO.h / 2) + (NUC.y - (FO.y0 + FO.h / 2)) * entrega;
  const pNuc = interpolate(frame, [p.fEntrega - 6, p.fEntrega + 2], [0, 1], { ...clamp, easing: SNAP });
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, { shake: 2.4, pulse: 0.1 });
  const flashNuc = interpolate(frame, [p.fEntrega + 21, p.fEntrega + 24, p.fEntrega + 32], [0, 0.5, 0], clamp);

  const etDe = { x: hx0 + 10, y: hairY(p.linhaPreco) };
  const etPara = { x: BAL.cx - BAL.w / 2 + 22, y: BAL.cy };
  const etX = etDe.x + (etPara.x - etDe.x) * tEtiq;
  const etY = etDe.y + (etPara.y - etDe.y) * tEtiq;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <ScrimBox x={zx} y={zy} w={zx1 - zx} h={zy1 - zy}
        fadeL={0} fadeR={28} fadeT={0} fadeB={48} op={p.scrim * fade} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} opacity={fade}>
        <defs>
          <filter id="pvr-g" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={3} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="pvr-mb" x="-70%" y="-70%" width="240%" height="240%">
            <feGaussianBlur stdDeviation={`${blur} 0`} />
          </filter>
        </defs>
        <g transform={`translate(${shakeX} ${shakeY})`}>
          {pFio > 0.01 && encolhe < 0.55 && (
            <line x1={hx1} y1={hairY(p.linhaPreco)} x2={hx1 + (BAL.cx - BAL.w / 2 - hx1) * pFio}
              y2={hairY(p.linhaPreco) + (BAL.cy - hairY(p.linhaPreco)) * pFio}
              stroke={p.corIa} strokeWidth={2.6} strokeLinecap="round" filter="url(#pvr-g)" />
          )}

          {pFolha > 0.01 && entrega < 0.995 && (
            <g transform={`translate(${folhaX} ${folhaY}) scale(${(0.6 + 0.4 * Math.min(pFolha, 1.35)) * folhaEsc}) translate(${-FO.cx} ${-(FO.y0 + FO.h / 2)})`}
              opacity={Math.min(1, pFolha * 1.6) * (1 - entrega * 0.5)}>
              <rect x={FO.cx - FO.w / 2} y={FO.y0} width={FO.w} height={FO.h} rx={10}
                fill={KIN.bg} fillOpacity={0.8} stroke={p.corSistema} strokeWidth={2.8} />
              {Array.from({ length: p.nLinhas }, (_, i) => {
                const forte = i === p.linhaPreco ? acende2 : 0;
                return (
                  <g key={i}>
                    <line x1={hx0} y1={hairY(i)} x2={hx1 - (i === p.nLinhas - 1 ? 44 : 0)} y2={hairY(i)}
                      stroke={p.corSistema} strokeWidth={i === p.linhaPreco ? 3 + 2 * forte : 2.4}
                      strokeOpacity={0.42 + 0.58 * forte} strokeLinecap="round" />
                    {tiques[i]! > 0.02 && (
                      <path d={`M ${hx1 - 2} ${hairY(i) - 2} l 5 6 l 10 -13`} fill="none"
                        stroke={p.corSistema} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round"
                        opacity={tiques[i]!} filter="url(#pvr-g)" />
                    )}
                  </g>
                );
              })}
              {tEtiq < 0.04 && (
                <Glifo nome="etiquetapreco" cor={p.corSistema} tam={28} x={hx0 + 10} y={hairY(p.linhaPreco)} peso={2} />
              )}
            </g>
          )}

          {pBalao > 0.02 && encolhe < 0.98 && (
            <g transform={`translate(${BAL.cx} ${BAL.cy}) scale(${(0.6 + 0.4 * Math.min(pBalao, 1.35)) * (1 - 0.9 * encolhe) * (1 + pulse)}) translate(${-BAL.cx} ${-BAL.cy})`}
              opacity={Math.min(1, pBalao * 1.6)}>
              <BolhaMsg cx={BAL.cx} cy={BAL.cy} w={BAL.w} h={BAL.h} cor={p.corOk} sw={2.6} op={1} fillOp={0.16} />
              {tEtiq > 0.96 && (
                <Glifo nome="etiquetapreco" cor={p.corOk} tam={26} x={BAL.cx - BAL.w / 2 + 22} y={BAL.cy} peso={2.2} filtro="url(#pvr-g)" />
              )}
              {[0, 1].map((k) => (
                <line key={k} x1={BAL.cx - BAL.w / 2 + 42} y1={BAL.cy - 6 + k * 12}
                  x2={BAL.cx + BAL.w / 2 - 16 - k * 22} y2={BAL.cy - 6 + k * 12}
                  stroke={p.corOk} strokeWidth={3} strokeOpacity={0.6} strokeLinecap="round" />
              ))}
            </g>
          )}
          {tEtiq > 0.02 && tEtiq < 0.96 && (
            <g filter={blur > 0.6 ? "url(#pvr-mb)" : undefined}>
              <Glifo nome="etiquetapreco" cor={p.corSistema} tam={28} x={etX} y={etY} peso={2.2} filtro="url(#pvr-g)" />
            </g>
          )}
          {mira > 0.05 && (
            <Glifo nome="mira" cor={p.corIa} tam={48} x={BAL.cx} y={BAL.cy} peso={2} opacidade={mira} filtro="url(#pvr-g)" />
          )}
          {encolhe > 0.5 && entrega < 0.2 && (
            <circle cx={pontoX} cy={pontoY} r={10} fill={p.corIa} filter="url(#pvr-g)" />
          )}

          {pNuc > 0.02 && (
            <g transform={`translate(${NUC.x} ${NUC.y}) scale(${(0.6 + 0.4 * Math.min(pNuc, 1.35)) * (1 + 0.14 * flashNuc * 2)})`}
              opacity={Math.min(1, pNuc * 1.6)}>
              <circle r={NUC.tam * 0.7} fill={p.corIa} opacity={0.1 + 0.2 * flashNuc} />
              <circle r={NUC.tam * 0.62} fill="none" stroke={p.corIa} strokeWidth={2.4} strokeOpacity={0.75} />
              <Glifo nome="nucleo" cor={p.corIa} tam={NUC.tam} peso={2} filtro="url(#pvr-g)" />
            </g>
          )}
        </g>
      </svg>
      <div style={{ position: "absolute", left: BAL.cx, top: BAL.cy, width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame} colors={[p.corSistema, p.corOk]} count={7} spread={40} />
      </div>
      <FlashLocal x={BAL.cx} y={BAL.cy} r={110} opacity={flash * 0.5 * fade} color={p.corSistema} />
      <FlashLocal x={NUC.x} y={NUC.y} r={120} opacity={flashNuc * 0.5 * fade} color={p.corIa} />
    </AbsoluteFill>
  );
};

export const promptViraRoteiroDefaults: Props = {
  durF: 270, transparent: true, anchor: "0,0,440,520", scrim: 0.72,
  fadeInF: 6, fadeOutIniF: 261, fadeOutF: 9, impactFrame: 56,
  fFolha: 12, fFio: 35, fBalao: 47, fMira: 76,
  fPercorre: 170, passoF: 5, fEntrega: 229,
  nLinhas: 6, linhaPreco: 1,
  corSistema: KIN.gold, corIa: KIN.cyan, corOk: KIN.green, rotulos: [],
};

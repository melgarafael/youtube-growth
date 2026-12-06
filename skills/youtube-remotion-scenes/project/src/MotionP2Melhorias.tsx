import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Prateleira } from "./faixaEPrateleira";
import { CASO, Silhueta } from "./trioAgentesLoja";

const BOX = { w: 240, h: 456 };
const SLOT = { x: 20, w: 176, h: 126 };
const SLOT_Y = [20, 165, 310];
const SHELF = { x0: 14, x1: 226, perna: 10 };
const shelfY = (i: number) => SLOT_Y[i] + SLOT.h + 6;

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], easing?: (n: number) => number) =>
  interpolate(f, a, b, easing ? { ...clamp, easing } : clamp);

const PIV = { x: 88, y: 44 };
const BRACO = 54;

const Balanca: React.FC<{
  nasce: number; tilt: number; peso1: number; peso2: number; treme: number; bate: number;
  sw: number; cli: string; ag: string; falha: string; filtro: string;
}> = ({ nasce, tilt, peso1, peso2, treme, bate, sw, cli, ag, falha, filtro }) => {
  if (nasce <= 0.004) return null;
  const s = interpolate(nasce, [0, 0.55, 1], [0.6, 1.08, 1], { ...clamp, easing: SNAP });
  const th = (-tilt * 20 * Math.PI) / 180;
  const Lx = PIV.x - BRACO * Math.cos(th);
  const Ly = PIV.y - BRACO * Math.sin(th);
  const Rx = PIV.x + BRACO * Math.cos(th);
  const Ry = PIV.y + BRACO * Math.sin(th);
  const pesoY = (p: number) => -34 * (1 - p);
  return (
    <g opacity={c01(nasce * 1.6)} transform={`translate(${PIV.x} ${PIV.y}) scale(${s}) translate(${-PIV.x} ${-PIV.y})`}>
      <line x1={PIV.x} y1={PIV.y} x2={PIV.x} y2={106} stroke={ag} strokeWidth={sw} strokeOpacity={0.8} />
      <path d={`M ${PIV.x - 17} 118 L ${PIV.x} 106 L ${PIV.x + 17} 118 Z`}
        fill={ag} fillOpacity={0.1} stroke={ag} strokeWidth={sw} strokeOpacity={0.8} strokeLinejoin="round" />
      <line x1={PIV.x - 76} y1={95} x2={PIV.x - 24} y2={95}
        stroke={bate > 0.02 ? falha : ag} strokeWidth={sw + 1.6 * bate}
        strokeOpacity={0.32 + 0.68 * bate} strokeLinecap="round"
        filter={bate > 0.2 ? filtro : undefined} />
      <g transform={`translate(${treme} 0)`}>
        <line x1={Lx} y1={Ly} x2={Rx} y2={Ry} stroke={ag} strokeWidth={sw + 1}
          strokeLinecap="round" filter={filtro} />
        <circle cx={PIV.x} cy={PIV.y} r={5} fill={ag} fillOpacity={0.85} />
        <g>
          <line x1={Lx - 20} y1={Ly} x2={Lx - 16} y2={Ly + 15} stroke={cli} strokeWidth={2} strokeOpacity={0.7} />
          <line x1={Lx + 20} y1={Ly} x2={Lx + 16} y2={Ly + 15} stroke={cli} strokeWidth={2} strokeOpacity={0.7} />
          <path d={`M ${Lx - 24} ${Ly + 15} L ${Lx + 24} ${Ly + 15} L ${Lx + 17} ${Ly + 27} L ${Lx - 17} ${Ly + 27} Z`}
            fill={cli} fillOpacity={0.14} stroke={cli} strokeWidth={sw} strokeLinejoin="round" filter={filtro} />
          {peso1 > 0.01 ? (
            <circle cx={Lx - 9} cy={Ly + 8 + pesoY(peso1)} r={7.5} fill={cli} fillOpacity={0.5}
              stroke={cli} strokeWidth={2.2} />
          ) : null}
          {peso2 > 0.01 ? (
            <circle cx={Lx + 9} cy={Ly + 6 + pesoY(peso2)} r={7.5} fill={cli} fillOpacity={0.5}
              stroke={cli} strokeWidth={2.2} />
          ) : null}
        </g>
        <g>
          <line x1={Rx - 14} y1={Ry} x2={Rx - 11} y2={Ry + 13} stroke={ag} strokeWidth={2} strokeOpacity={0.55} />
          <line x1={Rx + 14} y1={Ry} x2={Rx + 11} y2={Ry + 13} stroke={ag} strokeWidth={2} strokeOpacity={0.55} />
          <circle cx={Rx} cy={Ry + 24} r={13} fill="none" stroke={ag} strokeWidth={sw}
            strokeOpacity={0.5 + 0.35 * bate} strokeDasharray="5 6" />
        </g>
      </g>
    </g>
  );
};

const MAQ = { x: 6, y: 30, w: 38, h: 56, r: 8 };
const TRILHO = { x0: 48, y: 70, x1: 126 };
const BLOCO = { w: 32, h: 26 };
const CLI_NO = { x: 142, y: 70, r: 9 };
const SIL = { x: 186, y: 30, w: 30, h: 40 };

const BlocoFrio: React.FC<{
  nasce: number; anda: number; recuo: number; frio: number; lacre: number; dobra: number;
  alcance: number; acesa: number; fioVivo: number; respira: number; fase: number;
  sw: number; cli: string; ag: string; ok: string; frioCor: string; lacreCor: string; filtro: string;
}> = ({ nasce, anda, recuo, frio, lacre, dobra, alcance, acesa, fioVivo, respira, fase,
  sw, cli, ag, ok, frioCor, lacreCor, filtro }) => {
  const bx = TRILHO.x0 + 10 + (116 - TRILHO.x0 - 10) * anda - recuo;
  const corBloco = dobra > 0.5 ? ok : frio > 0.5 ? frioCor : cli;
  const r = dobra * 13;
  const esc = interpolate(nasce, [0, 0.55, 1], [0.5, 1.1, 1], { ...clamp, easing: SNAP });
  const hw = (BLOCO.w / 2) * (1 - 0.28 * dobra);
  const hh = (BLOCO.h / 2) * (1 + 0.12 * dobra) * (1 + 0.04 * respira);

  const ax0 = bx + hw;
  const ay0 = TRILHO.y;
  const ax1 = SIL.x - SIL.w / 2 - 3;
  const ay1 = SIL.y + 6;
  const braco = `M ${ax0} ${ay0} Q ${(ax0 + ax1) / 2 + 6} ${ay0 - 6} ${ax0 + (ax1 - ax0) * alcance} ${ay0 + (ay1 - ay0) * alcance}`;
  return (
    <g>
      <rect x={MAQ.x} y={MAQ.y} width={MAQ.w} height={MAQ.h} rx={MAQ.r}
        fill={ag} fillOpacity={0.07} stroke={ag} strokeWidth={sw} strokeOpacity={0.75} filter={filtro} />
      <circle cx={MAQ.x + MAQ.w / 2} cy={MAQ.y + MAQ.h / 2} r={7} fill="none" stroke={ag}
        strokeWidth={2.2} strokeOpacity={0.55} />
      <line x1={TRILHO.x0} y1={TRILHO.y} x2={TRILHO.x1} y2={TRILHO.y}
        stroke={ag} strokeWidth={2} strokeOpacity={0.25} strokeDasharray="4 5" />
      <circle cx={CLI_NO.x} cy={CLI_NO.y} r={CLI_NO.r} fill={cli} fillOpacity={0.04 + 0.2 * fioVivo}
        stroke={fioVivo > 0.4 ? cli : frioCor} strokeWidth={sw} strokeOpacity={0.12 + 0.72 * fioVivo} />
      <line x1={CLI_NO.x + CLI_NO.r + 3} y1={CLI_NO.y} x2={172} y2={CLI_NO.y}
        stroke={fioVivo > 0.4 ? cli : frioCor} strokeWidth={2.4} strokeOpacity={0.1 + 0.65 * fioVivo}
        strokeLinecap="round" />
      {fioVivo > 0.35
        ? [0, 1].map((j) => {
            const t = (((respira * 0 + j) * 0.5 + 0.5) % 1);
            return (
              <circle key={`fp${j}`} cx={CLI_NO.x + CLI_NO.r + 3 + (172 - CLI_NO.x - CLI_NO.r - 3) * t}
                cy={CLI_NO.y} r={2.6} fill={cli} opacity={0.5 * fioVivo} />
            );
          })
        : null}
      <Silhueta x={SIL.x} y={SIL.y} w={SIL.w} h={SIL.h} p={0.45 + 0.55 * acesa}
        cor={acesa > 0.4 ? ok : ag} aceso={acesa} filtro={acesa > 0.3 ? filtro : undefined} />
      {alcance > 0.02 ? (
        <path d={braco} fill="none" stroke={ok} strokeWidth={sw + 0.6}
          strokeOpacity={0.9} strokeLinecap="round" filter={filtro} />
      ) : null}
      {nasce > 0.004 ? (
        <g opacity={c01(nasce * 1.6)} transform={`translate(${bx} ${TRILHO.y}) scale(${esc})`}>
          <rect x={-hw} y={-hh} width={hw * 2} height={hh * 2} rx={r}
            fill={corBloco} fillOpacity={0.12 + 0.1 * dobra}
            stroke={corBloco} strokeWidth={sw + 0.8 * dobra} strokeOpacity={0.55 + 0.45 * (1 - frio) + 0.4 * dobra}
            filter={dobra > 0.2 ? filtro : undefined} />
          {[-5, 2].map((dy, i) => (
            <line key={i} x1={-hw + 7} y1={dy} x2={hw - 7 - i * 5} y2={dy}
              stroke={corBloco} strokeWidth={2} strokeOpacity={(0.2 + 0.35 * (1 - frio)) * (1 - dobra)} />
          ))}
          {lacre > 0.01 ? (
            <g opacity={c01(lacre * 1.4) * (1 - dobra)}>
              <rect x={-hw - 3} y={-3.5} width={hw * 2 + 6} height={7} rx={2}
                fill={lacreCor} fillOpacity={0.6} stroke={lacreCor} strokeWidth={1.8} />
            </g>
          ) : null}
        </g>
      ) : null}
    </g>
  );
};

const AGT = { x: 32, y: 78, w: 36, h: 44, r: 8 };
const CARD = { x: 130, y: 84, w: 92 };
const CARD_H = (CARD.w * CASO.h) / CASO.w;
const PRAT_H = { x0: 96, x1: 172, y: 22 };

const CasoQueNaoNasce: React.FC<{
  nasce: number; sag: number; caso: number; prat: number; rompe: number; pulsaFalha: number;
  sw: number; cli: string; ag: string; falha: string; filtro: string;
}> = ({ nasce, sag, caso, prat, rompe, pulsaFalha, sw, cli, ag, falha, filtro }) => {
  if (nasce <= 0.004) return null;
  const s = interpolate(nasce, [0, 0.55, 1], [0.6, 1.08, 1], { ...clamp, easing: SNAP });
  const fx0 = AGT.x + AGT.w / 2 - 2;
  const fx1 = 70;
  const meio = (fx0 + fx1) / 2;
  const yBase = AGT.y;
  const sagY = yBase + 26 * sag;
  return (
    <g opacity={c01(nasce * 1.6)} transform={`translate(${AGT.x} ${AGT.y}) scale(${s}) translate(${-AGT.x} ${-AGT.y})`}>
      {prat > 0.01 ? (
        <g opacity={c01(prat * 1.5)}>
          <Prateleira x0={PRAT_H.x0} x1={PRAT_H.x1} y={PRAT_H.y} cor={ag}
            op={0.35 + 0.5 * prat} sw={sw} perna={9} />
        </g>
      ) : null}
      <rect x={AGT.x - AGT.w / 2} y={AGT.y - AGT.h / 2} width={AGT.w} height={AGT.h} rx={AGT.r}
        fill={ag} fillOpacity={0.07} stroke={ag} strokeWidth={sw} strokeOpacity={0.78} filter={filtro} />
      <circle cx={AGT.x} cy={AGT.y} r={6.5} fill="none" stroke={ag} strokeWidth={2.2} strokeOpacity={0.5} />
      {rompe < 0.02 ? (
        <path d={`M ${fx0} ${yBase} Q ${meio} ${sagY} ${fx1} ${yBase + 18 * sag}`}
          fill="none" stroke={cli} strokeWidth={sw} strokeOpacity={0.85} strokeLinecap="round" filter={filtro} />
      ) : (
        <>
          <path d={`M ${fx0} ${yBase} Q ${fx0 + (meio - fx0) * 0.5} ${sagY - 2} ${meio - 3 - 5 * rompe} ${sagY + 4 * rompe}`}
            fill="none" stroke={cli} strokeWidth={sw} strokeOpacity={0.9} strokeLinecap="round" filter={filtro} />
          <path d={`M ${fx1} ${yBase + 18 * sag} Q ${meio + (fx1 - meio) * 0.5} ${sagY - 2} ${meio + 3 + 5 * rompe} ${sagY + 4 * rompe}`}
            fill="none" stroke={cli} strokeWidth={sw} strokeOpacity={0.9} strokeLinecap="round" filter={filtro} />
        </>
      )}
      {caso > 0.01 ? (
        <g>
          <rect x={CARD.x - CARD.w / 2} y={CARD.y - CARD_H / 2} width={CARD.w} height={CARD_H} rx={9}
            fill="none" stroke={falha} strokeWidth={sw - 0.4}
            strokeOpacity={(0.32 + 0.5 * pulsaFalha) * c01(caso * 2)} strokeDasharray="6 6" />
          <g clipPath="url(#p2mel-caso-meio)">
            <rect x={CARD.x - CARD.w / 2} y={CARD.y - CARD_H / 2} width={CARD.w} height={CARD_H} rx={9}
              fill={falha} fillOpacity={0.07} stroke={falha} strokeWidth={sw}
              strokeOpacity={0.85} filter={filtro} />
            {[-7, 2].map((dy, i) => (
              <line key={i} x1={CARD.x - CARD.w / 2 + 11} y1={CARD.y + dy}
                x2={CARD.x + CARD.w / 2 - 14 - i * 12} y2={CARD.y + dy}
                stroke={falha} strokeWidth={2} strokeOpacity={0.6} />
            ))}
          </g>
        </g>
      ) : null}
    </g>
  );
};

export const p2MelhoriasSchema = z.object({
  durF: z.number().int().default(180),
  transparent: z.boolean().default(true),
  impactFrame: z.number().int().default(145),

  item: z.number().int().default(1),

  chapaX: z.number().default(1648),
  chapaY: z.number().default(32),
  chapaW: z.number().default(240),
  chapaH: z.number().default(456),
  chapaR: z.number().default(14),

  chapaOp: z.number().default(0.96),
  aberturaF: z.number().int().default(6),
  fFecha: z.number().int().default(165),
  fechaF: z.number().int().default(14),

  desenhaEstante: z.boolean().default(true),
  estanteF: z.number().int().default(11),

  fAcende: z.number().int().default(12),

  fBalanca: z.number().int().default(32),
  fPende: z.number().int().default(67),
  fPeso2: z.number().int().default(120),

  fBloco: z.number().int().default(38),
  fBate: z.number().int().default(107),
  fEsfria: z.number().int().default(154),
  fLacre: z.number().int().default(212),
  fDobra: z.number().int().default(309),
  fPulsoPar: z.number().int().default(415),

  fAgente: z.number().int().default(12),
  fPeso: z.number().int().default(37),
  fCasoTenta: z.number().int().default(77),
  fPrateleira: z.number().int().default(91),

  fFinal: z.number().int().default(-1),

  shake: z.number().default(3.4),
  pulse: z.number().default(0.1),
  flashDurF: z.number().int().default(7),
  flashOp: z.number().default(0.85),
  corFlash: z.string().default(KIN.red),
  ricochetN: z.number().int().default(12),
  ricochetSpread: z.number().default(64),

  sw: z.number().default(3.2),
  corAgente: z.string().default(KIN.gold),
  corCliente: z.string().default(KIN.cyan),
  corOk: z.string().default(KIN.green),
  corFalha: z.string().default(KIN.red),
  corFrio: z.string().default(KIN.ink),
});

export const p2MelhoriasDefaults = p2MelhoriasSchema.parse({});

export const MotionP2Melhorias: React.FC<z.infer<typeof p2MelhoriasSchema>> = ({
  durF, transparent, impactFrame, item,
  chapaX, chapaY, chapaW, chapaH, chapaR, chapaOp, aberturaF, fFecha, fechaF,
  desenhaEstante, estanteF, fAcende,
  fBalanca, fPende, fPeso2,
  fBloco, fBate, fEsfria, fLacre, fDobra, fPulsoPar,
  fAgente, fPeso, fCasoTenta, fPrateleira, fFinal,
  shake, pulse, flashDurF, flashOp, corFlash, ricochetN, ricochetSpread,
  sw, corAgente, corCliente, corOk, corFalha, corFrio,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake, pulse, flashDur: flashDurF });
  const ativo = Math.min(3, Math.max(1, item)) - 1;

  const s = Math.min(chapaW / BOX.w, chapaH / BOX.h);
  const tx = chapaX + (chapaW - BOX.w * s) / 2;
  const ty = chapaY + (chapaH - BOX.h * s) / 2;
  const paraQuadro = (lx: number, ly: number) => ({ x: tx + lx * s, y: ty + ly * s });

  const foco = paraQuadro(SLOT.x + SLOT.w / 2, SLOT_Y[ativo] + SLOT.h / 2);
  const abre = c01(ip(frame, [0, aberturaF], [0, 1], SUCK));
  const fecha = c01(ip(frame, [fFecha, Math.min(fFecha + fechaF, durF - 1)], [1, 0], SUCK));
  const k = frame < fFecha ? abre : fecha;
  const clipW = chapaW * k;
  const clipH = chapaH * k;
  const clipX = foco.x - (foco.x - chapaX) * k;
  const clipY = foco.y - (foco.y - chapaY) * k;

  const revela = desenhaEstante ? c01(ip(frame, [0, estanteF], [0, 1], OUT)) : 1;
  const acende = c01(ip(frame, [fAcende, fAcende + 8], [0, 1], OUT));

  const final = fFinal >= 0
    ? c01(spring({ frame: frame - fFinal, fps, config: { damping: 12, mass: 0.6, stiffness: 180 } }))
    : 0;
  const pulsoEstante = fFinal >= 0 ? ip(frame, [fFinal - 4, fFinal + 3, fFinal + 16], [0, 1, 0.25]) : 0;

  const b1Nasce = ativo === 0 ? c01(ip(frame, [fBalanca, fBalanca + 10], [0, 1], OUT)) : 1;
  const b1Tilt = ativo === 0 ? c01(ip(frame, [fPende, fPende + 22], [0, 1], SUCK)) : 1;
  const b1P1 = ativo === 0 ? c01(ip(frame, [fPende - 8, fPende + 4], [0, 1], OUT)) : 1;
  const b1P2 = ativo === 0 ? c01(ip(frame, [fPeso2, fPeso2 + 10], [0, 1], OUT)) : 1;
  const b1Bate = ativo === 0 ? ip(frame, [impactFrame - 3, impactFrame, impactFrame + 12], [0, 1, 0.18]) : 0;
  const b1Treme = ativo === 0 && frame >= impactFrame && frame < impactFrame + 12
    ? Math.sin((frame - impactFrame) * 2.3) * ip(frame, [impactFrame, impactFrame + 12], [3.4, 0]) : 0;

  const ativa2 = ativo === 1;
  const b2Nasce = ativa2 ? c01(ip(frame, [fBloco, fBloco + 8], [0, 1], OUT)) : ativo > 1 ? 1 : 0;
  const b2Anda = ativa2 ? c01(ip(frame, [fBloco + 4, fBate], [0, 1], SUCK)) : 1;
  const b2Recuo = ativa2
    ? ip(frame, [fBate, fBate + 3, fBate + 9, fBate + 16], [0, 15, 4, 0], OUT)
    : 0;
  const b2Frio = ativa2 ? c01(ip(frame, [fEsfria, fEsfria + 12], [0, 1], OUT)) : 0;
  const b2Lacre = ativa2 ? c01(ip(frame, [fLacre, fLacre + 8], [0, 1], OUT)) : 0;
  const b2Dobra = ativa2 ? c01(ip(frame, [fDobra, fDobra + 18], [0, 1], SNAP)) : ativo > 1 ? 1 : 0;
  const b2Alcance = ativa2
    ? c01(ip(frame, [impactFrame - 16, impactFrame], [0, 1], SUCK))
    : ativo > 1 ? 1 : 0;
  const b2Acesa = ativa2
    ? c01(ip(frame, [impactFrame - 5, impactFrame], [0, 1], OUT))
    : ativo > 1 ? 1 : 0;
  const b2FioVivo = ativa2 ? 1 - c01(ip(frame, [fBate, fLacre + 6], [0, 1], OUT)) : 0;
  const b2Respira = ativa2 ? Math.sin(frame * 0.18) : 0;
  const b2Pulso = ativa2 ? ip(frame, [fPulsoPar - 4, fPulsoPar + 2, fPulsoPar + 14], [0, 1, 0]) : 0;

  const ativa3 = ativo === 2;
  const b3Nasce = ativa3 ? c01(ip(frame, [fAgente, fAgente + 10], [0, 1], OUT)) : 0;
  const b3Sag = ativa3 ? c01(ip(frame, [fPeso, fPeso + 26], [0, 1], SUCK)) : 0;
  const b3Caso = ativa3 ? c01(ip(frame, [fCasoTenta, fCasoTenta + 14], [0, 1], OUT)) : 0;
  const b3Prat = ativa3 ? c01(ip(frame, [fPrateleira, fPrateleira + 10], [0, 1], OUT)) : 0;
  const b3Rompe = ativa3 ? c01(ip(frame, [impactFrame - 9, impactFrame], [0, 1], OUT)) : 0;
  const b3PulsaFalha = ativa3
    ? Math.abs(Math.sin((frame - fPrateleira) * 0.16)) * c01(ip(frame, [fPrateleira, fPrateleira + 6], [0, 1]))
    : 0;

  const casoMeio = ativa3 ? c01(ip(frame, [fCasoTenta, fCasoTenta + 12], [0, 0.5], OUT)) : 0;

  const filtro = "url(#p2mel-glow)";

  const dim = 0.5 + 0.36 * final;

  const conteudo = (
    <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <GlowDefs id="p2mel-glow" std={2.6} />
        <clipPath id="p2mel-chapa">
          <rect x={clipX} y={clipY} width={clipW} height={clipH} rx={chapaR} />
        </clipPath>
        <clipPath id="p2mel-estante">
          <rect x={0} y={0} width={BOX.w} height={BOX.h * revela} />
        </clipPath>
        <clipPath id="p2mel-caso-meio">
          <rect x={CARD.x - CARD.w / 2 - 6} y={CARD.y - CARD_H / 2 - 6}
            width={CARD.w + 12} height={(CARD_H + 6) * (0.12 + casoMeio)} />
        </clipPath>
        <linearGradient id="p2mel-chapa-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#11151E" />
          <stop offset="100%" stopColor={KIN.bg} />
        </linearGradient>
      </defs>

      <g clipPath="url(#p2mel-chapa)">
        <rect x={chapaX} y={chapaY} width={chapaW} height={chapaH} rx={chapaR}
          fill="url(#p2mel-chapa-fill)" opacity={chapaOp} />
        <rect x={chapaX + 0.5} y={chapaY + 0.5} width={chapaW - 1} height={chapaH - 1} rx={chapaR}
          fill="none" stroke={corAgente} strokeOpacity={0.16} strokeWidth={1.5} />

        <g transform={`translate(${imp.shakeX} ${imp.shakeY}) translate(${tx} ${ty}) scale(${s})`}>
          <g clipPath="url(#p2mel-estante)">
            <g transform={`translate(${BOX.w / 2} ${BOX.h / 2}) scale(${1 + 0.02 * pulsoEstante}) translate(${-BOX.w / 2} ${-BOX.h / 2})`}>
              {[0, 1, 2].map((i) => {
                const cheia = i < ativo || (i === ativo && acende > 0.5);
                const viva = i === ativo ? acende : cheia ? 0.55 : 0.3;
                return (
                  <Prateleira key={`pr${i}`} x0={SHELF.x0} x1={SHELF.x1} y={shelfY(i)}
                    cor={corAgente} op={(0.3 + 0.55 * viva) * (0.75 + 0.25 * final)}
                    sw={sw + 0.6} perna={SHELF.perna} />
                );
              })}

              {[0, 1, 2].map((i) => {
                const isAtivo = i === ativo;
                const cheia = i < ativo;
                const viva = isAtivo ? acende : cheia ? 0.55 : 0;
                const op = isAtivo ? 1 : cheia ? dim : 1;
                return (
                  <g key={`ba${i}`} opacity={op}>
                    <rect x={SLOT.x} y={SLOT_Y[i]} width={SLOT.w} height={SLOT.h} rx={10}
                      fill={corAgente} fillOpacity={0.03 + 0.05 * viva}
                      stroke={corAgente} strokeOpacity={0.18 + 0.44 * viva}
                      strokeWidth={2 + 1.2 * viva}
                      strokeDasharray={cheia || isAtivo ? undefined : "7 8"}
                      filter={isAtivo && viva > 0.5 ? filtro : undefined} />
                    <g transform={`translate(${SLOT.x} ${SLOT_Y[i]})`}>
                      {i === 0 && (b1Nasce > 0 && (isAtivo || cheia)) ? (
                        <Balanca nasce={isAtivo ? b1Nasce : 1} tilt={isAtivo ? b1Tilt : 1}
                          peso1={isAtivo ? b1P1 : 1} peso2={isAtivo ? b1P2 : 1}
                          treme={b1Treme} bate={b1Bate} sw={sw}
                          cli={corCliente} ag={corAgente} falha={corFalha} filtro={filtro} />
                      ) : null}
                      {i === 1 && (isAtivo || cheia) ? (
                        <g transform={`translate(${SLOT.w / 2} ${SLOT.h / 2}) scale(${1 + 0.04 * b2Pulso}) translate(${-SLOT.w / 2} ${-SLOT.h / 2})`}>
                          <BlocoFrio nasce={isAtivo ? b2Nasce : 1} anda={isAtivo ? b2Anda : 1}
                            recuo={b2Recuo} frio={b2Frio} lacre={b2Lacre}
                            dobra={isAtivo ? b2Dobra : 1} alcance={isAtivo ? b2Alcance : 1}
                            acesa={isAtivo ? b2Acesa : 1} fioVivo={isAtivo ? b2FioVivo : 0}
                            respira={b2Respira} fase={frame} sw={sw}
                            cli={corCliente} ag={corAgente} ok={corOk} frioCor={corFrio}
                            lacreCor={corFalha} filtro={filtro} />
                        </g>
                      ) : null}
                      {i === 2 && isAtivo ? (
                        <CasoQueNaoNasce nasce={b3Nasce} sag={b3Sag} caso={b3Caso} prat={b3Prat}
                          rompe={b3Rompe} pulsaFalha={b3PulsaFalha} sw={sw}
                          cli={corCliente} ag={corAgente} falha={corFalha} filtro={filtro} />
                      ) : null}
                    </g>
                  </g>
                );
              })}
            </g>
          </g>
        </g>
      </g>
    </svg>
  );

  const focoQ = paraQuadro(SLOT.x + SLOT.w / 2, SLOT_Y[ativo] + SLOT.h / 2);

  return (
    <AbsoluteFill style={transparent ? undefined : { backgroundColor: KIN.bg }}>
      {conteudo}

      <div
        style={{
          position: "absolute", left: clipX, top: clipY, width: clipW, height: clipH,
          borderRadius: chapaR, overflow: "hidden", pointerEvents: "none",
          transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)`,
        }}
      >
        <div style={{ position: "absolute", left: focoQ.x - clipX, top: focoQ.y - clipY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[corFlash, corAgente]} count={ricochetN} spread={ricochetSpread * s} />
        </div>
        {imp.flash > 0.004 ? (
          <div
            style={{
              position: "absolute", inset: 0,
              background: `radial-gradient(52% 32% at ${((focoQ.x - clipX) / Math.max(1, clipW)) * 100}% ${((focoQ.y - clipY) / Math.max(1, clipH)) * 100}%, ${corFlash}, transparent 62%)`,
              opacity: imp.flash * flashOp,
              mixBlendMode: "screen",
            }}
          />
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

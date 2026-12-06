import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, PISO, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { PLACA_BOX, Placa, SLOT_FRENTE, segGeo, transf, type Pose } from "./dominioPlaca";
import { Fenda } from "./blocoDeNotas";
import { Cunho } from "./fichasSupabase";
import { Celulas, Chao, Laje, LajeDefs, MORTO, Onda, flutua, lajeGeo } from "./lajeVps";

const chapaD = (x: number, y: number, w: number, h: number, ch: number) =>
  `M${x + ch} ${y} H${x + w - ch} L${x + w} ${y + ch} V${y + h - ch} L${x + w - ch} ${y + h} ` +
  `H${x + ch} L${x} ${y + h - ch} V${y + ch} Z`;

export const nomeQueViraEnderecoSchema = z.object({
  durF: z.number().default(378),
  transparent: z.boolean().default(true),

  impactFrame: z.number().default(12),
  fadeInF: z.number().default(3),
  fadeOutF: z.number().default(9),

  zonaX: z.number().default(80),
  zonaY: z.number().default(320),
  zonaW: z.number().default(292),
  zonaH: z.number().default(680),

  eixoX: z.number().default(222),

  lajeCx: z.number().default(207.5),
  lajeY: z.number().default(762),
  lajeW: z.number().default(232),
  lajeH: z.number().default(56),
  lajeSw: z.number().default(3.4),
  lajeGrade: z.number().default(0.55),
  lajeCorpoOp: z.number().default(0.9),
  lajeSobeDy: z.number().default(230),
  lajeSobeDurF: z.number().default(12),
  lajeOvershoot: z.number().default(4),

  flutuaAmp: z.number().default(6),
  flutuaHz: z.number().default(0.42),
  chaoX0: z.number().default(104),
  chaoX1: z.number().default(342),
  chaoY: z.number().default(926),
  chaoSw: z.number().default(3),
  chaoOp: z.number().default(0.8),

  celulasX: z.number().default(152),
  celulasY: z.number().default(770),
  celulasN: z.number().default(3),
  celulaW: z.number().default(24),
  celulaH: z.number().default(16),
  celulaGap: z.number().default(7),

  placaEsc: z.number().default(0.55),
  placaCy: z.number().default(378),

  placaSwTela: z.number().default(3.4),
  placaVooDurF: z.number().default(10),
  placaVooX0: z.number().default(-140),
  placaBorraoMax: z.number().default(0.34),
  placaRicoPx: z.number().default(2),
  chapaCh: z.number().default(11),
  chapaOp: z.number().default(0.92),
  chapaBordaOp: z.number().default(0.45),

  fioTopY: z.number().default(396),
  fioBaseY: z.number().default(766),
  fioSw: z.number().default(3.4),

  fioHaloSw: z.number().default(10),
  fioHaloOp: z.number().default(0.92),

  fioBrilhoSw: z.number().default(7),
  fioBrilhoOp: z.number().default(0.3),
  fioF: z.number().default(40),
  fioDurF: z.number().default(15),

  pontaOsc: z.number().default(3),
  pontaHz: z.number().default(1),
  pontaR: z.number().default(7),

  massaF: z.number().default(130),
  massaDurF: z.number().default(10),
  massaOp: z.number().default(0.35),

  cunhoY: z.number().default(569),
  cunhoTam: z.number().default(170),
  cunhoVooX0: z.number().default(420),
  cunhoVooY0: z.number().default(500),
  ponteF: z.number().default(175),
  cunhoVooF: z.number().default(16),
  cunhoBorraoMax: z.number().default(0.3),

  cedePx: z.number().default(2),

  glifoA: z.string().default("A"),
  glifoAF: z.number().default(197),
  glifoADurF: z.number().default(6),
  glifoATam: z.number().default(38),
  glifoADy: z.number().default(-19),

  dnsF: z.number().default(215),
  varreduraF: z.number().default(42),

  contaF: z.number().default(251),
  contaDurF: z.number().default(24),
  contaPousoY: z.number().default(516),

  pulsoF: z.number().default(310),
  travaF: z.number().default(344),
  pulsoR: z.number().default(7),
  pulsoRastro: z.number().default(74),
  anelF: z.number().default(6),
  anelR0: z.number().default(16),
  anelR1: z.number().default(96),

  fendaY: z.number().default(780),
  fendaW: z.number().default(112),
  fendaH: z.number().default(102),
  fendaDegraus: z.number().default(4),

  degrauDurF: z.number().default(7),

  verdeF: z.number().default(362),
  saiPlacaF: z.number().default(363),
  saiCunhoF: z.number().default(367),
  saiLajeF: z.number().default(370),
  saiDurF: z.number().default(8),
  saiSuccaoPx: z.number().default(72),

  shakePx: z.number().default(3),
  flashOp: z.number().default(0.85),
  ricocheteCount: z.number().default(9),
  ricocheteSpread: z.number().default(52),
});
export type NomeQueViraEnderecoProps = z.infer<typeof nomeQueViraEnderecoSchema>;
export const nomeQueViraEnderecoDefaults: NomeQueViraEnderecoProps =
  nomeQueViraEnderecoSchema.parse({});

export const MotionNomeQueViraEndereco: React.FC<NomeQueViraEnderecoProps> = ({
  durF, transparent, impactFrame, fadeInF, fadeOutF,
  zonaX, zonaY, zonaW, zonaH, eixoX,
  lajeCx, lajeY, lajeW, lajeH, lajeSw, lajeGrade, lajeCorpoOp,
  lajeSobeDy, lajeSobeDurF, lajeOvershoot, flutuaAmp, flutuaHz,
  chaoX0, chaoX1, chaoY, chaoSw, chaoOp,
  celulasX, celulasY, celulasN, celulaW, celulaH, celulaGap,
  placaEsc, placaCy, placaSwTela, placaVooDurF, placaVooX0, placaBorraoMax, placaRicoPx,
  chapaCh, chapaOp, chapaBordaOp,
  fioTopY, fioBaseY, fioSw, fioHaloSw, fioHaloOp, fioBrilhoSw, fioBrilhoOp, fioF, fioDurF, pontaOsc, pontaHz, pontaR,
  massaF, massaDurF, massaOp,
  cunhoY, cunhoTam, cunhoVooX0, cunhoVooY0, ponteF, cunhoVooF, cunhoBorraoMax, cedePx,
  glifoA, glifoAF, glifoADurF, glifoATam, glifoADy,
  dnsF, varreduraF,
  contaF, contaDurF, contaPousoY,
  pulsoF, travaF, pulsoR, pulsoRastro, anelF, anelR0, anelR1,
  fendaY, fendaW, fendaH, fendaDegraus, degrauDurF,
  verdeF, saiPlacaF, saiCunhoF, saiLajeF, saiDurF, saiSuccaoPx,
  shakePx, flashOp, ricocheteCount, ricocheteSpread,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const impPlaca = useImpact(frame, fps, impactFrame, { shake: 2, pulse: 0.06 });
  const impPonte = useImpact(frame, fps, ponteF, { shake: shakePx, pulse: 0.1 });
  const impTrava = useImpact(frame, fps, travaF, { shake: shakePx, pulse: 0.1 });
  const shakeX = impPlaca.shakeX + impPonte.shakeX + impTrava.shakeX;
  const shakeY = impPlaca.shakeY + impPonte.shakeY + impTrava.shakeY;

  const fade =
    interpolate(frame, [0, fadeInF], [0, 1], clamp) *
    interpolate(frame, [durF - 1 - fadeOutF, durF - 1], [1, 0], clamp);

  const sai = (at: number) => interpolate(frame, [at, at + saiDurF], [0, 1], { ...clamp, easing: SUCK });
  const saiPlaca = sai(saiPlacaF);
  const saiCunho = sai(saiCunhoF);
  const saiLaje = sai(saiLajeF);

  const subiu = interpolate(frame, [0, lajeSobeDurF], [0, 1], { ...clamp, easing: SUCK });
  const rebote = interpolate(frame, [lajeSobeDurF, lajeSobeDurF + 5], [1, 0], { ...clamp, easing: OUT });
  const flut = flutua(frame, flutuaAmp, flutuaHz) * subiu;
  const lajeDy = (1 - subiu) * lajeSobeDy - lajeOvershoot * rebote * subiu + flut;
  const lg = lajeGeo(lajeCx, lajeY, lajeW, { h: lajeH });

  const pulsoLaje = interpolate(frame, [verdeF - 2, verdeF, verdeF + 12], [0, 1, 0], { ...clamp, easing: OUT });
  const verde = interpolate(frame, [verdeF - 6, verdeF], [0, 1], clamp);
  const acesas = verde * celulasN;

  const voo = interpolate(frame, [impactFrame - placaVooDurF, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const placaBorrao = interpolate(
    frame,
    [impactFrame - placaVooDurF, impactFrame - placaVooDurF / 2, impactFrame],
    [0, placaBorraoMax, 0],
    clamp,
  );

  const rico = interpolate(frame, [impactFrame, impactFrame + 3, impactFrame + 9], [0, -placaRicoPx, 0], clamp);
  const placaX = placaVooX0 + (eixoX - placaVooX0) * SNAP(voo) + rico;
  const placaEscViva = placaEsc * (0.86 + 0.14 * SNAP(voo)) * (1 + impPlaca.pulse) * (1 - 0.28 * saiPlaca);
  const pose: Pose = { cx: placaX, cy: placaCy - saiSuccaoPx * 0.55 * saiPlaca, escala: placaEscViva, rot: 0 };
  const placaOp = Math.min(1, voo * 2.4) * (1 - saiPlaca);
  const placaSw = placaSwTela / Math.max(0.05, placaEscViva);

  const morde = interpolate(frame, [impactFrame - 1, impactFrame, impactFrame + 6], [0, 1, 0], clamp);

  const vaoMeio = (fioTopY + fioBaseY) / 2;
  const desce = interpolate(frame, [fioF, fioF + fioDurF], [0, 1], { ...clamp, easing: SUCK });
  const pontaY = fioTopY + (vaoMeio - fioTopY) * desce;
  const ponteou = frame >= ponteF;

  const oscila = ponteou ? 0 : pontaOsc * Math.sin((frame / fps) * pontaHz * Math.PI * 2);

  const cede = interpolate(frame, [ponteF, ponteF + 4], [0, cedePx], { ...clamp, easing: OUT });
  const faceTopY = cunhoY + cunhoTam * (12 / 24) - cunhoTam / 2;
  const faceBaseY = cunhoY + cunhoTam * (15.4 / 24) - cunhoTam / 2;
  const fioCimaFim = ponteou ? faceTopY + 4 + cede : pontaY;

  const varre = interpolate(frame, [dnsF, dnsF + varreduraF], [0, 1], { ...clamp, easing: OUT });
  const fioBaixoY0 = faceBaseY - cede;
  const fioBaixoY1 = fioBaseY + flut;
  const fioBaixoFim = fioBaixoY0 + (fioBaixoY1 - fioBaixoY0) * varre;

  const pulsoCunho = interpolate(frame, [dnsF - 2, dnsF, dnsF + 11], [0, 1, 0], { ...clamp, easing: OUT });

  const vooCunho = interpolate(frame, [ponteF - cunhoVooF, ponteF], [0, 1], { ...clamp, easing: SUCK });
  const cunhoBorrao = interpolate(
    frame,
    [ponteF - cunhoVooF, ponteF - cunhoVooF / 2, ponteF],
    [0, cunhoBorraoMax, 0],
    clamp,
  );
  const cunhoX = cunhoVooX0 + (eixoX - cunhoVooX0) * SNAP(vooCunho);
  const cunhoYv = cunhoVooY0 + (cunhoY - cunhoVooY0) * SNAP(vooCunho);
  const cunhoEsc = (0.82 + 0.18 * SNAP(vooCunho)) * (1 + impPonte.pulse * 0.7 + pulsoCunho * 0.08) * (1 - 0.3 * saiCunho);
  const cunhoOp = Math.min(1, vooCunho * 2.4) * (1 - saiCunho);
  const glifoOp = interpolate(frame, [glifoAF, glifoAF + glifoADurF], [0, 1], { ...clamp, easing: OUT }) * (1 - saiCunho);

  const slot0 = segGeo(0);
  const slotFrameX = placaX + (slot0.cx - PLACA_BOX.w / 2) * placaEscViva;
  const conta = interpolate(frame, [contaF, contaF + contaDurF], [0, 1], clamp);
  const contaAoEixo = interpolate(conta, [0, 0.4], [0, 1], { ...clamp, easing: OUT });
  const contaDesce = interpolate(conta, [0.18, 1], [0, 1], { ...clamp, easing: SUCK });
  const contaX = slotFrameX + (eixoX - slotFrameX) * contaAoEixo;
  const contaY = placaCy + (contaPousoY - placaCy) * contaDesce;
  const contaW = SLOT_FRENTE.w * placaEscViva;
  const contaH = SLOT_FRENTE.h * placaEscViva;

  const massa = interpolate(frame, [massaF, massaF + massaDurF], [0, 1], { ...clamp, easing: OUT });
  const noSlot = interpolate(frame, [contaF, contaF + 4], [1, 0], clamp);
  const contaViva = frame >= contaF ? (1 - saiCunho) : 0;

  const bocaY = fendaY + flut + 8;
  const anda = interpolate(frame, [pulsoF, travaF], [0, 1], { ...clamp, easing: SUCK });
  const pulsoY = fioTopY + (bocaY - fioTopY) * anda;
  const pulsoVivo = frame >= pulsoF && frame <= travaF + 2 ? 1 : 0;
  const anel = interpolate(frame, [travaF, travaF + anelF], [0, 1], clamp);
  const fendaAcesa = interpolate(frame, [travaF - 1, travaF, travaF + 26], [0, 1, 0.62], clamp);
  const fendaRespiro = 0.5 + 0.5 * Math.sin((frame / fps) * 0.9 * Math.PI * 2);
  const degrausVivos = interpolate(frame, [travaF, travaF + degrauDurF], [0, fendaDegraus], clamp);

  const zonaPct = (x: number, y: number) => ({
    px: ((x - zonaX) / zonaW) * 100,
    py: ((y - zonaY) / zonaH) * 100,
  });
  const pPlaca = zonaPct(eixoX, placaCy);
  const pPonte = zonaPct(eixoX, cunhoY);
  const pTrava = zonaPct(eixoX, bocaY);

  const glow = "url(#nqe-glow)";

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <clipPath id="nqe-zona">
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
        </defs>
        <LajeDefs id="nqe" />

        <g clipPath="url(#nqe-zona)" opacity={fade}>
          <g transform={`translate(${shakeX} ${shakeY})`}>

            <g opacity={1 - saiLaje}>
              <Chao x0={chaoX0} x1={chaoX1} y={chaoY} p={subiu} sw={chaoSw}
                    op={chaoOp * interpolate(subiu, [0.72, 1], [0, 1], clamp) *
                        (0.75 + 0.25 * (1 - Math.abs(flut) / Math.max(1, flutuaAmp)))} />
              <g transform={
                `translate(0 ${lajeDy - saiSuccaoPx * saiLaje}) ` +
                `translate(${lg.centro.x} ${lg.centro.y}) ` +
                `scale(${(1 + pulsoLaje * 0.05) * (1 - 0.15 * saiLaje)}) ` +
                `translate(${-lg.centro.x} ${-lg.centro.y})`
              }>
                <path d={lg.d} fill={KIN.bg} opacity={lajeCorpoOp * subiu} />
                <Laje g={lg} p={subiu} estado="solida" costura={0.55 + 0.45 * verde}
                      corCostura={verde > 0.5 ? KIN.green : KIN.cyan} grade={lajeGrade} sw={lajeSw} />
                <g opacity={1 - verde}>
                  <Celulas x={celulasX} y={celulasY} n={celulasN} acesas={0}
                           w={celulaW} h={celulaH} gap={celulaGap} cor={MORTO} op={subiu} />
                </g>
                {verde > 0.01 && (
                  <g opacity={verde}>
                    <Celulas x={celulasX} y={celulasY} n={celulasN} acesas={acesas}
                             w={celulaW} h={celulaH} gap={celulaGap} cor={KIN.green} />
                  </g>
                )}
                <g opacity={subiu}>
                  <Fenda x={eixoX} y={fendaY} w={fendaW} h={fendaH}
                         respiro={0.25 + 0.35 * fendaRespiro}
                         degraus={degrausVivos} acesos={fendaAcesa} p={subiu} glow={glow} />
                </g>
              </g>
              {anel > 0.001 && anel < 1 && (
                <Onda x={eixoX} y={bocaY} r0={anelR0} r1={anelR1} t={anel} cor={KIN.gold} sw={3.4} opMax={0.75} />
              )}
            </g>

            <g opacity={(1 - saiCunho) * Math.min(1, desce * 3)}>
              <path
                d={`M${eixoX} ${fioTopY} Q${eixoX + oscila * 0.45} ${(fioTopY + fioCimaFim) / 2} ${eixoX + oscila} ${fioCimaFim}`}
                fill="none" stroke={KIN.bg} strokeWidth={fioHaloSw} strokeLinecap="round"
                strokeOpacity={fioHaloOp}
              />
              <path
                d={`M${eixoX} ${fioTopY} Q${eixoX + oscila * 0.45} ${(fioTopY + fioCimaFim) / 2} ${eixoX + oscila} ${fioCimaFim}`}
                fill="none" stroke={KIN.cyan} strokeWidth={fioBrilhoSw} strokeLinecap="round"
                strokeOpacity={fioBrilhoOp}
              />
              <path
                d={`M${eixoX} ${fioTopY} Q${eixoX + oscila * 0.45} ${(fioTopY + fioCimaFim) / 2} ${eixoX + oscila} ${fioCimaFim}`}
                fill="none" stroke={KIN.cyan} strokeWidth={fioSw} strokeLinecap="round"
                strokeOpacity={1}
              />
              {!ponteou && desce > 0.05 && (
                <>
                  <circle cx={eixoX + oscila} cy={fioCimaFim} r={pontaR + 3} fill={KIN.bg} opacity={fioHaloOp} />
                  <circle cx={eixoX + oscila} cy={fioCimaFim} r={pontaR} fill="none"
                          stroke={MORTO} strokeWidth={3} opacity={1} />
                </>
              )}
              {varre > 0.004 && (
                <>
                  <line x1={eixoX} y1={fioBaixoY0} x2={eixoX} y2={fioBaixoFim}
                        stroke={KIN.bg} strokeWidth={fioHaloSw} strokeLinecap="round"
                        strokeOpacity={fioHaloOp} />
                  <line x1={eixoX} y1={fioBaixoY0} x2={eixoX} y2={fioBaixoFim}
                        stroke={KIN.cyan} strokeWidth={fioBrilhoSw} strokeLinecap="round"
                        strokeOpacity={fioBrilhoOp} />
                  <line x1={eixoX} y1={fioBaixoY0} x2={eixoX} y2={fioBaixoFim}
                        stroke={KIN.cyan} strokeWidth={fioSw} strokeLinecap="round"
                        strokeOpacity={1} />
                </>
              )}
            </g>

            {cunhoOp > 0.005 && (
              <g opacity={cunhoOp}
                 transform={`translate(${cunhoX} ${cunhoYv}) scale(${cunhoEsc}) translate(${-cunhoX} ${-cunhoYv})`}
                 style={cunhoBorrao > 0.01 ? { filter: `blur(${5 * cunhoBorrao}px)` } : undefined}>
                <path
                  d={chapaD(cunhoX - cunhoTam * 0.29, cunhoY - cunhoTam * 0.24, cunhoTam * 0.58, cunhoTam * 0.38, 9)}
                  fill={KIN.bg} opacity={0.94}
                />
                <Cunho x={cunhoX} y={cunhoY} tam={cunhoTam} cor={KIN.gold} />
                {glifoA !== "" && glifoOp > 0.01 && (
                  <g opacity={glifoOp}>
                    <text x={cunhoX + 1.6} y={cunhoY + glifoADy + 1.6} fill="#05070B" fillOpacity={0.9}
                          fontSize={Math.max(PISO, glifoATam)} fontFamily="Inter, system-ui, sans-serif"
                          fontWeight={800} textAnchor="middle" dominantBaseline="central">
                      {glifoA}
                    </text>
                    <text x={cunhoX} y={cunhoY + glifoADy} fill={KIN.gold} fillOpacity={1}
                          fontSize={Math.max(PISO, glifoATam)} fontFamily="Inter, system-ui, sans-serif"
                          fontWeight={800} textAnchor="middle" dominantBaseline="central">
                      {glifoA}
                    </text>
                  </g>
                )}
              </g>
            )}

            {contaViva > 0.005 && (
              <g opacity={contaViva}>
                <path d={chapaD(contaX - contaW / 2, contaY - contaH / 2, contaW, contaH, 6)}
                      fill={KIN.bg} opacity={0.94} />
                <path d={chapaD(contaX - contaW / 2, contaY - contaH / 2, contaW, contaH, 6)}
                      fill={KIN.cyan} fillOpacity={massaOp}
                      stroke={KIN.cyan} strokeWidth={2.6} strokeOpacity={0.95}
                      strokeLinejoin="round" filter={glow} />
              </g>
            )}

            {placaOp > 0.005 && (
              <g opacity={placaOp}
                 style={placaBorrao > 0.01 ? { filter: `blur(${7 * placaBorrao}px)` } : undefined}>
                <g transform={transf(pose)}>
                  <path
                    d={
                      chapaD(4, 2, PLACA_BOX.w - 8, PLACA_BOX.h - 4, chapaCh) + " " +
                      chapaD(slot0.x + 3, slot0.y + 3, SLOT_FRENTE.w - 6, SLOT_FRENTE.h - 6, 6)
                    }
                    fillRule="evenodd"
                    fill={KIN.bg} fillOpacity={chapaOp}
                    stroke={KIN.gold} strokeWidth={placaSw * 0.8} strokeOpacity={chapaBordaOp}
                    strokeLinejoin="round"
                  />
                  {massa > 0.004 && noSlot > 0.004 && (
                    <g opacity={noSlot}>
                      <rect x={slot0.x + 4} y={slot0.y + 4}
                            width={SLOT_FRENTE.w - 8} height={(SLOT_FRENTE.h - 8) * massa}
                            rx={5} fill={KIN.cyan} fillOpacity={massaOp} />
                      <rect x={slot0.x + 3} y={slot0.y + 3}
                            width={SLOT_FRENTE.w - 6} height={SLOT_FRENTE.h - 6} rx={6}
                            fill="none" stroke={KIN.cyan} strokeWidth={placaSw * 0.8}
                            strokeOpacity={0.5 + 0.45 * massa} strokeLinejoin="round" />
                    </g>
                  )}
                </g>
                <Placa pose={pose} estado="monta" seg={[1, 1, 1]} juntas={[morde, morde]}
                       sw={placaSw} glow={glow} />
              </g>
            )}

            {pulsoVivo > 0 && (
              <g>
                <line x1={eixoX} y1={Math.max(fioTopY, pulsoY - pulsoRastro)} x2={eixoX} y2={pulsoY}
                      stroke={KIN.bg} strokeWidth={fioHaloSw + 2} strokeLinecap="round"
                      strokeOpacity={fioHaloOp} />
                <line x1={eixoX} y1={Math.max(fioTopY, pulsoY - pulsoRastro)} x2={eixoX} y2={pulsoY}
                      stroke={KIN.gold} strokeWidth={fioBrilhoSw} strokeLinecap="round"
                      strokeOpacity={fioBrilhoOp} />
                <line x1={eixoX} y1={Math.max(fioTopY, pulsoY - pulsoRastro)} x2={eixoX} y2={pulsoY}
                      stroke={KIN.gold} strokeWidth={fioSw * 1.5} strokeLinecap="round"
                      strokeOpacity={0.95} />
                <circle cx={eixoX} cy={pulsoY} r={pulsoR + 3} fill={KIN.bg} opacity={fioHaloOp} />
                <circle cx={eixoX} cy={pulsoY} r={pulsoR} fill={KIN.gold} filter={glow} />
              </g>
            )}
          </g>
        </g>
      </svg>

      {[
        { f: impPlaca.flash * 0.55, p: pPlaca, c: KIN.cyan },
        { f: impPonte.flash, p: pPonte, c: "#FFF6E2" },
        { f: impTrava.flash, p: pTrava, c: KIN.gold },
      ].map((k, i) =>
        k.f <= 0.004 ? null : (
          <div key={i} style={{
            position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
            pointerEvents: "none", mixBlendMode: "screen", opacity: k.f * flashOp * fade,
            background: `radial-gradient(38% 16% at ${k.p.px}% ${k.p.py}%, ${k.c}, transparent 74%)`,
          }} />
        ),
      )}

      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        overflow: "hidden", pointerEvents: "none", opacity: fade,
      }}>
        <div style={{ position: "absolute", left: eixoX - zonaX, top: cunhoY - zonaY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={ponteF} colors={[KIN.gold, KIN.cyan]}
                    count={ricocheteCount} spread={ricocheteSpread} />
        </div>
        <div style={{ position: "absolute", left: eixoX - zonaX, top: bocaY - zonaY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={travaF} colors={[KIN.gold, KIN.green]}
                    count={ricocheteCount} spread={ricocheteSpread} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

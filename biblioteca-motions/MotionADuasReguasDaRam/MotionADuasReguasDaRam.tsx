import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Celulas, LAJE, MORTO } from "./lajeVps";
import { ScrimBox } from "./scrimBox";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const totalCel = (n: number, w: number, gap: number) => n * w + (n - 1) * gap;
const origemX = (cx: number, n: number, w: number, gap: number) => cx - totalCel(n, w, gap) / 2;

const bordaX = (x0: number, a: number, n: number, w: number, gap: number) => {
  const c = Math.max(0, Math.min(n, a));
  const i = Math.min(n - 1, Math.floor(c));
  return x0 + i * (w + gap) + Math.min(w, (c - i) * w);
};

const Placa: React.FC<{
  x: number; y: number; w: number; h: number; contatoH: number;
  cor: string; corpoOp: number; op?: number; dentes?: number;
}> = ({ x, y, w, h, contatoH, cor, corpoOp, op = 1, dentes = 13 }) => {
  if (op <= 0.005) return null;
  const yc = y + h - contatoH;
  const passo = (w - 26) / dentes;
  return (
    <g opacity={op}>
      <rect x={x} y={y} width={w} height={h} rx={9} fill={KIN.bg} fillOpacity={corpoOp} />
      <rect x={x} y={y} width={w} height={h} rx={9} fill="none" stroke={cor} strokeWidth={2.5} strokeOpacity={0.9} />
      <line x1={x + 9} y1={yc} x2={x + w - 9} y2={yc} stroke={cor} strokeWidth={1.2} strokeOpacity={0.3} />
      {Array.from({ length: dentes }, (_, i) => (
        <rect key={i} x={x + 13 + i * passo} y={yc + 4} width={Math.max(2, passo * 0.52)} height={contatoH - 8}
              rx={1} fill={cor} fillOpacity={0.5} />
      ))}
    </g>
  );
};

const Grade: React.FC<{ x0: number; cy: number; n: number; w: number; h: number; gap: number; cor: string; op: number }> =
  ({ x0, cy, n, w, h, gap, cor, op }) => op <= 0.01 ? null : (
    <g opacity={op}>
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} x={x0 + i * (w + gap)} y={cy - h / 2} width={w} height={h} rx={2}
              fill="none" stroke={cor} strokeWidth={1.4} strokeOpacity={0.55} />
      ))}
    </g>
  );

const Pilula: React.FC<{ cx: number; cy: number; texto: string; px: number; cor: string; op: number }> =
  ({ cx, cy, texto, px, cor, op }) => {
    if (op <= 0.01 || !texto) return null;
    const w = texto.length * px * 0.64 + 34;
    const h = px + 22;
    return (
      <g opacity={op}>
        <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={h / 2}
              fill={KIN.bg} fillOpacity={0.95} stroke={cor} strokeWidth={1.6} strokeOpacity={0.5} />
        <text x={cx} y={cy} fill={cor} fontFamily={SANS} fontSize={px} fontWeight={800}
              textAnchor="middle" dominantBaseline="central" letterSpacing={0.5}>{texto}</text>
      </g>
    );
  };

const Colchete: React.FC<{ x0: number; x1: number; y: number; alt: number; cor: string; op: number }> =
  ({ x0, x1, y, alt, cor, op }) => {
    if (op <= 0.01 || x1 - x0 < 4) return null;
    const d = `M${x0} ${y - alt} L${x0} ${y} L${x1} ${y} L${x1} ${y - alt}`;
    return (
      <g opacity={op}>
        <path d={d} fill="none" stroke={KIN.bg} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" strokeOpacity={0.92} />
        <path d={d} fill="none" stroke={cor} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeOpacity={0.28} />
        <path d={d} fill="none" stroke={cor} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  };

export const aDuasReguasDaRamSchema = z.object({
  durF: z.number().default(387),
  transparent: z.boolean().default(true),
  fadeInF: z.number().default(4),
  fadeOutF: z.number().default(20),

  zonaX: z.number().default(88),
  zonaY: z.number().default(300),
  zonaW: z.number().default(312),
  zonaH: z.number().default(720),
  scrimOp: z.number().default(0),
  scrimFeather: z.number().default(60),

  cx: z.number().default(244),
  celW: z.number().default(62),
  celH: z.number().default(68),
  celGap: z.number().default(8),
  padX: z.number().default(12),
  padY: z.number().default(14),
  contatoH: z.number().default(14),
  corpoOp: z.number().default(0.95),

  curtaN: z.number().default(2),
  curtaCy: z.number().default(450),
  longaN: z.number().default(4),
  longaCy: z.number().default(780),

  impactFrame: z.number().default(12),
  engasgo2F: z.number().default(80),
  engasgo3F: z.number().default(132),
  longaSobeF: z.number().default(154),
  longaTravaF: z.number().default(163),

  longaSobe: z.number().default(170),
  overshoot: z.number().default(5),
  migraF: z.number().default(227),
  migraDurF: z.number().default(28),
  snap1F: z.number().default(274),
  snap2F: z.number().default(295),
  picoF: z.number().default(341),
  saiReguasF: z.number().default(352),

  ocupaCurta: z.number().default(2),
  ocupaPousa: z.number().default(2),
  ocupa17: z.number().default(1.7),
  ocupa18: z.number().default(1.8),
  transbordo: z.number().default(30),

  rotuloCurta: z.string().default(""),
  rotuloLonga: z.string().default(""),
  rotuloBloco: z.string().default(""),
  rotuloPx: z.number().default(36),
  rotuloCurtaCy: z.number().default(558),
  rotuloLongaCy: z.number().default(926),
  colcheteY: z.number().default(880),
});
export type ADuasReguasDaRamProps = z.infer<typeof aDuasReguasDaRamSchema>;
export const aDuasReguasDaRamDefaults: ADuasReguasDaRamProps = aDuasReguasDaRamSchema.parse({});

export const MotionADuasReguasDaRam: React.FC<ADuasReguasDaRamProps> = ({
  durF, transparent, fadeInF, fadeOutF,
  zonaX, zonaY, zonaW, zonaH, scrimOp, scrimFeather,
  cx, celW, celH, celGap, padX, padY, contatoH, corpoOp,
  curtaN, curtaCy, longaN, longaCy,
  impactFrame, engasgo2F, engasgo3F, longaSobeF, longaTravaF, longaSobe, overshoot,
  migraF, migraDurF, snap1F, snap2F, picoF, saiReguasF,
  ocupaCurta, ocupaPousa, ocupa17, ocupa18, transbordo,
  rotuloCurta, rotuloLonga, rotuloBloco, rotuloPx, rotuloCurtaCy, rotuloLongaCy, colcheteY,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrada = interpolate(frame, [0, fadeInF], [0.55, 1], clamp);
  const fade = interpolate(frame, [durF - fadeOutF, durF - 3], [1, 0], { ...clamp, easing: OUT });
  const vida = entrada * fade;

  const totC = totalCel(curtaN, celW, celGap);
  const x0C = origemX(cx, curtaN, celW, celGap);
  const totL = totalCel(longaN, celW, celGap);
  const x0L = origemX(cx, longaN, celW, celGap);
  const placaC = { x: x0C - padX, y: curtaCy - celH / 2 - padY, w: totC + 2 * padX, h: celH + 2 * padY + contatoH };
  const placaL = { x: x0L - padX, y: longaCy - celH / 2 - padY, w: totL + 2 * padX, h: celH + 2 * padY + contatoH };

  const engasgo = (f0: number, amp: number, dur: number) => {
    const t = frame - f0;
    if (t < 0) return { shake: 0, red: 0, bojo: 0 };
    const k = interpolate(t, [0, dur], [1, 0], clamp);
    return {
      shake: Math.sin(t * 2.7) * amp * k,
      red: interpolate(t, [0, dur, dur + 5], [1, 0.85, 0], clamp),
      bojo: interpolate(t, [0, 2, dur + 6], [0, amp * 2.4, 0], clamp),
    };
  };
  const e1 = engasgo(impactFrame, 3, 4);
  const e2 = engasgo(engasgo2F, 2, 3);
  const e3 = engasgo(engasgo3F, 2, 3);

  const tremor = frame > impactFrame && frame < picoF ? Math.sin(frame * 0.85) * 1 : 0;
  const shakeC = e1.shake + e2.shake + e3.shake + tremor;
  const bojo = Math.max(e1.bojo, e2.bojo, e3.bojo);
  const redC = Math.max(e1.red, e2.red, e3.red);

  const sobeP = interpolate(frame, [longaSobeF, longaTravaF], [0, 1], { ...clamp, easing: SUCK });
  const rebote = interpolate(frame, [longaTravaF, longaTravaF + 4, longaTravaF + 12],
    [0, overshoot, 0], { ...clamp, easing: SNAP });
  const dyL = longaSobe * (1 - sobeP) + rebote;
  const longaNoAr = sobeP > 0.001;

  const blurL = Math.min(3, longaSobe * (1 - sobeP) * 0.045);

  const respira = longaNoAr ? 0.86 + 0.14 * Math.sin((frame - longaTravaF) / 9) : 0;

  const mig = interpolate(frame, [migraF, migraF + migraDurF], [0, 1], clamp);
  const migrou = mig > 0.999;

  const ocupaL = interpolate(frame,
    [snap1F - 9, snap1F, snap2F - 9, snap2F],
    [ocupaPousa, ocupa17, ocupa17, ocupa18], { ...clamp, easing: SNAP });

  const ocupaResp = ocupaL + (migrou ? Math.sin(frame / 7) * 0.03 : 0);
  const flashSnap = Math.max(
    interpolate(frame - snap1F, [-1, 0, 2], [0, 1, 0], clamp),
    interpolate(frame - snap2F, [-1, 0, 2], [0, 1, 0], clamp));

  const imp = useImpact(frame, fps, picoF, { shake: 3.0, flashDur: 8, pulse: 0.11 });
  const morreC = interpolate(frame, [picoF - 3, picoF], [0, 1], clamp);
  const corCurta = morreC > 0.5 ? MORTO : LAJE.cor;
  const colcheteP = interpolate(frame, [picoF - 2, picoF + 6], [0, 1], { ...clamp, easing: OUT });

  const ondula = Math.sin(frame / 5.5) * 2;
  const dreno = interpolate(mig, [0, 0.42], [0, 1], clamp);

  const enche = interpolate(mig, [0.40, 1], [0, 1], { ...clamp, easing: OUT });
  const blocoCurta = { x: x0C, w: totC + transbordo + bojo + ondula, cy: curtaCy };
  const bordaL = bordaX(x0L, ocupaResp, longaN, celW, celGap);
  const bordaAtual = x0L + (bordaL - x0L) * enche;
  const hCurta = celH * (1 - 0.88 * dreno);
  const blurB = dreno > 0 && dreno < 1 ? Math.min(7, 8 * Math.sin(dreno * Math.PI)) : 0;

  const condY0 = placaC.y + placaC.h + 6;
  const condY1 = placaL.y - 4;

  const condA = condY0 + (condY1 - condY0) * interpolate(mig, [0.30, 0.90], [0, 1], { ...clamp, easing: SUCK });
  const condB = condY0 + (condY1 - condY0) * interpolate(mig, [0.04, 0.52], [0, 1], { ...clamp, easing: OUT });
  const condX = placaC.x + placaC.w + 18;

  const restoOp = dreno > 0.4 ? 0.62 : 0;
  const corResto = morreC > 0.5 ? MORTO : KIN.cyan;

  const arestaX = dreno > 0.4 ? placaC.x + placaC.w + 8 : x0C + blocoCurta.w + 4;
  const corAresta = morreC > 0.5 ? MORTO : KIN.red;

  const livres = Array.from({ length: longaN }, (_, i) => {
    const cxi = x0L + i * (celW + celGap);
    const x = Math.max(cxi, bordaAtual);
    const w = cxi + celW - x;

    const t = interpolate(frame, [picoF - 5 + i, picoF], [0, 1], { ...clamp, easing: OUT });
    return { x, w, t };
  }).filter((c) => c.w > 1.5);

  const opRotC = interpolate(frame, [impactFrame - 3, impactFrame], [0, 1], clamp);
  const opRotL = interpolate(frame, [longaTravaF - 3, longaTravaF], [0, 1], clamp);
  const trocaLado = mig >= 0.5;
  const opRotB = interpolate(frame, [migraF - 4, migraF], [0, 1], clamp)

    * interpolate(mig, [0.30, 0.44, 0.50, 0.64], [1, 0, 0, 1], clamp);
  const rotBlocoCx = trocaLado
    ? Math.max(zonaX + 86, x0L + (bordaL - x0L) / 2)
    : x0C + totC / 2 + 10;
  const rotBlocoCy = (trocaLado ? longaCy + dyL : curtaCy) - celH / 2 - padY - 38;

  const saiReg = interpolate(frame, [saiReguasF, saiReguasF + 16], [1, 0], { ...clamp, easing: OUT });
  const saiCurta = Math.min(saiReg, 1 - morreC * 0.55);

  const tiques = Array.from({ length: longaN * 4 + 1 }, (_, j) => ({
    x: bordaX(x0L, j / 4, longaN, celW, celGap), maior: j % 4 === 0,
  }));

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      {scrimOp > 0.005 && (
        <ScrimBox x={zonaX} y={zonaY} w={zonaW} h={zonaH}
                  fadeL={scrimFeather} fadeR={scrimFeather} fadeT={scrimFeather} fadeB={scrimFeather}
                  op={scrimOp * fade} />
      )}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <clipPath id="ram-zona"><rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} /></clipPath>
          <radialGradient id="ram-pico">
            <stop offset="0" stopColor={KIN.green} stopOpacity="0.55" />
            <stop offset="1" stopColor={KIN.green} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ram-bloco" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={KIN.cyan} stopOpacity="0.95" />
            <stop offset="1" stopColor={KIN.cyan} stopOpacity="0.72" />
          </linearGradient>
        </defs>

        <g clipPath="url(#ram-zona)" opacity={vida}>
          <g transform={`translate(${shakeC} 0)`} opacity={saiCurta}>
            <Placa {...placaC} contatoH={contatoH} cor={corCurta} corpoOp={corpoOp} />
            <Celulas x={cx} y={curtaCy} n={curtaN} acesas={0} w={celW} h={celH} gap={celGap}
                     cor={corCurta} op={0.18} />
            {dreno < 0.999 && (
              <g style={{ filter: blurB > 0.3 ? `blur(${blurB}px)` : undefined }} opacity={1 - dreno}>
                <rect x={blocoCurta.x} y={curtaCy - hCurta / 2} width={Math.max(0, blocoCurta.w)} height={hCurta}
                      rx={3} fill="url(#ram-bloco)" stroke={KIN.bg} strokeWidth={2} strokeOpacity={0.85} />
                {redC > 0.02 && (
                  <rect x={x0C + totC} y={curtaCy - hCurta / 2} width={blocoCurta.w - totC} height={hCurta}
                        rx={3} fill={KIN.red} fillOpacity={0.32 * redC} />
                )}
              </g>
            )}
            {restoOp > 0.01 && (
              <rect x={x0C + totC} y={curtaCy - celH / 2 + 10} width={placaC.x + placaC.w + 8 - (x0C + totC)} height={celH - 20} rx={3}
                    fill={corResto} fillOpacity={restoOp * 0.55} stroke={KIN.bg} strokeWidth={2} strokeOpacity={0.8} />
            )}
            <Grade x0={x0C} cy={curtaCy} n={curtaN} w={celW} h={celH} gap={celGap} cor={corCurta} op={0.9} />
            {(redC > 0.02 || restoOp > 0.01) && (
              <g opacity={Math.max(redC, restoOp > 0 ? 0.85 : 0)}>
                <line x1={arestaX} y1={placaC.y + 6} x2={arestaX} y2={placaC.y + placaC.h - 6}
                      stroke={corAresta} strokeWidth={13} strokeLinecap="round" opacity={0.26 * redC} />
                <line x1={arestaX} y1={placaC.y + 4} x2={arestaX} y2={placaC.y + placaC.h - 4}
                      stroke={KIN.bg} strokeWidth={9} strokeLinecap="round" strokeOpacity={0.92} />
                <line x1={arestaX} y1={placaC.y + 6} x2={arestaX} y2={placaC.y + placaC.h - 6}
                      stroke={corAresta} strokeWidth={4.5} strokeLinecap="round" />
              </g>
            )}
          </g>
          <Pilula cx={cx} cy={rotuloCurtaCy} texto={rotuloCurta} px={rotuloPx}
                  cor={corCurta} op={opRotC * saiCurta} />

          {condB > condA + 2 && (
            <g>
              <line x1={condX} y1={condA} x2={condX} y2={condB} stroke={KIN.bg} strokeWidth={15}
                    strokeLinecap="round" strokeOpacity={0.85} />
              <line x1={condX} y1={condA} x2={condX} y2={condB} stroke={KIN.cyan} strokeWidth={7}
                    strokeLinecap="round" />
              {condB < condY1 - 2 && (
                <circle cx={condX} cy={condB} r={9} fill={KIN.cyan}
                        stroke={KIN.bg} strokeWidth={2} strokeOpacity={0.8} />
              )}
            </g>
          )}

          {longaNoAr && (
            <g transform={`translate(${imp.shakeX} ${dyL + imp.shakeY})`} opacity={saiReg}>
              <g style={{ filter: blurL > 0.4 ? `blur(${blurL}px)` : undefined }}>
                <g transform={`translate(${cx} ${longaCy}) scale(1 ${1 + imp.pulse}) translate(${-cx} ${-longaCy})`}>
                  <Placa {...placaL} contatoH={contatoH} cor={LAJE.cor} corpoOp={corpoOp} dentes={24} />
                  <Celulas x={cx} y={longaCy} n={longaN} acesas={0} w={celW} h={celH} gap={celGap}
                           cor={LAJE.cor} op={0.18 * respira} />

                  {livres.map((c, i) => c.t <= 0.01 ? null : (
                    <g key={i}>
                      <rect x={c.x} y={longaCy - celH / 2} width={c.w} height={celH} rx={3} fill={KIN.bg} />
                      <rect x={c.x} y={longaCy - celH / 2} width={c.w} height={celH} rx={3}
                            fill={KIN.green} fillOpacity={0.75 * c.t}
                            stroke={KIN.green} strokeWidth={2.2} strokeOpacity={0.9 * c.t} />
                    </g>
                  ))}

                  {enche > 0.001 && (
                    <rect x={x0L} y={longaCy - celH / 2} width={Math.max(0, bordaAtual - x0L)} height={celH}
                          rx={3} fill="url(#ram-bloco)" />
                  )}
                  <Grade x0={x0L} cy={longaCy} n={longaN} w={celW} h={celH} gap={celGap} cor={LAJE.cor} op={0.85} />

                  {enche > 0.4 && tiques.map((t, i) => (
                    <line key={i} x1={t.x} y1={placaL.y + 4} x2={t.x} y2={placaL.y + (t.maior ? 13 : 8)}
                          stroke={LAJE.cor} strokeWidth={t.maior ? 2 : 1.2} strokeOpacity={t.maior ? 0.6 : 0.34} />
                  ))}
                  {enche > 0.4 && (
                    <>
                      <line x1={bordaAtual} y1={longaCy - celH / 2 - 2} x2={bordaAtual} y2={longaCy + celH / 2 + 2}
                            stroke={KIN.cyan} strokeWidth={13} strokeLinecap="butt" opacity={0.16 + 0.44 * flashSnap} />
                      <line x1={bordaAtual} y1={longaCy - celH / 2 - 2} x2={bordaAtual} y2={longaCy + celH / 2 + 2}
                            stroke={flashSnap > 0.05 ? "#FFFFFF" : KIN.cyan} strokeWidth={flashSnap > 0.05 ? 5 : 2.5}
                            strokeLinecap="butt" opacity={0.6 + 0.4 * flashSnap} />
                    </>
                  )}

                  {imp.flash > 0.01 && (
                    <ellipse cx={(bordaAtual + x0L + totL) / 2} cy={longaCy}
                             rx={Math.max(20, (x0L + totL - bordaAtual) / 2 + 10)} ry={celH * 1.0}
                             fill="url(#ram-pico)" opacity={imp.flash * 2} />
                  )}
                </g>
              </g>
            </g>
          )}
          <Colchete x0={bordaAtual} x1={x0L + totL} y={colcheteY} alt={16} cor={KIN.green} op={colcheteP} />
          <Pilula cx={cx} cy={rotuloLongaCy} texto={rotuloLonga} px={rotuloPx}
                  cor={LAJE.cor} op={opRotL * saiReg} />

          <Pilula cx={rotBlocoCx} cy={rotBlocoCy}
                  texto={rotuloBloco} px={rotuloPx - 4} cor={KIN.cyan} op={opRotB * saiReg} />
        </g>
      </svg>

      <div style={{ position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: placaC.x + placaC.w - zonaX, top: curtaCy - zonaY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.red, KIN.gold]} count={10} spread={70} />
        </div>
        <div style={{ position: "absolute", left: (x0L + totL + bordaL) / 2 - zonaX, top: longaCy - zonaY, width: 0, height: 0, opacity: fade }}>
          <Ricochet frame={frame} fps={fps} impactFrame={picoF} colors={[KIN.green, KIN.cyan]} count={12} spread={70} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

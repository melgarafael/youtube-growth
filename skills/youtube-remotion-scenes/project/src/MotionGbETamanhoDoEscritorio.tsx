import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, useImpact, Vignette } from "./fx";
import { AUREOLA, Rot } from "./kitB3";

const CW = 190;
const C0 = 4;
const C1 = 8;
const CX = 960;
const PL = { y0: 200, y1: 690 };
const RAM = { y0: 810, y1: 892 };
const ROWS = [322, 562];

export const gbETamanhoDoEscritorioSchema = z.object({
  durF: z.number().int().default(275),

  beats: z.array(z.number().int()).default([19, 65, 121, 187, 209, 251]),
  rotuloRam: z.string().default("GB DE RAM"),
  rotuloPlanta: z.string().default("ESCRITÓRIO"),
  rotuloGente: z.string().default("FUNCIONÁRIOS"),
});
export type GbETamanhoDoEscritorioProps = z.infer<typeof gbETamanhoDoEscritorioSchema>;
export const gbETamanhoDoEscritorioDefaults: GbETamanhoDoEscritorioProps = {
  durF: 275,
  beats: [19, 65, 121, 187, 209, 251],
  rotuloRam: "GB DE RAM",
  rotuloPlanta: "ESCRITÓRIO",
  rotuloGente: "FUNCIONÁRIOS",
};

export const MotionGbETamanhoDoEscritorio: React.FC<GbETamanhoDoEscritorioProps> = ({
  beats, rotuloRam, rotuloPlanta, rotuloGente,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [fGb, fTam, fMaior, fEsc, fFunc, fCheio] = beats;

  const iTam = useImpact(frame, fps, fTam, { shake: 1.6 });
  const iCheio = useImpact(frame, fps, fCheio, { shake: 4 });
  const shakeX = iTam.shakeX + iCheio.shakeX;
  const shakeY = iTam.shakeY + iCheio.shakeY;

  const pop = (f: number, d = 9) => interpolate(frame, [f, f + d], [0, 1], { ...clamp, easing: SNAP });
  const bump = (f: number, d = 16) => interpolate(frame, [f, f + 3, f + d], [0, 1, 0], clamp);

  const NOVAS = C1 - C0;
  const passo = (fEsc - 6 - fMaior) / NOVAS;
  const cel = (j: number) =>
    interpolate(frame, [fMaior + j * passo, fMaior + j * passo + 9], [0, 1], { ...clamp, easing: OUT });
  const c = C0 + Array.from({ length: NOVAS }, (_, j) => cel(j)).reduce((a, b) => a + b, 0);
  const W = c * CW;
  const left = CX - W / 2;
  const right = CX + W / 2;

  const colX = (k: number) => CX + (k - (C1 - 1) / 2) * CW;

  const colOn = (k: number) => {
    const x = colX(k);
    return interpolate(Math.min(x - left, right - x), [CW * 0.25, CW * 0.5], [0, 1], clamp);
  };

  const tam = bump(fTam, 22);
  const cota = interpolate(frame, [fTam, fTam + 12], [0, 1], { ...clamp, easing: OUT });
  const ramPulso = bump(fGb, 20);
  const respira = 0.5 + 0.5 * Math.sin(frame * 0.18);

  const dentroNoInicio = (k: number) => Math.abs(colX(k) - CX) < (C0 * CW) / 2 - CW * 0.25;
  const novos: { k: number; r: number }[] = [];

  const ordemCols = Array.from({ length: C1 }, (_, k) => k)
    .filter((k) => !dentroNoInicio(k))
    .sort((a, b) => Math.abs(colX(a) - CX) - Math.abs(colX(b) - CX));
  ordemCols.forEach((k) => ROWS.forEach((_, r) => novos.push({ k, r })));
  const nNovos = novos.length;
  const chega = (i: number) => fFunc + (i * (fCheio - fFunc)) / Math.max(1, nNovos - 1);
  const ocupacao = (k: number, r: number) => {
    if (dentroNoInicio(k)) return { t: 1, land: -999 };
    const i = novos.findIndex((n) => n.k === k && n.r === r);
    const land = chega(i);
    return { t: interpolate(frame, [land - 9, land], [0, 1], { ...clamp, easing: OUT }), land };
  };

  const cheio = frame >= fCheio ? 1 : 0;
  const parede = cheio ? KIN.green : KIN.gold;

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.gold} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="gbe-glow" filterUnits="userSpaceOnUse" x={-200} y={-200} width={2320} height={1480}>
            <feGaussianBlur stdDeviation={3} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        <g transform={`translate(${shakeX} ${shakeY})`}>
          <g filter="url(#gbe-glow)">
            <g transform={`translate(${CX} 445) scale(${1 + tam * 0.035 + iCheio.pulse * 0.25}) translate(${-CX} -445)`}>
              <path d={`M${CX - 60} ${PL.y1}H${left}V${PL.y0}H${right}V${PL.y1}H${CX + 60}`}
                    fill={parede} fillOpacity={0.04 + 0.03 * respira} stroke={parede} strokeWidth={7}
                    strokeLinejoin="round" strokeLinecap="round" />
              <path d={`M${CX - 60} ${PL.y1}A120 120 0 0 1 ${CX + 60} ${PL.y1 - 0.01}`} fill="none" stroke={parede}
                    strokeWidth={3} strokeDasharray="6 9" opacity={0.6} />
              {Array.from({ length: C1 }, (_, k) => {
                const on = colOn(k);
                if (on <= 0) return null;
                const x = colX(k);
                return ROWS.map((y, r) => {
                  const oc = ocupacao(k, r);
                  const cor = oc.t >= 1 ? KIN.cyan : "#8C9BB0";
                  const assenta = bump(oc.land, 12);

                  const px = CX + (x - CX) * oc.t;
                  const py = PL.y1 + 30 + (y - 46 - PL.y1 - 30) * oc.t;
                  const vivo = 1 + 0.06 * Math.sin(frame * 0.2 + k * 1.3 + r * 2);
                  return (
                    <g key={`${k}-${r}`}>
                      <g opacity={on} transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * on}) translate(${-x} ${-y})`}>
                        <rect x={x - 62} y={y} width={124} height={50} rx={8} fill={cor} fillOpacity={0.08}
                              stroke={cor} strokeWidth={4} />
                        <rect x={x - 20} y={y + 12} width={40} height={24} rx={4} fill="none" stroke={cor}
                              strokeWidth={3} opacity={0.8} />
                      </g>
                      {oc.t > 0 ? (
                        <g transform={`translate(${px} ${py}) scale(${(0.6 + 0.4 * oc.t) * (1 + assenta * 0.3) * (oc.t >= 1 ? vivo : 1)})`}>
                          <circle cx={0} cy={-16} r={15} fill={KIN.bg} stroke={KIN.cyan} strokeWidth={4.5} />
                          <circle cx={0} cy={-16} r={5} fill={KIN.cyan} />
                          <path d="M-27 24A27 25 0 0 1 27 24" fill={KIN.bg} stroke={KIN.cyan} strokeWidth={4.5}
                                strokeLinecap="round" />
                        </g>
                      ) : null}
                    </g>
                  );
                });
              })}
            </g>

            {cota > 0 ? (
              <g opacity={0.55 + 0.45 * tam + 0.2 * respira} stroke={AUREOLA} strokeWidth={3.5} strokeLinecap="round">
                <line x1={CX - (W / 2) * cota} y1={150} x2={CX + (W / 2) * cota} y2={150} />
                <line x1={left} y1={132} x2={left} y2={168} />
                <line x1={right} y1={132} x2={right} y2={168} />
                <path d={`M${left + 18} 140L${left + 2} 150L${left + 18} 160M${right - 18} 140L${right - 2} 150L${right - 18} 160`} fill="none" />
              </g>
            ) : null}

            <rect x={left - 14} y={RAM.y0 - 14} width={W + 28} height={RAM.y1 - RAM.y0 + 28} rx={10}
                  fill={KIN.green} fillOpacity={0.06} stroke={KIN.green} strokeWidth={4 + ramPulso * 4} />
            {Array.from({ length: Math.ceil(c) }, (_, j) => {

              const w = W / c;
              const x = left + j * w;
              const nova = j >= C0 ? cel(j - C0) : 1;
              const acende = 0.25 + 0.5 * Math.max(0, Math.sin(frame * 0.22 - j * 0.8)) + ramPulso * 0.4;
              return (
                <g key={j} opacity={Math.min(1, nova * 1.4)}>
                  <rect x={x + 12} y={RAM.y0} width={w - 24} height={RAM.y1 - RAM.y0} rx={8}
                        fill={KIN.green} fillOpacity={Math.min(0.8, acende * 0.5)} stroke={KIN.green} strokeWidth={4} />
                  {[0, 1, 2].map((p) => (
                    <line key={p} x1={x + w * (0.3 + p * 0.2)} y1={RAM.y1 + 14} x2={x + w * (0.3 + p * 0.2)} y2={RAM.y1 + 34}
                          stroke={KIN.gold} strokeWidth={5} strokeLinecap="round" />
                  ))}
                </g>
              );
            })}
            {[left, right].map((x, k) => (
              <line key={k} x1={x} y1={PL.y1 + 14} x2={x} y2={RAM.y0 - 22} stroke={KIN.green} strokeWidth={3}
                    strokeDasharray="6 10" strokeDashoffset={-frame * 0.9} opacity={0.6} />
            ))}
          </g>

          <Rot t={rotuloRam} x={CX} y={975} fs={46} o={pop(fGb)} anchor="middle" fill={KIN.green} />
          <Rot t={rotuloPlanta} x={CX} y={100} fs={46} o={pop(fEsc)} anchor="middle" fill={KIN.gold} />
          <Rot t={rotuloGente} x={CX + 330} y={752} fs={42} o={pop(fFunc + 7)} anchor="middle" fill={KIN.cyan} />
        </g>
      </svg>

      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {frame >= fCheio && frame < fCheio + 28 ? (
          <div style={{ position: "absolute", left: CX, top: 445, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={fCheio} colors={[KIN.cyan, KIN.green]} count={18} spread={260} />
          </div>
        ) : null}
      </div>
      {iCheio.flash > 0.004 ? <Flash opacity={iCheio.flash * 0.6} color={KIN.green} at="50% 42%" /> : null}
    </AbsoluteFill>
  );
};

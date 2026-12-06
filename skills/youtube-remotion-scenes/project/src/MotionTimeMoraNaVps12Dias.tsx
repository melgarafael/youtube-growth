import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, countUp, Flash, KIN, OUT, Ricochet, SUCK, useImpact, Vignette } from "./fx";
import { MORTO, Rot, SANS } from "./kitB3";

export const timeMoraNaVps12DiasSchema = z.object({
  durF: z.number(),
  fTime: z.number(),
  fRoda: z.number(),
  fVps: z.number(),
  fSem: z.number(),
  fMemoria: z.number(),
  f12: z.number(),
  fDias: z.number(),
  passoDia: z.number(),
  fConcluiram: z.number(),
  fImpacto: z.number(),
  fTarefas: z.number(),
  total: z.number(),
  rotuloVps: z.string(),
  rotuloMemoria: z.string(),
  rotuloDias: z.string(),
  rotuloTarefas: z.string(),
});
export type TimeMoraNaVps12DiasProps = z.infer<typeof timeMoraNaVps12DiasSchema>;

export const timeMoraNaVps12DiasDefaults: TimeMoraNaVps12DiasProps = {
  durF: 330,
  fTime: 25,
  fRoda: 42,
  fVps: 76,
  fSem: 92,
  fMemoria: 133,
  f12: 176,
  fDias: 182,
  passoDia: 4,
  fConcluiram: 248,
  fImpacto: 290,
  fTarefas: 312,
  total: 570,
  rotuloVps: "VPS",
  rotuloMemoria: "MEMÓRIA",
  rotuloDias: "12 DIAS",
  rotuloTarefas: "TAREFAS",
};

const CX = 950;
const NB = { cx: 360, cy: 520 };
const RK = { x: 1330, y: 200, w: 460, h: 680 };
const RKX = RK.x + RK.w / 2;
const PW = 540, PH = 300, JW = PW / 5, JH = PH / 2;
const POR_SALA = [5, 4, 4, 4, 4, 5, 4, 4, 4, 5];
const CEL = 72, GAP = 16;

const Predio: React.FC<{ f: number; brilho: number }> = ({ f, brilho }) => (
  <g>
    <rect x={-PW / 2} y={-PH / 2} width={PW} height={PH} rx={6} fill={KIN.bg} stroke={KIN.gold} strokeWidth={5} />
    <line x1={-PW / 2 - 16} y1={-PH / 2} x2={PW / 2 + 16} y2={-PH / 2} stroke={KIN.gold} strokeWidth={7} strokeLinecap="round" />
    {POR_SALA.map((n, r) => {
      const x0 = -PW / 2 + (r % 5) * JW, y0 = -PH / 2 + Math.floor(r / 5) * JH;
      const xs = n === 5 ? [24, 54, 84, 39, 69] : [34, 74, 34, 74];
      const corte = n === 5 ? 3 : 2;
      return (
        <g key={r}>
          <rect x={x0 + 7} y={y0 + 7} width={JW - 14} height={JH - 14} rx={8} fill={KIN.gold} stroke={KIN.gold}
                strokeWidth={3} fillOpacity={0.12 + 0.04 * Math.sin(f * 0.12 + r * 1.3) + 0.25 * brilho} />
          {xs.map((x, j) => {
            const y = y0 + (j < corte ? 46 : 100);
            return (
              <g key={j}>
                <circle cx={x0 + x} cy={y + Math.sin(f * 0.22 + r * 1.9 + j) * 1.5} r={7} fill={KIN.paper} />
                <rect x={x0 + x - 9} y={y + 12} width={18} height={6} rx={2} fill={KIN.cyan}
                      opacity={Math.sin(f * 0.31 + r * 2.3 + j * 1.1) > 0.2 ? 1 : 0.5} />
              </g>
            );
          })}
        </g>
      );
    })}
  </g>
);

export const MotionTimeMoraNaVps12Dias: React.FC<TimeMoraNaVps12DiasProps> = (p) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const iTime = useImpact(f, fps, p.fTime, { shake: 0, pulse: 0.06 });
  const iVps = useImpact(f, fps, p.fVps, { shake: 2.2, pulse: 0.05 });
  const iFim = useImpact(f, fps, p.fImpacto, { shake: 4.4, pulse: 0.16 });
  const shakeX = iVps.shakeX + iFim.shakeX;
  const shakeY = iVps.shakeY + iFim.shakeY;
  const pop = (at: number) => spring({ frame: f - at, fps, config: { damping: 10, mass: 0.5, stiffness: 210 } });

  const vai = interpolate(f, [p.fRoda, p.fVps - 3], [0, 1], { ...clamp, easing: SUCK });
  const px = CX + (RKX - CX) * vai;
  const py = 500 + (RK.y + 160 - 500) * vai;
  const ps = (1 - 0.34 * vai) * (1 + iTime.pulse + iVps.pulse * 0.5);

  const aceso = interpolate(f, [p.fVps, p.fVps + 6], [0, 1], clamp);
  const corRack = aceso > 0.5 ? KIN.cyan : MORTO;

  const foco = interpolate(f, [p.fSem - 4, p.fSem + 10, p.f12 - 14, p.f12], [0, 1, 1, 0], { ...clamp, easing: OUT });
  const corNb = f >= p.fSem ? KIN.paper : MORTO;

  const contando = f >= p.fConcluiram;
  const valor = Math.round(countUp(f, p.fConcluiram, p.fImpacto - p.fConcluiram, p.total));
  const bateu = f >= p.fImpacto;

  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <Vignette color={bateu ? KIN.green : KIN.cyan} />
      <svg viewBox="0 0 1920 1080" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="vpsGlow" filterUnits="userSpaceOnUse" x={-200} y={-200} width={2320} height={1480}>
            <feGaussianBlur stdDeviation={5} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g transform={`translate(${shakeX} ${shakeY})`} filter="url(#vpsGlow)">
          <g transform={`translate(${NB.cx + 150 * foco} ${NB.cy}) scale(${1 + 0.3 * foco})`}>
            <rect x={-230} y={-190} width={460} height={300} rx={14} fill={`${corNb}0A`} stroke={corNb} strokeWidth={4} />
            <path d="M -270 130 H 270 L 310 170 H -310 Z" fill={`${corNb}0A`} stroke={corNb} strokeWidth={4} strokeLinejoin="round" />
            {Array.from({ length: 8 }, (_, j) => (
              <rect key={j} x={-195 + j * 50} y={-130} width={40} height={90} rx={6} fill="none" stroke={corNb} strokeWidth={3} />
            ))}
            <line x1={-195} y1={40} x2={195} y2={40} stroke={f >= p.fSem ? KIN.green : MORTO} strokeWidth={4}
                  strokeDasharray="18 12" strokeDashoffset={-f * 2} strokeLinecap="round" />
          </g>

          <rect x={RK.x} y={RK.y} width={RK.w} height={RK.h} rx={16} fill={KIN.cyan} fillOpacity={0.05 * aceso + 0.1 * iVps.pulse / 0.05}
                stroke={corRack} strokeWidth={5} />
          <line x1={RK.x} y1={RK.y + 320} x2={RK.x + RK.w} y2={RK.y + 320} stroke={corRack} strokeWidth={4} />
          {[0, 1, 2].map((u) => {
            const y = RK.y + 340 + u * 110;
            return (
              <g key={u}>
                <rect x={RK.x + 22} y={y} width={RK.w - 44} height={92} rx={10} fill={`${corRack}12`} stroke={corRack} strokeWidth={3} />
                {[0, 1, 2].map((l) => (
                  <circle key={l} cx={RK.x + 54 + l * 30} cy={y + 46} r={8} fill={l === 0 ? KIN.green : KIN.cyan}
                          opacity={aceso < 0.5 ? 0.15 : Math.sin(f * (0.19 + l * 0.07) + u * 1.7 + l) > 0 ? 1 : 0.25} />
                ))}
                <line x1={RK.x + 160} y1={y + 46} x2={RK.x + RK.w - 54 - u * 40} y2={y + 46} stroke={corRack} strokeWidth={4}
                      strokeLinecap="round" strokeDasharray="26 14" strokeDashoffset={aceso > 0.5 ? -f * (2 + u) : 0} opacity={0.7} />
              </g>
            );
          })}

          {Array.from({ length: 12 }, (_, d) => {
            const s = spring({ frame: f - p.f12 - d * p.passoDia, fps, config: { damping: 9, mass: 0.45, stiffness: 230 } });
            if (s <= 0.01) return null;
            const x = CX - (6 * CEL + 5 * GAP) / 2 + (d % 6) * (CEL + GAP) + CEL / 2;
            const y = 326 + Math.floor(d / 6) * (CEL + GAP);
            return (
              <g key={d} transform={`translate(${x} ${y}) scale(${s})`}>
                <rect x={-CEL / 2} y={-CEL / 2} width={CEL} height={CEL} rx={10} fill={KIN.gold} fillOpacity={0.16}
                      stroke={KIN.gold} strokeWidth={3} />
                <rect x={-CEL / 2} y={-CEL / 2} width={CEL} height={18} rx={8} fill={KIN.gold} />
                <path d="M -16 8 L -4 20 L 18 -4" fill="none" stroke={KIN.paper} strokeWidth={5} strokeLinecap="round"
                      strokeLinejoin="round" />
              </g>
            );
          })}

          {contando ? Array.from({ length: 6 }, (_, i) => {
            const t = ((f - p.fConcluiram) * 0.04 + i / 6) % 1;
            return (
              <rect key={i} x={RK.x - 20 - 170 * t - 11} y={640 + Math.sin(t * Math.PI) * -40 - 11 + (i % 3 - 1) * 26}
                    width={22} height={22} rx={5} fill={KIN.green} opacity={Math.sin(t * Math.PI) * (bateu ? 0.55 : 1)} />
            );
          }) : null}

          <g transform={`translate(${px} ${py}) scale(${ps})`}>
            <Predio f={f} brilho={Math.min(1, (iTime.pulse + iVps.pulse) / 0.06)} />
          </g>
        </g>

        <g transform={`translate(${shakeX} ${shakeY})`}>
          {f >= p.fVps ? (
            <g transform={`translate(${RKX} 128) scale(${0.6 + 0.4 * pop(p.fVps)})`}>
              <Rot t={p.rotuloVps} x={0} y={0} fs={92} anchor="middle" fill={KIN.cyan} />
            </g>
          ) : null}
          <Rot t={p.rotuloMemoria} x={NB.cx + 150 * foco} y={NB.cy + 170 * (1 + 0.3 * foco) + 62} fs={52} anchor="middle"
               fill={KIN.paper} o={Math.min(1, pop(p.fMemoria))} />
          {f >= p.fDias ? (
            <g transform={`translate(${CX} 222) scale(${0.6 + 0.4 * pop(p.fDias)})`}>
              <Rot t={p.rotuloDias} x={0} y={0} fs={66} anchor="middle" fill={KIN.gold} />
            </g>
          ) : null}
          {contando ? (
            <g transform={`translate(${CX} 650) scale(${1 + iFim.pulse})`}>
              <text x={0} y={0} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800} fontSize={210}
                    fill={bateu ? KIN.green : KIN.gold}>{valor}</text>
            </g>
          ) : null}
          <Rot t={p.rotuloTarefas} x={CX} y={812} fs={66} anchor="middle" fill={KIN.paper} o={Math.min(1, pop(p.fTarefas))} />
        </g>
      </svg>
      {bateu && f < p.fImpacto + 30 ? (
        <div style={{ position: "absolute", left: CX, top: 650, width: 0, height: 0 }}>
          <Ricochet frame={f} fps={fps} impactFrame={p.fImpacto} colors={[KIN.green, KIN.gold]} count={18} spread={260} />
        </div>
      ) : null}
      {iVps.flash > 0.004 ? <Flash opacity={iVps.flash * 0.6} color={KIN.cyan} at="81% 45%" /> : null}
      {iFim.flash > 0.004 ? <Flash opacity={iFim.flash} color={KIN.green} at="49% 60%" /> : null}
    </AbsoluteFill>
  );
};

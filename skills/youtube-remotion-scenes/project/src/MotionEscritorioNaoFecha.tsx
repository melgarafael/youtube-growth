import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, countUp, Flash, KIN, OUT, SNAP, useImpact, Vignette } from "./fx";
import { Rot } from "./kitB3";

export const escritorioNaoFechaSchema = z.object({
  durF: z.number(),
  f43: z.number(),
  fAgentes: z.number(),
  f10: z.number(),
  fSalas: z.number(),
  f24: z.number(),
  fCalendario: z.number(),
  dias: z.array(z.number()),
  diasRotulos: z.array(z.string()),
  fTrabalha: z.number(),
  rotuloAgentes: z.string(),
  rotuloSalas: z.string(),
  rotuloHoras: z.string(),
});
export type EscritorioNaoFechaProps = z.infer<typeof escritorioNaoFechaSchema>;

export const escritorioNaoFechaDefaults: EscritorioNaoFechaProps = {
  durF: 362,
  f43: 19,
  fAgentes: 44,
  f10: 79,
  fSalas: 85,
  f24: 126,
  fCalendario: 167,
  dias: [236, 253, 268, 289, 295, 314],
  diasRotulos: ["SÁBADO", "DOMINGO", "FERIADO", "NATAL", "ANO NOVO", "PÁSCOA"],
  fTrabalha: 347,
  rotuloAgentes: "AGENTES",
  rotuloSalas: "SALAS",
  rotuloHoras: "24 HORAS",
};

const BX = 80, BY = 290, RW = 252, RH = 330, COLS = 5;
const BW = RW * COLS, BH = RH * 2;
const BCX = BX + BW / 2, BCY = BY + BH / 2;
const POR_SALA = [5, 4, 4, 4, 4, 5, 4, 4, 4, 5];
const SEATS: { x: number; y: number }[] = POR_SALA.flatMap((n, r) => {
  const x0 = BX + (r % COLS) * RW, y0 = BY + Math.floor(r / COLS) * RH;
  const cima = n === 5 ? [50, 126, 202] : [80, 172];
  const baixo = n === 5 ? [88, 164] : [80, 172];
  return [...cima.map((x) => ({ x: x0 + x, y: y0 + 140 })), ...baixo.map((x) => ({ x: x0 + x, y: y0 + 272 }))];
});
const NA = SEATS.length;
const RCX = 1640;
const CAL = { x: 1440, y: 470, w: 400, h: 380, banda: 80 };
const ORB = { cx: BCX, cy: BY, rx: 560, ry: 190 };

const Agente: React.FC<{ x: number; y: number; f: number; i: number; s: number }> = ({ x, y, f, i, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-36 + Math.sin(f * 0.22 + i * 1.9) * 1.8} r={10} fill="none" stroke={KIN.paper} strokeWidth={3} />
    <path d="M -17 0 Q -17 -22 0 -22 Q 17 -22 17 0" fill="none" stroke={KIN.paper} strokeWidth={3} />
    <rect x={-13} y={-17} width={26} height={18} rx={3} fill={KIN.bg} />
    <rect x={-13} y={-17} width={26} height={18} rx={3} fill={KIN.cyan} stroke={KIN.cyan} strokeWidth={3}
          fillOpacity={Math.sin(f * 0.31 + i * 2.3) > 0.2 ? 0.95 : 0.55} />
    <line x1={-28} y1={3} x2={28} y2={3} stroke={KIN.gold} strokeWidth={3} strokeLinecap="round" />
  </g>
);

export const MotionEscritorioNaoFecha: React.FC<EscritorioNaoFechaProps> = (p) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const iDias = p.dias.map((d) => useImpact(f, fps, d, { shake: 1.6, pulse: 0.03 }));
  const iFim = useImpact(f, fps, p.fTrabalha, { shake: 3.6, pulse: 0.045 });
  const shakeX = iDias.reduce((a, b) => a + b.shakeX, iFim.shakeX);
  const shakeY = iDias.reduce((a, b) => a + b.shakeY, iFim.shakeY);
  const pulso = iDias.reduce((a, b) => a + b.pulse, iFim.pulse);
  const brilho = Math.min(1, pulso / 0.03);

  const paredes = interpolate(f, [p.f10, p.fSalas + 8], [0, 1], { ...clamp, easing: OUT });
  const respira = 0.5 + 0.5 * Math.sin(f * 0.09);

  const o24 = interpolate(f, [p.f24, p.f24 + 8], [0, 1], clamp);
  const ang = Math.PI + (f - p.f24) * ((Math.PI * 2) / 80);
  const sol = { x: ORB.cx + ORB.rx * Math.cos(ang), y: ORB.cy + ORB.ry * Math.sin(ang) };
  const lua = { x: ORB.cx - ORB.rx * Math.cos(ang), y: ORB.cy - ORB.ry * Math.sin(ang) };

  const calIn = spring({ frame: f - p.fCalendario, fps, config: { damping: 13, mass: 0.6, stiffness: 170 } });
  const yOff = 190 * (1 - interpolate(f, [p.fCalendario - 10, p.fCalendario + 8], [0, 1], { ...clamp, easing: OUT }));
  const passo = (p.fAgentes - p.f43 + 6) / NA;
  const n43 = Math.min(NA, Math.max(0, Math.floor((f - p.f43) / passo) + 1));
  const n10 = Math.round(countUp(f, p.f10, p.fSalas - p.f10 + 4, 10));
  const pop = (at: number) => spring({ frame: f - at, fps, config: { damping: 10, mass: 0.5, stiffness: 210 } });

  const k = p.dias.filter((d) => f >= d).length;
  const vira = k > 0 ? interpolate(f, [p.dias[k - 1], p.dias[k - 1] + 7], [0, 1], { ...clamp, easing: OUT }) : 1;
  const corpoY = CAL.y + CAL.banda;
  const folha = (idx: number, s: number) => {
    if (idx === 0) {

      return (
        <g>
          {Array.from({ length: 7 }, (_, j) => (
            <rect key={j} x={CAL.x + 34 + j * 49} y={corpoY + 130} width={38} height={38} rx={6}
                  fill={KIN.gold} fillOpacity={Math.floor(f / 5) % 7 === j ? 0.9 : 0.12}
                  stroke={KIN.gold} strokeWidth={3} />
          ))}
        </g>
      );
    }
    const t = p.diasRotulos[idx - 1] ?? "";
    return (
      <g transform={`translate(${RCX} ${corpoY + 150}) scale(${s})`}>
        <Rot t={t} x={0} y={0} fs={Math.min(84, 540 / Math.max(1, t.length))} anchor="middle" fill={KIN.paper} />
      </g>
    );
  };

  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <Vignette color={KIN.gold} />
      <svg viewBox="0 0 1920 1080" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="escGlow" filterUnits="userSpaceOnUse" x={-200} y={-200} width={2320} height={1480}>
            <feGaussianBlur stdDeviation={5} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <clipPath id="escCeu"><rect x={0} y={0} width={1400} height={BY - 8} /></clipPath>
        </defs>
        <g transform={`translate(${shakeX} ${shakeY})`} filter="url(#escGlow)">
          <g opacity={o24} clipPath="url(#escCeu)">
            <path d={`M ${ORB.cx - ORB.rx} ${ORB.cy} A ${ORB.rx} ${ORB.ry} 0 0 1 ${ORB.cx + ORB.rx} ${ORB.cy}`}
                  fill="none" stroke={KIN.grid} strokeWidth={3} strokeDasharray="6 14" strokeDashoffset={-f * 1.2} />
            <g transform={`translate(${sol.x} ${sol.y}) rotate(${f * 1.5})`}>
              <circle r={28} fill={KIN.gold} fillOpacity={0.3} stroke={KIN.gold} strokeWidth={4} />
              {Array.from({ length: 8 }, (_, j) => (
                <line key={j} x1={38} y1={0} x2={52} y2={0} stroke={KIN.gold} strokeWidth={4} strokeLinecap="round"
                      transform={`rotate(${j * 45})`} />
              ))}
            </g>
            <g transform={`translate(${lua.x} ${lua.y})`}>
              <path d="M 8 -28 A 28 28 0 1 0 8 28 A 34 34 0 0 1 8 -28 Z" fill={KIN.cyan} fillOpacity={0.3}
                    stroke={KIN.cyan} strokeWidth={4} strokeLinejoin="round" />
            </g>
          </g>

          <g transform={`translate(${BCX} ${BCY}) scale(${1 + pulso}) translate(${-BCX} ${-BCY})`}>
            <rect x={BX} y={BY} width={BW} height={BH} rx={6} fill={KIN.gold}
                  fillOpacity={0.04 + 0.02 * respira + 0.1 * brilho} stroke={KIN.gold} strokeWidth={5} />
            <line x1={BX - 24} y1={BY} x2={BX + BW + 24} y2={BY} stroke={KIN.gold} strokeWidth={7} strokeLinecap="round" />
            <line x1={BX} y1={BY + RH} x2={BX + BW} y2={BY + RH} stroke={KIN.gold} strokeWidth={4} />
            <line x1={BX - 50} y1={BY + BH} x2={BX + BW + 50} y2={BY + BH} stroke={KIN.ink} strokeWidth={4} strokeLinecap="round" />
            {[1, 2, 3, 4].map((c) => (
              <line key={c} x1={BX + c * RW} y1={BY} x2={BX + c * RW} y2={BY + BH * paredes} stroke={KIN.gold}
                    strokeWidth={4} />
            ))}
            {POR_SALA.map((_, r) => {
              const on = spring({ frame: f - p.f10 - r * 1.5, fps, config: { damping: 9, mass: 0.5, stiffness: 200 } });
              if (on <= 0.01) return null;
              return (
                <rect key={r} x={BX + (r % COLS) * RW + 12} y={BY + Math.floor(r / COLS) * RH + 12} width={RW - 24}
                      height={RH - 24} rx={12} fill={KIN.gold} stroke={KIN.gold} strokeWidth={3} strokeOpacity={0.55 * on}
                      fillOpacity={Math.min(1, on) * (0.1 + 0.03 * Math.sin(f * 0.12 + r * 1.3) + 0.22 * brilho)} />
              );
            })}
            {SEATS.map((s, i) => {
              const ordem = (i * 17) % NA;
              const sc = 1.25 * spring({ frame: f - p.f43 - ordem * passo, fps,
                                  config: { damping: 11, mass: 0.4, stiffness: 220 } });
              return sc <= 0.01 ? null : <Agente key={i} x={s.x} y={s.y} f={f} i={i} s={sc} />;
            })}
          </g>

          {f >= p.fCalendario ? (
            <g opacity={Math.min(1, calIn * 1.4)}
               transform={`translate(${RCX} ${CAL.y + CAL.h / 2}) scale(${0.7 + 0.3 * calIn + pulso}) translate(${-RCX} ${-(CAL.y + CAL.h / 2)})`}>
              <rect x={CAL.x} y={CAL.y} width={CAL.w} height={CAL.h} rx={18} fill="#141922" stroke={KIN.paper} strokeWidth={4} />
              {folha(k, 0.8 + 0.2 * interpolate(vira, [0, 1], [0, 1], { ...clamp, easing: SNAP }))}
              {vira < 1 ? (
                <g opacity={1 - 0.4 * vira}
                   transform={`translate(0 ${corpoY}) scale(1 ${1 - vira}) translate(0 ${-corpoY})`}>
                  <rect x={CAL.x + 4} y={corpoY} width={CAL.w - 8} height={CAL.h - CAL.banda - 4} rx={12} fill="#1D2430"
                        stroke={KIN.paper} strokeWidth={3} />
                  {folha(k - 1, 1)}
                </g>
              ) : null}
              <path d={`M ${CAL.x} ${corpoY} v ${-CAL.banda + 18} a 18 18 0 0 1 18 -18 h ${CAL.w - 36} a 18 18 0 0 1 18 18 v ${CAL.banda - 18} Z`}
                    fill={KIN.red} stroke={KIN.paper} strokeWidth={4} />
              {[0.28, 0.72].map((u) => (
                <line key={u} x1={CAL.x + CAL.w * u} y1={CAL.y - 22} x2={CAL.x + CAL.w * u} y2={CAL.y + 34}
                      stroke={KIN.paper} strokeWidth={8} strokeLinecap="round" />
              ))}
            </g>
          ) : null}
        </g>

        <g transform={`translate(${shakeX} ${shakeY})`}>
          <Rot t={p.rotuloHoras} x={ORB.cx} y={222} fs={56} anchor="middle" fill={KIN.gold} o={Math.min(1, pop(p.f24))} />
          <g transform={`translate(0 ${yOff})`}>
            {f >= p.f43 ? (
              <g transform={`translate(${RCX} 140) scale(${0.6 + 0.4 * pop(p.f43)})`}>
                <Rot t={String(n43)} x={0} y={0} fs={170} anchor="middle" fill={KIN.gold} />
              </g>
            ) : null}
            <Rot t={p.rotuloAgentes} x={RCX} y={256} fs={50} anchor="middle" fill={KIN.paper} o={Math.min(1, pop(p.fAgentes))} />
            {f >= p.f10 ? (
              <g transform={`translate(${RCX} 346) scale(${0.6 + 0.4 * pop(p.f10)})`}>
                <Rot t={`${n10} ${p.rotuloSalas}`} x={0} y={0} fs={60} anchor="middle" fill={KIN.cyan} />
              </g>
            ) : null}
          </g>
        </g>
      </svg>
      {iDias.map((d, i) => (d.flash > 0.004 ? <Flash key={i} opacity={d.flash * 0.35} color={KIN.gold} at="37% 57%" /> : null))}
      {iFim.flash > 0.004 ? <Flash opacity={iFim.flash * 0.8} color={KIN.gold} at="37% 57%" /> : null}
    </AbsoluteFill>
  );
};

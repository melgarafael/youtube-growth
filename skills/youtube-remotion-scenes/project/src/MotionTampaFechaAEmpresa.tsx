import React from "react";
import {
  AbsoluteFill, interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { AUREOLA, Rot } from "./kitB3";

export const APAGADO = "#566170";
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const Dial24: React.FC<{
  cx: number; cy: number; r: number; frame: number; cor: string; s?: number; op?: number;
}> = ({ cx, cy, r, frame, cor, s = 1, op = 1 }) => {
  if (op <= 0.005 || s <= 0.005) return null;
  const a = frame * 6 - 90;
  const pt = (deg: number, rr: number) => {
    const g = (deg * Math.PI) / 180;
    return `${(Math.cos(g) * rr).toFixed(1)} ${(Math.sin(g) * rr).toFixed(1)}`;
  };
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s})`} opacity={op}>
      <circle r={r} fill={cor} fillOpacity={0.07} stroke={cor} strokeWidth={5.5} />
      {Array.from({ length: 24 }, (_, i) => {
        const maior = i % 6 === 0;
        return (
          <path key={i} d={`M${pt(i * 15, r - (maior ? 22 : 12))}L${pt(i * 15, r - 5)}`}
                stroke={cor} strokeWidth={maior ? 5 : 3} opacity={maior ? 1 : 0.6} />
        );
      })}
      <path d={`M${pt(a - 110, r * 0.6)}A${r * 0.6} ${r * 0.6} 0 0 1 ${pt(a, r * 0.6)}`}
            fill="none" stroke={cor} strokeWidth={9} opacity={0.38} strokeLinecap="round" />
      <path d={`M0 0L${pt(a, r * 0.76)}`} stroke={AUREOLA} strokeWidth={6} strokeLinecap="round" />
      <circle r={8} fill={AUREOLA} />
    </g>
  );
};

export const Nucleo: React.FC<{
  cx: number; cy: number; t: number; on: number; k: number; cor?: string;
}> = ({ cx, cy, t, on, k, cor = KIN.cyan }) => {
  const c = interpolateColors(on, [0, 1], [APAGADO, cor]);
  const bate = 1 + 0.22 * Math.sin(t * 0.34 + k * 1.7) * on;
  return (
    <g transform={`translate(${cx} ${cy})`} opacity={0.5 + 0.5 * on}>
      <circle r={46} fill="none" stroke={c} strokeWidth={3.5} strokeDasharray="15 12"
              transform={`rotate(${t * 4 + k * 40})`} />
      <circle r={31} fill={c} fillOpacity={0.12} stroke={c} strokeWidth={4.5} />
      <circle r={11 * bate} fill={c} />
      <path d="M-62 70H62M-40 70V92M40 70V92" stroke={c} strokeWidth={4} strokeLinecap="round" fill="none" />
    </g>
  );
};

export const Empresa: React.FC<{
  x: number; y: number; w: number; h: number; frame: number; t: number; on: number;
  shutter?: number; n?: number; label?: string; labelOp?: number; energia?: number;
}> = ({ x, y, w, h, frame, t, on, shutter = 0, n = 3, label = "", labelOp = 1, energia = 0 }) => {
  const c = interpolateColors(on, [0, 1], [APAGADO, KIN.gold]);
  const cyW = y + 60 + (h - 60) * 0.5 - 22;
  const xs = Array.from({ length: n }, (_, i) => x + (w * (i + 0.5)) / n);
  const altPorta = (h - 66) * shutter;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={c} fillOpacity={0.05} stroke={c} strokeWidth={5} />
      <path d={`M${x - 22} ${y}H${x + w + 22}M${x} ${y + 60}H${x + w}`} stroke={c} strokeWidth={5}
            strokeLinecap="round" fill="none" />
      <Rot t={label} x={x + w / 2} y={y + 31} fs={38} o={labelOp} anchor="middle" fill={AUREOLA} />
      {xs.map((cx, i) => <Nucleo key={i} cx={cx} cy={cyW} t={t} on={on} k={i} />)}
      {on > 0.05 ? xs.slice(0, -1).map((cx, i) => {
        const u = (t * 0.035 + i * 0.5) % 1;
        return (
          <circle key={`p${i}`} cx={lerp(cx + 56, xs[i + 1] - 56, u)} cy={cyW} r={7}
                  fill={KIN.paper} opacity={on * Math.sin(u * Math.PI)} />
        );
      }) : null}
      {energia > 0.05 ? [0.2, 0.5, 0.8].map((p, i) => {
        const u = (frame * 0.045 + i * 0.33) % 1;
        return (
          <circle key={`e${i}`} cx={x + w * p} cy={lerp(y + h + 12, y + h - 46, u)} r={6}
                  fill={KIN.green} opacity={energia * (1 - u)} />
        );
      }) : null}
      {shutter > 0.01 ? (
        <g>
          <rect x={x + 5} y={y + 63} width={w - 10} height={altPorta} fill={KIN.bg} fillOpacity={0.6} />
          {Array.from({ length: Math.floor(altPorta / 30) }, (_, i) => (
            <path key={i} d={`M${x + 8} ${y + 63 + altPorta - 30 * (i + 1)}H${x + w - 8}`}
                  stroke={KIN.red} strokeWidth={3} opacity={0.75} />
          ))}
          <path d={`M${x + 5} ${y + 63 + altPorta}H${x + w - 5}`} stroke={KIN.red} strokeWidth={8}
                strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};

export const Laje: React.FC<{
  x: number; y: number; w: number; h: number; frame: number; label?: string; labelOp?: number;
}> = ({ x, y, w, h, frame, label = "", labelOp = 1 }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={12} fill={KIN.paper} fillOpacity={0.06}
          stroke={KIN.paper} strokeWidth={5} />
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={x + 44 + i * 38} cy={y + h / 2} r={9} fill={KIN.green}
              opacity={0.35 + 0.65 * Math.max(0, Math.sin(frame * 0.5 + i * 2.1))} />
    ))}
    {[0, 1, 2, 3, 4].map((i) => (
      <path key={i} d={`M${x + w - 44 - i * 24} ${y + 20}V${y + h - 20}`} stroke={KIN.paper}
            strokeWidth={4} opacity={0.6} strokeLinecap="round" />
    ))}
    <Rot t={label} x={x + w / 2} y={y + h / 2} fs={42} o={labelOp} anchor="middle" fill={AUREOLA} />
  </g>
);

export const GlowLocal: React.FC<{ id: string; std?: number }> = ({ id, std = 3 }) => (
  <filter id={id} filterUnits="userSpaceOnUse" x={-200} y={-200} width={2320} height={1480}>
    <feGaussianBlur stdDeviation={std} result="b" />
    <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
  </filter>
);

const NB = { x0: 255, x1: 755, top: 360, hinge: 714, baseY: 750 };
const EM = { x: 1045, y: 380, w: 600, h: 370 };
const LJ = { x: 1005, y: 764, w: 680, h: 86 };
const DL = { cx: 1345, cy: 215, r: 95 };
const CABO = [[820, 735], [900, 806], [965, 806], [1045, 735]];
const bez = (u: number) => {
  const m = 1 - u;
  const f = (i: number) =>
    m * m * m * CABO[0][i] + 3 * m * m * u * CABO[1][i] + 3 * m * u * u * CABO[2][i] + u * u * u * CABO[3][i];
  return { x: f(0), y: f(1) };
};

export const tampaFechaAEmpresaSchema = z.object({
  durF: z.number().int().default(531),
  fEmpresa: z.number().int().default(61),
  fTampa: z.number().int().default(108),
  fNotebook: z.number().int().default(138),
  fPortas: z.number().int().default(170),
  fParam: z.number().int().default(217),
  f24: z.number().int().default(256),
  f24Rot: z.number().int().default(296),
  fVps: z.number().int().default(350),
  fTampa2: z.number().int().default(411),
  fDesliga: z.number().int().default(448),
  fImpacto: z.number().int().default(506),
  rotNotebook: z.string().default("NOTEBOOK"),
  rotEmpresa: z.string().default("EMPRESA"),
  rotVps: z.string().default("VPS"),
  rot24: z.string().default("24 HORAS"),
});
export type TampaFechaAEmpresaProps = z.infer<typeof tampaFechaAEmpresaSchema>;
export const tampaFechaAEmpresaDefaults: TampaFechaAEmpresaProps = {
  durF: 531, fEmpresa: 61, fTampa: 108, fNotebook: 138, fPortas: 170, fParam: 217, f24: 256,
  f24Rot: 296, fVps: 350, fTampa2: 411, fDesliga: 448, fImpacto: 506,
  rotNotebook: "NOTEBOOK", rotEmpresa: "EMPRESA", rotVps: "VPS", rot24: "24 HORAS",
};

export const MotionTampaFechaAEmpresa: React.FC<TampaFechaAEmpresaProps> = ({
  fEmpresa, fTampa, fNotebook, fPortas, fParam, f24, f24Rot, fVps, fTampa2, fDesliga, fImpacto,
  rotNotebook, rotEmpresa, rotVps, rot24,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ramp = (a: number, d: number, e = OUT) => interpolate(frame, [a, a + d], [0, 1], { ...clamp, easing: e });

  const k = frame < fVps + 4 ? 1 - ramp(fTampa, 13, SUCK)
    : frame < fTampa2 ? ramp(fVps + 4, 14)
    : 1 - ramp(fTampa2, 13, SUCK);
  const desligado = ramp(fDesliga, 10);
  const corNb = interpolateColors(k * (1 - desligado), [0, 1], [APAGADO, KIN.gold]);

  const naVps = frame >= fVps;
  const on = naVps ? ramp(fVps + 10, 12) : 1 - ramp(fParam, 10);
  const shutter = naVps ? 1 - ramp(fVps + 6, 14) : ramp(fPortas, 14);
  const tAtivo = Math.min(frame, fParam + 5) + Math.max(0, frame - (fVps + 12));
  const cabo = 1 - ramp(fVps + 2, 14);
  const lajeIn = interpolate(frame, [fVps, fVps + 12], [0, 1], { ...clamp, easing: SNAP });

  const dialS = spring({ frame: frame - f24, fps, config: { damping: 11, mass: 0.6, stiffness: 160 } });

  const i1 = useImpact(frame, fps, fTampa + 12, { shake: 3 });
  const i2 = useImpact(frame, fps, fPortas + 12, { shake: 3.4 });
  const i3 = useImpact(frame, fps, fVps + 10, { shake: 3.6 });
  const i4 = useImpact(frame, fps, fTampa2 + 12, { shake: 2.4 });
  const iF = useImpact(frame, fps, fImpacto, { shake: 5.5, pulse: 0.22 });
  const sx = i1.shakeX + i2.shakeX + i3.shakeX + i4.shakeX + iF.shakeX;
  const sy = i1.shakeY + i2.shakeY + i3.shakeY + i4.shakeY + iF.shakeY;
  const flash = Math.max(i3.flash * 0.7, iF.flash);

  const sy_tampa = 0.05 + 0.95 * k;
  const rot = (f: number) => ramp(f, 7);

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.gold} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs><GlowLocal id="tfe-glow" /></defs>
        <g transform={`translate(${sx} ${sy})`}>
          <g filter="url(#tfe-glow)">
            <g opacity={1 - desligado * 0.2}>
              <g transform={`translate(0 ${NB.hinge}) scale(1 ${sy_tampa}) translate(0 ${-NB.hinge})`}>
                <rect x={NB.x0} y={NB.top} width={NB.x1 - NB.x0} height={NB.hinge - NB.top} rx={14}
                      fill={KIN.gold} fillOpacity={0.09 * k} stroke={corNb} strokeWidth={5.5} />
                {[0, 1, 2, 3, 4].map((i) => (
                  <path key={i}
                        d={`M${NB.x0 + 46} ${NB.top + 64 + i * 52}h${150 + 190 * (0.5 + 0.5 * Math.sin(frame * 0.16 + i * 1.3))}`}
                        stroke={i % 2 ? KIN.cyan : KIN.gold} strokeWidth={8} strokeLinecap="round"
                        opacity={0.8 * k} />
                ))}
              </g>
              <path d={`M${NB.x0 - 40} ${NB.hinge}H${NB.x1 + 40}L${NB.x1 + 65} ${NB.baseY}H${NB.x0 - 65}Z`}
                    fill={corNb} fillOpacity={0.1} stroke={corNb} strokeWidth={5.5} strokeLinejoin="round" />
              <circle cx={NB.x1 + 22} cy={NB.hinge + 18} r={7}
                      fill={k > 0.5 ? KIN.green : KIN.red} opacity={1 - desligado} />
            </g>

            {cabo > 0.01 ? (
              <path d={`M${CABO[0]}C${CABO[1]} ${CABO[2]} ${CABO[3]}`} pathLength={1}
                    strokeDasharray={`${cabo} 1`} fill="none" strokeWidth={5} strokeLinecap="round"
                    stroke={interpolateColors(k, [0, 1], [APAGADO, KIN.gold])} />
            ) : null}
            {!naVps && k > 0.6 ? [0, 1, 2].map((i) => {
              const p = bez((frame * 0.03 + i / 3) % 1);
              return <circle key={i} cx={p.x} cy={p.y} r={8} fill={KIN.paper} opacity={k} />;
            }) : null}

            {naVps ? (
              <g transform={`translate(0 ${(1 - lajeIn) * 330})`}>
                <path d={`M${LJ.x + 120} ${LJ.y}V${EM.y + EM.h}M${LJ.x + LJ.w - 120} ${LJ.y}V${EM.y + EM.h}`}
                      stroke={KIN.green} strokeWidth={6} />
                <Laje x={LJ.x} y={LJ.y} w={LJ.w} h={LJ.h} frame={frame} label={rotVps} labelOp={rot(fVps + 8)} />
              </g>
            ) : null}

            <g transform={`translate(${EM.x + EM.w / 2} ${EM.y + EM.h}) scale(${1 + iF.pulse * 0.25}) translate(${-(EM.x + EM.w / 2)} ${-(EM.y + EM.h)})`}>
              <Empresa {...EM} frame={frame} t={tAtivo} on={on} shutter={shutter}
                       label={rotEmpresa} labelOp={rot(fEmpresa)} energia={naVps ? on : 0} />
            </g>

            <Dial24 {...DL} frame={frame} cor={KIN.cyan} s={dialS * (1 + iF.pulse * 1.3)}
                    op={frame >= f24 ? 1 : 0} />
          </g>

          <Rot t={rotNotebook} x={(NB.x0 + NB.x1) / 2} y={NB.baseY + 58} fs={40} o={rot(fNotebook)}
               anchor="middle" fill={AUREOLA} />
          <Rot t={rot24} x={DL.cx + DL.r + 34} y={DL.cy} fs={46 * (1 + iF.pulse * 0.6)} o={rot(f24Rot)}
               fill={AUREOLA} />
        </g>
      </svg>

      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {frame >= fImpacto && frame < fImpacto + 30 ? (
          <div style={{ position: "absolute", left: DL.cx, top: DL.cy, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={fImpacto} colors={[KIN.cyan, KIN.gold]}
                      count={16} spread={190} />
          </div>
        ) : null}
        {frame >= fVps + 10 && frame < fVps + 38 ? (
          <div style={{ position: "absolute", left: LJ.x + LJ.w / 2, top: LJ.y, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={fVps + 10} colors={[KIN.green, KIN.gold]}
                      count={12} spread={170} />
          </div>
        ) : null}
      </div>
      {flash > 0.004 ? <Flash opacity={flash * 0.6} color={KIN.gold} at="70% 45%" /> : null}
    </AbsoluteFill>
  );
};

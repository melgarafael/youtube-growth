import React from "react";
import {
  AbsoluteFill, interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { AUREOLA, Rot } from "./kitB3";
import { Dial24, Empresa, GlowLocal, Laje, Nucleo } from "./MotionTampaFechaAEmpresa";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const Pessoa: React.FC<{ x: number; y: number; s?: number; cor: string; op?: number }> = ({
  x, y, s = 1, cor, op = 1,
}) => op <= 0.005 || s <= 0.005 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    <path d="M-36 0V-98Q-36 -136 0 -136Q36 -136 36 -98V0Z" fill={cor} fillOpacity={0.2}
          stroke={cor} strokeWidth={5} strokeLinejoin="round" />
    <circle cy={-166} r={25} fill={cor} fillOpacity={0.2} stroke={cor} strokeWidth={5} />
  </g>
);

const CS = { x0: 220, x1: 900, beiral: 440, chao: 780, cx: 560, cume: 260 };
const HX0 = 400;
const NBK = { x0: 150, x1: 966, top: 215, hinge: 835, baseY: 875 };
const EM = { x: 1120, y: 400, w: 560, h: 350 };
const LJ = { x: 1080, y: 764, w: 640, h: 86 };
const DL = { cx: 1400, cy: 235, r: 92 };
const DIV_X = 1012;
const FAM = [{ x: 330, s: 1 }, { x: 432, s: 0.62 }, { x: 524, s: 0.95 }];
const FUNC = [
  { sp: 1, ph: 0, d: -8 }, { sp: 0.8, ph: 1.3, d: 10 }, { sp: 1.25, ph: 2.6, d: 2 },
  { sp: 0.9, ph: 3.9, d: 14 }, { sp: 1.1, ph: 5.2, d: -2 },
];

export const empresaDentroDeCasaSchema = z.object({
  durF: z.number().int().default(548),
  fEmp: z.number().int().default(56),
  fCasa: z.number().int().default(67),
  fFam: z.number().int().default(101),
  fFilho: z.number().int().default(122),
  fEsposa: z.number().int().default(133),
  fCirc: z.number().int().default(188),
  fFunc: z.number().int().default(201),
  fRuim: z.number().int().default(262),
  fSep: z.number().int().default(332),
  fComp: z.number().int().default(394),
  fVps: z.number().int().default(439),
  f24: z.number().int().default(514),
  rotCasa: z.string().default("SUA CASA"),
  rotFamilia: z.string().default("FAMÍLIA"),
  rotFunc: z.string().default("FUNCIONÁRIOS"),
  rotComp: z.string().default("COMPUTADOR"),
  rotVps: z.string().default("VPS"),
  rot24: z.string().default("24 HORAS"),
});
export type EmpresaDentroDeCasaProps = z.infer<typeof empresaDentroDeCasaSchema>;
export const empresaDentroDeCasaDefaults: EmpresaDentroDeCasaProps = {
  durF: 548, fEmp: 56, fCasa: 67, fFam: 101, fFilho: 122, fEsposa: 133, fCirc: 188, fFunc: 201,
  fRuim: 262, fSep: 332, fComp: 394, fVps: 439, f24: 514,
  rotCasa: "SUA CASA", rotFamilia: "FAMÍLIA", rotFunc: "FUNCIONÁRIOS", rotComp: "COMPUTADOR",
  rotVps: "VPS", rot24: "24 HORAS",
};

export const MotionEmpresaDentroDeCasa: React.FC<EmpresaDentroDeCasaProps> = ({
  fEmp, fCasa, fFam, fFilho, fEsposa, fCirc, fFunc, fRuim, fSep, fComp, fVps, f24,
  rotCasa, rotFamilia, rotFunc, rotComp, rotVps, rot24,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ramp = (a: number, d: number, e = OUT) => interpolate(frame, [a, a + d], [0, 1], { ...clamp, easing: e });
  const pop = (f: number) => interpolate(frame, [f, f + 9], [0, 1], { ...clamp, easing: SNAP });

  const sep = ramp(fSep - 6, 16, SUCK);
  const hx = HX0 * (1 - sep);

  const zT = `translate(960 600) scale(${1 + 0.3 * (1 - sep)}) translate(-960 -600)`;
  const red = interpolate(frame, [fFunc + 12, fRuim], [0, 1], clamp) * (1 - ramp(fSep, 12));
  const corCasa = interpolateColors(red, [0, 1], [KIN.gold, KIN.red]);

  const iR = useImpact(frame, fps, fRuim, { shake: 3.2 });
  const iS = useImpact(frame, fps, fSep + 10, { shake: 4 });
  const iV = useImpact(frame, fps, fVps + 10, { shake: 3.4 });
  const iF = useImpact(frame, fps, f24, { shake: 5.5, pulse: 0.22 });
  const sx = iR.shakeX + iS.shakeX + iV.shakeX + iF.shakeX;
  const sy = iR.shakeY + iS.shakeY + iV.shakeY + iF.shakeY;
  const flash = Math.max(iS.flash * 0.6, iF.flash);

  const predio = interpolate(frame, [fSep, fSep + 12], [0, 1], { ...clamp, easing: SNAP });
  const lajeIn = interpolate(frame, [fVps, fVps + 12], [0, 1], { ...clamp, easing: SNAP });
  const nb = ramp(fComp, 16);
  const dialS = spring({ frame: frame - (f24 - 8), fps, config: { damping: 11, mass: 0.5, stiffness: 200 } });

  const puxa = (i: number) => interpolate(frame, [fSep + 2 + i * 3, fSep + 18 + i * 3], [0, 1], { ...clamp, easing: SUCK });
  const pRot = puxa(2);

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.gold} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs><GlowLocal id="edc-glow" /></defs>
        <g transform={`translate(${sx} ${sy})`}>
          <g filter="url(#edc-glow)">
            {frame >= fVps ? (
              <g transform={`translate(0 ${(1 - lajeIn) * 330})`}>
                <path d={`M${LJ.x + 110} ${LJ.y}V${EM.y + EM.h}M${LJ.x + LJ.w - 110} ${LJ.y}V${EM.y + EM.h}`}
                      stroke={KIN.green} strokeWidth={6} />
                <Laje {...LJ} frame={frame} label={rotVps} labelOp={ramp(fVps + 8, 7)} />
              </g>
            ) : null}
            {predio > 0.01 ? (
              <g opacity={Math.min(1, predio)}
                 transform={`translate(${EM.x + EM.w / 2} ${EM.y + EM.h}) scale(${(0.6 + 0.4 * predio) * (1 + iF.pulse * 0.25)}) translate(${-(EM.x + EM.w / 2)} ${-(EM.y + EM.h)})`}>
                <Empresa {...EM} frame={frame} t={frame} on={1} n={0}
                         energia={frame >= fVps + 10 ? 1 : 0} />
              </g>
            ) : null}
            <Dial24 {...DL} frame={frame} cor={KIN.cyan} s={dialS * (1 + iF.pulse * 1.3)}
                    op={frame >= f24 - 8 ? 1 : 0} />

            {frame >= fSep ? (
              <path d={`M${DIV_X} 120V960`} pathLength={1} strokeDasharray={`${ramp(fSep, 10)} 1`}
                    stroke={KIN.paper} strokeWidth={6} strokeLinecap="round" />
            ) : null}

            <g transform={`${zT} translate(${hx} 0)`}>
              {nb > 0.01 ? (
                <g>
                  <rect x={NBK.x0} y={NBK.top} width={NBK.x1 - NBK.x0} height={NBK.hinge - NBK.top} rx={16}
                        fill="none" stroke={KIN.paper} strokeWidth={5.5} pathLength={1}
                        strokeDasharray={`${nb} 1`} />
                  <path d={`M${NBK.x0 - 18} ${NBK.hinge}H${NBK.x1 + 18}L${NBK.x1 + 36} ${NBK.baseY}H${NBK.x0 - 36}Z`}
                        fill={KIN.paper} fillOpacity={0.08 * nb} stroke={KIN.paper} strokeWidth={5.5}
                        strokeLinejoin="round" opacity={nb} />
                </g>
              ) : null}
              <rect x={CS.x0} y={CS.beiral} width={CS.x1 - CS.x0} height={CS.chao - CS.beiral}
                    fill={KIN.red} opacity={red * (0.15 + 0.05 * Math.sin(frame * 0.6))} />
              <path d={`M${CS.x0} ${CS.chao}V${CS.beiral}M${CS.x1} ${CS.beiral}V${CS.chao - 215}M${CS.x0 - 34} ${CS.chao}H${CS.x1 + 34}M${CS.x0} ${CS.beiral}H${CS.x1}M${CS.x0 - 44} ${CS.beiral + 23}L${CS.cx} ${CS.cume}L${CS.x1 + 44} ${CS.beiral + 23}`}
                    fill="none" stroke={corCasa} strokeWidth={5.5} strokeLinecap="round" strokeLinejoin="round" />
              <path d={`M${CS.cx} ${CS.beiral}v34`} stroke={corCasa} strokeWidth={4} />
              <circle cx={CS.cx} cy={CS.beiral + 50} r={15} fill={KIN.gold}
                      opacity={0.65 + 0.35 * Math.sin(frame * 0.22)} />
              <circle cx={CS.cx} cy={CS.beiral + 50} r={26 + 8 * Math.sin(frame * 0.22)} fill="none"
                      stroke={KIN.gold} strokeWidth={3} opacity={0.4} />
              <path d={`M720 ${CS.beiral - 86}v-62h54v91`} fill="none" stroke={corCasa} strokeWidth={5} strokeLinejoin="round" />
              {[0, 1, 2].map((i) => {
                const u = (frame * 0.018 + i / 3) % 1;
                return (
                  <circle key={i} cx={747 + Math.sin(u * 6 + i) * 16} cy={280 - u * 130} r={10 + u * 16}
                          fill="none" stroke={corCasa} strokeWidth={3.5} opacity={(1 - u) * 0.7 * (1 - nb)} />
                );
              })}
              <g opacity={pop(fEmp) * (1 - pRot)}>
                <Nucleo cx={770} cy={688} t={frame} on={1} k={0} />
              </g>
              {FAM.map((m, i) => (
                <Pessoa key={i} x={m.x + Math.sin(frame * 1.7 + i * 2) * 4 * red} y={CS.chao - 4}
                        s={m.s * pop([fFam, fFilho, fEsposa][i]) * (1 + 0.012 * Math.sin(frame * 0.12 + i))}
                        cor={KIN.gold} />
              ))}
            </g>

            <g transform={zT}>{FUNC.map((c, i) => {
              const s0 = fCirc + i * 7;
              if (frame < s0) return null;
              const e = ramp(s0, 18);
              const p = puxa(i);
              const xCirc = CS.cx + 255 * Math.sin(0.05 * frame * c.sp + c.ph) + hx;
              const xIn = lerp(2000 + i * 40, xCirc, e);
              const x = lerp(xIn, EM.x + 70 + i * 105, p);
              const passo = Math.abs(Math.sin(frame * 0.32 + i)) * 6;
              const y = lerp(CS.chao - 4 + c.d, EM.y + EM.h - 8, p) - passo;
              return <Pessoa key={i} x={x} y={y} s={lerp(1, 0.95, p)} cor={KIN.cyan} />;
            })}</g>
          </g>

          <g transform={zT}>
          <Rot t={rotCasa} x={CS.cx + hx} y={388} fs={36} o={ramp(fCasa, 7)} anchor="middle" fill={AUREOLA} />
          <Rot t={rotFamilia} x={425 + hx} y={528} fs={36} o={ramp(fFam, 7)} anchor="middle" fill={AUREOLA} />
          <Rot t={rotFunc} x={lerp(740 + hx, EM.x + EM.w / 2, pRot)} y={lerp(528, EM.y + 31, pRot)}
               fs={36} o={ramp(fFunc, 7)} anchor="middle" fill={AUREOLA} />
          </g>
          <Rot t={rotComp} x={(NBK.x0 + NBK.x1) / 2 + hx} y={NBK.baseY + 52} fs={40}
               o={ramp(fComp + 2, 7)} anchor="middle" fill={AUREOLA} />
          <Rot t={rot24} x={DL.cx + DL.r + 30} y={DL.cy} fs={44 * (1 + iF.pulse * 0.6)}
               o={ramp(f24, 5)} fill={AUREOLA} />
        </g>
      </svg>

      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {frame >= f24 && frame < f24 + 30 ? (
          <div style={{ position: "absolute", left: DL.cx, top: DL.cy, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={f24} colors={[KIN.cyan, KIN.gold]}
                      count={16} spread={190} />
          </div>
        ) : null}
      </div>
      {iR.flash > 0.004 ? <Flash opacity={iR.flash * 0.45} color={KIN.red} at="50% 55%" /> : null}
      {flash > 0.004 ? <Flash opacity={flash * 0.6} color={KIN.gold} at="72% 45%" /> : null}
    </AbsoluteFill>
  );
};

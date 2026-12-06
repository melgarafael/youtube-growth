import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SUCK, useImpact, Vignette } from "./fx";
import { Check, Cloud, Doc, Lb, LGlow, pop, ramp, Tag, Xis } from "./kitLicenca";

const BEATS = [65, 119, 137, 164, 188, 233, 260, 299, 325, 366, 398, 422, 440, 456, 468];
export const naEmpresaPodeVenderNaoSchema = z.object({
  durF: z.number().int().default(485),

  beats: z.array(z.number().int()).default(BEATS),
  titulo: z.string().default("OPENBOT"),
  rotuloEmpresa: z.string().default("SUA EMPRESA"),
  rotuloVender: z.string().default("VENDER"),
  rotuloSaas: z.string().default("SAAS"),
  rotuloFalso: z.string().default("SUA"),
});
export type NaEmpresaPodeVenderNaoProps = z.infer<typeof naEmpresaPodeVenderNaoSchema>;
export const naEmpresaPodeVenderNaoDefaults: NaEmpresaPodeVenderNaoProps = {
  durF: 485,
  beats: BEATS,
  titulo: "OPENBOT",
  rotuloEmpresa: "SUA EMPRESA",
  rotuloVender: "VENDER",
  rotuloSaas: "SAAS",
  rotuloFalso: "SUA",
};

const B = { x: 300, y: 540, w: 330, h: 420 };
const YU = 270, YD = 800;
const PREDIO = { x: 1330, y: YU };
const BARR = 980;
const VIT = { x: 1330, y: YD };
const NUV = { x: 1690, y: YD - 10 };
const UP = `M${B.x + B.w / 2} ${B.y - 60}C700 ${B.y - 60} 640 ${YU} 860 ${YU}L${PREDIO.x - 130} ${YU}`;
const DN = `M${B.x + B.w / 2} ${B.y + 60}C700 ${B.y + 60} 640 ${YD} 860 ${YD}L${VIT.x - 150} ${YD}`;

const noCaminho = (t: number) => {
  const x0 = B.x + B.w / 2, y0 = B.y + 60;
  if (t < 0.5) {
    const u = t / 0.5;
    const e = u * u * (3 - 2 * u);
    return { x: x0 + (860 - x0) * u, y: y0 + (YD - y0) * e };
  }
  return { x: 860 + (BARR - 40 - 860) * ((t - 0.5) / 0.5), y: YD };
};

export const MotionNaEmpresaPodeVenderNao: React.FC<NaEmpresaPodeVenderNaoProps> = ({
  beats, titulo, rotuloEmpresa, rotuloVender, rotuloSaas, rotuloFalso,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [fEmp, fDuv, fSim, fRotEmp, fNao, fVit, fBate1, fNome, fBate2, fFalsa, fArranca,
    fTransf, fSoft, fSaas, fFim] = beats;

  const iSim = useImpact(frame, fps, fSim, { shake: 4 });
  const iB1 = useImpact(frame, fps, fBate1, { shake: 4.2 });
  const iB2 = useImpact(frame, fps, fBate2, { shake: 3 });
  const iArr = useImpact(frame, fps, fArranca, { shake: 3.4 });
  const iSaas = useImpact(frame, fps, fSaas, { shake: 3 });
  const iFim = useImpact(frame, fps, fFim, { shake: 4.4 });
  const iNome = useImpact(frame, fps, fNome, { shake: 0 });
  const reds = [iB1, iB2, iSaas, iFim];
  const todos = [iSim, iArr, ...reds];
  const shakeX = todos.reduce((s, i) => s + i.shakeX, 0);
  const shakeY = todos.reduce((s, i) => s + i.shakeY, 0);
  const flashR = Math.max(...reds.map((i) => i.flash));
  const pulseR = reds.reduce((s, i) => s + i.pulse, 0);

  const upDraw = interpolate(frame, [fEmp - 14, fEmp + 14], [0.12, 1], { ...clamp, easing: OUT });
  const sim = pop(frame, fps, fSim, 9);
  const duvida = frame >= fDuv && frame < fSim ? 0.45 + 0.55 * Math.abs(Math.sin((frame - fDuv) * 0.45)) : 1;
  const corUp = interpolateColors(Math.min(1, sim), [0, 1], [KIN.ink, KIN.green]);
  const predio = pop(frame, fps, fEmp, 10);

  const dnDraw = interpolate(frame, [fNao, fNao + 30], [0.12, 1], { ...clamp, easing: OUT });
  const vit = pop(frame, fps, fVit, 9);
  const barr = pop(frame, fps, fNao + 16, 8);
  const bloqueado = ramp(frame, fBate1, fBate1 + 8);
  const corDn = interpolateColors(bloqueado, [0, 1], [KIN.ink, KIN.red]);

  const tentativa = (f: number, dur: number) => {
    const ida = interpolate(frame, [f - dur, f], [0, 1], { ...clamp, easing: SUCK });
    const quique = interpolate(frame, [f, f + 16], [0, 1], { ...clamp, easing: OUT });
    const p = noCaminho(ida);
    return { x: p.x - quique * 110, y: p.y - Math.sin(quique * Math.PI) * 70, on: frame >= f - dur && frame < f + 30, o: 1 - ramp(frame, f + 16, f + 30), quique };
  };
  const t1 = tentativa(fBate1, 22);
  const t2 = tentativa(fBate2, 20);
  const t3 = tentativa(fSaas, fSaas - fTransf);
  const viraSoft = ramp(frame, fSoft - 4, fSoft + 6);

  const cobre = interpolate(frame, [fFalsa, fArranca - 6], [0, 1], { ...clamp, easing: OUT });
  const arr = interpolate(frame, [fArranca, fArranca + 20], [0, 1], { ...clamp, easing: OUT });
  const nomeY = B.y - B.h / 2 + B.h * 0.22;
  const blocoPulse = 1 + iNome.pulse * 0.7 + iArr.pulse * 0.6 + Math.sin(frame * 0.09) * 0.008;

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.gold} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs><LGlow id="nep-glow" /></defs>
        <g transform={`translate(${shakeX} ${shakeY})`} filter="url(#nep-glow)">
          {[UP, DN].map((d) => (
            <path key={d} d={d} fill="none" stroke={KIN.grid} strokeWidth={5} strokeDasharray="6 16"
                  strokeDashoffset={-frame * 1.2} strokeLinecap="round" />
          ))}
          <path d={UP} fill="none" stroke={corUp} strokeWidth={6} pathLength={1} opacity={duvida}
                strokeDasharray={`${upDraw} 1`} />
          <path d={DN} fill="none" stroke={corDn} strokeWidth={6} pathLength={1}
                strokeDasharray={`${dnDraw} 1`} />
          {sim > 0.5
            ? [0, 1, 2].map((k) => {
                const t = ((frame * 1.6 + k * 28) % 84) / 84;
                const x0 = B.x + B.w / 2;
                const x = x0 + (PREDIO.x - 130 - x0) * t;
                const u = Math.min(1, (x - x0) / (860 - x0));
                const y = B.y - 60 + (YU - (B.y - 60)) * (u * u * (3 - 2 * u));
                return <circle key={k} cx={x} cy={y} r={9} fill={KIN.green} />;
              })
            : null}

          {predio > 0.001 ? (
            <g transform={`translate(${PREDIO.x} ${PREDIO.y}) scale(${Math.min(1.08, predio) * (1 + iSim.pulse)})`}
               opacity={duvida}>
              <rect x={-110} y={-150} width={220} height={300} rx={8} fill={corUp} fillOpacity={0.08}
                    stroke={corUp} strokeWidth={6} />
              {[0, 1, 2].map((r) => [0, 1, 2].map((c) => (
                <rect key={`${r}${c}`} x={-78 + c * 60} y={-118 + r * 62} width={36} height={36} rx={4}
                      fill={corUp} fillOpacity={sim > 0.5 ? 0.3 + 0.5 * Math.max(0, Math.sin(frame * 0.15 + r * 2 + c)) : 0.06}
                      stroke={corUp} strokeWidth={3} />
              )))}
              <rect x={-26} y={84} width={52} height={66} fill={KIN.bg} stroke={corUp} strokeWidth={5} />
            </g>
          ) : null}
          <Check x={PREDIO.x + 130} y={PREDIO.y - 150} cor={KIN.green} p={ramp(frame, fSim + 2, fSim + 12)} s={1.5} />
          <Lb t={rotuloEmpresa} x={PREDIO.x + 150} y={PREDIO.y + 20} anchor="start" fs={42} cor={KIN.green}
              o={ramp(frame, fRotEmp - 4, fRotEmp + 4)} />

          {vit > 0.001 ? (
            <g transform={`translate(${VIT.x} ${VIT.y}) scale(${Math.min(1.08, vit)})`}>
              <rect x={-130} y={-70} width={260} height={180} rx={6} fill={corDn} fillOpacity={0.06}
                    stroke={corDn} strokeWidth={6} />
              <path d="M-150 -70L-120 -130H120L150 -70Z" fill={corDn} fillOpacity={0.14} stroke={corDn}
                    strokeWidth={6} strokeLinejoin="round" />
              {[-90, -30, 30, 90].map((x) => (
                <line key={x} x1={x * 0.9} y1={-130} x2={x} y2={-70} stroke={corDn} strokeWidth={3} opacity={0.6} />
              ))}
              <Tag x={0} y={22} cor={corDn} s={1.05} rot={-10 + Math.sin(frame * 0.11) * 4} />
            </g>
          ) : null}
          <Lb t={rotuloVender} x={VIT.x} y={VIT.y + 160} fs={42} cor={corDn} o={ramp(frame, fVit + 2, fVit + 8)} />

          {frame >= fSaas - 6 ? (
            <g opacity={ramp(frame, fSaas - 6, fSaas)}>
              <Cloud x={NUV.x} y={NUV.y} cor={KIN.red} s={1.25 + iSaas.pulse} frame={frame} />
              <Lb t={rotuloSaas} x={NUV.x} y={VIT.y + 160} fs={42} cor={KIN.red} />
              <Xis x={NUV.x + 86} y={NUV.y - 80} cor={KIN.red} p={ramp(frame, fSaas, fSaas + 6)} />
            </g>
          ) : null}

          {[t1, t2].map((t, k) => t.on ? (
            <g key={k} transform={`translate(${t.x} ${t.y}) rotate(${t.quique * -160})`} opacity={t.o}>
              <Doc x={0} y={0} w={64} h={84} cor={KIN.gold} frame={frame} linhas={3} />
            </g>
          ) : null)}
          {t3.on ? (
            <g transform={`translate(${t3.x} ${t3.y}) rotate(${t3.quique * -160})`} opacity={t3.o}>
              {viraSoft < 0.5
                ? <Doc x={0} y={0} w={70} h={92} cor={KIN.gold} frame={frame} linhas={3} />
                : (
                  <g>
                    <rect x={-56} y={-40} width={112} height={80} rx={8} fill={KIN.gold} fillOpacity={0.1}
                          stroke={KIN.gold} strokeWidth={5} />
                    <line x1={-56} x2={56} y1={-18} y2={-18} stroke={KIN.gold} strokeWidth={4} />
                    {[-42, -28, -14].map((x) => <circle key={x} cx={x} cy={-29} r={4} fill={KIN.gold} />)}
                  </g>
                )}
            </g>
          ) : null}

          {barr > 0.001 ? (
            <g transform={`translate(${BARR} ${YD}) scale(${1 + pulseR * 0.8} ${Math.min(1.1, barr) * (1 + pulseR * 0.8)})`}>
              <rect x={-16} y={-130} width={32} height={260} rx={8} fill={KIN.red} fillOpacity={0.2}
                    stroke={KIN.red} strokeWidth={7} />
              {[-92, -30, 32].map((y) => (
                <path key={y} d={`M-16 ${y + 28}L16 ${y}V${y + 28}L-16 ${y + 56}Z`} fill={KIN.red} opacity={0.8} />
              ))}
            </g>
          ) : null}
          <Xis x={BARR} y={YD - 178} cor={KIN.red} p={ramp(frame, fBate1, fBate1 + 6)} s={1.5 + pulseR * 1.2} />

          <g transform={`translate(${B.x} ${B.y}) scale(${blocoPulse})`}>
            <Doc x={0} y={0} w={B.w} h={B.h} cor={KIN.gold} titulo={titulo} frame={frame} fs={46} />
            <rect x={-B.w / 2 + 16} y={-B.h / 2 + B.h * 0.22 - 44} width={B.w - 60} height={88} rx={10}
                  fill="none" stroke={KIN.gold} strokeWidth={4}
                  opacity={interpolate(frame, [fNome, fNome + 6, fFalsa], [0, 1, 0.5], clamp) * (1 - ramp(frame, fArranca + 20, fArranca + 40) * 0.5)} />
          </g>

          {frame >= fFalsa && arr < 1 ? (
            <g transform={`translate(${B.x - 14 + (1 - cobre) * 420 + arr * 520} ${nomeY - (1 - cobre) * 210 - arr * 330 + arr * arr * 160}) rotate(${(1 - cobre) * 24 + arr * 150})`}
               opacity={1 - arr * arr}>
              <rect x={-150} y={-50} width={300} height={100} rx={10} fill={KIN.bg} stroke={KIN.red} strokeWidth={7} />
              <rect x={-150} y={-50} width={300} height={100} rx={10} fill={KIN.red} fillOpacity={0.22} />
              <Lb t={rotuloFalso} x={0} y={2} fs={58} cor={KIN.red} />
            </g>
          ) : null}
        </g>
      </svg>

      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {frame >= fSim && frame < fSim + 30 ? (
          <div style={{ position: "absolute", left: PREDIO.x, top: PREDIO.y, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={fSim} colors={[KIN.green, KIN.gold]} count={16} spread={220} />
          </div>
        ) : null}
        {[fBate1, fBate2, fSaas, fFim].map((f) => frame >= f && frame < f + 28 ? (
          <div key={f} style={{ position: "absolute", left: BARR - 30, top: YD, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={f} colors={[KIN.red, KIN.gold]} count={12} spread={140} />
          </div>
        ) : null)}
        {frame >= fArranca && frame < fArranca + 28 ? (
          <div style={{ position: "absolute", left: B.x, top: nomeY, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={fArranca} colors={[KIN.gold, KIN.red]} count={12} spread={170} />
          </div>
        ) : null}
      </div>
      {iSim.flash > 0.004 ? <Flash opacity={iSim.flash * 0.8} color={KIN.green} at="70% 26%" /> : null}
      {flashR > 0.004 ? <Flash opacity={flashR * 0.7} color={KIN.red} at="52% 74%" /> : null}
    </AbsoluteFill>
  );
};

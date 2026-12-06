import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

const BEATS = [45, 68, 103, 163, 198, 227, 312, 337, 353, 369, 410, 439, 465, 520, 570, 580];
const NB = { x: 500, y: 540 };
const SV = { x0: 1400, x1: 960, y: 540, w: 380, h: 460, s1: 1.1 };
const R1 = 400;
const R2 = 452;
const APAGADO = "#4A5866";

export const agentesMoramNaVpsSchema = z.object({
  durF: z.number().int().default(612),
  beats: z.array(z.number().int()).default(BEATS),
  rotuloDesligado: z.string().default("desligado"),
  rotuloVps: z.string().default("VPS"),
  rotuloAluga: z.string().default("aluga"),
  rotuloLigado: z.string().default("24h ligado"),
  rotuloInternet: z.string().default("24h internet"),
});
export type AgentesMoramNaVpsProps = z.infer<typeof agentesMoramNaVpsSchema>;
export const agentesMoramNaVpsDefaults: AgentesMoramNaVpsProps = {
  durF: 612,
  beats: BEATS,
  rotuloDesligado: "desligado",
  rotuloVps: "VPS",
  rotuloAluga: "aluga",
  rotuloLigado: "24h ligado",
  rotuloInternet: "24h internet",
};

const tr = (f: number, a: number, b: number, easing = OUT) =>
  interpolate(f, [a, b], [0, 1], { ...clamp, easing });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const bate = (f: number, b: number, d = 14) => (f < b ? 0 : 1 - tr(f, b, b + d));

export const MotionAgentesMoramNaVps: React.FC<AgentesMoramNaVpsProps> = ({
  durF, beats, rotuloDesligado, rotuloVps, rotuloAluga, rotuloLigado, rotuloInternet,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const B = beats && beats.length >= BEATS.length ? beats : BEATS;
  const [bPc, bOff, bAg, bMoram, bVps, bCentro, bAluga, b24a, bLig, b24b, bNet, bNaoDesl, bNaoCai, bTime, bOperar, bPico] = B;
  const D = Math.max(bPico + 12, durF);

  const off = useImpact(frame, fps, bOff, { shake: 3, pulse: 0.05 });
  const nome = useImpact(frame, fps, bVps, { shake: 4.5, pulse: 0.1 });
  const pico = useImpact(frame, fps, bPico, { shake: 6, pulse: 0.07 });
  const sx = off.shakeX + nome.shakeX + pico.shakeX;
  const sy = off.shakeY + nome.shakeY + pico.shakeY;

  const apaga = tr(frame, bOff, bOff + 5);
  const fecha = tr(frame, bOff + 8, bOff + 26, SUCK);
  const tampaK = lerp(1, 0.05, fecha);
  const nbSai = tr(frame, bCentro - 12, bCentro + 12, SUCK);
  const nbOp = 1 - nbSai;
  const nbS = 1 + 0.05 * bate(frame, bPc, 12);
  const nbCor = apaga > 0.5 ? APAGADO : KIN.paper;

  const aceso = tr(frame, bAg, bAg + 8);
  const mora = tr(frame, bMoram, bMoram + 12);
  const mv = tr(frame, bCentro - 10, bCentro + 24);
  const svX = lerp(SV.x0, SV.x1, mv);
  const svS = lerp(1, SV.s1, mv) * (1 + nome.pulse + pico.pulse);
  const svCor = aceso > 0.5 ? KIN.cyan : APAGADO;
  const turbo = frame >= bTime ? 2.2 : 1;

  const c1 = 2 * Math.PI * R1;
  const c2 = 2 * Math.PI * R2;
  const p1 = tr(frame, b24a, bLig + 10);
  const p2 = tr(frame, b24b, bNet + 11);
  const pulso1 = bate(frame, bLig + 10, 10) * 0.6 + bate(frame, bNaoDesl) + bate(frame, bPico);
  const pulso2 = bate(frame, bNet + 11, 10) * 0.6 + bate(frame, bNaoCai) + bate(frame, bPico);
  const volta = tr(frame, bOperar, D - 2, OUT);
  const angPonteiro = -90 + 360 * volta;

  const tAl = frame - bAluga;
  const alS = tr(frame, bAluga, bAluga + 8, SNAP);
  const alAng = -18 + (tAl >= 0 ? 34 * Math.exp(-tAl / 12) * Math.cos(tAl / 3.2) : 0);

  const agente = (x: number, i: number) => {
    const bob = Math.sin((frame * turbo) / 5 + i * 2.1) * 4 * aceso;
    const barra = (((frame * turbo + i * 13) % 40) / 40) * aceso;
    const pisca = aceso * (0.35 + 0.65 * Math.abs(Math.sin((frame * turbo) / 3 + i)));
    return (
      <g key={i} stroke={svCor} strokeWidth={5}>
        <circle cx={x} cy={-92 + bob} r={22} />
        <path d={`M${x - 36} 44 Q${x - 36} ${-52 + bob} ${x} ${-52 + bob} Q${x + 36} ${-52 + bob} ${x + 36} 44`} />
        <rect x={x - 30} y={10} width={60} height={40} rx={5} fill={KIN.bg} />
        <rect x={x - 22} y={18} width={44} height={24} rx={2} stroke="none" fill={KIN.green} opacity={pisca} />
        <line x1={x - 44} y1={56} x2={x + 44} y2={56} />
        <line x1={x - 40} y1={74} x2={x - 40 + 80 * barra} y2={74.01} stroke={KIN.green} strokeWidth={6} />
      </g>
    );
  };

  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="amv-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <g filter="url(#amv-glow)" fill="none" strokeLinecap="round" strokeLinejoin="round">
            {nbOp > 0.01 && (
              <g transform={`translate(${NB.x - 180 * nbSai},${NB.y}) scale(${nbS})`} opacity={nbOp} stroke={nbCor} strokeWidth={6}>
                <path d="M-290 150 L290 150 L262 184 L-262 184 Z" />
                <line x1={-70} y1={167} x2={70} y2={167} strokeWidth={4} />
                <g transform={`translate(0,144) scale(1,${tampaK})`}>
                  <rect x={-240} y={-330} width={480} height={324} rx={16} />
                  <rect x={-216} y={-306} width={432} height={276} rx={6} stroke="none" fill={KIN.cyan} opacity={0.13 * (1 - apaga)} />
                  <g opacity={1 - apaga} stroke={KIN.cyan} strokeWidth={5}>
                    <line x1={-180} y1={-262} x2={40} y2={-262} />
                    <line x1={-180} y1={-218} x2={120} y2={-218} />
                    <line x1={-180} y1={-174} x2={-20 + 30 * Math.sin(frame / 6)} y2={-174} />
                    <rect x={-180} y={-126} width={150} height={66} rx={6} />
                    <path d="M20 -66 L70 -110 L110 -88 L176 -136" />
                  </g>
                  {frame >= bOff && frame < bOff + 10 && (
                    <line x1={-200 * (1 - tr(frame, bOff + 2, bOff + 10))} y1={-168} x2={200 * (1 - tr(frame, bOff + 2, bOff + 10))} y2={-167.99}
                      stroke={KIN.paper} strokeWidth={6} />
                  )}
                </g>
              </g>
            )}

            {mv > 0 && (
              <g transform={`translate(${SV.x1},${SV.y})`} opacity={mv} stroke={KIN.grid} strokeWidth={3}>
                <circle r={R1} strokeDasharray="14 20" strokeDashoffset={-frame * 1.5} />
                <circle r={R2} strokeDasharray="14 20" strokeDashoffset={frame * 1.5} />
              </g>
            )}
            {frame >= b24a && (
              <g transform={`translate(${SV.x1},${SV.y}) rotate(-90) scale(${1 + 0.03 * pulso1})`}>
                <circle r={R1} stroke={KIN.grid} strokeWidth={3} />
                <circle r={R1} stroke={KIN.gold} strokeWidth={7 + 9 * pulso1} strokeDasharray={`${c1 * p1} ${c1}`} />
                {p1 >= 1 && (
                  <circle r={R1} stroke={KIN.paper} strokeWidth={5} opacity={0.75}
                    strokeDasharray={`70 ${c1 - 70}`} strokeDashoffset={-((frame * 9) % c1)} />
                )}
              </g>
            )}
            {frame >= b24b && (
              <g transform={`translate(${SV.x1},${SV.y}) rotate(-90) scale(${1 + 0.03 * pulso2})`}>
                <circle r={R2} stroke={KIN.grid} strokeWidth={3} />
                <circle r={R2} stroke={KIN.cyan} strokeWidth={7 + 9 * pulso2} strokeDasharray={`${c2 * p2} ${c2}`} />
                {p2 >= 1 && (
                  <circle r={R2} stroke={KIN.paper} strokeWidth={5} opacity={0.75}
                    strokeDasharray={`24 30 24 30 24 ${c2 - 132}`} strokeDashoffset={(frame * 11) % c2} />
                )}
              </g>
            )}
            {frame >= bOperar && (
              <g transform={`translate(${SV.x1},${SV.y})`}>
                {Array.from({ length: 24 }, (_, i) => {
                  const a = ((-90 + i * 15) * Math.PI) / 180;
                  const on = tr(frame, bOperar + i * 0.6, bOperar + i * 0.6 + 4);
                  const passou = i * 15 <= 360 * volta;
                  const r0 = R1 - (i % 6 === 0 ? 40 : 26);
                  return (
                    <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * (R1 - 12)} y2={Math.sin(a) * (R1 - 12)}
                      stroke={passou ? KIN.gold : KIN.ink} strokeWidth={i % 6 === 0 ? 6 : 4} opacity={on * (passou ? 1 : 0.55)} />
                  );
                })}
                <g transform={`rotate(${angPonteiro})`}>
                  <line x1={R1 - 34} y1={0} x2={R1 + 26} y2={0.01} stroke={KIN.paper} strokeWidth={8} />
                  <circle cx={R1} cy={0} r={15} fill={KIN.paper} stroke="none" />
                </g>
              </g>
            )}

            <g transform={`translate(${svX},${SV.y}) scale(${svS})`}>
              <rect x={-SV.w / 2} y={-SV.h / 2} width={SV.w} height={SV.h} rx={18} stroke={svCor} strokeWidth={6} fill={KIN.bg} />
              <rect x={-SV.w / 2 + 10} y={-160} width={SV.w - 20} height={250} rx={8} stroke="none" fill={KIN.gold} opacity={0.1 * mora + 0.03 * mora * Math.sin(frame / 7)} />
              <line x1={-SV.w / 2} y1={-170} x2={SV.w / 2} y2={-170.01} stroke={svCor} strokeWidth={4} />
              <line x1={-SV.w / 2} y1={100} x2={SV.w / 2} y2={100.01} stroke={svCor} strokeWidth={4} />
              {[0, 1, 2].map((i) => (
                <circle key={i} cx={-150 + i * 34} cy={-200} r={9} stroke="none"
                  fill={aceso > 0.5 ? KIN.green : APAGADO} opacity={0.4 + 0.6 * Math.abs(Math.sin(frame / 4 + i * 1.3))} />
              ))}
              {[0, 1, 2, 3].map((i) => (
                <line key={i} x1={40 + i * 30} y1={-212} x2={40 + i * 30} y2={-188} stroke={svCor} strokeWidth={4} />
              ))}
              {[-118, 0, 118].map((x, i) => agente(x, i))}
              {[0, 1].map((r) => (
                <g key={r}>
                  <rect x={-160} y={118 + r * 52} width={320} height={36} rx={8} stroke={svCor} strokeWidth={4} />
                  <circle cx={-136 + (((frame * 5 * turbo + r * 120) % 272))} cy={136 + r * 52} r={7} stroke="none"
                    fill={aceso > 0.5 ? KIN.green : APAGADO} />
                </g>
              ))}
            </g>

            {frame >= bAluga && (
              <g transform={`translate(1169,310) rotate(${alAng}) scale(${alS})`} stroke={KIN.gold} strokeWidth={4}>
                <line x1={0} y1={0} x2={0} y2={50} />
                <path d="M0 44 L74 70 L74 136 L-74 136 L-74 70 Z" fill={KIN.bg} />
                <circle cx={0} cy={60} r={5} />
              </g>
            )}
          </g>

          <g fontFamily={SANS} fontWeight={800} textAnchor="middle" dominantBaseline="central">
            <text x={NB.x - 180 * nbSai} y={NB.y + 262} fontSize={50} fill={KIN.red}
              opacity={tr(frame, bOff, bOff + 5) * nbOp}
              transform={`translate(0,${(1 - tr(frame, bOff, bOff + 8, SNAP)) * 18})`}>{rotuloDesligado}</text>
            <g transform={`translate(${svX},${SV.y}) scale(${svS})`}>
              <text x={0} y={-282} fontSize={72} fill={KIN.gold} opacity={tr(frame, bVps, bVps + 4)}
                style={{ filter: `drop-shadow(0 0 ${12 + nome.pulse * 140}px ${KIN.gold}99)` }}>{rotuloVps}</text>
            </g>
            {frame >= bAluga && (
              <g transform={`translate(1169,310) rotate(${alAng}) scale(${alS})`}>
                <text x={0} y={105} fontSize={36} fill={KIN.gold}>{rotuloAluga}</text>
              </g>
            )}
            <g opacity={tr(frame, bLig, bLig + 6)} transform={`translate(${250 + (1 - tr(frame, bLig, bLig + 9, SNAP)) * -30},540)`}>
              <path d="M14 -150 L-30 -84 L-2 -84 L-16 -34 L32 -104 L4 -104 Z" fill={KIN.gold} fillOpacity={0.25 + 0.5 * pulso1}
                stroke={KIN.gold} strokeWidth={5} strokeLinejoin="round"
                transform={`scale(${1 + 0.12 * pulso1})`} />
              <text x={0} y={24} fontSize={50} fill={KIN.gold}>{rotuloLigado}</text>
            </g>
            <g opacity={tr(frame, bNet, bNet + 6)} transform={`translate(${1668 + (1 - tr(frame, bNet, bNet + 9, SNAP)) * 30},540)`}>
              <g fill="none" stroke={KIN.cyan} strokeWidth={6} strokeLinecap="round" transform={`translate(0,-50) scale(${1 + 0.12 * pulso2})`}>
                {[0, 1, 2].map((i) => {
                  const r = 26 + i * 24;
                  const liga = 0.35 + 0.65 * Math.abs(Math.sin(frame / 6 - i * 0.9));
                  return <path key={i} d={`M${-r * 0.707} ${-r * 0.707} A${r} ${r} 0 0 1 ${r * 0.707} ${-r * 0.707}`} opacity={liga} />;
                })}
                <circle cx={0} cy={0} r={8} fill={KIN.cyan} stroke="none" />
              </g>
              <text x={0} y={24} fontSize={50} fill={KIN.cyan}>{rotuloInternet}</text>
            </g>
          </g>
        </svg>
        <div style={{ position: "absolute", left: SV.x0, top: 250, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={bVps} colors={[KIN.gold, KIN.cyan]} count={14} spread={170} />
        </div>
        <div style={{ position: "absolute", left: SV.x1, top: SV.y, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={bPico} colors={[KIN.gold, KIN.cyan]} count={22} spread={470} />
        </div>
      </AbsoluteFill>
      <Flash opacity={off.flash * 0.5} color={KIN.red} at="26% 50%" />
      <Flash opacity={nome.flash * 0.7} color={KIN.gold} at="73% 40%" />
      <Flash opacity={pico.flash * 0.8} color={KIN.gold} at="50% 50%" />
    </AbsoluteFill>
  );
};

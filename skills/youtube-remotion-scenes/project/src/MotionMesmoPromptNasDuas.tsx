import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, Ricochet, SNAP, useImpact, Vignette } from "./fx";
import { Rot } from "./kitB3";

export const mesmoPromptNasDuasSchema = z.object({
  durF: z.number(),
  fDuas: z.number(),
  fOpenBot: z.number(),
  fPaperclip: z.number(),
  fPesquisa: z.number(),
  fTema: z.number(),
  fMesmo: z.number(),
  fPrompt: z.number(),
  fDois: z.number(),
  fCada: z.number(),
  fNasceu: z.number(),
  fComparar: z.number(),
  fFinal: z.number(),
  rotuloPrompt: z.string(),
  rotuloEsq: z.string(),
  rotuloDir: z.string(),
  rotuloChegada: z.string(),
});
export type MesmoPromptNasDuasProps = z.infer<typeof mesmoPromptNasDuasSchema>;

export const mesmoPromptNasDuasDefaults: MesmoPromptNasDuasProps = {
  durF: 592,
  fDuas: 49,
  fOpenBot: 84,
  fPaperclip: 107,
  fPesquisa: 145,
  fTema: 169,
  fMesmo: 303,
  fPrompt: 313,
  fDois: 336,
  fCada: 361,
  fNasceu: 409,
  fComparar: 469,
  fFinal: 572,
  rotuloPrompt: "MESMO PROMPT",
  rotuloEsq: "OPENBOT",
  rotuloDir: "PAPERCLIP",
  rotuloChegada: "TEMA",
};

const LX = 520;
const RX = 1400;
const HW = 330;
const TOPY = 292;
const FIN = 900;
const PY = 118;
const IO = Easing.inOut(Easing.cubic);

const hex = (r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");

const Cartao: React.FC<{ x: number; y: number; k: number; cor: string; f: number; o?: number }> = ({
  x, y, k, cor, f, o = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} opacity={o}>
    <rect x={-210} y={-82} width={420} height={164} rx={14} fill={KIN.bg} stroke={cor} strokeWidth={5} />
    <rect x={-210} y={-82} width={420} height={164} rx={14} fill={`${cor}14`} />
    <path d="M -178 -44 l 18 14 l -18 14" fill="none" stroke={cor} strokeWidth={5} strokeLinecap="round"
          strokeLinejoin="round" />
    <line x1={-136} y1={-30} x2={150} y2={-30} stroke={cor} strokeWidth={5} strokeLinecap="round" />
    <line x1={-178} y1={8} x2={120} y2={8} stroke={cor} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
    <line x1={-178} y1={44} x2={40} y2={44} stroke={cor} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
    <rect x={54} y={30} width={12} height={28} fill={cor} opacity={Math.floor(f / 8) % 2 ? 1 : 0.15} />
  </g>
);

const Agente: React.FC<{ x: number; y: number; r: number; cor: string; f: number; i?: number; s?: number }> = ({
  x, y, r, cor, f, i = 0, s = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <polygon points={hex(r)} fill={KIN.bg} stroke={cor} strokeWidth={5} />
    <polygon points={hex(r)} fill={`${cor}20`} />
    <circle r={r * 0.22} fill={cor} opacity={0.55 + 0.45 * Math.sin(f * 0.3 + i * 1.9)} />
    <polygon points={hex(r * 0.55)} fill="none" stroke={cor} strokeWidth={3} opacity={0.6}
             transform={`rotate(${f * 1.5 + i * 40})`} />
  </g>
);

export const MotionMesmoPromptNasDuas: React.FC<MesmoPromptNasDuasProps> = (p) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = (at: number, c = { damping: 10, mass: 0.6, stiffness: 190 }) =>
    spring({ frame: f - at, fps, config: c });
  const rot = (at: number, d = 7) => interpolate(f, [at, at + d], [0, 1], clamp);
  const ip = (a: number, b: number, e = IO) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });

  const iMesmo = useImpact(f, fps, p.fMesmo, { shake: 2.4 });
  const iFim = useImpact(f, fps, p.fFinal, { shake: 4.2 });
  const shX = iMesmo.shakeX + iFim.shakeX;
  const shY = iMesmo.shakeY + iFim.shakeY;

  const raias = ip(p.fDuas, p.fDuas + 16);
  const corL = f >= p.fOpenBot ? KIN.cyan : "#66768C";
  const corR = f >= p.fPaperclip ? KIN.gold : "#66768C";
  const lupa = sp(p.fPesquisa);
  const chegada = ip(p.fTema, p.fTema + 14);
  const fim = f >= p.fFinal;
  const corFin = fim ? KIN.green : KIN.paper;

  const split = ip(p.fPrompt, p.fDois + 6);
  const copiaVis = f >= p.fPrompt;
  const cx = (dir: number) => 960 + (dir * (RX - 960)) * split;
  const cyL = PY + (470 - PY) * split;
  const cyR = PY + (470 - PY) * split;
  const mesmoPop = sp(p.fMesmo);

  const chat = sp(p.fCada, { damping: 12, mass: 0.6, stiffness: 170 });
  const chatOn = f >= p.fCada;

  const tar = sp(p.fNasceu, { damping: 12, mass: 0.6, stiffness: 170 });
  const tarOn = f >= p.fNasceu;
  const AG = [-200, 0, 200];

  const corre = ip(p.fComparar, p.fFinal, Easing.in(Easing.quad));
  const runY = (y0: number) => y0 + (FIN - y0) * corre;

  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <Vignette color={fim ? KIN.green : KIN.gold} />
      <svg viewBox="0 0 1920 1080" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="mpGlow" filterUnits="userSpaceOnUse" x={-200} y={-200} width={2320} height={1480}>
            <feGaussianBlur stdDeviation={5} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g transform={`translate(${shX} ${shY})`}>
          <g filter="url(#mpGlow)">
            {[[LX, corL], [RX, corR]].map(([x, cor], i) => (
              <g key={i}>
                <rect x={(x as number) - HW} y={TOPY} width={HW * 2} height={FIN - TOPY} rx={18} fill="none"
                      stroke={"#66768C"} strokeWidth={3} strokeDasharray="10 12" strokeDashoffset={-f * 0.6} />
                <rect x={(x as number) - HW} y={TOPY} width={HW * 2} height={FIN - TOPY} rx={18}
                      fill={`${cor as string}0C`} stroke={cor as string} strokeWidth={4} pathLength={1}
                      strokeDasharray={1} strokeDashoffset={1 - raias} opacity={raias > 0 ? 1 : 0} />
              </g>
            ))}
            {raias > 0
              ? [LX, RX].map((x, i) => (
                  <path key={i} d={`M 960 ${PY + 82} L 960 ${PY + 122} L ${x} ${PY + 122} L ${x} ${TOPY}`}
                        fill="none" stroke={i ? corR : corL} strokeWidth={3} opacity={0.7} pathLength={1}
                        strokeDasharray={1} strokeDashoffset={1 - raias} />
                ))
              : null}

            {chegada > 0 ? (
              <g>
                <line x1={150} y1={FIN} x2={150 + 1620 * chegada} y2={FIN} stroke={corFin} strokeWidth={6} />
                {Array.from({ length: 27 }, (_, i) =>
                  i / 27 < chegada ? (
                    <rect key={i} x={150 + i * 60} y={FIN + (((i + Math.floor(f / 10)) % 2) ? 8 : 26)} width={60}
                          height={18} fill={corFin} opacity={fim ? 0.9 : 0.45} />
                  ) : null,
                )}
              </g>
            ) : null}

            <Cartao x={960} y={PY} k={1 + 0.06 * Math.sin(Math.min(mesmoPop, 1) * Math.PI)}
                    cor={KIN.paper} f={f} />
            {f >= p.fPesquisa && f < p.fPrompt ? (
              <g transform={`translate(${960 + 120 * Math.sin(f * 0.07)} ${PY + 6 + 26 * Math.sin(f * 0.11)}) scale(${Math.min(lupa, 1.1)})`}>
                <circle r={42} fill={`${KIN.gold}22`} stroke={KIN.gold} strokeWidth={6} />
                <line x1={30} y1={30} x2={70} y2={70} stroke={KIN.gold} strokeWidth={9} strokeLinecap="round" />
              </g>
            ) : null}

            {copiaVis && !chatOn ? <Cartao x={cx(-1)} y={cyL} k={0.72} cor={KIN.paper} f={f} /> : null}
            {copiaVis && !tarOn ? <Cartao x={cx(1)} y={cyR} k={0.72} cor={KIN.paper} f={f} /> : null}
            {f >= p.fDois ? (
              <g transform={`translate(960 450) scale(${Math.min(sp(p.fDois), 1.15)})`}
                 opacity={interpolate(f, [p.fComparar - 8, p.fComparar], [1, 0], clamp)}>
                <line x1={-34} y1={-14} x2={34} y2={-14} stroke={KIN.paper} strokeWidth={9} strokeLinecap="round" />
                <line x1={-34} y1={14} x2={34} y2={14} stroke={KIN.paper} strokeWidth={9} strokeLinecap="round" />
              </g>
            ) : null}

            {chatOn ? (
              <g>
                <g transform={`translate(${LX} 470) scale(${0.85 + 0.15 * chat})`}>
                  <path d="M -150 -60 h 300 a 28 28 0 0 1 28 28 v 64 a 28 28 0 0 1 -28 28 h -110 l -40 44 l 0 -44 h -150 a 28 28 0 0 1 -28 -28 v -64 a 28 28 0 0 1 28 -28 z"
                        fill={`${KIN.cyan}18`} stroke={KIN.cyan} strokeWidth={5} strokeLinejoin="round" />
                  <path d="M -136 -22 l 16 12 l -16 12" fill="none" stroke={KIN.cyan} strokeWidth={5}
                        strokeLinecap="round" strokeLinejoin="round" />
                  <line x1={-96} y1={-10} x2={120} y2={-10} stroke={KIN.cyan} strokeWidth={5} strokeLinecap="round" />
                  <line x1={-136} y1={26} x2={60} y2={26} stroke={KIN.cyan} strokeWidth={5} strokeLinecap="round"
                        opacity={0.7} />
                </g>
                <line x1={LX} y1={580} x2={LX} y2={640} stroke={KIN.cyan} strokeWidth={3} opacity={0.6} />
                {[0, 1].map((i) => {
                  const t = (f * 0.04 + i / 2) % 1;
                  return <circle key={i} cx={LX} cy={580 + 60 * (i ? 1 - t : t)} r={6} fill={KIN.paper} opacity={Math.min(chat, 1)} />;
                })}
                {corre > 0 ? (
                  <line x1={LX} y1={700} x2={LX} y2={runY(700)} stroke={KIN.cyan} strokeWidth={4} opacity={0.5}
                        strokeDasharray="4 12" strokeDashoffset={-f * 2} />
                ) : null}
              </g>
            ) : null}

            {f >= p.fOpenBot + 8 ? (
              <g opacity={chatOn ? 1 : 0.5}>
                <Agente x={LX} y={runY(700)} r={62} cor={KIN.cyan} f={chatOn ? f : f * 0.25}
                        s={Math.min(sp(p.fOpenBot + 8), 1.1) * (1 + 0.12 * Math.sin(Math.min(Math.max(sp(p.fCada + 6), 0), 1) * Math.PI))} />
              </g>
            ) : null}

            {f >= p.fPaperclip + 8 ? (
              <g opacity={tarOn ? 1 : 0.5}>
                <Agente x={RX} y={620} r={62} cor={KIN.gold} f={tarOn ? f : f * 0.25}
                        s={Math.min(sp(p.fPaperclip + 8), 1.1) * (1 + 0.12 * Math.sin(Math.min(Math.max(sp(p.fNasceu + 5), 0), 1) * Math.PI))} />
                <path d={`M ${RX - 30} 548 l 10 -26 l 20 20 l 20 -20 l 10 26 z`} fill={`${KIN.gold}40`} stroke={KIN.gold}
                      strokeWidth={4} strokeLinejoin="round" />
                {AG.map((dx, i) => {
                  const at = p.fPaperclip + 14 + i * 4;
                  if (f < at) return null;
                  const ay = runY(795);
                  return (
                    <g key={i}>
                      <path d={`M ${RX} 682 L ${RX} 716 L ${RX + dx} 716 L ${RX + dx} 752`} fill="none"
                            stroke={KIN.gold} strokeWidth={3} opacity={0.6} />
                      {corre > 0 ? (
                        <line x1={RX + dx} y1={795} x2={RX + dx} y2={ay} stroke={KIN.gold} strokeWidth={4}
                              opacity={0.5} strokeDasharray="4 12" strokeDashoffset={-f * 2} />
                      ) : null}
                      <Agente x={RX + dx} y={ay} r={42} cor={KIN.gold} f={tarOn ? f : f * 0.25} i={i + 1}
                              s={Math.min(sp(at), 1.1)} />
                    </g>
                  );
                })}
              </g>
            ) : null}

            {tarOn ? (
              <g>
                <g transform={`translate(${RX} 452) scale(${0.85 + 0.15 * tar})`}>
                  <rect x={-150} y={-56} width={300} height={112} rx={10} fill={`${KIN.gold}18`} stroke={KIN.gold}
                        strokeWidth={5} />
                  <rect x={-128} y={-30} width={34} height={34} rx={6} fill="none" stroke={KIN.gold} strokeWidth={4} />
                  <line x1={-76} y1={-14} x2={120} y2={-14} stroke={KIN.gold} strokeWidth={5} strokeLinecap="round" />
                  <line x1={-128} y1={26} x2={70} y2={26} stroke={KIN.gold} strokeWidth={5} strokeLinecap="round"
                        opacity={0.7} />
                  <path d="M 96 -56 l 0 -22 l 40 0 l 0 22" fill="none" stroke={KIN.gold} strokeWidth={4} />
                </g>
                {AG.map((dx, i) => {
                  const t = (f * 0.035 + i / 3) % 1;
                  return (
                    <circle key={i} cx={RX + dx * Math.min(1, t * 1.6)} cy={t < 0.625 ? 716 : 716 + 36 * ((t - 0.625) / 0.375)}
                            r={6} fill={KIN.paper} />
                  );
                })}
              </g>
            ) : null}

            {f >= p.fComparar ? (
              <g opacity={rot(p.fComparar) * interpolate(f, [p.fFinal - 14, p.fFinal - 2], [1, 0], clamp)}>
                <line x1={LX + HW + 14} y1={runY(700)} x2={RX - HW - 14} y2={runY(700)} stroke={KIN.paper}
                      strokeWidth={4} strokeDasharray="8 10" strokeDashoffset={-f} />
                <path d={`M ${LX + HW + 34} ${runY(700) - 16} l -22 16 l 22 16 M ${RX - HW - 34} ${runY(700) - 16} l 22 16 l -22 16`}
                      fill="none" stroke={KIN.paper} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            ) : null}
          </g>

          <Rot t={p.rotuloEsq} x={LX} y={TOPY + 50} fs={46} anchor="middle" fill={KIN.cyan} o={rot(p.fOpenBot, 5)} />
          <Rot t={p.rotuloDir} x={RX} y={TOPY + 50} fs={46} anchor="middle" fill={KIN.gold} o={rot(p.fPaperclip, 5)} />
          <Rot t={p.rotuloChegada} x={960} y={FIN + 96} fs={72 * (fim ? 0.85 + 0.15 * Math.min(sp(p.fFinal), 1.2) : 1)}
               anchor="middle" fill={corFin} o={rot(p.fTema + 4, 6)} />
          <Rot t={p.rotuloPrompt} x={1210} y={PY} fs={44 * (0.85 + 0.15 * Math.min(mesmoPop, 1.1))} anchor="start"
               fill={KIN.paper} o={rot(p.fMesmo, 4)} />
        </g>
      </svg>

      {fim ? (
        <>
          <div style={{ position: "absolute", left: LX, top: FIN, width: 0, height: 0 }}>
            <Ricochet frame={f} fps={fps} impactFrame={p.fFinal} colors={[KIN.green, KIN.cyan]} count={14} spread={220} />
          </div>
          <div style={{ position: "absolute", left: RX, top: FIN, width: 0, height: 0 }}>
            <Ricochet frame={f} fps={fps} impactFrame={p.fFinal} colors={[KIN.green, KIN.gold]} count={14} spread={220} />
          </div>
        </>
      ) : null}
      {iMesmo.flash > 0.004 ? <Flash opacity={iMesmo.flash * 0.5} color={KIN.paper} at="50% 12%" /> : null}
      {iFim.flash > 0.004 ? <Flash opacity={iFim.flash * 0.8} color={KIN.green} at="50% 84%" /> : null}
    </AbsoluteFill>
  );
};

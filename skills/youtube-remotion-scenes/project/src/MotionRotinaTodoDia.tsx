import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

const BEATS = [47, 82, 123, 172, 223, 303, 345, 396, 458, 504, 524, 540];
export const rotinaTodoDiaSchema = z.object({
  durF: z.number().int().default(568),
  beats: z.array(z.number()).default(BEATS),
  rotuloTodoDia: z.string().default("TODO DIA"),
  rotuloGatilho: z.string().default("GATILHO"),
  rotuloHora: z.string().default("18H"),
  rotuloRelatorio: z.string().default("RELATÓRIO"),
});
export type RotinaTodoDiaProps = z.infer<typeof rotinaTodoDiaSchema>;
export const rotinaTodoDiaDefaults: RotinaTodoDiaProps = {
  durF: 568, beats: BEATS, rotuloTodoDia: "TODO DIA", rotuloGatilho: "GATILHO", rotuloHora: "18H",
  rotuloRelatorio: "RELATÓRIO",
};

const DIA = { x0: 560, y: 70, w: 150, h: 140, gap: 20 };
const REL = { x: 330, y: 650, r: 175 };
const GAT = { x: 690, y: 650, r: 78 };
const AG = { x: 1090, y: 720, r: 108 };
const CARDS = { x: 860, y: 330, w: 140, h: 100, gap: 20 };
const PILHA = { x: 1610, y: 760, w: 230, h: 290 };
const hex = (r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  }).join("") + "Z";

export const MotionRotinaTodoDia: React.FC<RotinaTodoDiaProps> = ({
  beats, rotuloTodoDia, rotuloGatilho, rotuloHora, rotuloRelatorio,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [fTodo, fPesq, fVid, fRel, fRef, fTodo2, fDia3, fTrig, fGat, fSem, fHora, fExec] = beats;

  const disparos = [fTodo2, fDia3, fTrig + 14, fGat, fExec];
  const pousos = [fRel + 4, ...disparos.map((d) => d + 24)];
  const feitos = pousos.filter((p) => frame >= p).length;
  const ultimoPouso = pousos.filter((p) => frame >= p).pop() ?? -99;

  const impH = useImpact(frame, fps, fHora, { shake: 6 });
  const impG = useImpact(frame, fps, fGat, { shake: 4 });
  const impR = useImpact(frame, fps, fRel + 4, { shake: 3 });
  const sx = impH.shakeX + impG.shakeX + impR.shakeX;
  const sy = impH.shakeY + impG.shakeY + impR.shakeY;

  const crava = interpolate(frame, [fHora - 6, fHora], [0, 1], { ...clamp, easing: SNAP });
  const angMin = (frame * 14) % 360;
  const angHor = (frame * 1.6) % 360;
  const minuto = angMin + (360 - angMin) * crava;
  const hora = angHor + (180 - angHor) * crava;

  const lupaOn = interpolate(frame, [fPesq, fPesq + 8], [0, 1], { ...clamp, easing: SNAP });
  const lupaX = CARDS.x + 70 + (Math.sin(frame * 0.11) * 0.5 + 0.5) * (2 * (CARDS.w + CARDS.gap));
  const lupaY = CARDS.y + 50 + Math.sin(frame * 0.23) * 14;
  const gatOn = interpolate(frame, [fTrig, fTrig + 8], [0, 1], { ...clamp, easing: SNAP });
  const semana = interpolate(frame, [fSem, fSem + 10], [0, 1], { ...clamp, easing: OUT });
  const rot = (f: number) => interpolate(frame, [f, f + 7], [0, 1], { ...clamp, easing: SNAP });

  const pulsoDe = disparos.map((d) => interpolate(frame, [d, d + 12], [0, 1], clamp)).find((t) => t > 0 && t < 1);
  const agPulso = 1 + Math.max(...disparos.map((d) => interpolate(frame, [d + 10, d + 14, d + 24], [0, 0.14, 0], clamp))) +
    Math.sin(frame * 0.16) * 0.015;

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.gold} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="rtd-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
            <feGaussianBlur stdDeviation={3.5} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g transform={`translate(${sx} ${sy})`}>
          <g filter="url(#rtd-glow)">
            {Array.from({ length: 7 }, (_, i) => {
              const x = DIA.x0 + i * (DIA.w + DIA.gap);
              const fds = i >= 5;
              const feito = !fds && feitos > i;
              const atual = !fds && (feitos - 1) % 5 === i && feitos > 0;
              const bate = atual ? interpolate(frame - ultimoPouso, [0, 4, 16], [0.22, 0.22, 0], clamp) : 0;

              const varre = frame >= fTodo && frame < fRel
                ? Math.max(0, 1 - Math.abs((((frame - fTodo) / 7) % 5) - i))
                : 0;
              const cor = fds ? KIN.grid : feito ? KIN.gold : KIN.ink;
              return (
                <g key={i} opacity={fds ? 1 - semana * 0.55 : 1}
                   transform={`translate(${x + DIA.w / 2} ${DIA.y + DIA.h / 2}) scale(${1 + bate + varre * 0.08}) translate(${-DIA.w / 2} ${-DIA.h / 2})`}>
                  <rect x={0} y={0} width={DIA.w} height={DIA.h} rx={16} fill={feito ? KIN.gold : KIN.grid}
                        fillOpacity={feito ? 0.16 : 0.2 + varre * 0.5} stroke={varre > 0.3 ? KIN.paper : cor}
                        strokeWidth={atual ? 7 : 4.5} strokeDasharray={fds ? "12 10" : undefined} />
                  <line x1={0} y1={34} x2={DIA.w} y2={34} stroke={cor} strokeWidth={4} opacity={0.7} />
                  {feito ? (
                    <path d="M44 88L68 110L110 62" fill="none" stroke={KIN.gold} strokeWidth={9}
                          strokeLinecap="round" strokeLinejoin="round" />
                  ) : null}
                  {fds && semana > 0 ? (
                    <path d="M52 64L98 110M98 64L52 110" stroke={KIN.red} strokeWidth={7} strokeLinecap="round" opacity={semana} />
                  ) : null}
                </g>
              );
            })}
            {semana > 0 ? (
              <path d={`M${DIA.x0} ${DIA.y + DIA.h + 22}v20h${(5 * DIA.w + 4 * DIA.gap) * semana}v-20`}
                    fill="none" stroke={KIN.gold} strokeWidth={5} strokeLinecap="round" />
            ) : null}

            <g transform={`translate(${REL.x} ${REL.y}) scale(${1 + impH.pulse * 1.2})`}>
              <circle cx={0} cy={0} r={REL.r} fill={KIN.grid} fillOpacity={0.2} stroke={crava > 0.5 ? KIN.gold : KIN.ink} strokeWidth={7} />
              {Array.from({ length: 12 }, (_, i) => (
                <line key={i} x1={0} y1={-REL.r + 14} x2={0} y2={-REL.r + (i % 3 ? 30 : 46)} stroke={KIN.ink}
                      strokeWidth={i % 3 ? 4 : 7} strokeLinecap="round" transform={`rotate(${i * 30})`} />
              ))}
              <line x1={0} y1={0} x2={0} y2={-REL.r + 40} stroke={KIN.paper} strokeWidth={6} strokeLinecap="round" transform={`rotate(${minuto})`} />
              <line x1={0} y1={0} x2={0} y2={-REL.r + 82} stroke={KIN.gold} strokeWidth={10} strokeLinecap="round" transform={`rotate(${hora})`} />
              <circle cx={0} cy={0} r={11} fill={KIN.gold} />
            </g>

            <line x1={REL.x + REL.r} y1={REL.y} x2={AG.x - AG.r} y2={AG.y - 30} stroke={KIN.grid} strokeWidth={5}
                  strokeDasharray="14 12" strokeDashoffset={-frame * 1.5} opacity={0.4 + gatOn * 0.6} />
            {pulsoDe !== undefined ? (
              <circle cx={REL.x + REL.r + (AG.x - AG.r - REL.x - REL.r) * pulsoDe} cy={REL.y + (AG.y - 30 - REL.y) * pulsoDe}
                      r={15} fill={KIN.gold} />
            ) : null}

            {gatOn > 0 ? (
              <g transform={`translate(${GAT.x} ${GAT.y + 18}) scale(${gatOn * (1 + impG.pulse * 1.4 + (pulsoDe !== undefined ? 0.12 : 0))})`}>
                <circle cx={0} cy={0} r={GAT.r} fill={KIN.bg} stroke={KIN.gold} strokeWidth={7} />
                <path d="M10 -50L-28 8L-2 8L-12 50L28 -10L2 -10Z" fill={KIN.gold} fillOpacity={0.25} stroke={KIN.gold}
                      strokeWidth={5} strokeLinejoin="round" />
              </g>
            ) : null}

            {[0, 1, 2].map((k) => {
              const t = interpolate(frame, [fVid - 8 + k * 4, fVid + k * 4], [0, 1], { ...clamp, easing: SNAP });
              const x = CARDS.x + k * (CARDS.w + CARDS.gap);
              const sob = Math.abs(lupaX - (x + CARDS.w / 2)) < 70 && lupaOn > 0.5;
              return (
                <g key={k}>
                  <rect x={x} y={CARDS.y} width={CARDS.w} height={CARDS.h} rx={12} fill="none" stroke={KIN.grid}
                        strokeWidth={4} strokeDasharray="10 8" opacity={1 - t} />
                  {t > 0 ? (
                    <g opacity={Math.min(1, t)} transform={`translate(${x + CARDS.w / 2} ${CARDS.y + CARDS.h / 2}) scale(${t * (sob ? 1.1 : 1)})`}>
                      <rect x={-CARDS.w / 2} y={-CARDS.h / 2} width={CARDS.w} height={CARDS.h} rx={12}
                            fill={KIN.grid} fillOpacity={0.3} stroke={sob ? KIN.cyan : KIN.ink} strokeWidth={4.5} />
                      <path d="M-34 -16L-8 0L-34 16Z" fill={KIN.red} />
                      {[0, 1, 2].map((b) => {
                        const h = 14 + b * 14 + Math.sin(frame * 0.2 + k + b) * 5;
                        return <rect key={b} x={10 + b * 17} y={26 - h} width={11} height={h} fill={KIN.green} />;
                      })}
                    </g>
                  ) : null}
                </g>
              );
            })}
            {lupaOn > 0 ? (
              <line x1={AG.x} y1={AG.y - AG.r} x2={lupaX} y2={lupaY + 58} stroke={KIN.cyan} strokeWidth={3.5}
                    strokeDasharray="6 10" strokeDashoffset={-frame * 2} opacity={0.7 * lupaOn} />
            ) : null}
            {lupaOn > 0 ? (
              <g transform={`translate(${lupaX} ${lupaY}) scale(${lupaOn})`}>
                <circle cx={0} cy={0} r={52} fill={KIN.cyan} fillOpacity={0.1} stroke={KIN.cyan} strokeWidth={8} />
                <line x1={38} y1={38} x2={84} y2={84} stroke={KIN.cyan} strokeWidth={12} strokeLinecap="round" />
              </g>
            ) : null}

            <g transform={`translate(${AG.x} ${AG.y}) scale(${agPulso})`}>
              <path d={hex(AG.r)} fill={KIN.cyan} fillOpacity={0.1} stroke={KIN.cyan} strokeWidth={7} strokeLinejoin="round" />
              <path d={hex(AG.r * 0.56)} fill="none" stroke={KIN.cyan} strokeWidth={3.5} opacity={0.6}
                    transform={`rotate(${frame * 1.2})`} />
              <circle cx={0} cy={0} r={16 + Math.sin(frame * 0.3) * 3} fill={KIN.cyan} />
            </g>

            <rect x={PILHA.x - PILHA.w / 2 - 14} y={PILHA.y + PILHA.h / 2 + 6} width={PILHA.w + 28} height={8} rx={4} fill={KIN.grid} />
            {pousos.map((p, k) => {
              const t = interpolate(frame, [p - 16, p], [0, 1], { ...clamp, easing: OUT });
              if (t <= 0) return null;
              const tx = PILHA.x + k * 9;
              const ty = PILHA.y - k * 26;
              const x = AG.x + (tx - AG.x) * t;
              const y = AG.y + (ty - AG.y) * t - Math.sin(t * Math.PI) * 170;
              const s = 0.25 + 0.75 * t;
              const escreve = k === 0 ? interpolate(frame, [fRef, fRef + 30], [0.35, 1], clamp) : 1;
              const topo = k === feitos - 1 || t < 1;
              return (
                <g key={k} transform={`translate(${x} ${y}) rotate(${(1 - t) * -40 + (k % 2 ? 2.5 : -2.5)}) scale(${s})`}>
                  <rect x={-PILHA.w / 2} y={-PILHA.h / 2} width={PILHA.w} height={PILHA.h} rx={14} fill={KIN.bg}
                        stroke={topo ? KIN.green : KIN.ink} strokeWidth={6} />
                  {[0, 1, 2, 3, 4].map((l) => (
                    <line key={l} x1={-PILHA.w / 2 + 30} x2={-PILHA.w / 2 + 30 + (PILHA.w - 60) * (l % 2 ? 0.7 : 1) * Math.min(1, escreve * 5 - l * 0.8 > 0 ? escreve * 5 - l * 0.8 : 0)}
                          y1={-PILHA.h / 2 + 56 + l * 46} y2={-PILHA.h / 2 + 56 + l * 46}
                          stroke={topo ? KIN.green : KIN.ink} strokeWidth={6} strokeLinecap="round" opacity={0.8} />
                  ))}
                </g>
              );
            })}
          </g>

          {[
            { t: rotuloTodoDia, f: fTodo, x: 300, y: DIA.y + DIA.h / 2, fs: 62, c: KIN.paper },
            { t: rotuloRelatorio, f: fRel, x: PILHA.x, y: 1000, fs: 54, c: KIN.green },
            { t: rotuloGatilho, f: fGat, x: GAT.x, y: GAT.y + 150, fs: 52, c: KIN.gold },
            { t: rotuloHora, f: fHora, x: REL.x, y: REL.y + REL.r + 86, fs: 104, c: KIN.gold },
          ].map((l) =>
            rot(l.f) > 0 ? (
              <text key={l.t} x={0} y={0} textAnchor="middle" dominantBaseline="central" fontFamily={SANS}
                    fontWeight={800} fontSize={l.fs} fill={l.c} stroke={KIN.bg} strokeWidth={8} paintOrder="stroke"
                    transform={`translate(${l.x} ${l.y}) scale(${rot(l.f)})`}>
                {l.t}
              </text>
            ) : null,
          )}
        </g>
      </svg>
      {frame >= fHora && frame < fHora + 28 ? (
        <div style={{ position: "absolute", left: REL.x, top: REL.y, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={fHora} colors={[KIN.gold, KIN.paper]} count={16} spread={260} />
        </div>
      ) : null}
      {impH.flash > 0.004 ? <Flash opacity={impH.flash * 0.7} color={KIN.gold} at="17% 60%" /> : null}
    </AbsoluteFill>
  );
};

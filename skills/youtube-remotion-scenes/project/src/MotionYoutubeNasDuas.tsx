import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, useImpact, Vignette } from "./fx";
import { AUREOLA, MORTO, Rot } from "./kitB3";

export const youtubeNasDuasSchema = z.object({
  durF: z.number().int().default(343),
  beats: z.array(z.number().int()).default([57, 79, 99, 128, 160, 182, 195, 247, 297]),
});
export type YoutubeNasDuasProps = z.infer<typeof youtubeNasDuasSchema>;
export const youtubeNasDuasDefaults: YoutubeNasDuasProps = {
  durF: 343,
  beats: [57, 79, 99, 128, 160, 182, 195, 247, 297],
};

type P = { x: number; y: number };
const bz = (a: P, b: P, c: P, d: P, t: number): P => {
  const u = 1 - t;
  return {
    x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
    y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y,
  };
};
const CH = { x: 960, y: 200, w: 380, h: 220 };
const BOX = { w: 520, h: 300, y: 800 };
const SIDES = [
  { s: -1, cx: 480, nome: "OPENBOT" },
  { s: 1, cx: 1440, nome: "PAPERCLIP" },
];
const cabo = (s: number, cx: number): [P, P, P, P] => [
  { x: 960 + s * 90, y: CH.y + CH.h / 2 + 8 },
  { x: 960 + s * 90, y: 520 },
  { x: cx, y: 470 },
  { x: cx, y: BOX.y - BOX.h / 2 - 8 },
];

const Glifo: React.FC<{ k: number; cor: string }> = ({ k, cor }) =>
  k % 2 === 0 ? (
    <g>
      {[0, 1, 2].map((i) => (
        <rect key={i} x={-17 + i * 13} y={12 - (10 + i * 9)} width={9} height={10 + i * 9} fill={cor} />
      ))}
    </g>
  ) : (
    <g fill="none" stroke={cor} strokeWidth={4} strokeLinecap="round">
      <circle cx={0} cy={-8} r={8} fill={cor} />
      <path d="M-15 16A15 13 0 0 1 15 16" />
    </g>
  );

export const MotionYoutubeNasDuas: React.FC<YoutubeNasDuasProps> = ({ durF, beats }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [fCon, fApi, fCanal, fDuas, fAcesso, fDados, fAnal, fPub, fUnidas] = beats;
  const at = (f: number, d = 10, e = OUT) => interpolate(frame, [f, f + d], [0, 1], { ...clamp, easing: e });

  const iPlug = useImpact(frame, fps, fDuas, { shake: 4 });
  const iUni = useImpact(frame, fps, fUnidas, { shake: 3.4 });
  const sx = iPlug.shakeX + iUni.shakeX;
  const sy = iPlug.shakeY + iUni.shakeY;

  const desce = interpolate(frame, [fCon, fDuas], [0, 1], { ...clamp, easing: Easing_inOut });
  const ligado = at(fDuas, 8);
  const corBox = interpolateColors(ligado, [0, 1], [MORTO, KIN.cyan]);
  const vivo = 1 + 0.03 * Math.sin(frame * 0.22);
  const canalOn = at(fCanal, 8, SNAP);
  const uni = at(fUnidas - 14, 14);
  const fim = Math.max(1, durF);

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.gold} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="ynd-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
            <feGaussianBlur stdDeviation={3.2} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g transform={`translate(${sx} ${sy})`}>
          <g filter="url(#ynd-glow)">
            {SIDES.map(({ s, cx }) => {
              const [a, b, c, d] = cabo(s, cx);
              const dPath = `M${a.x} ${a.y}C${b.x} ${b.y} ${c.x} ${c.y} ${d.x} ${d.y}`;
              const ponta = bz(a, b, c, d, desce);
              return (
                <g key={s}>
                  <path d={dPath} fill="none" stroke={KIN.grid} strokeWidth={3} strokeDasharray="4 14" />
                  <path d={dPath} fill="none" stroke={KIN.gold} strokeWidth={7} strokeLinecap="round"
                        pathLength={1} strokeDasharray={`${desce} 1`} />
                  {frame >= fCon ? (
                    <g transform={`translate(${ponta.x} ${ponta.y})`}>
                      <rect x={-22} y={-14} width={44} height={30} rx={6} fill={KIN.bg} stroke={KIN.gold} strokeWidth={5} />
                      <path d="M-9 16L-9 30M9 16L9 30" stroke={KIN.gold} strokeWidth={5} strokeLinecap="round" />
                    </g>
                  ) : null}
                  {frame >= fAcesso
                    ? [0, 1, 2, 3].map((k) => {
                        const age = frame - fAcesso - k * 13;
                        if (age < 0) return null;
                        const t = (age % 52) / 52;
                        const p = bz(a, b, c, d, t);
                        return (
                          <g key={k} transform={`translate(${p.x} ${p.y}) scale(${1.25})`}
                             opacity={Math.min(1, t * 8, (1 - t) * 8)}>
                            <circle r={27} fill={KIN.bg} stroke={KIN.green} strokeWidth={3} />
                            <Glifo k={k + (s > 0 ? 1 : 0)} cor={KIN.green} />
                          </g>
                        );
                      })
                    : null}
                </g>
              );
            })}

            <g transform={`translate(${CH.x} ${CH.y}) scale(${vivo + iPlug.pulse * 0.4 + canalOn * 0.04})`}>
              <rect x={-CH.w / 2} y={-CH.h / 2} width={CH.w} height={CH.h} rx={22}
                    fill={KIN.bg} stroke={KIN.gold} strokeWidth={7} />
              <rect x={-CH.w / 2 + 22} y={CH.h / 2 - 34} width={CH.w - 44} height={7} rx={3} fill={KIN.grid} />
              <rect x={-CH.w / 2 + 22} y={CH.h / 2 - 34} height={7} rx={3} fill={KIN.gold}
                    width={(CH.w - 44) * ((frame % 120) / 120)} />
              <path d="M-34 -52L52 -8L-34 36Z" fill={KIN.gold} fillOpacity={0.25 + 0.75 * canalOn}
                    stroke={KIN.gold} strokeWidth={6} strokeLinejoin="round" />
            </g>

            {SIDES.map(({ s, cx }) => {
              const pulso = 1 + iPlug.pulse * 0.5 + iUni.pulse * 0.4;
              return (
                <g key={s} transform={`translate(${cx} ${BOX.y}) scale(${pulso})`}>
                  <rect x={-BOX.w / 2} y={-BOX.h / 2} width={BOX.w} height={BOX.h} rx={26}
                        fill={corBox} fillOpacity={0.07} stroke={corBox} strokeWidth={6} />
                  <rect x={-34} y={-BOX.h / 2 - 10} width={68} height={20} rx={6} fill={KIN.bg} stroke={corBox} strokeWidth={5} />
                  {s < 0 ? (
                    <g transform="translate(-196 -92)" fill="none" stroke={corBox} strokeWidth={5}>
                      <circle r={20} />
                      <circle r={6} fill={corBox} />
                    </g>
                  ) : (
                    <g transform="translate(-210 -92)" fill="none" stroke={corBox} strokeWidth={5}>
                      <circle cy={-14} r={10} />
                      <path d="M0 -4L0 6M-20 6L20 6M-20 6L-20 14M20 6L20 14M0 6L0 14" />
                      <circle cx={-20} cy={20} r={5} fill={corBox} /><circle cy={20} r={5} fill={corBox} />
                      <circle cx={20} cy={20} r={5} fill={corBox} />
                    </g>
                  )}
                  <line x1={-BOX.w / 2 + 30} y1={-50} x2={BOX.w / 2 - 30} y2={-50} stroke={corBox} strokeWidth={3} opacity={0.5} />
                  {[0, 1, 2, 3].map((i) => {
                    const h = [54, 92, 70, 128][i] * at(fAnal + i * 4, 12, SNAP) * (1 + 0.06 * Math.sin(frame * 0.2 + i));
                    return (
                      <rect key={i} x={-200 + i * 48} y={122 - h} width={34} height={Math.max(0, h)} rx={4}
                            fill={KIN.green} fillOpacity={0.35} stroke={KIN.green} strokeWidth={4} />
                    );
                  })}
                  <line x1={-212} y1={124} x2={-10} y2={124} stroke={corBox} strokeWidth={4} opacity={ligado} />
                  {[0, 1, 2].map((i) => {
                    const o = at(fPub + i * 5, 8, SNAP);
                    if (o <= 0) return null;
                    return (
                      <g key={i} transform={`translate(${62 + i * 68} ${62 - (1 - o) * 30}) scale(${o})`}
                         fill="none" stroke={KIN.gold} strokeWidth={5} strokeLinecap="round" opacity={o}>
                        <circle cy={-22} r={17} />
                        <path d="M-28 58L-28 40A28 28 0 0 1 28 40L28 58" />
                      </g>
                    );
                  })}
                </g>
              );
            })}

            {uni > 0 ? (
              <g>
                {[-1, 1].map((s) => (
                  <line key={s} x1={960 + s * 220} y1={BOX.y} x2={960 + s * 220 * (1 - uni)} y2={BOX.y}
                        stroke={KIN.gold} strokeWidth={8} strokeLinecap="round" />
                ))}
                {frame >= fUnidas ? (
                  <circle cx={960} cy={BOX.y} r={20 + 5 * Math.sin(frame * 0.4)} fill={KIN.bg} stroke={KIN.gold} strokeWidth={6} />
                ) : null}
              </g>
            ) : null}
          </g>

          <Rot t="CANAL" x={CH.x + CH.w / 2 + 40} y={CH.y} fs={50} o={at(fCanal, 6)} fill={KIN.gold} />
          {SIDES.map(({ s, cx }) => {
            const [a, b, c, d] = cabo(s, cx);
            const m = bz(a, b, c, d, 0.5);
            return (
              <React.Fragment key={s}>
                <Rot t="API" x={m.x + s * 74} y={m.y - 56} fs={46} o={at(fApi, 6)} anchor={s < 0 ? "end" : "start"} fill={AUREOLA} />
                <Rot t={SIDES[s < 0 ? 0 : 1].nome} x={cx - 150} y={BOX.y - 92} fs={44} o={0.55 + 0.45 * ligado} fill={AUREOLA} />
              </React.Fragment>
            );
          })}
          <Rot t="DADOS" x={960} y={590} fs={56} anchor="middle" fill={KIN.green}
               o={at(fDados, 6) * (frame < fim ? 1 : 1)} />
        </g>
      </svg>

      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {SIDES.map(({ s, cx }) =>
          frame >= fDuas && frame < fDuas + 28 ? (
            <div key={s} style={{ position: "absolute", left: cx, top: BOX.y - BOX.h / 2, width: 0, height: 0 }}>
              <Ricochet frame={frame} fps={fps} impactFrame={fDuas} colors={[KIN.gold, KIN.cyan]} count={11} spread={130} />
            </div>
          ) : null,
        )}
        {frame >= fUnidas && frame < fUnidas + 28 ? (
          <div style={{ position: "absolute", left: 960, top: BOX.y, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={fUnidas} colors={[KIN.gold, KIN.green]} count={13} spread={150} />
          </div>
        ) : null}
      </div>
      {Math.max(iPlug.flash, iUni.flash) > 0.004 ? (
        <Flash opacity={Math.max(iPlug.flash, iUni.flash) * 0.6} color={KIN.gold} at="50% 70%" />
      ) : null}
    </AbsoluteFill>
  );
};

function Easing_inOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

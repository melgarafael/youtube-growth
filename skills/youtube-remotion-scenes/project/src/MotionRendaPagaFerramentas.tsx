import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, useImpact, Vignette } from "./fx";
import { AUREOLA, MORTO, Rot } from "./kitB3";

export const rendaPagaFerramentasSchema = z.object({
  durF: z.number().int().default(310),
  beats: z.array(z.number().int()).default([20, 34, 82, 98, 127, 145, 179, 207, 242, 269]),
});
export type RendaPagaFerramentasProps = z.infer<typeof rendaPagaFerramentasSchema>;
export const rendaPagaFerramentasDefaults: RendaPagaFerramentasProps = {
  durF: 310,
  beats: [20, 34, 82, 98, 127, 145, 179, 207, 242, 269],
};

const E = { cx: 960, cy: 520, rx: 560, ry: 330 };
const pt = (deg: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: E.cx + E.rx * Math.cos(a), y: E.cy + E.ry * Math.sin(a) };
};
const arco = (de: number, ate: number) => {
  const a = pt(de);
  const b = pt(ate);
  return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}A${E.rx} ${E.ry} 0 ${Math.abs(ate - de) > 180 ? 1 : 0} 1 ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
};
const A_CANAL = 180;
const A_CLAUDE = 320;
const A_ELEVEN = 400;
const CARD = { w: 400, h: 150 };

export const MotionRendaPagaFerramentas: React.FC<RendaPagaFerramentasProps> = ({ durF, beats }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [fPagar, fFerr, fRenda, fYt, fPaga1, fClaude, fPaga2, fEleven, fDin, fReinv] = beats;
  const at = (f: number, d = 10, e = OUT) => interpolate(frame, [f, f + d], [0, 1], { ...clamp, easing: e });

  const i1 = useImpact(frame, fps, fClaude, { shake: 3.6 });
  const i2 = useImpact(frame, fps, fEleven, { shake: 3.6 });
  const i3 = useImpact(frame, fps, fReinv, { shake: 4.2 });
  const sx = i1.shakeX + i2.shakeX + i3.shakeX;
  const sy = i1.shakeY + i2.shakeY + i3.shakeY;
  const flash = Math.max(i1.flash, i2.flash, i3.flash);

  const canal = pt(A_CANAL);
  const cards = [
    { nome: "CLAUDE", ang: A_CLAUDE, fOn: fClaude, fCoin: fPaga1, imp: i1 },
    { nome: "ELEVENLABS", ang: A_ELEVEN, fOn: fEleven, fCoin: fPaga2, imp: i2 },
  ];
  const volta = at(fDin, fReinv - fDin);
  const gira = frame >= fReinv ? (frame - fReinv) * 2.4 : 0;
  const renda = at(fRenda, 12);
  const vivo = 1 + 0.03 * Math.sin(frame * 0.22) + i3.pulse * 0.6;
  void durF;

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.green} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="rpf-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
            <feGaussianBlur stdDeviation={3.2} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g transform={`translate(${sx} ${sy})`}>
          <g filter="url(#rpf-glow)">
            <ellipse cx={E.cx} cy={E.cy} rx={E.rx} ry={E.ry} fill="none" stroke={KIN.grid} strokeWidth={4}
                     strokeDasharray="6 18" strokeDashoffset={-frame * 1.2 - gira * 3} />
            <path d={arco(A_CANAL, A_CLAUDE)} fill="none" stroke={KIN.green} strokeWidth={6} strokeLinecap="round"
                  pathLength={1} strokeDasharray={`${interpolate(frame, [fPagar, fPaga1], [0, 1], clamp)} 1`} opacity={0.75} />
            <path d={arco(A_CLAUDE, A_ELEVEN)} fill="none" stroke={KIN.green} strokeWidth={6} strokeLinecap="round"
                  pathLength={1} strokeDasharray={`${interpolate(frame, [fClaude + 6, fPaga2 + 14], [0, 1], clamp)} 1`} opacity={0.75} />
            <path d={arco(A_ELEVEN - 360, A_CANAL)} fill="none" stroke={KIN.gold} strokeWidth={9} strokeLinecap="round"
                  pathLength={1} strokeDasharray={`${volta} 1`} />
            {volta > 0.04 ? (() => {
              const ang = A_ELEVEN - 360 + (A_CANAL - (A_ELEVEN - 360)) * volta;
              const p = pt(ang);
              const q = pt(ang + 1);
              const rot = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
              return (
                <path d="M-22 -22L20 0L-22 22Z" fill={KIN.gold}
                      transform={`translate(${p.x} ${p.y}) rotate(${rot}) scale(${1 + i3.pulse * 2})`} />
              );
            })() : null}
            {frame >= fReinv
              ? [0, 1, 2, 3, 4].map((k) => {
                  const t = (((frame - fReinv) * 2.2 + k * 20) % 100) / 100;
                  const p = pt(A_ELEVEN - 360 + (A_CANAL - (A_ELEVEN - 360)) * t);
                  return <circle key={k} cx={p.x} cy={p.y} r={9} fill={KIN.gold} opacity={Math.min(1, t * 6, (1 - t) * 6)} />;
                })
              : null}

            {Array.from({ length: 9 }, (_, k) => {
              const nasc = fPagar + k * 9;
              const dur = 62 - renda * 14;
              const age = frame - nasc;
              if (age < 0) return null;
              const t = (age % dur) / dur;

              const alvo = frame >= fPaga2 && k % 2 === 1 ? A_ELEVEN : A_CLAUDE;
              const p = pt(A_CANAL + (alvo - A_CANAL) * t);
              const gir = Math.abs(Math.cos(age * 0.3));
              return (
                <g key={k} transform={`translate(${p.x} ${p.y}) scale(${0.6 + 0.4 * Math.min(1, t * 5)})`}
                   opacity={Math.min(1, t * 8, (1 - t) * 10)}>
                  <ellipse rx={24 * (0.35 + 0.65 * gir)} ry={24} fill={KIN.bg} stroke={KIN.green} strokeWidth={5} />
                  <line x1={0} y1={-11} x2={0} y2={11} stroke={KIN.green} strokeWidth={5} strokeLinecap="round" />
                </g>
              );
            })}

            <g transform={`translate(${canal.x} ${canal.y}) scale(${vivo})`}>
              <rect x={-170} y={-105} width={340} height={210} rx={22} fill={KIN.bg} stroke={KIN.gold} strokeWidth={7} />
              <path d="M-32 -50L50 -6L-32 38Z" fill={KIN.gold} fillOpacity={0.3 + 0.7 * at(fYt, 8)} stroke={KIN.gold}
                    strokeWidth={6} strokeLinejoin="round" />
              <rect x={-146} y={70} width={292} height={7} rx={3} fill={KIN.grid} />
              <rect x={-146} y={70} width={292 * ((frame % 110) / 110)} height={7} rx={3} fill={KIN.gold} />
              {frame >= fReinv ? (
                <rect x={-190} y={-125} width={380} height={250} rx={34} fill="none" stroke={KIN.gold} strokeWidth={4}
                      opacity={0.35 + 0.35 * Math.sin(frame * 0.35)} />
              ) : null}
            </g>

            {cards.map(({ ang, fOn, imp, nome }, k) => {
              const p = pt(ang);
              const nasce = at(fFerr + k * 5, 10, SNAP);
              const on = at(fOn, 8);
              const cor = interpolateColors(on, [0, 1], [MORTO, KIN.cyan]);
              return (
                <g key={nome} transform={`translate(${p.x} ${p.y}) scale(${(0.82 + 0.18 * nasce) * (1 + imp.pulse * 0.6)})`}
                   opacity={0.45 + 0.55 * nasce}>
                  <rect x={-CARD.w / 2} y={-CARD.h / 2} width={CARD.w} height={CARD.h} rx={22}
                        fill={KIN.bg} stroke={cor} strokeWidth={6} />
                  <rect x={-CARD.w / 2} y={-CARD.h / 2} width={CARD.w} height={CARD.h} rx={22} fill={cor} fillOpacity={0.08} />
                  <rect x={-CARD.w / 2 + 26} y={38} width={110} height={10} rx={5} fill={cor} opacity={0.6} />
                  <rect x={-CARD.w / 2 + 150} y={38} width={60} height={10} rx={5} fill={cor} opacity={0.35} />
                  <g transform={`translate(${CARD.w / 2 - 6} ${-CARD.h / 2 + 6}) scale(${at(fOn, 9, SNAP)})`}>
                    <circle r={34} fill={KIN.bg} stroke={KIN.green} strokeWidth={6} />
                    <path d="M-15 1L-4 13L17 -12" fill="none" stroke={KIN.green} strokeWidth={7}
                          strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                </g>
              );
            })}
          </g>

          <Rot t="CANAL" x={canal.x + 200} y={canal.y} fs={48} o={at(fYt, 6)} fill={KIN.gold} />
          {cards.map(({ ang, fOn, nome }) => {
            const p = pt(ang);
            return <Rot key={nome} t={nome} x={p.x} y={p.y - 14} fs={46} anchor="middle" o={at(fOn, 6)} fill={AUREOLA} />;
          })}
          <Rot t="REINVESTIR" x={E.cx - 60} y={E.cy + E.ry + 74} fs={60} anchor="middle" o={at(fReinv, 6)} fill={KIN.gold} />
        </g>
      </svg>

      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {cards.map(({ ang, fOn, nome }) => {
          const p = pt(ang);
          return frame >= fOn && frame < fOn + 28 ? (
            <div key={nome} style={{ position: "absolute", left: p.x, top: p.y, width: 0, height: 0 }}>
              <Ricochet frame={frame} fps={fps} impactFrame={fOn} colors={[KIN.green, KIN.cyan]} count={12} spread={170} />
            </div>
          ) : null;
        })}
        {frame >= fReinv && frame < fReinv + 28 ? (
          <div style={{ position: "absolute", left: canal.x, top: canal.y, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={fReinv} colors={[KIN.gold, KIN.green]} count={14} spread={190} />
          </div>
        ) : null}
      </div>
      {flash > 0.004 ? <Flash opacity={flash * 0.6} color={KIN.gold} at="50% 50%" /> : null}
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { BaiaPeca } from "./chassiSoVendas";
import { Tr } from "./kitEnxameLoja";
import { Glifo } from "./glifosV2";

const c01 = (v: number) => Math.max(0, Math.min(1, v));

export const numerosDosCorretoresSchema = z.object({
  durF: z.number().default(195),
  impactFrame: z.number().default(181),
  transparent: z.boolean().default(true),

  x: z.number().default(160),
  y: z.number().default(540),
  w: z.number().default(380),
  h: z.number().default(450),
  scrimOp: z.number().default(0.88),
  fadeOutF: z.number().default(6),

  fLaje: z.number().default(12),
  fFresta: z.number().default(26),
  fPastilhas: z.number().default(58),
  fFios: z.number().default(86),
  fFachada: z.number().default(100),
  fCascata: z.number().default(175),
});

export type NumerosDosCorretoresProps = z.infer<typeof numerosDosCorretoresSchema>;
export const numerosDosCorretoresDefaults = numerosDosCorretoresSchema.parse({});

const PAST = [
  { d: 0, x: 248, ry: 660, passante: false, doTrunk: false },
  { d: 4, x: 316, ry: 636, passante: false, doTrunk: false },
  { d: 8, x: 392, ry: 668, passante: false, doTrunk: false },
  { d: 12, x: 452, ry: 612, passante: true, doTrunk: false },
  { d: 16, x: 226, ry: 700, passante: false, doTrunk: false },
  { d: 20, x: 358, ry: 604, passante: true, doTrunk: false },
  { d: 60, x: 300, ry: 690, passante: false, doTrunk: true },
  { d: 68, x: 440, ry: 646, passante: false, doTrunk: true },
] as const;

export const MotionNumerosDosCorretores: React.FC<NumerosDosCorretoresProps> = ({
  durF,
  impactFrame,
  x,
  y,
  w,
  h,
  scrimOp,
  fadeOutF,
  fLaje,
  fFresta,
  fPastilhas,
  fFios,
  fFachada,
  fCascata,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 2.4, pulse: 0.1 });

  const fade = interpolate(frame, [durF - fadeOutF, durF], [1, 0], clamp);

  const scrimIn = interpolate(frame, [0, 11], [0, 1], clamp);

  const bcx = x + w / 2;
  const bw = 268;
  const bh = 30;
  const by = y + 266;
  const nasceLaje = interpolate(frame, [fLaje - 8, fLaje + 4], [0, 1], { ...clamp, easing: SNAP });
  const lw = bw * c01(nasceLaje);
  const laje = { x: bcx - lw / 2, y: by, w: lw, h: bh };
  const frestaT = interpolate(frame, [fFresta, fFresta + 10], [0, 1], { ...clamp, easing: SUCK });

  const trunkHead = { x: 300, y: 600 };
  const posPast = (i: number, f: number) => {
    const p = PAST[i]!;
    const t0 = (p.doTrunk ? fFachada + 18 : fPastilhas) + p.d;
    const e = interpolate(f, [t0, t0 + 14], [0, 1], { ...clamp, easing: SNAP });
    const de = p.doTrunk ? trunkHead : { x: p.x, y: y + 26 };
    let px = de.x + (p.x - de.x) * e;
    let py = de.y + (p.ry - de.y) * e;
    let op = interpolate(f, [t0, t0 + 5], [0, 1], clamp);
    if (p.passante) {

      const s = interpolate(f, [t0 + 34, t0 + 52], [0, 1], { ...clamp, easing: SUCK });
      py -= s * (p.ry - y + 60);
      px += s * 6;
      op *= 1 - c01(interpolate(f, [t0 + 42, t0 + 52], [0, 1], clamp));
    }
    return { x: px, y: py, op, nasceu: f >= t0 };
  };

  const vivas = PAST.map((p, i) => (p.passante ? -1 : i)).filter((i) => i >= 0);
  const fioDe = (i: number) => {
    const p = PAST[i]!;
    const t0 = (p.doTrunk ? fFachada + 18 : fPastilhas) + p.d;
    return Math.max(fFios, t0 + 18) + (i % 3) * 3;
  };

  let batida = 0;
  for (const i of vivas) {
    const crava = fioDe(i) + 12;
    batida += interpolate(frame - crava, [0, 8], [1, 0], clamp) * (frame >= crava ? 1 : 0);
  }
  batida = Math.min(1, batida);

  const fach = interpolate(frame, [fFachada, fFachada + 16], [0, 1], clamp);
  const tronco = interpolate(frame, [fFachada + 4, fFachada + 22], [0, 1], { ...clamp, easing: SUCK });

  const ordem = [...vivas].sort((a, b) => PAST[a]!.x - PAST[b]!.x);
  const passoDot = (impactFrame - fCascata) / Math.max(1, ordem.length - 1);

  const corrida = interpolate(frame, [impactFrame, impactFrame + 9], [0, 1], { ...clamp, easing: SUCK });

  const ultimo = ordem[ordem.length - 1]!;
  const pu = posPast(ultimo, frame);

  const op = fade;
  if (op <= 0.005) return null;

  return (
    <AbsoluteFill>
      <ScrimBox
        x={x}
        y={y}
        w={w}
        h={h}
        fadeL={40}
        fadeR={40}
        fadeT={40}
        fadeB={36}
        op={scrimOp * scrimIn * fade}
      />
      {imp.flash > 0.004 ? (
        <div
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: w,
            height: h,
            pointerEvents: "none",
            mixBlendMode: "screen",
            opacity: imp.flash * fade,
            background: `radial-gradient(46% 30% at 50% 60%, ${KIN.gold}, transparent 70%)`,
          }}
        />
      ) : null}
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <defs>
          <GlowDefs id="ndcGlow" std={3} />
          <clipPath id="ndcClip">
            <rect x={x} y={y} width={w} height={h} />
          </clipPath>
        </defs>
        <g clipPath="url(#ndcClip)" opacity={op}>
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
            {fach > 0.01 ? (
              <g opacity={0.85}>
                <Tr d="M 232 852 H 468" cor={KIN.gold} sw={2.6} op={0.8} halo={3} draw={fach} />
                <Tr
                  d="M 240 852 V 938 H 460 V 852"
                  cor={KIN.gold}
                  sw={2}
                  op={0.5}
                  halo={3}
                  draw={c01(fach * 1.4 - 0.2)}
                />
                {[252, 326, 400].map((vx, k) => (
                  <Tr
                    key={k}
                    d={`M ${vx} 938 V 878 H ${vx + 48} V 938`}
                    cor={KIN.gold}
                    sw={2}
                    op={0.62}
                    halo={3}
                    draw={c01(fach * 1.6 - 0.25 - k * 0.12)}
                  />
                ))}
              </g>
            ) : null}
            {tronco > 0.01 ? (
              <Tr
                d={`M 276 900 H 212 V ${trunkHead.y} H ${trunkHead.x}`}
                cor={KIN.cyan}
                sw={2.2}
                op={0.5}
                halo={3.4}
                draw={tronco}

              />
            ) : null}

            {vivas.map((i) => {
              const fs = fioDe(i);
              const d = interpolate(frame, [fs, fs + 12], [0, 1], { ...clamp, easing: SUCK });
              if (d <= 0.01) return null;
              const p = posPast(i, frame);
              const y0 = p.y + 18;
              const y1 = by + 6;
              const y2 = y0 + (y1 - y0) * d;

              return (
                <g key={`fio${i}`}>
                  <line
                    x1={PAST[i]!.x}
                    x2={PAST[i]!.x}
                    y1={y0}
                    y2={y2}
                    stroke={KIN.cyan}
                    strokeWidth={7}
                    strokeLinecap="round"
                    opacity={0.16}
                  />
                  <line
                    x1={PAST[i]!.x}
                    x2={PAST[i]!.x}
                    y1={y0}
                    y2={y2}
                    stroke={KIN.cyan}
                    strokeWidth={2.4}
                    strokeLinecap="round"
                    opacity={0.85}
                  />
                  {d > 0.985 ? (
                    <circle cx={PAST[i]!.x} cy={y1} r={3.6} fill={KIN.cyan} opacity={0.95} />
                  ) : null}
                </g>
              );
            })}

            {nasceLaje > 0.02 ? (
              <g
                transform={`translate(${bcx} ${by + bh / 2}) scale(${1 + imp.pulse + batida * 0.03}) translate(${-bcx} ${-(by + bh / 2)})`}
              >
                <BaiaPeca
                  baia={laje}
                  estado="acesa"
                  acende={interpolate(frame, [fLaje - 6, fLaje + 8], [0, 1], { ...clamp, easing: SUCK })}
                  glifo=""
                  sw={3}
                  glowId="ndcGlow"
                />
                {frestaT > 0.02 ? (
                  <>
                    <line
                      x1={bcx - (bw / 2 - 12) * frestaT}
                      x2={bcx + (bw / 2 - 12) * frestaT}
                      y1={by + 7}
                      y2={by + 7}
                      stroke={KIN.gold}
                      strokeWidth={2.4}
                      strokeLinecap="round"
                      opacity={0.42}
                    />
                    <line
                      x1={bcx - (bw / 2 - 12) * frestaT}
                      x2={bcx + (bw / 2 - 12) * frestaT}
                      y1={by + 7}
                      y2={by + 7}
                      stroke={KIN.cyan}
                      strokeWidth={1.4}
                      strokeLinecap="round"
                      opacity={0.28 + 0.5 * batida}
                    />
                  </>
                ) : null}
                {corrida > 0.001 && corrida < 0.999 ? (
                  <circle
                    cx={bcx - bw / 2 + bw * corrida}
                    cy={by + 7}
                    r={7}
                    fill={KIN.gold}
                    opacity={0.9}
                    filter="url(#ndcGlow)"
                  />
                ) : null}
              </g>
            ) : null}

            {PAST.map((p, i) => {
              const a = posPast(i, frame);
              if (!a.nasceu || a.op <= 0.02) return null;
              const b = posPast(i, frame - 1);
              const v = Math.hypot(a.x - b.x, a.y - b.y);
              const k = ordem.indexOf(i);
              const dotF = fCascata + k * passoDot;
              const dot = k < 0 ? 0 : interpolate(frame, [dotF, dotF + 5], [0, 1], { ...clamp, easing: SNAP });
              return (
                <g key={`p${i}`} opacity={a.op}>
                  {v > 1.5 ? (
                    <line
                      x1={b.x}
                      y1={b.y}
                      x2={a.x}
                      y2={a.y}
                      stroke={KIN.cyan}
                      strokeWidth={Math.min(16, 5 + v * 0.5)}
                      strokeLinecap="round"
                      opacity={Math.min(0.34, v * 0.02)}
                    />
                  ) : null}
                  <circle cx={a.x} cy={a.y} r={20} fill={KIN.cyan} opacity={0.08} />
                  <Glifo nome="chip" cor={KIN.cyan} tam={34} x={a.x} y={a.y} peso={2.1} filtro="url(#ndcGlow)" />
                  {dot > 0.02 ? (
                    <g opacity={dot}>
                      <circle cx={a.x + 16} cy={a.y - 15} r={9} fill={KIN.gold} opacity={0.18} />
                      <circle cx={a.x + 16} cy={a.y - 15} r={4} fill={KIN.gold} filter="url(#ndcGlow)" />
                    </g>
                  ) : null}
                </g>
              );
            })}
          </g>
        </g>
      </svg>
      {frame >= impactFrame && frame < impactFrame + 22 ? (
        <div
          style={{
            position: "absolute",
            left: pu.x - 90,
            top: pu.y - 90,
            width: 180,
            height: 180,
            opacity: op,
            pointerEvents: "none",
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={impactFrame}
            colors={[KIN.gold, KIN.cyan]}
            count={9}
            spread={40}
          />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

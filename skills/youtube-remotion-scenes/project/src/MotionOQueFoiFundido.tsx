import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, SUCK, SNAP, OUT, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Chassi, emZona, baiasEm, CS } from "./chassiSoVendas";
import type { EstadoBaia } from "./chassiSoVendas";
import { Eixo } from "./eixoDaOrigem";
import { Balao } from "./balaoComentario";

export const oQueFoiFundidoSchema = z.object({

  durF: z.number().default(254),

  impactFrame: z.number().default(12),
  fadeInF: z.number().default(6),

  fadeOutF: z.number().default(8),
  transparent: z.boolean().default(true),

  zona: z.array(z.number()).length(4).default([1480, 0, 1920, 540]),

  carcRect: z.array(z.number()).length(4).default([1540, 112, 340, 330]),

  carcFolga: z.number().default(0),

  scrimRect: z.array(z.number()).length(4).default([1540, 64, 340, 431]),

  scrimFade: z.array(z.number()).length(4).default([70, 70, 60, 70]),
  scrimOp: z.number().default(0.86),

  railY: z.number().default(470),
  railX0: z.number().default(1520),
  railX1: z.number().default(1900),

  railMarcaX: z.number().default(1710),
  railMarcaH: z.number().default(18),
  railCasing: z.number().default(5),

  nBaias: z.number().default(6),

  nasceF: z.number().default(6),

  fitaAbsorveF: z.number().default(26),

  pulsosF: z.number().default(34),
  pulsosOffsets: z.array(z.number()).default([0, 10, 18, 24]),

  cacosF: z.number().default(75),
  cacosPicoF: z.number().default(83),
  nCacos: z.number().default(7),

  feedbacksF: z.number().default(119),
  nFeedbacks: z.number().default(5),
  staggerFeedbackF: z.number().default(2.7),

  hatersF: z.number().default(200),
  nHaters: z.number().default(3),
  staggerHaterF: z.number().default(18),

  vooBalaoF: z.number().default(17),
  vooHaterF: z.number().default(9),
  balaoEscala: z.number().default(0.42),

  corCorpo: z.string().default("#FFC24B"),
  corPulso: z.string().default("#4DD0E1"),
  corCaco: z.string().default("#E4574C"),
});

export type OQueFoiFundidoProps = z.infer<typeof oQueFoiFundidoSchema>;

export const oQueFoiFundidoDefaults: OQueFoiFundidoProps = oQueFoiFundidoSchema.parse({});

const ent = (frame: number, d: number, dur: number, easing = SUCK) =>
  interpolate(frame, [d, d + dur], [0, 1], { ...clamp, easing });

const fitaD = (cx: number, yTop: number, yBot: number, amp: number, voltas: number) => {
  const N = 72;
  let d = "";
  let len = 0;
  let px = 0;
  let py = 0;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const y = yTop + (yBot - yTop) * t;
    const x = cx + amp * (1 - 0.62 * t) * Math.sin(t * Math.PI * 2 * voltas);
    if (i === 0) d = `M ${x.toFixed(1)} ${y.toFixed(1)}`;
    else {
      d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
      len += Math.hypot(x - px, y - py);
    }
    px = x;
    py = y;
  }
  return { d, len };
};

const cacoD = (i: number, r: number) => {
  const pts: string[] = [];
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 + i * 0.7;
    const rr = r * (0.62 + 0.38 * Math.abs(Math.sin(i * 2.3 + k * 1.9)));
    pts.push(`${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`);
  }
  return `M ${pts.join(" L ")} Z`;
};

export const MotionOQueFoiFundido: React.FC<OQueFoiFundidoProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, p.fadeInF], [0, 1], clamp);
  const fadeOut = interpolate(frame, [p.durF - 1 - p.fadeOutF, p.durF - 1], [1, 0], clamp);
  const fade = fadeIn * fadeOut;

  const [zx, zy, zw, zh] = p.zona as [number, number, number, number];
  const [cx0, cy0, cw, chh] = p.carcRect as [number, number, number, number];
  const [sx, sy, sw2, sh] = p.scrimRect as [number, number, number, number];
  const [fL, fR, fT, fB] = p.scrimFade as [number, number, number, number];

  const pose = emZona({ x: cx0, y: cy0, w: cw, h: chh }, 0, p.carcFolga);

  const yChuva = () => boca - 26;
  const bodyW = CS.w * pose.escala;
  const bodyH = CS.h * pose.escala;
  const bx0 = pose.cx - bodyW / 2;
  const bx1 = pose.cx + bodyW / 2;
  const by0 = pose.cy - bodyH / 2;
  const by1 = pose.cy + bodyH / 2;

  const boca = pose.cy + (CS.carc.y - CS.h / 2) * pose.escala;

  const baiaY = (i: number) => {
    const b = baiasEm(p.nBaias)[Math.max(0, Math.min(p.nBaias - 1, i))]!;
    return pose.cy + (b.y + b.h / 2 - CS.h / 2) * pose.escala;
  };

  const imp = useImpact(frame, fps, p.impactFrame, { shake: 2.2, pulse: 0.1 });

  const impCaco = useImpact(frame, fps, p.cacosPicoF, { shake: 1.6, flashDur: 7, pulse: 0.07 });

  const fita = fitaD(pose.cx, yChuva(), by1 - bodyH * 0.14, bodyW * 0.17, 2.4);
  const fitaRev = ent(frame, p.impactFrame - 8, 8, SUCK);
  const fitaCome = ent(frame, p.impactFrame, p.fitaAbsorveF - p.impactFrame, OUT);
  const fitaBlur = interpolate(frame, [p.impactFrame - 8, p.impactFrame - 1], [6, 0], clamp);

  const pulsos = p.pulsosOffsets.map((o, i) => {
    const f0 = p.pulsosF + o;
    const cai = ent(frame, f0, 8, SUCK);
    const yAlvo = baiaY(i + 1);
    const y = yChuva() + (yAlvo - yChuva()) * cai;
    const dentro = interpolate(frame, [f0 + 6, f0 + 11], [0, 1], clamp);
    return {
      f0,
      x: bx0 + bodyW * 0.26,
      y,
      op: interpolate(frame, [f0, f0 + 4], [0.34, 1], clamp) * (1 - dentro),
      r: (1 - 0.45 * dentro) * bodyW * 0.072,
      risco: dentro,
      yRisco: yAlvo,
    };
  });

  const cacos = Array.from({ length: p.nCacos }, (_, i) => {
    const f0 = p.cacosF + i * 1.1;
    const s = spring({ frame: frame - f0, fps, config: { damping: 11, mass: 0.45, stiffness: 150 } });
    const xa = pose.cx + (i - (p.nCacos - 1) / 2) * bodyW * 0.135;
    const ya = by0 + bodyH * (0.20 + 0.11 * (i % 4));
    const x = pose.cx + (xa - pose.cx) * s + Math.sin(i * 1.7) * 30 * (1 - s);
    const y = yChuva() + (ya - yChuva()) * s;
    const vira = interpolate(frame, [p.cacosPicoF, p.cacosPicoF + 11], [0, 1], clamp);
    return {
      f0,
      x,
      y,
      rot: (1 - s) * (i % 2 ? 240 : -200) + i * 14,
      op: interpolate(frame - f0, [0, 4], [0.34, 1], clamp),
      s,
      vira,
      r: bodyW * 0.085,
      blur: interpolate(s, [0, 0.6], [5, 0], clamp),
    };
  });

  const balao = (i: number, f0: number, vooF: number, cor: string, brilho: number) => {
    const nas = interpolate(frame - f0, [0, 5], [0.34, 1], clamp);
    const voa = ent(frame, f0, vooF, SUCK);
    const xa = pose.cx + bodyW * (0.20 - 0.10 * (i % 3));
    const ya = boca - 14 + (i % 3) * 7;
    const x0 = bx1 + bodyW * 0.16;
    const x = x0 + (xa - x0) * voa;
    const y = yChuva() + (ya - yChuva()) * voa;
    const fHit = f0 + vooF;
    const po = interpolate(frame, [fHit, fHit + 9], [0, 1], clamp);
    return { f0, x, y, nas, voa, po, fHit, cor, brilho, blur: interpolate(voa, [0, 0.7], [4, 0], clamp) };
  };
  const feedbacks = Array.from({ length: p.nFeedbacks }, (_, i) =>
    balao(i, p.feedbacksF + i * p.staggerFeedbackF, p.vooBalaoF, p.corCorpo, 0.22),
  );
  const haters = Array.from({ length: p.nHaters }, (_, i) =>
    balao(i, p.hatersF + i * p.staggerHaterF, p.vooHaterF, p.corCaco, 0.4),
  );

  const tremor = haters.reduce((acc, h) => {
    const d = frame - h.fHit;
    if (d < 0 || d > 9) return acc;
    return acc + Math.sin(d * 2.6) * interpolate(d, [0, 9], [2, 0], clamp);
  }, 0);

  const acendeF = [p.impactFrame, p.pulsosF + 24, p.cacosPicoF, p.feedbacksF + 19, p.hatersF + 11];
  const estados: EstadoBaia[] = Array.from({ length: p.nBaias }, (_, i) =>
    i < acendeF.length && frame >= acendeF[i]! ? "acesa" : "vazia",
  );
  const acende = Array.from({ length: p.nBaias }, (_, i) =>
    i < acendeF.length ? interpolate(frame, [acendeF[i]!, acendeF[i]! + 13], [0, 1], clamp) : 0,
  );

  const nasce = ent(frame, p.nasceF, 12, SUCK);

  const presenca = interpolate(frame, [p.nasceF, p.nasceF + 10], [0, 1], clamp);
  const flash = imp.flash * 0.6 + impCaco.flash * 0.6;

  if (fade <= 0.004) return null;

  return (
    <AbsoluteFill>
      <ScrimBox x={sx} y={sy} w={sw2} h={sh} fadeL={fL} fadeR={fR} fadeT={fT} fadeB={fB}
        op={p.scrimOp * fade * presenca} />
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <GlowDefs id="ofqGlow" std={3} />
          <filter id="ofqCasing" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={6} />
          </filter>
          <clipPath id="ofqZona">
            <rect x={zx} y={zy} width={zw - zx} height={zh - zy} />
          </clipPath>
          <radialGradient id="ofqFlash">
            <stop offset="0%" stopColor="#FFF3D6" stopOpacity={0.55} />
            <stop offset="100%" stopColor="#FFF3D6" stopOpacity={0} />
          </radialGradient>
        </defs>
        <g clipPath="url(#ofqZona)" opacity={fade}>
          <Eixo
            p={ent(frame, 0, 8, SUCK)}
            cresce="esq"
            y={p.railY}
            x0={p.railX0}
            x1={p.railX1}
            n={0}
            marcaX={p.railMarcaX}
            pMarca={interpolate(frame, [4, p.impactFrame], [0, 1], clamp)}
            marcaH={p.railMarcaH}
            casing={p.railCasing}
            casingOp={0.8}
          />

          <g transform={`translate(${imp.shakeX * 0.5 + tremor} ${imp.shakeY * 0.5})`}>
            <Chassi
              pose={pose}
              estados={estados}
              acende={acende}
              nasce={nasce}
              paredes={ent(frame, p.nasceF + 4, 10, SNAP)}
              trilhoOn={ent(frame, p.nasceF, 8, SUCK)}
              busOn={0}
              pulse={imp.pulse + impCaco.pulse}
              respiroOn
              op={1}
              glowId="ofqGlow"
            />

            {fitaRev > 0.01 && fitaCome < 0.995 ? (
              <g style={fitaBlur > 0.2 ? { filter: `blur(${fitaBlur}px)` } : undefined}>
                <path
                  d={fita.d}
                  fill="none"
                  stroke={p.corCorpo}
                  strokeWidth={7}
                  strokeOpacity={0.18}
                  strokeLinecap="round"
                  strokeDasharray={fita.len}
                  strokeDashoffset={fita.len * (1 - fitaRev) + fita.len * fitaCome}
                />
                <path
                  d={fita.d}
                  fill="none"
                  stroke={p.corCorpo}
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeDasharray={fita.len}
                  strokeDashoffset={fita.len * (1 - fitaRev) + fita.len * fitaCome}
                  filter="url(#ofqGlow)"
                />
              </g>
            ) : null}

            {pulsos.map((q, i) => (
              <g key={`p${i}`}>
                {frame >= q.f0 && q.op > 0.01 ? (
                  <>
                    <circle cx={q.x} cy={q.y} r={q.r * 2.1} fill="#0B0D12" opacity={q.op * 0.85}
                      filter="url(#ofqCasing)" />
                    <circle cx={q.x} cy={q.y} r={q.r} fill={p.corPulso} opacity={q.op * 0.62}
                      filter="url(#ofqGlow)" />
                  </>
                ) : null}
                {q.risco > 0.02 ? (
                  <line x1={bx0 + bodyW * 0.09} x2={bx0 + bodyW * (0.09 + 0.3 * q.risco)}
                    y1={q.yRisco} y2={q.yRisco} stroke={p.corPulso} strokeWidth={1.5}
                    strokeOpacity={0.55} strokeLinecap="round" />
                ) : null}
              </g>
            ))}

            {cacos.map((c, i) =>
              frame < c.f0 || c.op <= 0.01 ? null : (
                <g key={`c${i}`} transform={`translate(${c.x} ${c.y}) rotate(${c.rot})`}
                  opacity={c.op}
                  style={c.blur > 0.2 ? { filter: `blur(${c.blur}px)` } : undefined}>
                  {c.s < 0.97 ? (
                    <circle cx={0} cy={0} r={c.r * 1.7} fill="#0B0D12" opacity={0.82 * (1 - c.s)}
                      filter="url(#ofqCasing)" />
                  ) : null}
                  <path d={cacoD(i, c.r)} fill={p.corCaco} fillOpacity={0.2 * (1 - c.vira)}
                    stroke={p.corCaco} strokeWidth={2} strokeOpacity={1 - c.vira}
                    strokeLinejoin="round" />
                  {c.vira > 0.02 ? (
                    <line x1={-c.r} x2={c.r} y1={0} y2={0} stroke={p.corCorpo} strokeWidth={2.6}
                      strokeOpacity={c.vira} strokeLinecap="round" filter="url(#ofqGlow)" />
                  ) : null}
                </g>
              ),
            )}

            {[...feedbacks, ...haters].map((b, i) =>
              frame < b.f0 || b.po >= 0.99 ? null : (
                <g key={`b${i}`}>
                  <Balao
                    x={b.x}
                    y={b.y}
                    escala={p.balaoEscala}
                    nascer={b.nas}
                    op={1 - b.po}
                    matte={0.92}
                    brilho={b.brilho}
                    cor={b.cor}
                    blur={b.blur}
                  />
                  {b.po > 0.02 && b.po < 0.99
                    ? Array.from({ length: 6 }, (_, k) => {
                        const t = Math.max(0, Math.min(1, b.po * 1.15 - k * 0.04));
                        const ax = bx0 + bodyW * (0.16 + 0.14 * k);
                        const ay = boca + bodyH * (0.10 + 0.05 * k);
                        return (
                          <circle key={k} cx={b.x + (ax - b.x) * t}
                            cy={b.y + Math.sin(k * 1.4) * 10 * (1 - t) + (ay - b.y) * t}
                            r={2.6 * (1 - t * 0.6)} fill={b.cor}
                            opacity={interpolate(t, [0, 0.2, 1], [0, 0.9, 0], clamp)} />
                        );
                      })
                    : null}
                </g>
              ),
            )}

            {flash > 0.01 ? (
              <circle cx={pose.cx} cy={pose.cy - bodyH * 0.12} r={bodyH * 0.62} fill="url(#ofqFlash)"
                opacity={Math.min(0.25, flash)} />
            ) : null}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

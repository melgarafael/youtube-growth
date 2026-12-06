import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, Ricochet, SNAP, SUCK, OUT, useImpact } from "./fx";

export const comissaoXFixoSchema = z.object({
  durF: z.number().int().default(132),
  impactFrame: z.number().int().default(17),
  fase: z.enum(["comissao", "exclusividade"]).default("comissao"),
  transparent: z.boolean().default(false),
  fadeInF: z.number().int().default(6),
  fadeOutF: z.number().int().default(8),

  compassoF: z.number().int().default(12),

  compassoExcF: z.number().int().default(18),
  fixoNasceF: z.number().int().default(66),
  fixoBaterF: z.number().int().default(100),

  rivalF: z.number().int().default(30),
  rivalGapF: z.number().int().default(32),

  haloOp: z.number().default(0.82),
});
export type ComissaoXFixoProps = z.infer<typeof comissaoXFixoSchema>;
export const comissaoXFixoDefaults: ComissaoXFixoProps = comissaoXFixoSchema.parse({});

const PULSO = [0, 0.045, 0.09, 0.26, 0.3, 0.335, 0.55, 0.775, 0.8, 0.985];
const VIAGEM_F = 30;
const QUEDA_MOEDA_F = 7;
const QUEDA_BLOCO_F = 10;
const DESLIZA = 440;

export const MotionComissaoXFixo: React.FC<ComissaoXFixoProps> = ({
  durF,
  impactFrame,
  fase,
  transparent,
  fadeInF,
  fadeOutF,
  compassoF,
  compassoExcF,
  fixoNasceF,
  fixoBaterF,
  rivalF,
  rivalGapF,
  haloOp,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cheia = fase === "comissao";

  const fadeIn = interpolate(frame, [0, Math.max(1, fadeInF)], [cheia ? 0.72 : 0, 1], {
    ...clamp,
    easing: SUCK,
  });

  const fadeOut = cheia
    ? 1
    : Math.pow(interpolate(frame, [durF - fadeOutF, durF - 2], [1, 0], clamp), 2.2);
  const fade = fadeIn * fadeOut;
  const imp = useImpact(frame, fps, impactFrame, { shake: cheia ? 1.8 : 3.2 });

  const P = cheia
    ? { cx: 1500, bw: 400, bh: 56, passo: 70, chao: 760, lajeW: 560, lajeH: 18,
        headY: 340, headH: 64, headW: 470, pre: 0, rotPx: 40, rotDy: 76 }
    : { cx: 1751, bw: 208, bh: 30, passo: 42, chao: 500, lajeW: 266, lajeH: 16,
        headY: 60, headH: 40, headW: 240, pre: 2, rotPx: 34, rotDy: 46 };

  const passoC = Math.max(4, cheia ? compassoF : compassoExcF);
  const bater0 = cheia ? Math.min(fixoBaterF, durF - 4) : impactFrame - 8;

  const capacidade = Math.max(1, Math.floor((P.chao - (P.headY + P.headH) - 44) / P.passo) - P.pre);
  const quedas: number[] = [];
  for (let f = bater0; f <= durF && quedas.length < capacidade; f += passoC) quedas.push(f);

  const nasceF = cheia ? Math.min(fixoNasceF, bater0 - 24) : -9999;
  const pDir = interpolate(frame, [nasceF, nasceF + 12], [0, 1], { ...clamp, easing: SUCK });

  const golpe = quedas.reduce((acc, q) => {
    const t = frame - (q - QUEDA_BLOCO_F);
    return t < 0 || t > 10 ? acc : Math.max(acc, interpolate(t, [0, 2, 10], [0, 1, 0], clamp));
  }, 0);

  const blocos = quedas
    .map((q, k) => {
      if (frame < q - QUEDA_BLOCO_F) return null;
      const topoFim = P.chao - (k + 1 + P.pre) * P.passo;
      const topo0 = P.headY + P.headH + 6;
      const t = interpolate(frame, [q - QUEDA_BLOCO_F, q], [0, 1], { ...clamp, easing: SUCK });
      const tm1 = interpolate(frame - 1, [q - QUEDA_BLOCO_F, q], [0, 1], { ...clamp, easing: SUCK });
      const topo = topo0 + (topoFim - topo0) * t;

      const sq = frame < q ? 1 : interpolate(frame - q, [0, 2, 6], [1, 0.92, 1], clamp);
      return { k, topo, base: topoFim + P.bh, sq, vel: Math.abs(topoFim - topo0) * (t - tm1) };
    })
    .filter((b): b is NonNullable<typeof b> => b !== null);

  const B = { x0: 100, x1: 690, y: 320, h: 56 };
  const T = { x0: 730, x1: 940, topo: 500, base: 760 };
  const janela = Math.max(1, durF - impactFrame);
  const moedas = cheia ? PULSO.map((f) => Math.round(impactFrame + f * janela)) : [];
  const nivelPasso = (T.base - T.topo - 30) / Math.max(1, moedas.length);

  const ativoEm = (f: number) =>
    moedas.reduce(
      (a, m) =>
        Math.max(
          a,
          Math.min(
            interpolate(f, [m - VIAGEM_F - 2, m - VIAGEM_F + 1], [0, 1], clamp),
            interpolate(f, [m - QUEDA_MOEDA_F - 1, m - QUEDA_MOEDA_F + 2], [1, 0], clamp),
          ),
        ),
      0,
    );
  const ativo = cheia ? ativoEm(frame) : 0;
  const VEL = (B.x1 - B.x0) / Math.max(1, VIAGEM_F - QUEDA_MOEDA_F);
  let avanco = 0;
  for (let f = 0; f <= frame; f++) avanco += ativoEm(f) * VEL;

  const pecas = moedas
    .map((m, i) => {
      const t = interpolate(frame, [m - VIAGEM_F, m - QUEDA_MOEDA_F], [0, 1], clamp);
      if (frame < m - VIAGEM_F || t >= 1) return null;
      const nasce = interpolate(frame, [m - VIAGEM_F, m - VIAGEM_F + 4], [0.6, 1], {
        ...clamp,
        easing: SNAP,
      });

      const tomba = interpolate(t, [0.88, 1], [0, 1], clamp);
      return { i, x: B.x0 + t * (B.x1 - B.x0), s: nasce, tomba };
    })
    .filter((p): p is NonNullable<typeof p> => p !== null);

  const nivel = moedas.reduce(
    (s, m) => s + interpolate(frame, [m, m + 6], [0, nivelPasso], { ...clamp, easing: SNAP }),
    0,
  );
  const moedasNoAr = moedas
    .map((m, i) => {
      const t = interpolate(frame, [m - QUEDA_MOEDA_F, m], [0, 1], { ...clamp, easing: SUCK });
      if (frame < m - QUEDA_MOEDA_F || frame >= m) return null;
      const x0 = B.x1 + 16;
      const y0 = B.y + 4;
      const yAlvo = T.base - i * nivelPasso - 14;
      return {
        i,
        x: x0 + (((T.x0 + T.x1) / 2 - x0) * t),
        y: y0 + (yAlvo - y0) * t * t,
        vel: Math.abs(yAlvo - y0) * 2 * t,
      };
    })
    .filter((c): c is NonNullable<typeof c> => c !== null);

  const V = { x0: 1396, x1: 1618, teto: 380, cancela: 1596 };
  const pCanc = interpolate(frame, [impactFrame - 9, impactFrame], [0, 1], {
    ...clamp,
    easing: SNAP,
  });
  const rivais = (cheia ? [] : [rivalF, rivalF + rivalGapF])
    .map((t0, i) => {
        const bate = t0 + 14;
        const xBate = V.cancela - 22 - 43;
        const x =
          frame < bate
            ? interpolate(frame, [t0, bate], [V.x0 + 44, xBate], { ...clamp, easing: SUCK })
            : xBate - interpolate(frame, [bate, bate + 6, bate + 24], [0, 44, 118], { ...clamp, easing: OUT });
        const op = interpolate(frame, [t0, t0 + 4, bate + 14, bate + 24], [0, 1, 1, 0], clamp);
        const impacto = interpolate(frame, [bate, bate + 7], [1, 0], clamp);
        const vel = frame < bate ? (xBate - V.x0 - 44) / 14 : 0;
      return { i, x, op, impacto, vel };
    })
    .filter((r) => r.op > 0.01);

  const ouro = KIN.gold;
  const dxEsq = cheia
    ? interpolate(frame, [nasceF - 12, nasceF - 1], [DESLIZA, 0], { ...clamp, easing: SNAP })
    : 0;

  const rot = {
    fontFamily: "Inter, sans-serif",
    fontWeight: 800 as const,
    stroke: KIN.bg,
    strokeWidth: 8,
    paintOrder: "stroke" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <filter id="cxf-halo" x="-18%" y="-18%" width="136%" height="136%">
            <feMorphology in="SourceAlpha" operator="dilate" radius={7} result="hd" />
            <feGaussianBlur in="hd" stdDeviation={7} result="hb" />
            <feFlood floodColor={KIN.bg} floodOpacity={Math.max(0, Math.min(1, haloOp))} result="hf" />
            <feComposite in="hf" in2="hb" operator="in" result="halo" />
            <feMerge>
              <feMergeNode in="halo" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="cxf-blurH" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3.2 0" />
          </filter>
          <filter id="cxf-blurV" x="-40%" y="-60%" width="180%" height="220%">
            <feGaussianBlur stdDeviation="0 4.5" />
          </filter>
          <filter
            id="cxf-glow"
            filterUnits="userSpaceOnUse"
            x={80}
            y={296}
            width={890}
            height={490}
          >
            <feGaussianBlur stdDeviation={4} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="cxf-flash">
            <stop offset="0%" stopColor={KIN.red} stopOpacity={0.9} />
            <stop offset="100%" stopColor={KIN.red} stopOpacity={0} />
          </radialGradient>
          <clipPath id="cxf-deck">
            <rect x={B.x0} y={B.y} width={B.x1 - B.x0} height={B.h} rx={6} />
          </clipPath>
          <clipPath id="cxf-tanque">
            <rect x={T.x0 + 5} y={T.topo} width={T.x1 - T.x0 - 10} height={T.base - T.topo - 5} />
          </clipPath>
          <clipPath id="cxf-barra">
            <rect x={V.cancela - 22} y={V.teto - 10} width={44} height={Math.max(0.1, (P.chao - V.teto + 10) * pCanc)} />
          </clipPath>
        </defs>

        <g transform={`translate(${imp.shakeX} ${imp.shakeY})`} opacity={fade}>
          <g filter={cheia ? undefined : "url(#cxf-halo)"}>
            {cheia ? (
              <g transform={`translate(${dxEsq} 0)`}>
                {[B.x0 + 80, B.x1 - 80].map((x) => (
                  <g key={x} opacity={0.42}>
                    <line x1={x} y1={B.y + B.h} x2={x} y2={T.base} stroke={KIN.cyan} strokeWidth={9} />
                    <line x1={x - 38} y1={T.base} x2={x + 38} y2={T.base} stroke={KIN.cyan} strokeWidth={9} strokeLinecap="round" />
                  </g>
                ))}

                <g clipPath="url(#cxf-deck)">
                  <rect x={B.x0} y={B.y} width={B.x1 - B.x0} height={B.h} fill={KIN.cyan} opacity={0.07} />
                  {Array.from({ length: 17 }, (_, i) => {
                    const x = B.x0 - 46 + ((i * 46 + avanco) % (B.x1 - B.x0 + 46));
                    return (
                      <line key={i} x1={x} y1={B.y} x2={x - 14} y2={B.y + B.h} stroke={KIN.cyan} strokeWidth={3} opacity={0.3} />
                    );
                  })}
                </g>
                <rect x={B.x0} y={B.y} width={B.x1 - B.x0} height={B.h} rx={6} fill="none" stroke={KIN.cyan} strokeWidth={4.5} filter="url(#cxf-glow)" />

                {[0, 1, 2, 3, 4].map((i) => {
                  const cx = B.x0 + 74 + i * ((B.x1 - B.x0 - 148) / 4);
                  return (
                    <g key={i} transform={`rotate(${avanco * 1.1} ${cx} ${B.y + B.h / 2})`}>
                      <circle cx={cx} cy={B.y + B.h / 2} r={13} fill="none" stroke={KIN.cyan} strokeWidth={2.6} opacity={0.75} />
                      <line x1={cx - 13} y1={B.y + B.h / 2} x2={cx + 13} y2={B.y + B.h / 2} stroke={KIN.cyan} strokeWidth={2.6} opacity={0.75} />
                    </g>
                  );
                })}

                <g filter={ativo > 0.5 ? "url(#cxf-blurH)" : undefined}>
                  {pecas.map((p) => (
                    <g
                      key={p.i}
                      transform={`translate(${p.x} ${B.y - 32}) rotate(${p.tomba * 26}) scale(${p.s})`}
                      opacity={1 - p.tomba * 0.85}
                    >
                      <rect x={-43} y={-32} width={86} height={64} rx={6} fill={KIN.cyan} opacity={0.14} />
                      <rect x={-43} y={-32} width={86} height={64} rx={6} fill="none" stroke={KIN.cyan} strokeWidth={4} />
                      <line x1={-43} y1={-8} x2={43} y2={-8} stroke={KIN.cyan} strokeWidth={3} opacity={0.85} />
                      <line x1={0} y1={-32} x2={0} y2={-8} stroke={KIN.cyan} strokeWidth={3} opacity={0.85} />
                    </g>
                  ))}
                </g>

                <g clipPath="url(#cxf-tanque)">
                  <rect x={T.x0} y={T.base - nivel} width={T.x1 - T.x0} height={nivel + 10} fill={KIN.green} opacity={0.5} />
                  <rect x={T.x0} y={T.base - nivel - 4} width={T.x1 - T.x0} height={5} fill={KIN.green} />
                  {moedas.map((m, i) => {
                    const t = interpolate(frame, [m, m + 8], [0, 1], clamp);
                    if (frame < m || t >= 1) return null;
                    return (
                      <ellipse
                        key={i}
                        cx={(T.x0 + T.x1) / 2}
                        cy={T.base - nivel - 4}
                        rx={10 + t * 62}
                        ry={4 + t * 9}
                        fill="none"
                        stroke={KIN.green}
                        strokeWidth={3}
                        opacity={(1 - t) * 0.9}
                      />
                    );
                  })}
                </g>
                <path
                  d={`M ${T.x0} ${T.topo} L ${T.x0} ${T.base} L ${T.x1} ${T.base} L ${T.x1} ${T.topo}`}
                  fill="none"
                  stroke={KIN.cyan}
                  strokeWidth={5}
                  strokeLinejoin="round"
                  filter="url(#cxf-glow)"
                />

                <g filter="url(#cxf-blurV)">
                  {moedasNoAr.map((c) => (
                    <g key={c.i} transform={`translate(${c.x} ${c.y})`}>
                      <circle r={19} fill={KIN.green} opacity={0.24} />
                      <circle r={19} fill="none" stroke={KIN.green} strokeWidth={4} />
                      <circle r={8} fill="none" stroke={KIN.green} strokeWidth={3} opacity={0.9} />
                    </g>
                  ))}
                </g>

                <text
                  {...rot}
                  x={(T.x0 + T.x1) / 2}
                  y={T.base + P.rotDy}
                  fill={KIN.cyan}
                  fontSize={P.rotPx}
                  letterSpacing={1}
                  textAnchor="middle"
                >
                  afiliação
                </text>
              </g>
            ) : null}

            {!cheia ? (
              <g opacity={interpolate(frame, [0, 4], [0.7, 1], clamp)}>
                <line x1={V.x0} y1={P.chao} x2={V.x1} y2={P.chao} stroke={KIN.ink} strokeWidth={8} opacity={0.72} />
                <line x1={V.x0} y1={V.teto} x2={V.x1} y2={V.teto} stroke={KIN.ink} strokeWidth={5} opacity={0.4} strokeDasharray="22 16" />
                {[0, 1, 2].map((i) => (
                  <line key={i} x1={V.x0 + 18 + i * 64} y1={(V.teto + P.chao) / 2} x2={V.x0 + 58 + i * 64} y2={(V.teto + P.chao) / 2} stroke={KIN.ink} strokeWidth={4} opacity={0.3} />
                ))}

                {rivais.map((r) => (
                  <g key={r.i} opacity={r.op} filter={r.vel > 4 ? "url(#cxf-blurH)" : undefined}>
                    <g transform={`translate(${r.x + r.impacto * 5} ${(V.teto + P.chao) / 2})`}>
                      <rect x={-43} y={-43} width={86} height={86} rx={13} fill={KIN.ink} opacity={0.12} />
                      <rect
                        x={-43}
                        y={-43}
                        width={86}
                        height={86}
                        rx={13}
                        fill="none"
                        stroke={r.impacto > 0.05 ? KIN.red : KIN.ink}
                        strokeWidth={5}
                      />
                      <circle r={16} fill="none" stroke={r.impacto > 0.05 ? KIN.red : KIN.ink} strokeWidth={4} />
                      <path d="M -8 9 L 0 -10 L 8 9" fill="none" stroke={r.impacto > 0.05 ? KIN.red : KIN.ink} strokeWidth={4} strokeLinejoin="round" />
                    </g>
                  </g>
                ))}

                <rect x={V.cancela - 34} y={V.teto - 66} width={68} height={60} rx={6} fill={KIN.red} opacity={0.94} />
                <g clipPath="url(#cxf-barra)">
                  <rect x={V.cancela - 22} y={V.teto - 10} width={44} height={P.chao - V.teto + 10} fill={KIN.red} opacity={0.9} />
                  {Array.from({ length: 8 }, (_, i) => (
                    <line
                      key={i}
                      x1={V.cancela - 26}
                      y1={V.teto + i * 24 - 10}
                      x2={V.cancela + 26}
                      y2={V.teto + i * 24 - 32}
                      stroke={KIN.bg}
                      strokeWidth={8}
                      opacity={0.5}
                    />
                  ))}
                </g>
                {pCanc > 0.98 ? (
                  <g opacity={interpolate(frame, [impactFrame, impactFrame + 4], [0, 1], clamp)}>
                    <line x1={V.cancela - 44} y1={P.chao} x2={V.cancela - 18} y2={P.chao} stroke={KIN.red} strokeWidth={9} strokeLinecap="round" />
                    <line x1={V.cancela + 18} y1={P.chao} x2={V.cancela + 44} y2={P.chao} stroke={KIN.red} strokeWidth={9} strokeLinecap="round" />
                  </g>
                ) : null}
                {imp.flash > 0.004 ? (
                  <circle cx={V.cancela} cy={P.chao - 40} r={150} fill="url(#cxf-flash)" opacity={imp.flash * 0.75} />
                ) : null}
              </g>
            ) : null}

            <g opacity={pDir} transform={`translate(${P.cx} ${P.chao}) scale(${0.94 + pDir * 0.06}) translate(${-P.cx} ${-P.chao})`}>
              <rect x={P.cx - P.lajeW / 2} y={P.chao} width={P.lajeW} height={P.lajeH} rx={3} fill={ouro} opacity={0.9} />
              {[-1, 1].map((s) => (
                <line
                  key={s}
                  x1={P.cx + s * (P.headW / 2 - 10)}
                  y1={P.headY + P.headH}
                  x2={P.cx + s * (P.headW / 2 - 10)}
                  y2={P.chao}
                  stroke={ouro}
                  strokeWidth={9}
                  opacity={0.42}
                />
              ))}

              <g>
                {blocos.map((b) => (
                  <g
                    key={b.k}
                    filter={b.vel > 6 ? "url(#cxf-blurV)" : undefined}
                    transform={`translate(0 ${b.base}) scale(1 ${b.sq}) translate(0 ${-b.base})`}
                  >
                    <rect x={P.cx - P.bw / 2} y={b.topo} width={P.bw} height={P.bh} rx={4} fill={ouro} opacity={0.86} stroke={KIN.bg} strokeWidth={3} />
                    <line
                      x1={P.cx - P.bw / 2 + 12}
                      y1={b.topo + P.bh * 0.34}
                      x2={P.cx + P.bw / 2 - 12}
                      y2={b.topo + P.bh * 0.34}
                      stroke={KIN.bg}
                      strokeWidth={Math.max(2, P.bh * 0.06)}
                      opacity={0.35}
                    />
                  </g>
                ))}
              </g>
              {Array.from({ length: P.pre }, (_, k) => (
                <rect
                  key={`pre${k}`}
                  x={P.cx - P.bw / 2}
                  y={P.chao - (k + 1) * P.passo}
                  width={P.bw}
                  height={P.bh}
                  rx={4}
                  fill={ouro}
                  opacity={0.86}
                  stroke={KIN.bg}
                  strokeWidth={3}
                />
              ))}

              <g transform={`translate(0 ${golpe * 16})`}>
                <rect x={P.cx - P.headW / 2} y={P.headY} width={P.headW} height={P.headH} rx={4} fill={ouro} opacity={0.94} />
                <rect
                  x={P.cx - P.headW / 2 + 16}
                  y={P.headY + P.headH}
                  width={P.headW - 32}
                  height={Math.max(4, P.headH * 0.2)}
                  fill={ouro}
                  opacity={0.6}
                />
              </g>
              {quedas.map((q, k) => {
                const t = interpolate(frame, [q, q + 9], [0, 1], clamp);
                if (frame < q || t >= 1) return null;
                const y = P.chao - (k + 1 + P.pre) * P.passo;
                return (
                  <line
                    key={`ch${k}`}
                    x1={P.cx - P.bw / 2 - t * 40}
                    y1={y}
                    x2={P.cx + P.bw / 2 + t * 40}
                    y2={y}
                    stroke={ouro}
                    strokeWidth={4}
                    opacity={(1 - t) * 0.85}
                  />
                );
              })}

              <text
                {...rot}
                x={P.cx}
                y={P.chao + P.rotDy}
                fill={ouro}
                fontSize={P.rotPx}
                letterSpacing={1}
                textAnchor="middle"
              >
                patrocínio
              </text>
            </g>
          </g>
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: cheia
            ? `translate(${(T.x0 + T.x1) / 2 + dxEsq - 960}px, ${T.base - 120 - 540}px)`
            : `translate(${V.cancela - 960}px, ${P.chao - 46 - 540}px)`,
          opacity: fade,
        }}
      >
        <Ricochet
          frame={frame}
          fps={fps}
          impactFrame={impactFrame}
          colors={cheia ? [KIN.green, KIN.cyan] : [KIN.red, KIN.gold]}
          count={cheia ? 12 : 10}
          spread={cheia ? 130 : 66}
        />
      </div>

      {cheia && imp.flash > 0.004 ? (
        <Flash opacity={imp.flash * 0.5 * fade} color={KIN.green} at={`${((((T.x0 + T.x1) / 2 + dxEsq) / 1920) * 100).toFixed(1)}% ${(((T.base - 120) / 1080) * 100).toFixed(1)}%`} />
      ) : null}
    </AbsoluteFill>
  );
};

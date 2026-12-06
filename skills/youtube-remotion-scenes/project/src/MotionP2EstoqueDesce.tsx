import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SUCK, useImpact } from "./fx";

export const p2EstoqueDesceSchema = z.object({
  durF: z.number().int().default(210),
  transparent: z.boolean().default(true),
  impactFrame: z.number().int().default(166),

  chapaX: z.number().default(368),
  chapaY: z.number().default(200),
  chapaW: z.number().default(256),
  chapaH: z.number().default(796),
  chapaR: z.number().default(16),

  chapaOp: z.number().default(0.96),
  aberturaF: z.number().int().default(10),
  fFecha: z.number().int().default(203),
  fechaF: z.number().int().default(6),

  colX: z.number().default(396),
  colW: z.number().default(112),

  baseY: z.number().default(900),
  unidadeH: z.number().default(76),
  gap: z.number().default(8),
  nUnidades: z.number().int().default(5),
  nascimentoStagger: z.number().int().default(2),
  nascimentoF: z.number().int().default(5),
  sw: z.number().default(4),

  saidas: z.array(z.number()).default([12, 41, 47, 59, 91]),
  saidaF: z.number().int().default(14),

  fEsquenta: z.number().int().default(59),

  fVazio: z.number().int().default(91),

  fioX: z.number().default(566),
  fioY0: z.number().default(250),
  fioY1: z.number().default(880),
  fioOp: z.number().default(0.3),
  bolhaW: z.number().default(72),
  bolhaH: z.number().default(40),
  bolhaY: z.array(z.number()).default([300, 400, 500, 600, 700]),
  bolhaAntesF: z.number().int().default(10),

  fFerrolho: z.number().int().default(139),
  ferrolhoDeY: z.number().default(300),
  ferrolhoY: z.number().default(462),
  ferrolhoW: z.number().default(140),
  ferrolhoH: z.number().default(26),
  fPulsoFerrolho: z.number().int().default(203),

  fBolhaFinal: z.number().int().default(150),
  bolhaFinalDeY: z.number().default(250),
  bolhaFinalY: z.number().default(432),
  bolhaFinalW: z.number().default(96),
  bolhaFinalH: z.number().default(56),

  shake: z.number().default(4),
  pulse: z.number().default(0.1),
  flashDurF: z.number().int().default(8),
  flashOp: z.number().default(0.85),
  ricochetN: z.number().int().default(14),
  ricochetSpread: z.number().default(90),

  corUnidade: z.string().default(KIN.gold),
  corFio: z.string().default(KIN.cyan),
  corVenda: z.string().default(KIN.green),
  corFalha: z.string().default(KIN.red),
  corFrio: z.string().default(KIN.grid),
});

export const p2EstoqueDesceDefaults = p2EstoqueDesceSchema.parse({});

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], easing?: (n: number) => number) =>
  interpolate(f, a, b, easing ? { ...clamp, easing } : clamp);

export const MotionP2EstoqueDesce: React.FC<z.infer<typeof p2EstoqueDesceSchema>> = ({
  durF, transparent, impactFrame,
  chapaX, chapaY, chapaW, chapaH, chapaR, chapaOp, aberturaF, fFecha, fechaF,
  colX, colW, baseY, unidadeH, gap, nUnidades, nascimentoStagger, nascimentoF, sw,
  saidas, saidaF, fEsquenta, fVazio,
  fioX, fioY0, fioY1, fioOp, bolhaW, bolhaH, bolhaY, bolhaAntesF,
  fFerrolho, ferrolhoDeY, ferrolhoY, ferrolhoW, ferrolhoH, fPulsoFerrolho,
  fBolhaFinal, bolhaFinalDeY, bolhaFinalY, bolhaFinalW, bolhaFinalH,
  shake, pulse, flashDurF, flashOp, ricochetN, ricochetSpread,
  corUnidade, corFio, corVenda, corFalha, corFrio,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake, pulse, flashDur: flashDurF });

  const cx = colX + colW / 2;
  const slotTop = (i: number) => baseY - (i + 1) * unidadeH - i * gap;
  const slotCy = (i: number) => slotTop(i) + unidadeH / 2;

  const saidaDaUnidade = (i: number) => saidas[nUnidades - 1 - i] ?? 1e9;

  const abre = c01(ip(frame, [0, aberturaF], [0, 1], SUCK));
  const fecha = c01(ip(frame, [fFecha, Math.min(fFecha + fechaF, durF - 1)], [1, 0], SUCK));
  const abrindo = frame < fFecha;
  const clipH = chapaH * (abrindo ? abre : fecha);
  const clipY = abrindo
    ? chapaY + chapaH - clipH
    : ferrolhoY - (ferrolhoY - chapaY) * fecha;

  const assento = saidas.reduce(
    (acc, r) => acc + ip(frame, [r, r + 4, r + 11], [0, 6, 0]),
    0,
  );

  const ferrProg = spring({
    frame: frame - fFerrolho,
    fps,
    config: { damping: 11, mass: 0.6, stiffness: 170 },
  });
  const ferrY = interpolate(ferrProg, [0, 1], [ferrolhoDeY, ferrolhoY]);
  const ferrOp = c01(ip(frame, [fFerrolho, fFerrolho + 4], [0, 1]));
  const pulsoFerr = ip(frame, [fPulsoFerrolho - 4, fPulsoFerrolho, fPulsoFerrolho + 6], [0, 1, 0]);

  const friagem = c01(ip(frame, [fFerrolho, fFerrolho + 16], [0, 1]));

  const bfDesce = ip(frame, [fBolhaFinal, impactFrame], [bolhaFinalDeY, bolhaFinalY], SUCK);
  const bfVolta = ip(frame, [impactFrame, impactFrame + 12, impactFrame + 30], [0, 86, 64], OUT);
  const bfY = frame < impactFrame ? bfDesce : bolhaFinalY - bfVolta;
  const bfSy = ip(frame, [impactFrame, impactFrame + 3, impactFrame + 8], [1, 0.55, 1]);
  const bfSx = ip(frame, [impactFrame, impactFrame + 3, impactFrame + 8], [1, 1.3, 1]);
  const bfOp =
    c01(ip(frame, [fBolhaFinal, fBolhaFinal + 5], [0, 1])) *
    c01(ip(frame, [impactFrame + 22, impactFrame + 34], [1, 0]));
  const bfCor = frame < impactFrame ? corFio : corFalha;

  const flashVazio = ip(frame, [fVazio - 1, fVazio, fVazio + 2], [0, 1, 0]);

  const unidades = Array.from({ length: nUnidades }, (_, i) => {
    const nasce = c01(ip(frame, [i * nascimentoStagger, i * nascimentoStagger + nascimentoF], [0, 1], OUT));
    const r = saidaDaUnidade(i);
    const p = c01(ip(frame, [r, r + saidaF], [0, 1], SUCK));
    if (nasce <= 0.01 || p >= 1) return null;

    const alvoY = bolhaY[nUnidades - 1 - i] ?? fioY0;
    const x = cx + (fioX - cx) * p;
    const y = slotCy(i) + (alvoY - slotCy(i)) * p;
    const sy = ip(p, [0, 0.45, 1], [1, 1.55, 0.12]) * (p > 0 ? 1 : nasce * 0.4 + 0.6);
    const sx = ip(p, [0, 0.45, 1], [1, 0.55, 0.12]) * (p > 0 ? 1 : nasce * 0.4 + 0.6);
    const blur = p > 0 ? ip(p, [0, 0.35, 0.75, 1], [0, 2, 6, 1]) : 0;

    const quente = i === 0 ? c01(ip(frame, [fEsquenta, fEsquenta + 10], [0, 1])) : 0;
    return { i, x, y, sx, sy, blur, voando: p > 0, op: nasce * ip(p, [0, 0.7, 1], [1, 0.85, 0]), quente };
  });

  const conteudo = (
    <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <GlowDefs id="p2ed-glow" std={3.2} />
        <GlowDefs id="p2ed-glow-forte" std={6} />
        <clipPath id="p2ed-chapa">
          <rect x={chapaX} y={clipY} width={chapaW} height={clipH} rx={chapaR} />
        </clipPath>
        <radialGradient id="p2ed-flash">
          <stop offset="0%" stopColor={corUnidade} stopOpacity={0.95} />
          <stop offset="55%" stopColor={corUnidade} stopOpacity={0.22} />
          <stop offset="100%" stopColor={corUnidade} stopOpacity={0} />
        </radialGradient>
        <linearGradient id="p2ed-chapa-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#11151E" />
          <stop offset="100%" stopColor={KIN.bg} />
        </linearGradient>
      </defs>

      <g clipPath="url(#p2ed-chapa)">
        <rect
          x={chapaX}
          y={chapaY}
          width={chapaW}
          height={chapaH}
          rx={chapaR}
          fill="url(#p2ed-chapa-fill)"
          opacity={chapaOp}
        />
        <rect
          x={chapaX + 0.5}
          y={chapaY + 0.5}
          width={chapaW - 1}
          height={chapaH - 1}
          rx={chapaR}
          fill="none"
          stroke={corUnidade}
          strokeOpacity={0.16}
          strokeWidth={1.5}
        />

        <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
          <line
            x1={fioX}
            y1={fioY0}
            x2={fioX}
            y2={fioY1}
            stroke={corFio}
            strokeOpacity={fioOp}
            strokeWidth={2}
            strokeLinecap="round"
          />
          {[0, 1, 2].map((k) => {
            const t = ((frame * 2.2 + k * 70) % 210) / 210;
            return (
              <circle
                key={`fp${k}`}
                cx={fioX}
                cy={fioY0 + (fioY1 - fioY0) * t}
                r={4}
                fill={corFio}
                opacity={0.5 * Math.sin(Math.PI * t)}
              />
            );
          })}

          {saidas.slice(0, nUnidades).map((r, k) => {
            const op = c01(ip(frame, [r - bolhaAntesF, r - bolhaAntesF + 6], [0, 1])) *
              c01(ip(frame, [r + 26, r + 40], [1, 0]));
            if (op <= 0.01) return null;
            const fechou = c01(ip(frame, [r - 2, r + 4], [0, 1], OUT));
            const s = 1 + ip(frame, [r, r + 3, r + 9], [0, 0.18, 0]);
            const by = bolhaY[k] ?? fioY0;
            return (
              <g key={`b${k}`} opacity={op} transform={`translate(${fioX} ${by}) scale(${s}) translate(${-fioX} ${-by})`}>
                <rect
                  x={fioX - bolhaW / 2}
                  y={by - bolhaH / 2}
                  width={bolhaW}
                  height={bolhaH}
                  rx={12}
                  fill={corVenda}
                  fillOpacity={0.22 * fechou}
                  stroke={fechou > 0.5 ? corVenda : corFio}
                  strokeOpacity={0.45 + 0.5 * fechou}
                  strokeWidth={3}
                  filter={fechou > 0.5 ? "url(#p2ed-glow)" : undefined}
                />
                <line
                  x1={fioX - bolhaW / 2 + 14}
                  y1={by - 6}
                  x2={fioX - bolhaW / 2 + 14 + (bolhaW - 28) * fechou}
                  y2={by - 6}
                  stroke={corVenda}
                  strokeOpacity={0.85 * fechou}
                  strokeWidth={3}
                  strokeLinecap="round"
                />
                <line
                  x1={fioX - bolhaW / 2 + 14}
                  y1={by + 7}
                  x2={fioX - bolhaW / 2 + 14 + (bolhaW - 40) * fechou}
                  y2={by + 7}
                  stroke={corVenda}
                  strokeOpacity={0.6 * fechou}
                  strokeWidth={3}
                  strokeLinecap="round"
                />
              </g>
            );
          })}

          {Array.from({ length: nUnidades }, (_, i) => (
            <rect
              key={`v${i}`}
              x={colX}
              y={slotTop(i)}
              width={colW}
              height={unidadeH}
              rx={6}
              fill="none"
              stroke={corFrio}
              strokeOpacity={0.5 - 0.2 * friagem}
              strokeWidth={2}
              strokeDasharray="8 9"
            />
          ))}

          <rect
            x={colX - 10}
            y={baseY + 6}
            width={colW + 20}
            height={14}
            rx={4}
            fill="none"
            stroke={corUnidade}
            strokeOpacity={0.7}
            strokeWidth={sw}
          />
          {[colX - 10, colX + colW + 10].map((gx, k) => (
            <line
              key={`g${k}`}
              x1={gx}
              y1={slotTop(nUnidades - 1) - 14}
              x2={gx}
              y2={baseY + 6}
              stroke={corUnidade}
              strokeOpacity={0.3}
              strokeWidth={2}
            />
          ))}

          {unidades.map((u) =>
            !u ? null : (
              <g
                key={`u${u.i}`}
                opacity={u.op}
                transform={`translate(${u.x} ${u.y + (u.voando ? 0 : assento)}) scale(${u.sx} ${u.sy})`}
                style={u.blur > 0.05 ? { filter: `blur(${u.blur}px)` } : undefined}
              >
                <rect
                  x={-colW / 2}
                  y={-unidadeH / 2}
                  width={colW}
                  height={unidadeH}
                  rx={6}
                  fill={corUnidade}
                  fillOpacity={0.1 + 0.08 * u.quente}
                  stroke={corUnidade}
                  strokeOpacity={0.78 + 0.22 * u.quente}
                  strokeWidth={sw + u.quente}
                  filter={u.quente > 0.4 ? "url(#p2ed-glow-forte)" : "url(#p2ed-glow)"}
                />
                <line
                  x1={-colW / 2}
                  y1={-unidadeH / 2 + 20}
                  x2={colW / 2}
                  y2={-unidadeH / 2 + 20}
                  stroke={corUnidade}
                  strokeOpacity={0.55}
                  strokeWidth={2}
                />
                <line
                  x1={0}
                  y1={-unidadeH / 2 + 20}
                  x2={0}
                  y2={unidadeH / 2}
                  stroke={corUnidade}
                  strokeOpacity={0.4}
                  strokeWidth={2}
                />
              </g>
            ),
          )}

          {flashVazio > 0.01 ? (
            <ellipse
              cx={cx}
              cy={slotCy(0)}
              rx={150}
              ry={110}
              fill="url(#p2ed-flash)"
              opacity={flashVazio * 0.9}
            />
          ) : null}

          {bfOp > 0.01 ? (
            <g
              opacity={bfOp}
              transform={`translate(${cx} ${bfY}) scale(${bfSx} ${bfSy})`}
            >
              <rect
                x={-bolhaFinalW / 2}
                y={-bolhaFinalH / 2}
                width={bolhaFinalW}
                height={bolhaFinalH}
                rx={14}
                fill={bfCor}
                fillOpacity={0.18}
                stroke={bfCor}
                strokeOpacity={0.95}
                strokeWidth={3.5}
                filter="url(#p2ed-glow)"
              />
            </g>
          ) : null}

          {ferrOp > 0.01 ? (
            <g opacity={ferrOp}>
              <rect
                x={cx - ferrolhoW / 2}
                y={ferrY - ferrolhoH / 2}
                width={ferrolhoW}
                height={ferrolhoH}
                rx={6}
                fill={corUnidade}
                fillOpacity={0.2 + 0.25 * pulsoFerr}
                stroke={corUnidade}
                strokeOpacity={0.9}
                strokeWidth={sw + 1.5 * pulsoFerr}
                filter="url(#p2ed-glow)"
              />
              {[-1, 1].map((s) => (
                <rect
                  key={`bt${s}`}
                  x={cx + s * (ferrolhoW / 2) - (s > 0 ? 12 : 0)}
                  y={ferrY - ferrolhoH / 2 - 10}
                  width={12}
                  height={ferrolhoH + 20}
                  rx={3}
                  fill="none"
                  stroke={corUnidade}
                  strokeOpacity={0.75}
                  strokeWidth={3}
                />
              ))}
            </g>
          ) : null}
        </g>
      </g>
    </svg>
  );

  return (
    <AbsoluteFill style={transparent ? undefined : { backgroundColor: KIN.bg }}>
      {conteudo}

      <div
        style={{
          position: "absolute",
          left: chapaX,
          top: clipY,
          width: chapaW,
          height: clipH,
          borderRadius: chapaR,
          overflow: "hidden",
          pointerEvents: "none",
          transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)`,
        }}
      >
        <div style={{ position: "absolute", left: cx - chapaX, top: ferrolhoY - clipY, width: 0, height: 0 }}>
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={fFerrolho + 11}
            colors={[corUnidade, corFrio]}
            count={10}
            spread={ricochetSpread * 0.7}
          />
        </div>
        <div style={{ position: "absolute", left: cx - chapaX, top: bolhaFinalY - clipY, width: 0, height: 0 }}>
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={impactFrame}
            colors={[corFalha, corUnidade]}
            count={ricochetN}
            spread={ricochetSpread}
          />
        </div>
        {imp.flash > 0.004 ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `radial-gradient(46% 22% at ${((cx - chapaX) / chapaW) * 100}% ${((bolhaFinalY - clipY) / Math.max(1, clipH)) * 100}%, ${corFalha}, transparent 62%)`,
              opacity: imp.flash * flashOp,
              mixBlendMode: "screen",
            }}
          />
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

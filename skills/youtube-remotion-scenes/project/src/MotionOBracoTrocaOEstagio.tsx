import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, SUCK, clamp, useImpact, GlowDefs } from "./fx";

export const oBracoTrocaOEstagioSchema = z.object({
  durF: z.number().default(90),
  transparent: z.boolean().default(true),

  impactFrame: z.number().default(26),

  bracoF: z.number().default(12),

  zonaX: z.number().default(1590),
  zonaY: z.number().default(20),
  zonaW: z.number().default(310),
  zonaH: z.number().default(300),

  colW: z.number().default(130),
  colH: z.number().default(225),
  colGap: z.number().default(30),
  colTopY: z.number().default(68),
  taperPx: z.number().default(26),
  bandaGap: z.number().default(6),

  cardW: z.number().default(88),
  cardH: z.number().default(32),
  cardR: z.number().default(6),

  drawF: z.number().default(8),
  fadeInF: z.number().default(5),
  fadeOutF: z.number().default(9),
  alcanceF: z.number().default(4),
  fechaF: z.number().default(2),
  recuoF: z.number().default(2),
  recuoPx: z.number().default(8),
  arcoCtrlY: z.number().default(50),
  ombroDY: z.number().default(34),
  gripDY: z.number().default(7),
  recolheF: z.number().default(34),
  recolheDurF: z.number().default(11),
  piscaDurF: z.number().default(9),
  verdeF: z.number().default(2),
  respiroF: z.number().default(30),
  respiroHz: z.number().default(0.9),
  respiroAmp: z.number().default(0.03),
  anelN: z.number().default(2),
  anelDurF: z.number().default(13),
  anelRMax: z.number().default(46),

  shakePx: z.number().default(5),
  ricochetePx: z.number().default(8),
  flashOp: z.number().default(0.42),
  flashR: z.number().default(120),
  blurMax: z.number().default(3.5),

  scrimOp: z.number().default(0.3),
  scrimBlur: z.number().default(22),
  scrimX: z.number().default(1664),
  scrimY: z.number().default(108),
  scrimW: z.number().default(162),
  scrimH: z.number().default(142),

  swColuna: z.number().default(2.6),
  swCard: z.number().default(2.6),
  swBraco: z.number().default(7),
  corpoOp: z.number().default(0.88),
  haloStd: z.number().default(4),
  corColuna: z.string().default(KIN.gold),
  corBraco: z.string().default(KIN.cyan),
  corSubiu: z.string().default(KIN.green),
  corFundo: z.string().default(KIN.bg),
});
export type OBracoTrocaOEstagioProps = z.infer<typeof oBracoTrocaOEstagioSchema>;
export const oBracoTrocaOEstagioDefaults: OBracoTrocaOEstagioProps =
  oBracoTrocaOEstagioSchema.parse({});

export const MotionOBracoTrocaOEstagio: React.FC<OBracoTrocaOEstagioProps> = (p) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cx = p.zonaX + p.zonaW / 2;
  const bandaH = (p.colH - 2 * p.bandaGap) / 3;
  const colLX = cx - p.colGap / 2 - p.colW;
  const colRX = cx + p.colGap / 2;
  const topo = p.colTopY;
  const meiaL = (yLocal: number) => p.colW / 2 - (p.taperPx / 2) * (yLocal / p.colH);
  const bandaTop = (i: number) => topo + i * (bandaH + p.bandaGap);
  const bandaCY = (i: number) => bandaTop(i) + bandaH / 2;

  const banda = (colX: number, i: number) => {
    const y0 = bandaTop(i);
    const y1 = y0 + bandaH;
    const a = meiaL(y0 - topo);
    const b = meiaL(y1 - topo);
    const c = colX + p.colW / 2;
    return `M${c - a} ${y0} L${c + a} ${y0} L${c + b} ${y1} L${c - b} ${y1} Z`;
  };

  const origem = { x: colLX + p.colW / 2, y: bandaCY(1) };
  const destino = { x: colRX + p.colW / 2, y: bandaCY(0) };

  const fade = interpolate(
    f,
    [0, p.fadeInF, p.durF - 1 - p.fadeOutF, p.durF - 1],
    [0, 1, 1, 0],
    clamp,
  );

  const draw = interpolate(f, [0, p.drawF], [0, 1], { ...clamp, easing: SUCK });

  const fAlcance = p.bracoF + p.alcanceF;
  const fFecha = fAlcance + p.fechaF;
  const fRecuo = fFecha + p.recuoF;
  const fPousa = p.impactFrame;

  const imp = useImpact(f, fps, fPousa, {
    shake: p.shakePx,
    flashDur: 5,
    pulse: 0.14,
  });

  const recuo = interpolate(f, [fFecha, fRecuo], [0, 1], { ...clamp, easing: SUCK });

  const viagem = interpolate(f, [fRecuo, fPousa], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  const assenta = spring({
    frame: f - fPousa,
    fps,
    config: { damping: 9, mass: 0.45, stiffness: 210 },
  });
  const ric = f < fPousa ? 0 : (1 - assenta) * p.ricochetePx;

  const ctrl = { x: cx, y: p.zonaY + p.arcoCtrlY };
  const bez = (t: number) => {
    const u = 1 - t;
    return {
      x: u * u * origem.x + 2 * u * t * ctrl.x + t * t * destino.x,
      y: u * u * origem.y + 2 * u * t * ctrl.y + t * t * destino.y,
    };
  };
  const pos = bez(viagem);
  const cardX = pos.x - recuo * p.recuoPx * (1 - viagem);
  const cardY = pos.y - ric;

  const vel = viagem > 0 && viagem < 1 ? Math.sin(Math.PI * Math.min(1, viagem * 1.15)) : 0;
  const blurCard = vel * p.blurMax;

  const cardVivo = interpolate(f, [0, p.fadeInF + 1], [0, 1], clamp);

  const entra = interpolate(f, [p.bracoF, fAlcance], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const recolhe = interpolate(
    f,
    [p.recolheF, p.recolheF + p.recolheDurF],
    [0, 1],
    { ...clamp, easing: SUCK },
  );

  const ombroX = p.zonaX - 40;
  const ombroY = p.zonaY + p.ombroDY;
  const alvo = f < fFecha ? origem : { x: cardX, y: cardY };
  const gripAlvo = { x: alvo.x, y: alvo.y - p.cardH / 2 - p.gripDY };
  const gripX0 = p.zonaX + p.swBraco;
  const gx0 = interpolate(entra, [0, 1], [gripX0, gripAlvo.x], clamp);
  const gy0 = interpolate(entra, [0, 1], [ombroY, gripAlvo.y], clamp);
  const gX = gx0 + recolhe * (ombroX - gx0);
  const gY = gy0 + recolhe * (ombroY - gy0);
  const cotX = gX;
  const fecha = interpolate(f, [fAlcance, fFecha], [0, 1], clamp);
  const abre = interpolate(f, [p.recolheF, p.recolheF + 2], [0, 1], clamp);
  const garraFech = Math.max(0, fecha - abre);
  const bracoOp = interpolate(
    f,

    [p.bracoF - 1, p.bracoF + 1, p.recolheF + p.recolheDurF - 3, p.recolheF + p.recolheDurF],
    [0, 1, 1, 0],
    clamp,
  );

  const blurBraco = Math.min(
    p.blurMax,
    (1 - Math.abs(1 - 2 * entra)) * p.blurMax * (f < fAlcance ? 1 : 0) +
      vel * p.blurMax * 0.6 +
      4 * recolhe * (1 - recolhe) * p.blurMax * 0.45,
  );

  const verde = interpolate(f, [fPousa - p.verdeF, fPousa], [0, 1], clamp);
  const pisca = interpolate(f, [fPousa - 1, fPousa, fPousa + p.piscaDurF], [0, 1, 0], clamp);

  const flashOwn = interpolate(f, [fPousa - 1, fPousa, fPousa + 2], [0, 1, 0], clamp);

  const respiroOn = interpolate(f, [p.respiroF, p.respiroF + 6], [0, 1], clamp);
  const respiro =
    1 + respiroOn * p.respiroAmp * 0.5 * (1 - Math.cos((2 * Math.PI * p.respiroHz * f) / fps));
  const escColuna = respiro * (1 + imp.pulse * 0.35);

  const aneis = Array.from({ length: p.anelN }, (_, i) => {
    const t = interpolate(f, [fPousa + i * 4, fPousa + i * 4 + p.anelDurF], [0, 1], clamp);
    return { r: t * p.anelRMax, op: t <= 0 || t >= 1 ? 0 : interpolate(t, [0, 0.25, 1], [0, 0.75, 0]) };
  });

  const clip = `inset(${p.zonaY}px ${1920 - (p.zonaX + p.zonaW)}px ${1080 - (p.zonaY + p.zonaH)}px ${p.zonaX}px)`;
  const glow = "bracoEstagioGlow";

  const colunas = [colLX, colRX];

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : p.corFundo }}>
      <div style={{ position: "absolute", inset: 0, clipPath: clip }}>
        <div
          style={{
            position: "absolute",
            left: p.scrimX,
            top: p.scrimY,
            width: p.scrimW,
            height: p.scrimH,
            borderRadius: 30,
            background: p.corFundo,
            filter: `blur(${p.scrimBlur}px)`,
            opacity: p.scrimOp * fade,
            pointerEvents: "none",
          }}
        />

        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)`,
            opacity: fade,
          }}
        >
          <defs>
            <GlowDefs id={glow} std={p.haloStd} />
            <clipPath id="bracoEstagioZona">
              <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
            </clipPath>
            <radialGradient id="bracoEstagioFlash">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
              <stop offset="55%" stopColor={p.corSubiu} stopOpacity={0.45} />
              <stop offset="100%" stopColor={p.corSubiu} stopOpacity={0} />
            </radialGradient>
          </defs>

          <g clipPath="url(#bracoEstagioZona)">
            {colunas.map((colX, ci) => {
              const ccx = colX + p.colW / 2;
              return (
                <g
                  key={ci}
                  transform={`translate(${ccx} ${topo + p.colH / 2}) scale(${escColuna}) translate(${-ccx} ${-(topo + p.colH / 2)})`}
                >
                  {[0, 1, 2].map((bi) => {

                    const ordem = 2 - bi;
                    const d = interpolate(
                      draw,
                      [ordem / 3, (ordem + 1) / 3],
                      [0, 1],
                      clamp,
                    );
                    if (d <= 0.02) return null;
                    const destinoAceso = ci === 1 && bi === 0;
                    const origemVazia = ci === 0 && bi === 1;
                    const cor = destinoAceso && verde > 0
                      ? p.corSubiu
                      : p.corColuna;

                    const luz = destinoAceso ? verde : origemVazia ? pisca * 0.5 : 0;
                    return (
                      <g key={bi} opacity={d}>
                        <path
                          d={banda(colX, bi)}
                          fill={p.corFundo}
                          fillOpacity={p.corpoOp * d}
                        />
                        <path
                          d={banda(colX, bi)}
                          fill={cor}
                          fillOpacity={0.06 + 0.26 * luz}
                        />
                        <path
                          d={banda(colX, bi)}
                          fill="none"
                          stroke={cor}
                          strokeWidth={p.swColuna + 1.4 * luz}
                          strokeLinejoin="round"
                          filter={luz > 0.05 ? `url(#${glow})` : undefined}
                          opacity={0.55 + 0.45 * Math.max(d, luz)}
                        />
                      </g>
                    );
                  })}
                </g>
              );
            })}

            {aneis.map((a, i) =>
              a.op <= 0.01 ? null : (
                <circle
                  key={i}
                  cx={destino.x}
                  cy={destino.y}
                  r={Math.max(1, a.r)}
                  fill="none"
                  stroke={p.corSubiu}
                  strokeWidth={2.4}
                  opacity={a.op}
                />
              ),
            )}

            {cardVivo > 0.02 && (
              <g
                opacity={cardVivo}
                style={{ filter: blurCard > 0.3 ? `blur(${blurCard}px)` : undefined }}
              >
                <rect
                  x={cardX - p.cardW / 2}
                  y={cardY - p.cardH / 2}
                  width={p.cardW}
                  height={p.cardH}
                  rx={p.cardR}
                  fill={p.corFundo}
                  fillOpacity={0.92}
                  stroke={p.corColuna}
                  strokeWidth={p.swCard}
                  filter={`url(#${glow})`}
                />
                <circle
                  cx={cardX - p.cardW / 2 + 15}
                  cy={cardY}
                  r={6.5}
                  fill="none"
                  stroke={p.corColuna}
                  strokeWidth={2}
                  opacity={0.8}
                />
                <rect
                  x={cardX - p.cardW / 2 + 28}
                  y={cardY - 7}
                  width={p.cardW - 40}
                  height={4}
                  rx={2}
                  fill={p.corColuna}
                  opacity={0.72}
                />
                <rect
                  x={cardX - p.cardW / 2 + 28}
                  y={cardY + 2}
                  width={(p.cardW - 40) * 0.6}
                  height={4}
                  rx={2}
                  fill={p.corColuna}
                  opacity={0.46}
                />
              </g>
            )}

            {bracoOp > 0.02 && (
              <g
                opacity={bracoOp}
                style={{ filter: blurBraco > 0.3 ? `blur(${blurBraco}px)` : undefined }}
              >
                {[0.22, 1].map((a, i) => (
                  <g
                    key={i}
                    stroke={p.corBraco}
                    strokeLinecap="round"
                    fill="none"
                    opacity={a}
                  >
                    <line
                      x1={ombroX}
                      y1={ombroY}
                      x2={cotX}
                      y2={ombroY}
                      strokeWidth={i === 0 ? p.swBraco * 2.6 : p.swBraco}
                    />
                    <line
                      x1={cotX}
                      y1={ombroY}
                      x2={gX}
                      y2={gY - 4}
                      strokeWidth={i === 0 ? p.swBraco * 2.1 : p.swBraco * 0.8}
                    />
                    {[-1, 0, 1].map((k) => {
                      const sp = (1 - garraFech) * 11 + 7;
                      return (
                        <path
                          key={k}
                          d={`M${gX + k * sp} ${gY - 5} L${gX + k * sp * 0.3} ${gY + 9}`}
                          strokeWidth={i === 0 ? 8 : 4}
                        />
                      );
                    })}
                  </g>
                ))}
                <circle
                  cx={cotX}
                  cy={ombroY}
                  r={5.5}
                  fill={p.corFundo}
                  stroke={p.corBraco}
                  strokeWidth={3}
                />
              </g>
            )}

            {Math.max(flashOwn, imp.flash / 0.42) > 0.01 && (
              <circle
                cx={destino.x}
                cy={destino.y}
                r={p.flashR}
                fill={`url(#bracoEstagioFlash)`}
                opacity={Math.min(1, p.flashOp * Math.max(flashOwn, imp.flash / 0.42))}
                style={{ mixBlendMode: "screen" }}
              />
            )}
          </g>
        </svg>
      </div>
    </AbsoluteFill>
  );
};

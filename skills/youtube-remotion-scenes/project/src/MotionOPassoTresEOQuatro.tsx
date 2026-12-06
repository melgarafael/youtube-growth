import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { LINHAS, SiloWire } from "./bancoDeDados";
import { Laje, lajeGeo } from "./lajeVps";

export const oPassoTresEOQuatroSchema = z.object({
  durF: z.number().int().default(162),
  transparent: z.boolean().default(true),

  impactFrame: z.number().int().default(12),

  impactSetaF: z.number().int().default(137),

  zonaX: z.number().default(140),
  zonaY: z.number().default(330),
  zonaW: z.number().default(290),
  zonaH: z.number().default(320),
  scrimOp: z.number().default(0.9),
  haloOp: z.number().default(0.34),
  fadeL: z.number().default(62),
  fadeR: z.number().default(62),
  fadeT: z.number().default(62),
  fadeB: z.number().default(62),

  bPainel: z.number().int().default(12),
  fadeInF: z.number().int().default(6),
  fadeOutF: z.number().int().default(8),

  bSilo: z.number().int().default(12),
  bLaje: z.number().int().default(31),
  bPast1: z.number().int().default(101),
  bPast2: z.number().int().default(105),
  bPast3: z.number().int().default(109),
  quedaF: z.number().int().default(10),
  bSeta: z.number().int().default(125),

  rotuloPasso3: z.string().default(""),
  rotuloPasso4: z.string().default(""),
  rotuloPx: z.number().default(58),

  corCorpo: z.string().default(KIN.gold),
  corSeta: z.string().default(KIN.cyan),
});

export const oPassoTresEOQuatroDefaults: z.infer<typeof oPassoTresEOQuatroSchema> =
  oPassoTresEOQuatroSchema.parse({});

const SILO_X = 214, SILO_Y = 390, SILO_SX = 0.8, SILO_SY = 0.299;
const nx = (x: number) => SILO_X + (x - 5) * SILO_SX;
const ny = (y: number) => SILO_Y + (y - 25) * SILO_SY;
const DRUM = {
  x0: nx(5) + 4, x1: nx(215) - 4,
  chao: ny(556),
  teto: ny(46),
  boca: { x: nx(110), y: ny(46) },
};

const RAZOES = LINHAS.slice(0, 3).map((l) => (556 - l) / (556 - 226));
const ALTURA = DRUM.chao - DRUM.teto;
const ANEIS = RAZOES.map((r) => DRUM.chao - r * ALTURA);

const LAJE_G = lajeGeo(330, 576, 150, { h: 32 });

const SETA = { x0: 180, y0: 630, x1: 326, y1: 612 };

export const MotionOPassoTresEOQuatro: React.FC<z.infer<typeof oPassoTresEOQuatroSchema>> = ({
  durF, transparent, impactFrame, impactSetaF,
  zonaX, zonaY, zonaW, zonaH, scrimOp, haloOp,
  fadeL, fadeR, fadeT, fadeB, fadeInF, fadeOutF,
  bPainel, bSilo, bLaje, bPast1, bPast2, bPast3, quedaF, bSeta,
  rotuloPasso3, rotuloPasso4, rotuloPx,
  corCorpo, corSeta,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [bPainel, bPainel + fadeInF], [0, 1], { ...clamp, easing: SUCK });
  const fadeOut = interpolate(frame, [durF - fadeOutF - 2, durF - 2], [1, 0], clamp);
  const alfa = fadeIn * fadeOut;

  const dxEntra = interpolate(frame, [bPainel, bPainel + fadeInF], [-18, 0], { ...clamp, easing: SUCK });

  const imp3 = useImpact(frame, fps, impactFrame, { shake: 1.4, pulse: 0.07, flashDur: 7 });
  const imp4 = useImpact(frame, fps, impactSetaF, { shake: 2, pulse: 0.06, flashDur: 6 });

  const drawSilo = interpolate(frame, [bSilo, bSilo + 10], [0, 1], { ...clamp, easing: OUT });

  const pastilhas = [bPast1, bPast2, bPast3].map((b, i) => {
    const t = interpolate(frame, [b, b + quedaF], [0, 1], { ...clamp, easing: SUCK });

    const yTopo = zonaY + 24;
    const y = yTopo + (DRUM.teto + 20 - yTopo) * t;

    const vis = t > 0 && t < 1 ? 1 : 0;
    const v = Math.max(0, t - 0.15) / 0.85;
    return { i, y, op: vis * interpolate(t, [0, 0.12, 0.86, 1], [0, 1, 1, 0], clamp), st: 1 + v * 0.55 };
  });

  const pousos = [bPast1 + quedaF, bPast2 + quedaF, bPast3 + quedaF];
  const nivelIdx = pousos.reduce((n, p, i) =>
    frame >= p ? interpolate(frame, [p, p + 8], [n, i + 1], { ...clamp, easing: OUT }) : n, 0);
  const nivelY = interpolate(nivelIdx, [0, 1, 2, 3],
    [DRUM.chao, ANEIS[0]!, ANEIS[1]!, ANEIS[2]!], clamp);

  const anelAceso = (i: number) => interpolate(nivelIdx, [i + 0.45, i + 1], [0, 1], clamp);
  const lit = Math.max(drawSilo * 0.25, anelAceso(2) * 0.9);

  const drawLaje = interpolate(frame, [bLaje, bLaje + 12], [0, 1], { ...clamp, easing: OUT });
  const sombra = interpolate(frame, [bLaje + 4, bLaje + 14], [0, 1], { ...clamp, easing: OUT });

  const drawSeta = interpolate(frame, [bSeta, impactSetaF], [0, 1], { ...clamp, easing: SNAP });
  const setaVel = interpolate(frame, [bSeta, impactSetaF - 3, impactSetaF], [0, 1, 0], clamp);
  const cabeca = interpolate(frame, [impactSetaF - 3, impactSetaF, impactSetaF + 5],
    [0, 1.18, 1], { ...clamp, easing: OUT });

  const pulsoTambor = 1 + imp3.pulse
    + interpolate(frame, [pousos[2]!, pousos[2]! + 3, pousos[2]! + 12], [0, 0.06, 0], clamp)
    + imp4.pulse;
  const pulsoLaje = 1 + imp4.pulse;

  if (alfa <= 0.004) return <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }} />;

  const setaD = `M${SETA.x0} ${SETA.y0} L${SETA.x1} ${SETA.y1}`;
  const ang = Math.atan2(SETA.y1 - SETA.y0, SETA.x1 - SETA.x0) * 180 / Math.PI;

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox x={zonaX - 10} y={zonaY - 10} w={zonaW + 20} h={zonaH + 20}
                fadeL={fadeL} fadeR={fadeR} fadeT={fadeT} fadeB={fadeB}
                op={haloOp * alfa} />
      <AbsoluteFill style={{ transform: `translate(${dxEntra + imp4.shakeX}px, ${imp4.shakeY}px)` }}>
        <div style={{
          position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
          borderRadius: 14,
          background: `rgba(11,13,18,${scrimOp * alfa})`,
          boxShadow: `inset 0 0 0 2px rgba(255,194,75,${0.3 * alfa})`,
        }} />
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
          <defs><GlowDefs id="p34-glow" std={3.2} /></defs>

          <g opacity={alfa}
             transform={`translate(${DRUM.boca.x} ${DRUM.chao}) scale(${pulsoTambor}) translate(${-DRUM.boca.x} ${-DRUM.chao})`}>
            <g transform={`translate(${SILO_X} ${SILO_Y}) scale(${SILO_SX} ${SILO_SY}) translate(-5 -25)`}>
              <SiloWire draw={drawSilo} lit={lit} cor={corCorpo} sw={12} />
            </g>

            {nivelIdx > 0.02 && (
              <path
                d={`M${DRUM.x0} ${nivelY} Q${DRUM.boca.x} ${nivelY + 9} ${DRUM.x1} ${nivelY} ` +
                   `L${DRUM.x1} ${DRUM.chao} Q${DRUM.boca.x} ${DRUM.chao + 11} ${DRUM.x0} ${DRUM.chao} Z`}
                fill={corCorpo} opacity={0.42 * Math.min(1, nivelIdx * 2)} />
            )}

            {ANEIS.map((y, i) => {
              const on = anelAceso(i);
              return (
                <g key={i}>
                  <path d={`M${DRUM.x0} ${y} Q${DRUM.boca.x} ${y + 9} ${DRUM.x1} ${y}`}
                        fill="none" stroke={corCorpo} strokeOpacity={(0.34 + on * 0.66) * drawSilo}
                        strokeWidth={6 + on * 3} strokeLinecap="round" />
                  {on > 0.05 && (
                    <path d={`M${DRUM.x0} ${y} Q${DRUM.boca.x} ${y + 9} ${DRUM.x1} ${y}`}
                          fill="none" stroke={corCorpo} strokeOpacity={0.2 * on}
                          strokeWidth={16} strokeLinecap="round" />
                  )}
                </g>
              );
            })}

            {pastilhas.map((p) => p.op <= 0.01 ? null : (
              <g key={p.i} opacity={p.op}
                 transform={`translate(${DRUM.boca.x + (p.i - 1) * 26} ${p.y}) scale(1 ${p.st})`}>
                <rect x={-17} y={-11} width={34} height={22} rx={5}
                      fill={corCorpo} opacity={0.95} />
                <rect x={-17} y={-11} width={34} height={22} rx={5}
                      fill="none" stroke="#FFF3D6" strokeOpacity={0.8} strokeWidth={2} />
                <circle cx={-8} cy={0} r={4} fill={KIN.bg} opacity={0.85} />
              </g>
            ))}
          </g>

          {imp3.flash > 0.01 && (
            <circle cx={DRUM.boca.x} cy={(DRUM.chao + DRUM.teto) / 2} r={92}
                    fill={corCorpo} opacity={imp3.flash * 0.5 * alfa} style={{ mixBlendMode: "screen" }} />
          )}

          <g opacity={alfa}
             transform={`translate(${LAJE_G.centro.x} ${LAJE_G.centro.y}) scale(${pulsoLaje}) translate(${-LAJE_G.centro.x} ${-LAJE_G.centro.y})`}>
            <Laje g={LAJE_G} p={drawLaje} estado="solida" grade={drawLaje}
                  costura={drawLaje * (0.45 + 0.55 * anelAceso(2))} sombra={sombra} sw={4} />
          </g>

          {drawSeta > 0.002 && (
            <g opacity={alfa}>
              <path d={setaD} fill="none" stroke={corSeta} strokeOpacity={0.3 * setaVel}
                    strokeWidth={13} strokeLinecap="round"
                    pathLength={1000} strokeDasharray={1000}
                    strokeDashoffset={1000 * (1 - Math.min(1, drawSeta * 1.12))} />
              <path d={setaD} fill="none" stroke={corSeta} strokeOpacity={0.95}
                    strokeWidth={5} strokeLinecap="round"
                    pathLength={1000} strokeDasharray={1000}
                    strokeDashoffset={1000 * (1 - drawSeta)} />
              {drawSeta > 0.88 && (
                <g transform={`translate(${SETA.x1} ${SETA.y1}) rotate(${ang}) scale(${cabeca})`}>
                  <path d="M0 0 L-21 -11 L-21 11 Z" fill={corSeta} />
                </g>
              )}
            </g>
          )}

          {rotuloPasso3 !== "" && (
            <text x={190} y={548} textAnchor="end"
                  fontFamily="Inter, system-ui, sans-serif" fontWeight={800} fontSize={rotuloPx}
                  fill={corCorpo}
                  opacity={alfa * interpolate(frame, [bSilo + 2, bSilo + 8], [0, 1], clamp)}>
              {rotuloPasso3}
            </text>
          )}
          {rotuloPasso4 !== "" && (
            <text x={243} y={612} textAnchor="end"
                  fontFamily="Inter, system-ui, sans-serif" fontWeight={800} fontSize={rotuloPx}
                  fill={corCorpo}
                  opacity={alfa * interpolate(frame, [bLaje + 2, bLaje + 8], [0, 1], clamp)}>
              {rotuloPasso4}
            </text>
          )}
        </svg>

        <div style={{ position: "absolute", left: DRUM.boca.x, top: (DRUM.chao + DRUM.teto) / 2, opacity: alfa }}>
          <Ricochet frame={frame} fps={fps} impactFrame={pousos[2]!}
                    colors={[corCorpo, "#FFF3D6"]} count={8} spread={62} />
        </div>
      </AbsoluteFill>

      {imp4.flash > 0.01 && (
        <div style={{
          position: "absolute",
          left: LAJE_G.centro.x - 60, top: LAJE_G.centro.y - 60, width: 120, height: 120,
          borderRadius: "50%",
          background: `radial-gradient(50% 50% at 50% 50%, ${corSeta}, transparent 70%)`,
          opacity: imp4.flash * alfa, mixBlendMode: "screen", pointerEvents: "none",
        }} />
      )}
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Camara, LajeDefs, MaquinaVps, flutua, poseLaje, pousaNaLaje } from "./lajeVps";
import { BLOCO, Bloco, ORDEM, Peca, pautaXY } from "./blocoDeNotas";
import { Feixe, PORTA_EXT, Telinha } from "./portaDaVps";

export const blocoDespejaNaIaSchema = z.object({
  durF: z.number().default(183),

  impactFrame: z.number().default(87),

  impactFrame2: z.number().default(134),
  transparent: z.boolean().default(true),

  zonaX: z.number().default(20),
  zonaY: z.number().default(40),
  zonaW: z.number().default(525),
  zonaH: z.number().default(420),

  fase: z.enum(["nascendo", "apagada", "acesa", "cheia", "silencio", "morta"]).default("acesa"),

  faseFim: z.enum(["nascendo", "apagada", "acesa", "cheia", "silencio", "morta"]).default("cheia"),
  scrimOp: z.number().default(0.72),
  fadeInF: z.number().default(7),
  fadeOutF: z.number().default(8),

  fAbre: z.number().default(10),
  fBoca: z.number().default(12),
  fCopia: z.number().default(40),
  fFunde: z.number().default(64),
  fColuna: z.number().default(73),
  fPronto: z.number().default(121),

  nivelFim: z.number().default(0.75),
});
export type BlocoDespejaNaIaProps = z.infer<typeof blocoDespejaNaIaSchema>;
export const blocoDespejaNaIaDefaults: BlocoDespejaNaIaProps =
  blocoDespejaNaIaSchema.parse({});

const POSE = poseLaje("u6-10");
const CAM_H = 104;
const CAM = pousaNaLaje(POSE, 0.5);
const TEL = { x: 290, y: 342, w: 118, h: 68 };
const BOCA = { x: TEL.x + TEL.w * 0.03, y: TEL.y - TEL.h / 2 + TEL.h * PORTA_EXT.linha.fy, w: 72 };
const FOLHA = { x: 40, y: 64, esc: 0.6 };
const COL = { x: 330, y: 150, passo: 30 };
const ANEL_MAQ = { cx: 299.5, cy: 369, rx: 175, ry: 78 };
const PECA_TAM = BLOCO.peca * FOLHA.esc;

const K = 0.82, BX = 249.8, BY = 246.5, AX = 282.5, AY = 250;
const aoQuadro = (x: number, y: number) => ({ x: AX + (x - BX) * K, y: AY + (y - BY) * K });

const GLOW = "url(#u610-glow)";

export const MotionBlocoDespejaNaIA: React.FC<BlocoDespejaNaIaProps> = ({
  durF, impactFrame, impactFrame2, transparent, zonaX, zonaY, zonaW, zonaH, fase, faseFim,
  scrimOp, fadeInF, fadeOutF, fAbre, fBoca, fCopia, fFunde, fColuna, fPronto, nivelFim,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const ent = interpolate(frame, [0, fadeInF], [0, 1], clamp);
  const sai = interpolate(frame, [durF - fadeOutF, durF], [1, 0], clamp);
  const fade = ent * sai;

  const i1 = useImpact(frame, fps, impactFrame, { shake: 1.8, pulse: 0.06 });
  const i2 = useImpact(frame, fps, impactFrame2, { shake: 2.2, pulse: 0.07 });
  const shakeX = i1.shakeX + i2.shakeX;
  const shakeY = i1.shakeY + i2.shakeY;
  const p = (a: number, b: number, ease?: (n: number) => number) =>
    interpolate(frame, [a, b], [0, 1], ease ? { ...clamp, easing: ease } : clamp);
  const bump = (f0: number, dur = 10) => Math.max(0, Math.sin(p(f0, f0 + dur) * Math.PI));

  const pico = (f0: number, subida = 4, queda = 9) =>
    interpolate(frame - f0, [-subida, 0, queda], [0, 1, 0], clamp);

  const respiro = 0.5 + 0.5 * Math.sin((frame / 30) * 0.9 * Math.PI * 2);
  const cursor = ((frame / 30) * 1.6) % 1 < 0.5 ? 1 : 0;
  const cheia = frame >= impactFrame2;

  const entraFolha = p(0, 8, SUCK);
  const abre = p(fAbre, fAbre + 6, SNAP);
  const saiFolha = p(fPronto, fPronto + 16, SUCK);
  const opFolha = 1 - p(fPronto + 4, fPronto + 15);
  const anel = (1 - p(fPronto, fPronto + 12)) * Math.min(1, entraFolha * 1.4);

  const voa = p(fColuna, impactFrame, SUCK);
  const voaAnt = interpolate(frame - 1, [fColuna, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const borrao = Math.min(1, (voa - voaAnt) * 34);
  const funde = p(fFunde, fColuna, OUT);
  const colCx = COL.x, colCy = COL.y;
  const dupes = ORDEM.map((tipo, i) => {
    const nasce = p(fCopia + i * 3, fCopia + i * 3 + 14, SNAP);
    const o = pautaXY(i, FOLHA);
    const ox = o.x, oy = o.y - 30 * FOLHA.esc * nasce;
    const cy = colCy + (i - 2) * COL.passo;
    return {
      tipo, nasce,
      x: ox + (colCx - ox) * funde,
      y: oy + (cy - oy) * funde,
    };
  });
  const voaX = (BOCA.x - colCx) * voa;
  const voaY = (BOCA.y - colCy) * voa;
  const voaSc = 1 - 0.88 * voa;
  const engolida = frame > impactFrame;

  const gole = pico(impactFrame, 5, 7);
  const bocaH = 14 * (p(fBoca, fBoca + 10, SNAP) - p(impactFrame + 1, impactFrame + 7, OUT))
    * (1 + 0.5 * gole);
  const bocaW = 1 + 0.22 * gole;
  const nivel = nivelFim * p(impactFrame, impactFrame + 23, OUT);
  const linhas = p(impactFrame, impactFrame + 26, OUT);
  const pedido = p(fBoca, fBoca + 14, OUT) * (1 - p(fBoca + 16, fBoca + 26));

  const dy = flutua(frame);
  const lajePulso = (1 + i1.pulse * 0.5) * (1 + i2.pulse) * (1 + 0.045 * pico(impactFrame2, 4, 8));
  const batida = pico(impactFrame2, 4, 10);
  const camadas = p(impactFrame2 - 4, impactFrame2 + 22, OUT);
  const anelMaq = p(impactFrame2 - 12, impactFrame2, OUT);
  const anelMaqK = 1.07 - 0.07 * p(impactFrame2 - 12, impactFrame2, OUT);
  const pulsoDesce = p(impactFrame2 - 12, impactFrame2, SUCK);

  const ricBoca = aoQuadro(BOCA.x, BOCA.y);
  const ricMaq = aoQuadro(CAM.x, POSE.y - CAM_H * 0.5);

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? undefined : KIN.bg }}>
      <ScrimBox x={zonaX} y={zonaY} w={zonaW} h={zonaH}
                fadeL={44} fadeR={44} fadeT={44} fadeB={44} op={scrimOp * fade} />
      <div style={{ position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: ricBoca.x - zonaX, top: ricBoca.y - zonaY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
                    colors={[KIN.cyan, KIN.gold]} count={10} spread={16} />
        </div>
        <div style={{ position: "absolute", left: ricMaq.x - zonaX, top: ricMaq.y - zonaY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame2}
                    colors={[KIN.green, KIN.cyan]} count={12} spread={20} />
        </div>
      </div>

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <LajeDefs id="u610" />
        <defs>
          <clipPath id="u610-clip">
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
          <radialGradient id="u610-fl-cyan">
            <stop offset="0%" stopColor={KIN.cyan} stopOpacity="0.85" />
            <stop offset="55%" stopColor={KIN.cyan} stopOpacity="0.22" />
            <stop offset="100%" stopColor={KIN.cyan} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="u610-fl-green">
            <stop offset="0%" stopColor={KIN.green} stopOpacity="0.8" />
            <stop offset="55%" stopColor={KIN.green} stopOpacity="0.2" />
            <stop offset="100%" stopColor={KIN.green} stopOpacity="0" />
          </radialGradient>
          <clipPath id="u610-tel">
            <rect x={TEL.x - TEL.w / 2} y={TEL.y - TEL.h / 2} width={TEL.w} height={TEL.h} />
          </clipPath>
        </defs>

        <g clipPath="url(#u610-clip)" opacity={fade} transform={`translate(${shakeX} ${shakeY})`}>
          <g transform={`translate(${AX} ${AY}) scale(${K}) translate(${-BX} ${-BY})`}>

            <g transform={`translate(0 ${dy})`}>
              <MaquinaVps g={POSE} fase={cheia ? faseFim : fase} p={1} pulso={lajePulso}
                          camara={0} modulo={false} costura={1} corCostura={KIN.green}
                          tPonto={respiro} sw={3.4} glow={GLOW} />
              <Camara x={CAM.x} y={POSE.y} w={POSE.w * 0.78} h={CAM_H} p={1} op={0.85} sw={2.4}
                      teto={{ h: CAM_H, p: 1, cor: KIN.cyan, brilho: 0.25 + 0.35 * camadas }} />

              {camadas > 0.01 && [0, 1, 2].map((i) => {
                const t = Math.max(0, Math.min(1, camadas * 2.6 - i * 0.6));
                if (t <= 0.01) return null;
                const yy = TEL.y - TEL.h / 2 - 6 - 9 * i;
                const w = (200 - 40 * i) * t;
                const cor = i === 1 ? KIN.green : KIN.gold;

                return (
                  <g key={i}>
                    <line x1={CAM.x - w / 2} y1={yy} x2={CAM.x + w / 2} y2={yy}
                          stroke={cor} strokeWidth={13} strokeLinecap="round"
                          strokeOpacity={0.18 * t} />
                    <line x1={CAM.x - w / 2} y1={yy} x2={CAM.x + w / 2} y2={yy}
                          stroke={cor} strokeWidth={5} strokeLinecap="round"
                          strokeOpacity={0.4 + 0.6 * t} />
                  </g>
                );
              })}

              <Telinha x={TEL.x} y={TEL.y} w={TEL.w} h={TEL.h} p={1} cursor={cursor * (1 - nivel)}
                       linhas={linhas} nucleo={0.7 + 0.3 * camadas}
                       nucleoPulso={Math.max(respiro * 0.4, bump(impactFrame2, 10))} glow={GLOW} />

              {nivel > 0.005 && (
                <g clipPath="url(#u610-tel)">
                  <rect x={TEL.x - TEL.w / 2} y={TEL.y + TEL.h / 2 - TEL.h * nivel}
                        width={TEL.w} height={TEL.h * nivel} fill={KIN.cyan} fillOpacity={0.16} />
                  <line x1={TEL.x - TEL.w / 2} y1={TEL.y + TEL.h / 2 - TEL.h * nivel}
                        x2={TEL.x + TEL.w / 2} y2={TEL.y + TEL.h / 2 - TEL.h * nivel}
                        stroke={KIN.cyan} strokeWidth={8} strokeOpacity={0.22} />
                  <line x1={TEL.x - TEL.w / 2} y1={TEL.y + TEL.h / 2 - TEL.h * nivel}
                        x2={TEL.x + TEL.w / 2} y2={TEL.y + TEL.h / 2 - TEL.h * nivel}
                        stroke={KIN.cyan} strokeWidth={2.4} strokeOpacity={0.9} />
                </g>
              )}

              {bocaH > 0.3 && (
                <g>
                  <rect x={BOCA.x - (BOCA.w * bocaW) / 2} y={BOCA.y - bocaH / 2} width={BOCA.w * bocaW} height={bocaH}
                        rx={bocaH / 2} fill="#05070A" stroke={KIN.cyan} strokeWidth={2.2}
                        strokeOpacity={0.9} filter={GLOW} />
                </g>
              )}

              {pulsoDesce > 0.01 && frame <= impactFrame2 + 3 && (
                <circle cx={BOCA.x} cy={BOCA.y + (POSE.y + POSE.h * 0.4 - BOCA.y) * pulsoDesce}
                        r={5 + 3 * batida} fill={KIN.cyan} filter={GLOW} opacity={0.9} />
              )}

              {anelMaq > 0.01 && (
                <ellipse cx={ANEL_MAQ.cx} cy={ANEL_MAQ.cy}
                         rx={ANEL_MAQ.rx * anelMaqK} ry={ANEL_MAQ.ry * anelMaqK}
                         fill="none" stroke={KIN.gold} strokeWidth={3}
                         strokeDasharray="16 11" pathLength={1000}
                         strokeDashoffset={1000 * (1 - anelMaq)}
                         strokeOpacity={0.78 * anelMaq} filter={GLOW} />
              )}
            </g>

            {pedido > 0.01 && (
              <Feixe x1={BOCA.x} y1={BOCA.y} x2={pautaXY(2, FOLHA).x + 60} y2={pautaXY(2, FOLHA).y}
                     p={Math.max(0.001, p(fBoca, fBoca + 14, OUT))} sw={2.6} op={0.75 * pedido}
                     glow={GLOW} />
            )}

            {opFolha > 0.005 && (
              <g opacity={opFolha}
                 transform={`translate(${-88 * saiFolha - 46 * (1 - entraFolha)} 0)`}
                 style={saiFolha > 0.02 ? { filter: `blur(${2.6 * saiFolha}px)` } : undefined}>
                <Bloco pose={FOLHA} p={entraFolha} abre={abre}
                       pautas={["cheia", "cheia", "cheia", "cheia", "cheia"]}
                       pulsos={ORDEM.map((_, i) => bump(fCopia + i * 3, 16))}
                       anel={anel} anelPulso={0.35 + 0.65 * respiro}
                       tilt={-7 * saiFolha} glow={GLOW} />
              </g>
            )}

            {!engolida && (
              <g transform={`translate(${voaX} ${voaY})`}
                 style={borrao > 0.02 ? { filter: `blur(${3.4 * borrao}px)` } : undefined}>
                {dupes.map((d) =>
                  d.nasce <= 0.01 ? null : (
                    <g key={d.tipo}
                       transform={`translate(${d.x} ${d.y}) scale(${voaSc})`}
                       opacity={Math.min(1, d.nasce * 1.2)}>
                      <Peca tipo={d.tipo} tam={PECA_TAM} cor={KIN.cyan} p={d.nasce} glow={GLOW} />
                    </g>
                  ),
                )}
              </g>
            )}

            {gole > 0.01 && (
              <circle cx={BOCA.x} cy={BOCA.y} r={92 + 26 * gole} fill="url(#u610-fl-cyan)"
                      opacity={0.95 * gole} />
            )}
            {batida > 0.01 && (
              <circle cx={CAM.x} cy={POSE.y - CAM_H * 0.4} r={128 + 34 * batida} fill="url(#u610-fl-green)"
                      opacity={0.9 * batida} />
            )}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

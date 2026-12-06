import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { fendaGap, fendaXY, Porta, PORTA } from "./portaDaVps";

export const fechaduraDoComandoSchema = z.object({
  durF: z.number().int().default(116),
  transparent: z.boolean().default(true),

  impactFrame: z.number().int().default(92),
  fP1: z.number().int().default(12),
  fP2a: z.number().int().default(26),
  fP2b: z.number().int().default(43),
  fSlot3: z.number().int().default(61),
  bElo: z.number().int().default(80),
  fDraw: z.number().int().default(10),
  fadeInF: z.number().int().default(4),
  fadeOutF: z.number().int().default(8),

  painelX: z.number().default(46),
  painelY: z.number().default(420),
  painelW: z.number().default(264),
  painelH: z.number().default(448),
  painelFill: z.string().default("#0B0D12"),
  painelOp: z.number().default(1),
  bordaSw: z.number().default(2),
  bordaOp: z.number().default(0.4),
  entraX: z.number().default(24),

  portaX: z.number().default(178),
  portaBaseY: z.number().default(822),
  portaW: z.number().default(216),
  portaSw: z.number().default(4.4),
  subir: z.number().default(8),

  swAceso: z.number().default(9.5),
  swSlot: z.number().default(4.5),
  slotHz: z.number().default(1.4),
  slotDilata: z.number().default(0.1),
  ricoDente: z.number().default(0.2),

  eloX0: z.number().default(20),
  eloTam: z.number().default(64),
  eloBlur: z.number().default(4),
  eloArco: z.number().default(46),

  claraoR: z.number().default(90),
  shake: z.number().default(3),
  pulse: z.number().default(0.1),
  ricochete: z.number().int().default(8),
  ricoSpread: z.number().default(34),

  corPorta: z.string().default(KIN.gold),
  corClarao: z.string().default(KIN.cyan),

  zonaX: z.number().default(20),
  zonaY: z.number().default(200),
  zonaW: z.number().default(310),
  zonaH: z.number().default(800),
});
export const fechaduraDoComandoDefaults: z.infer<typeof fechaduraDoComandoSchema> =
  fechaduraDoComandoSchema.parse({});

const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

export const MotionFechaduraDoComando: React.FC<z.infer<typeof fechaduraDoComandoSchema>> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = "fech-cmd";

  const fade = ip(frame, [0, p.fadeInF, p.durF - 1 - p.fadeOutF, p.durF - 1], [0, 1, 1, 0]);
  const imp = useImpact(frame, fps, p.impactFrame, { shake: p.shake, pulse: p.pulse });

  const dxPainel = ip(frame, [0, p.fDraw], [-p.entraX, 0], SUCK);
  const drawPorta = ip(frame, [1, p.fDraw], [0, 1]);
  const sobe = ip(
    spring({ frame: frame - 2, fps, config: { damping: 12, mass: 0.5, stiffness: 170 } }),
    [0, 1],
    [p.subir, 0],
  );

  const k = p.portaW / PORTA.w;
  const L = (px: number) => px / k;

  const fenda = fendaXY({ x: 0, y: 0, h: PORTA.h });
  const gap = fendaGap(PORTA.w);
  const largura = PORTA.pontos * gap;

  const bump = (f0: number) =>
    ip(
      spring({ frame: frame - f0, fps, config: { damping: 9, mass: 0.4, stiffness: 220 } }),
      [0, 0.45, 1],
      [0, 1, 0],
    );

  const respiro = 0.5 + 0.5 * Math.sin((2 * Math.PI * (frame - p.fSlot3) * p.slotHz) / fps);

  const estado = (i: number): "morto" | "hifen" | "slot" | "aceso" => {
    if (i === 0) return frame >= p.fP1 ? "aceso" : "morto";
    if (i === 1) return frame >= p.fP2b ? "aceso" : frame >= p.fP2a - 3 ? "hifen" : "morto";
    if (i === 2) return frame >= p.impactFrame ? "aceso" : frame >= p.fSlot3 ? "slot" : "morto";
    return "morto";
  };
  const cxL = (i: number) => fenda.x - largura / 2 + gap * (i + 0.5);
  const slotX = p.portaX + cxL(2) * k;
  const slotY = p.portaBaseY + fenda.y * k;

  const tElo = ip(frame, [p.bElo, p.impactFrame - 2], [0, 1], SUCK);
  const eloX = p.eloX0 + (slotX - p.eloX0) * tElo;
  const eloY = slotY + p.eloArco * Math.pow(1 - tElo, 1.2);
  const eloEng = ip(frame, [p.impactFrame - 2, p.impactFrame], [1, 0.12]);
  const eloOp =
    ip(frame, [p.bElo, p.bElo + 3], [0, 1]) * ip(frame, [p.impactFrame - 2, p.impactFrame], [1, 0]);
  const eloBorrao =
    ip(frame, [p.bElo, p.impactFrame - 8, p.impactFrame - 2], [0, 1, 0.15]) * p.eloBlur;

  const clarao = ip(frame, [p.impactFrame - 1, p.impactFrame, p.impactFrame + 2], [0, 1, 0]);

  const x0 = -PORTA.w / 2;
  const y0 = -PORTA.h;

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <GlowDefs id={`${uid}-glow`} std={0.6} />
          <radialGradient id={`${uid}-cl`}>
            <stop offset="0%" stopColor={p.corClarao} stopOpacity={0.5} />
            <stop offset="45%" stopColor={p.corClarao} stopOpacity={0.14} />
            <stop offset="100%" stopColor={p.corClarao} stopOpacity={0} />
          </radialGradient>
          <clipPath id={`${uid}-clip`}>
            <rect x={p.painelX} y={p.painelY} width={p.painelW} height={p.painelH} />
          </clipPath>
        </defs>

        <g opacity={fade} transform={`translate(${dxPainel.toFixed(2)} 0)`}>
          <rect x={p.painelX} y={p.painelY} width={p.painelW} height={p.painelH}
                fill={p.painelFill} fillOpacity={p.painelOp} />
          <rect x={p.painelX} y={p.painelY} width={p.painelW} height={p.painelH}
                fill="none" stroke={p.corPorta} strokeWidth={p.bordaSw} strokeOpacity={p.bordaOp} />

          <g clipPath={`url(#${uid}-clip)`}>
            {clarao > 0.01 ? (
              <circle cx={slotX} cy={slotY} r={p.claraoR} fill={`url(#${uid}-cl)`} opacity={clarao} />
            ) : null}

            <g transform={
              `translate(${(p.portaX + imp.shakeX).toFixed(2)} ${(p.portaBaseY + imp.shakeY + sobe).toFixed(2)}) ` +
              `scale(${(k * (1 + imp.pulse)).toFixed(4)})`
            }>
              {clarao > 0.01 ? (
                <rect x={x0} y={y0} width={PORTA.w} height={PORTA.h} rx={PORTA.r}
                      fill="none" stroke={p.corClarao} strokeWidth={L(p.portaSw) * 1.8}
                      strokeOpacity={0.55 * clarao} filter={`url(#${uid}-glow)`} />
              ) : null}

              <Porta x={0} y={0} w={PORTA.w} h={PORTA.h}
                     abertura={0} pontosAcesos={0} p={drawPorta} cor={p.corPorta}
                     sw={L(p.portaSw)} glow={`url(#${uid}-glow)`} />

              <g>
                {Array.from({ length: PORTA.pontos }, (_, i) => {
                  const e = estado(i);
                  const x = cxL(i);
                  if (e === "aceso") {
                    const f0 = i === 0 ? p.fP1 : i === 1 ? p.fP2b : p.impactFrame;
                    const r = PORTA.pontoR * (1 + p.ricoDente * bump(f0));
                    return (
                      <circle key={i} cx={x} cy={fenda.y} r={r} fill={p.corPorta}
                              stroke={p.corPorta} strokeWidth={L(p.swAceso)}
                              filter={`url(#${uid}-glow)`} />
                    );
                  }
                  if (e === "slot") {

                    return (
                      <g key={i}>
                        <circle cx={x} cy={fenda.y} r={PORTA.pontoR + 0.75} fill={p.painelFill} />
                        <circle cx={x} cy={fenda.y} r={PORTA.pontoR + 0.75} fill={p.corPorta} fillOpacity={0.1} />
                        <circle cx={x} cy={fenda.y} r={PORTA.pontoR * (1 + p.slotDilata * respiro)}
                                fill="none" stroke={p.corPorta} strokeWidth={L(p.swSlot)}
                                strokeOpacity={0.6 + 0.4 * respiro} filter={`url(#${uid}-glow)`} />
                      </g>
                    );
                  }
                  if (e === "hifen") {
                    const t = Math.min(1, (frame - p.fP2a + 3) / 3);
                    const meia = PORTA.pontoR * 0.72 * t;
                    const alt = L(p.swSlot) * 1.5;

                    return (
                      <rect key={i} x={x - meia} y={fenda.y - alt / 2} width={meia * 2} height={alt}
                            rx={alt / 2} fill={p.corPorta} filter={`url(#${uid}-glow)`} />
                    );
                  }
                  return null;
                })}
              </g>
            </g>

            {eloOp > 0.01 ? (
              <g opacity={eloOp}
                 style={eloBorrao > 0.05 ? { filter: `blur(${eloBorrao.toFixed(2)}px)` } : undefined}
                 transform={`translate(${eloX.toFixed(2)} ${eloY.toFixed(2)}) scale(${eloEng.toFixed(3)})`}>
                <ellipse cx={0} cy={0} rx={p.eloTam * 0.3} ry={p.eloTam * 0.2}
                         fill={p.corPorta} fillOpacity={0.16} stroke={p.corPorta}
                         strokeWidth={p.eloTam * 0.09} />
              </g>
            ) : null}
          </g>
        </g>
      </svg>

      {frame >= p.impactFrame && frame < p.impactFrame + 26 ? (
        <div style={{
          position: "absolute",

          left: slotX + dxPainel - p.ricoSpread * 3,
          top: slotY - p.ricoSpread * 3,
          width: p.ricoSpread * 6,
          height: p.ricoSpread * 6,
          overflow: "hidden",
          opacity: fade,
          pointerEvents: "none",
        }}>
          <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                    colors={[p.corPorta, p.corClarao]} count={p.ricochete} spread={p.ricoSpread} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

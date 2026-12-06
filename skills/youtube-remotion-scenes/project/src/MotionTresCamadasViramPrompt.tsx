import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import {
  BERCO, BLOCO, COR, Lamina, BlocoPrompt, TrilhoDefs, transf, swDaPose, type PoseTrilho,
} from "./trilhoDoPrompt";

export const tresCamadasViramPromptSchema = z.object({
  durF: z.number().default(141),
  transparent: z.boolean().default(true),

  zx: z.number().default(1200),
  zy: z.number().default(150),
  zw: z.number().default(320),
  zh: z.number().default(470),

  impactFrame: z.number().default(12),

  camada2Frame: z.number().default(52),

  camada3Frame: z.number().default(83),

  prensaFrame: z.number().default(106),

  entregaFrame: z.number().default(128),

  deslocX: z.number().default(40),
  scrimOp: z.number().default(0.82),

  wipeF: z.number().default(5),

  fadeOutF: z.number().default(0),
});

export type TresCamadasViramPromptProps = z.infer<typeof tresCamadasViramPromptSchema>;

export const tresCamadasViramPromptDefaults: TresCamadasViramPromptProps =
  tresCamadasViramPromptSchema.parse({});

const queda = (frame: number, land: number, dist: number) => {
  const dy =
    frame < land
      ? interpolate(frame, [land - 8, land], [-dist, 3], { ...clamp, easing: SUCK })
      : interpolate(frame, [land, land + 6], [3, 0], { ...clamp, easing: OUT });
  const op = interpolate(frame, [land - 8, land - 4], [0, 1], clamp);
  return { dy, op };
};

export const MotionTresCamadasViramPrompt: React.FC<TresCamadasViramPromptProps> = ({
  durF, transparent, zx, zy, zw, zh, impactFrame, camada2Frame, camada3Frame, prensaFrame,
  entregaFrame, deslocX, scrimOp, wipeF, fadeOutF,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pose: PoseTrilho = { x: zx, y: zy, escala: zw / BERCO.w };
  const sw = swDaPose(pose, BLOCO.sw);

  const fade =
    fadeOutF > 0 ? interpolate(frame, [durF - fadeOutF, durF - 2], [1, 0], clamp) : 1;
  const wipe = interpolate(frame, [0, wipeF], [0, 1], clamp);
  const vivo = fade * wipe;

  const bateu = useImpact(frame, fps, impactFrame, { shake: 1.6, pulse: 0.05 });
  const prensou = useImpact(frame, fps, prensaFrame, { shake: 3.2, pulse: 0.1 });
  const encaixou = useImpact(frame, fps, camada2Frame, { shake: 1.2, pulse: 0.04 });
  const shakeX = bateu.shakeX + prensou.shakeX + encaixou.shakeX;
  const shakeY = bateu.shakeY + prensou.shakeY + encaixou.shakeY;

  const pp = interpolate(frame, [prensaFrame - 6, prensaFrame], [0, 1], { ...clamp, easing: SUCK });
  const prensado = frame >= prensaFrame;

  const camadas = [
    { land: impactFrame, off: BLOCO.passoCamada, cor: COR.bloco, marcas: "regular" as const, w: BLOCO.w },
    { land: camada2Frame, off: 0, cor: KIN.cyan, marcas: "curtas" as const, w: BLOCO.w },
    { land: camada3Frame, off: -BLOCO.passoCamada, cor: COR.bloco, marcas: "regular" as const, w: BLOCO.w + 32 },
  ];

  const resp = frame > camada3Frame + 6 && frame < prensaFrame - 6
    ? Math.sin(((frame - camada3Frame) / fps) * Math.PI * 2 * 1.1) * 1.4
    : 0;

  const pIn = interpolate(frame, [prensaFrame - 10, prensaFrame], [0, 1], { ...clamp, easing: SUCK });
  const pOut = interpolate(frame, [entregaFrame, entregaFrame + 8], [0, 1], { ...clamp, easing: OUT });

  const placaX = interpolate(pIn, [0, 1], [44, 8], clamp) + interpolate(pOut, [0, 1], [0, 34], clamp);
  const placaOp = interpolate(frame, [prensaFrame - 12, prensaFrame - 8], [0, 1], clamp)
    * (1 - pOut) * vivo;

  const blur = frame >= prensaFrame - 3 && frame < prensaFrame ? (frame - (prensaFrame - 3) + 1) * 1.1 : 0;

  const brilho = interpolate(frame, [prensaFrame, prensaFrame + 3, prensaFrame + 18], [0, 1, 0], clamp);
  const dx = interpolate(frame, [entregaFrame, entregaFrame + 22], [0, deslocX], { ...clamp, easing: OUT });

  const escala = 1 + bateu.pulse + prensou.pulse;

  const e = pose.escala ?? 1;
  const sBox = { x: zx, y: zy + 35 * e, w: zw, h: 190 * e };
  const flashOp = (bateu.flash * 0.5 + prensou.flash) * vivo;

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox x={sBox.x} y={sBox.y} w={sBox.w} h={sBox.h}
                fadeL={78 * e} fadeR={32 * e} fadeT={70 * e} fadeB={70 * e} op={scrimOp * vivo} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
           style={{ position: "absolute", left: 0, top: 0 }}>
        <TrilhoDefs id="u414" std={3.2} />
        <clipPath id="u414-zona">
          <rect x={zx} y={zy} width={zw} height={zh} />
        </clipPath>
        <g clipPath="url(#u414-zona)">
        <g transform={`translate(${shakeX} ${shakeY})`} opacity={vivo}>
          <g transform={transf(pose)}>
            <g transform={`translate(${BLOCO.cx} ${BLOCO.cyEntrega}) scale(${escala}) translate(${-BLOCO.cx} ${-BLOCO.cyEntrega})`}
               style={blur > 0 ? { filter: `blur(${blur}px)` } : undefined}>
              {!prensado && camadas.map((c, i) => {
                const q = queda(frame, c.land, 65);
                const cy = BLOCO.cyEntrega + (c.off + q.dy + resp * (i - 1)) * (1 - pp);
                return (
                  <Lamina key={i} cy={cy}
                          w={interpolate(pp, [0, 1], [c.w, BLOCO.w], clamp)}
                          h={interpolate(pp, [0, 1], [BLOCO.h, BLOCO.h / 3], clamp)}
                          cor={c.cor} marcas={pp > 0.55 ? "nenhuma" : c.marcas}
                          sw={sw} glow="url(#u414-glow)" op={q.op} />
                );
              })}
              {prensado && (
                <g transform={`translate(${dx} 0)`}>
                  <BlocoPrompt cy={BLOCO.cyEntrega} estado="livre" brilho={brilho}
                               sw={sw} glow="url(#u414-glow)" />
                </g>
              )}
            </g>
            {placaOp > 0.005 && [ -1, 1 ].map((s) => (
              <rect key={s} x={BLOCO.cx + s * (BLOCO.w / 2 + placaX) - (s < 0 ? 15 : 0)}
                    y={BLOCO.cyEntrega - 30} width={15} height={60} rx={3}
                    fill={COR.trava} opacity={0.22 * placaOp}
                    stroke={COR.trava} strokeWidth={sw} strokeOpacity={placaOp}
                    filter="url(#u414-glow)" />
            ))}
          </g>
        </g>
        </g>
      </svg>
      {flashOp > 0.004 && (
        <div style={{
          position: "absolute", left: zx, top: zy + 40, width: zw, height: 180,
          background: `radial-gradient(50% 60% at 50% 40%, ${KIN.gold}, transparent 65%)`,
          opacity: flashOp * 0.5, mixBlendMode: "screen", pointerEvents: "none",
        }} />
      )}
    </AbsoluteFill>
  );
};

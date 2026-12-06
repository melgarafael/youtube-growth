import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { Flash, KIN, Ricochet, SNAP, SUCK, clamp, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Arreio, Moldura, Nucleo, Pista, TC, TerminalDefs, glowUrl, moldGeo } from "./terminalCodex";

const PASSO_F = 46;

export const motionSubAgentesNoHarnessSchema = z.object({
  durF: z.number().default(168),

  impactFrame: z.number().default(100),

  gemaF: z.number().default(12),

  filho2F: z.number().default(16),

  filho3F: z.number().default(31),

  pistasF: z.number().default(31),

  soltaF: z.number().default(130),

  giraF: z.number().default(154),
  transparent: z.boolean().default(true),

  x: z.number().default(1470),
  y: z.number().default(180),
  w: z.number().default(430),
  h: z.number().default(450),

  cx: z.number().default(215),
  cy: z.number().default(196),

  moldW: z.number().default(340),

  paiX: z.number().default(152),
  paiRecuo: z.number().default(14),

  lane1X: z.number().default(240),
  lane2X: z.number().default(294),
  lane3X: z.number().default(348),
  vel1: z.number().default(0.72),
  vel2: z.number().default(1),
  vel3: z.number().default(0.86),

  velFase: z.number().default(0.9),

  pistaY0: z.number().default(148),
  pistaY1: z.number().default(288),

  scrimOp: z.number().default(0.94),
  fadeL: z.number().default(34),
  fadeR: z.number().default(34),
  fadeT: z.number().default(54),
  fadeB: z.number().default(110),

  fadeInF: z.number().default(4),
  fadeOutF: z.number().default(12),

  giroGraus: z.number().default(2.4),

  rotulo: z.string().default(""),
});
export type MotionSubAgentesNoHarnessProps = z.infer<typeof motionSubAgentesNoHarnessSchema>;
export const motionSubAgentesNoHarnessDefaults: MotionSubAgentesNoHarnessProps =
  motionSubAgentesNoHarnessSchema.parse({});

export const MotionSubAgentesNoHarness: React.FC<MotionSubAgentesNoHarnessProps> = ({
  durF, impactFrame, gemaF, filho2F, filho3F, pistasF, soltaF, giraF, transparent,
  x, y, w, h, cx, cy, moldW, paiX, paiRecuo,
  lane1X, lane2X, lane3X, vel1, vel2, vel3, velFase, pistaY0, pistaY1,
  scrimOp, fadeL, fadeR, fadeT, fadeB, fadeInF, fadeOutF, giroGraus, rotulo,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fIn = fadeInF > 0 ? interpolate(frame, [0, fadeInF], [0, 1], clamp) : 1;
  const fOut = fadeOutF > 0 ? interpolate(frame, [durF - fadeOutF, durF - 1], [1, 0], clamp) : 1;
  const fade = fIn * fOut;

  const imp = useImpact(frame, fps, impactFrame, { shake: 2, flashDur: 9, pulse: 0.12 });

  const g = moldGeo(cx, cy, moldW);

  const paiCx = interpolate(frame, [gemaF, filho3F], [cx, paiX], { ...clamp, easing: SUCK })
    - interpolate(frame, [soltaF, soltaF + 7], [0, paiRecuo], { ...clamp, easing: SUCK });
  const respAmp = interpolate(frame, [pistasF, pistasF + 6], [1, 0], clamp);
  const respira = 1 + TC.nucleo.amp * respAmp * Math.sin((2 * Math.PI * TC.nucleo.hzRespira * frame) / fps);

  const suga = interpolate(frame, [gemaF, gemaF + 5, gemaF + 12], [0, -0.15, 0], { ...clamp, easing: SUCK });
  const recuoS = interpolate(frame, [soltaF, soltaF + 7], [1, 0.93], { ...clamp, easing: SUCK });
  const paiEscala = (respira + suga) * recuoS;
  const haloOp = interpolate(frame, [soltaF, soltaF + 7], [1, 0], clamp);

  const lanes = [lane1X, lane2X, lane3X];
  const vels = [vel1, vel2, vel3];
  const nasce = [gemaF, filho2F, filho3F];
  const ang = [-0.9, 0, 0.9];

  const passoDe = (i: number, f: number) => {
    const chega = pistasF + 12 + i * 3;
    if (f < chega) return 0;
    return (((f - chega) * vels[i]!) / PASSO_F) % 1;
  };
  const faseNoFecho = passoDe(0, impactFrame);
  const passoComum = ((frame - impactFrame) * velFase) / PASSO_F + faseNoFecho;
  const emFase = frame >= impactFrame;

  const pulsoJunto = emFase ? 0.82 + 0.18 * (0.5 + 0.5 * Math.sin((2 * Math.PI * (frame - impactFrame)) / fps)) : 1;

  const filhos = lanes.map((lx, i) => {
    const b = nasce[i]!;
    const brota = interpolate(frame, [b, b + 8], [0, 1], { ...clamp, easing: SNAP });
    const parte = interpolate(frame, [pistasF + i * 3, pistasF + 12 + i * 3], [0, 1], { ...clamp, easing: SUCK });
    const passo = emFase ? passoComum % 1 : passoDe(i, frame);
    const alvoY = pistaY0 + (pistaY1 - pistaY0) * passo;

    const dir = { x: Math.cos(ang[i]!), y: Math.sin(ang[i]!) };
    const r = TC.nucleo.d / 2 + (62 - TC.nucleo.d / 2) * brota;
    const hx = paiCx + dir.x * r, hy = cy + dir.y * r;
    const px = hx + (lx - hx) * parte, py = hy + (alvoY - hy) * parte;
    const vel = Math.hypot(lx - hx, alvoY - hy) * (parte > 0.02 && parte < 0.98 ? 0.02 : 0);
    return {
      lx, x: px, y: py, brota, parte, passo,
      op: brota,
      blur: Math.min(2.2, vel),
      escala: 0.55 + 0.45 * brota,
    };
  });

  const arreioP = interpolate(frame, [impactFrame - 7, impactFrame], [0, 1], clamp);
  const dt = frame - impactFrame;
  const ric = dt >= 0 && dt < 9 ? 6.5 * Math.exp(-dt / 2.2) * Math.sin(dt * 1.35) : 0;

  const giro = interpolate(frame, [giraF, durF], [0, giroGraus], clamp);
  const giroNucleo = frame * 0.008;

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden" }}>
        <ScrimBox x={0} y={0} w={w} h={h} fadeL={fadeL} fadeR={fadeR} fadeT={fadeT} fadeB={fadeB}
                  op={scrimOp * fade} />

        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}
             style={{ position: "absolute", left: 0, top: 0, opacity: fade,
                      transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)` }}>
          <TerminalDefs />

          <g transform={`rotate(${giro.toFixed(3)} ${cx} ${cy})`}>
            <Moldura x={g.x} y={g.y} w={g.w} h={g.h} estado="trabalha" p={1} linhas={0}>
              {filhos.map((f, i) =>
                f.parte <= 0.02 ? null : (
                  <Pista key={i} x={f.lx} y0={pistaY0} y1={pistaY1}
                         cabeca={f.passo} consumo={f.passo}
                         borrao={!emFase && i === 1 ? 1 : 0}
                         op={f.parte * pulsoJunto} />
                ),
              )}
            </Moldura>

            {haloOp > 0.005 ? (
              <circle cx={paiCx} cy={cy} r={TC.nucleo.d * 0.62 * paiEscala} fill="none"
                      stroke={KIN.cyan} strokeWidth={2} strokeOpacity={0.26 * haloOp}
                      filter={glowUrl} />
            ) : null}

            <Nucleo x={paiCx} y={cy} d={TC.nucleo.d} estado="respira" hz={0}
                    escala={paiEscala * (1 + (frame >= impactFrame ? imp.pulse * 0.4 : 0))}
                    giro={giroNucleo} cor={KIN.gold} />

            {filhos.map((f, i) =>
              f.op <= 0.01 ? null : (
                <g key={i} style={f.blur > 0.25 ? { filter: `blur(${f.blur.toFixed(2)}px)` } : undefined}>
                  <Nucleo x={f.x} y={f.y} d={30} estado="respira" hz={0}
                          escala={f.escala * (emFase ? pulsoJunto : 1)}
                          giro={giroNucleo + i * 0.7} cor={KIN.cyan} op={f.op} sw={2.2} />
                </g>
              ),
            )}

            {arreioP > 0.005 ? <Arreio g={g} p={arreioP} folga={TC.arreio.folga + ric} /> : null}
          </g>
        </svg>

        <div style={{ position: "absolute", left: cx, top: cy, width: 0, height: 0, opacity: fade }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.gold, KIN.cyan]}
                    count={8} spread={52} />
        </div>

        <Flash opacity={imp.flash * 0.9 * fade} color={KIN.gold}
               at={`${((cx / w) * 100).toFixed(1)}% ${((cy / h) * 100).toFixed(1)}%`} />

        {rotulo ? (
          <div style={{ position: "absolute", left: 14, top: h - 48, fontFamily: "Inter, sans-serif",
                        fontWeight: 800, fontSize: 30, color: KIN.gold, opacity: fade,
                        textShadow: "0 2px 18px rgba(0,0,0,0.9)" }}>
            {rotulo}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

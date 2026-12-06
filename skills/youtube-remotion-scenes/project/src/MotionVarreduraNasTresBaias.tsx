import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, OUT, Ricochet, SNAP, SUCK, clamp, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { BaiaPeca, CS, POSE_CANTO, baiasEm, swDaPose } from "./chassiSoVendas";
import { Aba, Moldura, Nucleo, TC, TerminalDefs, Trilho, Varredura, glowUrl, moldGeo } from "./terminalCodex";

const ESC = POSE_CANTO.escala;
const BAIA = baiasEm(6)[0]!;
const SW_LOCAL = swDaPose(POSE_CANTO);
const BW = BAIA.h * ESC;
const GAP = CS.faixa.gap * ESC;

export const motionVarreduraNasTresBaiasSchema = z.object({
  durF: z.number().default(141),
  impactFrame: z.number().default(115),
  transparent: z.boolean().default(true),

  zonaX: z.number().default(1600),
  zonaY: z.number().default(16),
  zonaW: z.number().default(300),
  zonaH: z.number().default(314),

  moldW: z.number().default(190),

  fileiraY: z.number().default(112),
  nBaias: z.number().default(3),
  scrimOp: z.number().default(0.88),
  fadeInF: z.number().default(6),
  fadeOutF: z.number().default(9),

  fBaias: z.number().default(12),
  fBus: z.number().default(41),
  fNucleo: z.number().default(65),
  fCruza: z.number().default(98),
  fSai: z.number().default(128),

  rotulo: z.string().default(""),
});
export const motionVarreduraNasTresBaiasDefaults = motionVarreduraNasTresBaiasSchema.parse({});

export const MotionVarreduraNasTresBaias: React.FC<
  z.infer<typeof motionVarreduraNasTresBaiasSchema>
> = ({
  durF, impactFrame, zonaX, zonaY, zonaW, zonaH, moldW, fileiraY, nBaias,
  scrimOp, fadeInF, fadeOutF, fBaias, fBus, fNucleo, fCruza, fSai, rotulo,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fade =
    interpolate(frame, [0, fadeInF], [0, 1], clamp) *
    interpolate(frame, [durF - fadeOutF, durF - 1], [1, 0], clamp);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: 5,
    flashDur: 7,
    pulse: 0.1,
  });

  const ilhaX0 = zonaX + 14;
  const ilhaX1 = zonaX + zonaW - 14;
  const cx = zonaX + zonaW / 2;

  const moldH = moldW / TC.moldura.ratio;

  const desliza = interpolate(frame, [fSai, durF - 1], [0, 24], { ...clamp, easing: SUCK });
  const g = moldGeo(cx + desliza, zonaY + zonaH - 18 - moldH / 2, moldW, moldH);

  const n = Math.max(1, Math.round(nBaias));
  const larguraFileira = n * BW + (n - 1) * GAP;
  const fileiraX0 = cx - larguraFileira / 2;
  const baiaCx = (i: number) => fileiraX0 + BW / 2 + i * (BW + GAP);

  const chegada = (i: number) =>
    interpolate(frame, [fBaias + i * 3, fBaias + i * 3 + 12], [1, 0], { ...clamp, easing: SNAP });

  const exec = (i: number) =>
    interpolate(frame, [fCruza + i * 4, fCruza + i * 4 + 6], [0, 1], clamp);

  const espera = 0.1 + 0.1 * Math.sin((2 * Math.PI * 0.6 * frame) / fps);

  const cadencia =
    frame >= impactFrame ? 0.72 + 0.28 * Math.sin((2 * Math.PI * 0.6 * (frame - impactFrame)) / fps) : 1;

  const saiDy = interpolate(frame, [fSai, durF - 1], [0, -46], { ...clamp, easing: SUCK });
  const saiOp = interpolate(frame, [fSai, fSai + 10], [1, 0.25], clamp);

  const busP = interpolate(frame, [fBaias + 2, fBaias + 12], [0, 1], { ...clamp, easing: OUT });
  const busX1 = fileiraX0 + larguraFileira + 9;
  const busX0 = interpolate(frame, [fBus, fBus + 14], [fileiraX0 - 9, fileiraX0 - 49], {
    ...clamp,
    easing: SUCK,
  });
  const estica = interpolate(frame, [fBus, fBus + 6, fBus + 14], [0, 1, 0], clamp);

  const nucleoP = interpolate(frame, [fNucleo, fNucleo + 10], [0, 1], { ...clamp, easing: OUT });
  const varrAbre = interpolate(frame, [fNucleo, fNucleo + 5], [0, 1], { ...clamp, easing: OUT });
  const varrT =
    frame < fCruza + 2
      ? interpolate(frame, [fNucleo, fCruza], [0, 1], { ...clamp, easing: SUCK })
      : interpolate(frame, [fCruza + 2, impactFrame], [1, 0], { ...clamp, easing: SUCK });
  const varrOp =
    interpolate(frame, [fNucleo - 1, fNucleo + 3], [0, 1], clamp) *
    interpolate(frame, [impactFrame, impactFrame + 5], [1, 0], clamp);
  const varrX0 = interpolate(varrAbre, [0, 1], [g.x0, ilhaX0]);
  const varrX1 = interpolate(varrAbre, [0, 1], [g.x1, ilhaX1]);

  const desperta = frame >= impactFrame;
  const linhas = interpolate(frame, [impactFrame, impactFrame + 8], [0, 1], clamp);

  const nucleoD = Math.round(moldH * 0.58);

  const escalaPico = 1 + pulse;

  if (fade <= 0.004) return null;

  return (
    <AbsoluteFill>
      <ScrimBox
        x={zonaX - 24}
        y={zonaY - 16}
        w={zonaW + 40}
        h={zonaH + 32}
        fadeL={78}
        fadeR={34}
        fadeT={60}
        fadeB={68}
        op={scrimOp * fade}
      />
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0 }}
      >
        <TerminalDefs />
        <g transform={`translate(${shakeX} ${shakeY})`} opacity={fade}>
          <g opacity={saiOp} transform={`translate(0 ${saiDy})`}>
            {estica > 0.02 && (
              <line
                x1={busX0}
                y1={fileiraY}
                x2={busX0 + 46}
                y2={fileiraY}
                stroke={KIN.gold}
                strokeWidth={TC.trilho.sw * 2.8}
                strokeOpacity={0.28 * estica}
                strokeLinecap="round"
                style={{ filter: `blur(${4 * estica}px)` }}
              />
            )}
            <Trilho x0={busX0} x1={busX1} y={fileiraY} p={busP} />
            {frame >= fBus && (
              <circle cx={busX0} cy={fileiraY} r={4.2} fill={KIN.gold} filter={glowUrl} />
            )}
          </g>

          <g transform={`translate(0 ${saiDy})`} opacity={saiOp}>
            {Array.from({ length: n }, (_, i) => {
              const dx = chegada(i) * 200;
              const t = exec(i);

              const vive = interpolate(frame, [fBaias + i * 3 - 1, fBaias + i * 3 + 2], [0, 1], clamp);
              const op = fade * vive * (t > 0.5 ? cadencia : 1);
              return (
                <g
                  key={i}
                  transform={
                    `translate(${baiaCx(i) + dx} ${fileiraY}) rotate(-90) scale(${ESC}) ` +
                    `translate(${-BAIA.w / 2} ${-BAIA.h / 2})`
                  }
                >
                  {t < 0.99 && (
                    <rect
                      x={-6}
                      y={-6}
                      width={BAIA.w + 12}
                      height={BAIA.h + 12}
                      rx={8}
                      fill="none"
                      stroke={KIN.red}
                      strokeWidth={SW_LOCAL * 1.1}
                      strokeOpacity={espera * (1 - t) * vive}
                    />
                  )}
                  {t < 0.99 && (
                    <BaiaPeca
                      baia={{ x: 0, y: 0, w: BAIA.w, h: BAIA.h }}
                      estado="vazia"
                      sw={SW_LOCAL}
                      op={(1 - t) * op}
                    />
                  )}
                  {t > 0.01 && (
                    <BaiaPeca
                      baia={{ x: 0, y: 0, w: BAIA.w, h: BAIA.h }}
                      estado="marcada"
                      sw={SW_LOCAL}
                      op={t * op}
                    />
                  )}
                </g>
              );
            })}
          </g>

          <Varredura
            x0={varrX0}
            x1={varrX1}
            yDe={g.y0}
            yPara={fileiraY}
            t={varrT}
            op={varrOp * fade}
          />

          <g transform={`translate(${g.x} ${g.y}) scale(${escalaPico}) translate(${-g.x} ${-g.y})`}>
            <Moldura
              x={g.x}
              y={g.y}
              w={g.w}
              h={g.h}
              estado={desperta ? "trabalha" : "parada"}
              linhas={linhas}
              p={1}
            >
              {nucleoP > 0.01 && (
                <Nucleo
                  x={g.x}
                  y={g.y}
                  d={nucleoD}
                  estado="respira"
                  p={nucleoP}
                  op={nucleoP}
                  giro={frame / 70}
                />
              )}
            </Moldura>
            {flash > 0.005 && (
              <rect
                x={g.x0 - 4}
                y={g.y0 - 4}
                width={g.w + 8}
                height={g.h + 8}
                rx={TC.moldura.r + 2}
                fill={KIN.cyan}
                opacity={flash * 0.8 * fade}
                style={{ mixBlendMode: "screen" }}
              />
            )}
          </g>

          <Aba x={ilhaX0} y={zonaY + 44} texto={rotulo} op={fade} />
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: g.x + shakeX,
          top: g.y + shakeY,
          width: 0,
          height: 0,
          opacity: fade,
        }}
      >
        <Ricochet
          frame={frame}
          fps={fps}
          impactFrame={impactFrame}
          colors={[KIN.cyan, KIN.gold]}
          count={10}
          spread={62}
        />
      </div>
    </AbsoluteFill>
  );
};

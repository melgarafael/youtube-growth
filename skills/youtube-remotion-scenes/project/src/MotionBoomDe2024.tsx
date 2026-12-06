import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, SNAP, SUCK, useImpact } from "./fx";
import { COR, EixoAno, Palco } from "./agendaJanela";

export const motionBoomDe2024Schema = z.object({
  durF: z.number().default(166),

  impactFrame: z.number().default(12),

  pulsoFrame: z.number().default(50),

  blocosFrame: z.number().default(75),

  boomFrame: z.number().default(88),

  ondaFimF: z.number().default(150),

  fechaFrame: z.number().default(160),
  transparent: z.boolean().default(true),
  x: z.number().default(1500),
  y: z.number().default(60),
  w: z.number().default(400),
  h: z.number().default(230),
  scrimOp: z.number().default(0.92),
  fadeInF: z.number().default(4),
  fadeOutF: z.number().default(4),
  nBlocos: z.number().default(5),
  marcas: z.number().default(9),

  idxAno: z.number().default(1),

  rotuloAno: z.string().default(""),
  corpoRotulo: z.number().default(30),
});
export const motionBoomDe2024Defaults = motionBoomDe2024Schema.parse({});
export type BoomDe2024Props = z.infer<typeof motionBoomDe2024Schema>;

const INSET = 34;
const FADE_BORDA = 28;

export const MotionBoomDe2024: React.FC<BoomDe2024Props> = ({
  durF,
  impactFrame,
  pulsoFrame,
  blocosFrame,
  boomFrame,
  ondaFimF,
  fechaFrame,
  x,
  y,
  w,
  h,
  scrimOp,
  fadeInF,
  fadeOutF,
  nBlocos,
  marcas,
  idxAno,
  rotuloAno,
  corpoRotulo,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = fadeInF > 0 ? interpolate(frame, [0, fadeInF], [0, 1], clamp) : 1;
  const fadeOut = fadeOutF > 0 ? interpolate(frame, [durF - fadeOutF, durF], [1, 0], clamp) : 1;
  const fade = fadeIn * fadeOut;

  const impMarca = useImpact(frame, fps, impactFrame, { shake: 0, pulse: 0.2 });
  const impRepete = useImpact(frame, fps, pulsoFrame, { shake: 0, pulse: 0.14 });

  const impBoom = useImpact(frame, fps, boomFrame - 3, { shake: 3, pulse: 0.1, flashDur: 9 });

  const gx = INSET;
  const gw = w - INSET * 2;
  const eixoY = 64;
  const passo = gw / Math.max(1, marcas - 1);
  const marcaX = gx + idxAno * passo;

  const n = Math.max(1, Math.round(nBlocos));
  const blocoW = 42;
  const blocoH = 62;
  const blocoY = 128;
  const fileiraX0 = marcaX + 36;
  const fileiraX1 = w - INSET;
  const vao = (fileiraX1 - fileiraX0 - n * blocoW) / Math.max(1, n - 1);
  const blocoCx = (i: number) => fileiraX0 + i * (blocoW + vao) + blocoW / 2;

  const pEixo = interpolate(frame, [1, 11], [0, 1], { ...clamp, easing: SUCK });
  const pAcende = interpolate(frame, [impactFrame - 7, impactFrame], [0, 1], {
    ...clamp,
    easing: SNAP,
  });
  const pulsoMarca = impMarca.pulse + impRepete.pulse + impBoom.pulse * 0.5;

  const pRotulo = interpolate(frame, [impactFrame - 5, impactFrame], [0, 1], {
    ...clamp,
    easing: SNAP,
  });

  const ondaIni = boomFrame + 4;
  const ondaX = interpolate(frame, [ondaIni, ondaFimF], [marcaX, fileiraX1], clamp);
  const ondaViva = frame >= boomFrame - 4 && frame <= ondaFimF + 6;
  const ondaOp = interpolate(frame, [boomFrame - 4, boomFrame, ondaFimF, ondaFimF + 6], [0, 1, 1, 0], clamp);
  const veloc = (fileiraX1 - marcaX) / Math.max(1, ondaFimF - ondaIni);

  const cruza = (i: number) =>
    ondaIni + ((blocoCx(i) - marcaX) / Math.max(1, fileiraX1 - marcaX)) * (ondaFimF - ondaIni);

  const rico = spring({
    frame: frame - fechaFrame,
    fps,
    config: { damping: 9, mass: 0.4, stiffness: 190 },
  });
  const ricoY = interpolate(rico, [0, 0.5, 1], [0, -2, 0], clamp);

  const eixoOp = interpolate(frame, [fechaFrame - 6, fechaFrame + 6], [1, 0.5], clamp);

  return (
    <AbsoluteFill>
      <Palco x={x} y={y} w={w} h={h} scrimOp={scrimOp * Math.pow(fade, 2.2)} fadeBorda={FADE_BORDA} glowId="bm24">
        <g
          opacity={fade}
          transform={`translate(${impBoom.shakeX.toFixed(3)} ${impBoom.shakeY.toFixed(3)})`}
        >
          <EixoAno
            x={gx}
            y={eixoY}
            w={gw}
            marcas={marcas}
            p={pEixo}
            acesa={idxAno}
            pAcende={pAcende}
            pulso={pulsoMarca}
            opacity={eixoOp}
            filtro="url(#bm24)"
          />

          {pRotulo > 0.01 && rotuloAno ? (
            <text
              x={marcaX + 9}
              y={104}
              textAnchor="start"
              fill={COR.corpo}
              fontFamily="Inter, sans-serif"
              fontWeight={800}
              fontSize={corpoRotulo}
              letterSpacing={0.5}
              opacity={pRotulo}
              transform={`translate(${marcaX + 9} 104) scale(${(0.94 + 0.06 * pRotulo) * (1 + pulsoMarca * 0.5)}) translate(${-(marcaX + 9)} -104)`}
            >
              {rotuloAno}
            </text>
          ) : null}

          {Array.from({ length: n }, (_, i) => {
            const nasce = interpolate(
              frame,
              [blocosFrame + i * 2, blocosFrame + i * 2 + 9],
              [0, 1],
              { ...clamp, easing: SNAP },
            );
            if (nasce <= 0.01) return null;
            const f0 = cruza(i);
            const acesa = interpolate(frame, [f0 - 2, f0 + 6], [0, 1], { ...clamp, easing: SNAP });
            const cx = blocoCx(i);
            const bx = cx - blocoW / 2;
            const s = interpolate(nasce, [0, 0.62, 1], [0.72, 1.08, 1], { ...clamp, easing: SNAP });
            const dy = i === n - 1 ? ricoY : 0;
            const corB = acesa > 0.02 ? COR.corpo : COR.apagado;

            const ang = (frame - f0) * 0.055;
            const orb = acesa;
            return (
              <g
                key={i}
                opacity={nasce}
                transform={`translate(${cx} ${blocoY + blocoH / 2 + dy}) scale(${s}) translate(${-cx} ${-(blocoY + blocoH / 2)})`}
              >
                {acesa > 0.02 && (
                  <rect
                    x={bx + 2}
                    y={blocoY + 2}
                    width={blocoW - 4}
                    height={blocoH - 4}
                    rx={2}
                    fill={COR.corpo}
                    fillOpacity={0.3 * acesa}
                  />
                )}
                <rect
                  x={bx}
                  y={blocoY}
                  width={blocoW}
                  height={blocoH}
                  rx={2}
                  fill="none"
                  stroke={corB}
                  strokeWidth={acesa > 0.02 ? 2.6 : 2}
                  opacity={0.78 + 0.22 * acesa}
                  filter={acesa > 0.4 ? "url(#bm24)" : undefined}
                />
                <path
                  d={`M ${cx - 7} ${blocoY + blocoH} L ${cx - 7} ${blocoY + blocoH - 15} L ${cx + 7} ${blocoY + blocoH - 15} L ${cx + 7} ${blocoY + blocoH}`}
                  fill="none"
                  stroke={corB}
                  strokeWidth={1.8}
                  opacity={0.62 + 0.38 * acesa}
                />
                {orb > 0.05 && (
                  <g opacity={orb}>
                    <ellipse
                      cx={cx}
                      cy={blocoY + 24}
                      rx={12}
                      ry={9}
                      fill="none"
                      stroke={COR.ia}
                      strokeWidth={1}
                      opacity={0.28}
                    />
                    <circle
                      cx={cx + Math.cos(ang) * 12}
                      cy={blocoY + 24 + Math.sin(ang) * 9}
                      r={3.4}
                      fill={COR.ia}
                      filter="url(#bm24)"
                    />
                  </g>
                )}
              </g>
            );
          })}

          {ondaViva && ondaOp > 0.01 && (
            <g opacity={ondaOp}>
              {frame < ondaIni + 6 && (
                <line
                  x1={marcaX}
                  y1={eixoY + 8}
                  x2={marcaX}
                  y2={blocoY - 6}
                  stroke={COR.ia}
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  opacity={interpolate(frame, [boomFrame - 4, boomFrame, ondaIni + 6], [0, 1, 0], clamp)}
                />
              )}
              {[0, 1, 2, 3].map((k) => {
                const bx = ondaX - k * veloc * 1.6;
                if (bx < marcaX - 4) return null;
                const op = (k === 0 ? 1 : 0.34 / k) * Math.min(1, veloc / 3.2);
                return (
                  <path
                    key={k}
                    d={`M ${bx - 9} ${blocoY - 8} Q ${bx + 11} ${blocoY + blocoH / 2} ${bx - 9} ${blocoY + blocoH + 8}`}
                    fill="none"
                    stroke={COR.ia}
                    strokeWidth={k === 0 ? 3.2 : 2}
                    strokeLinecap="round"
                    opacity={k === 0 ? 0.95 : op}
                    filter={k === 0 ? "url(#bm24)" : undefined}
                  />
                );
              })}
            </g>
          )}
        </g>
      </Palco>

      {impBoom.flash > 0.005 && (
        <div
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: w,
            height: h,
            background: `radial-gradient(52% 52% at ${(((marcaX + fileiraX1) / 2 / w) * 100).toFixed(1)}% 62%, ${KIN.cyan}, transparent 66%)`,
            opacity: impBoom.flash * 0.7 * fade,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Celulas, Chao, MORTO } from "./lajeVps";

export const aReguaQueODockerEncheSchema = z.object({
  durF: z.number().int().default(312),
  impactFrame: z.number().int().default(12),
  volumeF: z.number().int().default(39),
  snap1F: z.number().int().default(137),
  snap2F: z.number().int().default(159),
  folgaF: z.number().int().default(177),
  encolheF: z.number().int().default(212),
  picoF: z.number().int().default(242),
  lentoF: z.number().int().default(263),

  cellCx: z.number().default(960),
  cellCy: z.number().default(620),
  cellW: z.number().default(210),
  cellH: z.number().default(150),
  cellGap: z.number().default(22),
  nCelulas: z.number().int().default(4),
  padX: z.number().default(40),
  padTop: z.number().default(55),
  padBot: z.number().default(65),
  baseY: z.number().default(766),

  gbPouso: z.number().default(0.55),
  gbDeriva: z.number().default(1.62),
  gb1: z.number().default(1.7),
  gb2: z.number().default(1.8),
  nSub: z.number().int().default(6),
  staggerSub: z.number().int().default(6),

  rotBase: z.string().default(""),
  rotBloco: z.string().default(""),
  rotPilula1: z.string().default(""),
  rotPilula2: z.string().default(""),
  corpo: z.number().default(46),

  corPlaca: z.string().default(KIN.gold),
  corBloco: z.string().default(KIN.cyan),
  corFolga: z.string().default(KIN.green),
  corAperto: z.string().default(KIN.red),
  glowStage: z.number().default(0.15),
  transparent: z.boolean().default(false),
});
export type AReguaQueODockerEncheProps = z.infer<typeof aReguaQueODockerEncheSchema>;
export const aReguaQueODockerEncheDefaults: AReguaQueODockerEncheProps =
  aReguaQueODockerEncheSchema.parse({});

export const MotionAReguaQueODockerEnche: React.FC<AReguaQueODockerEncheProps> = ({
  impactFrame, volumeF, snap1F, snap2F, folgaF, encolheF, picoF, lentoF,
  cellCx, cellCy, cellW, cellH, cellGap, nCelulas, padX, padTop, padBot, baseY,
  gbPouso, gbDeriva, gb1, gb2, nSub, staggerSub,
  rotBase, rotBloco, rotPilula1, rotPilula2, corpo,
  corPlaca, corBloco, corFolga, corAperto, glowStage,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cellsW = nCelulas * cellW + (nCelulas - 1) * cellGap;
  const cellX0 = cellCx - cellsW / 2;
  const cellX1 = cellCx + cellsW / 2;
  const cellTop = cellCy - cellH / 2;
  const cellBot = cellCy + cellH / 2;
  const placaX0 = cellX0 - padX;
  const placaXfull = cellX1 + padX;
  const placaTop = cellTop - padTop;
  const placaBot = cellBot + padBot;

  const passo = cellsW / nCelulas;
  const xGB = (v: number) => cellX0 + v * passo;

  let gb: number;
  if (frame <= impactFrame) gb = gbPouso;
  else if (frame < snap1F - 4)
    gb = interpolate(frame, [impactFrame, snap1F - 4], [gbPouso, gbDeriva], {
      ...clamp, easing: SUCK,
    });
  else if (frame < snap2F - 2)
    gb = interpolate(frame, [snap1F - 4, snap1F], [gbDeriva, gb1], { ...clamp, easing: SNAP });
  else gb = interpolate(frame, [snap2F - 2, snap2F], [gb1, gb2], { ...clamp, easing: SNAP });
  const bordaX = xGB(gb);

  const rDoisChips = cellX0 + 2 * cellW + cellGap + padX;
  const rEncostado = xGB(gb2) + 9;
  const placaR =
    frame < encolheF
      ? placaXfull
      : frame < encolheF + 24
        ? interpolate(frame, [encolheF, encolheF + 24], [placaXfull, rDoisChips], {
            ...clamp, easing: SUCK,
          })
        : interpolate(frame, [encolheF + 24, picoF], [rDoisChips, rEncostado], {
            ...clamp, easing: SUCK,
          });
  const placaW = placaR - placaX0;

  const HZ = 0.95;
  const w1 = (2 * Math.PI * HZ) / fps;
  const fase = frame < lentoF ? w1 * frame : w1 * lentoF + (w1 / 2) * (frame - lentoF);
  const nascido = interpolate(frame, [impactFrame, impactFrame + 6], [0, 1], clamp);
  const ampOnda = 7 * nascido;

  const { flash, shakeX, shakeY } = useImpact(frame, fps, picoF, { shake: 4, flashDur: 10 });
  const tremor = frame > picoF + 7 ? Math.sin(frame * 1.9) : 0;
  const vermelho = interpolate(frame - picoF, [-1, 0, 6, 16], [0, 1, 1, 0], clamp);

  const bandaX1 = Math.min(cellX1, placaR - padX);

  const varre = interpolate(frame, [folgaF - 4, folgaF + 4], [0, 1], { ...clamp, easing: SUCK });
  const folgaW = Math.max(0, (bandaX1 - bordaX) * varre);

  const ondula = (y: number) =>
    ampOnda * Math.sin(fase + ((y - cellTop) / cellH) * Math.PI * 2);
  const SEG = 12;
  let dBloco = `M${cellX0} ${cellTop}`;
  for (let i = 0; i <= SEG; i++) {
    const y = cellTop + (cellH * i) / SEG;
    dBloco += ` L${(bordaX + ondula(y)).toFixed(1)} ${y.toFixed(1)}`;
  }
  dBloco += ` L${cellX0} ${cellBot} Z`;

  const entraY = interpolate(frame, [impactFrame - 8, impactFrame], [-340, 0], {
    ...clamp, easing: SUCK,
  });
  const entraBlur = interpolate(
    frame, [impactFrame - 8, impactFrame - 3, impactFrame], [0, 13, 0], clamp,
  );

  const entraOp = interpolate(frame, [impactFrame - 9, impactFrame - 6], [0, 1], clamp);

  const pinos: number[] = [];
  for (let x = placaX0 + 26; x < placaR - 20; x += 26) pinos.push(x);
  const pulsoPino = 0.5 + 0.5 * Math.abs(Math.sin(fase * 1.6));

  const subX0 = cellX0 + 16, subX1 = xGB(gb2) - 16;
  const colW = (subX1 - subX0 - 18) / 3, rowH = (cellH - 28 - 9) / 2;
  const subs = Array.from({ length: nSub }, (_, i) => {
    const nasce = volumeF + i * staggerSub;
    const t = interpolate(frame, [nasce, nasce + 10], [0, 1], { ...clamp, easing: SNAP });
    return {
      x: subX0 + (i % 3) * (colW + 9),
      y: cellTop + 14 + Math.floor(i / 3) * (rowH + 9),
      w: colW, h: rowH, t, i,
    };
  });

  const gravura = interpolate(frame, [encolheF, encolheF + 3], [0.62, 0], clamp);
  const docker = interpolate(frame, [impactFrame, impactFrame + 6, folgaF - 8, folgaF], [0, 1, 1, 0], clamp);

  const p1 = interpolate(frame, [snap1F - 3, snap1F, snap2F - 3, snap2F], [0, 1, 1, 0], clamp);
  const p2 = interpolate(frame, [snap2F - 3, snap2F], [0, 1], clamp);
  const tiqueFlash =
    interpolate(frame - snap1F, [0, 2, 5], [1, 1, 0], clamp) +
    interpolate(frame - snap2F, [0, 2, 5], [1, 1, 0], clamp);

  const corAresta = vermelho > 0.01 ? corAperto : corPlaca;
  const fonte = "Inter, system-ui, sans-serif";
  const pilulaX = xGB(gb1);

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <AbsoluteFill
        style={{
          background:
            `radial-gradient(78% 62% at 50% 57%, rgba(255,194,75,${glowStage}) 0%, ` +
            `rgba(255,194,75,${(glowStage * 0.62).toFixed(3)}) 46%, rgba(255,194,75,0) 84%)`,
        }}
      />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <GlowDefs id="rdk-glow" std={5} />
          <clipPath id="rdk-placa">
            <rect x={placaX0} y={placaTop} width={placaW} height={placaBot - placaTop} rx={10} />
          </clipPath>
          <clipPath id="rdk-bloco">
            <path d={dBloco} />
          </clipPath>
        </defs>

        <g transform={`translate(${shakeX + tremor} ${shakeY})`}>
          <ellipse cx={(placaX0 + placaR) / 2} cy={placaBot + 4} rx={placaW / 2 - 8} ry={9}
                   fill="#000" opacity={0.55} filter="url(#rdk-glow)" />
          <Chao x0={placaX0 - 200} x1={placaR + 200} y={baseY} cor={MORTO} sw={3} op={0.8} />

          <rect x={placaX0} y={placaTop} width={placaW} height={placaBot - placaTop} rx={10}
                fill={KIN.bg} fillOpacity={0.94} stroke={corAresta} strokeWidth={3}
                strokeOpacity={0.9} />

          <g clipPath="url(#rdk-placa)">
            {pinos.map((x) => (
              <rect key={x} x={x} y={placaBot - 28} width={13} height={19} rx={2}
                    fill={corPlaca} opacity={0.35 + 0.45 * pulsoPino} />
            ))}

            <line x1={cellX0} y1={cellTop - 14} x2={cellX1} y2={cellTop - 14}
                  stroke={corPlaca} strokeWidth={2} opacity={0.45} />
            {Array.from({ length: nCelulas * 10 + 1 }, (_, i) => {
              const v = i / 10;
              const alto = i % 10 === 0 ? 22 : i % 5 === 0 ? 15 : 8;
              const perto = Math.abs(v - (frame < snap2F ? gb1 : gb2)) < 0.02;
              return (
                <line key={i} x1={xGB(v)} y1={cellTop - 14} x2={xGB(v)} y2={cellTop - 14 - alto}
                      stroke={perto && tiqueFlash > 0.01 ? "#FFF3D6" : corPlaca} strokeWidth={perto ? 4 : 2}
                      opacity={perto ? 0.55 + 0.45 * Math.min(1, tiqueFlash) : i % 5 === 0 ? 0.6 : 0.35} />
              );
            })}

            <Celulas x={cellCx} y={cellCy} n={nCelulas} acesas={0}
                     w={cellW} h={cellH} gap={cellGap} cor={corPlaca} />

            {folgaW > 2 && (
              <g>
                <rect x={bordaX} y={cellTop} width={folgaW} height={cellH}
                      fill={corFolga} fillOpacity={0.24} />
                <line x1={bordaX} y1={cellTop + 2} x2={bordaX + folgaW} y2={cellTop + 2}
                      stroke={corFolga} strokeWidth={4} opacity={0.85} />
                <line x1={bordaX} y1={cellBot - 2} x2={bordaX + folgaW} y2={cellBot - 2}
                      stroke={corFolga} strokeWidth={4} opacity={0.85} />
                {folgaW > 26 && (
                  <g stroke={corFolga} strokeWidth={4} opacity={0.95} fill="none">
                    <path d={`M${bordaX + 4} ${cellBot + 32} L${bordaX + 4} ${cellBot + 18}`} />
                    <path d={`M${bordaX + 4} ${cellBot + 32} L${bordaX + folgaW - 4} ${cellBot + 32}`} />
                    <path d={`M${bordaX + folgaW - 4} ${cellBot + 32} L${bordaX + folgaW - 4} ${cellBot + 18}`} />
                  </g>
                )}
              </g>
            )}

          </g>

            {entraOp > 0.01 && <g transform={`translate(0 ${entraY})`} opacity={entraOp}
               style={entraBlur > 0.2 ? { filter: `blur(${entraBlur.toFixed(1)}px)` } : undefined}>
              <path d={dBloco} fill={corBloco} fillOpacity={0.34} stroke={corBloco}
                    strokeWidth={3} strokeOpacity={0.95} />
              <g clipPath="url(#rdk-bloco)">
                {subs.map((s) =>
                  s.t <= 0.01 ? null : (
                    <g key={s.i} opacity={s.t}
                       transform={`translate(${s.x + s.w / 2} ${s.y + s.h / 2}) scale(${(0.6 + 0.4 * s.t).toFixed(3)}) translate(${-(s.x + s.w / 2)} ${-(s.y + s.h / 2)})`}>
                      <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={4} fill={corBloco}
                            fillOpacity={[0.34, 0.12, 0.2, 0.06, 0.42, 0.16][s.i % 6]}
                            stroke={corBloco} strokeWidth={2} strokeOpacity={0.75} />
                      {s.i % 3 === 1 &&
                        [0.25, 0.5, 0.75].map((k) => (
                          <line key={k} x1={s.x + 5} y1={s.y + s.h * k} x2={s.x + s.w - 5}
                                y2={s.y + s.h * k} stroke={corBloco} strokeWidth={3} opacity={0.6} />
                        ))}
                      {s.i % 3 === 2 &&
                        [0.22, 0.44, 0.66, 0.88].map((k) => (
                          <line key={k} x1={s.x + s.w * k} y1={s.y + 5} x2={s.x + s.w * k}
                                y2={s.y + s.h - 5} stroke={corBloco} strokeWidth={3} opacity={0.55} />
                        ))}
                    </g>
                  ),
                )}
              </g>
            </g>}
          <line x1={placaR} y1={placaTop} x2={placaR} y2={placaBot}
                stroke={corAresta} strokeWidth={vermelho > 0.01 ? 7 : 4}
                opacity={0.85 + 0.15 * vermelho} filter={vermelho > 0.3 ? "url(#rdk-glow)" : undefined} />

          {rotBase !== "" && gravura > 0.01 && (
            <text x={placaX0} y={baseY + 58} fontFamily={fonte} fontWeight={800} fontSize={corpo}
                  fill={corPlaca} opacity={gravura} letterSpacing={2}>{rotBase}</text>
          )}
          {rotBloco !== "" && docker > 0.01 && (
            <g opacity={docker}>
              <rect x={bordaX + 26} y={cellCy - 33}
                    width={(corpo * 0.71 + 2) * rotBloco.length + 52}
                    height={66} rx={8} fill={KIN.bg} fillOpacity={0.88} stroke={corBloco}
                    strokeWidth={2} />
              <text x={bordaX + 52} y={cellCy + 16} fontFamily={fonte} fontWeight={800}
                    fontSize={corpo} fill={corBloco} letterSpacing={2}>{rotBloco}</text>
            </g>
          )}
          {(p1 > 0.01 || p2 > 0.01) && (
            <g>
              <line x1={pilulaX} y1={placaTop - 24} x2={pilulaX} y2={cellTop - 30}
                    stroke={corPlaca} strokeWidth={2} opacity={0.7 * Math.max(p1, p2)} />
              {[[rotPilula1, p1], [rotPilula2, p2]].map(([txt, op], k) =>
                txt === "" || (op as number) <= 0.01 ? null : (
                  <g key={k} opacity={op as number}>
                    <rect x={pilulaX - (corpo * 0.62 * (txt as string).length + 44) / 2}
                          y={placaTop - 86} width={corpo * 0.62 * (txt as string).length + 44}
                          height={62} rx={31} fill={KIN.bg} fillOpacity={0.92}
                          stroke={corPlaca} strokeWidth={2.5} />
                    <text x={pilulaX} y={placaTop - 40} textAnchor="middle" fontFamily={fonte}
                          fontWeight={800} fontSize={corpo} fill={corPlaca}>{txt as string}</text>
                  </g>
                ),
              )}
            </g>
          )}
        </g>
      </svg>

      <Flash opacity={flash * 0.8} color={corAperto} at="48% 57%" />
      <div style={{ position: "absolute", left: 0, top: 0, width: 2 * rEncostado, height: 2 * cellCy }}>
        <Ricochet frame={frame} fps={fps} impactFrame={picoF} colors={[corAperto, corBloco]}
                  count={12} spread={110} />
      </div>
    </AbsoluteFill>
  );
};

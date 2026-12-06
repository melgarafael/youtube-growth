import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK, Ricochet, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { PLACA_BOX, Placa, Slot, segGeo, transf, type Pose } from "./dominioPlaca";
import { Chao, LajeDefs, Laje, Onda, lajeGeo } from "./lajeVps";

const chapaD = (x: number, y: number, w: number, h: number, ch: number) =>
  `M${x + ch} ${y} H${x + w - ch} L${x + w} ${y + ch} V${y + h - ch} L${x + w - ch} ${y + h} ` +
  `H${x + ch} L${x} ${y + h - ch} V${y + ch} Z`;

const segNasce = (i: number, v: number) => {
  const g = segGeo(i);
  const esc = 0.6 + 0.4 * SNAP(Math.min(1, v));
  const dy = (1 - v) * -34;
  return `translate(${g.cx} ${g.cy + dy}) scale(${esc}) translate(${-g.cx} ${-g.cy})`;
};

export const placaDoDominioSchema = z.object({
  durF: z.number().default(123),
  transparent: z.boolean().default(true),

  impactFrame: z.number().default(74),
  fadeInF: z.number().default(3),
  fadeOutF: z.number().default(8),

  zonaX: z.number().default(80),
  zonaY: z.number().default(400),
  zonaW: z.number().default(376),
  zonaH: z.number().default(620),

  bercoX: z.number().default(80),
  bercoY: z.number().default(400),
  bercoS: z.number().default(0.832),

  scrimX: z.number().default(80),
  scrimY: z.number().default(824),
  scrimW: z.number().default(376),
  scrimH: z.number().default(144),
  scrimFadeL: z.number().default(24),
  scrimFadeR: z.number().default(60),
  scrimFadeT: z.number().default(28),
  scrimFadeB: z.number().default(28),
  scrimOp: z.number().default(0.86),

  lajeCx: z.number().default(226),
  lajeY: z.number().default(600),
  lajeW: z.number().default(300),
  lajeSw: z.number().default(3.6),
  lajeGrade: z.number().default(0.5),
  lajeCorpoOp: z.number().default(0.9),
  chaoX0: z.number().default(52),
  chaoX1: z.number().default(418),
  chaoSw: z.number().default(2.6),

  lajeCostura: z.number().default(1),
  ondaPeriodoF: z.number().default(52),
  ondaR0: z.number().default(18),
  ondaR1: z.number().default(42),
  ondaOp: z.number().default(0.22),

  placaCx: z.number().default(226),
  placaCy: z.number().default(568),
  placaEsc: z.number().default(0.85),
  placaSw: z.number().default(3),

  vagaInset: z.number().default(4),
  vagaCh: z.number().default(11),
  vagaOp: z.number().default(0.93),
  vagaBordaOp: z.number().default(0.4),
  vagaAlveoloOp: z.number().default(0.5),

  entraF: z.number().default(6),
  entraEsc: z.number().default(0.9),
  entraDy: z.number().default(18),

  frenteF: z.number().default(12),
  meioF: z.number().default(61),
  caudaF: z.number().default(74),
  nasceDurF: z.number().default(7),

  borraoMax: z.number().default(0.16),

  riscoDecaiF: z.number().default(3),

  respiraPeriodoF: z.number().default(36),
  respiraMin: z.number().default(0.42),

  trocaF: z.number().default(110),
  trocaDurF: z.number().default(3),
  trocaAtras: z.number().default(1.14),
  trocaSaiEsc: z.number().default(0.88),
  trocaDy: z.number().default(15),
  trocaCliqueF: z.number().default(6),

  shakePx: z.number().default(3),
  flashOp: z.number().default(0.9),
  ricocheteCount: z.number().default(8),
  ricocheteSpread: z.number().default(44),
});
export type PlacaDoDominioProps = z.infer<typeof placaDoDominioSchema>;
export const placaDoDominioDefaults: PlacaDoDominioProps = placaDoDominioSchema.parse({});

export const MotionPlacaDoDominio: React.FC<PlacaDoDominioProps> = ({
  durF, transparent, impactFrame, fadeInF, fadeOutF,
  zonaX, zonaY, zonaW, zonaH,
  bercoX, bercoY, bercoS,
  scrimX, scrimY, scrimW, scrimH, scrimFadeL, scrimFadeR, scrimFadeT, scrimFadeB, scrimOp,
  lajeCx, lajeY, lajeW, lajeSw, lajeGrade, lajeCostura, lajeCorpoOp, chaoX0, chaoX1, chaoSw,
  ondaPeriodoF, ondaR0, ondaR1, ondaOp,
  placaCx, placaCy, placaEsc, placaSw,
  vagaInset, vagaCh, vagaOp, vagaBordaOp, vagaAlveoloOp,
  entraF, entraEsc, entraDy,
  frenteF, meioF, caudaF, nasceDurF, borraoMax,
  riscoDecaiF, respiraPeriodoF, respiraMin,
  trocaF, trocaDurF, trocaAtras, trocaSaiEsc, trocaDy, trocaCliqueF,
  shakePx, flashOp, ricocheteCount, ricocheteSpread,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: shakePx });

  const fade =
    interpolate(frame, [0, fadeInF], [0, 1], clamp) *
    interpolate(frame, [durF - 1 - fadeOutF, durF - 1], [1, 0], clamp);

  const entra = interpolate(frame, [0, entraF], [0, 1], { ...clamp, easing: OUT });
  const suc = interpolate(frame, [0, entraF], [0, 1], { ...clamp, easing: SUCK });

  const nasce = (beat: number) =>
    interpolate(frame, [beat - nasceDurF, beat], [0, 1], { ...clamp, easing: OUT });
  const vFrente = nasce(frenteF);
  const vMeio = nasce(meioF);
  const vCauda = nasce(caudaF);
  const borrao = (beat: number) =>
    interpolate(frame, [beat - nasceDurF, beat - nasceDurF / 2, beat], [0, borraoMax, 0], clamp);
  const borraoAtual = Math.max(borrao(frenteF), borrao(meioF), borrao(caudaF));

  const morde = interpolate(frame, [impactFrame - 1, impactFrame, impactFrame + 6], [0, 1, 0], clamp);

  const risco = interpolate(frame, [frenteF - 1, frenteF, frenteF + riscoDecaiF], [0, 1, 0], clamp);

  const respiro = respiraMin + (1 - respiraMin) * (0.5 + 0.5 * Math.sin((frame / respiraPeriodoF) * Math.PI * 2));

  const troca = interpolate(frame, [trocaF, trocaF + trocaDurF], [0, 1], { ...clamp, easing: OUT });

  const clique = interpolate(frame, [trocaF + trocaDurF - 1, trocaF + trocaDurF, trocaF + trocaDurF + trocaCliqueF], [0, 1, 0], clamp);

  const lj = lajeGeo(lajeCx, lajeY, lajeW);
  const pose: Pose = { cx: placaCx, cy: placaCy, escala: placaEsc * (1 + imp.pulse), rot: 0 };
  const estado = frame >= trocaF ? "atarraxa" : "monta";

  const onda1 = ((frame % ondaPeriodoF) / ondaPeriodoF);
  const onda2 = (((frame + ondaPeriodoF / 2) % ondaPeriodoF) / ondaPeriodoF);
  const ondaXY = { x: lj.centro.x, y: lj.yf };

  const g0 = segGeo(0);
  const vao = [1, 2].map((i) => segGeo(i));

  const picoX = bercoX + placaCx * bercoS;
  const picoY = bercoY + placaCy * bercoS;

  const vagaX = vagaInset;
  const vagaW = PLACA_BOX.w - 2 * vagaInset;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={scrimX} y={scrimY} w={scrimW} h={scrimH}
        fadeL={scrimFadeL} fadeR={scrimFadeR} fadeT={scrimFadeT} fadeB={scrimFadeB}
        op={scrimOp * fade}
      />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <clipPath id="pdd-zona">
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
        </defs>
        <LajeDefs id="pdd" />

        <g clipPath="url(#pdd-zona)" opacity={fade}>
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
            <g transform={`translate(${bercoX} ${bercoY}) scale(${bercoS})`}>

              <g opacity={entra}>
                <Chao x0={chaoX0} x1={chaoX1} y={lj.pes[0]!.y1} p={entra} sw={chaoSw} op={0.85} />
                <Onda x={ondaXY.x} y={ondaXY.y} r0={ondaR0} r1={ondaR1} t={onda1} cor={KIN.green} sw={2.4} opMax={ondaOp} />
                <Onda x={ondaXY.x} y={ondaXY.y} r0={ondaR0} r1={ondaR1} t={onda2} cor={KIN.green} sw={2.4} opMax={ondaOp * 0.7} />
                <path d={lj.d} fill={KIN.bg} opacity={lajeCorpoOp} />
                <Laje g={lj} p={entra} estado="solida" costura={lajeCostura} corCostura={KIN.green} grade={lajeGrade} sw={lajeSw} />
              </g>

              <g
                opacity={entra}
                transform={`translate(${placaCx} ${placaCy + (1 - suc) * entraDy}) scale(${(entraEsc + (1 - entraEsc) * suc) * placaEsc * (1 + imp.pulse)}) translate(${-placaCx} ${-placaCy})`}
              >
                <g transform={`translate(${placaCx - PLACA_BOX.w / 2} ${placaCy - PLACA_BOX.h / 2})`}>
                  <path
                    d={chapaD(vagaX, vagaInset * 0.5, vagaW, PLACA_BOX.h - vagaInset, vagaCh)}
                    fill={KIN.bg} fillOpacity={vagaOp}
                    stroke={KIN.gold} strokeWidth={placaSw * 0.8} strokeOpacity={vagaBordaOp}
                    strokeLinejoin="round"
                  />
                  {[0, 1, 2].map((i) => {
                    const g = segGeo(i);
                    return (
                      <path
                        key={i}
                        d={chapaD(g.x + 2, g.y + 2, g.w - 4, g.h - 4, 7)}
                        fill="#05070B" fillOpacity={0.75}
                        stroke={KIN.gold} strokeWidth={placaSw * 0.5} strokeOpacity={vagaAlveoloOp}
                        strokeDasharray="8 7" strokeLinejoin="round"
                      />
                    );
                  })}
                </g>
              </g>

              <Placa
                pose={pose}
                estado={estado}
                seg={[vFrente, vMeio, vCauda]}
                juntas={[morde, morde]}
                borrao={borraoAtual}
                sw={placaSw}
                glow="url(#pdd-glow)"
              />

              {vFrente > 0.01 && (
                <g transform={transf(pose)}>
                  <g transform={segNasce(0, vFrente)} opacity={Math.min(1, vFrente * 1.6)}>
                    <path
                      d={chapaD(g0.x + 3, g0.y + 3, g0.w - 6, g0.h - 6, 6)}
                      fill={KIN.gold} fillOpacity={0.9 * Math.min(1, vFrente * 1.4)}
                      stroke={KIN.gold} strokeWidth={placaSw * 0.6} strokeOpacity={0.95}
                      strokeLinejoin="round" filter="url(#pdd-glow)"
                    />
                  </g>
                </g>
              )}

              <g transform={transf(pose)}>
                {vao.map((g, k) => {
                  const v = k === 0 ? vMeio : vCauda;
                  if (v <= 0.55) return null;
                  const nascendo = Math.min(1, (v - 0.55) / 0.3);
                  const inner = { x: g.x + 8, y: g.y + 8, w: g.w - 16, h: g.h - 16 };
                  return (
                    <g key={k} transform={segNasce(k + 1, v)} opacity={nascendo}>
                      <g
                        opacity={1 - troca}
                        transform={`translate(${g.cx} ${g.cy + trocaDy * troca}) scale(${1 - (1 - trocaSaiEsc) * troca}) translate(${-g.cx} ${-g.cy})`}
                      >
                        <path
                          d={chapaD(inner.x, inner.y, inner.w, inner.h, 6)}
                          fill={KIN.cyan} fillOpacity={0.06 * respiro}
                          stroke={KIN.cyan} strokeWidth={placaSw * 0.75} strokeOpacity={0.5 + 0.45 * respiro}
                          strokeDasharray="10 7" strokeLinejoin="round"
                        />
                      </g>
                      {troca > 0.01 && (
                        <g
                          opacity={troca}
                          transform={`translate(${g.cx} ${g.cy - trocaDy * (1 - troca)}) scale(${trocaAtras - (trocaAtras - 1) * troca}) translate(${-g.cx} ${-g.cy})`}
                        >
                          <path
                            d={chapaD(inner.x, inner.y, inner.w, inner.h, 6)}
                            fill={KIN.cyan} fillOpacity={0.09 * respiro}
                            stroke={KIN.cyan} strokeWidth={placaSw * (0.9 + 0.9 * clique)} strokeOpacity={0.62 + 0.38 * Math.max(respiro, clique)}
                            strokeDasharray="10 7" strokeLinejoin="round"
                          />
                        </g>
                      )}
                    </g>
                  );
                })}
              </g>

              {risco > 0.01 && (
                <Slot pose={pose} conteudo={null} vaoOp={0} risco={risco} sw={placaSw} glow="url(#pdd-glow)" />
              )}
            </g>
          </g>
        </g>
      </svg>

      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        pointerEvents: "none", mixBlendMode: "screen", opacity: imp.flash * flashOp * fade,
        background: `radial-gradient(46% 16% at ${((picoX - zonaX) / zonaW) * 100}% ${((picoY - zonaY) / zonaH) * 100}%, ${KIN.gold}, transparent 72%)`,
      }} />

      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        overflow: "hidden", pointerEvents: "none", opacity: fade,
      }}>
        <div style={{ position: "absolute", left: picoX - zonaX, top: picoY - zonaY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.gold, KIN.cyan]}
                    count={ricocheteCount} spread={ricocheteSpread} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

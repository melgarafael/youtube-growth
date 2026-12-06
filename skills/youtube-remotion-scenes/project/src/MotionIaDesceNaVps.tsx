import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { GlowDefs, KIN, OUT, Ricochet, SUCK, clamp, useImpact } from "./fx";
import { LAJE, LajeDefs, MaquinaVps, flutua, poseLaje } from "./lajeVps";
import { CorpoNoFeixe, Feixe, PORTA, PORTA_EXT, Porta, Telinha, portaNaLaje } from "./portaDaVps";
import { ScrimBox } from "./scrimBox";

export const iaDesceNaVpsSchema = z.object({
  durF: z.number(),

  impactFrame: z.number(),
  transparent: z.boolean(),

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),

  scrimOp: z.number(),
  scrimFadeL: z.number(),
  scrimFadeR: z.number(),
  scrimFadeT: z.number(),
  scrimFadeB: z.number(),
  fadeInF: z.number(),
  fadeOutF: z.number(),

  fNasce: z.number(),
  fParte: z.number(),
  fY: z.number(),
  fEnter: z.number(),
  fRetoma: z.number(),
  fCruza: z.number(),
  fCascataF: z.number(),
  fPicoCruza: z.number(),
  fEngoleF: z.number(),
  fInterna: z.number(),
  fCursorIn: z.number(),
  fNucleo: z.number(),

  freioT: z.number(),

  telinhaX: z.number(),
  telinhaY: z.number(),
  telinhaW: z.number(),
  telinhaH: z.number(),

  telinhaForaOp: z.number(),

  feixeX1: z.number(),
  feixeY1: z.number(),
  feixeX2: z.number(),
  feixeY2: z.number(),

  camaraH: z.number(),
  portaH: z.number(),
  portaFx: z.number(),
  abertura: z.number(),

  internaX: z.number(),
  internaY: z.number(),
  internaEsc: z.number(),

  corpoTam: z.number(),
  ricoCount: z.number(),
  ricoSpread: z.number(),
});

type Props = z.infer<typeof iaDesceNaVpsSchema>;

export const iaDesceNaVpsDefaults: Props = {
  durF: 342,
  impactFrame: 304,
  transparent: true,
  zonaX: 1440,
  zonaY: 300,
  zonaW: 345,
  zonaH: 330,
  scrimOp: 0.9,
  scrimFadeL: 46,
  scrimFadeR: 22,
  scrimFadeT: 40,
  scrimFadeB: 40,
  fadeInF: 6,
  fadeOutF: 8,
  fNasce: 12,
  fParte: 46,
  fY: 84,
  fEnter: 103,
  fRetoma: 166,
  fCruza: 172,
  fCascataF: 4,
  fPicoCruza: 180,
  fEngoleF: 10,
  fInterna: 219,
  fCursorIn: 229,
  fNucleo: 263,
  freioT: 0.62,
  telinhaX: 1506,
  telinhaY: 348,
  telinhaW: 120,
  telinhaH: 70,
  telinhaForaOp: 0.35,
  feixeX1: 1500,
  feixeY1: 383,
  feixeX2: 1572,
  feixeY2: 578,
  camaraH: 130,
  portaH: 56,
  portaFx: 0.3,
  abertura: 0.55,
  internaX: 1612,
  internaY: 428,
  internaEsc: 0.72,
  corpoTam: 26,
  ricoCount: 10,
  ricoSpread: 44,
};

const GLOW = "url(#idnv-glow)";

const piscaCursor = (frame: number) => (((frame / 30) * 1.6) % 1 < 0.5 ? 1 : 0);

export const MotionIaDesceNaVps: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const impFim = useImpact(frame, fps, p.impactFrame, { shake: 2.2, pulse: 0.1, flashDur: 9 });

  const entra = interpolate(frame, [0, p.fadeInF], [0, 1], clamp);
  const sai = interpolate(frame, [p.durF - p.fadeOutF, p.durF - 1], [1, 0], { ...clamp, easing: OUT });
  const vida = entra * sai;
  if (vida <= 0.004) return null;

  const g = poseLaje("u6-08");
  const pn = portaNaLaje(g, p.portaH, p.portaFx);

  const dy = flutua(frame);

  const bumpCruza = interpolate(frame, [p.fPicoCruza - 3, p.fPicoCruza, p.fPicoCruza + 10], [0, 1, 0], clamp);
  const pulso = 1 + 0.04 * bumpCruza + impFim.pulse;
  const transfMaq =
    `translate(0 ${dy.toFixed(2)}) translate(${g.centro.x} ${g.centro.y}) ` +
    `scale(${pulso.toFixed(4)}) translate(${-g.centro.x} ${-g.centro.y})`;

  const apagados = (frame >= p.fY ? 1 : 0) + (frame >= p.fEnter ? 1 : 0);
  const pontos = frame >= p.fCruza ? PORTA.pontos : PORTA.pontos - apagados;
  const piscaEm = (f0: number) => interpolate(frame, [f0, f0 + 7], [1, 0], clamp) * (frame >= f0 ? 1 : 0);
  const pontosPiscando = frame >= p.fCruza ? 0 : Math.max(piscaEm(p.fY), piscaEm(p.fEnter));

  const partiu = frame >= p.fParte;
  const nFatias = partiu ? 3 : 1;

  const tFreio = interpolate(frame, [p.fNasce, p.fY], [0, p.freioT], { ...clamp, easing: SUCK });
  const ts = Array.from({ length: nFatias }, (_, i) => {

    const t2 = interpolate(
      frame,
      [p.fRetoma + i * 2, p.fCruza + i * p.fCascataF],
      [p.freioT, 1],
      { ...clamp, easing: SUCK },
    );
    return frame < p.fRetoma ? tFreio : Math.max(tFreio, t2);
  });
  const tMax = Math.max(...ts);
  const vivoCorpo = frame >= p.fNasce;

  const engole = interpolate(frame, [p.fPicoCruza, p.fPicoCruza + p.fEngoleF], [0, 1], { ...clamp, easing: SUCK });
  const escCorpo = 1 - 0.88 * engole;
  const opCorpo = vivoCorpo ? (1 - engole) * Math.min(1, (frame - p.fNasce) / 4) : 0;

  const velocidade =
    frame > p.fNasce && frame < p.fPicoCruza
      ? Math.max(0, Math.min(1, (tMax - (frame > p.fRetoma ? p.freioT : 0)) * 2.2))
      : 0;

  const feixeOp = interpolate(frame, [p.fInterna, p.fInterna + 16], [1, 0], clamp);

  const pInterna = interpolate(frame, [p.fInterna, p.fInterna + 10], [0, 1], { ...clamp, easing: OUT });
  const opFora = interpolate(frame, [p.fInterna, p.fInterna + 12], [1, p.telinhaForaOp], clamp);
  const cursorIn = frame >= p.fCursorIn ? piscaCursor(frame - p.fCursorIn) : 0;
  const nucleo = interpolate(frame, [p.fNucleo, p.fNucleo + 12], [0, 1], { ...clamp, easing: OUT });

  const respiro = 0.35 + 0.35 * Math.sin(((frame - p.fNucleo) / fps) * 0.9 * Math.PI * 2);
  const bat = interpolate(
    frame,
    [p.impactFrame - 4, p.impactFrame, p.impactFrame + 6, p.impactFrame + 10, p.impactFrame + 18],
    [0, 1, 0.15, 0.85, 0.2],
    clamp,
  );
  const nucleoPulso = nucleo * Math.max(respiro, bat);

  const sweep = interpolate(frame, [p.impactFrame - 10, p.impactFrame], [0, 1], { ...clamp, easing: OUT });
  const xSweep = g.xf1 - (g.xf1 - g.xf0) * sweep;
  const bloom = interpolate(frame, [p.impactFrame - 6, p.impactFrame, p.durF - p.fadeOutF], [0, 1, 0.75], clamp);

  const claraoPorta = interpolate(frame, [p.fPicoCruza - 2, p.fPicoCruza, p.fPicoCruza + 8], [0, 0.75, 0], clamp);
  const claraoFim = Math.min(0.8, impFim.flash * 1.9);

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={p.zonaX}
        y={p.zonaY}
        w={p.zonaW}
        h={p.zonaH}
        fadeL={p.scrimFadeL}
        fadeR={p.scrimFadeR}
        fadeT={p.scrimFadeT}
        fadeB={p.scrimFadeB}
        op={p.scrimOp * vida}
      />

      <div
        style={{
          position: "absolute",
          left: p.zonaX,
          top: p.zonaY,
          width: p.zonaW,
          height: p.zonaH,
          overflow: "hidden",
          pointerEvents: "none",
          opacity: vida,
        }}
      >
        <div style={{ position: "absolute", left: g.centro.x - p.zonaX, top: g.centro.y - p.zonaY, width: 0, height: 0 }}>
          {frame >= p.impactFrame && frame < p.impactFrame + 34 ? (
            <Ricochet
              frame={frame}
              fps={fps}
              impactFrame={p.impactFrame}
              colors={[KIN.green, KIN.cyan]}
              count={p.ricoCount}
              spread={p.ricoSpread}
            />
          ) : null}
        </div>
      </div>

      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <GlowDefs id="idnv-glow" std={3} />
          <clipPath id="idnvClip">
            <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
          </clipPath>
          <radialGradient id="idnvClarao">
            <stop offset="0%" stopColor="#FFF3D6" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#FFF3D6" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="idnvBloom">
            <stop offset="0%" stopColor={KIN.green} stopOpacity={0.46} />
            <stop offset="100%" stopColor={KIN.green} stopOpacity={0} />
          </radialGradient>
        </defs>
        <LajeDefs id="idnv" />

        <g clipPath="url(#idnvClip)" opacity={vida}>
          <g transform={`translate(${impFim.shakeX.toFixed(2)} ${impFim.shakeY.toFixed(2)})`}>
            <g transform={transfMaq}>
              <MaquinaVps g={g} fase="silencio" p={1} camara={p.camaraH} chao={0} glow={GLOW} />

              {sweep > 0.005 ? (
                <g>
                  <line x1={g.xf1} y1={g.yf} x2={xSweep} y2={g.yf} stroke={LAJE.corNoAr}
                        strokeWidth={LAJE.sw * 2.2} strokeOpacity={0.22} strokeLinecap="round" />
                  <line x1={g.xf1} y1={g.yf} x2={xSweep} y2={g.yf} stroke={LAJE.corNoAr}
                        strokeWidth={Math.max(2, LAJE.sw * 0.7)} strokeLinecap="round" />
                </g>
              ) : null}

              {bloom > 0.01 ? (
                <ellipse cx={p.internaX} cy={p.internaY + 16} rx={g.w * 0.37 * (0.6 + 0.4 * bloom)}
                         ry={p.camaraH * 0.56 * (0.6 + 0.4 * bloom)} fill="url(#idnvBloom)"
                         opacity={bloom} style={{ mixBlendMode: "screen" }} />
              ) : null}

              {pInterna > 0.005 ? (
                <Telinha
                  x={p.internaX}
                  y={p.internaY}
                  w={p.telinhaW * p.internaEsc}
                  h={p.telinhaH * p.internaEsc}
                  cursor={cursorIn}
                  nucleo={nucleo}
                  nucleoPulso={nucleoPulso}
                  p={pInterna}
                  glow={GLOW}
                />
              ) : null}

              <Porta
                x={pn.x}
                y={pn.y}
                h={p.portaH}
                abertura={p.abertura}
                pontosAcesos={pontos}
                pontosPiscando={pontosPiscando}
                pulso={1 + 0.05 * bumpCruza}
                glow={GLOW}
              />
            </g>

            <Telinha
              x={p.telinhaX}
              y={p.telinhaY}
              w={p.telinhaW}
              h={p.telinhaH}
              cursor={piscaCursor(frame)}
              op={opFora}
              glow={GLOW}
            />

            {feixeOp > 0.005 ? (
              <>
                <Feixe x1={p.feixeX1} y1={p.feixeY1} x2={p.feixeX2} y2={p.feixeY2}
                       p={1} sw={2.2} op={0.45 * feixeOp} />
                {tMax > 0.005 ? (
                  <Feixe x1={p.feixeX1} y1={p.feixeY1} x2={p.feixeX2} y2={p.feixeY2}
                         p={tMax} sw={3.4} rastro={velocidade} op={feixeOp} glow={GLOW} />
                ) : null}
              </>
            ) : null}

            {opCorpo > 0.005 ? (
              <g transform={`translate(${p.feixeX2} ${p.feixeY2}) scale(${escCorpo.toFixed(4)}) translate(${-p.feixeX2} ${-p.feixeY2})`}>
                <CorpoNoFeixe
                  x1={p.feixeX1}
                  y1={p.feixeY1}
                  x2={p.feixeX2}
                  y2={p.feixeY2}
                  ts={ts}
                  tam={p.corpoTam}
                  cor={PORTA_EXT.corpo.cor}
                  borrao={velocidade}
                  op={opCorpo}
                  glow={GLOW}
                />
              </g>
            ) : null}

            {claraoPorta > 0.01 ? (
              <ellipse cx={pn.x} cy={pn.y - p.portaH * 0.5 + dy} rx={p.portaH * 1.5} ry={p.portaH * 0.6}
                       fill="url(#idnvClarao)" opacity={claraoPorta} style={{ mixBlendMode: "screen" }} />
            ) : null}
            {claraoFim > 0.01 ? (
              <ellipse cx={g.centro.x} cy={p.internaY + dy} rx={g.w * 0.75} ry={p.camaraH * 0.95}
                       fill="url(#idnvClarao)" opacity={claraoFim} style={{ mixBlendMode: "screen" }} />
            ) : null}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Traco } from "./kitAgenda";
import { Cordao, EstruturaAlheia, Modulo, Rack, rackGeo, RACKVPS } from "./rackVps";
import { Caixa, FlashLocal, Palco, parseCaixa } from "./zonaAgenda";

export const estruturaDeOutraPessoaSchema = z.object({
  durF: z.number().default(147),

  impactFrame: z.number().default(121),
  transparent: z.boolean().optional(),

  anchor: z.string().default("100,80,560,560"),

  foco: z.string().default("20,82,424,372"),

  focoInicio: z.string().default("254,264,190,190"),
  scrim: z.number().default(0.78),
  fadeInF: z.number().default(3),
  fadeOutF: z.number().default(4),

  leadF: z.number().default(3),

  soltaF: z.number().default(12),

  cordaoF: z.number().default(68),

  alheiaF: z.number().default(96),

  catracaF: z.number().default(114),

  rackX: z.number().default(354),
  rackBaseY: z.number().default(444),

  rackEscala: z.number().default(0.17),
  rackBaias: z.number().default(3),

  appW: z.number().default(158),
  appH: z.number().default(74),

  appY: z.number().default(126),
  appGlifo: z.string().default("chassi"),

  colunaBase: z.number().default(15),
  colunaTopo: z.number().default(30),

  cordaoDeY: z.number().default(152),

  cordaoAlvoX: z.number().default(152),
  cordaoAlvoY: z.number().default(205),
  cordaoW: z.number().default(5),

  tateioPx: z.number().default(8),

  estruturaX: z.number().default(90),
  estruturaBaseY: z.number().default(366),
  estruturaW: z.number().default(124),
  estruturaH: z.number().default(230),
  estruturaStroke: z.number().default(3.6),

  afundaPx: z.number().default(84),
  corRack: z.string().default(KIN.gold),
  corApp: z.string().default(KIN.cyan),
  corColuna: z.string().default(KIN.cyan),
  corMorta: z.string().default(RACKVPS.corMorta),
  shake: z.number().default(2),
  ricochetN: z.number().default(10),

  rotulos: z.array(z.string()).default([]),
});
type Props = z.infer<typeof estruturaDeOutraPessoaSchema>;

const CAIXA_PADRAO: Caixa = [100, 80, 560, 560];
const FOCO_PADRAO: Caixa = [20, 82, 424, 372];
const FOCO_INICIO_PADRAO: Caixa = [254, 264, 190, 190];

const MARGEM: [number, number] = [12, 16];

const SOMBRA = "#070A0E";

export const MotionEstruturaDeOutraPessoa: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);
  const focoFim = parseCaixa(p.foco, FOCO_PADRAO);
  const focoIni = parseCaixa(p.focoInicio, FOCO_INICIO_PADRAO);

  const fade = interpolate(
    frame,
    [0, p.fadeInF, p.durF - 1 - p.fadeOutF, p.durF - 1],
    [0, 1, 1, 0],
    clamp,
  );
  const { flash, shakeX, shakeY } = useImpact(frame, fps, p.impactFrame, {
    shake: p.shake, pulse: 0.1, flashDur: 6,
  });

  const g = rackGeo(p.rackX, p.rackBaseY, p.rackEscala, "rack", p.rackBaias);
  const acende = interpolate(frame, [0, 8], [0, 1], { ...clamp, easing: OUT });

  const soltaIni = p.soltaF - p.leadF;
  const cordaoIni = p.cordaoF - p.leadF;
  const alheiaIni = p.alheiaF - p.leadF;
  const catracaIni = p.catracaF - p.leadF;
  const rompeIni = p.impactFrame - p.leadF;

  const solta = spring({
    frame: frame - soltaIni, fps, config: { damping: 12, mass: 0.5, stiffness: 200 },
  });
  const yPousado = g.topo.y - p.appH / 2;
  const appY = interpolate(solta, [0, 1], [yPousado, p.appY], { ...clamp, easing: SNAP });
  const appEscala = interpolate(solta, [0, 1], [0.6, 1], { ...clamp, easing: SNAP });
  const appOp = interpolate(frame, [soltaIni, p.soltaF], [0, 1], clamp);

  const blur = interpolate(
    frame, [soltaIni, soltaIni + 4, soltaIni + 11, soltaIni + 15], [0, 3.2, 4.6, 0], clamp,
  );

  const colTopo = appY + p.appH / 2;
  const respira = 0.84 + 0.16 * (0.5 + 0.5 * Math.sin((frame / fps) * 1.05 * Math.PI * 2));
  const colOp = appOp * respira;

  const cordaoP = interpolate(
    frame, [cordaoIni, alheiaIni], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) },
  );

  const tateio = Math.sin((frame - cordaoIni) * 0.9) * p.tateioPx
    * interpolate(frame, [cordaoIni, alheiaIni - 6, alheiaIni], [1, 0.8, 0], clamp);
  const de = { x: p.rackX - p.appW / 2, y: p.cordaoDeY };
  const para = { x: p.cordaoAlvoX, y: p.cordaoAlvoY + tateio };
  const tip = { x: de.x + (para.x - de.x) * cordaoP, y: de.y + (para.y - de.y) * cordaoP };

  const cordaoOp = interpolate(frame, [alheiaIni, alheiaIni + 6], [0.58, 0.9], clamp);

  const alheiaP = Math.min(1, spring({
    frame: frame - alheiaIni, fps, config: { damping: 14, mass: 0.5, stiffness: 230 },
  }));
  const catraca = interpolate(
    frame, [catracaIni, p.impactFrame - 1], [0, 1], { ...clamp, easing: OUT },
  );
  const rompe = interpolate(
    frame, [rompeIni, rompeIni + 12], [0, 1], { ...clamp, easing: OUT },
  );

  const afunda = interpolate(
    frame, [p.impactFrame + 2, p.impactFrame + 15], [0, p.afundaPx],
    { ...clamp, easing: Easing.in(Easing.quad) },
  );
  const alheiaOp = interpolate(frame, [p.impactFrame + 2, p.impactFrame + 15], [1, 0], clamp);
  const haloOp = 0.7 * (1 - Math.min(1, rompe * 4));

  const meio = { x: (de.x + tip.x) / 2, y: (de.y + tip.y) / 2 };
  const meioAbs = { x: caixa[0] + meio.x, y: caixa[1] + meio.y };
  const appAbs = { x: caixa[0] + p.rackX, y: caixa[1] + p.appY + p.appH / 2 };

  const dirFim = focoFim[0] + focoFim[2];
  const baseFim = focoFim[1] + focoFim[3];
  const focoY = interpolate(solta, [0, 1], [focoIni[1], focoFim[1]], { ...clamp, easing: OUT });

  const abre = interpolate(
    frame, [cordaoIni, alheiaIni + 8], [0, 1], { ...clamp, easing: SUCK },
  );
  const fecha = interpolate(
    frame, [p.impactFrame + 3, p.impactFrame + 19], [0, 1], { ...clamp, easing: OUT },
  );
  const focoX = focoIni[0] + (focoFim[0] - focoIni[0]) * Math.max(0, abre - fecha);
  const foco: Caixa = [focoX, focoY, dirFim - focoX, baseFim - focoY];

  const beam = `M ${p.rackX - p.colunaBase} ${g.topo.y} L ${p.rackX + p.colunaBase} ${g.topo.y} ` +
               `L ${p.rackX + p.colunaTopo} ${colTopo} L ${p.rackX - p.colunaTopo} ${colTopo} Z`;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Palco caixa={caixa} foco={foco} intensity={p.scrim} margem={MARGEM} contido scrimOp={fade}>
        <defs>
          <GlowDefs id="edop-glow" std={3} />
          <filter id="edop-mb" x="-30%" y="-90%" width="160%" height="320%">
            <feGaussianBlur stdDeviation={`0 ${blur.toFixed(2)}`} />
          </filter>
          <linearGradient id="edop-beam" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor={p.corColuna} stopOpacity="0.42" />
            <stop offset="100%" stopColor={p.corColuna} stopOpacity="0.06" />
          </linearGradient>
        </defs>

        <g opacity={fade}>
          <Rack g={g} estado="rack" cor={p.corRack} brilho={acende} frame={frame} fps={fps} />

          {appOp > 0.01 && (
            <g opacity={colOp}>
              <path d={beam} fill="url(#edop-beam)" />
              <Traco x1={p.rackX} y1={g.topo.y} x2={p.rackX} y2={colTopo}
                     w={3.4} cor={p.corColuna} opacity={0.9} halo />
            </g>
          )}

          {appOp > 0.01 && (
            <g opacity={appOp} filter={blur > 0.2 ? "url(#edop-mb)" : undefined}>
              <g transform={`translate(${p.rackX} ${appY}) scale(${appEscala}) translate(${-p.rackX} ${-appY})`}>
                <Modulo x={p.rackX} y={appY} w={p.appW} h={p.appH}
                        cor={p.corApp} glifo={p.appGlifo} stroke={3.2} />
              </g>
            </g>
          )}

          {cordaoP > 0.005 && (
            <g transform={`translate(${shakeX} ${shakeY})`}>
              {haloOp > 0.01 && (
                <Traco x1={de.x} y1={de.y} x2={tip.x} y2={tip.y}
                       w={p.cordaoW * 2.8} cor={SOMBRA} opacity={haloOp} />
              )}
              <g opacity={cordaoOp}>
                <Cordao de={de} para={para} p={cordaoP} rompe={rompe}
                        cor={p.corMorta} w={p.cordaoW} />
              </g>
            </g>
          )}

          {alheiaP > 0.01 && alheiaOp > 0.03 && (
            <g transform={`translate(0 ${afunda})`} opacity={alheiaOp}>
              <EstruturaAlheia x={p.estruturaX} y={p.estruturaBaseY}
                               w={p.estruturaW} h={p.estruturaH}
                               cor={p.corMorta} p={alheiaP} catraca={catraca}
                               stroke={p.estruturaStroke} />
            </g>
          )}
        </g>
      </Palco>

      <div style={{ position: "absolute", left: meioAbs.x, top: meioAbs.y, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                  colors={[p.corMorta, p.corColuna]} count={p.ricochetN} spread={50} />
      </div>
      <div style={{ position: "absolute", left: appAbs.x, top: appAbs.y, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={soltaIni + 13}
                  colors={[p.corColuna, p.corRack]} count={8} spread={44} />
      </div>
      <FlashLocal x={meioAbs.x} y={meioAbs.y} r={110}
                  opacity={flash * 0.72 * fade} color={p.corColuna} />
    </AbsoluteFill>
  );
};

export const estruturaDeOutraPessoaDefaults: Props = {
  durF: 147,
  impactFrame: 121,
  transparent: true,
  anchor: "100,80,560,560",
  foco: "20,82,424,372",
  focoInicio: "254,264,190,190",
  scrim: 0.78,
  fadeInF: 3,
  fadeOutF: 4,
  leadF: 3,
  soltaF: 12,
  cordaoF: 68,
  alheiaF: 96,
  catracaF: 114,
  rackX: 354,
  rackBaseY: 444,
  rackEscala: 0.17,
  rackBaias: 3,
  appW: 158,
  appH: 74,
  appY: 126,
  appGlifo: "chassi",
  colunaBase: 15,
  colunaTopo: 30,
  cordaoDeY: 152,
  cordaoAlvoX: 152,
  cordaoAlvoY: 205,
  cordaoW: 5,
  tateioPx: 8,
  estruturaX: 90,
  estruturaBaseY: 366,
  estruturaW: 124,
  estruturaH: 230,
  estruturaStroke: 3.6,
  afundaPx: 84,
  corRack: KIN.gold,
  corApp: KIN.cyan,
  corColuna: KIN.cyan,
  corMorta: RACKVPS.corMorta,
  shake: 2,
  ricochetN: 10,
  rotulos: [],
};

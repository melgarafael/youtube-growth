import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK, Ricochet, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Camara, Celulas, Chao, LAJE, Laje, MORTO, lajeGeo, pousaNaLaje } from "./lajeVps";
import { Glifo } from "./glifosV2";
import { Tr } from "./kitEnxameLoja";

export const Chave: React.FC<{ haste?: number; argolaR?: number; cor?: string; sw?: number; op?: number }> = ({
  haste = 46, argolaR = 13, cor = KIN.gold, sw = 4, op = 1,
}) => {
  if (op <= 0.005) return null;
  const cxArg = haste + argolaR + 3;
  return (
    <g opacity={op} strokeLinecap="round" strokeLinejoin="round">
      <line x1={0} y1={0} x2={haste} y2={0} stroke={KIN.bg} strokeWidth={sw * 2.6} opacity={0.9} />
      <line x1={0} y1={0} x2={haste} y2={0} stroke={cor} strokeWidth={sw} />
      {[
        { x: 9, h: 11 },
        { x: 20, h: 15 },
      ].map((d) => (
        <g key={d.x}>
          <line x1={d.x} y1={0} x2={d.x} y2={d.h} stroke={KIN.bg} strokeWidth={sw * 2.2} opacity={0.9} />
          <line x1={d.x} y1={0} x2={d.x} y2={d.h} stroke={cor} strokeWidth={sw * 0.85} />
        </g>
      ))}
      <circle cx={cxArg} cy={0} r={argolaR} fill={KIN.bg} fillOpacity={0.92} stroke={cor} strokeWidth={sw} />
      <circle cx={cxArg} cy={0} r={argolaR * 0.42} fill="none" stroke={cor} strokeWidth={sw * 0.6} opacity={0.75} />
    </g>
  );
};

export const maquinaQueVoceAlugaSchema = z.object({
  durF: z.number().default(378),
  transparent: z.boolean().default(true),

  impactFrame: z.number().default(12),
  fadeInF: z.number().default(3),
  fadeOutF: z.number().default(8),

  zonaX: z.number().default(1450),
  zonaY: z.number().default(0),
  zonaW: z.number().default(450),
  zonaH: z.number().default(450),

  scrimMeiaL: z.number().default(152),
  scrimMeiaR: z.number().default(174),
  scrimMeiaY: z.number().default(48),
  scrimCyOff: z.number().default(24),
  scrimTopoAlto: z.number().default(124),
  scrimBaseFundo: z.number().default(446),
  scrimEsqLargo: z.number().default(1484),
  scrimFade: z.number().default(40),
  scrimOp: z.number().default(0.92),

  lajeCx: z.number().default(1660),
  lajeY: z.number().default(300),
  lajeW: z.number().default(260),
  corpoOp: z.number().default(0.92),

  pocoDy: z.number().default(14),
  pocoRx: z.number().default(0.68),
  pocoRy: z.number().default(33),

  flutuaAmp: z.number().default(6),
  flutuaHz: z.number().default(0.42),

  nasceEsc: z.number().default(0.25),
  nasceDx: z.number().default(-72),
  nasceDy: z.number().default(20),

  gradeF: z.number().default(58),
  gradeDurF: z.number().default(9),
  gradeMax: z.number().default(0.55),
  costuraF: z.number().default(67),
  costuraDurF: z.number().default(6),
  varreF: z.number().default(79),
  varreDurF: z.number().default(10),

  desdobraF: z.number().default(104),
  desdobraDurF: z.number().default(8),
  desdobraDx: z.number().default(-26),
  desdobraDy: z.number().default(-26),

  nuvemF: z.number().default(136),
  nuvemDurF: z.number().default(12),
  chaoX0: z.number().default(1500),
  chaoX1: z.number().default(1820),
  chaoY: z.number().default(356),
  sombraIni: z.number().default(0.5),
  pontosOp: z.number().default(0.18),
  pontosPasso: z.number().default(28),

  chaveF: z.number().default(216),
  chaveEntraF: z.number().default(12),
  chaveGiraF: z.number().default(10),
  chaveGiroDeg: z.number().default(90),
  chaveHaste: z.number().default(46),
  chaveArgolaR: z.number().default(13),

  camAF: z.number().default(234),
  camADurF: z.number().default(6),
  camAX: z.number().default(1565),
  camAW: z.number().default(62),
  camaH: z.number().default(150),
  celN: z.number().default(4),
  celW: z.number().default(14),
  celH: z.number().default(12),
  celGap: z.number().default(3),
  celY: z.number().default(270),
  celStaggerF: z.number().default(2),
  celAcendeF: z.number().default(4),

  camBF: z.number().default(265),
  camBDesceF: z.number().default(10),
  camBEncheF: z.number().default(14),
  camBX: z.number().default(1700),
  camBW: z.number().default(170),
  camBSobe: z.number().default(58),
  camBRicochete: z.number().default(5),

  camBTinta: z.number().default(0.5),

  rotuloA: z.string().default(""),
  rotuloAX: z.number().default(1570),
  rotuloB: z.string().default(""),
  rotuloBX: z.number().default(1700),
  rotuloY: z.number().default(128),
  rotuloPx: z.number().default(34),

  vizinhasF: z.number().default(321),
  vizinhasDurF: z.number().default(8),
  vizinhasApagaF: z.number().default(352),
  vizinhasApagaDurF: z.number().default(4),
  vizinhaY: z.number().default(410),
  vizinhaW: z.number().default(104),
  vizinhaX1: z.number().default(1520),
  vizinhaX2: z.number().default(1660),
  vizinhaX3: z.number().default(1800),

  picoF: z.number().default(367),
  moduloEntraF: z.number().default(8),
  moduloW: z.number().default(96),
  moduloH: z.number().default(54),
  moduloFx: z.number().default(0.5),
});
export type MaquinaQueVoceAlugaProps = z.infer<typeof maquinaQueVoceAlugaSchema>;
export const maquinaQueVoceAlugaDefaults: MaquinaQueVoceAlugaProps = maquinaQueVoceAlugaSchema.parse({});

export const MotionMaquinaQueVoceAluga: React.FC<MaquinaQueVoceAlugaProps> = ({
  durF, transparent, impactFrame, fadeInF, fadeOutF,
  zonaX, zonaY, zonaW, zonaH,
  scrimMeiaL, scrimMeiaR, scrimMeiaY, scrimCyOff, scrimTopoAlto, scrimBaseFundo, scrimEsqLargo, scrimFade, scrimOp,
  lajeCx, lajeY, lajeW, corpoOp, pocoDy, pocoRx, pocoRy, flutuaAmp, flutuaHz,
  nasceEsc, nasceDx, nasceDy,
  gradeF, gradeDurF, gradeMax, costuraF, costuraDurF, varreF, varreDurF,
  desdobraF, desdobraDurF, desdobraDx, desdobraDy,
  nuvemF, nuvemDurF, chaoX0, chaoX1, chaoY, sombraIni, pontosOp, pontosPasso,
  chaveF, chaveEntraF, chaveGiraF, chaveGiroDeg, chaveHaste, chaveArgolaR,
  camAF, camADurF, camAX, camAW, camaH, celN, celW, celH, celGap, celY, celStaggerF, celAcendeF,
  camBF, camBDesceF, camBEncheF, camBX, camBW, camBSobe, camBRicochete, camBTinta,
  rotuloA, rotuloAX, rotuloB, rotuloBX, rotuloY, rotuloPx,
  vizinhasF, vizinhasDurF, vizinhasApagaF, vizinhasApagaDurF, vizinhaY, vizinhaW, vizinhaX1, vizinhaX2, vizinhaX3,
  picoF, moduloEntraF, moduloW, moduloH, moduloFx,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrada = interpolate(frame, [0, fadeInF], [0.35, 1], clamp);
  const fade = interpolate(frame, [durF - fadeOutF, durF - 2], [1, 0], { ...clamp, easing: OUT });
  const vida = entrada * fade;

  const imp = useImpact(frame, fps, impactFrame, { shake: 3.0, flashDur: 8, pulse: 0.14 });
  const imp2 = useImpact(frame, fps, picoF, { shake: 3.0, flashDur: 7, pulse: 0.12 });
  const shakeX = imp.shakeX + imp2.shakeX;
  const shakeY = imp.shakeY + imp2.shakeY;

  const nasce = interpolate(frame, [0, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const esc = nasceEsc + (1 - nasceEsc) * nasce;
  const apx = nasceDx * (1 - nasce);
  const apy = nasceDy * (1 - nasce);

  const pLaje = interpolate(frame, [impactFrame - 6, impactFrame], [0, 1], clamp);

  const opSilhueta = interpolate(frame, [impactFrame - 6, impactFrame], [1, 0], clamp);

  const grade = interpolate(frame, [gradeF - gradeDurF, gradeF], [0, gradeMax], clamp);
  const costura = interpolate(frame, [costuraF - costuraDurF, costuraF], [0, 1], clamp);
  const varre = interpolate(frame, [varreF, varreF + varreDurF], [0, 1], clamp);

  const desdobra = interpolate(
    frame,
    [desdobraF, desdobraF + desdobraDurF, desdobraF + desdobraDurF * 2],
    [0, 1, 0],
    { ...clamp, easing: OUT },
  );

  const recolhe = interpolate(frame, [nuvemF, nuvemF + nuvemDurF], [0, 1], { ...clamp, easing: SUCK });
  const chaoP = (1 - recolhe) * nasce;
  const sombra = sombraIni * (1 - recolhe);
  const pontos = interpolate(frame, [nuvemF, nuvemF + nuvemDurF * 2], [0, 1], clamp);
  const deriva = (frame - nuvemF) * 0.16;

  const dy = flutuaAmp * Math.sin((frame / fps) * flutuaHz * Math.PI * 2) * nasce;

  const g = lajeGeo(lajeCx, lajeY, lajeW);
  const pinoX = g.xf1;
  const pinoY = g.yf;

  const chaveEntra = interpolate(frame, [chaveF - chaveEntraF, chaveF], [0, 1], { ...clamp, easing: SUCK });
  const chaveGiro = interpolate(frame, [chaveF, chaveF + chaveGiraF], [0, chaveGiroDeg], { ...clamp, easing: SNAP });
  const chaveDx = (1 - chaveEntra) * (chaveHaste + chaveArgolaR * 2 + 20);
  const chaveViva = frame >= chaveF - chaveEntraF;

  const acende = interpolate(frame, [chaveF + chaveGiraF, chaveF + chaveGiraF + 3, chaveF + chaveGiraF + 12], [0, 1, 0], clamp);

  const pCamA = interpolate(frame, [camAF, camAF + camADurF], [0, 1], { ...clamp, easing: OUT });
  const acesas = Array.from({ length: Math.round(celN) }, (_, i) =>
    interpolate(frame, [camAF + camADurF + i * celStaggerF, camAF + camADurF + i * celStaggerF + celAcendeF], [0, 1], clamp),
  ).reduce((a, b) => a + b, 0);

  const desceB = interpolate(frame, [camBF - camBDesceF, camBF], [0, 1], { ...clamp, easing: SUCK });
  const camBDy = -camBSobe * (1 - desceB);
  const enche = interpolate(frame, [camBF, camBF + camBEncheF], [0, camBTinta], { ...clamp, easing: SUCK });
  const ric = interpolate(
    frame,
    [camBF + camBEncheF, camBF + camBEncheF + 4, camBF + camBEncheF + 11],
    [0, camBRicochete, 0],
    { ...clamp, easing: SNAP },
  );

  const vizNasce = interpolate(frame, [vizinhasF, vizinhasF + vizinhasDurF], [0, 1], { ...clamp, easing: OUT });
  const vizApaga = interpolate(frame, [vizinhasApagaF, vizinhasApagaF + vizinhasApagaDurF], [1, 0], clamp);
  const viz = vizNasce * vizApaga;

  const modulo = interpolate(frame, [picoF - moduloEntraF, picoF], [0, 1], { ...clamp, easing: SUCK });
  const pouso = pousaNaLaje(g, moduloFx);

  const modY = pouso.y - 2, modX0 = pouso.x - moduloW / 2, modY0 = modY - moduloH;
  const modR = moduloH * LAJE.modulo.r;
  const modD = `M${modX0 + modR} ${modY0} H${modX0 + moduloW - modR} Q${modX0 + moduloW} ${modY0} ${modX0 + moduloW} ${modY0 + modR} V${modY - modR} Q${modX0 + moduloW} ${modY} ${modX0 + moduloW - modR} ${modY} H${modX0 + modR} Q${modX0} ${modY} ${modX0} ${modY - modR} V${modY0 + modR} Q${modX0} ${modY0} ${modX0 + modR} ${modY0} Z`;

  const escS = 0.38 + 0.62 * nasce;
  const sCx = lajeCx + apx;
  const sCy = lajeY + scrimCyOff + apy + dy;

  const alto = desceB;
  const baseL = sCx - scrimMeiaL * escS;
  const baseT = sCy - scrimMeiaY * escS;
  const baseB = sCy + scrimMeiaY * escS;
  const sL = baseL + (scrimEsqLargo - baseL) * viz;
  const sR = sCx + scrimMeiaR * escS;
  const sT = baseT + (scrimTopoAlto - baseT) * alto;
  const sB = baseB + (scrimBaseFundo - baseB) * viz;

  const fH = Math.min(scrimFade, (sR - sL) * 0.42);
  const fV = Math.min(scrimFade, (sB - sT) * 0.42);

  const fVb = Math.min(scrimFade - 16 * viz, (sB - sT) * 0.42);

  const rotuloEstilo: React.CSSProperties = {
    fontFamily: "Inter, system-ui, -apple-system, sans-serif",
    fontWeight: 800,
    fontSize: rotuloPx,
    letterSpacing: 0.5,
    paintOrder: "stroke",
  };

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox x={sL} y={sT} w={sR - sL} h={sB - sT}
                fadeL={fH} fadeR={fH} fadeT={fV} fadeB={fVb}
                op={scrimOp * vida} />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <clipPath id="mqva-casa">
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
          <clipPath id="mqva-vazio">
            <rect x={sL} y={sT} width={sR - sL} height={sB - sT} />
          </clipPath>
          <clipPath id="mqva-face">
            <path d={g.d} />
          </clipPath>
          <radialGradient id="mqva-poco">
            <stop offset="0" stopColor="#0B0D12" stopOpacity="0.92" />
            <stop offset="0.55" stopColor="#0B0D12" stopOpacity="0.78" />
            <stop offset="1" stopColor="#0B0D12" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="mqva-varre" x1="0" x2="1">
            <stop offset="0" stopColor="#FFF3D6" stopOpacity="0" />
            <stop offset="0.5" stopColor="#FFF3D6" stopOpacity="0.9" />
            <stop offset="1" stopColor="#FFF3D6" stopOpacity="0" />
          </linearGradient>
        </defs>

        <g clipPath="url(#mqva-casa)" opacity={vida}>
          <g transform={`translate(${shakeX} ${shakeY})`}>

            {pontos > 0.01 && (
              <g opacity={pontosOp * pontos} clipPath="url(#mqva-vazio)">
                {Array.from({ length: 15 }, (_, ix) =>
                  Array.from({ length: 9 }, (_, iy) => {
                    const px = 1466 + ((ix * pontosPasso + deriva) % (15 * pontosPasso));
                    const py = 152 + iy * pontosPasso + (ix % 2) * 6;
                    return <circle key={`${ix}-${iy}`} cx={px} cy={py} r={2} fill={KIN.cyan} />;
                  }),
                )}
              </g>
            )}

            {chaoP > 0.01 && (
              <g>
                <Chao x0={chaoX0} x1={chaoX1} y={chaoY} p={chaoP} cor={KIN.bg} sw={6} op={0.35} />
                <Chao x0={chaoX0} x1={chaoX1} y={chaoY} p={chaoP} cor={MORTO} sw={2} op={0.85} />
              </g>
            )}

            {viz > 0.01 && [vizinhaX1, vizinhaX2, vizinhaX3].map((vx, i) => {
              const gv = lajeGeo(vx, vizinhaY, vizinhaW);
              return (
                <g key={i} opacity={viz} transform={`translate(0 ${dy * 0.4 * (i % 2 ? -1 : 1)})`}>
                  <path d={gv.d} fill={KIN.bg} opacity={0.45 * viz} />
                  <Laje g={gv} p={Math.min(1, vizNasce * 1.2)} estado="fantasma" costura={0} sw={2.2} />
                </g>
              );
            })}

            <g transform={
              `translate(${apx} ${apy + dy}) ` +
              `translate(${g.centro.x} ${g.centro.y}) scale(${esc * (1 + imp.pulse + imp2.pulse)}) translate(${-g.centro.x} ${-g.centro.y})`
            }>
              {opSilhueta > 0.01 && (
                <g opacity={opSilhueta}>
                  <path d={g.d} fill={KIN.bg} opacity={0.7} />
                  <Laje g={g} p={1} estado="fantasma" costura={0} sw={2.4} />
                </g>
              )}

              {desdobra > 0.01 && (
                <g transform={`translate(${desdobraDx * desdobra} ${desdobraDy * desdobra})`} opacity={desdobra}>
                  <Laje g={g} p={1} estado="fantasma" costura={0} sw={2.4} />
                </g>
              )}

              {pLaje > 0.01 && (
                <g>
                  <ellipse cx={g.centro.x} cy={g.yf + pocoDy} rx={g.w * pocoRx} ry={pocoRy}
                           fill="url(#mqva-poco)" opacity={pLaje} />
                  <path d={g.d} fill={KIN.bg} opacity={corpoOp * pLaje} />
                  <Laje g={g} p={pLaje} estado="solida" costura={costura} corCostura={LAJE.corCostura}
                        grade={grade} sombra={sombra} yChao={chaoY} sw={LAJE.sw} />
                  {varre > 0.001 && varre < 1 && (
                    <g clipPath="url(#mqva-face)">
                      <rect x={g.x0 - 90 + (g.w + g.skew + 180) * varre} y={g.y - 8}
                            width={80} height={g.h + 16} fill="url(#mqva-varre)" opacity={0.75} />
                    </g>
                  )}
                  {acende > 0.01 && <path d={g.d} fill={KIN.gold} opacity={0.3 * acende} />}
                </g>
              )}

              {pCamA > 0.01 && (
                <g>
                  <rect x={camAX - camAW / 2} y={g.y - camaH} width={camAW} height={camaH}
                        fill={KIN.bg} opacity={0.9 * pCamA} />
                  <Camara x={camAX} y={g.y} w={camAW} h={camaH} p={pCamA} cor={KIN.cyan} sw={2} />
                  <Celulas x={camAX} y={celY} n={Math.round(celN)} acesas={acesas}
                           w={celW} h={celH} gap={celGap} cor={KIN.cyan} op={pCamA} />
                </g>
              )}

              {desceB > 0.01 && (
                <g transform={`translate(0 ${camBDy + ric})`}>
                  <rect x={camBX - camBW / 2} y={g.y - camaH} width={camBW} height={camaH}
                        fill={KIN.bg} opacity={0.9 * desceB} />
                  <Camara x={camBX} y={g.y} w={camBW} h={camaH} p={desceB} cor={KIN.cyan} sw={2}
                          tinta={{ cor: KIN.green, op: enche }} />
                </g>
              )}

              {modulo > 0.01 && (
                <g opacity={modulo} transform={`translate(0 ${-46 * (1 - modulo)})`}>
                  <Tr d={modD} cor={KIN.gold} sw={2.2} draw={modulo} fill={0.1} halo={3} />
                  {modulo > 0.5 && (
                    <Glifo nome={LAJE.modulo.glifo} cor={KIN.gold} tam={moduloH * 0.62}
                           x={pouso.x - moduloW * 0.06} y={modY - moduloH / 2} peso={1.6} />
                  )}
                </g>
              )}

              {chaveViva && (
                <g transform={`translate(${pinoX} ${pinoY}) rotate(${chaveGiro}) translate(${chaveDx} 0)`}>
                  <Chave haste={chaveHaste} argolaR={chaveArgolaR} cor={KIN.gold} sw={4} op={chaveEntra} />
                </g>
              )}
            </g>

            {pCamA > 0.5 && rotuloA !== "" && (
              <text x={rotuloAX} y={rotuloY + dy} textAnchor="middle" style={rotuloEstilo}
                    fill={KIN.paper} stroke={KIN.bg} strokeWidth={7}
                    opacity={interpolate(frame, [camAF, camAF + camADurF], [0, 1], clamp)}>
                {rotuloA}
              </text>
            )}
            {desceB > 0.5 && rotuloB !== "" && (
              <text x={rotuloBX} y={rotuloY + dy} textAnchor="middle" style={rotuloEstilo}
                    fill={KIN.paper} stroke={KIN.bg} strokeWidth={7}
                    opacity={interpolate(frame, [camBF - camBDesceF, camBF], [0, 1], clamp)}>
                {rotuloB}
              </text>
            )}
          </g>
        </g>
      </svg>

      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        pointerEvents: "none", mixBlendMode: "screen", opacity: imp.flash * vida,
        background: `radial-gradient(34% 22% at ${((lajeCx - zonaX) / zonaW) * 100}% ${((lajeY - zonaY) / zonaH) * 100}%, ${KIN.gold}, transparent 70%)`,
      }} />
      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        pointerEvents: "none", mixBlendMode: "screen", opacity: imp2.flash * vida,
        background: `radial-gradient(26% 18% at ${((pinoX - zonaX) / zonaW) * 100}% ${((pinoY + 20 - zonaY) / zonaH) * 100}%, ${KIN.gold}, transparent 72%)`,
      }} />

      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        overflow: "hidden", pointerEvents: "none", opacity: vida,
      }}>
        <div style={{ position: "absolute", left: lajeCx - zonaX, top: lajeY + 12 - zonaY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.gold, KIN.cyan]} count={8} spread={52} />
        </div>
        <div style={{ position: "absolute", left: pinoX - zonaX, top: pinoY + 14 - zonaY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={picoF} colors={[KIN.gold, KIN.green]} count={7} spread={40} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

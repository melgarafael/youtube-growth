import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK, Ricochet, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { LAJE, Laje, lajeGeo, pousaNaLaje } from "./lajeVps";
import { Glifo } from "./glifosV2";
import { Chave } from "./MotionMaquinaQueVoceAluga";

const Cubo: React.FC<{
  cx: number; base: number; w: number; h: number; dx: number; dy: number;
  topo?: number; cor?: string; sw?: number; op?: number; corpoOp?: number; glow?: string;
}> = ({ cx, base, w, h, dx, dy, topo = 0, cor = KIN.gold, sw = 2.6, op = 1, corpoOp = 0.9, glow }) => {
  if (h <= 0.5 || op <= 0.005) return null;
  const xE = cx - w / 2, xD = cx + w / 2, topoY = base - h;
  const silhueta =
    `M${xE} ${base} L${xD} ${base} L${xD} ${topoY} L${xD + dx} ${topoY + dy} ` +
    `L${xE + dx} ${topoY + dy} L${xE + dx} ${base + dy} Z`;
  const faceTopo = `M${xE} ${topoY} L${xD} ${topoY} L${xD + dx} ${topoY + dy} L${xE + dx} ${topoY + dy} Z`;
  return (
    <g opacity={op}>
      <path d={silhueta} fill={KIN.bg} opacity={corpoOp} />
      <path d={silhueta} fill={cor} fillOpacity={0.07} stroke="none" />
      <path d={faceTopo} fill={cor} fillOpacity={0.12 + 0.4 * topo} stroke={cor} strokeWidth={sw}
            strokeLinejoin="round" filter={topo > 0.4 ? glow : undefined} />
      <path d={silhueta} fill="none" stroke={cor} strokeWidth={sw} strokeLinejoin="round" />
      <line x1={xD} y1={base} x2={xD} y2={topoY} stroke={cor} strokeWidth={sw * 0.7} opacity={0.85} />
      <line x1={xE} y1={base} x2={xE} y2={topoY} stroke={cor} strokeWidth={sw * 0.7} opacity={0.85} />
      <line x1={xE + dx} y1={base + dy} x2={xE + dx} y2={topoY + dy} stroke={cor} strokeWidth={sw * 0.55} opacity={0.5} />
    </g>
  );
};

export const ordemPorTextoSchema = z.object({
  durF: z.number().default(111),
  transparent: z.boolean().default(true),

  impactFrame: z.number().default(12),
  fadeInF: z.number().default(4),
  fadeOutF: z.number().default(8),

  zonaX: z.number().default(1450),
  zonaY: z.number().default(0),
  zonaW: z.number().default(450),
  zonaH: z.number().default(450),

  scrimL: z.number().default(1516),
  scrimR: z.number().default(1852),
  scrimTopo: z.number().default(240),
  scrimTopoAlto: z.number().default(212),
  scrimBase: z.number().default(378),
  scrimFade: z.number().default(40),
  scrimOp: z.number().default(0.86),

  lajeCx: z.number().default(1660),
  lajeY: z.number().default(300),
  lajeW: z.number().default(260),
  corpoOp: z.number().default(0.92),
  pocoDy: z.number().default(14),
  pocoRx: z.number().default(0.68),
  pocoRy: z.number().default(33),

  grade: z.number().default(0.55),
  costura: z.number().default(1),

  flutuaAmp: z.number().default(6),
  flutuaHz: z.number().default(0.42),
  flutuaFase: z.number().default(3.98),

  retornoOp: z.number().default(0.7),
  retornoF: z.number().default(5),

  moduloW: z.number().default(96),
  moduloH: z.number().default(54),
  moduloFx: z.number().default(0.5),

  chaveOp: z.number().default(0.25),
  chaveHaste: z.number().default(46),
  chaveArgolaR: z.number().default(13),
  chaveGiroDeg: z.number().default(90),

  corComando: z.string().default("#3BD07A"),
  linhaX0: z.number().default(1450),
  linhaY: z.number().default(222),
  glifoAlt: z.number().default(6),
  glifoW1: z.number().default(9),
  glifoW2: z.number().default(14),
  glifoW3: z.number().default(19),
  linhaGap: z.number().default(6),
  nGlifos: z.number().default(8),
  nGlifos2: z.number().default(5),
  linhaSaiF: z.number().default(2),
  pulso2SaiF: z.number().default(33),
  pulso2EntraF: z.number().default(47),

  fenda1Fx: z.number().default(0.16),
  fenda2Fx: z.number().default(0.88),

  baseFy: z.number().default(0.62),
  fendaAbreF: z.number().default(3),

  cuboAF: z.number().default(31),
  cuboAW: z.number().default(46),
  cuboAH: z.number().default(74),
  cuboBF: z.number().default(52),
  cuboBW: z.number().default(64),
  cuboBH: z.number().default(46),
  cresceF: z.number().default(7),
  ricPx: z.number().default(4),
  profDx: z.number().default(-6.5),
  profDy: z.number().default(-10.4),

  picoF: z.number().default(91),
  pulsoJuntoPx: z.number().default(5),
  rastroF: z.number().default(3),
});
export type OrdemPorTextoProps = z.infer<typeof ordemPorTextoSchema>;
export const ordemPorTextoDefaults: OrdemPorTextoProps = ordemPorTextoSchema.parse({});

export const MotionOrdemPorTexto: React.FC<OrdemPorTextoProps> = ({
  durF, transparent, impactFrame, fadeInF, fadeOutF,
  zonaX, zonaY, zonaW, zonaH,
  scrimL, scrimR, scrimTopo, scrimTopoAlto, scrimBase, scrimFade, scrimOp,
  lajeCx, lajeY, lajeW, corpoOp, pocoDy, pocoRx, pocoRy, grade, costura,
  flutuaAmp, flutuaHz, flutuaFase, retornoOp, retornoF,
  moduloW, moduloH, moduloFx,
  chaveOp, chaveHaste, chaveArgolaR, chaveGiroDeg,
  corComando, linhaX0, linhaY, glifoAlt, glifoW1, glifoW2, glifoW3, linhaGap,
  nGlifos, nGlifos2, linhaSaiF, pulso2SaiF, pulso2EntraF,
  fenda1Fx, fenda2Fx, baseFy, fendaAbreF,
  cuboAF, cuboAW, cuboAH, cuboBF, cuboBW, cuboBH, cresceF, ricPx, profDx, profDy,
  picoF, pulsoJuntoPx, rastroF,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const retorno = interpolate(frame, [0, retornoF], [retornoOp, 1], clamp);
  const fade = interpolate(frame, [durF - fadeOutF, durF - 2], [1, 0], { ...clamp, easing: OUT });

  const entradaScrim = interpolate(frame, [0, fadeInF], [0.78, 1], clamp);

  const imp = useImpact(frame, fps, impactFrame, { shake: 2.6, flashDur: 8, pulse: 0.1 });
  const imp2 = useImpact(frame, fps, picoF, { shake: 3.0, flashDur: 7, pulse: 0.12 });
  const shakeX = imp.shakeX + imp2.shakeX;
  const shakeY = imp.shakeY + imp2.shakeY;

  const g = lajeGeo(lajeCx, lajeY, lajeW);
  const dy = flutuaAmp * Math.sin((frame / fps) * flutuaHz * Math.PI * 2 + flutuaFase);
  const yFace = g.y + g.h * baseFy;

  const faceE = g.x0 + g.skew * baseFy + 2;
  const faceD = g.x1 + g.skew * baseFy - 2;
  const fenda1X = g.x0 + (g.x1 - g.x0) * fenda1Fx;
  const fenda2X = g.x0 + (g.x1 - g.x0) * fenda2Fx;

  const larguras = [glifoW1, glifoW2, glifoW3];
  const percurso = (fendaX: number) => {
    const hLen = Math.max(1, fendaX - linhaX0);
    const vLen = Math.max(1, yFace + dy - linhaY);
    return { hLen, vLen, L: hLen + vLen, fendaX };
  };
  const pontoEm = (p: { hLen: number; vLen: number; fendaX: number }, s: number) =>
    s <= p.hLen
      ? { x: linhaX0 + s, y: linhaY, ang: 0 }
      : { x: p.fendaX, y: linhaY + (s - p.hLen), ang: 90 };

  const p1 = percurso(fenda1X);
  const p2 = percurso(fenda2X);

  const avanco1 = interpolate(frame, [linhaSaiF, impactFrame], [0, p1.L], { ...clamp, easing: SUCK });
  const rabo1 = interpolate(frame, [impactFrame, impactFrame + 8], [0, 200], clamp);
  const avanco2 = interpolate(frame, [pulso2SaiF, pulso2EntraF], [0, p2.L], { ...clamp, easing: SUCK });
  const rabo2 = interpolate(frame, [pulso2EntraF, pulso2EntraF + 8], [0, 160], clamp);

  const trilha = (p: { hLen: number; vLen: number; L: number; fendaX: number }, n: number, avanco: number, rabo: number) => {
    const out: { x: number; y: number; ang: number; w: number; op: number }[] = [];
    let atras = 0;
    for (let i = 0; i < Math.max(0, Math.round(n)); i++) {
      const w = larguras[i % 3] ?? 12;
      const s = avanco + rabo - atras - w / 2;
      atras += w + linhaGap;
      if (s < -w || s > p.L + w) continue;
      const pt = pontoEm(p, Math.max(0, Math.min(p.L, s)));
      const op = Math.max(0, Math.min(1, Math.min(s / 7, (p.L - s) / 7)));
      if (op <= 0.02) continue;
      out.push({ x: pt.x, y: pt.y, ang: pt.ang, w, op });
    }
    return out;
  };
  const glifos1 = frame >= linhaSaiF ? trilha(p1, nGlifos, avanco1, rabo1) : [];
  const glifos2 = frame >= pulso2SaiF ? trilha(p2, nGlifos2, avanco2, rabo2) : [];

  const fenda1 = interpolate(frame, [impactFrame - fendaAbreF - 3, impactFrame - fendaAbreF], [0, 1], clamp);
  const fenda2 = interpolate(frame, [pulso2EntraF - fendaAbreF - 3, pulso2EntraF - fendaAbreF], [0, 1], clamp);
  const pisca = interpolate(frame, [picoF - 2, picoF, picoF + 5], [0, 1, 0], clamp);

  const cresce = (F: number) => interpolate(frame, [F, F + cresceF], [0, 1], { ...clamp, easing: OUT });
  const ric = (F: number) =>
    interpolate(frame, [F + cresceF, F + cresceF + 3, F + cresceF + 7, F + cresceF + 12],
                [0, ricPx, -ricPx * 0.35, 0], { ...clamp, easing: SNAP });
  const topoAcende = (F: number) => interpolate(frame, [F + cresceF - 2, F + cresceF + 3], [0, 1], clamp);

  const junto = interpolate(frame, [picoF - 2, picoF, picoF + 4, picoF + 10],
                            [0, pulsoJuntoPx, -pulsoJuntoPx * 0.3, 0], { ...clamp, easing: SNAP });
  const cA = cresce(cuboAF), cB = cresce(cuboBF);
  const hA = cuboAH * cA + (ric(cuboAF) + junto) * cA;
  const hB = cuboBH * cB + (ric(cuboBF) + junto) * cB;

  const rastro = interpolate(frame, [picoF, picoF + 1, picoF + rastroF], [0, 1, 0], clamp);
  const rastroD =
    `M${linhaX0} ${linhaY} H${Math.max(p1.fendaX, p2.fendaX)} ` +
    `M${p1.fendaX} ${linhaY} V${linhaY + p1.vLen} ` +
    `M${p2.fendaX} ${linhaY} V${linhaY + p2.vLen}`;

  const pouso = pousaNaLaje(g, moduloFx);
  const modY = pouso.y - 2, modX0 = pouso.x - moduloW / 2, modY0 = modY - moduloH;
  const modR = moduloH * LAJE.modulo.r;
  const modD =
    `M${modX0 + modR} ${modY0} H${modX0 + moduloW - modR} Q${modX0 + moduloW} ${modY0} ${modX0 + moduloW} ${modY0 + modR} ` +
    `V${modY - modR} Q${modX0 + moduloW} ${modY} ${modX0 + moduloW - modR} ${modY} H${modX0 + modR} ` +
    `Q${modX0} ${modY} ${modX0} ${modY - modR} V${modY0 + modR} Q${modX0} ${modY0} ${modX0 + modR} ${modY0} Z`;

  const sT = scrimTopo + (scrimTopoAlto - scrimTopo) * cA;
  const sL = scrimL, sR = scrimR, sB = scrimBase;
  const fH = Math.min(scrimFade, (sR - sL) * 0.42);
  const fV = Math.min(scrimFade, (sB - sT) * 0.42);

  const pino = { x: g.xf1, y: g.yf };

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox x={sL} y={sT + dy} w={sR - sL} h={sB - sT}
                fadeL={fH} fadeR={fH} fadeT={fV} fadeB={fV}
                op={scrimOp * entradaScrim * fade} />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <clipPath id="opt-casa">
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
          <radialGradient id="opt-poco">
            <stop offset="0" stopColor="#0B0D12" stopOpacity="0.92" />
            <stop offset="0.55" stopColor="#0B0D12" stopOpacity="0.78" />
            <stop offset="1" stopColor="#0B0D12" stopOpacity="0" />
          </radialGradient>
          <filter id="opt-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <linearGradient id="opt-rastro-grad" gradientUnits="userSpaceOnUse"
                          x1={linhaX0} y1={0} x2={linhaX0 + 44} y2={0}>
            <stop offset="0" stopColor="#000" />
            <stop offset="1" stopColor="#fff" />
          </linearGradient>
          <mask id="opt-rastro-borda" maskUnits="userSpaceOnUse"
                x={zonaX - 40} y={zonaY} width={zonaW + 40} height={zonaH}>
            <rect x={zonaX - 40} y={zonaY} width={zonaW + 40} height={zonaH} fill="url(#opt-rastro-grad)" />
          </mask>
        </defs>

        <g clipPath="url(#opt-casa)" opacity={fade}>
          <g transform={`translate(${shakeX} ${shakeY})`}>

            {rastro > 0.01 && (
              <g opacity={rastro} mask="url(#opt-rastro-borda)">
                <path d={rastroD} fill="none" stroke={KIN.bg} strokeWidth={glifoAlt + 3}
                      strokeOpacity={0.45} strokeDasharray="13 4" strokeDashoffset={1.5}
                      strokeLinecap="butt" strokeLinejoin="round" />
                <path d={rastroD} fill="none" stroke={corComando} strokeWidth={2.4} strokeDasharray="10 7"
                      strokeLinecap="round" strokeLinejoin="round" filter="url(#opt-glow)" />
              </g>
            )}

            <g transform={
              `translate(0 ${dy}) translate(${g.centro.x} ${g.centro.y}) ` +
              `scale(${1 + imp.pulse * 0.5 + imp2.pulse}) translate(${-g.centro.x} ${-g.centro.y})`
            } opacity={retorno}>
              <ellipse cx={g.centro.x} cy={g.yf + pocoDy} rx={g.w * pocoRx} ry={pocoRy}
                       fill="url(#opt-poco)" />
              <path d={g.d} fill={KIN.bg} opacity={corpoOp} />
              <Laje g={g} p={1} estado="solida" costura={costura} corCostura={LAJE.corCostura}
                    grade={grade} sw={LAJE.sw} />

              <g>
                <path d={modD} fill={KIN.bg} opacity={0.9} />
                <path d={modD} fill={KIN.gold} fillOpacity={0.1} stroke={KIN.gold} strokeWidth={2.2}
                      strokeLinejoin="round" />
                <Glifo nome={LAJE.modulo.glifo} cor={KIN.gold} tam={moduloH * 0.62}
                       x={pouso.x - moduloW * 0.06} y={modY - moduloH / 2} peso={1.6} />
              </g>

              <Cubo cx={fenda1X} base={yFace} w={cuboAW} h={hA} dx={profDx} dy={profDy}
                    topo={topoAcende(cuboAF)} corpoOp={1} glow="url(#opt-glow)" />
              <Cubo cx={fenda2X} base={yFace} w={cuboBW} h={hB} dx={profDx} dy={profDy}
                    topo={topoAcende(cuboBF)} corpoOp={1} glow="url(#opt-glow)" />

              {[{ x: fenda1X, w: cuboAW, a: fenda1 }, { x: fenda2X, w: cuboBW, a: fenda2 }].map((f, i) => {
                if (f.a <= 0.01) return null;
                const meia = f.w * 0.5 + 14;
                const xE = Math.max(faceE, f.x - meia), xD = Math.min(faceD, f.x + meia);
                return (
                  <g key={i} opacity={f.a}>
                    <line x1={xE} y1={yFace} x2={xD} y2={yFace}
                          stroke={KIN.gold} strokeWidth={2.6 + 2.4 * pisca} strokeLinecap="round"
                          opacity={0.55 + 0.45 * pisca}
                          filter={pisca > 0.3 ? "url(#opt-glow)" : undefined} />
                  </g>
                );
              })}

              <g transform={`translate(${pino.x} ${pino.y}) rotate(${chaveGiroDeg})`}>
                <Chave haste={chaveHaste} argolaR={chaveArgolaR} cor={KIN.gold} sw={4} op={chaveOp} />
              </g>
            </g>

            {[glifos1, glifos2].map((lista, k) => (
              <g key={k}>
                {lista.map((gl, i) => (
                  <g key={i} transform={`translate(${gl.x} ${gl.y}) rotate(${gl.ang})`} opacity={gl.op}>
                    <rect x={-gl.w / 2 - 4} y={-glifoAlt / 2 - 4} width={gl.w + 8} height={glifoAlt + 8}
                          rx={(glifoAlt + 8) / 2} fill={KIN.bg} opacity={0.88} />
                    <rect x={-gl.w / 2} y={-glifoAlt / 2} width={gl.w} height={glifoAlt}
                          rx={glifoAlt / 2} fill={corComando} />
                  </g>
                ))}
              </g>
            ))}
          </g>
        </g>
      </svg>

      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        pointerEvents: "none", mixBlendMode: "screen", opacity: imp.flash * fade,
        background: `radial-gradient(24% 16% at ${((fenda1X - zonaX) / zonaW) * 100}% ${((yFace - zonaY) / zonaH) * 100}%, ${KIN.green}, transparent 72%)`,
      }} />
      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        pointerEvents: "none", mixBlendMode: "screen", opacity: imp2.flash * fade,
        background: `radial-gradient(32% 20% at ${((lajeCx - zonaX) / zonaW) * 100}% ${((yFace - 30 - zonaY) / zonaH) * 100}%, ${KIN.gold}, transparent 72%)`,
      }} />

      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        overflow: "hidden", pointerEvents: "none", opacity: fade,
      }}>
        <div style={{ position: "absolute", left: fenda1X - zonaX, top: yFace - zonaY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.green, KIN.gold]} count={7} spread={34} />
        </div>
        <div style={{ position: "absolute", left: lajeCx - zonaX, top: yFace - 24 - zonaY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={picoF} colors={[KIN.gold, KIN.green]} count={8} spread={44} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

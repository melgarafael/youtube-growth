import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Caminho, caminhoPts, pontoNoCaminho } from "./esteiraInstalador";
import { Glifo } from "./glifosV2";
import { ScrimBox } from "./scrimBox";

export const pedagioDoCaminhoFacilSchema = z.object({
  durF: z.number().default(282),
  transparent: z.boolean().default(true),

  impactFrame: z.number().default(12),
  fadeInF: z.number().default(3),
  fadeOutF: z.number().default(14),

  zonaX: z.number().default(1560),
  zonaY: z.number().default(30),
  zonaW: z.number().default(340),
  zonaH: z.number().default(250),

  scrimX: z.number().default(1560),
  scrimY: z.number().default(40),
  scrimW: z.number().default(336),
  scrimH: z.number().default(226),
  scrimOp: z.number().default(0.9),
  feather: z.number().default(60),

  ox: z.number().default(1562),
  oy: z.number().default(170),
  stemPx: z.number().default(66),
  spanPx: z.number().default(275),
  ramoPx: z.number().default(64),

  troncoW: z.number().default(34),
  viaLargaW: z.number().default(44),
  viaEstreitaW: z.number().default(26),
  leitoOp: z.number().default(0.92),
  denteEsp: z.number().default(16),
  denteH: z.number().default(9),

  seloR: z.number().default(20),
  seloDX: z.number().default(44),
  seloDY: z.number().default(38),
  selo1F: z.number().default(12),
  selo2F: z.number().default(25),
  selo3F: z.number().default(40),
  cancelaW: z.number().default(16),
  cancelaH: z.number().default(52),

  pulsoR: z.number().default(9),
  escolheF: z.number().default(58),
  chegaF: z.number().default(96),
  filaF: z.number().default(104),
  filaStaggerF: z.number().default(4),
  filaViagemF: z.number().default(38),
  filaEspacoPx: z.number().default(30),

  picoF: z.number().default(170),
  soldaF: z.number().default(3),
  voltaF: z.number().default(26),

  acendeF: z.number().default(229),
  acendeDurF: z.number().default(10),
  desceF: z.number().default(232),
  desceDurF: z.number().default(27),

  bocaF: z.number().default(254),
  bocaEscala: z.number().default(2.4),
  entramStaggerF: z.number().default(2),
  entramViagemF: z.number().default(18),

  corTronco: z.string().default(KIN.gold),
  corLarga: z.string().default(KIN.cyan),
  corEstreita: z.string().default(KIN.gold),
  corCancela: z.string().default(KIN.red),
});
export type PedagioDoCaminhoFacilProps = z.infer<typeof pedagioDoCaminhoFacilSchema>;
export const pedagioDoCaminhoFacilDefaults: PedagioDoCaminhoFacilProps =
  pedagioDoCaminhoFacilSchema.parse({});

type P2 = [number, number];
const acumular = (pts: P2[]): number[] => {
  const a: number[] = [0];
  for (let i = 1; i < pts.length; i++) {
    a.push(a[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  return a;
};
const dDe = (pts: P2[]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");

const paralela = (pts: P2[], d: number): P2[] => {
  const nrm = (a: P2, b: P2): P2 => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  return pts.map((p, i) => {
    const n1 = i === 0 ? nrm(pts[0], pts[1]) : nrm(pts[i - 1], pts[i]);
    const n2 = i === pts.length - 1 ? n1 : nrm(pts[i], pts[i + 1]);
    const sx = n1[0] + n2[0];
    const sy = n1[1] + n2[1];
    const l = Math.hypot(sx, sy) || 1;
    const mx = sx / l;
    const my = sy / l;
    const cos = Math.max(0.4, mx * n1[0] + my * n1[1]);
    return [p[0] + (mx * d) / cos, p[1] + (my * d) / cos] as P2;
  });
};

const Traco: React.FC<{
  d: string; cor: string; sw: number; op?: number; draw: number; filtro?: string;
}> = ({ d, cor, sw, op = 1, draw, filtro }) =>
  draw <= 0.002 || op <= 0.004 ? null : (
    <path d={d} fill="none" stroke={cor} strokeWidth={sw} strokeOpacity={op}
          strokeLinecap="round" strokeLinejoin="round" pathLength={1000}
          strokeDasharray={draw < 0.999 ? 1000 : undefined}
          strokeDashoffset={draw < 0.999 ? 1000 * (1 - draw) : undefined}
          filter={filtro} />
  );

export const MotionPedagioDoCaminhoFacil: React.FC<PedagioDoCaminhoFacilProps> = ({
  durF, transparent, impactFrame, fadeInF, fadeOutF,
  zonaX, zonaY, zonaW, zonaH,
  scrimX, scrimY, scrimW, scrimH, scrimOp, feather,
  ox, oy, stemPx, spanPx, ramoPx,
  troncoW, viaLargaW, viaEstreitaW, leitoOp, denteEsp, denteH,
  seloR, seloDX, seloDY, selo1F, selo2F, selo3F, cancelaW, cancelaH,
  pulsoR, escolheF, chegaF, filaF, filaStaggerF, filaViagemF, filaEspacoPx,
  picoF, soldaF, voltaF,
  acendeF, acendeDurF, desceF, desceDurF,
  bocaF, bocaEscala, entramStaggerF, entramViagemF,
  corTronco, corLarga, corEstreita, corCancela,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrada = interpolate(frame, [0, fadeInF], [0, 1], clamp);
  const fadeGeral = interpolate(frame, [durF - fadeOutF, durF - 6], [1, 0], { ...clamp, easing: OUT });
  const fadeCancela = interpolate(frame, [durF - fadeOutF + 5, durF - 3], [1, 0], { ...clamp, easing: OUT });
  const vida = entrada * fadeGeral;

  const sx = spanPx / 209;
  const sy = ramoPx / 110;
  const deitar = ([x, y]: P2): P2 => [ox + stemPx + (y - 66) * sx, oy + (x - 200) * sy];

  const ptsA: P2[] = [[ox, oy], ...caminhoPts("A").map(deitar).slice(0, 3)];
  const ptsB: P2[] = [[ox, oy], ...caminhoPts("B").map(deitar).slice(0, 3)];
  const ramoA = ptsA.slice(1);
  const ramoB = ptsB.slice(1);
  const tronco: P2[] = [ptsA[0], ptsA[1]];
  const accA = acumular(ptsA);
  const total = accA[accA.length - 1];
  const dFork = stemPx;
  const dPlato0 = accA[2];
  const dPlato1 = accA[3];
  const dBar = (dPlato0 + dPlato1) / 2;
  const xBar = (ptsA[2][0] + ptsA[3][0]) / 2;
  const yVia = ptsA[2][1];
  const ySelo = yVia - seloDY;

  const selosF = [selo1F, selo2F, selo3F];
  const selo = (i: number) => {
    const f0 = selosF[i];
    const p = interpolate(frame, [f0 - 9, f0], [0, 1], { ...clamp, easing: SUCK });
    const over = spring({ frame: frame - f0, fps, config: { damping: 9, mass: 0.5, stiffness: 210 } });
    const esc = frame < f0 ? 0.62 + 0.38 * p : interpolate(over, [0, 0.4, 1], [1.25, 1.06, 1], clamp);
    const y = interpolate(p, [0, 1], [ySelo - 66, ySelo], clamp);
    const op = interpolate(frame, [f0 - 9, f0 - 5], [0, 1], clamp);
    return { x: xBar + (i - 1) * seloDX, y, esc, op, blur: (1 - p) * 7 };
  };

  const solda = interpolate(frame, [picoF - soldaF, picoF], [0, 1], { ...clamp, easing: SUCK });
  const imp = useImpact(frame, fps, picoF, { shake: 3.0, flashDur: 6, pulse: 0.08 });
  const impSelo = useImpact(frame, fps, impactFrame, { shake: 2.0, flashDur: 4, pulse: 0.05 });

  const impBoca = useImpact(frame, fps, bocaF, { shake: 1.4, flashDur: 4, pulse: 0.05 });
  const shakeX = imp.shakeX + impSelo.shakeX + impBoca.shakeX;
  const shakeY = imp.shakeY + impSelo.shakeY + impBoca.shakeY;

  const quente = interpolate(frame, [escolheF, escolheF + 8], [0.72, 1], clamp);
  const opA = frame < picoF ? quente : interpolate(frame, [picoF, picoF + 12], [1, 0.25], clamp);
  const engrossa = interpolate(frame, [escolheF, escolheF + 8], [0, 2], clamp) * (frame < picoF ? 1 : 0);

  const acende = interpolate(frame, [acendeF, acendeF + acendeDurF], [0, 1], { ...clamp, easing: OUT });
  const alinha = interpolate(frame, [acendeF, acendeF + 12], [1, 0], { ...clamp, easing: OUT });
  const opB = interpolate(acende, [0, 1], [0.42, 1], clamp);

  const boca = interpolate(frame, [bocaF - 1, bocaF + 3], [1, bocaEscala], { ...clamp, easing: SNAP });

  const slot = (i: number) => dBar - filaEspacoPx * i;
  const posPulso = (i: number) => {
    const partida = i === 0 ? 2 : filaF + filaStaggerF * (i - 1);
    const chegada = i === 0 ? chegaF : partida + filaViagemF;
    const desce0 = i === 0 ? desceF : bocaF + entramStaggerF * (i - 1);
    const desceDur = i === 0 ? desceDurF : entramViagemF;
    const desceAte = i === 0 ? total : dFork + (total - dFork) * 0.96;

    if (frame < partida - 1) return { d: 0, lado: "A" as const, op: 0, blur: 0, lat: 0 };

    if (frame >= picoF) {
      const volta = interpolate(frame, [picoF, picoF + voltaF + i * 2], [1, 0], { ...clamp, easing: OUT });

      const passo = Math.max(6, Math.min(filaEspacoPx * 0.86, (dFork - 10) / 4));
      const espera = dFork - passo * i;
      const dVolta = espera + (slot(i) + 8 - espera) * volta;
      if (frame < desce0) {
        const bob = Math.sin((frame - picoF) * 0.28 + i) * 2.4 * (1 - volta);
        return {
          d: dVolta + bob, lado: "A" as const, op: 1,
          blur: 6 * Math.sin(Math.PI * (1 - volta)), lat: 0,
        };
      }
      const pd = interpolate(frame, [desce0, desce0 + desceDur], [0, 1], { ...clamp, easing: OUT });
      const d = dFork + (desceAte - dFork) * pd;

      const lat = i === 0 ? Math.sin((frame - desce0) * 1.15) * 3.2 * (pd > 0.02 && pd < 0.99 ? 1 : 0) : 0;
      const v = ((desceAte - dFork) / desceDur) * (pd > 0 && pd < 1 ? 1 : 0);
      const saiu = interpolate(d / total, [0.9, 0.995], [1, 0], clamp);
      return { d, lado: "B" as const, op: saiu, blur: Math.min(7, v * 0.13), lat };
    }

    if (i === 0 && frame < escolheF) {
      const p = interpolate(frame, [partida, partida + 14], [0, 1], { ...clamp, easing: SUCK });
      const bob = frame > partida + 14 ? Math.sin((frame - partida - 14) * 0.34) * 3 : 0;
      return { d: dFork * p + bob, lado: "A" as const, op: 1, blur: p < 1 ? 6 * (1 - Math.abs(p - 0.5) * 2) : 0, lat: 0 };
    }

    const p = interpolate(frame, [i === 0 ? escolheF : partida, chegada], [0, 1], { ...clamp, easing: OUT });
    const de = i === 0 ? dFork : 0;
    const nudge = p >= 1 ? Math.sin(frame * 0.19 + i * 1.7) * 2.6 : 0;
    const lunge = interpolate(frame, [picoF - 6, picoF], [0, 8], clamp);
    const v = ((slot(i) - de) / Math.max(1, chegada - (i === 0 ? escolheF : partida))) * (p < 1 ? 1 : 0);
    return {
      d: de + (slot(i) - de) * p + nudge + lunge,
      lado: "A" as const,
      op: interpolate(frame, [partida - 1, partida + 2], [0, 1], clamp),
      blur: Math.min(5.5, v * 1.15),
      lat: 0,
    };
  };

  const dentes: { x: number; y: number; ang: number; k: number; f: number }[] = [];
  for (let d = dFork + denteEsp * 0.6; d < total - 5; d += denteEsp) {
    const pt = pontoNoCaminho("B", d / total, ptsB);
    dentes.push({ x: pt.x, y: pt.y, ang: pt.ang, k: dentes.length, f: (d - dFork) / (total - dFork) });
  }

  const bordaLargaCima = paralela(ramoA, -viaLargaW / 2);
  const bordaLargaBaixo = paralela(ramoA, viaLargaW / 2);
  const bordaEstreitaCima = paralela(ramoB, -viaEstreitaW / 2);
  const bordaEstreitaBaixo = paralela(ramoB, viaEstreitaW / 2);
  const xFim = ptsA[3][0];

  const bocaU = (() => {
    const a = ptsB[1];
    const b = ptsB[2];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const ux = (b[0] - a[0]) / l;
    const uy = (b[1] - a[1]) / l;
    const nx = -uy;
    const ny = ux;
    const hw = viaEstreitaW / 2;
    const p = (s: number, t: number): P2 => [a[0] + ux * t + nx * s, a[1] + uy * t + ny * s];

    const a1 = p(-hw, -3);
    const a2 = p(-hw, 40);
    const b1 = p(hw * boca, -3);
    const b2 = p(hw, 40);
    return {
      cunha: `M${a1[0]} ${a1[1]} L${b1[0]} ${b1[1]} L${b2[0]} ${b2[1]} L${a2[0]} ${a2[1]} Z`,
      aba: `M${b1[0]} ${b1[1]} L${b2[0]} ${b2[1]}`,
    };
  })();

  const G = "pcf-glow";
  const clipZona = "pcf-zona";
  const clipAcende = "pcf-acende";

  const revelaTronco = interpolate(frame, [0, 9], [0, 1], { ...clamp, easing: OUT });
  const revelaVias = interpolate(frame, [7, 24], [0, 1], { ...clamp, easing: OUT });

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={scrimX} y={scrimY} w={scrimW} h={scrimH}
        fadeL={feather} fadeR={feather} fadeT={feather} fadeB={feather}
        op={scrimOp * entrada * fadeGeral * interpolate(revelaVias, [0, 1], [0.18, 1], clamp)}
      />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
           style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <GlowDefs id={G} std={3.2} />
          <clipPath id={clipZona}>
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
          <clipPath id={clipAcende}>
            <rect x={xFim - (xFim - ox - stemPx) * acende} y={zonaY}
                  width={(xFim - ox - stemPx) * acende + 8} height={zonaH} />
          </clipPath>
          <filter id="pcf-suave" x="-60%" y="-140%" width="220%" height="380%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>

        <g clipPath={`url(#${clipZona})`}>
          <g transform={`translate(${shakeX} ${shakeY})`} opacity={vida}>

            <g>
              <Traco d={dDe(ramoA)} cor={KIN.bg} sw={viaLargaW + 14} op={0.26}
                     draw={revelaVias} filtro="url(#pcf-suave)" />
              <Traco d={dDe(ramoB)} cor={KIN.bg} sw={viaEstreitaW + 14} op={0.26}
                     draw={revelaVias} filtro="url(#pcf-suave)" />

              <Traco d={dDe(ramoA)} cor={KIN.bg} sw={viaLargaW + engrossa} op={leitoOp} draw={revelaVias} />
              <Traco d={dDe(ramoA)} cor={corLarga} sw={viaLargaW + engrossa - 6} op={0.16 * opA} draw={revelaVias} />
              <Traco d={dDe(bordaLargaCima)} cor={corLarga} sw={3} op={0.85 * opA} draw={revelaVias} />
              <Traco d={dDe(bordaLargaBaixo)} cor={corLarga} sw={3} op={0.85 * opA} draw={revelaVias} />
              <Caminho lado="A" pts={ramoA} p={revelaVias} cor={corLarga} sw={5} op={opA} glow={`url(#${G})`} />

              <Traco d={dDe(ramoB)} cor={KIN.bg} sw={viaEstreitaW} op={leitoOp} draw={revelaVias} />
              <Traco d={dDe(bordaEstreitaCima)} cor={corEstreita} sw={2.5} op={0.75 * opB} draw={revelaVias} />
              <Traco d={dDe(bordaEstreitaBaixo)} cor={corEstreita} sw={2.5} op={0.75 * opB} draw={revelaVias} />
              <g>
                {dentes.map((t) => {
                  if (t.f > revelaVias) return null;
                  const j = (((t.k * 97) % 23) / 23 - 0.5) * 44 * alinha;
                  return (
                    <line key={t.k}
                          x1={t.x} y1={t.y + viaEstreitaW / 2 - 2}
                          x2={t.x} y2={t.y + viaEstreitaW / 2 - 2 + denteH}
                          stroke={corEstreita} strokeWidth={3} strokeLinecap="round"
                          strokeOpacity={0.85 * opB}
                          transform={`rotate(${t.ang + j} ${t.x} ${t.y})`} />
                  );
                })}
              </g>
              <Caminho lado="B" pts={ramoB} p={revelaVias} cor={corEstreita} sw={4} op={opB * 0.9} />
              {acende > 0.01 && (
                <g clipPath={`url(#${clipAcende})`}>
                  <path d={dDe(ramoB)} fill="none" stroke={corEstreita} strokeWidth={6}
                        strokeOpacity={0.95} strokeLinecap="round" strokeLinejoin="round"
                        filter={`url(#${G})`} />
                </g>
              )}

              <g opacity={interpolate(frame, [bocaF - 8, bocaF - 2], [0, 1], clamp)}>
                <path d={bocaU.cunha} fill={KIN.bg} fillOpacity={leitoOp} stroke="none" />
                <path d={bocaU.aba} fill="none" stroke={corEstreita} strokeWidth={4}
                      strokeLinecap="round" filter={`url(#${G})`} />
              </g>
            </g>

            <g>
              <Traco d={dDe(tronco)} cor={KIN.bg} sw={troncoW + 14} op={0.26}
                     draw={revelaTronco} filtro="url(#pcf-suave)" />
              <Traco d={dDe(tronco)} cor={KIN.bg} sw={troncoW} op={leitoOp} draw={revelaTronco} />
              <Traco d={dDe(paralela(tronco, -troncoW / 2))} cor={corTronco} sw={2.5} op={0.8} draw={revelaTronco} />
              <Traco d={dDe(paralela(tronco, troncoW / 2))} cor={corTronco} sw={2.5} op={0.8} draw={revelaTronco} />
              <Traco d={dDe(tronco)} cor={corTronco} sw={6} draw={revelaTronco} filtro={`url(#${G})`} />
            </g>

            {[0, 1, 2, 3, 4].map((i) => {
              const s = posPulso(i);
              if (s.op <= 0.01) return null;
              const pts = s.lado === "A" ? ptsA : ptsB;
              const pt = pontoNoCaminho(s.lado, Math.max(0, Math.min(1, s.d / total)), pts);
              const rad = (pt.ang * Math.PI) / 180;
              const nx = -Math.sin(rad) * s.lat;
              const ny = Math.cos(rad) * s.lat;
              const cor = s.lado === "A" ? corLarga : corEstreita;
              const cauda = Math.min(30, 8 + s.blur * 3);
              return (
                <g key={i} opacity={s.op}
                   style={{ filter: s.blur > 0.4 ? `blur(${s.blur}px)` : undefined }}>
                  <circle cx={pt.x + nx} cy={pt.y + ny} r={pulsoR + 6} fill={KIN.bg} opacity={0.8} />
                  <line x1={pt.x + nx - Math.cos(rad) * cauda} y1={pt.y + ny - Math.sin(rad) * cauda}
                        x2={pt.x + nx} y2={pt.y + ny}
                        stroke={cor} strokeWidth={pulsoR * 0.9} strokeOpacity={0.45}
                        strokeLinecap="round" />
                  <circle cx={pt.x + nx} cy={pt.y + ny} r={pulsoR} fill={cor} filter={`url(#${G})`} />
                </g>
              );
            })}

            {[0, 1, 2].map((i) => {
              const s = selo(i);
              if (s.op <= 0.01 || solda >= 1) return null;
              const x = s.x + (xBar - s.x) * solda;
              const y = s.y + (yVia - s.y) * solda;
              const esc = s.esc * (1 - solda * 0.45);
              const cor = solda > 0.3 ? corCancela : corEstreita;
              return (
                <g key={i} opacity={s.op * (1 - solda * 0.5)}
                   style={{ filter: s.blur > 0.4 ? `blur(${s.blur}px)` : undefined }}>
                  <g transform={`translate(${x} ${y}) scale(${esc})`}>
                    <circle r={seloR} fill={KIN.bg} opacity={0.92} />
                    <circle r={seloR} fill="none" stroke={cor} strokeWidth={3} filter={`url(#${G})`} />
                    <Glifo nome="cadeado" cor={cor} tam={24} peso={2.8} />
                  </g>
                </g>
              );
            })}

          </g>

          {solda > 0.25 && (
            <g transform={`translate(${shakeX} ${shakeY})`}
               opacity={interpolate(solda, [0.25, 1], [0, 1], clamp) * entrada * fadeCancela}>
              <rect x={xBar - cancelaW / 2 - 5} y={yVia - cancelaH / 2 - 5}
                    width={cancelaW + 10} height={cancelaH + 10} rx={8}
                    fill={KIN.bg} opacity={0.9} />
              <rect x={xBar - cancelaW / 2} y={yVia - cancelaH / 2}
                    width={cancelaW} height={cancelaH} rx={4}
                    fill={corCancela} filter={`url(#${G})`} />
              <rect x={xBar - cancelaW / 2 + 4} y={yVia - cancelaH / 2 + 6}
                    width={cancelaW - 8} height={cancelaH - 12} rx={2}
                    fill={KIN.bg} opacity={0.45} />
            </g>
          )}
        </g>
      </svg>

      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        pointerEvents: "none", mixBlendMode: "screen",
        opacity: (frame === picoF ? 0.55 : 0) * vida,
        background: `radial-gradient(46% 46% at ${((xBar - zonaX) / zonaW) * 100}% ` +
          `${((yVia - zonaY) / zonaH) * 100}%, #FFFFFF, transparent 70%)`,
      }} />
      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        pointerEvents: "none", mixBlendMode: "screen", opacity: impSelo.flash * vida * 0.7,
        background: `radial-gradient(34% 34% at ${((xBar - seloDX - zonaX) / zonaW) * 100}% ` +
          `${((ySelo - zonaY) / zonaH) * 100}%, ${corEstreita}, transparent 72%)`,
      }} />

      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        overflow: "hidden", pointerEvents: "none", opacity: vida,
      }}>
        <div style={{ position: "absolute", left: xBar - zonaX, top: yVia - zonaY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={picoF}
                    colors={[corCancela, corLarga]} count={10} spread={52} />
        </div>
        <div style={{ position: "absolute", left: ptsB[1][0] - zonaX, top: ptsB[1][1] + 22 - zonaY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={bocaF}
                    colors={[corEstreita, KIN.green]} count={8} spread={40} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

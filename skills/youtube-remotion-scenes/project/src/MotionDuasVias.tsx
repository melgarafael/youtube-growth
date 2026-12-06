import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, PISO, Ricochet, Scrim, SNAP, useImpact } from "./fx";
import { Glifo } from "./glifosV2";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const duasViasSchema = z.object({

  pecaFrames: z.array(z.number()),
  pecaRotulos: z.array(z.string()),
  pecaGlifos: z.array(z.string()),
  pecaVia: z.array(z.number()),
  pecaPos: z.array(z.number()),
  pecaAlerta: z.array(z.number()),

  eixo: z.enum(["horizontal", "vertical"]),
  viaRotulos: z.array(z.string()),
  viaComprimento: z.array(z.number()),
  viaEstado: z.array(z.string()),
  viaGlifos: z.array(z.string()),
  viaNasce: z.array(z.number()),
  viaEstadoFrame: z.array(z.number()),
  viaSentido: z.array(z.number()),
  origemGlifo: z.string(),
  origemFrame: z.number(),
  destinoGlifo: z.string(),
  destinoFrame: z.number(),

  disparoFrames: z.array(z.number()),
  chegadaFrames: z.array(z.number()),
  barreiraNaVia: z.number(),
  barreiraFrame: z.number(),
  estouraFrame: z.number(),
  mostrarRetorno: z.boolean(),
  ambasVencem: z.boolean(),
  cadenciaRepete: z.boolean(),

  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
  corPrimaria: z.string(),
  corSinal: z.string(),
  corAlerta: z.string(),
});
type Props = z.infer<typeof duasViasSchema>;

const VW = 1200;
const VH = 620;
const CINZA = "#46525F";

const viaPts = (
  eixo: string, temOrigem: boolean, temDestino: boolean, i: number, comp: number,
): number[][] => {
  const c = Math.max(0.12, Math.min(1.45, comp));
  if (eixo === "horizontal") {
    const x0 = temOrigem ? 205 : 50;
    const y = i === 0 ? 158 : 462;
    const xCurva = x0 + 74;
    const xMax = temDestino ? 985 : 1155;
    const xFim = Math.min(1190, xCurva + (xMax - xCurva) * c);
    const pts = [[x0, VH / 2], [xCurva, y], [xFim, y]];
    if (temDestino && c > 0.985) pts.push([1085, VH / 2]);
    return pts;
  }
  if (temOrigem) {
    const x = i === 0 ? 292 : 908;
    const yFim = Math.min(560, 252 + (516 - 252) * c);
    return [[600, 152], [x, 258], [x, yFim]];
  }
  const x = i === 0 ? 328 : 872;
  return [[x, 132], [x, Math.min(560, 132 + (516 - 132) * c)]];
};

const comprimentos = (pts: number[][]) => {
  const segs: number[] = [];
  let tot = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    segs.push(d);
    tot += d;
  }
  return { segs, tot };
};

const pontoEm = (pts: number[][], t: number): number[] => {
  const { segs, tot } = comprimentos(pts);
  let alvo = Math.max(0, Math.min(1, t)) * tot;
  for (let i = 0; i < segs.length; i++) {
    if (alvo <= segs[i] || i === segs.length - 1) {
      const u = segs[i] === 0 ? 0 : Math.max(0, Math.min(1, alvo / segs[i]));
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u];
    }
    alvo -= segs[i];
  }
  return pts[pts.length - 1];
};

const dDe = (pts: number[][]) =>
  pts.map((p, i) => `${i ? "L" : "M"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");

const nasce = (frame: number, f: number, dur = 8) =>
  interpolate(frame - f, [0, dur], [0, 1], clamp);

export const MotionDuasVias: React.FC<Props> = ({
  pecaFrames, pecaRotulos, pecaGlifos, pecaVia, pecaPos, pecaAlerta,
  eixo, viaRotulos, viaComprimento, viaEstado, viaGlifos, viaNasce, viaEstadoFrame, viaSentido,
  origemGlifo, origemFrame, destinoGlifo, destinoFrame,
  disparoFrames, chegadaFrames, barreiraNaVia, barreiraFrame, estouraFrame,
  mostrarRetorno, ambasVencem, cadenciaRepete,
  impactFrame, durF, transparent, anchor, padTop, padLeft, scrim, escala,
  corPrimaria, corSinal, corAlerta,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: transparent ? 1.4 : 2.6, pulse: 0,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(8, durF - SAIDA);
  const op = interpolate(frame, [0, 6, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const S = escala * (atTop ? 0.78 : 1);

  const CORPO = Math.max(30, Math.ceil(PISO / Math.max(0.35, S)));

  const temOrigem = !!origemGlifo;
  const temDestino = !!destinoGlifo;
  const vias = [0, 1].map((i) => viaPts(eixo, temOrigem, temDestino, i, viaComprimento[i] ?? 1));
  const estado = (i: number) =>
    frame >= (viaEstadoFrame[i] ?? 0) ? (viaEstado[i] ?? "continua") : "neutra";
  const viva = (i: number) => frame >= (viaNasce[i] ?? 0);

  const pulso = (i: number) => {
    const d = disparoFrames[i] ?? -1;
    const c = chegadaFrames[i] ?? -1;
    if (d < 0 || c <= d || frame < d) return null;
    const periodo = c - d;
    const est = estado(i);
    if (est === "refecha") {
      const fim = cadenciaRepete ? durF : c + periodo * 3;
      if (frame > fim) return null;
      const volta = Math.floor((frame - d) / periodo);

      const t = ((frame - d) % periodo) / periodo;
      return { t: Math.min(1, t * (1 + volta * 0.06)), volta };
    }
    if (frame > c + 4) return null;
    return { t: interpolate(frame - d, [0, c - d], [0, 1], { ...clamp, easing: OUT }), volta: 0 };
  };

  const sentido = (i: number) => ((viaSentido[i] ?? 1) < 0 ? -1 : 1);

  const orienta = (i: number, t: number) => (sentido(i) < 0 ? 1 - t : t);
  const chegou = (i: number) => frame >= (chegadaFrames[i] ?? 1e9) && (disparoFrames[i] ?? -1) >= 0;

  const fimAceso = (i: number) =>
    (disparoFrames[i] ?? -1) >= 0 &&
    frame >= (sentido(i) < 0 ? (disparoFrames[i] ?? 1e9) : (chegadaFrames[i] ?? 1e9));
  const origemAcesa = [0, 1].some((i) => sentido(i) < 0 && chegou(i));

  const retorno = (i: number) => {
    if (!mostrarRetorno || (viaEstado[i] ?? "") !== "continua" || !chegou(i)) return null;
    const c = chegadaFrames[i] ?? 0;
    if (frame > c + 20) return null;
    return interpolate(frame - c, [0, 18], [1, 0.06], { ...clamp, easing: OUT });
  };
  const venceu = (i: number) => chegou(i) && (viaEstado[i] ?? "") === "continua";

  const reacaoDestino = () => {
    const ganhou = venceu(0) || venceu(1);
    const perdeu = [0, 1].filter((i) => chegou(i) && (viaEstado[i] ?? "") !== "continua");
    if (ganhou) {
      const q = venceu(0) ? 0 : 1;
      const p = interpolate(
        spring({ frame: frame - (chegadaFrames[q] ?? 0), fps, config: { damping: 9, mass: 0.6, stiffness: 190 } }),
        [0, 0.5, 1], [1.34, 0.9, 1], clamp);
      return { cor: corSinal, escala: p, dy: interpolate(frame - (chegadaFrames[q] ?? 0), [0, 12], [-34, 0], { ...clamp, easing: SNAP }), on: 1, tremor: 0 };
    }
    if (perdeu.length) {
      const q = perdeu[perdeu.length - 1];
      const morto = (viaEstado[q] ?? "") === "morre";
      const g = interpolate(frame - (chegadaFrames[q] ?? 0), [0, 14], [0, 1], { ...clamp, easing: SNAP });
      return morto
        ? { cor: corAlerta, escala: 1 + 0.38 * g, dy: -34 * g, on: 1, tremor: 0 }
        : { cor: corPrimaria, escala: 1, dy: 0, on: 0.55, tremor: 1 };
    }
    return { cor: CINZA, escala: 1, dy: 0, on: 0.42, tremor: 0 };
  };
  const RD = reacaoDestino();

  const tremorX = (k: number) => Math.sin(frame * 0.9 + k) * 2.2;

  const atalho = (() => {
    if (barreiraNaVia < 0 || barreiraFrame < 0 || frame < barreiraFrame) return null;
    const de = barreiraNaVia === 0 ? 1 : 0;
    const a = pontoEm(vias[de], 0.9);
    const b = pontoEm(vias[barreiraNaVia], 0.9);
    const t = interpolate(frame - barreiraFrame, [0, 12], [0, 0.55], { ...clamp, easing: OUT });
    const morte = interpolate(frame - barreiraFrame, [12, 26], [1, 0], clamp);
    return { a, b, t, morte, meio: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] };
  })();

  const BOXW = VW;
  const BOXH = VH;

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        overflow: "hidden",
        justifyContent: atTop ? "flex-start" : "center",
        alignItems: atTop ? "flex-start" : "center",
        paddingTop: atTop ? padTop : 0,
        paddingLeft: atTop ? padLeft : 0,
      }}
    >
      {scrim > 0 ? (
        <Scrim
          cx={atTop ? ((padLeft + (BOXW * S) / 2) / 1920) * 100 : 50}
          cy={atTop ? ((padTop + (BOXH * S) / 2) / 1080) * 100 : 50}
          rx={((BOXW * S) / 1920) * 100 * 0.74}
          ry={((BOXH * S) / 1080) * 100 * 0.8}
          intensity={scrim * op}
        />
      ) : null}

      <div
        style={{
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${S})`,
          transformOrigin: atTop ? "top left" : "center",
          opacity: op,
          fontFamily: SANS,
        }}
      >
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ display: "block", overflow: "visible" }}>
          <defs>
            <GlowDefs id="dvGlow" std={4} />
            <GlowDefs id="dvForte" std={8} />
          </defs>

          {[0, 1].map((i) => {
            if (!viva(i)) return null;
            const pts = vias[i];
            const est = estado(i);
            const cresce = nasce(frame, viaNasce[i] ?? 0, 16);
            const fEst = viaEstadoFrame[i] ?? 0;
            const acesa = chegou(i);
            const corVia = est === "morre" && acesa ? corAlerta
              : acesa && est === "continua" ? corSinal
              : corPrimaria;
            const d = dDe(pts);
            const trem = est === "tracejada" ? tremorX(i * 3) : 0;
            const picou = est === "picotada";
            const gCorte = picou ? interpolate(frame - fEst, [0, 34], [0, 1], { ...clamp, easing: OUT }) : 0;

            return (
              <g key={`v${i}`} transform={`translate(0 ${trem})`}>
                {picou ? (
                  <>
                    {Array.from({ length: 16 }, (_, k) => {
                      const a = pontoEm(pts, (k + 0.08) / 16);
                      const b = pontoEm(pts, (k + 0.8) / 16);
                      const dy = Math.sin(k * 2.3) * 30 * gCorte;
                      const rot = Math.sin(k * 1.7) * 18 * gCorte;
                      return (
                        <path key={k} d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`} fill="none"
                          stroke={corPrimaria} strokeWidth={13} strokeLinecap="round"
                          opacity={0.9 - 0.28 * gCorte}
                          transform={`translate(0 ${dy}) rotate(${rot} ${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2})`} />
                      );
                    })}
                    {Array.from({ length: 3 }, (_, k) => {
                      const tt = 0.26 + k * 0.24;
                      const q = pontoEm(pts, tt);
                      const e = interpolate(frame - fEst - k * 6, [0, 8], [0, 1], clamp);
                      const sai = interpolate(frame - fEst - k * 6, [16, 32], [1, 0], clamp);
                      return e <= 0.02 || sai <= 0.02 ? null : (
                        <Glifo key={`tz${k}`} nome="tesoura" cor={corAlerta} tam={74}
                          x={q[0]} y={q[1] - 46 + 40 * e} opacidade={e * sai} filtro="url(#dvGlow)" />
                      );
                    })}
                  </>
                ) : (
                  <>
                    <path d={d} fill="none" stroke={est === "neutra" ? CINZA : corVia}
                      strokeWidth={est === "neutra" ? 5 : acesa ? 13 : 11}
                      strokeLinecap="round" strokeLinejoin="round"
                      opacity={est === "neutra" ? 0.72 : est === "lacrada" ? 0.6 + 0.16 * Math.sin(frame * 0.1) : acesa ? 1 : 0.92}
                      pathLength={1}
                      strokeDasharray={
                        cresce < 1 ? `${cresce} 1`
                          : est === "tracejada" ? "0.02 0.014"
                          : est === "lacrada" && frame < fEst ? "0.02 0.014"
                          : undefined
                      }
                    />
                    {est !== "neutra" && est !== "lacrada" && cresce >= 1 ? (
                      <path d={d} fill="none" stroke={KIN.bg} strokeWidth={7} opacity={0.55}
                        pathLength={1} strokeDasharray="0.0055 0.0105" strokeDashoffset={-frame * 0.0018} />
                    ) : null}
                  </>
                )}

                {est === "morre" && !temDestino ? (() => {
                  const q = pontoEm(pts, 1);
                  const vert = eixo === "vertical";
                  const g = nasce(frame, fEst, 10);
                  return (
                    <g opacity={g}>
                      <path d={vert ? `M ${q[0] - 44} ${q[1]} H ${q[0] + 44}` : `M ${q[0]} ${q[1] - 44} V ${q[1] + 44}`}
                        stroke={corAlerta} strokeWidth={11} strokeLinecap="round" fill="none" />
                      <circle cx={q[0] + (vert ? -22 : 34)} cy={q[1] + (vert ? 38 : -24)} r={12}
                        fill="none" stroke={acesa ? corSinal : CINZA} strokeWidth={5}
                        filter={acesa ? "url(#dvGlow)" : undefined} />
                      <circle cx={q[0] + (vert ? 22 : 34)} cy={q[1] + (vert ? 38 : 24)} r={12}
                        fill="none" stroke={CINZA} strokeWidth={5} />
                    </g>
                  );
                })() : null}

                {est === "lacrada" ? (() => {

                  const q = pontoEm(pts, 0.24);
                  const g = interpolate(
                    spring({ frame: frame - fEst, fps, config: { damping: 11, mass: 0.5, stiffness: 210 } }),
                    [0, 0.5, 1], [0, 1.3, 1], clamp);
                  return (
                    <g opacity={Math.min(1, g * 1.4)}>
                      <Glifo nome="lacre" cor={corPrimaria} tam={82} x={q[0]} y={q[1]} filtro="url(#dvGlow)" />
                    </g>
                  );
                })() : null}

                {viaRotulos[i] ? (() => {
                  const vert = eixo === "vertical";
                  const q = pontoEm(pts, vert ? 1 : 0.16);
                  return (
                    <text x={q[0] + (vert ? 0 : 8)} y={q[1] + (vert ? 116 : i === 0 ? -40 : 74)}
                      textAnchor={vert ? "middle" : "start"} fontFamily={SANS} fontWeight={800}
                      fontSize={CORPO} fill={acesa && est === "continua" ? corSinal : corPrimaria}
                      stroke="#000" strokeWidth={6} paintOrder="stroke" opacity={nasce(frame, fEst, 10)}>
                      {viaRotulos[i]}
                    </text>
                  );
                })() : null}
              </g>
            );
          })}

          {[0, 1].map((i) => {
            if (estado(i) !== "picotada") return null;
            const pts = vias[i];
            const p = pontoEm(pts, 1);
            const fEst = viaEstadoFrame[i] ?? 0;
            const fEstoura = estouraFrame >= 0 ? estouraFrame : fEst + 40;
            const enche = interpolate(frame - fEst - 8, [0, Math.max(10, fEstoura - fEst - 8)], [0, 1], clamp);
            const est = interpolate(frame - fEstoura, [0, 10], [0, 1], clamp);
            const H = 190;
            const x = p[0] + 66;
            const y0 = p[1] + H / 2;
            return (
              <g key={`m${i}`}>
                <rect x={x - 26} y={y0 - H} width={52} height={H} rx={26} fill="none"
                  stroke={corPrimaria} strokeWidth={4} opacity={0.8} />
                <rect x={x - 19} y={y0 - 7 - (H - 14) * enche} width={38} height={Math.max(2, (H - 14) * enche)}
                  rx={19} fill={est > 0.1 ? corSinal : corPrimaria} opacity={0.85} filter="url(#dvGlow)" />
                {Array.from({ length: 7 }, (_, k) => {
                  const q = ((frame - fEst - k * 5) % 26) / 26;
                  if (frame < fEst + k * 5 || q < 0) return null;
                  const src = pontoEm(pts, 0.2 + k * 0.1);
                  return (
                    <circle key={k} cx={src[0] + (x - src[0]) * q} cy={src[1] + (y0 - 10 - src[1]) * q}
                      r={7} fill={corPrimaria} opacity={0.9 * (1 - q * 0.4)} />
                  );
                })}
                {est > 0.02 ? (
                  <g opacity={est} filter="url(#dvForte)">
                    <path d={`M ${x} ${y0 - H - 20 - 70 * est} L ${x - 34} ${y0 - H + 22 - 70 * est} M ${x} ${y0 - H - 20 - 70 * est} L ${x + 34} ${y0 - H + 22 - 70 * est} M ${x} ${y0 - H - 20 - 70 * est} V ${y0 - H + 62 - 70 * est}`}
                      stroke={corSinal} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  </g>
                ) : null}
              </g>
            );
          })}

          {atalho ? (
            <g opacity={atalho.morte}>
              <path d={`M ${atalho.a[0]} ${atalho.a[1]} L ${atalho.b[0]} ${atalho.b[1]}`}
                stroke={CINZA} strokeWidth={3} strokeDasharray="9 9" fill="none" opacity={0.7} />
              <circle cx={atalho.a[0] + (atalho.b[0] - atalho.a[0]) * atalho.t}
                cy={atalho.a[1] + (atalho.b[1] - atalho.a[1]) * atalho.t}
                r={12} fill={corAlerta} filter="url(#dvGlow)" />
              <path d={`M ${atalho.meio[0] - 62} ${atalho.meio[1]} H ${atalho.meio[0] + 62}`}
                stroke={corAlerta} strokeWidth={12} strokeLinecap="round" fill="none" />
            </g>
          ) : null}

          {pecaFrames.map((f, k) => {
            if (frame < f) return null;
            const viaI = pecaVia[k] ?? 0;
            const g = interpolate(
              spring({ frame: frame - f, fps, config: { damping: 12, mass: 0.5, stiffness: 200 } }),
              [0, 0.5, 1], [0, 1.25, 1], clamp);
            const pos = pecaPos[k] ?? 0.5;
            const p = viaI === 2
              ? [(pontoEm(vias[0], pos)[0] + pontoEm(vias[1], pos)[0]) / 2,
                 (pontoEm(vias[0], pos)[1] + pontoEm(vias[1], pos)[1]) / 2]
              : pontoEm(vias[viaI], pos);

            const pu = viaI === 2 ? null : pulso(viaI);
            const passou = viaI !== 2 && chegou(viaI) ? true
              : pu ? (sentido(viaI) < 0 ? orienta(viaI, pu.t) <= pos : pu.t >= pos) : false;
            const marca = pecaAlerta[k] ?? 0;
            const alerta = marca === 1;

            const some = marca === 2 ? interpolate(frame - f, [14, 34], [1, 0], clamp) : 1;
            const viaVence = viaI !== 2 && (viaEstado[viaI] ?? "") === "continua";
            const cor = marca > 0 ? corAlerta : passou && viaVence ? corSinal : corPrimaria;
            const wob = alerta ? Math.sin(frame * 0.55 + k) * 7 : 0;
            const nome = pecaGlifos[k] ?? "";
            return (
              <g key={`p${k}`} opacity={Math.min(1, g * 1.6) * some}
                transform={`translate(${p[0]} ${p[1] + wob * 0.3}) rotate(${wob}) scale(${g})`}>
                {nome ? (
                  <Glifo nome={nome} cor={cor} tam={86} x={0} y={0}
                    filtro={passou || alerta ? "url(#dvGlow)" : undefined} />
                ) : (
                  <circle r={16} fill="none" stroke={cor} strokeWidth={5}
                    filter={passou || alerta ? "url(#dvGlow)" : undefined} />
                )}
                {pecaRotulos[k] ? (
                  <text x={0} y={viaI === 1 ? 86 : -66} textAnchor="middle" fontFamily={SANS} fontWeight={800}
                    fontSize={CORPO} fill={cor} stroke="#000" strokeWidth={6} paintOrder="stroke">
                    {pecaRotulos[k]}
                  </text>
                ) : null}
              </g>
            );
          })}

          {[0, 1].map((i) => {
            const pu = pulso(i);
            if (!pu || !viva(i)) return null;
            const pts = vias[i];
            const est = estado(i);

            const bruto = est === "tracejada" ? pu.t + Math.sin(frame * 0.85) * 0.018 : pu.t;
            const t = orienta(i, bruto);
            const s = sentido(i);
            const p = pontoEm(pts, t);
            const p1 = pontoEm(pts, t - 0.035 * s);
            const p2 = pontoEm(pts, t - 0.07 * s);
            const cor = est === "continua" ? corSinal : est === "morre" ? corAlerta : corPrimaria;
            return (
              <g key={`pu${i}`} filter="url(#dvGlow)">
                <circle cx={p2[0]} cy={p2[1]} r={5} fill={cor} opacity={0.24} />
                <circle cx={p1[0]} cy={p1[1]} r={8} fill={cor} opacity={0.5} />
                <circle cx={p[0]} cy={p[1]} r={14} fill={cor} />
              </g>
            );
          })}

          {[0, 1].map((i) => {
            const r = retorno(i);
            if (r === null || !viva(i)) return null;
            const p = pontoEm(vias[i], orienta(i, r));
            return <circle key={`rt${i}`} cx={p[0]} cy={p[1]} r={9} fill={corSinal}
              opacity={0.85} filter="url(#dvGlow)" />;
          })}

          {[0, 1].map((i) => {
            if (!viaGlifos[i] || !viva(i)) return null;
            const p = pontoEm(vias[i], 1);
            const g = nasce(frame, viaNasce[i] ?? 0, 10);
            const est = viaEstado[i] ?? "continua";
            const ok = fimAceso(i);
            const fAcende = sentido(i) < 0 ? (disparoFrames[i] ?? 0) : (chegadaFrames[i] ?? 0);
            const respiro = 1 + 0.045 * Math.sin(frame * 0.1 + i * 2.1);
            const pop = ok
              ? interpolate(spring({ frame: frame - fAcende, fps, config: { damping: 10, mass: 0.5, stiffness: 220 } }),
                  [0, 0.5, 1], [1, 1.24, 1], clamp)
              : 1;
            const apagou = !ambasVencem && est !== "continua" && ok;
            const cor = est === "refecha" ? (ok ? corAlerta : corPrimaria)
              : apagou ? corAlerta
              : ok ? corSinal : CINZA;

            const bate = est === "refecha" && (chegadaFrames[i] ?? -1) >= 0
              ? Math.max(0, 1 - (((frame - (chegadaFrames[i] ?? 0)) % Math.max(6, (chegadaFrames[i] ?? 0) - (disparoFrames[i] ?? 0))) / 8))
              : 0;
            return (
              <g key={`f${i}`} opacity={g} transform={`translate(${p[0]} ${p[1]}) scale(${respiro * pop * (1 + bate * 0.12)})`}>
                <Glifo nome={viaGlifos[i]} cor={cor} tam={132} x={0} y={0}
                  filtro={ok && est === "continua" ? "url(#dvForte)" : "url(#dvGlow)"} />
                {est === "refecha" ? (
                  <g opacity={0.55 + bate * 0.45}>
                    <Glifo nome="cadeado" cor={corAlerta} tam={58} x={0} y={-92} filtro="url(#dvGlow)" />
                  </g>
                ) : null}
              </g>
            );
          })}

          {temOrigem ? (() => {
            const p = eixo === "vertical" ? [600, 152] : [205, VH / 2];
            const g = nasce(frame, origemFrame, 10);
            const qual = [0, 1].find((i) => sentido(i) < 0 && chegou(i)) ?? 0;
            const pop = origemAcesa
              ? interpolate(spring({ frame: frame - (chegadaFrames[qual] ?? 0), fps, config: { damping: 10, mass: 0.5, stiffness: 220 } }),
                  [0, 0.5, 1], [1, 1.26, 1], clamp)
              : 1;
            const respiro = 1 + 0.05 * Math.sin(frame * 0.12);
            return (
              <g opacity={g} transform={`translate(${p[0]} ${p[1]}) scale(${respiro * pop})`}>
                <Glifo nome={origemGlifo} cor={origemAcesa ? corSinal : corPrimaria} tam={150} x={0} y={0}
                  filtro={origemAcesa ? "url(#dvForte)" : "url(#dvGlow)"} />
              </g>
            );
          })() : null}

          {temDestino ? (() => {
            const g = nasce(frame, destinoFrame, 10);
            const respiro = 1 + 0.045 * Math.sin(frame * 0.11 + 1.4);
            const tr = RD.tremor ? tremorX(5) : 0;
            return (
              <g opacity={g} transform={`translate(${1085 + tr} ${VH / 2 + RD.dy}) scale(${respiro * RD.escala})`}>
                <Glifo nome={destinoGlifo} cor={RD.cor} tam={150} x={0} y={0}
                  opacidade={RD.on} filtro="url(#dvForte)" />
              </g>
            );
          })() : null}
        </svg>
      </div>

      {!atTop ? (
        <div style={{ position: "absolute", left: "50%", top: "50%" }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corSinal, corPrimaria]}
            spread={140} count={9} />
        </div>
      ) : null}
      {!transparent ? <Flash opacity={flash * 0.5} color={corSinal} /> : null}
    </AbsoluteFill>
  );
};

export const duasViasDefaults: Props = {
  pecaFrames: [12, 88, 142, 190, 257],
  pecaRotulos: ["", "QR CODE", "", "", "META"],
  pecaGlifos: ["", "qr", "celular", "onda", "portao"],
  pecaVia: [2, 0, 0, 0, 1],
  pecaPos: [0.5, 0.34, 0.56, 0.78, 0.55],
  pecaAlerta: [0, 0, 0, 0, 0],
  eixo: "horizontal",
  viaRotulos: ["", ""],
  viaComprimento: [1, 1],
  viaEstado: ["tracejada", "continua"],
  viaGlifos: ["", ""],
  viaNasce: [12, 12],
  viaEstadoFrame: [142, 257],
  viaSentido: [1, 1],
  origemGlifo: "nucleo",
  origemFrame: 4,
  destinoGlifo: "whatsapp",
  destinoFrame: 4,
  disparoFrames: [88, 257],
  chegadaFrames: [142, 287],
  barreiraNaVia: -1,
  barreiraFrame: -1,
  estouraFrame: -1,
  mostrarRetorno: false,
  ambasVencem: false,
  cadenciaRepete: false,
  impactFrame: 257,
  durF: 306,
  transparent: false,
  anchor: "center",
  padTop: 172,
  padLeft: 1000,
  scrim: 0,
  escala: 1.4,
  corPrimaria: KIN.gold,
  corSinal: KIN.green,
  corAlerta: KIN.red,
};

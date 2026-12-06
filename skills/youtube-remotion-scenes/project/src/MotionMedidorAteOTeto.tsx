import React from "react";
import {
  AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, PISO, Ricochet, Scrim, SNAP, useImpact } from "./fx";
import { Glifo } from "./glifosV2";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const medidorTetoSchema = z.object({
  modo: z.enum(["teto", "carga"]),
  orientacao: z.enum(["h", "v"]),

  pecaFrames: z.array(z.number()),
  pecaRotulos: z.array(z.string()),
  pecaGlifos: z.array(z.string()),
  nivelPos: z.array(z.number()),
  nivelInicial: z.number(),

  tetoPos: z.number(),
  tetoGlifo: z.string(),
  tetoFrame: z.number(),
  estouraFrame: z.number(),
  comprimeFrame: z.number(),
  saturaFrame: z.number(),
  ricocheteFrame: z.number(),

  corpoGlifo: z.string(),
  moduloFrame: z.number(),
  duplicaFrame: z.number(),

  gavetas: z.array(z.number()),
  cargaFrames: z.array(z.number()),
  cresceFrames: z.array(z.number()),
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
type Props = z.infer<typeof medidorTetoSchema>;

const VBOX = (modo: string, ori: string) =>
  modo === "carga" ? { w: 1150, h: 300 }
    : ori === "v" ? { w: 620, h: 800 }
      : { w: 1100, h: 540 };

const V = { cx: 250, larg: 132, base: 690, topo: 150 };

const H = { y: 190, x0: 90, x1: 880, alt: 58 };

const G = { baseY: 286, gw: 196, gh: 44, gap: 7, medW: 46, medAlt: 232, passo: 560, x0: 280 };

export const MotionMedidorAteOTeto: React.FC<Props> = ({
  modo, orientacao, pecaFrames, pecaRotulos, pecaGlifos, nivelPos, nivelInicial,
  tetoPos, tetoGlifo, tetoFrame, estouraFrame, comprimeFrame, saturaFrame, ricocheteFrame,
  corpoGlifo, moduloFrame, duplicaFrame, gavetas, cargaFrames, cresceFrames,
  impactFrame, durF, transparent, anchor, padTop, padLeft, scrim, escala,
  corPrimaria, corSinal, corAlerta,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: transparent ? 1.5 : 2.8, pulse: 0,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(8, durF - SAIDA);
  const op = interpolate(frame, [0, 6, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const { w: VW, h: VH } = VBOX(modo, orientacao);
  const S = escala * (atTop ? 0.78 : 1);
  const minTxt = PISO / S;
  const txt = (base: number) => Math.max(base, minTxt);
  const vert = orientacao === "v";

  let nivel = nivelInicial;
  pecaFrames.forEach((f, i) => {
    const alvo = nivelPos[i] ?? nivel;
    if (frame >= f) {
      nivel = interpolate(frame - f, [0, 12], [nivel, alvo], { ...clamp, easing: OUT });
    }
  });
  if (comprimeFrame >= 0 && frame >= comprimeFrame) {
    nivel = interpolate(frame - comprimeFrame, [0, 10], [nivel, tetoPos * 0.94],
      { ...clamp, easing: SNAP });
  }
  const saturado = saturaFrame >= 0 && frame >= saturaFrame;
  const estourou = estouraFrame >= 0 && frame >= estouraFrame;

  const osc = 0.008 * Math.sin(frame * 0.42) * (saturado ? 2.6 : 1);
  const nivelVivo = Math.max(0, Math.min(1.06, nivel + osc));
  const corNivel = saturado ? corAlerta : corSinal;

  const tetoIn = tetoFrame >= 0
    ? interpolate(spring({ frame: frame - tetoFrame, fps, config: { damping: 11, mass: 0.5, stiffness: 230 } }),
        [0, 1], [0, 1], clamp)
    : 0;

  const pos = (p: number) => (vert ? V.base - (V.base - V.topo) * p : H.x0 + (H.x1 - H.x0) * p);

  const buscaIni = tetoFrame >= 0
    ? pecaFrames.filter((f) => f < tetoFrame).reduce((a, b) => Math.max(a, b), -1)
    : -1;
  const busca = buscaIni >= 0 && frame >= buscaIni && frame < tetoFrame
    ? interpolate(frame - buscaIni, [0, Math.max(8, tetoFrame - buscaIni)], [1.02, tetoPos + 0.06],
        { ...clamp, easing: OUT })
    : -1;

  const Rotulo: React.FC<{ x: number; y: number; s: number; cor: string; children: string; o?: number }> =
    ({ x, y, s, cor, children, o = 1 }) => (
      <text x={x} y={y} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={s}
        fill={cor} stroke="#000" strokeWidth={s * 0.17} paintOrder="stroke" opacity={o}>
        {children}
      </text>
    );

  const gavMax = gavetas.length ? Math.max(...gavetas) : 4;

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
          cx={atTop ? ((padLeft + (VW * S) / 2) / 1920) * 100 : 50}
          cy={atTop ? ((padTop + (VH * S) / 2) / 1080) * 100 : 50}
          rx={((VW * S) / 1920) * 100 * 0.72}
          ry={((VH * S) / 1080) * 100 * 0.78}
          intensity={scrim * op}
        />
      ) : null}

      <div style={{
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${S})`,
        transformOrigin: atTop ? "top left" : "center",
        opacity: op, fontFamily: SANS,
      }}>
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}
          style={{ display: "block", overflow: "visible" }}>
          <defs>
            <GlowDefs id="mtGlow" std={4} />
            <GlowDefs id="mtForte" std={9} />
          </defs>

          {modo === "teto" && (
            <g>
              {vert ? (
                <>
                  <rect x={V.cx - V.larg / 2} y={V.topo} width={V.larg} height={V.base - V.topo}
                    rx={10} fill="rgba(11,13,18,0.45)" stroke="#4A5665" strokeWidth={3.4} />
                  {Array.from({ length: 11 }, (_, i) => {
                    const y = V.base - ((V.base - V.topo) / 10) * i;
                    return (
                      <path key={i} d={`M ${V.cx - V.larg / 2 - (i % 5 === 0 ? 30 : 16)} ${y} H ${V.cx - V.larg / 2}`}
                        stroke="#6E7B8C" strokeWidth={i % 5 === 0 ? 4 : 2.6} />
                    );
                  })}
                </>
              ) : (
                <>
                  <rect x={H.x0} y={H.y - H.alt / 2} width={H.x1 - H.x0} height={H.alt}
                    rx={10} fill="rgba(11,13,18,0.45)" stroke="#4A5665" strokeWidth={3.4} />
                  {Array.from({ length: 11 }, (_, i) => {
                    const x = H.x0 + ((H.x1 - H.x0) / 10) * i;
                    return (
                      <path key={i} d={`M ${x} ${H.y + H.alt / 2} V ${H.y + H.alt / 2 + (i % 5 === 0 ? 26 : 14)}`}
                        stroke="#6E7B8C" strokeWidth={i % 5 === 0 ? 4 : 2.6} />
                    );
                  })}
                </>
              )}

              {vert ? (
                <>
                  <rect x={V.cx - V.larg / 2 + 4} y={pos(nivelVivo)} width={V.larg - 8}
                    height={Math.max(0, V.base - pos(nivelVivo)) - 4} rx={7}
                    fill={corNivel} opacity={0.22} />
                  <path d={`M ${V.cx - V.larg / 2 + 4} ${pos(nivelVivo)} H ${V.cx + V.larg / 2 - 4}`}
                    stroke={corNivel} strokeWidth={10} strokeLinecap="round" />
                  <path d={`M ${V.cx - V.larg / 2 + 4} ${pos(nivelVivo)} H ${V.cx + V.larg / 2 - 4}`}
                    stroke={corNivel} strokeWidth={24} strokeLinecap="round" opacity={0.28} />
                </>
              ) : (
                <>
                  <rect x={H.x0 + 4} y={H.y - H.alt / 2 + 4}
                    width={Math.max(0, pos(nivelVivo) - H.x0) - 4} height={H.alt - 8} rx={7}
                    fill={corNivel} opacity={0.22} />
                  <path d={`M ${pos(nivelVivo)} ${H.y - H.alt / 2 + 4} V ${H.y + H.alt / 2 - 4}`}
                    stroke={corNivel} strokeWidth={10} strokeLinecap="round" />
                  <path d={`M ${pos(nivelVivo)} ${H.y - H.alt / 2 + 4} V ${H.y + H.alt / 2 - 4}`}
                    stroke={corNivel} strokeWidth={24} strokeLinecap="round" opacity={0.28} />
                </>
              )}

              {comprimeFrame >= 0 && frame >= comprimeFrame && (
                vert ? (
                  <rect x={V.cx - V.larg / 2 + 4} y={V.topo + 4} width={V.larg - 8}
                    height={Math.max(0, pos(tetoPos) - V.topo - 4)} rx={7} fill="#0B0D12"
                    opacity={interpolate(frame - comprimeFrame, [0, 10], [0, 0.72], clamp)} />
                ) : null
              )}

              {pecaFrames.map((f0, i) => {
                if (!pecaGlifos[i]) return null;
                const p = interpolate(
                  spring({ frame: frame - f0, fps, config: { damping: 12, mass: 0.6, stiffness: 200 } }),
                  [0, 1], [0, 1], clamp);
                if (p <= 0.01) return null;
                const g = pecaGlifos[i];

                const empurra = g === "balao" || g === "estrela";
                const ric = ricocheteFrame >= 0 && frame >= ricocheteFrame
                  ? spring({ frame: frame - ricocheteFrame, fps, config: { damping: 9, mass: 0.5, stiffness: 150 } })
                  : 0;
                if (vert) {
                  const y = empurra
                    ? V.base + 96 - 96 * p - (V.base - pos(nivelVivo)) * 0.0 + 132 * ric * (1 - ric)
                    : V.topo - 88 + 88 * p;
                  return (
                    <g key={i} filter="url(#mtGlow)"
                      transform={`translate(${empurra ? V.cx : V.cx} ${y})`}>
                      <Glifo nome={g} cor={empurra ? corPrimaria : corSinal} tam={128} x={0} y={0} peso={2} />
                    </g>
                  );
                }

                const x = empurra ? pos(nivelPos[i] ?? 0) : H.x0 + 90;
                const y = H.y - 190 * (1 - p) - 120 * ric * (1 - ric);
                return (
                  <g key={i} filter="url(#mtGlow)" transform={`translate(${x} ${y})`}>
                    <Glifo nome={g} cor={corPrimaria} tam={124} x={0} y={0} peso={2} />
                    {empurra && p > 0.9 && (
                      <path d={`M 0 ${H.alt / 2 + 6} V ${H.alt / 2 + 34}`} stroke={corPrimaria}
                        strokeWidth={5} strokeLinecap="round" opacity={0.8} />
                    )}
                  </g>
                );
              })}

              {busca >= 0 && (
                vert ? (
                  <path d={`M ${V.cx - V.larg / 2 - 60} ${pos(busca)} H ${V.cx + V.larg / 2 + 60}`}
                    stroke={corPrimaria} strokeWidth={5} strokeDasharray="16 13" opacity={0.6} />
                ) : (
                  <path d={`M ${pos(busca)} ${H.y - H.alt / 2 - 34} V ${H.y + H.alt / 2 + 34}`}
                    stroke={corPrimaria} strokeWidth={5} strokeDasharray="16 13" opacity={0.6} />
                )
              )}

              {tetoFrame >= 0 && tetoIn > 0.01 && !estourou && (
                <g opacity={Math.min(1, tetoIn * 1.6)}>
                  {vert ? (
                    <>
                      <path d={`M ${V.cx - V.larg / 2 - 76} ${pos(tetoPos)} H ${V.cx + V.larg / 2 + 76}`}
                        stroke={corPrimaria} strokeWidth={26} strokeLinecap="round" opacity={0.3}
                        transform={`translate(0 ${-90 * (1 - tetoIn)})`} />
                      <path d={`M ${V.cx - V.larg / 2 - 76} ${pos(tetoPos)} H ${V.cx + V.larg / 2 + 76}`}
                        stroke={corPrimaria} strokeWidth={11} strokeLinecap="round"
                        transform={`translate(0 ${-90 * (1 - tetoIn)})`} />
                      {tetoGlifo ? (
                        <g transform={`translate(0 ${-90 * (1 - tetoIn)})`} filter="url(#mtGlow)">
                          <Glifo nome={tetoGlifo} cor={corPrimaria} tam={96}
                            x={V.cx - V.larg / 2 - 132} y={pos(tetoPos)} peso={2} />
                        </g>
                      ) : null}
                    </>
                  ) : (
                    <>
                      <path d={`M ${pos(tetoPos)} ${H.y - H.alt / 2 - 40} V ${H.y + H.alt / 2 + 40}`}
                        stroke={corPrimaria} strokeWidth={26} strokeLinecap="round" opacity={0.3} />
                      <path d={`M ${pos(tetoPos)} ${H.y - H.alt / 2 - 40} V ${H.y + H.alt / 2 + 40}`}
                        stroke={corPrimaria} strokeWidth={11} strokeLinecap="round" />
                      {tetoGlifo ? (
                        <g transform={`translate(0 ${-120 * (1 - tetoIn)})`} filter="url(#mtGlow)">
                          <Glifo nome={tetoGlifo} cor={corPrimaria} tam={128}
                            x={pos(tetoPos)} y={H.y - H.alt / 2 - 118} peso={2} />
                        </g>
                      ) : null}
                    </>
                  )}
                </g>
              )}

              {estourou && tetoGlifo && [-1, 1].map((d) => {
                const p = spring({ frame: frame - estouraFrame, fps,
                  config: { damping: 13, mass: 0.5, stiffness: 110 } });
                const o = interpolate(p, [0, 0.45, 1], [1, 0.85, 0], clamp);
                if (o <= 0.01) return null;
                const cx = vert ? V.cx - V.larg / 2 - 132 : pos(tetoPos);
                const cy = vert ? pos(tetoPos) : H.y - H.alt / 2 - 118;
                return (
                  <g key={d} opacity={o}
                    transform={`translate(${cx + d * 190 * p} ${cy - 130 * p + 150 * p * p}) rotate(${d * 90 * p})`}>
                    <Glifo nome={tetoGlifo} cor={corPrimaria} tam={vert ? 92 : 128} x={0} y={0} peso={2} />
                  </g>
                );
              })}

              {pecaFrames.map((f0, i) => {
                const r = pecaRotulos[i];
                if (!r) return null;
                const noTeto = tetoFrame >= 0 && f0 === tetoFrame;
                const p = noTeto ? tetoPos : (nivelPos[i] ?? 0);
                const o = interpolate(frame - f0, [0, 8], [0, 1], clamp);
                const cor = noTeto ? corPrimaria : corSinal;
                return vert ? (
                  <g key={i}>
                    <path d={`M ${V.cx + V.larg / 2} ${pos(p)} H ${V.cx + V.larg / 2 + 34}`}
                      stroke={cor} strokeWidth={4} opacity={o} />
                    <Rotulo x={V.cx + V.larg / 2 + 46 + txt(52) * 0.9} y={pos(p) + txt(52) * 0.35}
                      s={txt(52)} cor={cor} o={o}>{r}</Rotulo>
                  </g>
                ) : noTeto ? (
                  <g key={i}>
                    <Rotulo x={pos(p) + 104} y={H.y + txt(58) * 0.35} s={txt(58)} cor={cor} o={o}>{r}</Rotulo>
                  </g>
                ) : (
                  <g key={i}>
                    <path d={`M ${pos(p)} ${H.y + H.alt / 2 + 6} V ${H.y + H.alt / 2 + 36}`}
                      stroke={cor} strokeWidth={4} opacity={o} />
                    <Rotulo x={pos(p)} y={H.y + H.alt / 2 + 44 + txt(52)} s={txt(52)} cor={cor} o={o}>{r}</Rotulo>
                  </g>
                );
              })}

              {corpoGlifo ? (
                <g>
                  <g filter="url(#mtGlow)"
                    transform={`scale(${1 + 0.016 * Math.sin(frame * 0.12)})`}
                    style={{ transformOrigin: "300px 400px" }}>
                    <Glifo nome={corpoGlifo} cor={corSinal} tam={230} x={300} y={400} peso={2} />
                  </g>
                  {duplicaFrame >= 0 && frame >= duplicaFrame && (() => {
                    const p = interpolate(frame - duplicaFrame, [0, 20], [0, 1], { ...clamp, easing: OUT });
                    return (
                      <g opacity={Math.min(1, p * 2)} style={{ filter: `blur(${(1 - p) * 5}px)` }}>
                        <Glifo nome={corpoGlifo} cor={corSinal} tam={230} x={300 + 330 * p} y={400 + 26 * p} peso={2} />
                      </g>
                    );
                  })()}
                  {moduloFrame >= 0 && frame >= moduloFrame && (() => {
                    const p = interpolate(
                      spring({ frame: frame - moduloFrame, fps, config: { damping: 13, mass: 0.6, stiffness: 170 } }),
                      [0, 1], [0, 1], clamp);
                    const mx = pos(tetoPos) + (300 - pos(tetoPos)) * p;
                    const my = (H.y - H.alt / 2 - 118) + (400 - (H.y - H.alt / 2 - 118)) * p;
                    return (
                      <g filter="url(#mtGlow)" opacity={p < 0.97 ? 1 : 0.9}>
                        <rect x={mx - 34} y={my - 34} width={68} height={68} rx={8}
                          fill="rgba(11,13,18,0.6)" stroke={corPrimaria} strokeWidth={5}
                          transform={`rotate(${(1 - p) * 130} ${mx} ${my})`} />
                      </g>
                    );
                  })()}
                </g>
              ) : null}
            </g>
          )}

          {modo === "carga" && pecaFrames.map((f0, i) => {
            const inP = interpolate(
              spring({ frame: frame - f0, fps, config: { damping: 13, mass: 0.6, stiffness: 190 } }),
              [0, 1], [0, 1], clamp);
            if (inP <= 0.01) return null;
            const bx = G.x0 + i * G.passo;
            const cargaF = cargaFrames[i] ?? -1;
            const cresceF = cresceFrames[i] ?? -1;
            const gav0 = gavetas[i] ?? 2;

            const extra = cresceF >= 0 && frame >= cresceF
              ? Math.min(gavMax - gav0, Math.floor((frame - cresceF) / 9) + 1)
              : 0;
            const nGav = gav0 + extra;

            const alvo = nivelPos[i] ?? 0.6;
            const nCarga = cargaF >= 0 && frame >= cargaF
              ? interpolate(frame - cargaF, [0, 16], [0.05, alvo], { ...clamp, easing: OUT })
              : 0.05;
            const alivio = extra > 0 ? (extra / Math.max(1, gavMax - gav0)) * (alvo - 0.62) : 0;
            const n = Math.max(0.04, Math.min(1.04, nCarga - alivio + 0.012 * Math.sin(frame * 0.5)));
            const vermelho = n > 0.92;
            const cor = vermelho ? corAlerta : corSinal;
            const treme = vermelho ? Math.sin(frame * 1.5) * 2.6 : 0;
            const my0 = G.baseY - G.medAlt;

            return (
              <g key={i} opacity={Math.min(1, inP * 1.4)}
                transform={`translate(${(1 - inP) * (i === 0 ? -160 : 160)} ${treme})`}>
                {Array.from({ length: nGav }, (_, k) => {
                  const nova = k >= gav0;
                  const gp = nova
                    ? interpolate(spring({ frame: frame - cresceF - (k - gav0) * 9, fps,
                        config: { damping: 12, mass: 0.5, stiffness: 220 } }), [0, 1], [0, 1], clamp)
                    : 1;
                  const y = G.baseY - (k + 1) * (G.gh + G.gap);
                  const resp = 1 + 0.012 * Math.sin(frame * 0.16 + k * 1.3);
                  return (
                    <g key={k} opacity={gp}
                      transform={`translate(0 ${-40 * (1 - gp)}) scale(${resp})`}
                      style={{ transformOrigin: `${bx}px ${G.baseY}px` }}>
                      <rect x={bx - G.gw / 2} y={y} width={G.gw} height={G.gh} rx={6}
                        fill="rgba(11,13,18,0.5)" stroke={corPrimaria} strokeWidth={4}
                        filter="url(#mtGlow)" />
                      <path d={`M ${bx - G.gw / 2 + 18} ${y + G.gh / 2} H ${bx + G.gw / 2 - 58}`}
                        stroke={corPrimaria} strokeWidth={3} opacity={0.45} />
                      <circle cx={bx + G.gw / 2 - 26} cy={y + G.gh / 2} r={6} fill={corPrimaria}
                        opacity={0.45 + 0.55 * Math.abs(Math.sin(frame * 0.2 + k))} />
                    </g>
                  );
                })}
                <path d={`M ${bx - G.gw / 2 - 16} ${G.baseY + 6} H ${bx + G.gw / 2 + 16}`}
                  stroke={corPrimaria} strokeWidth={5} strokeLinecap="round" opacity={0.8} />

                <rect x={bx + G.gw / 2 + 40} y={my0} width={G.medW} height={G.medAlt} rx={8}
                  fill="rgba(11,13,18,0.45)" stroke="#4A5665" strokeWidth={3} />
                <rect x={bx + G.gw / 2 + 44} y={G.baseY - G.medAlt * Math.min(1, n)}
                  width={G.medW - 8} height={Math.max(0, G.medAlt * Math.min(1, n) - 4)} rx={5}
                  fill={cor} opacity={0.24} />
                <path d={`M ${bx + G.gw / 2 + 44} ${G.baseY - G.medAlt * Math.min(1, n)} H ${bx + G.gw / 2 + 40 + G.medW - 4}`}
                  stroke={cor} strokeWidth={9} strokeLinecap="round" />
                <path d={`M ${bx + G.gw / 2 + 34} ${my0 + 16} H ${bx + G.gw / 2 + 40 + G.medW + 12}`}
                  stroke={vermelho ? corAlerta : "#6E7B8C"} strokeWidth={4} strokeDasharray="10 8" />

                {cargaF >= 0 && frame >= cargaF && Array.from({ length: 14 }, (_, k) => {
                  const dens = Math.max(0.12, alvo);
                  if (k / 14 > dens) return null;
                  const fase = ((frame - cargaF) * 0.021 + k * 0.137) % 1;
                  const x = bx - G.gw / 2 + 16 + ((k * 53) % (G.gw - 32));
                  const y = -70 + fase * (G.baseY - (nGav + 1) * (G.gh + G.gap) + 70);
                  return (
                    <g key={`b${k}`} opacity={interpolate(fase, [0, 0.12, 0.86, 1], [0, 0.95, 0.95, 0], clamp)}>
                      <Glifo nome="balao" cor={corSinal} tam={40} x={x} y={y} peso={2.4} />
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>

      {estouraFrame >= 0 && (
        <div style={{
          position: "absolute",
          left: atTop ? padLeft + (vert ? V.cx : pos(tetoPos)) * S : 1920 / 2 + ((vert ? V.cx : pos(tetoPos)) - VW / 2) * S,
          top: atTop ? padTop + (vert ? pos(tetoPos) : H.y) * S : 1080 / 2 + ((vert ? pos(tetoPos) : H.y) - VH / 2) * S,
        }}>
          <Ricochet frame={frame} fps={fps} impactFrame={estouraFrame}
            colors={[corPrimaria, corSinal]} spread={transparent ? 140 : 210} count={13} />
        </div>
      )}
      <Flash opacity={!transparent && estourou ? flash * 0.5 : 0} color={corPrimaria} />
    </AbsoluteFill>
  );
};

export const medidorTetoDefaults: Props = {
  modo: "teto",
  orientacao: "v",
  pecaFrames: [12, 40, 111],
  pecaRotulos: ["30%", "", "10%"],
  pecaGlifos: ["balao", "documento", ""],
  nivelPos: [0.62, 0.62, 0.22],
  nivelInicial: 0,
  tetoPos: 0.22,
  tetoGlifo: "placa",
  tetoFrame: 111,
  estouraFrame: -1,
  comprimeFrame: 111,
  saturaFrame: -1,
  ricocheteFrame: 118,
  corpoGlifo: "",
  moduloFrame: -1,
  duplicaFrame: -1,
  gavetas: [],
  cargaFrames: [],
  cresceFrames: [],
  impactFrame: 111,
  durF: 162,
  transparent: true,
  anchor: "top",
  padTop: 172,
  padLeft: 90,
  scrim: 0.85,
  escala: 0.782,
  corPrimaria: KIN.gold,
  corSinal: KIN.cyan,
  corAlerta: KIN.red,
};

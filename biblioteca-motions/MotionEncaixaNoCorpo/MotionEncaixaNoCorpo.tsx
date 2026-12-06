import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, PISO, Scrim, SNAP, SUCK, useImpact } from "./fx";
import { Glifo } from "./glifosV2";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const encaixaNoCorpoSchema = z.object({

  pecaFrames: z.array(z.number()),
  pecaRotulos: z.array(z.string()),
  pecaGlifos: z.array(z.string()),

  corpoGlifo: z.string(),
  corpoFrame: z.number(),
  corpoAbreFrame: z.number(),
  encaixes: z.number(),
  arranjo: z.enum(["linha", "coluna", "anelInterno", "grade", "escada"]),
  corpoAcendePor: z.enum(["peca", "final"]),

  origem: z.enum(["fora", "trilho", "queda", "dentro"]),
  origemGlifo: z.string(),
  origemFrame: z.number(),
  trilhoFrame: z.number(),
  espelhado: z.boolean(),

  tetoGlifo: z.string(),
  tetoFrame: z.number(),

  trocaSlot: z.number(),
  forjaFrame: z.number(),
  arestasLigamFrame: z.number(),
  fantasmaFrame: z.number(),
  fantasmaDesceFrame: z.number(),
  pastoFrames: z.array(z.number()),
  abreFrame: z.number(),
  recolheFrame: z.number(),
  saiPor: z.enum(["", "cima", "baixo"]),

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
type Props = z.infer<typeof encaixaNoCorpoSchema>;

const VW = 1240;
const VH = 620;
const VOO = 15;
const RS = 34;

export const MotionEncaixaNoCorpo: React.FC<Props> = ({
  pecaFrames, pecaRotulos, pecaGlifos,
  corpoGlifo, corpoFrame, corpoAbreFrame, encaixes, arranjo, corpoAcendePor,
  origem, origemGlifo, origemFrame, trilhoFrame, espelhado,
  tetoGlifo, tetoFrame,
  trocaSlot, forjaFrame, arestasLigamFrame, fantasmaFrame, fantasmaDesceFrame,
  pastoFrames, abreFrame, recolheFrame, saiPor,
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
  const rotFS = Math.max(30, Math.ceil(PISO / Math.max(0.15, escala)));

  const nP = pecaFrames.length;
  const nSraw = Math.max(1, Math.min(8, encaixes || Math.max(1, pecaFrames.length)));

  const nS = nSraw;
  const lado = espelhado ? 1 : -1;

  const temOrigem = origemGlifo !== "";
  const BW = arranjo === "linha" ? Math.max(320, (nS + 1) * 84) : 320;

  const BH = arranjo === "coluna" ? Math.max(260, (nS + 1) * 76)
    : corpoGlifo === "" && arranjo === "linha" ? 112 : 260;
  const BX = temOrigem ? VW / 2 - lado * 210 : VW / 2;
  const OX = temOrigem ? VW / 2 + lado * 380 : 0;
  const BY = tetoGlifo ? 390 : 320;
  const OY = BY;

  const slot = (i: number) => {
    switch (arranjo) {
      case "coluna": {
        const sx = BX + lado * (BW / 2);
        return { x: sx, y: BY - BH / 2 + (BH / (nS + 1)) * (i + 1) };
      }
      case "anelInterno": {
        if (nS === 1) return { x: BX, y: BY };
        const a = -Math.PI / 2 + (i / nS) * Math.PI * 2;
        return { x: BX + Math.cos(a) * (BH / 2 - 16), y: BY + Math.sin(a) * (BH / 2 - 16) };
      }
      case "grade": {
        const cols = 3;
        return { x: BX - 84 + (i % cols) * 84, y: BY - 46 + Math.floor(i / cols) * 78 };
      }
      case "escada":
        return { x: BX + BW / 2 + 78 + i * 86, y: BY + 112 - i * 62 };
      default:
        return { x: BX - BW / 2 + (BW / (nS + 1)) * (i + 1), y: BY - BH / 2 };
    }
  };

  const partida = (i: number) => {
    const s = slot(i);
    switch (origem) {
      case "queda": return { x: s.x, y: -80 };
      case "trilho": return { x: OX, y: OY };
      case "dentro": return { x: BX + (s.x - BX) * 4.6 + lado * 260, y: BY + (s.y - BY) * 4.6 - 40 };
      default: return { x: temOrigem ? OX : BX + lado * 760, y: temOrigem ? OY : s.y };
    }
  };

  const slotDaPeca = (i: number) => (trocaSlot >= 0 && i === nP - 1 ? trocaSlot : Math.min(i, nS - 1));
  const arrancaEm = trocaSlot >= 0 && nP >= 2 ? pecaFrames[nP - 1] - 13 : -1;

  const vooDe = (i: number) => (trocaSlot >= 0 && i === nP - 1 ? 9 : VOO);

  const travadas = pecaFrames.filter((f, i) => frame >= f && !(i !== nP - 1 && slotDaPeca(i) === trocaSlot && frame >= arrancaEm)).length;
  const luz = corpoAcendePor === "final"
    ? (nP > 0 && frame >= pecaFrames[nP - 1] ? 1 : 0)
    : nP > 0 ? travadas / nP : 0;

  const corpoSp = spring({ frame: frame - corpoFrame, fps, config: { damping: 13, mass: 0.7, stiffness: 170 } });
  const corpoVis = frame >= corpoFrame - 1;
  const aberto = corpoAbreFrame < 0 ? 1 : interpolate(
    spring({ frame: frame - corpoAbreFrame, fps, config: { damping: 11, mass: 0.6, stiffness: 180 } }),
    [0, 1], [0.3, 1], clamp);
  const recolhido = recolheFrame < 0 ? 0 : interpolate(frame, [recolheFrame, recolheFrame + 16], [0, 1], { ...clamp, easing: SUCK });
  const caiT = saiPor === "" || recolheFrame < 0 ? 0
    : interpolate(frame, [recolheFrame + 14, recolheFrame + 34], [0, 1], { ...clamp, easing: SUCK });
  const caiY = caiT * (saiPor === "cima" ? -880 : 880);
  const abertura = abreFrame < 0 ? 0 : interpolate(
    spring({ frame: frame - abreFrame, fps, config: { damping: 14, mass: 0.8, stiffness: 130 } }), [0, 1], [0, 1], clamp);

  let pasto = 0, pastoSo = 0;
  for (const pf of pastoFrames) {
    const t = interpolate(frame, [pf, pf + 12, pf + 34, pf + 50], [0, 1, 1, 0], clamp);
    if (t > pasto) { pasto = t; pastoSo = interpolate(frame, [pf + 20, pf + 40], [0, 1], clamp); }
  }
  const recua = 1 - 0.2 * pasto;

  const slotsDesde = Math.max(corpoFrame, corpoAbreFrame);
  const corpoRedondo = ["agente", "nucleo", "anel", "circulo", "marca", "sol"].includes(corpoGlifo.toLowerCase());
  const corpoEscala = interpolate(corpoSp, [0, 1], [0.4, 1], clamp) * (1 - 0.72 * recolhido) * recua;
  const corpoOp = interpolate(frame - corpoFrame, [0, 8], [0, 1], clamp) * (1 - 0.15 * recolhido);

  const forja = forjaFrame < 0 ? 0 : interpolate(frame, [forjaFrame, forjaFrame + 26], [0, 1], { ...clamp, easing: OUT });
  const forjado = forjaFrame >= 0 && frame >= forjaFrame + 22;

  const arestas = arestasLigamFrame < 0 ? 0 : interpolate(frame, [arestasLigamFrame, arestasLigamFrame + 22], [0, 1], { ...clamp, easing: OUT });
  const pontas = [
    { x: 70, y: 96 }, { x: VW - 70, y: 110 }, { x: 96, y: VH - 74 }, { x: VW - 96, y: VH - 90 },
  ];

  const fantSlot = slot(Math.min(nP, nS - 1));
  const fantVis = fantasmaFrame >= 0 && frame >= fantasmaFrame;
  const fantDesce = fantasmaDesceFrame < 0 ? 0
    : interpolate(spring({ frame: frame - fantasmaDesceFrame, fps, config: { damping: 15, mass: 0.7, stiffness: 150 } }), [0, 1], [0, 1], clamp);

  const S = escala;
  const trilhoIni = trilhoFrame >= 0 ? trilhoFrame : (nP > 0 ? pecaFrames[0] - VOO : 0);
  const tTrilho = temOrigem || origem === "trilho"
    ? interpolate(frame, [trilhoIni, trilhoIni + 16], [0, 1], { ...clamp, easing: OUT }) : 0;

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
          rx={((VW * S) / 1920) * 100 * 0.76}
          ry={((VH * S) / 1080) * 100 * 0.8}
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
            <GlowDefs id="encGlow" std={4} />
            <GlowDefs id="encForte" std={8} />
          </defs>

          {pasto > 0.01 && (
            <g opacity={pasto * 0.55}>
              {Array.from({ length: 18 }, (_, k) => {
                const cx = 130 + (k % 6) * 200;
                const cy = 110 + Math.floor(k / 6) * 195;
                const perto = Math.abs(cx - BX) < BW / 2 + 62 && Math.abs(cy - BY) < BH / 2 + 62;
                if (perto) return null;
                return (
                  <g key={`p${k}`} opacity={1 - pastoSo}>
                    <rect x={cx - 46} y={cy - 44} width={92} height={88} rx={10}
                      fill="none" stroke={corPrimaria} strokeWidth={2.2} opacity={0.7} />
                    <Glifo nome={corpoGlifo} cor={corPrimaria} tam={54} x={cx} y={cy} opacidade={0.7} />
                  </g>
                );
              })}
            </g>
          )}

          {arestasLigamFrame >= 0 && (
            <g>
              {pontas.map((p, k) => {
                const t = interpolate(arestas, [k * 0.16, 0.55 + k * 0.15], [0, 1], clamp);
                const xe = BX + (p.x - BX) * t;
                const ye = BY + (p.y - BY) * t;
                return (
                  <g key={`a${k}`}>
                    <path d={`M ${BX} ${BY} L ${xe} ${ye}`} stroke={corSinal} strokeWidth={2.8}
                      opacity={0.9 * t} fill="none" strokeLinecap="round" />
                    <circle cx={p.x} cy={p.y} r={13} fill="rgba(11,13,18,0.9)"
                      stroke={t > 0.9 ? corSinal : "#6D7B8D"} strokeWidth={2.8}
                      filter={t > 0.9 ? "url(#encGlow)" : undefined} />
                  </g>
                );
              })}
            </g>
          )}

          {temOrigem && frame >= origemFrame - 1 && (() => {
            const sp = spring({ frame: frame - origemFrame, fps, config: { damping: 13, mass: 0.7, stiffness: 170 } });
            const sc = interpolate(sp, [0, 1], [0.4, 1], clamp) * (1 + 0.03 * Math.sin(frame * 0.1));
            const o = interpolate(frame - origemFrame, [0, 8], [0, 1], clamp);
            return (
              <g opacity={o}>
                {tTrilho > 0.01 && (() => {
                  const x0 = OX - lado * 96;
                  const total = -lado * (Math.abs(OX - BX) - 96 - BW / 2);
                  return (
                    <>
                      <path d={`M ${x0} ${OY} L ${x0 + total * tTrilho} ${OY}`}
                        stroke="#7E8DA0" strokeWidth={3.2} fill="none" strokeLinecap="round" opacity={0.8} />
                      {luz > 0.01 && (
                        <path d={`M ${x0} ${OY} L ${x0 + total * tTrilho * luz} ${OY}`}
                          stroke={corSinal} strokeWidth={5} fill="none" strokeLinecap="round" />
                      )}
                    </>
                  );
                })()}
                <g transform={`translate(${OX} ${OY}) scale(${sc})`}>
                  <circle r={88} fill="rgba(11,13,18,0.88)" stroke={corPrimaria} strokeWidth={3.4} filter="url(#encGlow)" />
                  <Glifo nome={origemGlifo} cor={corPrimaria} tam={112} x={0} y={0} filtro="url(#encGlow)" />
                </g>
              </g>
            );
          })()}

          {tetoGlifo && frame >= tetoFrame - 1 && (() => {
            const sp = spring({ frame: frame - tetoFrame, fps, config: { damping: 13, mass: 0.7, stiffness: 160 } });
            const o = interpolate(frame - tetoFrame, [0, 8], [0, 1], clamp);
            const sc = interpolate(sp, [0, 1], [0.4, 1], clamp);
            const dy = interpolate(sp, [0, 1], [-46, 0], clamp);
            return (
              <g opacity={o}>
                {Array.from({ length: nS }, (_, i) => {
                  const s = slot(i);
                  const t = interpolate(frame, [tetoFrame + 6 + i * 4, tetoFrame + 22 + i * 4], [0, 1], { ...clamp, easing: OUT });

                  const oc = i < nP && frame >= pecaFrames[i];
                  const ph = ((frame - tetoFrame) * 0.035 + i * 0.33) % 1;
                  return (
                    <g key={`tl${i}`}>
                      <path d={`M ${s.x} ${186} L ${s.x} ${186 + (s.y - 186) * t}`}
                        stroke={corPrimaria} strokeWidth={2.2} opacity={0.55} fill="none" />
                      {oc && t > 0.95 && (
                        <circle cx={s.x} cy={186 + (s.y - 186) * ph} r={6} fill={corSinal} filter="url(#encGlow)" opacity={0.9} />
                      )}
                    </g>
                  );
                })}
                <g transform={`translate(${BX} ${130 + dy}) scale(${sc})`}>
                  <Glifo nome={tetoGlifo} cor={corPrimaria} tam={140} x={0} y={0} filtro="url(#encGlow)" />
                </g>
              </g>
            );
          })()}

          {corpoVis && (
            <g transform={`translate(${BX} ${BY + caiY}) scale(${corpoEscala})`} opacity={corpoOp}>
              {caiT > 0.02 && caiT < 1 && (
                <path d={`M 0 ${saiPor === "cima" ? 60 : -60} V ${saiPor === "cima" ? 520 : -520}`}
                  stroke={corSinal} strokeWidth={5} opacity={0.35 * (1 - caiT)} strokeLinecap="round" />
              )}
              {corpoRedondo ? (
                <circle r={BH / 2} fill="rgba(11,13,18,0.9)" stroke={corPrimaria} strokeWidth={3.8}
                  filter={luz > 0.05 ? "url(#encForte)" : "url(#encGlow)"} opacity={0.55 + 0.45 * luz} />
              ) : (
                <>
                  {abertura < 0.16 && (
                    <rect x={-BW / 2} y={(-BH / 2) * aberto} width={BW} height={BH * aberto} rx={22}
                      fill="rgba(11,13,18,0.9)" stroke={corPrimaria} strokeWidth={3.8}
                      filter={luz > 0.05 ? "url(#encForte)" : "url(#encGlow)"}
                      opacity={(0.55 + 0.45 * luz) * (1 - abertura / 0.16)} />
                  )}
                  {abertura > 0.001 && (
                    <>
                      <rect x={-BW / 2} y={-BH / 2} width={BW / 2 + 20} height={BH} rx={22}
                        fill="rgba(11,13,18,0.9)" stroke={corPrimaria} strokeWidth={3.8}
                        filter="url(#encForte)" opacity={Math.min(1, abertura / 0.16)}
                        transform={`translate(${-abertura * 86} 0)`} />
                      <rect x={-20} y={-BH / 2} width={BW / 2 + 20} height={BH} rx={22}
                        fill="rgba(11,13,18,0.9)" stroke={corPrimaria} strokeWidth={3.8}
                        filter="url(#encForte)" opacity={Math.min(1, abertura / 0.16)}
                        transform={`translate(${abertura * 86} 0)`} />
                    </>
                  )}
                  {abertura > 0.02 && (
                    <g>
                      <rect x={-abertura * 74} y={-BH / 2 + 12} width={abertura * 148} height={BH - 24} rx={6}
                        fill={corSinal} opacity={0.16 * abertura} />
                      <circle r={16 * abertura} cx={0} cy={0} fill={corSinal} filter="url(#encForte)" opacity={abertura} />
                    </g>
                  )}
                </>
              )}
              {nP > 0 && nS > 1 && abertura < 0.3 && (
                <g opacity={0.9}>
                  {Array.from({ length: nP }, (_, k) => {
                    const larg = Math.min(corpoRedondo ? 150 : BW * 0.64, BW * 0.64);
                    const w = larg / nP - 6;
                    const x = -larg / 2 + k * (larg / nP);
                    const on = k < Math.round(luz * nP);
                    return (
                      <rect key={`md${k}`} x={x} y={BH / 2 - 30} width={w} height={9} rx={4}
                        fill={on ? corSinal : "none"} stroke={on ? "none" : "#6D7B8D"} strokeWidth={2}
                        opacity={on ? 0.95 : 0.6} filter={on ? "url(#encGlow)" : undefined} />
                    );
                  })}
                </g>
              )}
              {corpoGlifo && arranjo !== "grade" && abertura < 0.5 ? (
                <g transform={`scale(1 ${aberto})`} opacity={(1 - abertura * 2) * (0.42 + 0.58 * (nP > 0 ? luz : 1))}>
                  <Glifo nome={corpoGlifo} cor={corPrimaria} tam={158} x={0} y={0} filtro="url(#encGlow)" />
                </g>
              ) : null}
            </g>
          )}

          <g opacity={1 - recolhido}
            transform={`translate(0 ${caiY * 0.85}) translate(${BX} ${BY}) scale(${1 - 0.82 * recolhido}) translate(${-BX} ${-BY})`}>
            {Array.from({ length: nS }, (_, si) => {
              const s = slot(si);
              const dono = pecaFrames.findIndex((_, i) => slotDaPeca(i) === si && frame >= pecaFrames[i] - vooDe(i));
              const ocupado = dono >= 0 && frame >= pecaFrames[dono];
              const resp = 1 + 0.09 * Math.sin(frame * 0.13 + si * 1.7);
              const oS = interpolate(frame - slotsDesde - si * 5, [0, 8], [0, 1], clamp);
              if (oS <= 0.01) return null;
              if (arranjo === "grade") {
                return (
                  <rect key={`sl${si}`} x={s.x - 33} y={s.y - 30} width={66} height={60} rx={7}
                    fill="none" stroke={ocupado ? corPrimaria : "#8A98AA"} strokeWidth={ocupado ? 3 : 2.6}
                    strokeDasharray={ocupado ? undefined : "10 8"} opacity={(ocupado ? 0.95 : 0.85) * oS} />
                );
              }
              if (arranjo === "escada") {
                return (
                  <circle key={`sl${si}`} cx={s.x} cy={s.y} r={7 * resp} fill="none"
                    stroke={ocupado ? corPrimaria : "#8A98AA"} strokeWidth={2.4} opacity={0.8 * oS} />
                );
              }
              return (
                <g key={`sl${si}`}>
                  <circle cx={s.x} cy={s.y} r={RS * (ocupado ? 1 : resp)} fill="none"
                    stroke={ocupado ? corPrimaria : "#8A98AA"} strokeWidth={ocupado ? 3 : 2.6}
                    strokeDasharray={ocupado ? undefined : "11 9"} opacity={(ocupado ? 0.95 : 0.85) * oS} />
                </g>
              );
            })}

            {forjaFrame >= 0 && frame >= forjaFrame - 1 && (() => {
              const s = slot(0);
              const ang = -90 + 360 * forja;
              const r = RS + 16;
              const rad = (a: number) => (a * Math.PI) / 180;
              const arco = `M ${s.x + r * Math.cos(rad(-90))} ${s.y + r * Math.sin(rad(-90))} A ${r} ${r} 0 ${forja > 0.5 ? 1 : 0} 1 ${s.x + r * Math.cos(rad(ang))} ${s.y + r * Math.sin(rad(ang))}`;
              return (
                <g>
                  {forja < 1 && (
                    <>
                      <path d={arco} fill="none" stroke={corSinal} strokeWidth={4.4} strokeLinecap="round" filter="url(#encForte)" />
                      <circle cx={s.x + r * Math.cos(rad(ang))} cy={s.y + r * Math.sin(rad(ang))} r={7} fill={corSinal} filter="url(#encForte)" />
                    </>
                  )}
                  {forjado && (
                    <g>
                      <circle cx={s.x} cy={s.y} r={RS + 16} fill="none" stroke={corPrimaria} strokeWidth={3.4} filter="url(#encForte)" />
                      <circle cx={s.x} cy={s.y} r={RS - 6} fill={corSinal} opacity={0.22 + 0.12 * Math.sin(frame * 0.16)} />
                      <Glifo nome="agente" cor={corSinal} tam={54} x={s.x} y={s.y} filtro="url(#encGlow)" />
                    </g>
                  )}
                </g>
              );
            })()}

            {pecaFrames.map((pf, i) => {
              const si = slotDaPeca(i);
              const s = slot(si);
              const p0 = partida(i);
              if (frame < pf - vooDe(i)) return null;
              const arrancada = trocaSlot >= 0 && i !== nP - 1 && si === trocaSlot && frame >= arrancaEm;
              const tSai = arrancada ? interpolate(frame, [arrancaEm, arrancaEm + 9], [0, 1], { ...clamp, easing: SUCK }) : 0;
              if (tSai >= 1) return null;
              const t = interpolate(spring({ frame: frame - (pf - vooDe(i)), fps, config: { damping: 12, mass: 0.55, stiffness: 175 } }), [0, 1], [0, 1], clamp);
              const ease = origem === "dentro" ? interpolate(frame, [pf - vooDe(i), pf], [0, 1], { ...clamp, easing: SUCK }) : t;
              const x = p0.x + (s.x - p0.x) * ease;
              const y = p0.y + (s.y - p0.y) * ease - tSai * 220;
              const travou = frame >= pf && !arrancada;
              const pop = travou
                ? interpolate(spring({ frame: frame - pf, fps, config: { damping: 9, mass: 0.5, stiffness: 240 } }), [0, 0.5, 1], [1, 1.28, 1], clamp)
                : 1;
              const borrao = ease > 0.02 && ease < 0.94 ? 1 : 0;
              const g = pecaGlifos[i] ?? "";
              return (
                <g key={`pc${i}`} opacity={(1 - tSai) * interpolate(frame - (pf - vooDe(i)), [0, 5], [0, 1], clamp)}>
                  {borrao > 0 && (
                    <path d={`M ${p0.x + (s.x - p0.x) * Math.max(0, ease - 0.16)} ${p0.y + (s.y - p0.y) * Math.max(0, ease - 0.16)} L ${x} ${y}`}
                      stroke={corSinal} strokeWidth={5} opacity={0.3} strokeLinecap="round" />
                  )}
                  {arranjo === "escada" ? (
                    <g transform={`translate(${x} ${y}) scale(${pop})`}>
                      <rect x={-42} y={-7} width={84} height={14} rx={6} fill="none"
                        stroke={travou ? corPrimaria : corSinal} strokeWidth={3.4}
                        filter={travou ? "url(#encForte)" : undefined} />
                      <circle cx={-42} cy={0} r={8} fill={travou ? corPrimaria : corSinal} />
                      {i > 0 && travou && (
                        <path d={`M -42 0 V ${62}`} stroke={corPrimaria} strokeWidth={2.6}
                          opacity={0.6} strokeLinecap="round" />
                      )}
                    </g>
                  ) : (
                    <g transform={`translate(${x} ${y}) scale(${pop})`}>
                      <circle r={RS - 2} fill="rgba(11,13,18,0.94)" stroke={travou ? corPrimaria : corSinal}
                        strokeWidth={3.2} filter={travou ? "url(#encForte)" : "url(#encGlow)"} />
                      {g ? <Glifo nome={g} cor={travou ? corPrimaria : corSinal} tam={46} x={0} y={0} />
                        : <circle r={12} fill={travou ? corPrimaria : corSinal} />}
                    </g>
                  )}
                </g>
              );
            })}

            {fantVis && (
              <g opacity={interpolate(frame - fantasmaFrame, [0, 8], [0, 1], clamp) * (0.55 + 0.45 * Math.abs(Math.sin(frame * 0.13)))}>
                <g transform={`translate(${fantSlot.x + lado * 86 * (fantasmaDesceFrame >= 0 ? 1 - fantDesce : 1)} ${fantSlot.y - (fantasmaDesceFrame >= 0 ? 96 * (1 - fantDesce) + 14 * fantDesce : 0)})`}>
                  {arranjo === "grade"
                    ? <rect x={-31} y={-28} width={62} height={56} rx={7} fill="none" stroke={corAlerta} strokeWidth={3} strokeDasharray="9 8" />
                    : <circle r={RS - 2} fill="none" stroke={corAlerta} strokeWidth={3} strokeDasharray="9 8" />}
                  {fantDesce > 0.6 && (
                    <rect x={-4} y={-11} width={8} height={22} fill={corAlerta}
                      opacity={frame % 20 < 10 ? 0.95 : 0.15} />
                  )}
                </g>
              </g>
            )}

            {pecaRotulos.map((r, i) => {
              if (!r || frame < pecaFrames[i] - 4) return null;
              const s = slot(slotDaPeca(i));
              const o = interpolate(frame - (pecaFrames[i] - 4), [0, 8], [0, 1], clamp);
              const antes = pecaRotulos.slice(0, i).filter(Boolean).length;
              let tx = s.x, ty = s.y + 54, anc: "start" | "middle" | "end" = "middle";
              if (arranjo === "coluna") { tx = s.x + lado * 52; ty = s.y + rotFS * 0.34; anc = espelhado ? "start" : "end"; }
              else if (arranjo === "linha") { ty = s.y - 50; }
              else { ty = BY + BH / 2 + 52 + antes * rotFS * 1.3; }
              return (
                <text key={`rt${i}`} x={tx} y={ty} textAnchor={anc} opacity={o}
                  fontFamily={SANS} fontWeight={800} fontSize={rotFS} fill={corPrimaria}
                  stroke="#000" strokeWidth={rotFS * 0.17} paintOrder="stroke">{r}</text>
              );
            })}
          </g>

          {saiPor !== "" && caiT > 0.25 && (
            <g opacity={(0.45 + 0.55 * Math.abs(Math.sin(frame * 0.2))) * Math.min(1, caiT * 2)}>
              <path
                d={saiPor === "cima"
                  ? `M ${BX - 34} 62 L ${BX} 22 L ${BX + 34} 62`
                  : `M ${BX - 34} ${VH - 62} L ${BX} ${VH - 22} L ${BX + 34} ${VH - 62}`}
                fill="none" stroke={corSinal} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round"
                filter="url(#encForte)" />
            </g>
          )}
        </svg>
      </div>

      <Flash opacity={flash * 0.18} color={corSinal}
        at={atTop ? `${((padLeft + (VW * S) / 2) / 1920) * 100}% ${((padTop + (VH * S) / 2) / 1080) * 100}%` : "50% 50%"} />
    </AbsoluteFill>
  );
};

export const encaixaNoCorpoDefaults: Props = {
  pecaFrames: [12, 75, 92],
  pecaRotulos: ["CLAUDE CODE", "CODEX", "GEMINI"],
  pecaGlifos: ["plugue", "chip", "capsula"],
  corpoGlifo: "chassi",
  corpoFrame: 0,
  corpoAbreFrame: -1,
  encaixes: 4,
  arranjo: "coluna",
  corpoAcendePor: "peca",
  origem: "fora",
  origemGlifo: "",
  origemFrame: 0,
  trilhoFrame: -1,
  espelhado: false,
  tetoGlifo: "",
  tetoFrame: 0,
  trocaSlot: -1,
  forjaFrame: -1,
  arestasLigamFrame: -1,
  fantasmaFrame: 136,
  fantasmaDesceFrame: -1,
  pastoFrames: [],
  abreFrame: -1,
  recolheFrame: -1,
  saiPor: "",
  impactFrame: 92,
  durF: 147,
  transparent: false,
  anchor: "center",
  padTop: 172,
  padLeft: 120,
  scrim: 0,
  escala: 1,
  corPrimaria: KIN.gold,
  corSinal: KIN.cyan,
  corAlerta: KIN.red,
};

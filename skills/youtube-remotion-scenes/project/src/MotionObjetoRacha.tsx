import React from "react";
import {
  AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, PISO, Ricochet, Scrim, SNAP, useImpact } from "./fx";
import { Glifo } from "./glifosV2";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const objetoRachaSchema = z.object({
  arranjo: z.enum(["corpo", "pilha", "fluxo"]),
  objetoGlifo: z.string(),
  destinoGlifo: z.string(),
  sobraGlifo: z.string(),
  corpoTam: z.number(),
  linhasCorpo: z.number(),
  cursor: z.boolean(),

  pecaFrames: z.array(z.number()),
  pecaRotulos: z.array(z.string()),
  pecaGlifos: z.array(z.string()),
  rupturas: z.array(z.string()),

  rupturaCorpo: z.string(),
  forcaGlifo: z.string(),
  forcaRotulo: z.string(),
  forcaEntraFrame: z.number(),
  forcaTravaFrame: z.number(),
  forcaCortaFrame: z.number(),
  forcaPos: z.number(),

  rachaFrame: z.number(),
  pedacos: z.number(),
  reorganizaFrame: z.number(),
  trocaIdx: z.number(),
  alertaFrame: z.number(),
  travaNoMeio: z.boolean(),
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
type Props = z.infer<typeof objetoRachaSchema>;

const VBOX = {
  corpo: { w: 1000, h: 720 },
  pilha: { w: 520, h: 700 },
  fluxo: { w: 1400, h: 540 },
} as const;

const C = { cx: 500, base: 645, teto: 40 };
const cyDe = (tam: number) => C.base - tam * 0.36;
const topoDe = (tam: number) => C.base - tam * 0.71;
const yForca = (pos: number) => C.base - (C.base - C.teto) * pos;

const P = { cx: 260, baseY: 610, baseTam: 190, bw: 360, bh: 88, passo: 96, y0: 470 };

const F = { ox: 140, dx: 1270, y: 270, tam: 240, saiX: 292, chegaX: 1160, faixa: 158 };

const REEL = ["3", "8", "1", "5", "9", "2", "7", "4"];
const REEL_PASSO = 96;

export const MotionObjetoRacha: React.FC<Props> = ({
  arranjo, objetoGlifo, destinoGlifo, sobraGlifo, corpoTam, linhasCorpo, cursor,
  pecaFrames, pecaRotulos, pecaGlifos, rupturas,
  rupturaCorpo, forcaGlifo, forcaRotulo, forcaEntraFrame, forcaTravaFrame, forcaCortaFrame, forcaPos,
  rachaFrame, pedacos, reorganizaFrame, trocaIdx, alertaFrame, travaNoMeio,
  impactFrame, durF, transparent, anchor, padTop, padLeft, scrim, escala,
  corPrimaria, corSinal, corAlerta,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: transparent ? 1.6 : 3.0, pulse: 0,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(8, durF - SAIDA);
  const op = interpolate(frame, [0, 6, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const VW = VBOX[arranjo].w;
  const VH = VBOX[arranjo].h;
  const S = escala * (atTop ? 0.78 : 1);

  const minTxt = PISO / S;
  const txt = (base: number) => Math.max(base, minTxt);

  const emAlerta = alertaFrame >= 0 && frame >= alertaFrame;
  const corObj = emAlerta ? corAlerta : corPrimaria;
  const quebrou = rachaFrame >= 0 && frame >= rachaFrame;

  const cy = cyDe(corpoTam);
  const topo = topoDe(corpoTam);
  const nP = Math.max(1, pecaFrames.length);

  const rev = pecaFrames.reduce(
    (acc, f, i) => Math.max(acc, interpolate(frame - f, [0, 10], [0, (i + 1) / nP], clamp)),
    0,
  );
  const ultimo = pecaFrames.length ? pecaFrames[pecaFrames.length - 1] : 0;
  const construindo = cursor && frame < ultimo + 16;
  const jitter = construindo ? Math.sin(frame * 2.4) * 2.4 : 0;
  const tremor = quebrou ? 0 : (emAlerta ? Math.sin(frame * 0.9) * 2.0 : 0);

  const bate = forcaTravaFrame >= 0
    ? interpolate(frame - forcaTravaFrame, [0, 7], [1, 0], clamp) * (frame >= forcaTravaFrame ? 1 : 0)
    : 0;
  const bateX = bate ? Math.sin(frame * 3.3) * 7 * bate : 0;

  const fisIni = forcaTravaFrame >= 0 && rachaFrame > forcaTravaFrame + 6 ? forcaTravaFrame : -1;
  const fis = fisIni >= 0
    ? interpolate(frame - fisIni, [0, Math.max(8, rachaFrame - fisIni)], [0, 1], clamp)
    : 0;

  const barra = forcaGlifo === "regua" || forcaGlifo === "lamina";
  const yF = yForca(forcaPos);
  const yBarra = forcaEntraFrame >= 0
    ? interpolate(frame - forcaEntraFrame,
        [0, Math.max(8, forcaTravaFrame - forcaEntraFrame)], [C.teto - 150, yF],
        { ...clamp, easing: SNAP })
    : yF;
  const varre = forcaCortaFrame >= 0
    ? interpolate(frame - forcaCortaFrame, [0, 15], [0, 235], { ...clamp, easing: OUT })
    : 0;
  const gume = forcaCortaFrame >= 0
    ? interpolate(frame - forcaCortaFrame, [0, 4, 15], [0, 1, 0], clamp)
    : 0;

  const instTrava = forcaTravaFrame >= 0 && frame >= forcaTravaFrame;
  const instIn = forcaEntraFrame >= 0
    ? interpolate(spring({ frame: frame - forcaEntraFrame, fps, config: { damping: 12, mass: 0.6, stiffness: 200 } }),
        [0, 1], [0, 1], clamp)
    : 0;
  const instPop = instTrava
    ? interpolate(spring({ frame: frame - forcaTravaFrame, fps, config: { damping: 9, mass: 0.5, stiffness: 240 } }),
        [0, 0.5, 1], [1, 1.24, 1], clamp)
    : 1;
  const giro = instTrava
    ? forcaTravaFrame * 13 + (frame - forcaTravaFrame) * 1.1
    : frame * 13;

  const camadaDe = (i: number) => {
    if (arranjo !== "pilha") return i;
    if (i === trocaIdx) return 1;
    let c = 0;
    for (let k = 0; k < i; k++) if (k !== trocaIdx) c++;
    return c;
  };
  const nCamadas = pecaFrames.length - (trocaIdx >= 0 ? 1 : 0);

  const substituida = trocaIdx >= 0
    ? pecaFrames.findIndex((_, i) => i !== trocaIdx && camadaDe(i) === 1)
    : -1;
  const inclina = Math.min(6.5, Math.max(0, (rev * nCamadas - 1)) * 1.5);

  const BOXW = VW;
  const BOXH = VH;

  const Rotulo: React.FC<{
    x: number; y: number; s: number; cor: string; children: string; ancora?: "middle" | "start";
    o?: number;
  }> = ({ x, y, s, cor, children, ancora = "middle", o = 1 }) => (
    <text x={x} y={y} textAnchor={ancora} fontFamily={SANS} fontWeight={800} fontSize={s}
      fill={cor} stroke="#000" strokeWidth={s * 0.17} paintOrder="stroke" opacity={o}>
      {children}
    </text>
  );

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
          rx={((BOXW * S) / 1920) * 100 * 0.72}
          ry={((BOXH * S) / 1080) * 100 * 0.78}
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
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}
          style={{ display: "block", overflow: "visible" }}>
          <defs>
            <GlowDefs id="orGlow" std={4} />
            <GlowDefs id="orForte" std={8} />
            <clipPath id="orRev">
              <rect x={-200} y={C.base - rev * (C.base - topo + 60)} width={VW + 400}
                height={rev * (C.base - topo + 60) + 20} />
            </clipPath>
            {Array.from({ length: Math.max(1, pedacos) }, (_, i) => {
              const h = (C.base - topo + 80) / Math.max(1, pedacos);
              return (
                <clipPath id={`orBanda${i}`} key={i}>
                  <rect x={-300} y={topo - 40 + i * h} width={VW + 600} height={h} />
                </clipPath>
              );
            })}
            <clipPath id="orReel"><rect x={-34} y={-48} width={68} height={96} /></clipPath>
            <clipPath id="orMeia0"><rect x={-300} y={-300} width={300} height={900} /></clipPath>
            <clipPath id="orMeia1"><rect x={0} y={-300} width={300} height={900} /></clipPath>
          </defs>

          {arranjo === "corpo" && (
            <g transform={`translate(${bateX} ${tremor})`}>
              {barra && (
                <g opacity={0.34 + 0.06 * Math.sin(frame * 0.14)}>
                  <path d={`M ${C.cx - 396} ${C.teto} V ${C.base}`} stroke={corSinal} strokeWidth={3} />
                  {Array.from({ length: 12 }, (_, i) => (
                    <path key={i} d={`M ${C.cx - 396} ${C.teto + i * ((C.base - C.teto) / 11)} H ${C.cx - 396 + (i % 3 === 0 ? 26 : 14)}`}
                      stroke={corSinal} strokeWidth={3} />
                  ))}
                </g>
              )}
              {!quebrou ? (
                <g clipPath="url(#orRev)"
                  transform={`translate(${jitter} 0) rotate(${cursor ? -1.5 : 0} ${C.cx} ${cy})`}>
                  {cursor && (
                    <g opacity={0.32} transform="translate(5 4)">
                      <Glifo nome={objetoGlifo} cor={corObj} tam={corpoTam} x={C.cx} y={cy} peso={1.5} />
                    </g>
                  )}
                  <g filter="url(#orGlow)">
                    <Glifo nome={objetoGlifo} cor={corObj} tam={corpoTam} x={C.cx} y={cy} peso={2.0} />
                  </g>
                  {Array.from({ length: Math.max(0, linhasCorpo) }, (_, i) => {
                    const y = cy - corpoTam * 0.05 + i * corpoTam * 0.062;
                    const w = corpoTam * (0.30 - (i % 3) * 0.07);
                    return (
                      <path key={i} d={`M ${C.cx - corpoTam * 0.18} ${y} H ${C.cx - corpoTam * 0.18 + w}`}
                        stroke={corObj} strokeWidth={corpoTam * 0.015} strokeLinecap="round" opacity={0.6} />
                    );
                  })}
                  {fis > 0.01 && (
                    <path
                      d={`M ${C.cx + corpoTam * 0.30} ${topo + corpoTam * 0.05} L ${C.cx + corpoTam * 0.10} ${cy - corpoTam * 0.06} L ${C.cx + corpoTam * 0.20} ${cy + corpoTam * 0.02} L ${C.cx - corpoTam * 0.08} ${C.base - corpoTam * 0.10}`}
                      fill="none" stroke={corAlerta} strokeWidth={corpoTam * 0.011} strokeLinecap="round"
                      pathLength={1} strokeDasharray={1} strokeDashoffset={1 - fis}
                      filter="url(#orGlow)" />
                  )}
                </g>
              ) : (
                Array.from({ length: Math.max(1, pedacos) }, (_, i) => {
                  const p = spring({ frame: frame - rachaFrame - i * 3, fps,
                    config: { damping: 14, mass: 0.7, stiffness: 85 } });
                  const dir = i % 2 ? 1 : -1;
                  const some = reorganizaFrame >= 0
                    ? interpolate(frame - reorganizaFrame, [0, 10], [1, 0], clamp) : 1;
                  const fade = interpolate(p, [0, 0.5, 1], [1, 0.95, 0], clamp) * some;
                  if (fade <= 0.01) return null;

                  const sobe = rupturaCorpo === "evapora";
                  const tx = sobe ? dir * 26 * p : dir * (46 + i * 44) * p;
                  const ty = sobe ? -240 * p : 300 * p * p + 34 * p;
                  const rot = sobe ? dir * 4 * p : dir * (10 + i * 7) * p;
                  return (
                    <g key={i} clipPath={`url(#orBanda${i})`} opacity={fade * (sobe ? 1 - p * 0.7 : 1)}
                      transform={`translate(${tx} ${ty}) rotate(${rot} ${C.cx} ${cy}) scale(${sobe ? 1 + 0.28 * p : 1})`}
                      style={{ transformOrigin: `${C.cx}px ${cy}px` }}>
                      <g filter="url(#orGlow)">
                        <Glifo nome={objetoGlifo} cor={corObj} tam={corpoTam} x={C.cx} y={cy} peso={2.0} />
                      </g>
                      {Array.from({ length: Math.max(0, linhasCorpo) }, (_, k) => {
                        const y = cy - corpoTam * 0.05 + k * corpoTam * 0.062;
                        const w = corpoTam * (0.30 - (k % 3) * 0.07);
                        return (
                          <path key={k} d={`M ${C.cx - corpoTam * 0.18} ${y} H ${C.cx - corpoTam * 0.18 + w}`}
                            stroke={corObj} strokeWidth={corpoTam * 0.015} strokeLinecap="round" opacity={0.36} />
                        );
                      })}
                    </g>
                  );
                })
              )}

              {reorganizaFrame >= 0 && frame >= reorganizaFrame &&
                Array.from({ length: Math.max(1, pedacos) }, (_, i) => {
                  const f0 = reorganizaFrame + i * 9;
                  const p = spring({ frame: frame - f0, fps,
                    config: { damping: 11, mass: 0.5, stiffness: 210 } });
                  if (p <= 0.01) return null;
                  const x = C.cx - corpoTam * 0.32 + i * corpoTam * 0.20;
                  const y = topo + corpoTam * 0.03 + i * corpoTam * 0.19;
                  return (
                    <g key={`r${i}`} opacity={Math.min(1, p * 1.6)}
                      transform={`translate(${x} ${y}) scale(${interpolate(p, [0, 0.6, 1], [0.5, 1.12, 1], clamp)})`}>
                      <g filter="url(#orGlow)">
                        <Glifo nome={objetoGlifo || "balao"} cor={corSinal} tam={corpoTam * 0.42} x={0} y={0} peso={2.3} />
                      </g>
                      <path d={`M ${-corpoTam * 0.11} ${-corpoTam * 0.02} H ${corpoTam * 0.07}`}
                        stroke={corSinal} strokeWidth={corpoTam * 0.017} strokeLinecap="round" opacity={0.65} />
                    </g>
                  );
                })}

              {cursor && frame < ultimo + 20 && (
                <g>
                  <rect x={C.cx - corpoTam * 0.34} y={topo - corpoTam * 0.16} width={corpoTam * 0.035}
                    height={corpoTam * 0.075}
                    fill={corSinal} opacity={Math.floor(frame / 5) % 2 ? 0.95 : 0.25} />
                  {pecaFrames.map((f, i) => {
                    const t = interpolate(frame - f, [0, 12], [0, 1], { ...clamp, easing: OUT });
                    if (t <= 0.01 || t >= 1) return null;
                    return (
                      <g key={i} opacity={1 - t}>
                        {[0, 1, 2].map((k) => (
                          <path key={k}
                            d={`M ${C.cx - corpoTam * 0.29 + k * corpoTam * 0.025} ${topo - corpoTam * 0.10 + t * corpoTam * (0.20 + k * 0.05)} H ${C.cx - corpoTam * 0.29 + k * corpoTam * 0.025 + corpoTam * (0.20 - k * 0.05)}`}
                            stroke={corSinal} strokeWidth={corpoTam * 0.011} strokeLinecap="round" />
                        ))}
                      </g>
                    );
                  })}
                </g>
              )}

              {barra && forcaEntraFrame >= 0 && (
                <g transform={`translate(${varre} ${yBarra})`}>
                  <path d={`M ${C.cx - 380} 0 H ${C.cx + 380}`} stroke={corSinal} strokeWidth={20}
                    strokeLinecap="round" opacity={0.22} />
                  <path d={`M ${C.cx - 380} 0 H ${C.cx + 380}`} stroke={corSinal} strokeWidth={7}
                    strokeLinecap="round" />
                  {Array.from({ length: 17 }, (_, i) => (
                    <path key={i} d={`M ${C.cx - 370 + i * 46} 0 V ${i % 4 === 0 ? -30 : -17}`}
                      stroke={corSinal} strokeWidth={4} strokeLinecap="round" opacity={0.8} />
                  ))}
                  {gume > 0.01 && (
                    <>
                      <path d={`M ${C.cx - 380} 6 H ${C.cx + 380}`} stroke="#FFFFFF" strokeWidth={18}
                        opacity={gume * 0.35} strokeLinecap="round" />
                      <path d={`M ${C.cx - 380} 6 H ${C.cx + 380}`} stroke="#FFFFFF" strokeWidth={4}
                        opacity={gume} strokeLinecap="round" />
                    </>
                  )}
                  {rachaFrame >= 0 && frame >= rachaFrame && rachaFrame === forcaTravaFrame &&
                    Array.from({ length: Math.max(0, pedacos - 1) }, (_, i) => (
                      <path key={i} d={`M ${C.cx - 300} ${(i + 1) * 62} H ${C.cx + 300}`}
                        stroke={corSinal} strokeWidth={3} strokeDasharray="14 12"
                        opacity={interpolate(frame - rachaFrame, [0, 8, 30], [0, 0.75, 0], clamp)} />
                    ))}
                  {forcaRotulo ? (
                    <g transform={`translate(${C.cx + 292} ${-txt(66) * 0.55 - 22})`}>
                      <Rotulo x={0} y={0} s={txt(66)} cor={corSinal}>{forcaRotulo}</Rotulo>
                      <path d={`M 0 ${14} V ${txt(66) * 0.34}`} stroke={corSinal} strokeWidth={5} />
                    </g>
                  ) : null}
                </g>
              )}

              {!barra && forcaGlifo && forcaEntraFrame >= 0 && instIn > 0.01 && (
                <g transform={`translate(${C.cx + corpoTam * 0.50} ${cy - corpoTam * 0.20}) scale(${instIn * instPop})`}>
                  <circle r={corpoTam * 0.24} fill="none" stroke={corSinal} strokeWidth={6}
                    strokeDasharray="24 18" opacity={instTrava ? 0.6 : 1}
                    transform={`rotate(${giro})`} />
                  <g filter="url(#orGlow)">
                    <Glifo nome={forcaGlifo} cor={instTrava ? corAlerta : corSinal} tam={corpoTam * 0.34}
                      x={0} y={-corpoTam * 0.01} peso={2.1} />
                  </g>
                  {forcaRotulo && instTrava ? (
                    <Rotulo x={0} y={txt(corpoTam * 0.15) + corpoTam * 0.14} s={txt(corpoTam * 0.15)}
                      cor={corAlerta}>{forcaRotulo}</Rotulo>
                  ) : null}
                  {!instTrava && (
                    <path d={`M ${-corpoTam * 0.145} 0 A ${corpoTam * 0.145} ${corpoTam * 0.145} 0 0 1 ${corpoTam * 0.145} 0`}
                      fill="none" stroke={corSinal} strokeWidth={7} strokeLinecap="round"
                      opacity={0.9} transform={`rotate(${-giro * 2.4})`} />
                  )}
                </g>
              )}
            </g>
          )}

          {arranjo === "pilha" && (
            <g>
              {sobraGlifo ? (
                <g filter="url(#orGlow)"
                  opacity={quebrou ? 0.65 + 0.35 * Math.abs(Math.sin(frame * 0.55)) : 1}
                  transform={`translate(0 ${quebrou ? 0 : Math.min(14, rev * nCamadas * 4)}) scale(${1 + 0.012 * Math.sin(frame * 0.13)})`}
                  style={{ transformOrigin: `${P.cx}px ${P.baseY}px` }}>
                  <Glifo nome={sobraGlifo} cor={quebrou ? corPrimaria : corPrimaria}
                    tam={P.baseTam} x={P.cx} y={P.baseY} peso={1.9} />
                  {quebrou && (
                    <>
                      <path d={`M ${P.cx - 52} ${P.baseY - 30} L ${P.cx + 20} ${P.baseY + 14}`}
                        stroke={corAlerta} strokeWidth={4} opacity={0.75} />
                      <path d={`M ${P.cx + 10} ${P.baseY - 44} L ${P.cx + 54} ${P.baseY - 8}`}
                        stroke={corAlerta} strokeWidth={3} opacity={0.6} />
                    </>
                  )}
                </g>
              ) : null}

              <g transform={`rotate(${quebrou ? 0 : inclina + (emAlerta ? Math.sin(frame * 0.85) * 2.4 : Math.sin(frame * 0.5) * 0.55)} ${P.cx} ${P.baseY - 60})`}>
                {pecaFrames.map((f0, i) => {
                  const troca = i === trocaIdx;
                  const cam = camadaDe(i);
                  const y = P.y0 - cam * P.passo;
                  const p = spring({ frame: frame - f0, fps,
                    config: { damping: 13, mass: 0.7, stiffness: 190 } });
                  if (p <= 0.005) return null;

                  const off = cam === 0 ? 0 : (cam % 2 ? 1 : -1) * (7 + cam * 5);
                  const cai = quebrou
                    ? spring({ frame: frame - rachaFrame - i * 2, fps,
                        config: { damping: 15, mass: 0.6, stiffness: 70 } })
                    : 0;

                  const arranca = i === substituida && frame >= pecaFrames[trocaIdx]
                    ? spring({ frame: frame - pecaFrames[trocaIdx], fps,
                        config: { damping: 16, mass: 0.6, stiffness: 95 } })
                    : 0;
                  const dir = i % 2 ? 1 : -1;
                  const opB = quebrou
                    ? interpolate(cai, [0, 0.55, 1], [1, 0.9, 0], clamp)
                    : interpolate(arranca, [0, 0.45, 1], [1, 0.75, 0], clamp);
                  if (opB <= 0.01) return null;
                  const cor = emAlerta ? corAlerta : corPrimaria;
                  const entra = interpolate(p, [0, 1], [-300, 0], clamp);
                  const rot = quebrou ? dir * (26 + i * 16) * cai : 34 * arranca;
                  return (
                    <g key={i} opacity={opB}
                      transform={`translate(${off + dir * (108 + i * 36) * cai + 300 * arranca} ${entra + 560 * cai * cai + 70 * arranca * arranca}) rotate(${rot} ${P.cx} ${y})`}>
                      <rect x={P.cx - P.bw / 2} y={y - P.bh / 2} width={P.bw} height={P.bh} rx={7}
                        fill="rgba(11,13,18,0.55)" stroke={cor} strokeWidth={4.6}
                        filter="url(#orGlow)" />
                      <path d={`M ${P.cx - P.bw / 2 + 20} ${y + P.bh / 2 - 12} H ${P.cx + P.bw / 2 - 20}`}
                        stroke={cor} strokeWidth={2.4} opacity={0.35} />
                      {pecaGlifos[i] ? (
                        <Glifo nome={pecaGlifos[i]} cor={cor} tam={54} x={P.cx - P.bw / 2 + 44} y={y} peso={1.9} />
                      ) : null}
                      {pecaRotulos[i] ? (
                        <Rotulo x={P.cx + (pecaGlifos[i] ? 26 : 0)} y={y + txt(44) * 0.35}
                          s={txt(44)} cor={cor}>{pecaRotulos[i]}</Rotulo>
                      ) : null}
                      {troca && !quebrou && (
                        <rect x={P.cx - P.bw / 2 - 11} y={y - P.bh / 2 - 11} width={P.bw + 22}
                          height={P.bh + 22} rx={9} fill="none" stroke={corSinal} strokeWidth={4}
                          strokeDasharray="14 12"
                          opacity={interpolate(frame - f0, [0, 10, 34], [0.95, 0.7, 0], clamp)} />
                      )}
                    </g>
                  );
                })}
              </g>
            </g>
          )}

          {arranjo === "fluxo" && (
            <g>
              {pecaFrames.map((_, i) => {
                const n = pecaFrames.length;
                const lane = F.y + (i - (n - 1) / 2) * F.faixa;
                return (
                  <path key={`rota${i}`}
                    d={`M ${F.saiX} ${F.y} Q ${(F.saiX + F.chegaX) / 2} ${lane} ${F.chegaX} ${lane}`}
                    fill="none" stroke="#3A4553" strokeWidth={3} opacity={0.85} />
                );
              })}
              {objetoGlifo ? (
                <g filter="url(#orGlow)"
                  transform={`scale(${1 + 0.035 * Math.sin(frame * 0.12)})`}
                  style={{ transformOrigin: `${F.ox}px ${F.y}px` }}>
                  <Glifo nome={objetoGlifo} cor={corSinal} tam={F.tam} x={F.ox} y={F.y} peso={1.9} />
                </g>
              ) : null}
              {destinoGlifo ? (
                <g opacity={0.75}
                  transform={`scale(${1 + 0.03 * Math.sin(frame * 0.1 + 1.7)})`}
                  style={{ transformOrigin: `${F.dx}px ${F.y}px` }}>
                  <Glifo nome={destinoGlifo} cor="#7C8A9C" tam={F.tam} x={F.dx} y={F.y} peso={1.8} />
                </g>
              ) : null}

              {pecaFrames.map((f0, i) => {
                const n = pecaFrames.length;
                const lane = F.y + (i - (n - 1) / 2) * F.faixa;
                const t = interpolate(frame - f0, [0, 24], [0, 1], { ...clamp, easing: OUT });
                if (t <= 0.005) return null;
                const parada = travaNoMeio ? 0.52 : 1;
                const x = F.saiX + (F.chegaX - F.saiX) * t * parada;
                const y = F.y + (lane - F.y) * Math.min(1, t * 1.5);
                const modo = rupturas[i] || "";
                const qF = f0 + 20;
                const q = interpolate(frame - qF, [0, 16], [0, 1], clamp);
                const torto = interpolate(frame - (f0 + 22), [0, 16], [0, (i % 2 ? 1 : -1) * 13], clamp);
                const pulsa = travaNoMeio && frame > qF
                  ? 0.62 + 0.38 * Math.abs(Math.sin(frame * 0.28 + i))
                  : 1;
                const cor = q > 0.05 ? corAlerta : corSinal;

                return (
                  <g key={i} transform={`translate(${x} ${y}) rotate(${torto})`} opacity={pulsa}>
                    {modo === "embaralha" && (
                      <>
                        <rect x={-172} y={-70} width={344} height={140} rx={12}
                          fill="rgba(11,13,18,0.6)" stroke={cor} strokeWidth={3.4}
                          filter="url(#orGlow)" />
                        <Glifo nome={pecaGlifos[i] || "etiquetapreco"} cor={cor} tam={90} x={-112} y={0} peso={2} />
                        <g style={{ filter: "blur(1.6px)" }}>
                          {[0, 1, 2].map((k) => {
                            const off = ((frame * 7 + k * 41) % (REEL.length * REEL_PASSO));
                            return (
                              <g key={k} transform={`translate(${-14 + k * 74} 0)`} clipPath="url(#orReel)">
                                {REEL.concat(REEL).map((d, j) => (
                                  <text key={j} x={0} y={j * REEL_PASSO - off + 26} textAnchor="middle"
                                    fontFamily={SANS} fontWeight={800} fontSize={78} fill={cor}
                                    opacity={0.92}>{d}</text>
                                ))}
                              </g>
                            );
                          })}
                        </g>
                        {q > 0.02 && (
                          <>
                            <path d="M -186 64 L 186 -64" stroke={corAlerta} strokeWidth={20}
                              strokeLinecap="round" opacity={0.3}
                              pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, q * 2)} />
                            <path d="M -186 64 L 186 -64" stroke={corAlerta} strokeWidth={10}
                              strokeLinecap="round"
                              pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, q * 2)} />
                          </>
                        )}
                      </>
                    )}
                    {modo === "evapora" && (
                      <>
                        <g transform={`translate(0 ${-70 * q}) scale(${1 + 0.45 * q})`} opacity={1 - q}>
                          <rect x={-108} y={-70} width={216} height={140} rx={20}
                            fill="rgba(11,13,18,0.6)" stroke={cor} strokeWidth={3.4}
                            filter="url(#orGlow)" />
                          {pecaGlifos[i] ? (
                            <Glifo nome={pecaGlifos[i]} cor={cor} tam={100} x={0} y={0} peso={2} />
                          ) : (
                            <Rotulo x={0} y={txt(86) * 0.36} s={txt(86)} cor={cor}>
                              {pecaRotulos[i] || "%"}
                            </Rotulo>
                          )}
                        </g>
                        {q > 0.05 && Array.from({ length: 6 }, (_, k) => {
                          const pk = Math.min(1, Math.max(0, q * 1.4 - k * 0.09));
                          return (
                            <circle key={k} cx={-64 + k * 26} cy={-86 - pk * (74 + k * 20)}
                              r={7 - pk * 4} fill={corSinal} opacity={(1 - pk) * 0.7} />
                          );
                        })}
                      </>
                    )}
                    {modo === "racha" && (
                      <>
                        <g clipPath="url(#orMeia0)" transform={`translate(${-58 * q} ${12 * q}) rotate(${-14 * q})`}>
                          <g filter="url(#orGlow)">
                            <Glifo nome={pecaGlifos[i] || "selo"} cor={cor} tam={200} x={0} y={0} peso={2} />
                          </g>
                        </g>
                        <g clipPath="url(#orMeia1)" transform={`translate(${58 * q} ${12 * q}) rotate(${14 * q})`}>
                          <g filter="url(#orGlow)">
                            <Glifo nome={pecaGlifos[i] || "selo"} cor={cor} tam={200} x={0} y={0} peso={2} />
                          </g>
                        </g>
                      </>
                    )}
                    {!modo && (
                      <>
                        <rect x={-108} y={-60} width={216} height={120} rx={16}
                          fill="rgba(11,13,18,0.6)" stroke={cor} strokeWidth={3.4}
                          filter="url(#orGlow)" />
                        {pecaGlifos[i] ? (
                          <Glifo nome={pecaGlifos[i]} cor={cor} tam={92} x={0} y={0} peso={2} />
                        ) : null}
                      </>
                    )}
                    {modo !== "evapora" && pecaRotulos[i] ? (
                      <Rotulo x={0} y={96 + txt(40)} s={txt(40)} cor={cor}>{pecaRotulos[i]}</Rotulo>
                    ) : null}
                  </g>
                );
              })}
            </g>
          )}
        </svg>
      </div>

      {rachaFrame >= 0 && (
        <div style={{ position: "absolute", left: atTop ? padLeft + (BOXW * S) / 2 : "50%",
          top: atTop ? padTop + (BOXH * S) / 2 : "50%" }}>
          <Ricochet frame={frame} fps={fps} impactFrame={rachaFrame}
            colors={[corAlerta, corPrimaria]} spread={arranjo === "pilha" ? 210 : 170}
            count={arranjo === "pilha" ? 16 : 11} />
        </div>
      )}
      <Flash opacity={!transparent && quebrou ? flash * 0.55 : 0} color={corAlerta} />
    </AbsoluteFill>
  );
};

export const objetoRachaDefaults: Props = {
  arranjo: "corpo",
  objetoGlifo: "caixa",
  destinoGlifo: "",
  sobraGlifo: "",
  corpoTam: 700,
  linhasCorpo: 2,
  cursor: true,
  pecaFrames: [12, 25],
  pecaRotulos: ["", ""],
  pecaGlifos: ["", ""],
  rupturas: [],
  rupturaCorpo: "racha",
  forcaGlifo: "medidor",
  forcaRotulo: "48",
  forcaEntraFrame: 65,
  forcaTravaFrame: 76,
  forcaCortaFrame: -1,
  forcaPos: 0.6,
  rachaFrame: 108,
  pedacos: 3,
  reorganizaFrame: -1,
  trocaIdx: -1,
  alertaFrame: -1,
  travaNoMeio: false,
  impactFrame: 108,
  durF: 125,
  transparent: false,
  anchor: "center",
  padTop: 172,
  padLeft: 1000,
  scrim: 0,
  escala: 1.6,
  corPrimaria: KIN.gold,
  corSinal: KIN.cyan,
  corAlerta: KIN.red,
};

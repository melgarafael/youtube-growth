import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, PISO, Scrim, SNAP, SUCK, useImpact } from "./fx";
import { Glifo } from "./glifosV2";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const correnteDeAtoresSchema = z.object({

  pecaFrames: z.array(z.number()),
  pecaRotulos: z.array(z.string()),
  pecaGlifos: z.array(z.string()),
  saltoFrames: z.array(z.number()),

  sinalGlifo: z.string(),
  sinalFinalGlifo: z.string(),
  retorno: z.boolean(),

  barreiraAntes: z.number(),
  barreiraAbreFrame: z.number(),
  barreiraGlifo: z.string(),
  barreiraRotulo: z.string(),

  barrasFrame: z.number(),

  encaixeFrame: z.number(),
  encaixeNoAtor: z.number(),
  encaixeRotulo: z.string(),
  duplicaNaOrigem: z.boolean(),
  tunel: z.boolean(),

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
type Props = z.infer<typeof correnteDeAtoresSchema>;

const M = 210;
const GAP = 300;
const CY = 270;
const VH = 460;
const R = 75;

export const MotionCorrenteDeAtores: React.FC<Props> = ({
  pecaFrames, pecaRotulos, pecaGlifos, saltoFrames,
  sinalGlifo, sinalFinalGlifo, retorno,
  barreiraAntes, barreiraAbreFrame, barreiraGlifo, barreiraRotulo,
  barrasFrame, encaixeFrame, encaixeNoAtor, encaixeRotulo,
  duplicaNaOrigem, tunel,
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

  const n = Math.max(2, Math.min(5, pecaFrames.length || 2));
  const VW = M * 2 + (n - 1) * GAP;
  const xs = (i: number) => M + i * GAP;
  const entra = (i: number) => pecaFrames[i] ?? 0;
  const salto = (i: number) => (saltoFrames[i] === undefined ? -1 : saltoFrames[i]);

  const rotFS = Math.max(34, Math.ceil(PISO / Math.max(0.15, escala)));

  const wallX = barreiraAntes > 0 ? (xs(barreiraAntes - 1) + xs(barreiraAntes)) / 2 : -1;
  const PARADA = wallX - 62;

  let primeiro = -1;
  for (let i = 0; i < n; i++) if (salto(i) >= 0) { primeiro = i; break; }

  const estado = (f: number): { vis: boolean; x: number; y: number; parado: number; naParede: boolean; dep: number } => {
    if (primeiro < 0 || f < salto(primeiro)) return { vis: false, x: 0, y: CY, parado: -1, naParede: false, dep: -1 };
    let cur = primeiro;
    for (let i = primeiro + 1; i < n; i++) if (salto(i) >= 0 && salto(i) <= f) cur = i;
    let next = -1;
    for (let i = cur + 1; i < n; i++) if (salto(i) >= 0) { next = i; break; }
    if (next < 0) return { vis: true, x: xs(cur), y: CY, parado: cur, naParede: false, dep: -1 };

    const chega = salto(next);
    if (barreiraAntes === next && barreiraAbreFrame >= 0) {
      const depA = salto(cur) + 8;
      const naParedeEm = depA + 12;
      if (f < depA) return { vis: true, x: xs(cur), y: CY, parado: cur, naParede: false, dep: depA };
      if (f < naParedeEm) {
        const t = interpolate(f, [depA, naParedeEm], [0, 1], { ...clamp, easing: OUT });
        return { vis: true, x: xs(cur) + (PARADA - xs(cur)) * t, y: CY, parado: -1, naParede: false, dep: depA };
      }
      if (f < barreiraAbreFrame) {
        return { vis: true, x: PARADA + Math.sin((f - naParedeEm) * 0.28) * 8, y: CY, parado: -1, naParede: true, dep: depA };
      }
      const t = interpolate(f, [barreiraAbreFrame, barreiraAbreFrame + 16, chega], [0, 0.55, 1], { ...clamp, easing: SUCK });
      return { vis: true, x: PARADA + (xs(next) - PARADA) * t, y: CY, parado: -1, naParede: false, dep: depA };
    }

    const voo = Math.max(7, Math.min(16, Math.round((chega - salto(cur)) * 0.5)));
    const dep = chega - voo;
    if (f < dep) return { vis: true, x: xs(cur), y: CY, parado: cur, naParede: false, dep };
    const t = interpolate(f, [dep, chega], [0, 1], { ...clamp, easing: OUT });
    const p0 = xs(cur), p2 = xs(next);
    const yTop = tunel ? CY : CY - 122;
    const x = (1 - t) * (1 - t) * p0 + 2 * (1 - t) * t * ((p0 + p2) / 2) + t * t * p2;
    const y = (1 - t) * (1 - t) * CY + 2 * (1 - t) * t * yTop + t * t * CY;
    return { vis: true, x, y, parado: -1, naParede: false, dep };
  };

  const sig = estado(frame);
  const esperandoVazio = sig.parado >= 0 && frame < entra(sig.parado);

  const absorve = sig.parado >= 0 && !esperandoVazio
    ? interpolate(frame - salto(sig.parado), [0, 7], [1, 0], clamp) : 1;
  const renasce = sig.parado >= 0 && sig.dep > 0
    ? interpolate(frame - (sig.dep - 5), [0, 5], [0, 1], clamp) : 0;
  const objetoPersiste = sinalGlifo !== "";
  const bola = esperandoVazio || objetoPersiste ? 1
    : sig.parado < 0 ? 1 : Math.max(absorve, renasce);

  const pousado = objetoPersiste && sig.parado >= 0 && !esperandoVazio;
  const piscar = pousado ? 0.72 + 0.28 * Math.abs(Math.sin(frame * 0.14)) : 1;

  const sigX = esperandoVazio ? sig.x - R * 0.6 + Math.sin(frame * 0.26) * 9
    : sig.x + (sig.parado >= 0 && objetoPersiste ? R * 0.38 : 0);
  const sigY = sig.y + (sig.parado >= 0 && objetoPersiste ? R * 0.38 : 0);

  const fimF = salto(n - 1);
  const voltaIni = fimF >= 0 ? Math.min(fimF + 10, fadeIni - 26) : -1;
  const tVolta = retorno && voltaIni >= 0
    ? interpolate(frame, [voltaIni, voltaIni + 22], [0, 1], { ...clamp, easing: OUT })
    : 0;
  const voltouTudo = tVolta >= 1;

  const emFase = tunel && frame >= Math.max(0, salto(n - 1));
  const respiro = (i: number) => 1 + 0.035 * Math.sin(frame * 0.09 + (emFase ? 0 : i * 1.9));

  const abre = barreiraAbreFrame >= 0
    ? interpolate(spring({ frame: frame - barreiraAbreFrame, fps, config: { damping: 13, mass: 0.6, stiffness: 160 } }), [0, 1], [0, 1], clamp)
    : 0;

  const S = escala;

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
          rx={((VW * S) / 1920) * 100 * 0.78}
          ry={((VH * S) / 1080) * 100 * 0.92}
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
            <GlowDefs id="caGlow" std={4} />
            <GlowDefs id="caForte" std={8} />
          </defs>

          {wallX > 0 && (
            <g opacity={0.26} stroke={corPrimaria} fill="none" strokeWidth={1.5}>
              {Array.from({ length: 8 }, (_, r) => (
                <path key={`gh${r}`} d={`M ${wallX + 26} ${40 + r * 54} H ${VW - 14}`} />
              ))}
              {Array.from({ length: 7 }, (_, c) => {
                const gx = wallX + 26 + c * 52;
                return gx > VW - 14 ? null : <path key={`gv${c}`} d={`M ${gx} 40 V ${40 + 7 * 54}`} />;
              })}
              {Array.from({ length: 8 }, (_, r) =>
                Array.from({ length: 7 }, (_, c) => {
                  const gx = wallX + 26 + c * 52;
                  const gy = 40 + r * 54;
                  return gx > VW - 14 ? null : <circle key={`gd${r}-${c}`} cx={gx} cy={gy} r={3.2} fill={corPrimaria} stroke="none" />;
                }),
              )}
            </g>
          )}

          {Array.from({ length: n - 1 }, (_, k) => {
            const i = k + 1;
            const barrado = barreiraAntes === i;
            const t = barrado
              ? interpolate(frame, [barreiraAbreFrame, barreiraAbreFrame + 14], [0, 1], clamp)
              : interpolate(frame, [entra(i), entra(i) + 12], [0, 1], clamp);
            if (t <= 0.01) return null;
            const x1 = xs(i - 1) + R, x2 = xs(i) - R;
            const xe = x1 + (x2 - x1) * t;
            const aceso = salto(i) >= 0 && frame >= salto(i);
            const cor = aceso ? corSinal : "#4A5666";
            if (tunel) {
              return (
                <g key={`t${i}`} opacity={aceso ? 0.95 : 0.8}>
                  <path d={`M ${x1} ${CY - 26} H ${xe}`} stroke={cor} strokeWidth={3} fill="none" strokeLinecap="round" />
                  <path d={`M ${x1} ${CY + 26} H ${xe}`} stroke={cor} strokeWidth={3} fill="none" strokeLinecap="round" />
                  {t >= 1 && Array.from({ length: 5 }, (_, s) => (
                    <path key={`a${s}`} d={`M ${x1 + 26 + s * ((x2 - x1 - 52) / 4)} ${CY - 26} V ${CY + 26}`}
                      stroke={cor} strokeWidth={1.6} opacity={0.42} />
                  ))}
                </g>
              );
            }
            return (
              <path key={`t${i}`} d={`M ${x1} ${CY} H ${xe}`} stroke={cor} strokeWidth={aceso ? 3.4 : 2.6}
                fill="none" opacity={aceso ? 0.95 : 0.75} strokeLinecap="round" />
            );
          })}

          {wallX > 0 && (
            <g>
              <path d={`M ${wallX - 13} 30 V ${CY - 62 * abre}`} stroke="#7E8DA0" strokeWidth={4.4} strokeLinecap="round" />
              <path d={`M ${wallX + 13} 30 V ${CY - 62 * abre}`} stroke="#7E8DA0" strokeWidth={4.4} strokeLinecap="round" />
              <path d={`M ${wallX - 13} ${CY + 62 * abre} V ${VH - 30}`} stroke="#7E8DA0" strokeWidth={4.4} strokeLinecap="round" />
              <path d={`M ${wallX + 13} ${CY + 62 * abre} V ${VH - 30}`} stroke="#7E8DA0" strokeWidth={4.4} strokeLinecap="round" />
              {Array.from({ length: 26 }, (_, k) => {
                const y = 34 + k * 16;
                if (y > VH - 30) return null;
                if (abre > 0.05 && y > CY - 62 * abre - 14 && y < CY + 62 * abre) return null;
                return <path key={`h${k}`} d={`M ${wallX - 13} ${y + 14} L ${wallX + 13} ${y}`} stroke="#7E8DA0" strokeWidth={1.5} opacity={0.6} />;
              })}
              {abre > 0.05 && (
                <g opacity={abre}>
                  <path d={`M ${wallX - 26} ${CY - 62} H ${wallX + 26}`} stroke={corSinal} strokeWidth={4} strokeLinecap="round" />
                  <path d={`M ${wallX - 26} ${CY + 62} H ${wallX + 26}`} stroke={corSinal} strokeWidth={4} strokeLinecap="round" />
                  <Glifo nome={barreiraGlifo} cor={corSinal} tam={72} x={wallX} y={CY - 122} filtro="url(#caGlow)" />
                </g>
              )}
              {barreiraRotulo ? (
                <text x={wallX} y={CY - 176} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={rotFS}
                  fill={abre > 0.05 ? corSinal : "#93A2B4"} stroke="#000" strokeWidth={rotFS * 0.17} paintOrder="stroke">
                  {barreiraRotulo}
                </text>
              ) : null}
            </g>
          )}

          {Array.from({ length: n }, (_, i) => {
            const e = entra(i);
            if (frame < e - 1) return null;
            const sp = spring({ frame: frame - e, fps, config: { damping: 12, mass: 0.6, stiffness: 190 } });
            const sc = interpolate(sp, [0, 1], [0.34, 1], clamp) * respiro(i);
            const dy = interpolate(sp, [0, 1], [-52, 0], clamp);
            const opE = interpolate(frame - e, [0, 8], [0, 1], clamp);
            const recebeu = salto(i) >= 0 && frame >= salto(i);
            const pop = recebeu
              ? interpolate(spring({ frame: frame - salto(i), fps, config: { damping: 10, mass: 0.5, stiffness: 230 } }), [0, 0.5, 1], [1, 1.16, 1], clamp)
              : 1;
            const ligada = recebeu || (i === 0 && voltouTudo);
            const acesa = ligada ? 1 : 0.74;
            const cor = corPrimaria;

            const analisa = i < n - 1 && sig.parado === i && frame >= e && frame - Math.max(salto(i), e) > 10;
            return (
              <g key={`s${i}`} transform={`translate(${xs(i)} ${CY + dy}) scale(${sc})`} opacity={opE * acesa}>
                <g transform={`scale(${pop})`}>
                  <circle r={R} fill="rgba(11,13,18,0.9)" stroke={cor} strokeWidth={3.6}
                    filter={ligada ? "url(#caForte)" : undefined} />
                  {analisa && (
                    <circle r={R + 20} fill="none" stroke={corSinal} strokeWidth={2.4} opacity={0.8}
                      strokeDasharray="16 13" transform={`rotate(${frame * 2.1})`} />
                  )}
                  {barrasFrame >= 0 && i === 0 ? (
                    <>
                      <Glifo nome={pecaGlifos[i] ?? ""} cor={cor} tam={58} x={0} y={-40} filtro="url(#caGlow)" />
                      {Array.from({ length: 3 }, (_, b) => {
                        const nasce = barrasFrame + b * 7;
                        const enche = interpolate(frame, [nasce + 22, Math.max(nasce + 34, salto(0) - 4)], [0, 1], clamp);
                        const vb = interpolate(frame - nasce, [0, 8], [0, 1], clamp);
                        const colapso = interpolate(frame, [salto(0) - 6, salto(0) + 2], [1, 0], clamp);
                        return (
                          <g key={`b${b}`} opacity={vb * colapso}>
                            <rect x={-42} y={-8 + b * 25} width={84} height={16} rx={5} fill="none" stroke={cor} strokeWidth={2.4} />
                            <rect x={-42} y={-8 + b * 25} width={84 * enche} height={16} rx={5} fill={corSinal} opacity={0.85} />
                          </g>
                        );
                      })}
                    </>
                  ) : (
                    <Glifo nome={pecaGlifos[i] ?? ""} cor={cor} tam={96} x={0} y={0} filtro="url(#caGlow)" />
                  )}
                  {!(pecaGlifos[i] ?? "") && (
                    <circle r={26} fill="none" stroke={cor} strokeWidth={3} />
                  )}
                </g>
                {pecaRotulos[i] ? (
                  <text x={0} y={R + 52} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={rotFS}
                    fill={cor} stroke="#000" strokeWidth={rotFS * 0.17} paintOrder="stroke">
                    {pecaRotulos[i]}
                  </text>
                ) : null}
              </g>
            );
          })}

          {esperandoVazio && (
            <g opacity={interpolate(frame, [entra(sig.parado) - 8, entra(sig.parado)], [1, 0], clamp)}>
              <circle cx={xs(sig.parado)} cy={CY} r={R} fill="none" stroke={corAlerta}
                strokeWidth={3} strokeDasharray="14 12" opacity={0.9} />
              <text x={xs(sig.parado)} y={CY + 26} textAnchor="middle" fontFamily={SANS} fontWeight={800}
                fontSize={64} fill={corAlerta} stroke="#000" strokeWidth={9} paintOrder="stroke">?</text>
            </g>
          )}

          {encaixeFrame >= 0 && frame >= encaixeFrame - 1 && (() => {
            const sp = spring({ frame: frame - encaixeFrame, fps, config: { damping: 11, mass: 0.5, stiffness: 210 } });
            const ex = xs(Math.min(Math.max(0, encaixeNoAtor), n - 1));
            const dy = interpolate(sp, [0, 1], [-150, 0], clamp);
            const w = Math.max(96, encaixeRotulo.length * rotFS * 0.72 + 34);
            return (
              <g transform={`translate(${ex + 44} ${CY + 40 + dy})`} opacity={interpolate(frame - encaixeFrame, [0, 6], [0, 1], clamp)}>
                <rect x={-w / 2} y={-rotFS * 0.85} width={w} height={rotFS * 1.7} rx={9}
                  fill="rgba(11,13,18,0.96)" stroke={corSinal} strokeWidth={3.2} filter="url(#caGlow)" />
                <text x={0} y={rotFS * 0.37} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={rotFS}
                  fill={corSinal} stroke="#000" strokeWidth={rotFS * 0.17} paintOrder="stroke">{encaixeRotulo}</text>
              </g>
            );
          })()}

          {tVolta > 0.01 && tVolta < 1 && (
            <circle cx={xs(n - 1) + (xs(0) - xs(n - 1)) * tVolta} cy={CY} r={11}
              fill={corSinal} filter="url(#caGlow)" />
          )}

          {duplicaNaOrigem && primeiro >= 0 && frame >= salto(primeiro) && (
            <g opacity={0.9}>
              {sinalGlifo
                ? <Glifo nome={sinalGlifo} cor={corSinal} tam={58} x={xs(primeiro)} y={CY} filtro="url(#caGlow)" />
                : <circle cx={xs(primeiro)} cy={CY} r={10} fill={corSinal} filter="url(#caGlow)" />}
            </g>
          )}

          {sig.vis && bola > 0.02 && (
            <g opacity={Math.min(1, bola * 1.4)}>
              {[6, 4, 2].map((d) => {
                const p = estado(frame - d);
                if (!p.vis || p.parado >= 0) return null;
                return <circle key={`r${d}`} cx={p.x} cy={p.y} r={9 - d * 0.9} fill={corSinal} opacity={0.16 * (8 - d) / 6} />;
              })}
              {sinalGlifo ? (
                <Glifo nome={sinalGlifo} cor={corSinal} tam={pousado ? 50 : 64} x={sigX} y={sigY}
                  opacidade={piscar} filtro="url(#caForte)" />
              ) : (
                <g filter="url(#caForte)">
                  <circle cx={sigX} cy={sigY} r={(sig.naParede ? 16 : 14) * (0.35 + 0.65 * bola)} fill={corSinal} />
                  <circle cx={sigX} cy={sigY} r={26 * bola} fill="none" stroke={corSinal} strokeWidth={2.4} opacity={0.5 * bola} />
                </g>
              )}
            </g>
          )}

          {sinalFinalGlifo && fimF >= 0 && frame >= fimF && (
            <g opacity={interpolate(frame - fimF, [0, 10], [0, 1], clamp)}
              transform={`translate(${xs(n - 1) + 96} ${CY - 84}) scale(${interpolate(
                spring({ frame: frame - fimF, fps, config: { damping: 11, mass: 0.5, stiffness: 200 } }),
                [0, 0.6, 1], [0.2, 1.14, 1], clamp)})`}>
              <Glifo nome={sinalFinalGlifo} cor={corSinal} tam={92} x={0} y={0} filtro="url(#caForte)" />
            </g>
          )}
        </svg>
      </div>

      <Flash opacity={flash * 0.18} color={corSinal}
        at={atTop ? `${((padLeft + (VW * S) / 2) / 1920) * 100}% ${((padTop + (VH * S) / 2) / 1080) * 100}%` : "50% 50%"} />
    </AbsoluteFill>
  );
};

export const correnteDeAtoresDefaults: Props = {
  pecaFrames: [0, 12, 189, 215],
  pecaRotulos: ["WEBHOOK", "AUTOMAÇÃO", "", ""],
  pecaGlifos: ["portao", "esteira", "whatsapp", "silhueta"],
  saltoFrames: [52, 65, 201, 228],
  sinalGlifo: "",
  sinalFinalGlifo: "balao",
  retorno: false,
  barreiraAntes: -1,
  barreiraAbreFrame: -1,
  barreiraGlifo: "",
  barreiraRotulo: "",
  barrasFrame: -1,
  encaixeFrame: -1,
  encaixeNoAtor: -1,
  encaixeRotulo: "",
  duplicaNaOrigem: false,
  tunel: false,
  impactFrame: 228,
  durF: 270,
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

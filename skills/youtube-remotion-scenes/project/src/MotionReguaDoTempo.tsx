import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, PISO, Ricochet, Scrim, SNAP, SUCK, useImpact } from "./fx";
import { Glifo } from "./glifosV2";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const reguaTempoSchema = z.object({
  pecaFrames: z.array(z.number()),
  pecaRotulos: z.array(z.string()),
  pecaGlifos: z.array(z.string()),
  marcaPos: z.array(z.number()),
  arrancaFrame: z.number(),
  chuvaFrames: z.array(z.number()),
  chuvaGlifo: z.string(),
  montaTravaFrame: z.number(),
  marcadorFrames: z.array(z.number()),
  marcadorGlifo: z.string(),
  noiteFrame: z.number(),
  retornoFrame: z.number(),
  penduradosFrames: z.array(z.number()),
  destinoGlifo: z.string(),
  colunas: z.number(),
  colunasFrame: z.number(),
  origemMorta: z.boolean(),
  reacendeFrame: z.number(),
  saidasFrame: z.number(),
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
type Props = z.infer<typeof reguaTempoSchema>;

const VW = 1200;
const VH = 420;
const EIXO_Y = 246;
const APAGADO = "#3A4553";
const MORNO = "#7C8A9C";

export const MotionReguaDoTempo: React.FC<Props> = ({
  pecaFrames, pecaRotulos, pecaGlifos, marcaPos,
  arrancaFrame, chuvaFrames, chuvaGlifo, montaTravaFrame,
  marcadorFrames, marcadorGlifo, noiteFrame, retornoFrame,
  penduradosFrames, destinoGlifo, colunas, colunasFrame,
  origemMorta, reacendeFrame, saidasFrame,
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

  const S = escala * (atTop ? 0.78 : 1);
  const corpo = Math.max(Math.round(PISO / Math.max(0.2, S)), 30);

  const X0 = origemMorta ? 356 : 82;
  const FULL = 1112 - X0;
  const CURTO = FULL * 0.2;
  const arr = arrancaFrame >= 0
    ? interpolate(frame - arrancaFrame, [0, 24], [0, 1], { ...clamp, easing: SUCK })
    : 1;
  const comp = arrancaFrame >= 0 ? CURTO + (FULL - CURTO) * arr : FULL;
  const X1 = X0 + comp;

  const antesDoArranco = (i: number) => arrancaFrame >= 0 && (pecaFrames[i] ?? 0) < arrancaFrame;
  const mx = (i: number) => X0 + (marcaPos[i] ?? 0) * (antesDoArranco(i) ? CURTO : comp);

  const nMarcas = marcaPos.length;
  const cravou = (i: number) => interpolate(frame - (pecaFrames[i] ?? 0), [0, 9], [0, 1], clamp);

  const temMarcador = marcadorFrames.length >= 2;
  const mIni = marcadorFrames[0] ?? 0;
  const mFim = marcadorFrames[1] ?? mIni + 30;
  const tMarc = temMarcador
    ? interpolate(frame - mIni, [0, Math.max(1, mFim - mIni)], [0, 1], { ...clamp, easing: OUT })
    : 0;
  const alvoFinal = nMarcas ? mx(nMarcas - 1) : X1;
  const marcX = X0 + (alvoFinal - X0) * tMarc;

  const tVolta = retornoFrame >= 0
    ? interpolate(frame - retornoFrame, [0, 22], [0, 1], { ...clamp, easing: SUCK })
    : 0;
  const voltando = retornoFrame >= 0 && frame >= retornoFrame;
  const voltaX = alvoFinal + (X0 - alvoFinal) * tVolta;

  const acesa = (i: number) => {
    if (!temMarcador) return cravou(i);
    const passou = marcX >= mx(i) - 6 ? 1 : 0;
    const apagou = voltando && voltaX <= mx(i) + 6 ? 1 : 0;
    return cravou(i) * passou * (1 - apagou);
  };

  const travou = montaTravaFrame >= 0 && frame >= montaTravaFrame;
  const caiu = chuvaFrames.filter((cf) => frame >= cf + 16).length;
  const alturaMonte = interpolate(caiu, [0, Math.max(1, chuvaFrames.length)], [0, 108], clamp);

  const noite = noiteFrame >= 0
    ? interpolate(frame - noiteFrame, [0, 14, 30, 46], [0, 1, 1, 0], clamp)
    : 0;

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
          rx={((VW * S) / 1920) * 100 * 0.8}
          ry={((VH * S) / 1080) * 100 * 1.15}
          intensity={Math.min(0.95, (scrim + noite * 0.5) * op)}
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
            <GlowDefs id="rtGlow" std={4} />
            <GlowDefs id="rtForte" std={8} />
          </defs>

          {origemMorta ? (() => {
            const re = reacendeFrame >= 0 ? 1 : 0;
            return (
              <g>
                <path d={`M 62 ${EIXO_Y} H ${X0 - 22}`} stroke={APAGADO} strokeWidth={3.4} strokeLinecap="round" />
                {[0, 1, 2, 3].map((k) => {
                  const bx = 96 + k * 62;
                  const acende = re
                    ? interpolate(frame - (reacendeFrame + k * 7), [0, 12], [0, 1], clamp)
                    : 0;
                  const cor = acende > 0.5 ? (k % 2 ? corPrimaria : corSinal) : APAGADO;
                  return (
                    <g key={`tm${k}`} transform={`translate(${bx} ${EIXO_Y + (k % 2 ? 52 : -52)})`}>
                      <Glifo nome="balao" cor={cor} tam={54} peso={2}
                        opacidade={0.4 + 0.6 * acende}
                        filtro={acende > 0.5 ? "url(#rtGlow)" : undefined} />
                    </g>
                  );
                })}
              </g>
            );
          })() : null}

          <path d={`M ${X0} ${EIXO_Y} H ${X1}`} stroke={MORNO} strokeWidth={4} strokeLinecap="round" />
          {Array.from({ length: 25 }, (_, k) => {
            const x = X0 + (k / 24) * comp;
            return <path key={`gr${k}`} d={`M ${x} ${EIXO_Y} V ${EIXO_Y + 13}`}
              stroke={APAGADO} strokeWidth={2.4} opacity={0.9} />;
          })}
          {arrancaFrame >= 0 && arr > 0.02 && arr < 1 ? (
            <path d={`M ${X1 - 130} ${EIXO_Y} H ${X1}`} stroke={corSinal} strokeWidth={7}
              strokeLinecap="round" opacity={0.5 * (1 - arr)} />
          ) : null}

          {colunas > 0
            ? Array.from({ length: colunas }, (_, c) => {
                const larg = comp / colunas;
                const x = X0 + c * larg;
                const t = interpolate(
                  spring({ frame: frame - colunasFrame - c * 5, fps, config: { damping: 13, mass: 0.6, stiffness: 190 } }),
                  [0, 1], [0, 1], clamp);
                if (t <= 0.02) return null;
                return (
                  <g key={`cl${c}`} opacity={t}>
                    <rect x={x + 5} y={EIXO_Y - 118} width={larg - 10} height={118} rx={4}
                      fill="none" stroke={APAGADO} strokeWidth={2.4} />
                    {Array.from({ length: 9 }, (_, r) => {
                      const h = 12 + ((c * 37 + r * 53) % 78) * (0.35 + 0.65 * ((c * 13 + r * 7) % 5) / 4);
                      const rx = x + 12 + (r / 8) * (larg - 30);
                      const cai = interpolate(frame - colunasFrame - c * 5 - r * 2, [0, 12], [0, 1], { ...clamp, easing: OUT });
                      return (
                        <path key={r} d={`M ${rx} ${EIXO_Y - 2} V ${EIXO_Y - 2 - h * cai}`}
                          stroke={corSinal} strokeWidth={5} strokeLinecap="round" opacity={0.75} />
                      );
                    })}
                  </g>
                );
              })
            : null}

          {chuvaFrames.map((cf, k) => {
            const t = interpolate(frame - cf, [0, 16], [0, 1], { ...clamp, easing: SUCK });
            if (t <= 0.01) return null;
            const destX = X0 + 40 + ((k * 149) % Math.max(1, comp - 80));
            const pousou = t >= 1;
            const empilha = pousou ? Math.min(alturaMonte, 22 + ((k * 31) % 86)) : 0;
            const y = pousou
              ? EIXO_Y - 8 - empilha
              : EIXO_Y - 8 - 300 * (1 - t) + Math.abs(Math.sin(t * 5)) * 26;
            const cor = pousou ? corPrimaria : corPrimaria;
            return chuvaGlifo ? (
              <Glifo key={`ch${k}`} nome={chuvaGlifo} cor={cor} tam={pousou ? 40 : 46} peso={2.1}
                x={destX} y={y} opacidade={pousou && travou ? 0.95 : 0.85}
                filtro="url(#rtGlow)" />
            ) : (
              <path key={`ch${k}`} d={`M ${destX} ${y - 16} V ${y + 16}`} stroke={cor}
                strokeWidth={5} strokeLinecap="round" opacity={0.85} />
            );
          })}
          {travou && alturaMonte > 4 ? (
            <ellipse cx={X0 + comp / 2} cy={EIXO_Y - alturaMonte * 0.55} rx={comp * 0.46}
              ry={alturaMonte * 0.62} fill="none" stroke={corPrimaria} strokeWidth={2.4}
              opacity={0.2 + 0.16 * Math.sin(frame * 0.13)} />
          ) : null}

          {penduradosFrames.map((pf, k) => {
            const n = penduradosFrames.length;
            const t = interpolate(
              spring({ frame: frame - pf, fps, config: { damping: 14, mass: 0.5, stiffness: 200 } }),
              [0, 1], [0, 1], clamp);
            if (t <= 0.02) return null;
            const x = X0 + 26 + ((k + 0.5) / n) * (comp - 52);
            const y = EIXO_Y - 112 - (k % 3) * 28;
            return (
              <g key={`pd${k}`} opacity={t}>
                <path d={`M ${x} ${y + 12} V ${EIXO_Y - 4}`} stroke={APAGADO} strokeWidth={2} />
                <circle cx={x} cy={y - (1 - t) * 90} r={12} fill="rgba(11,13,18,0.9)"
                  stroke={corPrimaria} strokeWidth={2.8} />
                <circle cx={x} cy={y - (1 - t) * 90} r={4.4} fill={corPrimaria} />
              </g>
            );
          })}
          {penduradosFrames.length && destinoGlifo
            ? penduradosFrames.map((pf, k) => {
                const n = penduradosFrames.length;
                const x0 = X0 + 26 + ((k + 0.5) / n) * (comp - 52);
                const ciclo = 34;
                const t = ((frame - pf - 12) % ciclo) / ciclo;
                if (frame < pf + 12 || t < 0) return null;
                return (
                  <circle key={`cm${k}`} cx={x0 + (X1 - x0) * t} cy={EIXO_Y} r={5.5}
                    fill={corSinal} opacity={0.9 * (1 - t * 0.5)} />
                );
              })
            : null}

          {Array.from({ length: nMarcas }, (_, i) => {
            const c = cravou(i);
            if (c <= 0.02) return null;
            const x = mx(i);
            const on = acesa(i);
            const velho = antesDoArranco(i) && arr > 0.5;

            const soRotulo = colunas > 0;
            const alt = soRotulo ? 0 : velho ? 26 : 58;
            const cor = velho ? APAGADO : on > 0.5 ? corPrimaria : MORNO;
            const pop = interpolate(
              spring({ frame: frame - (pecaFrames[i] ?? 0), fps, config: { damping: 10, mass: 0.5, stiffness: 240 } }),
              [0, 0.5, 1], [0, 1.24, 1], clamp);
            const gl = pecaGlifos[i] ?? "";
            return (
              <g key={`mk${i}`} transform={`translate(${x} ${EIXO_Y})`} opacity={c * (velho ? 0.6 : 1)}>
                {gl ? (
                  <Glifo nome={gl} cor={corPrimaria} tam={100 * pop} peso={1.7} y={-alt - 28}
                    opacidade={0.9 * on} filtro="url(#rtGlow)" />
                ) : null}
                <path d={soRotulo ? `M 0 ${6} V ${8 + 20 * pop}` : `M 0 ${8} V ${-alt * pop}`}
                  stroke={cor} strokeWidth={velho ? 4 : 7} strokeLinecap="round" />
                {soRotulo ? null : (
                  <circle cy={-alt * pop} r={velho ? 5 : 11} fill={cor}
                    filter={on > 0.5 && !velho ? "url(#rtGlow)" : undefined} />
                )}
                {saidasFrame >= 0 ? (() => {
                  const ts = interpolate(frame - (saidasFrame + i * 3), [0, 12], [0, 1], { ...clamp, easing: SNAP });
                  if (ts <= 0.02) return null;
                  return (
                    <g opacity={ts}>
                      <path d={`M 0 ${26} V ${26 + 30 * ts}`} stroke={corSinal} strokeWidth={3.4} strokeLinecap="round" />
                      <path d={`M -9 ${46 + 10 * ts} L 0 ${56 + 10 * ts} L 9 ${46 + 10 * ts}`}
                        fill="none" stroke={corSinal} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                  );
                })() : null}
                {origemMorta ? (() => {
                  const td = interpolate(frame - ((pecaFrames[i] ?? 0) + 16), [0, 22], [0, 1], { ...clamp, easing: OUT });
                  if (td <= 0.02 || td >= 1) return null;
                  return (
                    <Glifo nome="balao" cor={corSinal} tam={40} peso={2.2}
                      x={-td * (x - 150)} y={-alt - 26 - td * 34}
                      opacidade={1 - td * 0.55} filtro="url(#rtGlow)" />
                  );
                })() : null}
                {pecaRotulos[i] ? (
                  <text x={0} y={44 + corpo} textAnchor="middle" fontFamily={SANS} fontWeight={800}
                    fontSize={corpo} fill={velho ? MORNO : corPrimaria} stroke="#000"
                    strokeWidth={corpo * 0.17} paintOrder="stroke" letterSpacing={1}>
                    {pecaRotulos[i]}
                  </text>
                ) : null}
              </g>
            );
          })}

          {destinoGlifo ? (() => {
            const chegadas = penduradosFrames.filter((pf) => frame >= pf + 20).length;
            const gordo = 1 + Math.min(0.4, chegadas * 0.02);
            return (
              <g transform={`translate(${X1 + 40} ${EIXO_Y}) scale(${gordo * (1 + 0.04 * Math.sin(frame * 0.16))})`}>
                <circle r={40} fill="rgba(11,13,18,0.92)" stroke={corPrimaria} strokeWidth={3.4}
                  filter="url(#rtGlow)" />
                <Glifo nome={destinoGlifo} cor={corPrimaria} tam={46} peso={1.8} />
              </g>
            );
          })() : null}

          {temMarcador && !voltando && tMarc > 0.001 ? (
            <g filter="url(#rtGlow)">
              {marcadorGlifo ? (
                <Glifo nome={marcadorGlifo} cor={marcadorGlifo === "moeda" ? KIN.green : corSinal}
                  tam={54} peso={2.3} x={marcX} y={EIXO_Y - 34} />
              ) : (
                <circle cx={marcX} cy={EIXO_Y} r={12} fill={corSinal} />
              )}
              <path d={`M ${marcX} ${EIXO_Y - 12} V ${EIXO_Y + 24}`} stroke={corSinal} strokeWidth={3.4} />
            </g>
          ) : null}
          {voltando && tVolta < 1 ? (
            <g>
              <path d={`M ${voltaX} ${EIXO_Y - 34} H ${Math.min(alvoFinal, voltaX + 150)}`}
                stroke={marcadorGlifo === "moeda" ? KIN.green : corSinal} strokeWidth={9}
                strokeLinecap="round" opacity={0.4} />
              <Glifo nome={marcadorGlifo || "moeda"} cor={marcadorGlifo === "cursor" ? corSinal : KIN.green}
                tam={56} peso={2.3} x={voltaX} y={EIXO_Y - 34} filtro="url(#rtForte)" />
            </g>
          ) : null}

          {origemMorta && reacendeFrame >= 0 ? (() => {
            const t = interpolate(frame - reacendeFrame, [0, 16], [0, 1], { ...clamp, easing: SUCK });
            if (t <= 0.01 || t >= 1) return null;
            const de = alvoFinal;
            return (
              <circle cx={de + (150 - de) * t} cy={EIXO_Y - 58 + 58 * t} r={11}
                fill={corPrimaria} filter="url(#rtGlow)" />
            );
          })() : null}

          {flash > 0.01 ? (() => {
            const px = retornoFrame >= 0 ? X0 : nMarcas ? mx(nMarcas - 1) : X0 + comp / 2;
            const cor = retornoFrame >= 0 && marcadorGlifo === "moeda" ? KIN.green : corPrimaria;
            return (
              <circle cx={px} cy={EIXO_Y} r={16 + flash * 320} fill="none" stroke={cor}
                strokeWidth={2 + flash * 9} opacity={Math.min(1, flash * 2.1)} filter="url(#rtGlow)" />
            );
          })() : null}

          {saidasFrame >= 0 ? (
            <path d={`M ${X1} ${EIXO_Y} H ${X1 + 74}`} stroke={MORNO} strokeWidth={4}
              strokeDasharray="12 12" strokeLinecap="round"
              opacity={interpolate(frame - saidasFrame, [0, 12], [0, 0.8], clamp)} />
          ) : null}
        </svg>
      </div>

      {noite > 0.01 ? (
        <AbsoluteFill
          style={{
            background: `linear-gradient(100deg, rgba(4,6,12,0.94) 0%, rgba(4,6,12,0.7) 46%, rgba(4,6,12,0) 74%)`,
            opacity: noite * op,
            transform: `translateX(${interpolate(frame - noiteFrame, [0, 46], [-40, 118], clamp)}%)`,
            pointerEvents: "none",
          }}
        />
      ) : null}

      {!transparent ? (
        <>
          <div style={{ position: "absolute", left: "50%", top: "50%" }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corPrimaria, corSinal]}
              spread={150} count={10} />
          </div>
          <Flash opacity={flash * 0.45 * op} color={corPrimaria} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

export const reguaTempoDefaults: Props = {
  pecaFrames: [12, 27, 45, 68],
  pecaRotulos: ["2H", "", "", "7 DIAS"],
  pecaGlifos: ["", "", "", ""],
  marcaPos: [0.07, 0.19, 0.45, 0.94],
  arrancaFrame: -1,
  chuvaFrames: [],
  chuvaGlifo: "",
  montaTravaFrame: -1,
  marcadorFrames: [],
  marcadorGlifo: "",
  noiteFrame: -1,
  retornoFrame: -1,
  penduradosFrames: [],
  destinoGlifo: "",
  colunas: 0,
  colunasFrame: -1,
  origemMorta: true,
  reacendeFrame: -1,
  saidasFrame: -1,
  impactFrame: 68,
  durF: 120,
  transparent: false,
  anchor: "center",
  padTop: 200,
  padLeft: 90,
  scrim: 0,
  escala: 1,
  corPrimaria: KIN.gold,
  corSinal: KIN.cyan,
  corAlerta: KIN.red,
};

import React from "react";
import {
  AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, PISO, Ricochet, Scrim, SNAP, useImpact } from "./fx";
import { Glifo } from "./glifosV2";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const atravessaSchema = z.object({
  objetoGlifo: z.string(),
  origemGlifo: z.string(),
  destinoGlifo: z.string(),
  destinoRotulo: z.string(),
  destinoFrame: z.number(),
  cercaFrame: z.number(),
  grampoFrames: z.array(z.number()),
  duplicaFrame: z.number(),
  duplicaRotulo: z.string(),
  atravessaFrame: z.number(),
  assentaFrame: z.number(),

  pecaFrames: z.array(z.number()),
  pecaRotulos: z.array(z.string()),
  pecaGlifos: z.array(z.string()),
  copiaMudaCor: z.boolean(),
  plugueGlifo: z.string(),
  plugueFrame: z.number(),
  cicloFrame: z.number(),
  cicloMigraFrame: z.number(),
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
type Props = z.infer<typeof atravessaSchema>;

const VW = 1200;
const VH = 520;

const A = { ox: 240, oy: 268, cerca: 600, dx: 950, dy: 268, tamLa: 215, tamCa: 380 };

export const MotionAtravessaParaVoce: React.FC<Props> = ({
  objetoGlifo, origemGlifo, destinoGlifo, destinoRotulo, destinoFrame,
  cercaFrame, grampoFrames, duplicaFrame, duplicaRotulo, atravessaFrame, assentaFrame,
  pecaFrames, pecaRotulos, pecaGlifos, copiaMudaCor, plugueGlifo, plugueFrame,
  cicloFrame, cicloMigraFrame,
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
  const minTxt = PISO / S;
  const txt = (base: number) => Math.max(base, minTxt);

  const temCerca = cercaFrame >= 0;

  const t = interpolate(frame - atravessaFrame, [0, Math.max(8, assentaFrame - atravessaFrame)],
    [0, 1], { ...clamp, easing: SNAP });
  const vx = A.ox + (A.dx - A.ox) * t;
  const vy = A.oy + (A.dy - A.oy) * t;
  const vtam = A.tamLa + (A.tamCa - A.tamLa) * t;
  const viajando = frame >= atravessaFrame && t < 0.995;

  const duplicou = duplicaFrame >= 0 && frame >= duplicaFrame;
  const sep = duplicaFrame >= 0
    ? interpolate(frame - duplicaFrame, [0, 12], [0, 1], { ...clamp, easing: OUT })
    : 1;

  const temViajante = duplicaFrame >= 0 ? duplicou : true;

  const troncoOcupado = duplicaFrame >= 0;

  const assentou = frame >= assentaFrame;
  const snap = assentou
    ? interpolate(spring({ frame: frame - assentaFrame, fps, config: { damping: 10, mass: 0.5, stiffness: 220 } }),
        [0, 0.5, 1], [1, 1.10, 1], clamp)
    : 1;

  const trocou = pecaFrames.length > 0 && frame >= pecaFrames[pecaFrames.length - 1];

  const corCopia = copiaMudaCor && trocou
    ? corSinal
    : (duplicaFrame < 0 && frame < atravessaFrame ? "#8C99A9" : corPrimaria);

  const destinoIn = destinoFrame < 0
    ? 1
    : interpolate(spring({ frame: frame - destinoFrame, fps, config: { damping: 13, mass: 0.6, stiffness: 200 } }),
        [0, 1], [0, 1], clamp);

  const cicloOn = cicloFrame >= 0 && frame >= cicloFrame;
  const migra = cicloMigraFrame >= 0
    ? interpolate(frame - cicloMigraFrame, [0, 20], [0, 1], { ...clamp, easing: OUT })
    : 0;
  const anelX = A.ox + (A.dx - A.ox) * migra;
  const anelY = A.oy + (A.dy - A.oy) * migra;
  const anelR = (A.tamLa * 0.85) + (A.tamCa * 0.72 - A.tamLa * 0.85) * migra;

  const Bloco: React.FC<{ tam: number; cor: string; aceso: number; opac?: number }> = ({
    tam, cor, aceso, opac = 1,
  }) => {
    const w = tam * 1.02;
    const h = tam * 0.66;
    return (
      <g opacity={opac}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={tam * 0.05}
          fill="rgba(11,13,18,0.6)" stroke={cor} strokeWidth={tam * 0.022}
          filter="url(#apGlow)" />
        {[0, 1, 2, 3].map((i) => {
          const y = -h / 2 + h * (0.28 + i * 0.16);
          const largura = w * (0.56 - (i % 3) * 0.13) * (0.9 + 0.1 * Math.sin(frame * 0.14 + i));
          return (
            <path key={i} d={`M ${-w * 0.30} ${y} H ${-w * 0.30 + largura}`}
              stroke={cor} strokeWidth={tam * 0.026} strokeLinecap="round" opacity={0.5} />
          );
        })}
        {[0, 1, 2].map((i) => {
          const on = interpolate(frame - assentaFrame - (2 - i) * 4, [0, 5], [0.18, 1], clamp) * aceso;
          return (
            <circle key={`l${i}`} cx={w * 0.40} cy={h * 0.26 - i * h * 0.26} r={tam * 0.026}
              fill={cor} opacity={on} />
          );
        })}
      </g>
    );
  };

  const Corpo: React.FC<{ tam: number; cor: string; aceso: number; opac?: number }> = (pr) =>
    objetoGlifo
      ? (
        <g opacity={pr.opac ?? 1} filter="url(#apGlow)">
          <Glifo nome={objetoGlifo} cor={pr.cor} tam={pr.tam} x={0} y={0} peso={2} />
          {pr.aceso > 0.01 && (
            <circle r={pr.tam * 0.58} fill="none" stroke={pr.cor} strokeWidth={pr.tam * 0.012}
              strokeDasharray="10 14" opacity={0.35 * pr.aceso}
              transform={`rotate(${frame * 0.9})`} />
          )}
        </g>
      )
      : <Bloco {...pr} />;

  const Rotulo: React.FC<{ x: number; y: number; s: number; cor: string; children: string; o?: number }> =
    ({ x, y, s, cor, children, o = 1 }) => (
      <text x={x} y={y} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={s}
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
            <GlowDefs id="apGlow" std={4} />
            <GlowDefs id="apForte" std={8} />
          </defs>

          {temCerca && Array.from({ length: 11 }, (_, i) => {
            const seg = (VH - 40) / 11;
            const y = 20 + i * seg;
            const p = frame >= cercaFrame
              ? interpolate(frame - cercaFrame - i * 2, [0, 18], [0, 1], { ...clamp, easing: OUT })
              : 0;
            if (p >= 0.99) return null;
            const dir = i % 2 ? 1 : -1;
            return (
              <path key={i} d={`M ${A.cerca} ${y + 4} V ${y + seg - 8}`}
                stroke={corSinal} strokeWidth={5} strokeLinecap="round"
                opacity={(1 - p) * 0.9}
                transform={`translate(${dir * 90 * p} ${-40 * p * p}) rotate(${dir * 34 * p} ${A.cerca} ${y})`} />
            );
          })}

          <g>
            <path d={`M ${A.ox - 118} ${A.oy + A.tamLa * 0.62} H ${A.ox + 118}
                      L ${A.ox + 84} ${A.oy + A.tamLa * 0.62 + 44} H ${A.ox - 84} Z`}
              fill="none" stroke="#6E7B8C" strokeWidth={4} strokeLinejoin="round" />
            {origemGlifo ? (
              <Glifo nome={origemGlifo} cor="#8C99A9" tam={70} x={A.ox} y={A.oy + A.tamLa * 0.62 + 78} peso={2} />
            ) : null}
          </g>

          {troncoOcupado && (
            <g transform={`translate(${A.ox} ${A.oy})`}>
              <Corpo tam={A.tamLa} cor={corPrimaria} aceso={0} opac={0.9} />
            </g>
          )}

          {grampoFrames.map((f0, i) => {
            const p = frame >= f0
              ? interpolate(frame - f0, [0, 16], [0, 1], { ...clamp, easing: OUT }) : 0;
            if (p >= 0.99) return null;
            const ang = -140 + i * (280 / Math.max(1, grampoFrames.length - 1 || 1));
            const r = A.tamLa * 0.56;
            const gx = A.ox + Math.cos((ang * Math.PI) / 180) * r;
            const gy = A.oy + Math.sin((ang * Math.PI) / 180) * r;
            return (
              <g key={i} opacity={1 - p}
                transform={`translate(${Math.cos((ang * Math.PI) / 180) * 130 * p} ${Math.sin((ang * Math.PI) / 180) * 130 * p - 30 * p * p})`}>
                <path d={`M ${gx - 22} ${gy - 16} H ${gx + 22} M ${gx - 22} ${gy - 16} V ${gy + 16} M ${gx + 22} ${gy - 16} V ${gy + 16}`}
                  fill="none" stroke={corAlerta} strokeWidth={7} strokeLinecap="round"
                  transform={`rotate(${ang + 90 + 200 * p} ${gx} ${gy})`} />
              </g>
            );
          })}

          {destinoGlifo && destinoIn > 0.01 && (
            <g opacity={destinoIn}
              transform={`translate(${A.dx} ${A.dy}) scale(${interpolate(destinoIn, [0, 1], [0.7, 1], clamp) * (1 + 0.014 * Math.sin(frame * 0.12))})`}>
              <g filter="url(#apGlow)">
                <Glifo nome={destinoGlifo} cor={corSinal} tam={A.tamCa * 1.28} x={0} y={0} peso={1.9} />
              </g>
              {destinoRotulo ? (
                <Rotulo x={0} y={A.tamCa * 0.78 + txt(52)} s={txt(52)} cor={corSinal}>{destinoRotulo}</Rotulo>
              ) : null}
            </g>
          )}

          {temViajante && (
            <>
              {viajando && [0.16, 0.30, 0.46].map((d, i) => {
                const tt = Math.max(0, t - d * 0.5);
                return (
                  <g key={i} opacity={0.20 - i * 0.05}
                    transform={`translate(${A.ox + (A.dx - A.ox) * tt} ${A.oy + (A.dy - A.oy) * tt})`}>
                    <Corpo tam={A.tamLa + (A.tamCa - A.tamLa) * tt} cor={corCopia} aceso={0} />
                  </g>
                );
              })}
              <g transform={`translate(${vx + (duplicou && t < 0.02 ? 34 * sep : 0)} ${vy - (duplicou && t < 0.02 ? 22 * sep : 0)}) scale(${snap})`}
                opacity={duplicaFrame >= 0 ? Math.min(1, sep * 1.8) : 1}>
                <Corpo tam={vtam} cor={corCopia} aceso={assentou ? 1 : 0} />

                {pecaFrames.map((f0, i) => {
                  const n = pecaFrames.length;
                  const px = (i - (n - 1) / 2) * (A.tamCa * 0.30);
                  const py = A.tamCa * 0.06;
                  const sai = interpolate(frame - f0 - i * 6, [0, 16], [0, 1], { ...clamp, easing: OUT });
                  const entra = interpolate(
                    spring({ frame: frame - f0 - i * 6 - 6, fps, config: { damping: 12, mass: 0.5, stiffness: 220 } }),
                    [0, 1], [0, 1], clamp);
                  const lado = A.tamCa * 0.115;
                  return (
                    <g key={`t${i}`}>
                      {sai > 0.02 && (
                        <rect x={px - lado / 2} y={py - lado / 2} width={lado} height={lado} rx={4}
                          fill="none" stroke={corSinal} strokeWidth={3} strokeDasharray="8 7"
                          opacity={Math.min(1, sai * 2) * (1 - entra * 0.8)} />
                      )}
                      {sai > 0.01 && sai < 1 && (
                        <rect x={px - lado / 2} y={py - lado / 2} width={lado} height={lado} rx={4}
                          fill="none" stroke="#8C99A9" strokeWidth={3.4} opacity={1 - sai}
                          transform={`translate(${70 * sai} ${-90 * sai}) rotate(${40 * sai} ${px} ${py})`} />
                      )}
                      {entra > 0.01 && (
                        <g opacity={Math.min(1, entra * 1.6)}
                          transform={`translate(0 ${-120 * (1 - entra)})`}>
                          <rect x={px - lado / 2} y={py - lado / 2} width={lado} height={lado} rx={4}
                            fill="none" stroke={corSinal} strokeWidth={4} filter="url(#apGlow)" />
                          {pecaGlifos[i] ? (
                            <Glifo nome={pecaGlifos[i]} cor={corSinal} tam={lado * 0.68} x={px} y={py} peso={2.2} />
                          ) : null}
                          {pecaRotulos[i] ? (
                            <Rotulo x={px} y={py + lado * 0.7 + txt(40)} s={txt(40)} cor={corSinal}>
                              {pecaRotulos[i]}
                            </Rotulo>
                          ) : null}
                        </g>
                      )}
                    </g>
                  );
                })}

                {duplicaRotulo && duplicou ? (
                  <Rotulo x={0} y={-A.tamCa * 0.40 - txt(54) * 0.35} s={txt(54)} cor={corCopia}
                    o={Math.min(1, sep * 1.6)}>{duplicaRotulo}</Rotulo>
                ) : null}
              </g>
            </>
          )}

          {plugueGlifo && plugueFrame >= 0 && frame >= plugueFrame && (() => {
            const p = interpolate(
              spring({ frame: frame - plugueFrame, fps, config: { damping: 12, mass: 0.6, stiffness: 210 } }),
              [0, 1], [0, 1], clamp);
            const py = A.dy + A.tamCa * 0.40 + 96 - 70 * (1 - p);
            return (
              <g opacity={Math.min(1, p * 1.7)}>
                <path d={`M ${A.dx} ${A.dy + A.tamCa * 0.33} V ${py - 54}`}
                  stroke={corSinal} strokeWidth={7} strokeLinecap="round" />
                <g filter="url(#apGlow)">
                  <Glifo nome={plugueGlifo} cor={corSinal} tam={152} x={A.dx} y={py} peso={2} />
                </g>
                {[0, 1, 2].map((k) => {
                  const q = ((frame * 0.030 + k * 0.33) % 1);
                  return (
                    <circle key={k} cx={A.dx - 46 + k * 46} cy={py - 130 + q * 96} r={9}
                      fill="none" stroke={corSinal} strokeWidth={4}
                      opacity={interpolate(q, [0, 0.15, 0.85, 1], [0, 1, 1, 0], clamp) * p} />
                  );
                })}
              </g>
            );
          })()}

          {cicloOn && (
            <g transform={`translate(${anelX} ${anelY})`}>
              <circle r={anelR} fill="none" stroke={corSinal} strokeWidth={5}
                strokeDasharray={`${anelR * 2.0} ${anelR * 1.14}`}
                opacity={0.9} transform={`rotate(${frame * 1.6})`} filter="url(#apGlow)" />
              {[0, 180].map((a) => {
                const rad = ((a + frame * 1.6) * Math.PI) / 180;
                const px = Math.cos(rad) * anelR;
                const py = Math.sin(rad) * anelR;
                return (
                  <path key={a} d={`M -20 -13 L 8 0 L -20 13`} fill="none" stroke={corSinal}
                    strokeWidth={5} strokeLinecap="round" strokeLinejoin="round"
                    transform={`translate(${px} ${py}) rotate(${a + frame * 1.6 + 90})`} />
                );
              })}
              {(() => {
                const rad = ((frame * 3.1) * Math.PI) / 180;
                return (
                  <g transform={`translate(${Math.cos(rad) * anelR} ${Math.sin(rad) * anelR})`}
                    filter="url(#apGlow)">
                    <Glifo nome="moeda" cor={corSinal} tam={62} x={0} y={0} peso={2.2} />
                  </g>
                );
              })()}
            </g>
          )}
        </svg>
      </div>

      <div style={{
        position: "absolute",
        left: atTop ? padLeft + A.dx * S : 1920 / 2 + (A.dx - VW / 2) * S,
        top: atTop ? padTop + A.dy * S : 1080 / 2 + (A.dy - VH / 2) * S,
      }}>
        <Ricochet frame={frame} fps={fps} impactFrame={assentaFrame} colors={[corSinal, corPrimaria]}
          spread={transparent ? 120 : 190} count={10} />
      </div>
      <Flash opacity={!transparent ? flash * 0.45 : 0} color={corSinal} />
    </AbsoluteFill>
  );
};

export const atravessaDefaults: Props = {
  objetoGlifo: "chassi",
  origemGlifo: "",
  destinoGlifo: "",
  destinoRotulo: "",
  destinoFrame: -1,
  cercaFrame: 12,
  grampoFrames: [12, 18, 24],
  duplicaFrame: -1,
  duplicaRotulo: "",
  atravessaFrame: 34,
  assentaFrame: 46,
  pecaFrames: [],
  pecaRotulos: [],
  pecaGlifos: [],
  copiaMudaCor: false,
  plugueGlifo: "",
  plugueFrame: -1,
  cicloFrame: -1,
  cicloMigraFrame: -1,
  impactFrame: 46,
  durF: 78,
  transparent: true,
  anchor: "top",
  padTop: 172,
  padLeft: 1000,
  scrim: 0.85,
  escala: 0.885,
  corPrimaria: KIN.gold,
  corSinal: KIN.cyan,
  corAlerta: KIN.red,
};

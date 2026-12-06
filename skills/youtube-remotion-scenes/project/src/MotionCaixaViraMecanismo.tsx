import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, Scrim, SNAP, useImpact, Vignette } from "./fx";

export const caixaViraMecanismoSchema = z.object({

  pecaFrames: z.array(z.number()),
  pecaRotulos: z.array(z.string()),
  pulsoMorreFrame: z.number(),
  enrolaFrame: z.number(),
  regimeFrame: z.number(),
  aneis: z.number(),
  impactFrame: z.number(),
  durF: z.number(),
  corPrimaria: z.string(),
  corSinal: z.string(),
  corAlerta: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof caixaViraMecanismoSchema>;

const VW = 800;
const VH = 620;
const CX = VW / 2;
const CY = VH / 2;
const LADO = 360;
const R_EXT = 262;

const MORTO = "#8A97A9";
const FOLGA = 32;

const tremor = (f: number, k: number) => Math.sin(f * 0.83 + k * 2.4) * 2.4 + Math.sin(f * 1.71 + k) * 1.4;

export const MotionCaixaViraMecanismo: React.FC<Props> = ({
  pecaFrames, pulsoMorreFrame, enrolaFrame, regimeFrame, aneis,
  impactFrame, durF, corPrimaria, corSinal, corAlerta,
  transparent, anchor, padTop, padLeft, scrim, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: transparent ? 1.4 : 3.4, pulse: 0,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(8, durF - SAIDA);
  const op = interpolate(frame, [0, 6, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const fCaixa = Number.isFinite(pecaFrames[0]) ? pecaFrames[0] : 12;
  const fMorre = Number.isFinite(pulsoMorreFrame) ? pulsoMorreFrame : (pecaFrames[1] ?? 24);
  const fEnrola = Number.isFinite(enrolaFrame) ? enrolaFrame : (pecaFrames[2] ?? 60);
  const fRegime = Number.isFinite(regimeFrame) ? regimeFrame : (pecaFrames[3] ?? 71);
  const N = Math.max(2, Math.min(6, Math.round(aneis)));

  const chega = interpolate(frame, [0, fCaixa], [0, 1], { ...clamp, easing: OUT });
  const caixaOp = interpolate(frame - fEnrola, [0, 12], [1, 0], clamp);

  const tBate = interpolate(frame - fMorre, [0, 11], [0, 1], { ...clamp, easing: OUT });
  const bateu = frame >= fMorre + 11;
  const xPulso = interpolate(tBate, [0, 1], [-70, CX - LADO / 2 - 10]);

  const enrola = interpolate(frame - fEnrola, [0, 18], [0, 1], { ...clamp, easing: SNAP });
  const emRegime = frame >= fRegime;

  const anel = (i: number) => {
    const r = R_EXT - i * (R_EXT * 0.62) / Math.max(1, N - 1);
    const dRegime = frame - fRegime;
    let sentido = i % 2 === 0 ? 1 : -1;
    let vel = 1.5 + i * 0.55;
    let dentes = 16 + i * 6;
    if (emRegime) {
      if (i === 0 && dRegime > 8) sentido *= -1;
      if (i === 1 && dRegime > 14) vel *= 2.3;
      if (i === 2 && dRegime > 20) dentes *= 2;
    }
    return { r, ang: frame * vel * sentido, dentes };
  };

  const dR = frame - fRegime;
  const salto = Math.max(0, Math.floor(dR / 13));
  const iAnel = salto % N;
  const angLuz = (dR * 13) * (Math.PI / 180);
  const rLuz = anel(iAnel).r;
  const luz = { x: CX + Math.cos(angLuz) * rLuz, y: CY + Math.sin(angLuz) * rLuz };

  const S = escala;
  const scrimRx = Math.min(52, (((VW * S) / 2 / 1920) / 0.38) * 100);
  const scrimRy = Math.min(78, (((VH * S) / 2 / 1080) / 0.38) * 100);

  const h = LADO / 2;
  const paredes = [
    `M ${CX - h + FOLGA} ${CY - h} H ${CX + h - FOLGA}`,
    `M ${CX + h} ${CY - h + FOLGA} V ${CY + h - FOLGA}`,
    `M ${CX + h - FOLGA} ${CY + h} H ${CX - h + FOLGA}`,
    `M ${CX - h} ${CY + h - FOLGA} V ${CY - h + FOLGA}`,
  ];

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
      {!transparent ? <Vignette color={corPrimaria} /> : null}
      {scrim > 0 ? (
        <Scrim
          cx={atTop ? ((padLeft + (VW * S) / 2) / 1920) * 100 : 50}
          cy={atTop ? ((padTop + (VH * S) / 2) / 1080) * 100 : 50}
          rx={scrimRx} ry={scrimRy} intensity={scrim * op}
        />
      ) : null}

      <div
        style={{
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${S})`,
          transformOrigin: atTop ? "top left" : "center",
          opacity: op,
        }}
      >
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ display: "block", overflow: "visible" }}>
          <defs>
            <GlowDefs id="cvmGlow" std={5} />
            <GlowDefs id="cvmForte" std={10} />
          </defs>

          {caixaOp > 0.01 && (
            <g
              opacity={caixaOp}
              transform={`translate(${CX} ${CY + interpolate(chega, [0, 1], [-90, 0])}) scale(${interpolate(enrola, [0, 1], [1, 0.55])}) translate(${-CX} ${-CY})`}
            >
              {paredes.map((d, i) => (
                <path
                  key={`w${i}`} d={d}
                  stroke={MORTO} strokeWidth={4.6} strokeLinecap="round" fill="none"
                  transform={`translate(${tremor(frame, i)} ${tremor(frame, i + 7)})`}
                  opacity={0.9}
                />
              ))}
            </g>
          )}

          {frame >= fMorre && frame < fEnrola && (
            <g>
              {!bateu && (
                <g filter="url(#cvmForte)">
                  <circle cx={xPulso} cy={CY} r={17} fill={corSinal} />
                  <circle cx={xPulso - 38} cy={CY} r={9} fill={corSinal} opacity={0.45} />
                  <circle cx={xPulso - 70} cy={CY} r={5} fill={corSinal} opacity={0.22} />
                </g>
              )}
              {bateu && (
                <g opacity={interpolate(frame - fMorre - 11, [0, 20], [1, 0], clamp)}>
                  <path
                    d={`M ${CX - h - 6} ${CY - 62} q -30 62 0 124`}
                    stroke={corAlerta} strokeWidth={6} fill="none" strokeLinecap="round"
                  />
                  <path
                    d={`M ${CX - h - 22} ${CY - 40} q -22 40 0 80`}
                    stroke={corAlerta} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.5}
                  />
                  {[0, 1, 2, 3, 4, 5].map((i) => {
                    const p = spring({ frame: frame - fMorre - 11 - i * 2, fps, config: { damping: 14, mass: 0.4, stiffness: 110 } });
                    return (
                      <circle key={`c${i}`}
                        cx={CX - h - 10 - p * (24 + i * 12)}
                        cy={CY - 34 + i * 14 + p * (64 + i * 16)}
                        r={6} fill={corAlerta} opacity={1 - p} />
                    );
                  })}
                </g>
              )}
            </g>
          )}

          {frame >= fEnrola && (
            <g opacity={interpolate(frame - fEnrola, [0, 10], [0, 1], clamp)}>
              {Array.from({ length: N }, (_, i) => {
                const a = anel(i);
                const r = a.r * interpolate(enrola, [0, 1], [0.32, 1]);
                const cor = i === 0 ? corPrimaria : i % 2 ? corSinal : corPrimaria;
                const passo = (Math.PI * 2) / a.dentes;
                return (
                  <g key={`a${i}`} transform={`translate(${CX} ${CY}) rotate(${a.ang})`}>
                    <circle r={r} fill="none" stroke={cor} strokeWidth={i === 0 ? 5 : 3.6}
                      opacity={0.95} filter="url(#cvmGlow)" />
                    {Array.from({ length: a.dentes }, (_, k) => {
                      const ang = k * passo;
                      const r1 = r - 11;
                      const r2 = r + 11;
                      return (
                        <path key={`d${k}`}
                          d={`M ${(Math.cos(ang) * r1).toFixed(1)} ${(Math.sin(ang) * r1).toFixed(1)} L ${(Math.cos(ang) * r2).toFixed(1)} ${(Math.sin(ang) * r2).toFixed(1)}`}
                          stroke={cor} strokeWidth={2.6} strokeLinecap="round" opacity={0.8} />
                      );
                    })}
                  </g>
                );
              })}

              <circle cx={CX} cy={CY} r={16 * enrola} fill="none" stroke={corPrimaria} strokeWidth={4}
                filter="url(#cvmGlow)" />
              <circle cx={CX} cy={CY} r={5 * enrola} fill={corPrimaria} />
            </g>
          )}

          {emRegime && (
            <g filter="url(#cvmForte)">
              <circle cx={luz.x} cy={luz.y} r={13} fill={corSinal} />
              <circle
                cx={CX + Math.cos(angLuz - 0.22) * rLuz}
                cy={CY + Math.sin(angLuz - 0.22) * rLuz}
                r={7} fill={corSinal} opacity={0.45} />
              <circle
                cx={CX + Math.cos(angLuz - 0.44) * rLuz}
                cy={CY + Math.sin(angLuz - 0.44) * rLuz}
                r={4} fill={corSinal} opacity={0.22} />
            </g>
          )}
        </svg>
      </div>

      {!atTop && (
        <div style={{ position: "absolute", left: "50%", top: "50%" }}>
          <Ricochet frame={frame} fps={fps} impactFrame={fEnrola} colors={[corPrimaria, corSinal]}
            spread={230} count={12} />
        </div>
      )}
      <Flash opacity={flash * 0.5} color={corPrimaria} />
    </AbsoluteFill>
  );
};

export const caixaViraMecanismoDefaults: Props = {
  pecaFrames: [12, 24, 60, 71],
  pecaRotulos: ["", "", "", ""],
  pulsoMorreFrame: 24,
  enrolaFrame: 60,
  regimeFrame: 71,
  aneis: 4,
  impactFrame: 60,
  durF: 108,
  corPrimaria: KIN.gold,
  corSinal: KIN.cyan,
  corAlerta: KIN.red,
  transparent: false,
  anchor: "center",
  padTop: 172,
  padLeft: 1000,
  scrim: 0,
  escala: 1.45,
};

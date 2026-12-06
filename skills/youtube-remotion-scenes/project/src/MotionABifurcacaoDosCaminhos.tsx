import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, Ricochet, Scrim, SNAP, SUCK, useImpact } from "./fx";

export const aBifurcacaoDosCaminhosSchema = z.object({
  durF: z.number().int().default(132),
  impactFrame: z.number().int().default(12),
  degrausF: z.number().int().default(21),
  blocoF: z.number().int().default(70),
  picoF: z.number().int().default(115),
  fadeOutF: z.number().int().default(8),
  scrimOp: z.number().default(0),
  nodeX: z.number().default(610),
  nodeY: z.number().default(402),
  topY: z.number().default(318),
  escadaX: z.number().default(510),
  escadaY: z.number().default(500),
  lisoX: z.number().default(716),
  lisoY: z.number().default(512),
  traco: z.number().default(18),
  corTrilho: z.string().default(KIN.gold),
  corPulso: z.string().default(KIN.cyan),
  transparent: z.boolean().default(true),
});
export type ABifurcacaoDosCaminhosProps = z.infer<typeof aBifurcacaoDosCaminhosSchema>;
export const aBifurcacaoDosCaminhosDefaults: ABifurcacaoDosCaminhosProps =
  aBifurcacaoDosCaminhosSchema.parse({});

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ciclo = (f: number, periodo: number) => (((f % periodo) + periodo) % periodo) / periodo;

export const MotionABifurcacaoDosCaminhos: React.FC<ABifurcacaoDosCaminhosProps> = ({
  durF, impactFrame, degrausF, blocoF, picoF, fadeOutF, scrimOp,
  nodeX, nodeY, topY, escadaX, escadaY, lisoX, lisoY, traco, corTrilho, corPulso,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fade = interpolate(frame, [durF - 1 - fadeOutF, durF - 1], [1, 0], clamp);
  const { shakeX, shakeY, pulse } = useImpact(frame, fps, picoF, { shake: 2, pulse: 0.1 });

  const abre = interpolate(frame, [impactFrame, impactFrame + 8], [0, 1], {
    ...clamp, easing: SUCK,
  });
  const blur = interpolate(frame, [impactFrame, impactFrame + 4, impactFrame + 8], [0, 3.2, 0], clamp);

  const acende = interpolate(frame, [picoF - 4, picoF], [0, 1], { ...clamp, easing: SNAP });
  const flash = interpolate(frame - picoF, [0, 2, 10], [0, 0.55, 0], clamp);
  const esmaece = interpolate(frame, [picoF - 4, picoF], [1, 0.35], clamp);

  const bloco = interpolate(frame, [blocoF, blocoF + 6], [0, 1], { ...clamp, easing: SNAP });

  const passoX = (escadaX - nodeX) / 4;
  const passoY = (escadaY - nodeY) / 4;
  const dEscada =
    `M${nodeX},${nodeY} ` + [0, 1, 2, 3].map(() => `h${passoX} v${passoY}`).join(" ");

  const passos = [0, 1, 2, 3].map((i) =>
    interpolate(frame, [degrausF + i * 3, degrausF + i * 3 + 6], [0, 1], {
      ...clamp, easing: SNAP,
    }),
  );
  const revEscada =
    frame < degrausF
      ? abre * 0.22
      : 0.22 + 0.195 * (passos[0] + passos[1] + passos[2] + passos[3]);

  const pulsoTrilho = ciclo(frame, 36);
  const pulsoRamo = ciclo(frame - impactFrame - 8, 36);
  const noTrilho = frame < impactFrame + 4;
  const nosRamos = frame >= impactFrame + 8;

  const corQuente = "#FFF3D2";
  const corEscada = acende > 0.02 ? corQuente : corTrilho;
  const glowEscada = 3.5 + acende * 6;

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      {scrimOp > 0 ? (
        <Scrim cx={31.8} cy={38.9} rx={16} ry={26} intensity={scrimOp * fade} />
      ) : null}
      <AbsoluteFill
        style={{ opacity: fade, transform: `translate(${shakeX}px, ${shakeY}px)` }}
      >
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{
            position: "absolute",
            left: 0,
            top: 0,

            filter:
              "drop-shadow(0 0 4px rgba(0,0,0,0.98)) drop-shadow(0 0 10px rgba(0,0,0,0.85)) drop-shadow(0 2px 3px rgba(0,0,0,0.9))",
          }}
        >
          <defs>
            <GlowDefs id="bifGlow" std={3.5} />
            <GlowDefs id="bifGlowHot" std={glowEscada} />
            <GlowDefs id="bifPulso" std={5} />
          </defs>

          <circle
            cx={nodeX}
            cy={lerp(topY, nodeY, 0.5)}
            r={30}
            fill={corTrilho}
            opacity={0.24 + 0.08 * Math.sin(frame / 6)}
            style={{ filter: "blur(13px)" }}
          />

          <rect
            x={nodeX - traco / 2} y={topY} width={traco} height={nodeY - topY} rx={traco / 2}
            fill={corTrilho} filter="url(#bifGlow)"
          />

          <g style={{ filter: blur > 0.05 ? `blur(${blur}px)` : undefined }}>
            <line
              x1={nodeX} y1={nodeY} x2={lisoX} y2={lisoY}
              stroke={corTrilho} strokeWidth={traco} strokeLinecap="round"
              pathLength={1} strokeDasharray={1} strokeDashoffset={1 - abre}
              opacity={esmaece} filter="url(#bifGlow)"
            />
            <path
              d={dEscada}
              fill="none"
              stroke={corEscada} strokeWidth={(traco + acende * 3) * (1 + pulse * 0.25)}
              strokeLinecap="round" strokeLinejoin="round"
              pathLength={1} strokeDasharray={1} strokeDashoffset={1 - revEscada}
              filter="url(#bifGlowHot)"
            />
          </g>

          {frame >= blocoF ? (
            <g
              transform={`translate(${lisoX - 4} ${lisoY - 3}) scale(${lerp(0.6, 1, bloco)})`}
              opacity={lerp(0.5, 1, Math.min(1, bloco * 1.8)) * esmaece}
            >
              <rect x={-38} y={-18} width={76} height={36} rx={7}
                fill="#0B0D12" opacity={0.85} />
              <rect
                x={-37} y={-17} width={74} height={34} rx={6}
                fill={corTrilho} filter="url(#bifGlow)"
              />
            </g>
          ) : null}

          <circle cx={nodeX} cy={nodeY} r={14 + pulse * 10} fill={corTrilho} filter="url(#bifGlow)" />
          {frame >= impactFrame && frame < impactFrame + 12 ? (
            <circle
              cx={nodeX} cy={nodeY}
              r={interpolate(frame - impactFrame, [0, 12], [8, 46], clamp)}
              fill="none" stroke={corPulso} strokeWidth={4}
              opacity={interpolate(frame - impactFrame, [0, 12], [0.95, 0], clamp)}
            />
          ) : null}

          {noTrilho ? (
            <circle
              cx={nodeX} cy={lerp(topY + 14, nodeY, pulsoTrilho)} r={11}
              fill={corPulso} filter="url(#bifPulso)"
            />
          ) : null}
          {nosRamos ? (
            <>
              <circle
                cx={nodeX + passoX * 4 * pulsoRamo * revEscada}
                cy={nodeY + passoY * 4 * pulsoRamo * revEscada}
                r={9} fill={corPulso} filter="url(#bifPulso)"
              />
              <circle
                cx={lerp(nodeX, lisoX, pulsoRamo * abre)}
                cy={lerp(nodeY, lisoY, pulsoRamo * abre)}
                r={9} fill={corPulso} filter="url(#bifPulso)" opacity={esmaece}
              />
            </>
          ) : null}
        </svg>

        {flash > 0.01 ? (
          <div
            style={{
              position: "absolute",
              left: 470, top: 322, width: 280, height: 205,
              background: `radial-gradient(50% 50% at 45% 55%, ${corQuente}, transparent 68%)`,
              opacity: flash,
              mixBlendMode: "screen",
              pointerEvents: "none",
            }}
          />
        ) : null}

        <div style={{ position: "absolute", left: 552, top: 436, width: 0, height: 0 }}>
          <Ricochet
            frame={frame} fps={fps} impactFrame={picoF}
            colors={[corTrilho, corPulso]} count={9} spread={64}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

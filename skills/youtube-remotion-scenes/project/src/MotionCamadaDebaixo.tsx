import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, PISO, SNAP, SUCK, useImpact } from "./fx";
import { depthBlur, Plane3D, Stage3D } from "./fx3d";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const camadaDebaixoSchema = z.object({

  camadas: z.number(),

  indice: z.number(),

  conector: z.string(),

  impactFrame: z.number(),

  passoF: z.number(),
  durF: z.number(),
  corBalao: z.string(),
  corSelo: z.string(),
  transparent: z.boolean(),
  escala: z.number(),
});
type Props = z.infer<typeof camadaDebaixoSchema>;

export const MotionCamadaDebaixo: React.FC<Props> = ({
  camadas, indice, conector, impactFrame, passoF, durF, corBalao, corSelo, transparent, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 5.2, pulse: 0 });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(10, durF - SAIDA);
  const op = interpolate(frame, [0, 5, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const TRAVA = impactFrame + passoF * (camadas - 1) + 4;

  const entra = spring({ frame: frame - 1, fps, config: { damping: 13, mass: 0.5, stiffness: 210 } });
  const respira = 1 + 0.024 * Math.sin(frame * 0.16);

  const recuo = interpolate(frame - impactFrame, [0, 22], [1, 0], { ...clamp, easing: SUCK });
  const zoomCam = interpolate(recuo, [0, 1], [0.82, 1.14], clamp);

  const abre = interpolate(frame - impactFrame, [0, 10], [0, 1], { ...clamp, easing: SUCK });

  const trava = interpolate(spring({ frame: frame - TRAVA, fps, config: { damping: 10, mass: 0.5, stiffness: 240 } }),
    [0, 0.5, 1], [0, 1, 0], clamp);
  const travado = frame >= TRAVA;

  const PASSO_Y = 70, PASSO_Z = 56, BASE_Y = 5, BALAO_FIM = -34;

  const vira = interpolate(frame - TRAVA, [0, 12], [0, 1], { ...clamp, easing: SNAP });
  const balaoY = interpolate(vira, [0, 1], [0, BALAO_FIM], clamp);
  const balaoS = interpolate(vira, [0, 1], [1, 0.5], clamp) * respira;

  const minFS = PISO / Math.max(0.5, escala);
  const selo = interpolate(frame - TRAVA - 5, [0, 10], [0, 1], { ...clamp, easing: SNAP });

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && (
        <AbsoluteFill style={{
          background: `radial-gradient(52% 46% at 50% 42%, ${corBalao}1F, transparent 74%)`,
        }} />
      )}
      <AbsoluteFill style={{
        opacity: op,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${escala * zoomCam * (1 + trava * 0.012)})`,
        transformOrigin: "50% 44%",
      }}>
        <Stage3D perspective={880} originX={50} originY={36}>
          {Array.from({ length: camadas }, (_, k) => {
            const i = camadas - 1 - k;
            if (i === 0) return null;
            const nasce = impactFrame + i * passoF;
            const t = interpolate(frame - nasce, [0, 10], [0, 1], { ...clamp, easing: SUCK });
            const a = interpolate(frame - nasce, [0, 7], [0, 1], { ...clamp, easing: OUT });
            if (a <= 0.001) return null;
            const y = BASE_Y + i * PASSO_Y * (1 + trava * 0.05) * t;
            const zz = -i * PASSO_Z * t;
            const pulso = travado ? 0.5 + 0.5 * Math.sin(frame * 0.13 + i * 0.95) : 1;
            return (
              <Plane3D key={i}
                y={y} z={zz}
                rotX={58} rotY={-14}
                w={860} h={452} depth={13} radius={22}
                bg={`linear-gradient(150deg, rgba(34,46,62,0.58), rgba(14,20,29,0.62))`}
                border={`rgba(77,208,225,${(0.24 + 0.3 * pulso).toFixed(2)})`}
                glow={`rgba(77,208,225,${(0.10 + 0.16 * pulso).toFixed(2)})`}
                opacity={a * (0.55 + 0.45 * pulso) * interpolate(i, [1, camadas - 1], [1, 0.72], clamp)}
                blurOverride={depthBlur(zz, 0, 0.009, 6) + (1 - a) * 4}
                shadow={false}
              />
            );
          })}

          {vira > 0.02 ? (
            <Plane3D y={BASE_Y} z={0} rotX={58} rotY={-14}
              w={860} h={452} depth={13} radius={22}
              bg={`linear-gradient(150deg, rgba(40,56,74,0.72), rgba(16,24,34,0.7))`}
              border={`rgba(77,208,225,0.72)`} glow={`rgba(77,208,225,0.28)`}
              opacity={vira} shadow={false} />
          ) : null}
        </Stage3D>

        {abre > 0.001 && abre < 0.999 ? (
          <AbsoluteFill style={{ pointerEvents: "none" }}>
            {[-1, 1].map((lado) => (
              <div key={lado} style={{
                position: "absolute", left: "50%", top: 545,
                width: 470, height: 5, marginLeft: lado < 0 ? -470 : 0,
                background: `linear-gradient(${lado < 0 ? "90deg" : "270deg"}, rgba(77,208,225,0), ${corBalao})`,
                transform: `translateX(${lado * abre * 430}px)`,
                opacity: 1 - abre * 0.5,
                filter: `blur(${abre * 3}px)`,
              }} />
            ))}
          </AbsoluteFill>
        ) : null}

        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <div style={{
            transform: `translateY(${balaoY - 60}px) scale(${balaoS * interpolate(entra, [0, 1], [0.86, 1], clamp)})`,
            opacity: interpolate(entra, [0, 0.4], [0, 1], clamp),
          }}>
            <div style={{
              position: "relative", width: 300, height: 118, borderRadius: 26,
              border: `4px solid ${corBalao}`,
              boxShadow: `0 0 26px ${corBalao}55, inset 0 0 22px ${corBalao}1A`,
            }}>
              {[0, 1].map((r) => (
                <div key={r} style={{
                  position: "absolute", left: 30, top: 34 + r * 30,
                  width: r ? 150 : 210, height: 12, borderRadius: 6,
                  background: corBalao, opacity: 0.55,
                }} />
              ))}
              <div style={{
                position: "absolute", left: 34, bottom: -20, width: 0, height: 0,
                borderLeft: `4px solid transparent`, borderRight: `26px solid transparent`,
                borderTop: `24px solid ${corBalao}`, opacity: 0.9,
              }} />
            </div>
          </div>
        </AbsoluteFill>

        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", pointerEvents: "none" }}>
          <div style={{
            display: "flex", alignItems: "baseline", gap: 14,
            transform: `translate(${214}px, ${balaoY - 66}px) scale(${interpolate(selo, [0, 1], [0.6, 1], clamp)})`,
            opacity: selo, fontFamily: SANS, color: corSelo,
            textShadow: "0 0 3px #000, 0 6px 20px rgba(0,0,0,0.9)",
          }}>
            <span style={{ fontWeight: 800, fontSize: Math.max(minFS, 92), lineHeight: 1 }}>{indice}</span>
            <span style={{ fontWeight: 700, fontSize: Math.max(minFS, 40), opacity: 0.9 }}>{conector}</span>
            <span style={{ fontWeight: 800, fontSize: Math.max(minFS, 62) }}>{camadas}</span>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      <Flash opacity={flash} color={corBalao} at="50% 46%" />
    </AbsoluteFill>
  );
};

export const camadaDebaixoDefaults: Props = {
  camadas: 7,
  indice: 1,
  conector: "de",
  impactFrame: 12,
  passoF: 3,
  durF: 84,
  corBalao: KIN.cyan,
  corSelo: KIN.gold,
  transparent: false,
  escala: 1,
};

import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, PISO, Ricochet, useImpact, Vignette } from "./fx";
import { cameraAt, Dust3D, Floor3D, Plane3D, Stage3D } from "./fx3d";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const camadasProfSchema = z.object({
  durF: z.number(),
  impactFrame: z.number(),
  antes: z.number(),
  depois: z.number(),
  unidade: z.string(),
  plural: z.string(),
  nomes: z.array(z.string()),
  transparent: z.boolean(),
  escala: z.number(),
});
type Props = z.infer<typeof camadasProfSchema>;

const PASSO_Z = 128;
const PASSO_X = 16;
const PASSO_Y = 30;

export const MotionCamadasEmProfundidade: React.FC<Props> = ({
  durF, impactFrame, antes, depois, unidade, plural, nomes, transparent, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: 4.2, flashDur: 12, pulse: 0.1,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(8, durF - SAIDA);
  const op = interpolate(frame, [0, 4, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const cam = cameraAt(frame, [
    { at: 0, rotY: 0, rotX: 0, z: -30, originX: 50, originY: 47 },
    { at: 8, rotY: 0, rotX: 0, z: 0, originX: 50, originY: 47 },
    { at: 52, rotY: 25, rotX: 6, z: -70, originX: 43, originY: 45 },
    { at: impactFrame, rotY: 25, rotX: 6, z: -70, originX: 43, originY: 45 },
    { at: impactFrame + 12, rotY: 32, rotX: 7, z: -200, originX: 46, originY: 46 },
    { at: durF, rotY: 30, rotX: 7, z: -215, originX: 46, originY: 46 },
  ], Easing.inOut(Easing.cubic));

  const nascer = (i: number) =>
    spring({ frame: frame - impactFrame - i * 0.6, fps,
      config: { damping: 15, mass: 0.55, stiffness: 250 } });

  const arteriaP = interpolate(frame - impactFrame, [3, 16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const fundo = Math.max(1, depois - antes) + 0.6;
  const arteriaZ = interpolate(arteriaP, [0, 1], [-fundo * PASSO_Z, 140]);
  const arteriaViva = arteriaP > 0.001 && arteriaP < 0.999;

  const cursor = frame < impactFrame ? (Math.floor(frame / 9) % 2 === 0 ? 1 : 0.05) : 0.12;

  const numero = frame >= impactFrame ? depois : antes;
  const punchNum = interpolate(
    spring({ frame: frame - impactFrame, fps, config: { damping: 9, mass: 0.5, stiffness: 240 } }),
    [0, 0.45, 1], [1, 1.22, 1], clamp,
  );
  const txtIn = interpolate(frame, [4, 12], [0, 1], clamp);

  const tira = interpolate(frame, [impactFrame - 9, impactFrame - 1], [0, 1], clamp);
  const tiraDim = interpolate(frame, [impactFrame - 9, impactFrame - 1, impactFrame], [0.34, 0.34, 1], clamp);

  const nomesLinha = nomes.join("   ·   ");
  const nomeSize = fit(nomesLinha.length, 1560, PISO, 38, 0.52);

  const CORES = [KIN.cyan, KIN.cyan, KIN.cyan, KIN.cyan, KIN.cyan, KIN.cyan];

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op,
    }}>
      {!transparent && <Vignette color={KIN.cyan} />}

      <div style={{
        position: "absolute", inset: 0,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${escala * (1 + pulse)})`,
      }}>
        <Stage3D perspective={860} originX={cam.originX} originY={cam.originY}
          rotX={cam.rotX} rotY={cam.rotY} z={cam.z}>
          <Floor3D y={330} color={KIN.cyan} size={2800} />
          <Dust3D frame={frame} count={22} color={KIN.cyan} span={1500} />

          {Array.from({ length: Math.max(0, depois - antes) }, (_, i) => {
            const p = nascer(i);
            if (p <= 0.002) return null;
            const zAlvo = -(i + 1) * PASSO_Z;
            const zi = interpolate(p, [0, 1], [40, zAlvo], clamp);

            const fase = Math.sin(frame * (0.09 + i * 0.021) + i * 1.31);
            const varre = Math.exp(-Math.pow((arteriaZ - zi) / 96, 2));
            const luz = 0.42 + 0.24 * fase + 0.9 * varre;
            const c = CORES[i % CORES.length];
            return (
              <Plane3D key={i} x={(i + 1) * PASSO_X} y={-(i + 1) * PASSO_Y} z={zi}
                w={560} h={376} depth={16} radius={14}
                bg={`rgba(11,17,24,${0.36 + 0.1 * varre})`}
                border={c}
                glow={`rgba(77,208,225,${0.18 + 0.5 * varre})`}
                opacity={interpolate(p, [0, 0.3], [0, 1], clamp) * Math.min(1, 0.6 + luz * 0.6)}
                blurOverride={Math.min(2.2, i * 0.34)}
                shadow={false}
              >
                <div style={{
                  position: "absolute", left: 0, right: 0, top: 0, height: 4,
                  background: "#BFF3FA",
                  opacity: 0.5 + 0.35 * Math.max(0, fase) + 0.45 * varre,
                  boxShadow: `0 0 ${10 + 22 * varre}px rgba(191,243,250,0.9)`,
                }} />
                <div style={{
                  position: "absolute", inset: 12, borderRadius: 9,
                  border: `1.5px solid rgba(77,208,225,${0.18 + 0.4 * Math.max(0, fase)})`,
                }} />
              </Plane3D>
            );
          })}

          {arteriaViva ? (
            <Plane3D
              x={interpolate(arteriaZ, [-fundo * PASSO_Z, 0], [fundo * PASSO_X, 0], clamp)}
              y={interpolate(arteriaZ, [-fundo * PASSO_Z, 0], [-fundo * PASSO_Y, 0], clamp)}
              z={arteriaZ} w={624} h={13} depth={5} radius={7}
              bg="linear-gradient(90deg, rgba(255,194,75,0) 0%, #FFE7B4 50%, rgba(255,194,75,0) 100%)"
              glow="rgba(255,194,75,0.85)" opacity={interpolate(arteriaP, [0, 0.14, 0.86, 1], [0, 1, 1, 0], clamp)}
              blurOverride={0} shadow={false} />
          ) : null}

          <Plane3D x={0} y={0} z={0} w={560} h={376} depth={5} radius={14}
            bg="rgba(13,16,21,0.92)"
            border={frame < impactFrame ? "#77808F" : KIN.cyan}
            glow={frame < impactFrame ? "rgba(150,160,175,0.22)" : "rgba(255,194,75,0.4)"}
            blurOverride={0} shadow={false}
          >
            <div style={{
              position: "absolute", left: 0, right: 0, top: 0, height: 4, background: "#BFF3FA",
              opacity: interpolate(frame - impactFrame, [0, 6], [0, 0.85], clamp),
              boxShadow: "0 0 14px rgba(191,243,250,0.9)",
            }} />
            <div style={{
              position: "absolute", left: 34, top: 40, right: 34,
              fontFamily: SANS, fontWeight: 600,
            }}>
              <div style={{ height: 12, width: "62%", borderRadius: 6, background: "rgba(160,171,187,0.42)" }} />
              <div style={{ height: 12, width: "40%", borderRadius: 6, marginTop: 18,
                background: "rgba(160,171,187,0.30)" }} />
              <div style={{ height: 12, width: "52%", borderRadius: 6, marginTop: 18,
                background: "rgba(160,171,187,0.20)" }} />
              <div style={{
                marginTop: 34, width: 16, height: 44, background: "#C9D2DE", opacity: cursor,
                boxShadow: "0 0 14px rgba(201,210,222,0.6)",
              }} />
            </div>
          </Plane3D>
        </Stage3D>
      </div>

      <div style={{
        position: "absolute", left: 0, right: 0, top: 78, textAlign: "center",
        fontFamily: SANS, opacity: txtIn,
      }}>
        <span style={{
          display: "inline-block", fontWeight: 800, fontSize: 152, lineHeight: 1, letterSpacing: -6,
          color: frame >= impactFrame ? KIN.gold : "#8E97A6",
          transform: `scale(${punchNum})`, verticalAlign: "middle",
          textShadow: frame >= impactFrame
            ? "0 0 6px #000, 0 0 30px rgba(255,194,75,0.6), 0 8px 26px rgba(0,0,0,0.85)"
            : "0 6px 24px rgba(0,0,0,0.85)",
        }}>{numero}</span>
        <span style={{
          display: "inline-block", fontWeight: 800, fontSize: 66, lineHeight: 1, letterSpacing: 3,
          color: "#fff", marginLeft: 22, verticalAlign: "middle",
          textShadow: "0 0 4px #000, 0 8px 26px rgba(0,0,0,0.85)",
        }}>
          {unidade}
          <span style={{ opacity: interpolate(frame - impactFrame, [0, 5], [0, 1], clamp) }}>{plural}</span>
        </span>
      </div>

      <div style={{
        position: "absolute", left: 0, right: 0, bottom: 84, textAlign: "center",
        fontFamily: SANS, fontWeight: 800, fontSize: nomeSize, letterSpacing: 1.5,
        color: "#EAF4F7", opacity: tira * tiraDim,
        transform: `translateY(${interpolate(tira, [0, 1], [16, 0], clamp)}px)`,
        textShadow: "0 0 4px #000, 0 0 12px rgba(0,0,0,0.9), 0 6px 20px rgba(0,0,0,0.9)",
      }}>{nomesLinha}</div>

      <div style={{ position: "absolute", left: "50%", top: "47%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.cyan, KIN.gold]}
          spread={230} count={16} />
      </div>
      <Flash opacity={flash} color={KIN.gold} at="50% 47%" />
    </AbsoluteFill>
  );
};

export const camadasProfDefaults: Props = {
  durF: 93,
  impactFrame: 71,
  antes: 1,
  depois: 6,
  unidade: "CAMADA",
  plural: "S",
  nomes: ["inbox", "agentes", "roteadores", "follow-up", "funis", "webhooks"],
  transparent: false,
  escala: 1,
};

import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, PISO, Ricochet, Scrim, SNAP, SUCK, useImpact } from "./fx";
import { Plane3D, Stage3D } from "./fx3d";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const caixaLacradaSchema = z.object({
  rotuloLacrado: z.string(),
  rotuloAberto: z.string(),
  camadas: z.number(),
  corLacre: z.string(),
  corChave: z.string(),
  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean().optional(),
  scrim: z.number().optional(),
  padLeft: z.number().optional(),
  padTop: z.number().optional(),
  escala: z.number().optional(),
  anchor: z.enum(["center", "top"]),
});
type Props = z.infer<typeof caixaLacradaSchema>;

const W = 950, H = 500;
const CX_A = -248, CX_B = 236, CY = -46;
const BOX_W = 272, BOX_H = 244;
const ROT_A_Y = 392, ROT_B_Y = 392;
const DES_CY = 250, DES_HH = 250;

const HALO = "0 0 2px #000, 0 0 6px #000, 0 0 16px rgba(0,0,0,0.95), 0 8px 20px rgba(0,0,0,0.9)";

export const MotionCaixaLacrada: React.FC<Props> = ({
  rotuloLacrado, rotuloAberto, camadas, corLacre, corChave, impactFrame, durF,
  transparent, scrim, padLeft, padTop, escala, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 2.8, pulse: 0.06 });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(8, durF - SAIDA);
  const op = interpolate(frame, [0, 5, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const S = escala ?? 1;
  const L = padLeft ?? 110;
  const T = anchor === "top" ? (padTop ?? 280) : (1080 - H * S) / 2;
  const t = frame - impactFrame;

  const poeA = spring({ frame: frame - 0, fps, config: { damping: 15, mass: 0.6, stiffness: 230 } });
  const poeB = spring({ frame: frame - 3, fps, config: { damping: 15, mass: 0.6, stiffness: 230 } });
  const entA = interpolate(poeA, [0, 1], [0, 1], clamp);
  const entB = interpolate(poeB, [0, 1], [0, 1], clamp);

  const BATE = 9;

  const desmonte = interpolate(t, [0, 26], [0, 1], { ...clamp, easing: SUCK });
  const gira = t > 0 ? Math.sin(t * 0.055) * 7 : 0;

  const K = [2, BATE, BATE + 8, 34, 54] as const;
  const chaveX = interpolate(frame, K, [CX_A - 20, CX_A + 26, CX_A - 78, CX_A - 78, CX_B + 86], { ...clamp, easing: OUT });
  const chaveY = interpolate(frame, K, [CY - 250, CY - 128, CY - 232, CY - 232, CY - 44], { ...clamp, easing: OUT });
  const chaveRot = interpolate(frame, K, [-6, -4, -54, -54, -104], { ...clamp, easing: OUT });

  const chaveZ = interpolate(frame, [34, 54], [190, -62], { ...clamp, easing: SUCK });

  const encaixe = spring({ frame: frame - 54, fps, config: { damping: 10, mass: 0.5, stiffness: 260 } });
  const chaveEntra = interpolate(encaixe, [0, 1], [0, -26], clamp);
  const chaveBlur = Math.min(7, Math.abs(
    chaveY - interpolate(frame - 1, K, [CY - 250, CY - 128, CY - 232, CY - 232, CY - 44], { ...clamp, easing: OUT })
  ) * 0.2);

  const carA = spring({ frame: frame - BATE - 3, fps, config: { damping: 11, mass: 0.6, stiffness: 210 } });
  const carB = spring({ frame: frame - 58, fps, config: { damping: 11, mass: 0.6, stiffness: 210 } });
  const carimbo = (p: number) => ({
    opacity: interpolate(p, [0, 0.25], [0, 1], clamp),
    transform: `scale(${interpolate(p, [0, 0.5, 1], [1.6, 0.93, 1], clamp)}) rotate(${interpolate(p, [0, 1], [-6, -2], clamp)}deg)`,
  });

  const ROT_SIZE = Math.max(PISO, fit(Math.max(rotuloLacrado.length, rotuloAberto.length), 250, PISO, 58, 0.62));
  const lacrePulsa = 0.72 + 0.28 * Math.max(0, Math.sin(frame * 0.5));

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {transparent && scrim ? (
        <>
          <Scrim cx={((L + (W / 2) * S) / 1920) * 100} cy={((T + DES_CY * S) / 1080) * 100}
            rx={62} ry={148} intensity={scrim * op} />
          <Scrim cx={((L + (W / 2) * S) / 1920) * 100} cy={((T + DES_CY * S) / 1080) * 100}
            rx={62} ry={148} intensity={scrim * op} />
        </>
      ) : null}

      <div style={{
        position: "absolute", left: L, top: T, width: W, height: H,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${S * (1 + pulse * 0.28)})`,
        transformOrigin: "50% 44%",
      }}>
        <Stage3D perspective={1150} originX={42} originY={44} rotX={7} rotY={-19}>
          <Plane3D
            x={CX_A} y={CY + (1 - entA) * -120} z={0}
            w={BOX_W} h={BOX_H} depth={30} radius={8}
            bg="linear-gradient(158deg, #1B2029 0%, #0C0F14 60%, #05070A 100%)"
            border="#5A6674" opacity={entA}
            glow={t > 0 ? undefined : `rgba(228,87,76,${0.18 * lacrePulsa})`}
          >
            <div style={{ position: "absolute", left: 0, right: 0, top: "44%", height: 34,
              background: corLacre, opacity: 0.92 * lacrePulsa,
              boxShadow: `0 0 26px ${corLacre}` }} />
            <div style={{ position: "absolute", left: 0, right: 0, top: "44%", marginTop: 15,
              height: 3, background: "rgba(255,255,255,0.55)", opacity: lacrePulsa }} />
          </Plane3D>

          {Array.from({ length: camadas }, (_, i) => {
            const d = interpolate(desmonte, [0, 1], [0, 1], clamp);
            const zi = -i * 118 * d;
            const yi = i * 27 * d;
            const xi = i * 44 * d;
            return (
              <Plane3D key={i}
                x={CX_B + xi} y={CY + yi + (1 - entB) * -120} z={zi}
                rotY={gira * (0.4 + i * 0.22)} rotX={2 * i * d}
                w={BOX_W} h={BOX_H - i * 4} depth={16} radius={8}
                bg={`linear-gradient(158deg, rgba(28,36,46,${0.96 - i * 0.06}) 0%, rgba(10,13,18,0.96) 70%)`}
                border={i === 1 ? corChave : "#6E7B8B"}
                glow={i === 1 && frame > 46 ? `${corChave}77` : undefined}
                opacity={entB}
                focusZ={0}
              />
            );
          })}

          <div style={{
            position: "absolute", left: "50%", top: "50%", width: 132, height: 210,
            marginLeft: -66, marginTop: -42,
            transformStyle: "preserve-3d",
            transform: `translate3d(${chaveX}px, ${chaveY}px, ${chaveZ + chaveEntra}px) rotateZ(${chaveRot}deg)`,
            transformOrigin: "50% 20%",
            filter: chaveBlur > 0.6 ? `blur(${chaveBlur}px)` : undefined,
          }}>
            <svg width={132} height={210} viewBox="-66 -42 132 210" style={{
              overflow: "visible",
              filter: `drop-shadow(0 0 10px ${corChave}) drop-shadow(0 0 3px #000)`,
            }}>
              <path d="M-46 -34 L-46 6 L-18 6 L-18 26 L18 26 L18 6 L46 6 L46 -34 L22 -34 L22 -12
                       L-22 -12 L-22 -34 Z"
                fill="rgba(11,13,18,0.92)" stroke={corChave} strokeWidth={5} strokeLinejoin="round" />
              <rect x={-15} y={22} width={30} height={130} rx={15}
                fill="rgba(11,13,18,0.92)" stroke={corChave} strokeWidth={5} />
              <rect x={-5} y={48} width={10} height={78} rx={5} fill={corChave} opacity={0.4} />
            </svg>
          </div>
        </Stage3D>

        <div style={{ position: "absolute", left: W / 2 + CX_A + 26, top: H / 2 + CY - 100 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={BATE}
            colors={[corLacre, "#FFD9A0"]} count={12} spread={130} />
        </div>
        <div style={{ position: "absolute", left: W / 2 + CX_B, top: H / 2 + CY }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[corChave, "#fff"]} count={10} spread={160} />
        </div>

        <div style={{ position: "absolute", left: 96, top: ROT_A_Y, width: 300, textAlign: "center",
          ...carimbo(carA), fontFamily: SANS, fontWeight: 800, fontSize: ROT_SIZE, letterSpacing: 2,
          color: corLacre, textShadow: HALO }}>{rotuloLacrado}</div>
        <div style={{ position: "absolute", left: 560, top: ROT_B_Y, width: 300, textAlign: "center",
          ...carimbo(carB), fontFamily: SANS, fontWeight: 800, fontSize: ROT_SIZE, letterSpacing: 2,
          color: corChave, textShadow: HALO }}>{rotuloAberto}</div>
      </div>

      <Flash opacity={flash * 0.7} color={corChave} at="42% 46%" />
    </AbsoluteFill>
  );
};

export const caixaLacradaDefaults: Props = {
  rotuloLacrado: "ALUGADO",
  rotuloAberto: "SEU",
  camadas: 4,
  corLacre: KIN.red,
  corChave: KIN.cyan,
  impactFrame: 12,
  durF: 96,
  transparent: true,
  scrim: 0.88,
  padLeft: 110,
  padTop: 280,
  escala: 1,
  anchor: "top",
};

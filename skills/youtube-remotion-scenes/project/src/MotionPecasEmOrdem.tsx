import {
  AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, KIN, OUT, PISO, Ricochet, Scrim, SNAP, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const CX = 576;
const PW = 140, PH = 60;
const LINE_Y = 770;
const CONT_Y = 706;
const L1_Y = 866, L2_Y = 910;
const SWEEPF = 18;

export const pecasEmOrdemSchema = z.object({

  pecas: z.array(z.object({ at: z.number() })),
  contador: z.string(),
  l1: z.string(),
  l2: z.string(),
  quintaAt: z.number(),
  impactFrame: z.number(),
  durF: z.number(),
  cor: z.string(),
  corPulso: z.string(),
  corRecusa: z.string(),
  corContador: z.string(),
  transparent: z.boolean(),
  scrim: z.boolean(),
});
export type Props = z.infer<typeof pecasEmOrdemSchema>;

const HALO = "0 0 4px #000, 0 0 12px #000, 0 2px 7px rgba(0,0,0,0.9)";

export const MotionPecasEmOrdem: React.FC<Props> = ({
  pecas, contador, l1, l2, quintaAt, impactFrame, durF,
  cor, corPulso, corRecusa, corContador, transparent, scrim,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: transparent ? 1.8 : 3.2, pulse: 0,
  });

  const op = interpolate(frame, [1, 8, durF - 8, durF - 2], [0, 1, 1, 0], clamp);

  const n = pecas.length;
  const larg = n * PW;
  const x0 = CX - larg / 2;
  const ultimo = pecas.length > 0 ? pecas[pecas.length - 1].at : 0;

  const sweep = (start: number) =>
    interpolate(frame, [start, start + SWEEPF], [0, 1], { ...clamp, easing: OUT });
  const sw1 = frame >= ultimo + 4 && frame < ultimo + 4 + SWEEPF ? sweep(ultimo + 4) : -1;
  const sw2 = frame >= impactFrame && frame < impactFrame + SWEEPF ? sweep(impactFrame) : -1;
  const sw = sw2 >= 0 ? sw2 : sw1;

  const tick = pecas.reduce(
    (acc, p) => Math.max(acc, interpolate(frame - p.at, [0, 2, 12], [0, 1, 0], clamp)), 0,
  );
  const contIn = spring({ frame: frame - 2, fps, config: { damping: 14, mass: 0.5, stiffness: 220 } });

  const chegada = interpolate(frame, [quintaAt, quintaAt + 15], [0, 1], { ...clamp, easing: SNAP });
  const bateu = quintaAt + 15;
  const fora = interpolate(frame, [bateu, bateu + 22], [0, 1], { ...clamp, easing: OUT });
  const q5x = interpolate(chegada, [0, 1], [1240, x0 + larg + 26], clamp)
    + fora * 340;
  const q5y = LINE_Y + fora * -104;
  const q5op = interpolate(frame, [quintaAt, quintaAt + 5, bateu + 14, bateu + 22], [0, 1, 1, 0], clamp);
  const recusada = frame >= bateu;

  const txtOp = interpolate(frame, [impactFrame, impactFrame + 7, durF - 6, durF - 1], [0, 1, 1, 0], clamp);
  const txtIn = spring({ frame: frame - impactFrame, fps, config: { damping: 13, mass: 0.5, stiffness: 190 } });
  const fs = fit(Math.max(l1.length, l2.length), 620, PISO, 34, 0.78);
  const contFs = fit(contador.length, 90, 44, 76, 0.78);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {transparent && scrim && <Scrim cx={30} cy={78} rx={30} ry={26} intensity={0.92 * op} />}

      <div style={{
        position: "absolute", inset: 0,
        opacity: op, transform: `translate(${shakeX}px, ${shakeY}px)`,
      }}>
        {pecas.map((p, i) => {
          const nasce = spring({
            frame: frame - i * 3, fps, config: { damping: 14, mass: 0.5, stiffness: 210 },
          });
          if (nasce <= 0.001) return null;

          const px = 400 + ((i * 137) % 240);
          const py = 736 + ((i * 89) % 130);
          const prot = ((i * 73) % 46) - 23;
          const t = interpolate(frame, [p.at, p.at + 16], [0, 1], { ...clamp, easing: SNAP });
          const x = px + (x0 + i * PW - px) * t;
          const y = py + (LINE_Y - py) * t;
          const rot = prot * (1 - t);
          const naLinha = t > 0.5;

          const centro = (i + 0.5) / n;
          const acesa = sw >= 0 ? interpolate(Math.abs(sw - centro), [0, 0.14], [1, 0], clamp) : 0;
          return (
            <div key={i} style={{
              position: "absolute", left: x, top: y, width: PW, height: PH,
              borderRadius: 8,
              background: naLinha
                ? "linear-gradient(158deg, rgba(19,25,34,0.99), rgba(10,13,19,1))"
                : "linear-gradient(158deg, rgba(26,32,41,0.97), rgba(15,18,24,0.99))",
              border: `2.5px solid ${naLinha ? cor : "#6B778C"}`,
              boxShadow: naLinha
                ? `inset 0 0 ${12 + acesa * 22}px ${cor}${acesa > 0.1 ? "AA" : "33"}, `
                  + `0 10px 26px rgba(0,0,0,0.55)`
                : "0 10px 26px rgba(0,0,0,0.5)",
              transform: `rotate(${rot}deg) scale(${interpolate(nasce, [0, 1], [0.6, 1], clamp)})`,
              opacity: interpolate(nasce, [0, 0.25], [0, 1], clamp),
            }} />
          );
        })}

        <div style={{
          position: "absolute", left: CX - 120, top: CONT_Y - contFs * 0.66, width: 240,
          textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: contFs,
          lineHeight: 1.08, letterSpacing: 1,
          color: corContador, textShadow: HALO,
          transform: `scale(${interpolate(contIn, [0, 0.6, 1], [0.5, 1.06, 1], clamp) + tick * 0.09})`,
          transformOrigin: "50% 50%",
        }}>{contador}</div>

        {sw >= 0 ? (
          <div style={{
            position: "absolute", left: x0 + sw * larg - 3, top: LINE_Y - 10,
            width: 6, height: PH + 20, borderRadius: 3,
            background: corPulso, boxShadow: `0 0 26px ${corPulso}, 0 0 60px ${corPulso}88`,
            opacity: interpolate(sw, [0, 0.06, 0.94, 1], [0, 1, 1, 0], clamp),
          }} />
        ) : null}

        {q5op > 0.01 ? (
          <div style={{
            position: "absolute", left: q5x, top: q5y, width: PW, height: PH, borderRadius: 8,
            background: "linear-gradient(158deg, rgba(30,20,22,0.97), rgba(16,11,13,0.99))",
            border: `2.5px solid ${recusada ? corRecusa : "#586377"}`,
            boxShadow: recusada
              ? `inset 0 0 20px ${corRecusa}66, 0 10px 26px rgba(0,0,0,0.55)`
              : "0 10px 26px rgba(0,0,0,0.5)",
            opacity: q5op,
            transform: `rotate(${fora * 26}deg)`,
          }} />
        ) : null}

        <div style={{
          position: "absolute", left: 0, top: 0, width: 1920, opacity: txtOp,
        }}>
          <div style={{
            position: "absolute", left: CX - 480, top: L1_Y - fs * 0.7, width: 960,
            textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: fs,
            lineHeight: 1.16, letterSpacing: 1, color: KIN.paper, textShadow: HALO,
            whiteSpace: "nowrap",
            transform: `scale(${interpolate(txtIn, [0, 0.55, 1], [1.14, 0.99, 1], clamp)})`,
            transformOrigin: "50% 50%",
          }}>{l1}</div>
          <div style={{
            position: "absolute", left: CX - 480, top: L2_Y - fs * 0.7, width: 960,
            textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: fs,
            lineHeight: 1.16, letterSpacing: 1, color: KIN.paper, textShadow: HALO,
            whiteSpace: "nowrap",
            transform: `scale(${interpolate(txtIn, [0, 0.55, 1], [1.14, 0.99, 1], clamp)})`,
            transformOrigin: "50% 50%",
          }}>{l2}</div>
        </div>
      </div>

      <div style={{ position: "absolute", left: x0 + larg, top: LINE_Y + PH / 2, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={quintaAt + 15} colors={[corRecusa, KIN.paper]}
          count={10} spread={110} />
      </div>
      <div style={{
        position: "absolute", left: x0 - 90, top: LINE_Y - 90, width: larg + 180, height: PH + 180,
        pointerEvents: "none", opacity: flash * 0.8, mixBlendMode: "screen",
        background: `radial-gradient(50% 50% at 50% 50%, ${corPulso}, transparent 66%)`,
      }} />
    </AbsoluteFill>
  );
};

export const pecasEmOrdemDefaults: Props = {
  pecas: [{ at: 66 }, { at: 132 }, { at: 198 }, { at: 264 }],
  contador: "4",
  l1: "NENHUMA PEÇA NOVA ENTROU.",
  l2: "SÓ A ORDEM MUDOU.",
  quintaAt: 288,
  impactFrame: 351,
  durF: 390,
  cor: KIN.cyan,
  corPulso: KIN.green,
  corRecusa: KIN.red,
  corContador: KIN.gold,
  transparent: true,
  scrim: true,
};

export const calcPecasEmOrdem = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 390)),
});

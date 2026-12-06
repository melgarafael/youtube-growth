import {
  AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, KIN, PISO, Ricochet, Scrim, SUCK, useImpact, Vignette } from "./fx";
import { cameraAt, Plane3D, Stage3D } from "./fx3d";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const BOXW = 560;
const BOXH = 640;
const STAGEH = 490;
const R = 175;
const RISE = 252;
const YOFF = 126;
const PW = 230, PH = 56;
const PSTART = 6;
const DOTS = 56;

const TRACK_OFF = 88;
const pt = (u: number, off = 0) => {
  const th = ((90 + 360 * u) * Math.PI) / 180;
  return { x: R * Math.cos(th), y: YOFF - RISE * u + off, z: R * Math.sin(th) };
};

export const espiralPilaresSchema = z.object({
  p1: z.string(),
  p2: z.string(),
  p3: z.string(),
  selo1: z.string(),
  selo2: z.string(),
  impactFrame: z.number(),
  subirAt: z.number(),
  durF: z.number(),
  corPlaca: z.string(),
  corPulso: z.string(),
  corVencido: z.string(),
  transparent: z.boolean(),
  scrim: z.boolean(),
  padLeft: z.number(),
  padTop: z.number(),
});
export type Props = z.infer<typeof espiralPilaresSchema>;

export const MotionEspiralPilares: React.FC<Props> = ({
  p1, p2, p3, selo1, selo2, impactFrame, subirAt, durF,
  corPlaca, corPulso, corVencido, transparent, scrim, padLeft, padTop,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const A = useImpact(frame, fps, impactFrame, { shake: transparent ? 1.4 : 3.0, pulse: 0.10 });
  const B = useImpact(frame, fps, subirAt, { shake: transparent ? 1.9 : 3.4, pulse: 0.14 });
  const shakeX = A.shakeX + B.shakeX;
  const shakeY = A.shakeY + B.shakeY;
  const pulse = A.pulse + B.pulse;
  const flash = Math.max(A.flash, B.flash);

  const op = interpolate(frame, [1, 8, durF - 10, durF - 2], [0, 1, 1, 0], clamp);

  const cam = cameraAt(frame, [
    { at: 0, rotX: -82 },
    { at: 48, rotX: -82 },
    { at: 132, rotX: -6 },
  ], Easing.inOut(Easing.cubic));

  const faceRotX = -cam.rotX * 0.8;

  const SEG = Math.max(8, (subirAt - PSTART) / 3);
  const tt = (Math.min(frame, subirAt) - PSTART) / SEG;
  const seg = Math.max(0, Math.min(2, Math.floor(tt)));
  const loc = interpolate(tt - seg, [0, 1], [0, 1], { ...clamp, easing: SUCK });

  const uP = Math.max(0, Math.min(0.955, (seg + loc) / 3));

  const labFs = fit(Math.max(p1.length, p2.length, p3.length), PW - 24, PISO, 38, 0.78);
  const seloFs = fit(Math.max(selo1.length, selo2.length), BOXW - 20, PISO, 44, 0.72);

  const nodes = [p1, p2, p3, p1];

  const engolido = interpolate(frame - subirAt, [2, 14], [1, 0], clamp);
  const seloOp = interpolate(frame - subirAt - 6, [0, 7], [0, 1], clamp);
  const seloIn = spring({
    frame: frame - subirAt - 6, fps, config: { damping: 12, mass: 0.5, stiffness: 190 },
  });

  const boxLeft = transparent ? padLeft : (1920 - BOXW) / 2;
  const boxTop = transparent ? padTop : (1080 - BOXH) / 2;

  const hitX = boxLeft + BOXW / 2;
  const hitY = boxTop + STAGEH / 2 - RISE / 2;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={corPulso} />}
      {transparent && scrim && <Scrim cx={16} cy={68} rx={24} ry={44} intensity={0.80 * op} />}

      <div style={{
        position: "relative", left: boxLeft, top: boxTop, width: BOXW, height: BOXH,
        opacity: op, transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`,
        transformOrigin: "center center",
      }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: BOXW, height: STAGEH }}>
          <Stage3D perspective={1500} rotX={cam.rotX} originY={50}>
            {Array.from({ length: DOTS }, (_, k) => {
              const u = k / (DOTS - 1);
              const p = pt(u, TRACK_OFF);
              if (Math.min(u, Math.abs(u - 1 / 3), Math.abs(u - 2 / 3), 1 - u) < 0.02) return null;
              const perto = Math.abs(u - uP);
              const on = perto < 0.06 ? interpolate(perto, [0, 0.06], [1, 0], clamp) : 0;
              const d = 8 + on * 6;
              return (
                <div key={`p${k}`} style={{
                  position: "absolute", left: "50%", top: "50%", width: d, height: d,
                  marginLeft: -d / 2, marginTop: -d / 2, borderRadius: "50%",
                  background: corPulso, opacity: 0.55 + on * 0.42,

                  boxShadow: `0 0 0 3px rgba(6,8,12,0.72), 0 0 ${8 + on * 16}px ${corPulso}`,
                  transform: `translate3d(${p.x}px, ${p.y}px, ${p.z}px)`,
                }} />
              );
            })}

            {Array.from({ length: 10 }, (_, j) => {
              const u = Math.max(0, uP - j * 0.011);
              const p = pt(u, TRACK_OFF);
              const d = 22 - j * 1.6;
              const o = (1 - j / 10) * 0.9 * engolido;
              return (
                <div key={`t${j}`} style={{
                  position: "absolute", left: "50%", top: "50%", width: d, height: d,
                  marginLeft: -d / 2, marginTop: -d / 2, borderRadius: "50%",
                  background: corPulso, opacity: o,
                  boxShadow: `0 0 ${22 - j * 1.6}px ${corPulso}`,
                  transform: `translate3d(${p.x}px, ${p.y}px, ${p.z}px)`,
                }} />
              );
            })}

            {nodes.map((label, i) => {
              const born = i === 3 ? subirAt : i * 3;
              const s = spring({
                frame: frame - born, fps,
                config: { damping: 13, mass: 0.5, stiffness: 210 },
              });
              if (s <= 0.001) return null;
              const p = pt(i / 3);
              const chegou = PSTART + i * SEG;
              const tick = interpolate(frame - chegou, [0, 3, 12], [0, 1, 0], clamp);
              const vencido = i === 0 && frame >= subirAt + 3;
              const cor = vencido ? "#586377" : corPlaca;
              return (
                <Plane3D
                  key={`n${i}`}
                  x={p.x} y={p.y} z={p.z}
                  rotX={faceRotX}
                  w={PW} h={PH} depth={12} radius={12}
                  bg={vencido
                    ? `linear-gradient(160deg, ${corVencido}, rgba(9,11,16,0.99))`
                    : "linear-gradient(160deg, rgba(17,21,29,0.97), rgba(9,11,16,0.99))"}
                  border={`${cor}${vencido ? "AA" : "FF"}`}
                  opacity={interpolate(s, [0, 0.2], [0, 1], clamp)}
                  blurOverride={0}
                >
                  <div style={{
                    position: "absolute", inset: 0, borderRadius: 10, pointerEvents: "none",
                    boxShadow: vencido
                      ? "none"
                      : `inset 0 0 ${14 + tick * 16}px ${cor}${tick > 0.05 ? "88" : "44"}`,
                  }} />
                  <div style={{
                    position: "absolute", inset: 0, display: "flex",
                    alignItems: "center", justifyContent: "center",
                    fontFamily: SANS, fontWeight: 800, fontSize: labFs,
                    letterSpacing: 1, color: vencido ? "#7C8698" : "#FFF3D6",
                    textShadow: "0 0 2px #000, 0 0 6px #000",
                    transform: `scale(${interpolate(s, [0, 0.55, 1], [1.35, 0.98, 1], clamp)
                      + tick * 0.05})`,
                  }}>{label}</div>
                </Plane3D>
              );
            })}
          </Stage3D>

          <div style={{
            position: "absolute", left: 0, top: 0, right: 0, bottom: 0, pointerEvents: "none",
            background: `radial-gradient(46% 46% at 50% ${(STAGEH / 2 - RISE / 2) / STAGEH * 100}%,
              ${corPulso}, transparent 62%)`,
            opacity: flash * 0.8, mixBlendMode: "screen",
          }} />
        </div>

        <div style={{
          position: "absolute", left: 0, top: STAGEH + 28, width: BOXW, textAlign: "center",
          opacity: seloOp,
          transform: `scale(${interpolate(seloIn, [0, 0.55, 1], [1.22, 0.98, 1], clamp)})`,
          transformOrigin: "50% 0%",
        }}>
          <div style={{
            fontFamily: SANS, fontWeight: 800, fontSize: seloFs, lineHeight: 1.16,
            color: KIN.paper, letterSpacing: 1.2, textShadow: "0 0 3px #000, 0 0 9px #000",
            whiteSpace: "nowrap",
          }}>{selo1}</div>
          <div style={{
            fontFamily: SANS, fontWeight: 800, fontSize: seloFs, lineHeight: 1.16,
            color: corPlaca, letterSpacing: 1.2, textShadow: "0 0 3px #000, 0 0 9px #000",
            whiteSpace: "nowrap",
          }}>{selo2}</div>
        </div>
      </div>

      <div style={{ position: "absolute", left: hitX, top: hitY, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={subirAt} colors={[corPulso, corPlaca]}
          count={12} spread={96} />
      </div>
    </AbsoluteFill>
  );
};

export const espiralPilaresDefaults: Props = {
  p1: "TÉCNICA",
  p2: "LÓGICA",
  p3: "MAESTRIA",
  selo1: "MESMOS 3 PASSOS.",
  selo2: "UM ANDAR ACIMA.",
  impactFrame: 12,
  subirAt: 198,
  durF: 282,
  corPlaca: KIN.gold,
  corPulso: KIN.cyan,
  corVencido: KIN.grid,
  transparent: true,
  scrim: true,
  padLeft: 26,
  padTop: 400,
};

export const calcEspiralPilares = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 282)),
});

import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, PISO, Ricochet, Scrim, useImpact, Vignette } from "./fx";
import { bayAt, CarWire, GOLZINHO, MUSTANG } from "./carros";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;
const TRAVESSIA = Easing.bezier(0.45, 0, 0.55, 1);

export const motorDoisCarrosSchema = z.object({
  motor: z.string(),
  carroA: z.string(),
  carroB: z.string(),
  veredito: z.string(),
  impactFrame: z.number(),
  durF: z.number(),
  color: z.string(),
  scrim: z.boolean(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "left"]),
  scale: z.number(),
});
type Props = z.infer<typeof motorDoisCarrosSchema>;

const DW = 1800, DH = 780;
const Y_G = 440;
const SC = 1.8;
const AX = 70, BX = 812;
const A_BAY = bayAt(GOLZINHO, AX, Y_G, SC);
const B_BAY = bayAt(MUSTANG, BX, Y_G, SC);
const ARC = 115;

export const MotionMotorDoisCarros: React.FC<Props> = ({
  motor, carroA, carroB, veredito, impactFrame, durF, color, scrim, transparent, anchor, scale,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const left = anchor === "left";
  const S = scale;

  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: left ? 2.0 : 3.6, pulse: 0,
  });

  const op = interpolate(frame, [1, 9, durF - 10, durF - 2], [0, 1, 1, 0], clamp);

  const K = Math.max(24, impactFrame);
  const bornB = Math.round(K * 0.40);
  const loose = Math.round(K * 0.56);
  const lift = Math.round(K * 0.66);

  const drawA = interpolate(frame, [1, 12], [0, 1], { ...clamp, easing: OUT });
  const drawB = interpolate(frame, [bornB, bornB + 11], [0, 1], { ...clamp, easing: OUT });

  const path = (f: number) => interpolate(f, [lift, K], [0, 1], { ...clamp, easing: TRAVESSIA });
  const t = path(frame);
  const bx = interpolate(t, [0, 1], [A_BAY.x, B_BAY.x]);
  const by = interpolate(t, [0, 1], [A_BAY.y, B_BAY.y]) - ARC * Math.sin(Math.PI * t);

  const blur = Math.min(12, Math.abs(t - path(frame - 1)) * 420)
    * interpolate(frame, [K - 5, K], [1, 0], clamp);

  const solto = interpolate(frame, [loose, lift], [0, 1], clamp);
  const jit = t <= 0 ? Math.sin(frame * 1.7) * 3.4 * solto : 0;

  const bogGate = interpolate(frame, [Math.round(K * 0.14), Math.round(K * 0.24), Math.round(K * 0.46), loose], [0, 1, 1, 0], clamp);
  const bog = Math.sin(frame * 0.95) * 4 * bogGate;

  const land = spring({ frame: frame - K, fps, config: { damping: 9, mass: 0.5, stiffness: 265 } });
  const sqY = frame >= K ? interpolate(land, [0, 0.35, 1], [0.72, 1.09, 1], clamp) : 1;
  const sqX = frame >= K ? 2 - sqY : 1;

  const litB = interpolate(frame - K, [0, 9], [0, 1], clamp);

  const dimA = interpolate(frame, [lift + 4, K], [0, 0.56], clamp);
  const bayA = interpolate(frame, [lift + 4, lift + 16], [0, 1], clamp) * (1 - dimA * 0.5);
  const bayB = interpolate(frame, [bornB + 14, bornB + 26, K - 4, K], [0, 1, 1, 0], clamp);

  const selo = spring({ frame: frame - K - 12, fps, config: { damping: 11, mass: 0.5, stiffness: 205 } });
  const spin = -frame * 2.4;

  const minFs = Math.ceil(PISO / S);
  const labFs = fit(Math.max(carroA.length, carroB.length), 620, minFs, 58, 0.58);
  const motFs = fit(motor.length, 440, minFs, 52, 0.58);
  const verFs = fit(veredito.length, 1480, minFs, 76, 0.62);

  const boxL = left ? 60 : (1920 - DW * S) / 2;
  const boxT = left ? 104 : (1080 - DH * S) / 2;
  const hitX = boxL + B_BAY.x * S;
  const hitY = boxT + B_BAY.y * S;

  const halo = "0 0 2px #000, 0 0 6px rgba(0,0,0,0.95), 0 6px 18px rgba(0,0,0,0.95)";

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        fontFamily: SANS,
        opacity: op,
        overflow: "hidden",
        transform: `translate(${shakeX}px, ${shakeY}px)`,
        justifyContent: left ? "flex-start" : "center",
        alignItems: left ? "flex-start" : "center",
        paddingTop: left ? 104 : 0,
        paddingLeft: left ? 60 : 0,
      }}
    >
      {!transparent && <Vignette color={color} />}
      {scrim ? (
        <Scrim
          cx={((boxL + (DW * S) / 2) / 1920) * 100}
          cy={((boxT + (DH * S) / 2) / 1080) * 100}
          rx={((DW * S * 0.62) / 1920) * 100}
          ry={((DH * S * 0.74) / 1080) * 100}
        />
      ) : null}

      <div style={{ width: DW, height: DH, position: "relative", flex: "0 0 auto",
                    transform: `scale(${S})`, transformOrigin: left ? "top left" : "center" }}>
        <svg width={DW} height={DH} style={{ position: "absolute", inset: 0 }}>
          <line x1={40} y1={Y_G + 2} x2={DW - 40} y2={Y_G + 2}
            stroke={color} strokeOpacity={0.1} strokeWidth={16} strokeLinecap="round" />
          <line x1={40} y1={Y_G + 2} x2={DW - 40} y2={Y_G + 2}
            stroke={color} strokeOpacity={0.45} strokeWidth={2.5}
            strokeDasharray="26 20" strokeDashoffset={-frame * 1.2} />

          <g transform={`translate(0 ${bog})`}>
            <CarWire spec={GOLZINHO} x={AX} y={Y_G} sc={SC} color={color} frame={frame}
              sw={5.5} draw={drawA} dim={dimA} spin={spin * 0.4} showBay={bayA} bayColor={KIN.red} />
          </g>
          <CarWire spec={MUSTANG} x={BX} y={Y_G} sc={SC} color={color} frame={frame}
            sw={5.5} draw={drawB} lit={litB} spin={spin * 0.4} showBay={bayB} bayColor={KIN.gold} />
          {litB > 0.02 ? (
            <CarWire spec={MUSTANG} x={BX} y={Y_G} sc={SC} color={KIN.green} frame={frame}
              sw={5.5} draw={1} lit={litB} dim={1 - litB} spin={spin * 0.4} />
          ) : null}
        </svg>

        <div style={{
          position: "absolute", left: bx + jit, top: by + (t <= 0 ? bog : 0),
          width: A_BAY.w, height: A_BAY.h,
          transform: `translate(-50%, -50%) scale(${sqX}, ${sqY})`,
          transformOrigin: "50% 100%",
          borderRadius: 12,
          border: `3px solid ${KIN.gold}`,
          background: `linear-gradient(160deg, ${KIN.gold}E6, ${KIN.gold}7A 46%, #7A5510 100%)`,
          boxShadow: `0 0 ${26 + litB * 60}px ${KIN.gold}${litB > 0.3 ? "CC" : "88"}, inset 0 -10px 22px rgba(0,0,0,0.45)`,
          filter: `blur(${blur}px)`,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 9,
        }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{
              width: 13, height: A_BAY.h * 0.52, borderRadius: 5,
              background: "rgba(10,8,2,0.55)",
              boxShadow: `inset 0 2px 5px rgba(255,255,255,0.35)`,
            }} />
          ))}
          {[[8, 8], [8, 0], [0, 8], [0, 0]].map(([l, tp], i) => (
            <div key={i} style={{
              position: "absolute", left: l ? 9 : undefined, right: l ? undefined : 9,
              top: tp ? 9 : undefined, bottom: tp ? undefined : 9,
              width: 9, height: 9, borderRadius: "50%",
              background: solto > 0.02 ? KIN.red : "rgba(0,0,0,0.5)",
              boxShadow: solto > 0.02 ? `0 0 12px ${KIN.red}` : "none",
              opacity: solto > 0.02 ? 0.5 + 0.5 * Math.abs(Math.sin(frame * 0.6 + i)) : 0.8,
            }} />
          ))}
        </div>

        <div style={{
          position: "absolute", left: bx + jit, top: by - A_BAY.h / 2 - 16,
          transform: "translate(-50%, -100%)",
          padding: "7px 20px", borderRadius: 999, whiteSpace: "nowrap",
          border: `2px solid ${KIN.gold}`, background: `${KIN.bg}D9`,
          color: KIN.gold, fontWeight: 800, fontSize: motFs, letterSpacing: 1.2,
          textShadow: halo,
          opacity: interpolate(frame, [2, 10], [0, 1], clamp),
        }}>
          {motor}
        </div>

        <Label text={carroA} cx={AX + (GOLZINHO.w * SC) / 2} y={Y_G + 44} fs={labFs}
          color={color} dim={dimA} halo={halo}
          op={interpolate(frame, [10, 22], [0, 1], clamp)} />
        <Label text={carroB} cx={BX + (MUSTANG.w * SC) / 2} y={Y_G + 44} fs={labFs}
          color={litB > 0.3 ? KIN.green : color} dim={0} halo={halo}
          op={interpolate(frame, [bornB + 8, bornB + 20], [0, 1], clamp)} />

        {selo > 0.02 ? (
          <div style={{

            position: "absolute", left: DW / 2, top: DH - 84,
            transform: `translate(-50%, -50%) rotate(${interpolate(selo, [0, 1], [-8, -4])}deg)
                        scale(${interpolate(selo, [0, 0.6, 1], [1.45, 0.96, 1])})`,
            padding: "12px 34px", borderRadius: 12, whiteSpace: "nowrap",
            border: `4px solid ${KIN.green}`, color: KIN.green,
            background: `${KIN.bg}D9`, boxShadow: `0 0 36px ${KIN.green}77`,
            fontWeight: 800, fontSize: verFs, letterSpacing: 2.5, textShadow: halo,
            opacity: interpolate(selo, [0, 0.3], [0, 1], clamp),
          }}>
            {veredito}
          </div>
        ) : null}
      </div>

      <div style={{ position: "absolute", left: hitX, top: hitY }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
          colors={[KIN.gold, KIN.green]} spread={left ? 120 : 210} count={14} />
      </div>
      <Flash opacity={flash} color={KIN.gold} at={`${hitX}px ${hitY}px`} />
    </AbsoluteFill>
  );
};

const Label: React.FC<{
  text: string; cx: number; y: number; fs: number; color: string; dim: number;
  op: number; halo: string;
}> = ({ text, cx, y, fs, color, dim, op, halo }) => (
  <div style={{
    position: "absolute", left: cx, top: y, transform: "translate(-50%, 0)",
    whiteSpace: "nowrap", color, fontWeight: 800, fontSize: fs, letterSpacing: 1.6,
    textShadow: halo, opacity: op * (1 - dim * 0.75),
  }}>
    {text}
  </div>
);

export const motorDoisCarrosDefaults: Props = {
  motor: "O MODELO",
  carroA: "GOLZINHO DE PLÁSTICO",
  carroB: "CARCAÇA DE MUSTANG",
  veredito: "MESMO MOTOR. OUTRO CARRO.",
  impactFrame: 215,
  durF: 270,
  color: KIN.cyan,
  scrim: false,
  transparent: false,
  anchor: "center",
  scale: 1,
};

export const calcMotorDoisCarros = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 270)),
});

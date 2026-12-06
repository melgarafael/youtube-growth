import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, Scrim, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const guardrailSchema = z.object({
  origem: z.string().default("IA"),
  destino: z.string().default("CLIENTE"),
  guardLabel: z.string().default("GUARDRAIL"),
  payload: z.string().default("posso dar 30% de desconto"),
  veredito: z.string().default("BLOQUEADO"),
  nota: z.string().default("o prompt só autoriza 10% no Pix"),
  impactFrame: z.number().default(48),
  durF: z.number().default(135),
  color: z.string().default(KIN.cyan),
  badColor: z.string().default(KIN.red),
  guardColor: z.string().default(KIN.gold),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("center"),
});
type Props = z.infer<typeof guardrailSchema>;

const OX = 250, GX = 960, DX = 1670, CY = 470;

const COL_L = 70, COL_W = 670, COL_T = 50;
const CXR = COL_W / 2;
const PILL_H = 74;
const ORIG_CY = 40, DEST_CY = 505;
const BAR_CY = 350, BAR_W = 440, BAR_H = 148;
const TRAVEL_A = 125, TRAVEL_B = 238;
const NOTA_TOP = 558;

const fit = (chars: number, avail: number, min: number, max: number, k: number) =>
  Math.round(Math.max(min, Math.min(max, avail / Math.max(1, chars * k))));

export const MotionGuardrail: React.FC<Props> = ({
  origem, destino, guardLabel, payload, veredito, nota,
  impactFrame, durF, color, badColor, guardColor, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.8 : 3.4, pulse: 0.09,
  });

  const op = interpolate(frame, [1, 8, durF - 10, durF - 2], [0, 1, 1, 0], clamp);

  const parte = 10;
  const viaja = interpolate(frame - parte, [0, impactFrame - parte], [0, 1], { ...clamp, easing: SUCK });

  const volta = interpolate(frame - impactFrame, [0, 18], [0, 1], { ...clamp, easing: OUT });
  const px = interpolate(viaja, [0, 1], [OX + 120, GX - 120]) - volta * 130;

  const py = interpolate(viaja, [0, 1], [TRAVEL_A, TRAVEL_B]) - volta * 38;
  const morto = interpolate(frame - impactFrame, [0, 8], [0, 1], clamp);

  const payFs = fit(payload.length, BAR_W + 112, 28, 38, 0.55);
  const verFs = fit(veredito.length, COL_W - 52, 28, 52, 0.78);
  const guardFs = fit(guardLabel.length, BAR_W - 40, 28, 34, 0.78);
  const nodeFs = 32;

  const acorda = interpolate(frame - (impactFrame - 14), [0, 12], [0, 1], clamp);
  const bate = spring({
    frame: frame - impactFrame, fps, config: { damping: 10, mass: 0.4, stiffness: 260 },
  });
  const luz = interpolate(bate, [0, 1], [0, 1], clamp);

  const selo = spring({
    frame: frame - impactFrame - 5, fps, config: { damping: 11, mass: 0.5, stiffness: 210 },
  });

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        fontFamily: SANS,
        opacity: op,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`,
        justifyContent: atTop ? "flex-start" : "center",
        alignItems: atTop ? "flex-start" : undefined,
        paddingTop: atTop ? COL_T : 0,
        paddingLeft: atTop ? COL_L : 0,
      }}
    >
      {!transparent && <Vignette color={guardColor} />}

      {atTop && <Scrim cx={21} cy={35} rx={28} ry={36} />}

      {atTop ? (
        <div style={{ width: COL_W, height: 650, position: "relative" }}>
          <svg width={COL_W} height={650} style={{ position: "absolute", inset: 0 }}>
            {[[ORIG_CY + PILL_H / 2, BAR_CY - BAR_H / 2], [BAR_CY + BAR_H / 2, DEST_CY - PILL_H / 2]]
              .map(([y1, y2], i) => (
                <g key={i}>
                  <line x1={CXR} y1={y1} x2={CXR} y2={y2}
                    stroke={color} strokeOpacity={0.16} strokeWidth={22} strokeLinecap="round" />
                  <line x1={CXR} y1={y1} x2={CXR} y2={y2}
                    stroke={color} strokeOpacity={0.75} strokeWidth={4} strokeLinecap="round"
                    strokeDasharray="14 12" strokeDashoffset={-frame * 2.2} />
                </g>
              ))}
            <line x1={CXR} y1={BAR_CY + BAR_H / 2} x2={CXR} y2={DEST_CY - PILL_H / 2}
              stroke={KIN.bg} strokeOpacity={morto * 0.85} strokeWidth={26} strokeLinecap="round" />
          </svg>

          <Node x={CXR} y={ORIG_CY} label={origem} color={color} frame={frame} fps={fps} delay={0}
                pill fs={nodeFs} />
          <Node x={CXR} y={DEST_CY} label={destino} color={color} frame={frame} fps={fps} delay={6}
                dim={morto * 0.6} pill fs={nodeFs} />

          <div style={{
            position: "absolute", left: CXR, top: BAR_CY, transform: "translate(-50%, -50%)",
            width: BAR_W, height: BAR_H,
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            gap: 4,
            clipPath: "polygon(12% 0%, 88% 0%, 100% 50%, 88% 100%, 12% 100%, 0% 50%)",
            background: `linear-gradient(160deg, ${guardColor}${luz > 0.3 ? "3A" : "18"}, ${guardColor}0A)`,
            boxShadow: `0 0 ${26 + luz * 70}px ${guardColor}${luz > 0.3 ? "CC" : "55"}`,
            opacity: interpolate(frame, [4, 14], [0, 1], clamp),
            scale: `${1 + luz * 0.1 + acorda * 0.03}`,
          }}>
            <div style={{ fontSize: 50, lineHeight: 1 }}>🛡️</div>
            <div style={{ color: guardColor, fontWeight: 800, fontSize: guardFs, letterSpacing: 1.5,
                          whiteSpace: "nowrap", textShadow: "0 2px 10px rgba(0,0,0,0.9)" }}>
              {guardLabel}
            </div>
          </div>
          <svg width={BAR_W + 40} height={BAR_H + 40} style={{
            position: "absolute", left: CXR - (BAR_W + 40) / 2, top: BAR_CY - (BAR_H + 40) / 2,
            pointerEvents: "none", opacity: interpolate(frame, [4, 14], [0, 1], clamp),
          }}>
            {[0.9, 0.18].map((o, i) => (
              <polygon key={i}
                points={`${20 + BAR_W * 0.12},20 ${20 + BAR_W * 0.88},20 ${20 + BAR_W},${20 + BAR_H / 2} ${20 + BAR_W * 0.88},${20 + BAR_H} ${20 + BAR_W * 0.12},${20 + BAR_H} 20,${20 + BAR_H / 2}`}
                fill="none" stroke={guardColor} strokeOpacity={o} strokeWidth={i ? 16 : 3 + luz * 3} />
            ))}
          </svg>

          <div style={{
            position: "absolute", left: CXR, top: py, transform: "translate(-50%, -50%)",
            maxWidth: BAR_W + 112, padding: "14px 24px", borderRadius: 14, textAlign: "center",
            border: `3px solid ${morto > 0.5 ? badColor : color}`,
            background: `linear-gradient(160deg, ${morto > 0.5 ? badColor : color}2A, ${KIN.bg}66)`,
            boxShadow: `0 0 30px ${morto > 0.5 ? badColor : color}77`,
            color: "#fff", fontWeight: 800, fontSize: payFs, lineHeight: 1.15,
            whiteSpace: "nowrap", textShadow: "0 2px 10px rgba(0,0,0,0.85)",
            opacity: interpolate(frame - parte, [0, 8], [0, 1], clamp) * (1 - volta * 0.35),
            filter: `grayscale(${morto * 0.5}) blur(${viaja * (1 - morto) * 2.4}px)`,
          }}>
            {payload}
          </div>

          {selo > 0.02 && (
            <div style={{
              position: "absolute", left: CXR, top: py - 74, transform: `translate(-50%, -50%)
                rotate(${interpolate(selo, [0, 1], [-14, -7])}deg) scale(${interpolate(selo, [0, 0.6, 1], [1.5, 0.95, 1])})`,
              padding: "10px 22px", borderRadius: 10,
              border: `4px solid ${badColor}`, color: badColor,
              fontWeight: 800, fontSize: verFs, letterSpacing: 3,
              background: `${KIN.bg}CC`, boxShadow: `0 0 34px ${badColor}88`,
              opacity: interpolate(selo, [0, 0.3], [0, 1], clamp),
              whiteSpace: "nowrap",
            }}>
              {veredito}
            </div>
          )}

          {nota ? (
            <div style={{
              position: "absolute", left: 0, width: COL_W, top: NOTA_TOP, textAlign: "center",
              color: guardColor, fontWeight: 800, fontSize: 30, letterSpacing: 0.3, lineHeight: 1.2,
              textShadow: `0 2px 12px rgba(0,0,0,0.9), 0 0 24px ${guardColor}55`,
              opacity: interpolate(frame - impactFrame, [8, 18], [0, 1], clamp),
            }}>
              {nota}
            </div>
          ) : null}
        </div>
      ) : (
      <div style={{
        transform: "scale(1)",
        transformOrigin: "top center",
        width: 1920, height: 940, position: "relative" }}>
        <svg width={1920} height={940} style={{ position: "absolute", inset: 0 }}>
          <line x1={OX + 90} y1={CY} x2={DX - 90} y2={CY}
            stroke={color} strokeOpacity={0.16} strokeWidth={22} strokeLinecap="round" />
          <line x1={OX + 90} y1={CY} x2={DX - 90} y2={CY}
            stroke={color} strokeOpacity={0.75} strokeWidth={4} strokeLinecap="round"
            strokeDasharray="14 12" strokeDashoffset={-frame * 2.2} />
          <line x1={GX + 90} y1={CY} x2={DX - 90} y2={CY}
            stroke={KIN.bg} strokeOpacity={morto * 0.85} strokeWidth={26} strokeLinecap="round" />
        </svg>

        <Node x={OX} y={CY} label={origem} color={color} frame={frame} fps={fps} delay={0} />
        <Node x={DX} y={CY} label={destino} color={color} frame={frame} fps={fps} delay={6}
              dim={morto * 0.6} />

        <div style={{
          position: "absolute", left: GX, top: CY, transform: "translate(-50%, -50%)",
          width: 210, height: 210,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          gap: 6,
          clipPath: "polygon(50% 0%, 100% 26%, 100% 74%, 50% 100%, 0% 74%, 0% 26%)",
          border: "none",
          background: `linear-gradient(160deg, ${guardColor}${luz > 0.3 ? "3A" : "18"}, ${guardColor}0A)`,
          boxShadow: `0 0 ${26 + luz * 70}px ${guardColor}${luz > 0.3 ? "CC" : "55"}`,
          opacity: interpolate(frame, [4, 14], [0, 1], clamp),
          scale: `${1 + luz * 0.12 + acorda * 0.03}`,
        }}>
          <div style={{ fontSize: 62, lineHeight: 1 }}>🛡️</div>
          <div style={{ color: guardColor, fontWeight: 800, fontSize: 21, letterSpacing: 2 }}>
            {guardLabel}
          </div>
        </div>
        <svg width={260} height={260} style={{
          position: "absolute", left: GX - 130, top: CY - 130, pointerEvents: "none",
          opacity: interpolate(frame, [4, 14], [0, 1], clamp),
        }}>
          <polygon points="130,25 235,80 235,180 130,235 25,180 25,80"
            fill="none" stroke={guardColor} strokeOpacity={0.9} strokeWidth={3 + luz * 3} />
          <polygon points="130,25 235,80 235,180 130,235 25,180 25,80"
            fill="none" stroke={guardColor} strokeOpacity={0.18} strokeWidth={16} />
        </svg>

        <div style={{
          position: "absolute", left: px, top: CY, transform: "translate(-50%, -50%)",
          maxWidth: 520, padding: "20px 30px", borderRadius: 16,
          border: `3px solid ${morto > 0.5 ? badColor : color}`,
          background: `linear-gradient(160deg, ${morto > 0.5 ? badColor : color}22, transparent)`,
          boxShadow: `0 0 30px ${morto > 0.5 ? badColor : color}77`,
          color: "#fff", fontWeight: 800, fontSize: 38, lineHeight: 1.15,
          opacity: interpolate(frame - parte, [0, 8], [0, 1], clamp) * (1 - volta * 0.35),
          filter: `grayscale(${morto * 0.5}) blur(${viaja * (1 - morto) * 2.4}px)`,
        }}>
          {payload}
        </div>

        {selo > 0.02 && (
          <div style={{
            position: "absolute", left: px, top: CY - 150, transform: `translate(-50%, -50%)
              rotate(${interpolate(selo, [0, 1], [-14, -7])}deg) scale(${interpolate(selo, [0, 0.6, 1], [1.5, 0.95, 1])})`,
            padding: "12px 28px", borderRadius: 10,
            border: `4px solid ${badColor}`, color: badColor,
            fontWeight: 800, fontSize: 52, letterSpacing: 3,
            background: `${KIN.bg}CC`, boxShadow: `0 0 34px ${badColor}88`,
            opacity: interpolate(selo, [0, 0.3], [0, 1], clamp),
            whiteSpace: "nowrap",
          }}>
            {veredito}
          </div>
        )}

        {nota ? (
          <div style={{
            position: "absolute", left: 0, right: 0, top: CY + 210, textAlign: "center",
            color: guardColor, fontWeight: 800, fontSize: 42, letterSpacing: 0.5,
            textShadow: `0 0 24px ${guardColor}66`,
            opacity: interpolate(frame - impactFrame, [8, 18], [0, 1], clamp),
          }}>
            {nota}
          </div>
        ) : null}
      </div>
      )}

      <div style={{ position: "absolute", left: atTop ? COL_L + CXR : "50%", top: atTop ? COL_T + BAR_CY : "44%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
          colors={[badColor, guardColor]} spread={atTop ? 90 : 170} count={13} />
      </div>
      <Flash opacity={flash} color={guardColor}
        at={atTop ? `${COL_L + CXR}px ${COL_T + BAR_CY}px` : "50% 44%"} />
    </AbsoluteFill>
  );
};

const Node: React.FC<{
  x: number; y: number; label: string; color: string;
  frame: number; fps: number; delay: number; dim?: number;
  pill?: boolean; fs?: number;
}> = ({ x, y, label, color, frame, fps, delay, dim = 0, pill = false, fs = 34 }) => {
  const nasce = spring({ frame: frame - delay, fps, config: { damping: 13, mass: 0.5, stiffness: 190 } });
  return (
    <div style={{
      position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${interpolate(nasce, [0, 0.6, 1], [0.8, 1.05, 1])})`,
      width: pill ? undefined : 176,
      height: pill ? PILL_H : 176,
      padding: pill ? "0 34px" : 0,
      whiteSpace: pill ? "nowrap" : undefined,
      borderRadius: pill ? PILL_H / 2 : "50%",
      display: "flex", alignItems: "center", justifyContent: "center",
      border: `3px solid ${color}`,
      background: pill
        ? `linear-gradient(160deg, ${color}2E, ${KIN.bg}66)`
        : `radial-gradient(60% 60% at 50% 40%, ${color}2A, ${color}08)`,
      boxShadow: `0 0 32px ${color}66`,
      color: "#fff", fontWeight: 800, fontSize: pill ? fs : 34, letterSpacing: 1,
      textShadow: pill ? "0 2px 10px rgba(0,0,0,0.85)" : undefined,
      opacity: interpolate(nasce, [0, 1], [0, 1]) * (1 - dim),
    }}>
      {label}
    </div>
  );
};

export const guardrailDefaults: Props = {
  origem: "IA",
  destino: "CLIENTE",
  guardLabel: "GUARDRAIL",
  payload: "posso dar 30% de desconto",
  veredito: "BLOQUEADO",
  nota: "o prompt só autoriza 10% no Pix",
  impactFrame: 48,
  durF: 135,
  color: KIN.cyan,
  badColor: KIN.red,
  guardColor: KIN.gold,
  anchor: "center",
};

export const calcGuardrail = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 135)),
});

import {
  AbsoluteFill,
  interpolate,
  interpolateColors,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, GlowDefs, KIN, PISO, Ricochet, Scrim, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const territorioSchema = z.object({

  alvoA: z.string(),

  alvoB: z.string(),

  rotuloCore: z.string(),

  nNos: z.number(),

  impactFrame: z.number(),
  durF: z.number(),

  corMotor: z.string(),

  corAlvoA: z.string(),

  corAlvoB: z.string(),

  scrim: z.number(),
  transparent: z.boolean(),
  escala: z.number(),
});
type Props = z.infer<typeof territorioSchema>;

const W = 1920, H = 1080;

const CORE = { x: 470, y: 480 };
const R_NODE = 258;
const FAN = 68;
const A = { x: 1330, y: 205, w: 340, h: 130 };
const B = { x: 1250, y: 792, w: 700, h: 208 };
const AA = { x: A.x - A.w / 2 - 18, y: A.y };
const BA = { x: B.x - B.w / 2 - 18, y: B.y };

const CTRL = { x: Math.max(AA.x, BA.x) + 210, y: (AA.y + BA.y) / 2 };
const CORE_K = 1.16;
const NODE_K = 1.18;

const SWING = 12;
const STAGGER = 3;
const TRAVEL = 6;
const LINK_LAG = 4;
const LINK_TRAVEL = 6;

const INK_B = "#06210E";
const HALO = "0 0 2px #000, 0 0 8px #000, 0 0 18px rgba(0,0,0,0.95)";

const BALAO = `M 34 0 H ${B.w - 34} A 34 34 0 0 1 ${B.w} 34
  V ${B.h - 34} A 34 34 0 0 1 ${B.w - 34} ${B.h}
  H 48 L 0 ${B.h + 30} V 34 A 34 34 0 0 1 34 0 Z`;

const bez = (t: number) => ({
  x: (1 - t) * (1 - t) * AA.x + 2 * (1 - t) * t * CTRL.x + t * t * BA.x,
  y: (1 - t) * (1 - t) * AA.y + 2 * (1 - t) * t * CTRL.y + t * t * BA.y,
});

const HALO_GEO = "#05070B";

const Beam: React.FC<{
  x1: number; y1: number; x2: number; y2: number; color: string; w: number; op: number;
}> = ({ x1, y1, x2, y2, color, w, op }) =>
  op <= 0.01 ? null : (
    <>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={HALO_GEO} strokeWidth={w * 3.2}
        opacity={op * 0.5} strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w * 2.6}
        opacity={op * 0.18} strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w}
        opacity={op} strokeLinecap="round" />
    </>
  );

export const MotionTerritorio: React.FC<Props> = ({
  alvoA, alvoB, rotuloCore, nNos, impactFrame, durF,
  corMotor, corAlvoA, corAlvoB, scrim, transparent, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: 2.4, flashDur: 8, pulse: 0.09,
  });

  const op = interpolate(frame, [1, 7, durF - 3, durF - 1], [0, 1, 1, 0], clamp);

  const n = Math.max(1, Math.round(nNos));
  const nodes = Array.from({ length: n }, (_, i) => {
    const deg = n === 1 ? 0 : -FAN + (i * FAN * 2) / (n - 1);
    const a = (deg * Math.PI) / 180;
    const x = CORE.x + Math.cos(a) * R_NODE;
    const y = CORE.y + Math.sin(a) * R_NODE;
    const ig = i * STAGGER;

    const beam = interpolate(frame - ig, [0, TRAVEL], [0, 1], { ...clamp, easing: SUCK });
    const pop = spring({
      frame: frame - ig - TRAVEL + 2, fps,
      config: { damping: 11, mass: 0.55, stiffness: 190 },
    });
    const link = interpolate(frame - ig - LINK_LAG, [0, LINK_TRAVEL], [0, 1], { ...clamp, easing: SUCK });
    return { x, y, beam, pop, link };
  });

  const swingStart = impactFrame - SWING;

  const path = (f: number) =>
    interpolate(f - swingStart, [0, SWING], [0, 1], { ...clamp, easing: SUCK });
  const st = path(frame);
  const st01 = Math.min(1, Math.max(0, st));
  const P = bez(st);

  const prev = bez(path(frame - 1));
  const speed = Math.min(1, Math.hypot(P.x - prev.x, P.y - prev.y) / 62);

  const beamColor = interpolateColors(st01, [0, 1], [corMotor, corAlvoB]);

  const rel = interpolate(frame, [swingStart, swingStart + 5], [0, 1], clamp);
  const aOn = interpolate(frame, [4, 12], [0, 1], clamp);
  const aDim = interpolate(frame, [swingStart, impactFrame], [1, 0.42], clamp);

  const aRing = 0.95 * (1 - rel) + (0.34 + 0.2 * Math.sin(frame * 0.16)) * rel;

  const bGhost = interpolate(frame, [6, 16], [0, 0.5], clamp);

  const bLit = interpolate(frame - impactFrame, [-3, 0], [0, 1], clamp);
  const bOp = Math.max(bGhost, bLit);
  const bPunch = interpolate(
    spring({ frame: frame - impactFrame, fps, config: { damping: 10, mass: 0.5, stiffness: 210 } }),
    [0, 0.45, 1], [0, 0.11, 0], clamp,
  );

  const bBreath = frame > impactFrame + 14 ? 0.012 * Math.sin((frame - impactFrame - 14) * 0.2) : 0;

  const coreSpring = spring({ frame, fps, config: { damping: 13, mass: 0.7, stiffness: 150 } });
  const coreOp = interpolate(coreSpring, [0, 0.4], [0, 1], clamp);
  const coreScale = interpolate(coreSpring, [0, 1], [0.5, 1]) * (1 + Math.sin(frame / 10) * 0.018);
  const unis = interpolate(frame - impactFrame, [0, 4, 18], [0, 1, 0.28], clamp);

  const S = Math.max(escala, 0.2);

  const fsA = fit(alvoA.length, A.w - 44, PISO, 48, 0.62);

  const fsB = fit(alvoB.length, B.w - 70, PISO, 76, 0.6);

  const fsCore = fit(rotuloCore.length, 460, PISO, 46, 0.62);

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        overflow: "hidden",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {!transparent && <Vignette color={corMotor} />}
      {transparent && scrim > 0 && <Scrim cx={50} cy={49} rx={68} ry={58} intensity={scrim} />}

      <div
        style={{
          position: "relative",
          width: W,
          height: H,
          opacity: op,
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${S * (1 + pulse)})`,
        }}
      >
        <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
          <defs>
            <GlowDefs id="terr-glow" std={3.2} />
            <radialGradient id="terr-halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={HALO_GEO} stopOpacity={0.88} />
              <stop offset="52%" stopColor={HALO_GEO} stopOpacity={0.74} />
              <stop offset="100%" stopColor={HALO_GEO} stopOpacity={0} />
            </radialGradient>
            <radialGradient id="terr-core" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff" stopOpacity={0.95} />
              <stop offset="55%" stopColor={KIN.gold} stopOpacity={0.85} />
              <stop offset="100%" stopColor={KIN.gold} stopOpacity={0} />
            </radialGradient>
          </defs>

          {nodes.map((nd, i) => (
            <Beam key={`r${i}`} x1={CORE.x} y1={CORE.y}
              x2={CORE.x + (nd.x - CORE.x) * nd.beam} y2={CORE.y + (nd.y - CORE.y) * nd.beam}
              color={corMotor} w={2.2} op={interpolate(nd.beam, [0, 0.15], [0, 0.85], clamp)} />
          ))}

          {speed > 0.05
            ? [0.10, 0.21, 0.34].map((lag, k) => {
                const lt = st - lag;
                if (lt <= 0.01) return null;
                const Q = bez(lt);
                return nodes.map((nd, i) => (
                  <Beam key={`t${k}-${i}`} x1={nd.x} y1={nd.y} x2={Q.x} y2={Q.y}
                    color={beamColor} w={3.0} op={speed * (0.22 - k * 0.055) * nd.link} />
                ));
              })
            : null}

          {nodes.map((nd, i) => (
            <Beam key={`l${i}`} x1={nd.x} y1={nd.y}
              x2={nd.x + (P.x - nd.x) * nd.link} y2={nd.y + (P.y - nd.y) * nd.link}
              color={beamColor} w={3.0 + unis * 1.6}
              op={interpolate(nd.link, [0, 0.18], [0, 0.92], clamp)} />
          ))}

          <g opacity={aOn * aDim}>
            <rect x={A.x - A.w / 2} y={A.y - A.h / 2} width={A.w} height={A.h} rx={18}
              fill={KIN.bg} stroke={corAlvoA} strokeWidth={3} />
            <circle cx={AA.x} cy={AA.y} r={15} fill="none" stroke={corAlvoA}
              strokeWidth={2.6} opacity={aRing} />
            <circle cx={AA.x} cy={AA.y} r={7} fill={corAlvoA} opacity={(1 - rel) * 0.95} />
          </g>

          <g transform={`translate(${B.x}, ${B.y}) scale(${1 + bPunch + bBreath}) translate(${-B.w / 2}, ${-B.h / 2})`}
            opacity={bOp} filter={bLit > 0.4 ? "url(#terr-glow)" : undefined}>
            <path d={BALAO} fill={HALO_GEO} />
            <path d={BALAO} fill={corAlvoB}
              fillOpacity={interpolate(bLit, [0, 1], [0.28, 1], clamp)}
              stroke={corAlvoB} strokeWidth={3.4} />
          </g>
          <circle cx={BA.x} cy={BA.y} r={15} fill="none" stroke={corAlvoB} strokeWidth={2.6}
            opacity={bOp * 0.8} />

          {(() => {
            const on = interpolate(frame - LINK_LAG, [0, LINK_TRAVEL], [0, 1], clamp);
            if (on <= 0.02) return null;

            const k = 1 + 0.5 * interpolate(
              spring({ frame: frame - impactFrame, fps, config: { damping: 9, mass: 0.4, stiffness: 240 } }),
              [0, 0.4, 1], [0, 1, 0], clamp,
            );
            return (
              <g opacity={on}>
                <circle cx={P.x} cy={P.y} r={(18 + speed * 12) * k} fill={beamColor}
                  opacity={0.16 + speed * 0.2} />
                <circle cx={P.x} cy={P.y} r={13 * k} fill="none" stroke={beamColor}
                  strokeWidth={3} opacity={0.95} />
                <circle cx={P.x} cy={P.y} r={5.5} fill="#fff" opacity={0.9} />
              </g>
            );
          })()}

          <g transform={`translate(${CORE.x}, ${CORE.y}) scale(${coreScale * CORE_K})`} opacity={coreOp}
            filter="url(#terr-glow)">
            <circle cx={0} cy={0} r={128} fill="url(#terr-halo)" />
            <polygon points="0,-92 84,0 0,92 -84,0" fill={`${corMotor}14`} stroke={corMotor} strokeWidth={2.6} />
            <polygon points="0,-46 42,0 0,46 -42,0" fill={`${KIN.gold}26`} stroke={KIN.gold} strokeWidth={2.4} />
            <circle cx={0} cy={0} r={16 + unis * 9} fill="url(#terr-core)" />
          </g>

          {nodes.map((nd, i) => {
            const s = interpolate(nd.pop, [0, 1], [0, 1], clamp);
            if (s <= 0.02) return null;
            return (
              <g key={`n${i}`} opacity={interpolate(s, [0, 0.3], [0, 1], clamp)} filter="url(#terr-glow)">
                <circle cx={nd.x} cy={nd.y} r={34 * NODE_K * s} fill="url(#terr-halo)" />
                <circle cx={nd.x} cy={nd.y} r={(20 + unis * 6) * NODE_K * s} fill={corMotor} opacity={0.18} />
                <circle cx={nd.x} cy={nd.y} r={11 * NODE_K * s} fill={corMotor} />
                <circle cx={nd.x} cy={nd.y} r={4 * NODE_K * s} fill="#fff" opacity={0.9} />
              </g>
            );
          })}
        </svg>

        <div style={{
          position: "absolute", left: A.x, top: A.y, transform: "translate(-50%,-50%)",
          fontFamily: SANS, fontWeight: 800, fontSize: fsA, color: "#fff", letterSpacing: 1,
          whiteSpace: "nowrap", textShadow: HALO, opacity: aOn * Math.max(aDim, 0.52),
        }}>{alvoA}</div>

        <div style={{
          position: "absolute", left: B.x, top: B.y, transform: "translate(-50%,-50%)",
          fontFamily: SANS, fontWeight: 800, fontSize: fsB, color: INK_B, letterSpacing: 0.6,
          whiteSpace: "nowrap", opacity: bLit,
        }}>{alvoB}</div>

        {rotuloCore ? (
          <div style={{

            position: "absolute", left: CORE.x, top: CORE.y + R_NODE + 62, transform: "translate(-50%,0)",
            fontFamily: SANS, fontWeight: 800, fontSize: fsCore, color: corMotor, letterSpacing: 2,
            whiteSpace: "nowrap", textShadow: `${HALO}, 0 0 22px ${corMotor}66`,
            opacity: interpolate(frame, [8, 18], [0, 1], clamp),
          }}>{rotuloCore}</div>
        ) : null}

        <div style={{ position: "absolute", left: BA.x, top: BA.y }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[corAlvoB, corMotor]} count={10} spread={105} />
        </div>
      </div>

      <Flash opacity={flash * 0.8} color={corAlvoB}
        at={`${Math.round((B.x / W) * 100)}% ${Math.round((B.y / H) * 100)}%`} />
    </AbsoluteFill>
  );
};

export const territorioDefaults: Props = {
  alvoA: "CÓDIGO",

  alvoB: "ONDE VOCÊ VENDE",
  rotuloCore: "MESMO MOTOR",
  nNos: 5,
  impactFrame: 42,
  durF: 68,
  corMotor: KIN.cyan,
  corAlvoA: KIN.gold,
  corAlvoB: KIN.green,

  scrim: 0,
  transparent: false,
  escala: 1,
};

export const calcTerritorio = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF)),
});

import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Scrim, Flash, GlowDefs, KIN, OUT, Ricochet, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const relogioSchema = z.object({

  horaA: z.string().default("15:48"),

  horaB: z.string().default("16:53"),

  acao: z.string().default("FOLLOW-UP"),

  selo: z.string().default(""),

  sistema: z.string().default("IA"),
  impactFrame: z.number().default(58),
  durF: z.number().default(120),
  color: z.string().default(KIN.gold),
  wakeColor: z.string().default(KIN.green),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("top"),

  padTop: z.number().optional(),
});
type Props = z.infer<typeof relogioSchema>;

const parseHora = (s: string) => {
  const m = /^(\d{1,2})\D(\d{2})$/.exec(s.trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : 0;
};
const fmt = (min: number) => {
  const t = ((Math.round(min) % 1440) + 1440) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};

export const MotionRelogioAcorda: React.FC<Props> = ({
  horaA, horaB, acao, selo, sistema, impactFrame, durF, color, wakeColor, transparent, anchor,
  padTop,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.6 : 3.0, pulse: 0.12,
  });

  const S = atTop ? 0.84 : 1;
  const VW = 1180 * S, VH = 420 * S;
  const op = interpolate(frame, [1, 8, durF - 10, durF - 2], [0, 1, 1, 0], clamp);

  const mA = parseHora(horaA);

  const mB = parseHora(horaB) + (parseHora(horaB) <= mA ? 1440 : 0);

  const varre = interpolate(frame, [8, impactFrame], [0, 1], { ...clamp, easing: OUT });
  const agora = mA + (mB - mA) * varre;
  const angMin = (agora % 60) / 60 * 360;
  const angHor = (agora % 720) / 720 * 360;

  const CX = 168 * S, CY = 208 * S, R = 118 * S;

  const PILL_W = Math.max(186, acao.length * (0.62 * 22 + 1.4) + 34);
  const NX = 830 * S, NY = 208 * S;

  const wake = interpolate(spring({ frame: frame - impactFrame, fps, config: { damping: 12, mass: 0.5, stiffness: 200 } }),
    [0, 1], [0, 1], clamp);
  const sono = 0.34 + 0.10 * Math.sin(frame / 22);

  const fire = interpolate(frame - impactFrame, [8, 26], [0, 1], { ...clamp, easing: OUT });

  const entrada = interpolate(spring({ frame: frame - 2, fps, config: { damping: 13, mass: 0.5, stiffness: 190 } }),
    [0, 1], [0, 1], clamp);

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg, overflow: "hidden",
      justifyContent: atTop ? "flex-start" : "center", alignItems: atTop ? "flex-start" : "center",
      paddingTop: atTop ? (padTop ?? 104) : 0, paddingLeft: atTop ? 80 : 0,
    }}>
      {!transparent && <Vignette color={color} />}
      {atTop && <Scrim cx={34} cy={28} rx={48} ry={34} />}
      <div style={{
        position: "relative",
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${(0.86 + entrada * 0.14) * (1 + pulse)})`,
        transformOrigin: atTop ? "top left" : "center", opacity: op * entrada,
      }}>
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ overflow: "visible" }}>
          <defs>
            <GlowDefs id="ra-glow" std={4.5 * S} />
            <GlowDefs id="ra-glow-s" std={2.4 * S} />
          </defs>

          <circle cx={CX} cy={CY} r={R} fill="#0C1119" stroke={color} strokeWidth={3 * S}
            filter="url(#ra-glow-s)" />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
            const r1 = R - (i % 3 === 0 ? 20 : 12) * S;
            return (
              <line key={i} x1={CX + Math.cos(a) * r1} y1={CY + Math.sin(a) * r1}
                x2={CX + Math.cos(a) * (R - 5 * S)} y2={CY + Math.sin(a) * (R - 5 * S)}
                stroke={color} strokeWidth={(i % 3 === 0 ? 3.4 : 1.8) * S} opacity={i % 3 === 0 ? 0.95 : 0.5} />
            );
          })}
          <line x1={CX} y1={CY}
            x2={CX + Math.cos((angHor - 90) * Math.PI / 180) * R * 0.52}
            y2={CY + Math.sin((angHor - 90) * Math.PI / 180) * R * 0.52}
            stroke="#fff" strokeWidth={7 * S} strokeLinecap="round" />
          <line x1={CX} y1={CY}
            x2={CX + Math.cos((angMin - 90) * Math.PI / 180) * R * 0.82}
            y2={CY + Math.sin((angMin - 90) * Math.PI / 180) * R * 0.82}
            stroke={color} strokeWidth={5 * S} strokeLinecap="round" filter="url(#ra-glow-s)" />
          <circle cx={CX} cy={CY} r={7 * S} fill={color} />

          <text x={CX} y={CY + R + 48 * S} textAnchor="middle" fontFamily={SANS} fontWeight={800}
            fontSize={44 * S} fill="#fff"
            style={{ filter: `drop-shadow(0 ${3 * S}px ${8 * S}px rgba(0,0,0,0.9))` }}>
            {fmt(agora)}
          </text>
          <text x={CX} y={CY - R - 22 * S} textAnchor="middle" fontFamily={SANS} fontWeight={800}
            fontSize={20 * S} fill={color} opacity={0.8} letterSpacing={2.6 * S}>
            {horaA} → {horaB}
          </text>

          <line x1={CX + R + 26 * S} y1={CY} x2={NX - 66 * S} y2={NY}
            stroke={KIN.grid} strokeWidth={2.4 * S} strokeDasharray={`${8 * S} ${8 * S}`} />
          {wake > 0.02 ? (
            <circle cx={CX + R + 26 * S + (NX - 66 * S - CX - R - 26 * S) * Math.min(1, wake * 1.6)}
              cy={CY} r={9 * S} fill={wakeColor} filter="url(#ra-glow)"
              opacity={interpolate(wake, [0, 0.15, 0.9, 1], [0, 1, 1, 0], clamp)} />
          ) : null}

          <g transform={`translate(${NX}, ${NY}) scale(${1 + wake * 0.10})`}>
            <circle r={62 * S} fill="#0D131C"
              stroke={wake > 0.1 ? wakeColor : KIN.grid}
              strokeWidth={(2.4 + wake * 2.2) * S}
              opacity={wake > 0.1 ? 1 : sono + 0.35}
              filter={wake > 0.3 ? "url(#ra-glow)" : undefined} />
            <text y={11 * S} textAnchor="middle" fontFamily={SANS} fontWeight={800}
              fontSize={34 * S} fill={wake > 0.1 ? "#fff" : KIN.ink}
              opacity={wake > 0.1 ? 1 : sono + 0.45}>{sistema}</text>
            {wake < 0.12 ? (
              <text x={54 * S} y={-42 * S} fontFamily={SANS} fontWeight={800} fontSize={26 * S}
                fill={KIN.ink} opacity={0.35 + 0.25 * Math.sin(frame / 16)}>z z</text>
            ) : null}
          </g>

          {fire > 0.02 ? (
            <g transform={`translate(${NX + 92 * S}, ${NY - 26 * S})`} opacity={fire}>
              <rect width={PILL_W * S} height={54 * S} rx={12 * S} ry={12 * S}
                fill={wakeColor} opacity={0.94} filter="url(#ra-glow-s)"
                transform={`translate(${interpolate(fire, [0, 1], [-24 * S, 0])}, 0)`} />
              <text x={(PILL_W / 2) * S + interpolate(fire, [0, 1], [-24 * S, 0])} y={35 * S} textAnchor="middle"
                fontFamily={SANS} fontWeight={800} fontSize={22 * S} fill="#08110C"
                letterSpacing={1.4 * S}>{acao}</text>
            </g>
          ) : null}
        </svg>

        {selo ? (
          <div style={{
            position: "absolute", left: 6 * S, top: -6 * S,
            transform: `scale(${interpolate(spring({ frame: frame - impactFrame - 6, fps, config: { damping: 11, mass: 0.5, stiffness: 220 } }), [0, 0.55, 1], [1.9, 0.95, 1], clamp)}) rotate(-3deg)`,
            opacity: interpolate(frame - impactFrame - 6, [0, 4], [0, 1], clamp),
            fontFamily: SANS, fontWeight: 800, fontSize: 30 * S, color: "#08110C",
            background: wakeColor, padding: `${7 * S}px ${16 * S}px`, borderRadius: 5 * S,
            letterSpacing: 1.5 * S, whiteSpace: "nowrap",
            boxShadow: `0 ${8 * S}px ${24 * S}px rgba(0,0,0,0.7)`,
          }}>{selo}</div>
        ) : null}

        {!atTop && (
          <div style={{ position: "absolute", left: NX, top: NY }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[wakeColor, color]}
              spread={170} count={12} />
          </div>
        )}
      </div>
      <Flash opacity={flash} color={wakeColor} at={atTop ? "40% 26%" : "62% 46%"} />
    </AbsoluteFill>
  );
};

export const relogioDefaults: Props = {
  horaA: "15:48",
  horaB: "16:53",
  acao: "FOLLOW-UP",
  selo: "",
  sistema: "IA",
  impactFrame: 58,
  durF: 120,
  color: KIN.gold,
  wakeColor: KIN.green,
  transparent: true,
  anchor: "top",
};

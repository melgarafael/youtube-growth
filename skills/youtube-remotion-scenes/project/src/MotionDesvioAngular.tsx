import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, Scrim, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const EIXO = "#5E6A7C";

const ramoSchema = z.object({

  ang: z.number(),
  label: z.string(),

  len: z.number().optional(),
});

export const desvioSchema = z.object({
  eixoLabel: z.string().default("O ESCOPO QUE EU PEDI"),
  fimLabel: z.string().default("entregue"),
  ramos: z.array(ramoSchema).default([
    { ang: -34, label: "defeitos de motor", len: 1.0 },
    { ang: -16, label: "gatilho de etapa", len: 0.82 },
    { ang: 18, label: "publish em denylist", len: 0.94 },
    { ang: 36, label: "regras de automação", len: 0.76 },
  ]),
  selo: z.string().default("O QUE NINGUÉM PEDIU"),
  impactFrame: z.number().default(40),
  durF: z.number().default(90),
  color: z.string().default(KIN.gold),
  corRamo: z.string().default(KIN.cyan),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("center"),
});
type Props = z.infer<typeof desvioSchema>;

export const MotionDesvioAngular: React.FC<Props> = ({
  eixoLabel, fimLabel, ramos, selo, impactFrame, durF, color, corRamo, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.5 : 3.0, pulse: 0.14,
  });

  const op = interpolate(frame, [1, 8, durF - 10, durF - 2], [0, 1, 1, 0], clamp);

  const S = atTop ? 0.6 : 1;
  const VW = 1680 * S, VH = 880 * S;
  const CY = VH / 2;
  const X0 = 110 * S, X1 = VW - 110 * S;
  const FORK = X0 + (X1 - X0) * 0.42;

  const VOO = Math.max(20, impactFrame - 2);
  const tVoo = interpolate(frame, [impactFrame - VOO, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const beamX = X0 + (FORK - X0) * tVoo;

  const vel = interpolate(frame, [impactFrame - VOO, impactFrame - VOO * 0.35, impactFrame],
    [0, 1, 0.15], clamp);
  const trail = 30 * S + 130 * S * vel;

  const RAMO_BASE = (X1 - FORK) * 0.66;
  const abre = (i: number) =>
    spring({ frame: frame - impactFrame - i * 3, fps, config: { damping: 14, mass: 0.55, stiffness: 150 } });

  const restoT = interpolate(frame, [impactFrame + 6, impactFrame + 34], [0, 1], { ...clamp, easing: OUT });
  const restoX = FORK + (X1 - FORK) * restoT;

  const seloOp = interpolate(frame - impactFrame - 16, [0, 6], [0, 1], clamp);
  const seloIn = spring({ frame: frame - impactFrame - 16, fps, config: { damping: 12, mass: 0.5, stiffness: 200 } });

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg, overflow: "hidden",
      justifyContent: atTop ? "flex-start" : "center", alignItems: atTop ? "flex-start" : "center",
      paddingTop: atTop ? 96 : 0, paddingLeft: atTop ? 74 : 0,
    }}>
      {!transparent && <Vignette color={corRamo} />}
      {atTop && <Scrim cx={44} cy={30} rx={58} ry={34} />}
      <div style={{ position: "relative", transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`, opacity: op }}>
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ overflow: "visible" }}>
          <defs>
            <GlowDefs id="da-glow" std={7 * S} />
            <GlowDefs id="da-glow-s" std={2.6 * S} />
            <linearGradient id="da-trail" x1="0" x2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0" />
              <stop offset="100%" stopColor={color} stopOpacity="0.95" />
            </linearGradient>
          </defs>

          <line x1={X0} y1={CY} x2={X1} y2={CY} stroke={EIXO} strokeWidth={2.4 * S}
            strokeDasharray={`${10 * S} ${9 * S}`} opacity={0.5} />
          <text x={X0} y={CY - 34 * S} fontFamily={SANS} fontWeight={800} fontSize={26 * S}
            fill="#8A93A5" letterSpacing={3.4 * S}>{eixoLabel}</text>

          <line x1={X0} y1={CY} x2={beamX} y2={CY} stroke={color} strokeWidth={22 * S}
            strokeLinecap="round" opacity={0.18} />
          <line x1={X0} y1={CY} x2={beamX} y2={CY} stroke={color} strokeWidth={9 * S}
            strokeLinecap="round" />

          {frame < impactFrame + 2 ? (
            <>
              <line x1={Math.max(X0, beamX - trail)} y1={CY} x2={beamX} y2={CY}
                stroke="url(#da-trail)" strokeWidth={16 * S} strokeLinecap="round" opacity={0.75} />
              <circle cx={beamX} cy={CY} r={13 * S} fill={color} filter="url(#da-glow)" />
            </>
          ) : null}

          {restoT > 0 ? (
            <>
              <line x1={FORK} y1={CY} x2={restoX} y2={CY} stroke={color} strokeWidth={2.6 * S}
                strokeLinecap="round" opacity={0.8} />
              {restoT > 0.94 ? (
                <>
                  <circle cx={X1} cy={CY} r={7 * S} fill={color} opacity={0.9} />
                  <text x={X1 + 16 * S} y={CY + 8 * S} fontFamily={SANS} fontWeight={600}
                    fontSize={22 * S} fill="#8A93A5" letterSpacing={1.6 * S}>{fimLabel}</text>
                </>
              ) : null}
            </>
          ) : null}

          {ramos.map((r, i) => {
            const p = abre(i);
            if (p <= 0.001) return null;
            const L = RAMO_BASE * (r.len ?? 1) * p;
            const rad = (r.ang * Math.PI) / 180;
            const ex = FORK + Math.cos(rad) * L;
            const ey = CY + Math.sin(rad) * L;
            const opR = interpolate(p, [0, 0.25], [0, 1], clamp);
            const labelOp = interpolate(p, [0.55, 0.9], [0, 1], clamp);
            const acima = r.ang < 0;
            return (
              <g key={i} opacity={opR}>
                <line x1={FORK} y1={CY} x2={ex} y2={ey} stroke={corRamo} strokeWidth={5.5 * S}
                  strokeLinecap="round" filter="url(#da-glow-s)" />
                <circle cx={ex} cy={ey} r={9 * S} fill={corRamo} filter="url(#da-glow)" opacity={labelOp} />
                <text x={ex + (Math.cos(rad) >= 0 ? 18 * S : -18 * S)}
                  y={ey + (acima ? -14 * S : 30 * S)}
                  textAnchor={Math.cos(rad) >= 0 ? "start" : "end"}
                  fontFamily={SANS} fontWeight={800} fontSize={28 * S} fill="#E6E8EE"
                  letterSpacing={0.8 * S} opacity={labelOp}
                  style={{ filter: `drop-shadow(0 ${2 * S}px ${9 * S}px rgba(0,0,0,0.95))` }}>
                  {r.label}
                </text>
              </g>
            );
          })}

          {frame >= impactFrame - 2 ? (
            <circle cx={FORK} cy={CY} r={interpolate(
              spring({ frame: frame - impactFrame, fps, config: { damping: 9, mass: 0.4, stiffness: 240 } }),
              [0, 0.5, 1], [4 * S, 26 * S, 15 * S], clamp)}
              fill={color} filter="url(#da-glow)" />
          ) : null}

          {frame >= impactFrame + 4 ? (
            <path
              d={`M ${FORK + 78 * S} ${CY} A ${78 * S} ${78 * S} 0 0 0 ${
                FORK + Math.cos((Math.min(...ramos.map((r) => r.ang)) * Math.PI) / 180) * 78 * S
              } ${CY + Math.sin((Math.min(...ramos.map((r) => r.ang)) * Math.PI) / 180) * 78 * S}`}
              fill="none" stroke={corRamo} strokeWidth={2 * S} strokeDasharray={`${5 * S} ${5 * S}`}
              opacity={interpolate(frame - impactFrame, [4, 12], [0, 0.6], clamp)} />
          ) : null}
        </svg>

        {selo ? (
          <div style={{

            position: "absolute", left: 52 * S, top: 40 * S,
            transform: `scale(${interpolate(seloIn, [0, 0.6, 1], [1.6, 0.97, 1], clamp)}) rotate(-2deg)`,
            transformOrigin: "0% 50%",
            opacity: seloOp, fontFamily: SANS, fontWeight: 800, fontSize: 40 * S, color: KIN.bg,
            background: corRamo, padding: `${9 * S}px ${24 * S}px`, borderRadius: 6 * S,
            letterSpacing: 2 * S, boxShadow: `0 ${11 * S}px ${30 * S}px rgba(0,0,0,0.65)`,
          }}>{selo}</div>
        ) : null}
      </div>
      <div style={{ position: "absolute", left: `${(FORK / VW) * 100}%`, top: "50%", width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corRamo, color]}
          count={12} spread={120 * S} />
      </div>
      <Flash opacity={flash} color={corRamo} at="42% 50%" />
    </AbsoluteFill>
  );
};

export const desvioDefaults: Props = {
  eixoLabel: "O ESCOPO QUE EU PEDI",
  fimLabel: "entregue",
  ramos: [
    { ang: -34, label: "defeitos de motor", len: 1.0 },
    { ang: -16, label: "gatilho de etapa", len: 0.82 },
    { ang: 18, label: "publish em denylist", len: 0.94 },
    { ang: 36, label: "regras de automação", len: 0.76 },
  ],
  selo: "O QUE NINGUÉM PEDIU",
  impactFrame: 40,
  durF: 90,
  color: KIN.gold,
  corRamo: KIN.cyan,
  anchor: "center",
};

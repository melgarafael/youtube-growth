import { AbsoluteFill, interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, GlowDefs, KIN, PISO, Ricochet, Scrim, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const ferramentaSemTomadaSchema = z.object({

  tomadaLabel: z.string(),

  fecho: z.string(),

  fechoDestaque: z.string(),

  impactFrame: z.number(),
  durF: z.number(),

  color: z.string(),

  corMorta: z.string(),

  corTomada: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
});
export type Props = z.infer<typeof ferramentaSemTomadaSchema>;

export const MotionFerramentaSemTomada: React.FC<Props> = ({
  tomadaLabel, fecho, fechoDestaque, impactFrame, durF,
  color, corMorta, corTomada, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.6 : 3.0,
    pulse: 0.12,
  });

  const op = interpolate(frame, [1, 8, durF - 8, durF - 2], [0, 1, 1, 0], clamp);

  const S = atTop ? 0.6 : 1;
  const u = (n: number) => n * S;
  const VW = u(1440);
  const VH = u(780);

  const buscaA = Math.max(14, Math.round(durF * 0.17));
  const buscaB = Math.max(buscaA + 8, Math.round(durF * 0.35));
  const buscaC = Math.max(buscaB + 8, Math.round(durF * 0.5));
  const morteF = Math.max(buscaC + 8, Math.round(durF * 0.61));
  const fechoF = morteF + 9;

  const CX = u(720);

  const dx = interpolate(
    frame,
    [8, buscaA, buscaB, buscaC, morteF],
    [0, u(-196), u(196), 0, 0],
    { ...clamp, easing: SUCK },
  );

  const bob = frame < morteF ? Math.sin(frame * 0.17) * u(7) : 0;
  const queda = spring({ frame: frame - morteF, fps, config: { damping: 9, mass: 0.4, stiffness: 190 } });
  const dy = bob + queda * u(6);

  const corPlugue = interpolateColors(frame, [morteF, morteF + 6], [color, corMorta]);
  const vivo = interpolate(frame, [morteF - 1, morteF + 6], [1, 0], clamp);
  const haloOp = interpolate(frame, [1, 9], [0, 1], clamp) * vivo;

  const acende = interpolate(frame - impactFrame, [-7, 0], [0, 1], clamp);
  const tomadaOp = interpolate(frame, [1, 6], [0, 0.34], clamp) + acende * 0.62;
  const perguntaIn = spring({ frame: frame - impactFrame + 6, fps, config: { damping: 12, mass: 0.5, stiffness: 200 } });
  const perguntaScale = interpolate(perguntaIn, [0, 0.5, 1], [0.72, 1.1, 1], clamp);

  const SOCK_X = u(470), SOCK_Y = u(438), SOCK_W = u(500), SOCK_H = u(252);
  const SOCK_CX = SOCK_X + SOCK_W / 2;
  const SOCK_CY = SOCK_Y + SOCK_H / 2;

  const poeira = Array.from({ length: 12 }, (_, i) => {
    const p = spring({ frame: frame - morteF - (i % 3), fps, config: { damping: 14, mass: 0.5, stiffness: 105 } });
    if (p <= 0.004) return null;
    const seed = ((i * 137 + 41) % 100) / 100;
    const dir = i % 2 ? 1 : -1;
    return {
      x: dir * u(46 + seed * 140) * p,
      y: -u(16 + seed * 34) * p + u(52) * p * p,
      r: u(3 + seed * 4),
      op: interpolate(p, [0, 0.22, 1], [0, 0.55, 0], clamp),
    };
  });

  const faiscas = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2 + 0.4;
    const nasce = 2 + i * 3;
    const p = interpolate(frame - nasce, [0, 12], [0, 1], { ...clamp, easing: SUCK });
    const cintila = 0.45 + 0.55 * Math.abs(Math.sin((frame + i * 11) * 0.14));
    return {
      x: Math.cos(a) * u(210) * (0.7 + 0.3 * p),
      y: Math.sin(a) * u(150) * (0.7 + 0.3 * p) - u(20),
      r: u(4 + (i % 3) * 2),
      op: p * cintila * vivo,
    };
  });

  const fechoFs = fit(Math.max(1, fecho.length), VW * 0.94, PISO, u(54), 0.55);
  const fechoOp = interpolate(frame - fechoF, [0, 8], [0, 1], clamp);
  const fechoIn = spring({ frame: frame - fechoF, fps, config: { damping: 13, mass: 0.5, stiffness: 190 } });
  const iHit = fechoDestaque ? fecho.indexOf(fechoDestaque) : -1;

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        overflow: "hidden",
        justifyContent: atTop ? "flex-start" : "center",
        alignItems: atTop ? "flex-start" : "center",
        paddingTop: atTop ? 104 : 0,
        paddingLeft: atTop ? 74 : 0,
      }}
    >
      {!transparent && <Vignette color={color} />}
      {atTop && <Scrim cx={46} cy={32} rx={58} ry={38} />}

      <div
        style={{
          position: "relative",
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`,
          opacity: op,
        }}
      >
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ overflow: "visible" }}>
          <defs>
            <GlowDefs id="fst-glow" std={7 * S} />
            <GlowDefs id="fst-glow-s" std={2.6 * S} />
            <radialGradient id="fst-halo">
              <stop offset="0%" stopColor={color} stopOpacity="0.55" />
              <stop offset="55%" stopColor={color} stopOpacity="0.16" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect
            x={SOCK_X}
            y={SOCK_Y}
            width={SOCK_W}
            height={SOCK_H}
            rx={u(28)}
            fill="none"
            stroke={corTomada}
            strokeWidth={u(7)}
            strokeDasharray={`${u(30)} ${u(22)}`}
            opacity={tomadaOp}
            filter={acende > 0.5 ? "url(#fst-glow-s)" : undefined}
          />

          <g transform={`translate(${dx}, ${dy})`}>
            <circle cx={CX} cy={u(168)} r={u(250)} fill="url(#fst-halo)" opacity={haloOp} />

            {faiscas.map((f, i) =>
              f.op <= 0.02 ? null : (
                <circle key={`fa-${i}`} cx={CX + f.x} cy={u(168) + f.y} r={f.r} fill={color}
                  opacity={f.op} filter="url(#fst-glow-s)" />
              ),
            )}

            <path d={`M ${CX} ${u(78)} C ${CX} ${u(6)} ${CX - u(96)} ${u(-16)} ${CX - u(140)} ${u(-84)}`}
              fill="none" stroke={corPlugue} strokeWidth={u(20)} opacity={0.16} strokeLinecap="round" />
            <path d={`M ${CX} ${u(78)} C ${CX} ${u(6)} ${CX - u(96)} ${u(-16)} ${CX - u(140)} ${u(-84)}`}
              fill="none" stroke={corPlugue} strokeWidth={u(8)} opacity={0.85} strokeLinecap="round" />

            <rect x={CX - u(132)} y={u(72)} width={u(264)} height={u(192)} rx={u(26)}
              fill="#12161F" stroke={corPlugue} strokeWidth={u(7)} opacity={0.98} />
            <rect x={CX - u(132)} y={u(72)} width={u(264)} height={u(192)} rx={u(26)}
              fill="none" stroke={corPlugue} strokeWidth={u(3)} opacity={vivo * 0.9}
              filter="url(#fst-glow)" />
            <line x1={CX - u(94)} y1={u(206)} x2={CX + u(94)} y2={u(206)}
              stroke={corPlugue} strokeWidth={u(4)} opacity={0.4} strokeLinecap="round" />
            <circle cx={CX - u(70)} cy={u(120)} r={u(13)} fill={corPlugue}
              opacity={0.25 + vivo * 0.75} filter={vivo > 0.4 ? "url(#fst-glow-s)" : undefined} />

            <rect x={CX - u(88)} y={u(262)} width={u(30)} height={u(74)} rx={u(6)} fill={corPlugue} />
            <rect x={CX + u(58)} y={u(262)} width={u(30)} height={u(74)} rx={u(6)} fill={corPlugue} />

            {poeira.map((d, i) =>
              d === null || d.op <= 0.02 ? null : (
                <circle key={`po-${i}`} cx={CX + d.x} cy={u(340) + d.y} r={d.r}
                  fill="#8A93A5" opacity={d.op} />
              ),
            )}
          </g>

          <g transform={`translate(${SOCK_CX} ${SOCK_CY}) scale(${perguntaScale})`} opacity={acende}>
            <text x={0} y={0} dy="0.34em" textAnchor="middle" fontFamily={SANS} fontWeight={800}
              fontSize={u(82)} fill={corTomada} letterSpacing={u(2)}
              style={{ paintOrder: "stroke", stroke: "#05070B", strokeWidth: u(10), strokeLinejoin: "round" }}>
              {tomadaLabel}
            </text>
          </g>
        </svg>

        <div
          style={{
            marginTop: u(24),
            width: VW,
            textAlign: "center",
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: fechoFs,
            lineHeight: 1.12,
            color: "#E6E8EE",
            opacity: fechoOp,
            transform: `translateY(${(1 - fechoIn) * u(22)}px)`,
            textShadow: "0 0 2px #000, 0 0 5px #000",
          }}
        >
          {iHit >= 0 ? (
            <>
              <span>{fecho.slice(0, iHit)}</span>
              <span
                style={{
                  padding: `${u(3)}px ${u(12)}px`,
                  borderRadius: u(7),
                  background: color,
                  color: "#0B0D12",
                  textShadow: "none",
                }}
              >
                {fechoDestaque}
              </span>
              <span>{fecho.slice(iHit + fechoDestaque.length)}</span>
            </>
          ) : (
            fecho
          )}
        </div>

        <div style={{ position: "absolute", left: SOCK_CX, top: SOCK_CY }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[corTomada, color]} count={12} spread={u(150)} />
        </div>
      </div>

      <Flash opacity={flash * 0.85} color={corTomada} at="50% 60%" />
    </AbsoluteFill>
  );
};

export const ferramentaSemTomadaDefaults: Props = {
  tomadaLabel: "PRA QUÊ?",
  fecho: "sem PRA QUÊ, a melhor ferramenta não paga boleto",
  fechoDestaque: "não paga boleto",
  impactFrame: 12,
  durF: 195,
  color: KIN.gold,
  corMorta: "#5A6172",
  corTomada: KIN.cyan,
  transparent: false,
  anchor: "center",
};

export const calcFerramentaSemTomada = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 195)),
});

import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, PISO, Ricochet, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const horaPeloDinheiroSchema = z.object({

  labelHoras: z.string(),

  labelReceita: z.string(),

  labelTeto: z.string(),

  fecho: z.string(),

  rebites: z.number(),

  rebitesFrame: z.number(),

  fechoFrame: z.number(),
  impactFrame: z.number(),
  durF: z.number(),

  color: z.string(),

  colorTeto: z.string(),

  colorFecho: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
});
export type Props = z.infer<typeof horaPeloDinheiroSchema>;

export const MotionHoraPeloDinheiro: React.FC<Props> = ({
  labelHoras, labelReceita, labelTeto, fecho, rebites, rebitesFrame, fechoFrame,
  impactFrame, durF, color, colorTeto, colorFecho, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.8 : 3.4,
    pulse: 0.12,
  });

  const op = interpolate(frame, [1, 6, durF - 14, durF - 2], [0, 1, 1, 0], clamp);

  const X0 = 430;
  const XTETO = 1500;
  const XFIM = 1856;
  const BH = 108;
  const YH = 396;
  const GAP = 34;
  const YR = YH + BH + GAP;
  const CY_REB = YH + BH + GAP / 2;
  const LARG = XTETO - X0;

  const g = interpolate(frame, [2, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const comp = LARG * g;

  const vel = interpolate(frame, [2, impactFrame - 5, impactFrame], [0, 1, 0], clamp);
  const smear = 96 * vel;

  const bate = spring({ frame: frame - impactFrame, fps, config: { damping: 13, mass: 0.4, stiffness: 260 } });
  const recuo = interpolate(bate, [0, 0.35, 1], [0, 9, 0], clamp);

  const tetoVivo = interpolate(frame, [3, 10], [0, 1], clamp);
  const tetoFlare = interpolate(frame - impactFrame, [0, 4, 26], [0, 1, 0.18], clamp);
  const tetoLab = interpolate(frame - rebitesFrame, [0, 10], [0, 1], { ...clamp, easing: OUT });

  const fechoP = interpolate(frame - fechoFrame, [0, 14], [0, 1], { ...clamp, easing: OUT });

  const labFs = fit(Math.max(labelHoras.length, labelReceita.length), 250, PISO, 50, 0.6);
  const fechoFs = fit(fecho.length, 1620, PISO, 58, 0.6);

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        overflow: "hidden",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {!transparent && <Vignette color={color} />}

      <div
        style={{
          position: "relative",
          width: 1920, height: 1080,
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`,
          opacity: op,
        }}
      >
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ overflow: "visible" }}>
          <defs>
            <linearGradient id="hpd-bar" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={color} stopOpacity="0.55" />
              <stop offset="100%" stopColor={color} stopOpacity="1" />
            </linearGradient>
            <linearGradient id="hpd-smear" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={color} stopOpacity="0.5" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>

          {[YH, YR].map((y) => (
            <rect
              key={`g-${y}`}
              x={XTETO + 16} y={y} width={XFIM - XTETO - 16} height={BH} rx={6}
              fill="none" stroke="#3A4557" strokeWidth={2} strokeDasharray="12 12" opacity={0.5}
            />
          ))}

          {[YH, YR].map((y) => (
            <rect
              key={`t-${y}`}
              x={X0} y={y} width={LARG} height={BH} rx={6}
              fill="none" stroke="#586377" strokeWidth={2} opacity={0.75}
            />
          ))}

          {smear > 1 && comp > 4
            ? [YH, YR].map((y) => (
                <rect
                  key={`s-${y}`}
                  x={X0 + comp - recuo} y={y}
                  width={Math.min(smear, XTETO - (X0 + comp - recuo))} height={BH}
                  fill="url(#hpd-smear)"
                />
              ))
            : null}

          {[YH, YR].map((y) => (
            <rect
              key={`b-${y}`}
              x={X0} y={y} width={Math.max(0, comp - recuo)} height={BH} rx={6}
              fill="url(#hpd-bar)"
            />
          ))}

          {Array.from({ length: rebites }, (_, i) => {
            const rx = X0 + (LARG / (rebites + 1)) * (i + 1);
            if (X0 + comp - recuo < rx + 8) return null;
            const acende = interpolate(frame - (rebitesFrame + i * 6), [0, 8], [0, 1], clamp);
            const c = acende > 0 ? colorTeto : color;
            return (
              <g key={`r-${i}`}>
                <line
                  x1={rx} y1={YH + BH - 8} x2={rx} y2={YR + 8}
                  stroke={c} strokeWidth={12} opacity={0.62 + acende * 0.38}
                />
                <circle
                  cx={rx} cy={CY_REB} r={15}
                  fill="#0B0D12" stroke={c} strokeWidth={4}
                  opacity={0.85 + acende * 0.15}
                />
                <circle cx={rx} cy={CY_REB} r={7} fill={c} opacity={0.45 + acende * 0.55} />
              </g>
            );
          })}

          <rect
            x={XTETO} y={YH - 58} width={16} height={BH * 2 + GAP + 116} rx={4}
            fill={colorTeto} opacity={(0.42 + tetoFlare * 0.58) * tetoVivo}
          />
          <rect
            x={XTETO - 11} y={YH - 66} width={38} height={BH * 2 + GAP + 132} rx={10}
            fill={colorTeto} opacity={(0.1 + tetoFlare * 0.3) * tetoVivo}
          />
          {Array.from({ length: 9 }, (_, i) => (
            <line
              key={`h-${i}`}
              x1={XTETO + 18} y1={YH - 50 + i * 36} x2={XTETO + 48} y2={YH - 74 + i * 36}
              stroke={colorTeto} strokeWidth={4} opacity={0.3 * tetoVivo}
            />
          ))}
        </svg>

        {[
          { t: labelHoras, y: YH, h: BH },
          { t: labelReceita, y: YR, h: BH },
        ].map((r, i) => (
          <div
            key={`l-${i}`}
            style={{
              position: "absolute", left: 0, top: r.y, width: X0 - 40, height: r.h,
              display: "flex", alignItems: "center", justifyContent: "flex-end",
              fontFamily: SANS, fontWeight: 800, fontSize: labFs, letterSpacing: 2,
              color: "#E6E8EE", textShadow: "0 0 2px #000, 0 0 8px #000",
              opacity: interpolate(frame, [1 + i * 3, 7 + i * 3], [0, 1], clamp),
            }}
          >
            {r.t}
          </div>
        ))}

        <div
          style={{
            position: "absolute", left: XTETO - 120, top: YH - 132, width: 260,
            textAlign: "center",
            fontFamily: SANS, fontWeight: 800, fontSize: 48, letterSpacing: 1,
            color: colorTeto, textShadow: "0 0 2px #000, 0 0 10px #000",
            opacity: tetoLab,
            transform: `translateY(${(1 - tetoLab) * 14}px)`,
          }}
        >
          {labelTeto}
        </div>

        <div
          style={{
            position: "absolute", left: 150, right: 150, top: 812,
            textAlign: "center",
            fontFamily: SANS, fontWeight: 800, fontSize: fechoFs, lineHeight: 1.12,
            letterSpacing: 0.6, color: colorFecho,
            textShadow: "0 0 3px #000, 0 0 12px #000",
            opacity: fechoP,
            transform: `translateY(${(1 - fechoP) * 20}px)`,
          }}
        >
          {fecho}
        </div>

        <div style={{ position: "absolute", left: XTETO, top: YH + BH + GAP / 2 }}>
          <Ricochet
            frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[colorTeto, color]} count={8} spread={92}
          />
        </div>
      </div>

      <Flash opacity={flash * 0.8} color={colorTeto} at={`${XTETO}px ${CY_REB}px`} />
    </AbsoluteFill>
  );
};

export const horaPeloDinheiroDefaults: Props = {
  labelHoras: "HORAS",
  labelReceita: "RECEITA",
  labelTeto: "24 h",
  fecho: "A ÚNICA FORMA QUE PARA QUANDO VOCÊ PARA.",
  rebites: 6,
  rebitesFrame: 95,
  fechoFrame: 140,
  impactFrame: 12,
  durF: 240,
  color: KIN.cyan,
  colorTeto: KIN.red,
  colorFecho: KIN.paper,
  transparent: false,
  anchor: "center",
};

export const calcHoraPeloDinheiro = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 240)),
});

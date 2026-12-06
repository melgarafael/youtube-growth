import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, PISO, Ricochet, Scrim, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const indiceStackSchema = z.object({
  header: z.string(),
  l1: z.string(),
  l2: z.string(),
  l3: z.string(),
  filled: z.number(),
  collapse: z.boolean(),
  collapseText: z.string(),
  impactFrame: z.number(),
  durF: z.number(),
  color: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "left"]),
  scale: z.number(),

  scrim: z.boolean(),
  padTop: z.number(),
  padLeft: z.number(),
});
type Props = z.infer<typeof indiceStackSchema>;

const HALO = "0 0 2px #000, 0 0 6px #000, 0 0 16px rgba(0,0,0,0.95), 0 8px 20px rgba(0,0,0,0.95)";
const VAZIO = "rgba(255,255,255,0.46)";

export const MotionIndiceStack: React.FC<Props> = ({
  header, l1, l2, l3, filled, collapse, collapseText, impactFrame, durF, color,
  transparent, anchor, scale, scrim, padTop, padLeft,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const aoLado = anchor === "left";

  const BOX = aoLado ? 540 : 880;

  const LARG = aoLado ? 660 : BOX;
  const numSize = Math.round(BOX * (aoLado ? 0.098 : 0.125));
  const NUMW = Math.round(BOX * (aoLado ? 0.148 : 0.215));
  const GAP = Math.round(BOX * (aoLado ? 0.03 : 0.035));
  const avail = LARG - NUMW - GAP;
  const headSize = Math.round(BOX * 0.078);
  const barH = Math.round(BOX * 0.018);
  const rowGap = Math.round(BOX * 0.055);
  const labels = [l1, l2, l3];

  const maxChars = Math.max(...labels.map((s) => s.length));
  const labelSize = fit(maxChars, avail, Math.ceil(PISO / 0.72), Math.round(BOX * 0.086), 0.66);
  const labelH = Math.round(labelSize * 1.2);

  const ROW_IN = (i: number) => 3 + i * 3;
  const novo = filled - 1;

  const sugStart = impactFrame - 18;

  const lockF = collapse
    ? Math.max(12, Math.min(sugStart - 3, durF - 10))
    : Math.min(Math.max(impactFrame, 14), durF - 10);
  const fillStart = Math.max(6, lockF - 12);
  const fillDur = Math.max(6, lockF - fillStart);
  const pulseAt = fillStart + 4;

  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: collapse ? 3.4 : 0,
    pulse: 0,
  });

  const outOp = interpolate(
    frame,
    [1, 8, durF - (collapse ? 4 : 10), durF - 1],
    [0, 1, 1, 0],
    clamp,
  );

  const sug = (vIdx: number) =>
    collapse
      ? interpolate(frame - (sugStart + (3 - vIdx) * 2), [0, 9], [0, 1], { ...clamp, easing: SUCK })
      : 0;

  const PASSO = labelH + barH + 8 + rowGap;
  const sugStyle = (vIdx: number): React.CSSProperties => {
    const c = sug(vIdx);
    return c <= 0
      ? {}
      : {
          transform: `translateY(${(1.5 - vIdx) * PASSO * c}px) scale(${1 - c * 0.88})`,
          opacity: 1 - c,
        };
  };

  const ph = spring({ frame: frame - 1, fps, config: { damping: 15, mass: 0.5, stiffness: 210 } });
  const hx = interpolate(ph, [0, 1], [-130, 0], { ...clamp, easing: OUT });
  const hop = interpolate(ph, [0, 0.3], [0, 1], clamp);
  const hBlur = interpolate(ph, [0, 0.75], [7, 0], clamp);
  const hRule = interpolate(ph, [0.2, 1], [0, 100], clamp);

  const BOX_IN = impactFrame - 7;
  const boxP = spring({ frame: frame - BOX_IN, fps, config: { damping: 12, mass: 0.6, stiffness: 200 } });
  const boxScale = interpolate(boxP, [0, 0.6, 1], [0.34, 1.09, 1], clamp);
  const boxOp = interpolate(frame - BOX_IN, [0, 5], [0, 1], clamp);
  const boxSize = fit(collapseText.length, 1440, 40, 92, 0.62);

  const grupo = (
    <div style={{ width: LARG, display: "flex", flexDirection: "column" }}>
      <div
        style={{
          marginBottom: rowGap + 6,
          transform: `translateX(${hx}px)`,
          opacity: hop,
          filter: hBlur > 0.4 ? `blur(${hBlur}px)` : undefined,
        }}
      >
        <div style={sugStyle(0)}>
          <div
            style={{
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: headSize,
              letterSpacing: Math.round(headSize * 0.08),
              lineHeight: 1.14,
              color,
              textShadow: HALO,
              whiteSpace: "nowrap",
            }}
          >
            {header}
          </div>
          <div
            style={{
              marginTop: 10,
              height: 2,
              width: `${hRule}%`,
              background: `linear-gradient(90deg, ${color}, ${color}00)`,
            }}
          />
        </div>
      </div>

      {labels.map((txt, i) => {
        const p = spring({
          frame: frame - ROW_IN(i),
          fps,
          config: { damping: 14, mass: 0.5, stiffness: 190 },
        });
        const rowOp = interpolate(p, [0, 0.25], [0, 1], clamp);
        const rowY = interpolate(p, [0, 1], [16, 0], clamp);
        const cheio = i < filled;
        const ehNovo = i === novo;
        const ehAnterior = i === novo - 1;

        const fp = ehNovo
          ? interpolate(frame - fillStart, [0, fillDur], [0, 1], { ...clamp, easing: SUCK })
          : 1;
        const wx = ehNovo ? interpolate(fp, [0, 1], [avail * 0.28, 0], clamp) : 0;
        const ws = ehNovo ? interpolate(fp, [0, 1], [1.35, 1], clamp) : 1;
        const wop = ehNovo ? interpolate(fp, [0, 0.28], [0, 1], clamp) : 1;

        const wb = ehNovo ? interpolate(fp, [0, 0.75, 1], [11, 2, 0], clamp) : 0;

        const bp = ehNovo
          ? interpolate(frame - fillStart, [0, fillDur - 2], [0, 1], { ...clamp, easing: OUT })
          : cheio
            ? interpolate(p, [0, 1], [0, 1], clamp)
            : 0;

        const swellAt = ehNovo ? lockF : ehAnterior ? pulseAt : null;
        const swell =
          swellAt === null
            ? 1
            : interpolate(
                spring({
                  frame: frame - swellAt,
                  fps,
                  config: { damping: 10, mass: 0.5, stiffness: 240 },
                }),
                [0, 0.45, 1],
                [1, ehNovo ? 1.85 : 1.5, 1],
                clamp,
              );

        const nsh =
          ehNovo && frame >= lockF && frame < lockF + 6
            ? Math.sin((frame - lockF) * 4.2) * interpolate(frame - lockF, [0, 6], [3.2, 0], clamp)
            : 0;

        return (
          <div
            key={i}
            style={{
              marginBottom: i < 2 ? rowGap : 0,
              opacity: rowOp,
              transform: `translateY(${rowY}px)`,
            }}
          >
            <div style={{ display: "flex", alignItems: "flex-end", gap: GAP, ...sugStyle(i + 1) }}>
              <div
                style={{
                  width: NUMW,
                  flexShrink: 0,
                  fontFamily: SANS,
                  fontWeight: 800,
                  fontSize: numSize,
                  lineHeight: 1,
                  letterSpacing: -1,
                  color: cheio ? color : VAZIO,
                  textShadow: HALO,
                  transform: `translateX(${nsh}px)`,
                }}
              >
                {String(i + 1).padStart(2, "0")}
              </div>

              <div style={{ width: avail }}>
                <div style={{ height: labelH, display: "flex", alignItems: "flex-end" }}>
                  {cheio && (
                    <div
                      style={{
                        fontFamily: SANS,
                        fontWeight: 800,
                        fontSize: labelSize,
                        lineHeight: 1,
                        letterSpacing: 0.5,
                        color: "#FFFFFF",
                        textShadow: HALO,
                        whiteSpace: "nowrap",
                        opacity: wop,
                        transform: `translateX(${wx}px) scale(${ws})`,
                        transformOrigin: "left bottom",
                        filter: wb > 0.4 ? `blur(${wb}px)` : undefined,
                      }}
                    >
                      {txt}
                    </div>
                  )}
                </div>
                <div style={{ marginTop: 8, height: barH, position: "relative" }}>
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      top: (barH - 5) / 2,
                      width: `${interpolate(p, [0, 1], [0, 100], clamp)}%`,
                      height: 5,
                      borderRadius: 2.5,
                      opacity: cheio ? 0 : 1,
                      background: `repeating-linear-gradient(90deg, ${VAZIO} 0 18px, rgba(0,0,0,0) 18px 30px)`,
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      top: 0,
                      height: barH,
                      width: `${Math.min(1, bp) * 100}%`,
                      borderRadius: barH / 2,
                      background: color,
                      boxShadow: `0 0 ${barH}px ${color}88, 0 2px 10px rgba(0,0,0,0.9)`,
                      transform: `scaleY(${swell})`,
                      transformOrigin: "center",
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        overflow: "hidden",
        opacity: outOp,
      }}
    >
      {!transparent && <Vignette color={color} />}
      {transparent && aoLado && scrim && (
        <Scrim cx={17} cy={31} rx={37} ry={46} intensity={0.82} />
      )}

      <div
        style={{
          position: "absolute",
          left: padLeft || (aoLado ? 60 : "50%"),
          top: padTop || (aoLado ? 140 : "50%"),
          transform: aoLado
            ? `translate(${shakeX}px, ${shakeY}px) scale(${scale})`
            : `translate(-50%, -50%) translate(${shakeX}px, ${shakeY}px) scale(${scale})`,
          transformOrigin: aoLado ? "left top" : "center",
        }}
      >
        {grupo}
      </div>

      {collapse && (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <div
            style={{
              opacity: boxOp,
              transform: `translate(${shakeX}px, ${shakeY}px) scale(${boxScale * scale})`,
              padding: "34px 58px",
              borderRadius: 18,
              background: "#10131A",
              border: `2px solid ${color}`,
              boxShadow: `0 24px 70px rgba(0,0,0,0.75), 0 0 60px ${color}44`,
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: boxSize,
              lineHeight: 1.1,
              letterSpacing: 1,
              whiteSpace: "nowrap",
              textShadow: "0 6px 24px rgba(0,0,0,0.85)",
            }}
          >
            {collapseText.split(" ").map((t, i, arr) => (
              <span
                key={i}
                style={{ color: /^\d+$/.test(t) ? color : t === "·" ? "#5A6172" : "#EAEAF2" }}
              >
                {t}
                {i < arr.length - 1 ? " " : ""}
              </span>
            ))}
          </div>
        </AbsoluteFill>
      )}

      {collapse && (
        <div style={{ position: "absolute", left: "50%", top: "50%" }}>
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={impactFrame}
            colors={[color, "#fff"]}
            spread={170}
            count={14}
          />
        </div>
      )}
      {collapse && <Flash opacity={flash} color={color} at="50% 50%" />}
    </AbsoluteFill>
  );
};

export const indiceStackDefaults: Props = {
  header: "STACK 2026",
  l1: "GENÉRICAS",
  l2: "NEGÓCIOS",
  l3: "SITUACIONAIS",
  filled: 0,
  collapse: false,
  collapseText: "3 GAVETAS · 1 STACK",
  impactFrame: 18,
  durF: 40,
  color: KIN.gold,
  transparent: true,
  anchor: "left",
  scale: 1,
  scrim: true,
  padTop: 0,
  padLeft: 0,
};

import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, cobre, fit, Flash, KIN, PISO, Ricochet, Scrim, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const HALO = "0 0 2px #000, 0 0 6px #000, 0 2px 12px rgba(0,0,0,0.9)";

export const quartaPecaSchema = z.object({

  header: z.string(),

  pecas: z.array(z.string()),

  contador: z.number(),
  impactFrame: z.number(),
  durF: z.number(),

  color: z.string(),

  colorOff: z.string(),

  colorCount: z.string(),
  width: z.number(),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.boolean(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
});
export type Props = z.infer<typeof quartaPecaSchema>;

export const MotionQuartaPeca: React.FC<Props> = ({
  header, pecas, contador, impactFrame, durF, color, colorOff, colorCount,
  width, padTop, padLeft, scrim, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.6 : 3.0,
    pulse: 0.1,
  });

  const op = interpolate(frame, [1, 7, durF - 14, durF - 2], [0, 1, 1, 0], clamp);

  const PAD = 22;
  const PLATE = 46;
  const GAP = 16;
  const ROW = PLATE + GAP;
  const avail = width - PAD * 2 - PLATE - 18;
  const maxLen = Math.max(1, ...pecas.map((p) => p.length));

  const labFs = fit(maxLen, avail, PISO, 38, 0.6);
  const headFs = 30;

  const n = pecas.length;
  const iNova = n - 1;

  const headW = width - PAD * 2 - 96;
  const headH = Math.ceil((header.length * headFs * 0.6) / headW) * (headFs * 1.22) + 20;

  const suck = interpolate(frame, [impactFrame - 9, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const acesa = interpolate(frame - impactFrame, [0, 5], [0, 1], clamp);

  const respira = 0.5 + 0.5 * Math.sin((frame - impactFrame) / 14);
  const brilho = acesa * (0.55 + 0.45 * respira);

  const virou = frame >= impactFrame;
  const popCount = interpolate(
    spring({ frame: frame - impactFrame, fps, config: { damping: 11, mass: 0.5, stiffness: 230 } }),
    [0, 0.45, 1], [0, 0.16, 0], clamp,
  );

  const hitX = padLeft + PAD + PLATE / 2 + 90;
  const hitY = padTop + PAD + headH + iNova * ROW + PLATE / 2;

  const boxH = PAD * 2 + headH + n * ROW - GAP;
  const inkL = (atTop ? padLeft : (1920 - width) / 2) + PAD;
  const inkT = (atTop ? padTop : (1080 - boxH) / 2) + PAD;
  const inkR = inkL + width - PAD * 2;
  const inkB = inkT + headH + iNova * ROW + PLATE;

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        overflow: "hidden",
        justifyContent: atTop ? "flex-start" : "center",
        alignItems: atTop ? "flex-start" : "center",
      }}
    >
      {!transparent && <Vignette color={color} />}
      {scrim && (
        <Scrim
          cx={((inkL + inkR) / 2 / 1920) * 100}
          cy={((inkT + inkB) / 2 / 1080) * 100}
          rx={cobre((inkR - inkL) / 2, 1920)}
          ry={cobre((inkB - inkT) / 2, 1080)}
          intensity={0.86}
        />
      )}

      <div
        style={{
          position: "relative",
          marginTop: atTop ? padTop : 0,
          marginLeft: atTop ? padLeft : 0,
          width,
          padding: PAD,
          opacity: op,
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`,
          transformOrigin: "top left",
        }}
      >
        <div
          style={{
            fontFamily: SANS, fontWeight: 800, fontSize: headFs, lineHeight: 1.22,
            letterSpacing: 1.4, color: "#D6D2C6", textShadow: HALO,
            opacity: interpolate(frame, [1, 6], [0, 1], clamp),
            width: headW, marginBottom: 20,
          }}
        >
          {header}
        </div>

        <div style={{ position: "relative" }}>
          <div
            style={{
              position: "absolute", left: PLATE / 2 - 1.5, top: PLATE / 2,
              width: 3, height: (n - 1) * ROW, background: colorOff, opacity: 0.85,
            }}
          />
          <div
            style={{
              position: "absolute", left: PLATE / 2 - 2, top: PLATE / 2 + (iNova - 1) * ROW,
              width: 4, height: ROW * suck, background: color,
              boxShadow: `0 0 ${8 + brilho * 14}px ${color}`,
            }}
          />

          {pecas.map((p, i) => {
            const nova = i === iNova;
            const nasce = spring({
              frame: frame - (nova ? impactFrame - 9 : i * 2),
              fps,
              config: { damping: 15, mass: 0.4, stiffness: 320 },
            });
            const plateOn = nova ? acesa : 1;
            const c = nova ? color : colorOff;
            return (
              <div
                key={`${i}-${p}`}
                style={{
                  position: "relative", height: PLATE, marginBottom: i === n - 1 ? 0 : GAP,
                  display: "flex", alignItems: "center", gap: 18,
                }}
              >
                <div
                  style={{
                    width: PLATE, height: PLATE, borderRadius: 10, flexShrink: 0,
                    border: `2.5px solid ${c}`,
                    background: nova ? `${color}${Math.round(brilho * 34).toString(16).padStart(2, "0")}` : "rgba(9,11,15,0.55)",
                    boxShadow: nova ? `0 0 ${6 + brilho * 22}px ${color}99` : "0 2px 10px rgba(0,0,0,0.8)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontFamily: SANS, fontWeight: 800, fontSize: PISO, color: c,
                    opacity: nova ? 0.35 + plateOn * 0.65 : interpolate(nasce, [0, 1], [0, 1], clamp),
                    textShadow: HALO,
                  }}
                >
                  {i + 1}
                </div>
                <div
                  style={{
                    fontFamily: SANS, fontWeight: 800, fontSize: labFs, lineHeight: 1.05,
                    letterSpacing: 0.6, whiteSpace: "nowrap",
                    color: nova ? color : colorOff,
                    textShadow: nova ? `${HALO}, 0 0 ${brilho * 16}px ${color}` : HALO,

                    transform: nova ? `translateX(${(1 - suck) * 150}px)` : undefined,
                    opacity: nova ? suck : interpolate(nasce, [0, 1], [0, 1], clamp),
                  }}
                >
                  {p}
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            position: "absolute", right: PAD, top: PAD - 8,
            fontFamily: SANS, fontWeight: 800, fontSize: 38, lineHeight: 1,
            color: virou ? colorCount : colorOff,
            textShadow: virou ? `${HALO}, 0 0 8px ${colorCount}` : HALO,
            transform: `scale(${1 + popCount})`, transformOrigin: "top right",
            opacity: interpolate(frame, [1, 7], [0, 1], clamp),
          }}
        >
          {virou ? contador : contador - 1}
        </div>
      </div>

      <div style={{ position: "absolute", left: hitX, top: hitY }}>
        <Ricochet
          frame={frame} fps={fps} impactFrame={impactFrame}
          colors={[color, colorCount]} count={10} spread={120}
        />
      </div>
      <Flash opacity={flash * 0.35} color={color} at={`${hitX}px ${hitY}px`} />
    </AbsoluteFill>
  );
};

export const quartaPecaDefaults: Props = {
  header: "ENCONTRADAS PELO MESMO FLUXO",
  pecas: ["BANCO DE DADOS", "MCP TOOL", "CRONS", "VPS"],
  contador: 4,
  impactFrame: 12,
  durF: 300,
  color: KIN.gold,
  colorOff: "#5A6172",
  colorCount: KIN.green,
  width: 500,
  padTop: 92,
  padLeft: 72,
  scrim: true,
  transparent: true,
  anchor: "top",
};

export const calcQuartaPeca = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 300)),
});

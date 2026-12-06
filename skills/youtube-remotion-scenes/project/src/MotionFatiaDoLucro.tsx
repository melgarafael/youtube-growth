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
import { clamp, fit, Flash, KIN, PISO, Ricochet, Scrim, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const TINTA = "#08131A";
const PAINEL = "rgba(9,11,15,0.95)";

export const fatiaSchema = z.object({

  barras: z.array(z.object({ label: z.string(), at: z.number() })),

  fundeAt: z.number(),
  blocoLabel: z.string(),
  lascaLabel: z.string(),
  selo: z.string(),
  corBarra: z.string(),
  corBloco: z.string(),
  corLasca: z.string(),
  impactFrame: z.number(),
  durF: z.number(),

  scale: z.number(),

  padLeft: z.number(),
  padTop: z.number(),
  anchor: z.enum(["topLeft", "center"]),
  transparent: z.boolean(),
  scrim: z.boolean(),
});
export type Props = z.infer<typeof fatiaSchema>;

const ENTRA = 11;

export const MotionFatiaDoLucro: React.FC<Props> = ({
  barras,
  fundeAt,
  blocoLabel,
  lascaLabel,
  selo,
  corBarra,
  corBloco,
  corLasca,
  impactFrame,
  durF,
  scale,
  padLeft,
  padTop,
  anchor,
  transparent,
  scrim,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const canto = anchor === "topLeft";
  const S = scale;
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: canto ? 1.8 : 3.2,
    pulse: 0.12,
  });

  const op = interpolate(frame, [1, 8, durF - 9, durF - 2], [0, 1, 1, 0], clamp);

  const n = Math.max(1, barras.length);
  const minFs = Math.ceil(PISO / S);
  const maxChars = Math.max(1, ...barras.map((b) => b.label.length));
  const DW = 1060;
  const BARS_W = 740;
  const labFs = Math.max(minFs, fit(maxChars, BARS_W - 60, minFs, 34, 0.58));
  const rowH = Math.max(46, labFs + 16);
  const GAP = 10;
  const SELO_H = 54;
  const barsTop = SELO_H + 14;
  const barsH = n * rowH + (n - 1) * GAP;
  const blocoH = n * rowH;

  const SX = 830, SW = 130;
  const SY = barsTop;
  const LW = 22;
  const rotFs = Math.max(minFs, fit(lascaLabel.length, 330, minFs, 38, 0.6));
  const rotTop = SY + barsH + 18;
  const DH = rotTop + rotFs + 28;

  const seloFs = Math.max(minFs, fit(selo.length, DW - 90, minFs, 40, 0.6));
  const blocoFs = Math.max(minFs, fit(blocoLabel.length, BARS_W - 80, minFs, 56, 0.6));

  const gx = canto ? padLeft : (1920 - DW * S) / 2;
  const gy = canto ? padTop : (1080 - DH * S) / 2;

  const fundeT = interpolate(frame, [fundeAt, fundeAt + 40], [0, 1], { ...clamp, easing: SUCK });
  const gapNow = GAP * (1 - fundeT);
  const corpo = interpolateColors(fundeT, [0.15, 0.8], [corBarra, corBloco]);

  const glowHex = fundeT > 0.5 ? corBloco : corBarra;
  const arestaOp = 0.92 * (1 - fundeT);
  const labOp = interpolate(fundeT, [0, 0.4], [1, 0], clamp);
  const blocoOp = interpolate(fundeT, [0.6, 1], [0, 1], clamp);

  const lascaT = interpolate(frame, [impactFrame - 16, impactFrame], [0, 1], {
    ...clamp,
    easing: SUCK,
  });
  const LH_FIM = blocoH - 40;
  const lascaX = interpolate(lascaT, [0, 1], [BARS_W - LW, SX + SW / 2 - LW / 2]);
  const lascaY = interpolate(lascaT, [0, 1], [barsTop, SY + 20]);
  const lascaH = interpolate(lascaT, [0, 1], [blocoH, LH_FIM]);

  const lascaBlur = interpolate(lascaT, [0, 0.45, 0.85, 1], [0, 7, 6, 0], clamp);
  const corpoW = BARS_W - LW * lascaT;

  const slotOp = interpolate(frame, [fundeAt, fundeAt + 14], [0, 1], clamp);
  const rotOp = interpolate(frame, [impactFrame + 4, impactFrame + 12], [0, 1], clamp);
  const seloIn = interpolate(frame, [impactFrame + 6, impactFrame + 16], [0, 1], clamp);

  const hitX = gx + (SX + SW / 2) * S;
  const hitY = gy + (SY + barsH / 2) * S;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={corBloco} />}
      {scrim && (
        <Scrim
          cx={((gx + (DW * S) / 2) / 1920) * 100}
          cy={((gy + (DH * S) / 2) / 1080) * 100}
          rx={52}
          ry={46}
          intensity={0.62}
        />
      )}

      <div
        style={{
          position: "absolute",
          left: gx,
          top: gy,
          width: DW * S,
          height: DH * S,
          opacity: op,
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`,

          transformOrigin: "0% 55%",
        }}
      >
        <div
          style={{
            position: "relative",
            width: DW,
            height: DH,
            transform: `scale(${S})`,
            transformOrigin: "0 0",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: SX,
              top: SY,
              width: SW,

              height: n * rowH + (n - 1) * gapNow,
              background: PAINEL,
              border: `3px dashed ${corLasca}`,
              borderRadius: 12,
              boxSizing: "border-box",
              opacity: slotOp,
            }}
          />

          {barras.map((b, i) => {
            const nasce = b.at - ENTRA;
            const p = spring({
              frame: frame - nasce,
              fps,
              config: { damping: 16, mass: 0.5, stiffness: 240 },
            });
            if (p <= 0.004) return null;
            const largura = corpoW * p;
            const y = barsTop + i * (rowH + gapNow);
            const quente = interpolate(frame - b.at, [0, 16], [1, 0], clamp);
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: 0,
                  top: y,
                  width: largura,

                  height: rowH + 1,
                  background: corpo,
                  border: `2px solid rgba(4,6,10,${arestaOp})`,
                  borderRadius: interpolate(fundeT, [0, 1], [8, 2]),
                  boxSizing: "border-box",
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",

                  boxShadow: quente > 0.02 ? `0 0 ${16 + 24 * quente}px ${glowHex}99` : "none",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    width: "100%",
                    height: 3,
                    background: "rgba(255,255,255,0.5)",
                    opacity: i === 0 ? 1 : 1 - fundeT,
                  }}
                />
                <span
                  style={{
                    fontFamily: SANS,
                    fontWeight: 800,
                    fontSize: labFs,
                    lineHeight: 1,
                    letterSpacing: 0.5,
                    color: TINTA,
                    whiteSpace: "pre",
                    paddingLeft: 24,
                    opacity: labOp,
                  }}
                >
                  {b.label}
                </span>
                {quente > 0.02 && (
                  <div
                    style={{
                      position: "absolute",
                      right: 0,
                      top: 0,
                      width: 8,
                      height: rowH,
                      background: "#FFFFFF",
                      opacity: quente * 0.9,
                    }}
                  />
                )}
              </div>
            );
          })}

          {fundeT > 0.02 && (
            <div
              style={{
                position: "absolute",
                left: 0,
                top: barsTop,
                width: corpoW,
                height: blocoH,
                border: `3px solid rgba(4,6,10,${0.92 * fundeT})`,
                borderRadius: 8,
                boxSizing: "border-box",
                pointerEvents: "none",
              }}
            />
          )}

          {blocoOp > 0.01 && (
            <div
              style={{
                position: "absolute",
                left: 0,
                top: barsTop,
                width: corpoW,
                height: blocoH,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                opacity: blocoOp,
                pointerEvents: "none",
              }}
            >
              <span
                style={{
                  fontFamily: SANS,
                  fontWeight: 800,
                  fontSize: blocoFs,
                  lineHeight: 1,
                  letterSpacing: 1,
                  color: TINTA,
                  whiteSpace: "pre",
                }}
              >
                {blocoLabel}
              </span>
            </div>
          )}

          {lascaT > 0 && (
            <div
              style={{
                position: "absolute",
                left: lascaX,
                top: lascaY,
                width: LW,
                height: lascaH,
                background: corLasca,
                borderRadius: 3,
                filter: lascaBlur > 0.2 ? `blur(${lascaBlur}px)` : "none",
                boxShadow: `0 0 24px ${corLasca}, 0 0 60px ${corLasca}55`,
              }}
            />
          )}

          {rotOp > 0.01 && (
            <div
              style={{
                position: "absolute",
                left: SX + SW / 2,
                top: rotTop,
                transform: "translateX(-50%)",
                background: PAINEL,
                borderRadius: 8,
                padding: "8px 20px",
                opacity: rotOp,
                fontFamily: SANS,
                fontWeight: 800,
                fontSize: rotFs,
                lineHeight: 1,
                letterSpacing: 2,
                color: corLasca,
                whiteSpace: "pre",
              }}
            >
              {lascaLabel}
            </div>
          )}

          {seloIn > 0.01 && (
            <div
              style={{
                position: "absolute",
                left: 0,
                top: interpolate(seloIn, [0, 1], [16, 0]),
                display: "flex",
                alignItems: "center",
                gap: 16,
                height: SELO_H,
                padding: "0 22px 0 16px",
                background: PAINEL,
                borderRadius: 8,
                opacity: seloIn,
              }}
            >
              <div style={{ width: 7, height: SELO_H - 18, background: corLasca, borderRadius: 4 }} />
              <span
                style={{
                  fontFamily: SANS,
                  fontWeight: 800,
                  fontSize: seloFs,
                  lineHeight: 1,
                  letterSpacing: 1.5,
                  color: KIN.paper,
                  whiteSpace: "pre",
                }}
              >
                {selo}
              </span>
            </div>
          )}
        </div>
      </div>

      <div style={{ position: "absolute", left: hitX, top: hitY, width: 0, height: 0 }}>
        <Ricochet
          frame={frame}
          fps={fps}
          impactFrame={impactFrame}
          colors={[corLasca, corBloco]}
          count={12}
          spread={150 * S}
        />
      </div>
      <Flash opacity={flash} color={corLasca} at={`${hitX}px ${hitY}px`} />
    </AbsoluteFill>
  );
};

export const fatiaDefaults: Props = {
  barras: [
    { label: "TEMPO DE RESPOSTA ↓", at: 12 },
    { label: "AGENDAMENTOS ↑", at: 96 },
    { label: "FOLHA ↓", at: 189 },
    { label: "NO-SHOW ↓", at: 288 },
    { label: "LUCRO ↑", at: 429 },
  ],
  fundeAt: 450,
  blocoLabel: "LUCRO DO CLIENTE",
  lascaLabel: "A SUA FATIA",
  selo: "5 GANHOS DELE. 1 FATIA SUA.",
  corBarra: KIN.cyan,
  corBloco: KIN.green,
  corLasca: KIN.gold,
  impactFrame: 516,
  durF: 600,
  scale: 1,
  padLeft: 148,
  padTop: 496,
  anchor: "topLeft",
  transparent: true,
  scrim: false,
};

export const calcFatia = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF)),
});

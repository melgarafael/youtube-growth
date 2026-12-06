import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, PISO, Ricochet, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const VW0 = 1700;
const VH0 = 880;
const TETO_Y = 118;
const CARD_W = 270;
const CARD_H = 150;
const X0 = 130;
const Y0 = 200;
const DX = 210;
const DY = 80;
const STAG = 14;

const hexMix = (a: string, b: string, t: number) => {
  const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [ar, ag, ab] = rgb(a);
  const [br, bg, bb] = rgb(b);
  const c = (x: number, y: number) =>
    Math.round(x + (y - x) * t)
      .toString(16)
      .padStart(2, "0");
  return `#${c(ar, br)}${c(ag, bg)}${c(ab, bb)}`;
};

export const copiaTetoSchema = z.object({

  geracoes: z.number(),

  tetoLabel: z.string(),

  fecho: z.string(),

  corCopia: z.string(),

  corCopiaFim: z.string(),

  corTeto: z.string(),
  impactFrame: z.number(),
  durF: z.number(),
  scale: z.number(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
});
export type Props = z.infer<typeof copiaTetoSchema>;

export const MotionCopiaHerdaOTeto: React.FC<Props> = ({
  geracoes,
  tetoLabel,
  fecho,
  corCopia,
  corCopiaFim,
  corTeto,
  impactFrame,
  durF,
  scale,
  transparent,
  anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const S = scale;

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.8 : 3.4,
    pulse: 0.06,
  });

  const op = interpolate(frame, [1, 6, durF - 5, durF - 1], [0, 1, 1, 0], clamp);

  const VW = VW0 * S;
  const VH = VH0 * S;

  const nCards = Math.max(2, Math.round(geracoes) + 1);
  const last = nCards - 1;

  const riseStart = impactFrame - 13;
  const restY = Y0 + last * DY;
  const topoY = TETO_Y + 8;
  const riseP = interpolate(frame, [riseStart, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const risePrev = interpolate(frame - 1, [riseStart, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const riseY = restY + (topoY - restY) * riseP;

  const vel = Math.abs(riseP - risePrev) * Math.abs(topoY - restY);
  const riseBlur = frame >= impactFrame - 4 ? 0 : Math.min(9, vel * 0.05);

  const squash = interpolate(frame - impactFrame, [0, 3, 8], [0, 0.07, 0], clamp);

  const tetoOn = interpolate(frame - impactFrame, [-2, 0], [0, 1], clamp);
  const tetoCor = hexMix(corCopiaFim, corTeto, tetoOn);
  const tetoAlt = (3 + 4 * tetoOn) * S;

  const rotuloOn = interpolate(frame, [4, 12], [0, 1], clamp);
  const rotuloCor = hexMix(corCopia, corTeto, tetoOn);

  const minFs = Math.ceil(PISO / S);
  const tetoFs = fit(tetoLabel.length, 980 * S, minFs * S, 46 * S, 0.6);
  const fechoFs = fit(fecho.length, 1440 * S, minFs * S, 44 * S, 0.5);

  const fechoOp = interpolate(frame - impactFrame - 6, [0, 4], [0, 1], clamp);

  const hitX = (X0 + last * DX + CARD_W / 2) * S;
  const hitY = TETO_Y * S;
  const frameHitX = (1920 - VW) / 2 + hitX;
  const frameHitY = (1080 - VH) / 2 + hitY;

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        overflow: "hidden",
        justifyContent: atTop ? "flex-start" : "center",
        alignItems: atTop ? "flex-start" : "center",
        paddingTop: atTop ? 96 : 0,
        paddingLeft: atTop ? 74 : 0,
      }}
    >
      {!transparent && <Vignette color={corTeto} />}

      <div
        style={{
          position: "relative",
          width: VW,
          height: VH,
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`,
          opacity: op,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 90 * S,
            top: TETO_Y * S - 9 * S,
            width: VW - 180 * S,
            height: 18 * S,
            background: tetoCor,
            opacity: 0.06 + 0.22 * tetoOn,
            borderRadius: 9 * S,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 90 * S,
            top: TETO_Y * S - tetoAlt / 2,
            width: VW - 180 * S,
            height: tetoAlt,
            background: tetoCor,
            opacity: 0.55 + 0.45 * tetoOn,
            boxShadow: tetoOn > 0.02 ? `0 0 ${26 * S}px ${tetoCor}` : "none",
          }}
        />

        {Array.from({ length: nCards }, (_, i) => {
          const t = i / Math.max(1, last);
          const nasce = i === 0 ? 0 : 2 + (i - 1) * STAG;
          const p = spring({
            frame: frame - nasce,
            fps,
            config: { damping: 17, mass: 0.5, stiffness: 165 },
          });
          if (p <= 0.002) return null;

          const paiX = X0 + Math.max(0, i - 1) * DX;
          const paiY = Y0 + Math.max(0, i - 1) * DY;
          const alvoX = X0 + i * DX;
          const alvoY = i === last ? riseY : Y0 + i * DY;
          const x = paiX + (alvoX - paiX) * p;
          const y = paiY + (alvoY - paiY) * p;

          const cor = hexMix(corCopia, corCopiaFim, t);
          const borda = 1 - 0.38 * t;
          const gerBlur = t * 2.4 * S;
          const separBlur = interpolate(p, [0, 0.55, 1], [7, 2, 0], clamp) * S;
          const blur = i === last ? gerBlur + separBlur + riseBlur : gerBlur + separBlur;
          const morto = i === last ? squash : 0;

          const contato =
            i === last ? interpolate(frame - impactFrame, [-1, 0, 12], [0, 1, 0.3], clamp) : 0;
          const corBorda = hexMix(cor, corTeto, contato);

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x * S,
                top: y * S,
                width: CARD_W * S,
                height: CARD_H * S,
                borderRadius: 14 * S,
                background: `rgba(18,22,30,${0.94 - 0.2 * t})`,
                border: `${(2.6 - 0.6 * t + 1.6 * contato) * S}px solid ${corBorda}`,
                boxShadow: `0 ${18 * S}px ${44 * S}px rgba(0,0,0,0.6), 0 0 ${
                  (20 - 16 * t + 34 * contato) * S
                }px ${corBorda}${i === 0 ? "88" : "33"}`,
                filter: blur > 0.05 ? `blur(${blur}px)` : "none",
                transform: `scaleY(${1 - morto}) scale(${interpolate(p, [0, 1], [0.82, 1], clamp)})`,
                transformOrigin: "50% 100%",
                opacity: interpolate(p, [0, 0.35], [0, 1], clamp) * (1 - 0.18 * t + 0.18 * contato),
                overflow: "hidden",
              }}
            >
              {[0, 1, 2].map((j) => (
                <div
                  key={j}
                  style={{
                    position: "absolute",
                    left: 24 * S,
                    top: (30 + j * 38) * S,
                    width: ((110 + ((i * 37 + j * 61) % 43) * 2.6) / 200) * (CARD_W - 48) * S,
                    height: (j === 0 ? 16 : 11) * S,
                    borderRadius: 4 * S,
                    background: cor,
                    opacity: (j === 0 ? 0.9 : 0.55) * (1 - 0.6 * t),
                  }}
                />
              ))}
            </div>
          );
        })}

        <div
          style={{
            position: "absolute",
            left: 96 * S,
            top: TETO_Y * S - tetoFs - 22 * S,
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: tetoFs,
            letterSpacing: 2.4 * S,
            color: rotuloCor,
            opacity: rotuloOn * (0.85 + 0.15 * tetoOn),
            textShadow: "0 0 2px #000, 0 0 5px #000, 0 4px 18px rgba(0,0,0,0.95)",
            whiteSpace: "nowrap",
          }}
        >
          {tetoLabel}
        </div>

        <div
          style={{
            position: "absolute",
            left: 130 * S,
            top: VH - 96 * S,
            fontFamily: SANS,
            fontWeight: 600,
            fontSize: fechoFs,
            color: KIN.paper,
            opacity: fechoOp,
            transform: `translateY(${interpolate(fechoOp, [0, 1], [16 * S, 0], clamp)}px)`,
            textShadow: "0 0 2px #000, 0 0 6px #000",
            whiteSpace: "nowrap",
          }}
        >
          {fecho}
        </div>

        <div style={{ position: "absolute", left: hitX, top: hitY, width: 0, height: 0 }}>
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={impactFrame}
            colors={[corTeto, corCopiaFim]}
            count={12}
            spread={160 * S}
          />
        </div>
      </div>

      <Flash opacity={flash} color={corTeto} at={`${frameHitX}px ${frameHitY}px`} />
    </AbsoluteFill>
  );
};

export const copiaTetoDefaults: Props = {
  geracoes: 5,
  tetoLabel: "O TETO DE QUEM VOCÊ COPIOU",
  fecho: "quem copia herda o teto — e não sabe onde ele está",
  corCopia: KIN.ink,
  corCopiaFim: "#5A6172",
  corTeto: KIN.red,
  impactFrame: 101,
  durF: 135,
  scale: 1,
  transparent: false,
  anchor: "center",
};

export const calcCopiaTeto = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 135)),
});

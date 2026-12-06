import {
  AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, PISO, Ricochet, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const PW = 400, PH = 170, GAP = 24;
const SHELF_Y = 566;
const DY = 384;
const FALLF = 12;
const MORTO_FILL = "#1A2029";
const MORTO_BORD = "#586377";
const MORTO_TXT = "#8A93A5";

export const chaoDaTecnicaSchema = z.object({

  placas: z.array(z.object({ label: z.string(), at: z.number() })),
  l1: z.string(),
  l1Hit: z.string(),
  l2: z.string(),
  impactFrame: z.number(),
  durF: z.number(),
  cor: z.string(),
  corCheck: z.string(),
  corMarca: z.string(),
  transparent: z.boolean(),
});
export type Props = z.infer<typeof chaoDaTecnicaSchema>;

export const MotionChaoDaTecnica: React.FC<Props> = ({
  placas, l1, l1Hit, l2, impactFrame, durF, cor, corCheck, corMarca, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 3.4, pulse: 0 });

  const op = interpolate(frame, [1, 6, durF - 6, durF - 1], [0, 1, 1, 0], clamp);

  const fallStart = impactFrame - FALLF;
  const tq = interpolate(frame, [fallStart, impactFrame], [0, 1], clamp);

  const queda = DY * tq * tq;

  const settle = interpolate(frame - impactFrame, [0, 3, 9], [0, 9, 0], clamp);

  const vel = interpolate(frame, [fallStart, impactFrame - 3, impactFrame], [0, 1, 0], clamp);
  const blur = vel * 6;

  const morto = frame >= impactFrame;

  const baseW = interpolate(frame - impactFrame, [0, 12], [1752, 1920], { ...clamp, easing: OUT });

  const larg = placas.length * PW + (placas.length - 1) * GAP;
  const x0 = (1920 - larg) / 2;

  const maiorPalavra = Math.max(
    ...placas.flatMap((p) => p.label.split(" ").map((w) => w.length)), 1,
  );
  const labFs = fit(maiorPalavra, PW - 40, PISO, 50, 0.78);
  const txtFs = fit(Math.max(l1.length, l2.length), 1360, 40, 84, 0.78);

  const txtStart = impactFrame + 6;
  const txtOp = interpolate(frame, [txtStart, txtStart + 8, durF - 4, durF], [0, 1, 1, 0], clamp);
  const txtIn = spring({
    frame: frame - txtStart, fps, config: { damping: 13, mass: 0.5, stiffness: 170 },
  });

  const paint = interpolate(frame, [txtStart + 4, txtStart + 16], [0, 1], { ...clamp, easing: SUCK });

  const iHit = l1Hit.length > 0 ? l1.indexOf(l1Hit) : -1;
  const pre = iHit >= 0 ? l1.slice(0, iHit) : l1;
  const pos = iHit >= 0 ? l1.slice(iHit + l1Hit.length) : "";

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg, overflow: "hidden",
      opacity: op,
    }}>
      {!transparent && <Vignette color={cor} />}

      <div style={{
        position: "relative", width: 1920, height: 1080,
        transform: `translate(${shakeX}px, ${shakeY}px)`,
      }}>
        <div style={{
          position: "absolute", left: 0, top: 150, width: 1920, textAlign: "center",
          opacity: txtOp,
          transform: `scale(${interpolate(txtIn, [0, 0.55, 1], [1.14, 0.99, 1], clamp)})`,
          transformOrigin: "50% 50%",
        }}>
          <div style={{
            fontFamily: SANS, fontWeight: 800, fontSize: txtFs, lineHeight: 1.18,
            color: KIN.paper, letterSpacing: 1.4, textShadow: "0 0 4px #000, 0 0 14px #000",
            whiteSpace: "nowrap",
          }}>
            {pre}
            {iHit >= 0 ? (

              <span style={{
                position: "relative", display: "inline-block", whiteSpace: "pre",
                padding: "0 0.10em", margin: "0 0.02em",
              }}>
                <span style={{ position: "relative", zIndex: 0, color: KIN.paper }}>{l1Hit}</span>
                <span style={{
                  position: "absolute", left: 0, top: "-0.05em", bottom: "6%",
                  width: `${paint * 100}%`, background: corMarca, borderRadius: 5,
                  transform: "rotate(-0.6deg)", opacity: 0.96, zIndex: 1,
                }} />
                <span style={{
                  position: "absolute", left: 0, top: 0, width: `${paint * 100}%`,
                  overflow: "hidden", zIndex: 2, color: KIN.bg, whiteSpace: "pre",
                  textShadow: "none", padding: "0 0.10em",
                }}>{l1Hit}</span>
              </span>
            ) : null}
            {pos}
          </div>
          <div style={{
            fontFamily: SANS, fontWeight: 800, fontSize: txtFs, lineHeight: 1.18,
            color: KIN.paper, letterSpacing: 1.4,
            textShadow: "0 0 4px #000, 0 0 14px #000", whiteSpace: "nowrap",
          }}>{l2}</div>
        </div>

        <div style={{
          position: "absolute", left: 0, top: 0, width: 1920, height: 1080,
          transform: `translateY(${queda + settle}px)`,
          filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
        }}>
          <div style={{
            position: "absolute", left: (1920 - baseW) / 2, top: SHELF_Y, width: baseW, height: 14,
            borderRadius: 4,
            background: morto ? MORTO_BORD : cor,
            opacity: morto ? 0.85 : 0.95,
            boxShadow: morto ? "none" : `0 0 26px ${cor}77`,
          }} />

          {placas.map((p, i) => {
            const nasce = interpolate(frame - i * 3, [0, 7], [0, 1], clamp);
            const some = interpolate(frame - p.at, [0, 6], [1, 0], clamp);
            const o = nasce * some;
            if (o <= 0.01) return null;
            return (
              <div key={`s${i}`} style={{
                position: "absolute", left: x0 + i * (PW + GAP), top: SHELF_Y - PH,
                width: PW, height: PH, borderRadius: 16,
                border: `2px dashed ${cor}`, opacity: 0.46 * o,
                transform: `scale(${interpolate(nasce, [0, 1], [0.9, 1], clamp)})`,
              }} />
            );
          })}

          {placas.map((p, i) => {

            const s = spring({
              frame: frame - p.at, fps, config: { damping: 16, mass: 0.7, stiffness: 190 },
            });
            if (s <= 0.001) return null;
            const y = interpolate(s, [0, 1], [-560, 0], clamp);
            const entrada = interpolate(frame - p.at, [0, 4], [0, 1], clamp);
            const check = interpolate(frame - p.at - 5, [0, 10], [0, 1], { ...clamp, easing: OUT })
              * (morto ? interpolate(frame - impactFrame, [0, 8], [1, 0], clamp) : 1);
            return (
              <div key={i} style={{
                position: "absolute", left: x0 + i * (PW + GAP), top: SHELF_Y - PH + y,
                width: PW, height: PH, borderRadius: 16,
                background: morto
                  ? MORTO_FILL
                  : "linear-gradient(158deg, rgba(19,25,34,0.98), rgba(10,13,19,0.99))",
                border: `2.5px solid ${morto ? MORTO_BORD : cor}`,
                boxShadow: morto
                  ? "0 14px 34px rgba(0,0,0,0.55)"
                  : `0 0 32px ${cor}3A, inset 0 0 26px ${cor}22, 0 20px 46px rgba(0,0,0,0.6)`,
                opacity: entrada,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <span style={{
                  fontFamily: SANS, fontWeight: 800, fontSize: labFs, lineHeight: 1.14,
                  color: morto ? MORTO_TXT : "#E9F6F9", letterSpacing: 1.2, textAlign: "center",
                  padding: "0 18px", textShadow: "0 0 3px #000, 0 0 9px #000",
                }}>{p.label}</span>
                <svg width={40} height={40} viewBox="0 0 34 34"
                  style={{ position: "absolute", left: 14, top: 12, opacity: check }}>
                  <path d="M6 18 L14 26 L28 7" fill="none" stroke={corCheck} strokeWidth={5}
                    strokeLinecap="round" strokeLinejoin="round"
                    strokeDasharray={44} strokeDashoffset={44 * (1 - check)} />
                </svg>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ position: "absolute", left: 960, top: SHELF_Y + DY, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[cor, KIN.paper]}
          count={14} spread={210} />
      </div>
      <Flash opacity={flash * 0.85} color={cor} at={`960px ${SHELF_Y + DY}px`} />
    </AbsoluteFill>
  );
};

export const chaoDaTecnicaDefaults: Props = {
  placas: [
    { label: "CLAUDE CODE", at: 66 },
    { label: "API DE WHATSAPP", at: 156 },
    { label: "MANYCHAT", at: 216 },
    { label: "N8N", at: 261 },
  ],
  l1: "SABER MEXER É O CHÃO.",
  l1Hit: "O CHÃO.",
  l2: "NÃO É O RESULTADO.",
  impactFrame: 309,
  durF: 354,
  cor: KIN.cyan,
  corCheck: KIN.green,
  corMarca: KIN.gold,
  transparent: false,
};

export const calcChaoDaTecnica = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 354)),
});

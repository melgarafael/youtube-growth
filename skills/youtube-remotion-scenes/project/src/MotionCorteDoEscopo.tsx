import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, GlowDefs, KIN, OUT, PISO, Ricochet, Scrim, SNAP, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const corteSchema = z.object({

  antes: z.string(),

  depois: z.string(),

  fracToco: z.number(),

  boxL: z.number(),
  boxT: z.number(),
  boxW: z.number(),
  boxH: z.number(),

  scrim: z.number(),
  impactFrame: z.number(),
  durF: z.number(),

  color: z.string(),

  corBarra: z.string(),

  corLamina: z.string(),
  transparent: z.boolean(),
});
export type Props = z.infer<typeof corteSchema>;

export const MotionCorteDoEscopo: React.FC<Props> = ({
  antes, depois, fracToco, boxL, boxT, boxW, boxH, scrim,
  impactFrame, durF, color, corBarra, corLamina, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 1.8, pulse: 0 });

  const op = interpolate(frame, [1, 7, durF - 10, durF - 2], [0, 1, 1, 0], clamp);

  const PAD = boxW * 0.021;
  const X0 = PAD, X1 = boxW - PAD;
  const LARG = X1 - X0;
  const BY = boxH * 0.46;
  const BH = boxH * 0.086;
  const XC = X0 + LARG * fracToco;
  const TOCO_W = XC - X0;

  const traca = interpolate(frame, [1, 8], [0, 1], { ...clamp, easing: SUCK });

  const lam = interpolate(frame, [impactFrame - 2, impactFrame + 2], [0, 1], { ...clamp, easing: OUT });
  const lamTopo = boxH * 0.055;
  const lamY = lamTopo + (boxH * 0.70) * lam;
  const lamOp = interpolate(frame - impactFrame, [-3, -2, 3, 8], [0, 1, 1, 0], clamp);

  const fuga = interpolate(frame, [impactFrame + 2, impactFrame + 26], [0, 1], { ...clamp, easing: OUT });
  const fugaX = fuga * (boxW * 1.15);
  const fugaOp = interpolate(frame - impactFrame, [17, 26], [1, 0], clamp);

  const volta = interpolate(frame, [impactFrame + 2, impactFrame + 16], [0, 1], { ...clamp, easing: SNAP });
  const tocoDX = volta * (boxW / 2 - (X0 + TOCO_W / 2));
  const tocoH = BH + volta * (boxH * 0.036);
  const arestaOp = interpolate(frame - impactFrame, [8, 14], [0, 1], clamp);

  const tocoPulso = interpolate(
    spring({ frame: frame - impactFrame - 14, fps, config: { damping: 9, mass: 0.5, stiffness: 210 } }),
    [0, 0.45, 1], [1, 1.18, 1], clamp,
  );

  const KW = 0.68;
  const ew = (t: string) => t.length - (t.split(" ").length - 1) * 0.65;
  const fsAntes = fit(ew(antes), X1 - XC - boxW * 0.025, PISO, Math.round(boxH * 0.152), KW);
  const fsDepois = fit(ew(depois), boxW * 0.86, PISO, Math.round(boxH * 0.152), KW);
  const antesOp = interpolate(frame, [4, 9], [0, 1], clamp) * interpolate(frame - impactFrame, [17, 26], [1, 0], clamp);
  const paint = interpolate(frame, [impactFrame + 6, impactFrame + 16], [0, 1], { ...clamp, easing: OUT });

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={color} />}
      {transparent && scrim > 0 ? (
        <Scrim
          cx={((boxL + boxW / 2) / 1920) * 100}
          cy={((boxT + boxH / 2) / 1080) * 100}
          rx={((boxW * 1.4) / 1920) * 100}
          ry={((boxH * 1.15) / 1080) * 100}
          intensity={scrim * op}
        />
      ) : null}

      <div style={{
        position: "absolute",
        left: boxL, top: boxT, width: boxW, height: boxH,

        overflow: "hidden",
        maskImage: "linear-gradient(90deg, #000 86%, transparent 100%)",
        WebkitMaskImage: "linear-gradient(90deg, #000 86%, transparent 100%)",
        transform: `translate(${shakeX}px, ${shakeY}px)`, opacity: op,
      }}>
        <svg width={boxW} height={boxH} viewBox={`0 0 ${boxW} ${boxH}`}>
          <defs>
            <GlowDefs id="ce-glow" std={6} />
          </defs>

          <g transform={`translate(${fugaX} 0)`} opacity={fugaOp}>
            <rect x={XC} y={BY - BH / 2} width={Math.max(0, (X0 + LARG * traca) - XC)} height={BH}
              rx={(BH / 2) * fuga} fill={corBarra} />
          </g>

          <g transform={`translate(${tocoDX} 0)`}>
            <g transform={`translate(${X0 + TOCO_W / 2} ${BY}) scale(${tocoPulso}) translate(${-(X0 + TOCO_W / 2)} ${-BY})`}>
              <rect x={X0} y={BY - tocoH / 2} width={Math.min(TOCO_W, LARG * traca)} height={tocoH}
                rx={7 * volta} fill={arestaOp > 0.02 ? KIN.bg : corBarra} fillOpacity={arestaOp > 0.02 ? 0.94 : 1} />
              {arestaOp > 0.02 ? (
                <rect x={X0} y={BY - tocoH / 2} width={TOCO_W} height={tocoH} rx={7}
                  fill="none" stroke={color} strokeWidth={3.4} opacity={arestaOp}
                  filter="url(#ce-glow)" />
              ) : null}
            </g>
          </g>

          {lamOp > 0.01 ? (
            <g opacity={lamOp}>
              <line x1={XC} y1={lamTopo} x2={XC} y2={lamY} stroke={corLamina} strokeWidth={30}
                opacity={0.26} strokeLinecap="round" />
              <line x1={XC} y1={lamTopo} x2={XC} y2={lamY} stroke={corLamina} strokeWidth={9}
                strokeLinecap="round" />
              <circle cx={XC} cy={lamY} r={11} fill={corLamina} />
              <circle cx={XC} cy={lamY} r={20} fill={corLamina} opacity={0.3} />
            </g>
          ) : null}
        </svg>

        <div style={{
          position: "absolute", left: XC + boxW * 0.025, top: BY - BH / 2 - fsAntes * 1.42,
          transform: `translateX(${fugaX}px)`,
          fontFamily: SANS, fontWeight: 800, fontSize: fsAntes, color: "#C9CFD8",
          letterSpacing: 1.4, whiteSpace: "nowrap", opacity: antesOp,
          textShadow: "0 0 2px #000, 0 0 5px #000",
        }}>{antes}</div>

        <div style={{
          position: "absolute", left: 0, right: 0, top: BY + boxH * 0.155,
          display: "flex", justifyContent: "center",
        }}>
          <div style={{
            background: color, color: KIN.bg, fontFamily: SANS, fontWeight: 800,
            fontSize: fsDepois, letterSpacing: 0.6, whiteSpace: "nowrap",
            padding: `${Math.round(fsDepois * 0.16)}px ${Math.round(fsDepois * 0.42)}px`,
            borderRadius: 5, clipPath: `inset(0 ${(1 - paint) * 100}% 0 0)`,
          }}>{depois}</div>
        </div>

        <div style={{ position: "absolute", left: XC, top: BY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corLamina, color]}
            count={10} spread={104} />
        </div>
      </div>

      <Flash opacity={flash * 0.45} color={corLamina} at={`${boxL + XC}px ${boxT + BY}px`} />
    </AbsoluteFill>
  );
};

export const corteDefaults: Props = {
  antes: "TUDO SOBRE IA",
  depois: "O SEU PEDAÇO",
  fracToco: 0.15,
  boxL: 60, boxT: 196, boxW: 560, boxH: 304,
  scrim: 0.86,
  impactFrame: 12,
  durF: 60,
  color: KIN.gold,
  corBarra: "#7A828C",
  corLamina: KIN.red,
  transparent: true,
};

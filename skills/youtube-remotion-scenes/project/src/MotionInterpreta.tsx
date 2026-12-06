import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, PISO, Scrim, SUCK, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const interpretaSchema = z.object({

  kicker: z.string().default("EU PEDI"),

  superficie: z.string().default("BUG DE UI"),

  kickerFundo: z.string().default("ELA DIAGNOSTICOU"),

  fundo: z.string().default("BURACO NO MODELO DE DADOS"),
  impactFrame: z.number().default(34),
  durF: z.number().default(78),
  corSuperficie: z.string().default("#8A93A5"),
  corFundo: z.string().default(KIN.cyan),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("top"),
});
type Props = z.infer<typeof interpretaSchema>;

export const MotionInterpreta: React.FC<Props> = ({
  kicker, superficie, kickerFundo, fundo, impactFrame, durF,
  corSuperficie, corFundo, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = Boolean(transparent) && anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.5 : 2.6, pulse: 0,
  });

  const op = interpolate(frame, [1, 7, durF - 9, durF - 2], [0, 1, 1, 0], clamp);

  const S = atTop ? 0.78 : 1;

  const fsz = (b: number) => (atTop ? Math.max(b * S, PISO) : b * S);

  const VW = 1180 * S, VH = 330 * S;
  const PAD = 34 * S;

  const VARRE = 20;
  const t = interpolate(frame, [impactFrame - 6, impactFrame + VARRE], [0, 1], { ...clamp, easing: SUCK });
  const bladeX = -20 * S + (VW + 40 * S) * t;
  const bladeAtiva = frame >= impactFrame - 8 && t < 1;

  const kickerFundoOp = interpolate(t, [0.35, 0.62], [0, 1], clamp);

  const assenta = spring({ frame: frame - impactFrame - VARRE, fps, config: { damping: 13, mass: 0.5, stiffness: 200 } });
  const fundoScale = interpolate(assenta, [0, 0.6, 1], [1, 1.045, 1], clamp);

  const idSup = "interp-clip-sup", idFun = "interp-clip-fun";

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg, overflow: "hidden",
      justifyContent: atTop ? "flex-start" : "center", alignItems: atTop ? "flex-start" : "center",
      paddingTop: atTop ? 104 : 0, paddingLeft: atTop ? 78 : 0,
    }}>
      {transparent && atTop ? <Scrim cx={34} cy={22} rx={46} ry={26} intensity={0.9} /> : null}
      <div style={{ transform: `translate(${shakeX}px, ${shakeY}px)`, opacity: op }}>
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ overflow: "visible" }}>
          <defs>
            <GlowDefs id="ip-glow" std={5 * S} />
            <linearGradient id="ip-wash" x1="0" x2="1">
              <stop offset="0%" stopColor={corFundo} stopOpacity="0" />
              <stop offset="100%" stopColor={corFundo} stopOpacity="0.55" />
            </linearGradient>
            <clipPath id={idSup}>
              <rect x={bladeX} y={-40 * S} width={VW + 80 * S} height={VH + 80 * S} />
            </clipPath>
            <clipPath id={idFun}>
              <rect x={-40 * S} y={-40 * S} width={bladeX + 40 * S} height={VH + 80 * S} />
            </clipPath>
          </defs>

          <g clipPath={`url(#${idFun})`}>
            <text x={PAD} y={82 * S} fontFamily={SANS} fontWeight={800} fontSize={fsz(26)}
              fill={corFundo} letterSpacing={4.5 * S} opacity={kickerFundoOp}>{kickerFundo}</text>
            <text x={PAD} y={190 * S} fontFamily={SANS} fontWeight={800}
              fontSize={(fundo.length > 22 ? 62 : 78) * S} fill={corFundo} letterSpacing={-0.5 * S}
              filter="url(#ip-glow)"
              style={{ filter: `drop-shadow(0 ${3 * S}px ${12 * S}px rgba(0,0,0,0.95))` }}>{fundo}</text>
            <rect x={PAD} y={214 * S} width={Math.max(0, Math.min(bladeX - PAD, VW - PAD * 2))}
              height={7 * S} rx={3.5 * S} fill={corFundo} opacity={0.85} />
          </g>

          <g clipPath={`url(#${idSup})`}>
            <text x={PAD} y={82 * S} fontFamily={SANS} fontWeight={800} fontSize={fsz(26)}
              fill="#6E7889" letterSpacing={4.5 * S}>{kicker}</text>
            <text x={PAD} y={190 * S} fontFamily={SANS} fontWeight={800}
              fontSize={(superficie.length > 22 ? 62 : 78) * S} fill={corSuperficie} letterSpacing={-0.5 * S}
              style={{ filter: `drop-shadow(0 ${3 * S}px ${12 * S}px rgba(0,0,0,0.95))` }}>{superficie}</text>
          </g>

          {bladeAtiva ? (
            <>
              <rect x={bladeX - 90 * S} y={-30 * S} width={90 * S} height={VH + 60 * S}
                fill="url(#ip-wash)" opacity={0.8} />
              <line x1={bladeX} y1={-30 * S} x2={bladeX} y2={VH + 30 * S}
                stroke="#FFFFFF" strokeWidth={5 * S} opacity={0.98} />
            </>
          ) : null}
        </svg>

        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          transform: `scale(${fundoScale})`, transformOrigin: "0% 60%",
        }} />
      </div>
      <Flash opacity={flash * 0.5} color={corFundo} at="30% 50%" />
    </AbsoluteFill>
  );
};

export const interpretaDefaults: Props = {
  kicker: "EU PEDI",
  superficie: "UM CONSERTO DE TELA",
  kickerFundo: "ELA DEVOLVEU",
  fundo: "A CAUSA RAIZ",
  impactFrame: 34,
  durF: 78,
  corSuperficie: "#8A93A5",
  corFundo: KIN.cyan,
  anchor: "top",
};

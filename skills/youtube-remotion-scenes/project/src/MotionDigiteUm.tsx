import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, PISO, Ricochet, Scrim, SNAP, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const digiteUmSchema = z.object({

  opcoes: z.array(z.string()),
  fita: z.string(),
  cor: z.string(),
  corErro: z.string(),
  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean().optional(),
  scrim: z.number().optional(),
  padLeft: z.number().optional(),
  padTop: z.number().optional(),
  escala: z.number().optional(),
  anchor: z.enum(["center", "top"]),
});
type Props = z.infer<typeof digiteUmSchema>;

const W = 1000, H = 250;
const LAM_W = 400, LAM_H = 58, LAM_GAP = 10, LAM_X = 560, LAM_Y = 8, LAM_STEP = 18;
const STACK_CY = LAM_Y + (3 * LAM_H + 2 * LAM_GAP) / 2;
const DES_CY = 105, DES_HH = 104;

const X0 = -80, X1 = 565, Y0 = 186, Y1 = 58, N = 24;

export const MotionDigiteUm: React.FC<Props> = ({
  opcoes, fita, cor, corErro, impactFrame, durF,
  transparent, scrim, padLeft, padTop, escala, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 2.6, pulse: 0.06 });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(8, durF - SAIDA);
  const op = interpolate(frame, [0, 5, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const S = escala ?? 1;
  const L = padLeft ?? 200;
  const T = anchor === "top" ? (padTop ?? 700) : (1080 - H * S) / 2;

  const lam = opcoes.map((_, i) => {
    const p = spring({ frame: frame - i * 3, fps, config: { damping: 14, mass: 0.5, stiffness: 260 } });
    const e = interpolate(p, [0, 1], [0, 1], clamp);
    const q = interpolate(frame - impactFrame, [0, 8], [0, 1], { ...clamp, easing: OUT });

    const dyIn = (STACK_CY - (LAM_Y + i * (LAM_H + LAM_GAP) + LAM_H / 2)) * q * 1.15;
    return {
      op: interpolate(e, [0, 0.3], [0, 1], clamp) * (1 - q),
      x: interpolate(e, [0, 1], [210, 0], { ...clamp, easing: SNAP }) - i * LAM_STEP * q,
      y: dyIn,
      sc: 1 - q * 0.55,
      blur: Math.max(0, 1 - Math.abs(e * 2 - 1)) * 5,
    };
  });

  const dx = frame < impactFrame
    ? interpolate(frame, [0, 9, 11, 13], [-250, 0, -46, 0], { ...clamp, easing: OUT })
    : interpolate(frame - impactFrame, [0, 18], [0, 190], { ...clamp, easing: OUT });

  const bat = Math.max(Math.exp(-Math.abs(frame - 9) / 2.2), Math.exp(-Math.abs(frame - 13) / 2.2));
  const erro = frame < impactFrame ? bat : 0;

  const amp = frame < impactFrame ? 14 + bat * 20 : 14 * Math.exp(-(frame - impactFrame) / 18) + 4;
  const fase = frame * 0.22;

  const px = (i: number) => X0 + ((X1 - X0) * i) / (N - 1);
  const py = (i: number) => {
    const u = i / (N - 1);
    return Y0 + (Y1 - Y0) * u + Math.sin(fase + u * 4.4) * amp * (0.3 + u * 0.7);
  };
  const spine = Array.from({ length: N }, (_, i) => `${i ? "L" : "M"}${px(i).toFixed(1)},${py(i).toFixed(1)}`).join(" ");

  let ARCO = 0;
  for (let i = 1; i < N; i++) ARCO += Math.hypot(px(i) - px(i - 1), py(i) - py(i - 1));
  const UTIL = ARCO - 28;

  const FITA_SIZE = Math.max(PISO, fit(fita.length, UTIL, PISO, 34, 0.6));
  const LAM_SIZE = Math.max(PISO, fit(Math.max(...opcoes.map((o) => o.length)), 350, PISO, 32, 0.56));

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {transparent && scrim ? (
        <Scrim cx={((L + (W / 2) * S) / 1920) * 100} cy={((T + DES_CY * S) / 1080) * 100}
          rx={52} ry={26} intensity={scrim * op} />
      ) : null}

      <div style={{
        position: "absolute", left: L, top: T, width: W, height: H,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${S * (1 + pulse * 0.3)})`,
        transformOrigin: "50% 42%",
      }}>
        {opcoes.map((o, i) => {
          const l = lam[i];
          const tremor = erro * Math.sin(frame * 2.9 + i * 1.7) * 5;
          const quente = erro > 0.25;
          return (
            <div key={i} style={{
              position: "absolute",
              left: LAM_X + i * LAM_STEP + l.x + tremor,
              top: LAM_Y + i * (LAM_H + LAM_GAP) + l.y,
              width: LAM_W, height: LAM_H, opacity: l.op,
              transform: `scale(${l.sc})`, transformOrigin: "50% 50%",
              filter: l.blur > 0.2 ? `blur(${l.blur}px)` : undefined,
              boxSizing: "border-box", borderRadius: 5,
              background: "linear-gradient(180deg, #4A5462 0%, #2B323D 44%, #141922 100%)",
              borderTop: `2px solid ${quente ? corErro : "#828F9D"}`,
              borderBottom: "2px solid #080B10",
              boxShadow: quente
                ? `0 0 28px ${corErro}99, 0 10px 26px rgba(0,0,0,0.8)`
                : "0 10px 26px rgba(0,0,0,0.8)",
              display: "flex", alignItems: "center", paddingLeft: 26,
            }}>
              <div style={{ position: "absolute", left: -2, top: LAM_H / 2 - 14, width: 10, height: 28,
                background: "#04060A", border: `2px solid ${quente ? corErro : "#828F9D"}`, borderRadius: 2 }} />
              <span style={{
                fontFamily: SANS, fontWeight: 800, fontSize: LAM_SIZE, letterSpacing: 0.6,
                color: "#CBD3DC", whiteSpace: "nowrap",
                textShadow: "0 -1.5px 0 rgba(0,0,0,0.9), 0 2px 0 rgba(255,255,255,0.20)",
              }}>{o}</span>
            </div>
          );
        })}

        <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <defs>
            <path id="duFitaSpine" d={spine} fill="none" />
          </defs>
          <g transform={`translate(${dx}, 0)`}>
            <path d={spine} fill="none" stroke={cor} strokeOpacity={0.34} strokeWidth={70} strokeLinecap="round" />
            <path d={spine} fill="none" stroke={cor} strokeWidth={3} strokeLinecap="round" opacity={0.95} />
            <text fontFamily={SANS} fontWeight={800} fontSize={FITA_SIZE}
              fill="#FFFFFF" stroke="#000000" strokeWidth={6} paintOrder="stroke"
              strokeLinejoin="round" dominantBaseline="middle">
              <textPath href="#duFitaSpine" startOffset="10"
                textLength={UTIL} lengthAdjust="spacing">{fita}</textPath>
            </text>
          </g>
        </svg>

        <div style={{ position: "absolute", left: LAM_X + LAM_W * 0.42, top: STACK_CY }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
            colors={["#8E9AA8", corErro]} count={16} spread={200} />
        </div>
      </div>

      <Flash opacity={flash * 0.75} color={corErro} at="42% 78%" />
    </AbsoluteFill>
  );
};

export const digiteUmDefaults: Props = {
  opcoes: ["DIGITE 1 — VENDAS", "DIGITE 2 — SUPORTE", "DIGITE 3 — FINANCEIRO"],
  fita: "a frase do cliente nunca cabe no menu",
  cor: KIN.gold,
  corErro: KIN.red,
  impactFrame: 12,
  durF: 78,
  transparent: true,
  scrim: 0.88,
  padLeft: 200,
  padTop: 700,
  escala: 1,
  anchor: "top",
};

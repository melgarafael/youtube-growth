import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, countUp, Flash, GlowDefs, KIN, OUT, Ricochet, Scrim, SNAP, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const precoCliqueSchema = z.object({

  teto: z.number().default(497),
  moeda: z.string().default("R$ "),
  periodo: z.string().default("/mês"),
  rotuloTag: z.string().default("MENSALIDADE"),

  carimbo: z.string().default("A CONTA: 1 CLIQUE"),
  destaque: z.string().default("1 CLIQUE"),
  botaoA: z.string().default("LIKE"),
  botaoB: z.string().default("INSCREVER"),
  impactFrame: z.number().default(30),
  durF: z.number().default(105),
  color: z.string().default(KIN.gold),
  corBotao: z.string().default(KIN.green),
  transparent: z.boolean().optional(),

  padLeft: z.number().optional(),
  padTop: z.number().optional(),
  scrim: z.number().optional(),
  escala: z.number().default(1),
  anchor: z.enum(["center", "top"]).default("center"),
});
type Props = z.infer<typeof precoCliqueSchema>;

const Polegar: React.FC<{ c: string; s: number }> = ({ c, s }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.9}
    strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 22V11l4.2-8a2 2 0 0 1 3.6 1.5L14 9h4.6a2.2 2.2 0 0 1 2.1 2.7l-1.9 7.4A3 3 0 0 1 15.9 22z" />
    <rect x="2.5" y="11" width="4.5" height="11" rx="1.2" />
  </svg>
);

const Sino: React.FC<{ c: string; s: number }> = ({ c, s }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.9}
    strokeLinecap="round" strokeLinejoin="round">
    <path d="M18.5 15.5V10a6.5 6.5 0 1 0-13 0v5.5L3.5 18.5h17z" />
    <path d="M9.6 21.4a2.6 2.6 0 0 0 4.8 0" />
  </svg>
);

const split = (p: string, h: string) => {
  if (!h) return [p, "", ""] as const;
  const i = p.toLowerCase().indexOf(h.toLowerCase());
  return i < 0 ? ([p, "", ""] as const) : ([p.slice(0, i), p.slice(i, i + h.length), p.slice(i + h.length)] as const);
};

export const MotionOPrecoDoClique: React.FC<Props> = ({
  teto, moeda, periodo, rotuloTag, carimbo, destaque, botaoA, botaoB,
  impactFrame, durF, color, corBotao, transparent, padLeft, padTop, scrim, escala, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: atTop ? 1.6 : 3.2 });

  const ent = spring({ frame: frame - 2, fps, config: { damping: 13, mass: 0.5, stiffness: 170 } });
  const entY = interpolate(ent, [0, 1], [-260, 0], { ...clamp, easing: SUCK });
  const entOp = interpolate(ent, [0, 0.35], [0, 1], clamp);

  const torto = interpolate(
    spring({ frame: frame - 9, fps, config: { damping: 11, mass: 0.6, stiffness: 150 } }),
    [0, 1], [-6.5, 0], { ...clamp, easing: SNAP },
  );

  const vel = Math.abs(interpolate(ent, [0, 0.45, 1], [26, 12, 0], clamp));

  const CORTE = Math.max(4, impactFrame - 4);
  const subindo = countUp(frame, 2, Math.max(4, CORTE - 2), teto);
  const risco = interpolate(frame - CORTE, [0, 7], [0, 1], { ...clamp, easing: OUT });
  const caiu = frame >= impactFrame;
  const quedaY = interpolate(frame - impactFrame, [0, 8], [-46, 0], { ...clamp, easing: SUCK });
  const quedaOp = interpolate(frame - impactFrame, [0, 4], [0, 1], clamp);

  const peca = (i: number) => {
    const p = spring({
      frame: frame - impactFrame - 4 - i * 4, fps,
      config: { damping: 12, mass: 0.5, stiffness: 210 },
    });
    return {
      x: interpolate(p, [0, 1], [i === 0 ? -70 : 70, 0], { ...clamp, easing: SNAP }),
      op: interpolate(p, [0, 0.3], [0, 1], clamp),
      s: interpolate(p, [0, 0.6, 1], [0.72, 1.06, 1], clamp),
    };
  };

  const paint = interpolate(frame - impactFrame, [3, 15], [0, 1], { ...clamp, easing: OUT });
  const [antes, hit, depois] = split(carimbo, destaque);

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(10, durF - SAIDA);
  const op = interpolate(frame, [1, 8, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const S = escala * (atTop ? 0.82 : 1) * (1 + pulse);
  const PADL = padLeft ?? 90;
  const TOPO = padTop ?? 104;
  const TAG_W = 560;
  const TAG_H = 268;

  const mostrador = caiu
    ? `${moeda}0`
    : moeda + subindo.toLocaleString("pt-BR", { maximumFractionDigits: 0 });

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        overflow: "hidden",
        justifyContent: atTop ? "flex-start" : "center",
        alignItems: atTop ? "flex-start" : "center",
        paddingTop: atTop ? TOPO : 0,
        paddingLeft: atTop ? PADL : 0,
      }}
    >
      {!transparent && <Vignette color={color} />}
      {atTop && scrim ? (
        <Scrim
          cx={((PADL + (TAG_W * S) / 2) / 1920) * 100}
          cy={((TOPO + (TAG_H * S) / 2) / 1080) * 100}
          rx={((TAG_W * S * 1.5) / 1920) * 100}
          ry={((TAG_H * S * 1.7) / 1080) * 100}
          intensity={scrim * op}
        />
      ) : null}

      <div
        style={{
          transform: `translate(${shakeX}px, ${shakeY + entY}px) scale(${S}) rotate(${torto}deg)`,
          transformOrigin: atTop ? "top left" : "center",
          opacity: op * entOp,
          filter: vel > 1.5 ? `blur(${Math.min(7, vel * 0.26)}px)` : "none",
          fontFamily: SANS,
        }}
      >
        <svg width={TAG_W} height={TAG_H} viewBox={`0 0 ${TAG_W} ${TAG_H}`} style={{ display: "block", overflow: "visible" }}>
          <defs>
            <GlowDefs id="pcGlow" std={3.2} />
          </defs>
          <path
            d={`M46 8 H${TAG_W - 10} V${TAG_H - 10} H46 L8 ${TAG_H / 2} Z`}
            fill="rgba(11,13,18,0.82)"
            stroke={color}
            strokeWidth={2.6}
            filter="url(#pcGlow)"
          />
          <circle cx={40} cy={TAG_H / 2} r={11} fill="none" stroke={color} strokeWidth={2.4} opacity={0.9} />
        </svg>

        <div style={{ position: "absolute", left: 92, top: 30, width: TAG_W - 118 }}>
          <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 2.4, color: KIN.ink }}>{rotuloTag}</div>

          <div style={{ position: "relative", marginTop: 4, height: 150 }}>
            <div
              style={{
                position: "absolute", left: 0, top: caiu ? 0 : 26,
                fontSize: caiu ? 40 : 76, fontWeight: 800, lineHeight: 1.05,
                color: caiu ? "#7A828E" : "#fff",
                opacity: caiu ? 0.62 : 1,
                textShadow: "0 4px 18px rgba(0,0,0,0.9)",
                transition: "none",
              }}
            >
              {caiu ? moeda + teto.toLocaleString("pt-BR") : mostrador}
              <span style={{ fontSize: caiu ? 20 : 32, fontWeight: 600, color: KIN.ink }}>{periodo}</span>
              <span
                style={{
                  position: "absolute", left: -6, top: "46%",
                  height: caiu ? 4 : 6, width: `calc(${risco * 100}% + 12px)`,
                  background: KIN.red, borderRadius: 3,
                  boxShadow: `0 0 14px ${KIN.red}`,
                  transform: "rotate(-2.4deg)",
                }}
              />
            </div>
            {caiu && (
              <div
                style={{
                  position: "absolute", left: 0, top: 52,
                  transform: `translateY(${quedaY}px)`,
                  opacity: quedaOp,
                  fontSize: 96, fontWeight: 800, lineHeight: 1,
                  color: corBotao,
                  textShadow: `0 0 26px ${corBotao}88, 0 6px 20px rgba(0,0,0,0.95)`,
                }}
              >
                {moeda}0
              </div>
            )}
          </div>
        </div>

        <div style={{ position: "absolute", left: 92, top: TAG_H + 22, display: "flex", gap: 20 }}>
          {[
            { t: botaoA, G: Polegar },
            { t: botaoB, G: Sino },
          ].map((b, i) => {
            const p = peca(i);
            const G = b.G;
            return (
              <div
                key={i}
                style={{
                  transform: `translateX(${p.x}px) scale(${p.s})`,
                  opacity: p.op,
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "13px 22px",
                  border: `2.4px solid ${corBotao}`,
                  borderRadius: 12,
                  background: "rgba(11,13,18,0.8)",
                  boxShadow: `0 0 20px ${corBotao}55`,
                }}
              >
                <G c={corBotao} s={38} />
                <span style={{ fontSize: 34, fontWeight: 800, color: "#fff", letterSpacing: 1.2 }}>{b.t}</span>
              </div>
            );
          })}
        </div>

        <div
          style={{
            position: "absolute", left: 92, top: TAG_H + 122,
            fontSize: 46, fontWeight: 800, color: "#fff", whiteSpace: "pre",
            textShadow: "0 0 3px #000, 0 0 12px rgba(0,0,0,0.95), 0 6px 20px rgba(0,0,0,0.9)",
          }}
        >
          {antes}
          <span style={{ position: "relative", display: "inline-block", margin: "0 0.06em" }}>
            <span style={{ position: "relative", zIndex: 0, color: "#fff" }}>{hit}</span>
            <span
              style={{
                position: "absolute", left: "-0.06em", top: "-0.05em", bottom: "10%",
                background: color, width: `calc(${paint * 100}% + 0.12em)`,
                borderRadius: 4, transform: "rotate(-0.6deg)", opacity: 0.95, zIndex: 1,
              }}
            />
            <span
              style={{
                position: "absolute", left: 0, top: 0, width: `${paint * 100}%`,
                overflow: "hidden", zIndex: 2, color: "#0B0D12", whiteSpace: "pre", textShadow: "none",
              }}
            >
              {hit}
            </span>
          </span>
          {depois}
        </div>
      </div>

      {!atTop && (
        <div style={{ position: "absolute", left: "50%", top: "50%" }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[color, corBotao]} spread={170} count={12} />
        </div>
      )}
      <Flash opacity={flash} color={color} />
    </AbsoluteFill>
  );
};

export const precoCliqueDefaults: Props = {
  teto: 497,
  moeda: "R$ ",
  periodo: "/mês",
  rotuloTag: "MENSALIDADE",
  carimbo: "A CONTA: 1 CLIQUE",
  destaque: "1 CLIQUE",
  botaoA: "LIKE",
  botaoB: "INSCREVER",
  impactFrame: 30,
  durF: 105,
  color: KIN.gold,
  corBotao: KIN.green,
  escala: 1,
  anchor: "center",
};

import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, PISO, Ricochet, Scrim, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const validadeSchema = z.object({

  mode: z.enum(["anos", "vencido", "racha"]),

  cardTitle: z.string(),

  anoA: z.string(),

  anoB: z.string(),

  nucleo: z.string(),

  fade: z.string(),

  linhas: z.string(),

  selo: z.string(),

  impactFrame: z.number(),
  durF: z.number(),

  color: z.string(),

  scrim: z.boolean(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "left"]),

  scale: z.number(),
});
type Props = z.infer<typeof validadeSchema>;

const noise = (i: number) => (((Math.sin(i * 12.9898) * 43758.5453) % 1) + 1) % 1;

const Carimbo: React.FC<{
  text?: string; color: string; landF: number; frame: number; fps: number;
  fontSize: number; rot: number; extraScale?: number; children?: React.ReactNode;
}> = ({ text, color, landF, frame, fps, fontSize, rot, extraScale = 0, children }) => {
  const cai = interpolate(frame - landF, [-11, 0], [0, 1], { ...clamp, easing: SUCK });
  const bump = interpolate(
    spring({ frame: frame - landF, fps, config: { damping: 8, mass: 0.5, stiffness: 290 } }),
    [0, 0.38, 1], [0, -0.1, 0], clamp,
  );
  const dx = interpolate(cai, [0, 1], [230, 0]);
  const dy = interpolate(cai, [0, 1], [-270, 0]);
  const sc = interpolate(cai, [0, 1], [1.95, 1]) + bump + extraScale;
  const rr = interpolate(cai, [0, 1], [rot - 22, rot]);
  const op = interpolate(frame - landF, [-11, -7], [0, 1], clamp);
  return (
    <div
      style={{
        transform: `translate(${dx}px, ${dy}px) rotate(${rr}deg) scale(${sc})`,
        opacity: op * 0.94,
        border: `${Math.max(7, fontSize * 0.1)}px solid ${color}`,
        color,
        fontFamily: SANS,
        fontWeight: 800,
        fontSize,
        letterSpacing: fontSize * 0.06,
        padding: `${fontSize * 0.14}px ${fontSize * 0.3}px`,
        borderRadius: 6,
        whiteSpace: "nowrap",
        lineHeight: 1,

        WebkitMaskImage:
          "repeating-linear-gradient(112deg, #000 0 13px, rgba(0,0,0,0.8) 13px 16px)",
        maskImage: "repeating-linear-gradient(112deg, #000 0 13px, rgba(0,0,0,0.8) 13px 16px)",
        textShadow: "0 0 3px rgba(0,0,0,0.9)",
        boxShadow: `0 0 24px ${color}44`,
        display: children ? "flex" : undefined,
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
        background: children ? "rgba(11,13,18,0.62)" : undefined,
      }}
    >
      {children ?? text}
    </div>
  );
};

export const MotionValidade: React.FC<Props> = ({
  mode, cardTitle, anoA, anoB, nucleo, fade, linhas, selo,
  impactFrame, durF, color, scrim, transparent, anchor, scale,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atLeft = anchor === "left";
  const S = scale * (atLeft ? 0.7 : 1);

  const F = (b: number) => Math.max(b, PISO / S);

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atLeft ? 2 : 3.8, pulse: 0.07,
  });
  const op = interpolate(frame, [1, 9, durF - 10, durF - 2], [0, 1, 1, 0], clamp);

  const itens = fade.split("|").map((s) => s.trim()).filter(Boolean);

  const A = parseInt(anoA, 10);
  const B = parseInt(anoB, 10);
  const years =
    Number.isFinite(A) && Number.isFinite(B) && B > A && B - A <= 12
      ? Array.from({ length: B - A + 1 }, (_, i) => String(A + i))
      : [anoA, anoB];
  const nd = Math.max(...years.map((y) => y.length));

  const tiras = Array.from({ length: nd }, (_, j) => years.map((y) => y.padStart(nd, " ")[j]));

  const T0 = 16;
  const passos = Math.max(1, years.length - 1);

  const rawEnd = T0 + ((impactFrame - T0) * passos) / Math.max(0.5, passos - 0.5);
  const raw = interpolate(frame, [T0, rawEnd], [0, passos], clamp);
  const iStep = Math.min(passos - 1, Math.floor(raw));

  const fStep = interpolate(raw - iStep, [0, 0.5], [0, 1], { ...clamp, easing: SUCK });
  const idx = Math.min(passos, iStep + fStep);

  const bat = Math.max(0, 1 - Math.abs((raw - Math.floor(raw)) - 0.5) * 7) * (raw > 0.2 ? 0.075 : 0);

  const DH = 132, DW = 84;
  const NUC_CX = 700, NUC_CY = 440, RX = 560, RY = 210;

  const nucFs = fit(nucleo.length, 490, PISO / S, 88, 0.66);
  const vivo = spring({ frame: frame - impactFrame, fps, config: { damping: 9, mass: 0.5, stiffness: 220 } });
  const flare = interpolate(vivo, [0, 0.45, 1], [0, 1, 0.62], { extrapolateLeft: "clamp" });

  const anosBloco = (
    <div style={{ position: "relative", width: 1400, height: 700 }}>
      {itens.map((it, i) => {
        const a = ((205 - (i * 230) / Math.max(1, itens.length - 1)) * Math.PI) / 180;
        const cx = NUC_CX + Math.cos(a) * RX;
        const cy = NUC_CY + Math.sin(a) * RY;
        const nasce = interpolate(frame - (2 + i * 2), [0, 8], [0, 1], { ...clamp, easing: OUT });
        const quando = T0 + ((i + 1) * (impactFrame - 9 - T0)) / itens.length;
        const t = interpolate(frame, [quando, quando + 9], [0, 1], clamp);
        return (
          <div
            key={i}
            style={{
              position: "absolute", left: cx, top: cy,
              transform: `translate(-50%,-50%) scale(${interpolate(nasce, [0, 1], [0.6, 1]) * interpolate(t, [0, 1], [1, 0.86], clamp)})`,
              opacity: nasce * interpolate(t, [0, 1], [1, 0.42], clamp),
              padding: "14px 26px", borderRadius: 6,
              border: `${t >= 1 ? 3 : 3.2}px ${t >= 1 ? "dashed" : "solid"} ${t > 0.4 ? "#6C7480" : KIN.cyan}`,
              background: t > 0.4 ? "rgba(20,25,33,0.5)" : `${KIN.cyan}1E`,
              color: t > 0.4 ? "#8B92A0" : "#fff",
              fontWeight: 800, fontSize: F(40), letterSpacing: 1,
              whiteSpace: "nowrap",
              textShadow: "0 2px 10px rgba(0,0,0,0.9)",
              boxShadow: t > 0.4 ? "none" : `0 0 22px ${KIN.cyan}33`,
            }}
          >
            {it}
            <div style={{
              position: "absolute", left: "6%", top: "50%", height: 3,
              width: `${interpolate(t, [0, 1], [0, 88], clamp)}%`,
              background: KIN.red, opacity: 0.9,
            }} />
          </div>
        );
      })}

      <div style={{
        position: "absolute", left: NUC_CX, top: NUC_CY, transform:
          `translate(-50%,-50%) scale(${interpolate(spring({ frame: frame - 3, fps, config: { damping: 12, mass: 0.5, stiffness: 200 } }), [0, 0.6, 1], [0.7, 1.05, 1], clamp) + flare * 0.06})`,
        width: 560, height: 172, borderRadius: 8,
        border: `5px solid ${color}`,
        background: `linear-gradient(180deg, ${color}22, ${color}0E)`,
        boxShadow: `0 0 ${26 + flare * 54}px ${color}${flare > 0.2 ? "AA" : "55"}, inset 0 0 30px ${color}22`,
        display: "flex", alignItems: "center", justifyContent: "center",
        color, fontWeight: 800, fontSize: nucFs, letterSpacing: 4,
        textShadow: "0 3px 16px rgba(0,0,0,0.95)",
      }}>{nucleo}</div>

      <div style={{ position: "absolute", left: 700, top: 132, transform: "translate(-50%,-50%)" }}>
        <Carimbo color={color} landF={4} frame={frame} fps={fps} fontSize={F(44)} rot={-3.5}
          extraScale={bat}>
          <div style={{
            color, fontWeight: 800, fontSize: F(32), letterSpacing: 7, opacity: 0.95,
            textShadow: "0 2px 8px rgba(0,0,0,0.9)",
          }}>{selo}</div>
          <div style={{ display: "flex", gap: 2 }}>
            {tiras.map((tira, j) => (
              <div key={j} style={{ width: DW, height: DH, overflow: "hidden", position: "relative" }}>
                <div style={{ transform: `translateY(${-idx * DH}px)` }}>
                  {tira.map((d, k) => (
                    <div key={k} style={{
                      height: DH, lineHeight: `${DH}px`, textAlign: "center",
                      fontWeight: 800, fontSize: F(116), color: "#fff",
                      textShadow: `0 0 4px #000, 0 4px 18px rgba(0,0,0,0.95), 0 0 30px ${color}66`,
                    }}>{d}</div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Carimbo>
      </div>

      <div style={{ position: "absolute", left: NUC_CX, top: NUC_CY }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[color, "#fff"]}
          spread={atLeft ? 130 : 230} count={14} />
      </div>
    </div>
  );

  const racha = mode === "racha";
  const HEAD_H = 100, ROW_H = 84, CARD_X = 20, CARD_W = 900;
  const CARD_TOP = racha ? 115 : 60;
  const CARD_H = HEAD_H + itens.length * ROW_H + 22;
  const CANVAS_H = racha ? 660 : CARD_TOP + CARD_H + 56;

  const nasceCard = spring({ frame: frame - 2, fps, config: { damping: 13, mass: 0.5, stiffness: 200 } });
  const carimboF = racha ? 9 : impactFrame;
  const morto = interpolate(frame - carimboF, [0, 10], [0, 1], clamp);

  const fenda = interpolate(frame - impactFrame, [-15, 0], [0, 1], { ...clamp, easing: OUT });
  const abre = racha
    ? interpolate(spring({ frame: frame - impactFrame, fps, config: { damping: 14, mass: 0.6, stiffness: 150 } }), [0, 1], [0, 1], clamp)
    : 0;

  const NP = 13;
  const pts = Array.from({ length: NP }, (_, i) => {
    const x = (i / (NP - 1)) * 100;
    const y = i === 0 || i === NP - 1 ? 50 : 50 + (noise(i * 3.7) - 0.5) * 26;
    return [x, y] as const;
  });
  const pctTop = `polygon(0% -20%, 100% -20%, ${[...pts].reverse().map((p) => `${p[0]}% ${p[1]}%`).join(", ")})`;
  const pctBot = `polygon(${pts.map((p) => `${p[0]}% ${p[1]}%`).join(", ")}, 100% 120%, 0% 120%)`;

  const tituloFs = fit(cardTitle.length, CARD_W - 60, PISO / S, 52, 0.63);

  const corpoCard = (
    <>
      <div style={{
        height: HEAD_H, display: "flex", alignItems: "center", padding: "0 30px",
        background: `${color}22`, borderBottom: `3px solid ${color}77`,
        color: "#fff", fontWeight: 800, fontSize: tituloFs, letterSpacing: 1.2,
        textShadow: "0 2px 10px rgba(0,0,0,0.9)", whiteSpace: "nowrap",
      }}>{cardTitle}</div>
      {itens.map((it, i) => {
        const e = interpolate(frame - (7 + i * 4), [0, 8], [0, 1], { ...clamp, easing: OUT });
        return (
          <div key={i} style={{
            height: ROW_H, display: "flex", alignItems: "center", gap: 20, padding: "0 30px",
            opacity: e * interpolate(morto, [0, 1], [1, 0.36], clamp),
            transform: `translateX(${interpolate(e, [0, 1], [-26, 0])}px)`,
          }}>
            <div style={{
              width: 52, height: 52, borderRadius: 4, flexShrink: 0,
              border: `2.6px ${morto > 0.5 ? "dashed" : "solid"} ${morto > 0.5 ? "#6C7480" : color}`,
              color: morto > 0.5 ? "#8B92A0" : color,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 800, fontSize: F(30),
            }}>{i + 1}</div>
            <div style={{
              color: morto > 0.5 ? "#9AA1AE" : "#EDEFF3", fontWeight: 600, fontSize: F(46),
              textShadow: "0 2px 9px rgba(0,0,0,0.9)", whiteSpace: "nowrap",
              textDecoration: morto > 0.6 ? "line-through" : "none",
              textDecorationColor: KIN.red, textDecorationThickness: 3,
            }}>{it}</div>
          </div>
        );
      })}
      <div style={{
        position: "absolute", left: CARD_W * 0.54,

        top: HEAD_H + Math.max(20, CARD_H * 0.30),
        transform: "translate(-50%,-50%)",
      }}>
        <Carimbo text={selo} color={KIN.red} landF={carimboF} frame={frame} fps={fps}
          fontSize={F(80)} rot={-12} />
      </div>
    </>
  );

  const caixaCard: React.CSSProperties = {
    position: "absolute", left: CARD_X, top: CARD_TOP, width: CARD_W, height: CARD_H,
    borderRadius: 12, overflow: "hidden",
    border: `3px solid ${morto > 0.5 ? "#4A5260" : `${color}88`}`,
    background: "linear-gradient(180deg, rgba(18,22,30,0.94), rgba(11,13,18,0.94))",
    boxShadow: "0 18px 50px rgba(0,0,0,0.75)",
  };

  const cardBloco = (
    <div style={{
      position: "relative", width: 940, height: CANVAS_H,
      transform: `scale(${interpolate(nasceCard, [0, 0.6, 1], [0.84, 1.03, 1], clamp)}) rotate(${interpolate(morto, [0, 1], [0, -1.5], clamp)}deg)`,
      transformOrigin: "center",
    }}>
      {!racha && <div style={caixaCard}>{corpoCard}</div>}

      {racha && (
        <>
          <div style={{
            ...caixaCard, clipPath: pctTop,
            transform: `translateY(${-abre * 168}px) rotate(${-abre * 2.4}deg)`,
            opacity: 1 - abre * 0.92,
          }}>{corpoCard}</div>
          <div style={{
            ...caixaCard, clipPath: pctBot,
            transform: `translateY(${abre * 205}px) rotate(${abre * 2.4}deg)`,
            opacity: 1 - abre * 0.92,
          }}>{corpoCard}</div>

          <svg width={CARD_W} height={CARD_H}
            style={{ position: "absolute", left: CARD_X, top: CARD_TOP, opacity: 1 - abre * 0.9 }}>
            {[
              { w: 26, o: 0.28, c: color },
              { w: 11, o: 0.96, c: "#06080C" },
              { w: 3.6, o: 0.95, c: "#FFFFFF" },
            ].map((l, i) => (
              <polyline key={i} pathLength={100}
                points={pts.map((p) => `${(p[0] / 100) * CARD_W},${(p[1] / 100) * CARD_H}`).join(" ")}
                fill="none" stroke={l.c} strokeWidth={l.w} strokeOpacity={l.o}
                strokeLinecap="round" strokeLinejoin="round"
                strokeDasharray={100} strokeDashoffset={100 * (1 - fenda)} />
            ))}
          </svg>

          {linhas.split("|").map((s) => s.trim()).filter(Boolean).slice(0, 3).map((l, i) => {
            const e = interpolate(frame - (impactFrame + 4 + i * 5), [0, 10], [0, 1], { ...clamp, easing: OUT });
            return (
              <div key={i} style={{
                position: "absolute", left: 34, top: 168 + i * 100, width: CARD_W - 40,
                display: "flex", alignItems: "center", gap: 22,
                opacity: e, transform: `translateY(${interpolate(e, [0, 1], [30, 0])}px)`,
              }}>
                <div style={{
                  width: 16, height: 16, borderRadius: 2, flexShrink: 0,
                  background: KIN.green, boxShadow: `0 0 18px ${KIN.green}`,
                  transform: "rotate(45deg)",
                }} />
                <div style={{
                  color: "#fff", fontWeight: 800,
                  fontSize: fit(l.length, CARD_W - 100, PISO / S, 54, 0.6),
                  letterSpacing: 1, whiteSpace: "nowrap",
                  textShadow: "0 0 3px #000, 0 3px 16px rgba(0,0,0,0.95)",
                }}>{l}</div>
              </div>
            );
          })}
        </>
      )}

      <div style={{ position: "absolute", left: CARD_W * 0.54, top: CARD_TOP + CARD_H * 0.62 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
          colors={[KIN.red, "#fff"]} spread={atLeft ? 120 : 190} count={12} />
      </div>
    </div>
  );

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg,
      fontFamily: SANS,
      justifyContent: atLeft ? "flex-start" : "center",
      alignItems: atLeft ? "flex-start" : "center",
      paddingTop: atLeft ? 96 : 0,
      paddingLeft: atLeft ? 60 : 0,
    }}>
      {!transparent && <Vignette color={color} />}
      {transparent && scrim && (
        <Scrim cx={atLeft ? 21 : 50} cy={atLeft ? 30 : 46} rx={atLeft ? 27 : 46} ry={atLeft ? 36 : 46} intensity={0.87} />
      )}
      <div style={{
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${S * (1 + pulse)})`,
        transformOrigin: atLeft ? "top left" : "center",
        opacity: op,
      }}>
        {mode === "anos" ? anosBloco : cardBloco}
      </div>
      <Flash opacity={flash} color={mode === "anos" ? color : KIN.red}
        at={atLeft ? "21% 30%" : "50% 44%"} />
    </AbsoluteFill>
  );
};

export const validadeDefaults: Props = {
  mode: "anos",
  cardTitle: "TOP 10 FERRAMENTAS 2026",
  anoA: "2026",
  anoB: "2030",
  nucleo: "PRINCÍPIO",
  fade: "GPT-5|Manus|Veo 3|Opus Clip|n8n",
  linhas: "EU TESTEI|POSSO ESTAR ERRADO|TESTE VOCÊ",
  selo: "VALIDADE",
  impactFrame: 62,
  durF: 105,
  color: KIN.gold,
  scrim: false,
  transparent: false,
  anchor: "center",
  scale: 1,
};

import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, countUp, fit, Flash, KIN, OUT, Ricochet, Scrim, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const cronometro48hSchema = z.object({
  durF: z.number(),
  impactFrame: z.number(),
  horas: z.number(),
  pct: z.number(),
  pergunta: z.string(),
  sufixo: z.string(),
  fase: z.enum(["trava", "paga"]),
  larguraBanda: z.number(),
  corFeito: z.string(),
  corVazio: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof cronometro48hSchema>;

export const MotionCronometro48h: React.FC<Props> = ({
  durF, impactFrame, horas, pct, pergunta, sufixo, fase, larguraBanda,
  corFeito, corVazio, padTop, padLeft, scrim, escala, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 1.9, pulse: 0 });

  const x0 = padLeft;
  const x1 = padLeft + larguraBanda;
  const yBanda = padTop;
  const L = larguraBanda;

  const alvo = fase === "paga" ? 1 : pct;

  const nasce = spring({ frame: frame - 1, fps, config: { damping: 15, mass: 0.5, stiffness: 250 } });
  const reguaW = interpolate(nasce, [0, 1], [0, L], clamp);

  const fill = interpolate(frame, [3, impactFrame], [0, alvo], clamp) * L;

  const clique = interpolate(frame - impactFrame, [0, 2], [1, 0], clamp);

  const val = Math.round(countUp(frame, 3, Math.max(6, impactFrame - 3), horas));
  const trava = spring({ frame: frame - impactFrame, fps, config: { damping: 10, mass: 0.5, stiffness: 220 } });
  const travaScale = interpolate(trava, [0, 0.5, 1], [1, 1.13, 1], clamp);

  const opRot = interpolate(frame - impactFrame, [2, 8], [0, 1], clamp);
  const subRot = interpolate(frame - impactFrame, [2, 12], [12, 0], { ...clamp, easing: OUT });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const op = interpolate(frame, [0, 4, Math.max(8, durF - SAIDA), durF], [0, 1, 1, 0], clamp);

  const TRACK_Y = yBanda + 108;
  const TH = 34;
  const corpoHoras = 76;
  const corpoRot = fit(pergunta.length, 700, 36, 60, 0.56);
  const halo = "0 0 3px #000, 0 0 10px rgba(0,0,0,0.95), 0 6px 20px rgba(0,0,0,0.95)";
  const marcas = 24;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {scrim > 0 && (
        <>
          <Scrim cx={((x0 + 125) / 1920) * 100} cy={((yBanda + 72) / 1080) * 100} rx={18} ry={15} intensity={scrim} />
          <Scrim cx={((x1 - 290) / 1920) * 100} cy={((yBanda + 72) / 1080) * 100} rx={24} ry={15} intensity={scrim} />
        </>
      )}

      <div
        style={{
          position: "absolute", inset: 0,
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${escala})`,
          transformOrigin: `${((x0 + x1) / 2 / 1920) * 100}% ${((yBanda + 75) / 1080) * 100}%`,
        }}
      >
        <div
          style={{
            position: "absolute", left: x0, top: yBanda,
            fontFamily: SANS, fontWeight: 800, fontSize: corpoHoras, lineHeight: 1,
            color: corFeito, textShadow: halo, letterSpacing: -1,
            transform: `scale(${travaScale})`, transformOrigin: "left center",
          }}
        >
          {val}
          <span style={{ fontSize: corpoHoras * 0.62, marginLeft: 8 }}>{sufixo}</span>
        </div>

        <div
          style={{
            position: "absolute", left: x1 - 700, top: yBanda + 16, width: 700,
            textAlign: "right", fontFamily: SANS, fontWeight: 800, fontSize: corpoRot,
            lineHeight: 1.05, color: "#fff", textShadow: halo,
            opacity: opRot, transform: `translateY(${subRot}px)`,
          }}
        >
          {pergunta}
        </div>

        <div style={{ position: "absolute", left: x0, top: TRACK_Y, width: reguaW, height: TH, overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, background: "rgba(7,9,14,0.82)" }} />
          <div style={{ position: "absolute", inset: 0, border: `2.5px solid ${corVazio}`, boxSizing: "border-box" }} />
          {Array.from({ length: marcas - 1 }, (_, i) => (
            <div
              key={i}
              style={{
                position: "absolute", left: ((i + 1) / marcas) * L, top: 0, width: 2.5, height: TH,
                background: corVazio, opacity: (i + 1) % 6 === 0 ? 0.85 : 0.4,
              }}
            />
          ))}
        </div>

        <div
          style={{
            position: "absolute", left: x0 + 2, top: TRACK_Y + 2, width: Math.max(0, fill - 4), height: TH - 4,
            background: corFeito, boxShadow: `0 0 20px ${corFeito}88`,
          }}
        />
        <div
          style={{
            position: "absolute", left: x0 + fill - 5, top: TRACK_Y - 6, width: 6, height: TH + 12,
            background: "#fff", opacity: clique, boxShadow: "0 0 22px #fff",
          }}
        />
      </div>

      <div style={{ position: "absolute", left: `${((x0 + pct * L) / 1920) * 100}%`, top: `${((TRACK_Y + TH / 2) / 1080) * 100}%` }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corFeito, "#fff"]} spread={62} count={7} />
      </div>
      <Flash opacity={flash * 0.4} color={corFeito} at={`${((x0 + pct * L) / 1920) * 100}% ${((TRACK_Y + TH / 2) / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

export const cronometro48hDefaults: Props = {
  durF: 51,
  impactFrame: 12,
  horas: 48,
  pct: 0.03,
  pergunta: "e os outros 97%?",
  sufixo: "h",
  fase: "trava",
  larguraBanda: 1280,
  corFeito: KIN.gold,
  corVazio: "#8A98A8",
  transparent: true,
  anchor: "top",
  padTop: 860,
  padLeft: 130,
  scrim: 0.9,
  escala: 1,
};

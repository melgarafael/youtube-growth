import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, Ricochet, SNAP, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const linhaNaoParaSchema = z.object({
  durF: z.number(),
  impactFrame: z.number(),
  corteFrame: z.number(),
  rotuloA: z.string(),
  vereditoA: z.string(),
  rotuloB: z.string(),
  vereditoB: z.string(),
  corFluxo: z.string(),
  corMorte: z.string(),
  corPosse: z.string(),
  transparent: z.boolean(),
});
type Props = z.infer<typeof linhaNaoParaSchema>;

const LINE_Y = 596;
const HX = 660;
const HY = 660;
const LID = 340;
const ESP = 30;
const PAN = 660;
const RACK_X = 2000;
const RACK_Y = 436;
const RACK_W = 300;
const RACK_H = 320;

export const MotionLinhaNaoPara: React.FC<Props> = ({
  durF, impactFrame, corteFrame, rotuloA, vereditoA, rotuloB, vereditoB,
  corFluxo, corMorte, corPosse, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 3.6, pulse: 0 });

  const ang = interpolate(frame, [0, corteFrame], [-62, -4], { ...clamp, easing: SNAP });
  const rad = (ang * Math.PI) / 180;
  const tipX = HX + LID * Math.cos(rad);
  const tipY = HY + LID * Math.sin(rad);
  const cortou = frame >= corteFrame;

  const angCorte = Math.asin((LINE_Y - HY) / LID);
  const CUT_X = HX + LID * Math.cos(angCorte);

  const pan = interpolate(
    spring({ frame: frame - corteFrame - 1, fps, config: { damping: 15, mass: 0.6, stiffness: 120 } }),
    [0, 1], [0, -PAN], clamp,
  );

  const vivaA = interpolate(frame, [0, 2], [0, 1], clamp);
  const vivaEsq = vivaA * interpolate(frame - corteFrame, [0, 4], [1, 0], clamp);
  const vivaDir = vivaA * (frame >= corteFrame ? 0 : 1);
  const vivaB = interpolate(frame - impactFrame, [0, 2], [0, 1], clamp);
  const religa = spring({ frame: frame - impactFrame, fps, config: { damping: 11, mass: 0.5, stiffness: 240 } });

  const VEL_A = 27;
  const VEL_B = 32;
  const pulsosA = Array.from({ length: 8 }, (_, i) => ((frame * VEL_A + i * 300) % 2600) - 300);
  const pulsosB = Array.from({ length: 8 }, (_, i) => (((frame - impactFrame) * VEL_B + i * 300) % 2600) - 300);

  const tq = Math.max(0, frame - corteFrame) / 9;

  const ligou = interpolate(frame - impactFrame, [0, 4], [0, 1], clamp);
  const led = (k: number) => 0.35 + 0.65 * (0.5 + 0.5 * Math.sin((frame - impactFrame) / 4.4 + k * 1.7));

  const troca = Math.round(durF * 0.46);
  const opA = frame < troca ? interpolate(frame, [2, 8], [0, 1], clamp) : 0;
  const opB = frame >= troca ? 1 : 0;
  const punchB = interpolate(
    spring({ frame: frame - troca, fps, config: { damping: 10, mass: 0.5, stiffness: 230 } }),
    [0, 0.45, 1], [1.12, 1.03, 1], clamp,
  );
  const subB = interpolate(frame - troca, [0, 8], [10, 0], { ...clamp, easing: OUT });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const op = interpolate(frame, [0, 3, Math.max(10, durF - SAIDA), durF], [0, 1, 1, 0], clamp);

  const frase = (r: string, v: string) => `${r} ${v}`;
  const corpo = fit(
    Math.max(frase(rotuloA, vereditoA).length, frase(rotuloB, vereditoB).length),
    1500, 40, 74, 0.58,
  );

  const Pulso: React.FC<{ x: number; y: number; cor: string; vel: number; opac: number }> = ({ x, y, cor, vel, opac }) => (
    <div
      style={{
        position: "absolute", left: x - vel * 0.8, top: y - 9, width: 18 + vel * 1.0, height: 18,
        borderRadius: 9, background: cor, opacity: opac,
        boxShadow: `0 0 22px ${cor}, 0 0 46px ${cor}88`,
        filter: `blur(${Math.min(3, vel * 0.06)}px)`,
      }}
    />
  );

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {!transparent && <Vignette color={corPosse} />}

      <div style={{ position: "absolute", inset: 0, transform: `translate(${pan + shakeX}px, ${shakeY}px)` }}>
        <div style={{ position: "absolute", left: -400, top: LINE_Y - 2, width: 3000, height: 4, background: "#243040" }} />

        <div
          style={{
            position: "absolute", left: -500, top: LINE_Y - 3, width: CUT_X + 500, height: 6,
            background: corFluxo, opacity: vivaEsq * 0.95, boxShadow: `0 0 26px ${corFluxo}`,
          }}
        />
        <div
          style={{
            position: "absolute", left: CUT_X, top: LINE_Y - 3, width: 2600 - CUT_X, height: 6,
            background: corFluxo, opacity: vivaDir * 0.95, boxShadow: `0 0 26px ${corFluxo}`,
          }}
        />
        <div
          style={{
            position: "absolute", left: RACK_X + RACK_W / 2 - interpolate(religa, [0, 1], [0, 1700], clamp),
            top: LINE_Y - 3, height: 6,
            width: interpolate(religa, [0, 1], [0, 3400], clamp),
            background: corPosse, opacity: vivaB * 0.95, boxShadow: `0 0 30px ${corPosse}`,
          }}
        />

        {frame < corteFrame + 4 &&
          pulsosA.map((x, i) => (
            <Pulso key={`a${i}`} x={x} y={LINE_Y} cor={corFluxo} vel={VEL_A} opac={x > CUT_X ? vivaDir : vivaEsq} />
          ))}
        {frame >= impactFrame &&
          pulsosB.map((x, i) => <Pulso key={`b${i}`} x={x} y={LINE_Y} cor={corPosse} vel={VEL_B} opac={vivaB} />)}

        {cortou && tq < 2.4 &&
          [0, 1, 2].map((k) => (
            <div
              key={k}
              style={{
                position: "absolute",
                left: CUT_X - 30 - k * 30,
                top: LINE_Y - 7 + Math.max(0, tq - k * 0.16) ** 2 * 520,
                width: 14, height: 14, borderRadius: 7, background: corMorte,
                opacity: interpolate(tq - k * 0.16, [0, 0.25, 1.5], [1, 1, 0], clamp),
                boxShadow: `0 0 18px ${corMorte}`,
              }}
            />
          ))}

        <div style={{ position: "absolute", inset: 0 }}>
          <div style={{ position: "absolute", left: HX, top: HY - ESP / 2, width: LID + 14, height: ESP, background: "#141A22", border: `4px solid ${KIN.ink}` }}>
            <div style={{ position: "absolute", left: 18, right: 18, top: 7, height: 4, background: KIN.ink, opacity: 0.5 }} />
          </div>
          <div
            style={{
              position: "absolute", left: HX, top: HY - ESP / 2, width: LID, height: ESP,
              transformOrigin: "0% 50%", transform: `rotate(${ang}deg)`,
              background: "#10161D", border: `4px solid ${KIN.ink}`,
              boxShadow: cortou ? "none" : `0 0 30px ${corFluxo}66`,
              filter: `blur(${Math.min(3.5, Math.abs(ang - interpolate(frame - 1, [0, corteFrame], [-62, -4], { ...clamp, easing: SNAP })) * 0.16)}px)`,
            }}
          >
            <div
              style={{
                position: "absolute", left: 12, top: 4, right: 12, bottom: 4,
                background: corFluxo, opacity: cortou ? 0 : interpolate(frame, [0, corteFrame - 1], [0.62, 0.12], clamp),
              }}
            />
          </div>
          {Math.abs(frame - corteFrame) <= 2 && (
            <div
              style={{
                position: "absolute", left: tipX - 22, top: tipY - 22, width: 44, height: 44,
                borderRadius: 22, background: corMorte, opacity: 0.85, boxShadow: `0 0 50px ${corMorte}`,
              }}
            />
          )}
        </div>

        <div style={{ position: "absolute", left: RACK_X, top: RACK_Y, width: RACK_W, height: RACK_H }}>
          <div style={{ position: "absolute", inset: 0, border: `4px solid ${ligou > 0.2 ? corPosse : KIN.grid}`, background: `${corPosse}0D` }} />
          {[0, 1, 2, 3].map((k) => (
            <div key={k} style={{ position: "absolute", left: 16, right: 16, top: 22 + k * 68, height: 46, border: `2.5px solid ${ligou > 0.2 ? corPosse : KIN.grid}`, opacity: 0.85 }}>
              <div
                style={{
                  position: "absolute", right: 16, top: 20, width: 14, height: 14, borderRadius: 7,
                  background: corPosse, opacity: ligou * led(k), boxShadow: `0 0 14px ${corPosse}`,
                }}
              />
              <div style={{ position: "absolute", left: 16, top: 23, width: 110, height: 6, background: corPosse, opacity: ligou * 0.35 }} />
            </div>
          ))}
        </div>
      </div>

      <div style={{ position: "absolute", left: 0, right: 0, top: 128, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: corpo, lineHeight: 1.04 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, opacity: opA, textShadow: "0 8px 30px rgba(0,0,0,0.9)" }}>
          <span style={{ color: "#EAEAF2" }}>{rotuloA} </span>
          <span style={{ color: corMorte }}>{vereditoA}</span>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, opacity: opB, transform: `translateY(${subB}px) scale(${punchB})`, textShadow: "0 8px 30px rgba(0,0,0,0.9)" }}>
          <span style={{ color: "#EAEAF2" }}>{rotuloB} </span>
          <span style={{ color: corPosse }}>{vereditoB}</span>
        </div>
      </div>

      <div style={{ position: "absolute", left: `${((RACK_X + RACK_W / 2 - PAN) / 1920) * 100}%`, top: `${(LINE_Y / 1080) * 100}%` }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corPosse, "#fff"]} spread={190} count={13} />
      </div>
      <Flash opacity={flash} color={corPosse} at="58% 55%" />
    </AbsoluteFill>
  );
};

export const linhaNaoParaDefaults: Props = {
  durF: 60,
  impactFrame: 12,
  corteFrame: 6,
  rotuloA: "fechou o notebook:",
  vereditoA: "parou",
  rotuloB: "na sua VPS:",
  vereditoB: "não para",
  corFluxo: KIN.cyan,
  corMorte: KIN.red,
  corPosse: KIN.green,
  transparent: false,
};

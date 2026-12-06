import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, PISO, Ricochet, Scrim, SNAP, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const promessaPagaSchema = z.object({

  promessa: z.string(),

  promessaTxt: z.string(),

  entrega: z.string(),

  entregaTxt: z.string(),

  selo: z.string(),

  impactFrame: z.number(),
  durF: z.number(),
  color: z.string(),
  scrim: z.boolean(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "left"]),
  scale: z.number(),
});
type Props = z.infer<typeof promessaPagaSchema>;

const CANVAS_W = 820;
const FICHA_H = 150;
const TOP_A = 60;
const TOP_B = TOP_A + FICHA_H + 6;

export const MotionPromessaPaga: React.FC<Props> = ({
  promessa, promessaTxt, entrega, entregaTxt, selo,
  impactFrame, durF, color, scrim, transparent, anchor, scale,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atLeft = anchor === "left";
  const S = scale * (atLeft ? 0.58 : 1);

  const F = (b: number) => Math.max(b, PISO / S);

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atLeft ? 2 : 3.6, pulse: 0.08,
  });
  const op = interpolate(frame, [1, 9, durF - 10, durF - 2], [0, 1, 1, 0], clamp);

  const entraA = interpolate(
    spring({ frame: frame - 2, fps, config: { damping: 15, mass: 0.6, stiffness: 170 } }),
    [0, 1], [0, 1], clamp,
  );
  const entraB = interpolate(
    spring({ frame: frame - 8, fps, config: { damping: 15, mass: 0.6, stiffness: 170 } }),
    [0, 1], [0, 1], clamp,
  );
  const xA = interpolate(entraA, [0, 1], [-980, 0]);
  const xB = interpolate(entraB, [0, 1], [980, 0]);

  const travaF = impactFrame - 10;
  const trava = interpolate(frame - travaF, [0, 9], [0, 1], { ...clamp, easing: SNAP });
  const gapA = interpolate(trava, [0, 1], [-118, 0]);
  const gapB = interpolate(trava, [0, 1], [118, 0]);

  const costura = interpolate(frame - travaF, [4, 13], [0, 1], { ...clamp, easing: OUT });

  const cai = interpolate(frame - impactFrame, [-11, 0], [0, 1], { ...clamp, easing: SUCK });
  const bump = interpolate(
    spring({ frame: frame - impactFrame, fps, config: { damping: 8, mass: 0.5, stiffness: 290 } }),
    [0, 0.38, 1], [0, -0.1, 0], clamp,
  );
  const seloFs = F(70);

  const ficha = (
    kicker: string, valor: string, cor: string, dx: number, dy: number, top: number, alpha: number,
  ) => (
    <div style={{
      position: "absolute", left: 0, top, width: CANVAS_W, height: FICHA_H,
      transform: `translate(${dx}px, ${dy}px)`,
      opacity: alpha,
      borderRadius: 10,
      border: `3px solid ${cor}77`,
      borderLeft: `9px solid ${cor}`,
      background: "linear-gradient(180deg, rgba(18,22,30,0.95), rgba(11,13,18,0.95))",
      boxShadow: "0 16px 44px rgba(0,0,0,0.8)",
      display: "flex", flexDirection: "column", justifyContent: "center",
      gap: 8, padding: "0 26px",
    }}>
      <div style={{
        color: "#9AA2B0", fontWeight: 600, fontSize: F(30), letterSpacing: 4,
        whiteSpace: "nowrap", textShadow: "0 2px 8px rgba(0,0,0,0.9)",
      }}>{kicker}</div>
      <div style={{
        color: cor, fontWeight: 800,
        fontSize: fit(valor.length, CANVAS_W - 70, PISO / S, 78, 0.58),
        letterSpacing: 0.5, whiteSpace: "nowrap",
        textShadow: `0 0 3px #000, 0 3px 16px rgba(0,0,0,0.95), 0 0 26px ${cor}55`,
      }}>{valor}</div>
    </div>
  );

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg,
      fontFamily: SANS,
      justifyContent: atLeft ? "flex-start" : "center",
      alignItems: atLeft ? "flex-start" : "center",
      paddingTop: atLeft ? 620 : 0,
      paddingLeft: atLeft ? 60 : 0,
    }}>
      {!transparent && <Vignette color={color} />}
      {transparent && scrim && (
        <Scrim cx={atLeft ? 15.5 : 50} cy={atLeft ? 69 : 48} rx={atLeft ? 16 : 42} ry={atLeft ? 19 : 44} intensity={0.9} />
      )}

      <div style={{
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${S * (1 + pulse)})`,
        transformOrigin: atLeft ? "top left" : "center",
        opacity: op,
      }}>
        <div style={{ position: "relative", width: CANVAS_W, height: 420 }}>
          {ficha(promessa, promessaTxt, color, xA, gapA, TOP_A, entraA)}
          {ficha(entrega, entregaTxt, KIN.green, xB, gapB, TOP_B, entraB)}

          <div style={{
            position: "absolute", left: 16, top: TOP_A + FICHA_H,
            width: interpolate(costura, [0, 1], [0, CANVAS_W - 32]), height: 6,
            background: `linear-gradient(90deg, ${color}, ${KIN.green})`,
            boxShadow: `0 0 22px ${KIN.green}AA`, borderRadius: 3, opacity: costura,
          }} />

          <div style={{
            position: "absolute", left: CANVAS_W * 0.5, top: 8,
            transform: `translate(-50%,-50%) translate(${interpolate(cai, [0, 1], [250, 0])}px, ${interpolate(cai, [0, 1], [-290, 0])}px) rotate(${interpolate(cai, [0, 1], [-32, -11])}deg) scale(${interpolate(cai, [0, 1], [2.0, 1]) + bump})`,
            opacity: interpolate(frame - impactFrame, [-11, -7], [0, 1], clamp) * 0.95,
            border: `${Math.max(8, seloFs * 0.11)}px solid ${KIN.green}`,
            color: KIN.green, fontWeight: 800, fontSize: seloFs,
            letterSpacing: seloFs * 0.08, lineHeight: 1,
            background: "rgba(6,9,14,0.5)",
            padding: `${seloFs * 0.15}px ${seloFs * 0.32}px`, borderRadius: 7,
            whiteSpace: "nowrap",

            maskImage: "repeating-linear-gradient(112deg, #000 0 9px, rgba(0,0,0,0.45) 9px 12px)",
            textShadow: "0 0 3px rgba(0,0,0,0.95)",
            boxShadow: `0 0 30px ${KIN.green}55`,
          }}>{selo}</div>

          <div style={{ position: "absolute", left: CANVAS_W * 0.88, top: TOP_A + FICHA_H + 4 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
              colors={[KIN.green, "#fff"]} spread={atLeft ? 130 : 200} count={12} />
          </div>
        </div>
      </div>

      <Flash opacity={flash} color={KIN.green} at={atLeft ? "15% 69%" : "50% 46%"} />
    </AbsoluteFill>
  );
};

export const promessaPagaDefaults: Props = {
  promessa: "PROMETIDO · 00:43",
  promessaTxt: "menos de R$ 30/mês",
  entrega: "ENTREGUE · 34:33",
  entregaTxt: "R$ 29,90/mês",
  selo: "PAGO",
  impactFrame: 52,
  durF: 105,
  color: KIN.gold,
  scrim: true,
  transparent: true,
  anchor: "left",
  scale: 1,
};

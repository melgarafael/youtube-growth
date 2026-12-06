import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, PISO, Ricochet, Scrim, SUCK, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const linhaDemoSchema = z.object({
  durF: z.number(),
  impactFrame: z.number(),
  estagio: z.enum(["plantar", "acende-1", "placar"]),
  eyebrow: z.string(),
  label: z.string(),
  total: z.number(),
  aceso: z.number(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof linhaDemoSchema>;

export const MotionLinhaDaDemo: React.FC<Props> = ({
  durF, impactFrame, estagio, eyebrow, label, total, aceso,
  transparent, anchor, padTop, padLeft, scrim, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: transparent ? 1.6 : 3.2, pulse: 0,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(8, durF - SAIDA);
  const op = interpolate(frame, [0, 5, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const W = Math.min(880, 1920 - padLeft - 60);
  const SVGH = 210;
  const baseY = 132;
  const plantar = estagio === "plantar";

  const desenho = plantar
    ? interpolate(frame, [0, 11], [0, 1], { ...clamp, easing: OUT })
    : 1;

  const xs = Array.from({ length: total }, (_, i) =>
    46 + ((i + 0.5) / total) * (W - 92),
  );

  const landF = xs.map((_, i) => (plantar ? impactFrame + 8 + i * 3 : -40));

  const dents = landF.map((lf) => {
    const t = frame - lf;
    if (t < 0) return 0;
    return 8 + 26 * Math.exp(-t / 5.5) * Math.cos(t * 0.46);
  });

  const pts: string[] = [];
  for (let x = 0; x <= W; x += 6) {
    let y = baseY;
    xs.forEach((cx, i) => {
      y += dents[i] * Math.exp(-((x - cx) ** 2) / (2 * 34 * 34));
    });
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  const d = `M ${pts.join(" L ")}`;

  const acesoDe = (i: number) => {
    if (estagio === "acende-1") return i === aceso - 1
      ? interpolate(frame - impactFrame, [0, 5], [0, 1], clamp) : 0;
    if (estagio === "placar") return interpolate(frame - impactFrame - i * 3, [0, 5], [0, 1], clamp);
    return 0;
  };

  const contados = plantar
    ? landF.filter((lf) => frame >= lf).length
    : estagio === "placar"
      ? Math.min(total, Math.max(0, Math.floor((frame - impactFrame) / 3) + 1))
      : aceso;
  const ultimo = plantar ? landF[total - 1] : impactFrame;
  const settle = spring({ frame: frame - ultimo, fps, config: { damping: 8, mass: 0.5, stiffness: 200 } });
  const numScale = interpolate(settle, [0, 0.5, 1], [1, 1.16, 1], clamp);

  const labelSize = fit(Math.max(...label.split("\n").map((l) => l.length)), W - 190, PISO, 50, 0.6);
  const eyebrowSize = 30;

  const boxW = W;
  const boxH = 96 + 118 + SVGH;
  const cx = ((padLeft + boxW / 2) / 1920) * 100;
  const cy = ((padTop + (boxH * escala) / 2) / 1080) * 100;

  const eyeW = eyebrow.length * (eyebrowSize * 0.62 + 4) + 80;
  const eyeCx = ((padLeft + (eyeW * escala) / 2) / 1920) * 100;
  const eyeCy = ((padTop + 18 * escala) / 1080) * 100;
  const eyeRx = (((eyeW * escala) / 2) / 0.38 / 1920) * 100;
  const eyeRy = ((46 * escala) / 0.38 / 1080) * 100;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {scrim > 0 ? (
        <Scrim cx={cx} cy={cy} rx={((boxW * escala) / 1920) * 100 * 0.8}
          ry={((boxH * escala) / 1080) * 100 * 0.8} intensity={scrim * op} />
      ) : null}
      {scrim > 0 && eyebrow ? (
        <Scrim cx={eyeCx} cy={eyeCy} rx={eyeRx} ry={eyeRy} intensity={scrim * op} />
      ) : null}

      <div style={{
        position: "absolute", left: padLeft, top: atTop ? padTop : undefined,
        width: boxW, opacity: op,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${escala})`,
        transformOrigin: "top left", fontFamily: SANS,
      }}>
        <div style={{
          fontWeight: 800, fontSize: eyebrowSize, letterSpacing: 4, color: KIN.ink,

          textShadow: "0 0 3px #000, 0 0 7px #000, 0 0 14px #000, 0 0 26px rgba(0,0,0,0.95)",
          opacity: interpolate(frame, [2, 9], [0, 1], clamp),
          transform: `translateY(${interpolate(frame, [2, 12], [10, 0], { ...clamp, easing: OUT })}px)`,
        }}>{eyebrow}</div>

        <div style={{
          display: "flex", alignItems: "center", gap: 26, marginTop: 10,
          opacity: interpolate(frame, [landF[0] - 5, landF[0] + 1], [0, 1], clamp),
        }}>
          <div style={{
            fontWeight: 800, fontSize: 112, lineHeight: 0.94, color: KIN.red,
            letterSpacing: -4, transform: `scale(${numScale})`, transformOrigin: "left center",
            textShadow: "0 0 4px #000, 0 0 16px rgba(0,0,0,0.95), 0 0 34px rgba(228,87,76,0.55)",
          }}>{contados}</div>
          <div style={{
            fontWeight: 800, fontSize: labelSize, lineHeight: 1.06, color: "#fff",
            whiteSpace: "pre-line",
            textShadow: "0 0 3px #000, 0 0 6px #000, 0 0 16px rgba(0,0,0,0.95)",
          }}>{label}</div>
        </div>

        <svg width={boxW} height={SVGH} viewBox={`0 0 ${boxW} ${SVGH}`} style={{ display: "block", marginTop: 12, overflow: "visible" }}>
          <defs>
            <clipPath id="ldd-clip">
              <rect x={-10} y={-40} width={10 + boxW * desenho} height={SVGH + 80} />
            </clipPath>
          </defs>

          <g clipPath="url(#ldd-clip)">
            <path d={d} fill="none" stroke="#000" strokeWidth={16} strokeOpacity={0.55} strokeLinecap="round" />
            <path d={d} fill="none" stroke={KIN.green} strokeWidth={13} strokeOpacity={0.16} strokeLinecap="round" />
            <path d={d} fill="none" stroke={KIN.green} strokeWidth={4.2} strokeLinecap="round" />
          </g>

          {desenho < 1 ? (
            <circle cx={boxW * desenho} cy={baseY} r={7} fill={KIN.green}
              opacity={0.9} />
          ) : (
            <path d={`M ${boxW - 26} ${baseY - 11} L ${boxW + 4} ${baseY} L ${boxW - 26} ${baseY + 11}`}
              fill="none" stroke={KIN.green} strokeWidth={4} strokeLinecap="round"
              opacity={0.55 + 0.35 * Math.sin(frame * 0.22)} />
          )}

          {xs.map((cx0, i) => {
            const t = frame - landF[i];
            if (t < -10) return null;
            const queda = interpolate(t, [-10, 0], [-300, 0], { ...clamp, easing: SUCK });
            const tip = baseY + dents[i] + queda;
            const on = acesoDe(i);
            const cor = on > 0.02 ? KIN.gold : KIN.red;
            const alto = tip - 82;
            return (
              <g key={i} opacity={interpolate(t, [-10, -6], [0, 1], clamp)}>
                <path
                  d={`M ${cx0 - 10} ${alto} L ${cx0 + 10} ${alto} L ${cx0 + 10} ${tip - 20} L ${cx0} ${tip} L ${cx0 - 10} ${tip - 20} Z`}
                  fill={`rgba(0,0,0,0.62)`} stroke={cor} strokeWidth={3 + on * 1.6}
                  strokeLinejoin="round"
                />
                <path
                  d={`M ${cx0 - 10} ${alto} L ${cx0 + 10} ${alto} L ${cx0 + 10} ${tip - 20} L ${cx0} ${tip} L ${cx0 - 10} ${tip - 20} Z`}
                  fill="none" stroke={cor} strokeWidth={11} strokeOpacity={0.10 + on * 0.28}
                  strokeLinejoin="round"
                />
                <text x={cx0} y={alto - 16} textAnchor="middle" fontFamily={SANS} fontWeight={800}
                  fontSize={30} fill={cor} stroke="#000" strokeWidth={5} paintOrder="stroke"
                  opacity={interpolate(t, [0, 6], [0, 1], clamp)}>
                  {String(i + 1).padStart(2, "0")}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div style={{ position: "absolute", left: padLeft + W * 0.14, top: padTop + 260 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame + 8} colors={[KIN.red, KIN.green]}
          spread={110} count={9} />
      </div>
      <Flash opacity={flash * 0.7} color={KIN.red}
        at={`${((padLeft + W * 0.2) / 1920) * 100}% ${((padTop + 240) / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

export const linhaDemoDefaults: Props = {
  durF: 66,
  impactFrame: 12,
  estagio: "plantar",
  eyebrow: "1 CONVERSA",
  label: "ARMADILHAS\nPLANTADAS",
  total: 5,
  aceso: 1,
  transparent: true,
  anchor: "top",
  padTop: 70,
  padLeft: 1000,
  scrim: 0.85,
  escala: 1,
};

import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, Ricochet, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const aluguelArrebentaSchema = z.object({
  durF: z.number(),
  impactFrame: z.number(),
  nomes: z.array(z.string()),
  rotuloFinal: z.string(),
  valorFinal: z.string(),
  corAluguel: z.string(),
  corPosse: z.string(),
  transparent: z.boolean(),
});
type Props = z.infer<typeof aluguelArrebentaSchema>;

const PW = 450;
const PH = 230;
const PY = 132;
const PXS = [210, 735, 1260];

const Rolo: React.FC<{ pos: number; vel: number; size: number; color: string }> = ({ pos, vel, size, color }) => {
  const h = size * 1.12;
  const d = Math.floor(((pos % 10) + 10) % 10);
  const frac = ((pos % 1) + 1) % 1;
  return (
    <span
      style={{
        display: "inline-block", width: size * 0.62, height: h, overflow: "hidden",
        position: "relative", verticalAlign: "top",
        filter: `blur(${Math.min(6, Math.abs(vel) * 1.9)}px)`,
      }}
    >
      <span
        style={{
          position: "absolute", left: 0, top: -frac * h, width: "100%",
          fontSize: size, lineHeight: `${h}px`, fontWeight: 800, color,
          textAlign: "center", display: "block",
        }}
      >
        {(d + 1) % 10}
        <br />
        {d}
      </span>
    </span>
  );
};

export const MotionAluguelArrebenta: React.FC<Props> = ({
  durF, impactFrame, nomes, rotuloFinal, valorFinal, corAluguel, corPosse, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 3.4, pulse: 0 });

  const rompeu = frame >= impactFrame;

  const nasce = (i: number) =>
    spring({ frame: frame - i * 2, fps, config: { damping: 14, mass: 0.5, stiffness: 240 } });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const op = interpolate(frame, [0, 4, Math.max(10, durF - SAIDA), durF], [0, 1, 1, 0], clamp);

  const sobe = spring({
    frame: frame - impactFrame - 2, fps,
    config: { damping: 13, mass: 0.7, stiffness: 130 },
  });
  const blocoY = interpolate(sobe, [0, 1], [560, 0], clamp);
  const blocoOp = interpolate(sobe, [0, 0.22], [0, 1], clamp);

  const zeroPop = spring({
    frame: frame - impactFrame - 12, fps,
    config: { damping: 10, mass: 0.5, stiffness: 190 },
  });
  const zeroScale = interpolate(zeroPop, [0, 0.5, 1], [0.7, 1.12, 1], clamp);
  const zeroOp = interpolate(zeroPop, [0, 0.3], [0, 1], clamp);

  const BW = 1120;
  const BH = 300;
  const BX = (1920 - BW) / 2;
  const BY = 540;

  const corpoNome = fit(Math.max(...nomes.map((n) => n.length)), PW - 60, 34, 58, 0.6);
  const corpoValor = fit(valorFinal.length, 780, 44, 196, 0.62);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {!transparent && <Vignette color={corAluguel} />}

      <div style={{ position: "absolute", inset: 0, transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        {nomes.slice(0, 3).map((nome, i) => {
          const x = PXS[i] ?? 222;
          const t0 = impactFrame + i * 2;
          const solta = frame >= t0;
          const tq = Math.max(0, frame - t0) / 9;
          const queda = solta ? tq * tq * 620 : 0;
          const deriva = solta ? [-1, 0.15, 1][i] * tq * tq * 190 : 0;
          const vQueda = solta ? Math.max(0, (frame - t0)) * 2.4 : 0;

          const balanco = Math.sin((frame + i * 9) / 13) * 1.9;
          const giro = solta ? balanco + tq * tq * [-26, 9, 24][i] : balanco;

          const opPlaca = solta ? interpolate(frame - t0, [0, 11], [1, 0], clamp) : 1;
          const n = nasce(i);

          const vel = solta ? -4.6 : 1.7 + i * 0.3;
          const base = Math.min(frame, t0) * (1.7 + i * 0.3);
          const pos = solta ? base + (frame - t0) * vel : base;

          return (
            <div
              key={i}
              style={{
                position: "absolute", left: x, top: PY + queda,
                width: PW, height: PH,
                transform: `translateX(${deriva}px) rotate(${giro}deg) scale(${interpolate(n, [0, 1], [0.86, 1], clamp)})`,
                transformOrigin: "50% -110px",
                opacity: opPlaca * interpolate(n, [0, 0.4], [0, 1], clamp),
                filter: `blur(${Math.min(9, vQueda * 0.6)}px)`,
              }}
            >
              <div
                style={{
                  position: "absolute", left: PW / 2 - 2, top: -(PY + queda), width: 4,
                  height: solta ? 0 : PY + queda, background: corAluguel, opacity: 0.85,
                }}
              />
              <div
                style={{
                  position: "absolute", inset: 0,
                  border: `4px solid ${corAluguel}`,
                  background: `${corAluguel}12`,
                  display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "center", gap: 14,
                }}
              >
                <div
                  style={{
                    fontFamily: SANS, fontWeight: 800, fontSize: corpoNome, color: "#fff",
                    letterSpacing: -0.5, textShadow: "0 4px 18px rgba(0,0,0,0.8)",
                  }}
                >
                  {nome}
                </div>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 2, fontFamily: SANS }}>
                  <span style={{ fontSize: 34, fontWeight: 800, color: corAluguel, lineHeight: "38px", marginRight: 6 }}>R$</span>
                  {[0, 1, 2, 3].map((k) => (
                    <Rolo key={k} pos={pos * (1 + k * 0.85)} vel={vel * (1 + k * 0.85)} size={34} color={corAluguel} />
                  ))}
                  <span style={{ fontSize: 30, fontWeight: 700, color: `${corAluguel}CC`, lineHeight: "40px", marginLeft: 8 }}>/mês</span>
                </div>
              </div>
            </div>
          );
        })}

        {rompeu && (
          <div
            style={{
              position: "absolute", left: PXS[1] + PW / 2 - 2, top: 0, width: 4,
              height: interpolate(frame - impactFrame, [0, 8], [PY, 96], { ...clamp, easing: OUT }),
              background: corAluguel,
              opacity: interpolate(frame - impactFrame, [0, 26], [0.9, 0.5], clamp),
              transformOrigin: "50% 0%",
              transform: `rotate(${Math.sin((frame - impactFrame) / 4.2) * 13 * Math.exp(-(frame - impactFrame) / 26)}deg)`,
            }}
          />
        )}

        <div
          style={{
            position: "absolute", left: BX, top: BY, width: BW, height: BH,
            transform: `translateY(${blocoY}px)`, opacity: blocoOp,
          }}
        >
          <div
            style={{
              position: "absolute", inset: 0, border: `5px solid ${corPosse}`,
              background: `${corPosse}0F`,
            }}
          />
          <div
            style={{
              position: "absolute", left: 36, top: 26, height: 5, background: corPosse,
              width: interpolate(sobe, [0.4, 1], [0, BW - 72], clamp),
              boxShadow: `0 0 18px ${corPosse}`,
            }}
          />
          <div
            style={{
              position: "absolute", inset: 0, display: "flex", flexDirection: "column",

              alignItems: "center", justifyContent: "center", gap: 2, paddingTop: 46,
              fontFamily: SANS,
            }}
          >
            <div style={{ fontSize: 44, fontWeight: 800, letterSpacing: 3, color: `${corPosse}DD`, textTransform: "uppercase", opacity: zeroOp }}>
              {rotuloFinal}
            </div>
            <div
              style={{
                fontSize: corpoValor, fontWeight: 800, lineHeight: 1, color: corPosse,
                letterSpacing: -5, transform: `scale(${zeroScale})`, opacity: zeroOp,
                textShadow: `0 10px 40px rgba(0,0,0,0.6), 0 0 46px ${corPosse}55`,
              }}
            >
              {valorFinal}
            </div>
          </div>
        </div>
      </div>

      <div style={{ position: "absolute", left: "50%", top: "24%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corPosse, corAluguel]} spread={210} count={14} />
      </div>
      <Flash opacity={flash} color={corPosse} at="50% 26%" />
    </AbsoluteFill>
  );
};

export const aluguelArrebentaDefaults: Props = {
  durF: 66,
  impactFrame: 12,
  nomes: ["Kommo", "Octadesk", "Intercom"],
  rotuloFinal: "mensalidade",
  valorFinal: "R$ 0",
  corAluguel: KIN.red,
  corPosse: KIN.gold,
  transparent: false,
};

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SUCK, useImpact } from "./fx";
import { CARD, Chassi, GEO, ScrimCard, chassiEmCentro, useTrilho } from "./chassiEnxame";

export const sistemaAceleraSchema = z.object({

  fase: z.enum(["nasce", "sobrecarga"]).default("nasce"),
  durF: z.number().default(60),

  impactFrame: z.number().default(12),

  fBaiaMeio: z.number().default(23),
  fBaiaDir: z.number().default(41),
  fSobe: z.number().default(50),

  cxFim: z.number().default(960),
  cyFim: z.number().default(506),
  escFim: z.number().default(1.62),
  scrim: z.number().default(0.93),

  fadeSaidaF: z.number().default(5),
  transparent: z.boolean().default(false),
});
type Props = z.infer<typeof sistemaAceleraSchema>;

const CANTOS: [number, number][] = [[0, 0], [GEO.w, 0], [0, GEO.h], [GEO.w, GEO.h]];

export const MotionSistemaAcelera: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cheia = p.fase === "sobrecarga";

  const fade = cheia
    ? 1
    : interpolate(frame, [0, 5, p.durF - p.fadeSaidaF, p.durF - 1], [0, 1, 1, 0], clamp);

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: cheia ? 4.2 : 1.8,
    pulse: cheia ? 0.09 : 0.05,
  });

  const n = cheia
    ? frame < 4 ? 2 : frame < 8 ? 6 : 14
    : frame < p.fBaiaMeio ? 1 : 2;

  const vel = cheia
    ? (f: number) => interpolate(f, [0, p.impactFrame, p.impactFrame + 8], [0.011, 0.031, 0.026], clamp)
    : (f: number) => interpolate(f, [0, p.fSobe, p.durF], [0.0055, 0.0075, 0.014], clamp);

  const { pulsos } = useTrilho({ n, vel, fase0: cheia ? 0.62 : 0.18 });

  const t = cheia ? interpolate(frame, [0, p.impactFrame], [0, 1], { ...clamp, easing: SUCK }) : 0;
  const esc = interpolate(t, [0, 1], [CARD.escala, p.escFim]);
  const cx = interpolate(t, [0, 1], [CARD.cx, p.cxFim]);
  const cy = interpolate(t, [0, 1], [CARD.cy, p.cyFim]);
  const pos = chassiEmCentro(cx, cy, esc * (1 + pulse));
  const escP = esc * (1 + pulse);

  const aceso = cheia
    ? interpolate(frame, [0, p.impactFrame], [0.55, 1], clamp)
    : interpolate(frame, [0, p.impactFrame, p.fBaiaDir], [0.3, 0.42, 0.62], clamp);

  const baias = cheia
    ? 3
    : interpolate(
        frame,
        [p.impactFrame - 6, p.impactFrame, p.fBaiaMeio - 6, p.fBaiaMeio, p.fBaiaDir - 6, p.fBaiaDir],
        [0, 1, 1, 2, 2, 3],
        clamp,
      );

  const saida = cheia
    ? 1
    : interpolate(frame, [p.fBaiaDir - 7, p.fBaiaDir], [0, 1], { ...clamp, easing: OUT });

  const vaza = cheia
    ? interpolate(frame - p.impactFrame, [-4, 0, 12, 24], [0, 1, 0.5, 0], clamp)
    : 0;

  const halo = "drop-shadow(0 0 11px rgba(0,0,0,0.92)) drop-shadow(0 0 3px rgba(0,0,0,0.95))";

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {cheia ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(56% 52% at ${(cx / 19.2).toFixed(1)}% ${(cy / 10.8).toFixed(1)}%, ${KIN.gold}1F, transparent 72%)`,
          }}
        />
      ) : null}

      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          <defs>
            <filter id="feixe-blur" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation={16} />
            </filter>
          </defs>
          {p.transparent ? <ScrimCard op={p.scrim * fade} id="acel" /> : null}

          <g style={{ filter: p.transparent ? halo : undefined }} opacity={fade}>
            {vaza > 0.01
              ? <g filter="url(#feixe-blur)">{CANTOS.map(([lx, ly], i) => {
                  const ox = pos.x + lx * escP;
                  const oy = pos.y + ly * escP;
                  const ang = Math.atan2(oy - cy, ox - cx);
                  const comp = 240 + 620 * vaza;
                  const larg = 22 + 46 * vaza;
                  const px = ox + Math.cos(ang) * comp;
                  const py = oy + Math.sin(ang) * comp;
                  const nx = -Math.sin(ang);
                  const ny = Math.cos(ang);
                  const cor = i % 2 ? KIN.gold : KIN.cyan;
                  const d =
                    `M ${ox + nx * larg} ${oy + ny * larg} L ${px + nx * 2} ${py + ny * 2} ` +
                    `L ${px - nx * 2} ${py - ny * 2} L ${ox - nx * larg} ${oy - ny * larg} Z`;

                  return (
                    <g key={i}>
                      <defs>
                        <linearGradient id={`feixe-${i}`} gradientUnits="userSpaceOnUse"
                          x1={ox} y1={oy} x2={px} y2={py}>
                          <stop offset="0%" stopColor={cor} stopOpacity={0.62 * vaza} />
                          <stop offset="34%" stopColor={cor} stopOpacity={0.26 * vaza} />
                          <stop offset="100%" stopColor={cor} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <path d={d} fill={`url(#feixe-${i})`} />
                      <circle cx={ox} cy={oy} r={(16 + 26 * vaza)} fill={cor}
                        fillOpacity={0.3 * vaza} />
                    </g>
                  );
                })}</g>
              : null}

            <Chassi
              posicao={pos}
              escala={escP}
              aceso={aceso}
              baiasAcesas={baias}
              saidaAberta={saida}
              pulsos={pulsos}
              sw={cheia ? 3.6 : 3.0}
              glowId={cheia ? "acel-full" : "acel-card"}
            />
          </g>
        </svg>

        {cheia ? (
          <div style={{ position: "absolute", left: cx, top: cy, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
              colors={[KIN.gold, KIN.cyan]} count={16} spread={330} />
          </div>
        ) : null}
      </AbsoluteFill>

      <div
        style={{
          position: "absolute",
          left: cx - (cheia ? 760 : 420),
          top: cy - (cheia ? 760 : 420),
          width: cheia ? 1520 : 840,
          height: cheia ? 1520 : 840,
          background: `radial-gradient(50% 50% at 50% 50%, ${KIN.gold}, transparent 62%)`,
          opacity: flash * (cheia ? 1 : 0.55) * fade,
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

export const sistemaAceleraDefaults: Props = sistemaAceleraSchema.parse({});

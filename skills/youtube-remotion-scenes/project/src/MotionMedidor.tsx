import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, KIN, OUT, PISO, Ricochet, Scrim, SUCK, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const SPD = [1.31, 1.73, 2.29] as const;

const HALO = "0 0 2px #000, 0 3px 16px rgba(0,0,0,0.95)";

const posRolo = (f: number, i: number, accel: number, pararDe: number, pararAte: number) => {
  const cru = (x: number) => SPD[i] * (x + accel * x * x);
  if (pararDe < 0 || f <= pararDe) return cru(Math.max(0, f));
  const p0 = cru(pararDe);
  const livre = p0 + SPD[i] * (pararAte - pararDe);
  const alvo = Math.ceil(livre / 10) * 10;
  const t = interpolate(f, [pararDe, pararAte], [0, 1], { ...clamp, easing: OUT });
  return p0 + (alvo - p0) * t;
};

export const Rolo: React.FC<{

  id: string;
  frame: number;
  cor: string;
  digitW: number;
  digitH: number;
  gap: number;
  accel: number;
  pararDe: number;
  pararAte: number;
  bezel: boolean;
  corBezel: string;
}> = ({ id, frame, cor, digitW, digitH, gap, accel, pararDe, pararAte, bezel, corBezel }) => {
  const stds = [0, 1, 2].map((i) => {
    const vel = Math.abs(
      posRolo(frame, i, accel, pararDe, pararAte) - posRolo(frame - 1, i, accel, pararDe, pararAte),
    );

    return vel > 0.02 ? Math.min(digitH * 0.22, digitH * (0.055 + vel * 0.075)) : 0;
  });
  return (
    <div style={{ position: "relative", display: "flex", gap }}>
      <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
        <defs>
          {stds.map((std, i) => (
            <filter key={i} id={`${id}-b${i}`} x="-25%" y="-60%" width="150%" height="220%">
              <feGaussianBlur stdDeviation={`0 ${std}`} />
            </filter>
          ))}
        </defs>
      </svg>
      {[0, 1, 2].map((i) => {
        const p = posRolo(frame, i, accel, pararDe, pararAte);
        const base = Math.floor(p);
        const frac = p - base;
        return (
          <div
            key={i}
            style={{
              position: "relative",
              width: digitW,
              height: digitH,
              overflow: "hidden",
              borderRadius: Math.round(digitH * 0.07),
              background: bezel ? "rgba(7,9,14,0.52)" : "transparent",
              border: bezel ? `${Math.max(2, digitH * 0.017)}px solid ${corBezel}` : "none",
              boxShadow: bezel ? `0 0 ${digitH * 0.14}px rgba(7,9,14,0.9)` : "none",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: "100%",
                transform: `translateY(${-frac * digitH}px)`,
                filter: stds[i] > 0 ? `url(#${id}-b${i})` : "none",
              }}
            >
              {[0, 1, 2].map((k) => (
                <div
                  key={k}
                  style={{
                    height: digitH,
                    lineHeight: `${digitH}px`,
                    textAlign: "center",
                    fontFamily: SANS,
                    fontWeight: 800,
                    fontVariantNumeric: "tabular-nums",
                    fontSize: Math.round(digitH * 0.78),
                    color: cor,
                    textShadow: HALO,
                  }}
                >
                  {String((base + k) % 10)}
                </div>
              ))}
            </div>
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(180deg, rgba(7,9,14,0.94) 0%, rgba(7,9,14,0.20) 24%, rgba(7,9,14,0) 48%, rgba(7,9,14,0.20) 76%, rgba(7,9,14,0.94) 100%)",
                pointerEvents: "none",
              }}
            />
          </div>
        );
      })}
    </div>
  );
};

export const medidorSchema = z.object({

  estado: z.enum(["liga", "espera", "reset"]),

  rotulo: z.string(),

  rotuloAnterior: z.string(),

  payload: z.string(),
  corDigito: z.string(),
  corRotulo: z.string(),
  corPayload: z.string(),
  corRegua: z.string(),
  corPonto: z.string(),

  pontoPulsante: z.boolean(),

  padLeft: z.number(),
  padTop: z.number(),
  boxW: z.number(),
  boxH: z.number(),
  scrimIntensity: z.number(),
  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
});
export type Props = z.infer<typeof medidorSchema>;

export const MotionMedidor: React.FC<Props> = ({
  estado, rotulo, rotuloAnterior, payload,
  corDigito, corRotulo, corPayload, corRegua, corPonto, pontoPulsante,
  padLeft, padTop, boxW, boxH, scrimIntensity, impactFrame, durF, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const ehReset = estado === "reset";
  const ehLiga = estado === "liga";

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: ehLiga ? 0 : 1.5,
    flashDur: 6,
    pulse: ehLiga ? 0 : 0.06,
  });

  const op = interpolate(frame, [1, 7, durF - 5, durF - 1], [0, 1, 1, 0], clamp);

  const K = Math.max(24, impactFrame);

  const varre = interpolate(frame, [1, 10], [0, 1], { ...clamp, easing: SUCK });
  const recolhe = ehReset ? interpolate(frame, [durF - 8, durF - 1], [0, 1], { ...clamp, easing: SUCK }) : 0;
  const reguaW = Math.max(0, boxW * (varre - recolhe));

  const digitH = Math.round(boxH * 0.67);
  const digitW = Math.round(digitH * 0.66);
  const gap = Math.round(digitH * 0.07);
  const roloW = digitW * 3 + gap * 2;
  const pararDe = ehReset ? Math.round(K * 0.26) : -1;
  const pararAte = ehReset ? K - 8 : -1;

  const corRolo = corDigito;

  const clique = ehReset ? interpolate(frame, [pararAte, pararAte + 2, pararAte + 5], [1, 0.965, 1], clamp) : 1;

  const temAnterior = rotuloAnterior.length > 0;
  const temPayload = payload.length > 0;

  const apagaIni = Math.round(K * 0.32);

  const apagaFim = Math.round(K * 0.65);

  const cursor = temAnterior
    ? rotuloAnterior.length * interpolate(frame, [apagaIni, apagaFim], [1, 0], clamp)
    : 0;

  const entIni = temAnterior ? apagaFim : 2;
  const entFim = temAnterior ? apagaFim + 5 : 10;
  const ent = interpolate(frame, [entIni, entFim], [0, 1], { ...clamp, easing: SUCK });

  const payIn = spring({ frame: frame - K, fps, config: { damping: 12, mass: 0.4, stiffness: 220 } });
  const payScale = temPayload ? interpolate(payIn, [0, 0.55, 1], [0.9, 1.07, 1], clamp) : 1;

  const labX = roloW + Math.round(boxH * 0.36);
  const labAvail = boxW - labX - 12;
  const fsRotuloSo = fit(Math.max(rotulo.length, rotuloAnterior.length), labAvail, PISO + 4, 50, 0.6);
  const fsEyebrow = Math.max(PISO + 4, Math.round(boxH * 0.19));
  const fsPayload = fit(payload.length, labAvail, PISO + 12, 78, 0.62);

  const pontoOp = pontoPulsante
    ? interpolate(frame, [K, K + 4], [0, 1], clamp) * (0.34 + 0.66 * (0.5 + 0.5 * Math.sin(frame * 0.62)))
    : 0;

  const hitX = padLeft + labX + 40;
  const hitY = padTop + boxH * 0.5;

  const reguaTicks = Math.floor(boxW / 70);

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        overflow: "hidden",
      }}
    >
      {atTop ? (
        <Scrim
          cx={((padLeft + boxW / 2) / 1920) * 100}
          cy={((padTop + boxH / 2) / 1080) * 100}
          rx={34}
          ry={19}
          intensity={scrimIntensity}
        />
      ) : null}

      <div
        style={{
          position: "absolute",
          left: atTop ? padLeft : (1920 - boxW) / 2,
          top: atTop ? padTop : (1080 - boxH) / 2,
          width: boxW,
          height: boxH,
          opacity: op,
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`,
          transformOrigin: "left center",
        }}
      >
        <svg
          width={boxW}
          height={Math.round(boxH * 0.22)}
          viewBox={`0 0 ${boxW} ${Math.round(boxH * 0.22)}`}
          style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
        >
          <line x1={0} y1={9} x2={reguaW} y2={9} stroke={corRegua} strokeWidth={16} opacity={0.2} />
          <line x1={0} y1={9} x2={reguaW} y2={9} stroke={corRegua} strokeWidth={4} opacity={0.95} />
          {Array.from({ length: reguaTicks + 1 }, (_, i) => {
            const x = i * 70;
            if (x > reguaW) return null;
            const alto = i % 3 === 0;
            return (
              <line
                key={i}
                x1={x}
                y1={9}
                x2={x}
                y2={9 + (alto ? 15 : 8)}
                stroke={corRegua}
                strokeWidth={alto ? 3 : 2}
                opacity={alto ? 0.95 : 0.62}
              />
            );
          })}
        </svg>

        <div
          style={{
            position: "absolute",
            left: 0,
            top: Math.round(boxH * 0.3),
            transform: `scaleY(${clique})`,
            transformOrigin: "center center",
            opacity: interpolate(frame, [1, 6], [0, 1], clamp),
          }}
        >
          <Rolo
            id="med-rolo"
            frame={frame}
            cor={corRolo}
            digitW={digitW}
            digitH={digitH}
            gap={gap}
            accel={0}
            pararDe={pararDe}
            pararAte={pararAte}
            bezel
            corBezel={corRegua}
          />
        </div>

        {pontoPulsante ? (
          <div
            style={{
              position: "absolute",
              left: roloW + Math.round(boxH * 0.13),
              top: boxH * 0.5 - 11,
              width: 22,
              height: 22,
              borderRadius: "50%",
              background: corPonto,
              boxShadow: `0 0 16px ${corPonto}`,
              opacity: pontoOp,
            }}
          />
        ) : null}

        {temAnterior && cursor > 0 ? (
          <div
            style={{
              position: "absolute",
              left: labX,
              top: boxH * 0.5 - fsRotuloSo * 0.62,
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: fsRotuloSo,
              letterSpacing: 3,
              color: corRotulo,
              opacity: 0.72,
              whiteSpace: "pre",
              textShadow: HALO,
            }}
          >
            {rotuloAnterior.split("").map((ch, i) => {
              const vis = Math.max(0, Math.min(1, (cursor - i) / 2.6));
              return (
                <span
                  key={i}
                  style={{
                    display: "inline-block",
                    opacity: vis,
                    transform: `translateY(${(1 - vis) * -16}px)`,
                    whiteSpace: "pre",
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </div>
        ) : null}

        <div
          style={{
            position: "absolute",
            left: labX,
            top: temPayload ? Math.round(boxH * 0.24) : boxH * 0.5 - fsRotuloSo * 0.62,
            width: labAvail,
            opacity: ent,
            transform: `translateX(${(1 - ent) * 90}px)`,
          }}
        >
          <div
            style={{
              fontFamily: SANS,
              fontWeight: temPayload ? 600 : 800,
              fontSize: temPayload ? fsEyebrow : fsRotuloSo,
              letterSpacing: temPayload ? 5 : 3,
              lineHeight: 1.06,
              color: corRotulo,
              whiteSpace: "pre",
              textShadow: HALO,
            }}
          >
            {rotulo}
          </div>
          {temPayload ? (
            <div
              style={{
                marginTop: Math.round(boxH * 0.05),
                fontFamily: SANS,
                fontWeight: 800,
                fontSize: fsPayload,
                letterSpacing: 2,
                lineHeight: 1.02,
                color: corPayload,
                whiteSpace: "pre",
                textShadow: HALO,

                opacity: interpolate(frame, [K - 8, K - 2], [0, 1], clamp),
                transform: `scale(${payScale})`,
                transformOrigin: "left center",
              }}
            >
              {payload}
            </div>
          ) : null}
        </div>
      </div>

      {ehReset ? (
        <div style={{ position: "absolute", left: hitX, top: hitY }}>
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={impactFrame}
            colors={[corPayload, corPayload]}
            count={8}
            spread={86}
          />
        </div>
      ) : null}

      {ehLiga ? null : (
        <div
          style={{
            position: "absolute",
            left: hitX - 260,
            top: hitY - 150,
            width: 520,
            height: 300,
            background: `radial-gradient(50% 50% at 50% 50%, ${corPayload}, transparent 62%)`,
            opacity: flash * 0.34,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export const medidorDefaults: Props = {
  estado: "liga",
  rotulo: "NÃO DEVOLVIDO",
  rotuloAnterior: "",
  payload: "",
  corDigito: KIN.gold,
  corRotulo: KIN.ink,
  corPayload: KIN.gold,
  corRegua: "#586377",
  corPonto: KIN.red,
  pontoPulsante: false,
  padLeft: 900,
  padTop: 24,
  boxW: 980,
  boxH: 176,
  scrimIntensity: 0.62,
  impactFrame: 12,
  durF: 51,
  transparent: true,
  anchor: "top",
};

export const calcMedidor = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 51)),
});

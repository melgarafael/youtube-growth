import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, countUp, fit, Flash, KIN, OUT, PISO, Ricochet, Scrim, SUCK, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const margemSalvaSchema = z.object({
  durF: z.number(),
  impactFrame: z.number(),
  valor: z.number(),
  titulo: z.string(),
  rodape: z.string(),
  celulas: z.number(),
  arrancadas: z.number(),
  devolvidas: z.number(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),

  larguraBarra: z.number().optional(),
});
type Props = z.infer<typeof margemSalvaSchema>;

const BW = 1160;
const BH = 56;
const BY = 34;
const SVGH = 132;

export const MotionMargemSalva: React.FC<Props> = ({
  durF, impactFrame, valor, titulo, rodape, celulas, arrancadas, devolvidas,
  transparent, anchor, padTop, padLeft, scrim, escala, larguraBarra,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: transparent ? 1.8 : 3.2, pulse: 0,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(8, durF - SAIDA);
  const op = interpolate(frame, [0, 5, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const GAPC = 6;
  const BARW = larguraBarra ?? BW;
  const CW = (BARW - (celulas - 1) * GAPC) / celulas;
  const cellX = (i: number) => i * (CW + GAPC);
  const primeiraArrancada = celulas - arrancadas;

  const xTeto = cellX(celulas - (arrancadas - devolvidas)) - GAPC / 2;

  const tearF = (i: number) => 3 + (celulas - 1 - i) * 3;

  const backF = (i: number) => impactFrame + 1 + (i - primeiraArrancada) * 4;

  const cravaP = interpolate(frame - impactFrame, [-8, 0], [0, 1], { ...clamp, easing: SUCK });
  const cravaY = interpolate(cravaP, [0, 1], [-210, 0]);
  const tv = frame - impactFrame;
  const vibra = tv > 0 ? Math.sin(tv * 0.72) * (2.2 + 6 * Math.exp(-tv / 5)) : 0;

  const val = Math.round(countUp(frame, impactFrame + 2, 40, valor));
  const numero = `R$ ${val.toLocaleString("pt-BR")}`;

  const numSize = 88;
  const titSize = fit(titulo.length, 560, PISO, 48, 0.6);
  const cabecaIn = interpolate(frame - impactFrame, [0, 7], [0, 1], clamp);

  const BOXW = BW;
  const BOXH = 112 + 14 + SVGH + 12 + 44;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {scrim > 0 ? (
        <Scrim
          cx={((padLeft + (BOXW * escala) / 2) / 1920) * 100}
          cy={((padTop + (BOXH * escala) / 2) / 1080) * 100}
          rx={((BOXW * escala) / 1920) * 100 * 0.84}
          ry={((BOXH * escala) / 1080) * 100 * 0.9}
          intensity={scrim * op}
        />
      ) : null}

      <div style={{
        position: "absolute", left: padLeft, top: atTop ? padTop : undefined,
        width: BOXW, opacity: op, fontFamily: SANS,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${escala})`,
        transformOrigin: "top left",
      }}>
        <div style={{
          display: "flex", alignItems: "baseline", justifyContent: "flex-end", gap: 20,
          height: 112, opacity: cabecaIn,
          transform: `translateY(${interpolate(cabecaIn, [0, 1], [22, 0], clamp)}px)`,
        }}>
          <div style={{
            fontWeight: 800, fontSize: numSize, lineHeight: 1, letterSpacing: -3, color: KIN.gold,
            whiteSpace: "nowrap",
            textShadow: "0 0 4px #000, 0 0 14px rgba(0,0,0,0.95), 0 0 40px rgba(255,194,75,0.4)",
          }}>{numero}</div>
          <div style={{
            fontWeight: 800, fontSize: titSize, lineHeight: 1, color: "#fff", whiteSpace: "nowrap",
            textShadow: "0 0 3px #000, 0 0 7px #000, 0 0 18px rgba(0,0,0,0.95)",
          }}>{titulo}</div>
        </div>

        <svg width={BARW} height={SVGH} viewBox={`0 0 ${BARW} ${SVGH}`} style={{ display: "block", marginTop: 14, overflow: "visible" }}>
          <defs>
            <linearGradient id="ms-gold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FFE0A0" />
              <stop offset="0.52" stopColor={KIN.gold} />
              <stop offset="1" stopColor="#C2891F" />
            </linearGradient>
          </defs>

          {Array.from({ length: celulas }, (_, i) => (
            <rect key={`s${i}`} x={cellX(i)} y={BY} width={CW} height={BH} rx={5}
              fill="rgba(8,10,15,0.5)" stroke="rgba(255,194,75,0.30)" strokeWidth={2}
              strokeDasharray="9 7" />
          ))}

          {Array.from({ length: celulas }, (_, i) => {
            const disputa = i >= primeiraArrancada;
            const devolve = disputa && i < primeiraArrancada + devolvidas;
            const k = i - primeiraArrancada;

            const dxDe = (v: number) => v * (300 - k * 46);

            const foraEm = (f: number) => {
              if (!disputa) return 0;
              let v = interpolate(f, [tearF(i), tearF(i) + 9], [0, 1], { ...clamp, easing: SUCK });
              if (devolve) {
                const back = spring({ frame: f - backF(i), fps,
                  config: { damping: 12, mass: 0.55, stiffness: 190 } });
                v *= 1 - Math.min(1, back);
              }
              return v;
            };
            const fora = foraEm(frame);
            const dx = dxDe(fora);
            const dy = -fora * (172 - k * 56);
            const rot = fora * (26 - k * 5);
            const vel = fora > 0.05 ? Math.abs(dx - dxDe(foraEm(frame - 1))) : 0;

            const some = disputa && !devolve ? interpolate(fora, [0.55, 1], [1, 0], clamp) : 1;
            if (some <= 0.01) return null;
            const quente = fora > 0.02;

            const voltou = devolve && frame > backF(i) + 6 && fora < 0.02;
            const vivo = voltou ? 0.72 + 0.28 * Math.sin(frame * (0.15 + k * 0.05) + k * 2.2) : 1;
            return (
              <g key={`c${i}`} opacity={some}
                transform={`translate(${dx} ${dy}) rotate(${rot} ${cellX(i) + CW / 2} ${BY + BH / 2})`}
                style={{ filter: vel > 1.2 ? `blur(${Math.min(6, vel * 0.22)}px)` : undefined }}>
                <rect x={cellX(i)} y={BY} width={CW} height={BH} rx={5}
                  fill={quente ? "rgba(228,87,76,0.16)" : "url(#ms-gold)"}
                  stroke={quente ? KIN.red : "#FFEFC6"} strokeWidth={quente ? 3.4 : 2}
                  strokeOpacity={quente ? 1 : 0.85} />
                {voltou ? (
                  <rect x={cellX(i) - 3} y={BY - 4} width={CW + 6} height={BH + 8} rx={7}
                    fill="none" stroke="#FFF6DF" strokeWidth={2.6} opacity={vivo} />
                ) : null}
              </g>
            );
          })}

          <g transform={`translate(${xTeto + vibra} ${cravaY})`} opacity={cravaP}>
            <path d={`M -4 8 L 4 8 L 4 ${SVGH - 2} L -4 ${SVGH - 2} Z`} fill={KIN.cyan} opacity={0.92} />
            <path d={`M -4 8 L 4 8 L 4 ${SVGH - 2} L -4 ${SVGH - 2} Z`} fill="none"
              stroke={KIN.cyan} strokeWidth={11} strokeOpacity={0.2} />
            <path d="M -30 0 L 30 0 L 22 22 L -22 22 Z" fill="#0B1418" stroke={KIN.cyan}
              strokeWidth={3.2} strokeLinejoin="round" />
          </g>
        </svg>

        <div style={{
          marginTop: 12, textAlign: "right", fontWeight: 800, fontSize: 32, letterSpacing: 4,
          color: KIN.ink, textShadow: "0 0 3px #000, 0 0 12px rgba(0,0,0,0.95)",
          opacity: interpolate(frame, [4, 12], [0, 1], clamp),
        }}>{rodape}</div>
      </div>

      <div style={{ position: "absolute", left: padLeft + xTeto * escala, top: padTop + (112 + 14 + BY + BH / 2) * escala }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.cyan, KIN.gold]}
          spread={130} count={11} />
      </div>
      <Flash opacity={flash * 0.72} color={KIN.cyan}
        at={`${((padLeft + xTeto * escala) / 1920) * 100}% ${((padTop + 210 * escala) / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

export const margemSalvaDefaults: Props = {
  durF: 96,
  impactFrame: 12,
  valor: 220,
  titulo: "QUE ELA NÃO DEU",
  rodape: "EM 1 ATENDIMENTO",
  celulas: 10,
  arrancadas: 3,
  devolvidas: 2,
  transparent: true,
  anchor: "top",
  padTop: 172,
  padLeft: 200,
  scrim: 0.88,
  escala: 1,
};

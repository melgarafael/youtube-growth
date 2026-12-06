import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { FlashLocal, parseCaixa, type Caixa } from "./zonaAgenda";
import { Glifo } from "./glifosV2";
import { Laje, LajeDefs, lajeGeo } from "./lajeVps";
import { PORTA, Porta, portaNaLaje } from "./portaDaVps";

export const agoraVoceEUmHackerSchema = z.object({
  durF: z.number(),
  transparent: z.boolean(),
  anchor: z.string(),
  scrim: z.number(),
  fadeInF: z.number(),
  fadeOutIniF: z.number(),
  fadeOutF: z.number(),

  impactFrame: z.number(),
  fPasso: z.number(),
  passoF: z.number(),
  fPousa: z.number(),
  fAssenta: z.number(),

  fPalavra1: z.number(),
  fPalavra2: z.number(),
  fPalavra3: z.number(),

  linha1: z.string(),
  linha2a: z.string(),
  linha2b: z.string(),
  fsLinha1: z.number(),
  fsDestaque: z.number(),
  corSistema: z.string(),
  corIa: z.string(),
  rotulos: z.array(z.string()),
});
type Props = z.infer<typeof agoraVoceEUmHackerSchema>;

const CAIXA_PADRAO: Caixa = [1400, 300, 1790, 650];
const CINZA = "#5A6470";
const SANS = "Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif";

export const MotionAgoraVoceEUmHacker: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [zx, zy, zx1, zy1] = parseCaixa(p.anchor, CAIXA_PADRAO);

  const entrada = interpolate(frame, [0, Math.max(1, p.fadeInF)], [0, 1], clamp);
  const saida = interpolate(frame, [p.fadeOutIniF, p.fadeOutIniF + p.fadeOutF], [1, 0], { ...clamp, easing: OUT });
  const fade = entrada * saida;

  const sobe = interpolate(frame, [p.fAssenta, p.fAssenta + 9], [0, 8], { ...clamp, easing: SNAP });
  const g = lajeGeo(1595, 560 - sobe, 300, { h: 30 });

  const pt = portaNaLaje(g, PORTA.h, 0.32);
  const costura = interpolate(frame, [p.fPousa, p.fPousa + 6], [0.25, 1], { ...clamp, easing: OUT });

  const passo = interpolate(frame, [p.fPasso, p.fPasso + p.passoF], [0, 1], { ...clamp, easing: SUCK });
  const vel = Math.abs(passo - interpolate(frame - 1, [p.fPasso, p.fPasso + p.passoF], [0, 1], { ...clamp, easing: SUCK }));
  const blur = Math.min(9, vel * 150 * 2.2);
  const sx = 1434 + 150 * passo;
  const sy = 534 - 8 * passo - sobe;
  const inclina = 12 * Math.sin(Math.PI * passo);
  const dentro = interpolate(frame, [p.fPousa, p.fPousa + 5], [0, 1], { ...clamp, easing: OUT });
  const corSilhueta = dentro > 0.5 ? p.corSistema : CINZA;

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, { shake: 4, pulse: 0.08 });
  const { shakeX: sx2, shakeY: sy2 } = useImpact(frame, fps, p.fPousa, { shake: 3, pulse: 0 });

  const w1 = interpolate(frame, [p.fPalavra1, p.fPalavra1 + 5], [0, 1], { ...clamp, easing: SNAP });
  const w3 = interpolate(frame, [p.fPalavra3, p.fPalavra3 + 5], [0, 1], { ...clamp, easing: SNAP });

  const w4 = interpolate(frame, [p.impactFrame - 6, p.impactFrame], [0, 1], { ...clamp, easing: SNAP });
  const marca = interpolate(frame, [p.impactFrame, p.impactFrame + 9], [0, 1], { ...clamp, easing: OUT });

  const tx = zx + 22;
  const y1 = 360, y2 = 412;
  const larg2a = (p.linha2a.length + 1) * p.fsLinha1 * 0.56;
  const larg2b = p.linha2b.length * p.fsDestaque * 0.62;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <ScrimBox x={zx} y={zy} w={zx1 - zx} h={zy1 - zy}
        fadeL={26} fadeR={26} fadeT={26} fadeB={26} op={p.scrim * fade} />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} opacity={fade}>
        <defs>
          <LajeDefs id="avh" />
          <filter id="avh-mb" x="-70%" y="-70%" width="240%" height="240%">
            <feGaussianBlur stdDeviation={`${blur} 0`} />
          </filter>
          <filter id="avh-g" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={3} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        <g transform={`translate(${shakeX + sx2} ${shakeY + sy2})`}>
          <Laje g={g} p={interpolate(frame, [0, 8], [0, 1], clamp)} estado="solida" costura={costura} />
          <Porta x={pt.x} y={pt.y} abertura={1} pontosAcesos={6}
            p={interpolate(frame, [2, 10], [0, 1], clamp)} glow="url(#avh-g)" />

          <g transform={`translate(${sx} ${sy}) rotate(${inclina}) scale(${1 + pulse * dentro})`}
            filter={blur > 0.6 ? "url(#avh-mb)" : undefined}>
            <Glifo nome="silhueta" cor={corSilhueta} tam={68} peso={1.9}
              filtro={dentro > 0.5 ? "url(#avh-g)" : undefined} />
          </g>
        </g>

        <g transform={`translate(${shakeX} ${shakeY})`}>
          {marca > 0.01 && (
            <rect x={tx + larg2a - 4} y={y2 - p.fsDestaque * 0.82}
              width={(larg2b + 12) * marca} height={p.fsDestaque * 1.05}
              fill={p.corSistema} opacity={0.3 * marca} rx={4} />
          )}
          <text x={tx} y={y1} fontFamily={SANS} fontSize={p.fsLinha1} fontWeight={800} fill={KIN.paper}
            opacity={Math.min(1, w1 * 1.4)}
            transform={`translate(0 ${(1 - Math.min(1, w1)) * -12})`}>{p.linha1}</text>
          <text x={tx} y={y1} fontFamily={SANS} fontSize={p.fsLinha1} fontWeight={800} fill={p.corSistema}
            opacity={0.16 * interpolate(frame, [p.fPalavra2, p.fPalavra2 + 6], [0, 1], clamp)}>{p.linha1}</text>
          <text x={tx} y={y2} fontFamily={SANS} fontSize={p.fsLinha1} fontWeight={800} fill={KIN.paper}
            opacity={Math.min(1, w3 * 1.4)}>{p.linha2a + " "}</text>
          <g transform={`translate(${tx + larg2a + larg2b / 2} ${y2}) scale(${w4 > 0.02 ? 0.86 + 0.14 * Math.min(w4, 1.3) + pulse : 1}) translate(${-(tx + larg2a + larg2b / 2)} ${-y2})`}>
            <text x={tx + larg2a} y={y2} fontFamily={SANS} fontSize={p.fsDestaque} fontWeight={800}
              fill={p.corSistema} opacity={Math.min(1, w4 * 1.4)} filter="url(#avh-g)">{p.linha2b}</text>
          </g>
        </g>
      </svg>

      <div style={{ position: "absolute", left: sx, top: sy, width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.fPousa} colors={[p.corIa, p.corSistema]} count={7} spread={40} />
      </div>
      <div style={{ position: "absolute", left: tx + larg2a + larg2b / 2, top: y2 - 14, width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame} colors={[p.corSistema, KIN.paper]} count={8} spread={52} />
      </div>
      <FlashLocal x={(zx + zx1) / 2} y={(zy + zy1) / 2} r={230} opacity={flash * 0.4 * fade} color={p.corSistema} />
    </AbsoluteFill>
  );
};

export const agoraVoceEUmHackerDefaults: Props = {
  durF: 140,
  transparent: true,
  anchor: "1400,300,1790,650",
  scrim: 0.88,
  fadeInF: 6,
  fadeOutIniF: 131,
  fadeOutF: 9,
  impactFrame: 71,
  fPasso: 12,
  passoF: 8,
  fPousa: 20,
  fAssenta: 41,
  fPalavra1: 41,
  fPalavra2: 50,
  fPalavra3: 65,
  linha1: "agora você é",
  linha2a: "um",
  linha2b: "hacker",
  fsLinha1: 40,
  fsDestaque: 50,
  corSistema: KIN.gold,
  corIa: KIN.cyan,
  rotulos: ["hacker"],
};

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { FlashLocal, parseCaixa, type Caixa } from "./zonaAgenda";
import { Glifo } from "./glifosV2";
import { NoMini } from "./timeAgencia";

export const eventoVaiAoCalendarioSchema = z.object({
  durF: z.number(),
  transparent: z.boolean(),
  anchor: z.string(),
  scrim: z.number(),
  fadeInF: z.number(),
  fadeOutIniF: z.number(),
  fadeOutF: z.number(),
  impactFrame: z.number(),
  fBloco: z.number(),
  fAcende: z.number(),
  fCopia: z.number(),
  fPlugue: z.number(),

  rotuloCalendar: z.string(),
  fsRotulo: z.number(),
  celulaAlvo: z.number(),
  corSistema: z.string(),
  corIa: z.string(),
  rotulos: z.array(z.string()),
});
type Props = z.infer<typeof eventoVaiAoCalendarioSchema>;

const CAIXA_PADRAO: Caixa = [0, 0, 440, 520];
const APAGADO = "#5A6470";
const SANS = "Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif";
const F = { x0: 45, w: 50, h: 64, n: 7, yInt: 190, yCal: 380 };
const NO = { x: 220, y: 90, tam: 62 };
const CABO = { x: 220, y0: 254, y1: 380 };
const BLOCO = { w: 42, h: 48 };

export const MotionEventoVaiAoCalendario: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [zx, zy, zx1, zy1] = parseCaixa(p.anchor, CAIXA_PADRAO);

  const entrada = interpolate(frame, [0, Math.max(1, p.fadeInF)], [0, 1], clamp);
  const saida = interpolate(frame, [p.fadeOutIniF, p.fadeOutIniF + p.fadeOutF], [1, 0], { ...clamp, easing: OUT });
  const fade = entrada * saida;

  const draw = interpolate(frame, [0, 8], [0, 1], { ...clamp, easing: OUT });
  const alvoX = F.x0 + p.celulaAlvo * F.w + F.w / 2;

  const snap = interpolate(frame, [p.fBloco - 7, p.fBloco], [0, 1], { ...clamp, easing: SNAP });
  const pulsoCiano = interpolate(frame, [p.fBloco - 8, p.fBloco], [0, 1], { ...clamp, easing: SUCK });
  const acendeInt = interpolate(frame, [p.fAcende, p.fAcende + 8], [0, 1], { ...clamp, easing: OUT });

  const tCopia = interpolate(frame, [p.fCopia, p.impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const velCopia = Math.abs(tCopia - interpolate(frame - 1, [p.fCopia, p.impactFrame], [0, 1], { ...clamp, easing: SUCK }));
  const blur = Math.min(8, velCopia * 400);
  const piscaPlugue = frame >= p.fPlugue && frame < p.fPlugue + 8
    ? interpolate(frame, [p.fPlugue, p.fPlugue + 8], [1, 0], clamp) : 0;

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, { shake: 3, pulse: 0.1 });
  const { shakeX: s2, shakeY: t2 } = useImpact(frame, fps, p.fBloco, { shake: 2, pulse: 0 });
  const espelho = frame >= p.impactFrame
    ? 1 + 0.05 * Math.sin((frame - p.impactFrame) * 0.28) : 1;
  const acendeRot = interpolate(frame, [p.impactFrame, p.impactFrame + 8], [0, 1], { ...clamp, easing: OUT });

  const acendeTexto = interpolate(frame, [p.fCopia, p.fCopia + 8], [0, 1], { ...clamp, easing: OUT });

  const copiaY = CABO.y0 - 12 + (F.yCal + F.h / 2 - (CABO.y0 - 12)) * tCopia;
  const copiaX = CABO.x + (alvoX - CABO.x) * Math.max(0, (tCopia - 0.72) / 0.28);

  const faixa = (y: number, aceso: number, key: string) => (
    <g key={key}>
      {Array.from({ length: F.n }, (_, i) => (
        <rect key={i} x={F.x0 + i * F.w} y={y} width={F.w} height={F.h}
          fill="none" stroke={aceso > 0.5 ? p.corSistema : APAGADO} strokeWidth={2.2}
          strokeOpacity={0.35 + 0.65 * Math.min(1, draw * F.n - i)}
          opacity={Math.min(1, draw * (F.n + 1) - i)} />
      ))}
    </g>
  );

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <ScrimBox x={zx} y={zy} w={zx1 - zx} h={zy1 - zy}
        fadeL={0} fadeR={62} fadeT={0} fadeB={62} op={p.scrim * fade} />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} opacity={fade}>
        <defs>
          <filter id="evc-g" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={3} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="evc-mb" x="-70%" y="-70%" width="240%" height="240%">
            <feGaussianBlur stdDeviation={`0 ${blur}`} />
          </filter>
        </defs>

        <g transform={`translate(${shakeX + s2} ${shakeY + t2})`}>
          <NoMini x={NO.x} y={NO.y} tam={NO.tam} p={interpolate(frame, [0, 6], [0, 1], clamp)}
            aceso={1} cor={p.corIa} filtro="url(#evc-g)" />
          {pulsoCiano > 0.02 && pulsoCiano < 0.99 && (
            <circle cx={NO.x} cy={NO.y + 40 + (F.yInt - NO.y - 40) * pulsoCiano} r={8}
              fill={p.corIa} opacity={0.9} filter="url(#evc-g)" />
          )}

          {faixa(F.yInt, acendeInt, "int")}
          <line x1={CABO.x} y1={CABO.y0} x2={CABO.x} y2={CABO.y0 + (CABO.y1 - CABO.y0) * Math.min(1, draw)}
            stroke={APAGADO} strokeWidth={3} strokeOpacity={0.8} />
          <g transform={`translate(${CABO.x} ${(CABO.y0 + CABO.y1) / 2})`} opacity={Math.min(1, draw * 1.4)}>
            <circle r={20} fill={KIN.bg} fillOpacity={0.8} />
            <Glifo nome="tomada" cor={piscaPlugue > 0.1 ? p.corIa : APAGADO} tam={36} peso={2} />
            <Glifo nome="plugue" cor={piscaPlugue > 0.1 ? p.corIa : p.corSistema} tam={26} peso={2}
              opacidade={0.7 + 0.3 * piscaPlugue} filtro={piscaPlugue > 0.1 ? "url(#evc-g)" : undefined} />
          </g>
          {faixa(F.yCal, acendeRot, "cal")}

          {snap > 0.02 && (
            <g transform={`translate(${alvoX} ${F.yInt + F.h / 2}) scale(${(0.5 + 0.5 * Math.min(snap, 1.4)) * (frame >= p.impactFrame ? espelho : 1)})`}
              opacity={Math.min(1, snap * 1.6)}>
              <rect x={-BLOCO.w / 2} y={-BLOCO.h / 2} width={BLOCO.w} height={BLOCO.h} rx={6}
                fill={p.corSistema} fillOpacity={0.85} filter="url(#evc-g)" />
            </g>
          )}
          {tCopia > 0.002 && tCopia < 0.998 && (
            <g transform={`translate(${copiaX} ${copiaY})`} filter={blur > 0.6 ? "url(#evc-mb)" : undefined}>
              <rect x={-BLOCO.w / 2} y={-BLOCO.h / 2} width={BLOCO.w} height={BLOCO.h} rx={6}
                fill={p.corSistema} fillOpacity={0.85} />
            </g>
          )}
          {frame >= p.impactFrame && (
            <g transform={`translate(${alvoX} ${F.yCal + F.h / 2}) scale(${(1 + pulse) * espelho})`}>
              <rect x={-BLOCO.w / 2} y={-BLOCO.h / 2} width={BLOCO.w} height={BLOCO.h} rx={6}
                fill={p.corSistema} fillOpacity={0.85} filter="url(#evc-g)" />
            </g>
          )}

          <text x={30} y={470} fontFamily={SANS} fontSize={p.fsRotulo} fontWeight={800}
            fill={p.corSistema} fillOpacity={0.35 + 0.65 * acendeTexto}
            style={{ letterSpacing: -0.4 }}>{p.rotuloCalendar}</text>
        </g>
      </svg>

      <div style={{ position: "absolute", left: alvoX, top: F.yCal + F.h / 2, width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame} colors={[p.corSistema, p.corIa]} count={8} spread={46} />
      </div>
      <FlashLocal x={alvoX} y={F.yCal + F.h / 2} r={120} opacity={flash * 0.55 * fade} color={p.corSistema} />
    </AbsoluteFill>
  );
};

export const eventoVaiAoCalendarioDefaults: Props = {
  durF: 134, transparent: true, anchor: "0,0,440,520", scrim: 0.82,
  fadeInF: 5, fadeOutIniF: 126, fadeOutF: 8, impactFrame: 116,
  fBloco: 12, fAcende: 47, fCopia: 69, fPlugue: 84,
  rotuloCalendar: "Google Calendar", fsRotulo: 40, celulaAlvo: 4,
  corSistema: KIN.gold, corIa: KIN.cyan, rotulos: ["Google Calendar"],
};

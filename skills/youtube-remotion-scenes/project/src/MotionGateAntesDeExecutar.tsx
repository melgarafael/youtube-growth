import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { FlashLocal, parseCaixa, type Caixa } from "./zonaAgenda";
import { Glifo } from "./glifosV2";

export const gateAntesDeExecutarSchema = z.object({
  durF: z.number(),

  estado: z.enum(["segura", "libera"]),
  transparent: z.boolean(),
  anchor: z.string(),
  scrim: z.number(),
  fadeInF: z.number(),
  fadeOutIniF: z.number(),
  fadeOutF: z.number(),
  impactFrame: z.number(),

  fLinha1: z.number(),
  fLinha2: z.number(),
  fLinha3: z.number(),
  fBate: z.number(),

  fTique: z.number(),
  fLevanta: z.number(),
  fDispara: z.number(),
  fPulso: z.number(),
  corSistema: z.string(),
  corIa: z.string(),
  corOk: z.string(),
  corFalha: z.string(),
  rotulos: z.array(z.string()),
});
type Props = z.infer<typeof gateAntesDeExecutarSchema>;

const CAIXA_PADRAO: Caixa = [300, 480, 770, 960];
const APAGADO = "#5A6470";

const G = {
  silhueta: { x: 352, y: 566, tam: 96 },
  pagina: { x0: 438, y0: 496, w: 152, h: 194 },
  linhaY: [548, 594, 640],
  nucleo: { x: 366, y: 872, tam: 76 },
  seta: { x0: 408, x1: 632, y: 872 },
  freio: { x: 540, y: 872, tam: 74 },
  eng: { x: 692, y: 872, tam: 82 },
};

export const MotionGateAntesDeExecutar: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [zx, zy, zx1, zy1] = parseCaixa(p.anchor, CAIXA_PADRAO);
  const libera = p.estado === "libera";

  const entrada = p.fadeInF <= 0 ? 1 : interpolate(frame, [0, p.fadeInF], [0, 1], clamp);
  const saida = p.fadeOutIniF < 0
    ? 1
    : interpolate(frame, [p.fadeOutIniF, p.fadeOutIniF + p.fadeOutF], [1, 0], { ...clamp, easing: OUT });
  const fade = entrada * saida;

  const pBase = libera ? 1 : interpolate(frame, [0, 10], [0, 1], { ...clamp, easing: OUT });

  const fL = [p.fLinha1, p.fLinha2, p.fLinha3];
  const pPagina = libera ? 1 : interpolate(frame, [p.fLinha1 - 8, p.fLinha1 - 2], [0, 1], { ...clamp, easing: OUT });
  const pLinha = fL.map((f) => (libera ? 1 : interpolate(frame, [f, f + 6], [0, 1], { ...clamp, easing: SNAP })));

  const feixeSai = libera ? 0 : interpolate(frame, [p.fLinha1 - 8, p.fLinha1], [0, 1], { ...clamp, easing: OUT });
  const feixeVolta = libera ? 1 : interpolate(frame, [p.fLinha3 + 8, p.fLinha3 + 20], [0, 1], { ...clamp, easing: SUCK });
  const feixe = feixeSai * (1 - feixeVolta);

  const levanta = libera ? interpolate(frame, [p.fLevanta, p.fLevanta + 10], [0, 1], { ...clamp, easing: SNAP }) : 0;
  const freioY = G.freio.y - 130 * Math.min(1, levanta);
  const freioOp = 1 - Math.max(0, (levanta - 0.55) / 0.45);

  const bateu = !libera && frame >= p.fBate && frame < p.fBate + 5;

  const tenta = libera ? 0
    : interpolate(frame, [p.fBate - 5, p.fBate, p.fBate + 6], [0, 12, 0], { ...clamp, easing: OUT });
  const dispara = libera ? interpolate(frame, [p.fDispara, p.fDispara + 12], [0, 1], { ...clamp, easing: SUCK }) : 0;
  const setaFim = libera
    ? G.freio.x - 14 + (G.eng.x - 44 - (G.freio.x - 14)) * dispara
    : G.freio.x - 14 + tenta;

  const acende = libera ? interpolate(frame, [p.fDispara + 8, p.fDispara + 16], [0, 1], { ...clamp, easing: OUT }) : 0;
  const giro = libera ? interpolate(frame, [p.fDispara + 8, p.durF], [0, 360 * ((p.durF - p.fDispara - 8) / 36)], clamp) : 0;
  const pulsoExtra = libera ? interpolate(frame, [p.fPulso, p.fPulso + 5, p.fPulso + 12], [0, 0.14, 0], clamp) : 0;

  const trabalhando = libera ? interpolate(frame, [p.fDispara, p.fDispara + 10], [0, 1], { ...clamp, easing: OUT }) : 0;
  const respiro = 1 + (0.022 + 0.028 * trabalhando) * Math.sin(frame * (0.09 + 0.16 * trabalhando));
  const brilhoNucleo = 0.55 + 0.4 * trabalhando;

  const tTique = libera ? interpolate(frame, [p.fTique, p.fTique + 13], [0, 1], { ...clamp, easing: SUCK }) : 0;
  const tqDe = { x: G.silhueta.x + 34, y: G.silhueta.y + 30 };
  const tqPara = { x: G.freio.x, y: G.freio.y - 26 };
  const tqX = tqDe.x + (tqPara.x - tqDe.x) * tTique;
  const tqY = tqDe.y + (tqPara.y - tqDe.y) * tTique - 74 * Math.sin(Math.PI * tTique);

  const { flash, shakeX, shakeY } = useImpact(frame, fps, p.impactFrame, { shake: 3, pulse: 0.08 });

  const M = 40;
  const cx0 = Math.max(zx, G.silhueta.x - G.silhueta.tam / 2 - M);
  const cy0 = Math.max(zy, G.pagina.y0 - M);
  const cx1 = Math.min(zx1, G.eng.x + G.eng.tam / 2 + M);
  const cy1 = Math.min(zy1, G.eng.y + G.eng.tam / 2 + M);

  const ID = libera ? "gae-l" : "gae-s";
  const G_ = `url(#${ID}-g)`;
  const corSeta = libera && dispara > 0.05 ? p.corSistema : p.corSistema;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <ScrimBox x={cx0} y={cy0} w={cx1 - cx0} h={cy1 - cy0}
        fadeL={54} fadeR={54} fadeT={46} fadeB={46} op={p.scrim * fade} />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} opacity={fade}>
        <defs>
          <filter id={`${ID}-g`} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={3.2} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        <g transform={`translate(${shakeX} ${shakeY})`} opacity={Math.min(1, pBase * 1.6)}>
          <Glifo nome="silhueta" cor={KIN.paper} tam={G.silhueta.tam} x={G.silhueta.x} y={G.silhueta.y} peso={1.7} />

          {pPagina > 0.01 && (
            <g opacity={Math.min(1, pPagina * 1.6)}>
              <rect x={G.pagina.x0} y={G.pagina.y0} width={G.pagina.w} height={G.pagina.h} rx={10}
                fill={KIN.bg} fillOpacity={0.78} stroke={p.corSistema} strokeWidth={2.8} />
              {pLinha[0]! > 0.02 && (
                <g opacity={Math.min(1, pLinha[0]! * 1.6)}>
                  <Glifo nome="mira" cor={p.corIa} tam={24} x={G.pagina.x0 + 24} y={G.linhaY[0]!} peso={2.2} />
                  <line x1={G.pagina.x0 + 42} y1={G.linhaY[0]!}
                    x2={G.pagina.x0 + 42 + (G.pagina.w - 62) * Math.min(1, pLinha[0]!)} y2={G.linhaY[0]!}
                    stroke={p.corSistema} strokeWidth={5} strokeLinecap="round" />
                </g>
              )}
              {pLinha[1]! > 0.02 && (
                <g opacity={Math.min(1, pLinha[1]! * 1.6)}>
                  <line x1={G.pagina.x0 + 24} y1={G.linhaY[1]!} x2={G.pagina.x0 + 24 + 40 * Math.min(1, pLinha[1]!)}
                    y2={G.linhaY[1]!} stroke={p.corSistema} strokeWidth={5} strokeLinecap="round" />
                  <rect x={G.pagina.x0 + 70} y={G.linhaY[1]! - 13} width={40} height={26} rx={5}
                    fill="none" stroke={p.corIa} strokeWidth={2.4} strokeDasharray="6 5"
                    opacity={Math.min(1, pLinha[1]!)} />
                  <line x1={G.pagina.x0 + 118} y1={G.linhaY[1]!} x2={G.pagina.x0 + 118 + 22 * Math.min(1, pLinha[1]!)}
                    y2={G.linhaY[1]!} stroke={p.corSistema} strokeWidth={5} strokeLinecap="round" />
                </g>
              )}
              {pLinha[2]! > 0.02 && (
                <g opacity={Math.min(1, pLinha[2]! * 1.6)}>
                  {[0, 1, 2].map((i) => {
                    const x = G.pagina.x0 + 30 + i * 44;
                    const y = G.linhaY[2]! + (i === 1 ? -13 : 0);
                    const on = Math.min(1, Math.max(0, pLinha[2]! * 3 - i));
                    return (
                      <g key={i}>
                        {i > 0 && (
                          <line x1={G.pagina.x0 + 30 + (i - 1) * 44} y1={G.linhaY[2]! + (i === 2 ? -13 : 0)}
                            x2={G.pagina.x0 + 30 + (i - 1) * 44 + 44 * on} y2={G.linhaY[2]! + (i === 2 ? -13 + 13 * on : -13 * on)}
                            stroke={p.corSistema} strokeWidth={3} strokeOpacity={0.8} />
                        )}
                        <circle cx={x} cy={y} r={6 * on} fill={p.corSistema} />
                      </g>
                    );
                  })}
                </g>
              )}
            </g>
          )}

          {feixe > 0.02 && (
            <path
              d={`M ${G.nucleo.x + 26} ${G.nucleo.y - 24} Q ${G.nucleo.x + 30} ${G.pagina.y0 + 150} ${G.pagina.x0 - 6} ${G.linhaY[Math.min(2, pLinha.filter((q) => q > 0.02).length - 1)] ?? G.linhaY[0]!}`}
              fill="none" stroke={p.corIa} strokeWidth={2.6} strokeOpacity={0.9 * feixe}
              strokeLinecap="round" pathLength={1} strokeDasharray={`${feixe} 1`} filter={G_} />
          )}

          <line x1={G.seta.x0} y1={G.seta.y} x2={G.eng.x - 44} y2={G.seta.y}
            stroke={APAGADO} strokeWidth={2} strokeOpacity={0.6} strokeDasharray="7 6" />
          <g>
            <line x1={G.seta.x0} y1={G.seta.y} x2={setaFim} y2={G.seta.y}
              stroke={corSeta} strokeWidth={6} strokeLinecap="round" filter={dispara > 0.05 ? G_ : undefined} />
            <path d={`M ${setaFim - 14} ${G.seta.y - 11} L ${setaFim + 4} ${G.seta.y} L ${setaFim - 14} ${G.seta.y + 11}`}
              fill="none" stroke={corSeta} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          </g>

          {freioOp > 0.01 && (
            <g transform={`translate(${G.freio.x} ${freioY})`} opacity={freioOp}>
              <line x1={0} y1={-46} x2={0} y2={46} stroke={bateu ? p.corFalha : p.corIa}
                strokeWidth={9} strokeLinecap="round" filter={bateu ? G_ : undefined} />
              <Glifo nome="freio" cor={bateu ? p.corFalha : p.corIa} tam={G.freio.tam} peso={1.9} />
            </g>
          )}

          {tTique > 0.01 && tTique < 0.995 && (
            <g transform={`translate(${tqX} ${tqY})`}>
              <circle r={11} fill={p.corOk} fillOpacity={0.22} />
              <path d="M -7 0 L -2 6 L 8 -7" fill="none" stroke={p.corOk} strokeWidth={4}
                strokeLinecap="round" strokeLinejoin="round" filter={G_} />
            </g>
          )}

          <g transform={`translate(${G.eng.x} ${G.eng.y}) rotate(${giro}) scale(${1 + pulsoExtra})`}>
            <Glifo nome="engrenagem" cor={acende > 0.5 ? p.corSistema : APAGADO} tam={G.eng.tam} peso={1.9}
              filtro={acende > 0.5 ? G_ : undefined} />
          </g>

          <g transform={`translate(${G.nucleo.x} ${G.nucleo.y}) scale(${respiro})`}>
            <circle r={G.nucleo.tam * 0.62} fill={p.corIa} opacity={0.1 + 0.12 * trabalhando} />
            <Glifo nome="nucleo" cor={p.corIa} tam={G.nucleo.tam} peso={2} opacidade={brilhoNucleo + 0.4} filtro={G_} />
          </g>
        </g>
      </svg>

      <div style={{ position: "absolute", left: libera ? G.eng.x : G.freio.x, top: libera ? G.eng.y : G.freio.y, width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
          colors={libera ? [p.corSistema, p.corOk] : [p.corFalha, p.corIa]} count={7} spread={38} />
      </div>
      <FlashLocal x={libera ? G.eng.x : G.freio.x} y={libera ? G.eng.y : G.freio.y}
        r={96} opacity={flash * 0.5 * fade} color={libera ? p.corSistema : p.corFalha} />
    </AbsoluteFill>
  );
};

export const gateAntesDeExecutarDefaults: Props = {
  durF: 166,
  estado: "segura",
  transparent: true,
  anchor: "300,480,770,960",
  scrim: 0.76,
  fadeInF: 6,
  fadeOutIniF: 159,
  fadeOutF: 7,
  impactFrame: 146,
  fLinha1: 12,
  fLinha2: 64,
  fLinha3: 116,
  fBate: 146,
  fTique: 12,
  fLevanta: 26,
  fDispara: 43,
  fPulso: 73,
  corSistema: KIN.gold,
  corIa: KIN.cyan,
  corOk: KIN.green,
  corFalha: KIN.red,
  rotulos: [],
};

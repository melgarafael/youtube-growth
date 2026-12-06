import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, Ricochet, SUCK, useImpact } from "./fx";
import {
  ALTURA_ORDEM, ALTURAS, ancora, Aresta, bifurcaXY, Bolha, camTransform, CardCaso, CASO, Ficha,
  FICHA, Linha, NO, noRect,
  Mesa, mesaClip, NoAgente, PAINEL, Ponto, RAMO_X, Silhueta, TRACO, TRIO, TrioDefs, queda,
} from "./trioAgentesLoja";
import {
  BAIA_MEIO, baiaCentro, Chassi, CHASSI_SO, KitDefs, PecaNova,
} from "./chassiDoSistema";
import { Glifo } from "./glifosV2";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;
const ID = "p214";
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

const CAM = { cx: 1303, cy: 523, sc: 1 } as const;

const RACK_K = 1.4;
const RACK_CX = 1573;
const RACK_CY = 470;
const rackT =
  `translate(${RACK_CX - CHASSI_SO.centro.x * RACK_K} ${RACK_CY - CHASSI_SO.centro.y * RACK_K})` +
  ` scale(${RACK_K})`;
const RACK_ESQ = RACK_CX - (CHASSI_SO.centro.x - CHASSI_SO.x) * RACK_K;
const RACK_DIR = RACK_CX + (CHASSI_SO.centro.x - CHASSI_SO.x) * RACK_K;
const RACK_BASE = RACK_CY + (CHASSI_SO.y + CHASSI_SO.h - CHASSI_SO.centro.y) * RACK_K;

const ANCORA_FICHA: Ponto = { x: RACK_CX, y: RACK_BASE + 4 };
const FICHA_K = 0.82;
const FICHAS: Ponto[] = [
  { x: 1500, y: 700 },
  { x: 1360, y: 812 },
  { x: 1220, y: 924 },
];

const CARD_Y = 200;
const CARD_DY = CARD_Y - CASO.y;
const HUMANO_P = { x: 1650, y: CARD_Y, w: 116, h: 126 } as const;

const CAMINHO: Ponto[] = [
  { x: RACK_DIR - 24, y: RACK_CY },
  { x: RACK_ESQ, y: RACK_CY },
  { x: RAMO_X, y: RACK_CY },
  { x: RAMO_X, y: CARD_Y + 54 },
  { x: RAMO_X, y: CARD_Y },
  { x: 1470, y: CARD_Y },
  { x: HUMANO_P.x - HUMANO_P.w / 2, y: CARD_Y },
];
const andar = (pts: Ponto[], t: number): Ponto => {
  const segs = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i]!.x, p.y - pts[i]!.y));
  const tot = segs.reduce((a, b) => a + b, 0);
  let d = cl(t) * tot;
  for (let i = 0; i < segs.length; i++) {
    const L = segs[i]!;
    if (d <= L || i === segs.length - 1) {
      const u = L === 0 ? 0 : cl(d / L);
      const a = pts[i]!, b = pts[i + 1]!;
      return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
    }
    d -= L;
  }
  return pts[pts.length - 1]!;
};

export const p2TimeFechadoSchema = z.object({
  durF: z.number().default(342),

  transparent: z.boolean().default(false),

  fundo: z.string().default("#07080C"),

  fTime: z.number().default(12),
  fAtendimento: z.number().default(71),
  fAssistencia: z.number().default(106),
  fVendedor: z.number().default(147),
  fAcesso: z.number().default(171),
  fBanco: z.number().default(187),
  fNomes: z.number().default(215),
  fPrecos: z.number().default(229),
  fCores: z.number().default(242),
  fConectado: z.number().default(269),
  fHumanos: z.number().default(322),

  impactFrame: z.number().default(295),

  rotAtend1: z.string().default(""),
  rotAtend2: z.string().default(""),
  rotAssist1: z.string().default(""),
  rotAssist2: z.string().default(""),
  rotVendedor: z.string().default(""),
});

export const p2TimeFechadoDefaults: z.infer<typeof p2TimeFechadoSchema> =
  p2TimeFechadoSchema.parse({});

export const MotionP2TimeFechado: React.FC<z.infer<typeof p2TimeFechadoSchema>> = ({
  durF, transparent, fundo,
  fTime, fAtendimento, fAssistencia, fVendedor, fAcesso, fBanco,
  fNomes, fPrecos, fCores, fConectado, fHumanos, impactFrame,
  rotAtend1, rotAtend2, rotAssist1, rotAssist2, rotVendedor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const r = (f0: number, f1: number, easing?: (n: number) => number) =>
    interpolate(frame, [f0, f1], [0, 1], easing ? { ...clamp, easing } : clamp);
  const rot = (f0: number, ...l: string[]) => (frame >= f0 ? l.filter((s) => s.trim() !== "") : []);

  const acende = (f0: number) =>
    interpolate(frame, [f0 - 8, f0, f0 + 26, f0 + 46], [0, 1, 0.24, 0.12], clamp);

  const imp = useImpact(frame, fps, impactFrame, { shake: 3.0, pulse: 0.13, flashDur: 5 });

  const mundoParaTela = (x: number, y: number) => ({
    x: PAINEL.x + PAINEL.w / 2 - CAM.cx * CAM.sc + x * CAM.sc,
    y: PAINEL.y + PAINEL.h / 2 - CAM.cy * CAM.sc + y * CAM.sc,
  });
  const alvoCard = mundoParaTela(RAMO_X, CARD_Y);
  const alvoHumano = mundoParaTela(HUMANO_P.x, HUMANO_P.y);

  const mesaP = r(0, 7, SUCK);
  const varre = r(0, 30, OUT);

  const barraP = r(fTime, fTime + 16, OUT);
  const barraAcende = interpolate(frame, [fTime + 4, fTime + 14, fTime + 40], [0, 1, 0.34], clamp);

  const beat: Record<"cima" | "meio" | "baixo", number> =
    { cima: fAtendimento, baixo: fAssistencia, meio: fVendedor };
  const noP = (a: "cima" | "meio" | "baixo") => queda(frame, fps, beat[a] - 11);

  const arH = (i: number) => r(fAcesso + i * 3, fAcesso + 13 + i * 3, OUT);
  const arV = (i: number) => r(fAcesso + 8 + i * 3, fAcesso + 19 + i * 3, OUT);
  const arEntra = r(fAcesso + 16, Math.max(fBanco, fAcesso + 28), OUT);

  const rackP = r(fBanco, fBanco + 18, OUT);
  const rackMiolo = r(fBanco + 6, fBanco + 26, OUT);

  const pecaDes = r(fBanco + 2, fBanco + 12, OUT);
  const pecaDens = r(fBanco + 6, fBanco + 18, OUT);
  const pecaEnc = r(fBanco + 10, fBanco + 24, OUT);
  const fioCruza = r(fBanco + 14, fBanco + 30, OUT);

  const fichaBeat = [fNomes, fPrecos, fCores];
  const fichaP = (i: number) => queda(frame, fps, fichaBeat[i]! - 7);
  const balanco = fichaBeat.reduce((s, f0) => {
    const d = frame - f0;
    return d < 0 ? s : s + Math.sin(d / 4.6) * 3.0 * Math.exp(-d / 34);
  }, 0);

  const sobeP = r(fConectado, fConectado + 14, OUT);
  const cardP = queda(frame, fps, impactFrame - 12);
  const pilha = r(impactFrame, impactFrame + 12, OUT);
  const lacre = r(impactFrame + 6, impactFrame + 18);
  const humanoLiga = r(fHumanos - 10, fHumanos, OUT);
  const humanoP = queda(frame, fps, fHumanos - 12);
  const sinalT = frame >= fHumanos ? r(fHumanos, fHumanos + 20, OUT) : -1;
  const sinal = sinalT >= 0 && sinalT < 1 ? andar(CAMINHO, sinalT) : null;
  const camPico = { ...CAM, sc: CAM.sc * (1 + imp.pulse * 0.4) };

  const ALT = ["cima", "meio", "baixo"] as const;

  return (
    <AbsoluteFill style={{ background: transparent ? undefined : fundo }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <TrioDefs id={ID} />
        <KitDefs />
        <defs>
          <linearGradient id={`tf-varre-${ID}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={KIN.cyan} stopOpacity="0" />
            <stop offset="52%" stopColor={KIN.cyan} stopOpacity="0.34" />
            <stop offset="100%" stopColor={KIN.cyan} stopOpacity="0" />
          </linearGradient>
          <radialGradient id={`tf-lift-${ID}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={KIN.gold} stopOpacity="0.075" />
            <stop offset="60%" stopColor={KIN.gold} stopOpacity="0.028" />
            <stop offset="100%" stopColor={KIN.gold} stopOpacity="0" />
          </radialGradient>
        </defs>

        <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
          <Mesa p={mesaP} />
          <g clipPath={mesaClip(ID)}>
            <ellipse cx={PAINEL.x + PAINEL.w / 2} cy={PAINEL.y + PAINEL.h / 2}
                     rx={PAINEL.w * 0.6} ry={PAINEL.h * 0.72} fill={`url(#tf-lift-${ID})`}
                     opacity={mesaP} />
          </g>
          <rect x={PAINEL.x} y={PAINEL.y} width={PAINEL.w} height={PAINEL.h} rx={PAINEL.r}
                fill="none" stroke={KIN.cyan} strokeWidth={3.4}
                opacity={0.85 * mesaP * (1 - r(2, 18, OUT))} />
          {varre > 0 && varre < 1 && (
            <g clipPath={mesaClip(ID)}>
              <rect x={PAINEL.x} y={PAINEL.y - 220 + varre * (PAINEL.h + 220)}
                    width={PAINEL.w} height={220} fill={`url(#tf-varre-${ID})`} />
            </g>
          )}

          <g clipPath={mesaClip(ID)}>
            <g transform={camTransform(camPico)}>

              <Linha x1={RAMO_X} y1={ALTURAS.cima} x2={RAMO_X}
                     y2={ALTURAS.cima + (ALTURAS.baixo - ALTURAS.cima) * barraP}
                     cor={KIN.grid} peso={TRACO.medio} op={barraP > 0.004 ? 1 : 0} halo={0} />
              <Linha x1={RAMO_X} y1={ALTURAS.cima} x2={RAMO_X}
                     y2={ALTURAS.cima + (ALTURAS.baixo - ALTURAS.cima) * barraP}
                     cor={KIN.cyan} peso={TRACO.medio} op={0.78 * barraAcende} halo={0.3} />
              <Aresta de={{ x: RAMO_X, y: RACK_CY }} para={{ x: RACK_ESQ, y: RACK_CY }}
                      p={arEntra} cor={KIN.gold} peso={TRACO.medio} />

              {ALT.map((a) => {
                const rc = noRect(a);
                const k = ALTURA_ORDEM.indexOf(a);
                const g = r(1 + k * 2, 8 + k * 2) * 0.22;
                return g <= 0.004 ? null : (
                  <rect key={`gh${a}`} x={rc.x} y={rc.y} width={rc.w} height={rc.h} rx={NO.r}
                        fill="none" stroke={KIN.paper} strokeWidth={TRACO.medio} opacity={g} />
                );
              })}

              {ALT.map((a, i) => (
                <g key={`ar${a}`}>
                  <Aresta de={ancora(a, "dir")} para={{ x: RAMO_X, y: ALTURAS[a] }}
                          p={arH(i)} cor={TRIO[a].cor} peso={3.6} />
                  {a !== "meio" && (
                    <Aresta de={{ x: RAMO_X, y: ALTURAS[a] }} para={{ x: RAMO_X, y: RACK_CY }}
                            p={arV(i)} cor={TRIO[a].cor} peso={3.6} />
                  )}
                </g>
              ))}

              {rackP > 0.004 && (
                <g transform={rackT} opacity={cl(rackP * 1.8)}>
                  <Chassi corpo={rackP} barramento={rackP} trilho={rackP}
                          baias={[rackP, rackP, 0, rackP, rackP]}
                          miolo={rackMiolo} aceso={0.82} rompida={BAIA_MEIO} sw={3.6} />
                  <PecaNova i={BAIA_MEIO} desenho={pecaDes} densidade={pecaDens}
                            encaixe={pecaEnc} sw={3.2} id={`tf-peca-${ID}`} />
                  <Linha x1={baiaCentro(1).x} y1={baiaCentro(1).y}
                         x2={baiaCentro(1).x + (baiaCentro(3).x - baiaCentro(1).x) * fioCruza}
                         y2={baiaCentro(1).y} cor={KIN.cyan} peso={2.1}
                         op={fioCruza > 0.004 ? 1 : 0} halo={0.28} />
                </g>
              )}

              <g transform={`translate(${ANCORA_FICHA.x} ${ANCORA_FICHA.y}) scale(${FICHA_K})` +
                            ` translate(${-ANCORA_FICHA.x} ${-ANCORA_FICHA.y})`}>
                <g transform={`rotate(${balanco} ${ANCORA_FICHA.x} ${ANCORA_FICHA.y})`}>
                  {FICHAS.map((f, i) => (
                    <Ficha key={`fi${i}`}
                           de={i === 0 ? ANCORA_FICHA
                                       : { x: FICHAS[i - 1]!.x, y: FICHAS[i - 1]!.y + FICHA.h / 2 }}
                           x={f.x} y={f.y} p={fichaP(i)} balanco={0} cor={KIN.gold}
                           peso={3.2}>
                      {i === 0 && <Glifo nome="documento" cor={KIN.gold} tam={62} peso={1.9} />}
                      {i === 1 && <Glifo nome="moeda" cor={KIN.gold} tam={62} peso={1.9} />}
                      {i === 2 && (
                        <g>
                          <circle cx={-22} cy={0} r={14} fill={KIN.gold} fillOpacity={0.9} />
                          <circle cx={2} cy={0} r={14} fill={KIN.cyan} fillOpacity={0.9} />
                          <circle cx={26} cy={0} r={14} fill={KIN.green} fillOpacity={0.9} />
                        </g>
                      )}
                    </Ficha>
                  ))}
                </g>
              </g>

              <Aresta de={bifurcaXY("cima")} para={{ x: RAMO_X, y: CARD_Y + 54 }}
                      p={sobeP} cor={KIN.red} peso={3.4} />
              <Aresta de={{ x: 1470, y: CARD_Y }} para={{ x: HUMANO_P.x - HUMANO_P.w / 2, y: CARD_Y }}
                      p={humanoLiga} cor={KIN.paper} peso={3.2} />

              <NoAgente altura="cima" p={noP("cima")}
                        aceso={Math.max(acende(fAtendimento), acende(fHumanos))}
                        rotulo={rot(fAtendimento, rotAtend1, rotAtend2)} fonte={SANS}
                        filtro={`url(#tal-glow-${ID})`} />
              <NoAgente altura="baixo" p={noP("baixo")}
                        aceso={Math.max(acende(fAssistencia), acende(fHumanos))}
                        rotulo={rot(fAssistencia, rotAssist1, rotAssist2)} fonte={SANS}
                        filtro={`url(#tal-glow-${ID})`} />
              <NoAgente altura="meio" p={noP("meio")}
                        aceso={Math.max(acende(fVendedor), acende(fHumanos))}
                        rotulo={rot(fVendedor, rotVendedor)} fonte={SANS}
                        filtro={`url(#tal-glow-${ID})`} />

              <g transform={`translate(0 ${CARD_DY})`}>
                <CardCaso p={cardP} pilha={pilha} lacre={lacre} filtro={`url(#tal-glow-${ID})`} />
              </g>
              <Silhueta x={HUMANO_P.x} y={HUMANO_P.y} w={HUMANO_P.w} h={HUMANO_P.h}
                        p={humanoP} cor={KIN.paper} aceso={acende(fHumanos)}
                        filtro={`url(#tal-glow-${ID})`} />

              {sinal && (
                <>
                  <circle cx={sinal.x} cy={sinal.y} r={26} fill={KIN.cyan} opacity={0.16} />
                  <circle cx={sinal.x} cy={sinal.y} r={12} fill={KIN.cyan}
                          filter={`url(#tal-glowf-${ID})`} />
                </>
              )}
              {ALT.map((a) => (
                <Bolha key={`pu${a}`} de={ancora(a, "dir")} para={{ x: RAMO_X, y: ALTURAS[a] }}
                       t={r(fHumanos - 2, fHumanos + 10, SUCK)} cor={TRIO[a].cor} r={10}
                       filtro={`url(#tal-glowf-${ID})`} />
              ))}
            </g>
          </g>
        </g>
      </svg>

      <div style={{ position: "absolute", left: alvoHumano.x - 100, top: alvoHumano.y - 100, width: 200, height: 200 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={fHumanos + 14} colors={[KIN.paper, KIN.cyan]}
                  count={12} spread={120} />
      </div>
      <div style={{ position: "absolute", left: alvoCard.x - 100, top: alvoCard.y - 100, width: 200, height: 200 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.red, KIN.gold]}
                  count={12} spread={110} />
      </div>
      <Flash opacity={imp.flash} color={`${KIN.red}88`} at={`${alvoCard.x}px ${alvoCard.y}px`} />
      <span style={{ display: "none" }}>{durF}</span>
    </AbsoluteFill>
  );
};

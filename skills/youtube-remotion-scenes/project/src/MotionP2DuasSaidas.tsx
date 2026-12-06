import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Arco, pontoNoArco, Traco, useFade } from "./kitAgenda";
import { Bolha, Faixa, NoIA, Prateleira } from "./faixaEPrateleira";
import { Glifo } from "./glifosV2";
import { TRIO } from "./trioAgentesLoja";
import { FlashLocal } from "./zonaAgenda";

const T_ARCO = 17;

const rnd = (i: number, k: number) => {
  const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

const Chapa: React.FC<{
  id: string; x: number; y: number; w: number; h: number; op: number; feather: number; cor: string;
}> = ({ id, x, y, w, h, op, feather, cor }) =>
  op <= 0.005 ? null : (
    <g>
      <defs>
        <filter id={`${id}-fora`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={feather} />
        </filter>
        <filter id={`${id}-miolo`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={feather * 0.62} />
        </filter>
      </defs>
      <rect x={x} y={y} width={w} height={h} rx={feather * 1.6} fill={cor}
        opacity={op * 0.5} filter={`url(#${id}-fora)`} />
      <rect x={x + feather * 1.2} y={y + feather * 1.2}
        width={w - feather * 2.4} height={h - feather * 2.4}
        rx={feather * 1.6} fill={cor} opacity={op} filter={`url(#${id}-miolo)`} />
    </g>
  );

export const p2DuasSaidasSchema = z.object({
  durF: z.number().default(150),

  impactFrame: z.number().default(57),
  transparent: z.boolean().default(true),

  anchor: z.string().default("184,224,1036,976"),
  fadeOutF: z.number().default(18),
  chapaFeather: z.number().default(20),
  chapaCor: z.string().default(KIN.bg),

  fCerca: z.number().default(40),

  fAborta: z.number().default(48),

  fCartao: z.number().default(87),

  fLivre: z.number().default(108),

  faixaX: z.number().default(44),
  faixaY: z.number().default(590),
  faixaW: z.number().default(764),
  faixaH: z.number().default(104),

  laneBolha: z.number().default(666),
  lanePedido: z.number().default(618),
  cercaX: z.number().default(356),
  pedidoX0: z.number().default(60),
  pedidoX: z.number().default(328),
  pedidoR: z.number().default(26),
  noX: z.number().default(560),
  noY: z.number().default(420),
  noR: z.number().default(34),

  corteY: z.number().default(590),
  respostaDir: z.number().default(516),
  respostaW: z.number().default(156),
  respostaH: z.number().default(48),
  cotoW: z.number().default(40),
  prateleiraX0: z.number().default(170),
  prateleiraX1: z.number().default(430),
  prateleiraY: z.number().default(200),
  cartaoX: z.number().default(300),
  cartaoW: z.number().default(96),
  cartaoH: z.number().default(64),
  humanoX: z.number().default(710),
  humanoY: z.number().default(210),
  humanoTam: z.number().default(86),
  arcoTopoY: z.number().default(300),

  corConversa: z.string().default(KIN.cyan),
  corAgente: z.string().default(TRIO.meio.cor),
  corHumano: z.string().default(KIN.gold),
  corCorte: z.string().default(KIN.red),
  corMorta: z.string().default("#48525F"),

  rotulos: z.array(z.string()).default([]),
});
type Props = z.infer<typeof p2DuasSaidasSchema>;

const CAIXA_PADRAO: [number, number, number, number] = [184, 224, 1036, 976];

export const MotionP2DuasSaidas: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = (p.anchor || "").split(",").map((v) => Number(v.trim()));
  const caixa = (n.length === 4 && n.every(Number.isFinite) ? n : CAIXA_PADRAO) as
    [number, number, number, number];
  const fade = useFade(p.durF, p.fadeOutF);
  const fCorte = p.impactFrame;
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, fCorte, { shake: 3.8, pulse: 0.16 });

  const bateu = interpolate(frame - p.fCerca, [0, 3], [1, 0], clamp);
  const sx = shakeX + (frame >= p.fCerca && frame < p.fCerca + 3 ? Math.sin(frame * 3.3) * 2.4 * bateu : 0);
  const sy = shakeY + (frame >= p.fCerca && frame < p.fCerca + 3 ? Math.cos(frame * 2.9) * 2.4 * bateu : 0);

  const ent = (d: number) => interpolate(frame, [d, d + 6], [0, 1], { ...clamp, easing: OUT });
  const opChapa = ent(0) * fade;
  const opFaixa = ent(1) * fade;
  const opNo = ent(3) * fade;
  const opPrat = ent(5) * fade;
  const opSilh = ent(7) * fade;

  const corrida = p.faixaW - 96;
  const bolhas = Array.from({ length: 7 }, (_, i) => {
    const x = p.faixaX + ((frame * 3.2 + i * 112) % corrida);
    const borda = Math.min(1, (x - p.faixaX) / 46, (p.faixaX + corrida - x) / 46);
    return { i, x, op: Math.max(0, Math.min(1, borda)) };
  });

  const tPedido = interpolate(frame, [14, p.fCerca], [0, 1], { ...clamp, easing: OUT });
  const pedidoXAtual = p.pedidoX0 + (p.pedidoX - p.pedidoX0) * tPedido;
  const cercaAcende = interpolate(frame, [p.fCerca - 2, p.fCerca], [0, 1], { ...clamp, easing: SNAP });

  const cresc = interpolate(frame, [16, p.fAborta], [0, 1], { ...clamp, easing: OUT });
  const perdeFill = interpolate(frame, [p.fAborta, p.fAborta + 8], [1, 0], clamp);

  const desfaz = interpolate(frame, [p.fAborta + 2, p.fAborta + 18], [0, 1], { ...clamp, easing: SUCK });
  const respostaLarg = p.respostaW * cresc * (1 - desfaz) + p.cotoW * desfaz;
  const respL = p.respostaDir - respostaLarg;

  const tCorte = interpolate(frame, [fCorte - 2, fCorte], [0, 1], { ...clamp, easing: SNAP });

  const brilhoNo = interpolate(frame, [fCorte - 1, fCorte + 3], [1, 0.45], { ...clamp, easing: OUT });
  const pArco = interpolate(frame, [fCorte - 1, fCorte + T_ARCO], [0, 1], { ...clamp, easing: OUT });
  const acendeHum = interpolate(frame, [fCorte + 14, fCorte + 26], [0, 1], { ...clamp, easing: SNAP });
  const piscaHum = acendeHum > 0.9 ? 0.85 + 0.15 * Math.sin((frame - (fCorte + 34)) * 0.2) : acendeHum;

  const A: [number, number] = [p.noX, p.corteY];
  const C: [number, number] = [p.humanoX, p.humanoY + p.humanoTam / 2 + 6];

  const tCartao = interpolate(frame, [p.fCartao, p.fCartao + 21], [0, 1], { ...clamp, easing: SNAP });
  const cartaoYAlvo = p.prateleiraY - p.cartaoH / 2 - 4;
  const cartaoY = p.lanePedido + (cartaoYAlvo - p.lanePedido) * tCartao;
  const cartaoX = p.pedidoX + (p.cartaoX - p.pedidoX) * tCartao;
  const dobra = interpolate(frame, [p.fCartao, p.fCartao + 8], [0, 1], { ...clamp, easing: OUT });
  const vel = Math.abs(cartaoY - (p.lanePedido + (cartaoYAlvo - p.lanePedido)
    * interpolate(frame - 1, [p.fCartao, p.fCartao + 21], [0, 1], { ...clamp, easing: SNAP })));
  const noSuporte = tCartao > 0.98;

  const tArcoLivre = interpolate(frame, [p.fLivre - 2, p.fLivre - 2 + T_ARCO], [0, 1], clamp);
  const qArco = pontoNoArco(A, C, p.arcoTopoY, tArcoLivre);
  const opArcoLivre = interpolate(frame, [p.fLivre - 2, p.fLivre, p.fLivre + T_ARCO, p.fLivre + T_ARCO + 5],
    [0, 1, 1, 0], clamp);
  const tSobe = interpolate(frame, [p.fLivre, p.fLivre + 18], [0, 1], { ...clamp, easing: SUCK });
  const opSobe = interpolate(frame, [p.fLivre, p.fLivre + 3, p.fLivre + 18, p.fLivre + 23],
    [0, 1, 1, 0], clamp);
  const subiY = p.lanePedido + (cartaoYAlvo + p.cartaoH / 2 + 8 - p.lanePedido) * tSobe;

  const corteAbs = { x: caixa[0] + p.noX, y: caixa[1] + p.corteY };
  const cartaoAbs = { x: caixa[0] + p.cartaoX, y: caixa[1] + cartaoYAlvo };

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <GlowDefs id="p2ds-glow" std={4} />
        </defs>
        <g transform={`translate(${caixa[0] + sx} ${caixa[1] + sy})`}>
          <Chapa id="p2ds-chapa" x={8} y={78} w={836} h={656} op={opChapa}
            feather={p.chapaFeather} cor={p.chapaCor} />

          <g opacity={opPrat}>
            <Prateleira x0={p.prateleiraX0} x1={p.prateleiraX1} y={p.prateleiraY}
              cor={noSuporte ? p.corHumano : p.corMorta} op={noSuporte ? 0.9 : 0.72} sw={4} perna={14} />
          </g>

          <g opacity={opSilh}>
            {acendeHum > 0.02 && (
              <circle cx={p.humanoX} cy={p.humanoY} r={p.humanoTam * 0.92}
                fill={p.corHumano} opacity={0.10 * acendeHum} />
            )}
            <Glifo nome="silhueta" cor={acendeHum > 0.02 ? p.corHumano : "#94A1B0"}
              tam={p.humanoTam * (1 + 0.12 * acendeHum)} x={p.humanoX} y={p.humanoY}
              peso={2.1 + 1.5 * acendeHum} opacidade={0.62 + 0.38 * piscaHum} />
            {acendeHum > 0.02 && (
              <circle cx={p.humanoX} cy={p.humanoY} r={p.humanoTam * 0.86} fill="none"
                stroke={p.corHumano} strokeWidth={2.6} opacity={0.55 * acendeHum} />
            )}
          </g>

          <g opacity={opFaixa}>
            <Faixa x={p.faixaX} y={p.faixaY} w={p.faixaW} h={p.faixaH} cor={p.corConversa}
              vivo={1} rx={30} sw={3} ticks={7} passo={112} tickOff={56} inset={20} />
            {bolhas.map((b) => b.op <= 0.02 ? null : (
              <Bolha key={b.i} x={b.x} y={p.laneBolha} cor={p.corConversa} op={0.62 * b.op}
                w={76} h={34} rx={11} sw={2.4} />
            ))}
          </g>

          <g opacity={opNo}>
            <Traco x1={p.noX} y1={p.corteY} x2={p.noX} y2={p.noY + p.noR + 6}
              p={interpolate(frame, [2, 10], [0, 1], { ...clamp, easing: OUT })} w={3}
              cor={tCorte > 0.5 ? p.corMorta : p.corConversa}
              dash={tCorte > 0.5 ? "9 9" : undefined}
              opacity={tCorte > 0.5 ? 0.55 : 0.9} halo={tCorte <= 0.5} />
          </g>

          {tCorte > 0.01 && (
            <g opacity={fade}>
              <line x1={p.noX} y1={p.corteY - 32 * tCorte} x2={p.noX} y2={p.corteY + 32 * tCorte}
                stroke={p.corCorte} strokeWidth={5} strokeLinecap="round"
                opacity={interpolate(frame - fCorte, [0, 6, 30], [1, 1, 0.6], clamp)} />
            </g>
          )}

          {pArco > 0.005 && (
            <g opacity={fade}>
              <Arco a={A} c={C} topoY={p.arcoTopoY} p={pArco} w={9} cor={p.corHumano} opacity={0.16} />
              <Arco a={A} c={C} topoY={p.arcoTopoY} p={pArco} w={3} cor={p.corHumano} />
            </g>
          )}

          <g opacity={opNo * brilhoNo}>
            <NoIA x={p.noX} y={p.noY} cor={p.corAgente} r={p.noR} esc={1 + pulse * 0.4}
              opAresta={frame < fCorte ? 0.74 + 0.26 * Math.abs(Math.sin(frame * 0.29)) : 1}
              opNucleo={1} glow="url(#p2ds-glow)" sw={3} />
          </g>

          {cresc > 0.02 && (
            <g opacity={opNo}>
              <rect x={respL} y={p.noY - p.respostaH / 2} width={respostaLarg} height={p.respostaH}
                rx={16} fill={p.corAgente} opacity={0.16 * perdeFill * (1 - desfaz)} />
              <rect x={respL} y={p.noY - p.respostaH / 2} width={respostaLarg} height={p.respostaH}
                rx={16} fill="none" stroke={p.corAgente} strokeWidth={2.6}
                opacity={0.85 * (1 - desfaz)} />
              <rect x={respL} y={p.noY - p.respostaH / 2} width={respostaLarg} height={p.respostaH}
                rx={16} fill="none" stroke={p.corCorte} strokeWidth={3.2} opacity={0.3 * desfaz} />
            </g>
          )}
          <g opacity={opNo}>
            {Array.from({ length: 16 }, (_, i) => {
              const t = interpolate(frame, [p.fAborta + 2 + (i % 5) * 2, p.fAborta + 26 + (i % 5) * 2],
                [0, 1], { ...clamp, easing: SUCK });
              if (t <= 0 || t >= 1) return null;
              const x0 = p.respostaDir - p.respostaW * (0.1 + 0.85 * rnd(i, 1));
              const y0 = p.noY + (rnd(i, 2) - 0.5) * p.respostaH * 0.7;
              const y = y0 + (p.laneBolha - 14 - y0) * t;
              const op = interpolate(t, [0, 0.15, 1], [0, 0.9, 0], clamp);
              const est = 1 + 2.6 * t;
              return (
                <ellipse key={i} cx={x0 + (rnd(i, 3) - 0.5) * 26 * t} cy={y} rx={3} ry={3 * est}
                  fill={p.corAgente} opacity={op} />
              );
            })}
          </g>

          <g opacity={opFaixa}>
            <line x1={p.cercaX} y1={p.faixaY - 6} x2={p.cercaX} y2={p.faixaY + p.faixaH + 6}
              stroke={cercaAcende > 0.5 ? p.corHumano : p.corMorta} strokeDasharray="7 9"
              strokeWidth={2.6 + 1.4 * cercaAcende} opacity={0.35 + 0.55 * cercaAcende} />
          </g>

          {frame >= 12 && (
            <g opacity={opFaixa}>
              {frame < p.fCartao + 2 && (
                <g transform={`translate(${pedidoXAtual} ${p.lanePedido}) scale(${1 - dobra})`}
                  opacity={1 - dobra}>
                  <polygon
                    points={Array.from({ length: 5 }, (_, k) => {
                      const a = -Math.PI / 2 + (k / 5) * Math.PI * 2;
                      return `${(Math.cos(a) * p.pedidoR).toFixed(1)},${(Math.sin(a) * p.pedidoR).toFixed(1)}`;
                    }).join(" ")}
                    fill="none" stroke={p.corHumano} strokeWidth={3} strokeLinejoin="round" />
                </g>
              )}
              {dobra > 0.02 && (
                <g transform={`translate(${cartaoX} ${cartaoY}) rotate(${6 * tCartao})`} opacity={dobra}>
                  {vel > 1.2 && (
                    <rect x={-p.cartaoW / 2} y={-p.cartaoH / 2 + vel * 0.9} width={p.cartaoW}
                      height={p.cartaoH} rx={8} fill="none" stroke={p.corHumano} strokeWidth={2}
                      opacity={0.22} />
                  )}
                  <rect x={-p.cartaoW / 2} y={-p.cartaoH / 2} width={p.cartaoW} height={p.cartaoH}
                    rx={8} fill={p.corHumano} opacity={0.2} />
                  <rect x={-p.cartaoW / 2} y={-p.cartaoH / 2} width={p.cartaoW} height={p.cartaoH}
                    rx={8} fill="none" stroke={p.corHumano} strokeWidth={3} />
                  <Glifo nome="lacre" cor={p.corHumano} tam={38} x={0} y={0} peso={2.2}
                    opacidade={0.95} />
                </g>
              )}
            </g>
          )}

          {opArcoLivre > 0.02 && (
            <g opacity={opFaixa * opArcoLivre}>
              <circle cx={qArco.x} cy={qArco.y} r={13} fill={p.corHumano} opacity={0.22} />
              <circle cx={qArco.x} cy={qArco.y} r={6} fill={p.corHumano} />
            </g>
          )}
          {opSobe > 0.02 && (
            <g opacity={opFaixa * opSobe}>
              <circle cx={p.cartaoX} cy={subiY} r={13} fill={p.corConversa} opacity={0.22} />
              <circle cx={p.cartaoX} cy={subiY} r={6} fill={p.corConversa} />
            </g>
          )}
        </g>
      </svg>

      <div style={{ position: "absolute", left: corteAbs.x, top: corteAbs.y, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={fCorte} colors={[p.corCorte, p.corHumano]}
          count={14} spread={140} />
      </div>
      <div style={{ position: "absolute", left: cartaoAbs.x, top: cartaoAbs.y, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.fCartao + 21} colors={[p.corHumano, p.corConversa]}
          count={8} spread={82} />
      </div>
      <FlashLocal x={corteAbs.x} y={corteAbs.y} r={190} opacity={flash * 0.72 * fade} color={p.corCorte} />
    </AbsoluteFill>
  );
};

export const p2DuasSaidasDefaults: Props = {
  durF: 150,
  impactFrame: 57,
  transparent: true,
  anchor: "184,224,1036,976",
  fadeOutF: 18,
  chapaFeather: 20,
  chapaCor: KIN.bg,
  fCerca: 40,
  fAborta: 48,
  fCartao: 87,
  fLivre: 108,
  faixaX: 44, faixaY: 590, faixaW: 764, faixaH: 104,
  laneBolha: 666, lanePedido: 618,
  cercaX: 356, pedidoX0: 60, pedidoX: 328, pedidoR: 26,
  noX: 560, noY: 420, noR: 34, corteY: 590,
  respostaDir: 516, respostaW: 156, respostaH: 48, cotoW: 40,
  prateleiraX0: 170, prateleiraX1: 430, prateleiraY: 200,
  cartaoX: 300, cartaoW: 96, cartaoH: 64,
  humanoX: 710, humanoY: 210, humanoTam: 86, arcoTopoY: 300,
  corConversa: KIN.cyan,
  corAgente: TRIO.meio.cor,
  corHumano: KIN.gold,
  corCorte: KIN.red,
  corMorta: "#48525F",
  rotulos: [],
};

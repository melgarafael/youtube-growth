import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, Ricochet, SUCK, useImpact, Vignette } from "./fx";
import { Rot } from "./kitB3";

export const quatroTimesSchema = z.object({
  durF: z.number(),
  fVendas: z.number(),
  fFormaCerta: z.number(),
  fEncaixar: z.number(),
  fCta: z.number(),
  fArgumentos: z.number(),
  fVender: z.number(),
  fProduto: z.number(),
  fProducao: z.number(),
  fProduz: z.number(),
  fPecas: z.number(),
  telas: z.array(z.number()),
  fVideos: z.number(),
  estacoes: z.array(z.number()),
  estacoesRotulos: z.array(z.string()),
  fSai: z.number(),
  fFim: z.number(),
  rotuloVendas: z.string(),
  rotuloCta: z.string(),
  rotuloProducao: z.string(),
});
export type QuatroTimesProps = z.infer<typeof quatroTimesSchema>;

export const quatroTimesDefaults: QuatroTimesProps = {
  durF: 558,
  fVendas: 25,
  fFormaCerta: 64,
  fEncaixar: 87,
  fCta: 99,
  fArgumentos: 131,
  fVender: 199,
  fProduto: 219,
  fProducao: 266,
  fProduz: 286,
  fPecas: 305,
  telas: [332, 350, 370],
  fVideos: 403,
  estacoes: [434, 459, 479, 497],
  estacoesRotulos: ["ANIMAÇÃO", "ROTEIRO", "EDIÇÃO", ""],
  fSai: 520,
  fFim: 549,
  rotuloVendas: "VENDAS",
  rotuloCta: "CTA",
  rotuloProducao: "PRODUÇÃO",
};

const TL = { x1: 420, x2: 1480, y: 320, h: 96 };
const SLOT = 1130;
const SW = 190;
const TAG = { x: 1700, y: 320 };
const BELT = { x1: 380, x2: 1400, y: 900 };
const EST = [560, 780, 1000, 1220];
const TELAS = [
  { x: 1690, y: 690, w: 250, h: 150 },
  { x: 1620, y: 910, w: 96, h: 170 },
  { x: 1770, y: 910, w: 96, h: 170 },
];
const IO = Easing.inOut(Easing.cubic);

const Pessoa: React.FC<{ x: number; y: number; cor: string; f: number; i: number }> = ({ x, y, cor, f, i }) => (
  <g transform={`translate(${x} ${y + Math.sin(f * 0.13 + i * 2) * 4}) scale(0.62)`}>
    <circle cx={0} cy={-38} r={26} fill={`${cor}22`} stroke={cor} strokeWidth={6} />
    <path d="M -46 56 Q -46 0 0 0 Q 46 0 46 56 Z" fill={`${cor}22`} stroke={cor} strokeWidth={6}
          strokeLinejoin="round" />
  </g>
);

const IconeEstacao: React.FC<{ i: number; cor: string; f: number }> = ({ i, cor, f }) => {
  if (i === 0) {

    const t = (f * 0.05) % 1;
    return (
      <>
        <path d="M -44 22 Q 0 -70 44 22" fill="none" stroke={cor} strokeWidth={3} strokeDasharray="5 8" opacity={0.6} />
        <circle cx={-44 + 88 * t} cy={22 - Math.sin(t * Math.PI) * 46} r={13} fill={`${cor}55`} stroke={cor}
                strokeWidth={4} />
      </>
    );
  }
  if (i === 1) {

    return (
      <>
        <rect x={-30} y={-40} width={60} height={76} rx={6} fill="none" stroke={cor} strokeWidth={4} />
        {[-22, -6, 10].map((y, k) => (
          <line key={k} x1={-18} y1={y} x2={18 - k * 8} y2={y} stroke={cor} strokeWidth={4} strokeLinecap="round" />
        ))}
      </>
    );
  }
  if (i === 2) {

    const c = Math.sin(f * 0.2) * 5;
    return (
      <>
        <rect x={-46} y={-16} width={40 - c} height={34} rx={5} fill="none" stroke={cor} strokeWidth={4} />
        <rect x={6 + c} y={-16} width={40 - c} height={34} rx={5} fill="none" stroke={cor} strokeWidth={4} />
        <line x1={0} y1={-44} x2={0} y2={40} stroke={KIN.paper} strokeWidth={4} strokeLinecap="round" />
      </>
    );
  }

  const u = Math.sin(f * 0.22) * 5;
  return (
    <>
      <path d={`M 0 ${18 + u} L 0 ${-36 + u} M -22 ${-14 + u} L 0 ${-38 + u} L 22 ${-14 + u}`} fill="none" stroke={cor}
            strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M -40 16 L -40 36 L 40 36 L 40 16" fill="none" stroke={cor} strokeWidth={4} strokeLinecap="round"
            strokeLinejoin="round" />
    </>
  );
};

export const MotionQuatroTimes: React.FC<QuatroTimesProps> = (p) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = (at: number, d = 10) =>
    spring({ frame: f - at, fps, config: { damping: d, mass: 0.5, stiffness: 200 } });
  const on = (at: number, d = 8) => interpolate(f, [at, at + d], [0, 1], clamp);

  const iCta = useImpact(f, fps, p.fCta, { shake: 3.4 });
  const iProd = useImpact(f, fps, p.fProduto, { shake: 2.4 });
  const iFim = useImpact(f, fps, p.fFim, { shake: 4 });
  const sx = iCta.shakeX + iProd.shakeX + iFim.shakeX;
  const sy = iCta.shakeY + iProd.shakeY + iFim.shakeY;

  const vend = on(p.fVendas, 6);
  const tCor = vend > 0.5 ? KIN.gold : KIN.ink;
  const slot = on(p.fFormaCerta, 10);
  const ctaY = interpolate(f, [p.fEncaixar, p.fCta], [-190, 0], { ...clamp, easing: SUCK });
  const ctaIn = f >= p.fCta;
  const head = TL.x1 + ((f * 2.4) % (TL.x2 - TL.x1));
  const venda = interpolate(f, [p.fVender, p.fProduto], [0, 1], { ...clamp, easing: IO });
  const prodOn = f >= p.fProduto;
  const topDim = 1 - 0.5 * on(p.fProducao, 14);

  const prod = on(p.fProducao, 6);
  const bCor = prod > 0.5 ? KIN.cyan : KIN.ink;
  const liga = on(p.fProduz, 8);
  const roll = f * (0.06 + 0.2 * liga);

  const vx = interpolate(
    f,
    [p.fVideos, ...p.estacoes, p.fSai],
    [BELT.x1 + 20, ...EST, BELT.x2 + 10],
    clamp,
  );
  const feito = p.estacoes.filter((e) => f >= e).length;
  const saiu = interpolate(f, [p.fSai, p.fFim], [0, 1], { ...clamp, easing: IO });
  const fim = f >= p.fFim;

  const clips = [
    { x: TL.x1, w: 190 }, { x: TL.x1 + 202, w: 210 }, { x: TL.x1 + 424, w: 180 },
    { x: SLOT + SW / 2 + 6, w: TL.x2 - SLOT - SW / 2 - 6 },
  ];

  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <Vignette color={fim ? KIN.green : KIN.gold} />
      <svg viewBox="0 0 1920 1080" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="qtGlow" filterUnits="userSpaceOnUse" x={-200} y={-200} width={2320} height={1480}>
            <feGaussianBlur stdDeviation={5} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g transform={`translate(${sx} ${sy})`}>
          <g filter="url(#qtGlow)">
            <g opacity={topDim}>
              <line x1={90} y1={500} x2={1830} y2={500} stroke={tCor} strokeWidth={4} opacity={0.5} />
              {f >= p.fVendas ? (
                <>
                  <Pessoa x={170} y={330} cor={KIN.gold} f={f} i={0} />
                  <Pessoa x={270} y={330} cor={KIN.gold} f={f} i={1} />
                </>
              ) : null}
              {clips.map((c, i) => (
                <rect key={i} x={c.x} y={TL.y - TL.h / 2} width={c.w} height={TL.h} rx={10} fill={`${tCor}12`}
                      stroke={tCor} strokeWidth={4} />
              ))}
              {Array.from({ length: 44 }, (_, i) => {
                const x = TL.x1 + 12 + i * 24;
                const a = 8 + 16 * Math.abs(Math.sin(i * 1.3 + f * 0.08));
                return <line key={i} x1={x} y1={TL.y + 92 - a} x2={x} y2={TL.y + 92 + a} stroke={tCor} strokeWidth={4}
                             strokeLinecap="round" opacity={0.45} />;
              })}
              <line x1={head} y1={TL.y - 78} x2={head} y2={TL.y + 124} stroke={KIN.red} strokeWidth={4} />
              <path d={`M ${head - 12} ${TL.y - 92} L ${head + 12} ${TL.y - 92} L ${head} ${TL.y - 74} Z`} fill={KIN.red} />
              {slot > 0 && !ctaIn ? (
                <rect x={SLOT - SW / 2} y={TL.y - TL.h / 2} width={SW} height={TL.h} rx={10} fill="none"
                      stroke={KIN.paper} strokeWidth={4} strokeDasharray="12 10"
                      opacity={slot * (0.55 + 0.45 * Math.sin(f * 0.35))} />
              ) : null}
              {f >= p.fEncaixar ? (
                <g transform={`translate(${SLOT} ${TL.y + ctaY}) scale(${1 + iCta.pulse})`}>
                  <rect x={-SW / 2} y={-TL.h / 2} width={SW} height={TL.h} rx={10}
                        fill={`${prodOn ? KIN.green : KIN.gold}33`} stroke={prodOn ? KIN.green : KIN.gold}
                        strokeWidth={6} />
                </g>
              ) : null}
              {[0, 1, 2].map((i) => {
                const at = p.fArgumentos + i * 9;
                if (f < at) return null;
                const x = TL.x1 + 105 + i * 250;
                return (
                  <g key={i} transform={`translate(${x} ${TL.y - 150}) scale(${sp(at)})`}>
                    <path d="M -80 -38 L 80 -38 Q 92 -38 92 -26 L 92 22 Q 92 34 80 34 L 10 34 L -6 58 L -14 34 L -80 34 Q -92 34 -92 22 L -92 -26 Q -92 -38 -80 -38 Z"
                          fill={`${KIN.gold}12`} stroke={KIN.gold} strokeWidth={4} strokeLinejoin="round" />
                    <line x1={-64} y1={-12} x2={64 - i * 22} y2={-12} stroke={KIN.gold} strokeWidth={4} strokeLinecap="round" />
                    <line x1={-64} y1={10} x2={20 + i * 10} y2={10} stroke={KIN.gold} strokeWidth={4} strokeLinecap="round"
                          opacity={0.6} />
                  </g>
                );
              })}
              <line x1={TL.x2 + 10} y1={TL.y} x2={TAG.x - 100} y2={TL.y} stroke={prodOn ? KIN.green : KIN.grid}
                    strokeWidth={4} strokeDasharray="6 10" />
              {venda > 0 && venda < 1 ? (
                <circle cx={SLOT + (TAG.x - 100 - SLOT) * venda} cy={TL.y - 70 * Math.sin(venda * Math.PI)} r={14}
                        fill={KIN.green} />
              ) : null}
              {prodOn
                ? [0, 1].map((i) => {
                    const t = ((f - p.fProduto) * 0.035 + i / 2) % 1;
                    return <circle key={i} cx={TL.x2 + 10 + (TAG.x - 110 - TL.x2) * t} cy={TL.y} r={8} fill={KIN.green}
                                   opacity={Math.sin(t * Math.PI)} />;
                  })
                : null}
              <g transform={`translate(${TAG.x} ${TAG.y}) scale(${1 + iProd.pulse * 1.2}) rotate(${prodOn ? -8 + Math.sin(f * 0.1) * 3 : 0})`}>
                <path d="M -100 0 L -58 -70 L 100 -70 L 100 70 L -58 70 Z" fill={prodOn ? `${KIN.green}26` : "none"}
                      stroke={prodOn ? KIN.green : tCor} strokeWidth={5} strokeLinejoin="round" />
                <circle cx={-56} cy={0} r={11} fill="none" stroke={prodOn ? KIN.green : tCor} strokeWidth={4} />
                <rect x={-18} y={-34} width={84} height={68} rx={6} fill="none" stroke={prodOn ? KIN.green : tCor}
                      strokeWidth={4} />
                <line x1={-18} y1={-10} x2={66} y2={-10} stroke={prodOn ? KIN.green : tCor} strokeWidth={3} />
              </g>
            </g>

            {f >= p.fProducao ? (
              <>
                <Pessoa x={170} y={830} cor={KIN.cyan} f={f} i={2} />
                <Pessoa x={270} y={830} cor={KIN.cyan} f={f} i={3} />
              </>
            ) : null}
            <rect x={BELT.x1 - 30} y={BELT.y + 44} width={BELT.x2 - BELT.x1 + 60} height={44} rx={22} fill="none"
                  stroke={bCor} strokeWidth={4} opacity={0.5 + 0.5 * prod} />
            {Array.from({ length: 13 }, (_, i) => {
              const x = BELT.x1 + i * 85;
              return (
                <g key={i} transform={`translate(${x} ${BELT.y + 66}) rotate(${(roll * 57) % 360})`}
                   opacity={0.5 + 0.5 * prod}>
                  <circle r={13} fill="none" stroke={bCor} strokeWidth={3} />
                  <line x1={-13} y1={0} x2={13} y2={0} stroke={bCor} strokeWidth={3} />
                </g>
              );
            })}
            {f >= p.fPecas && f < p.fVideos + 10
              ? [0, 1, 2].map((i) => (
                  <rect key={i} x={BELT.x1 - 10 + i * 46} y={BELT.y - 10 - i * 4} width={38} height={50} rx={5} fill="none"
                        stroke={KIN.paper} strokeWidth={3}
                        opacity={on(p.fPecas + i * 5) * (1 - on(p.fVideos, 10))}
                        transform={`rotate(${-8 + i * 8} ${BELT.x1 + 10 + i * 46} ${BELT.y + 15})`} />
                ))
              : null}
            {EST.map((x, i) => {
              const ativa = f >= p.estacoes[i];
              const cor = ativa ? KIN.gold : bCor;
              const k = ativa ? 1 + 0.12 * Math.sin(Math.min(1, sp(p.estacoes[i], 8)) * Math.PI) : 1;
              return (
                <g key={i} transform={`translate(${x} ${BELT.y - 130}) scale(${k})`} opacity={0.45 + 0.55 * (ativa ? 1 : prod * 0.6)}>
                  <path d="M -84 170 L -84 -40 Q -84 -64 -60 -64 L 60 -64 Q 84 -64 84 -40 L 84 170" fill="none"
                        stroke={cor} strokeWidth={5} strokeLinejoin="round" />
                  <IconeEstacao i={i} cor={cor} f={f} />
                </g>
              );
            })}
            {f >= p.fVideos && saiu < 0.25 ? (
              <g transform={`translate(${vx} ${BELT.y - 4}) scale(${sp(p.fVideos)})`}>
                <rect x={-58} y={-38} width={116} height={76} rx={9}
                      fill={KIN.bg} stroke={feito >= 4 ? KIN.green : feito > 0 ? KIN.gold : KIN.paper} strokeWidth={5} />
                <path d="M -12 -16 L 18 0 L -12 16 Z" fill={feito > 0 ? KIN.gold : "none"} stroke={KIN.paper}
                      strokeWidth={4} strokeLinejoin="round" />
                {Array.from({ length: feito }, (_, i) => (
                  <circle key={i} cx={-40 + i * 14} cy={26} r={4} fill={KIN.gold} />
                ))}
              </g>
            ) : null}
            {TELAS.map((t, i) => {
              const nasc = sp(p.telas[i]);
              if (f < p.telas[i]) return null;
              const cor = fim ? KIN.green : KIN.cyan;
              const cx = BELT.x2 + 10 + (t.x - BELT.x2 - 10) * saiu;
              const cy = BELT.y - 4 + (t.y - BELT.y + 4) * saiu - Math.sin(saiu * Math.PI) * 40;
              return (
                <g key={i}>
                  <g transform={`translate(${t.x} ${t.y}) scale(${nasc * (1 + iFim.pulse * 0.6)})`}>
                    <rect x={-t.w / 2} y={-t.h / 2} width={t.w} height={t.h} rx={14} fill={fim ? `${KIN.green}22` : "none"}
                          stroke={cor} strokeWidth={5} />
                    {fim ? (
                      <path d="M -14 -20 L 22 0 L -14 20 Z" fill={`${KIN.green}66`} stroke={KIN.green} strokeWidth={4}
                            strokeLinejoin="round" />
                    ) : (
                      <line x1={-t.w / 2 + 16} y1={t.h / 2 - 16} x2={t.w / 2 - 16} y2={t.h / 2 - 16} stroke={cor}
                            strokeWidth={3} opacity={0.3 + 0.4 * Math.abs(Math.sin(f * 0.1 + i))} />
                    )}
                  </g>
                  {saiu > 0 && saiu < 1 ? (
                    <rect x={cx - 26} y={cy - 18} width={52} height={36} rx={6} fill={`${KIN.gold}55`} stroke={KIN.gold}
                          strokeWidth={4} />
                  ) : null}
                </g>
              );
            })}
          </g>

          <Rot t={p.rotuloVendas} x={100} y={170} fs={64} fill={KIN.gold} o={on(p.fVendas, 5) * topDim} />
          <Rot t={p.rotuloCta} x={SLOT} y={TL.y + ctaY} fs={54} anchor="middle" fill={KIN.paper}
               o={on(p.fEncaixar, 4) * topDim} />
          <Rot t={p.rotuloProducao} x={100} y={580} fs={64} fill={KIN.cyan} o={on(p.fProducao, 5)} />
          {EST.map((x, i) => (
            <Rot key={i} t={p.estacoesRotulos[i] ?? ""} x={x} y={BELT.y - 232} fs={36} anchor="middle" fill={KIN.gold}
                 o={on(p.estacoes[i], 5)} />
          ))}
        </g>
      </svg>

      {ctaIn && f < p.fCta + 30 ? (
        <div style={{ position: "absolute", left: SLOT, top: TL.y, width: 0, height: 0 }}>
          <Ricochet frame={f} fps={fps} impactFrame={p.fCta} colors={[KIN.gold, KIN.paper]} count={12} spread={150} />
        </div>
      ) : null}
      {fim ? (
        <div style={{ position: "absolute", left: 1690, top: 800, width: 0, height: 0 }}>
          <Ricochet frame={f} fps={fps} impactFrame={p.fFim} colors={[KIN.green, KIN.cyan]} count={14} spread={200} />
        </div>
      ) : null}
      {iCta.flash > 0.004 ? <Flash opacity={iCta.flash * 0.6} color={KIN.gold} at="59% 30%" /> : null}
      {iProd.flash > 0.004 ? <Flash opacity={iProd.flash * 0.5} color={KIN.green} at="88% 30%" /> : null}
      {iFim.flash > 0.004 ? <Flash opacity={iFim.flash * 0.7} color={KIN.green} at="88% 74%" /> : null}
    </AbsoluteFill>
  );
};

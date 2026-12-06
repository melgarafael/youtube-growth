import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, useImpact, Vignette } from "./fx";
import { Rot } from "./kitB3";

export const afiliadoProdutoFisicoSchema = z.object({
  durF: z.number(),
  fAfiliacao: z.number(),
  fFisico: z.number(),
  fCanal: z.number(),
  fConteudo: z.number(),
  fDicas: z.number(),
  fCozinhar: z.number(),
  fEspaco: z.number(),
  fOrganizacao: z.number(),
  fBoneco: z.number(),
  fPersonagem: z.number(),
  fAfiliar: z.number(),
  fLinks: z.number(),
  fLink1: z.number(),
  fLink2: z.number(),
  fVender: z.number(),
  fProdutos: z.number(),
  fAfiliado: z.number(),
  rotuloDicas: z.string(),
  rotuloPersonagem: z.string(),
  rotuloLink: z.string(),
  rotuloAfiliado: z.string(),
});
export type AfiliadoProdutoFisicoProps = z.infer<typeof afiliadoProdutoFisicoSchema>;

export const afiliadoProdutoFisicoDefaults: AfiliadoProdutoFisicoProps = {
  durF: 526,
  fAfiliacao: 47,
  fFisico: 75,
  fCanal: 124,
  fConteudo: 148,
  fDicas: 173,
  fCozinhar: 218,
  fEspaco: 275,
  fOrganizacao: 301,
  fBoneco: 349,
  fPersonagem: 364,
  fAfiliar: 406,
  fLinks: 418,
  fLink1: 428,
  fLink2: 450,
  fVender: 464,
  fProdutos: 475,
  fAfiliado: 508,
  rotuloDicas: "DICAS PARA CASA",
  rotuloPersonagem: "PERSONAGEM",
  rotuloLink: "LINK",
  rotuloAfiliado: "AFILIADO",
};

const TX = 480, TY = 70, TW = 960, TH = 540;
const BY = 930;
const LX = 330, RX = 1590;
const A1 = { x: 760, y: TY + TH }, A2 = { x: 1160, y: TY + TH };
const E1 = { x: LX + 80, y: BY - 70 }, E2 = { x: RX - 80, y: BY - 70 };

const Corrente: React.FC<{
  a: { x: number; y: number }; b: { x: number; y: number }; t: number; cor: string; f: number;
}> = ({ a, b, t, cor, f }) => {
  const dx = b.x - a.x, dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const n = Math.floor(len / 44);
  const vis = Math.round(n * t);
  return (
    <g transform={`translate(${a.x} ${a.y}) rotate(${ang})`}>
      {Array.from({ length: vis }, (_, i) => (
        <rect key={i} x={i * 44} y={i % 2 ? -8 : -13} width={58} height={i % 2 ? 16 : 26} rx={13}
              fill="none" stroke={cor} strokeWidth={4}
              opacity={0.55 + 0.45 * Math.max(0, Math.sin(f * 0.18 - i * 0.7))} />
      ))}
    </g>
  );
};

const Caixa: React.FC<{ x: number; y: number; s: number; cor: string }> = ({ x, y, s, cor }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-85} y={-65} width={170} height={130} rx={8} fill={`${cor}14`} stroke={cor} strokeWidth={4} />
    <line x1={-85} y1={-25} x2={85} y2={-25} stroke={cor} strokeWidth={3} />
    <rect x={-16} y={-65} width={32} height={62} fill="none" stroke={cor} strokeWidth={3} />
    <line x1={-60} y1={35} x2={-10} y2={35} stroke={cor} strokeWidth={3} opacity={0.6} strokeLinecap="round" />
  </g>
);

const Moeda: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <circle r={20} fill={`${KIN.green}33`} stroke={KIN.green} strokeWidth={4} />
    <line x1={0} y1={-9} x2={0} y2={9} stroke={KIN.green} strokeWidth={4} strokeLinecap="round" />
  </g>
);

export const MotionAfiliadoProdutoFisico: React.FC<AfiliadoProdutoFisicoProps> = (p) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = (at: number, d = 10) =>
    spring({ frame: f - at, fps, config: { damping: d, mass: 0.5, stiffness: 200 } });
  const on = (at: number, d = 8) => interpolate(f, [at, at + d], [0, 1], clamp);

  const iCanal = useImpact(f, fps, p.fCanal, { shake: 2 });
  const iBon = useImpact(f, fps, p.fBoneco, { shake: 2.4 });
  const iFim = useImpact(f, fps, p.fAfiliado, { shake: 4 });
  const sx = iCanal.shakeX + iBon.shakeX + iFim.shakeX;
  const sy = iCanal.shakeY + iBon.shakeY + iFim.shakeY;

  const canal = on(p.fCanal, 6);
  const telaCor = canal > 0.5 ? KIN.gold : KIN.ink;
  const split = on(p.fAfiliar, 12);
  const l1 = interpolate(f, [p.fLinks, p.fLink1], [0, 1], { ...clamp, easing: OUT });
  const l2 = interpolate(f, [p.fLink1 + 6, p.fLink2], [0, 1], { ...clamp, easing: OUT });
  const cx1 = interpolate(sp(p.fLink1, 13), [0, 1], [960, LX]);
  const vende = on(p.fVender, 6);
  const fim = f >= p.fAfiliado;
  const boxCor = vende > 0.5 ? KIN.green : KIN.gold;
  const breath = 1 + 0.03 * Math.sin(f * 0.12);

  const bon = sp(p.fBoneco, 9);
  const bob = Math.sin(f * 0.14) * 6;
  const braco = -18 + Math.sin(f * 0.2) * 10;

  const objs = [
    { at: p.fCozinhar, x: 990 },
    { at: p.fEspaco, x: 1160 },
    { at: p.fOrganizacao, x: 1330 },
  ];
  const OY = 370;

  const moedas = (a: { x: number; y: number }, e: { x: number; y: number }, at: number) =>
    f < at ? null : Array.from({ length: 3 }, (_, i) => {
      const t = (((f - at) * 0.028 + i / 3) % 1);
      if (f - at < i * 12) return null;
      return <Moeda key={i} x={e.x + (a.x - e.x) * t} y={e.y + (a.y - e.y) * t - 34}
                    o={Math.min(1, Math.sin(t * Math.PI) * 1.6)} />;
    });

  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <Vignette color={fim ? KIN.green : KIN.gold} />
      <svg viewBox="0 0 1920 1080" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="afpGlow" filterUnits="userSpaceOnUse" x={-200} y={-200} width={2320} height={1480}>
            <feGaussianBlur stdDeviation={5} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g transform={`translate(${sx} ${sy})`}>
          <g filter="url(#afpGlow)">
            <g transform={`translate(960 ${TY + TH / 2}) scale(${1 + iCanal.pulse * 0.3}) translate(-960 ${-(TY + TH / 2)})`}>
              <rect x={TX} y={TY} width={TW} height={TH} rx={22} fill={`${telaCor}0D`} stroke={telaCor}
                    strokeWidth={5} opacity={0.5 + 0.5 * canal} />
              <line x1={TX + 40} y1={TY + TH - 34} x2={TX + TW - 40} y2={TY + TH - 34} stroke={KIN.grid}
                    strokeWidth={6} strokeLinecap="round" />
              <line x1={TX + 40} y1={TY + TH - 34} x2={TX + 40 + (TW - 80) * ((f / p.durF) * 0.9 + 0.05)}
                    y2={TY + TH - 34} stroke={KIN.red} strokeWidth={6} strokeLinecap="round"
                    opacity={0.35 + 0.65 * canal} />
              {(() => {
                const k = on(p.fConteudo, 12);
                const px = 960 + (TX + TW - 70 - 960) * k, py = TY + TH / 2 + (TY + TH - 80 - (TY + TH / 2)) * k;
                const ps = (1 - 0.72 * k) * breath;
                return (
                  <g transform={`translate(${px} ${py}) scale(${ps})`}>
                    <circle r={90} fill="none" stroke={telaCor} strokeWidth={5} />
                    <path d="M -28 -44 L 50 0 L -28 44 Z" fill={`${telaCor}55`} stroke={telaCor}
                          strokeWidth={5} strokeLinejoin="round" />
                  </g>
                );
              })()}
              {on(p.fConteudo) > 0 ? (
                <line x1={TX + 60} y1={OY + 110} x2={TX + 60 + (TW - 120) * on(p.fConteudo, 14)} y2={OY + 110}
                      stroke={KIN.gold} strokeWidth={4} opacity={0.7} strokeLinecap="round" />
              ) : null}
              {on(p.fDicas) > 0 ? (
                <g transform={`translate(${TX + 90} ${TY + 78}) scale(${sp(p.fDicas)})`}>
                  <path d="M -34 6 L 0 -26 L 34 6 M -24 0 L -24 30 L 24 30 L 24 0" fill="none"
                        stroke={KIN.gold} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
                </g>
              ) : null}

              {f >= objs[0].at ? (
                <g transform={`translate(${objs[0].x} ${OY + 40 - (1 - sp(objs[0].at)) * 160}) scale(${sp(objs[0].at)})`}>
                  <path d="M -60 -30 L 60 -30 L 54 50 Q 52 64 38 64 L -38 64 Q -52 64 -54 50 Z"
                        fill={`${KIN.gold}1F`} stroke={KIN.gold} strokeWidth={4} strokeLinejoin="round" />
                  <line x1={-70} y1={-42} x2={70} y2={-42} stroke={KIN.gold} strokeWidth={5} strokeLinecap="round" />
                  <circle cx={0} cy={-54} r={8} fill={KIN.gold} />
                  <path d="M -60 -10 L -86 -10 M 60 -10 L 86 -10" stroke={KIN.gold} strokeWidth={5} strokeLinecap="round" />
                  {[-24, 0, 24].map((dx, i) => (
                    <path key={i} d={`M ${dx} -72 q 10 -14 0 -28 q -10 -14 0 -28`} fill="none" stroke={KIN.paper}
                          strokeWidth={3} strokeLinecap="round"
                          opacity={0.25 + 0.5 * Math.max(0, Math.sin(f * 0.16 + i * 1.6))} />
                  ))}
                </g>
              ) : null}
              {f >= objs[1].at ? (
                <g transform={`translate(${objs[1].x} ${OY + 20 - (1 - sp(objs[1].at)) * 160}) scale(${sp(objs[1].at)})`}>
                  {[-40, 40].map((y, i) => (
                    <g key={i}>
                      <line x1={-64} y1={y} x2={64} y2={y} stroke={KIN.gold} strokeWidth={5} strokeLinecap="round" />
                      <path d={`M -46 ${y} L -46 ${y + 22} L -24 ${y} M 46 ${y} L 46 ${y + 22} L 24 ${y}`} fill="none"
                            stroke={KIN.gold} strokeWidth={3} strokeLinejoin="round" />
                    </g>
                  ))}
                  <rect x={-50} y={-78} width={24} height={36} rx={4} fill="none" stroke={KIN.paper} strokeWidth={3} />
                  <rect x={-16} y={-66} width={22} height={24} rx={4} fill="none" stroke={KIN.paper} strokeWidth={3} />
                  <circle cx={34} cy={-56} r={13} fill="none" stroke={KIN.paper} strokeWidth={3} />
                  <rect x={-40} y={4} width={34} height={34} rx={4} fill="none" stroke={KIN.paper} strokeWidth={3} />
                  <rect x={8} y={12} width={40} height={26} rx={4} fill="none" stroke={KIN.paper} strokeWidth={3} />
                </g>
              ) : null}
              {f >= objs[2].at ? (
                <g transform={`translate(${objs[2].x} ${OY + 40 - (1 - sp(objs[2].at)) * 160}) scale(${sp(objs[2].at)})`}>
                  <path d="M -62 -22 L 62 -22 L 54 64 L -54 64 Z" fill={`${KIN.gold}1F`} stroke={KIN.gold}
                        strokeWidth={4} strokeLinejoin="round" />
                  <rect x={-70} y={-42} width={140} height={20} rx={6} fill="none" stroke={KIN.gold} strokeWidth={4} />
                  <rect x={-18} y={-4} width={36} height={14} rx={7} fill="none" stroke={KIN.gold} strokeWidth={3} />
                  <path d="M -20 22 L -20 64 M 20 22 L 20 64 M -56 22 L 56 22" stroke={KIN.gold} strokeWidth={3}
                        opacity={0.6} />
                </g>
              ) : null}

              {f >= p.fBoneco ? (
                <g transform={`translate(690 ${OY + 30 + bob}) scale(${bon})`}>
                  <path d="M -62 80 Q -62 10 0 10 Q 62 10 62 80 Z" fill={`${KIN.cyan}22`} stroke={KIN.cyan}
                        strokeWidth={5} strokeLinejoin="round" />
                  <circle cx={0} cy={-52} r={54} fill={`${KIN.cyan}22`} stroke={KIN.cyan} strokeWidth={5} />
                  <circle cx={-19} cy={-58} r={7} fill={KIN.cyan} />
                  <circle cx={19} cy={-58} r={7} fill={KIN.cyan} />
                  <path d="M -18 -32 Q 0 -16 18 -32" fill="none" stroke={KIN.cyan} strokeWidth={5} strokeLinecap="round" />
                  <path d="M -22 -118 L 0 -106 L 22 -118" fill="none" stroke={KIN.cyan} strokeWidth={5}
                        strokeLinecap="round" strokeLinejoin="round" />
                  <g transform={`translate(52 36) rotate(${braco})`}>
                    <line x1={0} y1={0} x2={104} y2={0} stroke={KIN.cyan} strokeWidth={6} strokeLinecap="round" />
                    <circle cx={112} cy={0} r={10} fill={KIN.cyan} />
                  </g>
                </g>
              ) : null}
            </g>

            {split < 1 ? (
              <g opacity={1 - split}>
                <g transform={`translate(960 720) scale(${sp(p.fAfiliacao) * breath})`}>
                  <rect x={-74} y={-22} width={86} height={44} rx={22} fill="none" stroke={KIN.gold} strokeWidth={6} />
                  <rect x={-12} y={-22} width={86} height={44} rx={22} fill="none" stroke={KIN.gold} strokeWidth={6} />
                </g>
              </g>
            ) : null}

            <Corrente a={A1} b={E1} t={l1} cor={KIN.gold} f={f} />
            <Corrente a={A2} b={E2} t={l2} cor={KIN.gold} f={f} />

            {f >= p.fFisico ? (
              <Caixa x={cx1} y={BY} s={sp(p.fFisico) * (1 + 0.06 * vende * Math.sin(f * 0.25))}
                     cor={boxCor} />
            ) : null}
            {f >= p.fLink2 ? (
              <Caixa x={RX} y={BY} s={sp(p.fLink2) * (1 + 0.06 * vende * Math.sin(f * 0.25 + 1))} cor={boxCor} />
            ) : null}

            {moedas(A1, E1, p.fProdutos)}
            {moedas(A2, E2, p.fProdutos + 8)}

            {fim ? (
              <rect x={960 - 190} y={BY - 44} width={380} height={88} rx={44} fill={`${KIN.green}1F`}
                    stroke={KIN.green} strokeWidth={4}
                    transform={`translate(960 ${BY}) scale(${sp(p.fAfiliado, 8)}) translate(-960 ${-BY})`} />
            ) : null}
          </g>

          <Rot t={p.rotuloDicas} x={TX + 150} y={TY + 78} fs={46} fill={KIN.gold} o={on(p.fDicas + 2)} />
          <Rot t={p.rotuloPersonagem} x={690} y={OY + 162} fs={36} anchor="middle" fill={KIN.cyan}
               o={on(p.fPersonagem)} />
          <Rot t={p.rotuloLink} x={960} y={770} fs={44} anchor="middle" fill={KIN.gold} o={on(p.fLinks)} />
          <Rot t={p.rotuloAfiliado} x={960} y={BY} fs={44} anchor="middle" fill={KIN.green}
               o={on(p.fAfiliado + 2, 5)} />
        </g>
      </svg>

      {fim ? (
        <div style={{ position: "absolute", left: 960, top: BY, width: 0, height: 0 }}>
          <Ricochet frame={f} fps={fps} impactFrame={p.fAfiliado} colors={[KIN.green, KIN.gold]} count={14}
                    spread={200} />
        </div>
      ) : null}
      {iCanal.flash > 0.004 ? <Flash opacity={iCanal.flash * 0.5} color={KIN.gold} at="50% 32%" /> : null}
      {iBon.flash > 0.004 ? <Flash opacity={iBon.flash * 0.45} color={KIN.cyan} at="36% 38%" /> : null}
      {iFim.flash > 0.004 ? <Flash opacity={iFim.flash * 0.7} color={KIN.green} at="50% 86%" /> : null}
    </AbsoluteFill>
  );
};

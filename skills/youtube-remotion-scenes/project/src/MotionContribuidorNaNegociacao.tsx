import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

const CINZA = "#8C9BB0";
const SIS = { x: 1040, y: 520 };
const HEROI_ANG = 160;
const ANGS = [0, 30, 60, 90, 120, 180, 210, 240, 270, 300, 330];
const naElipse = (g: number, rx = 740, ry = 440) => ({
  x: SIS.x + Math.cos((g * Math.PI) / 180) * rx,
  y: 540 + Math.sin((g * Math.PI) / 180) * ry,
});

export const contribuidorNaNegociacaoSchema = z.object({
  durF: z.number().int().default(598),
  fPortfolio: z.number().int().default(95),
  fContrib: z.number().int().default(136),
  fUsuario: z.number().int().default(220),
  fCred: z.number().int().default(295),
  fNeg: z.number().int().default(426),
  fAbrir: z.number().int().default(481),
  fMostrar: z.number().int().default(515),
  fFim: z.number().int().default(562),
});
export type ContribuidorNaNegociacaoProps = z.infer<typeof contribuidorNaNegociacaoSchema>;
export const contribuidorNaNegociacaoDefaults: ContribuidorNaNegociacaoProps = {
  durF: 598, fPortfolio: 95, fContrib: 136, fUsuario: 220, fCred: 295, fNeg: 426, fAbrir: 481,
  fMostrar: 515, fFim: 562,
};

const Pessoa: React.FC<{ cor: string; cheio?: number; sw?: number }> = ({ cor, cheio = 0, sw = 4 }) => (
  <g fill={cor} fillOpacity={0.08 + cheio * 0.3} stroke={cor} strokeWidth={sw} strokeLinejoin="round">
    <circle cx={0} cy={-30} r={20} />
    <path d="M-34 28 Q-34 -4 0 -4 Q34 -4 34 28 Z" />
  </g>
);

const Selo: React.FC<{ pulso?: number }> = ({ pulso = 0 }) => (
  <g stroke={KIN.gold} strokeWidth={5} strokeLinejoin="round" fill={KIN.bg}>
    <path d="M-20 22 L-30 62 L-10 50 L0 66 L4 30 Z" />
    <path d="M20 22 L30 62 L10 50 L0 66 L-4 30 Z" />
    <circle cx={0} cy={0} r={36} fill={KIN.gold} fillOpacity={0.18 + pulso * 0.4} />
    <path d="M-16 0 L-4 13 L18 -12" fill="none" strokeWidth={7} strokeLinecap="round" />
  </g>
);

const LARG = [150, 120, 165, 135, 110];

const Sistema: React.FC<{ f: number; dono: number; aceso?: number }> = ({ f, dono, aceso = 0 }) => (
  <g>
    <rect x={-300} y={-170} width={600} height={340} rx={20} fill="none" stroke={CINZA} strokeWidth={5} />
    {[0, 1, 2, 3].map((i) => {
      const v = 0.5 + 0.5 * Math.sin(f / 7 - i * 1.4);
      return (
        <rect key={i} x={-280 + (i % 2) * 135} y={-150 + Math.floor(i / 2) * 155} width={120} height={145} rx={10}
          fill={CINZA} fillOpacity={0.05 + v * 0.13} stroke={CINZA} strokeWidth={4} strokeOpacity={0.5 + v * 0.5} />
      );
    })}
    <rect x={20} y={-150} width={260} height={300} rx={10} fill="none" stroke={CINZA} strokeWidth={4} opacity={0.8} />
    {LARG.map((w, i) => {
      const y = -125 + i * 56;
      if (i === 2) {
        return dono <= 0 ? null : (
          <g key={i} transform={`translate(${(1 - dono) * -120} 0)`} opacity={Math.min(1, dono * 2)}>
            <rect x={30} y={y - 4} width={240} height={48} rx={10} fill={KIN.gold} fillOpacity={0.14 + aceso * 0.3}
              stroke={KIN.gold} strokeWidth={4 + aceso * 3} />
            <circle cx={54} cy={y + 20} r={11} fill={KIN.gold} />
            <rect x={76} y={y + 13} width={w} height={14} rx={7} fill={KIN.gold} />
          </g>
        );
      }
      return (
        <g key={i} opacity={0.55}>
          <circle cx={54} cy={y + 20} r={10} fill="none" stroke={CINZA} strokeWidth={3} />
          <rect x={76} y={y + 14} width={w} height={12} rx={6} fill={CINZA} />
        </g>
      );
    })}
  </g>
);

const Rotulo: React.FC<{ x: number; y: number; t: string; cor: string; op: number; size?: number; anchor?: "middle" | "start" }> = ({
  x, y, t, cor, op, size = 38, anchor = "middle",
}) => (
  <text x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontFamily={SANS} fontWeight={800}
    fontSize={size} letterSpacing={3} fill={cor} opacity={op}>{t}</text>
);

export const MotionContribuidorNaNegociacao: React.FC<ContribuidorNaNegociacaoProps> = (p) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = (at: number, dur: number, e = OUT) => interpolate(f, [at, at + dur], [0, 1], { ...clamp, easing: e });

  const port = k(p.fPortfolio, 10, SNAP);
  const entra = k(p.fContrib, 18, SUCK);
  const dono = k(p.fContrib + 16, 12, SNAP);
  const usu = k(p.fUsuario, 8, SNAP);
  const cred = k(p.fCred, 10, SNAP);
  const voa = k(p.fCred + 16, 20, SUCK);
  const desliza = k(p.fNeg - 4, 22, SUCK);
  const poe = k(p.fNeg + 24, 14, SNAP);
  const abre = k(p.fAbrir, 14, SNAP);
  const mostra = k(p.fMostrar, 10, SNAP);
  const inclina = k(p.fFim, 12, SNAP);

  const iEntra = useImpact(f, fps, p.fContrib + 18, { shake: 2.6 });
  const iCred = useImpact(f, fps, p.fCred + 36, { shake: 2.0 });
  const iPoe = useImpact(f, fps, p.fNeg + 34, { shake: 2.2 });
  const iFim = useImpact(f, fps, p.fFim + 6, { shake: 4.2 });
  const sx = iEntra.shakeX + iCred.shakeX + iPoe.shakeX + iFim.shakeX;
  const sy = iEntra.shakeY + iCred.shakeY + iPoe.shakeY + iFim.shakeY;

  const h0 = naElipse(HEROI_ANG);
  const hx = interpolate(entra, [0, 1], [h0.x, 640]);
  const hy = interpolate(entra, [0, 1], [h0.y, 600]);
  const corHeroi = interpolateColors(entra, [0.5, 1], [port > 0 ? KIN.paper : CINZA, KIN.gold]);
  const card = { x: hx - 190, y: hy + 185 };
  const linha = { x: SIS.x + 150, y: SIS.y + 7 };
  const seloX = interpolate(voa, [0, 1], [linha.x, card.x]);
  const seloY = interpolate(voa, [0, 1], [linha.y, card.y - 6]) - Math.sin(voa * Math.PI) * 120;
  const vivo = 0.5 + 0.5 * Math.sin(f / 6);

  const MESA = 800;
  const seloBx = interpolate(poe, [0, 1], [470, 960]);
  const seloBy = interpolate(poe, [0, 1], [700, 728]) - Math.sin(poe * Math.PI) * 70;

  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <Vignette color={KIN.gold} />
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="cn-glow" filterUnits="userSpaceOnUse" x={-3000} y={-3000} width={8000} height={8000}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          {desliza < 1 ? (
            <g transform={`translate(${-1920 * desliza} 0)`} filter="url(#cn-glow)">
              <ellipse cx={SIS.x} cy={540} rx={500} ry={330} fill="none" stroke={CINZA} strokeWidth={3}
                strokeDasharray="6 16" opacity={0.6} />
              {ANGS.map((g, i) => {
                const u = naElipse(g);
                const t = (f / 46 + i * 0.37) % 1;
                const q = 0.38 + t * 0.5;
                return (
                  <g key={g}>
                    <circle cx={SIS.x + (u.x - SIS.x) * q} cy={SIS.y + (u.y - SIS.y) * q} r={6} fill={CINZA}
                      opacity={Math.sin(t * Math.PI)} />
                    <g transform={`translate(${u.x} ${u.y}) scale(1.25)`} opacity={0.8}>
                      <Pessoa cor={CINZA} cheio={t > 0.9 ? 0.5 : 0} />
                    </g>
                  </g>
                );
              })}
              <Rotulo x={naElipse(300).x + 62} y={naElipse(300).y - 6} t="USUÁRIO" cor={CINZA} op={usu} anchor="start" />

              <g transform={`translate(${SIS.x} ${SIS.y})`}>
                <Sistema f={f} dono={dono} aceso={cred > 0 ? 1 - voa * 0.5 : 0} />
              </g>

              {entra >= 1 ? (
                <g>
                  <line x1={hx + 44} y1={hy - 8} x2={SIS.x - 300} y2={SIS.y + 40} stroke={KIN.gold} strokeWidth={5}
                    strokeDasharray={`${dono * 80} 200`} />
                  <circle cx={hx + 44 + (SIS.x - 300 - hx - 44) * ((f / 14) % 1)} cy={hy - 8 + (SIS.y + 48 - hy) * ((f / 14) % 1)}
                    r={7} fill={KIN.gold} opacity={dono} />
                </g>
              ) : (
                <circle cx={SIS.x + (h0.x - SIS.x) * (0.4 + ((f / 46) % 1) * 0.5)} cy={SIS.y + (h0.y - SIS.y) * (0.4 + ((f / 46) % 1) * 0.5)}
                  r={6} fill={CINZA} opacity={(1 - entra) * Math.sin(((f / 46) % 1) * Math.PI)} />
              )}

              <g opacity={Math.min(1, port * 2)}>
                <line x1={hx - 40} y1={hy + 40} x2={card.x + 60} y2={card.y - 58} stroke={corHeroi} strokeWidth={3}
                  strokeDasharray="6 10" />
                <rect x={card.x - 90} y={card.y - 62} width={180} height={124} rx={12} fill="none" stroke={corHeroi}
                  strokeWidth={4} strokeDasharray={voa >= 1 ? undefined : "12 10"} />
                <Rotulo x={Math.max(150, card.x)} y={card.y + 96} t="PORTFÓLIO" cor={corHeroi} op={1} size={36} />
              </g>

              <g transform={`translate(${hx} ${hy}) scale(${1.25 + entra * 0.35 + iEntra.pulse})`}>
                <Pessoa cor={corHeroi} cheio={entra} sw={4 + entra} />
              </g>
              <Rotulo x={560} y={694} t="CONTRIBUIDOR" cor={KIN.gold} op={dono} />

              <Rotulo x={SIS.x + 335} y={linha.y} t="CREDIBILIDADE" cor={KIN.gold} op={cred} size={36} anchor="start" />
              {cred > 0 ? (
                <g transform={`translate(${seloX} ${seloY}) scale(${cred * (1 + iCred.pulse * 2 + (voa >= 1 ? vivo * 0.08 : 0))})`}>
                  <Selo pulso={voa >= 1 ? vivo : 0} />
                </g>
              ) : null}
            </g>
          ) : null}

          {desliza > 0 ? (
            <g transform={`translate(${1920 * (1 - desliza)} 0)`} filter="url(#cn-glow)">
              <path d={`M330 ${MESA} L1590 ${MESA} M430 ${MESA} L400 960 M1490 ${MESA} L1520 960`} fill="none"
                stroke={CINZA} strokeWidth={6} strokeLinecap="round" />
              <g transform={`translate(470 716) scale(${3 + vivo * 0.04})`}>
                <Pessoa cor={KIN.gold} cheio={0.6} sw={2} />
              </g>
              <g transform={`rotate(${-inclina * 15} 1348 ${MESA}) translate(1450 716) scale(3)`}>
                <Pessoa cor={CINZA} cheio={inclina * 0.4} sw={2} />
              </g>
              <Rotulo x={960} y={900} t="NEGOCIAÇÃO" cor={KIN.paper} op={k(p.fNeg + 6, 8)} size={46} />

              {abre > 0 ? (
                <g transform={`translate(960 ${360 + (1 - abre) * 60}) scale(${0.7 + abre * 0.3})`} opacity={Math.min(1, abre * 2)}>
                  <Sistema f={f} dono={1} aceso={mostra * (0.6 + vivo * 0.4)} />
                </g>
              ) : null}
              {mostra > 0 ? (
                <line x1={960} y1={690} x2={1010} y2={400} stroke={KIN.gold} strokeWidth={4}
                  strokeDasharray="4 14" strokeDashoffset={-f * 2} strokeLinecap="round" opacity={mostra} />
              ) : null}
              <Rotulo x={1290} y={367} t="CONTRIBUIDOR" cor={KIN.gold} op={inclina} size={36} anchor="start" />

              <g transform={`translate(${seloBx} ${seloBy}) scale(${1.1 + iPoe.pulse + iFim.pulse * 2.4 + inclina * 0.25})`}>
                <Selo pulso={inclina > 0 ? 0.5 + vivo * 0.5 : vivo * 0.4} />
              </g>
            </g>
          ) : null}
        </svg>
        <AbsoluteFill style={{ transform: "translate(0px, 190px)" }}>
          <Ricochet frame={f} fps={fps} impactFrame={p.fFim + 6} colors={[KIN.gold, KIN.paper]} count={16} spread={240} />
        </AbsoluteFill>
      </AbsoluteFill>
      {iEntra.flash > 0.004 ? <Flash opacity={iEntra.flash * 0.5} color={KIN.gold} at="33% 56%" /> : null}
      {iFim.flash > 0.004 ? <Flash opacity={iFim.flash * 0.8} color={KIN.gold} at="50% 68%" /> : null}
    </AbsoluteFill>
  );
};

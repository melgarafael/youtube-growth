import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { Rot } from "./kitB3";

export const pedeProClaudeMontarSchema = z.object({
  durF: z.number(),
  fVoce: z.number(),
  fAbrir: z.number(),
  fClaude: z.number(),
  fComputador: z.number(),
  fTerminal: z.number(),
  fAplicativo: z.number(),
  fClaude2: z.number(),
  fIA: z.number(),
  fComputador2: z.number(),
  fDentro: z.number(),
  fFalar: z.number(),
  fIA2: z.number(),
  fPedir: z.number(),
  fConectar: z.number(),
  fVps: z.number(),
  rotuloVoce: z.string(),
  rotuloIA: z.string(),
  rotuloVps: z.string(),
});
export type PedeProClaudeMontarProps = z.infer<typeof pedeProClaudeMontarSchema>;

export const pedeProClaudeMontarDefaults: PedeProClaudeMontarProps = {
  durF: 465,
  fVoce: 29,
  fAbrir: 106,
  fClaude: 118,
  fComputador: 146,
  fTerminal: 176,
  fAplicativo: 206,
  fClaude2: 237,
  fIA: 257,
  fComputador2: 284,
  fDentro: 311,
  fFalar: 349,
  fIA2: 367,
  fPedir: 408,
  fConectar: 427,
  fVps: 446,
  rotuloVoce: "você",
  rotuloIA: "Claude",
  rotuloVps: "VPS",
};

const FLOOR = 780;
const VX = 290;
const ESC = 1.4;
const TELA = { x: 610, y: 220, w: 580, h: 420 };
const DOB = TELA.y + TELA.h;
const NX = TELA.x + TELA.w / 2;
const NY = 420;
const RACK = { x: 1490, y: 270, w: 260, h: 470 };
const LINK_Y = 540;
const CABO0 = { x: 1250, y: 662 };
const CABO1 = { x: RACK.x, y: 600 };
const BLUR = { x: -200, y: -200, w: 2320, h: 1480 };

export const MotionPedeProClaudeMontar: React.FC<PedeProClaudeMontarProps> = (p) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = (at: number, damping = 14) =>
    spring({ frame: f - at, fps, config: { damping, mass: 0.6, stiffness: 170 } });
  const bump = (at: number, damping = 10) => interpolate(sp(at, damping), [0, 0.5, 1], [0, 1, 0], clamp);

  const iClaude = useImpact(f, fps, p.fClaude, { shake: 2.4 });
  const iSnap = useImpact(f, fps, p.fVps, { shake: 5 });
  const sx = iClaude.shakeX + iSnap.shakeX;
  const sy = iClaude.shakeY + iSnap.shakeY;

  const voce = interpolate(f, [0, p.fVoce], [0.55, 1], clamp);
  const bob = Math.sin(f / 9) * 3;
  const voceS = ESC * (1 + 0.08 * bump(p.fVoce) + 0.05 * bump(p.fFalar) + 0.05 * bump(p.fPedir));

  const tampa = interpolate(f, [p.fAbrir - 9, p.fAbrir + 7], [0.05, 1], { ...clamp, easing: SNAP });
  const aberto = f >= p.fAbrir - 2;
  const corNote = aberto ? KIN.paper : KIN.ink;
  const noteW = 5 + 5 * (bump(p.fComputador) + bump(p.fComputador2));
  const link = interpolate(f, [p.fComputador, p.fComputador + 12], [0, 1], { ...clamp, easing: OUT });

  const nucleo = sp(p.fClaude, 9);
  const nucleoS = nucleo * (1 + 0.32 * sp(p.fClaude2, 11) - 0.2 * sp(p.fDentro, 12) + 0.25 * bump(p.fIA) +
    0.25 * bump(p.fIA2) + 0.3 * bump(p.fConectar)) * (1 + 0.03 * Math.sin(f / 6));
  const anelIA = interpolate(f, [p.fIA, p.fIA + 22], [0, 1], clamp);
  const anelDentro = interpolate(f, [p.fDentro, p.fDentro + 18], [0, 1], { ...clamp, easing: SUCK });
  const anelIA2 = interpolate(f, [p.fIA2, p.fIA2 + 22], [0, 1], clamp);

  const app = sp(p.fAplicativo, 12);
  const term = sp(p.fTerminal, 12) * (1 - app);
  const cromo = interpolate(f, [p.fClaude2, p.fClaude2 + 14], [1, 0.32], clamp);

  const pedido = interpolate(f, [p.fPedir, p.fConectar], [0, 1], { ...clamp, easing: SUCK });

  const cabo = interpolate(f, [p.fConectar, p.fVps], [0, 1], { ...clamp, easing: SUCK });
  const vpsOn = sp(p.fConectar);
  const ligou = f >= p.fVps;
  const corVps = ligou ? KIN.green : KIN.ink;
  const tipX = CABO0.x + (CABO1.x - CABO0.x) * cabo;
  const tipY = CABO0.y + (CABO1.y - CABO0.y) * cabo;
  const barriga = 90 * (1 - cabo) * Math.min(1, cabo * 4) + 26 * cabo + (ligou ? 10 * Math.sin((f - p.fVps) / 2.2) * Math.exp(-(f - p.fVps) / 7) : 0);

  const corrida = (t: number) => ({
    x: interpolate(t, [0, 0.42, 0.72, 1], [VX + 90, NX, CABO0.x, RACK.x + RACK.w / 2], clamp),
    y: interpolate(t, [0, 0.42, 0.72, 1], [LINK_Y, NY, CABO0.y, 505], clamp),
  });

  const cam = interpolate(f, [p.fConectar - 12, p.fConectar + 6], [230, 0], { ...clamp, easing: OUT });
  const tPulso = interpolate(f, [p.fVps + 4, p.durF - 2], [0, 1], clamp);

  const desenho = (
    <>
      <line x1={-200} y1={FLOOR} x2={1800} y2={FLOOR} stroke={KIN.grid} strokeWidth={4} />
      <line x1={-180} y1={FLOOR + 26} x2={1780} y2={FLOOR + 26} stroke={KIN.ink} strokeOpacity={0.5} strokeWidth={4}
            strokeDasharray="20 26" strokeDashoffset={-f * 3.2} strokeLinecap="round" />

      <g opacity={voce} transform={`translate(${VX} ${FLOOR + bob}) scale(${voceS})`} fill={KIN.gold}
         fillOpacity={0.1} stroke={KIN.gold} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round">
        <circle cx={0} cy={-250} r={46} />
        <path d="M -72 0 L -72 -128 Q -72 -192 0 -192 Q 72 -192 72 -128 L 72 0" />
      </g>

      {link > 0 ? (
        <line x1={VX + 110} y1={LINK_Y} x2={VX + 110 + (TELA.x - 30 - VX - 110) * link} y2={LINK_Y} stroke={KIN.gold}
              strokeWidth={5} strokeDasharray="16 14" strokeDashoffset={-f * 2.6} strokeLinecap="round" />
      ) : null}

      {[0, 1, 2, 3, 4, 5].map((i) => {
        const t = (f - p.fFalar - i * 7) / 20;
        if (t <= 0 || t >= 1) return null;
        const x = VX + 120 + (TELA.x - 60 - VX - 120) * t;
        const h = 34 + 30 * t;
        return (
          <path key={i} d={`M ${x} ${LINK_Y - h} Q ${x + 30} ${LINK_Y} ${x} ${LINK_Y + h}`} fill="none"
                stroke={KIN.gold} strokeWidth={6} strokeLinecap="round" opacity={Math.sin(t * Math.PI)} />
        );
      })}

      <path d={`M ${TELA.x - 60} ${DOB} L ${TELA.x + TELA.w + 60} ${DOB} L ${TELA.x + TELA.w + 30} ${DOB + 44} L ${TELA.x - 30} ${DOB + 44} Z`}
            fill={corNote} fillOpacity={0.1} stroke={corNote} strokeWidth={noteW} strokeLinejoin="round" />
      <g transform={`translate(0 ${DOB}) scale(1 ${tampa}) translate(0 ${-DOB})`}>
        <rect x={TELA.x} y={TELA.y} width={TELA.w} height={TELA.h} rx={18} fill={corNote} fillOpacity={0.05}
              stroke={corNote} strokeWidth={noteW} />

        {term > 0.01 ? (
          <g opacity={term * cromo} fill="none" stroke={KIN.gold} strokeWidth={5} strokeLinecap="round"
             strokeLinejoin="round" transform={`translate(${(1 - term) * -30} 0)`}>
            <line x1={TELA.x + 14} y1={TELA.y + 48} x2={TELA.x + TELA.w - 14} y2={TELA.y + 48} />
            <path d={`M ${TELA.x + 44} ${TELA.y + 96} l 30 26 l -30 26 M ${TELA.x + 92} ${TELA.y + 150} l 44 0`} strokeWidth={7} />
            <line x1={TELA.x + 44} y1={NY + 10} x2={TELA.x + 44 + 150 * interpolate(f, [p.fTerminal + 2, p.fTerminal + 14], [0, 1], clamp)} y2={NY + 10} />
            <line x1={TELA.x + 44} y1={NY + 56} x2={TELA.x + 44 + 110 * interpolate(f, [p.fTerminal + 8, p.fTerminal + 20], [0, 1], clamp)} y2={NY + 56} />
            <line x1={TELA.x + 44} y1={NY + 102} x2={TELA.x + 44 + 134 * interpolate(f, [p.fTerminal + 14, p.fTerminal + 26], [0, 1], clamp)} y2={NY + 102} />
          </g>
        ) : null}

        {app > 0.01 ? (
          <g opacity={app * cromo} fill={KIN.gold} fillOpacity={0.1} stroke={KIN.gold} strokeWidth={5}
             strokeLinejoin="round" transform={`translate(${(1 - app) * 30} 0)`}>
            <rect x={TELA.x + 30} y={TELA.y + 40} width={110} height={TELA.h - 80} rx={20} />
            {[0, 1, 2].map((i) => (
              <rect key={i} x={TELA.x + 48} y={TELA.y + 66 + i * 52} width={74} height={22} rx={11} />
            ))}
            <rect x={TELA.x + 420} y={TELA.y + 56} width={124} height={50} rx={25} />
            <rect x={TELA.x + 446} y={TELA.y + 264} width={98} height={50} rx={25} />
          </g>
        ) : null}

        {nucleo > 0.01 ? (
          <g transform={`translate(${NX} ${NY}) scale(${nucleoS})`}>
            <circle r={30} fill={KIN.cyan} fillOpacity={0.3} stroke={KIN.cyan} strokeWidth={5} />
            <g transform={`rotate(${f * 0.9})`} stroke={KIN.cyan} strokeWidth={6} strokeLinecap="round">
              {Array.from({ length: 10 }, (_, i) => {
                const a = (i / 10) * Math.PI * 2;
                const r1 = 42;
                const r2 = i % 2 ? 62 : 78;
                return <line key={i} x1={Math.cos(a) * r1} y1={Math.sin(a) * r1} x2={Math.cos(a) * r2} y2={Math.sin(a) * r2} />;
              })}
            </g>
          </g>
        ) : null}
        {anelIA > 0 && anelIA < 1 ? (
          <circle cx={NX} cy={NY} r={70 + 150 * anelIA} fill="none" stroke={KIN.cyan} strokeWidth={5} opacity={1 - anelIA} />
        ) : null}
        {anelIA2 > 0 && anelIA2 < 1 ? (
          <circle cx={NX} cy={NY} r={70 + 150 * anelIA2} fill="none" stroke={KIN.cyan} strokeWidth={5} opacity={1 - anelIA2} />
        ) : null}
        {anelDentro > 0 && anelDentro < 1 ? (
          <circle cx={NX} cy={NY} r={230 - 160 * anelDentro} fill="none" stroke={KIN.cyan} strokeWidth={5}
                  opacity={anelDentro} strokeDasharray="22 16" />
        ) : null}
      </g>

      {pedido > 0 && pedido < 1 ? (
        <rect x={-13} y={-13} width={26} height={26} fill={KIN.gold}
              transform={`translate(${VX + 100 + (NX - VX - 100) * pedido} ${LINK_Y + (NY - LINK_Y) * pedido}) rotate(${45 + f * 9})`} />
      ) : null}

      {vpsOn > 0.01 ? (
        <g opacity={ligou ? 1 : 0.6 * vpsOn}
           transform={`translate(${RACK.x + RACK.w / 2} ${RACK.y + RACK.h / 2}) scale(${1 + 0.08 * bump(p.fVps, 8)}) translate(${-RACK.x - RACK.w / 2} ${-RACK.y - RACK.h / 2})`}>
          <rect x={RACK.x} y={RACK.y} width={RACK.w} height={RACK.h} rx={16} fill={corVps} fillOpacity={0.08}
                stroke={corVps} strokeWidth={6} strokeDasharray={ligou ? undefined : "18 14"} />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={RACK.x + 28} y={RACK.y + 40 + i * 140} width={RACK.w - 56} height={110} rx={10} fill="none"
                    stroke={corVps} strokeWidth={5} />
              <circle cx={RACK.x + 62} cy={RACK.y + 95 + i * 140} r={11}
                      fill={ligou ? KIN.green : "none"} fillOpacity={ligou ? 0.55 + 0.45 * Math.sin(f / 2.4 + i * 2) : 0}
                      stroke={corVps} strokeWidth={4} />
              <line x1={RACK.x + 100} y1={RACK.y + 95 + i * 140} x2={RACK.x + RACK.w - 54} y2={RACK.y + 95 + i * 140}
                    stroke={corVps} strokeWidth={5} strokeLinecap="round" />
            </g>
          ))}
        </g>
      ) : null}

      {cabo > 0 ? (
        <g>
          <path d={`M ${CABO0.x} ${CABO0.y} Q ${(CABO0.x + tipX) / 2} ${(CABO0.y + tipY) / 2 + barriga} ${tipX} ${tipY}`}
                fill="none" stroke={ligou ? KIN.green : KIN.cyan} strokeWidth={8} strokeLinecap="round" />
          <rect x={tipX - 30} y={tipY - 17} width={34} height={34} rx={6} fill={ligou ? KIN.green : KIN.cyan}
                fillOpacity={0.4} stroke={ligou ? KIN.green : KIN.cyan} strokeWidth={5} />
        </g>
      ) : null}

      {tPulso > 0 ? (
        <g>
          {[0.14, 0.09, 0.045, 0].map((lag, i) => {
            const c = corrida(Math.max(0, tPulso - lag));
            return <circle key={i} cx={c.x} cy={c.y} r={7 + i * 4.5} fill={i === 3 ? KIN.paper : KIN.green}
                           opacity={0.35 + i * 0.2} />;
          })}
        </g>
      ) : null}
    </>
  );

  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <Vignette color={ligou ? KIN.green : nucleo > 0.5 ? KIN.cyan : KIN.gold} />
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="ppc-blur" filterUnits="userSpaceOnUse" x={BLUR.x} y={BLUR.y} width={BLUR.w} height={BLUR.h}>
              <feGaussianBlur stdDeviation={9} />
            </filter>
          </defs>
          <g transform={`translate(${cam} 0)`}>
          <g filter="url(#ppc-blur)" opacity={0.75}>{desenho}</g>
          {desenho}

          <Rot t={p.rotuloVoce} x={VX} y={FLOOR + 82} fs={50} anchor="middle"
               o={interpolate(f, [p.fVoce, p.fVoce + 6], [0, 1], clamp)} fill={KIN.gold} />
          <Rot t={p.rotuloIA} x={NX} y={NY + 158} fs={50} anchor="middle" o={sp(p.fClaude)} fill={KIN.cyan} />
          <Rot t={p.rotuloVps} x={RACK.x + RACK.w / 2} y={FLOOR + 82} fs={54} anchor="middle" o={sp(p.fVps, 9)}
               fill={KIN.green} />
          </g>
        </svg>
        {ligou && f < p.fVps + 30 ? (
          <div style={{ position: "absolute", left: RACK.x, top: CABO1.y, width: 0, height: 0 }}>
            <Ricochet frame={f} fps={fps} impactFrame={p.fVps} colors={[KIN.green, KIN.cyan]} count={16} spread={200} />
          </div>
        ) : null}
      </AbsoluteFill>
      {iClaude.flash > 0.004 ? <Flash opacity={iClaude.flash * 0.6} color={KIN.cyan} at="59% 39%" /> : null}
      {iSnap.flash > 0.004 ? <Flash opacity={iSnap.flash * 0.85} color={KIN.green} at="78% 55%" /> : null}
    </AbsoluteFill>
  );
};

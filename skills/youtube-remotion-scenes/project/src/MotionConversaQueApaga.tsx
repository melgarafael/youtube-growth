import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Glifo } from "./glifosV2";
import { MORTO } from "./lajeVps";

export const FUP = {
  col: { x: 1225, y: 515, w: 265, h: 495 },
  avatar: { x: 1290, y: 560, tam: 52 },
  no: { x: 1430, y: 560, r: 22 },
  bolha: { w: 150, h: 36, r: 12 },
   ys: [620, 675, 730, 785, 840, 895],

  xCliente: 1245, xEmpresa: 1320,
  corMorto: MORTO,
} as const;

const ladoX = (i: number) => (i % 2 === 0 ? FUP.xCliente : FUP.xEmpresa);

const Bolha: React.FC<{
  i: number; p: number; op?: number; cor: string; fill?: number; tracejado?: boolean;
  dx?: number; pulso?: number; glow?: string; children?: React.ReactNode;
}> = ({ i, p, op = 1, cor, fill = 0.1, tracejado = false, dx = 0, pulso = 1, glow, children }) => {
  if (p <= 0.01 || op <= 0.005) return null;
  const x = ladoX(i) + dx, y = FUP.ys[i]!;
  const cx = x + FUP.bolha.w / 2, cy = y + FUP.bolha.h / 2;
  return (
    <g opacity={op * Math.min(1, p)}
       transform={`translate(${cx} ${cy}) scale(${pulso}) translate(${-cx} ${-cy})`}>
      <rect x={x} y={y} width={FUP.bolha.w} height={FUP.bolha.h} rx={FUP.bolha.r}
            fill={cor} fillOpacity={fill} stroke={cor} strokeWidth={2.2}
            strokeDasharray={tracejado ? "7 5" : undefined} filter={glow} />
      {!tracejado && !children && [0, 1].map((k) => (
        <rect key={k} x={x + 14} y={y + 12 + k * 10} width={(FUP.bolha.w - 28) * (k ? 0.55 : 0.82)}
              height={4} rx={2} fill={cor} opacity={0.5} />
      ))}
      {children}
    </g>
  );
};

export const conversaQueApagaSchema = z.object({
  durF: z.number().int().default(333),
  transparent: z.boolean().default(true),
  impactFrame: z.number().int().default(256),

  zonaX: z.number().default(1225),
  zonaY: z.number().default(515),
  zonaW: z.number().default(265),
  zonaH: z.number().default(495),
  scrimOp: z.number().default(0.9),
  fadeL: z.number().default(40),
  fadeR: z.number().default(40),
  fadeT: z.number().default(38),
  fadeB: z.number().default(48),
  fadeOutF: z.number().int().default(9),

  bAvatar: z.number().int().default(55),
  bBolhas: z.number().int().default(81),
  bNo: z.number().int().default(104),
  bVazio1: z.number().int().default(139),
  bVazio2: z.number().int().default(156),
  bPreco: z.number().int().default(187),
  bPulsoPreco: z.number().int().default(199),
  bSumiu: z.number().int().default(208),
  bVendedor: z.number().int().default(244),
  bPing: z.number().int().default(276),
  bReativa: z.number().int().default(296),
  bPreenche: z.number().int().default(314),
  staggerF: z.number().int().default(4),

  shake: z.number().default(3),
  pulse: z.number().default(0.12),
});
export const conversaQueApagaDefaults: z.infer<typeof conversaQueApagaSchema> =
  conversaQueApagaSchema.parse({});

const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

export const MotionConversaQueApaga: React.FC<z.infer<typeof conversaQueApagaSchema>> = ({
  durF, transparent, impactFrame,
  zonaX, zonaY, zonaW, zonaH, scrimOp, fadeL, fadeR, fadeT, fadeB, fadeOutF,
  bAvatar, bBolhas, bNo, bVazio1, bVazio2, bPreco, bPulsoPreco, bSumiu, bVendedor,
  bPing, bReativa, bPreenche, staggerF, shake, pulse,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake, pulse });
  const fade = ip(frame, [durF - fadeOutF, durF - 1], [1, 0]);
  const alfa = fade * ip(frame, [0, 6], [0, 1]);
  const G = "url(#fup-glow)";

  const pAv = ip(frame, [bAvatar, bAvatar + 9], [0, 1], SNAP);
  const esmaece = ip(frame, [bVazio2, bVazio2 + 12], [1, 0.5]);
  const dissolve = ip(frame, [bSumiu, bSumiu + 8], [0, 1], SUCK);
  const volta = ip(frame, [bReativa, bReativa + 10], [0, 1], OUT);
  const opAv = pAv * esmaece * (1 - dissolve) + volta;
  const flashVerde = ip(frame, [bReativa, bReativa + 4, bReativa + 16], [0, 1, 0]);

  const pNo = ip(frame, [bNo, bNo + 8], [0, 1], SNAP);
  const pulsaNo = 1 + 0.18 * ip(frame, [bVendedor, bVendedor + 5, bVendedor + 18], [0, 1, 0]);
  const corNo = frame >= bVendedor ? KIN.gold : KIN.cyan;

  const crava = ip(frame, [impactFrame - 10, impactFrame], [0, 1], SUCK);
  const ricochete = ip(frame, [impactFrame, impactFrame + 5, impactFrame + 12], [0, -6, 0]);
  const tPing = frame >= bPing ? ip(frame, [bPing, bPing + 18], [0, 1]) : -1;

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox x={zonaX} y={zonaY} w={zonaW} h={zonaH} fadeL={fadeL} fadeR={fadeR}
                fadeT={fadeT} fadeB={fadeB} op={scrimOp * alfa} />
      <AbsoluteFill style={{ opacity: alfa }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
          <defs><GlowDefs id="fup-glow" std={3.5} /></defs>
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
            <rect x={FUP.col.x + 8} y={FUP.col.y + 14}
                  width={FUP.col.w - 16} height={FUP.col.h - 28} rx={16}
                  fill="none" stroke={FUP.corMorto} strokeWidth={2}
                  strokeOpacity={0.55} pathLength={100} strokeDasharray={100}
                  strokeDashoffset={100 * (1 - ip(frame, [0, 12], [0, 1], OUT))} />
            <line x1={FUP.col.x + 22} y1={FUP.col.y + 82} x2={FUP.col.x + FUP.col.w - 22}
                  y2={FUP.col.y + 82} stroke={FUP.corMorto} strokeWidth={1.6} strokeOpacity={0.5}
                  opacity={ip(frame, [4, 14], [0, 1], OUT)} />
            <line x1={FUP.col.x + 18} y1={FUP.avatar.y + 40}
                  x2={FUP.col.x + 18}
                  y2={FUP.avatar.y + 40 + (FUP.ys[5]! + 30 - FUP.avatar.y - 40) * ip(frame, [0, 10], [0, 1], OUT)}
                  stroke={KIN.cyan} strokeWidth={2} opacity={0.35 + 0.35 * ip(frame, [bPreenche, bPreenche + 14], [0, 1])} />

            {opAv > 0.01 && (
              <g opacity={opAv} transform={`translate(${FUP.avatar.x} ${FUP.avatar.y}) scale(${Math.min(1.1, pAv + volta * 0.1)})`}
                 filter={volta > 0.4 ? G : undefined}>
                <circle r={FUP.avatar.tam * 0.56} fill={volta > 0.4 ? KIN.green : KIN.gold} fillOpacity={0.1} />
                <Glifo nome="avatar" cor={volta > 0.4 ? KIN.green : KIN.gold} tam={FUP.avatar.tam} peso={2} />
              </g>
            )}
            {dissolve > 0.01 && volta < 0.98 && Array.from({ length: 10 }, (_, k) => {
              const d = dissolve * (1 - volta);
              const a = (k / 10) * Math.PI * 2;
              return (
                <circle key={k} cx={FUP.avatar.x + Math.cos(a) * 16 * d}
                        cy={FUP.avatar.y - 70 * d - Math.abs(Math.sin(a)) * 10 * d}
                        r={3} fill={KIN.gold} opacity={0.9 * (1 - d) + 0.1} />
              );
            })}
            {flashVerde > 0.01 && (
              <circle cx={FUP.avatar.x} cy={FUP.avatar.y} r={40 + 40 * flashVerde}
                      fill="none" stroke={KIN.green} strokeWidth={3} opacity={0.7 * (1 - flashVerde)} />
            )}

            {pNo > 0.01 && (
              <g opacity={pNo} transform={`translate(${FUP.no.x} ${FUP.no.y}) scale(${pulsaNo})`} filter={G}>
                <circle r={FUP.no.r} fill={corNo} fillOpacity={0.14} stroke={corNo} strokeWidth={2.6} />
                <circle r={FUP.no.r * 0.34} fill={corNo} />
              </g>
            )}

            {[0, 1, 2].map((i) => {
              const f0 = bBolhas + i * staggerF;
              const p = ip(frame, [f0, f0 + 8], [0, 1], SNAP);
              const pulso = 1 + 0.12 * ip(frame, [f0 + 4, f0 + 7, f0 + 16], [0, 1, 0]);
              const cor = i % 2 === 0 ? KIN.gold : KIN.cyan;
              const pulsoPreco = i === 2 ? 1 + 0.14 * ip(frame, [bPulsoPreco, bPulsoPreco + 4, bPulsoPreco + 15], [0, 1, 0]) : 1;
              const temPreco = i === 2 && frame >= bPreco;
              return (
                <Bolha key={i} i={i} p={p} cor={cor} pulso={pulso * pulsoPreco} glow={temPreco ? G : undefined}>
                  {temPreco ? (
                    <g transform={`translate(${ladoX(i) + FUP.bolha.w / 2} ${FUP.ys[i]! + FUP.bolha.h / 2})`}
                       opacity={ip(frame, [bPreco, bPreco + 8], [0, 1], OUT)}>
                      <Glifo nome="etiquetapreco" cor={KIN.gold} tam={26} peso={2.2} />
                    </g>
                  ) : null}
                </Bolha>
              );
            })}

            {[3, 4, 5].map((i) => {
              const k = i - 3;
              const f0 = k === 0 ? bVazio1 : k === 1 ? bVazio2 : bSumiu;
              const p = ip(frame, [f0, f0 + 8], [0, 1], OUT);
              if (p <= 0.01) return null;
              const morto = frame >= bSumiu ? ip(frame, [bSumiu + (2 - k) * 4, bSumiu + (2 - k) * 4 + 10], [0, 1]) : 0;
              const cor = morto > 0.5 ? KIN.red : FUP.corMorto;

              const preenchido = i === 3 ? crava : ip(frame, [bPreenche + k * 6, bPreenche + k * 6 + 10], [0, 1], OUT);
              if (preenchido > 0.985) return null;
              return (
                <Bolha key={i} i={i} p={p} op={1 - preenchido} cor={cor} fill={morto > 0.5 ? 0.12 : 0.04}
                       tracejado />
              );
            })}

            {crava > 0.01 && (
              <g style={{ filter: `blur(${(1 - crava) * 4}px)` }}>
                <Bolha i={3} p={1} cor={KIN.gold} fill={0.16}
                       dx={(1 - crava) * 240} pulso={1 + 0.1 * ip(frame, [impactFrame, impactFrame + 4, impactFrame + 14], [0, 1, 0])}
                       glow={G} />
                <g transform={`translate(0 ${ricochete})`} />
              </g>
            )}
            {[4, 5].map((i) => {
              const k = i - 4;
              const p = ip(frame, [bPreenche + k * 6, bPreenche + k * 6 + 10], [0, 1], OUT);
              if (p <= 0.01) return null;
              return <Bolha key={i} i={i} p={p} cor={KIN.green} fill={0.12} />;
            })}

            {tPing > 0 && tPing < 1 && (
              <circle cx={ladoX(3) + FUP.bolha.w / 2}
                      cy={FUP.ys[3]! + 18 - (FUP.ys[3]! + 18 - FUP.avatar.y) * OUT(tPing)}
                      r={10 + 26 * tPing} fill="none" stroke={KIN.cyan} strokeWidth={2.6}
                      opacity={0.8 * (1 - tPing)} />
            )}
          </g>
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

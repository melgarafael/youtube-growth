import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { SANS } from "./kitB3";
import { ScrimBox } from "./scrimBox";
import { Glifo } from "./glifosV2";
import { Laje, LajeDefs, MORTO, ModuloSistema, Onda, lajeGeo } from "./lajeVps";
import { Feixe, PORTA, Porta, Telinha, portaNaLaje } from "./portaDaVps";

export const hackearAMaquinaSchema = z.object({
  durF: z.number(), impactFrame: z.number(), transparent: z.boolean(), fSai: z.number(),
  zonaX: z.number(), zonaY: z.number(), zonaW: z.number(), zonaH: z.number(),
  scrimOp: z.number(), fadeL: z.number(), fadeR: z.number(), fadeT: z.number(), fadeB: z.number(),
  telinhaX: z.number(), telinhaY: z.number(), telinhaW: z.number(), telinhaH: z.number(),
  lajeCx: z.number(), lajeY: z.number(), lajeW: z.number(),

  portaFx: z.number(), portaW: z.number(), portaH: z.number(),
  repoX: z.number(), repoY: z.number(), repoTam: z.number(),
  moduloX: z.number(), moduloW: z.number(), moduloH: z.number(),
  nucleoX: z.number(), nucleoY: z.number(), nucleoTam: z.number(),
  rotuloIA: z.string(), rotuloTam: z.number(), rotuloX: z.number(), rotuloY: z.number(),

  fFeixe: z.number(), fPorta: z.number(), fChave: z.number(), fBalanca: z.number(),
  fAnelVerde: z.number(), fSolida: z.number(), fShimmer: z.number(), fSobe: z.number(),
  fRepo: z.number(), fClone: z.number(), fAbre: z.number(), fPousa: z.number(),
  fLeds: z.number(), fNucleo: z.number(), fViaja: z.number(), fEntra: z.number(), fAssenta: z.number(),
  shake: z.number(),
  corOuro: z.string(), corCiano: z.string(), corVerde: z.string(), corMorto: z.string(),
});
type Props = z.infer<typeof hackearAMaquinaSchema>;

const ip = (f: number, a: number, b: number, x: number, y: number, e?: (t: number) => number) =>
  interpolate(f, [a, b], [x, y], e ? { ...clamp, easing: e } : clamp);

const Clarao: React.FC<{ x: number; y: number; r: number; cor: string; op: number; id: string }> =
  ({ x, y, r, cor, op, id }) =>
    op <= 0.004 ? null : (
      <g style={{ mixBlendMode: "screen" }} opacity={op}>
        <defs>
          <radialGradient id={id}>
            <stop offset="0%" stopColor={cor} stopOpacity={0.95} />
            <stop offset="45%" stopColor={cor} stopOpacity={0.26} />
            <stop offset="100%" stopColor={cor} stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
      </g>
    );

const RicoSvg: React.FC<{ frame: number; f0: number; x: number; y: number; cores: [string, string] }> =
  ({ frame, f0, x, y, cores }) => {
    const d = frame - f0;
    if (d < 0 || d > 22) return null;
    return (
      <g>
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2 + 0.35;
          const t = Math.max(0, Math.min(1, (d - (i % 3)) / 18));
          const r = 6 + OUT(t) * 44;
          const op = t <= 0 ? 0 : (1 - t) * 0.85;
          return op <= 0.02 ? null : (
            <circle key={i} cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r - t * 10}
                    r={3 - 2 * t} fill={i % 2 ? cores[0] : cores[1]} opacity={op} />
          );
        })}
      </g>
    );
  };

export const MotionHackearAMaquina: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, p.impactFrame, { shake: p.shake, pulse: 0.16, flashDur: 9 });
  const fade = ip(frame, 0, 4, 0, 1) * (1 - ip(frame, p.fSai, p.durF, 0, 1));

  const sobe = ip(frame, p.fSobe, p.fSobe + 8, 0, 6, SNAP);
  const g = lajeGeo(p.lajeCx, p.lajeY - sobe, p.lajeW);

  const porta = { x: portaNaLaje(g, PORTA.h, p.portaFx).x, y: g.yf + p.portaH };
  const telDir = p.telinhaX + p.telinhaW / 2 + 2;

  const pFeixe = ip(frame, p.fFeixe, p.fFeixe + 5, 0, 1, SUCK);
  const pPorta = ip(frame, p.fPorta, p.fPorta + 9, 0, 1, OUT);

  const opChave = ip(frame, p.fChave - 6, p.fChave + 6, 0, 1);
  const balanca = ip(frame, p.fBalanca, p.fBalanca + 10, 1, 0, SNAP) * 8 * Math.sin((frame - p.fBalanca) * 0.7);
  const tOnda = ip(frame, p.fAnelVerde, p.fAnelVerde + 9, 0, 1);

  const solida = ip(frame, p.fSolida, p.fSolida + 7, 0, 1, SNAP);
  const shimmer = frame >= p.fShimmer && frame < p.fShimmer + 12
    ? ip(frame, p.fShimmer, p.fShimmer + 12, 0, 1) : -1;
  const costura = solida * (0.7 + 0.3 * Math.sin(frame * 0.2));

  const pRepo = ip(frame, p.fRepo, p.fRepo + 6, 0, 1, SNAP);
  const tClone = ip(frame, p.fClone, p.fPousa, 0, 1, SUCK);
  const opClone = ip(frame, p.fClone, p.fClone + 4, 0, 1);
  const giroChave = ip(frame, p.fAbre, p.fAbre + 8, 0, 102, SNAP);
  const abertura = ip(frame, p.fAbre, p.fAbre + 9, 0, 1, SNAP);
  const pousou = frame >= p.fPousa;
  const pousoPulso = ip(frame, p.fPousa, p.fPousa + 8, 1, 0, SNAP);
  const leds = [0, 1, 2].map((i) => ip(frame, p.fLeds + i * 2.4, p.fLeds + 8 + i * 2.4, 0, 1));
  const clX = p.telinhaX + tClone * (p.moduloX - p.telinhaX);
  const clY = (p.telinhaY - 26) + tClone * (g.y - p.telinhaY + 26);

  const opNuc = ip(frame, p.fNucleo, p.fNucleo + 5, 0, 1, SNAP);
  const tIA = ip(frame, p.fViaja, p.fAssenta, 0, 1, SUCK);
  const iaX = p.nucleoX + tIA * (p.moduloX + p.moduloW * 0.9 - p.nucleoX);
  const iaY = p.nucleoY + tIA * (g.y - 22 - p.nucleoY);
  const opRotulo = opNuc * (1 - ip(frame, p.fViaja, p.fViaja + 8, 0, 1));
  const pulsaIA = frame >= p.fAssenta ? 1 + 0.08 * Math.sin((frame - p.fAssenta) * 0.45) : 1;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg }}>
      <ScrimBox x={p.zonaX} y={p.zonaY} w={p.zonaW} h={p.zonaH}
                fadeL={p.fadeL} fadeR={p.fadeR} fadeT={p.fadeT} fadeB={p.fadeB}
                op={p.scrimOp * fade} />
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <LajeDefs id="hm" />
          <clipPath id="hm-clip">
            <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
          </clipPath>
        </defs>
        <g clipPath="url(#hm-clip)" opacity={fade}>
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
            <Laje g={g} estado={solida > 0.5 ? "solida" : "fantasma"}
                  op={0.45 + 0.55 * solida} costura={costura} grade={0.4 + 0.3 * solida}
                  shimmer={shimmer} sombra={0.35 - 0.12 * (sobe / 6)} yChao={215} sw={2.6 + 1.4 * solida} />
            <g opacity={0.6}>
              <Telinha x={p.telinhaX} y={p.telinhaY} w={p.telinhaW} h={p.telinhaH}
                       cursor={0} p={1} />
            </g>
            <rect x={p.telinhaX - p.telinhaW / 2 + p.telinhaW * 0.0625 * 0.9 + 10}
                  y={p.telinhaY - p.telinhaH / 2 + 8} width={14} height={18}
                  fill={p.corCiano} opacity={frame % 30 < 15 ? 0.95 : 0.12} />
            <Feixe x1={telDir} y1={p.telinhaY - 4} x2={porta.x} y2={porta.y - p.portaH * 0.5}
                   p={pFeixe} rastro={0.9} cor={p.corCiano} />
            <Porta x={porta.x} y={porta.y} w={p.portaW} h={p.portaH}
                   p={pPorta} abertura={abertura} pontosAcesos={0}
                   chave={{ op: opChave * (1 - ip(frame, p.fAbre + 6, p.fAbre + 14, 0, 1)), giro: giroChave + balanca }}
                   cor={p.corOuro} glow="url(#hm-glow)" />
            <Onda x={porta.x} y={porta.y - p.portaH * 0.45} r0={8} r1={30} t={tOnda} cor={p.corVerde} />

            {pRepo > 0.01 && (
              <Glifo nome="repo" cor={p.corOuro} tam={p.repoTam * (0.6 + 0.4 * pRepo)}
                     x={p.repoX} y={p.repoY} peso={1.9} opacidade={pRepo} filtro="url(#hm-glow)" />
            )}
            {opClone > 0.01 && !pousou && (
              <>
                {[0.34, 0.2, 0.1].map((o, i) => (
                  <g key={i} opacity={opClone * o}>
                    <ModuloSistema x={clX - (i + 1) * 13} y={clY + (i + 1) * 3}
                                   w={p.moduloW} h={p.moduloH} estado="fantasma" cor={p.corOuro} />
                  </g>
                ))}
                <ModuloSistema x={clX} y={clY} w={p.moduloW} h={p.moduloH}
                               estado="fantasma" op={opClone} cor={p.corOuro} />
              </>
            )}
            {pousou && (
              <ModuloSistema x={p.moduloX} y={g.y} w={p.moduloW} h={p.moduloH}
                             estado="solido" leds={leds}
                             whats={ip(frame, p.fPousa, p.fPousa + 5, 0, 1) * (1 - ip(frame, p.fPousa + 6, p.fPousa + 14, 0, 1))}
                             pulso={1 + 0.12 * pousoPulso} cor={p.corOuro} glow="url(#hm-glow)" />
            )}

            {opNuc > 0.01 && (
              <g transform={`translate(${iaX} ${iaY}) scale(${pulsaIA}) translate(${-iaX} ${-iaY})`}>
                <Glifo nome="nucleo" cor={p.corCiano} tam={p.nucleoTam} x={iaX} y={iaY}
                       peso={2} opacidade={opNuc} filtro="url(#hm-glow)" />
              </g>
            )}
            {opRotulo > 0.01 && (
              <text x={p.rotuloX} y={p.rotuloY} fontFamily={SANS} fontWeight={600}
                    fontSize={p.rotuloTam} fill={p.corCiano} opacity={opRotulo}>
                {p.rotuloIA}
              </text>
            )}
            <RicoSvg frame={frame} f0={p.impactFrame} x={porta.x} y={porta.y - p.portaH * 0.5}
                     cores={[p.corOuro, p.corCiano]} />
            <Clarao id="hm-cl" x={porta.x} y={porta.y - p.portaH * 0.5} r={150}
                    cor={p.corOuro} op={imp.flash * 0.85} />
          </g>
        </g>
      </svg>
      <div style={{ display: "none" }}>{`${MORTO}${p.corMorto}`}</div>
    </AbsoluteFill>
  );
};

export const hackearAMaquinaDefaults: Props = {
  durF: 465, impactFrame: 87, transparent: true, fSai: 456,
  zonaX: 1450, zonaY: 0, zonaW: 470, zonaH: 360,
  scrimOp: 0.82, fadeL: 140, fadeR: 0, fadeT: 0, fadeB: 120,
  telinhaX: 1532, telinhaY: 250, telinhaW: 150, telinhaH: 86,
  lajeCx: 1745, lajeY: 140, lajeW: 300,
  portaFx: 0.25, portaW: 52, portaH: 84,
  repoX: 1500, repoY: 88, repoTam: 52,
  moduloX: 1806, moduloW: 80, moduloH: 48,
  nucleoX: 1478, nucleoY: 330, nucleoTam: 30,
  rotuloIA: "Claude Code", rotuloTam: 40, rotuloX: 1500, rotuloY: 344,
  fFeixe: 0, fPorta: 4, fChave: 28, fBalanca: 56,
  fAnelVerde: 61, fSolida: 87, fShimmer: 95, fSobe: 126,
  fRepo: 164, fClone: 194, fAbre: 211, fPousa: 238,
  fLeds: 271, fNucleo: 394, fViaja: 428, fEntra: 439, fAssenta: 454,
  shake: 3,
  corOuro: KIN.gold, corCiano: KIN.cyan, corVerde: KIN.green, corMorto: MORTO,
};

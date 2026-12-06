import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Laje, LajeDefs, ModuloSistema, flutua, lajeGeo } from "./lajeVps";

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

export const agenteTrabalhaSchema = z.object({
  durF: z.number().int(),
  transparent: z.boolean(),
  impactFrame: z.number().int(),
  zx: z.number(), zy: z.number(), zw: z.number(), zh: z.number(),
  scrimOp: z.number(),
  scrimFadeL: z.number(), scrimFadeR: z.number(), scrimFadeT: z.number(), scrimFadeB: z.number(),
  fadeOutF: z.number().int(),
  noX: z.number(), noY: z.number(), noTam: z.number(),
  trilhoX0: z.number(), trilhoX1: z.number(),
  divisoriaY: z.number(),
  moduloX: z.number(), moduloY0: z.number(), lajeY: z.number(), lajeW: z.number(),
  corBase: z.string(), corPulso: z.string(), corViva: z.string(), corMorta: z.string(),
});
export const agenteTrabalhaDefaults: z.infer<typeof agenteTrabalhaSchema> = {
  durF: 148, transparent: true, impactFrame: 137,
  zx: 1450, zy: 0, zw: 470, zh: 360,
  scrimOp: 0.72, scrimFadeL: 80, scrimFadeR: 24, scrimFadeT: 24, scrimFadeB: 70,
  fadeOutF: 9,
  noX: 1560, noY: 110, noTam: 56,
  trilhoX0: 1620, trilhoX1: 1880,
  divisoriaY: 190,
  moduloX: 1685, moduloY0: 282, lajeY: 320, lajeW: 220,
  corBase: KIN.gold, corPulso: KIN.cyan, corViva: KIN.green, corMorta: "#5A6470",
};

export const MotionAgenteTrabalhaEnquanto: React.FC<z.infer<typeof agenteTrabalhaSchema>> = ({
  durF, transparent, impactFrame, zx, zy, zw, zh,
  scrimOp, scrimFadeL, scrimFadeR, scrimFadeT, scrimFadeB, fadeOutF,
  noX, noY, noTam, trilhoX0, trilhoX1, divisoriaY,
  moduloX, moduloY0, lajeY, lajeW, corBase, corPulso, corViva, corMorta,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 2, pulse: 0.1 });
  const fade = c01(ip(frame, [durF - fadeOutF, durF - 1], [1, 0]));
  const entra = c01(ip(frame, [0, 5], [0, 1], OUT));
  const vivo = fade * entra;
  const g = "url(#at-glow)";

  const B = { acelera: 12, segunda: 58, solido: 76, whats: 100, laje: 130 };

  const enche = ip(frame, [0, B.acelera, durF - 1], [0.04, 0.2, 0.9], OUT);
  const px = trilhoX0 + (trilhoX1 - trilhoX0) * enche;
  const vidaNo = 1 + 0.04 * Math.sin((frame - B.acelera) / (30 / (2 * Math.PI * 0.9)));

  const divP = c01(ip(frame, [B.segunda, B.segunda + 7], [0, 1], OUT));
  const nasceMod = c01(ip(frame, [B.segunda + 4, B.segunda + 14], [0, 1], SNAP));
  const solido = c01(ip(frame, [B.solido, B.solido + 5], [0, 1], SNAP));
  const desce = c01(ip(frame, [B.solido + 4, impactFrame], [0, 1], SUCK));
  const whats = ip(frame, [B.whats, B.whats + 4, B.whats + 16], [0, 1, 0.3]);
  const lajeP = c01(ip(frame, [B.laje, B.laje + 7], [0, 1], OUT));

  const bob = flutua(frame, 3, 0.8) * (1 - desce);
  const lj = lajeGeo(moduloX, lajeY, lajeW);
  const modBase = moduloY0 + (lajeY - 2 - moduloY0) * desce + bob;
  const pousou = c01(ip(frame, [impactFrame, impactFrame + 4], [0, 1], OUT));

  return (
    <AbsoluteFill style={transparent ? undefined : { backgroundColor: KIN.bg }}>
      {scrimOp > 0.005 ? (
        <ScrimBox x={zx} y={zy} w={zw} h={zh}
          fadeL={scrimFadeL} fadeR={scrimFadeR} fadeT={scrimFadeT} fadeB={scrimFadeB}
          op={scrimOp * vivo} />
      ) : null}

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs><GlowDefs id="at-glow" std={3} /></defs>
        <LajeDefs id="at-laje" />

        <g opacity={vivo} transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
          <line x1={trilhoX0} y1={noY} x2={trilhoX1} y2={noY} stroke={corMorta} strokeWidth={3}
            strokeLinecap="round" opacity={0.75} />
          <line x1={trilhoX0} y1={noY} x2={px} y2={noY} stroke={corBase} strokeWidth={11}
            strokeLinecap="round" strokeOpacity={0.18} />
          <line x1={trilhoX0} y1={noY} x2={px} y2={noY} stroke={corBase} strokeWidth={4}
            strokeLinecap="round" strokeOpacity={0.98} />
          <circle cx={px} cy={noY} r={4.6 + 1.4 * Math.sin(frame / 3)} fill={corPulso} filter={g} />

          <g transform={`translate(${noX} ${noY}) scale(${vidaNo})`}>
            <circle r={noTam / 2} fill="none" stroke={corPulso} strokeWidth={3} opacity={0.9} filter={g} />
            <circle r={noTam * 0.5 + 8} fill="none" stroke={corPulso} strokeWidth={1.4}
              opacity={0.25 + 0.25 * Math.sin(frame / 5)} />
            <circle r={noTam * 0.24} fill={corBase} opacity={0.9} filter={g} />
          </g>

          {divP > 0.01 ? (
            <line x1={zx + 20} y1={divisoriaY} x2={zx + 20 + (zw - 44) * divP} y2={divisoriaY}
              stroke={corPulso} strokeWidth={1.5} opacity={0.7} />
          ) : null}

          {lajeP > 0.01 ? (
            <Laje g={lj} p={lajeP} estado="solida"
              costura={pousou * (0.75 + 0.25 * Math.sin(frame / 6))}
              corCostura={corPulso} sombra={0.25 * pousou} />
          ) : null}
          {nasceMod > 0.01 ? (
            <ModuloSistema x={moduloX} y={modBase} w={140} h={84}
              estado={solido > 0.5 ? "solido" : "fantasma"}
              p={nasceMod} whats={whats} pulso={1 + imp.pulse}
              cor={corBase} glow={g} />
          ) : null}
          {imp.flash > 0.004 ? (
            <circle cx={moduloX} cy={lajeY - 40} r={54} fill={corBase} opacity={imp.flash * 0.3} filter={g} />
          ) : null}
          {whats > 0.5 ? (
            <circle cx={moduloX + 52} cy={modBase - 16} r={12} fill={corViva} opacity={0.35 * whats} />
          ) : null}
        </g>
      </svg>

      <div style={{ position: "absolute", left: moduloX, top: lajeY - 30, width: 0, height: 0, opacity: vivo }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corBase, corPulso]} count={10} spread={80} />
      </div>
    </AbsoluteFill>
  );
};

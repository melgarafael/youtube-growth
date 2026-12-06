import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { Glifo } from "./glifosV2";
import { ScrimBox } from "./scrimBox";
import { flutua, Laje, lajeGeo, LajeDefs, ModuloSistema } from "./lajeVps";

export const nenhumRealSchema = z.object({
  durF: z.number(), transparent: z.boolean(), impactFrame: z.number(),
  fadeInF: z.number(), fadeOutF: z.number(), scrimOp: z.number(),
});
export type NenhumRealProps = z.infer<typeof nenhumRealSchema>;
export const nenhumRealDefaults: NenhumRealProps = {
  durF: 130, transparent: true, impactFrame: 21, fadeInF: 5, fadeOutF: 10, scrimOp: 0.8,
};

const ID = "nr";
const c01 = (v: number) => Math.max(0, Math.min(1, v));
const CAM = { x0: 130, y0: 360, x1: 280, y1: 150 };

const Bolso: React.FC<{ x: number; y: number; esc?: number; p?: number; op?: number; verde?: number }> =
  ({ x, y, esc = 1, p = 1, op = 1, verde = 0 }) => (
    <g transform={`translate(${x} ${y}) scale(${(0.6 + 0.4 * Math.min(p, 1.3)) * esc})`} opacity={c01(p * 1.6) * op}>
      {verde > 0.01 && <circle r={64} fill={KIN.green} opacity={0.16 * verde} />}
      <Glifo nome="bolso" cor={verde > 0.5 ? KIN.green : KIN.gold} tam={110} peso={1.8} />
    </g>
  );

export const MotionNenhumReal: React.FC<NenhumRealProps> = ({ durF, transparent, impactFrame, fadeInF, fadeOutF, scrimOp }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const full = !transparent;
  const p = (f0: number, dur: number, e: (t: number) => number = SNAP) =>
    interpolate(frame, [f0, f0 + dur], [0, 1], { ...clamp, easing: e });
  const fade = full ? 1 : Math.min(
    fadeInF > 0 ? interpolate(frame, [0, fadeInF], [0, 1], clamp) : 1,
    fadeOutF > 0 ? interpolate(frame, [durF - fadeOutF, durF - 1], [1, 0], clamp) : 1,
  );
  const imp = useImpact(frame, fps, impactFrame, { shake: 2.4 });

  const g = lajeGeo(300, 152, 110, { h: 12 });
  const bal = flutua(frame, 3, 0.8);

  const sobe = p(12, 9, SUCK), volta = p(35, 10, SNAP);
  const moedaY = 400 - 30 * sobe + 30 * volta;
  const abre = p(21, 8, SNAP) * 70;
  const aberto = frame >= 21;
  const tPulso = frame >= 53 && frame < 79 ? p(53, 24, SUCK) : -1;
  const px = CAM.x0 + (CAM.x1 - CAM.x0) * c01(tPulso);
  const py = CAM.y0 + (CAM.y1 - CAM.y0) * c01(tPulso);
  const acende = c01((frame - 74) / 8);
  const pulsa = (f0: number) => (frame >= f0 && frame < f0 + 14 ? Math.sin(((frame - f0) / 14) * Math.PI) : 0);

  return (
    <AbsoluteFill style={{ background: full ? KIN.bg : undefined }}>
      <ScrimBox x={0} y={0} w={440} h={520} fadeL={0} fadeR={56} fadeT={0} fadeB={56} op={scrimOp * fade} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs><GlowDefs id={`${ID}-glow`} std={3.2} /></defs>
        <LajeDefs id={ID} />
        <g opacity={fade} transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
          <g transform={`translate(0 ${bal})`}>
            <Laje g={g} estado="solida" p={1} costura={0.7} />
            <ModuloSistema x={300} y={146} w={120} h={74} estado="solido" whats={acende} p={1}
                           glow={`url(#${ID}-glow)`} leds={[acende, acende * 0.8, acende * 0.6]} />
          </g>
          <line x1={CAM.x0} y1={CAM.y0} x2={CAM.x1} y2={CAM.y1} stroke={aberto ? KIN.green : "#5A6470"}
                strokeWidth={2.2} strokeDasharray="8 7" strokeOpacity={0.85} strokeLinecap="round" />
          <g transform={`translate(200 260)`}>
            <g transform={`rotate(${-abre})`} style={{ transformOrigin: "-14px 0px" }}>
              <line x1={-28} y1={0} x2={-2} y2={0} stroke={aberto ? KIN.green : "#5A6470"} strokeWidth={4} strokeLinecap="round" />
            </g>
            <g transform={`rotate(${abre})`} style={{ transformOrigin: "14px 0px" }}>
              <line x1={2} y1={0} x2={28} y2={0} stroke={aberto ? KIN.green : "#5A6470"} strokeWidth={4} strokeLinecap="round" />
            </g>
            <Glifo nome="portao" cor={aberto ? KIN.green : "#5A6470"} tam={60} peso={1.8}
                   opacidade={0.9 - 0.55 * c01(abre / 70)} filtro={`url(#${ID}-glow)`} />
            {frame >= 21 && frame < 39 && <circle r={22 + 40 * ((frame - 21) / 18)} fill="none" stroke={KIN.green} strokeWidth={2.4} opacity={0.7 * (1 - (frame - 21) / 18)} />}
          </g>
          <Bolso x={110} y={400} verde={pulsa(118)} />
          {frame >= 79 && <Bolso x={230} y={400} esc={0.8} p={p(79, 10)} op={0.85} verde={pulsa(101)} />}
          <Glifo nome="moeda" cor={KIN.gold} tam={36} x={110} y={moedaY - 34} peso={2} filtro={`url(#${ID}-glow)`} />
          {frame >= 89 && <Glifo nome="moeda" cor={KIN.gold} tam={28} x={230} y={372} peso={2} opacidade={c01(p(89, 8) * 1.6)} />}
          {tPulso >= 0 && (
            <g>
              <circle cx={px} cy={py} r={7.5} fill={KIN.green} filter={`url(#${ID}-glow)`} />
              <circle cx={px + (CAM.x0 - CAM.x1) * 0.05} cy={py + (CAM.y0 - CAM.y1) * 0.05} r={4.5} fill={KIN.green} opacity={0.4} />
            </g>
          )}
        </g>
      </svg>
      {imp.flash > 0.004 && <Flash opacity={imp.flash * 0.45 * fade} color={KIN.green} at="12% 25%" />}
    </AbsoluteFill>
  );
};

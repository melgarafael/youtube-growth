import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { Flash, KIN, Ricochet, SNAP, SUCK, Vignette, clamp, useImpact } from "./fx";
import {
  Cavalete, Chao, LAJE, LajeDefs, Laje, ModuloSistema, Onda, POSES, cameraVirtual, camTransformEm, flutua, lajeGeo,
} from "./lajeVps";

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (frame: number, f0: number, frames: number, easing: (t: number) => number = SUCK) =>
  interpolate(frame, [f0, f0 + Math.max(1, frames)], [0, 1], { ...clamp, easing });
const VP = { x: 0, y: 0, w: 1920, h: 1080 };

export const maquinaNoArSchema = z.object({
  durF: z.number(),
  transparent: z.boolean(),

  impactFrame: z.number(),

  frameDesce: z.number().default(30),

  frameNoAr: z.number(),
  corLaje: z.string(),
  corCostura: z.string(),
  corNoAr: z.string(),
});
export type MaquinaNoArProps = z.infer<typeof maquinaNoArSchema>;

export const maquinaNoArDefaults: MaquinaNoArProps = {
  durF: 214,
  transparent: false,
  impactFrame: 12,
  frameDesce: 30,
  frameNoAr: 90,
  corLaje: KIN.gold,
  corCostura: KIN.cyan,
  corNoAr: KIN.green,
};

export const MotionMaquinaNoAr: React.FC<MaquinaNoArProps> = ({
  durF, transparent, impactFrame, frameDesce, frameNoAr, corLaje, corCostura, corNoAr,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = POSES.maquinaNoAr;
  const imp = useImpact(frame, fps, impactFrame, { shake: 4 });

  const fPousa = frameDesce + 27;
  const fCav = frameNoAr + 5;
  const impPousa = useImpact(frame, fps, fPousa, { shake: 2, pulse: 0.12 });

  const pSobe = prog(frame, frameNoAr, 18, SNAP);
  const antecipa = frame >= frameNoAr - 3 && frame < frameNoAr ? 6 : 0;
  const balanco = frame > frameNoAr + 18 ? flutua(frame)  : 0;
  const dySobe = -P.sobe * pSobe + antecipa + balanco;

  const g = lajeGeo(P.laje.cx, P.laje.y + dySobe, P.laje.w, { h: P.laje.h });
  const gPes = lajeGeo(P.laje.cx, P.laje.y, P.laje.w, { h: P.laje.h });

  const solida = frame >= impactFrame;
  const pDesenho = solida ? 1 : prog(frame, 0, 12);
  const shimmer = frame >= 20 && frame < 36 ? (frame - 20) / 16 : -1;
  const costura = 0.7 + 0.3 * Math.sin((frame / fps) * 0.9 * Math.PI * 2);

  const pDesce = prog(frame, frameDesce, 27, SUCK);
  const modY = frame < frameDesce ? -999 : 200 + (P.laje.y + dySobe - 200) * pDesce;
  const whats = frame >= fPousa && frame < fPousa + 16 ? Math.sin(((frame - fPousa) / 16) * Math.PI) : 0;

  const pCavalete = prog(frame, fCav, 9);
  const tremor = frame >= fCav + 11 && frame < fCav + 21 ? 3 * Math.sin((frame - fCav - 11) * 1.6) : 0;
  const dissolve = prog(frame, fCav + 23, 12);
  const cavTopo = P.cavalete.yChao - (P.cavalete.yChao - P.cavalete.yTravessa) * Math.min(1, pCavalete * 1.5);

  const cam = cameraVirtual(
    [{ at: 0, cx: 960, cy: 600, sc: 1.68 }, { at: frameNoAr - 20, cx: 960, cy: 560, sc: 1.8, trans: 60 }],
    frame,
  );

  return (
    <AbsoluteFill style={{ background: transparent ? undefined : KIN.bg }}>
      {transparent ? null : <Vignette color={corLaje} />}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <LajeDefs id="mna" />
        <g transform={`translate(${imp.shakeX + impPousa.shakeX},${imp.shakeY + impPousa.shakeY})`}>
          <g transform={camTransformEm(cam, VP)}>
            <Chao x0={P.chao.x0} x1={P.chao.x1} y={P.chao.y} p={prog(frame, 0, 10)} />
            <Laje
              g={{ ...g, pes: pSobe > 0.02 ? [] : gPes.pes }}
              p={pDesenho}
              estado={solida ? "solida" : "fantasma"}
              costura={solida ? costura : 0}
              corCostura={pSobe > 0.5 ? corNoAr : corCostura}
              grade={prog(frame, 20, 10)}
              shimmer={shimmer}
              sombra={frame >= 12 ? 1 - pSobe : 0}
              yChao={P.chao.y}
              cor={corLaje}
              sw={solida ? 4 : LAJE.sw}
            />
            {frame >= frameDesce ? (
              <ModuloSistema
                x={P.laje.cx + g.skew / 2} y={modY} w={P.modulo.w} h={P.modulo.h}
                whats={whats} pulso={1 + impPousa.pulse}
                p={1} cor={corLaje} glow="url(#mna-glow)"
              />
            ) : null}
            <Onda x={P.laje.cx} y={P.laje.y + dySobe} r0={60} r1={200}
                  t={frame >= frameNoAr ? (frame - frameNoAr) / 18 : 0} cor={corNoAr} sw={3} opMax={0.6} />
            {dissolve < 0.01 ? (
              <g transform={`translate(${tremor ? Math.sin(P.cavalete.yTravessa * 7.3) * tremor : 0} 0)`}
                 fill="none" stroke={LAJE.corMorto} strokeWidth={4} strokeLinecap="round">
                <line x1={P.cavalete.x1} y1={P.cavalete.yChao} x2={P.cavalete.x1} y2={cavTopo} />
                <line x1={P.cavalete.x2} y1={P.cavalete.yChao} x2={P.cavalete.x2} y2={cavTopo} />
                {pCavalete > 0.66 && (
                  <line x1={P.cavalete.x1} y1={P.cavalete.yTravessa}
                        x2={P.cavalete.x1 + (P.cavalete.x2 - P.cavalete.x1) * Math.min(1, (pCavalete - 0.66) * 3)}
                        y2={P.cavalete.yTravessa} />
                )}
                {pCavalete > 0.3 && [P.cavalete.x1, P.cavalete.x2].map((px) => (
                  <g key={px} opacity={Math.min(1, (pCavalete - 0.3) * 4)}>
                    <line x1={px} y1={P.cavalete.yChao - 26} x2={px - 24} y2={P.cavalete.yChao} />
                    <line x1={px} y1={P.cavalete.yChao - 26} x2={px + 24} y2={P.cavalete.yChao} />
                  </g>
                ))}
              </g>
            ) : (
              <Cavalete x1={P.cavalete.x1} x2={P.cavalete.x2} yTravessa={P.cavalete.yTravessa}
                        yChao={P.cavalete.yChao} p={pCavalete} tremor={tremor} dissolve={dissolve} />
            )}
          </g>
        </g>
      </svg>
      {transparent ? null : <Flash opacity={imp.flash} color={corLaje} at="50% 66%" />}
      <div style={{ position: "absolute", left: 0, top: 120, width: "100%", height: "100%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corLaje, corCostura]} count={12} spread={170} />
      </div>
    </AbsoluteFill>
  );
};

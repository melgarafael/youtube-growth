import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, Ricochet, SNAP, SUCK, clamp, useImpact } from "./fx";
import { Glifo } from "./glifosV2";
import { ScrimBox } from "./scrimBox";
import {
  Bolso, Dreno, FUNIL, Funil, Lead, POSES_FUNIL, bicoXY, faixaCentro, faixaRect, paredeX,
} from "./funilEstagios";

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const OUTC = Easing.out(Easing.cubic);
const prog = (frame: number, f0: number, frames: number, easing: (t: number) => number = SUCK) =>
  interpolate(frame, [f0, f0 + Math.max(1, frames)], [0, 1], { ...clamp, easing });

const bump = (frame: number, f0: number, dur = 8) => {
  const t = (frame - f0) / dur;
  return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t);
};

export const funilDeEstagiosSchema = z.object({
  durF: z.number(),

  fase: z.enum(["b7-01", "b7-02"]),
  transparent: z.boolean(),
  impactFrame: z.number(),
  fadeOutF: z.number(),

  scrimX: z.number(),
  scrimY: z.number(),
  scrimW: z.number(),
  scrimH: z.number(),
  scrimOp: z.number(),

  scrimFadeL: z.number(),
  scrimFadeR: z.number(),
  scrimFadeT: z.number(),
  scrimFadeB: z.number(),
  corComercial: z.string(),
  corOnboarding: z.string(),
  corLead: z.string(),
  corFechada: z.string(),
});
export type FunilDeEstagiosProps = z.infer<typeof funilDeEstagiosSchema>;

export const funilDeEstagiosDefaults: FunilDeEstagiosProps = {
  durF: 118,
  fase: "b7-01",
  transparent: true,
  impactFrame: 86,
  fadeOutF: 10,
  scrimX: 90,
  scrimY: 250,
  scrimW: 330,
  scrimH: 750,
  scrimOp: 0.78,
  scrimFadeL: 50,
  scrimFadeR: 70,
  scrimFadeT: 100,
  scrimFadeB: 100,
  corComercial: KIN.gold,
  corOnboarding: KIN.cyan,
  corLead: KIN.cyan,
  corFechada: KIN.green,
};

export const MotionFunilDeEstagios: React.FC<FunilDeEstagiosProps> = ({
  durF, fase, transparent, impactFrame, fadeOutF, scrimX, scrimY, scrimW, scrimH, scrimOp, scrimFadeL, scrimFadeR, scrimFadeT, scrimFadeB,
  corComercial, corOnboarding, corLead, corFechada,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fade = fadeOutF > 0 ? 1 - c01((frame - (durF - 2 - fadeOutF)) / fadeOutF) : 1;
  const entra = prog(frame, 0, 6, OUTC);
  const imp = useImpact(frame, fps, impactFrame, { shake: fase === "b7-02" ? 3 : 2 });

  const gE = POSES_FUNIL.b7_01_esq;
  const gD = POSES_FUNIL.b7_01_dir;

  const acendeE = prog(frame, 86, 5, SNAP);
  const acendeD = prog(frame, 104, 5, SNAP);
  const acesoE = 0.6 + 0.4 * acendeE;
  const acesoD = 0.6 + 0.4 * acendeD;
  const cena01 = fase !== "b7-01" ? null : (
    <g>
      <Funil geo={gE} p={prog(frame, 12, 10, OUTC)} cor={corComercial} aceso={acesoE}
             acesas={Array.from({ length: 9 }, () => 0.2 + 0.35 * acendeE)} fillOp={0.10}
             glow={bump(frame, 42, 6) + bump(frame, 86, 8)} />
      <Funil geo={gD} p={prog(frame, 15, 10, OUTC)} cor={corOnboarding} aceso={acesoD}
             acesas={Array.from({ length: 10 }, () => 0.2 + 0.35 * acendeD)} fillOp={0.10}
             glow={bump(frame, 45, 6) + bump(frame, 104, 8)} />
    </g>
  );

  const g = POSES_FUNIL.b7_02;

  const BEATS = [20, 28, 47, 66, 88, 111, 129, 140, 156];
  const acesas = BEATS.map((f0, i) => (i === 6 || i === 8 ? 0 : c01((frame - f0) / 5)));

  const bico = bicoXY(g);
  const leadPos = (() => {
    if (frame < BEATS[0]!) {
      const t = prog(frame, 12, 8, SUCK);
      return { x: g.cx, y: g.topoY - 120 + (faixaCentro(g, 0).y - (g.topoY - 120)) * t, v: 1 - t, verde: 0 };
    }

    let i = 0;
    for (let k = 0; k <= 7; k++) if (frame >= BEATS[k]!) i = k;
    if (frame >= BEATS[7]!) {
      const t = prog(frame, BEATS[7]!, 10, SUCK);
      const de = faixaCentro(g, 7);
      return { x: g.cx, y: de.y + (bico.y + 40 - de.y) * t, v: Math.sin(Math.PI * t), verde: c01((t - 0.6) / 0.4) };
    }
    const de = faixaCentro(g, Math.max(0, i - 1));
    const para = faixaCentro(g, i);
    const t = prog(frame, BEATS[i]!, 5, SNAP);
    const osc = i === 5 && frame >= 111 && frame < 119 ? 6 * Math.sin((frame - 111) * 1.1) : 0;
    return { x: g.cx + osc, y: de.y + (para.y - de.y) * t, v: Math.sin(Math.PI * t), verde: 0 };
  })();
  const corLeadAtual = leadPos.verde > 0.5 ? corFechada : corLead;
  const GLIFOS: { f0: number; nome: string; sai: boolean }[] = [
    { f0: 47, nome: "gradedias", sai: false },
    { f0: 66, nome: "molduravideo", sai: false },
    { f0: 88, nome: "documento", sai: true },
  ];

  const cena02 = fase !== "b7-02" ? null : (
    <g>
      <Funil geo={g} p={prog(frame, 0, 12, OUTC)} cor={corComercial} aceso={1} acesas={acesas}
             fillOp={0.06} glow={bump(frame, 12, 6)} />
      {GLIFOS.map(({ f0, nome, sai }) => {
        const vida = c01((frame - f0) / 4) * (1 - c01((frame - f0 - 18) / 6));
        if (vida <= 0.02) return null;
        const i = nome === "gradedias" ? 2 : nome === "molduravideo" ? 3 : 4;
        const px = paredeX(g, i, "dir") + 26;
        const py = faixaCentro(g, i).y;
        const dx = sai ? 90 * c01((frame - f0 - 6) / 12) : 0;
        return (
          <Glifo key={nome} nome={nome} cor={corComercial} tam={28} x={px + dx} y={py} peso={2}
                 opacidade={vida * (sai ? 1 - c01((frame - f0 - 6) / 12) : 1)} />
        );
      })}
      <Bolso x={paredeX(g, 6, "dir")} y={faixaCentro(g, 6).y} p={prog(frame, 129, 8, OUTC)} cor={corComercial} />
      {frame >= 133 && frame < 147 ? (
        <Lead x={paredeX(g, 6, "dir") + 23} y={faixaCentro(g, 6).y} r={9} cor={corLead}
              op={0.3 * bump(frame, 133, 14)} id="fantasma" />
      ) : null}
      <Dreno x={paredeX(g, 7, "esq")} y={faixaCentro(g, 7).y} p={prog(frame, 156, 3, OUTC)}
             pisca={bump(frame, 157, 4) + bump(frame, 162, 4)} />
      <Lead x={leadPos.x} y={leadPos.y} r={11} cor={corLeadAtual} blur={7 * leadPos.v} id="lead" />
      {leadPos.verde > 0.05 ? (
        <circle cx={leadPos.x} cy={leadPos.y} r={26 + 60 * leadPos.verde} fill="none"
                stroke={corFechada} strokeWidth={3} opacity={0.6 * (1 - leadPos.verde)} />
      ) : null}
    </g>
  );

  return (
    <AbsoluteFill style={{ background: transparent ? undefined : KIN.bg, opacity: fade }}>
      <ScrimBox x={scrimX} y={scrimY} w={scrimW} h={scrimH}
                fadeL={scrimFadeL} fadeR={scrimFadeR} fadeT={scrimFadeT} fadeB={scrimFadeB}
                op={scrimOp * fade * entra} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${imp.shakeX},${imp.shakeY})`}>
          {cena01}
          {cena02}
        </g>
      </svg>
      {imp.flash > 0.01 ? (
        <div style={{
          position: "absolute", left: scrimX, top: scrimY, width: scrimW, height: scrimH,
          background: `radial-gradient(50% 40% at 50% ${fase === "b7-02" ? 62 : 32}%, ${fase === "b7-02" ? corFechada : corComercial}, transparent 62%)`,
          opacity: imp.flash * 0.55 * fade, mixBlendMode: "screen", pointerEvents: "none",
        }} />
      ) : null}
      {fase === "b7-02" ? (
        <div style={{ position: "absolute", left: bico.x - 960, top: bico.y + 40 - 540, width: "100%", height: "100%", opacity: fade }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corFechada, corComercial]} count={14} spread={110} />
        </div>
      ) : (
        <div style={{ position: "absolute", left: POSES_FUNIL.b7_01_esq.cx - 960, top: faixaRect(gE, 4).y - 540, width: "100%", height: "100%", opacity: fade }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corComercial, corComercial]} count={7} spread={44} />
        </div>
      )}
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SUCK, useImpact } from "./fx";
import { Chassi, GEO, chassiEmCentro } from "./chassiEnxame";

export const consoleOperadoSchema = z.object({
  durF: z.number().default(58),

  impactFrame: z.number().default(32),

  fNo: z.number().default(6),

  fAciona: z.array(z.number()).default([32, 46, 54]),
  cx: z.number().default(1200),
  cy: z.number().default(540),
  esc: z.number().default(1.85),

  noX: z.number().default(380),
  noR: z.number().default(54),
  transparent: z.boolean().default(false),
});
type Props = z.infer<typeof consoleOperadoSchema>;

type P = { x: number; y: number };

export const MotionConsoleOperado: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: 3.8,
    pulse: 0.07,
  });

  const esc = p.esc * (1 + pulse);
  const pos = chassiEmCentro(p.cx, p.cy, esc);
  const local = (lx: number, ly: number): P => ({ x: pos.x + lx * esc, y: pos.y + ly * esc });

  const face = interpolate(frame, [0, 10], [0, 1], { ...clamp, easing: OUT });

  const aceso = interpolate(frame, [0, 10, p.impactFrame], [0.55, 0.42, 0.95], clamp);

  const t = interpolate(frame, [0, p.fNo], [0, 1], { ...clamp, easing: SUCK });
  const no: P = { x: interpolate(t, [0, 1], [p.noX - 210, p.noX]), y: p.cy };
  const noR = p.noR * interpolate(t, [0, 1], [0.5, 1]);
  const noOp = interpolate(t, [0, 0.35, 1], [0, 0.7, 1], clamp);

  const alvo = (i: number): P => {
    const a = GEO.acionadores[i]!;
    return local(a.x + a.w / 2, a.y + a.h / 2);
  };

  const press = (i: number) => {
    const f0 = p.fAciona[i];
    if (f0 === undefined) return 0;
    return interpolate(frame, [f0 - 1, f0 + 3, f0 + 16], [0, 1, 0.3], clamp);
  };

  const idas = [0, 1, 2, 3].map((i) => {
    const f0 = p.fAciona[i];
    return f0 === undefined ? 0 : interpolate(frame, [f0, f0 + 5], [0, 1], clamp);
  });

  const pacote = (f0: number, f1: number, de: P, para: P, cor: string) => {
    if (frame < f0 - 1 || frame > f1 + 5) return null;
    const u = interpolate(frame, [f0, f1], [0, 1], { ...clamp, easing: SUCK });
    const v = Math.max(0, u - 0.3);
    const hx = de.x + (para.x - de.x) * u;
    const hy = de.y + (para.y - de.y) * u;
    const tx = de.x + (para.x - de.x) * v;
    const ty = de.y + (para.y - de.y) * v;
    const op = interpolate(frame, [f0 - 1, f0, f1, f1 + 5], [0, 1, 1, 0], clamp);
    return { hx, hy, tx, ty, op, cor };
  };

  const fios = p.fAciona.flatMap((f0, i) => {
    const a = alvo(i);
    return [
      pacote(f0 - 8, f0, no, a, KIN.cyan),
      pacote(f0 + 3, f0 + 13, a, no, KIN.gold),
    ];
  }).filter((x): x is NonNullable<typeof x> => x !== null);

  const absorve = p.fAciona.reduce(
    (m, f0) => Math.max(m, interpolate(frame, [f0 + 12, f0 + 14, f0 + 22], [0, 1, 0], clamp)),
    0,
  );

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 54% at 54% 50%, ${KIN.gold}1C, transparent 74%)`,
        }}
      />

      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          <defs>
            <GlowDefs id="con-glow" std={5} />
            <GlowDefs id="con-fino" std={2.4} />
          </defs>

          <Chassi
            posicao={pos}
            escala={esc}
            aceso={aceso}
            baiasAcesas={0}
            faceFrontal={face}
            acionadores={[press(0), press(1), press(2), 0]}
            idas={idas}
            sw={3.6}
            glowId="console"
          />

          {fios.map((f, i) => (
            <g key={i} opacity={f.op}>
              <line x1={f.tx} y1={f.ty} x2={f.hx} y2={f.hy} stroke={f.cor} strokeOpacity={0.2}
                strokeWidth={26} strokeLinecap="round" />
              <line x1={f.tx} y1={f.ty} x2={f.hx} y2={f.hy} stroke={f.cor} strokeOpacity={0.95}
                strokeWidth={9} strokeLinecap="round" />
              <circle cx={f.hx} cy={f.hy} r={20} fill={f.cor} fillOpacity={0.18} />
              <circle cx={f.hx} cy={f.hy} r={13} fill={f.cor} filter="url(#con-glow)" />
            </g>
          ))}

          <g opacity={noOp}>
            <circle cx={no.x} cy={no.y} r={noR * (2.1 + absorve * 0.6)} fill={KIN.cyan}
              fillOpacity={0.07 + absorve * 0.1} />
            <circle cx={no.x} cy={no.y} r={noR * (1.42 + absorve * 0.22)} fill="none"
              stroke={KIN.cyan} strokeOpacity={0.34 + absorve * 0.5} strokeWidth={3.2} />
            {[0, 1, 2, 3, 4, 5].map((k) => {
              const ang = (k / 6) * Math.PI * 2 + frame * 0.02;
              const rr = noR * 0.72;
              return (
                <circle key={k} cx={no.x + Math.cos(ang) * rr} cy={no.y + Math.sin(ang) * rr}
                  r={5.5} fill={KIN.cyan} fillOpacity={0.55 + absorve * 0.4} />
              );
            })}
            <circle cx={no.x} cy={no.y} r={noR * 0.5} fill={KIN.cyan} filter="url(#con-fino)" />
          </g>
        </svg>

        <div style={{ position: "absolute", left: no.x, top: no.y, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame + 13}
            colors={[KIN.gold, KIN.cyan]} count={10} spread={130} />
        </div>
      </AbsoluteFill>

      <div
        style={{
          position: "absolute", left: alvo(0).x - 620, top: alvo(0).y - 620, width: 1240, height: 1240,
          background: `radial-gradient(50% 50% at 50% 50%, ${KIN.cyan}, transparent 62%)`,
          opacity: flash, mixBlendMode: "screen", pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

export const consoleOperadoDefaults: Props = consoleOperadoSchema.parse({});

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, useImpact } from "./fx";
import {
  CARD, Chassi, GEO, JuntaDef, ScrimCard, TRILHO_D, chassiEmCentro, pontoEm, useTrilho,
} from "./chassiEnxame";

export const circuitoEmperraSchema = z.object({

  fase: z.enum(["emperra", "solda"]).default("emperra"),
  durF: z.number().default(48),

  impactFrame: z.number().default(35),

  staggerF: z.number().default(4),

  fSolda1: z.number().default(11),
  fSolda2: z.number().default(30),

  cxFull: z.number().default(960),
  cyFull: z.number().default(520),
  escFull: z.number().default(2.05),
  scrim: z.number().default(0.93),
  fadeSaidaF: z.number().default(5),
  transparent: z.boolean().default(false),
});
type Props = z.infer<typeof circuitoEmperraSchema>;

export const MotionCircuitoEmperra: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const solda = p.fase === "solda";

  const fade = solda
    ? interpolate(frame, [0, 5, p.durF - p.fadeSaidaF, p.durF - 1], [0, 1, 1, 0], clamp)
    : 1;

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: solda ? 1.8 : 4.4,
    pulse: solda ? 0.05 : 0.08,
  });

  const juntas: JuntaDef[] = solda
    ? [
        { t: GEO.juntasT[0]!, rompeF: 0, soldaF: p.fSolda1 },
        { t: GEO.juntasT[1]!, rompeF: 0, soldaF: p.fSolda2 },
        { t: GEO.juntasT[2]!, rompeF: 0, soldaF: p.impactFrame },
        { t: GEO.juntasT[3]!, rompeF: 0, bloqueia: false },
      ]
    : [
        { t: GEO.juntasT[0]!, rompeF: p.impactFrame },
        { t: GEO.juntasT[1]!, rompeF: p.impactFrame + p.staggerF },
        { t: GEO.juntasT[2]!, rompeF: p.impactFrame + p.staggerF * 2 },
        { t: GEO.juntasT[3]!, rompeF: p.impactFrame + p.staggerF * 2, bloqueia: false },
      ];

  const n = 2;

  const vel = solda
    ? (f: number) =>
        interpolate(
          f,
          [0, p.fSolda2, p.impactFrame, p.impactFrame + 12, p.durF],
          [0.0126, 0.0132, 0.016, 0.040, 0.048],
          clamp,
        )
    : () => 0.026;

  const { pulsos, estados } = useTrilho({ n, vel, juntas, fase0: solda ? 0.11 : 0.18 });

  const esc = (solda ? CARD.escala : p.escFull) * (1 + pulse);
  const cx = solda ? CARD.cx : p.cxFull;
  const cy = solda ? CARD.cy : p.cyFull;
  const pos = chassiEmCentro(cx, cy, esc);
  const local = (lx: number, ly: number) => ({ x: pos.x + lx * esc, y: pos.y + ly * esc });

  const soldas = solda
    ? [p.fSolda1, p.fSolda2, p.impactFrame].map((f0, i) => {
        const a = interpolate(frame - f0, [-5, 0, 6, 12], [0, 1, 0.7, 0], clamp);
        const desce = interpolate(frame - f0, [-5, 0], [1, 0], { ...clamp, easing: OUT });
        const q = pontoEm(GEO.juntasT[i]!);
        const s = local(q.x, q.y);
        return { a, x: s.x, y: s.y - desce * 46 * esc };
      })
    : [];

  const verdeTotal = solda ? interpolate(frame - p.impactFrame, [0, 4, 16, 24], [0, 1, 0.5, 0], clamp) : 0;

  const halo = "drop-shadow(0 0 11px rgba(0,0,0,0.92)) drop-shadow(0 0 3px rgba(0,0,0,0.95))";
  const corPico = solda ? KIN.green : KIN.red;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!p.transparent ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(56% 52% at 50% 48%, ${KIN.gold}1C, transparent 72%)`,
          }}
        />
      ) : null}

      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          <defs><GlowDefs id="emp-glow" std={4} /></defs>
          {p.transparent ? <ScrimCard op={p.scrim * fade} id="emp" /> : null}

          <g style={{ filter: p.transparent ? halo : undefined }} opacity={fade}>
            <Chassi
              posicao={pos}
              escala={esc}
              aceso={solda ? 0.6 : 0.85}
              baiasAcesas={3}
              saidaAberta={1}
              juntas={estados}
              pulsos={pulsos}
              sw={solda ? 3.0 : 3.6}
              glowId={solda ? "emp-card" : "emp-full"}
            />

            {verdeTotal > 0.01 ? (
              <g transform={`translate(${pos.x},${pos.y}) scale(${esc})`}>
                <path d={TRILHO_D} fill="none" stroke={KIN.green} strokeOpacity={0.22 * verdeTotal}
                  strokeWidth={(3.0 / esc) * 7} strokeLinejoin="round" />
                <path d={TRILHO_D} fill="none" stroke={KIN.green} strokeOpacity={0.95 * verdeTotal}
                  strokeWidth={(3.0 / esc) * 1.5} strokeLinejoin="round" />
              </g>
            ) : null}

            {soldas.map((s, i) =>
              s.a <= 0.01 ? null : (
                <g key={i} transform={`translate(${s.x},${s.y})`} opacity={s.a}>
                  <circle cx={0} cy={0} r={9 + 16 * s.a} fill="#FFFFFF" fillOpacity={0.2 * s.a} />
                  <path
                    d={`M ${-20 - 12 * s.a} 0 A ${20 + 12 * s.a} ${20 + 12 * s.a} 0 0 1 ${20 + 12 * s.a} 0`}
                    fill="none" stroke="#FFFFFF" strokeOpacity={0.95 * s.a} strokeWidth={5}
                    strokeLinecap="round" filter="url(#emp-glow)"
                  />
                  {[0, 1, 2, 3, 4].map((k) => {
                    const ang = (-160 + k * 40) * (Math.PI / 180);
                    const d = (1 - s.a) * 46 + 12;
                    return (
                      <line key={k} x1={0} y1={0} x2={Math.cos(ang) * d} y2={Math.sin(ang) * d}
                        stroke={KIN.green} strokeOpacity={0.85 * s.a} strokeWidth={3.4}
                        strokeLinecap="round" />
                    );
                  })}
                </g>
              ),
            )}
          </g>
        </svg>

        <div style={{ position: "absolute", left: cx, top: cy, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
            colors={[corPico, KIN.gold]} count={solda ? 10 : 14} spread={solda ? 120 : 300} />
        </div>
      </AbsoluteFill>

      <div
        style={{
          position: "absolute",
          left: cx - (solda ? 420 : 720),
          top: cy - (solda ? 420 : 720),
          width: solda ? 840 : 1440,
          height: solda ? 840 : 1440,
          background: `radial-gradient(50% 50% at 50% 50%, ${corPico}, transparent 62%)`,
          opacity: flash * (solda ? 0.55 : 1) * fade,
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

export const circuitoEmperraDefaults: Props = circuitoEmperraSchema.parse({});

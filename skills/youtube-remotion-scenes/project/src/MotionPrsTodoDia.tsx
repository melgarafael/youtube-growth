import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Glifo } from "./glifosV2";

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
  interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

const REPO = { x: 260, y: 520, r: 52, tam: 62 };
const TIQUES = [620, 720, 820, 920];

const DIAS = [
  { f: 12, n: 2 },
  { f: 26, n: 3 },
  { f: 41, n: 2 },
  { f: 59, n: 3 },
];
const CARD = { w: 84, h: 30 };

export const prsTodoDiaSchema = z.object({
  durF: z.number().int(),
  transparent: z.boolean(),
  impactFrame: z.number().int(),
  zx: z.number(), zy: z.number(), zw: z.number(), zh: z.number(),
  scrimOp: z.number(),
  scrimFadeL: z.number(), scrimFadeR: z.number(), scrimFadeT: z.number(), scrimFadeB: z.number(),
  fadeOutF: z.number().int(),
  corBase: z.string(), corPulso: z.string(), corOk: z.string(), corMorta: z.string(),
});
export const prsTodoDiaDefaults: z.infer<typeof prsTodoDiaSchema> = {
  durF: 72, transparent: true, impactFrame: 59,
  zx: 120, zy: 440, zw: 280, zh: 550,
  scrimOp: 0.88, scrimFadeL: 20, scrimFadeR: 40, scrimFadeT: 24, scrimFadeB: 60,
  fadeOutF: 7,
  corBase: KIN.gold, corPulso: KIN.cyan, corOk: KIN.green, corMorta: "#5A6470",
};

export const MotionPrsTodoDia: React.FC<z.infer<typeof prsTodoDiaSchema>> = ({
  durF, transparent, impactFrame, zx, zy, zw, zh,
  scrimOp, scrimFadeL, scrimFadeR, scrimFadeT, scrimFadeB, fadeOutF,
  corBase, corPulso, corOk, corMorta,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 2, pulse: 0.08, flashDur: 7 });

  const fade = c01(ip(frame, [durF - fadeOutF, durF - 1], [1, 0]));
  const entra = c01(ip(frame, [0, 4], [0, 1], OUT));
  const vivo = fade * entra;
  const glow = "url(#pr-glow)";

  const repoP = c01(ip(frame, [0, 8], [0, 1], OUT));

  const cresce = DIAS.reduce((a, d) => a + (frame >= d.f + 3 ? 0.06 : 0), 0);
  const absorve = DIAS.reduce(
    (a, d) => a + ip(frame, [d.f + 1, d.f + 4, d.f + 13], [0, 1, 0]),
    0,
  );

  return (
    <AbsoluteFill style={transparent ? undefined : { backgroundColor: KIN.bg }}>
      {scrimOp > 0.005 ? (
        <ScrimBox x={zx} y={zy} w={zw} h={zh}
          fadeL={scrimFadeL} fadeR={scrimFadeR} fadeT={scrimFadeT} fadeB={scrimFadeB}
          op={scrimOp * vivo} />
      ) : null}

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs><GlowDefs id="pr-glow" std={3} /></defs>

        <g opacity={vivo} transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
          {TIQUES.map((y, i) => {

            const aceso = c01(ip(frame, [DIAS[i].f - 5, DIAS[i].f], [0, 1], OUT));

              const cor = aceso > 0.5 ? corPulso : KIN.ink;
              return (
                <g key={`tq${i}`}>
                  {aceso > 0.05 ? (
                    <line x1={REPO.x - 40} y1={y} x2={REPO.x + 40} y2={y}
                      stroke={cor} strokeOpacity={0.28 * aceso} strokeWidth={11}
                      strokeLinecap="round" />
                  ) : null}
                  <line x1={REPO.x - 40} y1={y} x2={REPO.x + 40} y2={y}
                    stroke={cor} strokeOpacity={0.55 + 0.45 * aceso}
                    strokeWidth={aceso > 0.5 ? 3.4 : 2.4} strokeLinecap="round" />
                </g>
              );
          })}

          {DIAS.map((d, i) =>
            Array.from({ length: d.n }, (_, k) => {
              const f0 = d.f + k * 3;
              const t = c01(ip(frame, [f0 - 8, f0 + 4], [0, 1], SUCK));
              const op = c01(ip(frame, [f0 - 8, f0 - 6], [0, 1])) * c01(ip(frame, [f0 + 2, f0 + 5], [1, 0]));
              if (op <= 0.01) return null;
              const x0 = zx + 26 + CARD.w / 2;
              const y0 = TIQUES[i] - 6 + k * 4;
              const x = x0 + (REPO.x - x0) * t;
              const y = y0 + (REPO.y - y0) * t;
              const bl = ip(t, [0, 0.6, 1], [0, 5, 0]);
              const esc = ip(t, [0, 1], [1, 0.32]);
              return (
                <g key={`c${i}-${k}`} opacity={op}
                  transform={`translate(${x} ${y}) scale(${esc})`}
                  style={bl > 0.2 ? { filter: `blur(${bl}px)` } : undefined}>
                  <rect x={-CARD.w / 2} y={-CARD.h / 2} width={CARD.w} height={CARD.h} rx={7}
                    fill={corBase} fillOpacity={0.14} stroke={corBase} strokeWidth={2.4} />
                  <circle cx={CARD.w / 2 - 10} cy={0} r={5} fill={corBase} />
                </g>
              );
            }),
          )}

          <g transform={`translate(${REPO.x} ${REPO.y}) scale(${c01(repoP) * (1 + cresce + imp.pulse)})`}>
            <circle r={REPO.r} fill={absorve > 0.2 ? corOk : corBase}
              fillOpacity={0.05 + 0.16 * absorve} />
            {DIAS.map((d, i) => {
              const p = c01(ip(frame, [d.f + 1, d.f + 9], [0, 1], OUT));
              if (p <= 0.01) return null;
              const a0 = -90 + i * 90, a1 = a0 + 84 * p;
              const rad = (a: number) => (a * Math.PI) / 180;
              const x0 = REPO.r * Math.cos(rad(a0)), y0 = REPO.r * Math.sin(rad(a0));
              const x1 = REPO.r * Math.cos(rad(a1)), y1 = REPO.r * Math.sin(rad(a1));
              return (
                <path key={`ar${i}`} d={`M${x0} ${y0} A${REPO.r} ${REPO.r} 0 0 1 ${x1} ${y1}`}
                  fill="none" stroke={corOk} strokeOpacity={0.9} strokeWidth={4}
                  strokeLinecap="round" filter={glow} />
              );
            })}
            <circle r={REPO.r} fill="none" stroke={corBase} strokeOpacity={0.35} strokeWidth={2} />
            <Glifo nome="repo" cor={absorve > 0.4 ? corOk : corBase} tam={REPO.tam} peso={2} filtro={glow} />
          </g>
        </g>

        {imp.flash > 0.005 ? (
          <rect x={zx} y={zy} width={zw} height={zh} fill={corOk}
            opacity={imp.flash * 0.45 * vivo} style={{ mixBlendMode: "screen" }} />
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

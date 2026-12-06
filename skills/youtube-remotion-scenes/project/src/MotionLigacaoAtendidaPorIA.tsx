import React from "react";
import {
  AbsoluteFill, interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { AUREOLA, Rot } from "./kitB3";

const G = {
  cy: 540,
  foneX0: 960,
  foneX1: 400,
  foneEsc: 1.15,
  nucleoX: 1480,
  nucleoR: 190,
  ondaX0: 630,
  ondaX1: 1262,
  passo: 18,
  faixaIda: -74,
  faixaVolta: 74,
  chip: 156,
  rotuloPx: 42,
};
const DORMENTE = "#55657A";

const MONOFONE =
  "M-170 -30Q-170 -62 -138 -62L138 -62Q170 -62 170 -30L170 34Q170 56 148 56L104 56Q82 56 82 34" +
  "L82 16Q82 -4 62 -4L-62 -4Q-82 -4 -82 16L-82 34Q-82 56 -104 56L-148 56Q-170 56 -170 34Z";

const amp = (x: number, ph: number) =>
  10 + 50 * Math.abs(Math.sin(x * 0.045 + ph * 0.5)) *
    (0.4 + 0.6 * Math.abs(Math.sin(x * 0.011 + ph * 0.17 + 1.3)));

export const ligacaoAtendidaPorIASchema = z.object({
  durF: z.number().int().default(164),

  beats: z.array(z.number().int()).default([31, 61, 121]),
  rotuloLigacao: z.string().default("LIGAÇÃO"),
  rotuloIA: z.string().default("IA"),
  rotuloMotor: z.string().default("FABLE 5.2"),
  corFone: z.string().default(KIN.gold),
  corIA: z.string().default(KIN.cyan),
});
export type LigacaoAtendidaPorIAProps = z.infer<typeof ligacaoAtendidaPorIASchema>;
export const ligacaoAtendidaPorIADefaults: LigacaoAtendidaPorIAProps = {
  durF: 164,
  beats: [31, 61, 121],
  rotuloLigacao: "LIGAÇÃO",
  rotuloIA: "IA",
  rotuloMotor: "FABLE 5.2",
  corFone: KIN.gold,
  corIA: KIN.cyan,
};

export const MotionLigacaoAtendidaPorIA: React.FC<LigacaoAtendidaPorIAProps> = ({
  beats, rotuloLigacao, rotuloIA, rotuloMotor, corFone, corIA,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [bLig = 31, bIA = 61, bChip = 121] = beats;

  const iLig = useImpact(frame, fps, bLig, { shake: 2.2 });
  const iIA = useImpact(frame, fps, bIA, { shake: 2.6 });
  const iChip = useImpact(frame, fps, bChip, { shake: 5 });
  const shakeX = iLig.shakeX + iIA.shakeX + iChip.shakeX;
  const shakeY = iLig.shakeY + iIA.shakeY + iChip.shakeY;

  const atendeu = frame >= bLig;
  const lift = atendeu
    ? spring({ frame: frame - bLig, fps, config: { damping: 9, mass: 0.6, stiffness: 170 } })
    : 0;
  const foneX = interpolate(frame, [bLig, bLig + 12], [G.foneX0, G.foneX1], { ...clamp, easing: OUT });

  const toque = atendeu ? 0 : Math.sin(frame * 2.6) * 5 * (0.55 + 0.45 * Math.sin(frame * 0.42));

  const fala = atendeu ? Math.sin(frame * 0.7) * 1.4 : 0;

  const frenteIda = interpolate(frame, [bLig, bIA], [G.ondaX0, G.ondaX1], clamp);
  const frenteVolta = interpolate(frame, [bIA + 5, bIA + 26], [G.ondaX1, G.ondaX0], {
    ...clamp, easing: OUT,
  });
  const barras = Array.from(
    { length: Math.floor((G.ondaX1 - G.ondaX0) / G.passo) + 1 }, (_, i) => G.ondaX0 + i * G.passo,
  );
  const bordaFone = foneX + 215;

  const nasce = interpolate(frame, [bLig + 6, bLig + 20], [0, 1], { ...clamp, easing: OUT });
  const aceso = interpolate(frame, [bIA, bIA + 6], [0, 1], clamp);
  const corNucleo = interpolateColors(aceso, [0, 1], [DORMENTE, corIA]);
  const motor = interpolate(frame, [bChip, bChip + 8], [0, 1], clamp);
  const pulsoNucleo = 1 + iIA.pulse * 0.7 + iChip.pulse * 0.9;
  const sat = Array.from({ length: 6 }, (_, i) => {
    const a = ((-90 + i * 60) * Math.PI) / 180;
    return { x: Math.cos(a) * G.nucleoR, y: Math.sin(a) * G.nucleoR };
  });

  const queda = interpolate(frame, [bChip - 9, bChip], [0, 1], { ...clamp, easing: SUCK });
  const chipY = (1 - queda) * -640;
  const assenta = interpolate(frame, [bChip, bChip + 7], [1.16, 1], { ...clamp, easing: SNAP });
  const h = G.chip / 2;

  const rot = (f: number) => interpolate(frame, [f + 2, f + 9], [0, 1], clamp);
  const flash = Math.max(iLig.flash * 0.5, iIA.flash * 0.7, iChip.flash * 1.5);
  const flashAt = frame >= bIA ? "77% 50%" : `${(foneX / 1920) * 100}% 50%`;

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={corIA} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="lai-glow" filterUnits="userSpaceOnUse" x={-200} y={-200} width={2320} height={1480}>
            <feGaussianBlur stdDeviation={4.2} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g transform={`translate(${shakeX} ${shakeY})`}>
          <g filter="url(#lai-glow)">
            {atendeu
              ? barras.map((x) => {
                  if (x > frenteIda || x < bordaFone) return null;
                  const cresce = Math.min(1, (frenteIda - x) / 70 + 0.25);
                  const a = amp(x, -frame) * cresce;
                  const y = G.cy + G.faixaIda;
                  return (
                    <line key={`i${x}`} x1={x} x2={x} y1={y - a} y2={y + a}
                          stroke={corFone} strokeWidth={7} strokeLinecap="round" />
                  );
                })
              : null}
            {frame >= bIA + 5
              ? barras.map((x) => {
                  if (x < frenteVolta) return null;
                  const cresce = Math.min(1, (x - frenteVolta) / 70 + 0.25);
                  const a = amp(x + 9, frame + 40) * cresce * (1 + motor * 0.18);
                  const y = G.cy + G.faixaVolta;
                  return (
                    <line key={`v${x}`} x1={x} x2={x} y1={y - a} y2={y + a}
                          stroke={corIA} strokeWidth={7} strokeLinecap="round" />
                  );
                })
              : null}

            <g transform={`translate(${foneX} ${G.cy}) scale(${G.foneEsc * (1 + iLig.pulse * 0.5)})`}>
              {!atendeu
                ? [-1, 1].map((s) =>
                    [0, 1, 2].map((k) => {
                      const t = ((frame + k * 5) % 15) / 15;
                      const r = 210 + t * 150;
                      const c = Math.cos(Math.PI / 5) * r;
                      const sn = Math.sin(Math.PI / 5) * r;
                      return (
                        <path key={`${s}${k}`}
                              d={`M${s * c} ${-40 - sn}A${r} ${r} 0 0 ${s > 0 ? 1 : 0} ${s * c} ${-40 + sn}`}
                              fill="none" stroke={corFone} strokeWidth={6} strokeLinecap="round"
                              opacity={(1 - t) * 0.9} />
                      );
                    }),
                  )
                : null}
              <path d="M-150 150L-128 0Q-124 -22 -100 -22L100 -22Q124 -22 128 0L150 150Q154 176 128 176L-128 176Q-154 176 -150 150Z"
                    fill={corFone} fillOpacity={0.07} stroke={corFone} strokeWidth={6} strokeLinejoin="round" />
              <circle cx={0} cy={82} r={52} fill="none" stroke={corFone} strokeWidth={5} />
              <circle cx={0} cy={82} r={15} fill={corFone} opacity={0.5 + 0.5 * Math.abs(Math.sin(frame * 0.3))} />
              {Array.from({ length: 8 }, (_, k) => {
                const a = (k / 8) * Math.PI * 2 + (atendeu ? frame * 0.04 : 0);
                return <circle key={k} cx={Math.cos(a) * 34} cy={82 + Math.sin(a) * 34} r={5} fill={corFone} opacity={0.75} />;
              })}
              <g transform={`translate(${-lift * 26} ${-84 - lift * 92}) rotate(${toque + fala - lift * 30})`}>
                <path d={MONOFONE} fill={corFone} fillOpacity={0.12} stroke={corFone}
                      strokeWidth={7} strokeLinejoin="round" />
                {[-126, 126].map((x) => (
                  <line key={x} x1={x - 24} x2={x + 24} y1={38} y2={38} stroke={corFone}
                        strokeWidth={4} strokeLinecap="round" opacity={0.7} />
                ))}
              </g>
            </g>

            {nasce > 0.01 ? (
              <g transform={`translate(${G.nucleoX} ${G.cy}) scale(${(0.7 + 0.3 * nasce) * pulsoNucleo})`}
                 opacity={nasce}>
                {sat.map((p, i) => {
                  const q = sat[(i + 1) % 6];

                  const t = ((frame * (0.035 + motor * 0.03) + i * 0.37) % 1);
                  const d = i % 2 ? t : 1 - t;
                  return (
                    <g key={i}>
                      <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={corNucleo} strokeWidth={4} opacity={0.55} />
                      <line x1={0} y1={0} x2={p.x} y2={p.y} stroke={corNucleo} strokeWidth={4} opacity={0.8} />
                      {aceso > 0.5 ? (
                        <circle cx={p.x * d} cy={p.y * d} r={7} fill={i % 2 ? corIA : KIN.paper} />
                      ) : null}
                      <circle cx={p.x} cy={p.y} r={17} fill={KIN.bg} stroke={corNucleo} strokeWidth={5} />
                      <circle cx={p.x} cy={p.y} r={7} fill={corNucleo}
                              opacity={aceso * (0.45 + 0.55 * Math.abs(Math.sin(frame * 0.22 + i)))} />
                    </g>
                  );
                })}
                <rect x={-h - 12} y={-h - 12} width={G.chip + 24} height={G.chip + 24} rx={20}
                      fill={KIN.bg} stroke={corNucleo} strokeWidth={4} strokeDasharray="14 12" />
                <circle cx={0} cy={0} r={34 + aceso * (10 + 7 * Math.sin(frame * 0.35))}
                        fill={corNucleo} fillOpacity={0.18 + aceso * 0.3} stroke={corNucleo} strokeWidth={5} />
              </g>
            ) : null}

            {frame >= bChip - 9 ? (
              <g transform={`translate(${G.nucleoX} ${G.cy + chipY}) scale(${assenta * (1 + iChip.pulse * 0.9)})`}>
                {[-1, 1].map((s) =>
                  [-48, -16, 16, 48].map((o) => (
                    <g key={`${s}${o}`}>
                      <line x1={o} x2={o} y1={s * h} y2={s * (h + 22)} stroke={corFone} strokeWidth={6} strokeLinecap="round" />
                      <line y1={o} y2={o} x1={s * h} x2={s * (h + 22)} stroke={corFone} strokeWidth={6} strokeLinecap="round" />
                    </g>
                  )),
                )}
                <rect x={-h} y={-h} width={G.chip} height={G.chip} rx={16}
                      fill={KIN.bg} stroke={corFone} strokeWidth={7} />
                <rect x={-h + 30} y={-h + 30} width={G.chip - 60} height={G.chip - 60} rx={8}
                      fill={corIA} fillOpacity={0.15 + motor * (0.35 + 0.2 * Math.sin(frame * 0.4))}
                      stroke={corIA} strokeWidth={4} />
                <circle cx={-h + 16} cy={-h + 16} r={5} fill={corFone} />
              </g>
            ) : null}
          </g>

          <Rot t={rotuloLigacao} x={foneX} y={G.cy + 280} fs={G.rotuloPx} anchor="middle"
               o={rot(bLig)} fill={AUREOLA} />
          <Rot t={rotuloIA} x={G.nucleoX} y={G.cy + 280} fs={G.rotuloPx + 6} anchor="middle"
               o={rot(bIA)} fill={corIA} />
          <Rot t={rotuloMotor} x={G.nucleoX} y={G.cy - 280} fs={G.rotuloPx + 6} anchor="middle"
               o={rot(bChip)} fill={corFone} />
        </g>
      </svg>

      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {frame >= bChip && frame < bChip + 30 ? (
          <div style={{ position: "absolute", left: G.nucleoX, top: G.cy, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={bChip} colors={[corFone, corIA]}
                      count={16} spread={260} />
          </div>
        ) : null}
        {frame >= bIA && frame < bIA + 26 ? (
          <div style={{ position: "absolute", left: G.nucleoX, top: G.cy, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={bIA} colors={[corIA, KIN.paper]}
                      count={10} spread={230} />
          </div>
        ) : null}
      </div>

      {flash > 0.004 ? <Flash opacity={flash} color={frame >= bChip ? corFone : frame >= bIA ? corIA : corFone} at={flashAt} /> : null}
    </AbsoluteFill>
  );
};

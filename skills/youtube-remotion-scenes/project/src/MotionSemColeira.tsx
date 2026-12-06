import React from "react";
import {
  AbsoluteFill, interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { AUREOLA, Rot } from "./kitB3";

const G = {
  cx: 960,
  cy: 540,
  R: 188,
  quedaY: 78,
  correnteY0: 70,
  elos: 6,
  aroRx: 238,
  aroRy: 62,
  aroDy: -12,
  giro: 360,
  travaMax: 8,
  bocaY: 94,

  rotuloPx: 34,
};

const GLOW = { x: -200, y: -200, w: 2320, h: 1480 };
const SPIN = { x: -520, y: -520, w: 1040, h: 1040 };

const PRESO = "#8C9BB0";
const LIVRE = KIN.gold;

const M_PRESA = [1.0, 0.86, 1.0, 0.86, 1.0, 0.86, 1.0, 0.86];
const M_LIVRE = [1.1, 0.76, 1.16, 0.88, 1.04, 0.94, 1.18, 0.74];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const vert = (i: number, m: number[], r: number) => {
  const a = ((-90 + i * 45) * Math.PI) / 180;
  return { x: Math.cos(a) * r * m[i], y: Math.sin(a) * r * m[i] };
};
const silhueta = (m: number[], r: number) =>
  m.map((_, i) => {
    const p = vert(i, m, r);
    return `${i === 0 ? "M" : "L"}${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
  }).join("") + "Z";

export const semColeiraSchema = z.object({
  durF: z.number().int().default(126),
  impactFrame: z.number().int().default(8),
  transparent: z.boolean().default(false),
  fadeOutF: z.number().int().default(8),

  rotuloPreco: z.string().default("preço"),
  rotuloLimite: z.string().default("limite"),
  rotuloPolitica: z.string().default("política"),

  corAmarra: z.string().default(KIN.red),
  corPreso: z.string().default(PRESO),
  corLivre: z.string().default(LIVRE),
});
export type SemColeiraProps = z.infer<typeof semColeiraSchema>;
export const semColeiraDefaults: SemColeiraProps = {
  durF: 126,
  impactFrame: 8,
  transparent: false,
  fadeOutF: 8,
  rotuloPreco: "preço",
  rotuloLimite: "limite",
  rotuloPolitica: "política",
  corAmarra: KIN.red,
  corPreso: PRESO,
  corLivre: LIVRE,
};

export const MotionSemColeira: React.FC<SemColeiraProps> = ({
  durF, impactFrame, transparent, fadeOutF,
  rotuloPreco, rotuloLimite, rotuloPolitica, corAmarra, corPreso, corLivre,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const D = Math.max(48, durF);
  const I = Math.max(3, impactFrame);

  const fPreco = I;
  const fLimite = I + Math.round(D * 0.206);
  const fPolitica = I + Math.round(D * 0.413);
  const fFala = I + Math.round(D * 0.571);
  const fRemodela = I + Math.round(D * 0.714);

  const fadeIn = transparent ? interpolate(frame, [0, 5], [0, 1], { ...clamp, easing: SUCK }) : 1;

  const fadeOut = transparent
    ? Math.pow(interpolate(frame, [D - fadeOutF, D - 2], [1, 0], clamp), 2.2)
    : 1;
  const fade = fadeIn * fadeOut;

  const iP = useImpact(frame, fps, fPreco, { shake: 3.4 });
  const iL = useImpact(frame, fps, fLimite, { shake: 3.0 });
  const iG = useImpact(frame, fps, fPolitica, { shake: 2.6 });
  const shakeX = (iP.shakeX + iL.shakeX + iG.shakeX) * 0.72;
  const shakeY = (iP.shakeY + iL.shakeY + iG.shakeY) * 0.72;
  const flash = Math.max(iP.flash, iL.flash, iG.flash);

  const solta = (f: number) => interpolate(frame, [f, f + 10], [0, 1], clamp);
  const lib = (solta(fPreco) + solta(fLimite) + solta(fPolitica)) / 3;
  const cor = interpolateColors(lib, [0, 1], [corPreso, corLivre]);

  const glowStd = 1.8 + 3.4 * lib;

  const quedaSp = spring({
    frame: frame - fPreco, fps, config: { damping: 9, mass: 0.9, stiffness: 150 },
  });
  const dy = frame >= fPreco ? quedaSp * G.quedaY : 0;

  const tremor = frame < fPreco ? Math.sin(frame * 1.9) * 1.6 : 0;

  const angDe = (f: number) => {

    const travado = Math.max(
      -G.travaMax, Math.min(G.travaMax, 22 * Math.sin(f * 0.3)),
    );
    if (f < fLimite) return travado;
    const t = interpolate(f, [fLimite, fLimite + Math.round(D * 0.35)], [0, 1], {
      ...clamp, easing: OUT,
    });
    const base = Math.max(-G.travaMax, Math.min(G.travaMax, 22 * Math.sin(fLimite * 0.3)));
    return base + G.giro * t;
  };
  const ang = angDe(frame);
  const vAng = Math.abs(ang - angDe(frame - 1));
  const blurGiro = Math.min(6, vAng * 0.34);

  const abreBoca = interpolate(frame, [fFala, fFala + 8], [0, 1], { ...clamp, easing: SNAP });

  const sopro = frame < fPolitica
    ? Math.max(0, Math.sin(frame * 0.42)) ** 2
    : 0;

  const morphSp = spring({
    frame: frame - fRemodela, fps, config: { damping: 12, mass: 0.7, stiffness: 140 },
  });
  const morph = frame >= fRemodela ? Math.max(0, Math.min(1.08, morphSp)) : 0;
  const M = M_PRESA.map((v, i) => lerp(v, M_LIVRE[i], morph));
  const pulso = 1 + iP.pulse * 0.5 + iL.pulse * 0.5 + iG.pulse * 0.6;

  const quebra = (f: number, dur: number) => interpolate(frame, [f, f + dur], [0, 1], { ...clamp, easing: OUT });
  const qPreco = quebra(fPreco, 20);
  const qLimite = quebra(fLimite, 18);
  const qPolitica = quebra(fPolitica, 16);

  const rotuloOp = (f: number) =>
    interpolate(frame, [f + 2, f + 8, f + 44, f + 56], [0, 1, 1, 0], clamp) * fade;

  const ganchoY = G.cy - G.R - 26;
  const passo = (ganchoY - G.correnteY0) / G.elos;

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      {!transparent ? <Vignette color={corLivre} /> : null}

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="sc-glow" filterUnits="userSpaceOnUse"
                  x={GLOW.x} y={GLOW.y} width={GLOW.w} height={GLOW.h}>
            <feGaussianBlur stdDeviation={glowStd} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="sc-spin" filterUnits="userSpaceOnUse"
                  x={SPIN.x} y={SPIN.y} width={SPIN.w} height={SPIN.h}>
            <feGaussianBlur stdDeviation={Math.max(0.001, blurGiro)} />
          </filter>
        </defs>

        <g transform={`translate(${shakeX} ${shakeY})`} opacity={fade}>
          <g filter="url(#sc-glow)">
            {qPreco < 1 ? (
              <g opacity={1 - qPreco * 0.15}>
                {Array.from({ length: G.elos }, (_, i) => {
                  const yc = G.correnteY0 + passo * (i + 0.5);
                  const deitado = i % 2 === 1;

                  const cai = i >= G.elos - 2;
                  const t = cai ? qPreco : 0;
                  const recuo = cai ? 0 : -qPreco * (G.elos - i) * 9;
                  const g = 0.5 * (t * 22) ** 2;
                  return (
                    <ellipse
                      key={i}
                      cx={G.cx + (cai ? t * (i % 2 ? 214 : -178) : 0)}
                      cy={yc + recuo + (cai ? g : 0)}
                      rx={deitado ? 22 : 13}
                      ry={deitado ? 13 : 22}
                      fill="none"
                      stroke={corAmarra}
                      strokeWidth={6}
                      opacity={cai ? 1 - t : 1 - qPreco * 0.55}
                      transform={cai ? `rotate(${t * 240} ${G.cx} ${yc + g})` : undefined}
                    />
                  );
                })}
                {(() => {
                  const g = 0.5 * (qPreco * 23) ** 2;

                  const px = G.cx + qPreco * 250;
                  const py = ganchoY - 44 + g;
                  const abreAlca = qPreco * 46;
                  return (
                    <g transform={`rotate(${qPreco * 300} ${px} ${py})`} opacity={1 - qPreco}>
                      <path
                        d={`M${px - 16} ${py - 4}L${px - 16} ${py - 18}A16 16 0 0 1 ${px + 16 + abreAlca} ${py - 18}L${px + 16 + abreAlca} ${py - 4}`}
                        fill="none" stroke={corAmarra} strokeWidth={7} strokeLinecap="round"
                      />
                      <rect x={px - 27} y={py - 6} width={54} height={44} rx={9}
                            fill="none" stroke={corAmarra} strokeWidth={7} />
                      <circle cx={px} cy={py + 14} r={6} fill={corAmarra} />
                    </g>
                  );
                })()}
              </g>
            ) : null}

            <g transform={`translate(${G.cx + tremor} ${G.cy + dy})`}>
              {qLimite < 1 ? (
                <g opacity={1 - qLimite}>
                  {[-1, 1].map((s) => (
                    <path
                      key={s}
                      d={`M0 ${G.aroDy - G.aroRy}A${G.aroRx} ${G.aroRy} 0 0 ${s > 0 ? 1 : 0} 0 ${G.aroDy + G.aroRy}`}
                      fill="none" stroke={corAmarra} strokeWidth={8} strokeLinecap="round"
                      transform={`translate(${s * qLimite * 260} ${qLimite * qLimite * 120}) rotate(${s * qLimite * 120} ${s * G.aroRx * 0.6} ${G.aroDy})`}
                    />
                  ))}
                  {[-1, 1].map((s) => (
                    <rect
                      key={s}
                      x={s * G.aroRx - 8} y={G.aroDy - 19} width={16} height={38} rx={4}
                      fill={corAmarra}
                      opacity={1 - qLimite}
                      transform={`translate(${s * qLimite * 300} ${qLimite * qLimite * 150}) rotate(${s * qLimite * 420} ${s * G.aroRx} ${G.aroDy})`}
                    />
                  ))}
                </g>
              ) : null}

              <g transform={`rotate(${ang}) scale(${pulso})`}
                 filter={blurGiro > 0.35 ? "url(#sc-spin)" : undefined}>
                <path d={silhueta(M, G.R)} fill={cor} fillOpacity={0.1}
                      stroke={cor} strokeWidth={6.2} strokeLinejoin="round" />
                {[[0, 3], [2, 5], [4, 7]].map(([a, b], k) => {
                  const pa = vert(a, M, G.R);
                  const pb = vert(b, M, G.R);
                  return (
                    <line key={k} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y}
                          stroke={cor} strokeWidth={2.4} opacity={0.5} />
                  );
                })}
                {[[1, 6], [3, 0], [5, 2]].map(([a, b], k) => {
                  if (morph <= 0.02) return null;
                  const pa = vert(a, M, G.R * 0.72);
                  const pb = vert(b, M, G.R * 0.72);
                  return (
                    <line key={`n${k}`} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y}
                          stroke={corLivre} strokeWidth={2.6} opacity={0.75 * Math.min(1, morph)}
                          strokeDasharray={`${Math.min(1, morph) * 300} 300`} />
                  );
                })}
                <path d={silhueta(M, G.R * 0.44)} fill="none" stroke={cor}
                      strokeWidth={2.2} opacity={0.42} />

                {[-44, 44].map((ex) => (
                  <circle key={ex} cx={ex} cy={12} r={10} fill={cor} opacity={0.85} />
                ))}
                <rect x={-66} y={G.bocaY - 8 - abreBoca * 17} width={132} height={16 + abreBoca * 34}
                      rx={8 + abreBoca * 17} fill={KIN.bg} stroke={cor} strokeWidth={3.4} />
                {sopro > 0.02 ? (
                  <ellipse cx={0} cy={G.bocaY} rx={38 + sopro * 20} ry={5 + sopro * 5}
                           fill="none" stroke={corPreso} strokeWidth={2.6} opacity={sopro * 0.8} />
                ) : null}

                {qPolitica < 1 ? (
                  <g opacity={1 - qPolitica}>
                    {[-1, 1].map((s) => (
                      <rect
                        key={s}
                        x={s > 0 ? 0 : -102} y={G.bocaY - 24} width={102} height={48} rx={10}
                        fill={corAmarra} fillOpacity={0.9}
                        transform={`translate(${s * qPolitica * 190} ${qPolitica * qPolitica * 100}) rotate(${s * qPolitica * 150} ${s * 70} ${G.bocaY})`}
                      />
                    ))}
                    {qPolitica < 0.02 ? (
                      <g>
                        <circle cx={0} cy={G.bocaY} r={20} fill={KIN.bg} stroke={corAmarra} strokeWidth={4.4} />
                        <path d={`M-8 ${G.bocaY - 8}L8 ${G.bocaY + 8}M8 ${G.bocaY - 8}L-8 ${G.bocaY + 8}`}
                              stroke={corAmarra} strokeWidth={4.4} strokeLinecap="round" />
                      </g>
                    ) : (
                      Array.from({ length: 5 }, (_, k) => {
                        const a = (k / 5) * Math.PI * 2 + 0.4;
                        const d = qPolitica * (70 + (k % 3) * 26);
                        return (
                          <path
                            key={k}
                            d="M0 -11L9 5L-9 5Z"
                            fill={corAmarra}
                            opacity={1 - qPolitica}
                            transform={`translate(${Math.cos(a) * d} ${G.bocaY + Math.sin(a) * d + qPolitica * qPolitica * 70}) rotate(${qPolitica * 400 + k * 40})`}
                          />
                        );
                      })
                    )}
                  </g>
                ) : null}
              </g>

              {frame >= fFala
                ? [0, 1, 2].map((k) => {
                    const t = interpolate(frame, [fFala + k * 7, fFala + k * 7 + 26], [0, 1], clamp);
                    if (t <= 0 || t >= 1) return null;

                    const r = lerp(30, 240, t);
                    const c = Math.cos((40 * Math.PI) / 180) * r;
                    const s = Math.sin((40 * Math.PI) / 180) * r;
                    return (
                      <path
                        key={k}
                        d={`M${c.toFixed(1)} ${(G.bocaY + s).toFixed(1)}A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(-c).toFixed(1)} ${(G.bocaY + s).toFixed(1)}`}
                        fill="none" stroke={corLivre} strokeWidth={4.5}
                        opacity={(1 - t) * 0.85} strokeLinecap="round"
                      />
                    );
                  })
                : null}
            </g>
          </g>

          <Rot t={rotuloPreco} x={G.cx + 132} y={252} fs={G.rotuloPx}
               o={rotuloOp(fPreco)} fill={AUREOLA} />
          <Rot t={rotuloLimite} x={G.cx + 306} y={G.cy + G.quedaY + G.aroDy} fs={G.rotuloPx}
               o={rotuloOp(fLimite)} fill={AUREOLA} />
          <Rot t={rotuloPolitica} x={G.cx - 306} y={G.cy + G.quedaY + G.bocaY} fs={G.rotuloPx}
               o={rotuloOp(fPolitica)} anchor="end" fill={AUREOLA} />
        </g>
      </svg>

      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", opacity: fade }}>
        {frame >= fPreco && frame < fPreco + 28 ? (
          <div style={{ position: "absolute", left: G.cx, top: ganchoY - 30, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={fPreco} colors={[KIN.red, KIN.gold]}
                      count={13} spread={120} />
          </div>
        ) : null}
        {frame >= fLimite && frame < fLimite + 28 ? (
          <div style={{ position: "absolute", left: G.cx, top: G.cy + G.quedaY + G.aroDy, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={fLimite} colors={[KIN.red, KIN.gold]}
                      count={12} spread={150} />
          </div>
        ) : null}
        {frame >= fPolitica && frame < fPolitica + 28 ? (
          <div style={{ position: "absolute", left: G.cx, top: G.cy + G.quedaY + G.bocaY, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={fPolitica} colors={[KIN.red, KIN.green]}
                      count={12} spread={110} />
          </div>
        ) : null}
      </div>

      {flash > 0.004 ? (
        <Flash opacity={flash * 0.6 * fade} color={corLivre} at="50% 56%" />
      ) : null}
    </AbsoluteFill>
  );
};

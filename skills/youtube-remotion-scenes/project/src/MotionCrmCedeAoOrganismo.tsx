import React from "react";
import {
  AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, SUCK, useImpact, Vignette } from "./fx";

export const crmCedeAoOrganismoSchema = z.object({
  durF: z.number().default(132),

  pulsoFrame: z.number().default(12),

  vazaFrame: z.number().default(39),

  nosFrame: z.number().default(58),
  staggerNo: z.number().default(3),

  impactFrame: z.number().default(71),

  fimVazaFrame: z.number().default(102),

  massa: z.number().default(250000),
  fMax: z.number().default(0.94),
  nNos: z.number().default(7),
  fracNucleo: z.number().default(0.3),
  raioOrg: z.number().default(300),

  cx: z.number().default(1290),
  cy: z.number().default(480),
  boxIniX: z.number().default(900),
  boxIniY: z.number().default(545),
  boxFimX: z.number().default(350),
  boxFimY: z.number().default(880),
  corCaixa: z.string().default(KIN.ink),
  corPulso: z.string().default(KIN.cyan),
  corNo: z.string().default(KIN.gold),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof crmCedeAoOrganismoSchema>;

const JR = [0, 34, -26, 18, -38, 12, 28];
const JA = [0, 0.20, -0.14, 0.09, -0.24, 0.16, -0.09];
const COTA = [1.22, 0.86, 1.08, 0.92, 1.14, 0.80, 0.98];

export const MotionCrmCedeAoOrganismo: React.FC<Props> = ({
  durF, pulsoFrame, vazaFrame, nosFrame, staggerNo, impactFrame, fimVazaFrame,
  massa, fMax, nNos, fracNucleo, raioOrg, cx, cy,
  boxIniX, boxIniY, boxFimX, boxFimY, corCaixa, corPulso, corNo, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 3.4, pulse: 0.05 });

  const entra = interpolate(frame, [0, 4], [0.72, 1], { ...clamp, easing: OUT });

  const saida = 1;

  const f = interpolate(frame, [vazaFrame, fimVazaFrame], [0, fMax], { ...clamp, easing: OUT });
  const lado = Math.sqrt(massa * (1 - f));
  const rNucleo = Math.sqrt((massa * f * fracNucleo) / Math.PI);

  const nasce = Array.from({ length: nNos }, (_, i) =>
    interpolate(frame - (nosFrame + i * staggerNo), [0, 10], [0, 1], { ...clamp, easing: OUT }),
  );
  const massaLivre = massa * f * (1 - fracNucleo);
  const areaNo = nasce.map((g, i) => (massaLivre / nNos) * COTA[i % 7] * g);
  const rNo = areaNo.map((a) => Math.sqrt(a / Math.PI));

  const areaTransito = massaLivre - areaNo.reduce((a, b) => a + b, 0);

  const nos = Array.from({ length: nNos }, (_, i) => {
    const ang = -Math.PI / 2 + (i * Math.PI * 2) / nNos + JA[i % 7];
    const R = raioOrg + JR[i % 7];
    return { x: cx + Math.cos(ang) * R, y: cy + Math.sin(ang) * R * 0.9, R };
  });

  const recuo = { ...clamp, easing: Easing.inOut(Easing.cubic) };
  const bx = interpolate(frame, [vazaFrame, durF - 6], [boxIniX, boxFimX], recuo);
  const by = interpolate(frame, [vazaFrame, durF - 6], [boxIniY, boxFimY], recuo);
  const h = (lado / 2) * interpolate(frame, [0, 6], [0.86, 1], { ...clamp, easing: OUT });

  const compMedio =
    nos.reduce((s, n) => s + Math.hypot(n.x - bx, n.y - by), 0) / nNos;

  const espFil = Math.max(1.2, areaTransito / (nNos * compMedio));

  const abaula = interpolate(frame - (pulsoFrame + 8), [0, 5, 16], [0, 1, 0], { ...clamp, easing: OUT }) * 34;
  const travessia = interpolate(frame - pulsoFrame, [0, 12], [0, 1], { ...clamp, easing: SUCK });
  const carga = interpolate(frame, [pulsoFrame + 10, vazaFrame], [0, 1], { ...clamp, easing: OUT })
    * interpolate(frame, [vazaFrame, vazaFrame + 20], [1, 0], clamp);

  const respira = frame > impactFrame ? 1 + 0.022 * Math.sin((frame - impactFrame) / 6) : 1;
  const escalaOrg = respira * (1 + pulse);

  const caixaPath =
    `M ${bx - h} ${by - h} L ${bx + h} ${by - h} ` +
    `Q ${bx + h + abaula} ${by} ${bx + h} ${by + h} ` +
    `L ${bx - h} ${by + h} Z`;

  const maisExternos = nos
    .map((n, i) => ({ i, R: n.R }))
    .sort((a, b) => b.R - a.R)
    .slice(0, 2);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={KIN.cyan} />}
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)`, opacity: saida }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          <defs>
            <GlowDefs id="orgGlow" std={6} />
            <GlowDefs id="orgGlowFino" std={2.6} />
            <clipPath id="dentroDaCaixa"><path d={caixaPath} /></clipPath>
            <radialGradient id="nucleoGrad">
              <stop offset="0%" stopColor="#FFF3D4" stopOpacity={1} />
              <stop offset="45%" stopColor={corNo} stopOpacity={0.95} />
              <stop offset="100%" stopColor={corNo} stopOpacity={0} />
            </radialGradient>
          </defs>

          <g opacity={entra}>
            <path d={caixaPath} fill="rgba(42,51,64,0.55)" stroke={corCaixa} strokeWidth={3.4}
              strokeLinejoin="round" opacity={0.92} />
            {[-0.5, 0, 0.5].map((k) => (
              <line key={k} x1={bx - h * 0.78} y1={by + h * k} x2={bx + h * 0.78} y2={by + h * k}
                stroke={corCaixa} strokeWidth={2} opacity={0.22} />
            ))}
            {carga > 0.01 && (
              <g clipPath="url(#dentroDaCaixa)">
                <circle cx={bx} cy={by} r={h * 1.75} fill={corPulso} opacity={0.05 + 0.08 * carga} />
              </g>
            )}
            {travessia > 0 && travessia < 1 && (
              <g clipPath="url(#dentroDaCaixa)">
                <rect x={bx - h + travessia * 2 * h - 16} y={by - h} width={32} height={2 * h}
                  fill={corPulso} opacity={0.85 * (1 - travessia * 0.4)} filter="url(#orgGlow)" />
              </g>
            )}
          </g>

          {nos.map((n, i) => {

            const vaza = interpolate(frame - vazaFrame, [0, 10 + i * 3], [0, 1], { ...clamp, easing: OUT });
            if (vaza <= 0.01) return null;

            const vivo = i === 0 ? 1 : interpolate(frame, [88, 100], [1, 0], clamp);
            if (vivo <= 0.01) return null;
            const mx = (bx + n.x) / 2 + Math.cos(i * 1.7) * 90;
            const my = (by + n.y) / 2 + Math.sin(i * 1.7) * 70;
            const d = `M ${bx} ${by} Q ${mx} ${my} ${n.x} ${n.y}`;
            return (
              <g key={`f${i}`} opacity={vivo}>
                <path d={d} fill="none" stroke={corPulso} strokeWidth={espFil} strokeLinecap="round"
                  pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - vaza}
                  filter="url(#orgGlow)" opacity={0.7} />
                <path d={d} fill="none" stroke="#DFF7FB" strokeWidth={Math.max(1, espFil * 0.28)}
                  strokeLinecap="round" pathLength={1} strokeDasharray="1 1"
                  strokeDashoffset={1 - vaza} opacity={0.75} />
              </g>
            );
          })}

          <g transform={`translate(${cx} ${cy}) scale(${escalaOrg}) translate(${-cx} ${-cy})`}>
            {nos.map((n, i) => {
              const m = nos[(i + 2) % nNos];
              const abre = interpolate(frame - (impactFrame + i * 2), [0, 7], [0, 1], { ...clamp, easing: OUT });
              if (abre <= 0.01) return null;
              const ciclo = ((frame - impactFrame - i * 4) % 34) / 34;
              const t = Math.max(0, ciclo);
              const px = n.x + (m.x - n.x) * t;
              const py = n.y + (m.y - n.y) * t;
              const ang = (Math.atan2(m.y - n.y, m.x - n.x) * 180) / Math.PI;
              const dist = Math.hypot(m.x - n.x, m.y - n.y);
              const vel = dist / 34;
              return (
                <g key={`s${i}`} opacity={abre}>
                  <line x1={n.x} y1={n.y} x2={m.x} y2={m.y} stroke={corPulso} strokeWidth={2}
                    opacity={0.3} filter="url(#orgGlowFino)" />
                  <g transform={`translate(${px} ${py}) rotate(${ang})`}>
                    <ellipse cx={0} cy={0} rx={7 + vel * 1.6} ry={6} fill="#EAFBFF"
                      filter="url(#orgGlow)" opacity={0.95} />
                  </g>
                </g>
              );
            })}

            {rNucleo > 1 && (
              <>
                <circle cx={cx} cy={cy} r={rNucleo * 1.9} fill="url(#nucleoGrad)" opacity={0.35} />
                <circle cx={cx} cy={cy} r={rNucleo} fill={corNo} opacity={0.9} filter="url(#orgGlow)" />
                <circle cx={cx} cy={cy} r={rNucleo * 0.55} fill="#FFF6E0" opacity={0.9} />
              </>
            )}

            {nos.map((n, i) => {
              if (rNo[i] < 0.8) return null;
              const g = nasce[i];
              const anel = interpolate(frame - (nosFrame + i * staggerNo), [0, 6, 13, 22],
                [0, 1.55, 0.95, 1.05], { ...clamp, easing: OUT });
              return (
                <g key={`n${i}`}>
                  <circle cx={n.x} cy={n.y} r={rNo[i] * anel + 8} fill="none" stroke={corPulso}
                    strokeWidth={3} opacity={0.55 * g} filter="url(#orgGlowFino)" />
                  <circle cx={n.x} cy={n.y} r={rNo[i]} fill={corNo} opacity={0.95} filter="url(#orgGlow)" />
                  <circle cx={n.x} cy={n.y} r={rNo[i] * 0.45} fill="#FFF6E0" opacity={0.95} />
                </g>
              );
            })}
          </g>
        </svg>

        {maisExternos.map(({ i }) => (
          <div key={`r${i}`} style={{ position: "absolute", left: nos[i].x, top: nos[i].y, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.gold, KIN.cyan]}
              count={10} spread={130} />
          </div>
        ))}
      </AbsoluteFill>
      <Flash opacity={flash} color={KIN.cyan} at={`${(cx / 1920) * 100}% ${(cy / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

export const crmCedeAoOrganismoDefaults: Props = crmCedeAoOrganismoSchema.parse({});

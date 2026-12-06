import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Glifo } from "./glifosV2";
import { ChassiSO, Pulso } from "./kitEnxameLoja";
import { KitDefs, poseChassi, swDaPose, transf, usePoseSuccao } from "./chassiDoSistema";
import { ALTURA_ORDEM, TRIO } from "./trioAgentesLoja";

const CAV = { x: 133, y: 120, w: 124, h: 280 } as const;

const BUS = { x: 265, y0: 400, y1: 120 } as const;

export const POSE_P2_01 = poseChassi(960, 540, 3.28);
const POSE_P2_01_ENTRADA = poseChassi(960, 540, 3.28 * 0.86);

export const p2AgentesLaDentroSchema = z.object({
  durF: z.number().int().default(93),
  transparent: z.boolean().default(false),

  poseX: z.number().default(POSE_P2_01.x),
  poseY: z.number().default(POSE_P2_01.y),
  poseEscala: z.number().default(POSE_P2_01.escala),
  poseDeX: z.number().default(POSE_P2_01_ENTRADA.x),
  poseDeY: z.number().default(POSE_P2_01_ENTRADA.y),
  poseDeEscala: z.number().default(POSE_P2_01_ENTRADA.escala),

  entradaF: z.number().int().default(5),

  sw: z.number().default(swDaPose(POSE_P2_01, 7)),

  acesoOco: z.number().default(0.18),

  acesoVivo: z.number().default(0.9),

  fBarramento: z.number().int().default(12),
  barramentoF: z.number().int().default(16),

  fCima: z.number().int().default(28),
  fMeio: z.number().int().default(44),
  fBaixo: z.number().int().default(61),

  corpoF: z.number().int().default(14),

  corpoDe: z.number().default(-270),

  glifoTam: z.number().default(61),

  corpoGap: z.number().default(5),
  blurMax: z.number().default(7),

  impactFrame: z.number().int().default(76),

  voltaAntesF: z.number().int().default(10),
  voltaDepoisF: z.number().int().default(14),

  cascataStagger: z.number().int().default(4),
  cascataF: z.number().int().default(14),
  shake: z.number().default(5),
  pulse: z.number().default(0.1),
  flashDurF: z.number().int().default(9),
  flashOp: z.number().default(0.55),
  ricochetN: z.number().int().default(16),
  ricochetSpread: z.number().default(170),

  corCorpo: z.string().default(KIN.gold),
  corSinal: z.string().default(KIN.cyan),
});

export const p2AgentesLaDentroDefaults = p2AgentesLaDentroSchema.parse({});

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], easing?: (n: number) => number) =>
  interpolate(f, a, b, easing ? { ...clamp, easing } : clamp);

const rrect = (x: number, y: number, w: number, h: number, r: number) =>
  `M ${x + r} ${y} L ${x + w - r} ${y} A ${r} ${r} 0 0 1 ${x + w} ${y + r} ` +
  `L ${x + w} ${y + h - r} A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} ` +
  `L ${x + r} ${y + h} A ${r} ${r} 0 0 1 ${x} ${y + h - r} ` +
  `L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`;

const PER = { sobe: BUS.y0 - BUS.y1, corre: BUS.x - CAV.x };
const TOTAL = 2 * (PER.sobe + PER.corre);
const pontoDaVolta = (t: number) => {
  const d = c01(t) * TOTAL;
  if (d < PER.sobe) return { x: BUS.x, y: BUS.y0 - d };
  if (d < PER.sobe + PER.corre) return { x: BUS.x - (d - PER.sobe), y: BUS.y1 };
  if (d < 2 * PER.sobe + PER.corre)
    return { x: CAV.x, y: BUS.y1 + (d - PER.sobe - PER.corre) };
  return { x: CAV.x + (d - 2 * PER.sobe - PER.corre), y: BUS.y0 };
};

const CorpoAgente: React.FC<{
  altura: "cima" | "meio" | "baixo";
  y: number;
  h: number;
  p: number;
  aceso: number;
  sw: number;
  glifoTam: number;
  de: number;
  glow: string;
}> = ({ altura, y, h, p, aceso, sw, glifoTam, de, glow }) => {
  if (p <= 0.004) return null;
  const t = TRIO[altura];
  const cor = t.cor;
  const temG2 = t.glifo2 !== "";
  const cy = y + h / 2;
  const s = ip(p, [0, 0.55, 1], [0.6, 1.08, 1], SNAP);
  const dx = ip(p, [0, 1], [de, 0], SUCK);
  const g1x = CAV.x + 10 + glifoTam / 2;
  const g2x = g1x + glifoTam * 0.92;
  const nerv0 = g1x + glifoTam / 2 + 12;
  const nerv1 = CAV.x + CAV.w - 12;
  return (
    <g
      opacity={c01(p * 1.6)}
      transform={`translate(${dx} 0) translate(${CAV.x + CAV.w / 2} ${cy}) scale(${s}) translate(${-(CAV.x + CAV.w / 2)} ${-cy})`}
    >
      {aceso > 0.01 ? (
        <path
          d={rrect(CAV.x, y, CAV.w, h, 9)}
          fill="none"
          stroke={cor}
          strokeWidth={sw * 4.2}
          strokeOpacity={0.18 * aceso}
        />
      ) : null}
      <path
        d={rrect(CAV.x, y, CAV.w, h, 9)}
        fill={cor}
        fillOpacity={0.08 + 0.06 * aceso}
        stroke={cor}
        strokeOpacity={0.92}
        strokeWidth={sw}
        filter={glow}
      />
      <Glifo nome={t.glifo} cor={cor} tam={temG2 ? glifoTam * 0.88 : glifoTam} x={g1x} y={cy} peso={2.2} filtro={glow} />
      {temG2 ? (
        <Glifo nome={t.glifo2} cor={cor} tam={glifoTam * 0.66} x={g2x} y={cy} peso={2.2} filtro={glow} />
      ) : (
        <g>
          {[-1, 0, 1].map((k) => (
            <line
              key={k}
              x1={nerv0}
              y1={cy + k * 13}
              x2={nerv1 - (k === 1 ? 16 : 0)}
              y2={cy + k * 13}
              stroke={cor}
              strokeOpacity={0.5 + 0.3 * aceso}
              strokeWidth={sw * 0.7}
              strokeLinecap="round"
            />
          ))}
        </g>
      )}
    </g>
  );
};

export const MotionP2AgentesLaDentro: React.FC<z.infer<typeof p2AgentesLaDentroSchema>> = ({
  transparent,
  poseX, poseY, poseEscala, poseDeX, poseDeY, poseDeEscala, entradaF, sw,
  acesoOco, acesoVivo, fBarramento, barramentoF,
  fCima, fMeio, fBaixo, corpoF, corpoDe, glifoTam, corpoGap, blurMax,
  impactFrame, voltaAntesF, voltaDepoisF, cascataStagger, cascataF,
  shake, pulse, flashDurF, flashOp, ricochetN, ricochetSpread,
  corCorpo, corSinal,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const succ = usePoseSuccao({
    frame,
    inicioF: 0,
    frames: Math.max(1, entradaF),
    de: { x: poseDeX, y: poseDeY, escala: poseDeEscala },
    para: { x: poseX, y: poseY, escala: poseEscala },
    blurMax,
  });
  const pose = { x: succ.x, y: succ.y, escala: succ.escala };
  const tx = (x: number) => x * pose.escala + pose.x;
  const ty = (y: number) => y * pose.escala + pose.y;

  const imp = useImpact(frame, fps, impactFrame, { shake, pulse, flashDur: flashDurF });

  const barr = c01(ip(frame, [fBarramento, fBarramento + barramentoF], [0, 1], OUT));
  const aceso = ip(frame, [fBarramento, fBarramento + barramentoF], [acesoOco, acesoVivo]);
  const cav = c01(ip(frame, [fBarramento + 2, fBarramento + barramentoF], [0, 1], OUT));

  const slotH = (CAV.h - 2 * corpoGap) / 3;
  const slots: { altura: "cima" | "meio" | "baixo"; y: number; f: number }[] = ALTURA_ORDEM.map(
    (a, i) => ({
      altura: a,
      y: CAV.y + i * (slotH + corpoGap),
      f: [fCima, fMeio, fBaixo][i] as number,
    }),
  );

  const cascata = (i: number) => {
    const d = impactFrame + (2 - i) * cascataStagger;
    return ip(frame, [d - 3, d, d + cascataF], [0, 1, 0]);
  };

  const voltaT = (f: number) =>
    interpolate(f, [impactFrame - voltaAntesF, impactFrame + voltaDepoisF], [0, 1], {
      ...clamp,
      easing: SUCK,
    });
  const volta = voltaT(frame);
  const naVolta = frame >= impactFrame - voltaAntesF && frame <= impactFrame + voltaDepoisF;
  const pv = pontoDaVolta(volta);
  const pvAnt = pontoDaVolta(voltaT(frame - 1));

  const foco = { x: tx(CAV.x + CAV.w / 2), y: ty(CAV.y + CAV.h / 2) };

  return (
    <AbsoluteFill style={transparent ? undefined : { backgroundColor: KIN.bg }}>
      <AbsoluteFill
        style={{ background: `radial-gradient(56% 56% at 50% 50%, ${corCorpo}14, transparent 74%)` }}
      />

      <AbsoluteFill style={{ transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)` }}>
        <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          <KitDefs />
          <g
            transform={`translate(960 540) scale(${1 + imp.pulse}) translate(-960 -540)`}
            style={succ.blur > 0.05 ? { filter: `blur(${succ.blur}px)` } : undefined}
          >
            <g transform={transf(pose)}>
              <ChassiSO
                dePe
                fecha={1}
                barramento={barr}
                baias={[0, 0, 0, 0, 0]}
                baiasVinco={1}
                trilho={1}
                aceso={aceso}
                cor={corCorpo}
                sw={sw}
              />

              {cav > 0.01 ? (
                <path
                  d={rrect(CAV.x - 4, CAV.y - 4, CAV.w + 8, CAV.h + 8, 12)}
                  fill="none"
                  stroke={corSinal}
                  strokeOpacity={0.42 * cav}
                  strokeWidth={sw * 0.8}
                  strokeDasharray="14 10"
                  filter="url(#kel-glow)"
                />
              ) : null}

              {slots.map((s, i) => (
                <CorpoAgente
                  key={s.altura}
                  altura={s.altura}
                  y={s.y}
                  h={slotH}
                  p={c01(ip(frame, [s.f - corpoF, s.f], [0, 1]))}
                  aceso={cascata(i)}
                  sw={sw}
                  glifoTam={glifoTam}
                  de={corpoDe}
                  glow="url(#kel-glow)"
                />
              ))}

              {naVolta ? <Pulso x={pv.x} y={pv.y} de={pvAnt} r={sw * 2.2} cor={corSinal} /> : null}
            </g>
          </g>
        </svg>

        <Flash opacity={imp.flash * flashOp} color={`${corCorpo}`} at="50% 50%" />

        <div style={{ position: "absolute", left: foco.x, top: foco.y, width: 0, height: 0 }}>
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={impactFrame}
            colors={[corCorpo, corSinal]}
            count={ricochetN}
            spread={ricochetSpread}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

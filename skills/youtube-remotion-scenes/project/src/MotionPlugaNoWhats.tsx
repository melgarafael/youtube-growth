import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SUCK } from "./fx";
import { baiaRect, Chassi, useFade } from "./kitAgenda";

export const plugaNoWhatsSchema = z.object({
  durF: z.number().default(51),
  impactFrame: z.number().default(12),
  transparent: z.boolean().optional(),

  anchor: z.string().default("920,50,1860,320"),
  fadeOutF: z.number().default(6),
  scrimIntensity: z.number().default(0.88),
  scrimForma: z.string().default("elipse-larga-baixa"),

  chassiX: z.number().default(20),
  chassiY: z.number().default(50),
  chassiW: z.number().default(220),
  chassiH: z.number().default(170),
  chassiStroke: z.number().default(3),
  corChassi: z.string().default(KIN.gold),
  baias: z.number().default(4),

  caboStroke: z.number().default(3.5),
  caboVelPxF: z.number().default(34),
  corCabo: z.string().default(KIN.green),

  baloX: z.number().default(660),
  baloY: z.number().default(45),
  baloW: z.number().default(250),
  baloH: z.number().default(180),
  baloStroke: z.number().default(3.5),
  baloFillOp: z.number().default(0.1),
  corBalo: z.string().default(KIN.green),

  mensagens: z.number().default(2),
  mensagemW: z.number().default(90),
  mensagemH: z.number().default(22),

  baiaAcendeF: z.number().default(38),
  baiaAcesaFillOp: z.number().default(0.3),

  rotulos: z.array(z.string()).default([]),
});
type Props = z.infer<typeof plugaNoWhatsSchema>;
export const plugaNoWhatsDefaults: Props = plugaNoWhatsSchema.parse({});

const F_ENTRA = 6;
const F_MSG0 = 18;
const MSG_STAGGER = 5;
const MSG_VOO = 9;
const F_PULSO = 39;
const ATRASO_BOLHA = 3;

type Pt = [number, number];
const bez = (a: Pt, c1: Pt, c2: Pt, b: Pt, t: number): Pt => {
  const u = 1 - t;
  return [
    u * u * u * a[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * b[0],
    u * u * u * a[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * b[1],
  ];
};
const comprimento = (a: Pt, c1: Pt, c2: Pt, b: Pt) => {
  let L = 0;
  let p = a;
  for (let i = 1; i <= 32; i++) {
    const q = bez(a, c1, c2, b, i / 32);
    L += Math.hypot(q[0] - p[0], q[1] - p[1]);
    p = q;
  }
  return L;
};
const cl01 = (v: number) => Math.max(0, Math.min(1, v));

export const MotionPlugaNoWhats: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useFade(p.durF, p.fadeOutF);

  const [zx, zy, zx2, zy2] = p.anchor.split(",").map(Number);
  const ZW = zx2 - zx;
  const ZH = zy2 - zy;

  const chassiBox = { x: p.chassiX, y: p.chassiY, w: p.chassiW, h: p.chassiH };
  const cyEixo = p.chassiY + p.chassiH / 2;
  const A: Pt = [p.chassiX + p.chassiW, cyEixo];
  const B: Pt = [p.baloX, p.baloY + p.baloH / 2];
  const C1: Pt = [A[0] + (B[0] - A[0]) * 0.34, cyEixo - 26];
  const C2: Pt = [A[0] + (B[0] - A[0]) * 0.68, cyEixo + 26];
  const L = comprimento(A, C1, C2, B);
  const caminho = `M ${A[0]} ${A[1]} C ${C1[0]} ${C1[1]} ${C2[0]} ${C2[1]} ${B[0]} ${B[1]}`;

  const f0Cabo = p.impactFrame - L / p.caboVelPxF;
  const pCabo = cl01((frame - f0Cabo) * p.caboVelPxF / L);
  const cabeca = bez(A, C1, C2, B, pCabo);
  const cabecaAnt = bez(A, C1, C2, B, cl01(pCabo - 0.05));
  const angCabeca = (Math.atan2(cabeca[1] - cabecaAnt[1], cabeca[0] - cabecaAnt[0]) * 180) / Math.PI;

  const entra = interpolate(frame, [0, F_ENTRA], [0, 1], { ...clamp, easing: OUT });
  const chassiDX = interpolate(entra, [0, 1], [-80, 0]);

  const pBalo = interpolate(frame, [2, p.impactFrame], [0, 1], { ...clamp, easing: OUT });

  const amt = interpolate(frame - p.impactFrame, [0, 7], [3.2, 0], clamp);
  const noPico = frame >= p.impactFrame && frame < p.impactFrame + 7;
  const shakeX = noPico ? Math.sin(frame * 3.1) * amt : 0;
  const shakeY = noPico ? Math.cos(frame * 2.7) * amt : 0;

  const flash = interpolate(frame - p.impactFrame, [-1, 0, 2, 8], [0, 0.24, 0.4, 0], clamp);
  const anelR = interpolate(frame - p.impactFrame, [0, 7], [26, 100], { ...clamp, easing: OUT });
  const anelOp = interpolate(frame - p.impactFrame, [0, 1, 7], [0.5, 0.95, 0], clamp);
  const pulsoPico = interpolate(
    spring({ frame: frame - p.impactFrame, fps, config: { damping: 8, mass: 0.5, stiffness: 200 } }),
    [0, 0.45, 1], [0, 0.16, 0], clamp,
  );

  const msgs = Array.from({ length: p.mensagens }, (_, i) => {
    const nasce = F_MSG0 + i * MSG_STAGGER;
    const parte = nasce + 3;
    const chega = parte + MSG_VOO;
    const nascimento = interpolate(frame, [nasce, nasce + 3], [0, 1], clamp);
    const t = interpolate(frame, [parte, chega], [1, 0], { ...clamp, easing: SUCK });
    const dentro = frame >= nasce && frame < parte;
    const pos: Pt = dentro
      ? [p.baloX + 34 + p.mensagemW / 2, p.baloY + 42 + i * 46 + p.mensagemH / 2]
      : bez(A, C1, C2, B, t);
    const engole = interpolate(frame, [chega, chega + 4], [0, 1], clamp);
    return {
      i, nasce, chega, t, pos, dentro,
      vivo: frame >= nasce && frame < chega + 5,
      escala: interpolate(nascimento, [0, 1], [0.55, 1], clamp) * (1 - 0.88 * engole),
      op: (frame < nasce ? 0 : 1) * interpolate(engole, [0, 1], [1, 0], clamp) * nascimento,
      vel: dentro ? 0 : Math.abs(pos[0] - bez(A, C1, C2, B, interpolate(frame - 1, [parte, chega], [1, 0], { ...clamp, easing: SUCK }))[0]),
    };
  });
  const velMax = msgs.reduce((m, x) => (x.vivo && !x.dentro ? Math.max(m, x.vel) : m), 0);

  const piscaChassi = msgs.reduce(
    (m, x) => Math.max(m, interpolate(frame - x.chega, [0, 2, 6], [0, 1, 0], clamp)), 0,
  );

  const baiaCRM = baiaRect(2, chassiBox);
  const acesa = interpolate(frame - p.baiaAcendeF, [0, 3], [0, 1], clamp);
  const tPulso = interpolate(frame - p.baiaAcendeF, [0, 6], [0, 1], { ...clamp, easing: SUCK });
  const pulsoOp = interpolate(frame - p.baiaAcendeF, [0, 1, 6], [0, 0.9, 0], clamp);

  const respira = (f0: number) => interpolate(frame - f0, [0, 3, 7], [0, 1, 0], clamp) * 0.03;
  const sChassi = 1 + respira(F_PULSO) + pulsoPico * 0.25;
  const sBalo = 1 + respira(F_PULSO + ATRASO_BOLHA) + pulsoPico;

  const NUCLEO = 0.66;
  const raioX = (445 / NUCLEO / 1920) * 100;
  const raioY = (90 / NUCLEO / 1080) * 100;
  const escuro = (a: number) => `rgba(7,9,14,${a})`;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(${raioX}% ${raioY}% at ${(zx + 465) / 19.2}% ${185 / 10.8}%, ${escuro(
            p.scrimIntensity * fade,
          )} 0%, ${escuro(p.scrimIntensity * fade)} ${NUCLEO * 100}%, ${escuro(0)} 100%)`,
          pointerEvents: "none",
        }}
      />

      <div style={{ position: "absolute", left: zx, top: zy, width: ZW, height: ZH, overflow: "hidden" }}>
        <svg width={ZW} height={ZH} viewBox={`0 0 ${ZW} ${ZH}`} style={{ display: "block" }}>
          <defs>
            <radialGradient id="pnw-flash">
              <stop offset="0" stopColor={p.corCabo} stopOpacity={flash} />
              <stop offset="1" stopColor={p.corCabo} stopOpacity="0" />
            </radialGradient>
            <filter id="pnw-mb" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation={`${Math.min(9, velMax / 3.4)} 0`} />
            </filter>
          </defs>

          <g opacity={fade} transform={`translate(${shakeX} ${shakeY})`}>
            <path d={caminho} fill="none" stroke={p.corCabo} strokeWidth={p.caboStroke * 3.2}
                  strokeLinecap="round" opacity={0.16}
                  strokeDasharray={L} strokeDashoffset={L * (1 - pCabo)} />
            <path d={caminho} fill="none" stroke={p.corCabo} strokeWidth={p.caboStroke}
                  strokeLinecap="round"
                  strokeDasharray={L} strokeDashoffset={L * (1 - pCabo)} />
            <g transform={`translate(${cabeca[0]} ${cabeca[1]}) rotate(${angCabeca})`}>
              <rect x={-9} y={-9} width={18} height={18} rx={2} fill={p.corCabo} />
            </g>

            <g transform={`translate(${B[0]} ${B[1]}) scale(${sBalo}) translate(${-B[0]} ${-B[1]})`}>
              <path
                d={`M ${p.baloX + 18} ${p.baloY} H ${p.baloX + p.baloW - 18}
                    A 18 18 0 0 1 ${p.baloX + p.baloW} ${p.baloY + 18}
                    V ${p.baloY + p.baloH - 18}
                    A 18 18 0 0 1 ${p.baloX + p.baloW - 18} ${p.baloY + p.baloH}
                    H ${p.baloX + 70} L ${p.baloX + 16} ${p.baloY + p.baloH + 35}
                    L ${p.baloX + 36} ${p.baloY + p.baloH} H ${p.baloX + 18}
                    A 18 18 0 0 1 ${p.baloX} ${p.baloY + p.baloH - 18}
                    V ${p.baloY + 18} A 18 18 0 0 1 ${p.baloX + 18} ${p.baloY} Z`}
                fill={p.corBalo} fillOpacity={p.baloFillOp * pBalo}
                stroke={p.corBalo} strokeWidth={p.baloStroke} strokeLinejoin="round"
                pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pBalo}
              />
              {[168, 200, 132].map((w, k) => (
                <rect key={k} x={p.baloX + 34} y={p.baloY + 42 + k * 46} width={w * pBalo}
                      height={p.mensagemH} rx={p.mensagemH / 2}
                      fill={p.corBalo} fillOpacity={0.42} />
              ))}
              <rect x={B[0] - 9} y={B[1] - 19} width={18} height={38} rx={3}
                    fill={p.corBalo} fillOpacity={0.12 + 0.55 * interpolate(frame - p.impactFrame, [0, 3], [0, 1], clamp)}
                    stroke={p.corBalo} strokeWidth={2.5} opacity={pBalo} />
            </g>

            {flash > 0.01 && <ellipse cx={B[0]} cy={B[1]} rx={190} ry={110} fill="url(#pnw-flash)" />}
            {anelOp > 0.01 && (
              <circle cx={B[0]} cy={B[1]} r={anelR} fill="none" stroke={p.corCabo}
                      strokeWidth={interpolate(anelOp, [0, 0.95], [1, 5], clamp)} opacity={anelOp} />
            )}

            <g transform={`translate(${chassiDX} 0)`} opacity={interpolate(entra, [0, 0.5], [0, 1], clamp)}>
              <g transform={`translate(${p.chassiX + p.chassiW / 2} ${cyEixo}) scale(${sChassi}) translate(${-(p.chassiX + p.chassiW / 2)} ${-cyEixo})`}>
                {piscaChassi > 0.01 && (
                  <rect x={p.chassiX - 6} y={p.chassiY - 6} width={p.chassiW + 12} height={p.chassiH + 12}
                        rx={10} fill="none" stroke={p.corChassi} strokeWidth={p.chassiStroke * 2}
                        opacity={piscaChassi * 0.5} />
                )}
                <Chassi
                  x={p.chassiX} y={p.chassiY} w={p.chassiW} h={p.chassiH}
                  baias={Array.from({ length: p.baias }, () => "cheia" as const)}
                  cor={p.corChassi} stroke={p.chassiStroke}
                />
                {acesa > 0.01 && (
                  <rect x={baiaCRM.x} y={baiaCRM.y} width={baiaCRM.w} height={baiaCRM.h} rx={3}
                        fill={p.corChassi} fillOpacity={p.baiaAcesaFillOp * acesa}
                        stroke={p.corChassi} strokeWidth={p.chassiStroke} opacity={acesa} />
                )}
                {pulsoOp > 0.01 && (
                  <rect
                    x={interpolate(tPulso, [0, 1], [p.chassiX - 18, baiaCRM.x])}
                    y={interpolate(tPulso, [0, 1], [p.chassiY - 18, baiaCRM.y])}
                    width={interpolate(tPulso, [0, 1], [p.chassiW + 36, baiaCRM.w])}
                    height={interpolate(tPulso, [0, 1], [p.chassiH + 36, baiaCRM.h])}
                    rx={4} fill="none" stroke={p.corChassi} strokeWidth={2.5} opacity={pulsoOp}
                  />
                )}
              </g>
            </g>

            {msgs.map((m) =>
              !m.vivo ? null : (
                <g key={m.i} opacity={m.op}>
                  {!m.dentro &&
                    [0.16, 0.3].map((op, k) => {
                      const tg = m.t + 0.075 * (2 - k);
                      if (tg > 0.995) return null;
                      const q = bez(A, C1, C2, B, tg);
                      return (
                        <rect key={k} x={q[0] - p.mensagemW / 2} y={q[1] - p.mensagemH / 2}
                              width={p.mensagemW} height={p.mensagemH} rx={p.mensagemH / 2}
                              fill={p.corCabo} opacity={op} />
                      );
                    })}
                  <g transform={`translate(${m.pos[0]} ${m.pos[1]}) scale(${m.escala})`}
                     filter={m.dentro ? undefined : "url(#pnw-mb)"}>
                    <rect x={-p.mensagemW / 2} y={-p.mensagemH / 2}
                          width={p.mensagemW} height={p.mensagemH} rx={p.mensagemH / 2}
                          fill={p.corCabo} />
                  </g>
                </g>
              ),
            )}
          </g>
        </svg>

        <div style={{ position: "absolute", left: B[0], top: B[1], width: 0, height: 0, opacity: fade }}>
          <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                    colors={[p.corCabo, p.corChassi]} count={14} spread={130} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

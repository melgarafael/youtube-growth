import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, OUT, SNAP, SUCK, useImpact } from "./fx";
import { Avatar, NoIa, POSE_ILHA, nasce, pinta, swDaPose } from "./avatarHumanoXIa";
import { ScrimBox } from "./scrimBox";

const ESTADO_Z = z.enum(["chega", "vazio", "acesa", "abre", "fechada", "silêncio", "morto"]);

export const becoDoSuporteSchema = z.object({
  durF: z.number().default(311),

  impactFrame: z.number().default(215),
  transparent: z.boolean().default(true),
  zonaX: z.number().default(0),
  zonaY: z.number().default(0),
  zonaW: z.number().default(560),
  zonaH: z.number().default(560),
  scrimOp: z.number().default(0.86),

  scrimX: z.number().default(-80),
  scrimY: z.number().default(-80),
  scrimW: z.number().default(640),
  scrimH: z.number().default(620),
  scrimFadeL: z.number().default(80),
  scrimFadeR: z.number().default(90),
  scrimFadeT: z.number().default(80),
  scrimFadeB: z.number().default(150),
  fEntraCena: z.number().default(4),
  fadeOutF: z.number().default(301),

  fCalha: z.number().default(0),
  fFicha0: z.number().default(12),
  fBoca: z.number().default(53),
  fGira: z.number().default(103),
  fEngasgo: z.number().default(117),
  fRamo: z.number().default(142),
  fRamoSeca: z.number().default(152),
  fRamoMorre: z.number().default(157),
  fHumano: z.number().default(168),
  fVao: z.number().default(206),
  fPasso: z.number().default(252),
  fPulsoColuna: z.number().default(257),
  fInclina: z.number().default(292),

  calhaX1: z.number().default(52),
  calhaX2: z.number().default(118),
  calhaTopY: z.number().default(30),
  calhaBaseY: z.number().default(280),
  fichaW: z.number().default(54),
  fichaH: z.number().default(26),
  fichaPasso: z.number().default(33),
  noX: z.number().default(190),
  noY: z.number().default(318),
  noR: z.number().default(52),
  ramoAng: z.number().default(50),
  ramoLen: z.number().default(40),
  tocoLen: z.number().default(18),
  paredeX: z.number().default(396),
  paredeY1: z.number().default(70),
  paredeY2: z.number().default(406),
  paredeSw: z.number().default(7),
  silX: z.number().default(452),
  silTam: z.number().default(80),
  silY0: z.number().default(145),
  silDy: z.number().default(110),
  vaoY: z.number().default(238),
  vaoX1: z.number().default(250),
  vaoX2: z.number().default(382),
  inclinaGrau: z.number().default(5),
  shake: z.number().default(3),
  sw: z.number().default(3),

  estadoFicha: ESTADO_Z.default("chega"),
  estadoToco: ESTADO_Z.default("vazio"),
  estadoSilhueta: ESTADO_Z.default("acesa"),
  corOuro: z.string().default("#FFC24B"),
  corCiano: z.string().default("#4DD0E1"),
  corVermelho: z.string().default("#E4574C"),
  corPapel: z.string().default("#F4F2EC"),
});

export type BecoDoSuporteProps = z.infer<typeof becoDoSuporteSchema>;
export const becoDoSuporteDefaults: BecoDoSuporteProps = becoDoSuporteSchema.parse({});

const NASCE_F = [12, 15, 18, 21, 24, 150, 190, 230];

const CHEGA_F = [53, 117, 150, 180, 208, 236, 264, 288];

export const MotionBecoDoSuporte: React.FC<BecoDoSuporteProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, p.impactFrame, { shake: p.shake, pulse: 0.1, flashDur: 5 });

  const fade = interpolate(
    frame,
    [0, p.fEntraCena, p.fadeOutF, p.durF - 1],
    [0, 1, 1, 0],
    clamp,
  );
  if (fade <= 0.004) return <AbsoluteFill />;

  const rampaScrim = interpolate(frame, [0, 18], [0.7, 1], clamp);
  const respiro = frame / 46;
  const cxF = (p.calhaX1 + p.calhaX2) / 2;
  const yTopo = p.calhaTopY - 6;
  const slotY = (k: number) => p.calhaBaseY - 28 - k * p.fichaPasso;

  const posFicha0 = (f: number) => {
    if (f <= 44) {
      const t = interpolate(f, [p.fFicha0, 44], [0, 1], { ...clamp, easing: SUCK });
      return { x: cxF, y: yTopo + (p.calhaBaseY - 20 - yTopo) * t, s: 1, rot: 0 };
    }
    if (f <= p.fBoca) {
      const t = interpolate(f, [44, p.fBoca], [0, 1], { ...clamp, easing: SUCK });
      return {
        x: cxF + (p.noX - cxF) * t,
        y: p.calhaBaseY - 20 + (p.noY - (p.calhaBaseY - 20)) * t,
        s: 1 - 0.45 * t,
        rot: 34 * t,
      };
    }

    const a = 0.035 * (f - p.fBoca) + 0.055 * Math.max(0, f - p.fGira);
    const r = p.noR * 0.46;
    return { x: p.noX + Math.cos(a) * r, y: p.noY + Math.sin(a) * r, s: 0.55, rot: (a * 180) / Math.PI };
  };
  const f0 = posFicha0(frame);
  const t0 = nasce(frame, p.fFicha0, 7);

  const compRamo = (f: number) => {
    if (f < p.fRamo) return 0;
    if (f <= p.fRamoSeca) {
      return interpolate(f, [p.fRamo, p.fRamoSeca], [0, p.ramoLen], { ...clamp, easing: OUT });
    }
    return interpolate(f, [p.fRamoSeca, p.fRamoMorre], [p.ramoLen, p.tocoLen], {
      ...clamp,
      easing: SUCK,
    });
  };
  const ang = (-p.ramoAng * Math.PI) / 180;
  const baseRamo = { x: p.noX + Math.cos(ang) * p.noR * 0.72, y: p.noY - p.noR * 0.86 };
  const pontaRamo = (L: number) => ({
    x: baseRamo.x + Math.cos(ang) * L,
    y: baseRamo.y + Math.sin(ang) * L,
  });
  const Lramo = compRamo(frame);
  const morto = pinta(p.estadoToco);
  const ramoVivo = frame <= p.fRamoMorre;
  const corRamo = ramoVivo ? p.corCiano : morto.cor;
  const vermelhoPonta = interpolate(
    frame,
    [p.fRamoMorre - 1, p.fRamoMorre, p.fRamoMorre + 2],
    [0, 1, 0],
    clamp,
  );

  const tParede = nasce(frame, p.fHumano - 6, 10);
  const passo = interpolate(frame, [p.fPasso, p.fPulsoColuna], [0, -2], clamp);
  const bateu = interpolate(
    frame,
    [p.fPulsoColuna, p.fPulsoColuna + 3, p.fPulsoColuna + 12],
    [0.42, 0.9, 0.42],
    clamp,
  );
  const uPulso = interpolate(
    frame,
    [p.fPulsoColuna, p.fPulsoColuna + 13, p.fPulsoColuna + 26],
    [0, 1, 0],
    clamp,
  );
  const yPulso = p.silY0 + 2 * p.silDy + 58 - uPulso * (2 * p.silDy + 116);

  const tVao = interpolate(frame, [p.fVao, p.impactFrame], [0, 1], { ...clamp, easing: SNAP });
  const meio = (p.vaoX1 + p.vaoX2) / 2;
  const decai = interpolate(frame - p.impactFrame, [0, 11], [3, 0], clamp);
  const ric = frame >= p.impactFrame ? Math.sin((frame - p.impactFrame) * 1.15) * decai : 0;
  const pontaE = p.vaoX1 + (meio - p.vaoX1) * tVao + ric;
  const pontaD = p.vaoX2 - (p.vaoX2 - meio) * tVao - ric;
  const opVao = nasce(frame, p.fVao, 6);

  const incl = interpolate(frame, [p.fInclina, p.durF - 1], [0, p.inclinaGrau], clamp);
  const pisca = interpolate(frame, [p.fBoca, p.fBoca + 2, p.fBoca + 8], [0, 0.9, 0], clamp);
  const engasgo = interpolate(
    frame,
    [p.fEngasgo - 6, p.fEngasgo, p.fEngasgo + 8],
    [0, 0.06, 0],
    clamp,
  );

  const pf = pinta(p.estadoFicha, "humano");
  const ficha = (x: number, y: number, s: number, rot: number, op: number, k: string) => (
    <g key={k} opacity={op * pf.op} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect
        x={-p.fichaW / 2}
        y={-p.fichaH / 2}
        width={p.fichaW}
        height={p.fichaH}
        rx={4}
        fill={pf.cor}
        fillOpacity={Math.max(0.12, pf.fill)}
        stroke={pf.cor}
        strokeWidth={2.4}
        strokeDasharray={pf.dash}
      />
      <path
        d={`M ${-p.fichaW / 2 + 9} ${-3} h ${p.fichaW - 30} M ${-p.fichaW / 2 + 9} ${5} h ${p.fichaW - 42}`}
        stroke={pf.cor}
        strokeWidth={2}
        strokeLinecap="round"
        opacity={0.6}
      />
    </g>
  );

  return (
    <AbsoluteFill>
      <ScrimBox
        x={p.zonaX + p.scrimX}
        y={p.zonaY + p.scrimY}
        w={p.scrimW}
        h={p.scrimH}
        fadeL={p.scrimFadeL}
        fadeR={p.scrimFadeR}
        fadeT={p.scrimFadeT}
        fadeB={p.scrimFadeB}
        op={p.scrimOp * fade * rampaScrim}
      />
      <svg
        width={p.zonaW}
        height={p.zonaH}
        viewBox={`0 0 ${p.zonaW} ${p.zonaH}`}
        style={{ position: "absolute", left: p.zonaX, top: p.zonaY, overflow: "hidden" }}
      >
        <defs>
          <radialGradient id="bds-flash">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g opacity={fade} transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
          <g
            stroke={p.corPapel}
            strokeWidth={3.6}
            strokeLinecap="round"
            fill="none"
            opacity={0.88 * nasce(frame, p.fCalha, 8)}
          >
            <path d={`M ${p.calhaX1} ${p.calhaTopY} V ${p.calhaBaseY - 6} q 0 12 12 12`} />
            <path d={`M ${p.calhaX2} ${p.calhaTopY} V ${p.calhaBaseY - 30}`} />
            <g strokeWidth={2.4} opacity={0.6}>
              {[0, 1, 2, 3, 4, 5, 6].map((k) => (
                <path
                  key={k}
                  d={`M ${p.calhaX1} ${p.calhaTopY + 14 + k * p.fichaPasso} h 9 M ${p.calhaX2 - 9} ${p.calhaTopY + 14 + k * p.fichaPasso} h 9`}
                />
              ))}
            </g>
          </g>

          {tParede > 0.01 && (
            <path
              d={`M ${p.paredeX} ${p.paredeY1 + (1 - tParede) * 140} V ${p.paredeY2 - (1 - tParede) * 140}`}
              stroke={p.corOuro}
              strokeWidth={p.paredeSw}
              strokeLinecap="round"
              opacity={frame >= p.fPulsoColuna ? bateu : 0.42 * tParede}
            />
          )}

          <g transform={`translate(${passo} 0)`}>
            {[0, 1, 2].map((i) => (
              <Avatar
                key={i}
                x={p.silX}
                y={p.silY0 + i * p.silDy}
                tam={p.silTam}
                estado={p.estadoSilhueta}
                dono="humano"
                t={nasce(frame, p.fHumano + i * 4, 9)}
                sw={swDaPose(POSE_ILHA)}
                respiro={respiro + i * 0.27}
              />
            ))}
            {uPulso > 0.01 && (
              <ellipse
                cx={p.silX}
                cy={yPulso}
                rx={44}
                ry={7}
                fill="none"
                stroke={p.corOuro}
                strokeWidth={3}
                opacity={Math.min(1, uPulso * 2) * 0.8}
              />
            )}
          </g>

          <NoIa
            x={p.noX}
            y={p.noY}
            r={p.noR}
            estado="acesa"
            t={nasce(frame, 44, 9)}
            pulso={engasgo}
            respiro={respiro}
            sw={p.sw}
          />
          {pisca > 0.01 && (
            <circle
              cx={p.noX}
              cy={p.noY}
              r={p.noR * 1.18}
              fill="none"
              stroke={p.corCiano}
              strokeWidth={2.6}
              opacity={pisca}
            />
          )}

          <g transform={`rotate(${incl} ${cxF} ${p.calhaBaseY})`}>
            {NASCE_F.map((nf, i) => {
              if (i === 0) return null;
              const t = interpolate(frame, [nf, CHEGA_F[i]], [0, 1], { ...clamp, easing: SUCK });
              const y = yTopo + (slotY(i - 1) - yTopo) * t;
              const nasceT = nasce(frame, nf, 7);
              if (nasceT <= 0.01) return null;
              const s = interpolate(nasceT, [0, 0.62, 1], [0.6, 1.06, 1], { ...clamp, easing: SNAP });
              return ficha(cxF, y, s, 0, Math.min(1, nasceT * 1.6), `f${i}`);
            })}
          </g>
          {t0 > 0.01 && (
            <>
              {[3, 2, 1].map((k) => {
                const g = posFicha0(frame - k);
                if (Math.hypot(g.x - f0.x, g.y - f0.y) < 6) return null;
                return ficha(g.x, g.y, g.s, g.rot, 0.055 * (4 - k), `g${k}`);
              })}
              {ficha(f0.x, f0.y, f0.s * interpolate(t0, [0, 0.62, 1], [0.6, 1.06, 1], { ...clamp, easing: SNAP }), f0.rot, Math.min(1, t0 * 1.6) * (frame > p.fBoca ? 0.85 : 1), "f0")}
            </>
          )}

          {Lramo > 0.5 && (
            <>
              {frame > p.fRamoSeca &&
                [3, 2, 1].map((k) => {
                  const L = compRamo(frame - k);
                  if (L - Lramo < 3) return null;
                  const q = pontaRamo(L);
                  return (
                    <path
                      key={`rb${k}`}
                      d={`M ${baseRamo.x} ${baseRamo.y} L ${q.x} ${q.y}`}
                      stroke={p.corCiano}
                      strokeWidth={3}
                      strokeLinecap="round"
                      opacity={0.05 * (4 - k)}
                    />
                  );
                })}
              <path
                d={`M ${baseRamo.x} ${baseRamo.y} L ${pontaRamo(Lramo).x} ${pontaRamo(Lramo).y}`}
                stroke={corRamo}
                strokeWidth={ramoVivo ? 3.2 : 4.4}
                strokeLinecap="round"
                strokeDasharray={ramoVivo ? "7 6" : morto.dash}
                opacity={ramoVivo ? 1 : 0.85}
              />
              {!ramoVivo && (
                <circle
                  cx={pontaRamo(Lramo).x}
                  cy={pontaRamo(Lramo).y}
                  r={3.4}
                  fill={morto.cor}
                  opacity={0.85}
                />
              )}
              {vermelhoPonta > 0.01 && (
                <circle
                  cx={pontaRamo(Lramo).x}
                  cy={pontaRamo(Lramo).y}
                  r={4.6}
                  fill={p.corVermelho}
                  opacity={vermelhoPonta}
                />
              )}
            </>
          )}

          {opVao > 0.01 && (
            <g opacity={Math.min(1, opVao * 1.6)} stroke={p.corPapel} strokeLinecap="round">
              <path d={`M ${p.vaoX1} ${p.vaoY - 11} V ${p.vaoY + 11}`} strokeWidth={2.6} />
              <path d={`M ${p.vaoX2} ${p.vaoY - 11} V ${p.vaoY + 11}`} strokeWidth={2.6} />
              <path d={`M ${p.vaoX1} ${p.vaoY} H ${pontaE}`} strokeWidth={2.2} />
              <path d={`M ${p.vaoX2} ${p.vaoY} H ${pontaD}`} strokeWidth={2.2} />
              <path
                d={`M ${pontaE - 9} ${p.vaoY - 6} L ${pontaE} ${p.vaoY} L ${pontaE - 9} ${p.vaoY + 6}`}
                strokeWidth={2.4}
                fill="none"
              />
              <path
                d={`M ${pontaD + 9} ${p.vaoY - 6} L ${pontaD} ${p.vaoY} L ${pontaD + 9} ${p.vaoY + 6}`}
                strokeWidth={2.4}
                fill="none"
              />
            </g>
          )}

          {imp.flash > 0.01 && (
            <circle
              cx={meio}
              cy={p.vaoY}
              r={78}
              fill="url(#bds-flash)"
              opacity={imp.flash}
              style={{ mixBlendMode: "screen" }}
            />
          )}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

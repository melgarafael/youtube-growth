import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { Avatar, GEO, MORTO, NoIa, gradeAvatares, leque, nasce } from "./avatarHumanoXIa";
import { ScrimBox } from "./scrimBox";

export const seteCentosECeoSchema = z.object({
  durF: z.number().default(370),

  impactFrame: z.number().default(82),
  transparent: z.boolean().default(true),
  zonaX: z.number().default(1540),
  zonaY: z.number().default(255),
  zonaW: z.number().default(260),
  zonaH: z.number().default(385),
  scrimOp: z.number().default(0.92),
  fadeBorda: z.number().default(22),
  fEntra: z.number().default(5),

  fadeOutF: z.number().default(6),

  fGradeCheia: z.number().default(12),

  fVarredura: z.number().default(33),
  varreduraPasso: z.number().default(2.1),

  fNo: z.number().default(64),

  fTeia: z.number().default(157),
  teiaPasso: z.number().default(0.36),

  fCeo: z.number().default(193),

  fDesce: z.number().default(205),

  fCresce: z.number().default(240),

  fPico2: z.number().default(265),

  fPisca: z.number().default(306),
  piscaPasso: z.number().default(0.2),

  fPico3: z.number().default(360),
  gridX0: z.number().default(33),
  gridY0: z.number().default(124),

  passoX: z.number().default(32),
  passoY: z.number().default(25),
  celTam: z.number().default(GEO.grade.tam),
  cols: z.number().default(7),
  rows: z.number().default(10),
  noX: z.number().default(129),
  noY: z.number().default(236),
  noR: z.number().default(GEO.no.r),
  ceoY: z.number().default(50),
  ceoTam: z.number().default(52),
  ceoSw: z.number().default(4.6),

  dockDy: z.number().default(12),

  fioTopo: z.number().default(78),
  fioBase: z.number().default(218),
  shake: z.number().default(4),
  corOuro: z.string().default(KIN.gold),
  corCiano: z.string().default(KIN.cyan),
  corVermelho: z.string().default(KIN.red),
  corMorto: z.string().default(MORTO),
});

export type SeteCentosECeoProps = z.infer<typeof seteCentosECeoSchema>;
export const seteCentosECeoDefaults: SeteCentosECeoProps = seteCentosECeoSchema.parse({});

const Faisca: React.FC<{ x: number; y: number; f: number; cor: string; n?: number; r?: number }> = ({
  x, y, f, cor, n = 9, r = 32,
}) => {
  if (f < 0 || f > 16) return null;
  const t = f / 16;
  const op = interpolate(t, [0, 0.15, 1], [0, 1, 0], clamp);
  if (op <= 0.01) return null;
  return (
    <g opacity={op}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + 0.4;
        const d = interpolate(t, [0, 1], [0, r * (0.66 + (i % 3) * 0.17)], { ...clamp, easing: OUT });
        return (
          <circle
            key={i}
            cx={x + Math.cos(a) * d}
            cy={y + Math.sin(a) * d}
            r={interpolate(t, [0, 1], [2.6, 0.8], clamp)}
            fill={cor}
          />
        );
      })}
    </g>
  );
};

export const MotionSeteCentosECeo: React.FC<SeteCentosECeoProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp1 = useImpact(frame, fps, p.impactFrame, { shake: p.shake * 0.6, pulse: 0.18, flashDur: 8 });
  const imp2 = useImpact(frame, fps, p.fPico2, { shake: p.shake, pulse: 0.14, flashDur: 9 });
  const imp3 = useImpact(frame, fps, p.fPico3, { shake: p.shake * 0.8, pulse: 0.1, flashDur: 8 });

  const fMorre = p.durF - 2;
  const fSai = fMorre - p.fadeOutF;
  const fade = interpolate(frame, [0, p.fEntra, fSai, fMorre], [0, 1, 1, 0], clamp);
  if (fade <= 0.004) return <AbsoluteFill />;

  const shakeX = imp1.shakeX + imp2.shakeX + imp3.shakeX;
  const shakeY = imp1.shakeY + imp2.shakeY + imp3.shakeY;
  const respiro = frame / 50;

  const celulas = gradeAvatares(p.cols, p.rows, p.gridX0, p.gridY0, p.passoX, p.passoY);
  const morteDaLinha = (row: number) => p.fVarredura + row * p.varreduraPasso;
  const pulsoGrade = interpolate(frame, [p.fGradeCheia - 2, p.fGradeCheia, p.fGradeCheia + 9], [0, 0.035, 0], clamp);

  const varreduraFim = morteDaLinha(p.rows - 1) + 5;
  const varreduraY = interpolate(
    frame, [p.fVarredura, varreduraFim], [p.gridY0 - 16, p.gridY0 + (p.rows - 1) * p.passoY + 16], clamp,
  );
  const varreduraOp = interpolate(
    frame, [p.fVarredura - 2, p.fVarredura + 3, varreduraFim - 4, varreduraFim + 3], [0, 0.9, 0.9, 0], clamp,
  );

  const noT = nasce(frame, p.fNo, 9);
  const bracoT = interpolate(frame, [p.fNo + 2, p.fNo + 12], [0, 1], { ...clamp, easing: SNAP });
  const rMult = interpolate(
    frame,
    [0, p.fTeia + 23, p.fCresce - 8, p.fCresce, p.fPico2 - 10, p.fPico2],
    [1, 1, 1.03, 1.25, 1.25, 0.5],
    clamp,
  );
  const noR = p.noR * rMult;
  const noYAgora = interpolate(frame, [p.fPico2 - 22, p.fPico2], [p.noY, p.ceoY + p.dockDy], { ...clamp, easing: SUCK });

  const pontas = leque(GEO.no.bracos, p.noX, noYAgora, noR * (1 + GEO.no.bracoLen * bracoT), Math.PI * 2, -Math.PI / 2);
  const teiaOp = interpolate(frame, [p.fPico2 - 4, p.fPico2], [1, 0], clamp);
  const ordem = celulas
    .map((c) => ({ c, d: Math.hypot(c.x - p.noX, c.y - p.noY) }))
    .sort((a, b) => a.d - b.d)
    .map(({ c }, ord) => {
      const ang = Math.atan2(c.y - p.noY, c.x - p.noX);
      let melhor = 0;
      let dif = Infinity;
      pontas.forEach((pt, i) => {
        const delta = Math.abs(((ang - pt.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
        if (delta < dif) { dif = delta; melhor = i; }
      });
      return { c, ord, braco: melhor };
    });

  const piscaCinza = interpolate(frame, [p.impactFrame - 1, p.impactFrame, p.impactFrame + 9], [0, 0.3, 0], clamp);

  const ceoT = nasce(frame, p.fCeo, 10);
  const ceoMorte = interpolate(frame, [p.fPico2 - 4, p.fPico2], [0, 1], clamp);
  const fioT = interpolate(frame, [p.fCeo, p.fCeo + 8], [0, 1], { ...clamp, easing: SUCK });
  const fioMeio = (p.fioTopo + p.fioBase) / 2;
  const recuo = interpolate(frame, [p.fPico3, p.fPico3 + 6], [0, 34], { ...clamp, easing: SNAP });
  const rompido = frame >= p.fPico3;
  const fioFim = p.fioTopo + (p.fioBase - p.fioTopo) * fioT;
  const pulsoDesce = interpolate(frame, [p.fDesce, p.fDesce + 11], [0, 1], { ...clamp, easing: SUCK });
  const pulsoSobe = interpolate(frame, [p.fCresce, p.fCresce + 12], [1, 0], { ...clamp, easing: SUCK });
  const pulsoU = frame < p.fCresce ? pulsoDesce : pulsoSobe;
  const pulsoVis = frame >= p.fDesce && frame < p.fCresce + 12 && !rompido;

  const flashOp = Math.max(imp1.flash, imp2.flash, imp3.flash);
  const noPico1 = frame < p.fPico2 - 6;
  const flashY = frame >= p.fPico3 ? fioMeio : noPico1 ? p.noY : p.ceoY;

  return (
    <AbsoluteFill>
      <ScrimBox
        x={p.zonaX} y={p.zonaY} w={p.zonaW} h={p.zonaH}
        fadeL={p.fadeBorda} fadeR={p.fadeBorda} fadeT={p.fadeBorda} fadeB={p.fadeBorda}
        op={p.scrimOp * fade}
      />
      <svg
        width={p.zonaW} height={p.zonaH} viewBox={`0 0 ${p.zonaW} ${p.zonaH}`}
        style={{ position: "absolute", left: p.zonaX, top: p.zonaY }}
      >
        <defs>
          <radialGradient id="scc-flash-ia">
            <stop offset="0%" stopColor={KIN.paper} stopOpacity={0.9} />
            <stop offset="45%" stopColor={p.corCiano} stopOpacity={0.4} />
            <stop offset="100%" stopColor={p.corCiano} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="scc-flash-humano">
            <stop offset="0%" stopColor={KIN.paper} stopOpacity={0.9} />
            <stop offset="45%" stopColor={p.corOuro} stopOpacity={0.4} />
            <stop offset="100%" stopColor={p.corOuro} stopOpacity={0} />
          </radialGradient>
        </defs>
        <g opacity={fade} transform={`translate(${shakeX.toFixed(2)} ${shakeY.toFixed(2)})`}>
          <g
            transform={`translate(${p.noX} ${p.noY}) scale(${1 + pulsoGrade}) translate(${-p.noX} ${-p.noY})`}
          >
            {celulas.map((c) => {
              const nasceu = nasce(frame, c.row * 0.8 + c.col * 0.4, 5);
              if (nasceu <= 0.004) return null;
              const kd = interpolate(frame, [morteDaLinha(c.row), morteDaLinha(c.row) + 5], [0, 1], clamp);
              return (
                <g key={c.i}>
                  {kd < 0.996 && (
                    <Avatar x={c.x} y={c.y} tam={p.celTam} estado="acesa" dono="humano" t={nasceu} op={1 - kd} respiro={respiro} />
                  )}
                  {kd > 0.004 && (
                    <Avatar x={c.x} y={c.y} tam={p.celTam} estado="morto" dono="humano" t={1} op={kd} />
                  )}
                </g>
              );
            })}

            {celulas.map((c) => {
              const piscaRubro = interpolate(
                frame - (p.fPisca + c.i * p.piscaPasso), [0, 2, 7], [0, 0.55, 0], clamp,
              );
              const op = Math.max(piscaCinza, piscaRubro);
              if (op <= 0.01) return null;
              return (
                <rect
                  key={`w${c.i}`}
                  x={c.x - p.celTam / 2} y={c.y - p.celTam / 2 - 1}
                  width={p.celTam} height={p.celTam + 2} rx={3}
                  fill={piscaRubro > piscaCinza ? p.corVermelho : p.corMorto}
                  opacity={op}
                />
              );
            })}
          </g>

          {varreduraOp > 0.01 && (
            <g opacity={varreduraOp}>
              <rect
                x={p.gridX0 - p.celTam / 2 - 4} y={varreduraY - 5}
                width={(p.cols - 1) * p.passoX + p.celTam + 8} height={10}
                fill={p.corVermelho} opacity={0.18}
              />
              <path
                d={`M ${p.gridX0 - p.celTam / 2 - 4} ${varreduraY.toFixed(2)} H ${(p.gridX0 + (p.cols - 1) * p.passoX + p.celTam / 2 + 4).toFixed(2)}`}
                stroke={p.corVermelho} strokeWidth={2.2} strokeLinecap="round" fill="none"
              />
            </g>
          )}

          {teiaOp > 0.01 && (
            <g opacity={teiaOp}>
              {ordem.map(({ c, ord, braco }) => {
                const t = interpolate(frame - (p.fTeia + ord * p.teiaPasso), [0, 8], [0, 1], { ...clamp, easing: SUCK });
                if (t <= 0.01) return null;
                const b = pontas[braco];
                const ex = b.x + (c.x - b.x) * t;
                const ey = b.y + (c.y - b.y) * t;
                return (
                  <g key={`t${c.i}`}>
                    <path
                      d={`M ${b.x.toFixed(2)} ${b.y.toFixed(2)} L ${ex.toFixed(2)} ${ey.toFixed(2)}`}
                      stroke={p.corCiano} strokeWidth={1.1} strokeLinecap="round" fill="none" opacity={0.72}
                    />
                    {t > 0.95 && <circle cx={c.x} cy={c.y} r={2} fill={p.corCiano} />}
                  </g>
                );
              })}
            </g>
          )}

          {fioT > 0.01 && (
            <g stroke={p.corOuro} strokeWidth={2.2} strokeLinecap="round" fill="none">
              {rompido ? (
                <>
                  <path d={`M ${p.noX} ${p.fioTopo} L ${p.noX} ${(fioMeio - recuo).toFixed(2)}`} />
                  <path d={`M ${p.noX} ${(fioMeio + recuo).toFixed(2)} L ${p.noX} ${p.fioBase}`} opacity={0.8} />
                  <path d={`M ${p.noX - 5} ${(fioMeio - recuo).toFixed(2)} h 10`} strokeWidth={2.6} />
                  <path d={`M ${p.noX - 5} ${(fioMeio + recuo).toFixed(2)} h 10`} strokeWidth={2.6} opacity={0.8} />
                </>
              ) : (
                <path d={`M ${p.noX} ${p.fioTopo} L ${p.noX} ${fioFim.toFixed(2)}`} />
              )}
            </g>
          )}
          {pulsoVis && (
            <circle
              cx={p.noX}
              cy={p.fioTopo + (p.fioBase - p.fioTopo) * pulsoU}
              r={3.4} fill={p.corOuro}
            />
          )}

          {noT > 0.004 && (
            <NoIa
              x={p.noX} y={noYAgora} r={noR} estado="acesa" t={noT}
              bracoT={bracoT} pulso={Math.max(imp1.pulse, imp2.pulse, imp3.pulse)}
              respiro={respiro} arco={Math.PI * 2} off={-Math.PI / 2}
            />
          )}

          {ceoT > 0.004 && (
            <>
              {ceoMorte < 0.996 && (
                <Avatar
                  x={p.noX} y={p.ceoY} tam={p.ceoTam} estado="acesa" dono="humano"
                  t={ceoT} op={1 - ceoMorte} respiro={respiro} sw={p.ceoSw}
                />
              )}
              {ceoMorte > 0.004 && (
                <Avatar x={p.noX} y={p.ceoY} tam={p.ceoTam} estado="morto" dono="humano" t={1} op={ceoMorte} sw={p.ceoSw} />
              )}
            </>
          )}

          {flashOp > 0.01 && (
            <circle cx={p.noX} cy={flashY} r={62} fill={noPico1 ? "url(#scc-flash-ia)" : "url(#scc-flash-humano)"} opacity={flashOp} style={{ mixBlendMode: "screen" }} />
          )}
          <Faisca x={p.noX} y={p.noY} f={frame - p.impactFrame} cor={p.corCiano} n={8} r={30} />
          <Faisca x={p.noX} y={p.ceoY} f={frame - p.fPico2} cor={p.corOuro} n={10} r={26} />
          <Faisca x={p.noX} y={fioMeio - 30} f={frame - p.fPico3} cor={p.corOuro} n={6} r={26} />
          <Faisca x={p.noX} y={fioMeio + 30} f={frame - p.fPico3 - 2} cor={p.corOuro} n={6} r={26} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Glifo } from "./glifosV2";
import {
  BAIA_VEREDITO,
  Chassi,
  FAIXA,
  Feixe,
  KitDefs,
  PLACA_BANDA,
  PlacaSO,
  POSE_BANDA,
  ROTULO,
  VARREDURA,
  baiaCentro,
  baiaRect,
  rotuloAncora,
  swDaPose,
  transf,
} from "./chassiDoSistema";

export const varreOSistemaSchema = z.object({
  durF: z.number().int().default(334),

  transparent: z.boolean().default(true),

  placaX: z.number().default(PLACA_BANDA.x),
  placaY: z.number().default(PLACA_BANDA.y),
  placaW: z.number().default(PLACA_BANDA.w),
  placaH: z.number().default(PLACA_BANDA.h),
  placaR: z.number().default(18),

  aberturaF: z.number().int().default(11),

  poseX: z.number().default(POSE_BANDA.x),
  poseY: z.number().default(POSE_BANDA.y),
  poseEscala: z.number().default(POSE_BANDA.escala),

  fSistema: z.number().int().default(34),
  fEntraCabeca: z.number().int().default(36),
  fCanal: z.number().int().default(62),
  fCrm: z.number().int().default(91),
  fVps: z.number().int().default(121),
  fVps2: z.number().int().default(167),
  fAgentes: z.number().int().default(209),
  fConflitos: z.number().int().default(279),
  fTrouxe: z.number().int().default(302),
  fInterpretacao: z.number().int().default(310),

  viagemF: z.number().int().default(12),

  acendeF: z.number().int().default(7),

  impactFrame: z.number().int().default(286),
  shake: z.number().default(2.2),
  pulse: z.number().default(0.09),
  flashDurF: z.number().int().default(8),
  flashOp: z.number().default(0.8),
  flashR: z.number().default(160),
  ricochetN: z.number().int().default(10),
  ricochetSpread: z.number().default(26),

  trilhoY: z.number().default(347.5),
  trilhoSw: z.number().default(1.9),
  registroR: z.number().default(3),

  rotulo0: z.string().default(""),
  rotulo1: z.string().default(""),
  rotuloCorpo: z.number().default(ROTULO.corpo),

  rotuloOpFim: z.number().default(0.45),

  fadeEntradaF: z.number().int().default(4),

  opEntrada: z.number().default(0.32),
  fadeSaidaF: z.number().int().default(8),

  corCorpo: z.string().default(KIN.gold),
  corLeitura: z.string().default(KIN.cyan),

  sw: z.number().default(swDaPose(POSE_BANDA)),
});

export const varreOSistemaDefaults = varreOSistemaSchema.parse({});

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ip = (f: number, a: number[], b: number[], easing?: (n: number) => number) =>
  interpolate(f, a, b, easing ? { ...clamp, easing } : clamp);

const VOO = Easing.bezier(0.62, 0, 0.18, 1);

const CX = [0, 1, 2, 3, 4].map((i) => baiaCentro(i).x);

const PARADA = [0, 1, 2, 3, 4].map((i) => baiaRect(i).x - 5);

export const MotionVarreOSistema: React.FC<z.infer<typeof varreOSistemaSchema>> = ({
  durF, transparent,
  placaX, placaY, placaW, placaH, placaR, aberturaF,
  poseX, poseY, poseEscala,
  fSistema, fEntraCabeca, fCanal, fCrm, fVps, fVps2, fAgentes, fConflitos, fTrouxe,
  fInterpretacao, viagemF, acendeF,
  impactFrame, shake, pulse, flashDurF, flashOp, flashR, ricochetN, ricochetSpread,
  trilhoY, trilhoSw, registroR,
  rotulo0, rotulo1, rotuloCorpo, rotuloOpFim,
  fadeEntradaF, opEntrada, fadeSaidaF, corCorpo, corLeitura, sw,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pose = { x: poseX, y: poseY, escala: poseEscala };

  const tx = (x: number) => x * poseEscala + poseX;
  const ty = (y: number) => y * poseEscala + poseY;

  const fadeIn = fadeEntradaF > 0 ? ip(frame, [0, fadeEntradaF], [opEntrada, 1]) : 1;
  const fadeOut = fadeSaidaF > 0 ? ip(frame, [durF - fadeSaidaF, durF - 1], [1, 0]) : 1;
  const fade = Math.min(fadeIn, fadeOut);
  const abertura = aberturaF > 0 ? c01(ip(frame, [0, aberturaF], [0, 1], SUCK)) : 1;

  const imp = useImpact(frame, fps, impactFrame, { shake, pulse, flashDur: flashDurF });

  const barramento = c01(ip(frame, [2, fSistema], [0, 1], OUT));

  const BEATS = [fCanal, fVps, fAgentes, fConflitos];
  const quando: number[] = [fEntraCabeca];
  const onde: number[] = [VARREDURA.x0];
  BEATS.forEach((b, k) => {
    if (k > 0) {
      quando.push(b - viagemF);
      onde.push(PARADA[k - 1] as number);
    }
    quando.push(b);
    onde.push(PARADA[k] as number);
  });

  quando.push(fTrouxe, fInterpretacao);
  onde.push(PARADA[3] as number, PARADA[BAIA_VEREDITO] as number);
  const bob = (f: number) => Math.sin(f * 0.21) * 0.9;
  const cabecaX = (f: number) => ip(f, quando, onde, VOO) + bob(f);
  const hx = cabecaX(frame);
  const hxAnt = cabecaX(frame - 1);

  const acesa = (b: number) => c01(ip(frame, [b - acendeF, b], [0, 1], SUCK));
  const a0 = acesa(fCanal);
  const a1 = acesa(fVps);
  const a2 = acesa(fAgentes);
  const a3 = acesa(fConflitos);

  const v4 = c01(ip(frame, [fInterpretacao - 6, fInterpretacao + 6], [0, 1], SNAP));

  const eco1 = ip(frame, [fVps2 - 4, fVps2, fVps2 + 12], [0, 1, 0]);

  const b2 = baiaRect(2);
  const glifoOp = [0, 1, 2].map((k) => c01(ip(frame, [fAgentes - 4 + k * 4, fAgentes + 6 + k * 4], [0, 1])));

  const b3 = baiaRect(3);
  const cx3 = b3.x + b3.w / 2;
  const cy3 = b3.y + b3.h / 2;
  const dx3 = b3.w / 2 - 4;
  const dy3 = b3.h / 2 - 4;
  const g = 3.4;
  const gl = Math.hypot(0.7 * dx3, dy3);
  const gx = ((0.7 * dx3) / gl) * g;
  const gy = (dy3 / gl) * g;
  const dArcoA =
    `M ${cx3 - dx3} ${cy3 + dy3} C ${cx3 - 0.4 * dx3} ${cy3 + dy3} ` +
    `${cx3 + 0.4 * dx3} ${cy3 - dy3} ${cx3 + dx3} ${cy3 - dy3}`;
  const dArcoB1 =
    `M ${cx3 - dx3} ${cy3 - dy3} C ${cx3 - 0.7 * dx3} ${cy3 - dy3} ` +
    `${cx3 - 0.35 * dx3} ${cy3 - 0.5 * dy3} ${cx3 - gx} ${cy3 - gy}`;
  const dArcoB2 =
    `M ${cx3 + gx} ${cy3 + gy} C ${cx3 + 0.35 * dx3} ${cy3 + 0.5 * dy3} ` +
    `${cx3 + 0.7 * dx3} ${cy3 + dy3} ${cx3 + dx3} ${cy3 + dy3}`;
  const arcoA = c01(ip(frame, [fConflitos - 5, impactFrame - 3], [0, 1], OUT));
  const arcoB = c01(ip(frame, [fConflitos - 2, impactFrame], [0, 1], OUT));

  const alvo = baiaCentro(BAIA_VEREDITO);
  const trilhoEsq = ip(frame, [fTrouxe, fInterpretacao + 6], [VARREDURA.x0, alvo.x], SUCK);
  const trilhoDir = Math.max(trilhoEsq, Math.min(hx, alvo.x));
  const registro = (k: number) => {
    const nasce = BEATS[k] as number;
    const parte = fTrouxe + k * 2;
    const chega = fInterpretacao + k * 2;
    const op = c01(ip(frame, [nasce - 2, nasce + 4], [0, 1])) * c01(ip(frame, [chega - 2, chega], [1, 0]));
    const pos = (f: number) => {
      const t = c01(ip(f, [parte, chega], [0, 1], SUCK));
      const x0 = CX[k] as number;
      const sobe = c01((t - 0.55) / 0.45);
      return { x: x0 + (alvo.x - x0) * t, y: trilhoY + (alvo.y - trilhoY) * sobe, t };
    };
    const p = pos(frame);
    const ant = pos(frame - 1);
    return { op, ...p, xAnt: ant.x, yAnt: ant.y, esc: 1 - 0.62 * p.t };
  };

  const rotOp = ip(frame, [fTrouxe, fTrouxe + 10], [1, rotuloOpFim]);
  const rot0 = { p: rotuloAncora(0, false), op: c01(ip(frame, [fCrm - 6, fCrm], [0, 1])) * rotOp };
  const rot1 = { p: rotuloAncora(1, false), op: c01(ip(frame, [fVps - 3, fVps + 4], [0, 1])) * rotOp };

  const pcx = placaX + placaW / 2;
  const pcy = placaY + placaH / 2;

  return (
    <AbsoluteFill style={transparent ? undefined : { backgroundColor: KIN.bg }}>
      <AbsoluteFill style={{ transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)` }}>
        <PlacaSO x={placaX} y={placaY} w={placaW} h={placaH} raio={placaR} op={fade} abertura={abertura} />

        <div
          style={{
            position: "absolute",
            left: placaX,
            top: placaY,
            width: placaW,
            height: placaH,
            borderRadius: placaR,
            overflow: "hidden",
            pointerEvents: "none",
            opacity: fade,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: tx(cx3) - placaX,
              top: ty(cy3) - placaY,
              width: 0,
              height: 0,
            }}
          >
            <Ricochet
              frame={frame}
              fps={fps}
              impactFrame={impactFrame}
              colors={[corLeitura, corCorpo]}
              count={ricochetN}
              spread={ricochetSpread}
            />
          </div>
        </div>

        <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
          <KitDefs />
          <defs>
            <radialGradient id="b708-flash">
              <stop offset="0%" stopColor={corLeitura} stopOpacity={0.95} />
              <stop offset="55%" stopColor={corCorpo} stopOpacity={0.26} />
              <stop offset="100%" stopColor={corCorpo} stopOpacity={0} />
            </radialGradient>
            <clipPath id="b708-placa">
              <rect x={placaX} y={placaY} width={placaW * abertura} height={placaH} rx={placaR} />
            </clipPath>
          </defs>

          <g clipPath="url(#b708-placa)" opacity={fade}>
            <g transform={`translate(${pcx} ${pcy}) scale(${1 + imp.pulse * 0.32}) translate(${-pcx} ${-pcy})`}>
              <g transform={transf(pose)}>
                <Chassi
                  corpo={0}
                  sw={sw}
                  cor={corCorpo}
                  barramento={barramento}
                  baias={[a0, a1, a2, a3, v4]}
                  pecas={[1, 1, 0, 0, 1]}
                  aceso={1}
                />

                {trilhoDir - trilhoEsq > 0.5 ? (
                  <>
                    <line
                      x1={trilhoEsq} y1={trilhoY} x2={trilhoDir} y2={trilhoY}
                      stroke={corLeitura} strokeOpacity={0.18} strokeWidth={trilhoSw * 4.5} strokeLinecap="round"
                    />
                    <line
                      x1={trilhoEsq} y1={trilhoY} x2={trilhoDir} y2={trilhoY}
                      stroke={corLeitura} strokeOpacity={0.4} strokeWidth={trilhoSw * 2.1} strokeLinecap="round"
                    />
                    <line
                      x1={trilhoEsq} y1={trilhoY} x2={trilhoDir} y2={trilhoY}
                      stroke={corLeitura} strokeOpacity={0.98} strokeWidth={trilhoSw} strokeLinecap="round"
                    />
                  </>
                ) : null}

                {[0, 1, 2, 3].map((k) => {
                  const r = registro(k);
                  if (r.op <= 0.01) return null;
                  const mv = Math.hypot(r.x - r.xAnt, r.y - r.yAnt);
                  return (
                    <g key={k} opacity={r.op}>
                      {mv > 0.6 ? (
                        <line
                          x1={r.xAnt} y1={r.yAnt} x2={r.x} y2={r.y}
                          stroke={corLeitura} strokeOpacity={0.5} strokeWidth={registroR * 1.15} strokeLinecap="round"
                        />
                      ) : null}
                      <circle cx={r.x} cy={r.y} r={registroR * 2.6 * r.esc} fill={corLeitura} fillOpacity={0.16} />
                      <circle cx={r.x} cy={r.y} r={registroR * r.esc} fill={corLeitura} fillOpacity={0.95} filter="url(#kel-glow)" />
                    </g>
                  );
                })}

                {[0, 1, 2].map((k) =>
                  (glifoOp[k] as number) <= 0.01 ? null : (
                    <Glifo
                      key={k}
                      nome="agente"
                      cor={corLeitura}
                      tam={12.6}
                      x={b2.x + 11.4 + k * 12.6}
                      y={b2.y + b2.h / 2}
                      peso={3.1}
                      opacidade={(glifoOp[k] as number) * 0.95}
                      filtro="url(#kel-glow)"
                    />
                  ),
                )}

                {arcoA > 0.01 ? (
                  <path
                    d={dArcoA} fill="none" stroke={corLeitura} strokeOpacity={0.94} strokeWidth={sw * 0.74}
                    strokeLinecap="round" pathLength={1000}
                    strokeDasharray={arcoA < 0.999 ? 1000 : undefined}
                    strokeDashoffset={arcoA < 0.999 ? 1000 * (1 - arcoA) : undefined}
                    filter="url(#kel-glow)"
                  />
                ) : null}
                {arcoB > 0.01
                  ? [dArcoB1, dArcoB2].map((d, k) => (
                      <path
                        key={k} d={d} fill="none" stroke={corLeitura} strokeOpacity={0.94} strokeWidth={sw * 0.74}
                        strokeLinecap="round" pathLength={1000}
                        strokeDasharray={arcoB < 0.999 ? 1000 : undefined}
                        strokeDashoffset={arcoB < 0.999 ? 1000 * (1 - arcoB) : undefined}
                        filter="url(#kel-glow)"
                      />
                    ))
                  : null}

                {v4 > 0.02 ? (
                  <circle
                    cx={alvo.x} cy={alvo.y} r={26 + 10 * (1 - v4)}
                    fill="none" stroke={corCorpo} strokeOpacity={0.4 * v4} strokeWidth={sw * 0.8}
                    filter="url(#kel-glow)"
                  />
                ) : null}

                {eco1 > 0.01 ? (
                  <circle
                    cx={CX[1] as number} cy={baiaCentro(1).y} r={20 + 8 * eco1}
                    fill="none" stroke={corCorpo} strokeOpacity={0.5 * eco1} strokeWidth={sw * 0.7}
                    filter="url(#kel-glow)"
                  />
                ) : null}

                <Feixe
                  x={hx}
                  de={hxAnt}
                  y0={FAIXA.y0 + 6}
                  y1={FAIXA.y1}
                  cor={corLeitura}
                  sw={sw * 0.85}
                  op={
                    c01(ip(frame, [fEntraCabeca - 4, fEntraCabeca + 2], [0, 1])) *
                    ip(frame, [fInterpretacao + 8, fInterpretacao + 22], [1, 0.4])
                  }
                />
              </g>

              {rotulo0 && rot0.op > 0.01 ? (
                <text
                  x={tx(rot0.p.x)} y={ty(rot0.p.y) + rotuloCorpo} textAnchor="middle"
                  fill={KIN.paper} fillOpacity={0.92 * rot0.op}
                  style={{ font: `800 ${rotuloCorpo}px Inter, system-ui, sans-serif`, letterSpacing: 1 }}
                >
                  {rotulo0}
                </text>
              ) : null}
              {rotulo1 && rot1.op > 0.01 ? (
                <text
                  x={tx(rot1.p.x)} y={ty(rot1.p.y) + rotuloCorpo} textAnchor="middle"
                  fill={KIN.paper} fillOpacity={0.92 * rot1.op}
                  style={{ font: `800 ${rotuloCorpo}px Inter, system-ui, sans-serif`, letterSpacing: 1 }}
                >
                  {rotulo1}
                </text>
              ) : null}
            </g>

            {imp.flash > 0.004 ? (
              <ellipse
                cx={tx(cx3)} cy={ty(cy3)} rx={flashR} ry={flashR * 0.52}
                fill="url(#b708-flash)" opacity={imp.flash * flashOp}
              />
            ) : null}
          </g>
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

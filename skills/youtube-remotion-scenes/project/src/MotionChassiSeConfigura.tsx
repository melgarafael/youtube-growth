import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { CHASSI, ChassiSO, KitDefs, POSE_CHASSI_B0_13, Pulso, transf } from "./kitEnxameLoja";

export const chassiSeConfiguraSchema = z.object({
  durF: z.number().int().default(57),

  transparent: z.boolean().default(true),

  zonaX: z.number().default(1520),
  zonaY: z.number().default(230),
  zonaW: z.number().default(168),
  zonaH: z.number().default(382),

  cardX: z.number().default(0),
  cardY: z.number().default(66),
  cardW: z.number().default(168),
  cardH: z.number().default(250),
  cardR: z.number().default(14),

  scrimOp: z.number().default(0.86),
  bordaOp: z.number().default(0.22),
  bordaSw: z.number().default(1.5),

  poseX: z.number().default(POSE_CHASSI_B0_13.x),
  poseY: z.number().default(POSE_CHASSI_B0_13.y),
  poseEscala: z.number().default(POSE_CHASSI_B0_13.escala),

  fFecha: z.number().int().default(0),
  fechaF: z.number().int().default(6),
  fechaIni: z.number().default(0.9),

  entraF: z.number().int().default(6),
  escalaEntrada: z.number().default(0.9),

  fVinco: z.number().int().default(2),
  vincoF: z.number().int().default(7),

  fBarramento: z.number().int().default(3),
  barramentoF: z.number().int().default(11),
  trilhoIni: z.number().default(1),

  beats: z.array(z.number()).default([12, 25, 34, 43, 47]),

  travaF: z.number().int().default(5),

  estaloF: z.number().int().default(6),
  estaloR: z.number().default(22),
  estaloDotR: z.number().default(6.5),

  fPulso: z.number().int().default(8),
  pulsoR: z.number().default(9),

  impactFrame: z.number().int().default(47),
  shake: z.number().default(4),
  pulse: z.number().default(0.07),
  flashDurF: z.number().int().default(8),
  flashOp: z.number().default(0.9),
  flashR: z.number().default(118),

  acendeF: z.number().int().default(3),
  acesoBase: z.number().default(0.74),
  acesoPico: z.number().default(0.72),
  bloomR: z.number().default(96),
  bloomOp: z.number().default(0.5),
  ricochetN: z.number().int().default(10),
  ricochetSpread: z.number().default(14),
  ricochetEsc: z.number().default(0.6),

  fadeEntradaF: z.number().int().default(3),

  opEntrada: z.number().default(0.55),

  fadeSaidaF: z.number().int().default(7),

  corCorpo: z.string().default(KIN.cyan),
  corTrava: z.string().default(KIN.gold),
  corFaisca: z.string().default(KIN.paper),
  sw: z.number().default(4.2),
});

export const chassiSeConfiguraDefaults = chassiSeConfiguraSchema.parse({});

const ip = (f: number, a: number[], b: number[], easing?: (n: number) => number) =>
  interpolate(f, a, b, easing ? { ...clamp, easing } : clamp);

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const ESPINHA_Y = CHASSI.barramentoY;
const BAIA_CX = CHASSI.baiasX.map((bx) => bx + CHASSI.baia.w / 2);
const PE_X = CHASSI.inner.x;
const BAIA_CY = CHASSI.baia.y + CHASSI.baia.h / 2;

export const MotionChassiSeConfigura: React.FC<
  z.infer<typeof chassiSeConfiguraSchema>
> = ({
  durF, transparent, zonaX, zonaY, zonaW, zonaH,
  cardX, cardY, cardW, cardH, cardR, scrimOp, bordaOp, bordaSw,
  poseX, poseY, poseEscala,
  fFecha, fechaF, fechaIni, entraF, escalaEntrada, fVinco, vincoF,
  fBarramento, barramentoF, trilhoIni,
  beats, travaF, estaloF, estaloR, estaloDotR, fPulso, pulsoR,
  impactFrame, shake, pulse, flashDurF, flashOp, flashR,
  acendeF, acesoBase, acesoPico, bloomR, bloomOp, ricochetN, ricochetSpread, ricochetEsc,
  fadeEntradaF, opEntrada, fadeSaidaF, corCorpo, corTrava, corFaisca, sw,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = fadeEntradaF > 0 ? ip(frame, [0, fadeEntradaF], [opEntrada, 1]) : 1;
  const fadeOut = fadeSaidaF > 0 ? ip(frame, [durF - fadeSaidaF, durF - 1], [1, 0]) : 1;
  const fade = Math.min(fadeIn, fadeOut);

  const imp = useImpact(frame, fps, impactFrame, { shake, pulse, flashDur: flashDurF });

  const fecha = c01(ip(frame, [fFecha, fFecha + fechaF], [fechaIni, 1], SUCK));
  const escEntrada = ip(frame, [0, entraF], [escalaEntrada, 1], SNAP);
  const vinco = c01(ip(frame, [fVinco, fVinco + vincoF], [0, 1]));
  const barramento = c01(ip(frame, [fBarramento, fBarramento + barramentoF], [0, 1]));

  const baias = beats.map((b) => c01(ip(frame, [b - travaF, b], [0, 1], SNAP)));

  const trilhaF = [fPulso, ...beats];
  const trilhaX = [PE_X, ...BAIA_CX];
  const pulsoX = (f: number) => ip(f, trilhaF, trilhaX);
  const pulsoVivo = frame >= fPulso && frame <= (beats[beats.length - 1] ?? 0) + 3;
  const px = pulsoX(frame);
  const pxAnt = pulsoX(frame - 1);

  const acende = c01(ip(frame, [impactFrame - acendeF, impactFrame], [0, 1], SUCK));
  const decai = ip(frame, [impactFrame, impactFrame + 9], [1, 0.42]);
  const aceso = acesoBase + acende * acesoPico * decai;
  const flash = imp.flash * fade;
  const bloom = acende * decai * bloomOp * fade;

  const CX = zonaX + cardX;
  const CY = zonaY + cardY;
  const OBJ = {
    x: zonaX + CHASSI.centro.x * poseEscala + poseX,
    y: zonaY + CHASSI.centro.y * poseEscala + poseY,
  };
  const poseT = transf({ x: zonaX + poseX, y: zonaY + poseY, escala: poseEscala });
  const pulsoT =
    `translate(${CHASSI.centro.x},${CHASSI.centro.y}) scale(${(1 + imp.pulse) * escEntrada}) ` +
    `translate(${-CHASSI.centro.x},${-CHASSI.centro.y})`;
  const shakeT = `translate(${imp.shakeX},${imp.shakeY})`;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <KitDefs />
        <defs>
          <clipPath id="b013-card">
            <rect x={CX} y={CY} width={cardW} height={cardH} rx={cardR} />
          </clipPath>
          <radialGradient id="b013-flash" gradientUnits="userSpaceOnUse" cx={OBJ.x} cy={OBJ.y} r={flashR}>
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="38%" stopColor={corCorpo} stopOpacity="0.5" />
            <stop offset="100%" stopColor={corCorpo} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="b013-bloom" gradientUnits="userSpaceOnUse" cx={OBJ.x} cy={OBJ.y} r={bloomR}>
            <stop offset="0%" stopColor={corCorpo} stopOpacity="0.55" />
            <stop offset="55%" stopColor={corCorpo} stopOpacity="0.18" />
            <stop offset="100%" stopColor={corCorpo} stopOpacity="0" />
          </radialGradient>
        </defs>

        <g>
          <rect
            x={CX}
            y={CY}
            width={cardW}
            height={cardH}
            rx={cardR}
            fill={KIN.bg}
            opacity={scrimOp * fade}
          />
          <rect
            x={CX + bordaSw / 2}
            y={CY + bordaSw / 2}
            width={cardW - bordaSw}
            height={cardH - bordaSw}
            rx={cardR - bordaSw / 2}
            fill="none"
            stroke={corTrava}
            strokeOpacity={bordaOp * fade}
            strokeWidth={bordaSw}
          />

          <g clipPath="url(#b013-card)">
            {bloom > 0.004 ? (
              <circle cx={OBJ.x} cy={OBJ.y} r={bloomR} fill="url(#b013-bloom)" opacity={bloom} />
            ) : null}

            <g opacity={fade} transform={`${shakeT} ${poseT}`}>
              <g transform={pulsoT}>
                <ChassiSO
                  dePe
                  fecha={fecha}
                  barramento={barramento}
                  baias={baias}
                  baiasVinco={vinco}
                  trilho={trilhoIni}
                  cor={corCorpo}
                  aceso={aceso}
                  sw={sw}
                />

                <g transform={`rotate(-90 ${CHASSI.centro.x} ${CHASSI.centro.y})`}>
                  {beats.map((b, i) => {
                    if (frame < b) return null;
                    const e = ip(frame, [b, b + 1, b + estaloF], [1, 0.85, 0]);
                    if (e <= 0.02) return null;
                    const r = ip(frame, [b, b + estaloF], [6, estaloR], SUCK);
                    return (
                      <g key={`e${i}`} opacity={e}>
                        <circle
                          cx={BAIA_CX[i]}
                          cy={BAIA_CY}
                          r={r}
                          fill="none"
                          stroke={corTrava}
                          strokeOpacity={0.85}
                          strokeWidth={3.4}
                        />
                        <circle
                          cx={BAIA_CX[i]}
                          cy={BAIA_CY}
                          r={estaloDotR}
                          fill={corTrava}
                          fillOpacity={0.9}
                          filter="url(#kel-glow)"
                        />
                      </g>
                    );
                  })}

                  {pulsoVivo ? (
                    <Pulso
                      x={px}
                      y={ESPINHA_Y}
                      de={{ x: pxAnt, y: ESPINHA_Y }}
                      r={pulsoR}
                      cor={corCorpo}
                    />
                  ) : null}
                </g>
              </g>
            </g>

            {flash > 0.004 ? (
              <rect
                x={CX}
                y={CY}
                width={cardW}
                height={cardH}
                rx={cardR}
                fill="url(#b013-flash)"
                opacity={flash * flashOp}
              />
            ) : null}
          </g>
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: CX,
          top: CY,
          width: cardW,
          height: cardH,
          borderRadius: cardR,
          overflow: "hidden",
          opacity: fade,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: OBJ.x - CX - cardW / 2,
            top: OBJ.y - CY - cardH / 2,
            width: cardW,
            height: cardH,
            transform: `translate(${imp.shakeX}px, ${imp.shakeY}px) scale(${ricochetEsc})`,
            transformOrigin: "50% 50%",
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={impactFrame}
            colors={[corFaisca, corTrava]}
            count={ricochetN}
            spread={ricochetSpread}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";

const TURN = Easing.bezier(0.62, 0, 0.2, 1);
const WIPE = Easing.bezier(0.35, 0, 0.25, 1);
const ID = "adun";

export const atrasDeUmNumeroSchema = z.object({
  durF: z.number().default(84),

  impactFrame: z.number().default(62),

  transparent: z.boolean().default(true),

  zonaX: z.number().default(600),
  zonaY: z.number().default(330),
  zonaW: z.number().default(840),
  zonaH: z.number().default(330),

  panelOpacity: z.number().default(1),

  fadeL: z.number().default(26),
  fadeR: z.number().default(26),
  fadeT: z.number().default(34),
  fadeB: z.number().default(34),

  fWipeEnd: z.number().default(30),
  fIrisAbre: z.number().default(11),
  irisAbreDur: z.number().default(8),
  fFioChega: z.number().default(12),
  fFioPousa: z.number().default(27),
  fNode0: z.number().default(28),
  nodeStagger: z.number().default(3),
  nos: z.number().default(4),
  fTurno1: z.number().default(40),
  fTurno2: z.number().default(49),
  turnoDur: z.number().default(8),
  fComprime: z.number().default(58),

  fRecolhe0: z.number().default(60),
  fRecolhe1: z.number().default(79),
  recolheW: z.number().default(600),
  fSaida0: z.number().default(76),
  fSaida1: z.number().default(83),

  irisX: z.number().default(292),
  irisY: z.number().default(168),
  irisR: z.number().default(78),
  laminas: z.number().default(6),
  orbitaX: z.number().default(580),
  orbitaY: z.number().default(168),

  orbitaA: z.number().default(106),

  orbitaB: z.number().default(128),

  orbitaTilt: z.number().default(64),

  orbitaFase: z.number().default(0.55),
  noRaio: z.number().default(42),

  compEscala: z.number().default(0.4),
  compCentroX: z.number().default(430),

  corAgente: z.string().default(KIN.cyan),
  corAnel: z.string().default(KIN.gold),
  corLamina: z.string().default("#161C27"),
});
type Props = z.infer<typeof atrasDeUmNumeroSchema>;
export const atrasDeUmNumeroDefaults: Props = atrasDeUmNumeroSchema.parse({});

const hexPts = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, k) => {
    const a = (k * Math.PI) / 3 - Math.PI / 2;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");

export const MotionAtrasDeUmNumero: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: 2.6,
    pulse: 0.14,
  });

  const fade = interpolate(frame, [p.fSaida0, p.fSaida1], [1, 0], { ...clamp, easing: OUT });

  const wipeW = interpolate(frame, [0, p.fWipeEnd], [10, p.zonaW], { ...clamp, easing: WIPE });
  const recolheW = interpolate(frame, [p.fRecolhe0, p.fRecolhe1], [p.zonaW, p.recolheW], {
    ...clamp,
    easing: OUT,
  });
  const plateW = Math.min(wipeW, recolheW);
  const plateCheio = plateW >= p.zonaW - 2;

  const irisL = p.irisX - p.irisR;
  const fNoMiolo = p.fIrisAbre + 7;
  const headAt = (f: number) => {
    if (f <= p.fIrisAbre)
      return interpolate(f, [0, p.fIrisAbre], [10, irisL], { ...clamp, easing: SUCK });
    if (f <= fNoMiolo)
      return interpolate(f, [p.fIrisAbre, fNoMiolo], [irisL, p.irisX], { ...clamp, easing: OUT });
    return interpolate(f, [fNoMiolo, p.fFioPousa], [p.irisX, p.orbitaX], { ...clamp, easing: SUCK });
  };
  const headX = headAt(frame);
  const vel = headX - headAt(frame - 1);
  const retrai = interpolate(frame, [p.fFioPousa, p.fFioPousa + 6], [1, 0], {
    ...clamp,
    easing: SUCK,
  });
  const trailLen = Math.min(250, 54 + Math.abs(vel) * 7) * retrai;
  const tailX = Math.max(6, headX - trailLen);
  const fioOp =
    interpolate(frame, [0, 4, p.fFioPousa + 3, p.fFioPousa + 7], [0, 1, 1, 0], clamp) * fade;
  const fioBlur = Math.min(4, Math.abs(vel) * 0.18);

  const engoliu =
    interpolate(frame, [p.fIrisAbre, fNoMiolo, fNoMiolo + 20], [0, 0.6, 0], clamp) * fade;

  const abre = interpolate(frame, [p.fIrisAbre, p.fIrisAbre + p.irisAbreDur], [0, 1], {
    ...clamp,
    easing: SNAP,
  });

  const fecha = interpolate(frame, [p.fComprime, p.impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const apert = Math.max(0, Math.min(1.06, abre) * (1 - fecha));
  const nasceIris = spring({
    frame: frame - 2,
    fps,
    config: { damping: 14, mass: 0.5, stiffness: 180 },
  });
  const irisEscala = interpolate(nasceIris, [0, 1], [0.62, 1], clamp) * (1 + pulse);
  const irisOp = interpolate(nasceIris, [0, 1], [0, 1], clamp) * fade;

  const D = p.irisR * (0.3 + 0.895 * apert);
  const Rb = p.irisR * 0.8;
  const spin = ((26 * Math.PI) / 180) * apert;

  const holeR = (theta: number) => {
    let m = p.irisR;
    for (let i = 0; i < p.laminas; i++) {
      const phi = spin + (i * 2 * Math.PI) / p.laminas;
      const dlt = theta - phi;
      const sn = D * Math.sin(dlt);
      const disc = Rb * Rb - sn * sn;
      if (disc <= 0) continue;
      const root = Math.sqrt(disc);
      const proj = D * Math.cos(dlt);
      if (proj + root <= 0) continue;
      m = Math.min(m, Math.max(0, proj - root));
    }
    return m;
  };
  const N_HOLE = 96;
  let holeMax = 0;
  const hole = Array.from({ length: N_HOLE }, (_, k) => {
    const th = (k / N_HOLE) * Math.PI * 2;
    const h = holeR(th);
    if (h > holeMax) holeMax = h;
    return `${(p.irisX + h * Math.cos(th)).toFixed(1)},${(p.irisY + h * Math.sin(th)).toFixed(1)}`;
  }).join(" ");

  const travado = interpolate(frame, [p.impactFrame - 4, p.impactFrame], [0, 1], {
    ...clamp,
    easing: SNAP,
  });
  const anelW = 3 + 5.4 * travado;
  const anelOp = (0.5 + 0.5 * Math.max(apert, travado)) * irisOp;
  const colarR = interpolate(frame, [p.impactFrame - 5, p.impactFrame], [1.45, 1.17], {
    ...clamp,
    easing: SNAP,
  });
  const colarOp =
    interpolate(frame, [p.impactFrame - 5, p.impactFrame, p.impactFrame + 16], [0, 0.85, 0.4], clamp) *
    fade;

  const rotAt = (f: number) =>
    (Math.PI / 2) *
    (interpolate(f, [p.fTurno1, p.fTurno1 + p.turnoDur], [0, 1], { ...clamp, easing: TURN }) +
      interpolate(f, [p.fTurno2, p.fTurno2 + p.turnoDur], [0, 1], { ...clamp, easing: TURN }));
  const rot = rotAt(frame);
  const rotVel = Math.abs(rot - rotAt(frame - 1));
  const comp = fecha;
  const k = 1 - comp * (1 - p.compEscala);
  const orbA = p.orbitaA * k;
  const orbB = p.orbitaB * k;
  const orbTilt = p.orbitaTilt * k;
  const orbCx = interpolate(comp, [0, 1], [p.orbitaX, p.compCentroX], clamp);

  const pistaOp = interpolate(frame, [p.fNode0 - 3, p.fNode0 + 6], [0, 0.2], clamp) * fade;
  const pista = Array.from({ length: 72 }, (_, i) => {
    const u = (i / 72) * Math.PI * 2;
    const x = orbCx + orbA * Math.cos(u) + orbB * Math.sin(u);
    const y = p.orbitaY - orbTilt * Math.cos(u) + 16 * Math.sin(u);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  const chegada = Math.max(
    interpolate(frame, [p.fTurno1 + p.turnoDur - 1, p.fTurno1 + p.turnoDur + 9], [1, 0], {
      ...clamp,
      easing: OUT,
    }),
    interpolate(frame, [p.fTurno2 + p.turnoDur - 1, p.fTurno2 + p.turnoDur + 9], [1, 0], {
      ...clamp,
      easing: OUT,
    }),
  );

  const nos = Array.from({ length: p.nos }, (_, i) => {
    const nasceF = p.fNode0 + i * p.nodeStagger;
    const born = spring({
      frame: frame - nasceF,
      fps,
      config: { damping: 15, mass: 0.55, stiffness: 190 },
    });
    const u = p.orbitaFase + (i * Math.PI) / 2 + rot;
    const z = Math.cos(u);
    const s = Math.sin(u);
    const dep = (1 - z) / 2;
    const rad = interpolate(born, [0, 1], [0.42, 1], clamp);
    const x = orbCx + orbA * z * rad + orbB * s * rad;
    const y = p.orbitaY - orbTilt * z * rad + 16 * s * rad;
    const sc =
      (0.58 + 0.42 * dep) * interpolate(born, [0, 1], [0.55, 1], clamp) * (1 - comp * 0.38);
    const op = (0.62 + 0.38 * dep) * Math.min(1, born * 1.6) * (1 - comp * 0.18) * fade;
    const blur = (1 - dep) * 2.2 + Math.min(4, rotVel * 26);
    const ph = (frame - nasceF + i * 7) % 26;
    return { i, z, x, y, r: p.noRaio * sc, op, blur, born, ph, flare: chegada * dep * dep };
  })
    .filter((n) => n.born > 0.002)
    .sort((a, b) => b.z - a.z);

  const cxPct = (p.irisX / p.zonaW) * 100;
  const cyPct = (p.irisY / p.zonaH) * 100;

  return (
    <AbsoluteFill style={{ background: p.transparent ? undefined : KIN.bg }}>
      <div
        style={{
          position: "absolute",
          left: p.zonaX,
          top: p.zonaY,
          width: p.zonaW,
          height: p.zonaH,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            isolation: "isolate",
            maskImage: plateCheio
              ? undefined
              : `linear-gradient(to right, #000 0px, #000 ${Math.max(0, plateW - 44)}px, transparent ${plateW}px)`,
            WebkitMaskImage: plateCheio
              ? undefined
              : `linear-gradient(to right, #000 0px, #000 ${Math.max(0, plateW - 44)}px, transparent ${plateW}px)`,
          }}
        >
          <ScrimBox
            x={0}
            y={0}
            w={p.zonaW}
            h={p.zonaH}
            fadeL={p.fadeL}
            fadeR={p.fadeR}
            fadeT={p.fadeT}
            fadeB={p.fadeB}
            op={p.panelOpacity * fade}
          />

          <svg
            width={p.zonaW}
            height={p.zonaH}
            viewBox={`0 0 ${p.zonaW} ${p.zonaH}`}
            style={{ position: "absolute", inset: 0 }}
          >
            <defs>
              <GlowDefs id={`${ID}-g`} std={3.2} />
              <GlowDefs id={`${ID}-gs`} std={1.8} />
              <mask id={`${ID}-iris`} maskUnits="userSpaceOnUse">
                <rect
                  x={p.irisX - p.irisR - 4}
                  y={p.irisY - p.irisR - 4}
                  width={p.irisR * 2 + 8}
                  height={p.irisR * 2 + 8}
                  fill="#fff"
                />
                {holeMax > 1.5 ? <polygon points={hole} fill="#000" /> : null}
              </mask>
              <linearGradient
                id={`${ID}-fio`}
                gradientUnits="userSpaceOnUse"
                x1={tailX}
                y1={p.irisY}
                x2={headX}
                y2={p.irisY}
              >
                <stop offset="0" stopColor={p.corAgente} stopOpacity="0" />
                <stop offset="0.6" stopColor={p.corAgente} stopOpacity="0.5" />
                <stop offset="1" stopColor={p.corAgente} stopOpacity="1" />
              </linearGradient>
            </defs>

            <g transform={`translate(${shakeX}, ${shakeY})`}>
              {pistaOp > 0.004 ? (
                <polygon
                  points={pista}
                  fill="none"
                  stroke={p.corAnel}
                  strokeWidth={1.4}
                  strokeDasharray="5 9"
                  strokeDashoffset={-frame * 0.9}
                  opacity={pistaOp}
                />
              ) : null}

              {nos.map((n) => {
                const pr = interpolate(n.ph, [0, 25], [n.r * 1.02, n.r * 2.0], clamp);
                const pop = interpolate(n.ph, [0, 4, 25], [0, 0.5, 0], clamp) * n.op;
                const chega = 1 + 0.9 * n.flare;
                return (
                  <g key={n.i} style={{ filter: n.blur > 0.3 ? `blur(${n.blur}px)` : undefined }}>
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={pr}
                      fill="none"
                      stroke={p.corAgente}
                      strokeWidth={1.6}
                      opacity={pop}
                    />
                    {n.flare > 0.02 ? (
                      <circle
                        cx={n.x}
                        cy={n.y}
                        r={n.r * (1.1 + 0.9 * (1 - n.flare))}
                        fill="none"
                        stroke={p.corAgente}
                        strokeWidth={2.2}
                        opacity={n.flare * 0.8 * n.op}
                        filter={`url(#${ID}-gs)`}
                      />
                    ) : null}
                    <polygon
                      points={hexPts(n.x, n.y, n.r)}
                      fill={p.corAgente}
                      fillOpacity={0.1 * n.op * chega}
                      stroke={p.corAgente}
                      strokeWidth={Math.max(1.6, 2.7 * (n.r / p.noRaio))}
                      opacity={Math.min(1, n.op * chega)}
                      filter={`url(#${ID}-gs)`}
                    />
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={Math.max(3, n.r * 0.26 * chega)}
                      fill={p.corAgente}
                      opacity={Math.min(1, n.op * chega)}
                      filter={`url(#${ID}-g)`}
                    />
                  </g>
                );
              })}

              {fioOp > 0.004 ? (
                <g opacity={fioOp} style={{ filter: fioBlur > 0.3 ? `blur(${fioBlur}px)` : undefined }}>
                  <line
                    x1={tailX}
                    y1={p.irisY}
                    x2={headX}
                    y2={p.irisY}
                    stroke={`url(#${ID}-fio)`}
                    strokeWidth={6}
                    strokeLinecap="round"
                  />
                  <circle
                    cx={headX}
                    cy={p.irisY}
                    r={9 * retrai + 3}
                    fill={p.corAgente}
                    filter={`url(#${ID}-g)`}
                  />
                  <circle cx={headX} cy={p.irisY} r={3.4 * retrai + 1.4} fill="#EAFCFF" />
                </g>
              ) : null}

              <g
                opacity={irisOp}
                transform={`translate(${p.irisX} ${p.irisY}) scale(${irisEscala}) translate(${-p.irisX} ${-p.irisY})`}
              >
                {engoliu > 0.01 ? (
                  <circle
                    cx={p.irisX}
                    cy={p.irisY}
                    r={p.irisR * 0.62}
                    fill={p.corAgente}
                    opacity={engoliu}
                    filter={`url(#${ID}-g)`}
                  />
                ) : null}
                <g mask={`url(#${ID}-iris)`}>
                  <circle cx={p.irisX} cy={p.irisY} r={p.irisR} fill={p.corLamina} />
                  {Array.from({ length: p.laminas }, (_, i) => {
                    const a = spin + ((i + 0.5) * 2 * Math.PI) / p.laminas;
                    return (
                      <line
                        key={i}
                        x1={p.irisX}
                        y1={p.irisY}
                        x2={p.irisX + p.irisR * Math.cos(a)}
                        y2={p.irisY + p.irisR * Math.sin(a)}
                        stroke={p.corAnel}
                        strokeWidth={1.6}
                        opacity={0.24 + 0.26 * apert}
                      />
                    );
                  })}
                </g>
                {holeMax > 2 ? (
                  <polygon
                    points={hole}
                    fill="none"
                    stroke={p.corAnel}
                    strokeWidth={2}
                    opacity={0.4 + 0.5 * apert}
                    filter={`url(#${ID}-gs)`}
                  />
                ) : null}
                <circle
                  cx={p.irisX}
                  cy={p.irisY}
                  r={p.irisR}
                  fill="none"
                  stroke={p.corAnel}
                  strokeWidth={anelW}
                  opacity={anelOp}
                  filter={`url(#${ID}-g)`}
                />
                {colarOp > 0.01 ? (
                  <circle
                    cx={p.irisX}
                    cy={p.irisY}
                    r={p.irisR * colarR}
                    fill="none"
                    stroke={p.corAnel}
                    strokeWidth={1.8}
                    opacity={colarOp}
                  />
                ) : null}
              </g>
            </g>
          </svg>

          <div
            style={{
              position: "absolute",
              left: p.irisX,
              top: p.irisY,
              width: 0,
              height: 0,
              opacity: fade,
            }}
          >
            <Ricochet
              frame={frame}
              fps={fps}
              impactFrame={p.impactFrame}
              colors={[p.corAnel, p.corAgente]}
              count={12}
              spread={104}
            />
          </div>

          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `radial-gradient(38% 68% at ${cxPct}% ${cyPct}%, ${p.corAnel}, transparent 62%)`,
              opacity: flash * fade,
              mixBlendMode: "screen",
              pointerEvents: "none",
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

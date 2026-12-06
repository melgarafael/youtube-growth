import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, PISO, Ricochet, Scrim, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const DATUM = "#586377";
const HALO = "0 0 3px #000, 0 0 10px rgba(0,0,0,0.95)";

export const cargaSchema = z.object({

  rotuloA: z.string(),

  rotuloB: z.string(),

  titulo: z.string(),

  tituloAt: z.number(),

  cargas: z.number(),

  inicioAt: z.number(),
  saturaAt: z.number(),

  impactFrame: z.number(),
  durF: z.number(),
  corTrilho: z.string(),
  corCarga: z.string(),
  corRotulo: z.string(),
  corTitulo: z.string(),

  padLeft: z.number(),
  padTop: z.number(),
  boxW: z.number(),
  boxH: z.number(),

  scrim: z.number(),
  scrimCx: z.number(),
  scrimCy: z.number(),
  scrimRx: z.number(),
  scrimRy: z.number(),
  transparent: z.boolean(),
});
export type Props = z.infer<typeof cargaSchema>;

export const MotionCargaNaoEntorta: React.FC<Props> = ({
  rotuloA, rotuloB, titulo, tituloAt, cargas, inicioAt, saturaAt,
  impactFrame, durF, corTrilho, corCarga, corRotulo, corTitulo,
  padLeft, padTop, boxW, boxH, scrim, scrimCx, scrimCy, scrimRx, scrimRy, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: 1.8, pulse: 0.13,
  });

  const op = interpolate(frame, [1, 8, durF - 12, durF - 2], [0, 1, 1, 0], clamp);

  const RAIL_Y = boxH * 0.56;
  const RAIL_X0 = boxW * 0.02;
  const RAIL_X1 = boxW * 0.98;
  const RAIL_W = RAIL_X1 - RAIL_X0;
  const LW = boxW * 0.0423;
  const LH = boxH * 0.0525;
  const GX = boxW * 0.0049;
  const GY = boxH * 0.0093;
  const porFila = Math.max(1, Math.floor(RAIL_W / (LW + GX)));
  const margem = (RAIL_W - porFila * (LW + GX) + GX) / 2;

  const colDe = (j: number) => {
    const c = Math.floor(porFila / 2);
    const k = j % 2 === 0 ? j / 2 : -(j + 1) / 2;
    return Math.min(porFila - 1, Math.max(0, c + k));
  };

  const holdF = Math.round((saturaAt - inicioAt) * 0.21);
  const nasceDe = (i: number) =>
    i === 0 || cargas <= 1
      ? inicioAt
      : inicioAt + holdF + ((i - 1) / (cargas - 1)) * (saturaAt - inicioAt - holdF);

  const aceso = interpolate(frame - impactFrame, [0, 2, 22], [0, 1, 0.62], clamp);
  const carga = interpolate(frame, [inicioAt, saturaAt], [0, 1], clamp);

  const rotFs = fit(Math.max(rotuloA.length, rotuloB.length), RAIL_W * 0.92, PISO, 32, 0.70);
  const TITULO_TOP = boxH * 0.79;

  const titFs = fit(titulo.length, boxW, PISO, Math.floor((boxH - TITULO_TOP) / 1.12), 0.70);
  const titOp = interpolate(frame - tituloAt, [0, 9], [0, 1], clamp);
  const titIn = spring({ frame: frame - tituloAt, fps, config: { damping: 13, mass: 0.5, stiffness: 190 } });
  const titY = interpolate(titIn, [0, 1], [18, 0], clamp);
  const punchIn = spring({ frame: frame - impactFrame, fps, config: { damping: 10, mass: 0.5, stiffness: 220 } });
  const titPunch = 1 + interpolate(punchIn, [0, 0.45, 1], [0, 0.1, 0], clamp);

  const opA = interpolate(
    frame,
    [inicioAt + 9, inicioAt + 17, inicioAt + holdF - 10, inicioAt + holdF],
    [0, 1, 1, 0],
    clamp,
  );
  const opB = interpolate(frame, [saturaAt - 52, saturaAt - 40], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={corTrilho} />}
      {scrim > 0 ? (
        <Scrim cx={scrimCx} cy={scrimCy} rx={scrimRx} ry={scrimRy} intensity={scrim * op} />
      ) : null}

      <div style={{
        position: "absolute", left: padLeft, top: padTop, width: boxW, height: boxH,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`,
        transformOrigin: "50% 60%", opacity: op,
      }}>
        <svg width={boxW} height={boxH} viewBox={`0 0 ${boxW} ${boxH}`} style={{ overflow: "visible" }}>
          {Array.from({ length: cargas }, (_, i) => {
            const nasce = nasceDe(i);
            const p = interpolate(frame - nasce, [0, 9], [0, 1], { ...clamp, easing: SUCK });
            if (p <= 0.001) return null;
            const fila = Math.floor(i / porFila);
            const col = colDe(i % porFila);
            const x = RAIL_X0 + margem + col * (LW + GX);
            const yFinal = RAIL_Y - 4 - LH - fila * (LH + GY);
            const y = yFinal - (1 - p) * (boxH * 0.22);
            return (
              <rect key={i} x={x} y={y} width={LW} height={LH} rx={2}
                fill={corCarga} opacity={0.34 + 0.56 * p} />
            );
          })}

          {Array.from({ length: cargas }, (_, i) => {
            const nasce = nasceDe(i) + 9;
            const t = frame - nasce;
            if (t < 0 || t > 12) return null;
            const fila = Math.floor(i / porFila);
            const col = colDe(i % porFila);
            const x = RAIL_X0 + margem + col * (LW + GX) + LW / 2;
            const y = RAIL_Y - 4 - fila * (LH + GY);
            const q = t / 12;
            return (
              <g key={`d-${i}`} opacity={(1 - q) * 0.65}>
                {Array.from({ length: 4 }, (_, k) => {
                  const dir = ((i * 137 + k * 89) % 100) / 100 - 0.5;
                  return (
                    <circle key={k} cx={x + dir * LW * 3.4 * q} cy={y - q * LH * 0.9}
                      r={1.9 * (1 - q * 0.5)} fill={corCarga} />
                  );
                })}
              </g>
            );
          })}

          <line x1={RAIL_X0 - boxW * 0.012} y1={RAIL_Y + boxH * 0.049}
            x2={RAIL_X1 + boxW * 0.012} y2={RAIL_Y + boxH * 0.049}
            stroke={DATUM} strokeWidth={2} strokeDasharray="9 8" opacity={0.85} />

          <line x1={RAIL_X0} y1={RAIL_Y} x2={RAIL_X1} y2={RAIL_Y}
            stroke={corTrilho} strokeWidth={18} opacity={0.10 + 0.26 * aceso} strokeLinecap="round" />
          <line x1={RAIL_X0} y1={RAIL_Y} x2={RAIL_X1} y2={RAIL_Y}
            stroke={corTrilho} strokeWidth={4.5 + 2.5 * aceso} opacity={0.72 + 0.28 * aceso}
            strokeLinecap="round" />

          {[RAIL_X0, RAIL_X1].map((x, i) => (
            <rect key={i} x={x - boxW * 0.011} y={RAIL_Y + 3} width={boxW * 0.022} height={boxH * 0.043}
              rx={2} fill={corTrilho} opacity={0.5 + 0.35 * aceso} />
          ))}

          <rect x={RAIL_X0} y={RAIL_Y - 2.2} width={RAIL_W * carga} height={4.4}
            fill={corTrilho} opacity={0.35} />
        </svg>

        <div style={{
          position: "absolute", left: RAIL_X0, top: RAIL_Y + boxH * 0.086,
          fontFamily: SANS, fontWeight: 600, fontSize: rotFs, letterSpacing: 0.5,
          color: corRotulo, opacity: opA, whiteSpace: "nowrap", textShadow: HALO,
        }}>{rotuloA}</div>
        <div style={{
          position: "absolute", right: boxW - RAIL_X1, top: RAIL_Y + boxH * 0.086,
          fontFamily: SANS, fontWeight: 600, fontSize: rotFs, letterSpacing: 0.5,
          color: corRotulo, opacity: opB, whiteSpace: "nowrap", textShadow: HALO,
        }}>{rotuloB}</div>

        <div style={{
          position: "absolute", left: 0, top: TITULO_TOP, width: boxW, textAlign: "center",
          opacity: titOp, transform: `translateY(${titY}px) scale(${titPunch})`,
          transformOrigin: "50% 0%",
          fontFamily: SANS, fontWeight: 800, fontSize: titFs, lineHeight: 1.08,
          color: corTitulo, letterSpacing: 0.5, whiteSpace: "nowrap", textShadow: HALO,
        }}>{titulo}</div>

        <div style={{ position: "absolute", left: boxW * 0.5, top: RAIL_Y }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corTrilho, corCarga]}
            count={14} spread={boxW * 0.34} />
        </div>
      </div>

      <Flash opacity={flash} color={corTrilho}
        at={`${padLeft + boxW * 0.5}px ${padTop + RAIL_Y}px`} />
    </AbsoluteFill>
  );
};

export const cargaDefaults: Props = {
  rotuloA: "1 MENSAGEM",
  rotuloB: "CENTENAS DE CAMINHÕES",
  titulo: "O TRILHO NÃO ENTORTA",
  tituloAt: 198,
  cargas: 96,
  inicioAt: 12,
  saturaAt: 226,
  impactFrame: 246,
  durF: 285,
  corTrilho: KIN.gold,
  corCarga: KIN.ink,
  corRotulo: KIN.ink,
  corTitulo: KIN.paper,
  padLeft: 1267,
  padTop: 32,
  boxW: 615,
  boxH: 324,

  scrim: 0.7,
  scrimCx: 82,
  scrimCy: 19,
  scrimRx: 44,
  scrimRy: 42,
  transparent: true,
};

export const calcCarga = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 285)),
});

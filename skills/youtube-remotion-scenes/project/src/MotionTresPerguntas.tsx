import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, GlowDefs, KIN, PISO, Ricochet, Scrim, SNAP, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const TRILHO_APAGADO = "#586377";
const HALO = "0 0 3px #000, 0 0 10px rgba(0,0,0,0.95)";

export const tresPerguntasSchema = z.object({

  ticks: z.array(z.number()),

  selo: z.string(),

  seloAt: z.number(),
  impactFrame: z.number(),
  durF: z.number(),
  corContador: z.string(),
  corPeca: z.string(),
  corAresta: z.string(),
  corSelo: z.string(),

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
export type Props = z.infer<typeof tresPerguntasSchema>;

const hexPath = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 30);
    return `${i ? "L" : "M"}${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ") + " Z";

export const MotionTresPerguntas: React.FC<Props> = ({
  ticks, selo, seloAt, impactFrame, durF,
  corContador, corPeca, corAresta, corSelo,
  padLeft, padTop, boxW, boxH, scrim, scrimCx, scrimCy, scrimRx, scrimRy, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const tk = ticks.length ? ticks : [26, 56, 86];
  const ultimo = tk[tk.length - 1];

  const ent = useImpact(frame, fps, impactFrame, { shake: 1.6, pulse: 0.08 });
  const pico = useImpact(frame, fps, ultimo, { shake: 1.5, pulse: 0.15 });
  const shakeX = ent.shakeX + pico.shakeX;
  const shakeY = ent.shakeY + pico.shakeY;
  const pulse = ent.pulse + pico.pulse;
  const flash = Math.max(ent.flash * 0.45, pico.flash);

  const op = interpolate(frame, [1, 8, durF - 12, durF - 2], [0, 1, 1, 0], clamp);

  const CNT_X = boxW * 0.156;
  const RAIL_Y = boxH * 0.314;
  const RAIL_X0 = boxW * 0.298;
  const RAIL_X1 = boxW * 0.952;
  const R = boxH * 0.121;
  const hexX = tk.map((_, i) => RAIL_X0 + (boxW * 0.123) + i * ((RAIL_X1 - RAIL_X0 - boxW * 0.14) / Math.max(1, tk.length - 1)));

  const vis = tk.map((t) => interpolate(frame - t, [0, 3], [0, 1], clamp));
  const contados = vis.filter((v) => v >= 0.5).length;
  const ultimoContado = tk.filter((t, i) => vis[i] >= 0.5).pop();
  const popIn = ultimoContado === undefined
    ? 0
    : spring({ frame: frame - ultimoContado, fps, config: { damping: 11, mass: 0.4, stiffness: 260 } });
  const pop = interpolate(popIn, [0, 0.5, 1], [0, 0.22, 0], clamp);

  const acesoAte = interpolate(
    frame,
    [-1, ...tk.map((t) => t - 2)],
    [RAIL_X0, ...tk.map((_, i) => hexX[i] + R)],
    clamp,
  );

  const linhas = selo.split("|");
  const maiorLinha = Math.max(1, ...linhas.map((l) => l.length));
  const SELO_TOP = boxH * 0.63;
  const seloFs = fit(maiorLinha, boxW, PISO, Math.floor((boxH - SELO_TOP) / (linhas.length * 1.16)), 0.6);
  const seloIn = spring({ frame: frame - seloAt, fps, config: { damping: 12, mass: 0.5, stiffness: 220 } });
  const seloOp = interpolate(frame - seloAt, [0, 6], [0, 1], clamp);
  const seloScale = interpolate(seloIn, [0, 0.55, 1], [1.14, 0.98, 1], clamp);

  const hitX = hexX[hexX.length - 1];
  const hitY = RAIL_Y;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={corContador} />}
      {scrim > 0 ? (
        <Scrim cx={scrimCx} cy={scrimCy} rx={scrimRx} ry={scrimRy} intensity={scrim * op} />
      ) : null}

      <div style={{
        position: "absolute", left: padLeft, top: padTop, width: boxW, height: boxH,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`,
        transformOrigin: "50% 50%", opacity: op,
      }}>
        <svg width={boxW} height={boxH} viewBox={`0 0 ${boxW} ${boxH}`} style={{ overflow: "visible" }}>
          <defs>
            <GlowDefs id="tp-glow" std={5} />
            <GlowDefs id="tp-glow-s" std={2.2} />
          </defs>

          <line x1={RAIL_X0} y1={RAIL_Y} x2={RAIL_X1} y2={RAIL_Y}
            stroke={TRILHO_APAGADO} strokeWidth={3} opacity={0.75} strokeLinecap="round" />

          {acesoAte > RAIL_X0 + 1 ? (
            <>
              <line x1={RAIL_X0} y1={RAIL_Y} x2={acesoAte} y2={RAIL_Y}
                stroke={corContador} strokeWidth={16} opacity={0.16} strokeLinecap="round" />
              <line x1={RAIL_X0} y1={RAIL_Y} x2={acesoAte} y2={RAIL_Y}
                stroke={corContador} strokeWidth={5} strokeLinecap="round" />
            </>
          ) : null}

          {tk.map((t, i) => {
            if (vis[i] <= 0.002) return null;
            const p = spring({ frame: frame - t, fps, config: { damping: 13, mass: 0.45, stiffness: 210 } });
            const s = interpolate(p, [0, 1], [1.34, 1], { ...clamp, easing: SNAP });
            const uni = spring({ frame: frame - ultimo, fps, config: { damping: 10, mass: 0.5, stiffness: 200 } });
            const unissono = frame >= ultimo ? interpolate(uni, [0, 0.45, 1], [0, 0.16, 0], clamp) : 0;
            const rr = R * s * (1 + unissono);
            return (
              <g key={i} opacity={vis[i]}>
                <path d={hexPath(hexX[i], RAIL_Y, rr)} fill={corPeca} fillOpacity={0.94}
                  stroke={corAresta} strokeWidth={3.2} filter="url(#tp-glow-s)" />
                <path d={hexPath(hexX[i], RAIL_Y, rr * 0.56)} fill="none"
                  stroke={corAresta} strokeWidth={1.8} opacity={0.5} />
              </g>
            );
          })}
        </svg>

        <div style={{
          position: "absolute", left: CNT_X, top: RAIL_Y,
          transform: `translate(-50%, -50%) scale(${1 + pop})`,
          fontFamily: SANS, fontWeight: 800, fontSize: Math.round(boxH * 0.457),
          lineHeight: 1, color: corContador, letterSpacing: -2, textShadow: HALO,
        }}>{contados}</div>

        <div style={{
          position: "absolute", left: 0, top: SELO_TOP, width: boxW,
          textAlign: "center", opacity: seloOp,
          transform: `scale(${seloScale})`, transformOrigin: "50% 0%",
          fontFamily: SANS, fontWeight: 800, fontSize: seloFs, lineHeight: 1.16,
          letterSpacing: 0.5, textShadow: HALO,
        }}>
          {linhas.map((l, i) => (
            <div key={i} style={{ color: i === linhas.length - 1 ? corContador : corSelo }}>{l}</div>
          ))}
        </div>

        <div style={{ position: "absolute", left: hitX, top: hitY }}>
          <Ricochet frame={frame} fps={fps} impactFrame={ultimo} colors={[corContador, corAresta]}
            count={12} spread={boxW * 0.30} />
        </div>
      </div>

      <Flash opacity={flash} color={corContador} at={`${padLeft + hitX}px ${padTop + hitY}px`} />
    </AbsoluteFill>
  );
};

export const tresPerguntasDefaults: Props = {
  ticks: [26, 56, 86],
  selo: "3 PERGUNTAS.|NÃO 3 BLOCOS.",
  seloAt: 104,
  impactFrame: 12,
  durF: 159,
  corContador: KIN.gold,
  corPeca: KIN.grid,
  corAresta: KIN.cyan,
  corSelo: KIN.paper,
  padLeft: 384,
  padTop: 670,
  boxW: 422,
  boxH: 280,
  scrim: 0.8,
  scrimCx: 31,
  scrimCy: 75,
  scrimRx: 26,
  scrimRy: 32,
  transparent: true,
};

export const calcTresPerguntas = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 159)),
});

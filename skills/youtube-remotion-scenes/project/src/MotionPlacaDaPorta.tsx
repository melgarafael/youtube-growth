import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, Ricochet, Scrim, SNAP, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const placaPortaSchema = z.object({
  linhaA: z.string(),
  linhaB: z.string(),
  chegadas: z.array(z.number()),

  impactFrame: z.number(),
  durF: z.number(),
  color: z.string(),
  corPredio: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof placaPortaSchema>;

const ST_W = 900, ST_H = 690;
const CALC_Y = 470;
const FA_X0 = 250, FA_X1 = 770, FA_Y0 = 128;
const PT_X0 = 452, PT_X1 = 596, PT_Y0 = 320;
const PL_X = 524, PL_Y = 248, PL_W = 236, PL_H = 84;
const SOL_X = PT_X0 - 34;
const R = 29;

export const MotionPlacaDaPorta: React.FC<Props> = ({
  linhaA, linhaB, chegadas, impactFrame, durF, color, corPredio,
  transparent, anchor, padTop, padLeft, scrim, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.8 : 3.2, pulse: 0.045,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(10, durF - SAIDA);
  const op = interpolate(frame, [0, 6, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const nasce = (d: number) =>
    spring({ frame: frame - d, fps, config: { damping: 13, mass: 0.5, stiffness: 210 } });
  const vCalc = nasce(0);
  const vFach = nasce(1);
  const vPlaca = nasce(5);
  const vTxtA = nasce(3);
  const vTxtB = nasce(6);

  const S = escala;
  const OX = atTop ? padLeft : (1920 - ST_W) / 2;
  const OY = atTop ? padTop : (1080 - ST_H) / 2;

  const grav = frame < impactFrame ? 0 : 1;
  const luz = spring({ frame: frame - impactFrame + 1, fps, config: { damping: 11, mass: 0.4, stiffness: 260 } })
    * interpolate(frame - impactFrame, [6, 30], [1, 0.55], clamp);

  const porta = interpolate(
    spring({ frame: frame - impactFrame - 1, fps, config: { damping: 14, mass: 0.5, stiffness: 150 } }),
    [0, 1], [1, 0.16], clamp);
  const aberta = 1 - (porta - 0.16) / 0.84;

  const ANDAR = 22;
  const clientes = chegadas.map((toca, i) => {
    const cam = interpolate(frame, [toca - ANDAR, toca], [0, 1], { ...clamp, easing: SNAP });
    const trava = toca < impactFrame;
    const libera = trava ? impactFrame + 2 : toca;
    const ent = interpolate(frame, [libera, libera + 13], [0, 1], { ...clamp, easing: SNAP });

    const hesita = trava && frame >= toca && frame < impactFrame + 2
      ? Math.sin((frame - toca) * 0.9) * 9 : 0;
    const x = interpolate(cam, [0, 1], [-70, SOL_X]) + hesita
      + ent * ((PT_X0 + PT_X1) / 2 - SOL_X);
    const vivo = frame >= toca - ANDAR && ent < 1;
    return {
      i, x, vivo, hesita,
      y: CALC_Y - R - 6 - Math.abs(Math.sin(frame * 0.42 + i)) * (cam < 1 ? 7 : 0),
      s: interpolate(ent, [0, 1], [1, 0.34]),
      o: interpolate(cam, [0, 0.12], [0, 1], clamp) * interpolate(ent, [0.8, 1], [1, 0], clamp),

      estica: 1 + (cam < 1 ? 0.34 * Math.max(0, 1 - Math.abs(cam - 0.5) * 2) : 0),
    };
  });

  const fsA = fit(linhaA.length, ST_W - 20, 34, 46, 0.54);
  const fsB = fit(linhaB.length, ST_W - 20, 36, 58, 0.56);

  const scx = ((OX + (ST_W / 2) * S) / 1920) * 100;
  const scy = ((OY + (ST_H / 2) * S) / 1080) * 100;

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg,
      fontFamily: SANS, opacity: op,
      transform: `translate(${shakeX}px, ${shakeY}px)`,
    }}>
      {!transparent && <Vignette color={color} />}
      {scrim > 0 && (
        <Scrim cx={scx} cy={scy} rx={(ST_W * S * 1.15 / 1920) * 100} ry={(ST_H * S * 1.2 / 1080) * 100}
          intensity={scrim} />
      )}

      <div style={{
        position: "absolute", left: OX, top: OY, width: ST_W, height: ST_H,
        transform: `scale(${S * (1 + pulse)})`, transformOrigin: "top left",
      }}>
        <svg width={ST_W} height={ST_H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <g opacity={interpolate(vCalc, [0, 1], [0, 1])}>
            <line x1={20} y1={CALC_Y} x2={ST_W - 20} y2={CALC_Y} stroke={corPredio}
              strokeOpacity={0.12} strokeWidth={16} strokeLinecap="round" />
            <line x1={20} y1={CALC_Y} x2={ST_W - 20} y2={CALC_Y} stroke={corPredio}
              strokeOpacity={0.8} strokeWidth={3} strokeLinecap="round" />
          </g>

          {luz > 0.02 && (
            <g opacity={Math.min(0.55, luz * 0.6)}>
              <polygon points={`${PL_X - 150},${CALC_Y + 8} ${PL_X + 150},${CALC_Y + 8} ${PL_X + 210},${CALC_Y + 118} ${PL_X - 210},${CALC_Y + 118}`}
                fill={color} fillOpacity={0.10} />
              <rect x={PL_X - 96} y={CALC_Y + 44} width={192} height={13} rx={6} fill={color} fillOpacity={0.36}
                transform={`skewX(-8)`} />
              <rect x={PL_X - 96} y={CALC_Y + 68} width={124} height={9} rx={4} fill={color} fillOpacity={0.26}
                transform={`skewX(-8)`} />
            </g>
          )}

          <g transform={`translate(0 ${CALC_Y}) scale(1 ${interpolate(vFach, [0, 0.65, 1], [0.04, 1.05, 1], clamp)}) translate(0 ${-CALC_Y})`}
             opacity={interpolate(vFach, [0, 0.25], [0, 1], clamp)}>
            <rect x={FA_X0} y={FA_Y0} width={FA_X1 - FA_X0} height={CALC_Y - FA_Y0}
              fill={corPredio} fillOpacity={0.05} />
            <rect x={FA_X0} y={FA_Y0} width={FA_X1 - FA_X0} height={CALC_Y - FA_Y0}
              fill="none" stroke={corPredio} strokeOpacity={0.13} strokeWidth={16} />
            <rect x={FA_X0} y={FA_Y0} width={FA_X1 - FA_X0} height={CALC_Y - FA_Y0}
              fill="none" stroke={corPredio} strokeOpacity={0.9} strokeWidth={4.5} />
            <polygon points={`${FA_X0 - 26},${FA_Y0 + 84} ${FA_X1 + 26},${FA_Y0 + 84} ${FA_X1 - 16},${FA_Y0 + 30} ${FA_X0 + 16},${FA_Y0 + 30}`}
              fill={corPredio} fillOpacity={0.07} stroke={corPredio} strokeOpacity={0.8} strokeWidth={4} />
            {[0, 1].map((k) => (
              <rect key={k} x={k ? PT_X1 + 34 : FA_X0 + 34} y={PT_Y0 - 10}
                width={k ? FA_X1 - PT_X1 - 68 : PT_X0 - FA_X0 - 68} height={112} rx={8}
                fill={corPredio} fillOpacity={0.06} stroke={corPredio} strokeOpacity={0.62} strokeWidth={3.5} />
            ))}
            <rect x={PT_X0} y={PT_Y0} width={PT_X1 - PT_X0} height={CALC_Y - PT_Y0}
              fill={KIN.bg} fillOpacity={0.9} stroke={corPredio} strokeOpacity={0.95} strokeWidth={4.5} />
            <g opacity={aberta}>
              <rect x={PT_X0 + 3} y={PT_Y0 + 3} width={PT_X1 - PT_X0 - 6} height={CALC_Y - PT_Y0 - 3}
                fill="#05070B" fillOpacity={0.92} />
              {[0, 1, 2].map((k) => (
                <line key={k} x1={PT_X0 + 12 + k * 9} y1={CALC_Y - 12 - k * 26}
                  x2={PT_X1 - 12 - k * 9} y2={CALC_Y - 12 - k * 26}
                  stroke={color} strokeOpacity={0.30 - k * 0.08} strokeWidth={2.5} />
              ))}
              <line x1={PT_X1 - 3} y1={PT_Y0 + 4} x2={PT_X1 - 3} y2={CALC_Y - 2}
                stroke={color} strokeOpacity={0.5 + luz * 0.45} strokeWidth={5} />
            </g>
            <g transform={`translate(${PT_X0} 0) scale(${porta} 1) translate(${-PT_X0} 0)`}>
              <rect x={PT_X0 + 3} y={PT_Y0 + 3} width={PT_X1 - PT_X0 - 6} height={CALC_Y - PT_Y0 - 3}
                fill={corPredio} fillOpacity={0.14}
                stroke={color} strokeOpacity={0.45 + luz * 0.5} strokeWidth={3.5} />
            </g>
          </g>

          <g opacity={interpolate(vPlaca, [0, 1], [0, 1])}
             transform={`translate(${PL_X} ${PL_Y}) scale(${interpolate(vPlaca, [0, 0.6, 1], [0.7, 1.06, 1]) * (1 + luz * 0.045)}) translate(${-PL_X} ${-PL_Y})`}>
            <rect x={PL_X - PL_W / 2} y={PL_Y - PL_H / 2} width={PL_W} height={PL_H} rx={10}
              fill={color} fillOpacity={0.04 + luz * 0.12} />
            <rect x={PL_X - PL_W / 2} y={PL_Y - PL_H / 2} width={PL_W} height={PL_H} rx={10}
              fill="none" stroke={color} strokeOpacity={0.10 + luz * 0.30} strokeWidth={14 + luz * 22} />
            <rect x={PL_X - PL_W / 2} y={PL_Y - PL_H / 2} width={PL_W} height={PL_H} rx={10}
              fill="none" stroke={color} strokeOpacity={0.34 + luz * 0.62} strokeWidth={3.5} />
            <g opacity={grav}>
              <polygon points={`${PL_X - 74},${PL_Y - 22} ${PL_X - 52},${PL_Y - 22} ${PL_X - 41},${PL_Y} ${PL_X - 52},${PL_Y + 22} ${PL_X - 74},${PL_Y + 22} ${PL_X - 85},${PL_Y}`}
                fill="none" stroke={color} strokeWidth={4} strokeOpacity={0.95} />
              <circle cx={PL_X - 63} cy={PL_Y} r={6.5} fill={color} />
              <rect x={PL_X - 26} y={PL_Y - 17} width={110} height={14} rx={7} fill={color} fillOpacity={0.95} />
              <rect x={PL_X - 26} y={PL_Y + 5} width={72} height={10} rx={5} fill={color} fillOpacity={0.6} />
            </g>
          </g>

          {clientes.map((c) => (!c.vivo ? null : (
            <g key={c.i} opacity={c.o}
               transform={`translate(${c.x} ${c.y}) scale(${c.estica * c.s} ${c.s})`}>
              <circle cx={0} cy={0} r={R + 9} fill={KIN.cyan} fillOpacity={0.13} />
              <circle cx={0} cy={0} r={R} fill={KIN.bg} fillOpacity={0.8} />
              <circle cx={0} cy={0} r={R} fill="none" stroke={KIN.cyan} strokeWidth={3.5}
                strokeOpacity={0.95} />
              <circle cx={0} cy={0} r={9} fill={KIN.cyan} />
              {c.hesita !== 0 && (
                <circle cx={0} cy={0} r={R + 18} fill="none" stroke={KIN.red} strokeWidth={3}
                  strokeOpacity={0.75} strokeDasharray="9 12" strokeDashoffset={-frame * 3} />
              )}
            </g>
          )))}
        </svg>

        <Linha y={572} fs={fsA} v={vTxtA} cor="#EDEDF2" peso={700} w={ST_W}>{linhaA}</Linha>
        <Linha y={636} fs={fsB} v={vTxtB} cor={color} peso={800} w={ST_W}
          punch={interpolate(frame - impactFrame, [0, 4, 15], [0, 1, 0], clamp)}>{linhaB}</Linha>

        <div style={{ position: "absolute", left: PL_X, top: PL_Y }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[color, "#fff"]}
            spread={170} count={12} />
        </div>
      </div>

      <Flash opacity={flash} color={color}
        at={`${((OX + PL_X * S) / 1920) * 100}% ${((OY + PL_Y * S) / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

const Linha: React.FC<{
  y: number; fs: number; v: number; cor: string; peso: number; w: number; punch?: number;
  children: string;
}> = ({ y, fs, v, cor, peso, w, punch = 0, children }) => (
  <div style={{
    position: "absolute", left: 0, top: y, width: w, textAlign: "left",
    color: cor, fontWeight: peso, fontSize: fs, lineHeight: 1.08,
    textShadow: "0 0 2px #000, 0 0 6px rgba(0,0,0,0.95), 0 6px 18px rgba(0,0,0,0.95)",
    opacity: interpolate(v, [0, 1], [0, 1]),
    transform: `translateY(-50%) translateX(${interpolate(v, [0, 1], [-26, 0])}px) scale(${1 + punch * 0.05})`,
    transformOrigin: "left center",
  }}>{children}</div>
);

export const placaPortaDefaults: Props = {
  linhaA: "não é 'bonitinho'",
  linhaB: "é a sua marca na porta",
  chegadas: [7, 38, 62, 88],
  impactFrame: 12,
  durF: 102,
  color: KIN.gold,
  corPredio: "#7C8B9E",
  transparent: true,
  anchor: "top",
  padTop: 172,
  padLeft: 90,
  scrim: 0.9,
  escala: 1,
};

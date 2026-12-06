import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, PISO, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const receitaQueVoltaSchema = z.object({
  durF: z.number(),
  impactFrame: z.number(),
  rotuloVenda: z.string(),
  rotuloVolta: z.string(),
  selo: z.string(),
  meiaBatida: z.number(),
  transparent: z.boolean(),
  escala: z.number(),
});
type Props = z.infer<typeof receitaQueVoltaSchema>;

const GRAV = Easing.in(Easing.quad);

const PIV_X = 860, PIV_Y = 840, BRACO = 520, AMP = 32;
const rad = (g: number) => (g * Math.PI) / 180;
const tip = (ang: number): [number, number] => [PIV_X + BRACO * Math.sin(rad(ang)), PIV_Y - BRACO * Math.cos(rad(ang))];
const ESQ = tip(-AMP), DIR = tip(AMP);
const CHAO = 820;
const DEGRAU = 46;

const Moeda: React.FC<{ x: number; y: number; r: number; op: number; c: string; brilho: number }> = ({ x, y, r, op, c, brilho }) => (
  <g opacity={op}>
    <ellipse cx={x} cy={y} rx={r} ry={r * 0.42} fill="none" stroke={c} strokeWidth={r * 0.3} opacity={0.16 + brilho * 0.3} />
    <ellipse cx={x} cy={y} rx={r} ry={r * 0.42} fill="none" stroke={c} strokeWidth={4} />
    <ellipse cx={x} cy={y} rx={r * 0.58} ry={r * 0.24} fill="none" stroke={c} strokeWidth={2.4} opacity={0.6} />
  </g>
);

export const MotionReceitaQueVolta: React.FC<Props> = ({
  durF, impactFrame, rotuloVenda, rotuloVolta, selo, meiaBatida, transparent, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 3.6, pulse: 0 });

  const piso = (px: number) => Math.max(PISO / Math.max(0.4, escala), px);
  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const op = interpolate(frame, [0, 5, durF - SAIDA, durF], [0, 1, 1, 0], clamp);

  const dt = frame - impactFrame;
  const ang = -AMP * Math.cos((dt / meiaBatida) * Math.PI);
  const [TX, TY] = tip(ang);

  const RETORNOS: number[] = [];
  for (let k = 1; impactFrame + k * meiaBatida < durF + meiaBatida; k += 2) RETORNOS.push(impactFrame + k * meiaBatida);
  const VOO = 9;

  const assentadas = RETORNOS.filter((f) => frame >= f + VOO).length;
  const alturaCol = assentadas * DEGRAU;

  const terceiro = RETORNOS[2] ?? RETORNOS[RETORNOS.length - 1];
  const crava = interpolate(frame - (terceiro + VOO), [0, 4, 20], [0, 1, 0], clamp);

  const cai = interpolate(frame, [0, impactFrame], [0, 1], { ...clamp, easing: GRAV });
  const caiX = ESQ[0], caiY = interpolate(cai, [0, 1], [252, ESQ[1]], clamp);
  const caiVel = (caiY - interpolate(interpolate(frame - 1, [0, impactFrame], [0, 1], { ...clamp, easing: GRAV }), [0, 1], [252, ESQ[1]], clamp));

  const porta = spring({ frame: frame - impactFrame, fps, config: { damping: 13, mass: 0.5, stiffness: 260 } });
  const FX = ESQ[0], FY = 646;

  const abre = interpolate(frame, [2, 10], [0, 1], { ...clamp, easing: OUT });
  const garraOp = interpolate(frame - impactFrame, [40, 66], [1, 0.34], clamp);

  const nasce = (d: number) => spring({ frame: frame - d, fps, config: { damping: 13, mass: 0.5, stiffness: 175 } });
  const eMet = nasce(3);
  const eVolta = spring({ frame: frame - (RETORNOS[0] ?? impactFrame) - VOO, fps, config: { damping: 12, mass: 0.5, stiffness: 190 } });
  const eSelo = spring({ frame: frame - (terceiro ?? impactFrame) - VOO, fps, config: { damping: 11, mass: 0.5, stiffness: 200 } });

  const halo = "0 8px 26px rgba(0,0,0,0.85), 0 0 18px rgba(0,0,0,0.6)";
  const st = (c: string, w: number) => ({ stroke: c, strokeWidth: w, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const });

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={KIN.gold} />}
      <AbsoluteFill style={{ opacity: op, transform: `translate(${shakeX}px, ${shakeY}px) scale(${escala})`, transformOrigin: "50% 46%" }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0 }}>
          <g opacity={garraOp * interpolate(nasce(0), [0, 0.35], [0, 1], clamp)}>
            <path d={`M ${FX},${40} L ${FX},${112}`} {...st(KIN.gold, 7)} />
            <path d={`M ${FX},${112} C ${FX - 68},${126} ${FX - 96},${170} ${FX - 90},${206 + abre * 34}`}
              {...st(KIN.gold, 7)} />
            <path d={`M ${FX},${112} C ${FX + 68},${126} ${FX + 96},${170} ${FX + 90},${206 + abre * 34}`}
              {...st(KIN.gold, 7)} />
          </g>

          <path d={`M ${ESQ[0]},${ESQ[1] - 40} L ${ESQ[0]},${FY + 30}`} {...st(KIN.red, 3)}
            strokeDasharray="10 16" opacity={interpolate(frame - impactFrame, [-6, 0, 4], [0.34, 0.34, 0], clamp)} />

          <g>
            <path d={`M ${FX - 230},${FY - 70} L ${FX - 112},${FY + 44} L ${FX - 112},${FY + 118}`}
              {...st(KIN.red, 7)} />
            <path d={`M ${FX + 230},${FY - 70} L ${FX + 112},${FY + 44} L ${FX + 112},${FY + 118}`}
              {...st(KIN.red, 7)} />
            <path d={`M ${FX - 112},${FY + 118} L ${FX + 112},${FY + 118}`} {...st(KIN.red, 7)} opacity={0.4} />
            <g transform={`translate(0, ${interpolate(porta, [0, 1], [-96, 0], clamp)})`}>
              <path d={`M ${FX - 126},${FY + 46} L ${FX + 126},${FY + 46}`} {...st(KIN.red, 14)} opacity={porta > 0.02 ? 0.95 : 0} />
              {[0, 1, 2, 3, 4].map((i) => (
                <path key={i} d={`M ${FX - 104 + i * 52},${FY + 40} L ${FX - 70 + i * 52},${FY + 90}`}
                  {...st(KIN.red, 3.8)} opacity={porta > 0.4 ? 0.46 : 0} />
              ))}
            </g>
          </g>

          <g opacity={interpolate(eMet, [0, 0.35], [0, 1], clamp)}>
            <path d={`M ${PIV_X - 168},${PIV_Y + 96} L ${PIV_X},${PIV_Y - 8} L ${PIV_X + 168},${PIV_Y + 96} Z`} {...st(KIN.cyan, 5)} />
            <path d={`M ${PIV_X - 202},${PIV_Y + 96} L ${PIV_X + 202},${PIV_Y + 96}`} {...st(KIN.cyan, 6)} opacity={0.7} />
            <path d={`M ${ESQ[0]},${ESQ[1]} Q ${PIV_X},${PIV_Y - BRACO - 46} ${DIR[0]},${DIR[1]}`}
              {...st(KIN.cyan, 2.6)} opacity={0.22} strokeDasharray="9 13" />
            <path d={`M ${PIV_X},${PIV_Y} L ${TX},${TY}`} {...st(KIN.cyan, 17)} opacity={0.14} />
            <path d={`M ${PIV_X},${PIV_Y} L ${TX},${TY}`} {...st(KIN.cyan, 6.5)} />
            <rect x={PIV_X + (TX - PIV_X) * 0.52 - 34} y={PIV_Y + (TY - PIV_Y) * 0.52 - 20} width={68} height={40} rx={8}
              {...st(KIN.cyan, 5)} />
            <circle cx={PIV_X} cy={PIV_Y} r={16} {...st(KIN.cyan, 5)} />
          </g>

          {Array.from({ length: assentadas }, (_, i) => (
            <Moeda key={i} x={DIR[0]} y={CHAO - i * DEGRAU} r={80} op={1} c={KIN.green}
              brilho={i === assentadas - 1 ? crava : 0.12} />
          ))}
          <path d={`M ${DIR[0] - 124},${CHAO + 38} L ${DIR[0] + 124},${CHAO + 38}`} {...st(KIN.green, 6)} opacity={0.55} />

          {RETORNOS.map((f0, i) => {
            const t = (frame - f0) / VOO;
            if (t < 0 || t > 1) return null;

            const SAI = DIR[1] + 80;
            const y = interpolate(t, [0, 1], [SAI, CHAO - i * DEGRAU], { ...clamp, easing: GRAV });
            const b = Math.min(3, Math.abs((y - SAI) / 60));
            const esc = interpolate(t, [0, 0.18], [0.3, 1], clamp);
            return (
              <g key={`v${i}`} style={{ filter: `blur(${b}px)` }} opacity={interpolate(t, [0, 0.1], [0, 1], clamp)}>
                <Moeda x={DIR[0]} y={y} r={80 * esc} op={1} c={KIN.green} brilho={0.5} />
              </g>
            );
          })}

          <g style={{ filter: `blur(${frame < impactFrame ? Math.min(3.4, Math.abs(caiVel) * 0.12) : 0}px)` }}>
            <Moeda x={frame < impactFrame ? caiX : TX} y={frame < impactFrame ? caiY : TY} r={74} op={1}
              c={KIN.gold} brilho={frame < impactFrame ? 0.2 : 0.55} />
          </g>
        </svg>

        <div style={{
          position: "absolute", left: FX - 700, top: 96, width: 560, textAlign: "right",
          fontFamily: SANS, fontWeight: 800, fontSize: piso(64), color: KIN.gold, textShadow: halo,
          opacity: garraOp * interpolate(frame, [2, 10], [0, 1], clamp), whiteSpace: "nowrap",
        }}>{rotuloVenda}</div>

        <div style={{
          position: "absolute", left: DIR[0] + 160, top: 286, width: 640,
          fontFamily: SANS, fontWeight: 800, fontSize: piso(76), lineHeight: 1.06, color: KIN.green,
          textShadow: halo, opacity: interpolate(eVolta, [0, 0.3], [0, 1], clamp),
          transform: `translateX(${interpolate(eVolta, [0, 1], [46, 0], clamp)}px)`,
        }}>{rotuloVolta}</div>

        <div style={{
          position: "absolute", left: 0, top: 962, width: 1920, textAlign: "center",
          fontFamily: SANS, fontWeight: 800, fontSize: piso(82), color: "#fff", textShadow: halo,
          letterSpacing: -1, whiteSpace: "nowrap",
          opacity: interpolate(eSelo, [0, 0.3], [0, 1], clamp),
          transform: `scale(${interpolate(eSelo, [0, 0.55, 1], [0.76, 1.06, 1], clamp)})`,
        }}>{selo}</div>

        <div style={{ position: "absolute", left: ESQ[0], top: ESQ[1] }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.gold, KIN.cyan]} count={14} spread={190} />
        </div>
        <div style={{ position: "absolute", left: DIR[0], top: CHAO - alturaCol }}>
          <Ricochet frame={frame} fps={fps} impactFrame={terceiro + VOO} colors={[KIN.green, "#fff"]} count={10} spread={140} />
        </div>
      </AbsoluteFill>
      <Flash opacity={flash} color={KIN.gold} at={`${(ESQ[0] / 1920) * 100}% ${(ESQ[1] / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

export const receitaQueVoltaDefaults: Props = {
  durF: 120,
  impactFrame: 12,
  rotuloVenda: "1 venda",
  rotuloVolta: "volta todo mês",
  selo: "sem vender de novo",
  meiaBatida: 11,
  transparent: false,
  escala: 1,
};

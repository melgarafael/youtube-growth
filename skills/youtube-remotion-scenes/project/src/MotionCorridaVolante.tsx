import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, countUp, fit, Flash, KIN, OUT, PISO, Ricochet, useImpact, Vignette } from "./fx";
import { CarWire, GOLZINHO, MUSTANG } from "./carros";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const corridaVolanteSchema = z.object({
  pilotoA: z.string(),
  carroA: z.string(),
  pilotoB: z.string(),
  carroB: z.string(),
  multiplicador: z.string(),
  veredito: z.string(),
  impactFrame: z.number(),
  durF: z.number(),
  color: z.string(),
  transparent: z.boolean(),
  scale: z.number(),
});
type Props = z.infer<typeof corridaVolanteSchema>;

const DW = 1800, DH = 800;
const CX = 900, CY = 400;
const OUT_RX = 800, OUT_RY = 268;
const IN_RX = 560, IN_RY = 152;
const LANE_B = { rx: 738, ry: 238 };
const LANE_A = { rx: 622, ry: 190 };
const CAR_SC = 0.68;
const P_STOP = 0.62;

const at = (rx: number, ry: number, p: number) => {
  const th = Math.PI / 2 - p * Math.PI * 2;
  return { x: CX + rx * Math.cos(th), y: CY + ry * Math.sin(th) };
};

const arc = (rx: number, ry: number, p0: number, p1: number, n = 90) => {
  if (p1 - p0 <= 0.0005) return "";
  let d = "";
  for (let i = 0; i <= n; i++) {
    const q = at(rx, ry, p0 + ((p1 - p0) * i) / n);
    d += `${i ? "L" : "M"} ${q.x.toFixed(1)} ${q.y.toFixed(1)} `;
  }
  return d;
};
const ellipse = (rx: number, ry: number) => arc(rx, ry, 0, 1, 120) + "Z";

export const MotionCorridaVolante: React.FC<Props> = ({
  pilotoA, carroA, pilotoB, carroB, multiplicador, veredito,
  impactFrame, durF, color, transparent, scale,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const S = scale;
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 3.6, pulse: 0 });
  const op = interpolate(frame, [1, 9, durF - 10, durF - 2], [0, 1, 1, 0], clamp);

  const K = Math.max(40, impactFrame);
  const LARGADA = Math.round(K * 0.15);
  const STOPF = Math.round(LARGADA + (K - LARGADA) * 0.55);

  const pista = interpolate(frame, [1, 14], [0, 1], { ...clamp, easing: OUT });

  const pA = interpolate(frame, [LARGADA, K], [0, 1], {
    ...clamp, easing: Easing.bezier(0.42, 0, 0.86, 1),
  });

  const pB = interpolate(frame, [LARGADA, STOPF], [0, P_STOP], {
    ...clamp, easing: Easing.bezier(0.1, 0.72, 0.32, 1),
  });

  const posA = at(LANE_A.rx, LANE_A.ry, pA);
  const posB = at(LANE_B.rx, LANE_B.ry, pB);

  const dirA = at(LANE_A.rx, LANE_A.ry, pA + 0.002).x - posA.x;
  const dirB = at(LANE_B.rx, LANE_B.ry, pB + 0.002).x - posB.x;

  const depth = (y: number, ry: number) => 0.78 + 0.22 * ((y - (CY - ry)) / (2 * ry));

  const vivoB = interpolate(frame, [STOPF - 14, STOPF + 6], [1, 0], clamp);
  const wobGate = interpolate(frame, [LARGADA + 8, LARGADA + 20, STOPF + 8], [0, 1, 0], clamp);
  const wob = Math.sin(frame * 0.44) * 30 * wobGate;
  const wobRot = Math.sin(frame * 0.44 + 0.7) * 7 * wobGate;
  const morto = interpolate(frame - STOPF, [0, 10], [0, 1], clamp);
  const cruz = spring({ frame: frame - STOPF - 2, fps, config: { damping: 11, mass: 0.5, stiffness: 230 } });

  const num = parseFloat(multiplicador.replace(",", "."));
  const suf = multiplicador.replace(/[0-9.,]/g, "");
  const mostra = Number.isFinite(num)
    ? `${Math.round(countUp(frame, 3, 18, num))}${suf}`
    : multiplicador;
  const multPunch = interpolate(
    spring({ frame: frame - 21, fps, config: { damping: 9, mass: 0.5, stiffness: 250 } }),
    [0, 0.45, 1], [0, 0.14, 0], { extrapolateLeft: "clamp" },
  ) + interpolate(
    spring({ frame: frame - K, fps, config: { damping: 8, mass: 0.5, stiffness: 260 } }),
    [0, 0.45, 1], [0, 0.18, 0], { extrapolateLeft: "clamp" },
  );
  const selo = spring({ frame: frame - K - 8, fps, config: { damping: 11, mass: 0.5, stiffness: 205 } });
  const chegada = interpolate(frame - K, [0, 8], [1, 0], clamp);

  const minFs = Math.ceil(PISO / S);
  const pilFs = fit(Math.max(pilotoA.length, pilotoB.length), 500, minFs, 68, 0.6);
  const carFs = fit(Math.max(carroA.length, carroB.length), 500, minFs, 48, 0.56);
  const verFs = fit(veredito.length, 930, minFs, 62, 0.62);
  const multFs = Math.max(minFs * 2, 190);

  const boxL = (1920 - DW * S) / 2;
  const boxT = (1080 - DH * S) / 2;
  const fin = at(LANE_A.rx, LANE_A.ry, 0);
  const hitX = boxL + fin.x * S;
  const hitY = boxT + fin.y * S;
  const halo = "0 0 2px #000, 0 0 6px rgba(0,0,0,0.95), 0 6px 18px rgba(0,0,0,0.95)";

  const stopPt = at(LANE_B.rx, LANE_B.ry, P_STOP);

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        fontFamily: SANS, opacity: op, overflow: "hidden",
        transform: `translate(${shakeX}px, ${shakeY}px)`,
        justifyContent: "center", alignItems: "center",
      }}
    >
      {!transparent && <Vignette color={color} />}

      <div style={{ width: DW, height: DH, position: "relative", flex: "0 0 auto",
                    transform: `scale(${S})`, transformOrigin: "center" }}>
        <svg width={DW} height={DH} style={{ position: "absolute", inset: 0 }}>
          {[ellipse(OUT_RX, OUT_RY), ellipse(IN_RX, IN_RY)].map((d, i) => (
            <g key={i}>
              <path d={d} pathLength={1000} fill="none" stroke={color} strokeOpacity={0.07}
                strokeWidth={18} strokeDasharray={1000} strokeDashoffset={1000 * (1 - pista)} />
              <path d={d} pathLength={1000} fill="none" stroke={color} strokeOpacity={0.34}
                strokeWidth={3} strokeDasharray={1000} strokeDashoffset={1000 * (1 - pista)} />
            </g>
          ))}
          <path d={ellipse((OUT_RX + IN_RX) / 2, (OUT_RY + IN_RY) / 2)} pathLength={1000}
            fill="none" stroke={color} strokeOpacity={0.3} strokeWidth={2}
            strokeDasharray="22 26" strokeDashoffset={-frame * 1.6}
            opacity={interpolate(pista, [0.6, 1], [0, 1], clamp)} />

          <path d={arc(LANE_B.rx, LANE_B.ry, P_STOP, 1)} fill="none" stroke={KIN.red}
            strokeOpacity={0.42 * morto} strokeWidth={5} strokeDasharray="18 20"
            strokeDashoffset={-frame * 1.1} strokeLinecap="round" />
          <path d={arc(LANE_B.rx, LANE_B.ry, 0, pB)} fill="none" stroke={KIN.gold}
            strokeOpacity={0.2} strokeWidth={22} strokeLinecap="round" />
          <path d={arc(LANE_B.rx, LANE_B.ry, 0, pB)} fill="none" stroke={KIN.gold}
            strokeOpacity={0.9} strokeWidth={5} strokeLinecap="round" />

          <path d={arc(LANE_A.rx, LANE_A.ry, 0, pA)} fill="none" stroke={KIN.green}
            strokeOpacity={0.2 + chegada * 0} strokeWidth={22} strokeLinecap="round" />
          <path d={arc(LANE_A.rx, LANE_A.ry, 0, pA)} fill="none" stroke={KIN.green}
            strokeOpacity={0.95} strokeWidth={5} strokeLinecap="round" />

          <g opacity={interpolate(pista, [0.3, 0.8], [0, 1], clamp)}>
            {Array.from({ length: 12 }, (_, i) => (
              <rect key={i}
                x={CX - 22 + (i % 2) * 22} y={CY + IN_RY - 4 + Math.floor(i / 2) * 21} width={22} height={21}
                fill={i % 2 ? "#FFFFFF" : KIN.bg} stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={1.5} />
            ))}
            <line x1={CX} y1={CY + IN_RY - 14} x2={CX} y2={CY + OUT_RY + 14}
              stroke="#FFFFFF" strokeOpacity={0.26 + (1 - chegada) * 0.7}
              strokeWidth={6 + (1 - chegada) * 16} strokeLinecap="round" />
          </g>

          <g transform={`translate(${posB.x + wob} ${posB.y}) rotate(${wobRot}) translate(${-(MUSTANG.w * CAR_SC * depth(posB.y, LANE_B.ry)) / 2} 0)`}
             opacity={interpolate(frame, [LARGADA - 10, LARGADA - 2], [0, 1], clamp)}>
            <CarWire spec={MUSTANG} x={0} y={0} sc={CAR_SC * depth(posB.y, LANE_B.ry)}
              color={morto > 0.5 ? KIN.red : KIN.gold} frame={frame} sw={4.2}
              dim={morto * 0.42} spin={-frame * 9 * vivoB} flip={dirB < 0} />
          </g>
          <g transform={`translate(${posA.x} ${posA.y}) translate(${-(GOLZINHO.w * CAR_SC * depth(posA.y, LANE_A.ry)) / 2} 0)`}
             opacity={interpolate(frame, [LARGADA - 10, LARGADA - 2], [0, 1], clamp)}>
            <CarWire spec={GOLZINHO} x={0} y={0} sc={CAR_SC * depth(posA.y, LANE_A.ry)}
              color={KIN.green} frame={frame} sw={4.2}
              lit={interpolate(frame - K, [0, 8], [0, 1], clamp)}
              spin={-frame * 12} flip={dirA < 0} />
          </g>

          {cruz > 0.02 ? (
            <g transform={`translate(${stopPt.x + 10} ${stopPt.y + 40}) scale(${interpolate(cruz, [0, 0.6, 1], [1.9, 0.92, 1])})`}
               opacity={interpolate(cruz, [0, 0.3], [0, 1], clamp)}>
              <circle r={46} fill={KIN.bg} stroke={KIN.red} strokeWidth={6} />
              <line x1={-20} y1={-20} x2={20} y2={20} stroke={KIN.red} strokeWidth={9} strokeLinecap="round" />
              <line x1={20} y1={-20} x2={-20} y2={20} stroke={KIN.red} strokeWidth={9} strokeLinecap="round" />
            </g>
          ) : null}
        </svg>

        <Ficha x={40} y={34} piloto={pilotoA} carro={carroA} accent={KIN.green} pilFs={pilFs}
          carFs={carFs} halo={halo} op={interpolate(frame, [2, 10], [0, 1], clamp)} />
        <Ficha x={DW - 40} y={34} right piloto={pilotoB} carro={carroB} accent={KIN.gold}
          pilFs={pilFs} carFs={carFs} halo={halo} dim={morto * 0.35}
          op={interpolate(frame, [6, 14], [0, 1], clamp)} />

        <div style={{
          position: "absolute", left: CX, top: CY - 72,
          transform: `translate(-50%, -50%) scale(${1 + multPunch})`,
          color: KIN.gold, fontWeight: 800, fontSize: multFs, lineHeight: 1,
          letterSpacing: -2, whiteSpace: "nowrap",
          textShadow: `0 0 3px #000, 0 8px 26px rgba(0,0,0,0.95), 0 0 60px ${KIN.gold}55`,
          opacity: interpolate(frame, [3, 12], [0, 1], clamp),
        }}>
          {mostra}
        </div>

        {selo > 0.02 ? (
          <div style={{
            position: "absolute", left: CX, top: CY + 92,
            transform: `translate(-50%, -50%) rotate(${interpolate(selo, [0, 1], [-9, -4])}deg)
                        scale(${interpolate(selo, [0, 0.6, 1], [1.4, 0.96, 1])})`,
            padding: "11px 30px", borderRadius: 12, whiteSpace: "nowrap",
            border: `4px solid ${KIN.green}`, color: KIN.green,
            background: `${KIN.bg}E0`, boxShadow: `0 0 34px ${KIN.green}77`,
            fontWeight: 800, fontSize: verFs, letterSpacing: 2.2, textShadow: halo,
            opacity: interpolate(selo, [0, 0.3], [0, 1], clamp),
          }}>
            {veredito}
          </div>
        ) : null}
      </div>

      <div style={{ position: "absolute", left: hitX, top: hitY }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
          colors={[KIN.green, "#FFFFFF"]} spread={200} count={14} />
      </div>
      <Flash opacity={flash} color={KIN.green} at={`${hitX}px ${hitY}px`} />
    </AbsoluteFill>
  );
};

const Ficha: React.FC<{
  x: number; y: number; right?: boolean; piloto: string; carro: string; accent: string;
  pilFs: number; carFs: number; halo: string; op: number; dim?: number;
}> = ({ x, y, right, piloto, carro, accent, pilFs, carFs, halo, op, dim = 0 }) => (
  <div style={{
    position: "absolute", left: x, top: y,
    transform: `translate(${right ? "-100%" : "0"}, 0)`,
    padding: "14px 26px", borderRadius: 14, whiteSpace: "nowrap",
    borderLeft: right ? undefined : `7px solid ${accent}`,
    borderRight: right ? `7px solid ${accent}` : undefined,
    background: `linear-gradient(${right ? "270deg" : "90deg"}, ${accent}22, ${KIN.bg}00 92%)`,
    textAlign: right ? "right" : "left",
    opacity: op * (1 - dim),
  }}>
    <div style={{ color: accent, fontWeight: 800, fontSize: pilFs, letterSpacing: 1.6,
                  lineHeight: 1.08, textShadow: halo }}>
      {piloto}
    </div>
    <div style={{ color: "#FFFFFF", fontWeight: 600, fontSize: carFs, letterSpacing: 1,
                  lineHeight: 1.2, marginTop: 4, opacity: 0.9, textShadow: halo }}>
      {carro}
    </div>
  </div>
);

export const corridaVolanteDefaults: Props = {
  pilotoA: "SABE USAR",
  carroA: "CARRO MEDIANO",
  pilotoB: "NÃO SABE",
  carroB: "O MELHOR CARRO",
  multiplicador: "10×",
  veredito: "O VOLANTE, NÃO O CARRO.",
  impactFrame: 140,
  durF: 200,
  color: KIN.cyan,
  transparent: false,
  scale: 1,
};

export const calcCorridaVolante = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 200)),
});

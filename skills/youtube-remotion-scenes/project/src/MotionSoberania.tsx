import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, Ricochet, Scrim, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const soberaniaSchema = z.object({
  ladoA: z.string(),
  ladoB: z.string(),
  terceiro: z.string(),
  veredito: z.string(),
  impactFrame: z.number(),
  durF: z.number(),
  color: z.string(),
  scrim: z.boolean(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "left"]),
  scale: z.number(),
});
type Props = z.infer<typeof soberaniaSchema>;

const ST_W = 1760, ST_H = 880;
const AX = 400;
const BX = 1360;
const BLK_Y = 105, BLK_W = 470, BLK_H = 158;
const SRV_W = 250, SRV_H = 200;
const SA_Y = 545;

const SB_Y = 400;
const WALL_W = 780, WALL_H = 520;
const HW = WALL_W / 2 - 52, HH = WALL_H / 2 - 52;
const R_MIN = 148;
const LAB_Y = 725;

const VER_Y = 840;

const NA = 4;
const NB = 11;

export const MotionSoberania: React.FC<Props> = ({
  ladoA, ladoB, terceiro, veredito, impactFrame, durF, color, scrim, transparent, anchor, scale,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atLeft = transparent && anchor === "left";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atLeft ? 2.0 : 3.6, pulse: 0.07,
  });

  const op = interpolate(frame, [1, 9, durF - 10, durF - 2], [0, 1, 1, 0], clamp);

  const S = (atLeft ? 0.74 : 1) * scale;
  const OX = atLeft ? 60 : (1920 - ST_W) / 2;
  const OY = atLeft ? 104 : (1080 - ST_H) / 2;

  const labFs = fit(Math.max(ladoA.length, ladoB.length), 690, 42, 54, 0.75);
  const terFs = fit(terceiro.length, BLK_W - 30, 42, 48, 0.75);
  const verFs = fit(veredito.length, 1480, 54, 84, 0.70);

  const nasce = (delay: number) =>
    spring({ frame: frame - delay, fps, config: { damping: 13, mass: 0.5, stiffness: 200 } });

  const wall = nasce(0);
  const srvA = nasce(2);
  const labA = nasce(5);
  const srvB = nasce(5);
  const labB = nasce(8);
  const blk = nasce(6);
  const labT = nasce(9);

  const morto = interpolate(frame - impactFrame, [-3, 8], [0, 1], clamp);

  const luz = spring({ frame: frame - impactFrame + 3, fps, config: { damping: 10, mass: 0.4, stiffness: 240 } })
    * interpolate(frame - impactFrame, [6, 26], [1, 0.55], clamp);
  const ver = spring({ frame: frame - impactFrame - 4, fps, config: { damping: 11, mass: 0.5, stiffness: 210 } });

  const FLOW = Math.max(2, Math.min(12, impactFrame - 8));

  const leak = frame < FLOW ? [] : Array.from({ length: NA }, (_, i) => {
    const u = (((frame - FLOW) * 0.020 + i / NA) % 1 + 1) % 1;
    const drift = Math.sin(u * Math.PI) * (((i % 3) - 1) * 22);
    const eaten = interpolate(u, [0.78, 1], [0, 1], clamp);
    return {
      x: AX + drift,
      y: SA_Y - SRV_H / 2 - u * (SA_Y - SRV_H / 2 - (BLK_Y + BLK_H / 2)),
      s: interpolate(u, [0, 0.08], [0.35, 1], clamp) * (1 - eaten * 0.88),
      o: interpolate(u, [0, 0.08, 0.80, 1], [0, 1, 1, 0], clamp),
    };
  });

  const held = frame < FLOW ? [] : Array.from({ length: NB }, (_, i) => {
    const ang = (i / NB) * Math.PI * 2 + (frame - FLOW) * 0.0075 * (i % 2 ? 1 : -1);
    const tt = (((frame - FLOW) * 0.034 + (i / NB) * 2) % 2 + 2) % 2;
    const u = tt < 1 ? tt : 2 - tt;
    const rmax = Math.min(HW / Math.max(0.08, Math.abs(Math.cos(ang))), HH / Math.max(0.08, Math.abs(Math.sin(ang))));
    const r = R_MIN + u * (Math.min(rmax, 380) - R_MIN);
    return {
      x: BX + Math.cos(ang) * r,
      y: SB_Y + Math.sin(ang) * r,
      deg: (ang * 180) / Math.PI,

      ping: Math.max(0, 1 - Math.abs(u - 1) * 9),
      o: interpolate(frame - FLOW, [0, 10], [0, 1], clamp),
    };
  });

  const wx = OX + BX * S, wy = OY + SB_Y * S;

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg,
      fontFamily: SANS,
      opacity: op,
      transform: `translate(${shakeX}px, ${shakeY}px)`,
    }}>
      {!transparent && <Vignette color={color} />}
      {scrim && (
        atLeft
          ? <Scrim cx={50} cy={48} rx={96} ry={92} intensity={0.94} />
          : <Scrim cx={50} cy={48} rx={90} ry={86} intensity={0.9} />
      )}

      <div style={{
        position: "absolute", left: OX, top: OY, width: ST_W, height: ST_H,
        transform: `scale(${S * (1 + pulse)})`, transformOrigin: "top left",
      }}>
        <svg width={ST_W} height={ST_H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <line x1={880} y1={40} x2={880} y2={ST_H - 130} stroke={KIN.grid} strokeWidth={3}
            strokeDasharray="4 18" strokeOpacity={interpolate(wall, [0, 1], [0, 0.9])} />

          <g opacity={interpolate(wall, [0, 1], [0, 1])}
             transform={`translate(${BX} ${SB_Y}) scale(${interpolate(wall, [0, 0.6, 1], [0.82, 1.04, 1]) * (1 + luz * 0.035)}) translate(${-BX} ${-SB_Y})`}>
            <rect x={BX - WALL_W / 2} y={SB_Y - WALL_H / 2} width={WALL_W} height={WALL_H} rx={26}
              fill="none" stroke={color} strokeOpacity={0.14 + luz * 0.26} strokeWidth={22 + luz * 26} />
            <rect x={BX - WALL_W / 2} y={SB_Y - WALL_H / 2} width={WALL_W} height={WALL_H} rx={26}
              fill="none" stroke={color} strokeOpacity={0.5 + luz * 0.5} strokeWidth={4 + luz * 5} />
            <rect x={BX - WALL_W / 2} y={SB_Y - WALL_H / 2} width={WALL_W} height={WALL_H} rx={26}
              fill="none" stroke="#EAFBF1" strokeOpacity={0.28 + luz * 0.5} strokeWidth={3}
              strokeDasharray="46 210" strokeDashoffset={-frame * 5.5} />
          </g>

          <g opacity={interpolate(blk, [0, 1], [0, 1]) * (1 - morto * 0.72)}>
            <line x1={AX} y1={SA_Y - SRV_H / 2} x2={AX} y2={BLK_Y + BLK_H / 2}
              stroke={KIN.red} strokeOpacity={0.13} strokeWidth={54} strokeLinecap="round" />
            <line x1={AX} y1={SA_Y - SRV_H / 2} x2={AX} y2={BLK_Y + BLK_H / 2}
              stroke={KIN.red} strokeOpacity={0.5} strokeWidth={3} strokeDasharray="10 14"
              strokeDashoffset={frame * 2.4} strokeLinecap="round" />
          </g>

          <g opacity={interpolate(blk, [0, 1], [0, 1])}
             transform={`translate(${AX} ${BLK_Y}) scale(${interpolate(blk, [0, 0.6, 1], [0.75, 1.05, 1]) * (1 + 0.022 * (0.5 + 0.5 * Math.sin(frame * 0.55)))}) translate(${-AX} ${-BLK_Y})`}>
            <rect x={AX - BLK_W / 2} y={BLK_Y - BLK_H / 2} width={BLK_W} height={BLK_H} rx={14}
              fill={KIN.red} fillOpacity={0.10 * (1 - morto)} />
            <rect x={AX - BLK_W / 2} y={BLK_Y - BLK_H / 2} width={BLK_W} height={BLK_H} rx={14}
              fill="none" stroke={KIN.red} strokeOpacity={0.16 * (1 - morto)} strokeWidth={18} />
            <rect x={AX - BLK_W / 2} y={BLK_Y - BLK_H / 2} width={BLK_W} height={BLK_H} rx={14}
              fill="none" stroke={morto > 0.5 ? KIN.grid : KIN.red} strokeOpacity={0.95 - morto * 0.45} strokeWidth={4} />
            {[-1, 0, 1].map((k) => (
              <rect key={k} x={AX - 96 + (k + 1) * 64} y={BLK_Y + BLK_H / 2 - 26} width={44} height={9} rx={4}
                fill={morto > 0.5 ? KIN.grid : KIN.red}
                fillOpacity={(0.45 + 0.5 * Math.abs(Math.sin(frame * 0.22 + k))) * (1 - morto * 0.6)} />
            ))}
          </g>

          <Servidor cx={AX} cy={SA_Y} c={KIN.red} nasce={srvA} frame={frame} dim={morto * 0.55} />
          <Servidor cx={BX} cy={SB_Y} c={color} nasce={srvB} frame={frame} dim={0} luz={luz} />

          {leak.map((p, i) => (
            <g key={`a${i}`} opacity={p.o * (1 - morto * 0.62)}>
              <ellipse cx={p.x} cy={p.y} rx={17 * p.s} ry={30 * p.s} fill={KIN.red} fillOpacity={0.30} />
              <ellipse cx={p.x} cy={p.y} rx={9 * p.s} ry={17 * p.s} fill={KIN.red} fillOpacity={0.9} />
              <ellipse cx={p.x} cy={p.y} rx={5 * p.s} ry={10 * p.s} fill="#FFE3DF" />
            </g>
          ))}

          {held.map((p, i) => (
            <g key={`b${i}`} opacity={p.o}>
              {p.ping > 0.02 && (
                <circle cx={p.x} cy={p.y} r={12 + (1 - p.ping) * 34} fill="none"
                  stroke={color} strokeOpacity={p.ping * 0.95} strokeWidth={5} />
              )}
              <ellipse cx={p.x} cy={p.y} rx={21} ry={8.5} fill={color} fillOpacity={0.34}
                transform={`rotate(${p.deg} ${p.x} ${p.y})`} />
              <circle cx={p.x} cy={p.y} r={7.5} fill={color} fillOpacity={0.92} />
              <circle cx={p.x} cy={p.y} r={4} fill="#EAFBF1" />
            </g>
          ))}
        </svg>

        <Rotulo x={AX} y={BLK_Y} w={BLK_W + 60} fs={terFs} c={KIN.red} s={labT} dim={morto}>{terceiro}</Rotulo>
        <Rotulo x={AX} y={LAB_Y} w={720} fs={labFs} c={KIN.red} s={labA} dim={morto * 0.5}>{ladoA}</Rotulo>
        <Rotulo x={BX} y={LAB_Y} w={720} fs={labFs} c={color} s={labB} dim={0}>{ladoB}</Rotulo>

        {ver > 0.02 && (
          <div style={{
            position: "absolute", left: ST_W / 2, top: VER_Y, width: 1500, marginLeft: -750,
            textAlign: "center", color: KIN.gold, fontWeight: 800, fontSize: verFs,
            letterSpacing: 2, lineHeight: 1.1, whiteSpace: "nowrap",
            textShadow: `0 3px 16px rgba(0,0,0,0.95), 0 0 34px ${KIN.gold}66`,
            opacity: interpolate(ver, [0, 0.3], [0, 1], clamp),
            transform: `translateY(-50%) scale(${interpolate(ver, [0, 0.6, 1], [1.35, 0.97, 1])})`,
          }}>
            {veredito}
          </div>
        )}
      </div>

      <div style={{ position: "absolute", left: wx, top: wy }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[color, KIN.gold]}
          spread={atLeft ? 130 : 190} count={14} />
      </div>
      <Flash opacity={flash} color={color} at={`${wx}px ${wy}px`} />
    </AbsoluteFill>
  );
};

const Servidor: React.FC<{
  cx: number; cy: number; c: string; nasce: number; frame: number; dim: number; luz?: number;
}> = ({ cx, cy, c, nasce, frame, dim, luz = 0 }) => {
  const uh = (SRV_H - 16) / 3;
  return (
    <g opacity={interpolate(nasce, [0, 1], [0, 1]) * (1 - dim)}
       transform={`translate(${cx} ${cy}) scale(${interpolate(nasce, [0, 0.6, 1], [0.7, 1.06, 1])}) translate(${-cx} ${-cy})`}>
      {[0, 1, 2].map((i) => {
        const y = cy - SRV_H / 2 + i * (uh + 8);
        return (
          <g key={i}>
            <rect x={cx - SRV_W / 2} y={y} width={SRV_W} height={uh} rx={9}
              fill={c} fillOpacity={0.07 + luz * 0.06} />
            <rect x={cx - SRV_W / 2} y={y} width={SRV_W} height={uh} rx={9}
              fill="none" stroke={c} strokeOpacity={0.14 + luz * 0.1} strokeWidth={14} />
            <rect x={cx - SRV_W / 2} y={y} width={SRV_W} height={uh} rx={9}
              fill="none" stroke={c} strokeOpacity={0.9} strokeWidth={3.5} />
            {[0, 1].map((k) => (
              <circle key={k} cx={cx - SRV_W / 2 + 26 + k * 26} cy={y + uh / 2} r={6}
                fill={c} fillOpacity={0.35 + 0.6 * Math.abs(Math.sin(frame * 0.19 + i * 1.3 + k))} />
            ))}
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <rect key={`v${k}`} x={cx + 4 + k * 17} y={y + uh / 2 - 12} width={5} height={24} rx={2.5}
                fill={c} fillOpacity={0.4} />
            ))}
          </g>
        );
      })}
    </g>
  );
};

const Rotulo: React.FC<{
  x: number; y: number; w: number; fs: number; c: string; s: number; dim: number; children: string;
}> = ({ x, y, w, fs, c, s, dim, children }) => (
  <div style={{
    position: "absolute", left: x - w / 2, top: y, width: w, textAlign: "center",
    color: "#fff", fontWeight: 800, fontSize: fs, letterSpacing: 1.6, lineHeight: 1.12,
    textShadow: `0 2px 12px rgba(0,0,0,0.95), 0 0 26px ${c}66`,
    opacity: interpolate(s, [0, 1], [0, 1]) * (1 - dim * 0.55),
    transform: `translateY(-50%) scale(${interpolate(s, [0, 0.6, 1], [0.8, 1.05, 1])})`,
    filter: `grayscale(${dim * 0.8})`,
  }}>
    <span style={{
      display: "inline-block", padding: "6px 20px", borderRadius: 8, whiteSpace: "nowrap",
      borderBottom: `4px solid ${c}`, background: `${KIN.bg}AA`,
    }}>{children}</span>
  </div>
);

export const soberaniaDefaults: Props = {
  ladoA: "FERRAMENTA ALUGADA",
  ladoB: "SUA ESTRUTURA",
  terceiro: "SERVIDOR DELES",
  veredito: "OS DADOS SÃO SEUS.",
  impactFrame: 66,
  durF: 120,
  color: KIN.green,
  scrim: true,
  transparent: false,
  anchor: "center",
  scale: 1,
};

import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, cobre, countUp, Flash, KIN, OUT, PISO, Ricochet, Scrim, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const dividaSchema = z.object({
  promessa: z.string(),
  rotuloTraco: z.string(),
  rotuloCommits: z.string(),
  commits: z.number(),
  meses: z.number(),
  riscos: z.number(),
  durF: z.number(),
  impactFrame: z.number(),
  color: z.string(),
  colorTraco: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padLeft: z.number(),
  padTop: z.number(),
  escala: z.number(),
  scrim: z.number(),
});
type Props = z.infer<typeof dividaSchema>;

const BW = 510;
const BH = 535;
const EIXO_Y = 210;
const TRACO_W = 6;

export const MotionDividaDe48h: React.FC<Props> = ({
  promessa, rotuloTraco, rotuloCommits, commits, meses, riscos, durF, impactFrame,
  color, colorTraco, transparent, anchor, padLeft, padTop, escala, scrim,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 2 : 3.2, pulse: 0,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(10, durF - SAIDA);
  const op = interpolate(frame, [0, 6, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const prom = interpolate(frame, [1, 9], [0, 1], clamp);
  const eixo = interpolate(frame, [3, 11], [0, 1], clamp);
  const traco = interpolate(frame, [5, 12], [0, 1], clamp);

  const f2 = frame - impactFrame;
  const puxada = (t: number) => interpolate(t, [0, 15], [0, 1], { ...clamp, easing: OUT });
  const reguaW = (BW - 20) * puxada(f2);
  const velRegua = Math.max(0, (BW - 20) * (puxada(f2) - puxada(f2 - 1)));

  const conta = Math.round(countUp(frame, impactFrame + 2, 34, commits));
  const contaOp = interpolate(f2, [2, 10], [0, 1], clamp);
  const travou = f2 > 40;

  const fProm = Math.max(Math.round(PISO / escala), 29);
  const fTraco = Math.max(Math.round(PISO / escala), 34);
  const fNum = Math.max(Math.round(PISO / escala), 62);
  const fCom = Math.max(Math.round(PISO / escala), 29);

  const cx = ((padLeft + (BW * escala) / 2) / 1920) * 100;
  const cy = ((padTop + (BH * escala) / 2) / 1080) * 100;

  const halo = "0 0 3px #000, 0 0 12px rgba(0,0,0,0.96), 0 8px 24px rgba(0,0,0,0.96)";

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={color} />}
      {scrim > 0 && (
        <Scrim cx={cx} cy={cy}
          rx={cobre((BW * escala) / 2, 1920)} ry={cobre((BH * escala) / 2, 1080)}
          intensity={scrim * op} />
      )}
      <div style={{
        position: "absolute", left: padLeft, top: padTop, width: BW, height: BH,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${escala})`,
        transformOrigin: "top left", opacity: op, fontFamily: SANS,
      }}>
        <div style={{
          position: "absolute", left: 0, top: 0, width: BW, fontSize: fProm, fontWeight: 800,
          letterSpacing: 0.6, lineHeight: 1.16, color: "#D9DEE9", opacity: prom,
          transform: `translateY(${(1 - prom) * -10}px)`, textShadow: halo,
        }}>{promessa}</div>
        <div style={{
          position: "absolute", left: 0, top: 48, width: 120 * prom, height: 3,
          background: colorTraco, opacity: 0.85, boxShadow: `0 0 10px ${colorTraco}`,
        }} />

        <div style={{
          position: "absolute", left: 8, top: EIXO_Y + 46, width: (BW - 20) * eixo, height: 7,
          background: "rgba(200,208,222,0.20)", borderRadius: 4,
        }} />
        <div style={{
          position: "absolute", left: 8, top: EIXO_Y + 48, width: (BW - 20) * eixo, height: 2.5,
          background: "rgba(226,232,242,0.75)", borderRadius: 2,
        }} />

        <div style={{
          position: "absolute", left: 8, top: EIXO_Y + 12, width: TRACO_W, height: 40,
          background: colorTraco, borderRadius: 2, opacity: traco,
          boxShadow: `0 0 14px ${colorTraco}`,
        }} />
        <div style={{
          position: "absolute", left: 8 + TRACO_W / 2, top: EIXO_Y + 52, width: 1,
          height: 46 * traco, background: `${colorTraco}CC`,
        }} />
        <div style={{
          position: "absolute", left: 0, top: EIXO_Y + 100, fontSize: fTraco, fontWeight: 800,
          letterSpacing: -1, color: colorTraco, opacity: traco, whiteSpace: "nowrap",
          textShadow: halo,
        }}>{rotuloTraco}</div>

        {[1, 2, 3].map((g) => {
          const o = Math.min(0.4, velRegua / 60) / g;
          return o < 0.03 ? null : (
            <div key={`r${g}`} style={{
              position: "absolute", left: 8 + reguaW - g * velRegua * 0.55, top: EIXO_Y + 22,
              width: 5, height: 60, background: color, opacity: o,
            }} />
          );
        })}

        <div style={{
          position: "absolute", left: 8, top: EIXO_Y + 40, width: reguaW, height: 18,
          background: `linear-gradient(90deg, ${color}55, ${color}CC)`, borderRadius: 3,
          boxShadow: `0 0 20px ${color}66`,
        }} />
        {reguaW > 2 && (
          <div style={{
            position: "absolute", left: 8 + reguaW - 3, top: EIXO_Y + 22, width: 6, height: 54,
            background: "#fff", borderRadius: 2, boxShadow: `0 0 16px ${color}`,
            opacity: travou ? 0.35 : 1,
          }} />
        )}

        {Array.from({ length: meses }).map((_, i) => {
          const xi = 8 + ((i + 1) / meses) * (BW - 20);
          const nasceu = interpolate(f2 - 3 - i * 3, [0, 7], [0, 1], clamp);
          if (reguaW + 8 < xi - 4 || nasceu <= 0.02) return null;
          return (
            <div key={`m${i}`} style={{
              position: "absolute", left: xi, top: EIXO_Y + 58, width: 3,
              height: 26 * nasceu, background: color, opacity: 0.9 * nasceu,
              boxShadow: `0 0 8px ${color}AA`,
            }} />
          );
        })}

        {Array.from({ length: riscos }).map((_, i) => {

          const u = (i + 0.5) / riscos;
          const xi = 8 + Math.pow(u, 0.55) * (BW - 26);
          const t = spring({
            frame: f2 - 4 - Math.floor(u * 26) - (i % 3),
            fps, config: { damping: 17, mass: 0.4, stiffness: 150 },
          });
          if (t <= 0.01) return null;
          const h = 10 + ((i * 7) % 13);
          const y = interpolate(t, [0, 1], [EIXO_Y - 96, EIXO_Y + 34 - h], clamp);
          const o = interpolate(t, [0, 0.25, 1], [0, 0.95, travou ? 0.42 : 0.9], clamp);
          return (
            <div key={`c${i}`} style={{
              position: "absolute", left: xi, top: y, width: 2, height: h,
              background: color, opacity: o,
            }} />
          );
        })}

        <div style={{
          position: "absolute", left: 0, top: EIXO_Y + 190, fontSize: fNum, fontWeight: 800,
          letterSpacing: -3, lineHeight: 1, color: "#fff", opacity: contaOp,
          whiteSpace: "nowrap", textShadow: halo,
        }}>{conta.toLocaleString("pt-BR")}</div>
        <div style={{
          position: "absolute", left: 0, top: EIXO_Y + 190 + fNum + 8, fontSize: fCom,
          fontWeight: 800, letterSpacing: 3, color, opacity: contaOp * 0.95,
          whiteSpace: "nowrap", textShadow: halo,
        }}>{rotuloCommits}</div>

        <div style={{ position: "absolute", left: 20, top: EIXO_Y + 40 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[color, colorTraco]} count={10} spread={96} />
        </div>
      </div>
      <Flash opacity={flash * 0.6} color={color}
        at={`${((padLeft + 60 * escala) / 1920) * 100}% ${((padTop + EIXO_Y * escala) / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

export const dividaDefaults: Props = {
  promessa: "A PROMESSA DO MINUTO 0:07",
  rotuloTraco: "48 h",
  rotuloCommits: "COMMITS",
  commits: 2533,
  meses: 5,
  riscos: 54,
  durF: 100,
  impactFrame: 12,
  color: KIN.gold,
  colorTraco: KIN.red,
  transparent: true,
  anchor: "top",
  padLeft: 1380,
  padTop: 95,
  escala: 1,
  scrim: 0.84,
};

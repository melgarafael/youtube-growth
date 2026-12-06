import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, PISO, Ricochet, Scrim, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const commitCopiaSchema = z.object({
  linhaA: z.string(),
  linhaB: z.string(),
  rotuloRepo: z.string(),
  rotuloCopia: z.string(),
  quedas: z.array(z.number()),

  impactFrame: z.number(),
  durF: z.number(),
  color: z.string(),
  corCopia: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof commitCopiaSchema>;

const ST_W = 900, ST_H = 790;
const RP_X = 450, RP_Y = 140, RP_W = 520, RP_H = 150;
const CP_X = 450, CP_Y = 480, CP_W = 520, CP_H = 214;
const WY0 = RP_Y + RP_H / 2, WY1 = CP_Y - CP_H / 2;
const SEG_W = 448, SEG_H = 22, SEG_GAP = 7;
const SEG_BASE = CP_Y + CP_H / 2 - 24;
const CHAO_Y = CP_Y + CP_H / 2 + 15;
const DESCIDA = 4;

export const MotionCommitCaiNaSuaCopia: React.FC<Props> = ({
  linhaA, linhaB, rotuloRepo, rotuloCopia, quedas, impactFrame, durF, color, corCopia,
  transparent, anchor, padTop, padLeft, scrim, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.8 : 3.2, pulse: 0.05,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(10, durF - SAIDA);
  const op = interpolate(frame, [0, 6, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const nasce = (d: number) =>
    spring({ frame: frame - d, fps, config: { damping: 13, mass: 0.5, stiffness: 210 } });
  const vRepo = nasce(0);
  const vCopia = nasce(3);
  const vTxtA = nasce(3);
  const vTxtB = nasce(6);

  const S = escala;
  const OX = atTop ? padLeft : (1920 - ST_W) / 2;
  const OY = atTop ? padTop : (1080 - ST_H) / 2;

  const QUEDA = 11;
  const voos = quedas.map((land, i) => {
    const t = interpolate(frame, [land - QUEDA, land], [0, 1], { ...clamp, easing: SUCK });
    const engole = interpolate(frame - land, [0, 5], [0, 1], clamp);
    const vivo = frame >= land - QUEDA - 2 && frame < land + 6;
    const y = interpolate(t, [0, 1], [-100, RP_Y - RP_H / 2 + 10]) + engole * 34;
    const vel = t < 1 ? interpolate(frame, [land - QUEDA, land - 1], [0, 26], clamp) : 0;
    return {
      i, y, vivo, t,
      x: RP_X + ((i % 3) - 1) * 96,

      esticar: 1 + (t < 1 ? vel / 30 : 0),
      op: interpolate(t, [0, 0.12], [0, 1], clamp) * (1 - engole),
      encolhe: 1 - engole * 0.72,

      baque: interpolate(frame - land, [0, 3, 12], [0, 1, 0], clamp),
    };
  });
  const baqueRepo = Math.max(0, ...voos.map((v) => v.baque));

  const descidas = quedas
    .map((land) => interpolate(frame, [land, land + DESCIDA], [0, 1], clamp))
    .filter((u) => u > 0 && u < 1);

  const segs = quedas.map((land, k) => ({
    k,
    v: spring({ frame: frame - (land + DESCIDA), fps, config: { damping: 11, mass: 0.45, stiffness: 240 } }),
  }));
  const acesa = segs.filter((s) => s.v > 0.02).length;

  const luz = spring({ frame: frame - impactFrame + 2, fps, config: { damping: 10, mass: 0.4, stiffness: 250 } })
    * interpolate(frame - impactFrame, [5, 26], [1, 0.5], clamp);

  const fsRepo = fit(rotuloRepo.length, RP_W - 40, PISO + 4, 38, 0.60);
  const fsCopia = fit(rotuloCopia.length, CP_W - 40, PISO + 4, 38, 0.60);
  const fsA = fit(linhaA.length, ST_W - 20, 32, 44, 0.54);
  const fsB = fit(linhaB.length, ST_W - 20, 34, 56, 0.56);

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
        <Scrim cx={scx} cy={scy} rx={(ST_W * S * 1.15 / 1920) * 100} ry={(ST_H * S * 1.15 / 1080) * 100}
          intensity={scrim} />
      )}

      <div style={{
        position: "absolute", left: OX, top: OY, width: ST_W, height: ST_H,
        transform: `scale(${S * (1 + pulse)})`, transformOrigin: "top left",
      }}>
        <svg width={ST_W} height={ST_H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <g opacity={interpolate(vCopia, [0, 1], [0, 1])}>
            <line x1={RP_X} y1={WY0} x2={RP_X} y2={WY1} stroke={KIN.grid} strokeWidth={16}
              strokeOpacity={0.55} strokeLinecap="round" />
            <line x1={RP_X} y1={WY0} x2={RP_X} y2={WY1} stroke={KIN.grid} strokeWidth={3}
              strokeOpacity={0.95} />
            {descidas.map((u, i) => (
              <g key={i}>
                <circle cx={RP_X} cy={WY0 + u * (WY1 - WY0)} r={26} fill={corCopia} fillOpacity={0.20} />
                <circle cx={RP_X} cy={WY0 + u * (WY1 - WY0)} r={11} fill={corCopia} fillOpacity={0.95} />
              </g>
            ))}
          </g>

          <g opacity={interpolate(vRepo, [0, 1], [0, 1])}
             transform={`translate(${RP_X} ${RP_Y}) scale(${interpolate(vRepo, [0, 0.6, 1], [0.80, 1.05, 1])} ${interpolate(vRepo, [0, 0.6, 1], [0.80, 1.05, 1]) * (1 - baqueRepo * 0.045)}) translate(${-RP_X} ${-RP_Y})`}>
            <rect x={RP_X - RP_W / 2} y={RP_Y - RP_H / 2} width={RP_W} height={RP_H} rx={16}
              fill={color} fillOpacity={0.05 + baqueRepo * 0.05} />
            <rect x={RP_X - RP_W / 2} y={RP_Y - RP_H / 2} width={RP_W} height={RP_H} rx={16}
              fill="none" stroke={color} strokeOpacity={0.14 + baqueRepo * 0.16} strokeWidth={18} />
            <rect x={RP_X - RP_W / 2} y={RP_Y - RP_H / 2} width={RP_W} height={RP_H} rx={16}
              fill="none" stroke={color} strokeOpacity={0.92} strokeWidth={3.5} />
            <rect x={RP_X - 62} y={RP_Y - RP_H / 2 - 5} width={124} height={10} rx={5}
              fill={color} fillOpacity={0.45 + baqueRepo * 0.55} />
          </g>

          {voos.map((v) => (!v.vivo ? null : (
            <g key={v.i} opacity={v.op}
               transform={`translate(${v.x} ${v.y}) scale(${v.encolhe} ${v.esticar * v.encolhe})`}>
              <rect x={-19} y={-19} width={38} height={38} rx={9} fill={KIN.bg} fillOpacity={0.85} />
              <rect x={-19} y={-19} width={38} height={38} rx={9} fill="none" stroke={corCopia}
                strokeOpacity={0.9} strokeWidth={3} />
              <circle cx={0} cy={0} r={7} fill={corCopia} />
            </g>
          )))}

          <g opacity={interpolate(vCopia, [0, 1], [0, 1])}>
            <line x1={CP_X - CP_W / 2 - 40} y1={CHAO_Y} x2={CP_X + CP_W / 2 + 40} y2={CHAO_Y}
              stroke={corCopia} strokeOpacity={0.10 + acesa * 0.05} strokeWidth={14} strokeLinecap="round" />
            <line x1={CP_X - CP_W / 2 - 40} y1={CHAO_Y} x2={CP_X + CP_W / 2 + 40} y2={CHAO_Y}
              stroke={corCopia} strokeOpacity={0.5 + acesa * 0.1} strokeWidth={3} strokeLinecap="round" />
          </g>

          <g opacity={interpolate(vCopia, [0, 1], [0, 1])}
             transform={`translate(${CP_X} ${CP_Y}) scale(${interpolate(vCopia, [0, 0.6, 1], [0.80, 1.05, 1]) * (1 + luz * 0.03)}) translate(${-CP_X} ${-CP_Y})`}>
            <rect x={CP_X - CP_W / 2} y={CP_Y - CP_H / 2} width={CP_W} height={CP_H} rx={16}
              fill={corCopia} fillOpacity={0.03 + acesa * 0.014 + luz * 0.10} />
            <rect x={CP_X - CP_W / 2} y={CP_Y - CP_H / 2} width={CP_W} height={CP_H} rx={16}
              fill="none" stroke={corCopia} strokeOpacity={0.08 + acesa * 0.035 + luz * 0.24}
              strokeWidth={18 + luz * 22} />
            <rect x={CP_X - CP_W / 2} y={CP_Y - CP_H / 2} width={CP_W} height={CP_H} rx={16}
              fill="none" stroke={corCopia} strokeOpacity={Math.min(1, 0.34 + acesa * 0.12 + luz * 0.5)}
              strokeWidth={3.5 + luz * 4} />
            <rect x={CP_X - CP_W / 2} y={CP_Y - CP_H / 2} width={CP_W} height={CP_H} rx={16}
              fill="none" stroke="#EAFBF1" strokeOpacity={0.18 + luz * 0.45} strokeWidth={2.5}
              strokeDasharray="44 200" strokeDashoffset={-frame * 5} />
            {segs.map((s) => {
              if (s.v <= 0.01) return null;
              const y = SEG_BASE - s.k * (SEG_H + SEG_GAP);
              const w = SEG_W * interpolate(s.v, [0, 0.55, 1], [0.15, 1.04, 1], clamp);
              return (
                <g key={s.k}>
                  <rect x={CP_X - w / 2} y={y - SEG_H / 2} width={w} height={SEG_H} rx={5}
                    fill={corCopia} fillOpacity={0.16} />
                  <rect x={CP_X - w / 2} y={y - SEG_H / 2} width={w} height={SEG_H} rx={5}
                    fill="none" stroke={corCopia} strokeWidth={2.5}
                    strokeOpacity={0.55 + 0.42 * Math.max(0, 1 - (frame - (quedas[s.k] + DESCIDA)) / 10)} />
                </g>
              );
            })}
          </g>
        </svg>

        <Rotulo x={RP_X} y={RP_Y} fs={fsRepo} c={color} v={vRepo} w={RP_W - 30}>{rotuloRepo}</Rotulo>
        <Rotulo x={CP_X} y={CP_Y - CP_H / 2 + 40} fs={fsCopia} c={corCopia} v={vCopia} w={CP_W - 30}
          glow={acesa}>{rotuloCopia}</Rotulo>

        <Linha y={668} fs={fsA} v={vTxtA} cor="#EDEDF2" peso={700} w={ST_W}>{linhaA}</Linha>
        <Linha y={732} fs={fsB} v={vTxtB} cor={corCopia} peso={800} w={ST_W}
          punch={interpolate(frame - impactFrame, [0, 4, 14], [0, 1, 0], clamp)}>{linhaB}</Linha>

        <div style={{ position: "absolute", left: CP_X, top: CP_Y }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corCopia, "#fff"]}
            spread={190} count={12} />
        </div>
      </div>

      <Flash opacity={flash} color={corCopia}
        at={`${((OX + CP_X * S) / 1920) * 100}% ${((OY + CP_Y * S) / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

const Rotulo: React.FC<{
  x: number; y: number; fs: number; c: string; v: number; w: number; glow?: number; children: string;
}> = ({ x, y, fs, c, v, w, glow = 0, children }) => (
  <div style={{
    position: "absolute", left: x - w / 2, top: y, width: w, textAlign: "center",
    color: "#fff", fontWeight: 800, fontSize: fs, letterSpacing: 1.4, lineHeight: 1.1,
    textShadow: `0 2px 10px rgba(0,0,0,0.95), 0 0 ${18 + glow * 6}px ${c}${glow > 0 ? "99" : "55"}`,
    opacity: interpolate(v, [0, 1], [0, 1]) * (glow === 0 ? 1 : 0.55 + Math.min(1, glow / 4) * 0.45),
    transform: `translateY(-50%) scale(${interpolate(v, [0, 0.6, 1], [0.82, 1.05, 1])})`,
    whiteSpace: "nowrap",
  }}>{children}</div>
);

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

export const commitCopiaDefaults: Props = {
  linhaA: "o dev novo não trabalha pra mim",
  linhaB: "trabalha no sistema que já é seu",
  rotuloRepo: "REPOSITÓRIO PÚBLICO",
  rotuloCopia: "A SUA CÓPIA",
  quedas: [2, 8, 44, 72, 98],
  impactFrame: 12,
  durF: 120,
  color: KIN.gold,
  corCopia: KIN.green,
  transparent: true,
  anchor: "top",
  padTop: 172,
  padLeft: 90,
  scrim: 0.9,
  escala: 1,
};

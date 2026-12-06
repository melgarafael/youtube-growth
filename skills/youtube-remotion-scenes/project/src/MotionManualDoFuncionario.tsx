import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, countUp, fit, Flash, KIN, Ricochet, Scrim, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const manualFuncSchema = z.object({
  valor: z.number(),
  teto: z.number(),
  unidade: z.string(),
  linhaB: z.string(),
  headers: z.array(z.string()),
  folhas: z.number(),
  impactFrame: z.number(),
  durF: z.number(),
  color: z.string(),
  corRegua: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof manualFuncSchema>;

const ST_W = 900, ST_H = 550;
const PX0 = 34, PW = 466;
const BASE_Y = 432;
const FH = 44;
const CX = 556;
const REG_X0 = CX, REG_X1 = 872, REG_Y = 262, REG_H = 30;

export const MotionManualDoFuncionario: React.FC<Props> = ({
  valor, teto, unidade, linhaB, headers, folhas, impactFrame, durF, color, corRegua,
  transparent, anchor, padTop, padLeft, scrim, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.8 : 3.2, pulse: 0.04,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(10, durF - SAIDA);
  const op = interpolate(frame, [0, 6, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const nasce = (d: number) =>
    spring({ frame: frame - d, fps, config: { damping: 13, mass: 0.5, stiffness: 210 } });
  const vBase = nasce(0);
  const vNum = nasce(1);
  const vReg = nasce(4);
  const vTxt = nasce(7);

  const S = escala;
  const OX = atTop ? padLeft : (1920 - ST_W * S) / 2;
  const OY = atTop ? padTop : (1080 - ST_H * S) / 2;

  const val = Math.round(countUp(frame, 1, Math.max(8, impactFrame - 1), valor));
  const numPunch = interpolate(
    spring({ frame: frame - impactFrame, fps, config: { damping: 10, mass: 0.5, stiffness: 230 } }),
    [0, 0.45, 1], [0, 0.13, 0], { extrapolateLeft: "clamp" });

  const chapas = Array.from({ length: folhas }, (_, i) => {
    const d = i * 1.3;
    const v = spring({ frame: frame - d, fps, config: { damping: 14, mass: 0.6, stiffness: 190 } });
    const yFinal = BASE_Y - (i + 1) * FH;
    return {
      i, v,
      y: interpolate(v, [0, 1], [yFinal - 300, yFinal], clamp),
      rot: interpolate(v, [0, 1], [(i % 2 ? -7 : 7), (i % 2 ? -0.9 : 0.9)], clamp),
      dx: interpolate(v, [0, 1], [(i % 2 ? 44 : -44), (i % 2 ? 7 : -7)], clamp),
      op: interpolate(v, [0, 0.14], [0, 1], clamp),

      esticar: 1 + Math.max(0, 1 - v) * 0.5 * (v > 0.02 ? 1 : 0),

      escrito: interpolate(frame - d, [12, 12 + 26 + i * 2], [0, 1], clamp),
    };
  });
  const pousadas = chapas.filter((c) => c.v > 0.5).length;

  const afunda = interpolate(pousadas, [0, folhas], [0, 12], clamp)
    + interpolate(frame - impactFrame, [0, 5, 34], [0, 9, 4], clamp);
  const baque = interpolate(frame - impactFrame, [0, 4, 18], [0, 1, 0], clamp);

  const frac = Math.min(1, valor / Math.max(1, teto));
  const ench = interpolate(frame, [3, impactFrame + 4], [0, 1], clamp) * frac;
  const tremor = interpolate(frame - impactFrame, [0, 3, 12], [0, 1, 0], clamp);

  const brilhoTeto = interpolate(frame, [46, 54, 66], [0, 1, 0], clamp);

  const fsHead = 30;
  const fsNum = 96;
  const fsSub = fit((`/ ${teto.toLocaleString("pt-BR")} ${unidade}`).length, 320, 28, 34, 0.55);
  const fsB = fit(linhaB.length, ST_W - 20, 30, 40, 0.53);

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
        <Scrim cx={scx} cy={scy} rx={(ST_W * S * 1.18 / 1920) * 100} ry={(ST_H * S * 1.3 / 1080) * 100}
          intensity={scrim} />
      )}

      <div style={{
        position: "absolute", left: OX, top: OY, width: ST_W, height: ST_H,
        transform: `scale(${S * (1 + pulse)})`, transformOrigin: "top left",
      }}>
        <svg width={ST_W} height={ST_H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <ellipse cx={PX0 + PW / 2} cy={BASE_Y + 46 + afunda} rx={PW / 2 + 30 + pousadas * 3}
            ry={16 + pousadas * 1.1} fill="#000" fillOpacity={0.16 + pousadas * 0.03}
            opacity={interpolate(vBase, [0, 1], [0, 1])} />

          <g opacity={interpolate(vBase, [0, 1], [0, 1])}>
            <rect x={PX0 - 22} y={BASE_Y + afunda} width={PW + 44} height={26 - baque * 7} rx={8}
              fill={KIN.ink} fillOpacity={0.14} />
            <rect x={PX0 - 22} y={BASE_Y + afunda} width={PW + 44} height={26 - baque * 7} rx={8}
              fill="none" stroke={KIN.ink} strokeOpacity={0.75 + baque * 0.25} strokeWidth={3.5} />
          </g>

          {chapas.map((c) => (c.op <= 0.01 ? null : (
            <g key={c.i} opacity={c.op}
               transform={`translate(${PX0 + PW / 2 + c.dx} ${c.y + afunda + FH / 2}) rotate(${c.rot}) scale(1 ${c.esticar}) translate(${-(PX0 + PW / 2)} ${-(c.y + afunda + FH / 2)})`}>
              <rect x={PX0} y={c.y + afunda} width={PW} height={FH} rx={5}
                fill={color} fillOpacity={0.06} />
              <rect x={PX0} y={c.y + afunda} width={PW} height={FH} rx={5}
                fill="none" stroke={color} strokeOpacity={0.82} strokeWidth={2.5} />
              {!headers[c.i] && (
                <>
                  <rect x={PX0 + 22} y={c.y + afunda + 13} width={(PW - 120) * c.escrito} height={6} rx={3}
                    fill={color} fillOpacity={0.5} />
                  <rect x={PX0 + 22} y={c.y + afunda + 26} width={(PW - 220) * c.escrito} height={6} rx={3}
                    fill={color} fillOpacity={0.32} />
                </>
              )}
            </g>
          )))}

          <g opacity={interpolate(vReg, [0, 1], [0, 1])}
             transform={`translate(0 ${tremor * 3 * Math.sin(frame * 2.3)})`}>
            <rect x={REG_X0} y={REG_Y} width={REG_X1 - REG_X0} height={REG_H} rx={REG_H / 2}
              fill={corRegua} fillOpacity={0.07} />
            <rect x={REG_X0} y={REG_Y} width={REG_X1 - REG_X0} height={REG_H} rx={REG_H / 2}
              fill="none" stroke={corRegua} strokeOpacity={0.35} strokeWidth={2.5} />
            <rect x={REG_X0} y={REG_Y} width={(REG_X1 - REG_X0) * ench} height={REG_H} rx={REG_H / 2}
              fill={corRegua} fillOpacity={0.55} />
            <rect x={REG_X0 + (REG_X1 - REG_X0) * ench - 5} y={REG_Y - 5} width={5} height={REG_H + 10} rx={2.5}
              fill="#EAFBF1" fillOpacity={0.5 + 0.5 * Math.abs(Math.sin(frame * 0.16))} />
            <rect x={REG_X1 + 3} y={REG_Y - 16} width={6} height={REG_H + 32} rx={3}
              fill={KIN.ink} fillOpacity={0.7 + brilhoTeto * 0.3} />
            <rect x={REG_X1 + 3} y={REG_Y - 16} width={6} height={REG_H + 32} rx={3}
              fill="#fff" fillOpacity={brilhoTeto * 0.75} />
          </g>
        </svg>

        {chapas.map((c) => (!headers[c.i] || c.op <= 0.01 ? null : (
          <div key={`h${c.i}`} style={{
            position: "absolute", left: PX0 + 24 + c.dx, top: c.y + afunda + FH / 2,
            transform: `translateY(-50%) rotate(${c.rot}deg)`, transformOrigin: "left center",
            color: "#fff", fontWeight: 800, fontSize: fsHead, letterSpacing: 0.6,
            whiteSpace: "nowrap", opacity: c.op,
            textShadow: `0 2px 10px rgba(0,0,0,0.95), 0 0 20px ${color}66`,
          }}>{headers[c.i]}</div>
        )))}

        <div style={{
          position: "absolute", left: CX, top: 118, transformOrigin: "left center",
          transform: `translateY(-50%) scale(${interpolate(vNum, [0, 0.6, 1], [0.7, 1.06, 1]) * (1 + numPunch)})`,
          opacity: interpolate(vNum, [0, 0.4], [0, 1], clamp),
          color, fontWeight: 800, fontSize: fsNum, lineHeight: 1, letterSpacing: -3,
          whiteSpace: "nowrap",
          textShadow: `0 0 3px #000, 0 0 14px rgba(0,0,0,0.9), 0 8px 26px rgba(0,0,0,0.9)`,
        }}>{val.toLocaleString("pt-BR")}</div>
        <div style={{
          position: "absolute", left: CX, top: 196, transformOrigin: "left center",
          transform: `translateY(-50%) translateX(${interpolate(vNum, [0, 1], [-18, 0])}px)`,
          opacity: interpolate(vNum, [0, 1], [0, 1]),
          color: "#EDEDF2", fontWeight: 700, fontSize: fsSub, whiteSpace: "nowrap",
          textShadow: "0 0 2px #000, 0 0 7px rgba(0,0,0,0.95), 0 5px 16px rgba(0,0,0,0.95)",
        }}>{`/ ${teto.toLocaleString("pt-BR")} ${unidade}`}</div>

        <div style={{
          position: "absolute", left: 0, top: 500, width: ST_W, textAlign: "left",
          color: "#EDEDF2", fontWeight: 700, fontSize: fsB, lineHeight: 1.08,
          opacity: interpolate(vTxt, [0, 1], [0, 1]),
          transform: `translateY(-50%) translateX(${interpolate(vTxt, [0, 1], [-24, 0])}px)`,
          transformOrigin: "left center",
          textShadow: "0 0 2px #000, 0 0 7px rgba(0,0,0,0.95), 0 6px 20px rgba(0,0,0,0.95)",
        }}>{linhaB}</div>

        <div style={{ position: "absolute", left: PX0 + PW / 2, top: BASE_Y }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[color, "#fff"]}
            spread={170} count={12} />
        </div>
      </div>

      <Flash opacity={flash} color={color}
        at={`${((OX + (PX0 + PW / 2) * S) / 1920) * 100}% ${((OY + BASE_Y * S) / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

export const manualFuncDefaults: Props = {
  valor: 16714,
  teto: 20000,
  unidade: "caracteres",
  linhaB: "≈ 9 páginas escritas antes do primeiro cliente",

  headers: [],
  folhas: 9,
  impactFrame: 12,
  durF: 102,
  color: KIN.gold,
  corRegua: KIN.cyan,
  transparent: true,
  anchor: "top",
  padTop: 172,
  padLeft: 90,
  scrim: 0.9,
  escala: 1,
};

import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, PISO, Ricochet, Scrim, SNAP, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const maquinaQueNaoDormeSchema = z.object({
  durF: z.number(),
  impactFrame: z.number(),
  rotuloLocal: z.string(),
  selo: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof maquinaQueNaoDormeSchema>;

const GRAVIDADE = Easing.in(Easing.quad);

const q = (p0: [number, number], c: [number, number], p1: [number, number], t: number): [number, number] => [
  (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p1[0],
  (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p1[1],
];

export const MotionMaquinaQueNaoDorme: React.FC<Props> = ({
  durF, impactFrame, rotuloLocal, selo, transparent, anchor, padTop, padLeft, scrim, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: atTop ? 2.4 : 3.4, pulse: 0 });

  const piso = (px: number) => Math.max(PISO / Math.max(0.4, escala), px);
  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const op = interpolate(frame, [0, 5, durF - SAIDA, durF], [0, 1, 1, 0], clamp);

  const DX = padLeft;

  const HINGE: [number, number] = [640 + DX, padTop + 300];
  const BASE_Y = HINGE[1];
  const RACK_X = 1040 + DX, RACK_Y = padTop + 104, RACK_W = 184, RACK_H = 226;
  const RACK_CX = RACK_X + RACK_W / 2;
  const PLUG_RACK: [number, number] = [RACK_X, RACK_Y + RACK_H * 0.62];

  const nasce = (d: number) => spring({ frame: frame - d, fps, config: { damping: 13, mass: 0.5, stiffness: 175 } });
  const eNote = nasce(0), eRack = nasce(4);

  const queda = interpolate(frame - impactFrame, [0, 7], [0, 1], { ...clamp, easing: GRAVIDADE });
  const repique = interpolate(frame - impactFrame, [7, 10, 14], [0, 5, 0], clamp);
  const tampa = 100 * (1 - queda) + repique;
  const luz = interpolate(frame - impactFrame, [0, 5], [1, 0], clamp);

  const solta = spring({ frame: frame - impactFrame - 1, fps, config: { damping: 9, mass: 1.1, stiffness: 120 } });
  const bal = solta > 0.02 ? Math.sin((frame - impactFrame) * 0.21) * 13 * (1 - Math.min(1, solta * 0.55)) + Math.sin((frame - impactFrame) * 0.12) * 7 : 0;

  const P0: [number, number] = [
    interpolate(solta, [0, 1], [672 + DX, 620 + DX], clamp) + bal,
    interpolate(solta, [0, 1], [BASE_Y - 4, padTop + 440], clamp),
  ];
  const CTRL: [number, number] = [
    interpolate(solta, [0, 1], [856 + DX, 700 + DX], clamp),
    interpolate(solta, [0, 1], [BASE_Y + 66, padTop + 380], clamp),
  ];
  const cabo = `M ${P0[0]},${P0[1]} Q ${CTRL[0]},${CTRL[1]} ${PLUG_RACK[0]},${PLUG_RACK[1]}`;

  const vivo = frame < impactFrame;
  const per = vivo ? 22 : 17;
  const fase = ((frame % per) / per);
  const t = vivo ? (fase < 0.5 ? fase * 2 : (1 - fase) * 2) : 0;
  const pulsoPos = q(P0, CTRL, PLUG_RACK, t);
  const bat = Math.pow(Math.max(0, Math.sin((frame / per) * Math.PI * 2)), 3);
  const forca = vivo ? 0.5 : 1;

  const eSelo = spring({ frame: frame - impactFrame - 8, fps, config: { damping: 11, mass: 0.5, stiffness: 210 } });

  const halo = "0 0 3px #000, 0 0 10px rgba(0,0,0,0.95), 0 6px 18px rgba(0,0,0,0.92)";
  const st = (c: string, w: number) => ({ stroke: c, strokeWidth: w, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const });
  const morto = KIN.ink;
  const corNote = luz > 0.5 ? KIN.cyan : morto;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={KIN.gold} />}
      {scrim > 0 && (
        <>
          <Scrim cx={((830 + DX) / 1920) * 100} cy={((padTop + 210) / 1080) * 100} rx={50} ry={34} intensity={scrim * op} />
          <Scrim cx={((RACK_CX + DX) / 1920) * 100} cy={((RACK_Y + RACK_H + 74) / 1080) * 100} rx={24} ry={10} intensity={scrim * op} />
        </>
      )}

      <AbsoluteFill style={{ opacity: op, transform: `translate(${shakeX}px, ${shakeY}px) scale(${escala})`, transformOrigin: "43% 36%" }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0 }}>
          <g opacity={interpolate(nasce(6), [0, 0.4], [0, 1], clamp)}>
            <path d={cabo} {...st(luz > 0.5 ? KIN.cyan : morto, 15)} opacity={0.15} />
            <path d={cabo} {...st(luz > 0.5 ? KIN.cyan : morto, 3.4)} opacity={luz > 0.5 ? 0.95 : 0.5} />
            <circle cx={P0[0]} cy={P0[1]} r={11} fill="none" stroke={luz > 0.5 ? KIN.cyan : morto}
              strokeWidth={3.4} opacity={luz > 0.5 ? 0.95 : 0.6} />
          </g>

          <g opacity={interpolate(eNote, [0, 0.35], [0, 1], clamp)}
            transform={`translate(${HINGE[0]}, ${HINGE[1]}) scale(${interpolate(eNote, [0, 0.6, 1], [0.78, 1.05, 1], clamp)}) translate(${-HINGE[0]}, ${-HINGE[1]})`}>
            <rect x={HINGE[0] - 320} y={BASE_Y} width={320} height={26} rx={8} {...st(corNote, 4)} />
            <rect x={HINGE[0] - 284} y={BASE_Y + 7} width={248} height={11} rx={4} {...st(corNote, 2.2)} opacity={0.45} />
            <path d={`M ${HINGE[0] - 336},${BASE_Y + 34} L ${HINGE[0] + 14},${BASE_Y + 34}`} {...st(corNote, 3.4)} opacity={0.32} />
            <g transform={`rotate(${tampa}, ${HINGE[0]}, ${HINGE[1]})`}>
              <rect x={HINGE[0] - 290} y={BASE_Y - 24} width={290} height={24} rx={8} {...st(corNote, 4)} />
              <rect x={HINGE[0] - 272} y={BASE_Y - 18} width={252} height={13} rx={4}
                fill={KIN.cyan} opacity={0.75 * luz} />
              <rect x={HINGE[0] - 272} y={BASE_Y - 18} width={252} height={13} rx={4}
                fill="none" stroke={KIN.cyan} strokeWidth={9} opacity={0.3 * luz} />
            </g>
          </g>

          <g opacity={interpolate(eRack, [0, 0.35], [0, 1], clamp)}
            transform={`translate(${RACK_CX}, ${RACK_Y + RACK_H / 2}) scale(${interpolate(eRack, [0, 0.6, 1], [0.76, 1.06, 1], clamp) * (1 + bat * 0.03 * forca)}) translate(${-RACK_CX}, ${-(RACK_Y + RACK_H / 2)})`}>
            <rect x={RACK_X} y={RACK_Y} width={RACK_W} height={RACK_H} rx={12} {...st(KIN.gold, 12)} opacity={0.1 + bat * 0.14 * forca} />
            <rect x={RACK_X} y={RACK_Y} width={RACK_W} height={RACK_H} rx={12} {...st(KIN.gold, 3.6)} />
            {[0, 1, 2, 3].map((i) => {
              const y = RACK_Y + 26 + i * 48;
              const on = Math.pow(Math.max(0, Math.sin((frame / per) * Math.PI * 2 - i * 0.55)), 3);
              return (
                <g key={i}>
                  <rect x={RACK_X + 18} y={y} width={RACK_W - 36} height={30} rx={5} {...st(KIN.gold, 2.4)} opacity={0.5} />
                  <circle cx={RACK_X + 36} cy={y + 15} r={7} fill={KIN.gold} opacity={0.25 + on * 0.75 * forca} />
                  <path d={`M ${RACK_X + 58},${y + 15} L ${RACK_W + RACK_X - 30},${y + 15}`}
                    {...st(KIN.gold, 3)} opacity={0.18 + on * 0.5 * forca} />
                </g>
              );
            })}
            <circle cx={PLUG_RACK[0]} cy={PLUG_RACK[1]} r={10} fill="none" stroke={KIN.gold} strokeWidth={3.4} />
          </g>

          {vivo && (
            <circle cx={pulsoPos[0]} cy={pulsoPos[1]} r={9} fill={KIN.cyan} opacity={0.95}>
            </circle>
          )}
        </svg>

        <div style={{
          position: "absolute", left: HINGE[0] - 320, top: BASE_Y + 62, width: 320, textAlign: "center",
          fontFamily: SANS, fontWeight: 800, fontSize: piso(40), color: luz > 0.5 ? "#fff" : morto,
          textShadow: halo, opacity: interpolate(eNote, [0, 0.5], [0, 1], clamp) * (luz > 0.5 ? 1 : 0.72),
          whiteSpace: "nowrap",
        }}>{rotuloLocal}</div>

        <div style={{
          position: "absolute", left: RACK_CX - 400, top: RACK_Y + RACK_H + 50, width: 800, textAlign: "center",
          fontFamily: SANS, fontWeight: 800, fontSize: piso(42), color: KIN.gold,
          textShadow: halo, whiteSpace: "nowrap", letterSpacing: 0.2,
          opacity: interpolate(eSelo, [0, 0.3], [0, 1], clamp),
          transform: `scale(${interpolate(eSelo, [0, 0.55, 1], [0.7, 1.07, 1], clamp)})`,
        }}>{selo}</div>

        <div style={{ position: "absolute", left: HINGE[0] - 150, top: BASE_Y - 10 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.cyan, KIN.ink]} count={9} spread={100} />
        </div>
      </AbsoluteFill>
      <Flash opacity={flash} color={KIN.cyan} at={`${((HINGE[0] - 150) / 1920) * 100}% ${(BASE_Y / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

export const maquinaQueNaoDormeDefaults: Props = {
  durF: 75,
  impactFrame: 12,
  rotuloLocal: "sua máquina",
  selo: "24/7 — não desliga com você",
  transparent: true,
  anchor: "top",
  padTop: 176,
  padLeft: 0,
  scrim: 0.86,
  escala: 1,
};

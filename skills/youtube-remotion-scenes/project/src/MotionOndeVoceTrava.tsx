import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, Ricochet, Scrim, SNAP, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const ondeTravaSchema = z.object({
  linhaA: z.string(),
  linhaB: z.string(),
  raiaIA: z.string(),
  raiaManual: z.string(),
  impactFrame: z.number(),
  durF: z.number(),
  corIA: z.string(),
  corManual: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof ondeTravaSchema>;

const ST_W = 1760, ST_H = 880;
const X0 = 96, X1 = 1690;
const Y_IA = 300, Y_MAN = 556;
const G = [530, 1010, 1470];
const MEIA = 96;
const RAIO = 26;

const KF_F = [0, 11, 14, 30, 42, 47, 64, 76, 81, 112];
const KF_X = [X0, G[0] - 60, G[0] + 60, G[1] - 60, G[1] - 60, G[1] + 60, G[2] - 60, G[2] - 60, G[2] + 60, X1];

const ABRE = [12, 45, 79];

const PERG = [[2, 11], [34, 44], [68, 78]];

export const MotionOndeVoceTrava: React.FC<Props> = ({
  linhaA, linhaB, raiaIA, raiaManual, impactFrame, durF, corIA, corManual,
  transparent, anchor, padTop, padLeft, scrim, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.8 : 3.6, pulse: 0.05,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(10, durF - SAIDA);
  const op = interpolate(frame, [0, 6, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const nasce = (d: number) =>
    spring({ frame: frame - d, fps, config: { damping: 13, mass: 0.5, stiffness: 220 } });
  const vPista = nasce(0);
  const vTxtA = nasce(3);
  const vTxtB = nasce(7);

  const S = escala;
  const OX = atTop ? padLeft : (1920 - ST_W * S) / 2;
  const OY = atTop ? padTop : (1080 - ST_H * S) / 2;

  const xIA = interpolate(frame, KF_F, KF_X, clamp);
  const xIAant = interpolate(frame - 1, KF_F, KF_X, clamp);
  const vIA = Math.abs(xIA - xIAant);

  const CHEGA_MAN = 5;

  const xMAN = interpolate(frame, [0, CHEGA_MAN], [X0, G[0] - 58], { ...clamp, easing: OUT });
  const vMAN = frame <= CHEGA_MAN ? Math.max(0, xMAN - interpolate(frame - 1, [0, CHEGA_MAN], [X0, G[0] - 58], { ...clamp, easing: OUT })) : 0;

  const rastroMan = interpolate(frame, [CHEGA_MAN + 6, CHEGA_MAN + 50], [1, 0], clamp);

  const tenta = interpolate(frame, [CHEGA_MAN - 2, CHEGA_MAN + 2], [0, 1], clamp);
  const morto = interpolate(frame - impactFrame, [0, 16], [0, 1], clamp);

  const bif = spring({ frame: frame - impactFrame + 2, fps, config: { damping: 10, mass: 0.4, stiffness: 250 } })
    * interpolate(frame - impactFrame, [6, 30], [1, 0.5], clamp);

  const fsRaia = Math.max(40, Math.ceil(30 / escala));
  const fsA = fit(linhaA.length, ST_W - 60, 40, 60, 0.55);
  const fsB = fit(linhaB.length, ST_W - 60, 46, 82, 0.58);

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg,
      fontFamily: SANS, opacity: op,
      transform: `translate(${shakeX}px, ${shakeY}px)`,
    }}>
      {!transparent && <Vignette color={corIA} />}
      {scrim > 0 && <Scrim cx={50} cy={44} rx={92} ry={88} intensity={scrim} />}

      <div style={{
        position: "absolute", left: OX, top: OY, width: ST_W, height: ST_H,
        transform: `scale(${S * (1 + pulse)})`, transformOrigin: "top left",
      }}>
        <svg width={ST_W} height={ST_H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {[[Y_IA, corIA], [Y_MAN, corManual]].map(([y, c], k) => (
            <g key={k} opacity={interpolate(vPista, [0, 1], [0, 1])}>
              <line x1={X0 - 30} y1={y as number} x2={interpolate(vPista, [0, 1], [X0, X1 + 30])}
                y2={y as number} stroke={c as string} strokeOpacity={0.10} strokeWidth={70}
                strokeLinecap="round" />
              <line x1={X0 - 30} y1={y as number} x2={interpolate(vPista, [0, 1], [X0, X1 + 30])}
                y2={y as number} stroke={c as string} strokeOpacity={0.42} strokeWidth={2.5}
                strokeDasharray="16 22" />
            </g>
          ))}

          <g opacity={interpolate(vPista, [0, 1], [0, 1]) * 0.55}>
            <line x1={G[0] - 70} y1={Y_IA - MEIA - 6} x2={G[2] + 70} y2={Y_IA - MEIA - 6}
              stroke={corIA} strokeOpacity={0.30} strokeWidth={7} strokeLinecap="round" />
          </g>

          {G.map((gx, k) => {
            const sobe = interpolate(
              spring({ frame: frame - ABRE[k], fps, config: { damping: 14, mass: 0.5, stiffness: 170 } }),
              [0, 1], [1, 0.06], clamp);
            const acende = spring({ frame: frame - ABRE[k] + 2, fps, config: { damping: 11, mass: 0.4, stiffness: 250 } })
              * interpolate(frame - ABRE[k], [6, 30], [1, 0.45], clamp);

            const bate = k === 0 ? bif : 0;
            return (
              <g key={k} opacity={interpolate(nasce(k * 2), [0, 1], [0, 1])}>
                <g transform={`translate(0 ${Y_IA - MEIA}) scale(1 ${sobe}) translate(0 ${-(Y_IA - MEIA)})`}>
                  <rect x={gx - 11} y={Y_IA - MEIA} width={22} height={MEIA * 2} rx={7}
                    fill={corIA} fillOpacity={0.10 + acende * 0.2} />
                  <rect x={gx - 11} y={Y_IA - MEIA} width={22} height={MEIA * 2} rx={7}
                    fill="none" stroke={corIA} strokeOpacity={0.55 + acende * 0.45} strokeWidth={3.5} />
                </g>
                <g>
                  <circle cx={gx} cy={Y_IA} r={19 + acende * 5} fill={KIN.bg} fillOpacity={0.9} />
                  <circle cx={gx} cy={Y_IA} r={19 + acende * 5} fill="none" stroke={corIA}
                    strokeOpacity={0.45 + acende * 0.55} strokeWidth={3.5} />
                  <circle cx={gx} cy={Y_IA} r={7} fill={corIA} fillOpacity={0.3 + acende * 0.7} />
                </g>

                <g>
                  <rect x={gx - 11 - bate * 3} y={Y_MAN - MEIA} width={22 + bate * 6} height={MEIA * 2} rx={7}
                    fill={corManual} fillOpacity={0.10 + bate * 0.28} />
                  <rect x={gx - 11 - bate * 3} y={Y_MAN - MEIA} width={22 + bate * 6} height={MEIA * 2} rx={7}
                    fill="none" stroke={corManual} strokeOpacity={0.55 + bate * 0.45} strokeWidth={3.5 + bate * 3} />
                  <circle cx={gx} cy={Y_MAN} r={19} fill={KIN.bg} fillOpacity={0.9} />
                  <circle cx={gx} cy={Y_MAN} r={19} fill="none" stroke={corManual}
                    strokeOpacity={0.6 + bate * 0.4} strokeWidth={3.5} />
                  {k === 0 ? (
                    <circle cx={gx} cy={Y_MAN} r={7} fill="none" stroke={corManual} strokeWidth={3}
                      strokeOpacity={(0.4 + 0.6 * Math.abs(Math.sin(frame * 0.4))) * (1 - morto * 0.75)} />
                  ) : (
                    <circle cx={gx} cy={Y_MAN} r={7} fill={corManual} fillOpacity={0.25} />
                  )}
                </g>
              </g>
            );
          })}

          {rastroMan > 0.01 && (
            <g opacity={rastroMan}>
              <line x1={X0 - 20} y1={Y_MAN} x2={xMAN - RAIO} y2={Y_MAN} stroke={corManual}
                strokeOpacity={0.30 * rastroMan} strokeWidth={46} strokeLinecap="round" />
              <line x1={X0 + 60} y1={Y_MAN} x2={xMAN - RAIO} y2={Y_MAN} stroke={corManual}
                strokeOpacity={0.85 * rastroMan} strokeWidth={5} strokeLinecap="round" />
            </g>
          )}

          {vIA > 0.5 && (
            <line x1={xIA - Math.min(190, vIA * 6) - RAIO} y1={Y_IA} x2={xIA - RAIO} y2={Y_IA}
              stroke={corIA} strokeOpacity={0.5} strokeWidth={26} strokeLinecap="round" />
          )}

          {PERG.map(([sai, volta], k) => {
            const u = interpolate(frame, [sai, (sai + volta) / 2, volta], [0, 1, 0], clamp);
            if (u <= 0.02) return null;
            const bx = KF_X[[1, 4, 7][k]] as number;
            const by = Y_IA - 78 - u * 96;
            const temChave = frame > (sai + volta) / 2;
            return (
              <g key={k} opacity={interpolate(u, [0, 0.25], [0, 1], clamp)}>
                <rect x={bx - 46} y={by - 34} width={92} height={68} rx={20}
                  fill={KIN.bg} fillOpacity={0.92} stroke={corIA} strokeOpacity={0.9} strokeWidth={3} />
                <polygon points={`${bx - 12},${by + 32} ${bx + 12},${by + 32} ${bx + 2},${by + 56}`}
                  fill={KIN.bg} stroke={corIA} strokeOpacity={0.9} strokeWidth={3} />
                {temChave ? (

                  <g stroke={KIN.gold} strokeWidth={4} fill="none" strokeLinecap="round">
                    <circle cx={bx - 20} cy={by} r={13} />
                    <line x1={bx - 7} y1={by} x2={bx + 30} y2={by} />
                    <line x1={bx + 30} y1={by} x2={bx + 30} y2={by + 14} />
                    <line x1={bx + 16} y1={by} x2={bx + 16} y2={by + 11} />
                  </g>
                ) : (

                  <g fill={corIA}>
                    {[-24, 0, 24].map((dx, i) => (
                      <circle key={i} cx={bx + dx} cy={by} r={7}
                        fillOpacity={0.35 + 0.65 * Math.abs(Math.sin(frame * 0.35 + i * 0.9))} />
                    ))}
                  </g>
                )}
              </g>
            );
          })}

          <g transform={`translate(${xIA} ${Y_IA}) scale(${1 + Math.min(0.30, vIA / 60)} 1)`}>
            <circle cx={0} cy={0} r={RAIO + 11} fill={corIA} fillOpacity={0.16} />
            <circle cx={0} cy={0} r={RAIO} fill={KIN.bg} fillOpacity={0.85} />
            <circle cx={0} cy={0} r={RAIO} fill="none" stroke={corIA} strokeWidth={4} />
            <polygon points={`-8,-12 10,0 -8,12`} fill={corIA} />
          </g>
          <g transform={`translate(${xMAN} ${Y_MAN}) scale(${1 + Math.min(0.55, vMAN / 40)} 1)`}
             opacity={1 - morto * 0.14}>
            <circle cx={0} cy={0} r={RAIO + 11} fill={corManual}
              fillOpacity={0.18 * (1 - morto * 0.7) + bif * 0.2} />
            <circle cx={0} cy={0} r={RAIO} fill={KIN.bg} fillOpacity={0.85} />
            <circle cx={0} cy={0} r={RAIO} fill="none" strokeWidth={4}
              stroke={morto > 0.55 ? KIN.ink : corManual} />
            <polygon points={`-8,-12 10,0 -8,12`} fill={morto > 0.55 ? KIN.ink : corManual} />
            <g opacity={tenta * (1 - morto * 0.6)}>
              <polygon points={`-22,-96 22,-96 44,-66 22,-36 -22,-36 -44,-66`} fill="none"
                stroke={morto > 0.55 ? KIN.ink : corManual} strokeWidth={5}
                strokeOpacity={0.5 + 0.5 * Math.abs(Math.sin(frame * 0.4))}
                strokeDasharray="11 13" />
              <g stroke={morto > 0.55 ? KIN.ink : corManual} strokeWidth={3.5} fill="none"
                 strokeLinecap="round" strokeDasharray="6 7"
                 strokeOpacity={0.4 + 0.35 * Math.abs(Math.sin(frame * 0.55))}>
                <circle cx={-13} cy={-66} r={10} />
                <line x1={-3} y1={-66} x2={22} y2={-66} />
                <line x1={22} y1={-66} x2={22} y2={-55} />
                <line x1={11} y1={-66} x2={11} y2={-57} />
              </g>
            </g>
          </g>
        </svg>

        <Rot x={X0 - 26} y={Y_IA - MEIA - 34} fs={fsRaia} c={corIA} v={vPista}>{raiaIA}</Rot>
        <Rot x={X0 - 26} y={Y_MAN - MEIA - 34} fs={fsRaia} c={morto > 0.55 ? KIN.ink : corManual}
          v={vPista}>{raiaManual}</Rot>

        <Linha y={738} fs={fsA} v={vTxtA} cor="#EDEDF2" peso={700} w={ST_W} x={X0 - 26}>{linhaA}</Linha>
        <Linha y={824} fs={fsB} v={vTxtB} cor={corManual} peso={800} w={ST_W} x={X0 - 26}
          punch={interpolate(frame - impactFrame, [0, 4, 16], [0, 1, 0], clamp)}>{linhaB}</Linha>

        <div style={{ position: "absolute", left: G[0], top: (Y_IA + Y_MAN) / 2 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corIA, corManual]}
            spread={210} count={14} />
        </div>
      </div>

      <Flash opacity={flash} color={corManual}
        at={`${((OX + G[0] * S) / 1920) * 100}% ${((OY + Y_MAN * S) / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

const Rot: React.FC<{ x: number; y: number; fs: number; c: string; v: number; children: string }> =
  ({ x, y, fs, c, v, children }) => (
    <div style={{
      position: "absolute", left: x, top: y, color: "#fff", fontWeight: 800, fontSize: fs,
      letterSpacing: 2.4, lineHeight: 1.1, whiteSpace: "nowrap",
      textShadow: `0 2px 12px rgba(0,0,0,0.95), 0 0 26px ${c}88`,
      opacity: interpolate(v, [0, 1], [0, 1]),
      transform: `translateY(-50%) scale(${interpolate(v, [0, 0.6, 1], [0.84, 1.05, 1])})`,
      transformOrigin: "left center",
    }}>
      <span style={{ display: "inline-block", padding: "4px 0 8px", borderBottom: `4px solid ${c}` }}>
        {children}
      </span>
    </div>
  );

const Linha: React.FC<{
  y: number; x: number; fs: number; v: number; cor: string; peso: number; w: number; punch?: number;
  children: string;
}> = ({ y, x, fs, v, cor, peso, w, punch = 0, children }) => (
  <div style={{
    position: "absolute", left: x, top: y, width: w, textAlign: "left",
    color: cor, fontWeight: peso, fontSize: fs, lineHeight: 1.06,
    textShadow: "0 0 2px #000, 0 0 8px rgba(0,0,0,0.9), 0 8px 24px rgba(0,0,0,0.9)",
    opacity: interpolate(v, [0, 1], [0, 1]),
    transform: `translateY(-50%) translateX(${interpolate(v, [0, 1], [-30, 0])}px) scale(${1 + punch * 0.05})`,
    transformOrigin: "left center",
  }}>{children}</div>
);

export const ondeTravaDefaults: Props = {
  linhaA: "o manual é mais rápido",
  linhaB: "até o primeiro erro",
  raiaIA: "COM IA",
  raiaManual: "MANUAL",
  impactFrame: 12,
  durF: 126,
  corIA: KIN.cyan,
  corManual: KIN.red,
  transparent: false,
  anchor: "center",
  padTop: 172,
  padLeft: 90,
  scrim: 0,
  escala: 1,
};

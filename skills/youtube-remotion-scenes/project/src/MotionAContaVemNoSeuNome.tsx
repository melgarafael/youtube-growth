import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, OUT, Ricochet, Scrim, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const contaNomeSchema = z.object({
  linhaA: z.string(),
  linhaB: z.string(),
  linhaC: z.string(),
  rotuloAgente: z.string(),
  rotuloSelo: z.string(),
  cortaFrame: z.number(),
  impactFrame: z.number(),
  durF: z.number(),
  color: z.string(),
  corChave: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof contaNomeSchema>;

const ST_W = 860, ST_H = 450;
const TERM_X = 66, TERM_Y = 72;
const AG_X0 = 156, AG_X1 = 404, AG_Y0 = 22, AG_Y1 = 124;
const LK_X = 204, LK_Y = 73;
const SEL_X = 204, SEL_Y = 228;
const VIA_X = 612;
const CAT_Y = 148;

const VIA = "#8A94A2";

export const MotionAContaVemNoSeuNome: React.FC<Props> = ({
  linhaA, linhaB, linhaC, rotuloAgente, rotuloSelo, cortaFrame, impactFrame, durF,
  color, corChave, transparent, anchor, padTop, padLeft, scrim, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.6 : 3.2, pulse: 0.045,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(10, durF - SAIDA);
  const op = interpolate(frame, [0, 6, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const nasce = (d: number) =>
    spring({ frame: frame - d, fps, config: { damping: 13, mass: 0.5, stiffness: 210 } });
  const vTerm = nasce(0);
  const vAgente = nasce(2);
  const vSelo = nasce(5);
  const vA = nasce(3), vB = nasce(6), vC = nasce(9);

  const S = escala;
  const OX = atTop ? padLeft : (1920 - ST_W * S) / 2;
  const OY = atTop ? padTop : (1080 - ST_H * S) / 2;

  const kt = interpolate(frame, [2, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const kx = interpolate(kt, [0, 1], [TERM_X + 8, LK_X]);
  const ky = interpolate(kt, [0, 1], [TERM_Y, LK_Y]) - Math.sin(kt * Math.PI) * 78;
  const kAnt = interpolate(frame - 1, [2, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const kVel = Math.abs(kt - kAnt) * 240;
  const kAng = interpolate(kt, [0, 0.5, 1], [-46, 0, 24]);
  const cravou = frame >= impactFrame;

  const luz = spring({ frame: frame - impactFrame + 1, fps, config: { damping: 11, mass: 0.4, stiffness: 260 } })
    * interpolate(frame - impactFrame, [6, 32], [1, 0.55], clamp);

  const desce = interpolate(frame, [impactFrame, impactFrame + 8], [0, 1], { ...clamp, easing: OUT });
  const FIO_Y0 = AG_Y1 + 6;
  const FIO_Y1 = SEL_Y - 32;
  const seloLuz = spring({ frame: frame - impactFrame - 9, fps, config: { damping: 11, mass: 0.45, stiffness: 220 } });
  const pulsa = 0.5 + 0.5 * Math.sin((frame - impactFrame) * 0.15);

  const via = interpolate(frame, [impactFrame + 8, cortaFrame - 6], [0, 1], clamp);
  const corta = interpolate(frame, [cortaFrame, cortaFrame + 5], [0, 1], clamp);
  const cai = spring({ frame: frame - cortaFrame - 2, fps, config: { damping: 16, mass: 0.9, stiffness: 90 } });
  const restoOp = interpolate(frame - cortaFrame, [2, 22], [1, 0], clamp);

  const fsRot = fit(Math.max(rotuloAgente.length, rotuloSelo.length), 250, 30, 34, 0.58);
  const fsA = fit(linhaA.length, ST_W - 20, 34, 46, 0.55);
  const fsB = fit(linhaB.length, ST_W - 20, 36, 50, 0.56);
  const fsC = fit(linhaC.length, ST_W - 20, 30, 36, 0.54);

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
        <Scrim cx={scx} cy={scy} rx={(ST_W * S * 1.22 / 1920) * 100} ry={(ST_H * S * 1.35 / 1080) * 100}
          intensity={scrim} />
      )}

      <div style={{
        position: "absolute", left: OX, top: OY, width: ST_W, height: ST_H,
        transform: `scale(${S * (1 + pulse)})`, transformOrigin: "top left",
      }}>
        <svg width={ST_W} height={ST_H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <g opacity={interpolate(via, [0, 0.1], [0, 1], clamp)}>
            <path d={`M ${AG_X1 + 6} ${LK_Y} H ${VIA_X} V ${CAT_Y - 58}`} fill="none"
              stroke={VIA} strokeWidth={4} strokeDasharray="12 12"
              strokeDashoffset={-frame * 2.2} strokeOpacity={0.9 - corta * 0.45} />
            <g opacity={restoOp}
               transform={`translate(0 ${cai * 170}) rotate(${cai * 18} ${VIA_X} ${CAT_Y})`}>
              <path d={`M ${VIA_X} ${CAT_Y + 42} V ${SEL_Y - 34} H ${SEL_X + 250}`} fill="none"
                stroke={VIA} strokeWidth={4} strokeDasharray="12 12"
                strokeDashoffset={-frame * 2.2} strokeOpacity={0.85} />
              <g transform={`rotate(${frame * 2.6} ${VIA_X} ${CAT_Y})`}>
                <circle cx={VIA_X} cy={CAT_Y} r={30} fill="none" stroke={VIA} strokeWidth={4} />
                <circle cx={VIA_X} cy={CAT_Y} r={11} fill="none" stroke={VIA} strokeWidth={3.5} />
                {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
                  const a = (k / 8) * Math.PI * 2;
                  return (
                    <line key={k} x1={VIA_X + Math.cos(a) * 30} y1={CAT_Y + Math.sin(a) * 30}
                      x2={VIA_X + Math.cos(a) * 43} y2={CAT_Y + Math.sin(a) * 43}
                      stroke={VIA} strokeWidth={5} strokeLinecap="round" />
                  );
                })}
              </g>
            </g>
            {corta > 0 && (
              <line x1={VIA_X - 98} y1={CAT_Y - 42} x2={VIA_X - 98 + corta * 196} y2={CAT_Y - 42 + corta * 84}
                stroke={KIN.red} strokeWidth={5} strokeLinecap="round"
                strokeOpacity={interpolate(frame - cortaFrame, [0, 5, 20], [1, 1, 0], clamp)} />
            )}
          </g>

          {desce > 0.01 && (
            <g>
              <line x1={LK_X} y1={FIO_Y0} x2={LK_X} y2={FIO_Y0 + desce * (FIO_Y1 - FIO_Y0)}
                stroke={color} strokeOpacity={0.14 + pulsa * 0.10} strokeWidth={26} strokeLinecap="round" />
              <line x1={LK_X} y1={FIO_Y0} x2={LK_X} y2={FIO_Y0 + desce * (FIO_Y1 - FIO_Y0)}
                stroke={color} strokeOpacity={0.85 + pulsa * 0.15} strokeWidth={4.5} strokeLinecap="round" />
              {desce >= 1 && (
                <circle cx={LK_X} cy={FIO_Y0 + ((frame * 3.4) % (FIO_Y1 - FIO_Y0))}
                  r={9} fill={color} fillOpacity={0.9} />
              )}
            </g>
          )}

          <g opacity={interpolate(vAgente, [0, 1], [0, 1])}
             transform={`translate(${(AG_X0 + AG_X1) / 2} ${(AG_Y0 + AG_Y1) / 2}) scale(${interpolate(vAgente, [0, 0.6, 1], [0.82, 1.05, 1]) * (1 + luz * 0.03)}) translate(${-(AG_X0 + AG_X1) / 2} ${-(AG_Y0 + AG_Y1) / 2})`}>
            <rect x={AG_X0} y={AG_Y0} width={AG_X1 - AG_X0} height={AG_Y1 - AG_Y0} rx={14}
              fill={color} fillOpacity={0.05 + luz * 0.09} />
            <rect x={AG_X0} y={AG_Y0} width={AG_X1 - AG_X0} height={AG_Y1 - AG_Y0} rx={14}
              fill="none" stroke={color} strokeOpacity={0.12 + luz * 0.26} strokeWidth={16 + luz * 20} />
            <rect x={AG_X0} y={AG_Y0} width={AG_X1 - AG_X0} height={AG_Y1 - AG_Y0} rx={14}
              fill="none" stroke={color} strokeOpacity={0.55 + luz * 0.45} strokeWidth={3.5} />
            <circle cx={LK_X} cy={LK_Y} r={26} fill={KIN.bg} fillOpacity={0.9} />
            <circle cx={LK_X} cy={LK_Y} r={26} fill="none" stroke={color}
              strokeOpacity={0.4 + luz * 0.6} strokeWidth={4} />
            <circle cx={LK_X} cy={LK_Y} r={10} fill={cravou ? color : "none"}
              fillOpacity={0.25 + luz * 0.75} stroke={color} strokeWidth={3} strokeOpacity={0.7} />
            <rect x={LK_X - 4} y={LK_Y + 6} width={8} height={15} rx={4} fill={color}
              fillOpacity={cravou ? 0.3 + luz * 0.7 : 0.25} />
          </g>

          <g opacity={interpolate(vTerm, [0, 1], [0, 1])}>
            <line x1={TERM_X - 40} y1={TERM_Y + 30} x2={TERM_X + 22} y2={TERM_Y + 30}
              stroke={corChave} strokeOpacity={0.35} strokeWidth={4} strokeLinecap="round" />
            <line x1={TERM_X - 40} y1={TERM_Y - 26} x2={TERM_X + 4} y2={TERM_Y - 26}
              stroke={corChave} strokeOpacity={0.35} strokeWidth={4} strokeLinecap="round" />
            <polygon points={`${TERM_X - 40},${TERM_Y - 10} ${TERM_X - 22},${TERM_Y} ${TERM_X - 40},${TERM_Y + 10}`}
              fill="none" stroke={corChave} strokeWidth={4} strokeOpacity={0.9} strokeLinejoin="round" />
            <rect x={TERM_X - 12} y={TERM_Y - 13} width={16} height={26} rx={3} fill={corChave}
              fillOpacity={frame % 22 < 12 ? 0.95 : 0.22} />
          </g>

          {!cravou && kt > 0 && (
            <g opacity={interpolate(kt, [0, 0.1], [0, 1], clamp)}
               transform={`translate(${kx} ${ky}) rotate(${kAng}) scale(${1 + Math.min(1.5, kVel / 12)} 1)`}>
              <g stroke={corChave} strokeWidth={4.5} fill="none" strokeLinecap="round">
                <circle cx={-20} cy={0} r={13} />
                <line x1={-7} y1={0} x2={30} y2={0} />
                <line x1={30} y1={0} x2={30} y2={14} />
                <line x1={16} y1={0} x2={16} y2={11} />
              </g>
            </g>
          )}

          <g opacity={interpolate(vSelo, [0, 1], [0, 1])}
             transform={`translate(${SEL_X} ${SEL_Y}) scale(${interpolate(vSelo, [0, 0.6, 1], [0.75, 1.06, 1]) * (1 + seloLuz * 0.08)}) translate(${-SEL_X} ${-SEL_Y})`}>
            <polygon points={`${SEL_X - 17},${SEL_Y - 30} ${SEL_X + 17},${SEL_Y - 30} ${SEL_X + 34},${SEL_Y} ${SEL_X + 17},${SEL_Y + 30} ${SEL_X - 17},${SEL_Y + 30} ${SEL_X - 34},${SEL_Y}`}
              fill={color} fillOpacity={0.06 + seloLuz * 0.16} />
            <polygon points={`${SEL_X - 17},${SEL_Y - 30} ${SEL_X + 17},${SEL_Y - 30} ${SEL_X + 34},${SEL_Y} ${SEL_X + 17},${SEL_Y + 30} ${SEL_X - 17},${SEL_Y + 30} ${SEL_X - 34},${SEL_Y}`}
              fill="none" stroke={color} strokeOpacity={0.45 + seloLuz * 0.55} strokeWidth={4} />
            <circle cx={SEL_X} cy={SEL_Y} r={9} fill={color} fillOpacity={0.4 + seloLuz * 0.6} />
          </g>
        </svg>

        <Rot x={AG_X1 + 14} y={AG_Y0 + 24} fs={fsRot} c={color} v={vAgente}>{rotuloAgente}</Rot>
        <Rot x={SEL_X + 52} y={SEL_Y} fs={fsRot} c={color} v={vSelo}>{rotuloSelo}</Rot>

        <Linha y={306} fs={fsA} v={vA} cor={corChave} peso={800} w={ST_W}
          punch={interpolate(frame - impactFrame, [0, 4, 15], [0, 1, 0], clamp)}>{linhaA}</Linha>
        <Linha y={362} fs={fsB} v={vB} cor="#EDEDF2" peso={800} w={ST_W}>{linhaB}</Linha>
        <Linha y={414} fs={fsC} v={vC} cor={KIN.ink} peso={600} w={ST_W}>{linhaC}</Linha>

        <div style={{ position: "absolute", left: LK_X, top: LK_Y }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corChave, color]}
            spread={140} count={10} />
        </div>
      </div>

      <Flash opacity={flash} color={corChave}
        at={`${((OX + LK_X * S) / 1920) * 100}% ${((OY + LK_Y * S) / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

const Rot: React.FC<{ x: number; y: number; fs: number; c: string; v: number; children: string }> =
  ({ x, y, fs, c, v, children }) => (
    <div style={{
      position: "absolute", left: x, top: y, color: "#fff", fontWeight: 800, fontSize: fs,
      letterSpacing: 1.6, lineHeight: 1.1, whiteSpace: "nowrap",
      textShadow: `0 2px 12px rgba(0,0,0,0.95), 0 0 24px ${c}88`,
      opacity: interpolate(v, [0, 1], [0, 1]),
      transform: `translateY(-50%) scale(${interpolate(v, [0, 0.6, 1], [0.84, 1.05, 1])})`,
      transformOrigin: "left center",
    }}>{children}</div>
  );

const Linha: React.FC<{
  y: number; fs: number; v: number; cor: string; peso: number; w: number; punch?: number;
  children: string;
}> = ({ y, fs, v, cor, peso, w, punch = 0, children }) => (
  <div style={{
    position: "absolute", left: 0, top: y, width: w, textAlign: "left",
    color: cor, fontWeight: peso, fontSize: fs, lineHeight: 1.06,
    textShadow: "0 0 2px #000, 0 0 7px rgba(0,0,0,0.95), 0 6px 20px rgba(0,0,0,0.95)",
    opacity: interpolate(v, [0, 1], [0, 1]),
    transform: `translateY(-50%) translateX(${interpolate(v, [0, 1], [-24, 0])}px) scale(${1 + punch * 0.05})`,
    transformOrigin: "left center",
  }}>{children}</div>
);

export const contaNomeDefaults: Props = {
  linhaA: "a chave é SUA",
  linhaB: "a conta da IA vem no seu nome",
  linhaC: "sem assento, sem intermediário",
  rotuloAgente: "SEU AGENTE",
  rotuloSelo: "PROVEDOR DA IA",
  cortaFrame: 46,
  impactFrame: 12,
  durF: 102,
  color: KIN.green,
  corChave: KIN.gold,
  transparent: true,
  anchor: "top",
  padTop: 80,
  padLeft: 1000,
  scrim: 0.85,
  escala: 1,
};

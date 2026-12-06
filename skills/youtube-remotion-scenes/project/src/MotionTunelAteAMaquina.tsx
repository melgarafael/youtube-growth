import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Torre, torreCaixa } from "./kitAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const tunelAteAMaquinaSchema = z.object({
  durF: z.number().default(153),
  impactFrame: z.number().default(55),
  rotuloRack: z.string().default("VPS"),
  corpoRotulo: z.number().default(76),
  celulasToken: z.number().default(3),
  tokenTemCaracteres: z.boolean().default(false),
  torreEstado: z.enum(["viva", "apagada", "rack"]).default("rack"),

  fAlvo: z.number().default(-1),
  fToken: z.number().default(4),
  fBroca: z.number().default(12),
  fCrava: z.number().default(55),
  fViaDupla: z.number().default(67),
  fTeclas: z.number().default(86),
  fPacote: z.number().default(131),
  staggerAnel: z.number().default(3),
  staggerLed: z.number().default(2),
  staggerTecla: z.number().default(4),
  atrasoPulsoF: z.number().default(5),
  corNotebook: z.string().default(KIN.gold),
  corToken: z.string().default(KIN.gold),
  corPacote: z.string().default(KIN.gold),
  corTunel: z.string().default(KIN.cyan),
  corRack: z.string().default(KIN.cyan),
  corLaje: z.string().default(KIN.grid),
  shake: z.number().default(3.6),
  ricochetN: z.number().default(14),
  fadeSaidaF: z.number().default(3),

  fadeEntradaF: z.number().default(9),
});
export const tunelAteAMaquinaDefaults: z.infer<typeof tunelAteAMaquinaSchema> =
  tunelAteAMaquinaSchema.parse({});

const ESCALA = 0.26;
const NB = { telaX: 170, telaY: 640, telaW: 350, telaH: 210, tecX: 150, tecY: 862, tecW: 395, tecH: 83 };
const RACK = { x: 1560, y: 420 };
const LAJE = { x1: 1300, x2: 1880, y: 420, esp: 55 };
const BOCA = { x: 345, y: 745 };
const ALVO = { x: 1423, y: 290 };
const ANG = (Math.atan2(ALVO.y - BOCA.y, ALVO.x - BOCA.x) * 180) / Math.PI;
const noEixo = (t: number) => ({ x: BOCA.x + (ALVO.x - BOCA.x) * t, y: BOCA.y + (ALVO.y - BOCA.y) * t });
const raioAnel = (t: number) => 30 + 78 * t;

export const MotionTunelAteAMaquina: React.FC<z.infer<typeof tunelAteAMaquinaSchema>> = ({
  durF, impactFrame, rotuloRack, corpoRotulo, celulasToken, torreEstado, fAlvo, fToken, fBroca,
  fCrava, fViaDupla, fTeclas, fPacote, staggerAnel, staggerLed, staggerTecla, atrasoPulsoF,
  corNotebook, corToken, corPacote, corTunel, corRack, corLaje, shake, ricochetN, fadeSaidaF,
  fadeEntradaF,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = fadeEntradaF >= 2 ? interpolate(frame, [1, fadeEntradaF], [0, 1], clamp) : 1;
  const fadeOut = fadeSaidaF >= 3 ? interpolate(frame, [durF - fadeSaidaF, durF - 2], [1, 0], clamp) : 1;
  const fade = fadeIn * fadeOut;
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake, pulse: 0 });
  const { h: rh } = torreCaixa(ESCALA);
  const RW = rh * 1.05, LH = rh * 0.26, GAP = rh * 0.11;

  const tokenIn = spring({ frame: frame - fToken, fps, config: { damping: 13, mass: 0.5, stiffness: 200 } });
  const tBroca = interpolate(frame, [fBroca, fCrava], [0, 1], { ...clamp, easing: SUCK });
  const voando = frame >= fBroca && frame < fCrava;

  const cravou = frame >= fCrava;
  const colapso = interpolate(frame - fCrava, [0, 5], [1, 0.28], clamp);
  const pos = cravou ? ALVO : noEixo(tBroca);
  const vel = tBroca - interpolate(frame - 1, [fBroca, fCrava], [0, 1], { ...clamp, easing: SUCK });
  const borrao = Math.min(1, (vel * 1195) / 26);

  const nAneis = Math.ceil((fCrava - fBroca) / staggerAnel) + 1;
  const aneis = Array.from({ length: nAneis }, (_, i) => {
    const nasce = fBroca + i * staggerAnel;
    const t = i / (nAneis - 1);
    const v = interpolate(frame - nasce, [0, 7], [0, 1], { ...clamp, easing: OUT });
    return { t, v, ...noEixo(t), r: raioAnel(t) };
  }).filter((a) => a.v > 0.01);

  const acende = (i: number) =>
    frame < impactFrame + i * staggerLed ? 0
      : interpolate(frame - impactFrame - i * staggerLed, [0, 5], [0.45, 1], clamp);

  const tecla = (k: number) => interpolate(frame - (fTeclas + k * staggerTecla), [0, 4, 10], [0, 1, 0], clamp);
  const pulso = (k: number) =>
    interpolate(frame - (fTeclas + k * staggerTecla + atrasoPulsoF), [0, 4, 14], [0, 1, 0], clamp);

  const tPac = interpolate(frame, [fPacote, fPacote + 9], [0, 1], { ...clamp, easing: OUT });
  const pac = noEixo(tPac);
  const encaixe = spring({ frame: frame - fPacote - 9, fps, config: { damping: 10, mass: 0.5, stiffness: 230 } });
  const pacS = frame < fPacote + 9 ? 1 : interpolate(encaixe, [0, 1], [1, 0.62], { ...clamp, easing: SNAP });

  const fMarca = fAlvo >= 0 ? fAlvo : impactFrame;
  const baseRack = fAlvo >= 0 ? interpolate(frame, [fMarca, fMarca + 6], [0.42, 0.72], clamp) : 0.42;

  const correnteAB = Array.from({ length: 16 }, (_, i) => ((frame - fViaDupla) * 0.017 + i / 16) % 1);
  const correnteBA = Array.from({ length: 16 }, (_, i) => 1 - (((frame - fViaDupla) * 0.013 + i / 16) % 1));

  return (
    <AbsoluteFill style={{ background: KIN.bg, fontFamily: SANS }}>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080">
        <defs>
          {[0, 1, 2].map((i) => (
            <clipPath key={i} id={`b607-lam${i}`}>
              <rect x={RACK.x - RW / 2 - 16} y={RACK.y - rh + i * (LH + GAP) - 10} width={RW + 32} height={LH + 20} />
            </clipPath>
          ))}
        </defs>

        <g opacity={fade} transform={`translate(${shakeX} ${shakeY})`}>
          {aneis.map((a, i) => (
            <ellipse key={i} cx={a.x} cy={a.y} rx={a.r * 0.3} ry={a.r} transform={`rotate(${ANG} ${a.x} ${a.y})`}
                     fill="none" stroke={corTunel} strokeWidth={2.6} opacity={a.v * (0.22 + 0.42 * a.t)} />
          ))}
          {frame >= fViaDupla && (
            <g opacity={interpolate(frame - fViaDupla, [0, 8], [0, 1], clamp)}>
              {correnteAB.map((t, i) => {
                const p = noEixo(t);
                return <circle key={`a${i}`} cx={p.x} cy={p.y - raioAnel(t) * 0.34} r={5} fill={corTunel} opacity={0.85} />;
              })}
              {correnteBA.map((t, i) => {
                const p = noEixo(t);
                return <circle key={`b${i}`} cx={p.x} cy={p.y + raioAnel(t) * 0.34} r={5} fill={corNotebook} opacity={0.7} />;
              })}
            </g>
          )}

          <g stroke={corLaje} strokeWidth={5} fill="none">
            <polygon points={`${LAJE.x1},${LAJE.y + LAJE.esp} ${LAJE.x1 + 70},${LAJE.y} ${LAJE.x2 - 70},${LAJE.y} ${LAJE.x2},${LAJE.y + LAJE.esp}`} />
            <path d={`M ${LAJE.x1} ${LAJE.y + LAJE.esp} v 26 H ${LAJE.x2} v -26`} />
          </g>
          <g opacity={baseRack}>
            <Torre x={RACK.x} y={RACK.y} estado={torreEstado} escala={ESCALA} frame={frame} fps={fps} cor={corRack} />
          </g>
          {frame >= impactFrame && [0, 1, 2].map((i) => (
            <g key={i} clipPath={`url(#b607-lam${i})`} opacity={acende(i)}>
              <Torre x={RACK.x} y={RACK.y} estado={torreEstado} escala={ESCALA} frame={frame} fps={fps} cor={corRack} />
            </g>
          ))}
          {[0, 1, 2].map((k) => (
            <circle key={k} cx={RACK.x + RW * 0.28} cy={RACK.y - rh + k * (LH + GAP) + LH / 2} r={13}
                    fill={corToken} opacity={pulso(k)} />
          ))}

          <g stroke={corNotebook} strokeWidth={4} fill="none" strokeLinejoin="round">
            <rect x={NB.telaX} y={NB.telaY} width={NB.telaW} height={NB.telaH} rx={10} />
            <polygon points={`${NB.tecX},${NB.tecY + NB.tecH} ${NB.tecX + 26},${NB.tecY} ${NB.tecX + NB.tecW - 26},${NB.tecY} ${NB.tecX + NB.tecW},${NB.tecY + NB.tecH}`} />
            {[0, 1, 2].map((k) => (
              <rect key={k} x={NB.tecX + 74 + k * 88} y={NB.tecY + 22 + tecla(k) * 7} width={64} height={30} rx={5}
                    strokeWidth={tecla(k) > 0.4 ? 6 : 4} opacity={0.55 + tecla(k) * 0.45} />
            ))}
          </g>

          {frame >= fToken && (
            <g opacity={cravou ? interpolate(frame - fCrava, [0, 5], [1, 0], clamp) : 1}
               transform={`translate(${frame < fBroca ? BOCA.x : pos.x} ${frame < fBroca ? BOCA.y : pos.y}) rotate(${frame < fBroca ? 0 : ANG}) scale(${interpolate(tokenIn, [0, 1], [0.35, 1], clamp) * (cravou ? colapso : 1)})`}>
              {voando && borrao > 0.1 && [1, 2, 3].map((g) => (
                <g key={g} opacity={0.2 * borrao} transform={`translate(${-g * 30 * borrao} 0)`}>
                  <rect x={-115} y={-28} width={230} height={56} rx={28} fill="none" stroke={corToken} strokeWidth={3} />
                </g>
              ))}
              <rect x={-115} y={-28} width={230} height={56} rx={28} fill={KIN.bg} stroke={corToken} strokeWidth={4} />
              <path d="M -92 -13 L -74 0 L -92 13" fill="none" stroke={corToken} strokeWidth={5} strokeLinecap="round" />
              {Array.from({ length: celulasToken }, (_, i) => (
                <rect key={i} x={-56 + i * 52} y={-15} width={44} height={30} rx={5} fill={corToken} />
              ))}
            </g>
          )}

          {frame >= fPacote && (
            <g transform={`translate(${pac.x} ${pac.y}) scale(${pacS})`}>
              <rect x={-30} y={-30} width={60} height={60} rx={9} fill={corPacote} />
              <rect x={-15} y={-15} width={30} height={30} rx={4} fill={KIN.bg} opacity={0.55} />
            </g>
          )}

          {frame >= fMarca && (
            <text x={RACK.x + RW / 2 + 30} y={RACK.y - rh / 2 + corpoRotulo * 0.36} fill={corNotebook}
                  opacity={interpolate(frame - fMarca, [0, 6], [0.45, 1], clamp)}
                  style={{ font: `800 ${corpoRotulo}px ${SANS}`, letterSpacing: 3 }}>{rotuloRack}</text>
          )}
        </g>
      </svg>

      <Flash opacity={flash * fade} color={corTunel}
             at={`${(ALVO.x / 1920) * 100}% ${(ALVO.y / 1080) * 100}%`} />
      <div style={{ position: "absolute", left: ALVO.x, top: ALVO.y, width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corTunel, corNotebook]}
                  count={ricochetN} spread={150} />
      </div>
    </AbsoluteFill>
  );
};

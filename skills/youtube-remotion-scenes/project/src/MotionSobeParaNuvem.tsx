import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { Torre, torreCaixa } from "./kitAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const sobeParaNuvemSchema = z.object({
  durF: z.number().default(138),
  impactFrame: z.number().default(106),
  rotuloRack: z.string().default("VPS"),
  corpoRotulo: z.number().default(72),
  mostraRotuloBrasil: z.boolean().default(false),
  rotuloBrasil: z.string().default(""),
  torreEstadoInicial: z.enum(["viva", "apagada", "rack"]).default("viva"),
  torreEstadoFinal: z.enum(["viva", "apagada", "rack"]).default("rack"),
  laminasRack: z.number().default(3),
  fSobe: z.number().default(12),
  fVirouRack: z.number().default(42),
  fAssenta: z.number().default(89),
  fPino: z.number().default(106),

  framesTracoBrasil: z.number().default(20),
  staggerLamina: z.number().default(4),

  cruzaTorreF: z.number().default(0),
  overshootAssentaPx: z.number().default(6),
  afundaLajePx: z.number().default(4),
  corTorre: z.string().default(KIN.gold),
  corRack: z.string().default(KIN.cyan),
  corLaje: z.string().default(KIN.grid),
  corPino: z.string().default(KIN.gold),
  corContorno: z.string().default(KIN.gold),
  shake: z.number().default(3),

  fadeEntradaF: z.number().default(8),
  fadeSaidaF: z.number().default(11),
});
export const sobeParaNuvemDefaults: z.infer<typeof sobeParaNuvemSchema> = sobeParaNuvemSchema.parse({});

const SOBE = Easing.bezier(0.62, 0, 0.24, 1);

const ESCALA = 0.26;
const MESA_BASE = { x: 990, y: 1030 };
const POUSO = { x: 1296, y: 380 };

const POUSO_SEM_MAPA_X = 1010;
const LAJE = { x1: 470, x2: 1500, back: 150, front: 900, espessura: 32, inset: 100 };
const MAPA = { w: 594, h: 630 };
const NORDESTE = { x: 1250, y: 470 };

const COSTA = [[1000,301],[997,323],[976,362],[906,442],[893,486],[860,619],[786,682],[707,709],
  [651,745],[651,796],[620,837],[560,890],[526,945]];
const INTERIOR = [[1000,301],[906,217],[758,188],[651,163],[600,150],[620,90],[572,21],[461,74],
  [459,91],[362,31],[352,0],[255,31],[204,108],[181,98],[107,91],[104,231],[5,310],[102,394],
  [158,370],[222,389],[417,518],[419,588],[467,673],[495,745],[431,848],[526,945]];

const mapear = (pts: number[][]) =>
  pts.map(([x, y]) => [(x / 1000) * MAPA.w, (y / 945) * MAPA.h] as const);
const dDe = (pts: readonly (readonly [number, number])[]) =>
  pts.map((p, i) => `${i ? "L" : "M"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
const compDe = (pts: readonly (readonly [number, number])[]) =>
  pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);

export const MotionSobeParaNuvem: React.FC<z.infer<typeof sobeParaNuvemSchema>> = ({
  durF, impactFrame, rotuloRack, corpoRotulo, torreEstadoInicial, torreEstadoFinal, laminasRack,
  fSobe, fVirouRack, fAssenta, fPino, framesTracoBrasil, staggerLamina, cruzaTorreF, overshootAssentaPx,
  afundaLajePx, corTorre, corRack, corLaje, corPino, corContorno, shake, fadeEntradaF, fadeSaidaF,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrada = fadeEntradaF > 0 ? interpolate(frame, [1, 1 + fadeEntradaF], [0, 1], clamp) : 1;
  const saida = fadeSaidaF > 2 ? interpolate(frame, [durF - fadeSaidaF, durF - 2], [1, 0], clamp) : 1;
  const fade = entrada * saida;
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake, pulse: 0 });
  const { h: torreH } = torreCaixa(ESCALA);

  const subida = interpolate(frame, [fSobe, fAssenta], [0, 1], { ...clamp, easing: SOBE });
  const over = interpolate(frame - fAssenta, [0, 5, 12], [overshootAssentaPx, -overshootAssentaPx, 0], clamp);
  const pousoX = framesTracoBrasil > 0 ? POUSO.x : POUSO_SEM_MAPA_X;
  const px = interpolate(subida, [0, 1], [MESA_BASE.x, pousoX]);
  const py = interpolate(subida, [0, 1], [MESA_BASE.y, POUSO.y]) + (frame >= fAssenta ? over : 0);
  const vel = Math.abs(py - (interpolate(
    interpolate(frame - 1, [fSobe, fAssenta], [0, 1], { ...clamp, easing: SOBE }), [0, 1], [MESA_BASE.y, POUSO.y])));
  const borrao = Math.min(1, vel / 14);

  const afunda = frame >= fAssenta ? interpolate(frame - fAssenta, [0, 4, 12], [0, afundaLajePx, 0], clamp) : 0;

  const mesaOp = interpolate(frame - fSobe, [0, 14], [1, 0], clamp);

  const revela = interpolate(frame - fSobe, [0, 24], [LAJE.back, LAJE.front + LAJE.espessura + 4], { ...clamp, easing: OUT });

  const virou = frame >= fVirouRack;
  const torreNaTela = frame < fVirouRack + Math.max(0, cruzaTorreF);
  const { h: rh } = torreCaixa(ESCALA);
  const RW = rh * 1.05, LH = rh * 0.26, GAP = rh * 0.11;

  const costa = mapear(COSTA), interior = mapear(INTERIOR);
  const dx = NORDESTE.x - costa[0][0], dy = NORDESTE.y - costa[0][1];
  const costaP = costa.map(([x, y]) => [x + dx, y + dy] as const);
  const interiorP = interior.map(([x, y]) => [x + dx, y + dy] as const);
  const temBrasil = framesTracoBrasil > 0;

  const pTraco = interpolate(frame - fPino, [0, temBrasil ? framesTracoBrasil : 1], [0, 1], { ...clamp, easing: OUT });
  const Lc = compDe(costaP), Li = compDe(interiorP);
  const respira = 0.75 + 0.25 * Math.sin((frame - fPino) / 9);

  const pinoY = interpolate(frame - fPino, [-8, 0], [NORDESTE.y - 190, NORDESTE.y], { ...clamp, easing: SUCK });

  return (
    <AbsoluteFill style={{ background: KIN.bg, fontFamily: SANS }}>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080">
        <defs>
          <clipPath id="b604-laje"><rect x={0} y={0} width={1920} height={Math.max(0, revela)} /></clipPath>
          {Array.from({ length: laminasRack }, (_, i) => (
            <clipPath key={i} id={`b604-lam${i}`}>
              <rect x={px - RW / 2 - 14} y={py - rh + i * (LH + GAP) - 8} width={RW + 28} height={LH + 16} />
            </clipPath>
          ))}
        </defs>

        <g opacity={fade} transform={`translate(${shakeX} ${shakeY})`}>
          <g transform={`translate(0 ${afunda})`}
             opacity={interpolate(frame, [2, 10, fSobe, fSobe + 18], [0, 0.42, 0.42, 1], clamp)}>
            <polygon fill="none" stroke={corLaje} strokeWidth={5}
                     points={`${LAJE.x1},${LAJE.front} ${LAJE.x1 + LAJE.inset},${LAJE.back} ${LAJE.x2 - LAJE.inset},${LAJE.back} ${LAJE.x2},${LAJE.front}`} />
          </g>

          <g clipPath="url(#b604-laje)" transform={`translate(0 ${afunda})`}>
            <g stroke={corLaje} strokeWidth={5} fill="none">
              <path d={`M ${LAJE.x1} ${LAJE.front} v ${LAJE.espessura} H ${LAJE.x2} v ${-LAJE.espessura}`} />
            </g>
            {Array.from({ length: 8 }, (_, r) => {
              const t = (r + 0.5) / 8, y = LAJE.back + (LAJE.front - LAJE.back) * t;
              const x1 = LAJE.x1 + LAJE.inset * (1 - t), x2 = LAJE.x2 - LAJE.inset * (1 - t);
              const n = 14 + r;
              return Array.from({ length: n }, (_, c) => (
                <circle key={`${r}-${c}`} fill={corLaje} r={2.4 + t * 1.6}
                        cx={x1 + ((x2 - x1) * (c + 0.5)) / n + Math.sin(frame / 26 + r) * (2 + t * 5)}
                        cy={y} opacity={0.55 + t * 0.45} />
              ));
            })}

            {temBrasil && frame >= fPino && (
              <g fill="none" stroke={corContorno} strokeWidth={4.5} strokeLinecap="round"
                 strokeLinejoin="round" opacity={respira}>
                <path d={dDe(costaP)} strokeDasharray={Lc} strokeDashoffset={Lc * (1 - pTraco)} />
                <path d={dDe(interiorP)} strokeDasharray={Li} strokeDashoffset={Li * (1 - pTraco)} />
              </g>
            )}
          </g>

          <g opacity={mesaOp} stroke={KIN.grid} strokeWidth={4} fill="none" strokeLinecap="round">
            <polygon points={`560,${MESA_BASE.y + 6} 610,${MESA_BASE.y - 28} 1370,${MESA_BASE.y - 28} 1420,${MESA_BASE.y + 6}`} />
            <line x1={660} y1={MESA_BASE.y + 6} x2={646} y2={1076} />
            <line x1={1320} y1={MESA_BASE.y + 6} x2={1334} y2={1076} />
          </g>

          {torreNaTela && (
            <g>
              {borrao > 0.08 && [1, 2].map((k) => (
                <g key={k} opacity={0.22 * borrao} transform={`translate(0 ${k * 13 * borrao})`}>
                  <Torre x={px} y={py} estado={torreEstadoInicial} escala={ESCALA} frame={frame} fps={fps} cor={corTorre} />
                </g>
              ))}
              <Torre x={px} y={py} estado={torreEstadoInicial} escala={ESCALA} frame={frame} fps={fps} cor={corTorre} />
            </g>
          )}
          {virou && Array.from({ length: laminasRack }, (_, i) => {
            const t = spring({ frame: frame - fVirouRack - i * staggerLamina, fps, config: { damping: 11, mass: 0.5, stiffness: 210 } });
            return (
              <g key={i} clipPath={`url(#b604-lam${i})`} opacity={interpolate(t, [0, 0.28], [0, 1], clamp)}>
                <g transform={`translate(${interpolate(t, [0, 1], [i % 2 ? 54 : -54, 0], { ...clamp, easing: SNAP })} 0)`}>
                  <Torre x={px} y={py} estado={torreEstadoFinal} escala={ESCALA} frame={frame} fps={fps} cor={corRack} />
                </g>
              </g>
            );
          })}

          {frame >= fAssenta && (
            <line x1={px - RW / 2 + 10} y1={py + 3 + afunda} x2={px + RW / 2 - 10} y2={py + 3 + afunda}
                  stroke={corRack} strokeWidth={5} strokeLinecap="round"
                  opacity={interpolate(frame - fAssenta, [0, 6], [0, 0.55], clamp)} />
          )}

          {temBrasil && frame >= fPino - 8 && (
            <g stroke={corPino} fill="none" strokeLinecap="round">
              <line x1={NORDESTE.x} y1={pinoY - 84} x2={NORDESTE.x} y2={pinoY} strokeWidth={7} />
              <circle cx={NORDESTE.x} cy={pinoY - 92} r={13} fill={corPino} stroke="none" />
            </g>
          )}

          {virou && (
            <text x={px + RW / 2 + 34} y={py - rh / 2 + corpoRotulo * 0.36} fill={corTorre}
                  opacity={interpolate(frame - fVirouRack, [0, 8], [0, 1], clamp)}
                  style={{ font: `800 ${corpoRotulo}px ${SANS}`, letterSpacing: 3 }}>{rotuloRack}</text>
          )}
        </g>
      </svg>

      <Flash opacity={flash * fade} color={temBrasil ? corPino : corRack}
             at={temBrasil
               ? `${(NORDESTE.x / 1920) * 100}% ${(NORDESTE.y / 1080) * 100}%`
               : `${(px / 1920) * 100}% ${((py - rh / 2) / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

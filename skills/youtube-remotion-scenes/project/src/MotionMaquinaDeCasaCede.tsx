import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Torre, TORRE, torreCaixa, Traco, useFade } from "./kitAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const maquinaDeCasaCedeSchema = z.object({
  durF: z.number().default(186),
  impactFrame: z.number().default(161),
  rotuloDocker: z.string().default("DOCKER"),
  corpoDocker: z.number().default(72),
  rotuloRelogio: z.string().default("24 H"),
  corpoRelogio: z.number().default(80),
  torreEstadoInicial: z.enum(["viva", "apagada", "rack"]).default("viva"),
  torreEstadoFinal: z.enum(["viva", "apagada", "rack"]).default("apagada"),

  torreEscala: z.number().default(1),
  fTrocaEstado: z.number().default(161),
  caixasDocker: z.number().default(3),
  knobs: z.number().default(6),
  fCaixas: z.number().default(12),
  fKnobs: z.number().default(61),
  fCabo: z.number().default(107),
  fInternet: z.number().default(141),

  fRupturaFio: z.number().nullable().default(null),
  staggerCaixa: z.number().default(4),
  staggerKnob: z.number().default(3),
  afundaPorCaixaPx: z.number().default(6),
  inclinaPorCaixaGraus: z.number().default(0.7),
  corTorre: z.string().default(KIN.gold),
  corDocker: z.string().default(KIN.cyan),
  corLed: z.string().default(KIN.green),
  corRuptura: z.string().default(KIN.red),
  corMesa: z.string().default(KIN.grid),
  shake: z.number().default(4.2),
  ricochetN: z.number().default(16),
  luminanciaApagao: z.number().default(0.18),
  fadeSaidaF: z.number().default(11),
});
export const maquinaDeCasaCedeDefaults: z.infer<typeof maquinaDeCasaCedeSchema> =
  maquinaDeCasaCedeSchema.parse({});

const BASE_X = 880, BASE_Y = 886;
const MESA = { x1: 380, x2: 1400, y: 890, back: 858, pernaA: 470, pernaB: 1310, pe: 1032 };
const CUBO = { lado: 116, dx: 36, dy: 24, x: 818 };
const DIAL = { cx: 300, cy: 640, r: 104 };
const TOMADA = { x: 250, y: 892, w: 66, h: 92 };
const CORDA = { a: [316, 938] as const, ctrl: [560, 1010] as const, b: [800, 872] as const };
const FIO = { x1: 985, y1: 505, x2: 1920, y2: 626 };
const RUPTURA = { x: 1452, y: 565 };
const BRAC = { x: 559, y: 957 };

const quad = (a: readonly number[], c: readonly number[], b: readonly number[], t: number) => {
  const u = 1 - t;
  return { x: u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], y: u * u * a[1] + 2 * u * t * c[1] + t * t * b[1] };
};

const compQuad = (a: readonly number[], c: readonly number[], b: readonly number[]) => {
  let L = 0, p = quad(a, c, b, 0);
  for (let i = 1; i <= 24; i++) { const q = quad(a, c, b, i / 24); L += Math.hypot(q.x - p.x, q.y - p.y); p = q; }
  return L;
};

export const MotionMaquinaDeCasaCede: React.FC<z.infer<typeof maquinaDeCasaCedeSchema>> = ({
  durF, impactFrame, rotuloDocker, corpoDocker, rotuloRelogio, corpoRelogio,
  torreEstadoInicial, torreEstadoFinal, torreEscala, fTrocaEstado, caixasDocker, knobs,
  fCaixas, fKnobs, fCabo, fInternet, fRupturaFio, staggerCaixa, staggerKnob, afundaPorCaixaPx,
  inclinaPorCaixaGraus, corTorre, corDocker, corLed, corRuptura, corMesa, shake, ricochetN,
  luminanciaApagao, fadeSaidaF,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useFade(durF, fadeSaidaF);
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake, pulse: 0 });

  const assenta = spring({ frame, fps, config: { damping: 14, mass: 0.7, stiffness: 150 } });
  const entraY = interpolate(assenta, [0, 1], [150, 0], { ...clamp, easing: SNAP });

  const lum = interpolate(frame - impactFrame, [0, 6], [1, luminanciaApagao], clamp);
  const morreu = frame >= fTrocaEstado;

  const cascataF = 2 * TORRE.leds;
  const estado = frame >= fTrocaEstado + cascataF ? torreEstadoFinal : torreEstadoInicial;
  const ledsVivos = morreu ? Math.max(0, TORRE.leds - 1 - Math.floor((frame - fTrocaEstado) / 2)) : TORRE.leds;

  const escala = TORRE.escalas.b6_01 * torreEscala;
  const { h: torreH } = torreCaixa(escala);

  const caixas = Array.from({ length: caixasDocker }, (_, i) => {
    const t = interpolate(frame - (fCaixas + i * staggerCaixa), [0, 12], [0, 1], { ...clamp, easing: SUCK });
    const yTopo = BASE_Y - torreH - (i + 1) * CUBO.lado;
    return { t, y: yTopo + interpolate(t, [0, 1], [-460, 0]), op: interpolate(t, [0, 0.25], [0, 1], clamp) };
  });
  const carga = caixas.reduce((s, c) => s + c.t, 0);
  const afunda = carga * afundaPorCaixaPx;
  const inclina = carga * inclinaPorCaixaGraus;

  const pCabo = interpolate(frame - fCabo, [0, 16], [0, 1], { ...clamp, easing: OUT });
  const Lcabo = compQuad(CORDA.a, CORDA.ctrl, CORDA.b);
  const trava = spring({ frame: frame - fCabo - 12, fps, config: { damping: 11, mass: 0.5, stiffness: 220 } });
  const bracY = interpolate(trava, [0, 1], [-90, 0], { ...clamp, easing: SNAP });
  const dialIn = interpolate(frame - fCabo - 4, [0, 12], [0, 1], { ...clamp, easing: SNAP });

  const ponteiro = (Math.min(frame, morreu ? fTrocaEstado + 3 : frame) - fCabo) * 6.4;

  const fRup = fRupturaFio ?? impactFrame;
  const pFio = interpolate(frame - fInternet, [0, 10], [0, 1], { ...clamp, easing: OUT });
  const rompeu = frame >= fRup;
  const recuo = interpolate(frame - fRup, [0, 8], [0, 46], { ...clamp, easing: OUT });
  const balanco = Math.sin((frame - fRup) / 3.4) * interpolate(frame - fRup, [0, 25], [26, 6], clamp);
  const fioPontos = (x1: number, x2: number) => {
    const n = 26, pts: string[] = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = x1 + (x2 - x1) * u;
      const base = FIO.y1 + (FIO.y2 - FIO.y1) * ((x - FIO.x1) / (FIO.x2 - FIO.x1));
      const vib = rompeu ? 0
        : Math.sin(u * 9.2 + frame * 0.42) * 5.5 * Math.sin(u * Math.PI)
          + Math.sin(u * 21 - frame * 0.26) * 2.4 * Math.sin(u * Math.PI);
      pts.push(`${x.toFixed(1)},${(base + vib).toFixed(1)}`);
    }
    return pts.join(" ");
  };

  const knobList = Array.from({ length: knobs }, (_, k) => {
    const t = spring({ frame: frame - (fKnobs + k * staggerKnob), fps, config: { damping: 12, mass: 0.5, stiffness: 190 } });
    return {
      x: 830 + (k % 3) * 50, y: 672 + Math.floor(k / 3) * 70,
      s: interpolate(t, [0, 1], [0.1, 1], clamp),
      op: frame < fKnobs + k * staggerKnob ? 0 : interpolate(t, [0, 0.3], [0, 1], clamp),
      ang: interpolate(t, [0, 1], [0, 180], clamp),
    };
  });

  return (
    <AbsoluteFill style={{ background: KIN.bg, fontFamily: SANS }}>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080">
        <g opacity={fade * lum} transform={`translate(${shakeX} ${shakeY})`}>
          <g transform={`translate(0 ${entraY})`}>
            <g stroke={corMesa} strokeWidth={4} fill="none" strokeLinecap="round">
              <polygon points={`${MESA.x1},${MESA.y} ${MESA.x1 + 50},${MESA.back} ${MESA.x2 - 50},${MESA.back} ${MESA.x2},${MESA.y}`} />
              <line x1={MESA.pernaA} y1={MESA.y} x2={MESA.pernaA - 14} y2={MESA.pe} />
              <line x1={MESA.pernaB} y1={MESA.y} x2={MESA.pernaB + 14} y2={MESA.pe} />
            </g>

            <g transform={`translate(0 ${afunda}) rotate(${inclina} ${BASE_X} ${BASE_Y})`}>
              {caixas.map((c, i) => {
                const x = CUBO.x, y = c.y, s = CUBO.lado, dx = CUBO.dx, dy = CUBO.dy;
                return (
                  <g key={i} opacity={c.op * (morreu ? interpolate(frame - impactFrame, [2, 8], [1, 0.4], clamp) : 1)}
                     stroke={corDocker} strokeWidth={3} fill="none" strokeLinejoin="round">
                    <rect x={x} y={y} width={s} height={s} />
                    <polygon points={`${x},${y} ${x + dx},${y - dy} ${x + s + dx},${y - dy} ${x + s},${y}`} />
                    <polygon points={`${x + s},${y} ${x + s + dx},${y - dy} ${x + s + dx},${y + s - dy} ${x + s},${y + s}`} />
                    <rect x={x + s * 0.18} y={y + s * 0.3} width={s * 0.28} height={s * 0.16} opacity={0.7} />
                    <rect x={x + s * 0.54} y={y + s * 0.3} width={s * 0.28} height={s * 0.16} opacity={0.7} />
                    <rect x={x + s * 0.18} y={y + s * 0.56} width={s * 0.64} height={s * 0.16} opacity={0.5} />
                  </g>
                );
              })}

              <Torre x={BASE_X} y={BASE_Y} estado={estado} escala={escala} frame={frame} fps={fps}
                     cor={corTorre} corLed={corLed} ledsVivos={ledsVivos} luminancia={1} />

              {knobList.map((k, i) => (
                <g key={i} opacity={k.op} transform={`translate(${k.x} ${k.y}) scale(${k.s}) rotate(${k.ang})`}
                   stroke={corTorre} strokeWidth={3} fill="none">
                  <circle r={20} opacity={0.85} />
                  <line x1={0} y1={-4} x2={0} y2={-18} strokeWidth={4} />
                </g>
              ))}
            </g>
          </g>

          {frame >= fCabo && (
            <g>
              <g stroke={corTorre} strokeWidth={3.5} fill="none">
                <rect x={TOMADA.x} y={TOMADA.y} width={TOMADA.w} height={TOMADA.h} rx={8} opacity={0.9} />
                <line x1={TOMADA.x + 20} y1={TOMADA.y + 26} x2={TOMADA.x + 20} y2={TOMADA.y + 50} strokeWidth={5} />
                <line x1={TOMADA.x + 46} y1={TOMADA.y + 26} x2={TOMADA.x + 46} y2={TOMADA.y + 50} strokeWidth={5} />
              </g>
              <path d={`M ${CORDA.a[0]} ${CORDA.a[1]} Q ${CORDA.ctrl[0]} ${CORDA.ctrl[1]} ${CORDA.b[0]} ${CORDA.b[1]}`}
                    fill="none" stroke={corTorre} strokeWidth={7} strokeLinecap="round"
                    strokeDasharray={Lcabo} strokeDashoffset={Lcabo * (1 - pCabo)} opacity={0.95} />
              <g transform={`translate(${BRAC.x} ${BRAC.y + bracY})`} stroke={KIN.ink} strokeWidth={6} fill="none">
                <path d="M -30 26 L -30 -18 L 30 -18 L 30 26" strokeLinecap="round" />
                <line x1={-42} y1={-18} x2={42} y2={-18} strokeWidth={9} strokeLinecap="round" />
              </g>
              <g opacity={dialIn}>
                <circle cx={DIAL.cx} cy={DIAL.cy} r={DIAL.r} fill="none" stroke={corTorre} strokeWidth={4} />
                {Array.from({ length: 12 }, (_, i) => {
                  const a = (i / 12) * Math.PI * 2;
                  return <line key={i} x1={DIAL.cx + Math.cos(a) * (DIAL.r - 20)} y1={DIAL.cy + Math.sin(a) * (DIAL.r - 20)}
                               x2={DIAL.cx + Math.cos(a) * (DIAL.r - 6)} y2={DIAL.cy + Math.sin(a) * (DIAL.r - 6)}
                               stroke={corTorre} strokeWidth={3} opacity={0.6} />;
                })}
                <g transform={`rotate(${ponteiro} ${DIAL.cx} ${DIAL.cy})`}>
                  <line x1={DIAL.cx} y1={DIAL.cy} x2={DIAL.cx} y2={DIAL.cy - DIAL.r + 22} stroke={corTorre} strokeWidth={7} strokeLinecap="round" />
                </g>
                <circle cx={DIAL.cx} cy={DIAL.cy} r={9} fill={corTorre} />
                <text x={DIAL.cx} y={824} textAnchor="middle" fill={corTorre}
                      style={{ font: `800 ${corpoRelogio}px ${SANS}`, letterSpacing: 2 }}>{rotuloRelogio}</text>
              </g>
            </g>
          )}

          {frame >= fInternet && (
            <g opacity={pFio}>
              {!rompeu ? (
                <polyline points={fioPontos(FIO.x1, FIO.x2)} fill="none" stroke={KIN.paper} strokeWidth={3.4} opacity={0.8} />
              ) : (
                <>
                  <g transform={`rotate(${balanco} ${FIO.x1} ${FIO.y1})`}>
                    <polyline points={fioPontos(FIO.x1, RUPTURA.x - recuo)} fill="none" stroke={KIN.paper} strokeWidth={3.4} opacity={0.8} />
                  </g>
                  <g transform={`rotate(${-balanco} ${FIO.x2} ${FIO.y2})`}>
                    <polyline points={fioPontos(RUPTURA.x + recuo, FIO.x2)} fill="none" stroke={KIN.paper} strokeWidth={3.4} opacity={0.8} />
                  </g>
                  <g opacity={interpolate(frame - fRup, [0, 18], [1, 0], clamp)} stroke={corRuptura} strokeWidth={6} strokeLinecap="round">
                    <line x1={RUPTURA.x - recuo} y1={RUPTURA.y - 34} x2={RUPTURA.x - recuo} y2={RUPTURA.y + 34} />
                    <line x1={RUPTURA.x + recuo} y1={RUPTURA.y - 34} x2={RUPTURA.x + recuo} y2={RUPTURA.y + 34} />
                    <circle cx={RUPTURA.x} cy={RUPTURA.y} r={interpolate(frame - fRup, [0, 14], [12, 96], clamp)}
                            fill="none" strokeWidth={5} />
                  </g>
                </>
              )}
            </g>
          )}

          <g opacity={caixas[caixasDocker - 1] ? caixas[caixasDocker - 1].op : 0}>
            <text x={1010} y={(caixas[caixasDocker - 1]?.y ?? 0) + entraY + afunda + 76} fill={corTorre}
                  style={{ font: `800 ${corpoDocker}px ${SANS}`, letterSpacing: 3 }}>{rotuloDocker}</text>
            <Traco x1={975} y1={(caixas[caixasDocker - 1]?.y ?? 0) + entraY + afunda + 52}
                   x2={975} y2={(caixas[caixasDocker - 1]?.y ?? 0) + entraY + afunda + 84} w={4} cor={corTorre} opacity={0.7} />
          </g>
        </g>
      </svg>

      <Flash opacity={flash * fade} color={corRuptura}
             at={`${(RUPTURA.x / 1920) * 100}% ${(RUPTURA.y / 1080) * 100}%`} />
      <div style={{ position: "absolute", left: RUPTURA.x, top: RUPTURA.y, width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={fRup} colors={[corTorre, corRuptura]}
                  count={ricochetN} spread={170} />
      </div>
    </AbsoluteFill>
  );
};

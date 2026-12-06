import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, KIN, OUT, SNAP, useImpact } from "./fx";
import { Torre, TORRE, torreCaixa, useFade } from "./kitAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const desproporcaoArenaSchema = z.object({
  durF: z.number().default(105),
  impactFrame: z.number().default(71),
  rotuloA: z.string().default("CLÍNICA"),
  rotuloB: z.string().default("IMOBILIÁRIA"),
  corpoRotulo: z.number().default(68),
  fFachadaB: z.number().default(12),
  fFachadaC: z.number().default(28),
  fBancada: z.number().default(50),
  fFio: z.number().default(62),
  modulosPorSegundo: z.number().default(7.5),
  escalaBancada: z.number().default(0.22),
  fachadaCTemRotulo: z.boolean().default(false),
  temBandeja: z.boolean().default(false),
  temTransbordo: z.boolean().default(false),
  temRicochete: z.boolean().default(false),
  corPiso: z.string().default(KIN.grid),
  corFachada: z.string().default(KIN.paper),
  corBancada: z.string().default(KIN.gold),
  corTorre: z.string().default(KIN.gold),
  corLed: z.string().default(KIN.green),
  torreEstado: z.enum(["viva", "apagada", "rack"]).default("viva"),
  shake: z.number().default(2.2),
  liftHorizontePx: z.number().default(40),
  fadeSaidaF: z.number().default(11),
});
export const desproporcaoArenaDefaults: z.infer<typeof desproporcaoArenaSchema> =
  desproporcaoArenaSchema.parse({});

const VPX = 200;
const FRENTE_Y = 1075;
const CHAO_Y = 740;
const W_MOD = 221;
const K0 = 5.22;
const CRESCE = 0.30;
const BANCADA = { x: 250, y: 1000, meiaMesa: 100, pe: 1062 };

const FACHADAS = [
  { off: 500, w: 260, h: 320 },
  { off: 900, w: 300, h: 300 },
  { off: 1400, w: 260, h: 280 },
];

export const MotionDesproporcaoDaArena: React.FC<z.infer<typeof desproporcaoArenaSchema>> = ({
  durF, impactFrame, rotuloA, rotuloB, corpoRotulo, fFachadaB, fFachadaC, fBancada, fFio,
  modulosPorSegundo, escalaBancada, corPiso, corFachada, corBancada, corTorre, corLed,
  torreEstado, shake, liftHorizontePx, fadeSaidaF,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useFade(durF, fadeSaidaF);
  const { shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake, pulse: 0 });

  const horizonte = 260 - interpolate(frame - impactFrame, [0, 4], [0, liftHorizontePx], { ...clamp, easing: OUT });
  const prof = (y: number) => (y - horizonte) / (FRENTE_Y - horizonte);

  const E = 1 + CRESCE * (frame / durF);
  const kLead = K0 + frame * (modulosPorSegundo / fps);
  const desenha = interpolate(frame, [0, 12], [0, 1], { ...clamp, easing: OUT });
  const kVis = kLead * desenha;
  const rayX = (k: number, y: number) => VPX + k * W_MOD * E * prof(y);
  const fachadaX = (off: number) => VPX + off * E;

  const raios = Array.from({ length: Math.ceil(kVis) + 1 }, (_, k) => k).filter((k) => k <= kVis);
  const degraus = Array.from({ length: 9 }, (_, j) => horizonte + (FRENTE_Y - horizonte) * Math.pow((j + 1) / 9, 1.7));

  const fach = FACHADAS.map((f, i) => {
    const nasce = i === 0 ? 0 : i === 1 ? fFachadaB : fFachadaC;
    const t = spring({ frame: frame - nasce, fps, config: { damping: 13, mass: 0.6, stiffness: 170 } });
    const x = fachadaX(f.off);
    return { ...f, x, t, pousa: interpolate(t, [0, 1], [-130, 0], { ...clamp, easing: SNAP }), op: interpolate(t, [0, 0.3], [0, 1], clamp) };
  });

  const tBanc = spring({ frame: frame - fBancada, fps, config: { damping: 15, mass: 0.7, stiffness: 150 } });
  const bancX = BANCADA.x + interpolate(tBanc, [0, 1], [-460, 0], clamp);
  const { h: torreH } = torreCaixa(escalaBancada);

  const pFio = interpolate(frame - fFio, [0, 10], [0, 1], { ...clamp, easing: OUT });
  const fioA = { x: bancX + 44, y: BANCADA.y - torreH + 26 };
  const fioB = { x: fach[0].x - fach[0].w / 2 - 6, y: CHAO_Y - 28 };
  const sag = interpolate(frame - impactFrame, [0, 12], [46, 4], clamp);

  const chips = Array.from({ length: 5 }, (_, i) => {
    const t = interpolate(frame - (6 + i * 8), [0, 30], [0, 1], { ...clamp, easing: OUT });
    return { t, x: fach[0].x - 320 + 320 * t, op: interpolate(t, [0, 0.12, 0.86, 1], [0, 1, 1, 0], clamp) };
  });

  return (
    <AbsoluteFill style={{ background: KIN.bg, fontFamily: SANS }}>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080">
        <g opacity={fade} transform={`translate(${shakeX} ${shakeY})`}>
          <g stroke={corPiso} strokeWidth={2.5} fill="none">
            <line x1={0} y1={horizonte} x2={1920} y2={horizonte} opacity={0.55} />
            {raios.map((k) => (
              <line key={k} x1={rayX(k, horizonte + 1)} y1={horizonte} x2={rayX(k, FRENTE_Y)} y2={FRENTE_Y}
                    opacity={k === 0 ? 0.9 : 0.75} />
            ))}
            {degraus.map((y, j) => (
              <line key={j} x1={VPX} y1={y} x2={Math.min(2100, rayX(kVis, y))} y2={y} opacity={0.4 + j * 0.055} />
            ))}
          </g>
          <line x1={rayX(kVis, horizonte + 1)} y1={horizonte} x2={rayX(kVis, FRENTE_Y)} y2={FRENTE_Y}
                stroke={corFachada} strokeWidth={3.5} opacity={0.5} />

          {fach.map((f, i) => {
            const x0 = f.x - f.w / 2, y0 = CHAO_Y - f.h + f.pousa;
            return (
              <g key={i} opacity={f.op} stroke={corFachada} strokeWidth={3} fill="none" strokeLinejoin="round">
                <rect x={x0} y={y0} width={f.w} height={f.h} />
                <line x1={x0} y1={y0 + 54} x2={x0 + f.w} y2={y0 + 54} opacity={0.7} />
                <rect x={f.x - 36} y={CHAO_Y - 120 + f.pousa} width={72} height={120} opacity={0.8} />
                {i === 0 && (

                  <path d={`M ${f.x - 20} ${y0 - 4} h 40 v -34 h 34 v -40 h -34 v -34 h -40 v 34 h -34 v 40 h 34 z`} />
                )}
                {i === 1 && (

                  <g>
                    <rect x={x0 + 24} y={y0 + 92} width={f.w - 48} height={112} opacity={0.85} />
                    {[0, 1, 2].map((k) => (
                      <rect key={k} x={x0 + 44 + k * 74} y={y0 + 112} width={54} height={70} opacity={0.7} />
                    ))}
                  </g>
                )}
                {i === 2 && (
                  <g opacity={0.7}>
                    {[0, 1, 2, 3].map((k) => (
                      <rect key={k} x={x0 + 26 + (k % 2) * 110} y={y0 + 84 + Math.floor(k / 2) * 78} width={92} height={58} />
                    ))}
                  </g>
                )}
              </g>
            );
          })}

          {chips.map((c, i) => (
            <g key={i} opacity={c.op * fach[0].op} stroke={corFachada} strokeWidth={3} fill="none">
              <circle cx={c.x} cy={CHAO_Y - 52} r={11} />
              <path d={`M ${c.x - 13} ${CHAO_Y} v -22 a 13 13 0 0 1 26 0 v 22`} />
            </g>
          ))}

          <text x={fach[0].x} y={CHAO_Y + 84} textAnchor="middle" fill={corFachada} opacity={fach[0].op}
                style={{ font: `800 ${corpoRotulo}px ${SANS}`, letterSpacing: 2 }}>{rotuloA}</text>
          <text x={fach[1].x} y={CHAO_Y + 84} textAnchor="middle" fill={corFachada} opacity={fach[1].op}
                style={{ font: `800 ${corpoRotulo}px ${SANS}`, letterSpacing: 2 }}>{rotuloB}</text>

          {frame >= fFio && (
            <path d={`M ${fioA.x} ${fioA.y} Q ${(fioA.x + fioB.x) / 2} ${(fioA.y + fioB.y) / 2 + sag} ${fioB.x} ${fioB.y}`}
                  fill="none" stroke={corBancada} strokeWidth={2.6} opacity={pFio * 0.9} />
          )}

          {frame >= fBancada - 2 && (
            <g opacity={interpolate(frame - fBancada, [-2, 3], [0, 1], clamp)}>
              <g stroke={corBancada} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.85}>
                <line x1={bancX - BANCADA.meiaMesa} y1={BANCADA.y + 4} x2={bancX + BANCADA.meiaMesa} y2={BANCADA.y + 4} />
                <line x1={bancX - BANCADA.meiaMesa + 22} y1={BANCADA.y + 4} x2={bancX - BANCADA.meiaMesa + 12} y2={BANCADA.pe} />
                <line x1={bancX + BANCADA.meiaMesa - 22} y1={BANCADA.y + 4} x2={bancX + BANCADA.meiaMesa - 12} y2={BANCADA.pe} />
              </g>
              <Torre x={bancX} y={BANCADA.y} estado={torreEstado} escala={escalaBancada}
                     frame={frame} fps={fps} cor={corTorre} corLed={corLed} />
            </g>
          )}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

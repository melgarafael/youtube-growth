import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, PISO, Ricochet, useImpact } from "./fx";
import { Traco } from "./kitAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const reservatorioDeDadosSchema = z.object({
  durF: z.number().default(174),
  impactFrame: z.number().default(148),
  mostraRotulos: z.boolean().default(false),
  rotulos: z.array(z.string()).default([]),
  fParedes: z.number().default(28),
  fFichas: z.number().default(54),
  fBaloes: z.number().default(84),
  fAcendeIa: z.number().default(117),
  fSalto: z.number().default(148),
  camada1Pct: z.number().default(22),
  camada2Pct: z.number().default(26),
  fatorBaloes: z.number().default(3),
  burstN: z.number().default(200),
  staggerFicha: z.number().default(3),
  staggerAcende: z.number().default(2),
  quiquePousoPx: z.number().default(4),
  pulsaVasoPct: z.number().default(8),
  glowSeparacao: z.boolean().default(false),
  nomeDeFornecedor: z.string().default(""),
  corVaso: z.string().default(KIN.gold),
  corFicha: z.string().default(KIN.gold),
  corBalaoIa: z.string().default(KIN.cyan),
  corBalaoHumano: z.string().default(KIN.paper),
  shake: z.number().default(3),
  fadeSaidaF: z.number().default(11),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof reservatorioDeDadosSchema>;

const V = { x: 555, y: 175, w: 810, h: 800, esp: 14, aresta: 5 };
const INT = { x: V.x + V.esp, y: V.y + 20, x2: V.x + V.w - V.esp, chao: V.y + V.h - V.esp };
const INT_H = INT.chao - INT.y;
const N_FICHAS = 8;

const Ficha: React.FC<{ x: number; y: number; w: number; h: number; cor: string }> = ({ x, y, w, h, cor }) => (
  <g stroke={cor} strokeWidth={3.4} fill="none" strokeLinecap="round">
    <rect x={x} y={y} width={w} height={h} rx={8} ry={8} />
    <circle cx={x + h * 0.52} cy={y + h * 0.36} r={h * 0.16} />
    <path d={`M ${x + h * 0.24} ${y + h * 0.78} a ${h * 0.28} ${h * 0.26} 0 0 1 ${h * 0.56} 0`} />
    <line x1={x + h * 0.92} y1={y + h * 0.36} x2={x + w - 16} y2={y + h * 0.36} />
    <line x1={x + h * 0.92} y1={y + h * 0.66} x2={x + w - 46} y2={y + h * 0.66} />
  </g>
);

const BalaoMsg: React.FC<{ x: number; y: number; w: number; h: number; cor: string; op?: number }>
  = ({ x, y, w, h, cor, op = 1 }) => (
    <g stroke={cor} strokeWidth={3} fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={op}>
      <rect x={x} y={y} width={w} height={h} rx={10} ry={10} />
      <path d={`M ${x + 18} ${y + h} L ${x + 12} ${y + h + 11} L ${x + 38} ${y + h}`} />
      <line x1={x + 16} y1={y + h * 0.4} x2={x + w - 20} y2={y + h * 0.4} />
      <line x1={x + 16} y1={y + h * 0.72} x2={x + w - 44} y2={y + h * 0.72} />
    </g>
  );

const rnd = (j: number, s: number) => {
  const v = Math.sin(j * 12.9898 + s * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

export const MotionReservatorioDeDados: React.FC<Props> = ({
  durF, impactFrame, mostraRotulos, rotulos, fParedes, fFichas, fBaloes, fAcendeIa, fSalto,
  camada1Pct, camada2Pct, fatorBaloes, burstN, staggerFicha, staggerAcende, quiquePousoPx,
  pulsaVasoPct, corVaso, corFicha, corBalaoIa, corBalaoHumano, shake, fadeSaidaF, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake, pulse: pulsaVasoPct / 100,
  });

  const flashPico = Math.max(flash, interpolate(frame, [fSalto - 1, fSalto, fSalto + 7], [0, 0.34, 0], clamp));

  const op = interpolate(frame, [1, 9, durF - fadeSaidaF, durF - 2], [0, 1, 1, 0], clamp);

  const pChao = interpolate(frame, [0, 4], [0, 1], { ...clamp, easing: OUT });
  const pParede = interpolate(frame, [4, 10], [0, 1], { ...clamp, easing: OUT });
  const pEsp = interpolate(frame, [fParedes, fParedes + 8], [0, 1], { ...clamp, easing: OUT });

  const h1 = (camada1Pct / 100) * INT_H;
  const h2 = (camada2Pct / 100) * INT_H;
  const topo1 = INT.chao - h1;
  const topo2 = topo1 - h2;

  const fCols = 4;
  const fW = 170;
  const fH = 62;
  const fGap = (INT.x2 - INT.x - fCols * fW) / (fCols + 1);
  const fRowH = h1 / (N_FICHAS / fCols);

  const nBaloes = N_FICHAS * fatorBaloes;
  const bCols = 6;
  const bRows = nBaloes / bCols;
  const bW = 112;
  const bH = 44;
  const bGap = (INT.x2 - INT.x - bCols * bW) / (bCols + 1);
  const bRowH = h2 / bRows;

  const cai = (start: number, dur: number, yFim: number) => {
    const t = interpolate(frame, [start, start + dur], [0, 1], clamp);
    const y = -110 + (yFim + 110) * t * t;
    const u = interpolate(frame, [start + dur, start + dur + 7], [0, 1], clamp);
    return { y: t < 1 ? y : yFim - quiquePousoPx * Math.sin(Math.PI * u), vivo: frame >= start };
  };

  const nivel3 = interpolate(frame, [fSalto - 2, fSalto + 3], [0, 1], { ...clamp, easing: OUT });
  const topo3 = topo2 - (topo2 - INT.y) * nivel3;

  const escalaVaso = 1 + pulse;
  const cxVaso = V.x + V.w / 2;
  const cyVaso = V.y + V.h / 2;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="malhaChao" patternUnits="userSpaceOnUse" width={16} height={16}>
            <line x1={0} y1={16} x2={16} y2={0} stroke={corVaso} strokeWidth={2} />
          </pattern>
          <clipPath id="dentroDoVaso">
            <rect x={INT.x} y={INT.y - 40} width={INT.x2 - INT.x} height={INT.chao - INT.y + 40} />
          </clipPath>
        </defs>

        <g opacity={op} transform={`translate(${shakeX} ${shakeY})`}>
          <g transform={`translate(${cxVaso} ${cyVaso}) scale(${escalaVaso}) translate(${-cxVaso} ${-cyVaso})`}>
            <g clipPath="url(#dentroDoVaso)">
              {Array.from({ length: N_FICHAS }, (_, i) => {
                const c = i % fCols;
                const r = Math.floor(i / fCols);
                const yFim = INT.chao - (r + 1) * fRowH + (fRowH - fH) / 2;
                const { y, vivo } = cai(fFichas + i * staggerFicha, 14, yFim);
                if (!vivo) return null;
                return <Ficha key={`f${i}`} x={INT.x + fGap + c * (fW + fGap)} y={y} w={fW} h={fH} cor={corFicha} />;
              })}

              {Array.from({ length: nBaloes }, (_, i) => {
                const c = Math.floor(i / bRows);
                const r = i % bRows;
                const yFim = topo1 - (r + 1) * bRowH + (bRowH - bH) / 2;
                const { y, vivo } = cai(fBaloes + i, 10, yFim);
                if (!vivo) return null;
                const ia = (r + c) % 2 === 0;
                const acende = ia
                  ? interpolate(frame, [fAcendeIa + c * staggerAcende, fAcendeIa + c * staggerAcende + 6], [0, 1], clamp)
                  : 0;

                const osc = r === bRows - 1 && frame > fSalto + 2 ? 3 * Math.sin((frame - fSalto) * 0.24 + c) : 0;
                const x = INT.x + bGap + c * (bW + bGap);
                return (
                  <g key={`b${i}`}>
                    <BalaoMsg x={x} y={y + osc} w={bW} h={bH} cor={corBalaoHumano} op={1 - acende} />
                    {acende > 0 && <BalaoMsg x={x} y={y + osc} w={bW} h={bH} cor={corBalaoIa} op={acende} />}
                  </g>
                );
              })}

              {nivel3 > 0.001 && (
                <g>
                  <rect x={INT.x} y={topo3} width={INT.x2 - INT.x} height={topo2 - topo3}
                    fill={corVaso} opacity={0.1} />
                  {Array.from({ length: burstN }, (_, j) => {
                    const prof = rnd(j, 1);
                    if (prof > nivel3) return null;
                    return (
                      <circle key={j}
                        cx={INT.x + 10 + rnd(j, 2) * (INT.x2 - INT.x - 20)}
                        cy={topo2 - prof * (topo2 - INT.y)}
                        r={3 + (j % 3) * 1.4}
                        fill={corVaso}
                        opacity={0.28 + (j % 4) * 0.07}
                      />
                    );
                  })}
                </g>
              )}
            </g>

            <Traco x1={V.x} y1={V.y + V.h} x2={V.x + V.w} y2={V.y + V.h} p={pChao} w={V.aresta} cor={corVaso} linecap="butt" />
            <Traco x1={V.x} y1={V.y + V.h} x2={V.x} y2={V.y} p={pParede} w={V.aresta} cor={corVaso} linecap="butt" />
            <Traco x1={V.x + V.w} y1={V.y + V.h} x2={V.x + V.w} y2={V.y} p={pParede} w={V.aresta} cor={corVaso} linecap="butt" />

            {pEsp > 0.001 && (
              <g>
                <Traco x1={INT.x} y1={INT.chao} x2={INT.x} y2={V.y + 6} p={pEsp} w={3} cor={corVaso} opacity={0.85} linecap="butt" />
                <Traco x1={INT.x2} y1={INT.chao} x2={INT.x2} y2={V.y + 6} p={pEsp} w={3} cor={corVaso} opacity={0.85} linecap="butt" />
                <Traco x1={INT.x} y1={INT.chao} x2={INT.x2} y2={INT.chao} p={pEsp} w={3} cor={corVaso} opacity={0.85} linecap="butt" />
                <rect x={INT.x} y={INT.chao} width={INT.x2 - INT.x} height={V.esp}
                  fill="url(#malhaChao)" opacity={0.55 * pEsp} />
              </g>
            )}
          </g>

          {mostraRotulos && rotulos.map((t, i) => (
            <text key={i} x={960} y={120 + i * 70} textAnchor="middle" fontFamily={SANS}
              fontWeight={800} fontSize={Math.max(PISO, 64)} fill={corVaso}>{t}</text>
          ))}
        </g>
      </svg>

      <div style={{ position: "absolute", left: cxVaso, top: V.y + 30, opacity: op }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corVaso, corBalaoIa]}
          count={14} spread={210} />
      </div>
      <Flash opacity={flashPico * op} color={corVaso} at="50% 20%" />
    </AbsoluteFill>
  );
};

export const reservatorioDeDadosDefaults: Props = {
  durF: 174,
  impactFrame: 148,
  mostraRotulos: false,
  rotulos: [],
  fParedes: 28,
  fFichas: 54,
  fBaloes: 84,
  fAcendeIa: 117,
  fSalto: 148,
  camada1Pct: 22,
  camada2Pct: 26,
  fatorBaloes: 3,
  burstN: 200,
  staggerFicha: 3,
  staggerAcende: 2,
  quiquePousoPx: 4,
  pulsaVasoPct: 8,
  glowSeparacao: false,
  nomeDeFornecedor: "",
  corVaso: KIN.gold,
  corFicha: KIN.gold,
  corBalaoIa: KIN.cyan,
  corBalaoHumano: KIN.paper,
  shake: 3,
  fadeSaidaF: 11,
};

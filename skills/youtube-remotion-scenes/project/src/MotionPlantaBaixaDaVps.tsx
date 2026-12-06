import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, Ricochet, SUCK, useImpact } from "./fx";
import { Traco } from "./kitAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const plantaBaixaDaVpsSchema = z.object({
  durF: z.number().default(144),
  impactFrame: z.number().default(85),
  rotuloPiso: z.string().default("4 GB"),
  corpoRotulo: z.number().default(88),
  pegadas: z.number().default(4),
  fPegadas: z.array(z.number()).default([12, 19, 22, 25]),
  framesPathDrawPegada: z.number().default(6),
  fQuintaNasce: z.number().default(43),
  fRecusa: z.number().default(85),
  fVerde: z.number().default(115),

  areaLivrePct: z.number().default(25),
  fatorAreaQuinta: z.number().default(3),

  vistaDeCima: z.boolean().default(true),
  temQueda: z.boolean().default(false),
  temNivel: z.boolean().default(false),
  temLuzQueAcende: z.boolean().default(false),
  corPiso: z.string().default(KIN.gold),
  corPegada: z.string().default(KIN.gold),
  corQuinta: z.string().default(KIN.grid),
  corRecusa: z.string().default(KIN.red),
  corOk: z.string().default(KIN.green),
  shake: z.number().default(3.4),
  ricochetN: z.number().default(12),
  rotacaoSaidaGraus: z.number().default(18),
  staggerVerde: z.number().default(4),
  fadeSaidaF: z.number().default(11),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof plantaBaixaDaVpsSchema>;

const PISO = { x: 400, y: 168, w: 1120, h: 720 };
const GAP_ROTULO = 132;

const POUSO = { x: 390, y: 112 };

const RectDraw: React.FC<{
  x: number; y: number; w: number; h: number; r: number;
  p?: number; cor: string; sw: number; opacity?: number;
}> = ({ x, y, w, h, r, p = 1, cor, sw, opacity = 1 }) => {
  const per = 2 * (w - 2 * r) + 2 * (h - 2 * r) + 2 * Math.PI * r;
  return (
    <rect
      x={x} y={y} width={w} height={h} rx={r} ry={r}
      fill="none" stroke={cor} strokeWidth={sw} opacity={opacity}
      strokeDasharray={per}
      strokeDashoffset={per * (1 - Math.max(0, Math.min(1, p)))}
      strokeLinecap="round"
    />
  );
};

const Balao: React.FC<{ cx: number; cy: number; w: number; h: number; cor: string; sw: number; opacity?: number }>
  = ({ cx, cy, w, h, cor, sw, opacity = 1 }) => {
    const x = cx - w / 2;
    const y = cy - h / 2;
    const r = Math.min(26, h * 0.3);
    return (
      <g opacity={opacity} stroke={cor} strokeWidth={sw} fill="none" strokeLinejoin="round" strokeLinecap="round">
        <rect x={x} y={y} width={w} height={h} rx={r} ry={r} />
        <path d={`M ${x + w * 0.22} ${y + h} L ${x + w * 0.16} ${y + h + h * 0.3} L ${x + w * 0.44} ${y + h}`} />
        {w < 700 && (
          <>
            <line x1={x + w * 0.22} y1={y + h * 0.38} x2={x + w * 0.78} y2={y + h * 0.38} />
            <line x1={x + w * 0.22} y1={y + h * 0.66} x2={x + w * 0.6} y2={y + h * 0.66} />
          </>
        )}
      </g>
    );
  };

export const MotionPlantaBaixaDaVps: React.FC<Props> = ({
  durF, impactFrame, rotuloPiso, corpoRotulo, pegadas, fPegadas, framesPathDrawPegada,
  fQuintaNasce, fRecusa, fVerde, areaLivrePct, fatorAreaQuinta,
  corPiso, corPegada, corQuinta, corRecusa, corOk,
  shake, ricochetN, rotacaoSaidaGraus, staggerVerde, fadeSaidaF, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake, pulse: 0.05 });

  const flashPico = Math.max(flash, interpolate(frame, [fRecusa - 1, fRecusa, fRecusa + 7], [0, 0.36, 0], clamp));

  const op = interpolate(frame, [1, 9, durF - fadeSaidaF, durF - 2], [0, 1, 1, 0], clamp);

  const seg = (a: number, b: number) => interpolate(frame, [a, b], [0, 1], { ...clamp, easing: OUT });
  const B = { x2: PISO.x + PISO.w, y2: PISO.y + PISO.h };
  const meio = PISO.x + PISO.w / 2;

  const perimetro = (cor: string, opacity: number) => (
    <g opacity={opacity}>
      <Traco x1={PISO.x} y1={PISO.y} x2={B.x2} y2={PISO.y} p={seg(0, 3)} w={5} cor={cor} linecap="butt" />
      <Traco x1={B.x2} y1={PISO.y} x2={B.x2} y2={B.y2} p={seg(3, 6)} w={5} cor={cor} linecap="butt" />
      <Traco x1={B.x2} y1={B.y2} x2={meio + GAP_ROTULO} y2={B.y2} p={seg(6, 7.5)} w={5} cor={cor} linecap="butt" />
      <Traco x1={meio - GAP_ROTULO} y1={B.y2} x2={PISO.x} y2={B.y2} p={seg(7.5, 9)} w={5} cor={cor} linecap="butt" />
      <Traco x1={PISO.x} y1={B.y2} x2={PISO.x} y2={PISO.y} p={seg(9, 12)} w={5} cor={cor} linecap="butt" />
    </g>
  );

  const cols = Math.ceil(Math.sqrt(pegadas));
  const rows = Math.ceil(pegadas / cols);
  const fracLin = Math.sqrt((1 - areaLivrePct / 100) / pegadas);
  const pw = PISO.w * fracLin;
  const ph = PISO.h * fracLin;
  const gx = (PISO.w - cols * pw) / (cols + 1);
  const gy = (PISO.h - rows * ph) / (rows + 1);

  const verdeDe = (i: number) =>
    interpolate(frame, [fVerde + i * staggerVerde, fVerde + i * staggerVerde + 8], [0, 1], clamp);

  const qw = pw * fatorAreaQuinta;
  const qh = ph * fatorAreaQuinta;
  const pousoX = POUSO.x;
  const pousoY = POUSO.y;
  const tDesliza = interpolate(frame, [fQuintaNasce, fRecusa], [0, 1], { ...clamp, easing: SUCK });
  const pQuinta = interpolate(frame, [fQuintaNasce, fQuintaNasce + 18], [0, 1], { ...clamp, easing: OUT });
  const tSai = interpolate(frame, [fRecusa + 7, fRecusa + 29], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const qx = pousoX + 300 * (1 - tDesliza) + 1700 * tSai;
  const qy = pousoY - 160 * (1 - tDesliza);

  const opHachura = interpolate(tDesliza, [0.45, 1], [0, 0.26], clamp);
  const opQuinta = interpolate(frame, [fQuintaNasce, fQuintaNasce + 3], [0, 1], clamp) * (1 - tSai);

  const opRecusa = interpolate(frame, [fRecusa - 1, fRecusa, fRecusa + 8, fVerde], [0, 1, 1, 0], clamp);
  const pMalha = interpolate(frame, [6, 16], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="hachPeg" patternUnits="userSpaceOnUse" width={20} height={20}>
            <line x1={0} y1={20} x2={20} y2={0} stroke={corPegada} strokeWidth={2.4} />
          </pattern>
          <pattern id="hachQui" patternUnits="userSpaceOnUse" width={20} height={20}>
            <line x1={0} y1={20} x2={20} y2={0} stroke={KIN.ink} strokeWidth={2.6} />
          </pattern>
        </defs>
        <g opacity={op} transform={`translate(${shakeX} ${shakeY})`}>
          <g opacity={0.9 * pMalha}>
            {Array.from({ length: 11 }, (_, i) => (
              <line key={`v${i}`} x1={PISO.x + (i + 1) * (PISO.w / 12)} y1={PISO.y}
                x2={PISO.x + (i + 1) * (PISO.w / 12)} y2={B.y2} stroke={KIN.grid} strokeWidth={2} />
            ))}
            {Array.from({ length: 5 }, (_, i) => (
              <line key={`h${i}`} x1={PISO.x} y1={PISO.y + (i + 1) * (PISO.h / 6)}
                x2={B.x2} y2={PISO.y + (i + 1) * (PISO.h / 6)} stroke={KIN.grid} strokeWidth={2} />
            ))}
          </g>

          {perimetro(corPiso, 1)}
          {opRecusa > 0.01 && perimetro(corRecusa, opRecusa)}

          <text
            x={meio} y={B.y2} textAnchor="middle" dominantBaseline="central"
            fontFamily={SANS} fontWeight={800} fontSize={corpoRotulo} fill={corPiso}
            letterSpacing={2} opacity={interpolate(frame, [1, 9], [0, 1], clamp)}
          >
            {rotuloPiso}
          </text>

          {Array.from({ length: pegadas }, (_, i) => {
            const c = i % cols;
            const r = Math.floor(i / cols);
            const x = PISO.x + gx + c * (pw + gx);
            const y = PISO.y + gy + r * (ph + gy);
            const f0 = fPegadas[i] ?? 12 + i * 4;
            const p = interpolate(frame, [f0, f0 + framesPathDrawPegada], [0, 1], { ...clamp, easing: OUT });
            if (p <= 0) return null;
            const nasce = interpolate(frame, [f0 + 2, f0 + 8], [0, 1], clamp);

            const pulso = 1 + 0.055 * Math.sin((frame - f0) * (0.17 + i * 0.021) + i * 1.7);
            const g = verdeDe(i);
            return (
              <g key={i}>
                <rect x={x} y={y} width={pw} height={ph} rx={26} ry={26} fill="url(#hachPeg)" opacity={0.2 * nasce} />
                <RectDraw x={x} y={y} w={pw} h={ph} r={26} p={p} cor={corPegada} sw={4.5} />
                <g transform={`translate(${x + pw / 2} ${y + ph / 2}) scale(${pulso}) translate(${-(x + pw / 2)} ${-(y + ph / 2)})`}
                  opacity={nasce}>
                  <Balao cx={x + pw / 2} cy={y + ph / 2 - 12} w={pw * 0.44} h={ph * 0.40} cor={corPegada} sw={5} opacity={1 - g} />
                  <Balao cx={x + pw / 2} cy={y + ph / 2 - 12} w={pw * 0.44} h={ph * 0.40} cor={corOk} sw={5} opacity={g} />
                </g>
              </g>
            );
          })}

          {opQuinta > 0.01 && (
            <g opacity={opQuinta}
              transform={`translate(${qx + qw / 2} ${qy + qh / 2}) rotate(${rotacaoSaidaGraus * tSai}) translate(${-(qw / 2)} ${-(qh / 2)})`}>
              <rect x={0} y={0} width={qw} height={qh} rx={40} ry={40} fill="url(#hachQui)" opacity={opHachura * pQuinta} />
              <RectDraw x={0} y={0} w={qw} h={qh} r={40} p={pQuinta} cor={corQuinta} sw={12} />
              <RectDraw x={0} y={0} w={qw} h={qh} r={40} p={pQuinta} cor={KIN.ink} sw={2.5} opacity={0.6} />
              <Balao cx={qw / 2} cy={qh / 2 - 40} w={pw * 0.44 * fatorAreaQuinta} h={ph * 0.40 * fatorAreaQuinta}
                cor={corQuinta} sw={14} opacity={pQuinta} />
              <Balao cx={qw / 2} cy={qh / 2 - 40} w={pw * 0.44 * fatorAreaQuinta} h={ph * 0.40 * fatorAreaQuinta}
                cor={KIN.ink} sw={5} opacity={0.62 * pQuinta} />
            </g>
          )}
        </g>
      </svg>

      <div style={{ position: "absolute", left: pousoX + qw - 58, top: pousoY + 52, opacity: op }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corRecusa, KIN.ink]}
          count={ricochetN} spread={170} />
      </div>
      <div style={{ position: "absolute", left: pousoX + 60, top: pousoY + qh - 54, opacity: op }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.ink, corRecusa]}
          count={ricochetN} spread={170} />
      </div>
      <Flash opacity={flashPico * op} color={corRecusa} at="58% 54%" />
    </AbsoluteFill>
  );
};

export const plantaBaixaDaVpsDefaults: Props = {
  durF: 144,
  impactFrame: 85,
  rotuloPiso: "4 GB",
  corpoRotulo: 88,
  pegadas: 4,
  fPegadas: [12, 19, 22, 25],
  framesPathDrawPegada: 6,
  fQuintaNasce: 43,
  fRecusa: 85,
  fVerde: 115,
  areaLivrePct: 25,
  fatorAreaQuinta: 3,
  vistaDeCima: true,
  temQueda: false,
  temNivel: false,
  temLuzQueAcende: false,
  corPiso: KIN.gold,
  corPegada: KIN.gold,
  corQuinta: KIN.grid,
  corRecusa: KIN.red,
  corOk: KIN.green,
  shake: 3.4,
  ricochetN: 12,
  rotacaoSaidaGraus: 18,
  staggerVerde: 4,
  fadeSaidaF: 11,
};

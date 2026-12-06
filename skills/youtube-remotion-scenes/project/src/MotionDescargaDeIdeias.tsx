import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, cobre, Flash, GlowDefs, KIN, OUT, Ricochet, Scrim, SUCK, useImpact } from "./fx";
import { useFade } from "./kitAgenda";

export const descargaIdeiasSchema = z.object({
  durF: z.number().default(130),
  impactFrame: z.number().default(65),
  transparent: z.boolean().default(true),
  anchor: z.string().default("1580,40,1900,560"),
  fadeOutF: z.number().default(7),
  scrimIntensity: z.number().default(0.86),

  scrimCx: z.number().default(0.5),
  scrimCy: z.number().default(0.45),
  baseW: z.number().default(260),
  baseY: z.number().default(470),
  blocoUmW: z.number().default(140),
  blocoUmH: z.number().default(44),
  blocosIniciais: z.number().default(3),
  rajadaN: z.number().default(11),
  rajadaStaggerF: z.number().default(2),
  corPrincipal: z.string().default(KIN.gold),
  corSecundaria: z.string().default(KIN.cyan),
  rajadaCyanN: z.number().default(4),
  compactaLeadF: z.number().default(106),
  compactaImpactF: z.number().default(110),
  compactaDurF: z.number().default(5),
  blocoFinalW: z.number().default(200),
  blocoFinalH: z.number().default(300),
  blocoFinalStroke: z.number().default(3),
  blocoFinalFillOp: z.number().default(0.1),

  rotulos: z.array(z.string()).default([]),
});
type Props = z.infer<typeof descargaIdeiasSchema>;

export const descargaIdeiasDefaults: Props = descargaIdeiasSchema.parse({});

const rnd = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const LARG_INICIAIS = [0.857, 0.743, 0.657];

export const MotionDescargaDeIdeias: React.FC<Props> = (P) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const [zx, zy, zx2, zy2] = P.anchor.split(",").map(Number);
  const zw = zx2 - zx;
  const zh = zy2 - zy;
  const cx = zx + zw / 2;

  const N = 1 + P.blocosIniciais + P.rajadaN;
  const h = P.blocoUmH;
  const pisoTop = zy + P.baseY - 3;
  const pilhaH = P.blocoFinalH + h * 0.45;
  const pitch = (pilhaH - h) / (N - 1);
  const fatiaH = P.blocoFinalH / N;
  const finalBase = pisoTop;

  const pecas = Array.from({ length: N }, (_, i) => {
    const rajada = i > P.blocosIniciais;
    const j = i - P.blocosIniciais - 1;

    const nasceF = i === 0 ? 12 : rajada ? P.impactFrame - 3 + j * P.rajadaStaggerF : 24 + (i - 1) * 4;
    const quedaF = 9;
    const w = i === 0
      ? P.blocoUmW
      : rajada
        ? 60 + rnd(j * 3.7) * 90
        : P.blocoUmW * LARG_INICIAIS[i - 1];

    const y0 = i === 0 ? -50 : rajada ? -25 - j * 30 : -50 - (i - 1) * 26;
    const cyRep = pisoTop - h / 2 - i * pitch;
    const xRep = i === 0 ? 0 : (rnd(i * 9.3) - 0.5) * zw * 0.13;
    const rot = i === 0 ? -3 : rajada ? (rnd(i * 5.1) - 0.5) * 8 : (i % 2 ? 2 : -2);
    const desliza = rajada && j >= P.rajadaN - 4 ? (rnd(i * 2.9) - 0.5) * 20 : 0;

    const cyan = rajada && (j * 4) % P.rajadaN < P.rajadaCyanN;
    return { nasceF, quedaF, w, y0: zy + y0, cyRep, xRep, rot, desliza, cor: cyan ? P.corSecundaria : P.corPrincipal };
  });

  const estado = (p: typeof pecas[number]) => {
    const cai = (f: number) => {
      const t = interpolate(f, [p.nasceF, p.nasceF + p.quedaF], [0, 1], { ...clamp, easing: SUCK });
      return { t, y: p.y0 + (p.cyRep - p.y0) * t };
    };
    const agora = cai(frame);
    const vel = Math.abs(agora.y - cai(frame - 1).y);
    const land = p.nasceF + p.quedaF;
    const dl = frame - land;
    const shake = dl >= 0 && dl < 5 ? Math.sin(dl * 2.4) * 2 * (1 - dl / 5) : 0;
    const dx = interpolate(frame, [land, land + 8], [p.desliza, 0], { ...clamp, easing: OUT });
    return {
      vivo: frame >= p.nasceF,
      y: agora.y + shake,
      x: p.xRep + dx,
      blur: Math.min(18, vel * 0.35),
      rotK: interpolate(agora.t, [0, 1], [1.6, 1], clamp),
    };
  };

  const pico = useImpact(frame, fps, P.impactFrame, { shake: 3.2, pulse: 0.16 });
  const flashUm = interpolate(frame - 21, [0, 3, 9], [0, 0.3, 0], clamp);
  const flashComp = interpolate(frame - P.compactaImpactF, [0, 3, 11], [0, 0.24, 0], clamp);
  const pulsoComp = interpolate(
    spring({ frame: frame - P.compactaImpactF, fps, config: { damping: 10, mass: 0.5, stiffness: 220 } }),
    [0, 0.45, 1], [0, 0.06, 0], clamp);

  const afunda = interpolate(
    spring({ frame: frame - 21, fps, config: { damping: 9, mass: 0.4, stiffness: 220 } }),
    [0, 0.4, 1], [0, 6, 0], clamp);

  const respiro = Math.sin(interpolate(frame, [0, 11], [0, Math.PI], clamp));

  const dOsc = frame - (P.impactFrame + 8);
  const oscil = dOsc > 0 ? 1.5 * Math.exp(-dOsc / 14) * Math.sin(dOsc * 0.5) : 0;

  const align = interpolate(frame, [P.compactaLeadF, P.compactaImpactF], [0, 1], { ...clamp, easing: OUT });
  const comp = interpolate(frame, [P.compactaImpactF, P.compactaImpactF + P.compactaDurF], [0, 1], { ...clamp, easing: SUCK });

  const scx = ((zx + zw * P.scrimCx) / 1920) * 100;
  const scyPx = zy + zh * P.scrimCy;
  const scy = (scyPx / 1080) * 100;
  const meiaX = P.baseW / 2 + 16;
  const meiaY = Math.max(scyPx - (pisoTop - pilhaH), pisoTop + 18 - scyPx);

  const fade = useFade(P.durF, P.fadeOutF);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  const brilho = 0.86 + 0.14 * Math.sin((frame - P.compactaImpactF) * 0.22);

  return (
    <AbsoluteFill>
      <Scrim
        cx={scx} cy={scy}
        rx={cobre(meiaX, 1920)} ry={cobre(meiaY, 1080)}
        intensity={P.scrimIntensity * 0.55 * fade}
      />
      <Scrim
        cx={scx} cy={scy}
        rx={cobre(meiaX * 1.5, 1920)} ry={cobre(meiaY * 1.5, 1080)}
        intensity={P.scrimIntensity * 0.42 * fade}
      />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <GlowDefs id="dq-glow" std={4} />
          <linearGradient id="dq-boca" x1="0" y1={zy} x2="0" y2={zy + 100}
                          gradientUnits="userSpaceOnUse" colorInterpolation="sRGB">
            <stop offset="0" stopColor="#000" />
            <stop offset="1" stopColor="#fff" />
          </linearGradient>
          <mask id="dq-mask" maskUnits="userSpaceOnUse" x={zx - 60} y={zy} width={zw + 120} height={zh + 24}>
            <rect x={zx - 60} y={zy} width={zw + 120} height={100} fill="url(#dq-boca)" />
            <rect x={zx - 60} y={zy + 100} width={zw + 120} height={zh - 76} fill="#fff" />
          </mask>
        </defs>
        <g opacity={fade}>
          <g transform={`translate(0 ${afunda})`}>
            <rect x={cx - P.baseW / 2 - 10} y={pisoTop - 7} width={P.baseW + 20} height={20}
                  fill={P.corPrincipal} opacity={0.09 + 0.1 * respiro} rx={3} />
            <rect x={cx - P.baseW / 2} y={pisoTop} width={P.baseW} height={8} fill={KIN.grid} />
            <rect x={cx - P.baseW / 2} y={pisoTop} width={P.baseW} height={3.5}
                  fill={P.corPrincipal} opacity={0.62 + 0.38 * respiro} />
          </g>

          <g mask="url(#dq-mask)" transform={
            `translate(${pico.shakeX} ${pico.shakeY}) ` +
            `rotate(${oscil * (1 - align)} ${cx} ${pisoTop}) ` +
            `translate(${cx} ${finalBase - P.blocoFinalH / 2}) scale(${1 + pico.pulse + pulsoComp}) translate(${-cx} ${-(finalBase - P.blocoFinalH / 2)})`
          }>
            {pecas.map((p, i) => {
              const e = estado(p);
              if (!e.vivo) return null;
              const alvoY = finalBase - fatiaH / 2 - i * fatiaH;
              const x = cx + e.x * (1 - align) * (1 - comp);
              const y = lerp(e.y, alvoY, comp);
              const w = lerp(p.w, P.blocoFinalW, comp);
              const hh = lerp(h, fatiaH, comp);
              const esticaY = (hh + e.blur * (1 - comp)) / hh;
              const rot = p.rot * e.rotK * (1 - align);
              return (
                <g key={i} transform={`translate(${x} ${y}) rotate(${rot}) scale(1 ${esticaY})`}>
                  <rect
                    x={-w / 2} y={-hh / 2} width={w} height={hh}
                    fill={p.cor}
                    fillOpacity={lerp(e.blur > 6 ? 0.72 : 0.9, 0, comp)}
                    stroke="rgba(7,9,14,0.9)"
                    strokeWidth={1.6}
                    strokeOpacity={0.78 * (1 - comp)}
                  />
                </g>
              );
            })}

            {comp > 0.02 && (
              <rect
                x={cx - P.blocoFinalW / 2} y={finalBase - P.blocoFinalH} width={P.blocoFinalW} height={P.blocoFinalH}
                fill={P.corPrincipal} fillOpacity={P.blocoFinalFillOp * comp}
                rx={0}
                stroke={P.corPrincipal} strokeWidth={P.blocoFinalStroke} strokeOpacity={comp * brilho}
                filter="url(#dq-glow)"
              />
            )}
          </g>
        </g>
      </svg>

      <div style={{ position: "absolute", left: zx, top: zy, width: zw, height: zh, overflow: "hidden", pointerEvents: "none", opacity: fade }}>
        <Flash opacity={flashUm} color={P.corPrincipal} at="50% 82%" />
        <Flash opacity={pico.flash} color={P.corPrincipal} at="50% 56%" />
        <Flash opacity={flashComp} color={P.corSecundaria} at="50% 60%" />
        <div style={{ position: "absolute", left: zw / 2, top: P.baseY - 30, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={21} colors={[P.corPrincipal, P.corSecundaria]} count={8} spread={90} />
        </div>
        <div style={{ position: "absolute", left: zw / 2, top: P.baseY - 140, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={P.impactFrame} colors={[P.corPrincipal, P.corSecundaria]} count={18} spread={170} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

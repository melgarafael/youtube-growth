import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, PISO, SNAP, SUCK, useImpact } from "./fx";
import { useFade } from "./kitAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const ganhaGanhaSchema = z.object({
  durF: z.number().default(112),
  impactFrame: z.number().default(12),
  transparent: z.boolean().optional(),
  corComum: z.string().default(KIN.cyan),
  corPessoal: z.string().default(KIN.gold),
  fundo: z.string().default(KIN.bg),
  lajesTronco: z.number().default(7),
  lajesTroncoFim: z.number().default(9),
  troncoW: z.number().default(620),
  lajeH: z.number().default(58),
  lajeGap: z.number().default(10),
  troncoCentro: z.tuple([z.number(), z.number()]).default([960, 556] as [number, number]),
  pilhaW: z.number().default(300),
  pilhaLajes: z.number().default(3),
  pilhaLajesFim: z.number().default(5),
  pilhaEsq: z.tuple([z.number(), z.number()]).default([330, 700] as [number, number]),
  pilhaDir: z.tuple([z.number(), z.number()]).default([1590, 700] as [number, number]),
  rotulo: z.string().default("COMUNIDADE"),
  rotuloPx: z.number().default(72),
  rotuloY: z.number().default(940),
  ciclos: z.number().default(2),
});
type Props = z.infer<typeof ganhaGanhaSchema>;

const mix = (a: string, b: string, t: number) => {
  const p = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const [r1, g1, b1] = p(a);
  const [r2, g2, b2] = p(b);
  const c = (x: number, y: number) => Math.round(x + (y - x) * Math.max(0, Math.min(1, t)));
  return `rgb(${c(r1, r2)},${c(g1, g2)},${c(b1, b2)})`;
};

const voo = (
  t: number, a: readonly [number, number], b: readonly [number, number], apexY: number, ctrlX?: number,
) => {
  const cy = (4 * apexY - a[1] - b[1]) / 2;
  const cx = ctrlX ?? (a[0] + b[0]) / 2;
  const u = 1 - t;
  return {
    x: u * u * a[0] + 2 * u * t * cx + t * t * b[0],
    y: u * u * a[1] + 2 * u * t * cy + t * t * b[1],
  };
};

const banco = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  let g = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  if (g > 90) g -= 180;
  if (g < -90) g += 180;
  return Math.max(-26, Math.min(26, g * 0.5));
};

const Laje: React.FC<{
  cx: number; cy: number; w: number; h: number; cor: string;
  op?: number; s?: number; forte?: number; rastro?: boolean; rot?: number;
}> = ({ cx, cy, w, h, cor, op = 1, s = 1, forte = 0, rastro, rot = 0 }) => (
  <g transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${s})`} opacity={op}>
    {!rastro && (
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8}
        fill="none" stroke={cor} strokeWidth={7 + forte * 5} opacity={0.14 + forte * 0.16} />
    )}
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8}
      fill={rastro ? "none" : cor} fillOpacity={0.085 + forte * 0.26}
      stroke={cor} strokeWidth={rastro ? 2 : 3 + forte * 1.8} />
    {!rastro && (
      <path d={`M -26 ${-h / 2} l 9 -10 h 34 l 9 10 M -26 ${h / 2} l 9 -10 h 34 l 9 10`}
        fill="none" stroke={cor} strokeWidth={2.4} strokeOpacity={0.55 + forte * 0.4}
        strokeLinejoin="round" />
    )}
  </g>
);

export const MotionGanhaGanha: React.FC<Props> = ({
  durF, impactFrame, transparent, corComum, corPessoal, fundo,
  lajesTronco, lajesTroncoFim, troncoW, lajeH, lajeGap, troncoCentro,
  pilhaW, pilhaLajes, pilhaLajesFim, pilhaEsq, pilhaDir,
  rotulo, rotuloPx, rotuloY, ciclos,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const op = useFade(durF);
  const { shakeX, shakeY, pulse, flash } = useImpact(frame, fps, impactFrame, { shake: 2, pulse: 0.12 });

  const passo = lajeH + lajeGap;
  const alt = (n: number) => n * lajeH + Math.max(0, n - 1) * lajeGap;

  const baseTronco = troncoCentro[1] + alt(lajesTroncoFim) / 2;
  const basePilha = pilhaEsq[1] + alt(pilhaLajesFim) / 2;
  const cyT = (i: number) => baseTronco - i * passo - lajeH / 2;
  const cyP = (i: number) => basePilha - i * passo - lajeH / 2;

  const CIC = [
    { sobeIni: 4, sobeFim: impactFrame, desceIni: 30, desceFim: 46 },
    { sobeIni: 56, sobeFim: 66, desceIni: 70, desceFim: 84 },
  ].slice(0, Math.max(1, Math.min(2, ciclos)));

  const pulsoEm = (f0: number, dur = 14) => interpolate(frame - f0, [0, 2, dur], [0, 1, 0], clamp);

  const pulsoFim = interpolate(frame, [durF - 24, durF - 18, durF - 11], [0, 1, 0], clamp);

  const nascer = (f0: number) =>
    spring({ frame: frame - f0, fps, config: { damping: 12, mass: 0.5, stiffness: 210 } });

  const recebidas = CIC.filter((c) => frame >= c.desceFim).length;
  const nPilha = Math.min(pilhaLajesFim, pilhaLajes + recebidas);
  const nTronco = frame >= CIC[0].sobeFim ? lajesTroncoFim : lajesTronco;

  const voos = CIC.flatMap((c, ci) => {
    const slotP = pilhaLajes + ci;
    const slotT = [lajesTronco, lajesTronco + 1];
    const subir = (px: number, k: number) => ({
      ini: c.sobeIni + k * 2, fim: c.sobeFim - (1 - k) * 3, ease: SUCK,
      a: [px, cyP(slotP)] as [number, number],
      b: [troncoCentro[0], cyT(slotT[k])] as [number, number],
      apex: k === 0 ? 250 : 206, ctrlX: undefined as number | undefined,
      w0: pilhaW, w1: troncoW, wt: [0.88, 1] as [number, number],
      c0: corPessoal, c1: corComum, flip: [0.74, 0.99] as [number, number],
    });
    const descer = (px: number, k: number) => ({
      ini: c.desceIni + k * 2, fim: c.desceFim - (1 - k) * 3, ease: OUT,
      a: [troncoCentro[0], cyT(lajesTroncoFim - 1)] as [number, number],
      b: [px, cyP(slotP)] as [number, number],
      apex: 520, ctrlX: px,
      w0: troncoW, w1: pilhaW, wt: [0, 0.32] as [number, number],
      c0: corComum, c1: corPessoal, flip: [0.02, 0.26] as [number, number],
    });
    return [subir(pilhaEsq[0], 0), subir(pilhaDir[0], 1), descer(pilhaEsq[0], 0), descer(pilhaDir[0], 1)];
  });

  const faiscas = (f0: number, cx: number, cy: number, cor: string) => {
    const p = spring({ frame: frame - f0, fps, config: { damping: 16, mass: 0.4, stiffness: 150 } });
    const o = interpolate(p, [0, 0.15, 1], [0, 0.9, 0], clamp);
    if (o <= 0.02) return null;
    return (
      <g opacity={o}>
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2 + 0.2;
          const d = interpolate(p, [0, 1], [10, 90 + (i % 3) * 26]);
          return (
            <line key={i} x1={cx + Math.cos(a) * d * 0.55} y1={cy + Math.sin(a) * d * 0.55}
              x2={cx + Math.cos(a) * d} y2={cy + Math.sin(a) * d}
              stroke={cor} strokeWidth={3} strokeLinecap="round" />
          );
        })}
      </g>
    );
  };

  const entraRotulo = nascer(10);
  const escalaTronco = 1 + pulse * 0.22 + pulsoFim * 0.03;
  const escalaPilha = 1 + pulsoFim * 0.045;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : fundo, overflow: "hidden" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <g opacity={op} transform={`translate(${shakeX} ${shakeY})`}>
          <g transform={`translate(${troncoCentro[0]} ${baseTronco}) scale(${escalaTronco}) translate(${-troncoCentro[0]} ${-baseTronco})`}>
            {Array.from({ length: nTronco }, (_, i) => {
              const f0 = i < lajesTronco ? i * 1.3 : CIC[0].sobeFim - (i === lajesTronco ? 3 : 0);
              const n = nascer(f0);
              const nova = i >= lajesTronco;
              const forte =
                (nova ? pulsoEm(CIC[0].sobeFim) * 0.7 : 0) +
                (CIC[1] && nova ? pulsoEm(CIC[1].sobeFim) : 0) +
                pulsoFim * 0.5;
              return (
                <Laje key={i} cx={troncoCentro[0]} cy={cyT(i)} w={troncoW} h={lajeH} cor={corComum}
                  op={interpolate(n, [0, 0.35], [0, 1], clamp)}
                  s={interpolate(n, [0, 0.6, 1], [0.82, 1.05, 1], { ...clamp, easing: SNAP })}
                  forte={Math.min(1.1, forte)} />
              );
            })}
          </g>

          {[pilhaEsq, pilhaDir].map(([px], k) => (
            <g key={k} transform={`translate(${px} ${basePilha}) scale(${escalaPilha}) translate(${-px} ${-basePilha})`}>
              {Array.from({ length: nPilha }, (_, i) => {
                const f0 = i < pilhaLajes ? i * 1.2 : CIC[i - pilhaLajes].desceFim - (k === 0 ? 3 : 0);
                const n = nascer(f0);
                const nova = i >= pilhaLajes;
                const forte = (nova ? pulsoEm(f0) : 0) + pulsoFim * 0.5;
                return (
                  <Laje key={i} cx={px} cy={cyP(i)} w={pilhaW} h={lajeH} cor={corPessoal}
                    op={interpolate(n, [0, 0.35], [0, 1], clamp)}
                    s={interpolate(n, [0, 0.6, 1], [0.82, 1.05, 1], { ...clamp, easing: SNAP })}
                    forte={Math.min(1.1, forte)} />
                );
              })}
            </g>
          ))}

          {voos.map((v, i) => {
            if (frame < v.ini - 5 || frame > v.fim + 2) return null;
            const t = interpolate(frame, [v.ini, v.fim], [0, 1], { ...clamp, easing: v.ease });
            const vel = Math.min(1, t * 5) * Math.min(1, (1 - t) * 5);
            const cor = mix(v.c0, v.c1, interpolate(t, v.flip, [0, 1], clamp));
            const w = interpolate(t, v.wt, [v.w0, v.w1], clamp);
            const o = interpolate(frame, [v.ini - 5, v.ini - 2, v.fim, v.fim + 2], [0, 1, 1, 0], clamp);
            const pt = voo(t, v.a, v.b, v.apex, v.ctrlX);

            const plana = interpolate(t, [0, 0.2, 0.55, 0.86], [0, 1, 1, 0], clamp);
            const rot = plana * banco(
              voo(Math.max(0, t - 0.04), v.a, v.b, v.apex, v.ctrlX),
              voo(Math.min(1, t + 0.04), v.a, v.b, v.apex, v.ctrlX),
            );
            return (
              <g key={i}>
                {[0.05, 0.1, 0.16].map((dt, j) => {
                  const tq = Math.max(0, t - dt);
                  const q = voo(tq, v.a, v.b, v.apex, v.ctrlX);
                  const q0 = voo(Math.max(0, tq - 0.04), v.a, v.b, v.apex, v.ctrlX);
                  const q1 = voo(Math.min(1, tq + 0.04), v.a, v.b, v.apex, v.ctrlX);
                  return (
                    <Laje key={j} cx={q.x} cy={q.y} h={lajeH} cor={cor} rastro
                      w={interpolate(tq, v.wt, [v.w0, v.w1], clamp)}
                      rot={interpolate(tq, [0, 0.2, 0.55, 0.86], [0, 1, 1, 0], clamp) * banco(q0, q1)}
                      op={o * vel * [0.3, 0.17, 0.08][j]} />
                  );
                })}
                <Laje cx={pt.x} cy={pt.y} w={w} h={lajeH} cor={cor} op={o} rot={rot}
                  s={1 - 0.06 * vel} forte={0.25 * vel} />
              </g>
            );
          })}

          {CIC.map((c, ci) => (
            <g key={ci}>
              {faiscas(c.sobeFim - 4, troncoCentro[0], cyT(lajesTronco), corComum)}
              {faiscas(c.sobeFim - 1, troncoCentro[0], cyT(lajesTronco + 1), corComum)}
              {faiscas(c.desceFim - 4, pilhaEsq[0], cyP(pilhaLajes + ci), corPessoal)}
              {faiscas(c.desceFim - 1, pilhaDir[0], cyP(pilhaLajes + ci), corPessoal)}
            </g>
          ))}

          <text
            x={960}
            y={rotuloY + rotuloPx}
            textAnchor="middle"
            fill={corComum}
            opacity={interpolate(entraRotulo, [0, 0.4], [0, 1], clamp)}
            style={{
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: Math.max(PISO, rotuloPx),
              letterSpacing: 6,
            }}
            transform={`translate(0 ${interpolate(entraRotulo, [0, 1], [22, 0], clamp)})`}
          >
            {rotulo}
          </text>
        </g>
      </svg>
      <Flash
        opacity={Math.max(flash, interpolate(frame - CIC[0].sobeFim, [-1, 0, 3], [0, 0.5, 0], clamp))}
        color={corComum}
        at={`50% ${Math.round((cyT(lajesTronco) / 1080) * 100)}%`}
      />
    </AbsoluteFill>
  );
};

export const ganhaGanhaDefaults: Props = {
  durF: 112,
  impactFrame: 12,
  transparent: false,
  corComum: KIN.cyan,
  corPessoal: KIN.gold,
  fundo: KIN.bg,
  lajesTronco: 7,
  lajesTroncoFim: 9,
  troncoW: 620,
  lajeH: 58,
  lajeGap: 10,
  troncoCentro: [960, 556],
  pilhaW: 300,
  pilhaLajes: 3,
  pilhaLajesFim: 5,
  pilhaEsq: [330, 700],
  pilhaDir: [1590, 700],
  rotulo: "COMUNIDADE",
  rotuloPx: 72,
  rotuloY: 940,
  ciclos: 2,
};

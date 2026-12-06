import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, cobre, Flash, KIN, Ricochet, Scrim, SNAP, SUCK, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const transbordaEAdensaSchema = z.object({
  durF: z.number().default(92),
  impactFrame: z.number().default(78),
  transparent: z.boolean().default(true),
  anchor: z.string().default("1580,40,1900,460"),
  fadeOutF: z.number().default(5),
  scrimIntensity: z.number().default(0.86),
  lajeW: z.number().default(240),
  lajeHInicial: z.number().default(52),
  lajeHFinal: z.number().default(34),
  lajes: z.number().default(4),
  lajeStroke: z.number().default(2.5),
  lajeFillOp: z.number().default(0.14),
  corLaje: z.string().default(KIN.gold),
  corResiduo: z.array(z.string()).default([KIN.cyan, KIN.green]),
  comprimePorLajePct: z.number().default(0.12),
  alturaTotalInicial: z.number().default(52),
  alturaTotalFinal: z.number().default(136),
  glifosLajes: z.array(z.string()).default(["grade", "setas", "balao", "chip"]),
  rotulos: z.array(z.string()).default([]),

  beats: z.array(z.number()).default([12, 45, 60, 78]),
});
type Props = z.infer<typeof transbordaEAdensaSchema>;

export const transbordaEAdensaDefaults: Props = transbordaEAdensaSchema.parse({});

const rnd = (n: number) => {
  const s = Math.sin(n * 91.3 + 47.7) * 21453.1234;
  return s - Math.floor(s);
};

const Glifo: React.FC<{ nome: string; k: number; cor: string; w: number }> = ({ nome, k, cor, w }) => {
  const st = { stroke: cor, strokeWidth: Math.max(1.6, k * 0.14), fill: "none", strokeLinecap: "round" as const };
  if (nome === "grade")
    return (
      <g {...st}>
        {[0, 1, 2].map((i) => <path key={`h${i}`} d={`M ${-k} ${-k + i * k} H ${k}`} />)}
        {[0, 1, 2].map((i) => <path key={`v${i}`} d={`M ${-k + i * k} ${-k} V ${k}`} />)}
      </g>
    );
  if (nome === "setas")
    return (
      <g {...st}>
        <path d={`M ${-k} ${-k * 0.45} H ${k * 0.55} M ${k * 0.1} ${-k * 0.95} L ${k * 0.6} ${-k * 0.45} L ${k * 0.1} ${k * 0.05}`} />
        <path d={`M ${k} ${k * 0.55} H ${-k * 0.55} M ${-k * 0.1} ${k * 0.05} L ${-k * 0.6} ${k * 0.55} L ${-k * 0.1} ${k * 1.05}`} />
      </g>
    );
  if (nome === "balao")
    return (
      <g {...st}>
        <path d={`M ${-k} ${-k * 0.8} H ${k} V ${k * 0.35} H ${-k * 0.3} L ${-k * 0.75} ${k} V ${k * 0.35} H ${-k} Z`} />
      </g>
    );

  return (
    <g {...st}>
      <rect x={-k * 0.62} y={-k * 0.62} width={k * 1.24} height={k * 1.24} rx={2} />
      {[-0.3, 0.3].map((f, i) => (
        <g key={i}>
          <path d={`M ${f * k * 1.2} ${-k * 0.62} V ${-k}`} />
          <path d={`M ${f * k * 1.2} ${k * 0.62} V ${k}`} />
          <path d={`M ${-k * 0.62} ${f * k * 1.2} H ${-k}`} />
          <path d={`M ${k * 0.62} ${f * k * 1.2} H ${k}`} />
        </g>
      ))}
    </g>
  );
};

export const MotionTransbordaEAdensa: React.FC<Props> = (P) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const [zx, zy, zx2, zy2] = P.anchor.split(",").map(Number);
  const zw = zx2 - zx, zh = zy2 - zy;
  const cx = zx + zw / 2;
  const yBase = zy + 360;
  const yTopoFilete = zy + 40;

  const beats = P.beats;
  const nasceu = beats.filter((b) => frame >= b).length;
  const ultimo = Math.max(0, nasceu - 1);

  const alturaEm = (i: number, est: number) =>
    est >= P.lajes ? P.lajeHFinal : P.lajeHInicial * Math.pow(1 - P.comprimePorLajePct, Math.max(0, est - 1 - i));

  const tEstagio = nasceu === 0 ? 0 : spring({
    frame: frame - beats[ultimo],
    fps,

    config: nasceu >= P.lajes ? { damping: 11, mass: 0.35, stiffness: 400 } : { damping: 15, mass: 0.6, stiffness: 200 },
  });

  const alturas = Array.from({ length: P.lajes }, (_, i) =>
    nasceu <= 1 ? alturaEm(i, 1)
      : alturaEm(i, nasceu - 1) + (alturaEm(i, nasceu) - alturaEm(i, nasceu - 1)) * tEstagio);

  const dens = interpolate(nasceu >= P.lajes ? tEstagio : 0, [0, 1], [0, 1], clamp);
  const stroke = P.lajeStroke + dens * 1.9;
  const pad = 7 - dens * 6;
  const fillOp = P.lajeFillOp + dens * 0.16;

  const picoLaje = useImpact(frame, fps, beats[0], { shake: 2.6, pulse: 0.12, flashDur: 9 });
  const pico = useImpact(frame, fps, P.impactFrame, { shake: 3.6, pulse: 0.2 });
  const flash1 = interpolate(frame - beats[0], [0, 3, 9], [0, 0.28, 0], clamp);

  const respiro = 1 + 0.02 * Math.sin(Math.max(0, frame - P.impactFrame - 5) * 0.55) * interpolate(frame - P.impactFrame, [5, 9], [0, 1], clamp);

  const fade = interpolate(frame, [-1, 7, P.durF - P.fadeOutF, P.durF], [0, 1, 1, 0], clamp);

  let acum = 0;
  const pilha = Array.from({ length: P.lajes }, (_, i) => {
    const h = alturas[i];
    const nasce = beats[i];

    const dur = i === P.lajes - 1 ? 6 : 10;

    const drop = i === P.lajes - 1 ? 160 : 210;
    const vivo = frame >= nasce - dur;
    const t = interpolate(frame, [nasce - dur, nasce], [0, 1], { ...clamp, easing: SUCK });
    const chega = 1 - t;
    const yFinal = yBase - acum - h;
    const afunda = interpolate(frame - nasce, [0, 2, 8], [0, 5, 0], { ...clamp, easing: SNAP });
    const dx = (1 - dens) * [0, 8, -8, 6][i % 4];
    const pousou = frame >= nasce;
    if (pousou) acum += h;
    return {
      i, h, y: yFinal - chega * drop + afunda, x: cx - P.lajeW / 2 + dx,
      vivo, chega, blur: 1 + chega * 0.95,
    };
  });
  const topoPilha = yBase - acum;

  const cores = [P.corLaje, ...P.corResiduo];
  const partes: { x: number; y: number; c: string; op: number; r: number }[] = [];
  for (let fs = frame - 22; fs <= frame; fs++) {
    if (fs % 2 !== 0) continue;
    const t = (frame - fs) / 20;
    if (t < 0 || t >= 1) continue;
    for (let k = 0; k < 3; k++) {
      const u = rnd(fs * 3.3 + k * 7.1);
      const alvo = topoPilha - 4;
      partes.push({
        x: cx + (k - 1) * 76 + (u - 0.5) * 34,
        y: yTopoFilete + (alvo - yTopoFilete) * (t * t * 0.7 + t * 0.3),
        c: cores[k % cores.length],
        op: interpolate(t, [0, 0.12, 0.8, 1], [0, 0.95, 0.8, 0], clamp),
        r: 3 + u * 2.6,
      });
    }
  }

  return (
    <AbsoluteFill style={{ fontFamily: SANS }}>
      <Scrim cx={(cx / 1920) * 100} cy={((zy + 200) / 1080) * 100}
             rx={cobre(zw / 2, 1920)} ry={34} intensity={P.scrimIntensity} />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <g opacity={fade} transform={`translate(${pico.shakeX + picoLaje.shakeX} ${pico.shakeY + picoLaje.shakeY})`}>
          {partes.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={p.c} opacity={p.op} />
          ))}

          <g transform={`translate(${cx} ${yBase}) scale(${respiro * (1 + pico.pulse * 0.3)}) translate(${-cx} ${-yBase})`}>
            {acum > 0 && (
              <rect x={cx - P.lajeW / 2 - pad} y={topoPilha - pad} width={P.lajeW + pad * 2} height={acum + pad * 2} rx={9}
                    fill="none" stroke={P.corLaje} strokeWidth={2 + dens * 3}
                    opacity={0.2 + dens * 0.75} />
            )}
            {dens > 0.05 && (
              <rect x={cx - P.lajeW / 2 + 6} y={topoPilha + 6} width={P.lajeW - 12} height={Math.max(1, acum - 12)} rx={7}
                    fill="none" stroke={P.corLaje} strokeWidth={14} opacity={dens * 0.15} />
            )}

            {pilha.map((l) => l.vivo === false ? null : (
              <g key={l.i} transform={`translate(${cx} ${l.y + l.h / 2}) scale(1 ${l.blur}) translate(${-cx} ${-(l.y + l.h / 2)})`}>
                <rect x={l.x} y={l.y} width={P.lajeW} height={l.h} rx={5}
                      fill={P.corLaje} fillOpacity={fillOp} stroke={P.corLaje} strokeWidth={stroke} />
                <g transform={`translate(${l.x + 34} ${l.y + l.h / 2})`}>
                  <Glifo nome={P.glifosLajes[l.i] ?? "grade"} k={Math.min(15, l.h * 0.32)} cor={P.corLaje} w={P.lajeW} />
                </g>
                {[0, 1].map((r) => (
                  <rect key={r} x={l.x + 74} y={l.y + l.h * (0.26 + r * 0.34)} width={P.lajeW - 100} height={Math.max(3, l.h * 0.16)}
                        rx={2} fill={P.corLaje} fillOpacity={0.2 + dens * 0.4} />
                ))}
                {P.rotulos[l.i] && (
                  <text x={l.x + P.lajeW - 14} y={l.y + l.h / 2 + 10} textAnchor="end" fontSize={28} fontWeight={800}
                        fill={P.corLaje} stroke="rgba(7,9,14,0.9)" strokeWidth={6} paintOrder="stroke">
                    {P.rotulos[l.i]}
                  </text>
                )}
              </g>
            ))}
          </g>
        </g>
      </svg>

      <div style={{ position: "absolute", left: zx, top: zy, width: zw, height: zh, pointerEvents: "none", opacity: fade }}>
        <Flash opacity={flash1} color={P.corLaje} at="50% 72%" />
        <Flash opacity={pico.flash} color={P.corLaje} at="50% 72%" />
        <div style={{ position: "absolute", left: zw / 2, top: 300, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={P.impactFrame}
                    colors={[P.corLaje, P.corResiduo[1] ?? KIN.green]} count={18} spread={160} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

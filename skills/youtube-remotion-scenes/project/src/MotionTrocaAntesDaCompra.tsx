import React from "react";
import {
  AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { clamp, cobre, GlowDefs, KIN, OUT, Ricochet, Scrim, SNAP, SUCK, useImpact } from "./fx";
import { arcoPath, comprimentoArco, pontoNoArco, useFade } from "./kitAgenda";

const CLIENTE: [number, number] = [150, 175];
const EMPRESA: [number, number] = [750, 175];
const R_NO = 56;
const ARCO_TOPO = 48;
const SLOTS = [505, 442, 379, 316];
const ART_W = 190, ART_H = 58;
const BB = { x0: 32, y0: 42, w: 786, h: 520 };

const TROCAS = [
  { sai: 10, ida: 16, pausa: 5, volta: 14 },
  { sai: 47, ida: 14, pausa: 4, volta: 12 },
  { sai: 78, ida: 12, pausa: 3, volta: 10 },
  { sai: 108, ida: 10, pausa: 2, volta: 9 },
];
const chegada = (i: number) => TROCAS[i].sai + TROCAS[i].ida + TROCAS[i].pausa + TROCAS[i].volta;

export const trocaAntesDaCompraSchema = z.object({
  durF: z.number().default(150),

  impactFrame: z.number().default(129),
  transparent: z.boolean().default(false),

  anchor: z.string().default("1425,285,1890,595"),
  scrim: z.number().default(0.9),
  corPergunta: z.string().default(KIN.cyan),
  corValor: z.string().default(KIN.gold),
  corFecha: z.string().default(KIN.green),
  fadeSaidaF: z.number().default(11),
});
type Props = z.infer<typeof trocaAntesDaCompraSchema>;

const estrela = (r: number) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (-90 + i * 36) * (Math.PI / 180);
    const rr = i % 2 === 0 ? r : r * 0.44;
    pts.push(`${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`);
  }
  return `M ${pts.join(" L ")} Z`;
};

const Artefato: React.FC<{ i: number; w: number; cor: string }> = ({ i, w, cor }) => {
  const s = { fill: "none", stroke: cor, strokeWidth: w, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (i) {
    case 0:
      return (
        <g {...s}>
          <path d="M -84 -26 L 52 -26 L 88 0 L 52 26 L -84 26 Z" />
          <circle cx={-58} cy={0} r={9} />
          <line x1={-24} y1={0} x2={40} y2={0} />
        </g>
      );
    case 1:
      return (
        <g {...s}>
          <rect x={-88} y={-27} width={176} height={54} rx={10} />
          <rect x={-76} y={-16} width={44} height={32} rx={5} />
          <line x1={-18} y1={-8} x2={72} y2={-8} />
          <line x1={-18} y1={10} x2={40} y2={10} />
        </g>
      );
    case 2:
      return (
        <g {...s}>
          <rect x={-88} y={-27} width={176} height={54} rx={10} />
          <path d="M -16 -8 A 17 17 0 1 1 2 11 L 2 17" />
          <circle cx={2} cy={30} r={4.5} fill={cor} strokeWidth={0} />
        </g>
      );
    default:
      return (
        <g {...s}>
          {[-56, 0, 56].map((x) => (
            <g key={x} transform={`translate(${x}, 0)`}><path d={estrela(24)} /></g>
          ))}
        </g>
      );
  }
};

const Pulso: React.FC<{
  em: (f: number) => { x: number; y: number } | null;
  frame: number; cor: string; r: number;
}> = ({ em, frame, cor, r }) => {
  const agora = em(frame);
  if (!agora) return null;
  return (
    <g>
      {[3, 2, 1].map((k) => {
        const q = em(frame - k);
        if (!q || Math.hypot(q.x - agora.x, q.y - agora.y) < 2) return null;
        return <circle key={k} cx={q.x} cy={q.y} r={r * (1 - k * 0.17)} fill={cor} opacity={0.32 - k * 0.075} />;
      })}
      <circle cx={agora.x} cy={agora.y} r={r * 2.3} fill={cor} opacity={0.15} />
      <circle cx={agora.x} cy={agora.y} r={r} fill={cor} />
    </g>
  );
};

export const MotionTrocaAntesDaCompra: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const saidaF = Math.min(p.fadeSaidaF, Math.max(4, p.durF - p.impactFrame - 4));
  const fade = useFade(p.durF, saidaF);

  const cx = p.anchor.split(",").map(Number).filter((n) => Number.isFinite(n));
  const [bx0, by0, bx1, by1] = (cx.length === 4 ? cx : [1425, 285, 1890, 595]) as [number, number, number, number];
  const bw = bx1 - bx0, bh = by1 - by0;
  const s = Math.min(bw / BB.w, bh / BB.h);
  const ox = bx0 + (bw - BB.w * s) / 2 - BB.x0 * s;
  const oy = by0 + (bh - BB.h * s) / 2 - BB.y0 * s;
  const X = (lx: number) => ox + lx * s;
  const Y = (ly: number) => oy + ly * s;
  const sw = (local: number, minTela: number) => Math.max(local, minTela / s);
  const wNo = sw(6, 3.2), wArt = sw(5, 2.8), wArco = sw(4.5, 2.6), wFecha = sw(6, 3.4);

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, { shake: 2.0, pulse: 0.13 });
  const nasce = (f0: number) =>
    spring({ frame: frame - f0, fps, config: { damping: 14, mass: 0.5, stiffness: 210 } });

  const voltaTopo = (i: number) => SLOTS[i] - 25;
  const alvoDoSlot = (i: number): [number, number] => [CLIENTE[0], SLOTS[i]];
  const Lida = comprimentoArco(CLIENTE, EMPRESA, ARCO_TOPO);

  const troca = (i: number) => {
    const t = TROCAS[i];
    const fIda0 = t.sai, fIda1 = t.sai + t.ida;
    const fVol0 = fIda1 + t.pausa, fVol1 = fVol0 + t.volta;
    if (frame < fIda0 || frame > fVol1) return null;
    if (frame <= fIda1) {
      const u = interpolate(frame, [fIda0, fIda1], [0, 1], { ...clamp, easing: SUCK });
      return { perna: "ida" as const, q: pontoNoArco(CLIENTE, EMPRESA, ARCO_TOPO, u) };
    }
    if (frame < fVol0) return { perna: "pausa" as const, q: pontoNoArco(CLIENTE, EMPRESA, ARCO_TOPO, 1) };
    const u = interpolate(frame, [fVol0, fVol1], [0, 1], { ...clamp, easing: SUCK });
    return { perna: "volta" as const, q: pontoNoArco(EMPRESA, alvoDoSlot(i), voltaTopo(i), u) };
  };

  const pacoteEm = (i: number) => (f: number) => {
    const t = TROCAS[i];
    const fIda0 = t.sai, fIda1 = t.sai + t.ida;
    const fVol0 = fIda1 + t.pausa, fVol1 = fVol0 + t.volta;
    if (f < fIda0 || f > fVol1) return null;
    if (f <= fIda1) return pontoNoArco(CLIENTE, EMPRESA, ARCO_TOPO,
      interpolate(f, [fIda0, fIda1], [0, 1], { ...clamp, easing: SUCK }));
    if (f < fVol0) return pontoNoArco(CLIENTE, EMPRESA, ARCO_TOPO, 1);
    return pontoNoArco(EMPRESA, alvoDoSlot(i), voltaTopo(i),
      interpolate(f, [fVol0, fVol1], [0, 1], { ...clamp, easing: SUCK }));
  };

  const fecha = interpolate(frame, [p.impactFrame, p.impactFrame + 14], [0, 1], { ...clamp, easing: SNAP });
  const topoPilha = SLOTS[SLOTS.length - 1] - ART_H / 2 - 14;
  const basePilha = SLOTS[0] + ART_H / 2 + 14;
  const pilhaW = ART_W + 34;
  const perimetro = 2 * (pilhaW + (basePilha - topoPilha));

  const exL = X(CLIENTE[0] - (ART_W + 34) / 2 - 8), exR = X(EMPRESA[0] + R_NO + 10);
  const exT = Y(ARCO_TOPO - 14), exB = Y(SLOTS[0] + ART_H / 2 + 24);
  const cxPct = (((exL + exR) / 2) / 1920) * 100;
  const cyPct = (((exT + exB) / 2) / 1080) * 100;
  const rxTeto = Math.max(8, (cxPct - 62.5) / 0.78);

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Scrim cx={cxPct} cy={cyPct} rx={Math.min(cobre((exR - exL) / 2, 1920), rxTeto)}
             ry={cobre((exB - exT) / 2, 1080)} intensity={p.scrim * fade} />

      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs><GlowDefs id="troca" std={3} /></defs>
        <g transform={`translate(${shakeX}, ${shakeY})`} opacity={fade}>
          <g transform={`translate(${ox}, ${oy}) scale(${s})`}>

            <path d={arcoPath(CLIENTE, EMPRESA, ARCO_TOPO)} fill="none" stroke={KIN.ink}
                  strokeWidth={wArco} strokeLinecap="round" opacity={0.45}
                  strokeDasharray={Lida}
                  strokeDashoffset={Lida * (1 - interpolate(frame, [2, 16], [0, 1], { ...clamp, easing: OUT }))} />
            {TROCAS.map((_, i) => {
              const st = troca(i);
              if (!st || st.perna === "volta") return null;
              const u = st.perna === "pausa" ? 1
                : interpolate(frame, [TROCAS[i].sai, TROCAS[i].sai + TROCAS[i].ida], [0, 1], clamp);
              return (
                <path key={`ai${i}`} d={arcoPath(CLIENTE, EMPRESA, ARCO_TOPO)} fill="none"
                      stroke={p.corPergunta} strokeWidth={wArco * 1.15} strokeLinecap="round"
                      filter="url(#troca)" opacity={0.9}
                      strokeDasharray={Lida} strokeDashoffset={Lida * (1 - u)} />
              );
            })}

            {TROCAS.map((_, i) => {
              const st = troca(i);
              const chegou = frame >= chegada(i);
              if (!st && !chegou) return null;
              const L = comprimentoArco(EMPRESA, alvoDoSlot(i), voltaTopo(i));
              const u = st?.perna === "volta"
                ? interpolate(frame, [TROCAS[i].sai + TROCAS[i].ida + TROCAS[i].pausa, chegada(i)], [0, 1], clamp)
                : chegou ? 1 : 0;
              if (u <= 0) return null;

              const op = chegou ? interpolate(frame - chegada(i), [0, 10], [0.85, 0.14], clamp) : 0.85;
              return (
                <path key={`av${i}`} d={arcoPath(EMPRESA, alvoDoSlot(i), voltaTopo(i))} fill="none"
                      stroke={p.corValor} strokeWidth={wArco} strokeLinecap="round" filter="url(#troca)"
                      opacity={op} strokeDasharray={L} strokeDashoffset={L * (1 - u)} />
              );
            })}

            {SLOTS.map((y, i) => {
              if (frame >= chegada(i)) return null;
              const ap = interpolate(frame, [4 + i * 3, 16 + i * 3], [0, 1], { ...clamp, easing: OUT });
              if (ap <= 0) return null;
              return (
                <rect key={`v${i}`} x={CLIENTE[0] - ART_W / 2 - 6} y={y - ART_H / 2 - 4}
                      width={ART_W + 12} height={ART_H + 8} rx={12} fill="none"
                      stroke={KIN.ink} strokeWidth={wArt * 0.8} strokeDasharray="14 12"
                      opacity={0.42 * ap} />
              );
            })}

            {SLOTS.map((y, i) => {
              const ch = chegada(i);
              if (frame < ch) return null;
              const sp = spring({ frame: frame - ch, fps, config: { damping: 11, mass: 0.4, stiffness: 240 } });
              const esc = interpolate(sp, [0, 1], [0.55, 1], clamp);
              const op = interpolate(frame - ch, [0, 6], [0, 1], clamp);
              const brilho = interpolate(frame - ch, [0, 4, 22], [0, 1, 0], clamp);
              return (
                <g key={`s${i}`} transform={`translate(${CLIENTE[0]}, ${y}) scale(${esc * (1 + pulse * 0.5)})`} opacity={op}>
                  <rect x={-ART_W / 2 - 6} y={-ART_H / 2 - 4} width={ART_W + 12} height={ART_H + 8} rx={12}
                        fill={p.corValor} opacity={0.13 * brilho} />
                  <rect x={-ART_W / 2 - 6} y={-ART_H / 2 - 4} width={ART_W + 12} height={ART_H + 8} rx={12}
                        fill={KIN.bg} opacity={0.6} />
                  <Artefato i={i} w={wArt * (1 + 0.3 * brilho)} cor={p.corValor} />
                </g>
              );
            })}

            {fecha > 0 && (
              <rect x={CLIENTE[0] - pilhaW / 2} y={topoPilha} width={pilhaW} height={basePilha - topoPilha}
                    rx={20} fill="none" stroke={p.corFecha} strokeWidth={wFecha} filter="url(#troca)"
                    strokeDasharray={perimetro} strokeDashoffset={perimetro * (1 - Math.min(1, fecha))}
                    opacity={0.95} />
            )}

            {TROCAS.map((_, i) => {
              const st = troca(i);
              if (!st) return null;
              const emIda = st.perna !== "volta";
              const cor = emIda ? p.corPergunta : p.corValor;
              return (
                <g key={`pk${i}`}>
                  <Pulso em={pacoteEm(i)} frame={frame} cor={cor} r={sw(11, 6)} />
                  {st.perna === "volta" && (
                    <g transform={`translate(${st.q.x}, ${st.q.y}) scale(${interpolate(frame, [
                      TROCAS[i].sai + TROCAS[i].ida + TROCAS[i].pausa, chegada(i)], [0.45, 0.95], clamp)})`}
                       opacity={0.9}>
                      <Artefato i={i} w={wArt * 1.5} cor={p.corValor} />
                    </g>
                  )}
                </g>
              );
            })}

            {([[CLIENTE, 0], [EMPRESA, 4]] as [[number, number], number][]).map(([no, f0], k) => {
              const sp = nasce(f0);
              const op = interpolate(sp, [0, 1], [0, 1], clamp);
              const esc = interpolate(sp, [0, 1], [0.6, 1], clamp);

              const bate = TROCAS.reduce((m, t) => Math.max(m,
                interpolate(frame - (t.sai + t.ida), [0, 2, 14], [0, 1, 0], clamp)), 0);
              const brilho = k === 1 ? bate : Math.min(1, fecha * 1.2);
              const cor = k === 0 ? p.corPergunta : p.corValor;
              return (
                <g key={k} transform={`translate(${no[0]}, ${no[1]}) scale(${esc})`} opacity={op}>
                  <circle r={R_NO + 8} fill={cor} opacity={0.15 * brilho} />
                  <circle r={R_NO - 3} fill={KIN.bg} opacity={0.62} />
                  <circle r={R_NO} fill="none" stroke={cor} strokeWidth={wNo * (1 + 0.35 * brilho)}
                          opacity={0.78 + 0.22 * brilho} filter="url(#troca)" />
                  {k === 0 ? (

                    <g fill="none" stroke={cor} strokeWidth={wNo} strokeLinecap="round" strokeLinejoin="round">
                      <circle cy={-16} r={16} />
                      <path d="M -29 34 A 29 29 0 0 1 29 34" />
                    </g>
                  ) : (

                    <g fill="none" stroke={cor} strokeWidth={wNo} strokeLinecap="round" strokeLinejoin="round">
                      <path d="M -34 -22 L 0 -38 L 34 -22" />
                      <rect x={-30} y={-22} width={60} height={56} rx={5} />
                      <line x1={-30} y1={12} x2={30} y2={12} />
                      <line x1={-8} y1={12} x2={-8} y2={34} />
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        </g>
      </svg>

      <div style={{
        position: "absolute",
        left: X(CLIENTE[0]) - 210, top: Y((topoPilha + basePilha) / 2) - 210,
        width: 420, height: 420, borderRadius: "50%", pointerEvents: "none",
        background: `radial-gradient(50% 50% at 50% 50%, ${p.corFecha}, transparent 66%)`,
        mixBlendMode: "screen", opacity: Math.min(1, flash * 1.5) * fade,
      }} />
      <div style={{
        position: "absolute", left: X(CLIENTE[0]), top: Y((topoPilha + basePilha) / 2),
        width: 0, height: 0, opacity: fade,
      }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                  colors={[p.corFecha, p.corValor]} count={10} spread={100} />
      </div>
    </AbsoluteFill>
  );
};

export const trocaAntesDaCompraDefaults: Props = trocaAntesDaCompraSchema.parse({});

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, SUCK, SNAP, useImpact, Flash } from "./fx";
import {
  CS,
  centroBaia,
  paraTela,
  POSE_CENTRO,
  respiro,
  swDaPose,
  Chassi,
  type EstadoBaia,
} from "./chassiSoVendas";

export const oNucleoGanhaMaosSchema = z.object({
  durF: z.number().default(204),

  impactFrame: z.number().default(12),

  assentaF: z.number().default(8),

  opIni: z.number().default(0.78),

  fadeInF: z.number().default(6),

  escalaIni: z.number().default(0.92),

  tocaF: z.number().default(22),

  garraF: z.number().default(26),

  acendeIniF: z.number().default(26),

  acendePassoF: z.number().default(5),

  acendeDurF: z.number().default(5),

  ricocheteF: z.number().default(56),

  ricochetePx: z.number().default(6),

  transferirF: z.number().default(81),

  pegaF: z.number().default(6),

  vooF: z.number().default(17),

  vooApiceY: z.number().default(64),

  bolhaF: z.number().default(58),

  tracoF: z.number().default(20),

  assumirF: z.number().default(144),

  trocaF: z.number().default(10),

  agendarF: z.number().default(188),

  saidaF: z.number().default(194),

  compacta: z.number().default(0.04),

  nBaias: z.number().default(6),

  baiaAtendimento: z.number().default(0),

  baiaDestino: z.number().default(1),

  glifos: z.array(z.string()).default(["balao", "gradedias", "peneira", "no", "documento", "engrenagem"]),

  noR: z.number().default(24),

  offsetArm: z.number().default(62),

  margemGarra: z.number().default(14),

  bolhaRx: z.number().default(72),

  bolhaRy: z.number().default(50),

  armPx: z.number().default(7),

  blurK: z.number().default(0.09),

  telaPx: z.number().default(3.2),

  brilhoFundo: z.number().default(0.13),

  shakePx: z.number().default(9),

  transparent: z.boolean().default(false),
});
type Props = z.infer<typeof oNucleoGanhaMaosSchema>;

export const oNucleoGanhaMaosDefaults: Props = {
  durF: 204,
  impactFrame: 12,
  assentaF: 8,
  opIni: 0.78,
  fadeInF: 6,
  escalaIni: 0.92,
  tocaF: 22,
  garraF: 26,
  acendeIniF: 26,
  acendePassoF: 5,
  acendeDurF: 5,
  ricocheteF: 56,
  ricochetePx: 6,
  transferirF: 81,
  pegaF: 6,
  vooF: 17,
  vooApiceY: 64,
  bolhaF: 58,
  tracoF: 20,
  assumirF: 144,
  trocaF: 10,
  agendarF: 188,
  saidaF: 194,
  compacta: 0.04,
  nBaias: 6,
  baiaAtendimento: 0,
  baiaDestino: 1,
  glifos: ["balao", "gradedias", "peneira", "no", "documento", "engrenagem"],
  noR: 24,
  offsetArm: 62,
  margemGarra: 14,
  bolhaRx: 72,
  bolhaRy: 50,
  armPx: 7,
  blurK: 0.09,
  telaPx: 3.2,
  brilhoFundo: 0.13,
  shakePx: 9,
  transparent: false,
};

const Garra: React.FC<{
  x: number;
  y: number;
  ang: number;

  fecha: number;
  L: number;
  cor: string;
  sw: number;
  filtro?: string;
  op?: number;
}> = ({ x, y, ang, fecha, L, cor, sw, filtro, op = 1 }) => {
  if (op <= 0.004) return null;
  const ab = interpolate(fecha, [0, 1], [46, 13], clamp);
  const dedos = [-ab, 0, ab];
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang})`} opacity={op}>
      <g fill="none" stroke={cor} strokeWidth={sw} strokeLinecap="round" filter={filtro}>
        {dedos.map((a, i) => (
          <path
            key={i}
            d={`M0 0 L${Math.sin((a * Math.PI) / 180) * L * 0.6} ${Math.cos((a * Math.PI) / 180) * L * 0.6}` +
              ` L${Math.sin((a * 1.55 * Math.PI) / 180) * L} ${Math.cos((a * 1.55 * Math.PI) / 180) * L}`}
            strokeLinejoin="round"
          />
        ))}
      </g>
      <circle cx={0} cy={0} r={sw * 1.25} fill={cor} filter={filtro} />
    </g>
  );
};

const Bolha: React.FC<{
  x: number;
  y: number;
  rx: number;
  ry: number;
  cor: string;
  op?: number;
  esc?: number;
  filtro?: string;
}> = ({ x, y, rx, ry, cor, op = 1, esc = 1, filtro }) => {
  if (op <= 0.004) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${esc})`} opacity={op}>
      <ellipse cx={0} cy={0} rx={rx} ry={ry} fill={cor} opacity={0.12} />
      <ellipse cx={0} cy={0} rx={rx} ry={ry} fill="none" stroke={cor} strokeWidth={4.6} filter={filtro} />
      <path
        d={`M${-rx * 0.42} ${ry * 0.88}L${-rx * 0.62} ${ry * 1.6}L${-rx * 0.06} ${ry * 0.99}Z`}
        fill={KIN.bg}
        stroke={cor}
        strokeWidth={4.6}
        strokeLinejoin="round"
      />
      <g stroke={cor} strokeWidth={5.2} strokeLinecap="round" opacity={0.85}>
        <line x1={-rx * 0.5} y1={-ry * 0.3} x2={rx * 0.5} y2={-ry * 0.3} />
        <line x1={-rx * 0.5} y1={ry * 0.14} x2={rx * 0.1} y2={ry * 0.14} />
      </g>
    </g>
  );
};

export const MotionONucleoGanhaMaos: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = Math.max(2, Math.round(p.nBaias));
  const pose = POSE_CENTRO;
  const sw = swDaPose(pose, p.telaPx);
  const iA = Math.max(0, Math.min(n - 1, Math.round(p.baiaAtendimento)));
  const iB = Math.max(0, Math.min(n - 1, Math.round(p.baiaDestino)));

  const pico = useImpact(frame, fps, p.impactFrame, { shake: p.shakePx, flashDur: 7, pulse: 0.06 });
  const flashCheio = frame === p.impactFrame ? 0.3 : 0;

  const centros = Array.from({ length: n }, (_, i) => paraTela(pose, centroBaia(i, n)));
  const cbX = (i: number) => centros[i]!.x;
  const eixoY = centros[0]!.y;
  const yTopo = paraTela(pose, { x: CS.faixa.x + CS.faixa.w, y: centroBaia(0, n).y }).y;
  const yBase = paraTela(pose, { x: CS.faixa.x, y: centroBaia(0, n).y }).y;
  const noX = (cbX(0) + cbX(n - 1)) / 2;

  const gradeY = paraTela(pose, {
    x: CS.faixa.x + (CS.faixa.y1 - CS.faixa.y0 - CS.faixa.gap * (n - 1)) / n * 0.55,
    y: centroBaia(iB, n).y,
  }).y;

  const lado = (i: number) => (i % 2 === 0 ? -1 : 1);
  const armX = (i: number) => cbX(i) + lado(i) * p.offsetArm;
  const postY = (i: number) => (lado(i) < 0 ? yTopo + p.margemGarra : yBase - p.margemGarra);

  const yRepouso = eixoY - 140;

  const pegaDx = 40;
  const pegaDy = 88;

  const tA0 = p.transferirF;
  const tA1 = tA0 + p.pegaF;
  const tA2 = tA1 + p.vooF;
  const tA3 = tA2 + 18;
  const tB0 = p.assumirF - 6;
  const tB1 = p.assumirF;
  const tB3 = tB1 + 26;
  const tB4 = p.agendarF;

  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  const ponta = (i: number): { x: number; y: number; ang: number } => {
    const px0 = armX(i);
    const py0 = postY(i);
    const angPosto = lado(i) < 0 ? 180 : 0;
    if (i === iA) {
      if (frame < tA0) return { x: px0, y: py0, ang: angPosto };
      if (frame < tA1) {
        const t = interpolate(frame, [tA0, tA1], [0, 1], { ...clamp, easing: SNAP });
        return {
          x: lerp(px0, cbX(iA) - pegaDx, t),
          y: lerp(py0, yRepouso - pegaDy, t),
          ang: lerp(angPosto, 0, Math.min(1, t * 1.4)),
        };
      }
      if (frame < tA2) {
        const u = interpolate(frame, [tA1, tA2], [0, 1], clamp);
        const ux = u;
        const yv = yRepouso - pegaDy;
        return {
          x: lerp(cbX(iA) - pegaDx, cbX(iB) - pegaDx, ux),
          y: yv - (yv - p.vooApiceY) * Math.sin(Math.PI * u),
          ang: 0,
        };
      }
      if (frame < tA3) {
        const u = interpolate(frame, [tA2, tA3], [0, 1], clamp);
        const t = interpolate(frame, [tA2, tA3], [0, 1], { ...clamp, easing: SUCK });
        const yv = yRepouso - pegaDy;
        return {
          x: lerp(cbX(iB) - pegaDx, px0, t),
          y: lerp(yv, py0, t) - 150 * Math.sin(Math.PI * u),
          ang: lerp(0, angPosto, t),
        };
      }
      return { x: px0, y: py0, ang: angPosto };
    }
    if (i === iB) {
      if (frame < tB0) return { x: px0, y: py0, ang: angPosto };
      if (frame < tB1) {
        const t = interpolate(frame, [tB0, tB1], [0, 1], { ...clamp, easing: SNAP });
        return {
          x: lerp(px0, cbX(iB) + pegaDx, t),
          y: lerp(py0, yRepouso + pegaDy, t),
          ang: lerp(angPosto, 180, Math.min(1, t * 1.4)),
        };
      }
      if (frame < tB3) return { x: cbX(iB) + pegaDx, y: yRepouso + pegaDy, ang: 180 };
      const t = interpolate(frame, [tB3, tB4 - 4], [0, 1], { ...clamp, easing: SUCK });
      return { x: lerp(cbX(iB) + pegaDx, cbX(iB), t), y: lerp(yRepouso + pegaDy, gradeY - 72, t), ang: lerp(180, 0, Math.min(1, t * 1.6)) };
    }
    return { x: px0, y: py0, ang: angPosto };
  };

  const fechaDe = (i: number) => {
    const base = interpolate(frame, [p.tocaF, p.garraF], [0, 1], { ...clamp, easing: SNAP });
    if (i === iA) {
      if (frame < tA0) return base;
      if (frame < tA1) return interpolate(frame, [tA0, tA0 + 3, tA1], [1, 0.15, 1], clamp);
      if (frame < tA2) return 1;
      if (frame < tA2 + 4) return interpolate(frame, [tA2, tA2 + 4], [1, 0.1], clamp);
      return interpolate(frame, [tA3 - 5, tA3], [0.1, 1], clamp);
    }
    if (i === iB) {
      if (frame < tB0) return base;
      if (frame < tB1) return interpolate(frame, [tB0, tB0 + 3, tB1], [1, 0.12, 1], clamp);
      if (frame < tB3) return 1;
      return interpolate(frame, [tB3, tB3 + 5], [1, 0.35], clamp);
    }
    return base;
  };

  const pA = ponta(iA);
  const pB = ponta(iB);
  const bolha = (() => {
    if (frame < tA1) return { x: cbX(iA), y: yRepouso, esc: 1 };
    if (frame < tA2) return { x: pA.x + pegaDx, y: pA.y + pegaDy, esc: 1 };
    const snap = interpolate(frame, [tA2, tA2 + 6], [1.14, 1], { ...clamp, easing: SNAP });
    return { x: cbX(iB), y: yRepouso, esc: snap };
  })();
  const opBolha = interpolate(frame, [p.bolhaF, p.bolhaF + 10], [0, 1], clamp);
  const corBolha =
    frame < p.assumirF + 2
      ? KIN.cyan
      : interpolate(frame, [p.assumirF + 2, p.assumirF + 2 + p.trocaF], [0, 1], clamp) > 0.5
        ? KIN.gold
        : KIN.cyan;

  const acende = Array.from({ length: n }, (_, i) =>
    interpolate(
      frame,
      [p.acendeIniF + i * p.acendePassoF, p.acendeIniF + i * p.acendePassoF + p.acendeDurF],
      [0, 1],
      { ...clamp, easing: SUCK },
    ),
  );
  const estados: EstadoBaia[] = Array.from({ length: n }, (_, i) =>
    i === iB && frame >= p.agendarF ? "resolvida" : acende[i]! > 0.02 ? "acesa" : "vazia",
  );
  const glifos = Array.from({ length: n }, (_, i) => p.glifos[i] ?? "");

  const escEntrada = interpolate(frame, [0, p.assentaF], [p.escalaIni, 1], { ...clamp, easing: SNAP });
  const escSaida = 1 - p.compacta * interpolate(frame, [p.saidaF, p.durF - 1], [0, 1], { ...clamp, easing: SUCK });
  const escGlobal = escEntrada * escSaida * respiro(frame, fps, 0.02, true) * (1 + pico.pulse);
  const opCena = interpolate(frame, [0, p.fadeInF], [p.opIni, 1], clamp);
  const rico =
    frame >= p.ricocheteF
      ? Math.exp(-(frame - p.ricocheteF) / 6) * Math.sin((frame - p.ricocheteF) * 0.85) * p.ricochetePx
      : 0;

  const fundo = p.transparent
    ? "transparent"
    : `radial-gradient(64% 70% at 50% 50%, rgba(255,194,75,${p.brilhoFundo}), rgba(77,208,225,${(
        p.brilhoFundo * 0.5
      ).toFixed(3)}) 44%, #131A24 72%, ${KIN.bg} 96%), ${KIN.bg}`;

  const uBraco = interpolate(frame, [p.impactFrame, p.tocaF], [0, 1], { ...clamp, easing: SUCK });
  const rampaBlur = interpolate(uBraco, [0, 0.35, 0.8, 1], [0.15, 0.7, 1, 0], clamp);
  const braco = (i: number) => {
    const ax = armX(i);
    const pt = i === iA ? pA : i === iB ? pB : ponta(i);
    const Lh = Math.abs(ax - noX);
    const Lv = Math.abs(postY(i) - eixoY);
    const L = Lh + Lv;
    const d = `M${noX} ${eixoY} L${ax} ${eixoY} Q${ax} ${pt.y} ${pt.x} ${pt.y}`;
    const vel = L / Math.max(1, p.tocaF - p.impactFrame);
    return { d, L, pt, blur: p.blurK * vel * rampaBlur };
  };
  const tA = paraTela(pose, { x: CS.trilho.x0, y: CS.trilho.y });
  const tB = paraTela(pose, { x: CS.trilho.x1, y: CS.trilho.y });
  const pulsos = frame < p.impactFrame ? [((frame * 0.02) % 1)] : [];

  const aneis = [0, 1, 2].map((k) => {
    const f0 = p.assumirF + 2 + k * 5;
    const t = interpolate(frame, [f0, f0 + 22], [0, 1], clamp);
    return { r: 46 + t * 210, op: t <= 0 || t >= 1 ? 0 : (1 - t) * 0.75 };
  });
  const tVerde = interpolate(frame, [p.agendarF, p.agendarF + 12], [0, 1], clamp);
  const opTraco = interpolate(frame, [tA2, tA2 + p.tracoF], [0.85, 0], clamp);
  const pino = interpolate(frame, [p.agendarF - 4, p.agendarF], [0, 1], { ...clamp, easing: SUCK });

  return (
    <AbsoluteFill style={{ background: fundo }}>
      <AbsoluteFill style={{ transform: `translate(${pico.shakeX}px, ${pico.shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <GlowDefs id="maosGlow" std={4.2} />
            <GlowDefs id="maosGlowS" std={2.2} />
          </defs>
          <g
            transform={`translate(${960 + rico} 540) scale(${escGlobal}) translate(-960 -540)`}
            opacity={opCena}
          >
            <line x1={tA.x} y1={tA.y} x2={tB.x} y2={tB.y} stroke={KIN.gold} strokeWidth={10} opacity={0.16} strokeLinecap="round" />
            <line x1={tA.x} y1={tA.y} x2={tB.x} y2={tB.y} stroke={KIN.gold} strokeWidth={4} opacity={0.95} strokeLinecap="round" />

            <Chassi
              pose={pose}
              estados={estados}
              acende={acende}
              glifos={glifos}
              nasce={1}
              paredes={1}
              trilhoOn={0}
              busOn={1}
              pulsos={pulsos}
              pulse={0}
              respiroOn={false}
              telaPx={p.telaPx}
              glowId="maosGlow"
            />

            {Array.from({ length: n }, (_, i) => {
              const b = braco(i);
              const vivo = frame >= p.impactFrame;
              if (!vivo) return null;
              const dash = uBraco < 1 ? { strokeDasharray: b.L, strokeDashoffset: (b.L - 34) * (1 - uBraco) } : {};
              return (
                <g key={i}>
                  {b.blur > 0.2 ? (
                    <g style={{ filter: `blur(${b.blur.toFixed(2)}px)` }} opacity={0.5}>
                      <path d={b.d} fill="none" stroke={KIN.cyan} strokeWidth={p.armPx * 2.1} strokeLinecap="round" style={dash} />
                    </g>
                  ) : null}
                  <path d={b.d} fill="none" stroke={KIN.cyan} strokeWidth={p.armPx * 2.6} strokeLinecap="round" opacity={0.16} style={dash} />
                  <path d={b.d} fill="none" stroke={KIN.cyan} strokeWidth={p.armPx} strokeLinecap="round" style={dash} filter="url(#maosGlowS)" />
                  {uBraco >= 1 ? (
                    <Garra x={b.pt.x} y={b.pt.y} ang={b.pt.ang} fecha={fechaDe(i)} L={40} cor={KIN.cyan} sw={6} filtro="url(#maosGlowS)" />
                  ) : null}
                </g>
              );
            })}

            {frame < p.impactFrame
              ? [0, 1].map((k) => {
                  const t = (((frame + k * 10) % 20) / 20);
                  return (
                    <circle key={k} cx={noX} cy={eixoY} r={p.noR + t * p.noR * 2.2} fill="none" stroke={KIN.cyan} strokeWidth={3} opacity={(1 - t) * 0.5} />
                  );
                })
              : null}
            <circle cx={noX} cy={eixoY} r={p.noR * 1.85} fill={KIN.cyan} opacity={0.12} />
            <circle cx={noX} cy={eixoY} r={p.noR} fill={KIN.cyan} filter="url(#maosGlow)" />
            <circle cx={noX} cy={eixoY} r={p.noR * 0.42} fill={KIN.bg} opacity={0.55} />

            {frame >= tA2 && opTraco > 0.01 ? (
              <line x1={cbX(iA)} y1={yRepouso} x2={cbX(iB)} y2={yRepouso} stroke={KIN.cyan} strokeWidth={4} strokeDasharray="14 12" opacity={opTraco} />
            ) : null}

            {frame >= p.assumirF
              ? aneis.map((a, k) =>
                  a.op <= 0.01 ? null : (
                    <circle key={k} cx={cbX(iB)} cy={yRepouso} r={a.r} fill="none" stroke={KIN.gold} strokeWidth={4} opacity={a.op} />
                  ),
                )
              : null}

            <Bolha x={bolha.x} y={bolha.y} rx={p.bolhaRx} ry={p.bolhaRy} esc={bolha.esc} op={opBolha} cor={corBolha} filtro="url(#maosGlowS)" />

            {pino > 0.01 ? (
              <g>
                <line x1={cbX(iB)} y1={gradeY - 50} x2={cbX(iB)} y2={gradeY - 50 + 66 * pino} stroke={KIN.green} strokeWidth={13} strokeLinecap="round" filter="url(#maosGlowS)" />
                <circle cx={cbX(iB)} cy={gradeY - 50} r={14} fill={KIN.green} filter="url(#maosGlowS)" />
              </g>
            ) : null}
            {tVerde > 0.01 && tVerde < 1 ? (
              <circle cx={cbX(iB)} cy={gradeY} r={40 + tVerde * 190} fill="none" stroke={KIN.green} strokeWidth={5} opacity={(1 - tVerde) * 0.8} />
            ) : null}
          </g>
        </svg>
      </AbsoluteFill>
      <Flash opacity={pico.flash} color="#FFFFFF" />
      {flashCheio > 0 ? (
        <AbsoluteFill style={{ background: "#FFFFFF", opacity: flashCheio, mixBlendMode: "screen" }} />
      ) : null}
      {frame >= p.agendarF && frame <= p.agendarF + 3 ? (
        <Flash opacity={interpolate(frame - p.agendarF, [0, 1, 4], [0.5, 0.28, 0], clamp)} color={KIN.green} at="35% 70%" />
      ) : null}
    </AbsoluteFill>
  );
};

import React from "react";
import {
  AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import { z } from "zod";
import { clamp, cobre, GlowDefs, KIN, OUT, Ricochet, Scrim, SUCK, useImpact, Vignette } from "./fx";
import { useFade } from "./kitAgenda";

const R_PECA = 78;
const CX = 500, CY = 400, RX = 330, RY = 240;
const PECAS = Array.from({ length: 8 }, (_, i) => {
  const a = ((-90 + i * 45) * Math.PI) / 180;
  return { x: CX + RX * Math.cos(a), y: CY + RY * Math.sin(a) };
});
const ALVO = { x: 500, y: 845, r: 58 };

const ARESTAS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0],
  [0, 3], [2, 5], [4, 7], [6, 1],
];

const BB = { x0: 92, y0: 82, w: 816, h: 831 };
const CAIXA_CHEIA: [number, number, number, number] = [340, 24, 1580, 976];

const dist = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y);
const D_REF = Math.min(...PECAS.map((pc) => dist(pc, ALVO)));

export const sistemaTresPecasSchema = z.object({
  fase: z.enum(["conecta", "objetivo", "orquestra"]).default("conecta"),

  escala: z.enum(["canto", "cheia"]).default("canto"),
  durF: z.number().default(150),

  impactFrame: z.number().default(134),
  transparent: z.boolean().default(false),

  anchor: z.string().default("1400,150,1880,560"),
  scrim: z.number().default(0.9),
  corPeca: z.string().default(KIN.gold),
  corFio: z.string().default(KIN.cyan),
  corAlvo: z.string().default(KIN.green),

  cascataGap: z.number().default(7),
  fadeSaidaF: z.number().default(11),
});
type Props = z.infer<typeof sistemaTresPecasSchema>;

const Glifo: React.FC<{ i: number; w: number; cor: string }> = ({ i, w, cor }) => {
  const s = { fill: "none", stroke: cor, strokeWidth: w, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const dot = (cx: number, cy: number, r = 5) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={cor} />;
  switch (i) {
    case 0:
      return (
        <g {...s}>
          <rect x={-50} y={-34} width={100} height={68} rx={12} />
          <line x1={-50} y1={-10} x2={50} y2={-10} />
          <line x1={-34} y1={10} x2={4} y2={10} />
          <line x1={-34} y1={24} x2={-10} y2={24} />
        </g>
      );
    case 1:
      return (
        <g {...s}>
          <rect x={-44} y={-36} width={88} height={80} rx={10} />
          <line x1={-44} y1={-12} x2={44} y2={-12} />
          <line x1={-24} y1={-50} x2={-24} y2={-28} />
          <line x1={24} y1={-50} x2={24} y2={-28} />
          <g strokeWidth={0}>{[dot(-20, 8), dot(2, 8), dot(24, 8), dot(-20, 30)]}</g>
        </g>
      );
    case 2:
      return (
        <g {...s}>
          {[-30, -2, 26].map((y) => (
            <line key={y} x1={-22} y1={y} x2={46} y2={y} />
          ))}
          <g strokeWidth={0}>{[dot(-42, -30, 6), dot(-42, -2, 6), dot(-42, 26, 6)]}</g>
        </g>
      );
    case 3:
      return (
        <g {...s}>
          <circle r={17} />
          {[210, 330, 90].map((deg) => {
            const a = (deg * Math.PI) / 180;
            const x = Math.cos(a) * 42, y = Math.sin(a) * 42;
            return (
              <g key={deg}>
                <line x1={Math.cos(a) * 18} y1={Math.sin(a) * 18} x2={x * 0.78} y2={y * 0.78} />
                <circle cx={x} cy={y} r={10} />
              </g>
            );
          })}
        </g>
      );
    case 4:
      return (
        <g {...s}>
          <circle cy={6} r={34} />
          <line x1={0} y1={6} x2={0} y2={-14} />
          <line x1={0} y1={6} x2={17} y2={13} />
          <path d="M -44 -20 A 46 46 0 0 1 30 -34" />
          <path d="M 18 -44 L 32 -34 L 20 -23" />
        </g>
      );
    case 5:
      return (
        <g {...s}>
          <path d="M -48 -28 Q 0 -12 48 -28 L 48 28 Q 0 44 -48 28 Z" />
          <line x1={0} y1={-18} x2={0} y2={38} />
        </g>
      );
    case 6:
      return (
        <g {...s}>
          <line x1={0} y1={46} x2={0} y2={-14} />
          <path d="M -22 46 L 0 -4 L 22 46" />
          <path d="M -18 -34 A 24 24 0 0 0 -18 -2" />
          <path d="M 18 -34 A 24 24 0 0 1 18 -2" />
          <path d="M -34 -46 A 40 40 0 0 0 -34 10" />
          <path d="M 34 -46 A 40 40 0 0 1 34 10" />
        </g>
      );
    default:
      return (
        <g {...s}>
          <circle cy={-20} r={19} />
          <path d="M -36 44 A 36 36 0 0 1 36 44" />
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

export const MotionSistemaTresPecas: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cheia = p.escala === "cheia";
  const fase = p.fase;

  const saidaF = Math.min(p.fadeSaidaF, Math.max(4, p.durF - p.impactFrame - 4));
  const fade = useFade(p.durF, saidaF);

  const cx = (p.anchor.split(",").map(Number).filter((n) => Number.isFinite(n)));
  const caixa = cheia ? CAIXA_CHEIA : (cx.length === 4 ? (cx as [number, number, number, number]) : [1400, 150, 1880, 560] as [number, number, number, number]);
  const [bx0, by0, bx1, by1] = caixa;
  const bw = bx1 - bx0, bh = by1 - by0;
  const s = Math.min(bw / BB.w, bh / BB.h);
  const ox = bx0 + (bw - BB.w * s) / 2 - BB.x0 * s;
  const oy = by0 + (bh - BB.h * s) / 2 - BB.y0 * s;
  const X = (lx: number) => ox + lx * s;
  const Y = (ly: number) => oy + ly * s;

  const sw = (local: number, minTela: number) => Math.max(local, minTela / s);
  const wPeca = sw(6, 3.2), wFio = sw(5, 2.8), wRaio = sw(4, 2.2), wAlvo = sw(7, 3.6);

  const temAlvo = fase !== "conecta";
  const alvoF = fase === "objetivo" ? 12 : 0;

  const tug = fase === "objetivo"
    ? interpolate(frame, [39, 66], [0, 1], { ...clamp, easing: OUT })
    : fase === "orquestra" ? 1 : 0;
  const posPeca = (i: number) => {
    const pc = PECAS[i];
    if (tug <= 0) return pc;
    const dx = ALVO.x - pc.x, dy = ALVO.y - pc.y;
    const d = Math.hypot(dx, dy) || 1;
    const pull = tug * 30 * (D_REF / d);
    return { x: pc.x + (dx / d) * pull, y: pc.y + (dy / d) * pull };
  };
  const POS = PECAS.map((_, i) => posPeca(i));

  const agulha = (i: number) => {
    const pc = POS[i];
    const base = Math.atan2(pc.y - CY, pc.x - CX);
    const alvo = Math.atan2(ALVO.y - pc.y, ALVO.x - pc.x);
    let d = alvo - base;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return ((base + d * tug) * 180) / Math.PI;
  };

  const stag = fase === "conecta" ? 3 : 2;
  const nasce = (f0: number) =>
    spring({ frame: frame - f0, fps, config: { damping: 15, mass: 0.42, stiffness: 280 } });

  const fioT0 = (k: number) => (fase === "conecta" ? 12 + k * p.cascataGap : 4 + (k % 4) * 2);
  const fioP = (k: number) =>
    interpolate(frame, [fioT0(k), fioT0(k) + 10], [0, 1], { ...clamp, easing: SUCK });

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: cheia ? 3.2 : 2.0, pulse: 0.14,
  });

  const unissonoF = fase === "orquestra" ? 54 : p.impactFrame;
  const unissono = interpolate(frame - unissonoF, [0, 4, 22], [0, 1, 0], clamp);
  const piscaF = fase === "orquestra" ? 27 : -999;
  const pisca = interpolate(frame - piscaF, [0, 4, 20], [0, 1, 0], clamp);

  const ondaT = interpolate(frame, [12, 50], [0, 1], clamp);
  const ONDA_X0 = 120, ONDA_L = 760;
  const ondaX = ONDA_X0 + ondaT * ONDA_L;
  const ondaViva = fase === "orquestra" && frame >= 10 && frame <= 56;

  const disparoDaPeca = (i: number): number | null => {
    if (fase === "objetivo") {
      if (frame >= p.impactFrame - 14) return p.impactFrame - 14;
      return null;
    }
    if (fase === "orquestra") {

      return 12 + ((POS[i].x - ONDA_X0) / ONDA_L) * 38;
    }
    return null;
  };

  const extras = fase === "objetivo" ? [p.impactFrame + 21, p.impactFrame + 40] : [];
  const extraPulso = (fx0: number) =>
    interpolate(frame - fx0, [0, 5, 26], [0, 1, 0], clamp);

  const idPref = `s3p-${fase}`;
  const fCor = p.corFio, pCor = p.corPeca, aCor = p.corAlvo;

  const exL = X(CX - RX - R_PECA), exR = X(CX + RX + R_PECA);
  const exT = Y(CY - RY - R_PECA);
  const exB = temAlvo ? Y(ALVO.y + ALVO.r + 30) : Y(CY + RY + R_PECA);
  const cxPct = (((exL + exR) / 2) / 1920) * 100;
  const cyPct = (((exT + exB) / 2) / 1080) * 100;
  const rxTeto = Math.max(8, (cxPct - 62.5) / 0.78);
  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!p.transparent && cheia && <Vignette color={KIN.cyan} />}
      {!cheia && (
        <Scrim cx={cxPct} cy={cyPct} rx={Math.min(cobre((exR - exL) / 2, 1920), rxTeto)}
               ry={cobre((exB - exT) / 2, 1080)} intensity={p.scrim * fade} />
      )}

      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs><GlowDefs id={idPref} std={cheia ? 4.5 : 3} /></defs>
        <g transform={`translate(${shakeX}, ${shakeY})`} opacity={fade}>
          <g transform={`translate(${ox}, ${oy}) scale(${s})`}>

            {ARESTAS.map(([a, b], k) => (
              <line key={`g${k}`} x1={POS[a].x} y1={POS[a].y} x2={POS[b].x} y2={POS[b].y}
                    stroke={fCor} strokeWidth={wFio * 0.7} opacity={0.26} />
            ))}

            {ARESTAS.map(([a, b], k) => {
              const pr = fioP(k);
              if (pr <= 0) return null;
              const L = dist(POS[a], POS[b]);
              const aceso = 0.72 + 0.28 * unissono + 0.2 * pisca;
              return (
                <line key={`f${k}`} x1={POS[a].x} y1={POS[a].y} x2={POS[b].x} y2={POS[b].y}
                      stroke={fCor} strokeWidth={wFio * (1 + 0.55 * unissono)} strokeLinecap="round"
                      filter={`url(#${idPref})`} opacity={aceso}
                      strokeDasharray={L} strokeDashoffset={L * (1 - pr)} />
              );
            })}

            {ARESTAS.map(([a, b], k) => {

              const regido = fase === "orquestra";
              const t0 = regido ? (disparoDaPeca(a) ?? 0) : fioT0(k) + 10;
              const ciclo = regido ? 20 : 26;
              const em = (f: number) => {
                const dt = f - t0;
                if (dt < 0) return null;
                const volta = Math.floor(dt / ciclo);
                if (regido && volta > 0) return null;
                const u = (dt % ciclo) / ciclo;
                if (u > 0.62) return null;
                const t = interpolate(u / 0.62, [0, 1], [0, 1], { ...clamp, easing: SUCK });
                const tt = volta % 2 === 0 ? t : 1 - t;
                return { x: POS[a].x + (POS[b].x - POS[a].x) * tt, y: POS[a].y + (POS[b].y - POS[a].y) * tt };
              };
              return <Pulso key={`p${k}`} em={em} frame={frame} cor={fCor} r={sw(7, 4)} />;
            })}

            {temAlvo && POS.map((pc, i) => {
              const pr = fase === "objetivo"
                ? interpolate(frame, [39 + i * 3, 39 + i * 3 + 12], [0, 1], { ...clamp, easing: SUCK })
                : 1;
              if (pr <= 0) return null;
              const L = dist(pc, ALVO);
              return (
                <line key={`r${i}`} x1={pc.x} y1={pc.y} x2={ALVO.x} y2={ALVO.y}
                      stroke={aCor} strokeWidth={wRaio * (1 + 0.6 * unissono)} strokeLinecap="round"
                      opacity={(0.4 + 0.45 * unissono) * pr} filter={`url(#${idPref})`}
                      strokeDasharray={L} strokeDashoffset={L * (1 - pr)} />
              );
            })}

            {temAlvo && POS.map((pc, i) => {
              const d0 = disparoDaPeca(i);
              if (d0 === null) return null;
              const viagem = fase === "objetivo" ? 14 : 16;
              const em = (f: number) => {
                const u = (f - d0) / viagem;
                if (u < 0 || u > 1) return null;
                const t = interpolate(u, [0, 1], [0, 1], { ...clamp, easing: SUCK });
                return { x: pc.x + (ALVO.x - pc.x) * t, y: pc.y + (ALVO.y - pc.y) * t };
              };
              return <Pulso key={`cp${i}`} em={em} frame={frame} cor={aCor} r={sw(9, 5)} />;
            })}
            {extras.map((fx0, i) => {
              const pc = POS[i === 0 ? 5 : 2];
              const em = (f: number) => {
                const u = (f - fx0) / 14;
                if (u < 0 || u > 1) return null;
                const t = interpolate(u, [0, 1], [0, 1], { ...clamp, easing: SUCK });
                return { x: pc.x + (ALVO.x - pc.x) * t, y: pc.y + (ALVO.y - pc.y) * t };
              };
              return <Pulso key={`ex${i}`} em={em} frame={frame} cor={aCor} r={sw(8, 4.5)} />;
            })}

            {ondaViva && (
              <g opacity={interpolate(frame, [10, 14, 48, 56], [0, 0.9, 0.9, 0], clamp)}>
                <line x1={ondaX} y1={62} x2={ondaX} y2={ALVO.y + 40}
                      stroke={fCor} strokeWidth={sw(4, 2.4)} opacity={0.55} />
                <line x1={ondaX} y1={62} x2={ondaX} y2={ALVO.y + 40}
                      stroke="#FFFFFF" strokeWidth={sw(11, 6)} opacity={0.1} />
              </g>
            )}

            {POS.map((pc, i) => {
              const sp = nasce((i % 4) * stag);
              const op = interpolate(sp, [0, 1], [0, 1], clamp);
              const esc = interpolate(sp, [0, 1], [0.6, 1], clamp);

              const d0 = disparoDaPeca(i);
              const acesa = d0 === null ? 0 : interpolate(frame - d0, [0, 3, 20], [0, 1, 0], clamp);
              const solda = ARESTAS.reduce((m, [ea, eb], k) => (ea !== i && eb !== i) ? m
                : Math.max(m, interpolate(frame - (fioT0(k) + 8), [0, 3, 18], [0, 1, 0], clamp)), 0);
              const brilho = Math.max(acesa, unissono, pisca, solda * 0.85);
              const anelPulso = 1 + pulse * (fase === "conecta" ? 1 : 0.5);
              return (
                <g key={`n${i}`} transform={`translate(${pc.x}, ${pc.y}) scale(${esc * anelPulso})`} opacity={op}>
                  <circle r={R_PECA + 6} fill={pCor} opacity={0.14 * brilho} />
                  <circle r={R_PECA - 3} fill={KIN.bg} opacity={0.62} />
                  <circle r={R_PECA} fill="none" stroke={pCor} strokeWidth={wPeca * (1 + 0.4 * brilho)}
                          opacity={0.72 + 0.28 * brilho} filter={`url(#${idPref})`} />
                  <Glifo i={i} w={wPeca * 0.92} cor={pCor} />
                  {temAlvo && (
                    <g transform={`rotate(${agulha(i)})`} opacity={0.55 + 0.45 * tug}>
                      <path d={`M ${R_PECA + 8} 0 L ${R_PECA - 2} -11 L ${R_PECA - 2} 11 Z`}
                            fill={tug > 0.5 ? aCor : pCor} />
                    </g>
                  )}
                </g>
              );
            })}

            {temAlvo && (() => {
              const sp = nasce(alvoF);
              const op = interpolate(sp, [0, 1], [0, 1], clamp);
              const esc = interpolate(sp, [0, 1], [0.5, 1], clamp);
              const trava = interpolate(
                spring({ frame: frame - unissonoF, fps, config: { damping: 9, mass: 0.4, stiffness: 240 } }),
                [0, 0.45, 1], [0, 1, 0], clamp);
              const eco = extras.reduce((m, fx0) => Math.max(m, extraPulso(fx0)), 0);
              const q = 1 + pulse * 1.6 + eco * 0.09 + (fase === "orquestra" ? unissono * 0.1 : 0);
              return (
                <g transform={`translate(${ALVO.x}, ${ALVO.y}) scale(${esc * q})`} opacity={op}>
                  <circle r={ALVO.r + 26} fill={aCor} opacity={0.1 + 0.24 * Math.max(trava, eco)} />
                  <circle r={ALVO.r - 2} fill={KIN.bg} opacity={0.6} />
                  <circle r={ALVO.r} fill="none" stroke={aCor} strokeWidth={wAlvo} filter={`url(#${idPref})`} />
                  <circle r={ALVO.r * 0.6} fill="none" stroke={aCor} strokeWidth={wAlvo * 0.7} opacity={0.85} />
                  <circle r={ALVO.r * 0.2} fill={aCor} />
                  {[0, 90, 180, 270].map((deg) => (
                    <g key={deg} transform={`rotate(${deg})`}>
                      <line x1={ALVO.r + 8} y1={0} x2={ALVO.r + 26} y2={0}
                            stroke={aCor} strokeWidth={wAlvo * 0.8} strokeLinecap="round" opacity={0.8} />
                    </g>
                  ))}
                  {trava > 0.01 && (
                    <circle r={ALVO.r + 14 + trava * 44} fill="none" stroke={aCor}
                            strokeWidth={wAlvo * 0.9} opacity={trava * 0.9} />
                  )}
                </g>
              );
            })()}
          </g>
        </g>
      </svg>

      {(() => {
        const alvoDoPico = fase === "objetivo" ? { x: X(ALVO.x), y: Y(ALVO.y) }
          : { x: X(CX), y: Y(CY) };
        const raio = (cheia ? 420 : 230);
        const corPico = fase === "objetivo" ? aCor : fCor;
        return (
          <>
            <div style={{
              position: "absolute", left: alvoDoPico.x - raio, top: alvoDoPico.y - raio,
              width: raio * 2, height: raio * 2, borderRadius: "50%", pointerEvents: "none",
              background: `radial-gradient(50% 50% at 50% 50%, ${corPico}, transparent 66%)`,
              mixBlendMode: "screen", opacity: Math.min(1, flash * 1.5) * fade,
            }} />
            <div style={{ position: "absolute", left: alvoDoPico.x, top: alvoDoPico.y, width: 0, height: 0, opacity: fade }}>
              <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                        colors={[corPico, pCor]} count={cheia ? 16 : 10}
                        spread={cheia ? 190 : 96} />
            </div>
          </>
        );
      })()}
    </AbsoluteFill>
  );
};

export const sistemaTresPecasDefaults: Props = sistemaTresPecasSchema.parse({});

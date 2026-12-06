import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Pilula, Rotulo, SANS, VIDRO, Vidro } from "./vidro";

export const aguaLimpaSchema = z.object({
  durF: z.number(),
  fSurgindo: z.number(),
  fMercado: z.number(),
  fChegam: z.number(),
  fPrimeiro: z.number(),
  fBebem: z.number(),
  fAgua: z.number(),
  rotulo: z.string(),
});
export type AguaLimpaProps = z.infer<typeof aguaLimpaSchema>;

export const aguaLimpaDefaults: AguaLimpaProps = {
  durF: 246,
  fSurgindo: 65,
  fMercado: 128,
  fChegam: 198,
  fPrimeiro: 206,
  fBebem: 215,
  fAgua: 228,
  rotulo: "PRIMEIRO",
};

const TURVA = "#56636B";
const RN = 58;

type P = { x: number; y: number };
const cub = (a: P, b: P, c: P, d: P, t: number): P => {
  const u = 1 - t;
  return {
    x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
    y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y,
  };
};
const S1: [P, P, P, P] = [{ x: 330, y: 420 }, { x: 560, y: 440 }, { x: 640, y: 700 }, { x: 960, y: 690 }];
const S2: [P, P, P, P] = [{ x: 960, y: 690 }, { x: 1280, y: 680 }, { x: 1420, y: 470 }, { x: 1960, y: 560 }];
const NS = 90;
const C: P[] = Array.from({ length: NS + 1 }, (_, i) => {
  const t = (i / NS) * 2;
  return t <= 1 ? cub(...S1, t) : cub(...S2, t - 1);
});
const larg = (i: number) => 26 + 44 * (i / NS);
const normal = (i: number): P => {
  const a = C[Math.max(0, i - 1)];
  const b = C[Math.min(NS, i + 1)];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l = Math.hypot(dx, dy) || 1;
  return { x: -dy / l, y: dx / l };
};
const margem = (u: number, lado: 1 | -1, folga: number): P => {
  const i = Math.round(u * NS);
  const n = normal(i);
  return { x: C[i].x + n.x * lado * (larg(i) + folga), y: C[i].y + n.y * lado * (larg(i) + folga) };
};
const rioPath = (prog: number) => {
  const n = Math.max(2, Math.round(prog * NS));
  const cima: string[] = [];
  const baixo: string[] = [];
  for (let i = 0; i <= n; i++) {
    const nn = normal(i);
    const w = larg(i);
    cima.push(`${(C[i].x + nn.x * w).toFixed(1)} ${(C[i].y + nn.y * w).toFixed(1)}`);
    baixo.unshift(`${(C[i].x - nn.x * w).toFixed(1)} ${(C[i].y - nn.y * w).toFixed(1)}`);
  }
  return `M ${cima.join(" L ")} L ${baixo.join(" L ")} Z`;
};
const centro = `M ${C.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L ")}`;

const Figura: React.FC<{ x: number; y: number; s?: number; o?: number; aceso?: number; cor?: string }> = ({
  x, y, s = 1, o = 1, aceso = 0, cor = VIDRO.tinta,
}) => {
  const c = interpolateColors(aceso, [0, 1], [cor, VIDRO.acento]);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}
       style={aceso > 0 ? { filter: `drop-shadow(0 0 ${14 * aceso}px ${VIDRO.acento})` } : undefined}>
      <circle cx={0} cy={-34} r={13} fill={c} fillOpacity={0.1 + 0.25 * aceso} stroke={c} strokeWidth={3} />
      <path d="M -22 22 q 0 -38 22 -38 q 22 0 22 38" fill={c} fillOpacity={0.06 + 0.2 * aceso} stroke={c}
            strokeWidth={3} strokeLinecap="round" />
    </g>
  );
};

const PRIMEIROS = [
  { u: 0.09, lado: -1 as const },
  { u: 0.2, lado: -1 as const },
  { u: 0.15, lado: 1 as const },
];
const MULTIDAO = Array.from({ length: 16 }, (_, i) => ({
  u: 0.56 + 0.4 * ((i * 0.618) % 1),
  lado: (i % 2 ? 1 : -1) as 1 | -1,
  folga: 46 + ((i * 53) % 3) * 62,
  atraso: (i * 7) % 26,
}));

const Conteudo: React.FC<AguaLimpaProps> = (p) => {
  const f = useCurrentFrame();

  const prog = interpolate(f, [0, p.fSurgindo + 22], [0.1, 1], { ...clamp, easing: PASSEIO });

  const cam = interpolate(f, [14, p.fMercado - 12], [0, 1], { ...clamp, easing: PASSEIO });
  const s = 2.3 - 1.3 * cam;
  const fx = 520 + (960 - 520) * cam;
  const fy = 450 + (540 - 450) * cam;

  const turva = interpolate(f, [p.fPrimeiro, p.durF - 4], [0, 1], clamp);
  const limpa = interpolate(f, [p.fAgua, p.fAgua + 10], [0, 1], { ...clamp, easing: DESLIZE });
  const chegou = interpolate(f, [p.fChegam, p.fChegam + 12], [0, 1], clamp);
  const corFim = interpolateColors(turva, [0, 1], [VIDRO.acento, TURVA]);
  const N0 = C[0];
  const fimTitulo = p.fMercado - 22;

  return (
    <AbsoluteFill>
      <Fundo frame={f} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "0 0",
        transform: `translate(960px, 540px) scale(${s}) translate(${-fx}px, ${-fy}px)` }}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080}
             style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <filter id="aguaGlow" filterUnits="userSpaceOnUse" x={-400} y={-400} width={2720} height={1880}>
              <feGaussianBlur stdDeviation={7} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <linearGradient id="aguaRio" gradientUnits="userSpaceOnUse" x1={700} y1={0} x2={1350} y2={0}>
              <stop offset="0" stopColor={VIDRO.acento} />
              <stop offset="1" stopColor={corFim} />
            </linearGradient>
            <clipPath id="aguaLeito"><path d={rioPath(prog)} /></clipPath>
          </defs>

          <g filter="url(#aguaGlow)">
            <path d={rioPath(prog)} fill="url(#aguaRio)" fillOpacity={0.16 + 0.08 * limpa} stroke="url(#aguaRio)"
                  strokeWidth={3} strokeLinejoin="round" />
            <g clipPath="url(#aguaLeito)">
              {[-0.5, 0, 0.5].map((k, j) => (
                <path key={k} d={centro} fill="none" stroke="url(#aguaRio)" strokeWidth={3} strokeLinecap="round"
                      pathLength={100} strokeDasharray={["0.9 4.7", "1.5 7.3", "0.6 3.9"][j]}
                      strokeDashoffset={-f * (0.34 + j * 0.09) - j * 3.3} opacity={0.85}
                      transform={`translate(0 ${k * 30 + 5 * Math.sin(f * 0.12 + j * 2)})`} />
              ))}
            </g>
            {[0, 1, 2].map((i) => {
              const t = (f * 0.022 + i / 3) % 1;
              return (
                <circle key={i} cx={N0.x} cy={N0.y} r={RN + 100 * t} fill="none" stroke={VIDRO.acento}
                        strokeWidth={3} opacity={(1 - t) * (0.6 + 0.4 * limpa)} />
              );
            })}
          </g>

          {MULTIDAO.map((m, i) => {
            const dest = margem(m.u, m.lado, m.folga);
            const t = interpolate(f, [p.fMercado + m.atraso, p.fBebem + 6 + m.atraso], [0, 1],
              { ...clamp, easing: DESLIZE });
            const x = dest.x + (1 - t) * (300 + (i % 4) * 40);
            const y = dest.y + (1 - t) * m.lado * 330;
            const o = interpolate(f, [p.fMercado + m.atraso, p.fMercado + m.atraso + 8], [0, 0.85], clamp);
            return <Figura key={i} x={x} y={y} cor={VIDRO.apagado} s={0.92} o={o * (1 - 0.4 * chegou)} />;
          })}

          {PRIMEIROS.map((q, i) => {
            const dest = margem(q.u, q.lado, 74);
            const b = p.fChegam - 6 + i * 4;
            const t = interpolate(f, [b, b + 17], [0, 1], { ...clamp, easing: DESLIZE });
            if (f < b) return null;
            const x = dest.x - (1 - t) * 60;
            const y = dest.y + (1 - t) * q.lado * 260;
            const bebe = interpolate(f, [p.fBebem + i * 3, p.fBebem + i * 3 + 10], [0, 1], clamp);
            const agua = margem(q.u, q.lado, -14);
            return (
              <g key={i}>
                {bebe > 0
                  ? [0, 1, 2].map((k) => {
                      const tt = (f * 0.06 + k / 3) % 1;
                      return (
                        <circle key={k} cx={agua.x + (x - agua.x) * tt} cy={agua.y + (y - 20 - agua.y) * tt}
                                r={5} fill={VIDRO.acento} opacity={bebe * (1 - tt * 0.6)} />
                      );
                    })
                  : null}
                <Figura x={x} y={y} s={1.5} o={interpolate(t, [0, 0.35], [0, 1], clamp)} aceso={bebe} />
              </g>
            );
          })}
        </svg>

        <div style={{ position: "absolute", left: N0.x - RN, top: N0.y - RN, width: RN * 2, height: RN * 2 }}>
          <Vidro raio={RN} brilho={interpolate(f - p.fAgua, [0, 22], [0, 1], clamp)}
                 style={{ width: RN * 2, height: RN * 2,
                   boxShadow: `0 0 ${50 + 70 * limpa}px ${VIDRO.acento}${limpa > 0.5 ? "AA" : "66"}, inset 0 1.5px 0 rgba(255,255,255,0.42), inset 0 0 0 1.5px ${VIDRO.acento}88` }}>
            <div style={{ width: RN * 2, height: RN * 2, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: 44 + 3 * Math.sin(f * 0.3) + 14 * limpa, height: 44 + 3 * Math.sin(f * 0.3) + 14 * limpa,
                borderRadius: "50%", background: `radial-gradient(circle at 38% 32%, #FFFFFF, ${VIDRO.acento} 55%, ${VIDRO.acentoFundo})`,
                boxShadow: `0 0 ${26 + 30 * limpa}px ${VIDRO.acento}` }} />
            </div>
          </Vidro>
        </div>

        <div style={{ position: "absolute", left: N0.x + 55 - 200, top: 150, width: 400, textAlign: "center",
          ...deslize(f, { entra: p.fPrimeiro, dur: 16, de: "baixo", dist: 34 }) }}>
          <Pilula corpo={38}>{p.rotulo}</Pilula>
        </div>
      </div>

      <div style={{ position: "absolute", left: 1050, top: 360, width: 720,
        transform: deslize(f, { entra: -30, sai: fimTitulo, de: "esq", dist: 160 }).transform }}>
        <Vidro brilho={interpolate(f, [0, 30], [0.25, 1], { ...clamp, easing: DESLIZE })}
               style={{ opacity: deslize(f, { entra: -30, sai: fimTitulo }).opacity, padding: "46px 52px 50px" }}>
          <Rotulo corpo={30}>está surgindo</Rotulo>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 104, lineHeight: 1.02, letterSpacing: -3,
            color: VIDRO.tinta, marginTop: 18 }}>Novo modelo</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 64, lineHeight: 1.1, letterSpacing: -1.5,
            marginTop: 6,
            color: interpolateColors(f, [p.fSurgindo, p.fSurgindo + 10], [VIDRO.apagado, VIDRO.acento]),
            textShadow: `0 0 ${interpolate(f, [p.fSurgindo, p.fSurgindo + 10], [0, 40], clamp)}px ${VIDRO.acento}88` }}>
            de negócios
          </div>
        </Vidro>
      </div>

      <div style={{ position: "absolute", left: 130, top: 760, width: 700,
        transform: deslize(f, { entra: p.fAgua - 2, dur: 16, de: "esq", dist: 120 }).transform }}>
        <Vidro brilho={interpolate(f - p.fAgua, [0, 18], [0, 1], { ...clamp, easing: DESLIZE })}
               style={{ opacity: deslize(f, { entra: p.fAgua - 2, dur: 16 }).opacity, padding: "34px 46px 40px" }}>
          <Rotulo corpo={30}>bebem</Rotulo>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 112, lineHeight: 1.05, letterSpacing: -3,
            color: VIDRO.acento, marginTop: 8, textShadow: `0 0 ${20 + 40 * limpa}px ${VIDRO.acento}88` }}>
            Água limpa
          </div>
        </Vidro>
      </div>
    </AbsoluteFill>
  );
};

export const MotionAguaLimpa: React.FC<AguaLimpaProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

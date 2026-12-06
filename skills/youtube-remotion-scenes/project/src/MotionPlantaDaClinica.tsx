import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { Traco } from "./kitAgenda";

const PLANTA = {
  muro: { x: 400, y: 190, w: 1120, h: 700 },
  espera: { x: 430, y: 215, w: 550, h: 315 },
  recepcao: { x: 430, y: 570, w: 550, h: 295 },
  corredor: { x: 1000, y: 215, w: 130, h: 650 },
  salas: [
    { x: 1150, y: 215, w: 340, h: 205 },
    { x: 1150, y: 445, w: 340, h: 205 },
    { x: 1150, y: 675, w: 340, h: 190 },
  ],
  eixoCorredor: 1065,
  filaY: 302,
  filaX: [483, 567, 651, 735, 819],

  filaDy: [0, -16, 9, -7, 14],

  hub: { x: 900, y: 717 },
} as const;

const salaCentro = (i: number) => {
  const s = PLANTA.salas[i];
  return { x: s.x + s.w / 2, y: s.y + s.h / 2 };
};

const percurso = (i: number): [number, number][] => {
  const alvo = salaCentro(i % PLANTA.salas.length);

  const volta = i >= PLANTA.salas.length ? 1 : 0;
  return [
    [PLANTA.filaX[i], PLANTA.filaY + PLANTA.filaDy[i]],
    [PLANTA.eixoCorredor, PLANTA.filaY + PLANTA.filaDy[i]],
    [PLANTA.eixoCorredor, alvo.y],
    [alvo.x - 40 + volta * 50, alvo.y + volta * 30],
  ];
};

const andar = (pts: [number, number][], t: number) => {
  const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = segs.reduce((a, b) => a + b, 0);
  let d = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i] || i === segs.length - 1) {
      const k = segs[i] > 0 ? Math.min(1, d / segs[i]) : 1;
      return {
        x: pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k,
        y: pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k,
      };
    }
    d -= segs[i];
  }
  return { x: pts[0][0], y: pts[0][1] };
};

export const plantaDaClinicaSchema = z.object({
  durF: z.number().default(46),

  impactFrame: z.number().default(29),

  lajeFrame: z.number().default(13),

  passoGap: z.number().default(3),

  passoDur: z.number().default(8),
  corPlanta: z.string().default(KIN.cyan),
  corSistema: z.string().default(KIN.gold),
  corPessoa: z.string().default(KIN.green),
  rotulos: z.array(z.string()).default([]),
});
type Props = z.infer<typeof plantaDaClinicaSchema>;

export const MotionPlantaDaClinica: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: 3.4,
    pulse: 0.16,
  });

  const pPlanta = interpolate(frame, [0, 9], [0.1, 1], { ...clamp, easing: OUT });

  const tLaje = interpolate(frame, [p.lajeFrame, p.impactFrame - 4], [0, 1], { ...clamp, easing: SUCK });
  const lajeH = PLANTA.muro.h * tLaje;

  const tTrava = interpolate(frame, [p.impactFrame - 5, p.impactFrame], [0, 1], { ...clamp, easing: SNAP });
  const tHub = interpolate(frame, [p.impactFrame - 7, p.impactFrame], [0, 1], { ...clamp, easing: SNAP });

  const largada = p.impactFrame - 3;
  const passo = (i: number) => {
    const f0 = largada + i * p.passoGap;
    return interpolate(frame, [f0, f0 + p.passoDur], [0, 1], { ...clamp, easing: OUT });
  };

  const chegada = (i: number) => largada + i * p.passoGap + p.passoDur;
  const acesa = (i: number) => interpolate(frame, [chegada(i) - 3, chegada(i)], [0, 1], { ...clamp, easing: SNAP });

  const nervura = (i: number) =>
    interpolate(frame, [p.impactFrame - 7 + i * 2, p.impactFrame + i * 2], [0, 1], { ...clamp, easing: OUT });

  const cx = 1010;
  const cy = 540;

  return (
    <AbsoluteFill style={{ background: KIN.bg, overflow: "hidden" }}>
      <Vignette color={p.corSistema} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <GlowDefs id="pc-glow" std={4} />
          <GlowDefs id="pc-glow-forte" std={7} />
          <clipPath id="pc-laje">
            <rect x={PLANTA.muro.x} y={PLANTA.muro.y} width={PLANTA.muro.w} height={Math.max(1, lajeH)} />
          </clipPath>
        </defs>

        <g transform={`translate(${960 + shakeX} ${540 + shakeY}) scale(${1 + pulse * 0.5}) translate(${-960} ${-540})`}>
          <g>
            {(() => {
              const m = PLANTA.muro;
              const L = 2 * (m.w + m.h);
              return (
                <rect
                  x={m.x} y={m.y} width={m.w} height={m.h} rx={10}
                  fill="none" stroke={p.corPlanta} strokeWidth={4}
                  strokeDasharray={L} strokeDashoffset={L * (1 - pPlanta)} opacity={0.9}
                />
              );
            })()}

            <g opacity={0.5 * pPlanta} stroke={p.corPlanta} strokeWidth={2.2} fill="none">
              {[0, 1, 2, 3, 4, 5].map((k) => (
                <rect key={`a${k}`} x={PLANTA.espera.x + 26 + k * 84} y={PLANTA.espera.y + 26} width={54} height={30} rx={4} />
              ))}
              <path d={`M ${PLANTA.recepcao.x + 40} ${PLANTA.recepcao.y + 210}
                        H ${PLANTA.recepcao.x + 300} V ${PLANTA.recepcao.y + 90}`} strokeWidth={3.4} />
              {PLANTA.salas.map((sa, k) => (
                <rect key={`m${k}`} x={sa.x + sa.w - 130} y={sa.y + sa.h / 2 - 34} width={98} height={68} rx={8} />
              ))}
            </g>

            {[PLANTA.espera, PLANTA.recepcao].map((r, i) => {
              const L = 2 * (r.w + r.h);
              return (
                <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} rx={6}
                      fill="none" stroke={p.corPlanta} strokeWidth={2.6}
                      strokeDasharray={L} strokeDashoffset={L * (1 - pPlanta)} opacity={0.62} />
              );
            })}
            <Traco x1={PLANTA.corredor.x} y1={PLANTA.corredor.y} x2={PLANTA.corredor.x}
                   y2={PLANTA.corredor.y + PLANTA.corredor.h} p={pPlanta} w={2.6} cor={p.corPlanta} opacity={0.62} />
            <Traco x1={PLANTA.corredor.x + PLANTA.corredor.w} y1={PLANTA.corredor.y}
                   x2={PLANTA.corredor.x + PLANTA.corredor.w} y2={PLANTA.corredor.y + PLANTA.corredor.h}
                   p={pPlanta} w={2.6} cor={p.corPlanta} opacity={0.62} />
            <Traco x1={PLANTA.eixoCorredor} y1={PLANTA.corredor.y + 12} x2={PLANTA.eixoCorredor}
                   y2={PLANTA.corredor.y + PLANTA.corredor.h - 12} w={2} cor={p.corPlanta}
                   dash="14 16" opacity={0.34 * pPlanta} />

            {PLANTA.salas.map((s, i) => {
              const L = 2 * (s.w + s.h);
              const on = acesa(i);
              return (
                <g key={i}>
                  {on > 0.01 && (
                    <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={6}
                          fill={p.corSistema} fillOpacity={0.16 * on} />
                  )}
                  <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={6} fill="none"
                        stroke={on > 0.01 ? p.corSistema : p.corPlanta}
                        strokeWidth={on > 0.01 ? 3.4 : 2.6}
                        strokeDasharray={L} strokeDashoffset={L * (1 - pPlanta)}
                        opacity={0.42 + 0.55 * on}
                        filter={on > 0.5 ? "url(#pc-glow)" : undefined} />
                  <Traco x1={s.x} y1={s.y + s.h / 2 - 26} x2={s.x} y2={s.y + s.h / 2 + 26}
                         w={5} cor={KIN.bg} opacity={pPlanta} linecap="butt" />
                </g>
              );
            })}
          </g>

          {tHub > 0.01 && (
            <g>
              <rect x={PLANTA.recepcao.x} y={PLANTA.recepcao.y} width={PLANTA.recepcao.w} height={PLANTA.recepcao.h}
                    rx={6} fill={p.corSistema} fillOpacity={0.1 * tHub} />
              <circle cx={PLANTA.hub.x} cy={PLANTA.hub.y} r={26 * (1 + pulse * 0.8)} fill={p.corSistema}
                      fillOpacity={0.28 * tHub} stroke={p.corSistema}
                      strokeWidth={interpolate(tHub, [0, 0.5, 1], [9, 3.6, 3], clamp)}
                      opacity={tHub} filter="url(#pc-glow)" />
            </g>
          )}

          {tHub > 0.01 &&
            PLANTA.salas.map((s, i) => {
              const t = nervura(i);
              if (t <= 0.005) return null;
              const alvo = salaCentro(i);
              const d = `M ${PLANTA.hub.x + 26} ${PLANTA.hub.y} H ${PLANTA.eixoCorredor} V ${alvo.y} H ${s.x + 30}`;
              const L = Math.abs(PLANTA.eixoCorredor - PLANTA.hub.x - 26) + Math.abs(alvo.y - PLANTA.hub.y)
                + Math.abs(s.x + 30 - PLANTA.eixoCorredor);
              return (
                <g key={i} filter="url(#pc-glow)">
                  <path d={d} fill="none" stroke={p.corSistema} strokeWidth={9} opacity={0.16}
                        strokeDasharray={L} strokeDashoffset={L * (1 - t)} strokeLinecap="round" />
                  <path d={d} fill="none" stroke={p.corSistema} strokeWidth={3.2} opacity={0.95}
                        strokeDasharray={L} strokeDashoffset={L * (1 - t)} strokeLinecap="round" />
                </g>
              );
            })}

          {PLANTA.filaX.map((_, i) => {
            const t = passo(i);
            if (t <= 0.001) return null;
            const pts = percurso(i);
            const segs = pts.slice(1).map((q, k) => Math.hypot(q[0] - pts[k][0], q[1] - pts[k][1]));
            const L = segs.reduce((a, b) => a + b, 0);
            const sub = pts.slice(1);
            const Lsub = L - segs[0];
            const tSub = Math.max(0, Math.min(1, (t * L - segs[0]) / Lsub));
            if (tSub <= 0.001) return null;
            const d = sub.map((q, k) => `${k ? "L" : "M"} ${q[0]} ${q[1]}`).join(" ");
            return (
              <path key={i} d={d} fill="none" stroke={p.corPessoa} strokeWidth={2.2} opacity={0.28}
                    strokeDasharray={Lsub} strokeDashoffset={Lsub * (1 - tSub)} strokeLinecap="round" />
            );
          })}

          {PLANTA.filaX.map((fx, i) => {
            const nasce = interpolate(frame, [4 + i, 10 + i], [0, 1], { ...clamp, easing: SNAP });
            if (nasce <= 0.01) return null;
            const t = passo(i);
            const parada = t <= 0.001;
            const pos = parada ? { x: fx, y: PLANTA.filaY + PLANTA.filaDy[i] } : andar(percurso(i), t);
            const cor = parada ? KIN.ink : p.corPessoa;
            const r = 10 * interpolate(nasce, [0, 0.6, 1], [0.4, 1.2, 1], clamp);
            return (
              <g key={i}>
                {!parada && t < 0.995 &&
                  [1, 2, 3].map((k) => {
                    const q = andar(percurso(i), Math.max(0, t - k * 0.045));
                    return <circle key={k} cx={q.x} cy={q.y} r={r * (1 - k * 0.2)} fill={cor} opacity={0.16 * (1 - k * 0.25)} />;
                  })}
                {parada && (
                  <circle cx={pos.x} cy={pos.y} r={r + 7 + 3 * Math.sin(frame * 0.32 + i)} fill="none"
                          stroke={KIN.ink} strokeWidth={1.6} opacity={0.3} />
                )}
                <circle cx={pos.x} cy={pos.y} r={r} fill={cor} opacity={parada ? 0.72 : 1}
                        filter={parada ? undefined : "url(#pc-glow)"} />
              </g>
            );
          })}

          {tLaje > 0.002 && (
            <g>
              <rect x={PLANTA.muro.x} y={PLANTA.muro.y} width={PLANTA.muro.w} height={lajeH}
                    fill={p.corSistema} fillOpacity={0.11} />
              <g opacity={0.22} clipPath="url(#pc-laje)">
                {[0, 1, 2, 3, 4, 5].map((k) => (
                  <line key={k} x1={PLANTA.muro.x + 90 + k * 190} y1={PLANTA.muro.y}
                        x2={PLANTA.muro.x + 90 + k * 190} y2={PLANTA.muro.y + PLANTA.muro.h}
                        stroke={p.corSistema} strokeWidth={1.6} />
                ))}
              </g>
              {tLaje < 0.999 && (
                <>
                  <rect x={PLANTA.muro.x} y={PLANTA.muro.y + lajeH - 44} width={PLANTA.muro.w} height={44}
                        fill={p.corSistema} fillOpacity={0.14} />
                  <Traco x1={PLANTA.muro.x} y1={PLANTA.muro.y + lajeH} x2={PLANTA.muro.x + PLANTA.muro.w}
                         y2={PLANTA.muro.y + lajeH} w={4} cor={p.corSistema} opacity={0.95} halo />
                </>
              )}
              {tTrava > 0.01 && (
                <rect x={PLANTA.muro.x} y={PLANTA.muro.y} width={PLANTA.muro.w} height={PLANTA.muro.h} rx={10}
                      fill="none" stroke={p.corSistema}
                      strokeWidth={interpolate(tTrava, [0, 0.5, 1], [10, 4.5, 3], clamp)}
                      opacity={interpolate(tTrava, [0, 0.4, 1], [0.2, 0.95, 0.6], clamp)} />
              )}
            </g>
          )}
        </g>
      </svg>

      <div style={{ position: "absolute", left: cx, top: cy, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                  colors={[p.corSistema, p.corPlanta]} count={16} spread={190} />
      </div>
      <Flash opacity={flash * 0.9} color={p.corSistema} at="53% 50%" />
    </AbsoluteFill>
  );
};

export const plantaDaClinicaDefaults: Props = {
  durF: 46,
  impactFrame: 29,
  lajeFrame: 13,
  passoGap: 3,
  passoDur: 8,
  corPlanta: KIN.cyan,
  corSistema: KIN.gold,
  corPessoa: KIN.green,
  rotulos: [],
};

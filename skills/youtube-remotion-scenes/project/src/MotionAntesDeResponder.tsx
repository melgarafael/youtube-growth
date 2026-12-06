import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Glifo } from "./glifosV2";

export const antesDeResponderSchema = z.object({

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),
  durF: z.number(),

  impactFrame: z.number(),

  trilhoY: z.number(),
  trilhoX1: z.number(),
  trilhoX2: z.number(),

  xEntrada: z.number(),
  xFreio: z.number(),

  xSaida: z.number(),

  fFreio: z.number(),

  fFreada: z.number(),

  fLuzVolta: z.number(),

  fLuzChega: z.number(),

  fDestrava: z.number(),

  fDesvio: z.array(z.number()),

  fEngole: z.array(z.number()),

  desvioX: z.array(z.number()),
  desvioY: z.array(z.number()),

  pecaGlifos: z.array(z.string()),

  corFrio: z.string(),
  corQuente: z.string(),

  corLuz: z.string(),

  opTrilho: z.number(),
  opAdiante: z.number(),

  tracoTrilho: z.number(),
  tracoPacote: z.number(),
  pacoteW: z.number(),
  pacoteH: z.number(),

  crescimento: z.number(),
  tamPeca: z.number(),
  pesoPeca: z.number(),

  shake: z.number(),
  transparent: z.boolean(),
});

export type AntesDeResponderProps = z.infer<typeof antesDeResponderSchema>;

export const antesDeResponderDefaults: AntesDeResponderProps = {
  zonaX: 40,
  zonaY: 6,
  zonaW: 1660,
  zonaH: 102,
  durF: 102,
  impactFrame: 27,

  trilhoY: 57,
  trilhoX1: 58,
  trilhoX2: 1682,
  xEntrada: 420,
  xFreio: 870,
  xSaida: 1620,

  fFreio: 12,
  fFreada: 4,
  fLuzVolta: 30,
  fLuzChega: 44,
  fDestrava: 97,

  fDesvio: [12, 61, 72, 87],
  fEngole: [-1, 72, 84, 96],
  desvioX: [1000, 700, 1115, 585],
  desvioY: [88, 30, 83, 30],
  pecaGlifos: ["engrenagem", "gradedias", "cilindrobanco"],

  corFrio: KIN.cyan,
  corQuente: KIN.gold,
  corLuz: KIN.green,
  opTrilho: 0.55,
  opAdiante: 0.16,

  tracoTrilho: 3,
  tracoPacote: 3,
  pacoteW: 52,
  pacoteH: 26,
  crescimento: 0.11,
  tamPeca: 34,
  pesoPeca: 2.2,
  shake: 2,
  transparent: true,
};

type P = [number, number];
const qbez = (p0: P, p1: P, p2: P, t: number): P => {
  const u = 1 - t;
  return [
    u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
    u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
  ];
};
const qlen = (p0: P, p1: P, p2: P) => {
  let L = 0;
  let prev = p0;
  for (let i = 1; i <= 24; i++) {
    const p = qbez(p0, p1, p2, i / 24);
    L += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    prev = p;
  }
  return L;
};

const canal = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);

const mistura = (a: string, b: string, t: number) => {
  const k = Math.max(0, Math.min(1, t));
  const c = [0, 1, 2].map((i) => Math.round(canal(a, i) + (canal(b, i) - canal(a, i)) * k));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};

export const MotionAntesDeResponder: React.FC<AntesDeResponderProps> = ({
  zonaX,
  zonaY,
  zonaW,
  zonaH,
  durF,
  impactFrame,
  trilhoY,
  trilhoX1,
  trilhoX2,
  xEntrada,
  xFreio,
  xSaida,
  fFreio,
  fFreada,
  fLuzVolta,
  fLuzChega,
  fDestrava,
  fDesvio,
  fEngole,
  desvioX,
  desvioY,
  pecaGlifos,
  corFrio,
  corQuente,
  corLuz,
  opTrilho,
  opAdiante,
  tracoTrilho,
  tracoPacote,
  pacoteW,
  pacoteH,
  crescimento,
  tamPeca,
  pesoPeca,
  shake,
  transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake, pulse: 0.2, flashDur: 9 });

  const viva =
    interpolate(frame, [0, 4], [0.35, 1], clamp) *
    interpolate(frame, [fDestrava + 2, fDestrava + 4], [1, 0], clamp);

  const vCruzeiro = (xFreio - xEntrada) / (fFreio - fFreada / 2);
  const xMeio = xFreio - (vCruzeiro * fFreada) / 2;
  const posX = (f: number) => {
    if (f <= fFreio - fFreada) return xEntrada + vCruzeiro * f;
    if (f <= fFreio) {
      return interpolate(f, [fFreio - fFreada, fFreio], [xMeio, xFreio], {
        ...clamp,
        easing: Easing.out(Easing.quad),
      });
    }
    if (f < fDestrava) return xFreio;
    return interpolate(f, [fDestrava, fDestrava + 5], [xFreio, xSaida], {
      ...clamp,
      easing: Easing.in(Easing.quad),
    });
  };
  const px = posX(frame);
  const vel = Math.abs(px - posX(frame - 1));
  const blur = Math.min(6.5, vel * 0.055);
  const ghosts = vel > 4 ? [1, 2, 3] : [];

  const eng = fEngole.reduce((a, fc) => {
    if (fc < 0 || frame < fc) return a;
    return (
      a + spring({ frame: frame - fc, fps, config: { damping: 11, mass: 0.5, stiffness: 210 } })
    );
  }, 0);
  const corPacote = mistura(corFrio, corQuente, eng / 3);
  const squash =
    frame >= fFreio && frame < fFreio + 6
      ? interpolate(frame, [fFreio, fFreio + 5], [1.22, 1], { ...clamp, easing: SNAP })
      : 1;
  const respiro = 1 + 0.04 * Math.sin(frame / 5.5);
  const escala = (1 + crescimento * eng) * (1 + imp.pulse * 0.35);
  const pw = pacoteW * escala * squash;
  const ph = pacoteH * escala;

  const desvios = fDesvio.map((fIni, i) => {
    const p0: P = [xFreio, trilhoY];
    const p2: P = [desvioX[i], desvioY[i]];
    const p1: P = [(xFreio + desvioX[i]) / 2, trilhoY];
    const L = qlen(p0, p1, p2);
    const desenha = interpolate(frame, [fIni, fIni + 5], [0, 1], clamp);
    const fc = fEngole[i];
    let vis: number;

    const luzT = interpolate(frame, [fLuzVolta, fLuzChega], [1, 0], { ...clamp, easing: SUCK });
    if (i === 0) {
      vis = frame < fLuzVolta ? desenha : luzT;
    } else {
      vis = frame < fc ? desenha : interpolate(frame, [fc, fc + 4], [1, 0], clamp);
    }
    return {
      d: `M ${p0[0]} ${p0[1]} Q ${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}`,
      L,
      vis,
      fIni,
      fc,
      luzT,
      p0,
      p1,
      p2,
    };
  });

  const lampNasce = interpolate(frame, [fDesvio[0] + 6, fDesvio[0] + 11], [0, 1], clamp);
  const acesa = interpolate(frame, [impactFrame - 4, impactFrame], [0, 1], clamp);
  const lampOp = lampNasce * interpolate(frame, [fLuzVolta, fLuzVolta + 5], [1, 0], clamp);
  const led = interpolate(frame, [fLuzChega - 3, fLuzChega], [0, 1], clamp);

  const pecas = [1, 2, 3].map((i) => {
    const dv = desvios[i];
    const nasce = interpolate(frame, [dv.fIni + 3, dv.fIni + 6], [0, 1], { ...clamp, easing: OUT });
    const sugaIni = Math.max(dv.fIni + 6, dv.fc - 5);
    const t = interpolate(frame, [sugaIni, dv.fc], [1, 0], { ...clamp, easing: SUCK });
    const [x, y] = qbez(dv.p0, dv.p1, dv.p2, t);
    return {
      x,
      y,

      s: (0.55 + 0.45 * nasce) * interpolate(t, [0, 0.3, 1], [0.12, 0.9, 1], clamp),
      op: nasce * interpolate(t, [0, 0.14], [0, 1], clamp),

      blur: frame > sugaIni ? Math.min(4.5, (1 - t) * 5.5) : 0,
      glifo: pecaGlifos[i - 1] ?? "",
    };
  });

  const aneis = fEngole
    .filter((fc) => fc >= 0)
    .map((fc) => {
      const k = interpolate(frame, [fc, fc + 9], [0, 1], clamp);
      return {
        rx: pacoteW * (0.5 + k * 1.3),
        ry: pacoteH * (0.5 + k * 0.85),
        op: frame >= fc ? (1 - k) * 0.5 : 0,
      };
    });

  if (frame < 0 || frame >= durF) return <AbsoluteFill />;

  const esfria = interpolate(
    frame,
    [fFreio, fFreio + 8, fDestrava, fDestrava + 3],
    [1, 0.32, 0.32, 1],
    clamp,
  );

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? undefined : KIN.bg }}>
      <div
        style={{
          position: "absolute",
          left: zonaX,
          top: zonaY,
          width: zonaW,
          height: zonaH,
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        {imp.flash > 0.01 ? (
          <div
            style={{
              position: "absolute",
              left: desvioX[0] - zonaX - 150,
              top: desvioY[0] - zonaY - 17,
              width: 300,
              height: 34,
              background: `radial-gradient(50% 50% at 50% 50%, ${corLuz}, transparent 64%)`,
              opacity: imp.flash,
              mixBlendMode: "screen",
            }}
          />
        ) : null}

        {frame >= impactFrame && frame < impactFrame + 24 ? (
          <div
            style={{
              position: "absolute",
              left: desvioX[0] - zonaX - 60,
              top: desvioY[0] - zonaY - 60,
              width: 120,
              height: 120,
              transform: "scaleY(0.18)",
            }}
          >
            <Ricochet
              frame={frame}
              fps={fps}
              impactFrame={impactFrame}
              colors={[corLuz, corFrio]}
              count={11}
              spread={20}
            />
          </div>
        ) : null}

        <svg
          width={zonaW}
          height={zonaH}
          viewBox={`${zonaX} ${zonaY} ${zonaW} ${zonaH}`}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            transform: `translate(${imp.shakeX}px, ${imp.shakeY}px)`,
          }}
        >
          <defs>
            <GlowDefs id="b309glow" std={2.6} />
            <GlowDefs id="b309glowForte" std={4.4} />
          </defs>

          <g fill="none" strokeLinecap="round">
            {[
              { x1: trilhoX1, x2: px, op: viva * opTrilho },
              {
                x1: px,
                x2: trilhoX2,
                op: viva * (opAdiante + (opTrilho - opAdiante) * esfria),
              },
            ].map((t, i) => (
              <g key={i}>
                <line
                  x1={t.x1}
                  y1={trilhoY}
                  x2={t.x2}
                  y2={trilhoY}
                  stroke={corFrio}
                  strokeWidth={tracoTrilho * 3.4}
                  opacity={t.op * 0.2}
                />
                <line
                  x1={t.x1}
                  y1={trilhoY}
                  x2={t.x2}
                  y2={trilhoY}
                  stroke={corFrio}
                  strokeWidth={tracoTrilho}
                  opacity={t.op}
                />
              </g>
            ))}
          </g>

          <g fill="none" strokeLinecap="round" filter="url(#b309glow)">
            {desvios.map((dv, i) =>
              dv.vis <= 0.01 ? null : (
                <path
                  key={i}
                  d={dv.d}
                  stroke={i === 0 ? corLuz : corPacote}
                  strokeWidth={tracoTrilho - 0.6}
                  strokeDasharray={`${dv.L * dv.vis} ${dv.L}`}
                  opacity={viva * 0.85}
                />
              ),
            )}
          </g>

          {lampOp > 0.01 ? (
            <g
              transform={`translate(${desvioX[0]} ${desvioY[0]}) scale(${
                lampNasce * (1 + imp.pulse)
              }) translate(${-desvioX[0]} ${-desvioY[0]})`}
              opacity={viva * lampOp}
            >
              <circle
                cx={desvioX[0]}
                cy={desvioY[0]}
                r={7}
                fill="none"
                stroke={acesa > 0.5 ? corLuz : corFrio}
                strokeOpacity={0.34 + 0.66 * acesa}
                strokeWidth={2.6}
                filter="url(#b309glowForte)"
              />
              {acesa > 0.02 ? (
                <circle
                  cx={desvioX[0]}
                  cy={desvioY[0]}
                  r={3.6}
                  fill={corLuz}
                  opacity={acesa}
                  filter="url(#b309glowForte)"
                />
              ) : null}
            </g>
          ) : null}

          {(() => {
            const k = interpolate(frame, [impactFrame, impactFrame + 10], [0, 1], clamp);
            if (frame < impactFrame || k >= 1) return null;
            return (
              <ellipse
                cx={desvioX[0]}
                cy={desvioY[0]}
                rx={10 + k * 85}
                ry={8 + k * 10}
                fill="none"
                stroke={corLuz}
                strokeWidth={2.2}
                opacity={viva * (1 - k) * 0.85}
              />
            );
          })()}

          {frame >= fLuzVolta && frame <= fLuzChega
            ? (() => {
                const dv = desvios[0];
                const [lx, ly] = qbez(dv.p0, dv.p1, dv.p2, dv.luzT);
                return (
                  <circle
                    cx={lx}
                    cy={ly}
                    r={4.4}
                    fill={corLuz}
                    opacity={viva}
                    filter="url(#b309glowForte)"
                  />
                );
              })()
            : null}

          {pecas.map((p, i) =>
            p.op <= 0.02 ? null : (
              <g
                key={i}
                opacity={viva * p.op}
                style={p.blur > 0.3 ? { filter: `blur(${p.blur}px)` } : undefined}
              >
                <g transform={`translate(${p.x} ${p.y}) scale(${p.s}) translate(${-p.x} ${-p.y})`}>
                  <Glifo
                    nome={p.glifo}
                    cor={corQuente}
                    tam={tamPeca}
                    x={p.x}
                    y={p.y}
                    peso={pesoPeca}
                    filtro="url(#b309glow)"
                  />
                </g>
              </g>
            ),
          )}

          <g opacity={viva}>
            {ghosts.map((g) => (
              <rect
                key={g}
                x={px - Math.min(vel * 0.28, 70) * g - pw / 2}
                y={trilhoY - ph / 2}
                width={pw}
                height={ph}
                rx={ph * 0.34}
                fill="none"
                stroke={corPacote}
                strokeWidth={tracoPacote}
                opacity={0.34 / g}
                style={{ filter: `blur(${1.6 + g}px)` }}
              />
            ))}

            {aneis.map((a, i) =>
              a.op <= 0.01 ? null : (
                <ellipse
                  key={i}
                  cx={px}
                  cy={trilhoY}
                  rx={a.rx}
                  ry={a.ry}
                  fill="none"
                  stroke={corPacote}
                  strokeWidth={1.8}
                  opacity={a.op}
                />
              ),
            )}

            <g style={blur > 0.3 ? { filter: `blur(${blur}px)` } : undefined}>
              <rect
                x={px - pw / 2}
                y={trilhoY - ph / 2}
                width={pw}
                height={ph}
                rx={ph * 0.34}
                fill={corPacote}
                fillOpacity={0.1}
                stroke={corPacote}
                strokeWidth={tracoPacote}
                filter="url(#b309glow)"
                opacity={0.94 * respiro}
              />
              {[0, 1, 2, 3].map((k) =>
                k > eng + 0.001 ? null : (
                  <line
                    key={k}
                    x1={px - pw * 0.3}
                    x2={px + pw * 0.3 - (k % 2) * pw * 0.22}
                    y1={trilhoY - ph * 0.24 + k * ph * 0.16}
                    y2={trilhoY - ph * 0.24 + k * ph * 0.16}
                    stroke={corPacote}
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    opacity={Math.max(0, Math.min(1, k === 0 ? 1 : eng - (k - 1)))}
                  />
                ),
              )}
              {led > 0.01 ? (
                <circle
                  cx={px - pw / 2}
                  cy={trilhoY}
                  r={3.6}
                  fill={corLuz}
                  opacity={led}
                  filter="url(#b309glowForte)"
                />
              ) : null}
              <path
                d={`M ${px + pw / 2 + 5} ${trilhoY - 5} L ${px + pw / 2 + 10} ${trilhoY} L ${
                  px + pw / 2 + 5
                } ${trilhoY + 5}`}
                fill="none"
                stroke={corPacote}
                strokeWidth={2.4}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.55 + 0.45 * esfria}
              />
            </g>
          </g>
        </svg>
      </div>
    </AbsoluteFill>
  );
};

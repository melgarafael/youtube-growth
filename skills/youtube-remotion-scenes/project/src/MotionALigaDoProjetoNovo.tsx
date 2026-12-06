import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import {
  baiasEm,
  Chassi,
  CS,
  EstadoBaia,
  POSE_CENTRO,
  respiro,
  swDaPose,
  transf,
} from "./chassiSoVendas";

const CEN = { x: CS.w / 2, y: CS.h / 2 } as const;

const rnd = (() => {
  let s = 20260909;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
})();

const FITA = (() => {
  const pts: { x: number; y: number }[] = [];
  for (let y = 26; y <= 300; y += 3) pts.push({ x: CS.bus.x + 26 * Math.sin(y * 0.075), y });
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y}`).join("");
  const pts2 = pts.map((p) => ({ x: CS.bus.x + 26 * Math.sin(p.y * 0.075 + Math.PI), y: p.y }));
  const d2 = pts2.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y}`).join("");
  return { d, d2 };
})();

const PULSOS = [60, 112, 178, 252];

const CACOS = Array.from({ length: 7 }, (_, i) => {
  const ang = -62 + rnd() * 124;
  const len = 20 + rnd() * 12;
  const x = 28 + rnd() * 134;
  const y = 196 + rnd() * 96;
  const a = (ang * Math.PI) / 180;
  return { x1: x, y1: y, x2: x + Math.cos(a) * len, y2: y + Math.sin(a) * len };
});

const nuvem = (n: number, x0: number, x1: number, y0: number, y1: number) =>
  Array.from({ length: n }, () => ({
    x: x0 + rnd() * (x1 - x0),
    y: y0 + rnd() * (y1 - y0),
    r: 0.85 + rnd() * 0.7,
  }));

const PO_OURO = nuvem(34, 20, 86, 38, 152);
const PO_VERMELHO = nuvem(20, 104, 170, 182, 292);

const ATRASO = [6, 4.5, 3, 1.5, 0] as const;

export const aLigaDoProjetoNovoSchema = z.object({
  durF: z.number().default(78),

  impactFrame: z.number().default(57),

  succaoF: z.number().default(12),

  succaoDurF: z.number().default(12),

  acendeF: z.number().default(48),

  nBaias: z.number().default(6),

  telaPxAntes: z.number().default(2.6),
  telaPxDepois: z.number().default(3.6),

  opIni: z.number().default(0.75),

  fadeInF: z.number().default(6),

  compacta: z.number().default(0.06),

  brilhoFundo: z.number().default(0.13),

  transparent: z.boolean().default(false),
});
type Props = z.infer<typeof aLigaDoProjetoNovoSchema>;

export const aLigaDoProjetoNovoDefaults: Props = {
  durF: 78,
  impactFrame: 57,
  succaoF: 12,
  succaoDurF: 12,
  acendeF: 48,
  nBaias: 6,
  telaPxAntes: 2.6,
  telaPxDepois: 3.6,
  opIni: 0.75,
  fadeInF: 6,
  compacta: 0.06,
  brilhoFundo: 0.13,
  transparent: false,
};

const ate = (f: number, a: number, b: number, easing?: (n: number) => number) =>
  interpolate(f, [a, b], [0, 1], easing ? { ...clamp, easing } : clamp);

export const MotionALigaDoProjetoNovo: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: 3,
    pulse: 0.16,
    flashDur: 9,
  });

  const flash = interpolate(frame - p.impactFrame, [-2, 0, 8], [0, 0.6, 0], clamp);

  const entrada = interpolate(frame, [0, p.fadeInF], [p.opIni, 1], clamp);

  const tCapa = (i: number) =>
    ate(frame, p.succaoF + ATRASO[i]!, p.succaoF + ATRASO[i]! + p.succaoDurF, SUCK);

  const fechaF = p.succaoF + p.succaoDurF + 1.5;
  const nB = Math.max(1, Math.round(p.nBaias));
  const ultima = nB - 1;

  const acende = Array.from({ length: nB }, (_, i) => {
    if (i === ultima) return ate(frame, p.acendeF, p.acendeF + 5.4, SNAP);

    return interpolate(frame, [fechaF + i * 1.5, fechaF + i * 1.5 + 6], [0.55, 1], {
      ...clamp,
      easing: SNAP,
    });
  });
  const estados: EstadoBaia[] = Array.from({ length: nB }, (_, i) =>
    i === ultima && frame < p.acendeF ? "vazia" : "acesa",
  );

  const compact =
    1 -
    p.compacta *
      (ate(frame, fechaF, fechaF + 9) - ate(frame, fechaF + 9, fechaF + 15, SNAP) * 1.0);

  const busOn = ate(frame, p.acendeF, p.acendeF + 5.4);
  const pulsosBus =
    frame > p.acendeF + 2
      ? [0, 1].map((k) => (((frame - p.acendeF - 2) / 22 + k * 0.5) % 1))
      : [];

  const telaPx = interpolate(
    frame,
    [p.acendeF, p.impactFrame],
    [p.telaPxAntes, p.telaPxDepois],
    clamp,
  );

  const tAnel = ate(frame, p.impactFrame, p.impactFrame + 14);
  const anelR = 40 + tAnel * 560;
  const anelOp = frame < p.impactFrame ? 0 : interpolate(tAnel, [0, 0.25, 1], [0.9, 0.55, 0], clamp);

  const tsCapas = [0, 1, 2, 3, 4].map((i) =>
    ate(frame, p.succaoF + ATRASO[i]!, p.succaoF + ATRASO[i]! + p.succaoDurF, SUCK),
  );
  const liga = tsCapas.reduce((a, b) => a + b, 0) / 5;
  const nucleoR = (3 + 13 * liga) * (1 - 0.42 * ate(frame, p.acendeF, p.acendeF + 8, SUCK));

  const ondas = [0, 1, 2, 3, 4].map((i) => {
    const fim = p.succaoF + ATRASO[i]! + p.succaoDurF;
    const t = ate(frame, fim, fim + 7);
    return { r: 4 + t * 26, op: frame < fim ? 0 : interpolate(t, [0, 1], [0.75, 0], clamp) };
  });

  const swM = swDaPose(POSE_CENTRO, 3.0);
  const gl = "url(#ligaGlow)";

  const resp = respiro(frame, fps, 0.02, true) * (1 + pulse);
  const respT = `translate(${CEN.x} ${CEN.y}) scale(${resp}) translate(${-CEN.x} ${-CEN.y})`;
  const baias = baiasEm(nB);

  const capa = (i: number, t: number, op: number, filho: React.ReactNode) => {

    const esc = 0.12 + 0.88 * Math.pow(1 - t, 1.8);
    const rot = -150 * Math.pow(t, 1.4);
    const fade = interpolate(t, [0, 0.72, 1], [1, 1, 0], clamp) * op;
    if (fade <= 0.01) return null;
    return (
      <g
        key={`c${i}-${op.toFixed(2)}`}
        transform={`translate(${CEN.x} ${CEN.y}) rotate(${rot}) scale(${esc}) translate(${-CEN.x} ${-CEN.y})`}
        opacity={fade}
      >
        {filho}
      </g>
    );
  };

  const comBlur = (i: number, filho: React.ReactNode) => {
    const t = tCapa(i);
    const peso = interpolate(t, [0.12, 0.55, 1], [0, 1, 0.85], clamp);
    return (
      <g key={`m${i}`}>
        {peso > 0.02
          ? [0.12, 0.06].map((d, k) =>
              capa(i, Math.max(0, t - d), peso * (k ? 0.3 : 0.16), filho),
            )
          : null}
        {capa(i, t, 1, filho)}
      </g>
    );
  };

  const fundo = p.transparent
    ? "transparent"
    : `radial-gradient(62% 74% at 50% 50%, rgba(255,194,75,${p.brilhoFundo}), rgba(77,208,225,${(
        p.brilhoFundo * 0.42
      ).toFixed(3)}) 46%, ${KIN.bg} 82%), ${KIN.bg}`;

  return (
    <AbsoluteFill style={{ background: fundo }}>
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <GlowDefs id="ligaGlow" std={4.2} />
          </defs>
          <g
            transform={`translate(960 540) scale(${compact}) translate(-960 -540)`}
            opacity={entrada}
          >
            <Chassi
              pose={POSE_CENTRO}
              estados={estados}
              acende={acende}
              nasce={1}
              paredes={1}
              trilhoOn={1}
              busOn={busOn}
              pulsos={pulsosBus}
              pulse={pulse}
              respiroOn
              telaPx={telaPx}
              glowId="ligaGlow"
            />

            <g transform={transf(POSE_CENTRO)}>
             <g transform={respT}>
              {baias.map((b, i) => {
                const a = Math.max(0, Math.min(1, acende[i]!));
                return a <= 0.02 ? null : (
                  <rect
                    key={`w${i}`}
                    x={b.x + b.w - b.w * a}
                    y={b.y + 1}
                    width={b.w * a}
                    height={b.h - 2}
                    fill={KIN.gold}
                    opacity={0.11 * a}
                  />
                );
              })}
              {comBlur(
                0,
                <g>
                  <path d={FITA.d2} fill="none" stroke={KIN.gold} strokeWidth={swM * 1.1} opacity={0.4} />
                  <path d={FITA.d} fill="none" stroke={KIN.gold} strokeWidth={swM * 1.5} filter={gl} />
                </g>,
              )}
              {comBlur(
                1,
                <g>
                  {PULSOS.map((y, k) => (
                    <circle key={k} cx={CS.bus.x} cy={y} r={4.2 - k * 0.35} fill={KIN.cyan} opacity={0.62} filter={gl} />
                  ))}
                </g>,
              )}
              {comBlur(
                2,
                <g>
                  {CACOS.map((c, k) => (
                    <line
                      key={k}
                      x1={c.x1}
                      y1={c.y1}
                      x2={c.x2}
                      y2={c.y2}
                      stroke={KIN.gold}
                      strokeWidth={swM * 1.25}
                      strokeLinecap="round"
                      opacity={0.9}
                    />
                  ))}
                </g>,
              )}
              {comBlur(
                3,
                <g>
                  {PO_OURO.map((g, k) => (
                    <circle key={k} cx={g.x} cy={g.y} r={g.r} fill={KIN.gold} opacity={0.8} />
                  ))}
                </g>,
              )}
              {comBlur(
                4,
                <g>
                  {PO_VERMELHO.map((g, k) => (
                    <circle key={k} cx={g.x} cy={g.y} r={g.r} fill={KIN.red} opacity={0.8} />
                  ))}
                </g>,
              )}

              {nucleoR > 0.4 ? (
                <g>
                  {ondas.map((o, k) =>
                    o.op <= 0.01 ? null : (
                      <circle
                        key={`o${k}`}
                        cx={CS.bus.x}
                        cy={CEN.y}
                        r={o.r}
                        fill="none"
                        stroke={k % 2 ? KIN.cyan : KIN.gold}
                        strokeWidth={swM * 1.1}
                        opacity={o.op}
                      />
                    ),
                  )}
                  <circle cx={CS.bus.x} cy={CEN.y} r={nucleoR * 2.1} fill={KIN.gold} opacity={0.07 * liga} />
                  <circle cx={CS.bus.x} cy={CEN.y} r={nucleoR} fill={KIN.gold} opacity={0.95} filter={gl} />
                  <circle
                    cx={CS.bus.x}
                    cy={CEN.y}
                    r={nucleoR * 1.34}
                    fill="none"
                    stroke={KIN.cyan}
                    strokeWidth={swM * 1.15}
                    opacity={0.8 * liga}
                  />
                </g>
              ) : null}
             </g>
            </g>
          </g>

          {anelOp > 0.01 ? (
            <circle
              cx={960}
              cy={540}
              r={anelR}
              fill="none"
              stroke={KIN.gold}
              strokeWidth={interpolate(tAnel, [0, 1], [7, 1.5], clamp)}
              opacity={anelOp}
              filter={gl}
            />
          ) : null}
        </svg>
      </AbsoluteFill>

      <AbsoluteFill>
        <Ricochet
          frame={frame}
          fps={fps}
          impactFrame={p.impactFrame}
          colors={[KIN.gold, KIN.cyan]}
          count={9}
          spread={180}
        />
      </AbsoluteFill>

      <Flash opacity={flash} color="#FFE9BF" at="50% 50%" />
    </AbsoluteFill>
  );
};

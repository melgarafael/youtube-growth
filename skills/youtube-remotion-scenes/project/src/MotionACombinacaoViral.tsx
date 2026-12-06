import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, fit, KIN, OUT, PISO, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";

export const aCombinacaoViralSchema = z.object({
  durF: z.number().int().default(216),
  impactFrame: z.number().int().default(139),
  transparent: z.boolean().default(false),
  fadeOutF: z.number().int().default(8),

  formaY: z.number().default(720),
  formaX0: z.number().default(400),
  formaX1: z.number().default(1520),
  formaFundoY: z.number().default(930),
  formaFundoIn: z.number().default(240),

  slotY: z.number().default(660),
  slotPasso: z.number().default(300),
  raio: z.number().default(78),
  quedaF: z.number().int().default(16),
  alturaQueda: z.number().default(200),

  ligaCx: z.number().default(960),
  ligaCy: z.number().default(470),
  ligaR: z.number().default(190),
  fusaoCy: z.number().default(810),

  rotulo1: z.string().default("open source"),
  rotulo2: z.string().default("automação"),
  rotulo3: z.string().default("WhatsApp"),
  rotulo4: z.string().default("CRM"),

  cor1: z.string().default(KIN.cyan),
  cor2: z.string().default(KIN.gold),
  cor3: z.string().default(KIN.green),
  cor4: z.string().default(KIN.red),
  corLiga: z.string().default(KIN.gold),
});
export type ACombinacaoViralProps = z.infer<typeof aCombinacaoViralSchema>;
export const aCombinacaoViralDefaults: ACombinacaoViralProps = aCombinacaoViralSchema.parse({});

const TAU = Math.PI * 2;

const hexPath = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 3;
    return `${i ? "L" : "M"}${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ") + " Z";

const blobPath = (cx: number, cy: number, r: number, t: number, sq: number) =>
  Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * TAU;
    const rr = r * (1 + 0.1 * Math.sin(a * 3 + t) + 0.07 * Math.sin(a * 5 - t * 1.4));
    return `${i ? "L" : "M"}${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * sq * Math.sin(a)).toFixed(1)}`;
  }).join(" ") + " Z";

export const MotionACombinacaoViral: React.FC<ACombinacaoViralProps> = ({
  durF, impactFrame, transparent, fadeOutF,
  formaY, formaX0, formaX1, formaFundoY, formaFundoIn,
  slotY, slotPasso, raio, quedaF, alturaQueda,
  ligaCx, ligaCy, ligaR, fusaoCy,
  rotulo1, rotulo2, rotulo3, rotulo4,
  cor1, cor2, cor3, cor4, corLiga,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const ip = (f: number, a: number[], b: number[], e?: (n: number) => number) =>
    interpolate(f, a, b, e ? { ...clamp, easing: e } : clamp);

  const impF = Math.max(20, impactFrame);

  const beats = [0.035, 0.458, 0.604, 0.79].map((k) => Math.round(impF * k));
  const sugaF = impF - Math.round(impF * 0.21);
  const subidaF = Math.round(impF * 0.13);
  const anelA = impF + Math.round(impF * 0.14);
  const anelB = impF + Math.round(impF * 0.33);

  const fade = transparent
    ? Math.pow(ip(frame, [durF - fadeOutF, durF - 2], [1, 0]), 2.2) * ip(frame, [0, 5], [0, 1])
    : 1;
  const imp = useImpact(frame, fps, impF, { shake: 4.2, pulse: 0.18 });
  const passou = frame >= impF;

  const cores = [cor1, cor2, cor3, cor4];
  const rotulos = [rotulo1, rotulo2, rotulo3, rotulo4];
  const slotX = [0, 1, 2, 3].map((i) => ligaCx + (i - 1.5) * slotPasso);

  const rotPx = Math.max(
    PISO,
    Math.min(...rotulos.map((r) => fit(r.length, slotPasso - 12, PISO, 44, 0.58))),
  );

  const materia = [0, 1, 2, 3].map((i) => {
    const b = beats[i]!;
    const q = ip(frame, [b - quedaF, b], [0, 1], SUCK);
    const pousou = ip(frame, [b, b + 7], [0, 1], SNAP);
    const s = ip(frame, [sugaF + i * 2, impF], [0, 1], SUCK);
    const y0 = -alturaQueda;
    const yq = y0 + (slotY - y0) * q;
    return {
      x: slotX[i]! + (ligaCx - slotX[i]!) * s,
      y: yq + (fusaoCy - yq) * s,
      esc: (1 - 0.78 * s) * (0.55 + 0.45 * q),
      squash: 1 - 0.22 * (1 - pousou) * q,
      vivo: q > 0.002 && s < 0.995,
      op: fade * ip(s, [0.9, 1], [1, 0]) * ip(q, [0, 0.1], [0, 1]),

      blur: Math.max(0, (1 - q) * q * 26) + s * (1 - s) * 30,
      rot: (frame / fps) * 0.9,
      lab: ip(frame, [b, b + 7], [0, 1], SNAP) * ip(s, [0, 0.35], [1, 0]),
    };
  });

  const nasce = ip(frame, [impF, impF + subidaF], [0, 1], SNAP);
  const ligaY = fusaoCy + (ligaCy - fusaoCy) * nasce;
  const batida = 1 + 0.045 * Math.sin(((frame - impF) / fps) * TAU * 1.15) + imp.pulse;
  const ligaEsc = (0.55 + 0.45 * nasce) * batida;
  const burst = ip(frame, [impF - 1, impF, impF + 10], [0, 1, 0], OUT);
  const acende = ip(frame, [impF, impF + Math.round(subidaF * 1.4)], [0, 1], OUT);
  const forjaGlow = 4 + acende * 9 + imp.pulse * 22;

  const formaQuente = passou ? ip(frame, [impF, impF + 26], [1, 0.18]) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      {transparent ? null : <Vignette color={corLiga} />}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="cbv-glow" filterUnits="userSpaceOnUse" x={-320} y={-320} width={640} height={640}>
            <feGaussianBlur stdDeviation={4.5} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="cbv-forja" filterUnits="userSpaceOnUse" x={0} y={-200} width={1920} height={1480}>
            <feGaussianBlur stdDeviation={forjaGlow} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="cbv-flash">
            <stop offset="0%" stopColor={corLiga} stopOpacity={0.95} />
            <stop offset="100%" stopColor={corLiga} stopOpacity={0} />
          </radialGradient>
          <linearGradient id="cbv-liga" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={corLiga} stopOpacity={0.42} />
            <stop offset="100%" stopColor={corLiga} stopOpacity={0.12} />
          </linearGradient>
        </defs>

        <g transform={`translate(${imp.shakeX} ${imp.shakeY})`} opacity={fade}>
          <g>
            <path
              d={`M${formaX0} ${formaY} L${formaX0 + formaFundoIn} ${formaFundoY} L${formaX1 - formaFundoIn} ${formaFundoY} L${formaX1} ${formaY}`}
              fill={corLiga}
              fillOpacity={0.04 + formaQuente * 0.16}
              stroke={KIN.grid}
              strokeWidth={3}
            />
            {[0.25, 0.5, 0.75].map((k) => (
              <line
                key={k}
                x1={formaX0 + (formaX1 - formaX0) * k}
                y1={formaY}
                x2={formaX0 + formaFundoIn + (formaX1 - formaX0 - formaFundoIn * 2) * k}
                y2={formaFundoY}
                stroke={KIN.grid}
                strokeWidth={1.6}
                opacity={0.6}
              />
            ))}
            <rect
              x={formaX0 - 16}
              y={formaY - 3}
              width={formaX1 - formaX0 + 32}
              height={6}
              rx={3}
              fill={KIN.ink}
              opacity={0.85}
            />
            <rect
              x={formaX0 - 16}
              y={formaY - 3}
              width={formaX1 - formaX0 + 32}
              height={6}
              rx={3}
              fill={corLiga}
              opacity={formaQuente}
            />
            <rect
              x={formaX0 + formaFundoIn}
              y={formaFundoY - 3}
              width={formaX1 - formaX0 - formaFundoIn * 2}
              height={6}
              rx={3}
              fill={KIN.grid}
            />
          </g>

          {materia.map((m, i) =>
            !m.vivo ? null : (
              <g
                key={i}
                opacity={m.op}
                style={m.blur > 0.3 ? { filter: `blur(${m.blur.toFixed(2)}px)` } : undefined}
              >
                <g
                  transform={`translate(${m.x} ${m.y}) scale(${m.esc} ${m.esc * m.squash})`}
                  filter="url(#cbv-glow)"
                >
                  {i === 0 ? (

                    <g transform={`rotate(${(m.rot * 18).toFixed(2)})`}>
                      {Array.from({ length: 7 }, (_, k) => {
                        const a = (k / 7) * TAU;
                        const a2 = ((k + 1) / 7) * TAU;
                        return (
                          <g key={k}>
                            <line x1={0} y1={0} x2={raio * Math.cos(a)} y2={raio * Math.sin(a)} stroke={cor1} strokeWidth={2.2} opacity={0.75} />
                            <line
                              x1={raio * Math.cos(a)}
                              y1={raio * Math.sin(a)}
                              x2={raio * Math.cos(a2)}
                              y2={raio * Math.sin(a2)}
                              stroke={cor1}
                              strokeWidth={2.6}
                            />
                            <circle cx={raio * Math.cos(a)} cy={raio * Math.sin(a)} r={6} fill={cor1} />
                          </g>
                        );
                      })}
                      <circle cx={0} cy={0} r={9} fill="none" stroke={cor1} strokeWidth={3} />
                    </g>
                  ) : i === 1 ? (

                    <g transform={`rotate(${(m.rot * 42).toFixed(2)})`}>
                      {Array.from({ length: 12 }, (_, k) => (
                        <rect
                          key={k}
                          x={-8}
                          y={-raio - 16}
                          width={16}
                          height={20}
                          rx={2}
                          fill={cor2}
                          opacity={0.9}
                          transform={`rotate(${(k * 30).toFixed(1)})`}
                        />
                      ))}
                      <circle cx={0} cy={0} r={raio - 4} fill="none" stroke={cor2} strokeWidth={7} />
                      <circle cx={0} cy={0} r={raio - 26} fill="none" stroke={cor2} strokeWidth={3} opacity={0.6} />
                      <circle cx={0} cy={0} r={13} fill={cor2} />
                      {[0, 1, 2].map((k) => (
                        <rect key={k} x={-3} y={-raio + 14} width={6} height={raio - 28} fill={cor2} opacity={0.75} transform={`rotate(${k * 120})`} />
                      ))}
                    </g>
                  ) : i === 2 ? (

                    <g>
                      <path
                        d={blobPath(0, 0, raio - 2, (frame / fps) * 3.1, 1)}
                        fill={cor3}
                        fillOpacity={0.22}
                        stroke={cor3}
                        strokeWidth={3.4}
                      />
                      <path d={`M${-raio * 0.52} ${raio * 0.62} L${-raio * 0.96} ${raio * 1.06} L${-raio * 0.3} ${raio * 0.92} Z`} fill={cor3} fillOpacity={0.5} stroke={cor3} strokeWidth={3} />
                      <circle cx={-raio * 0.3} cy={-raio * 0.3} r={7} fill={cor3} opacity={0.75} />
                    </g>
                  ) : (

                    <g>
                      {[0, 1, 2, 3, 4].map((k) => {
                        const w = raio * 2.1 - k * 14;
                        return (
                          <rect
                            key={k}
                            x={-w / 2}
                            y={-raio + 6 + k * 24}
                            width={w}
                            height={18}
                            rx={2}
                            fill={cor4}
                            fillOpacity={0.24}
                            stroke={cor4}
                            strokeWidth={2.8}
                          />
                        );
                      })}
                    </g>
                  )}
                </g>
                {m.lab > 0.01 ? (
                  <text
                    x={m.x}
                    y={m.y - raio - 46 - (1 - m.lab) * 14}
                    fill={cores[i]}
                    stroke={KIN.bg}
                    strokeWidth={8}
                    paintOrder="stroke"
                    strokeLinejoin="round"
                    fontFamily="Inter, sans-serif"
                    fontWeight={800}
                    fontSize={rotPx}
                    letterSpacing={0.5}
                    textAnchor="middle"
                    opacity={m.lab}
                  >
                    {rotulos[i]}
                  </text>
                ) : null}
              </g>
            ),
          )}

          {frame >= impF ? (
            <g opacity={fade} filter="url(#cbv-forja)">
              <g transform={`translate(${ligaCx} ${ligaY}) scale(${ligaEsc.toFixed(4)})`}>
                <path d={hexPath(0, 0, ligaR)} fill="url(#cbv-liga)" stroke={corLiga} strokeWidth={5} />
                <path d={hexPath(0, 0, ligaR * 0.62)} fill="none" stroke={corLiga} strokeWidth={2.4} opacity={0.55} />
                {cores.map((c, k) => {
                  const a = (frame / fps) * 1.5 + (k / 4) * TAU;
                  const rr = ligaR * (0.3 + 0.12 * k);
                  return (
                    <circle
                      key={k}
                      cx={rr * Math.cos(a)}
                      cy={rr * Math.sin(a) * 0.82}
                      r={7 - k * 0.6}
                      fill={c}
                      opacity={0.55 * acende}
                    />
                  );
                })}
                {[0, 1, 2, 3].map((k) => (
                  <path
                    key={k}
                    d={`M0 0 L${ligaR * 0.86 * Math.cos(-Math.PI / 2 + (k * Math.PI) / 2)} ${ligaR * 0.86 * Math.sin(-Math.PI / 2 + (k * Math.PI) / 2)}`}
                    stroke={cores[k]}
                    strokeWidth={2.2}
                    opacity={0.3 * acende}
                  />
                ))}
              </g>
            </g>
          ) : null}

          {[anelA, anelB].map((f0, k) => {
            const t = ip(frame, [f0, f0 + 34], [0, 1], OUT);
            if (t <= 0.002 || t >= 0.999) return null;
            return (
              <path
                key={k}
                d={hexPath(ligaCx, ligaY, ligaR * (1.06 + t * 1.5))}
                fill="none"
                stroke={corLiga}
                strokeWidth={3 * (1 - t) + 0.6}
                opacity={(1 - t) * 0.45 * fade}
              />
            );
          })}

          {burst > 0.004 ? (
            <circle cx={ligaCx} cy={fusaoCy} r={520} fill="url(#cbv-flash)" opacity={burst * 0.8 * fade} />
          ) : null}
          {imp.flash > 0.004 ? (
            <circle cx={ligaCx} cy={fusaoCy} r={430} fill="url(#cbv-flash)" opacity={imp.flash * fade} />
          ) : null}
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: ligaCx - 200 + imp.shakeX,
          top: fusaoCy - 200 + imp.shakeY,
          width: 400,
          height: 400,
          opacity: fade,
        }}
      >
        <Ricochet frame={frame} fps={fps} impactFrame={impF} colors={[corLiga, cor1]} count={18} spread={230} />
      </div>
    </AbsoluteFill>
  );
};

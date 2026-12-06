import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, SUCK, OUT, KIN, useImpact } from "./fx";
import { Glifo } from "./glifosV2";

export const tresInformacoesDaMetaSchema = z.object({
  durF: z.number().default(132),
  impactFrame: z.number().default(95),
  transparent: z.boolean().default(true),

  zonaX: z.number().default(520),
  zonaY: z.number().default(940),
  zonaW: z.number().default(960),
  zonaH: z.number().default(120),

  scrimOp: z.number().default(0.84),
  featherPx: z.number().default(20),
  scrimW: z.number().default(712),
  scrimH: z.number().default(92),

  barW: z.number().default(620),
  barH: z.number().default(84),
  drawOnF: z.number().default(8),

  fendaW: z.number().default(176),
  fendaH: z.number().default(74),
  blinkStartF: z.number().default(8),
  blinkDurF: z.number().default(2),

  entryX: z.number().default(622),
  entryXR: z.number().default(1385),
  fichaW: z.number().default(170),
  fichaH: z.number().default(70),
  ficha1F: z.number().default(12),
  seat1F: z.number().default(22),
  ficha2F: z.number().default(39),
  seat2F: z.number().default(51),
  ficha3F: z.number().default(76),
  seat3F: z.number().default(89),
  ricochetePx: z.number().default(6),

  falsoF: z.number().default(74),
  falsoDurF: z.number().default(10),
  falsoAng: z.number().default(3.4),
  travaAng: z.number().default(22),
  travaRampF: z.number().default(8),

  pulsoDurF: z.number().default(23),

  fadeInF: z.number().default(2),
  fadeOutF: z.number().default(9),

  gold: z.string().default(KIN.gold),
  cyan: z.string().default(KIN.cyan),
  green: z.string().default(KIN.green),
  bg: z.string().default(KIN.bg),
});

export type TresInformacoesDaMetaProps = z.infer<typeof tresInformacoesDaMetaSchema>;

export const tresInformacoesDaMetaDefaults: TresInformacoesDaMetaProps =
  tresInformacoesDaMetaSchema.parse({});

const trapz = (cx: number, cy: number, wTop: number, wBot: number, h: number) =>
  `M ${cx - wTop / 2} ${cy - h / 2} L ${cx + wTop / 2} ${cy - h / 2} ` +
  `L ${cx + wBot / 2} ${cy + h / 2} L ${cx - wBot / 2} ${cy + h / 2} Z`;

const mix = (a: string, b: string, t: number) => {
  const h = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const [ar, ag, ab] = h(a) as [number, number, number];
  const [br, bg, bb] = h(b) as [number, number, number];
  const k = Math.max(0, Math.min(1, t));
  const v = (x: number, y: number) => Math.round(x + (y - x) * k).toString(16).padStart(2, "0");
  return `#${v(ar, br)}${v(ag, bg)}${v(ab, bb)}`;
};

const bounce = (dt: number, amp: number) =>
  dt < 0 || dt > 9 ? 0 : amp * Math.exp(-dt / 2.6) * Math.sin(dt * 1.15);

export const MotionTresInformacoesDaMeta: React.FC<TresInformacoesDaMetaProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cx = p.zonaX + p.zonaW / 2;
  const cy = p.zonaY + p.zonaH / 2;

  const fadeIn = interpolate(frame, [0, p.fadeInF], [0, 1], clamp);
  const fadeOutStart = p.durF - 3 - p.fadeOutF;
  const fadeOut = interpolate(frame, [fadeOutStart, fadeOutStart + p.fadeOutF], [1, 0], clamp);
  const fade = Math.min(fadeIn, fadeOut);

  const imp = useImpact(frame, fps, p.impactFrame, { shake: 6, flashDur: 6, pulse: 0.05 });

  const drawT = interpolate(frame, [0, p.drawOnF], [0, 1], { ...clamp, easing: OUT });
  const drawW = drawT * (p.barW + 8);

  const scrimCore = Math.max(1, (p.scrimW - 2 * p.featherPx) * drawT);

  const inner = p.barW - 44;
  const gap = (inner - 3 * p.fendaW) / 2;
  const fendaCx = [0, 1, 2].map(
    (i) => cx - p.barW / 2 + 22 + p.fendaW / 2 + i * (p.fendaW + gap),
  );

  const fichas = [
    { born: p.ficha1F, seat: p.seat1F, glifo: "pinolocal", lacre: false, de: p.entryX },
    { born: p.ficha2F, seat: p.seat2F, glifo: "chave", lacre: false, de: p.entryXR },
    { born: p.ficha3F, seat: p.seat3F, glifo: "chave", lacre: true, de: p.entryXR },
  ];

  const falso =
    frame < p.falsoF || frame > p.falsoF + p.falsoDurF
      ? 0
      : Math.sin(((frame - p.falsoF) / p.falsoDurF) * Math.PI) * p.falsoAng;
  const trava = interpolate(
    frame,
    [p.impactFrame - p.travaRampF, p.impactFrame],
    [0, p.travaAng],
    { ...clamp, easing: SUCK },
  );

  const settle =
    frame > p.impactFrame
      ? Math.exp(-(frame - p.impactFrame) / 4) * Math.sin((frame - p.impactFrame) * 0.9) * 2.4
      : 0;
  const tilt = trava + settle;

  const torque = falso * 0.26;

  const pulsoT = interpolate(frame, [p.impactFrame, p.impactFrame + p.pulsoDurF], [0, 1], {
    ...clamp,
    easing: OUT,
  });

  const pulsoX = cx - p.barW / 2 + 30 + pulsoT * (p.barW + 90);
  const pulsoOp =
    frame < p.impactFrame ? 0 : interpolate(pulsoT, [0, 0.1, 0.74, 1], [0, 1, 0.85, 0], clamp);

  const travado = interpolate(frame, [p.impactFrame, p.impactFrame + 6], [0, 1], clamp);
  const flashOp = interpolate(frame - p.impactFrame, [-1, 0, 1, 4], [0, 0.6, 0.3, 0], clamp);

  const zonaStyle: React.CSSProperties = {
    position: "absolute",
    left: p.zonaX,
    top: p.zonaY,
    width: p.zonaW,
    height: p.zonaH,
    overflow: "hidden",
  };
  const planoStyle = (extra: string): React.CSSProperties => ({
    position: "absolute",
    left: -p.zonaX,
    top: -p.zonaY,
    width: 1920,
    height: 1080,
    transformOrigin: `${cx}px ${cy}px`,
    transform: `perspective(1400px) translate(${imp.shakeX}px, ${imp.shakeY}px) rotate(${torque}deg) ${extra}`,
  });

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : p.bg }}>
      <div style={zonaStyle}>
        <div style={planoStyle("")}>
          <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
            <defs>
              <filter id="tid-feather" x="-30%" y="-60%" width="160%" height="220%">
                <feGaussianBlur stdDeviation={p.featherPx / 2} />
              </filter>
              <mask id="tid-scrimMask">
                <rect
                  x={cx - p.scrimW / 2 + p.featherPx}
                  y={cy - p.scrimH / 2 + p.featherPx}
                  width={scrimCore}
                  height={p.scrimH - 2 * p.featherPx}
                  rx={26}
                  fill="#fff"
                  filter="url(#tid-feather)"
                />
              </mask>
            </defs>
            <rect
              x={cx - p.scrimW / 2 - 30}
              y={cy - p.scrimH / 2 - 30}
              width={p.scrimW + 60}
              height={p.scrimH + 60}
              fill={p.bg}
              opacity={p.scrimOp * fade}
              mask="url(#tid-scrimMask)"
            />
          </svg>
        </div>
      </div>

      <div style={zonaStyle}>
        <div style={planoStyle(`rotateX(${tilt}deg)`)}>
          <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
            <defs>
              <filter id="tid-glow" x="-70%" y="-70%" width="240%" height="240%">
                <feGaussianBlur stdDeviation={4} result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="tid-sombra" x="-60%" y="-60%" width="220%" height="220%">
                <feDropShadow dx="0" dy="1" stdDeviation="4" floodColor="#04060A" floodOpacity="0.9" />
              </filter>
              <clipPath id="tid-drawon">
                <rect x={cx - p.barW / 2 - 4} y={cy - 120} width={drawW} height={240} />
              </clipPath>
              <linearGradient id="tid-metal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#FFE0A6" />
                <stop offset="0.22" stopColor={p.gold} />
                <stop offset="0.58" stopColor="#C08E33" />
                <stop offset="1" stopColor="#7A5A1F" />
              </linearGradient>
              <linearGradient id="tid-poco" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#000000" />
                <stop offset="0.55" stopColor="#05070B" />
                <stop offset="1" stopColor="#0F141C" />
              </linearGradient>
            </defs>

            <g opacity={fade}>
              <g clipPath="url(#tid-drawon)" filter="url(#tid-sombra)">
                <rect
                  x={cx - p.barW / 2}
                  y={cy - p.barH / 2}
                  width={p.barW}
                  height={p.barH}
                  rx={16}
                  fill="url(#tid-metal)"
                  stroke="#5C4415"
                  strokeWidth={3}
                />
                <rect
                  x={cx - p.barW / 2 + 6}
                  y={cy - p.barH / 2 + 5}
                  width={p.barW - 12}
                  height={5}
                  rx={2.5}
                  fill="#FFF3D6"
                  opacity={0.5 + 0.5 * travado}
                />

                {fendaCx.map((fx, i) => {
                  const bi = p.blinkStartF + i * p.blinkDurF;
                  const pisca = frame >= bi && frame < bi + p.blinkDurF ? 1 : 0;
                  const ocupada = frame >= fichas[i]!.seat ? 1 : 0;
                  const cor = pisca || ocupada ? p.cyan : p.gold;
                  return (
                    <g key={i}>
                      <path
                        d={trapz(fx, cy, p.fendaW + 8, p.fendaW - 12, p.fendaH + 6)}
                        fill="#6B4E18"
                        opacity={0.9}
                      />
                      <path
                        d={trapz(fx, cy, p.fendaW, p.fendaW - 18, p.fendaH)}
                        fill="url(#tid-poco)"
                        stroke={cor}
                        strokeWidth={2.8}
                        strokeOpacity={pisca ? 1 : ocupada ? 0.95 : 0.55}
                        filter={pisca ? "url(#tid-glow)" : undefined}
                      />
                      {pisca ? (
                        <path
                          d={trapz(fx, cy, p.fendaW - 10, p.fendaW - 26, p.fendaH - 10)}
                          fill={p.cyan}
                          fillOpacity={0.2}
                        />
                      ) : null}
                    </g>
                  );
                })}
              </g>

              {fichas.map((f, i) => {
                if (frame < f.born) return null;
                const alvo = fendaCx[i]!;
                const t = interpolate(frame, [f.born, f.seat], [0, 1], {
                  ...clamp,
                  easing: SUCK,
                });
                const x =
                  interpolate(t, [0, 1], [f.de, alvo], clamp) +
                  bounce(frame - f.seat, p.ricochetePx);
                const vel = Math.abs(alvo - f.de) / Math.max(1, f.seat - f.born);
                const blur = t >= 1 ? 0 : interpolate(t, [0, 0.4, 1], [1.2, 6, 0], clamp) * (vel / 22);
                const nasce = interpolate(frame - f.born, [0, 3], [0.72, 1], clamp);
                const aceso = frame >= f.seat ? 1 : 0;
                const respiro = aceso ? 0.86 + 0.14 * Math.sin((frame - f.seat) * 0.22) : 1;
                const corF = aceso ? mix(p.cyan, p.green, travado) : p.cyan;
                return (
                  <g key={i} opacity={interpolate(frame - f.born, [0, 2], [0, 1], clamp)}>
                    <g style={{ filter: blur > 0.05 ? `blur(${blur}px)` : undefined }}>
                    <g
                      transform={`translate(${x} ${cy}) scale(${nasce})`}
                      filter={aceso ? "url(#tid-glow)" : "url(#tid-sombra)"}
                    >
                      <path
                        d={trapz(0, 0, p.fichaW, p.fichaW - 16, p.fichaH)}
                        fill="#0B0D12"
                        fillOpacity={0.95}
                        stroke={corF}
                        strokeWidth={3.4}
                        strokeOpacity={aceso ? respiro : 0.95}
                      />
                      <path
                        d={trapz(0, 0, p.fichaW - 14, p.fichaW - 28, p.fichaH - 14)}
                        fill={corF}
                        fillOpacity={aceso ? 0.14 : 0.05}
                        stroke="none"
                      />
                      {f.lacre ? (
                        <>
                          <Glifo nome={f.glifo} cor={corF} tam={44} x={-24} y={0} peso={2.1} />
                          <Glifo nome="lacre" cor={corF} tam={34} x={32} y={0} peso={2.1} />
                        </>
                      ) : (
                        <Glifo nome={f.glifo} cor={corF} tam={48} x={0} y={0} peso={2.1} />
                      )}
                    </g>
                    </g>
                  </g>
                );
              })}

              {pulsoOp > 0.01 ? (
                <g opacity={pulsoOp} filter="url(#tid-glow)">
                  <rect x={pulsoX - 15} y={cy - p.barH / 2 + 10} width={30} height={p.barH - 20} rx={13}
                        fill="#04060A" opacity={0.55} />
                  <rect x={pulsoX - 9} y={cy - p.barH / 2 + 14} width={18} height={p.barH - 28} rx={9}
                        fill={p.green} />
                </g>
              ) : null}
            </g>
          </svg>
        </div>
      </div>

      <div style={zonaStyle}>
        <div
          style={{
            position: "absolute",
            left: -p.zonaX + cx - p.scrimW / 2,
            top: -p.zonaY + cy - p.scrimH / 2,
            width: p.scrimW,
            height: p.scrimH,
            borderRadius: 26,
            background: `radial-gradient(60% 70% at 50% 50%, #FFFFFF, rgba(255,255,255,0) 72%)`,
            mixBlendMode: "screen",
            opacity: flashOp * fade * (1 - (imp.flash > 0 ? 0 : 0)),
            pointerEvents: "none",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

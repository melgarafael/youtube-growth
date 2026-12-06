import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";

export const aDividaGuardadaSchema = z.object({
  durF: z.number().default(100),

  impactFrame: z.number().default(12),

  registroFrame: z.number().default(75),
  fadeOutF: z.number().default(10),

  cx: z.number().default(1740),
  cy: z.number().default(320),
  larg: z.number().default(280),
  alt: z.number().default(190),

  abaX: z.number().default(1830),
  abaY: z.number().default(260),
  abaL: z.number().default(88),
  abaA: z.number().default(180),
  corTraco: z.string().default(KIN.cyan),
  corTique: z.string().default(KIN.gold),
  corHalo: z.string().default(KIN.bg),
  haloOp: z.number().default(0.92),

  dobraF: z.number().default(12),
  dobraDurF: z.number().default(16),
  deslizaF: z.number().default(26),
  deslizaDurF: z.number().default(12),
  engoleF: z.number().default(38),
  escalaDobrada: z.number().default(0.4),
});

export type ADividaGuardadaProps = z.infer<typeof aDividaGuardadaSchema>;

export const aDividaGuardadaDefaults: ADividaGuardadaProps =
  aDividaGuardadaSchema.parse({});

const BAIA_N = 4;

type Peca = { d: string; w: number; nasceF: number };

function pecas(W: number, H: number): Peca[] {
  const m = 4;
  const shell = `M ${m + 10} ${m} H ${W - m - 10} Q ${W - m} ${m} ${W - m} ${m + 10} V ${
    H - m - 10
  } Q ${W - m} ${H - m} ${W - m - 10} ${H - m} H ${m + 10} Q ${m} ${H - m} ${m} ${H - m - 10} V ${
    m + 10
  } Q ${m} ${m} ${m + 10} ${m} Z`;

  const trilhoY = 40;
  let trilho = `M 18 ${trilhoY} H ${W - 18}`;
  const bw = 52;
  const gap = (W - 12 - BAIA_N * bw) / (BAIA_N + 1);
  const bx = (i: number) => 6 + gap + i * (bw + gap);
  for (let i = 0; i < BAIA_N; i++) {
    const cxn = bx(i) + bw / 2;
    trilho += ` M ${cxn - 5} ${trilhoY} a 5 5 0 1 0 10 0 a 5 5 0 1 0 -10 0`;
  }

  const out: Peca[] = [
    { d: shell, w: 2.4, nasceF: -3 },
    { d: trilho, w: 2.2, nasceF: -1 },
  ];
  for (let i = 0; i < BAIA_N; i++) {
    const x = bx(i);
    const y = 58;
    const h = H - 58 - 14;

    let d = `M ${x} ${y} V ${y + h - 8} Q ${x} ${y + h} ${x + 8} ${y + h} H ${x + bw - 8} Q ${
      x + bw
    } ${y + h} ${x + bw} ${y + h - 8} V ${y}`;

    for (let k = 0; k < 3; k++) {
      const sy = y + 10 + k * 34;
      d += ` M ${x + 7} ${sy} h ${bw - 14} v 24 h ${-(bw - 14)} Z`;
    }
    out.push({ d, w: 2, nasceF: 1 + i * 1.6 });
  }
  return out;
}

const Fatia: React.FC<{
  i: number;
  W: number;
  H: number;
  ps: Peca[];
  frame: number;
  corTraco: string;
  corHalo: string;
  haloOp: number;
  dobra: number;
}> = ({ i, W, H, ps, frame, corTraco, corHalo, haloOp, dobra }) => {
  const fw = W / 3;
  const ang = i === 0 ? dobra * 82 : i === 2 ? -dobra * 82 : 0;

  const brilho = 1 - Math.abs(ang) / 82 * 0.55;
  return (
    <div
      style={{
        width: fw,
        height: H,
        overflow: "hidden",
        position: "relative",
        transformStyle: "preserve-3d",
        transformOrigin: i === 0 ? "right center" : i === 2 ? "left center" : "center",
        transform: `rotateY(${ang}deg)`,
        filter: `brightness(${brilho})`,
      }}
    >
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: "absolute", left: -i * fw, top: 0, overflow: "visible" }}
      >
        <defs>
          <filter id={`dgHalo${i}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.2" />
          </filter>
          <filter id={`dgGlow${i}`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {ps.map((p, k) => {
          const t = interpolate(frame, [p.nasceF, p.nasceF + 5], [0, 1], {
            ...clamp,
            easing: OUT,
          });
          if (t <= 0.001) return null;
          const sc = interpolate(t, [0, 1], [0.78, 1]);
          return (
            <g
              key={k}
              opacity={t}
              transform={`translate(${W / 2} ${H / 2}) scale(${sc}) translate(${-W / 2} ${-H / 2})`}
            >
              <path
                d={p.d}
                fill="none"
                stroke={corHalo}
                strokeWidth={p.w + 7}
                strokeOpacity={haloOp}
                strokeLinejoin="round"
                strokeLinecap="round"
                filter={`url(#dgHalo${i})`}
              />
              <path
                d={p.d}
                fill="none"
                stroke={corHalo}
                strokeWidth={p.w + 5}
                strokeOpacity={haloOp}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path
                d={p.d}
                fill="none"
                stroke={corTraco}
                strokeWidth={p.w}
                strokeLinejoin="round"
                strokeLinecap="round"
                filter={`url(#dgGlow${i})`}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const MotionADividaGuardada: React.FC<ADividaGuardadaProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fade = interpolate(frame, [p.durF - 1 - p.fadeOutF, p.durF - 1], [1, 0], clamp);

  const imp = useImpact(frame, fps, p.impactFrame, { shake: 2.0, pulse: 0.12, flashDur: 6 });
  const reg = useImpact(frame, fps, p.registroFrame, { shake: 2.6, pulse: 0.34, flashDur: 6 });

  const ps = React.useMemo(() => pecas(p.larg, p.alt), [p.larg, p.alt]);

  const dobra = interpolate(frame, [p.dobraF, p.dobraF + p.dobraDurF], [0, 1], {
    ...clamp,
    easing: SUCK,
  });

  const abaCx = p.abaX + p.abaL / 2;
  const abaCy = p.abaY + p.abaA / 2;

  const desl = (f: number) =>
    interpolate(f, [p.deslizaF, p.deslizaF + p.deslizaDurF], [0, 1], { ...clamp, easing: SUCK });
  const desliza = desl(frame);
  const dist = Math.hypot(abaCx - p.cx, abaCy - p.cy);
  const blur = Math.min(9, (desl(frame) - desl(frame - 1)) * dist * 0.45);

  const engole = interpolate(frame, [p.engoleF, p.engoleF + 5], [0, 1], { ...clamp, easing: SUCK });

  const px = p.cx + (abaCx - p.cx) * desliza;
  const py = p.cy + (abaCy - p.cy) * desliza;
  const escala =
    interpolate(dobra, [0, 1], [1, p.escalaDobrada]) *
    interpolate(engole, [0, 1], [1, 0.1]) *
    (1 + imp.pulse);
  const plantaOp = (1 - engole) * fade;

  const abaNasce = interpolate(frame, [p.deslizaF + 4, p.deslizaF + 10], [0, 1], {
    ...clamp,
    easing: OUT,
  });
  const fenda =
    interpolate(frame, [p.engoleF - 2, p.engoleF + 1], [0, 1], { ...clamp, easing: SNAP }) *
    (1 - interpolate(frame, [p.engoleF + 4, p.engoleF + 7], [0, 1], { ...clamp, easing: SNAP }));

  const tiqueNasce = interpolate(frame, [p.engoleF + 5, p.engoleF + 11], [0, 1], {
    ...clamp,
    easing: OUT,
  });
  const bater = Math.max(0, Math.sin(((frame - p.engoleF) / fps) * Math.PI * 2));
  const tiquePulso = 1 + bater * 0.1 + reg.pulse * 1.6;
  const carga = interpolate(frame, [p.registroFrame - 6, p.registroFrame], [0, 1], {
    ...clamp,
    easing: OUT,
  });
  const tiqueBrilho = 0.55 + bater * 0.25 + carga * 0.5 + Math.min(0.45, reg.flash * 1.4);

  const shakeX = imp.shakeX + reg.shakeX;
  const shakeY = imp.shakeY + reg.shakeY;

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        {abaNasce > 0.001 ? (
          <div
            style={{
              position: "absolute",
              left: p.abaX,
              top: p.abaY,
              width: p.abaL,
              height: p.abaA,
              opacity: abaNasce * fade,
              transform: `scaleX(${interpolate(abaNasce, [0, 1], [0.4, 1])})`,
              transformOrigin: "right center",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: -10,
                borderRadius: 18,
                background: p.corHalo,
                opacity: p.haloOp * 0.9,
                filter: "blur(9px)",
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "14px 0 0 14px",
                border: `2.4px solid ${p.corTique}`,
                borderRight: "none",
                background: `${p.corHalo}E6`,
                boxShadow: `0 0 18px ${p.corTique}55`,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 10,
                top: p.abaA / 2 - (p.abaA * 0.34 * fenda) / 2,
                width: p.abaL - 20,
                height: p.abaA * 0.34 * fenda,
                borderRadius: 4,
                background: "#000",
                boxShadow: `inset 0 0 14px ${p.corTique}66`,
                opacity: 0.95,
              }}
            />
            {tiqueNasce > 0.001 ? (
              <div
                style={{
                  position: "absolute",
                  left: 20,
                  top: p.abaA * 0.2,
                  width: 14,
                  height: p.abaA * 0.6,
                  borderRadius: 6,
                  background: p.corTique,
                  opacity: tiqueNasce,
                  transform: `scaleY(${tiqueNasce * tiquePulso})`,
                  transformOrigin: "center",
                  boxShadow: `0 0 ${18 + tiqueBrilho * 34}px ${p.corTique}, 0 0 ${
                    6 + tiqueBrilho * 12
                  }px #FFF6DD`,
                }}
              />
            ) : null}
          </div>
        ) : null}

        {plantaOp > 0.004 ? (
          <div
            style={{
              position: "absolute",
              left: px,
              top: py,
              width: p.larg,
              height: p.alt,
              marginLeft: -p.larg / 2,
              marginTop: -p.alt / 2,
              opacity: plantaOp,
              perspective: 950,
              transform: `scale(${escala}) rotateX(${dobra * 16}deg)`,
              transformStyle: "preserve-3d",
              filter: blur > 0.4 ? `blur(${blur}px)` : undefined,
            }}
          >
            <div style={{ display: "flex", transformStyle: "preserve-3d" }}>
              {[0, 1, 2].map((i) => (
                <Fatia
                  key={i}
                  i={i}
                  W={p.larg}
                  H={p.alt}
                  ps={ps}
                  frame={frame}
                  corTraco={p.corTraco}
                  corHalo={p.corHalo}
                  haloOp={p.haloOp}
                  dobra={dobra}
                />
              ))}
            </div>
          </div>
        ) : null}

        {reg.flash > 0.004 ? (
          <div
            style={{
              position: "absolute",
              left: abaCx - 150,
              top: abaCy - 150,
              width: 300,
              height: 300,
              borderRadius: "50%",
              background: `radial-gradient(50% 50% at 50% 50%, ${p.corTique}, transparent 66%)`,
              mixBlendMode: "screen",
              opacity: Math.min(0.3, reg.flash * 0.72) * fade,
              pointerEvents: "none",
            }}
          />
        ) : null}

        <div style={{ position: "absolute", left: abaCx - 26, top: abaCy, opacity: fade }}>
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={p.registroFrame}
            colors={[p.corTique, "#FFE6A8"]}
            count={4}
            spread={86}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

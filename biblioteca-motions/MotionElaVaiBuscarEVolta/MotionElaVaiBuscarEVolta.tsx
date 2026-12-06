import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";

const LARG = [42, 36, 46, 40, 44, 34, 46];
const ALT = [108, 94, 118, 102, 112, 88, 104];
const GAP = 7;
const FICHA_X0 = 18;
const FICHA_BASE = 180;
const RAIL_Y = 182;
const RAIL_H = 10;
const FUNDO_Y = 62;
const FUNDO_H = 120;
const LANE_Y = 356;
const LANE_H = 52;
const LANE_X0 = 14;
const NODO_X = 179;
const NODO_R = 30;
const PAINEL_W = 206;
const PAINEL_H = 92;
const PAINEL_Y = 216;

const fichaX = (i: number) => FICHA_X0 + LARG.slice(0, i).reduce((a, b) => a + b + GAP, 0);
const fichaCx = (i: number) => fichaX(i) + LARG[i] / 2;

export const elaVaiBuscarEVoltaSchema = z.object({
  durF: z.number().int().default(192),
  impactFrame: z.number().int().default(12),
  picoF: z.number().int().default(179),
  prateleiraF: z.number().int().default(26),
  staggerF: z.number().int().default(4),
  varreduraF: z.number().int().default(71),
  agarraF: z.number().int().default(101),
  abreF: z.number().int().default(132),
  fichaAlvo: z.number().int().default(3),
  zonaX: z.number().default(1516),
  zonaY: z.number().default(22),
  zonaW: z.number().default(358),
  zonaH: z.number().default(428),
  scrimOp: z.number().default(0.88),
  fadeOutF: z.number().int().default(8),
  rotulo: z.string().default(""),
  rotuloPx: z.number().int().default(40),
  rotuloFimF: z.number().int().default(71),
  transparent: z.boolean().default(true),
});
export type ElaVaiBuscarEVoltaProps = z.infer<typeof elaVaiBuscarEVoltaSchema>;
export const elaVaiBuscarEVoltaDefaults: ElaVaiBuscarEVoltaProps =
  elaVaiBuscarEVoltaSchema.parse({});

export const MotionElaVaiBuscarEVolta: React.FC<ElaVaiBuscarEVoltaProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { durF, impactFrame, picoF, prateleiraF, staggerF, varreduraF, agarraF, abreF } = p;

  const fade = interpolate(frame, [durF - 1 - p.fadeOutF, durF - 1], [1, 0], clamp);

  const entrada = interpolate(frame, [0, 3], [0.85, 1], { ...clamp, easing: OUT });

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, picoF, { shake: 3, pulse: 0.14 });

  const scrimTopLocal = interpolate(
    frame,
    [prateleiraF - 6, prateleiraF + 2],
    [288, 0],
    { ...clamp, easing: OUT },
  );
  const scrimY = p.zonaY + scrimTopLocal;
  const scrimH = p.zonaY + p.zonaH - scrimY;

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <ScrimBox
        x={p.zonaX}
        y={scrimY}
        w={p.zonaW}
        h={scrimH}
        fadeL={60}
        fadeR={60}
        fadeT={60}
        fadeB={60}
        op={p.scrimOp * fade}
      />
      <div
        style={{
          position: "absolute",
          left: p.zonaX,
          top: p.zonaY,
          width: p.zonaW,
          height: p.zonaH,
          transform: `translate(${shakeX}px, ${shakeY}px)`,
        }}
      >
        <Desenho
          {...p}
          frame={frame}
          fps={fps}
          fade={fade}
          entrada={entrada}
          pulse={pulse}
          impactFrame={impactFrame}
          picoF={picoF}
          prateleiraF={prateleiraF}
          staggerF={staggerF}
          varreduraF={varreduraF}
          agarraF={agarraF}
          abreF={abreF}
        />
      </div>
      {flash > 0.01 ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(26% 26% at ${((p.zonaX + NODO_X) / 1920) * 100}% ${
              ((p.zonaY + LANE_Y) / 1080) * 100
            }%, rgba(255,194,75,0.9), transparent 64%)`,
            opacity: flash * fade,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

type DesenhoProps = ElaVaiBuscarEVoltaProps & {
  frame: number;
  fps: number;
  fade: number;
  entrada: number;
  pulse: number;
};

const Desenho: React.FC<DesenhoProps> = (q) => {
  const { frame, fade, entrada, pulse } = q;
  const W = q.zonaW;
  const H = q.zonaH;
  const LANE_W = W - LANE_X0 * 2;

  const tip = pontaDoBraco(frame, q);
  const grabbed = frame >= q.agarraF;
  const aberto = frame >= q.abreF;

  const abrir = interpolate(frame, [q.abreF - 10, q.abreF], [0, 1], { ...clamp, easing: SNAP });
  const inchaNo = interpolate(frame, [q.abreF - 6, q.abreF], [0, 0.12], { ...clamp, easing: OUT });

  const corrida = interpolate(frame, [q.picoF, q.picoF + 9], [0, 1], { ...clamp, easing: SUCK });
  const respondendo = frame >= q.picoF;

  const rotOp =
    q.rotulo.length === 0
      ? 0
      : interpolate(
          frame,
          [q.impactFrame - 1, q.impactFrame + 2, q.rotuloFimF - 5, q.rotuloFimF],
          [0, 1, 1, 0],
          clamp,
        );

  const nodoR = NODO_R * (1 + inchaNo + (respondendo ? pulse : 0));
  const nodoCor = respondendo ? KIN.gold : KIN.cyan;

  const vivo = frame < q.impactFrame || respondendo;
  const halo = vivo ? 1 + 0.1 * Math.sin(frame * 0.45) : 1;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: "block" }}>
      <defs>
        <filter id="evbGlow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="3.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="evbHalo">
          <stop offset="0%" stopColor="rgba(7,9,14,0.95)" />
          <stop offset="100%" stopColor="rgba(7,9,14,0)" />
        </radialGradient>
      </defs>

      <ellipse
        cx={NODO_X}
        cy={LANE_Y}
        rx={96}
        ry={72}
        fill="url(#evbHalo)"
        opacity={0.9 * fade}
      />

      <g opacity={fade}>
        <rect
          x={LANE_X0}
          y={LANE_Y - LANE_H / 2}
          width={LANE_W}
          height={LANE_H}
          rx={LANE_H / 2}
          fill="rgba(77,208,225,0.34)"
          stroke="rgba(77,208,225,0.55)"
          strokeWidth={2}
          opacity={entrada}
        />
        <line
          x1={LANE_X0 + 10}
          y1={LANE_Y}
          x2={LANE_X0 + LANE_W - 10}
          y2={LANE_Y}
          stroke={KIN.cyan}
          strokeWidth={4}
          opacity={0.85 * entrada}
        />
        {[0, 1, 2, 3, 4].map((i) => {
          const andar = Math.min(frame, q.impactFrame) + (respondendo ? (frame - q.picoF) * 1.6 : 0);
          const x = LANE_X0 + 18 + ((i * 62 + andar * 0.9) % (LANE_W - 54));
          const perto = Math.abs(x + 22 - NODO_X) < 46;
          return (
            <rect
              key={i}
              x={x}
              y={LANE_Y - 12}
              width={44}
              height={24}
              rx={6}
              fill={perto ? "rgba(77,208,225,0.16)" : "rgba(77,208,225,0.62)"}
              stroke="rgba(77,208,225,0.7)"
              strokeWidth={1.5}
              opacity={entrada}
            />
          );
        })}
        {respondendo ? (
          <circle
            cx={NODO_X + corrida * (LANE_X0 + LANE_W - 18 - NODO_X)}
            cy={LANE_Y}
            r={13}
            fill={KIN.gold}
            filter="url(#evbGlow)"
            opacity={interpolate(corrida, [0, 0.75, 1], [1, 1, 0], clamp)}
          />
        ) : null}
      </g>

      <Prateleira {...q} tip={tip} grabbed={grabbed} />

      {tip.on ? (
        <g opacity={fade}>
          {tip.ghosts.map((g, i) => (
            <circle
              key={i}
              cx={g.x}
              cy={g.y}
              r={9 - i * 1.6}
              fill={KIN.gold}
              opacity={0.30 * (1 - i / (tip.ghosts.length + 1))}
            />
          ))}
          {[
            { w: 19, o: 0.8, c: "rgba(7,9,14,1)" },
            { w: 13, o: 0.22, c: KIN.gold },
            { w: 5, o: 0.95, c: KIN.gold },
          ].map((t) => (
            <path
              key={t.w}
              d={`M ${NODO_X} ${LANE_Y - 6} L ${NODO_X} ${Math.min(tip.y + 26, LANE_Y - 18)} L ${tip.x} ${tip.y}`}
              fill="none"
              stroke={t.c}
              strokeWidth={t.w}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={t.o}
            />
          ))}
          <circle cx={tip.x} cy={tip.y} r={9} fill={KIN.gold} filter="url(#evbGlow)" />
        </g>
      ) : null}

      {aberto || abrir > 0.01 ? (
        <g opacity={fade * Math.min(1, abrir * 1.6)}>
          <rect
            x={NODO_X - (PAINEL_W / 2) * abrir}
            y={PAINEL_Y + (PAINEL_H / 2) * (1 - abrir)}
            width={PAINEL_W * abrir}
            height={PAINEL_H * abrir}
            rx={6}
            fill="rgba(255,194,75,0.30)"
            stroke={KIN.gold}
            strokeWidth={2.5}
          />
          {[0, 1, 2].map((i) => {
            const t = interpolate(
              frame,
              [q.abreF + 2 + i * 5, q.abreF + 14 + i * 5],
              [0, 1],
              { ...clamp, easing: OUT },
            );
            return t <= 0 ? null : (
              <rect
                key={i}
                x={NODO_X - PAINEL_W / 2 + 18}
                y={PAINEL_Y + 24 + i * 22}
                width={(PAINEL_W - 36) * t}
                height={9}
                rx={4.5}
                fill={KIN.paper}
                opacity={0.9}
              />
            );
          })}
          <line
            x1={NODO_X}
            y1={PAINEL_Y + PAINEL_H}
            x2={NODO_X}
            y2={LANE_Y - NODO_R}
            stroke={KIN.gold}
            strokeWidth={3}
            opacity={interpolate(frame, [q.abreF + 8, q.abreF + 16], [0, 0.8], clamp)}
          />
        </g>
      ) : null}

      <g opacity={fade}>
        <circle
          cx={NODO_X}
          cy={LANE_Y}
          r={nodoR * halo + 12}
          fill="none"
          stroke={nodoCor}
          strokeWidth={3}
          opacity={0.45 * entrada}
        />
        <circle
          cx={NODO_X}
          cy={LANE_Y}
          r={nodoR}
          fill={respondendo ? "rgba(255,194,75,0.45)" : "rgba(77,208,225,0.38)"}
          stroke={nodoCor}
          strokeWidth={4}
          filter="url(#evbGlow)"
          opacity={entrada}
        />
        <circle cx={NODO_X} cy={LANE_Y} r={nodoR * 0.36} fill={nodoCor} opacity={entrada} />
      </g>

      {rotOp > 0.01 ? (
        <ellipse
          cx={NODO_X + 74}
          cy={LANE_Y - 92}
          rx={104}
          ry={62}
          fill="url(#evbHalo)"
          opacity={rotOp * fade}
        />
      ) : null}
      {rotOp > 0.01 ? (
        <text
          x={NODO_X + 22}
          y={LANE_Y - 78}
          fill={KIN.gold}
          fontFamily="Inter, system-ui, sans-serif"
          fontWeight={800}
          fontSize={q.rotuloPx}
          letterSpacing={2}
          opacity={rotOp * fade}
          style={{ paintOrder: "stroke" }}
          stroke="rgba(7,9,14,1)"
          strokeWidth={7}
        >
          {q.rotulo}
        </text>
      ) : null}
    </svg>
  );
};

function pontaDoBraco(frame: number, q: ElaVaiBuscarEVoltaProps) {
  const saiF = q.impactFrame;
  const subiu = interpolate(frame, [saiF, saiF + 13], [0, 1], { ...clamp, easing: SNAP });
  const yParado = LANE_Y - 70;
  const yToca = FICHA_BASE + 14;

  const ponto = (f: number) => {
    if (f < saiF) return { x: NODO_X, y: LANE_Y - 6 };
    if (f < q.varreduraF) {
      const s = interpolate(f, [saiF, saiF + 13], [0, 1], { ...clamp, easing: SNAP });
      return { x: NODO_X, y: LANE_Y - 6 + (yParado - (LANE_Y - 6)) * s };
    }
    if (f < q.varreduraF + 26) {

      const t = interpolate(f, [q.varreduraF, q.varreduraF + 26], [0, 1], clamp);
      const x = fichaCx(0) + (fichaCx(LARG.length - 1) - fichaCx(0)) * t;
      const yy = interpolate(f, [q.varreduraF, q.varreduraF + 6], [yParado, yToca], clamp);
      return { x, y: yy };
    }

    const t = interpolate(f, [q.varreduraF + 26, q.agarraF], [0, 1], { ...clamp, easing: OUT });
    const x = fichaCx(LARG.length - 1) + (fichaCx(q.fichaAlvo) - fichaCx(LARG.length - 1)) * t;
    if (f <= q.agarraF) return { x, y: yToca };

    const d = interpolate(f, [q.agarraF, q.agarraF + 16], [0, 1], { ...clamp, easing: SUCK });
    return { x: fichaCx(q.fichaAlvo) + (NODO_X - fichaCx(q.fichaAlvo)) * d, y: yToca + (PAINEL_Y + PAINEL_H / 2 - yToca) * d };
  };

  const aqui = ponto(frame);
  const ghosts = frame > q.varreduraF ? [1, 2, 3].map((k) => ponto(frame - k * 1.4)) : [];
  return { ...aqui, on: frame >= saiF && subiu > 0 && frame < q.abreF + 6, ghosts };
}

const Prateleira: React.FC<
  DesenhoProps & { tip: { x: number; y: number; on: boolean }; grabbed: boolean }
> = (q) => {
  const { frame, fade } = q;
  const nasce = interpolate(frame, [q.prateleiraF - 4, q.prateleiraF + 2], [0, 1], {
    ...clamp,
    easing: OUT,
  });
  if (nasce <= 0.01) return null;
  const largTotal = LARG.reduce((a, b) => a + b + GAP, 0) - GAP;

  return (
    <g opacity={fade}>
      <rect
        x={FICHA_X0 - 8}
        y={FUNDO_Y}
        width={largTotal + 16}
        height={FUNDO_H}
        rx={4}
        fill="rgba(255,194,75,0.24)"
        stroke="rgba(255,194,75,0.45)"
        strokeWidth={2}
        opacity={nasce}
      />
      <rect
        x={FICHA_X0 - 8}
        y={RAIL_Y}
        width={largTotal + 16}
        height={RAIL_H}
        rx={3}
        fill="rgba(255,194,75,0.55)"
        stroke={KIN.gold}
        strokeWidth={2}
        opacity={nasce}
      />
      {LARG.map((w, i) => {
        const n0 = q.prateleiraF + i * q.staggerF;
        const nn = interpolate(frame, [n0, n0 + 7], [0, 1], { ...clamp, easing: SNAP });
        if (nn <= 0.01) return null;
        const h = ALT[i];
        const x = fichaX(i);

        const dist = Math.abs(q.tip.x - fichaCx(i));
        const tocada = q.tip.on && q.tip.y > FICHA_BASE - 6 && dist < w / 2 + 6;
        const alvoFora = q.grabbed && i === q.fichaAlvo;
        if (alvoFora) return null;
        const fill = tocada ? "rgba(255,194,75,0.12)" : "rgba(255,194,75,0.40)";
        const y = FICHA_BASE - h * nn;
        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width={w}
              height={h * nn}
              rx={3}
              fill={fill}
              stroke={KIN.gold}
              strokeWidth={2}
            />
            {nn > 0.8 ? (
              <rect
                x={x + 6}
                y={FICHA_BASE - h + 12}
                width={w - 12}
                height={6}
                rx={3}
                fill={KIN.gold}
                opacity={0.75}
              />
            ) : null}
          </g>
        );
      })}
      {q.grabbed && frame < q.abreF ? (
        <rect
          x={q.tip.x - LARG[q.fichaAlvo] / 2}
          y={q.tip.y - ALT[q.fichaAlvo] / 2}
          width={LARG[q.fichaAlvo]}
          height={ALT[q.fichaAlvo]}
          rx={3}
          fill="rgba(255,194,75,0.42)"
          stroke={KIN.gold}
          strokeWidth={2.5}
          filter="url(#evbGlow)"
        />
      ) : null}
    </g>
  );
};

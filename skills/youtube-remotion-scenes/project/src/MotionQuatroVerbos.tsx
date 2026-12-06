import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";

export const QV = {

  cy: 57,

  cabecaCx: 300,

  slot: 56,

  hasteH: 66,
  passoAberto: 118,
  passoFechado: 62,
  sobraAberta: 42,
  sobraFechada: 10,

  rGlifo: 20,
} as const;

export const qvPasso = (f: number) => QV.passoAberto + (QV.passoFechado - QV.passoAberto) * f;

export const qvMeia = (f: number) =>
  1.5 * qvPasso(f) +
  QV.slot / 2 +
  (QV.sobraAberta + (QV.sobraFechada - QV.sobraAberta) * f);

export const qvSlotCx = (i: number, f: number) => QV.cabecaCx + (i - 1.5) * qvPasso(f);

export type VerboNome = "criar" | "atualizar" | "ler" | "deletar";
export const QV_VERBOS: readonly VerboNome[] = ["criar", "atualizar", "ler", "deletar"] as const;

const RAD = Math.PI / 180;
const pol = (cx: number, cy: number, r: number, deg: number): [number, number] => [
  cx + r * Math.cos(deg * RAD),
  cy + r * Math.sin(deg * RAD),
];
const arco = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const [x0, y0] = pol(cx, cy, r, a0);
  const [x1, y1] = pol(cx, cy, r, a1);
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${
    Math.abs(a1 - a0) > 180 ? 1 : 0
  } ${a1 > a0 ? 1 : 0} ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};

export const Verbo: React.FC<{
  nome: VerboNome;
  cx: number;
  cy: number;
  r: number;
  p: number;
  cor: string;
  sw: number;
  scan?: number;
  glow?: string;
}> = ({ nome, cx, cy, r, p, cor, sw, scan = -1, glow }) => {
  if (p <= 0.01) return null;
  const comum = {
    stroke: cor,
    strokeWidth: sw,
    strokeLinecap: "round" as const,
    fill: "none" as const,
    filter: glow ? `url(#${glow})` : undefined,
  };
  if (nome === "criar") {
    const b = r * p;
    return (
      <g {...comum}>
        <line x1={cx - b} y1={cy} x2={cx + b} y2={cy} />
        <line x1={cx} y1={cy - b} x2={cx} y2={cy + b} />
      </g>
    );
  }
  if (nome === "atualizar") {
    const a0 = -55;
    const a1 = a0 + 300 * p;
    const [tx, ty] = pol(cx, cy, r * 0.86, a1);
    const tang = a1 + 90;
    const asa = (d: number) => {
      const [ax, ay] = pol(tx, ty, r * 0.52, tang + d);
      return `M ${tx.toFixed(2)} ${ty.toFixed(2)} L ${ax.toFixed(2)} ${ay.toFixed(2)}`;
    };
    const seta = interpolate(p, [0.72, 1], [0, 1], clamp);
    return (
      <g {...comum}>
        <path d={arco(cx, cy, r * 0.86, a0, a1)} />
        {seta > 0.02 ? (
          <g opacity={seta}>
            <path d={asa(148)} />
            <path d={asa(-148)} />
          </g>
        ) : null}
      </g>
    );
  }
  if (nome === "ler") {

    const w = r * 1.08;
    const h = r * 0.74 * p;
    const d =
      `M ${(cx - w).toFixed(2)} ${cy} Q ${cx} ${(cy - h).toFixed(2)} ${(cx + w).toFixed(2)} ${cy}` +
      ` Q ${cx} ${(cy + h).toFixed(2)} ${(cx - w).toFixed(2)} ${cy} Z`;
    const sc = scan >= 0 && scan <= 1 ? scan : -1;
    return (
      <g {...comum}>
        <path d={d} />
        <circle cx={cx} cy={cy} r={Math.max(0.6, r * 0.27 * p)} />
        {sc >= 0 ? (
          <line
            x1={cx - w + 2 * w * sc}
            y1={cy - r * 0.78}
            x2={cx - w + 2 * w * sc}
            y2={cy + r * 0.78}
            strokeWidth={sw * 1.1}
            opacity={Math.sin(Math.PI * sc)}
          />
        ) : null}
      </g>
    );
  }

  const b = r * 0.78 * p;
  return (
    <g {...comum}>
      <line x1={cx - b} y1={cy - b} x2={cx + b} y2={cy + b} />
      <line x1={cx + b} y1={cy - b} x2={cx - b} y2={cy + b} />
    </g>
  );
};

export const CabecaCarimbo: React.FC<{

  fechado: number;

  haste: number;

  prog: readonly number[];

  flare: readonly number[];

  scan: number;

  desfaz: number;

  press: number;

  varredura: number;
  cor: string;
  corTrava: string;
  traco: number;
  glow: string;
}> = ({
  fechado,
  haste,
  prog,
  flare,
  scan,
  desfaz,
  press,
  varredura,
  cor,
  corTrava,
  traco,
  glow,
}) => {
  const meia = qvMeia(fechado);
  const hx = QV.cabecaCx - meia;
  const hy = QV.cy - QV.hasteH / 2;
  const hw = meia * 2;
  const rx = 10 + 4 * fechado;
  const perim = 2 * (hw + QV.hasteH);
  const dash = 190;

  return (
    <g transform={`translate(${QV.cabecaCx} ${QV.cy}) scale(1 ${press}) translate(${-QV.cabecaCx} ${-QV.cy})`}>
      <rect
        x={hx}
        y={hy}
        width={hw}
        height={QV.hasteH}
        rx={rx}
        fill={cor}
        fillOpacity={0.05 + 0.05 * fechado}
        stroke={cor}
        strokeWidth={traco}
        strokeOpacity={0.55 + 0.45 * fechado}
        strokeDasharray={haste >= 1 ? undefined : `${(perim * haste).toFixed(1)} ${perim}`}
        filter={`url(#${glow})`}
      />
      <line
        x1={hx + rx}
        y1={QV.cy}
        x2={hx + rx + (hw - 2 * rx) * haste}
        y2={QV.cy}
        stroke={cor}
        strokeWidth={1.4}
        strokeOpacity={0.24}
      />

      {QV_VERBOS.map((nome, i) => {
        const cx = qvSlotCx(i, fechado);
        const p = prog[i] ?? 0;
        const fl = flare[i] ?? 0;
        const nasceSlot = interpolate(haste, [0.18 + i * 0.19, 0.34 + i * 0.19], [0, 1], clamp);
        if (nasceSlot <= 0.01) return null;
        const s = QV.slot;
        return (
          <g key={nome}>
            <rect
              x={cx - s / 2}
              y={QV.cy - s / 2}
              width={s}
              height={s}
              rx={8}
              fill={p > 0.5 ? cor : "none"}
              fillOpacity={p > 0.5 ? 0.06 + 0.1 * fl : 0}
              stroke={fl > 0.02 ? corTrava : cor}
              strokeWidth={traco * (0.62 + 0.5 * fl)}
              strokeOpacity={(0.26 + 0.62 * Math.max(p, fl)) * nasceSlot}
            />
            {i === 3 && desfaz < 1 ? (
              <rect
                x={cx - 17}
                y={QV.cy - 17}
                width={34}
                height={34}
                rx={5}
                fill={cor}
                fillOpacity={0.2 * nasceSlot * (1 - Math.min(1, desfaz * 2.2))}
              />
            ) : null}
            <g opacity={nasceSlot}>
              <Verbo
                nome={nome}
                cx={cx}
                cy={QV.cy}
                r={QV.rGlifo}
                p={p}
                cor={fl > 0.35 ? corTrava : cor}
                sw={traco * 0.86}
                scan={nome === "ler" ? scan : -1}
                glow={glow}
              />
            </g>
          </g>
        );
      })}

      {varredura >= 0 ? (
        <rect
          x={hx}
          y={hy}
          width={hw}
          height={QV.hasteH}
          rx={rx}
          fill="none"
          stroke={corTrava}
          strokeWidth={traco * 1.1}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${perim}`}
          strokeDashoffset={-perim * varredura}
          opacity={interpolate(varredura, [0, 0.15, 1], [0, 1, 0], clamp)}
          filter={`url(#${glow})`}
        />
      ) : null}
    </g>
  );
};

export const quatroVerbosSchema = z.object({

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),
  durF: z.number(),

  impactFrame: z.number(),

  fHaste: z.number(),

  fCriar: z.number(),

  fAtualizar: z.number(),

  fLer: z.number(),

  fDeletar: z.number(),

  fContrai: z.number(),

  entradaF: z.number(),

  scanF: z.number(),

  desfazF: z.number(),

  fFadeOut: z.number(),
  corTraco: z.string(),
  corTrava: z.string(),
  traco: z.number(),

  ricoSpread: z.number(),
  transparent: z.boolean(),
});

export type QuatroVerbosProps = z.infer<typeof quatroVerbosSchema>;

export const quatroVerbosDefaults: QuatroVerbosProps = {
  zonaX: 40,
  zonaY: 6,
  zonaW: 520,
  zonaH: 102,
  durF: 111,
  impactFrame: 99,
  fHaste: 9,
  fCriar: 12,
  fAtualizar: 29,
  fLer: 55,
  fDeletar: 73,
  fContrai: 90,
  entradaF: 7,
  scanF: 13,
  desfazF: 14,
  fFadeOut: 105,
  corTraco: KIN.cyan,
  corTrava: KIN.gold,
  traco: 5,
  ricoSpread: 88,
  transparent: true,
};

const Poeira: React.FC<{ cx: number; cy: number; t: number; cor: string; glow: string }> = ({
  cx,
  cy,
  t,
  cor,
  glow,
}) => {
  if (t <= 0.01 || t >= 1) return null;
  return (
    <g filter={`url(#${glow})`}>
      {Array.from({ length: 9 }, (_, i) => {
        const gx = (i % 3) - 1;
        const gy = Math.floor(i / 3) - 1;
        const atraso = ((i * 7) % 9) * 0.045;
        const u = Math.max(0, Math.min(1, (t - atraso) / (1 - atraso)));
        if (u <= 0) return null;
        return (
          <rect
            key={i}
            x={cx + gx * 11 + u * gx * 9 - 4}
            y={cy + gy * 11 - 4 + u * u * 32}
            width={8 - u * 5.4}
            height={8 - u * 5.4}
            rx={1.6}
            fill={cor}
            opacity={(1 - u * u) * 0.95}
          />
        );
      })}
    </g>
  );
};

export const MotionQuatroVerbos: React.FC<QuatroVerbosProps> = ({
  zonaX,
  zonaY,
  zonaW,
  zonaH,
  durF,
  impactFrame,
  fHaste,
  fCriar,
  fAtualizar,
  fLer,
  fDeletar,
  fContrai,
  entradaF,
  scanF,
  desfazF,
  fFadeOut,
  corTraco,
  corTrava,
  traco,
  ricoSpread,
  transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: 2.8,
    pulse: 0.12,
  });

  const haste = interpolate(frame, [0, fHaste], [0, 1], { ...clamp, easing: OUT });

  const beats = [fCriar, fAtualizar, fLer, fDeletar];

  const prog = beats.map((b) =>
    interpolate(frame, [b - entradaF, b], [0, 1], { ...clamp, easing: OUT }),
  );
  const queda = beats.map((b) =>
    interpolate(frame, [b - entradaF, b], [1, 0], { ...clamp, easing: SNAP }),
  );

  const flare = beats.map((b) => interpolate(frame - b, [-3, 0, 14], [0, 1, 0], clamp));

  const scan =
    frame < fLer || frame > fLer + scanF ? -1 : (frame - fLer) / scanF;
  const desfaz = interpolate(frame - fDeletar, [0, desfazF], [0, 1], clamp);

  const fechado = interpolate(frame, [fContrai, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const varredura =
    frame < impactFrame
      ? -1
      : interpolate(frame - impactFrame, [0, 10], [0, 1], { ...clamp, easing: OUT });

  const trava = interpolate(frame - impactFrame, [-4, 0, 16], [0, 1, 0], clamp);

  const fadeIn = interpolate(frame, [0, 3], [0, 1], clamp);
  const fadeOut = interpolate(frame, [fFadeOut, durF - 1], [1, 0], clamp);
  const fade = fadeIn * fadeOut;

  const escala = 1 + pulse;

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
          opacity: fade,
          transform: `translate(${shakeX}px, ${shakeY}px)`,
        }}
      >
        <svg
          width={zonaW}
          height={zonaH}
          viewBox={`${zonaX} ${zonaY} ${zonaW} ${zonaH}`}
          style={{ position: "absolute", left: 0, top: 0 }}
        >
          <defs>
            <GlowDefs id="qvGlow" std={3.4} />
          </defs>
          <g
            transform={`translate(${QV.cabecaCx} ${QV.cy}) scale(${escala}) translate(${-QV.cabecaCx} ${-QV.cy})`}
          >
            <g>
              {QV_VERBOS.map((nome, i) =>
                prog[i] > 0.01 && queda[i] > 0.002 ? (
                  <g key={`voo-${nome}`} opacity={interpolate(prog[i], [0, 0.25], [0, 1], clamp)}>
                    <Verbo
                      nome={nome}
                      cx={qvSlotCx(i, fechado)}
                      cy={QV.cy - queda[i] * 40}
                      r={QV.rGlifo}
                      p={prog[i]}
                      cor={corTraco}
                      sw={traco * 0.86}
                      glow="qvGlow"
                    />
                  </g>
                ) : null,
              )}
            </g>
            <CabecaCarimbo
              fechado={fechado}
              haste={haste}
              prog={prog.map((p, i) => (queda[i] > 0.002 ? 0 : p))}
              flare={flare.map((f) => Math.max(f, trava))}
              scan={scan}
              desfaz={desfaz}
              press={1}
              varredura={varredura}
              cor={corTraco}
              corTrava={corTrava}
              traco={traco}
              glow="qvGlow"
            />
            <Poeira
              cx={qvSlotCx(3, fechado)}
              cy={QV.cy}
              t={desfaz}
              cor={corTraco}
              glow="qvGlow"
            />
          </g>
        </svg>

        <div
          style={{
            position: "absolute",
            left: QV.cabecaCx - zonaX,
            top: QV.cy - zonaY,
            width: 0,
            height: 0,
            transform: "scale(1, 0.24)",
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={impactFrame}
            colors={[corTrava, corTraco]}
            count={12}
            spread={ricoSpread}
          />
        </div>

        <Flash opacity={flash} color={corTrava} at="50% 50%" />
      </div>
    </AbsoluteFill>
  );
};

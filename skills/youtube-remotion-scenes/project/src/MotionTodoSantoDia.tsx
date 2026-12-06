import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, SUCK, OUT, clamp, useImpact } from "./fx";

export const todoSantoDiaSchema = z.object({
  durF: z.number().default(72),

  impactFrame: z.number().default(12),

  picoFrame: z.number().default(66),

  aceleraFrame: z.number().default(31),

  transparent: z.boolean().default(false),

  caixa: z.array(z.number()).length(4).default([0, 0, 1920, 1080]),
  anchor: z.enum(["center", "top", "topRight", "bottom"]).default("center"),

  fase: z.enum(["cadencia"]).default("cadencia"),

  reguaY: z.number().default(720),
  reguaW: z.number().default(1400),
  tiques: z.number().default(30),

  tiqueInicial: z.number().default(4),
  passoLento: z.number().default(3),
  passoRapido: z.number().default(2),

  lajeW: z.number().default(380),
  lajeH: z.number().default(130),
  camadaW: z.number().default(340),
  camadaH: z.number().default(10),
  camadaPitch: z.number().default(12),
  camadasIniciais: z.number().default(3),

  entradaF: z.number().default(5),

  quedaPx: z.number().default(84),

  tetoQueda: z.number().default(56),

  fagulhas: z.number().default(14),
  spread: z.number().default(60),
  shake: z.number().default(5),
  pulso: z.number().default(0.08),
  raioFlash: z.number().default(260),

  fadeOutF: z.number().default(4),

  fundo: z.string().default(KIN.bg),
  corRegua: z.string().default(KIN.gold),
  corMarcador: z.string().default(KIN.cyan),
  corCamada: z.string().default(KIN.gold),

  campoOp: z.number().default(0.21),
});
type Props = z.infer<typeof todoSantoDiaSchema>;

const montarSaltos = (
  impactFrame: number,
  picoFrame: number,
  aceleraFrame: number,
  passoLento: number,
  passoRapido: number,
): number[] => {
  const out: number[] = [picoFrame];
  let f = picoFrame;
  let guarda = 0;
  while (f > impactFrame && guarda++ < 400) {
    f -= f > aceleraFrame ? passoRapido : passoLento;
    if (f >= impactFrame) out.unshift(f);
  }
  return out;
};

export const MotionTodoSantoDia: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const saltos = React.useMemo(
    () => montarSaltos(p.impactFrame, p.picoFrame, p.aceleraFrame, p.passoLento, p.passoRapido),
    [p.impactFrame, p.picoFrame, p.aceleraFrame, p.passoLento, p.passoRapido],
  );

  const cx = 960;
  const regX0 = cx - p.reguaW / 2;
  const passoTique = p.reguaW / (p.tiques - 1);
  const xDoTique = (i: number) => regX0 + i * passoTique;

  const lajeX = cx - p.lajeW / 2;
  const lajeTopY = p.reguaY - p.lajeH;
  const camX = cx - p.camadaW / 2;

  const topoDaCamada = (i: number) => lajeTopY - (i + 1) * p.camadaPitch;

  const k = saltos.filter((f) => f <= frame).length;
  const nCamadas = p.camadasIniciais + k;
  const cristaY = topoDaCamada(nCamadas - 1);

  const tiqueAtual = Math.min(p.tiqueInicial + k, p.tiques - 1);
  const tiqueAnterior = Math.min(p.tiqueInicial + Math.max(0, k - 1), p.tiques - 1);
  const frameDoSalto = k > 0 ? saltos[k - 1] : -999;
  const tSalto = interpolate(frame - frameDoSalto, [0, 2], [0, 1], { ...clamp, easing: OUT });
  const xAnt = xDoTique(tiqueAnterior);
  const xAtu = xDoTique(tiqueAtual);
  const markX = xAnt + (xAtu - xAnt) * tSalto;
  const smear = Math.abs(xAtu - xAnt) * (1 - tSalto);
  const arma = interpolate(frame, [4, p.impactFrame], [0.55, 1], clamp);

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.picoFrame, {
    shake: p.shake,
    flashDur: 9,
    pulse: p.pulso,
  });
  const fadeFagulha = interpolate(frame, [p.durF - p.fadeOutF, p.durF - 1], [1, 0], clamp);

  const ondaAtiva = frame >= p.aceleraFrame;
  const ciclo = nCamadas + 6;
  const onda = ((frame - p.aceleraFrame) * 0.55) % ciclo;
  const brilhoDaCamada = (i: number) => {
    if (!ondaAtiva) return 0;
    const d = Math.abs(i - onda);
    return Math.max(0, 1 - d / 2.6);
  };

  const camadas = Array.from({ length: nCamadas }, (_, i) => {
    const nova = i >= p.camadasIniciais;
    const nasceEm = nova ? saltos[i - p.camadasIniciais] : -999;
    const dt = frame - nasceEm;
    const repouso = topoDaCamada(i);
    if (!nova) {
      return { i, y: repouso, op: 1, sx: 1, blur: 0 };
    }
    const t = interpolate(dt, [0, p.entradaF - 2], [0, 1], { ...clamp, easing: SUCK });
    const tPrev = interpolate(dt - 1, [0, p.entradaF - 2], [0, 1], { ...clamp, easing: SUCK });
    const berco = Math.max(p.tetoQueda, repouso - p.quedaPx);
    const y = berco + (repouso - berco) * t;
    const yPrev = berco + (repouso - berco) * tPrev;

    const bat = dt >= p.entradaF - 2 && dt <= p.entradaF + 5
      ? -Math.sin((dt - (p.entradaF - 2)) * 0.9) * interpolate(dt, [p.entradaF - 2, p.entradaF + 5], [5, 0], clamp)
      : 0;
    const op = interpolate(dt, [0, 3], [0, 1], clamp);
    const sx = interpolate(dt, [p.entradaF - 3, p.entradaF + 3], [1.22, 1], { ...clamp, easing: OUT });
    return { i, y: y + bat, op, sx, blur: Math.min(120, Math.abs(y - yPrev)) };
  });

  const fundoCampo =
    `radial-gradient(64% 60% at 50% 46%, rgba(255,194,75,${p.campoOp}) 0%, ` +
    `rgba(77,208,225,${(p.campoOp * 0.45).toFixed(3)}) 42%, rgba(11,13,18,0) 78%)`;
  const bandaRegua =
    `linear-gradient(to bottom, rgba(11,13,18,0) 0%, rgba(255,194,75,${(p.campoOp * 0.8).toFixed(3)}) 50%, rgba(11,13,18,0) 100%)`;

  const dtPico = frame - p.picoFrame;
  const graos = Array.from({ length: p.fagulhas }, (_, i) => {
    const a = (i / p.fagulhas) * Math.PI * 2 + 0.3;
    const t = interpolate(dtPico - (i % 3), [0, 11], [0, 1], { ...clamp, easing: OUT });
    const d = t * (p.spread + (i % 3) * 22);
    return {
      x: cx + Math.cos(a) * d,
      y: cristaY + Math.sin(a) * d - t * 26,
      op: interpolate(t, [0, 0.15, 1], [0, 1, 0], clamp) * fadeFagulha,
      r: 7 - t * 3.4,
      c: i % 2 ? p.corCamada : p.corMarcador,
    };
  });

  const [cx1, cy1, cx2, cy2] = p.caixa;
  const pilhaT = `translate(${cx} ${lajeTopY}) scale(${1 + pulse}) translate(${-cx} ${-lajeTopY})`;

  return (
    <AbsoluteFill style={{ background: p.fundo }}>
      <AbsoluteFill style={{ background: fundoCampo }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: p.reguaY - 130,
          height: 260,
          background: bandaRegua,
          pointerEvents: "none",
        }}
      />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <clipPath id="tsd-clip">
            <rect x={cx1} y={cy1} width={cx2 - cx1} height={cy2 - cy1} />
          </clipPath>
          <filter id="tsd-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="tsd-glowF" x="-90%" y="-90%" width="280%" height="280%">
            <feGaussianBlur stdDeviation="9" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g clipPath="url(#tsd-clip)" transform={`translate(${shakeX} ${shakeY})`}>
          {Array.from({ length: p.tiques }, (_, i) => {
            const passado = i <= tiqueAtual;
            const x = xDoTique(i);
            const h = i % 5 === 0 ? 30 : 18;
            return (
              <rect
                key={`t${i}`}
                x={x - 2}
                y={p.reguaY + 6}
                width={4}
                height={h}
                rx={2}
                fill={p.corRegua}
                opacity={passado ? 0.95 : 0.3}
              />
            );
          })}
          <rect
            x={regX0 - 14}
            y={p.reguaY - 3}
            width={p.reguaW + 28}
            height={6}
            rx={3}
            fill={p.corRegua}
            opacity={0.34}
          />
          <rect
            x={regX0 - 14}
            y={p.reguaY - 3}
            width={markX - regX0 + 14}
            height={6}
            rx={3}
            fill={p.corRegua}
            filter="url(#tsd-glow)"
          />

          <rect
            x={lajeX}
            y={lajeTopY}
            width={p.lajeW}
            height={p.lajeH}
            rx={8}
            fill={p.corCamada}
            opacity={0.09}
          />
          <rect
            x={lajeX}
            y={lajeTopY}
            width={p.lajeW}
            height={p.lajeH}
            rx={8}
            fill="none"
            stroke={p.corCamada}
            strokeWidth={4}
            opacity={0.92}
          />
          {[0.2, 0.4, 0.6, 0.8].map((f, i) => (
            <line
              key={`lw${i}`}
              x1={lajeX + p.lajeW * f}
              y1={lajeTopY + 12}
              x2={lajeX + p.lajeW * f}
              y2={p.reguaY - 12}
              stroke={p.corCamada}
              strokeWidth={2}
              opacity={0.2}
            />
          ))}
          <line
            x1={lajeX + 12}
            y1={lajeTopY + p.lajeH / 2}
            x2={lajeX + p.lajeW - 12}
            y2={lajeTopY + p.lajeH / 2}
            stroke={p.corCamada}
            strokeWidth={2}
            opacity={0.24}
          />

          <g transform={pilhaT}>
            {camadas.map((c) => {
              const br = brilhoDaCamada(c.i);
              const w = p.camadaW * c.sx;
              const x = cx - w / 2;
              return (
                <g key={`c${c.i}`} opacity={c.op}>
                  {c.blur > 1 && (
                    <rect
                      x={x + 10}
                      y={c.y}
                      width={w - 20}
                      height={c.blur + p.camadaH}
                      rx={4}
                      fill={p.corCamada}
                      opacity={0.2}
                    />
                  )}
                  <rect
                    x={x}
                    y={c.y}
                    width={w}
                    height={p.camadaH}
                    rx={3}
                    fill={p.corCamada}
                    opacity={0.2 + br * 0.55}
                  />
                  <rect
                    x={x}
                    y={c.y}
                    width={w}
                    height={p.camadaH}
                    rx={3}
                    fill="none"
                    stroke={p.corCamada}
                    strokeWidth={2.4}
                    opacity={0.7 + br * 0.3}
                    filter={br > 0.4 ? "url(#tsd-glow)" : undefined}
                  />
                </g>
              );
            })}
          </g>

          {smear > 2 && (
            <rect
              x={Math.min(xAnt, markX) - 4}
              y={p.reguaY - 8}
              width={Math.abs(markX - xAnt) + 8}
              height={16}
              rx={8}
              fill={p.corMarcador}
              opacity={0.42 * (1 - tSalto * 0.4)}
            />
          )}
          <g transform={`translate(${markX} ${p.reguaY}) scale(${arma})`} filter="url(#tsd-glow)">
            <circle r={18} fill={p.corMarcador} />
            <path d="M 0 -48 L 19 -20 L -19 -20 Z" fill={p.corMarcador} opacity={0.95} />
            <rect x={-3} y={-20} width={6} height={58} rx={3} fill={p.corMarcador} opacity={0.6} />
          </g>

          {dtPico >= 0 &&
            graos.map((g, i) =>
              g.op <= 0.01 ? null : (
                <circle
                  key={`g${i}`}
                  cx={g.x}
                  cy={g.y}
                  r={Math.max(2, g.r)}
                  fill={g.c}
                  opacity={g.op}
                  filter="url(#tsd-glowF)"
                />
              ),
            )}
        </g>
      </svg>

      {flash > 0.001 && (
        <div
          style={{
            position: "absolute",
            left: cx - p.raioFlash,
            top: cristaY - p.raioFlash,
            width: p.raioFlash * 2,
            height: p.raioFlash * 2,
            background: `radial-gradient(50% 50% at 50% 50%, ${p.corCamada}, transparent 66%)`,
            opacity: flash,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export const todoSantoDiaDefaults: Props = {
  durF: 72,
  impactFrame: 12,
  picoFrame: 66,
  aceleraFrame: 31,
  transparent: false,
  caixa: [0, 0, 1920, 1080],
  anchor: "center",
  fase: "cadencia",
  reguaY: 720,
  reguaW: 1400,
  tiques: 30,
  tiqueInicial: 4,
  passoLento: 3,
  passoRapido: 2,
  lajeW: 380,
  lajeH: 130,
  camadaW: 340,
  camadaH: 10,
  camadaPitch: 12,
  camadasIniciais: 3,
  entradaF: 5,
  quedaPx: 84,
  tetoQueda: 56,
  fagulhas: 14,
  spread: 60,
  shake: 5,
  pulso: 0.08,
  raioFlash: 260,
  fadeOutF: 4,
  fundo: KIN.bg,
  corRegua: KIN.gold,
  corMarcador: KIN.cyan,
  corCamada: KIN.gold,
  campoOp: 0.21,
};

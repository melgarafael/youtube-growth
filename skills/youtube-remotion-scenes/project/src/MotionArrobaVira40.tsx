import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { GlowDefs, KIN, OUT, SNAP, SUCK, clamp, useImpact } from "./fx";
import { Glifo } from "./glifosV2";
import { ARROBA_D, BlocoDeNotas, ChaveDente, Cunho, EstadoVao, Ficha, Fita } from "./fichasSupabase";
import { ScrimBox } from "./scrimBox";

export const arrobaVira40Schema = z.object({
  fase: z.enum(["b4-07", "b4-08"]),
  durF: z.number(),
  transparent: z.boolean(),
  impactFrame: z.number(),

  zonaX: z.number(), zonaY: z.number(), zonaW: z.number(), zonaH: z.number(),
  scrimOp: z.number(),
  fadeOutF: z.number(),

  rotulo: z.string(),
  rotuloPx: z.number(),
  corPeca: z.string(),
  corTrava: z.string(),
  corOk: z.string(),
});
export type ArrobaVira40Props = z.infer<typeof arrobaVira40Schema>;
export const arrobaVira40Defaults: ArrobaVira40Props = {
  fase: "b4-07",
  durF: 584,
  transparent: true,
  impactFrame: 481,
  zonaX: 300, zonaY: 760, zonaW: 780, zonaH: 240,
  scrimOp: 0.72,
  fadeOutF: 9,
  rotulo: "",
  rotuloPx: 34,
  corPeca: KIN.gold,
  corTrava: KIN.red,
  corOk: KIN.green,
};

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const p01 = (frame: number, f0: number, n: number, e = SUCK) =>
  interpolate(frame - f0, [0, n], [0, 1], { ...clamp, easing: e });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const MotionArrobaVira40: React.FC<ArrobaVira40Props> = ({
  fase, durF, transparent, impactFrame, zonaX, zonaY, zonaW, zonaH, scrimOp, fadeOutF,
  rotulo, rotuloPx, corPeca, corTrava, corOk,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = c01((durF - 1 - frame) / Math.max(1, fadeOutF));
  const imp = useImpact(frame, fps, impactFrame, { shake: 4, pulse: 0.1 });
  const G = "url(#av40-glow)";

  const scrim = (
    <ScrimBox x={zonaX} y={zonaY} w={zonaW} h={zonaH}
      fadeL={Math.round(zonaW * 0.24)} fadeR={Math.round(zonaW * 0.24)}
      fadeT={Math.round(zonaH * 0.22)} fadeB={Math.round(zonaH * 0.28)}
      op={scrimOp * fade} />
  );

  if (fase === "b4-07") {
    const nasce = p01(frame, 0, 6, OUT);
    const FX0 = 340, FW = 660, FY = 870, FH = 40, VAOW = 80;
    const vaoCx = FX0 + FW * 0.515;

    let estadoVao: EstadoVao = "vazio";
    if (frame >= 12 && frame < 39) estadoVao = "piscando";
    else if (frame >= 326 && frame < 559) estadoVao = "travada";
    else if (frame >= 102) estadoVao = "chave";
    const cresce = interpolate(frame, [12, 20], [0, 4], clamp);

    const risco = interpolate(frame - 39, [0, 6, 12, 17], [0, 1, 1, 0], clamp);

    const desce1 = p01(frame, 102, 8, SNAP) * 0.55;
    const desce2 = p01(frame, 171, 32, OUT) * 0.2;
    const tenta = frame >= 326 && frame < 340
      ? Math.sin((frame - 326) * 1.35) * 4 * (1 - (frame - 326) / 14)
      : 0;
    const descida = desce1 + desce2;
    const arroba = p01(frame, 311, 9, SNAP);
    const travada = frame >= 326 && frame < 559;

    const cilindro = interpolate(frame - 118, [0, 6, 24, 30], [0, 1, 1, 0.55], clamp);
    const fio = p01(frame, 124, 10, OUT) * (frame < 160 ? 1 : 0.5);

    const desceCunho = p01(frame, 414, 13, SUCK);
    const bate = p01(frame, impactFrame, 4, SNAP);
    const cunhoY = lerp(790, 830, desceCunho) + 8 * bate;
    const cunhoBlur = Math.max(0, (1 - Math.abs(desceCunho - 0.5) * 2) * 5);
    const fagulhas = frame >= 539 && frame < 555;

    return (
      <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
        {scrim}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}
          opacity={fade}
          transform={`translate(${imp.shakeX + (travada ? tenta * 0.4 : 0)},${imp.shakeY})`}>
          <defs><GlowDefs id="av40-glow" std={3.2} /></defs>

          {cilindro > 0.02 ? (
            <g opacity={cilindro * nasce}>
              <Glifo nome="cilindrobanco" cor={KIN.cyan} tam={32} x={330} y={790} peso={2} filtro={G} />
            </g>
          ) : null}
          {fio > 0.02 ? (
            <line x1={330} y1={806} x2={330 + (vaoCx - 34 - 330) * fio} y2={806 + (826 - 806) * fio}
              stroke={KIN.cyan} strokeWidth={1.6} strokeOpacity={0.7} strokeLinecap="round" />
          ) : null}

          <Fita x0={FX0} y={FY} w={FW} h={FH} p={nasce} celulas={4}
            vao={{ estado: estadoVao, w: VAOW + cresce, fx: 0.515 }}
            plugue={nasce} cor={corPeca} op={1} glow={G} />

          {risco > 0.02 ? (
            <line x1={vaoCx - VAOW / 2} y1={FY + FH * 0.38} x2={vaoCx + VAOW / 2} y2={FY - FH * 0.38}
              stroke={corTrava} strokeWidth={3} strokeLinecap="round" opacity={risco} />
          ) : null}

          {descida > 0.001 ? (
            <ChaveDente x={vaoCx} y={FY} tam={60} descida={descida} arroba={arroba}
              travada={travada} tremor={tenta} cor={corPeca} glow={G} />
          ) : null}

          {arroba > 0.02 ? (
            <g opacity={arroba}>
              <line x1={vaoCx + 12} y1={FY - 2} x2={870 - 40} y2={812 + 26} stroke={corPeca}
                strokeWidth={1.4} strokeOpacity={0.5} />
              <line x1={vaoCx + 12} y1={FY + 10} x2={870 - 40} y2={812 + 40} stroke={corPeca}
                strokeWidth={1.4} strokeOpacity={0.5} />
              <circle cx={870} cy={812} r={46 * Math.min(1, arroba * 1.2)} fill={KIN.bg} fillOpacity={0.9}
                stroke={travada ? corTrava : corPeca} strokeWidth={2.4} filter={G} />
              <g transform={`translate(${870 - 27} ${812 - 27}) scale(2.25)`}>
                <path d={ARROBA_D} fill="none" stroke={travada ? corTrava : corPeca} strokeWidth={2.4}
                  strokeLinecap="round" strokeLinejoin="round" filter={G} />
              </g>
            </g>
          ) : null}

          {desceCunho > 0.01 ? (
            <g filter={cunhoBlur > 0.3 ? "url(#av40-mb)" : undefined}>
              <defs>
                <filter id="av40-mb" x="-40%" y="-60%" width="180%" height="220%">
                  <feGaussianBlur stdDeviation={`0.4 ${cunhoBlur}`} />
                </filter>
              </defs>
              <Cunho x={vaoCx} y={cunhoY} tam={64} cor={corPeca} op={c01(desceCunho * 4)} glow={G} />
            </g>
          ) : null}

          {fagulhas
            ? Array.from({ length: 6 }, (_, i) => {
                const t = ((frame - 539) % 8) / 8;
                const a = (i / 6) * Math.PI + Math.PI * 0.15;
                return (
                  <circle key={i} cx={vaoCx + Math.cos(a) * (10 + 26 * t)} cy={FY - 6 - Math.sin(a) * (8 + 18 * t)}
                    r={3 * (1 - t)} fill={corPeca} opacity={0.9 * (1 - t)} />
                );
              })
            : null}

          <BlocoDeNotas x={1010} y={820} w={60} h={140} marcas={3} p={nasce} cor={corPeca} op={0.9} glow={G} />
        </svg>
        <AbsoluteFill style={{
          background: `radial-gradient(26% 34% at ${(vaoCx / 1920) * 100}% 80%, rgba(255,194,75,${imp.flash * fade}), transparent 62%)`,
          mixBlendMode: "screen", pointerEvents: "none",
        }} />
      </AbsoluteFill>
    );
  }

  const chega = p01(frame, 0, 8, SUCK);
  const FX0 = 1128, FW = 324, FY = 848, FH = 34, VAOW = 62;
  const vaoCx = FX0 + FW * 0.5;
  const dx = lerp(-120, 0, chega);

  const levanta = p01(frame, 12, 6, SNAP);
  const cunhoY = 806 - 30 * levanta - 10 * Math.max(0, 1 - Math.abs(levanta - 0.7) * 4);
  const entra = p01(frame, 35, 7, SNAP);
  const anel = p01(frame, 35, 12, OUT);
  const passou = frame >= 35;

  const estadoVao: EstadoVao = passou ? "verde" : "travada";
  const descida = 0.62 + 0.24 * entra;

  const fichaP = (i: number) => p01(frame, 89 + i * 2, 6, SNAP);
  const voa = (i: number) => p01(frame, 118 + Math.round(i * 2.4), 12, SUCK);
  const alvo = { x: 1405, y: 936 };
  const XS = [1148, 1204, 1260, 1332];
  const fechaCapa = p01(frame, 162, 9, OUT);
  const lacre = p01(frame, 171, 5, SNAP);
  const pulsaBloco = frame >= 193 && frame < 211 ? 0.06 * Math.sin(((frame - 193) / 9) * Math.PI * 2) : 0;
  const contraiFita = 1 - c01(p01(frame, 97, 6, OUT));

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      {scrim}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}
        opacity={fade} transform={`translate(${imp.shakeX},${imp.shakeY})`}>
        <defs><GlowDefs id="av40-glow" std={3.2} /></defs>

        <g transform={`translate(${dx} 0)`} opacity={c01(chega * 2)}>
          {contraiFita > 0.02 ? (
            <g opacity={contraiFita}>
              <Fita x0={FX0} y={FY} w={FW} h={FH} p={1} celulas={4}
                vao={{ estado: estadoVao, w: VAOW, fx: 0.5 }} plugue={1} cor={corPeca} glow={G} />
              <ChaveDente x={vaoCx} y={FY} tam={44} descida={descida} arroba={1}
                travada={!passou} recunhada={passou} cor={corPeca} glow={G} />
            </g>
          ) : null}
          {anel > 0.01 && anel < 1 ? (
            <circle cx={vaoCx} cy={FY} r={10 + 50 * anel} fill="none" stroke={corOk} strokeWidth={2.6}
              opacity={0.7 * (1 - anel)} />
          ) : null}
          {levanta < 1 || frame < 30 ? (
            <Cunho x={vaoCx} y={cunhoY} tam={54} cor={corPeca} op={c01(1 - p01(frame, 26, 8, OUT))} glow={G} />
          ) : null}
        </g>

        {[0, 1, 2, 3].map((i) => {
          const p = fichaP(i);
          const v = voa(i);
          if (p <= 0.01 || v >= 0.999) return null;
          const x = lerp(XS[i]!, alvo.x, v);
          const y = lerp(776, alvo.y, v) - 40 * Math.sin(Math.PI * v);
          const tipo = (["pino", "chaveVazada", "chaveMestra", "fita"] as const)[i]!;
          return (
            <Ficha key={i} x={x} y={y} tam={i === 3 ? 46 : 40} conteudo={tipo}
              p={p * (1 - v * 0.7)} aceso={v > 0.02 ? 0.6 : 0.2} cor={corPeca}
              op={(1 - c01((v - 0.75) * 4))} glow={G} />
          );
        })}

        <BlocoDeNotas x={1360} y={880} w={90} h={112}
          marcas={[0, 1, 2, 3].filter((i) => voa(i) > 0.7).length}
          p={c01(chega * 2)} fecha={fechaCapa} lacre={lacre}
          pisca={[0, 1, 2, 3].some((i) => voa(i) > 0.7 && voa(i) < 0.85) ? 1 : 0}
          cor={corPeca} glow={G} />
        {pulsaBloco !== 0 ? (
          <rect x={1360 - 90 * pulsaBloco} y={880 - 112 * pulsaBloco} width={90 * (1 + 2 * pulsaBloco)}
            height={112 * (1 + 2 * pulsaBloco)} rx={8} fill="none" stroke={corPeca} strokeWidth={2}
            opacity={0.5} />
        ) : null}

        {rotulo && levanta > 0.35 && contraiFita > 0.05 ? (
          <text x={vaoCx + dx} y={FY - 62} textAnchor="middle" dominantBaseline="central"
            fontFamily="Inter, system-ui, sans-serif" fontWeight={800} fontSize={rotuloPx}
            fill={corPeca} opacity={c01((levanta - 0.35) * 3) * contraiFita}
            style={{ paintOrder: "stroke", stroke: "#0B0D12", strokeWidth: 6, strokeLinejoin: "round" }}>
            {rotulo}
          </text>
        ) : null}
      </svg>
      <AbsoluteFill style={{
        background: `radial-gradient(24% 30% at ${((vaoCx + dx) / 1920) * 100}% 79%, rgba(255,194,75,${imp.flash * fade}), transparent 62%)`,
        mixBlendMode: "screen", pointerEvents: "none",
      }} />
    </AbsoluteFill>
  );
};

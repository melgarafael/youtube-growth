import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { GlowDefs, KIN, OUT, SNAP, SUCK, clamp, useImpact } from "./fx";
import { Glifo } from "./glifosV2";
import { Chao, Laje, LajeDefs, ModuloSistema, MORTO, Onda, TileCliente, lajeGeo } from "./lajeVps";
import { ScrimBox } from "./scrimBox";

export const vpsPoeNoArSchema = z.object({
  durF: z.number(), transparent: z.boolean(), impactFrame: z.number(),
  zonaX: z.number(), zonaY: z.number(), zonaW: z.number(), zonaH: z.number(),
  lajeCx: z.number(), lajeY: z.number(), lajeW: z.number(),
  clientesX: z.number(), cliente1Y: z.number(), cliente2Y: z.number(), cliente3Y: z.number(),
  scrimOp: z.number(), fadeOutF: z.number(),
  rotulo: z.string(), rotuloPx: z.number(),
  corPeca: z.string(), corPulso: z.string(), corOk: z.string(),
});
export type VpsPoeNoArProps = z.infer<typeof vpsPoeNoArSchema>;
export const vpsPoeNoArDefaults: VpsPoeNoArProps = {
  durF: 301, transparent: true, impactFrame: 20,
  zonaX: 0, zonaY: 0, zonaW: 440, zonaH: 520,
  lajeCx: 150, lajeY: 440, lajeW: 260,
  clientesX: 360, cliente1Y: 200, cliente2Y: 310, cliente3Y: 420,
  scrimOp: 0.74, fadeOutF: 8,
  rotulo: "VPS", rotuloPx: 44,
  corPeca: KIN.gold, corPulso: KIN.cyan, corOk: KIN.green,
};

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const p01 = (f: number, f0: number, n: number, e = SUCK) =>
  interpolate(f - f0, [0, n], [0, 1], { ...clamp, easing: e });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const SANS = "Inter, system-ui, sans-serif";

export const MotionVpsPoeNoAr: React.FC<VpsPoeNoArProps> = ({
  durF, transparent, impactFrame, zonaX, zonaY, zonaW, zonaH, lajeCx, lajeY, lajeW,
  clientesX, cliente1Y, cliente2Y, cliente3Y, scrimOp, fadeOutF, rotulo, rotuloPx,
  corPeca, corPulso, corOk,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = c01((durF - 1 - frame) / Math.max(1, fadeOutF));
  const imp = useImpact(frame, fps, impactFrame, { shake: 4, pulse: 0.12 });
  const G = "url(#vps-glow)";
  const CLIS = [cliente1Y, cliente2Y, cliente3Y];

  const draw = p01(frame, 0, 8, OUT);
  const cai = p01(frame, 12, 8, SUCK);
  const acende = p01(frame, 70, 10, OUT);
  const boia = (hz: number, fase = 0) => 3 * Math.sin((frame / 30) * hz * Math.PI * 2 + fase);
  const sobe = 12 * acende + (acende > 0.5 ? boia(0.7) : 0);
  const rot = p01(frame, 72, 6, OUT);
  const interro = p01(frame, 111, 6, SNAP);
  const dissolve = p01(frame, 145, 10, OUT);
  const pulsaLaje = frame >= 222 && frame < 236 ? 0.06 * Math.sin(((frame - 222) / 14) * Math.PI) : 0;
  const entrega = (i: number) => p01(frame, 259 + i * 3, 16, SUCK);
  const moeda = (i: number) => interpolate(frame - (273 + i * 3), [0, 5, 14], [0, 1, 0], clamp);
  const aceso = (i: number) => p01(frame, 287 + i * 2, 6, SNAP);

  const g = lajeGeo(lajeCx, lajeY - sobe, lajeW, { h: 22 });
  const modBaseY = g.y - 0;
  const modY = lerp(g.y - 190, modBaseY, cai);
  const modCx = g.centro.x;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox x={zonaX} y={zonaY} w={zonaW} h={zonaH} fadeL={0} fadeT={0} fadeR={90} fadeB={100}
        op={scrimOp * fade} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }} opacity={fade}
        transform={`translate(${imp.shakeX},${imp.shakeY})`}>
        <LajeDefs id="vps" />
        <Chao x0={30} x1={290} y={lajeY + 42} p={draw} op={0.5} />

        {CLIS.map((y, i) => (
          <TileCliente key={i} x={clientesX} y={y} tam={56} glifo="celular"
            aceso={aceso(i)} p={draw} cor={MORTO} corAceso={corOk} op={0.2 + 0.8 * aceso(i)} glow={G} />
        ))}

        {[0, 1, 2].map((i) => {
          const t = ((frame - (244 + i * 3)) % 22) / 22;
          return frame >= 244 + i * 3 && frame < 244 + 44 && t >= 0 ? (
            <Onda key={i} x={modCx} y={modY - 40} r0={30} r1={110} t={t} cor={corPulso} sw={2.4} opMax={0.55} />
          ) : null;
        })}

        <g transform={`translate(${modCx} ${g.y}) scale(${1 + pulsaLaje}) translate(${-modCx} ${-g.y})`}>
          <Laje g={g} p={draw} estado={acende > 0.4 ? "solida" : "fantasma"}
            costura={acende * (0.7 + 0.3 * Math.sin(frame / 6))} corCostura={corPulso}
            cor={acende > 0.4 ? corPeca : MORTO} sombra={acende * 0.5} yChao={lajeY + 42} op={1} />
          {cai > 0.005 ? (
            <ModuloSistema x={modCx} y={modY} w={120} h={74}
              estado={acende > 0.4 ? "solido" : "fantasma"} whats={acende}
              pulso={1 + imp.pulse} p={1} cor={acende > 0.4 ? corPeca : MORTO}
              op={c01(cai * 3)} glow={G} />
          ) : null}
        </g>

        {interro > 0.01 && dissolve < 0.999 ? (
          <g opacity={interro * (1 - dissolve)}
            transform={`translate(${modCx} ${modY - 114}) rotate(${frame >= 111 && frame < 135 ? 9 * Math.sin((frame - 111) * 0.5) : 0})`}>
            <Glifo nome="desconhecido" cor={corPulso} tam={46} peso={2.2} filtro={G} />
          </g>
        ) : null}
        {dissolve > 0.02 && dissolve < 1
          ? Array.from({ length: 7 }, (_, i) => {
              const a = (i / 7) * Math.PI * 2;
              return <circle key={i} cx={modCx + Math.cos(a) * 40 * dissolve}
                cy={modY - 114 + Math.sin(a) * 40 * dissolve} r={3 * (1 - dissolve)}
                fill={corPulso} opacity={0.8 * (1 - dissolve)} />;
            })
          : null}

        {CLIS.map((y, i) => {
          const p = entrega(i);
          if (p <= 0.01 || p >= 0.999) return null;
          const x = lerp(modCx, clientesX, p);
          const yy = lerp(modY - 30, y, p) - 46 * Math.sin(Math.PI * p);
          return (
            <g key={i} opacity={0.95} filter={p < 0.9 ? "url(#vps-mb)" : undefined}>
              <ModuloSistema x={x} y={yy} w={36} h={22} p={1} cor={corPeca} op={1} />
            </g>
          );
        })}
        <defs>
          <filter id="vps-mb" x="-40%" y="-60%" width="180%" height="220%">
            <feGaussianBlur stdDeviation="3.4 0.6" />
          </filter>
        </defs>
        {CLIS.map((y, i) => {
          const m = moeda(i);
          if (m <= 0.02) return null;
          const t = c01((frame - (273 + i * 3)) / 14);
          return (
            <g key={i} opacity={m}
              transform={`translate(${lerp(clientesX, modCx, t)} ${lerp(y, modY - 20, t) - 34 * Math.sin(Math.PI * t)})`}>
              <Glifo nome="moeda" cor={corPeca} tam={26} peso={2} filtro={G} />
            </g>
          );
        })}

        {rot > 0.02 ? (
          <text x={g.centro.x} y={g.yf + 44} textAnchor="middle" dominantBaseline="central"
            fontFamily={SANS} fontWeight={800} fontSize={rotuloPx} fill={corPeca} opacity={rot}
            style={{ paintOrder: "stroke", stroke: "#0B0D12", strokeWidth: 7, strokeLinejoin: "round" }}>
            {rotulo}
          </text>
        ) : null}
      </svg>
      <AbsoluteFill style={{
        background: `radial-gradient(18% 22% at 8% 40%, rgba(255,194,75,${imp.flash * fade}), transparent 62%)`,
        mixBlendMode: "screen", pointerEvents: "none",
      }} />
    </AbsoluteFill>
  );
};

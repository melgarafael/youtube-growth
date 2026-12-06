import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, countUp, Flash, KIN, OUT, Ricochet, SNAP, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const brl = (v: number, casas = 0) =>
  v.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });

export const margemSchema = z.object({
  labelCliente: z.string().default("O CLIENTE PAGARIA"),
  valorCliente: z.number().default(1000),
  labelCusto: z.string().default("VOCÊ PAGA"),
  valorCusto: z.number().default(29.90),
  rodape: z.string().default("e cabem VÁRIOS clientes na mesma VPS"),
  clientes: z.number().default(5),
  impactFrame: z.number().default(52),
  durF: z.number().default(140),
  color: z.string().default(KIN.green),
  custoColor: z.string().default(KIN.gold),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("center"),
});
type Props = z.infer<typeof margemSchema>;

export const MotionMargem: React.FC<Props> = ({
  labelCliente, valorCliente, labelCusto, valorCusto, rodape, clientes,
  impactFrame, durF, color, custoColor, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.6 : 3.0, pulse: 0.09,
  });
  const op = interpolate(frame, [1, 8, durF - 10, durF - 2], [0, 1, 1, 0], clamp);

  const vc = countUp(frame, 8, 26, valorCliente);
  const vk = countUp(frame, 14, 26, valorCusto);
  const casasCusto = Number.isInteger(valorCusto) ? 0 : 2;

  const replica = interpolate(frame - impactFrame, [0, 22], [0, 1], { ...clamp, easing: OUT });

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        fontFamily: SANS,
        opacity: op,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`,
        justifyContent: atTop ? "flex-start" : "center",
        alignItems: "center",
        paddingTop: atTop ? 50 : 0,
      }}
    >
      {!transparent && <Vignette color={color} />}

      <div style={{
        display: "flex", flexDirection: "column", alignItems: "center", gap: 34,

        transform: `scale(${atTop ? 0.6 : 1})`, transformOrigin: "top center",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 46 }}>
          <Valor atTop={atTop} label={labelCliente} valor={`R$ ${brl(vc)}`} sufixo="/mês"
                 cor={color} frame={frame} fps={fps} delay={4} grande />
          <div style={{
            color: "#fff", fontWeight: 800, fontSize: 44, opacity: 0.45, letterSpacing: 2,
            transform: `translateY(-4px)`,
          }}>vs</div>
          <Valor atTop={atTop} label={labelCusto} valor={`R$ ${brl(vk, casasCusto)}`} sufixo="/mês"
                 cor={custoColor} frame={frame} fps={fps} delay={10} />
        </div>

        <div style={{ display: "flex", gap: 18, height: 118, alignItems: "flex-end" }}>
          {Array.from({ length: clientes }, (_, i) => {
            const p = spring({
              frame: frame - impactFrame - i * 4, fps,
              config: { damping: 12, mass: 0.4, stiffness: 220 },
            });
            const v = i === 0 ? 1 : interpolate(p, [0, 1], [0, 1], clamp);
            return (
              <div key={i} style={{
                width: 150, height: 104, borderRadius: 14,
                display: "flex", alignItems: "center", justifyContent: "center",
                border: `3px solid ${color}`,
                background: `linear-gradient(160deg, ${color}22, ${color}07)`,
                boxShadow: `0 0 26px ${color}66`,
                color: "#fff", fontWeight: 800, fontSize: atTop ? 47 : 26, letterSpacing: 1,
                opacity: v,
                transform: `translateY(${interpolate(v, [0, 1], [30, 0])}px)
                            scale(${interpolate(v, [0, 0.6, 1], [0.7, 1.06, 1])})`,
              }}>
                CLIENTE
              </div>
            );
          })}
        </div>

        {atTop ? null : (
          <div style={{
            color: color, fontWeight: 800, fontSize: 40, letterSpacing: 0.6, textAlign: "center",
            opacity: interpolate(frame - impactFrame, [6, 18], [0, 1], clamp),
            transform: `scale(${interpolate(
              interpolate(frame - impactFrame, [6, 18], [0, 1], { ...clamp, easing: SNAP }),
              [0, 1], [0.94, 1])})`,
          }}>
            {rodape}
          </div>
        )}
      </div>

      <div style={{ position: "absolute", left: "50%", top: atTop ? "38%" : "58%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
          colors={[color, custoColor]} spread={atTop ? 90 : 175} count={14} />
      </div>
      <Flash opacity={flash} color={color} at="50% 52%" />
    </AbsoluteFill>
  );
};

const Valor: React.FC<{
  label: string; valor: string; sufixo: string; cor: string;
  frame: number; fps: number; delay: number; grande?: boolean; atTop?: boolean;
}> = ({ label, valor, sufixo, cor, frame, fps, delay, grande, atTop }) => {
  const nasce = spring({ frame: frame - delay, fps, config: { damping: 13, mass: 0.5, stiffness: 190 } });
  const vis = interpolate(nasce, [0, 1], [0, 1], clamp);
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
      padding: "26px 40px", borderRadius: 20,
      border: `3px solid ${cor}`,
      background: `linear-gradient(160deg, ${cor}1E, ${cor}07)`,
      boxShadow: `0 0 32px ${cor}66, inset 0 0 24px ${cor}12`,
      opacity: vis,
      transform: `translateY(${interpolate(nasce, [0, 1], [24, 0])}px)
                  scale(${interpolate(nasce, [0, 0.6, 1], [0.88, 1.04, 1])})`,
    }}>
      <div style={{ color: cor, fontWeight: 800, fontSize: atTop ? 49 : 26, letterSpacing: atTop ? 1.4 : 3 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, whiteSpace: "nowrap" }}>
        <div style={{ color: "#fff", fontWeight: 800, fontSize: grande ? 118 : 92, lineHeight: 1 }}>
          {valor}
        </div>
        <div style={{ color: "#fff", opacity: 0.66, fontWeight: 800, fontSize: atTop ? 49 : 34 }}>{sufixo}</div>
      </div>
    </div>
  );
};

export const margemDefaults: Props = {
  labelCliente: "O CLIENTE PAGARIA",
  valorCliente: 1000,
  labelCusto: "VOCÊ PAGA",
  valorCusto: 29.90,
  rodape: "e cabem VÁRIOS clientes na mesma VPS",
  clientes: 5,
  impactFrame: 52,
  durF: 140,
  color: KIN.green,
  custoColor: KIN.gold,
  anchor: "center",
};

export const calcMargem = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 140)),
});

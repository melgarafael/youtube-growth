import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { GlowDefs, KIN, OUT, SNAP, SUCK, clamp, useImpact } from "./fx";
import { Glifo } from "./glifosV2";
import { ScrimBox } from "./scrimBox";

export const inscreverSinoSchema = z.object({
  durF: z.number(), transparent: z.boolean(), impactFrame: z.number(),
  zonaX: z.number(), zonaY: z.number(), zonaW: z.number(), zonaH: z.number(),
  botaoX: z.number(), botaoY: z.number(), botaoW: z.number(), botaoH: z.number(),
  scrimOp: z.number(), fadeOutF: z.number(),
  rotulo: z.string(), rotuloPx: z.number(),
  corBotao: z.string(), corTexto: z.string(), corPulso: z.string(),
});
export type InscreverSinoProps = z.infer<typeof inscreverSinoSchema>;
export const inscreverSinoDefaults: InscreverSinoProps = {
  durF: 167, transparent: true, impactFrame: 29,
  zonaX: 40, zonaY: 720, zonaW: 340, zonaH: 210,
  botaoX: 60, botaoY: 760, botaoW: 300, botaoH: 72,
  scrimOp: 0.72, fadeOutF: 9,
  rotulo: "Inscrever-se", rotuloPx: 34,
  corBotao: KIN.red, corTexto: KIN.paper, corPulso: KIN.gold,
};

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const p01 = (f: number, f0: number, n: number, e = SUCK) =>
  interpolate(f - f0, [0, n], [0, 1], { ...clamp, easing: e });
const SANS = "Inter, system-ui, sans-serif";

export const MotionInscreverSino: React.FC<InscreverSinoProps> = ({
  durF, transparent, impactFrame, zonaX, zonaY, zonaW, zonaH, botaoX, botaoY, botaoW, botaoH,
  scrimOp, fadeOutF, rotulo, rotuloPx, corBotao, corTexto, corPulso,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = c01((durF - 1 - frame) / Math.max(1, fadeOutF));
  const imp = useImpact(frame, fps, impactFrame, { shake: 2.4, pulse: 0.12 });
  const G = "url(#cta-glow)";

  const desenha = p01(frame, 12, 6, OUT);
  const cursor = p01(frame, 23, 7, SUCK);
  const afunda = interpolate(frame - impactFrame, [0, 2, 7], [0, 4, 0], { ...clamp, easing: SNAP });
  const enche = p01(frame, impactFrame, 6, OUT);
  const sino = p01(frame, 66, 7, SNAP);
  const balanco = frame >= 68 && frame < 80 ? 14 * Math.sin((frame - 68) * 1.6) * (1 - (frame - 68) / 12) : 0;
  const anelSino = interpolate(frame - 68, [0, 12], [0, 1], clamp);
  const polegar = p01(frame, 103, 7, SNAP);
  const ricPol = interpolate(frame - 108, [0, 3, 7], [0, -0.1, 0], clamp);
  const respira = frame >= 120 ? 1 + 0.02 * Math.sin(((frame - 120) / 30) * Math.PI) : 1;

  const bx = botaoX, by = botaoY + afunda, bw = botaoW, bh = botaoH;
  const r = bh / 2;
  const d = `M${bx + r} ${by} H${bx + bw - r} A${r} ${r} 0 0 1 ${bx + bw - r} ${by + bh} H${bx + r} A${r} ${r} 0 0 1 ${bx + r} ${by} Z`;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox x={zonaX} y={zonaY} w={zonaW} h={zonaH} fadeL={40} fadeR={70} fadeT={50} fadeB={60}
        op={scrimOp * fade} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }} opacity={fade}
        transform={`translate(${imp.shakeX},${imp.shakeY})`}>
        <defs><GlowDefs id="cta-glow" std={3.4} /></defs>
        <g transform={`translate(${bx + bw / 2} ${by + bh / 2}) scale(${respira * (1 + imp.pulse)}) translate(${-bx - bw / 2} ${-by - bh / 2})`}>
          <path d={d} fill={corBotao} fillOpacity={0.1 + 0.85 * enche} stroke={corBotao} strokeWidth={3}
            pathLength={1000} strokeDasharray={desenha < 0.999 ? 1000 : undefined}
            strokeDashoffset={desenha < 0.999 ? 1000 * (1 - desenha) : undefined} filter={G} />
          {desenha > 0.8 ? (
            <text x={bx + bw / 2} y={by + bh / 2 + 2} textAnchor="middle" dominantBaseline="central"
              fontFamily={SANS} fontWeight={800} fontSize={rotuloPx} fill={corTexto}
              opacity={c01((desenha - 0.8) * 5)}
              style={{ paintOrder: "stroke", stroke: "#0B0D12", strokeWidth: 5, strokeLinejoin: "round" }}>
              {rotulo}
            </text>
          ) : null}
        </g>
        {cursor > 0.01 && frame < impactFrame + 26 ? (
          <g transform={`translate(${360 - 70 * cursor} ${740 + 42 * cursor})`} opacity={1 - c01((frame - impactFrame - 14) / 12)}>
            <Glifo nome="cursor" cor={corTexto} tam={36} peso={2} filtro={G} />
          </g>
        ) : null}
        {sino > 0.01 ? (
          <g opacity={sino}>
            {anelSino > 0.01 && anelSino < 1 ? (
              <circle cx={110} cy={885} r={30 + 34 * anelSino} fill="none" stroke={corTexto}
                strokeWidth={2} opacity={0.55 * (1 - anelSino)} />
            ) : null}
            <g transform={`translate(110 885) rotate(${balanco}) scale(${Math.min(1, sino)})`}>
              <Glifo nome="sino" cor={corTexto} tam={56} peso={2.1} filtro={G} />
            </g>
          </g>
        ) : null}
        {polegar > 0.01 ? (
          <g transform={`translate(250 885) scale(${Math.min(1.1, polegar) * (1 + ricPol)})`} opacity={polegar}>
            <Glifo nome="polegar" cor={corTexto} tam={56} peso={2.1} filtro={G} />
            {frame >= 103 && frame < 118 ? (
              <circle cx={0} cy={0} r={26 + 22 * ((frame - 103) / 15)} fill="none" stroke={corPulso}
                strokeWidth={2.2} opacity={0.7 * (1 - (frame - 103) / 15)} />
            ) : null}
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { GlowDefs, KIN, OUT, SNAP, SUCK, clamp, useImpact } from "./fx";
import { Camara, Caixa, Laje, LajeDefs, ModuloSistema, lajeGeo } from "./lajeVps";
import { ScrimBox } from "./scrimBox";

export const dockerEmpacotaSchema = z.object({
  durF: z.number(), transparent: z.boolean(), impactFrame: z.number(),
  zonaX: z.number(), zonaY: z.number(), zonaW: z.number(), zonaH: z.number(),
  cx: z.number(),
   pecasY: z.number(),
   lajeY: z.number(),
  camaraH: z.number(),
  scrimOp: z.number(), fadeOutF: z.number(),
  rotulo: z.string(), rotuloPx: z.number(),
  corPeca: z.string(), corPulso: z.string(),
});
export type DockerEmpacotaProps = z.infer<typeof dockerEmpacotaSchema>;
export const dockerEmpacotaDefaults: DockerEmpacotaProps = {
  durF: 253, transparent: true, impactFrame: 21,
  zonaX: 1450, zonaY: 0, zonaW: 470, zonaH: 360,
  cx: 1685, pecasY: 130, lajeY: 330, camaraH: 150,
  scrimOp: 0.7, fadeOutF: 9,
  rotulo: "Docker", rotuloPx: 40,
  corPeca: KIN.gold, corPulso: KIN.cyan,
};

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const p01 = (f: number, f0: number, n: number, e = SUCK) =>
  interpolate(f - f0, [0, n], [0, 1], { ...clamp, easing: e });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const SANS = "Inter, system-ui, sans-serif";

export const MotionDockerEmpacota: React.FC<DockerEmpacotaProps> = ({
  durF, transparent, impactFrame, zonaX, zonaY, zonaW, zonaH, cx, pecasY, lajeY, camaraH,
  scrimOp, fadeOutF, rotulo, rotuloPx, corPeca, corPulso,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = c01((durF - 1 - frame) / Math.max(1, fadeOutF));
  const imp = useImpact(frame, fps, impactFrame, { shake: 3, pulse: 0.12 });
  const G = "url(#dk-glow)";

  const solta = frame < 21;

  const bal = (fa: number) => (solta ? 3 * Math.sin((frame / 30) * 0.9 * Math.PI * 2 + fa) : 0);
  const desenhaCaixa = p01(frame, 12, 9, OUT);
  const tampa = p01(frame, impactFrame, 5, SNAP);
  const comprime = p01(frame, 100, 6, OUT);
  const lacre = p01(frame, 114, 5, SNAP);
  const sobeCamara = p01(frame, 141, 12, SUCK);
  const desceCaixa = p01(frame, 167, 12, SUCK);
  const impPouso = useImpact(frame, fps, 179, { shake: 2, pulse: 0.1 });
  const pulsaDocker = frame >= 218 && frame < 232 ? 0.06 * Math.sin(((frame - 218) / 14) * Math.PI) : 0;
  const rot = interpolate(frame - 218, [0, 4, 44, 53], [0, 1, 1, 0], clamp);
  const piso = p01(frame, 227, 8, OUT);

  const noAr = 10 * desceCaixa;
  const g = lajeGeo(cx, lajeY - noAr, 240, { h: 24 });
  const camaraTopo = g.y - camaraH;
  const caixaBaseFora = pecasY + 55;
  const caixaBase = lerp(caixaBaseFora, g.y - 2, desceCaixa);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox x={zonaX} y={zonaY} w={zonaW} h={zonaH} fadeL={90} fadeR={40} fadeT={0} fadeB={80}
        op={scrimOp * fade} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }} opacity={fade}
        transform={`translate(${imp.shakeX + impPouso.shakeX},${imp.shakeY + impPouso.shakeY})`}>
        <LajeDefs id="dk" />
        <defs><GlowDefs id="dk-glow" std={3.2} /></defs>

        {sobeCamara > 0.01 ? (
          <g opacity={c01(sobeCamara * 2)} transform={`translate(0 ${lerp(120, 0, sobeCamara)})`}>
            <Camara x={cx} y={g.y} w={240} h={camaraH} p={sobeCamara} cor={corPulso} op={1} />
            <Laje g={g} p={sobeCamara} estado="solida"
              costura={desceCaixa * (0.7 + 0.3 * Math.sin(frame / 6))} corCostura={corPulso}
              cor={corPeca} op={1} />
            {piso > 0.01 ? (
              <line x1={cx - 118} y1={g.y - 1} x2={cx - 118 + 236 * piso} y2={g.y - 1}
                stroke={corPeca} strokeWidth={3} filter={G} opacity={0.95} />
            ) : null}
          </g>
        ) : null}

        <g transform={`translate(${cx} ${caixaBase}) scale(${1 + pulsaDocker}) translate(${-cx} ${-caixaBase})`}>
          <g opacity={desceCaixa > 0.02 ? 0.85 : 1}>
            <ModuloSistema x={cx} y={caixaBase - 34 + bal(0)} w={112} h={62} p={1} cor={corPeca}
              pulso={1 + imp.pulse * 0.5} op={1} glow={G} />
            {[-1, 1].map((s) => (
              <rect key={s} x={cx + s * 66 - 20} y={caixaBase - 108 + bal(s) + (s > 0 ? 8 : 0)}
                width={40} height={40} rx={5} fill={corPeca} fillOpacity={0.1}
                stroke={corPeca} strokeWidth={2.2} opacity={desenhaCaixa > 0.9 ? 0.85 : 1} />
            ))}
          </g>
          {desenhaCaixa > 0.01 ? (
            <Caixa x={cx} y={caixaBase} w={200} h={130} p={desenhaCaixa} tampa={tampa}
              lacre={lacre} compressao={comprime} corLacre={corPulso} cor={corPeca}
              brilho={lacre > 0.9 && frame < 130 ? ((frame - 114) % 16) / 16 : -1}
              op={1} glow={G} />
          ) : null}
        </g>

        {rot > 0.02 ? (
          <text x={cx} y={caixaBase - 152} textAnchor="middle" dominantBaseline="central"
            fontFamily={SANS} fontWeight={800} fontSize={rotuloPx} fill={corPeca} opacity={rot}
            style={{ paintOrder: "stroke", stroke: "#0B0D12", strokeWidth: 7, strokeLinejoin: "round" }}>
            {rotulo}
          </text>
        ) : null}
      </svg>
      <AbsoluteFill style={{
        background: `radial-gradient(20% 26% at 88% 22%, rgba(255,194,75,${(imp.flash * 0.85 + impPouso.flash * 0.5) * fade}), transparent 62%)`,
        mixBlendMode: "screen", pointerEvents: "none",
      }} />
    </AbsoluteFill>
  );
};

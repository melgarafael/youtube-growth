import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SUCK, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

const G = {
  cx: 960,
  baseY: 740,
  W: 400, H: 400,
  sw: 216, sh: 270,
  xs: [-690, -420, 420, 690],
  y0: 120,
};
const APAGADO = "#5F6B7C";

export const modeloNovoPousaSchema = z.object({
  durF: z.number().int().default(60),

  beats: z.array(z.number().int()).default([31, 38]),
  rotulo: z.string().default("FABLE 5.2"),
  corChip: z.string().default(KIN.cyan),
  corRotulo: z.string().default(KIN.gold),
});
export type ModeloNovoPousaProps = z.infer<typeof modeloNovoPousaSchema>;
export const modeloNovoPousaDefaults: ModeloNovoPousaProps = {
  durF: 60,
  beats: [31, 38],
  rotulo: "FABLE 5.2",
  corChip: KIN.cyan,
  corRotulo: KIN.gold,
};

const Chip: React.FC<{ w: number; h: number; cor: string; sw: number; fillOp: number; pinos: number }> = ({
  w, h, cor, sw, fillOp, pinos,
}) => (
  <g>
    {Array.from({ length: pinos }, (_, i) => {
      const x = -w / 2 + (w / (pinos + 1)) * (i + 1);
      return (
        <path key={i} d={`M${x} ${-h / 2}v-22M${x} ${h / 2}v22`} stroke={cor} strokeWidth={sw} strokeLinecap="round" />
      );
    })}
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={22} fill={cor} fillOpacity={fillOp} stroke={cor} strokeWidth={sw} />
    <rect x={-w * 0.24} y={-h * 0.36} width={w * 0.48} height={h * 0.34} rx={10} fill="none" stroke={cor} strokeWidth={sw * 0.7} opacity={0.75} />
    <circle cx={-w / 2 + 30} cy={-h / 2 + 30} r={7} fill={cor} />
  </g>
);

export const MotionModeloNovoPousa: React.FC<ModeloNovoPousaProps> = ({ durF, beats, rotulo, corChip, corRotulo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const I = Math.max(4, beats[0] ?? 31);
  const fTrilha = Math.min(durF - 4, beats[1] ?? I + 7);

  const imp = useImpact(frame, fps, I, { shake: 7, pulse: 0.1 });
  const sockY = G.baseY - G.H / 2;
  const yDe = (f: number) => interpolate(f, [0, I], [G.y0, sockY], { ...clamp, easing: SUCK });
  const y = yDe(frame);
  const lit = interpolate(frame, [I, I + 5], [0, 1], clamp);
  const cor = interpolateColors(lit, [0, 1], ["#9AA8BC", corChip]);
  const t = frame - I;

  const osc = t >= 0 ? Math.exp(-t / 7) * Math.sin(t * 0.75) : 0;
  const onda = interpolate(t, [0, 20], [0, 1], { ...clamp, easing: OUT });
  const energia = interpolate(frame, [fTrilha, fTrilha + 10], [0, 1], clamp);
  const respira = 1 + imp.pulse + (t > 8 ? Math.sin(frame * 0.3) * 0.008 : 0);

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={corChip} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="mnp-glow" filterUnits="userSpaceOnUse" x={-200} y={-300} width={2320} height={1680}>
            <feGaussianBlur stdDeviation={2 + lit * 4} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g transform={`translate(${imp.shakeX} ${imp.shakeY})`} filter="url(#mnp-glow)">
          <path d={`M150 ${G.baseY + 40}H1770`} stroke={KIN.grid} strokeWidth={5} strokeLinecap="round" />
          <path d={`M150 960H1770`} stroke={KIN.grid} strokeWidth={5} strokeLinecap="round" />
          {[...G.xs, -110, 0, 110].map((dx, i) => {
            const meu = i >= 4;
            return (
              <path key={i} d={`M${G.cx + dx} ${G.baseY + 40}V960`}
                    stroke={meu && energia > 0 ? corChip : KIN.grid} strokeWidth={meu ? 6 : 4}
                    strokeDasharray={meu && energia > 0 ? "22 16" : undefined}
                    strokeDashoffset={-frame * 7} opacity={meu ? 0.5 + energia * 0.5 : 0.8} />
            );
          })}
          {energia > 0 ? (
            <path d={`M150 960H1770`} stroke={corChip} strokeWidth={6} strokeDasharray="30 22"
                  strokeDashoffset={-frame * 9} opacity={energia * 0.9} />
          ) : null}

          {G.xs.map((dx, i) => {
            const s = Math.sign(dx);
            const perto = Math.abs(dx) < 500 ? 1 : 0.55;
            const led = 0.35 + 0.3 * Math.max(0, Math.sin(frame * 0.5 + i * 2.1));
            return (
              <g key={i} opacity={1 - lit * 0.3}
                 transform={`translate(${G.cx + dx + s * osc * 30 * perto} ${G.baseY - G.sh / 2 - Math.abs(osc) * 26 * perto}) rotate(${s * osc * 7 * perto})`}>
                <Chip w={G.sw} h={G.sh} cor={APAGADO} sw={4} fillOp={0.08} pinos={4} />
                <rect x={-50} y={62} width={100} height={10} rx={5} fill={APAGADO} opacity={led} />
              </g>
            );
          })}

          {lit < 1 ? (
            <rect x={G.cx - G.W / 2 - 14} y={sockY - G.H / 2 - 14} width={G.W + 28} height={G.H + 28} rx={30}
                  fill="none" stroke={corChip} strokeWidth={4} strokeDasharray="26 18" strokeDashoffset={-frame * 5}
                  opacity={(0.45 + 0.35 * Math.sin(frame * 0.6)) * (1 - lit)} />
          ) : null}

          {frame < I ? [3, 6, 9].map((k) => (
            <g key={k} transform={`translate(${G.cx} ${yDe(frame - k)})`} opacity={0.22 - k * 0.018}>
              <rect x={-G.W / 2} y={-G.H / 2} width={G.W} height={G.H} rx={22} fill="none" stroke={corChip} strokeWidth={3} />
            </g>
          )) : null}

          {t >= 0 && onda < 1 ? (
            <rect x={G.cx - G.W / 2 - onda * 190} y={sockY - G.H / 2 - onda * 150}
                  width={G.W + onda * 380} height={G.H + onda * 300} rx={22 + onda * 80}
                  fill="none" stroke={corRotulo} strokeWidth={6 * (1 - onda) + 1} opacity={1 - onda} />
          ) : null}

          <g transform={`translate(${G.cx} ${y}) scale(${respira} ${respira - (t >= 0 && t < 4 ? 0.05 : 0)})`}>
            <Chip w={G.W} h={G.H} cor={cor} sw={7} fillOp={0.1 + lit * 0.08} pinos={7} />
            {lit > 0 ? (
              <text x={0} y={G.H * 0.3} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={62}
                    letterSpacing={2} fill={corRotulo} opacity={lit}>{rotulo}</text>
            ) : null}
          </g>
        </g>
      </svg>

      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {t >= 0 && t < 28 ? (
          <div style={{ position: "absolute", left: G.cx, top: G.baseY, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={I} colors={[corChip, corRotulo]} count={16} spread={260} />
          </div>
        ) : null}
      </div>
      {imp.flash > 0.004 ? <Flash opacity={imp.flash * 0.8} color={corRotulo} at="50% 52%" /> : null}
    </AbsoluteFill>
  );
};

import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, PISO, Ricochet, Scrim, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const PLACA = "#5E6A7C";

export const desceSchema = z.object({

  topLabel: z.string(),

  bottomLabel: z.string(),

  selo: z.string(),

  tarefas: z.number(),

  impactFrame: z.number(),

  liberaAt: z.number(),
  durF: z.number(),
  corAtrito: z.string(),
  corEstavel: z.string(),
  corLiberada: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
});
export type Props = z.infer<typeof desceSchema>;

export const MotionDesceParaOAutomatico: React.FC<Props> = ({
  topLabel, bottomLabel, selo, tarefas, impactFrame, liberaAt, durF,
  corAtrito, corEstavel, corLiberada, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.8 : 3.4, pulse: 0.08,
  });

  const op = interpolate(frame, [1, 7, durF - 10, durF - 2], [0, 1, 1, 0], clamp);

  const S = atTop ? 0.6 : 1;
  const VW = 1680 * S, VH = 880 * S;
  const minFs = Math.ceil(PISO / S);

  const TOP_Y = 30, TOP_H = 380;
  const BOT_Y = 460, BOT_H = 320;
  const DIV_Y = 435;
  const CW = 300, CH = 110;
  const LAND_Y = 590;
  const N = Math.max(1, Math.round(tarefas));

  const origem = (i: number) => ({
    x: 300 + i * 272 + (((i * 23 + 7) % 37) - 18),
    y: 200 + (((i * 47 + 13) % 81) - 40),
  });

  const PASSO = 390;
  const FILA_X0 = (VW / S - ((N - 1) * PASSO + CW)) / 2;
  const chegada = (i: number) => ({ x: FILA_X0 + i * PASSO, y: LAND_Y });

  const labFs = Math.max(minFs, 36);
  const seloFs = Math.max(minFs, 42);

  const esforco = interpolate(frame, [impactFrame - 14, impactFrame + 6], [1, 0], { ...clamp, easing: OUT });
  const treme = frame < impactFrame ? Math.sin(frame * 0.9) * 2.2 : 0;

  const FX0 = 60, FX1 = VW / S - 60, FY0 = 150, FY1 = 392;
  const nasce = spring({ frame: frame - liberaAt, fps, config: { damping: 13, mass: 0.7, stiffness: 150 } });
  const formaOp = interpolate(frame - liberaAt, [0, 8], [0, 1], clamp);
  const PERIM = 2 * ((FX1 - FX0) + (FY1 - FY0));
  const seloIn = spring({ frame: frame - liberaAt - 22, fps, config: { damping: 12, mass: 0.5, stiffness: 200 } });
  const seloOp = interpolate(frame - liberaAt - 22, [0, 7], [0, 1], clamp);

  const svgL = atTop ? 74 : (1920 - VW) / 2;
  const svgT = atTop ? 104 : (1080 - VH) / 2;

  const midI = Math.round((N - 1) / 2);
  const hitX = svgL + (chegada(midI).x + CW / 2) * S;
  const hitY = svgT + (LAND_Y + CH / 2) * S;

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg, overflow: "hidden",
      justifyContent: atTop ? "flex-start" : "center",
      alignItems: atTop ? "flex-start" : "center",
      paddingTop: atTop ? 104 : 0, paddingLeft: atTop ? 74 : 0,
    }}>
      {!transparent && <Vignette color={corLiberada} />}
      {atTop ? <Scrim cx={44} cy={30} rx={58} ry={38} intensity={0.88 * op} /> : null}

      <div style={{
        position: "relative",
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`, opacity: op,
      }}>
        <svg width={VW} height={VH} viewBox={`0 0 ${VW / S} ${VH / S}`} style={{ overflow: "visible" }}>
          <defs>
            <GlowDefs id="dpa-glow" std={7} />
            <GlowDefs id="dpa-glow-s" std={2.8} />
            <linearGradient id="dpa-forma" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={corLiberada} stopOpacity="0.16" />
              <stop offset="100%" stopColor={corLiberada} stopOpacity="0.03" />
            </linearGradient>
            <radialGradient id="dpa-core">
              <stop offset="0%" stopColor={corLiberada} stopOpacity="0.55" />
              <stop offset="55%" stopColor={corLiberada} stopOpacity="0.20" />
              <stop offset="100%" stopColor={corLiberada} stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect x={0} y={TOP_Y} width={VW / S} height={TOP_H} rx={16}
            fill="#10141C" fillOpacity={0.55} stroke="#586377" strokeWidth={2.4} strokeOpacity={0.75} />
          <text x={26} y={TOP_Y + 58} fontFamily={SANS} fontWeight={800} fontSize={labFs}
            fill="#E6E8EE" letterSpacing={3.6}
            style={{ filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.95))" }}>{topLabel}</text>

          <rect x={470} y={TOP_Y + 36} width={VW / S - 530} height={20} rx={10}
            fill="none" stroke={PLACA} strokeWidth={2} strokeOpacity={0.8} />
          {esforco > 0.004 ? (
            <rect x={472 + treme} y={TOP_Y + 38} width={(VW / S - 534) * esforco} height={16} rx={8}
              fill={corAtrito} opacity={0.9} />
          ) : null}

          <line x1={0} y1={DIV_Y} x2={VW / S} y2={DIV_Y} stroke={PLACA} strokeWidth={2}
            strokeDasharray="14 12" strokeOpacity={0.55} />
          <rect x={0} y={BOT_Y} width={VW / S} height={BOT_H} rx={16}
            fill="#080A0F" fillOpacity={0.85} stroke="#3A4353" strokeWidth={2.4} strokeOpacity={0.8} />
          <text x={26} y={BOT_Y + 56} fontFamily={SANS} fontWeight={800} fontSize={labFs}
            fill="#9AA3B4" letterSpacing={3.6}
            style={{ filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.95))" }}>{bottomLabel}</text>

          {nasce > 0.002 ? (
            <g opacity={formaOp}>
              <rect
                x={(FX0 + FX1) / 2 - ((FX1 - FX0) / 2) * nasce}
                y={(FY0 + FY1) / 2 - ((FY1 - FY0) / 2) * nasce}
                width={(FX1 - FX0) * nasce} height={(FY1 - FY0) * nasce} rx={26}
                fill="url(#dpa-forma)" stroke={corLiberada} strokeWidth={6} strokeOpacity={0.95} />
              {nasce > 0.5 ? (
                <ellipse cx={(FX0 + FX1) / 2} cy={(FY0 + FY1) / 2}
                  rx={(FX1 - FX0) * 0.34} ry={(FY1 - FY0) * 0.40}
                  fill="url(#dpa-core)"
                  opacity={0.20 + 0.10 * (0.5 + 0.5 * Math.sin(frame * 0.09))} />
              ) : null}
              {nasce > 0.96 ? (
                <rect x={FX0} y={FY0} width={FX1 - FX0} height={FY1 - FY0} rx={26}
                  fill="none" stroke={corLiberada} strokeWidth={9} strokeOpacity={0.9}
                  strokeDasharray={`240 ${PERIM - 240}`}
                  strokeDashoffset={-((frame * 7) % PERIM)} filter="url(#dpa-glow)" />
              ) : null}
            </g>
          ) : null}

          {Array.from({ length: N }, (_, i) => {
            const o = origem(i), c = chegada(i);
            const t0 = impactFrame - 19 + i * 2;
            const t = interpolate(frame, [t0, t0 + 16], [0, 1], { ...clamp, easing: SUCK });
            const landF = t0 + 16;
            const x = o.x + (c.x - o.x) * t;
            const y = o.y + (c.y - o.y) * t;
            const caindo = t > 0.02 && t < 0.995;

            const vel = interpolate(frame, [t0, t0 + 11, landF], [0, 1, 0], clamp);
            const rastro = caindo ? 150 * vel : 0;

            const sq = spring({ frame: frame - landF, fps, config: { damping: 11, mass: 0.5, stiffness: 260 } });
            const sy = frame >= landF ? interpolate(sq, [0, 0.45, 1], [0.80, 1.05, 1], clamp) : 1;
            const sx = frame >= landF ? interpolate(sq, [0, 0.45, 1], [1.16, 0.98, 1], clamp) : 1;
            const estavel = frame >= landF;

            const ph = (frame - landF) % 96;
            const meu = ph >= i * 22 && ph < i * 22 + 12 ? interpolate(ph - i * 22, [0, 4, 12], [0, 1, 0], clamp) : 0;
            const opC = estavel ? 0.82 + 0.18 * meu
              : 0.66 + 0.34 * (0.5 + 0.5 * Math.sin(frame * 0.62 + i * 1.9));
            const jx = estavel ? 0 : Math.sin(frame * 0.95 + i * 2.3) * 3.2;
            const cor = estavel ? corEstavel : corAtrito;
            const nasceT = interpolate(frame, [i * 3, i * 3 + 5], [0, 1], clamp);
            if (nasceT <= 0.001) return null;
            return (
              <g key={i} opacity={nasceT}>
                {rastro > 2 ? (
                  <rect x={x + jx + 46} y={y - rastro} width={CW - 92} height={CH + rastro} rx={6}
                    fill={cor} opacity={0.11} />
                ) : null}
                <g transform={`translate(${x + jx + CW / 2} ${y + CH / 2}) scale(${sx} ${sy}) translate(${-CW / 2} ${-CH / 2})`}>
                  <rect x={0} y={0} width={CW} height={CH} rx={14}
                    fill={cor} fillOpacity={estavel ? 0.16 : 0.13}
                    stroke={cor} strokeWidth={estavel ? 4.4 : 4.2} strokeOpacity={opC}
                    filter="url(#dpa-glow-s)" />
                  <rect x={22} y={CH / 2 - 6} width={CW - 44} height={12} rx={6}
                    fill={cor} opacity={estavel ? 0.55 + 0.35 * meu : opC * 0.78} />
                </g>
              </g>
            );
          })}
        </svg>

        {selo ? (
          <div style={{
            position: "absolute", left: 0, top: 796 * S, width: VW, textAlign: "center",
            opacity: seloOp,
            transform: `scale(${interpolate(seloIn, [0, 0.6, 1], [1.5, 0.98, 1], clamp)})`,
          }}>
            <span style={{
              display: "inline-block", fontFamily: SANS, fontWeight: 800, fontSize: seloFs * S,
              color: KIN.bg, background: corLiberada, padding: `${9 * S}px ${26 * S}px`,
              borderRadius: 6 * S, letterSpacing: 1.6 * S, transform: "rotate(-1.2deg)",
              boxShadow: `0 ${11 * S}px ${30 * S}px rgba(0,0,0,0.7)`, textShadow: "none",
            }}>{selo}</span>
          </div>
        ) : null}
      </div>

      <div style={{ position: "absolute", left: hitX, top: hitY, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame + 3} colors={[corEstavel, corLiberada]}
          count={14} spread={170 * S} />
      </div>
      <Flash opacity={flash} color={corEstavel} at={`${(hitX / 1920) * 100}% ${(hitY / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

export const desceDefaults: Props = {
  topLabel: "CONSCIENTE",
  bottomLabel: "AUTOMÁTICO",
  selo: "A ATENÇÃO QUE SOBRA É O ATIVO.",
  tarefas: 4,
  impactFrame: 51,
  liberaAt: 72,
  durF: 243,
  corAtrito: KIN.red,
  corEstavel: KIN.cyan,
  corLiberada: KIN.gold,
  transparent: false,
  anchor: "center",
};

import { AbsoluteFill, interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, GlowDefs, KIN, PISO, Ricochet, Scrim, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const NEUTRO = "#8A93A5";
const CORPO = "#12161F";
const CHAO = "#3A4557";

export const filtroDaUtilidadeSchema = z.object({

  pergunta: z.string(),

  labelPassa: z.string(),

  carimbo: z.string(),

  chips: z.number(),

  moedas: z.number(),

  impactFrame: z.number(),

  carimboFrame: z.number(),

  tombaFrame: z.number(),
  durF: z.number(),
  corPassa: z.string(),
  corPilha: z.string(),
  corMoeda: z.string(),
  corPortao: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
});
export type Props = z.infer<typeof filtroDaUtilidadeSchema>;

const ROWS = [6, 5, 4, 3, 2];

const ROW_Y = [748, 690, 632, 574, 516];

export const MotionFiltroDaUtilidade: React.FC<Props> = ({
  pergunta, labelPassa, carimbo, chips, moedas,
  impactFrame, carimboFrame, tombaFrame, durF,
  corPassa, corPilha, corMoeda, corPortao, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.6 : 3.0,
    pulse: 0.1,
  });

  const op = interpolate(frame, [1, 8, durF - 4, durF - 1], [0, 1, 1, 0], clamp);

  const S = atTop ? 0.6 : 1;
  const u = (n: number) => n * S;
  const VW = u(1560);
  const VH = u(860);

  const WALL_X = u(966), WALL_W = u(52);
  const SLIT_TOP = u(420), SLIT_BOT = u(520), SLIT_MID = u(470);
  const CHAO_Y = u(800);

  const abrir = interpolate(frame - impactFrame, [-5, 2], [0, 1], clamp);
  const meia = (SLIT_BOT - SLIT_TOP) / 2;

  const passX = interpolate(
    frame,
    [1, impactFrame, impactFrame + 20],
    [u(-260), u(992), u(1112)],
    { ...clamp, easing: SUCK },
  );
  const passou = interpolate(frame - impactFrame, [2, 10], [0, 1], clamp);
  const passCor = interpolateColors(frame, [impactFrame, impactFrame + 8], [NEUTRO, corPassa]);
  const passScale = 1 + passou * 0.42;
  const labelOp = interpolate(frame - impactFrame - 14, [0, 8], [0, 1], clamp);

  const tombaStart = tombaFrame - 34;
  const tp = spring({ frame: frame - tombaStart, fps, config: { damping: 12, mass: 1.1, stiffness: 62 } });
  const tpc = Math.min(1, tp);

  const nPilha = Math.max(0, Math.round(chips) - 1);
  const pilha = Array.from({ length: nPilha }, (_, k) => {
    let r = 0, acc = 0;
    while (r < ROWS.length - 1 && k >= acc + ROWS[r]) { acc += ROWS[r]; r++; }
    const c = Math.min(ROWS[r] - 1, k - acc);
    const alvoX = u(856 - c * 90);
    const y = u(ROW_Y[r]);

    const nasce = k < 10 ? -30 + k * 3 : 36 + (k - 10) * 7;
    const p = interpolate(frame - nasce, [0, 20], [0, 1], { ...clamp, easing: SUCK });
    if (p <= 0.001) return null;
    const seed = ((k * 137 + 41) % 100) / 100;
    const x0 = u(-120 - seed * 360);
    const xv = x0 + (alvoX - x0) * p;

    const camada = k % 2;
    const caidoX = u(80 + Math.floor(k / 2) * 84);
    const caidoY = CHAO_Y - u(52) * (camada + 1);
    return {
      x: xv + (caidoX - xv) * tpc,
      y: y + (caidoY - y) * tpc,
      rot: (((k * 73) % 13) - 6) * tp,
      cor: interpolateColors(frame, [nasce + 15, nasce + 22], [NEUTRO, corPilha]),
    };
  });

  const cp = spring({ frame: frame - carimboFrame, fps, config: { damping: 11, mass: 0.6, stiffness: 190 } });
  const carimboOp = interpolate(frame - carimboFrame, [0, 3], [0, 1], clamp);
  const carimboScale = interpolate(cp, [0, 0.45, 1], [2.4, 0.94, 1], clamp);
  const carimboFlash = interpolate(frame - carimboFrame, [0, 3, 10], [0, 0.3, 0], clamp);
  const carimboFs = fit(Math.max(1, carimbo.length), u(640), PISO, u(44), 0.6);

  const moedaProg = interpolate(frame, [tombaStart + 2, tombaFrame - 6], [0, 1.45], clamp);

  const arco = (t: number) => {
    const mt = 1 - t;
    return {
      x: mt * mt * u(1430) + 2 * mt * t * u(994) + t * t * u(500),
      y: mt * mt * u(756) + 2 * mt * t * u(1044) + t * t * u(756),
    };
  };
  const moedasArr = Array.from({ length: Math.max(0, Math.round(moedas)) }, (_, i) => {
    const t = moedaProg - i * 0.06;
    if (t <= 0 || t >= 1.02) return null;
    const pt = arco(Math.min(1, t));
    return { ...pt, op: interpolate(t, [0, 0.07, 0.9, 1], [0, 1, 1, 0], clamp) };
  });

  const perguntaFs = fit(Math.max(1, pergunta.length), u(1000), PISO, u(56), 0.55);

  const passaFs = fit(Math.max(1, labelPassa.length), u(300), PISO, u(46), 0.6);

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        overflow: "hidden",
        justifyContent: atTop ? "flex-start" : "center",
        alignItems: atTop ? "flex-start" : "center",
        paddingTop: atTop ? 104 : 0,
        paddingLeft: atTop ? 74 : 0,
      }}
    >
      {!transparent && <Vignette color={corPortao} />}
      {atTop && <Scrim cx={50} cy={32} rx={60} ry={38} />}

      <div
        style={{
          position: "relative",
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`,
          opacity: op,
        }}
      >
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ overflow: "visible" }}>
          <defs>
            <GlowDefs id="fu-glow" std={7 * S} />
            <GlowDefs id="fu-glow-s" std={2.6 * S} />
          </defs>

          <text x={WALL_X + WALL_W / 2} y={u(64)} textAnchor="middle" fontFamily={SANS}
            fontWeight={800} fontSize={perguntaFs} fill={corPortao} letterSpacing={u(1)}
            opacity={interpolate(frame, [1, 8], [0, 1], clamp)}
            style={{ paintOrder: "stroke", stroke: "#05070B", strokeWidth: u(9), strokeLinejoin: "round" }}>
            {pergunta}
          </text>
          <line x1={WALL_X + WALL_W / 2} y1={u(84)} x2={WALL_X + WALL_W / 2} y2={u(126)}
            stroke={corPortao} strokeWidth={u(3)} opacity={0.5} />

          <line x1={u(40)} y1={CHAO_Y} x2={u(1520)} y2={CHAO_Y} stroke={CHAO} strokeWidth={u(3)} />

          <rect x={WALL_X} y={u(130)} width={WALL_W} height={SLIT_TOP - u(130)}
            fill={CORPO} stroke={corPortao} strokeWidth={u(4)} opacity={0.95} />
          <rect x={WALL_X} y={SLIT_BOT} width={WALL_W} height={CHAO_Y - SLIT_BOT}
            fill={CORPO} stroke={corPortao} strokeWidth={u(4)} opacity={0.95} />
          {[220, 300, 620, 700].map((ry) => (
            <line key={`rib-${ry}`} x1={WALL_X + u(8)} y1={u(ry)} x2={WALL_X + WALL_W - u(8)} y2={u(ry)}
              stroke={corPortao} strokeWidth={u(3)} opacity={0.3} />
          ))}
          <rect x={WALL_X} y={SLIT_TOP} width={WALL_W} height={meia * (1 - abrir)}
            fill={CORPO} stroke={corPortao} strokeWidth={u(4)} opacity={0.95} />
          <rect x={WALL_X} y={SLIT_BOT - meia * (1 - abrir)} width={WALL_W} height={meia * (1 - abrir)}
            fill={CORPO} stroke={corPortao} strokeWidth={u(4)} opacity={0.95} />
          <line x1={WALL_X - u(4)} y1={SLIT_TOP + meia * (1 - abrir)}
            x2={WALL_X + WALL_W + u(4)} y2={SLIT_TOP + meia * (1 - abrir)}
            stroke={corPortao} strokeWidth={u(5)} opacity={abrir} filter="url(#fu-glow-s)" />
          <line x1={WALL_X - u(4)} y1={SLIT_BOT - meia * (1 - abrir)}
            x2={WALL_X + WALL_W + u(4)} y2={SLIT_BOT - meia * (1 - abrir)}
            stroke={corPortao} strokeWidth={u(5)} opacity={abrir} filter="url(#fu-glow-s)" />

          <g>
            {pilha.map((c, i) =>
              c === null ? null : (
                <g key={`c-${i}`} transform={`rotate(${c.rot} ${c.x + u(42)} ${c.y + u(26)})`}>
                  <rect x={c.x} y={c.y} width={u(84)} height={u(52)} rx={u(8)}
                    fill={CORPO} stroke={c.cor} strokeWidth={u(4)} opacity={0.98} />
                  <line x1={c.x + u(16)} y1={c.y + u(26)} x2={c.x + u(68)} y2={c.y + u(26)}
                    stroke={c.cor} strokeWidth={u(4)} opacity={0.45} strokeLinecap="round" />
                </g>
              ),
            )}

            {frame >= carimboFrame ? (
              <g transform={`translate(${u(630)} ${u(640) + tpc * u(96)}) rotate(${-7 - tpc * 5}) scale(${carimboScale})`}
                opacity={carimboOp}>
                <rect x={-u(330)} y={-u(48)} width={u(660)} height={u(96)} rx={u(10)}
                  fill="rgba(8,10,14,0.82)" stroke={corPilha} strokeWidth={u(6)} />
                <text x={0} y={0} dy="0.34em" textAnchor="middle" fontFamily={SANS} fontWeight={800}
                  fontSize={carimboFs} fill={corPilha} letterSpacing={u(2)}>
                  {carimbo}
                </text>
              </g>
            ) : null}
          </g>

          <g transform={`translate(${passX} ${SLIT_MID}) scale(${passScale})`}>
            <rect x={-u(42)} y={-u(26)} width={u(84)} height={u(52)} rx={u(8)}
              fill={CORPO} stroke={passCor} strokeWidth={u(4)} />
            <rect x={-u(42)} y={-u(26)} width={u(84)} height={u(52)} rx={u(8)}
              fill="none" stroke={passCor} strokeWidth={u(2)} opacity={passou * 0.9}
              filter="url(#fu-glow)" />
            <line x1={-u(26)} y1={0} x2={u(26)} y2={0} stroke={passCor} strokeWidth={u(4)}
              opacity={0.5} strokeLinecap="round" />
          </g>
          <text x={u(1170)} y={u(596)} textAnchor="middle" fontFamily={SANS} fontWeight={800}
            fontSize={passaFs} fill={corPassa} letterSpacing={u(6)} opacity={labelOp}
            style={{ paintOrder: "stroke", stroke: "#05070B", strokeWidth: u(8), strokeLinejoin: "round" }}>
            {labelPassa}
          </text>

          {moedaProg > 0 ? (
            <path
              d={`M ${u(1430)} ${u(756)} Q ${u(994)} ${u(1044)} ${u(500)} ${u(756)}`}
              fill="none" stroke={corMoeda} strokeWidth={u(3)}
              strokeDasharray={`${u(10)} ${u(16)}`} opacity={0.22} />
          ) : null}
          {moedasArr.map((m, i) =>
            m === null ? null : (
              <g key={`m-${i}`} opacity={m.op}>
                <circle cx={m.x} cy={m.y} r={u(17)} fill={corMoeda} filter="url(#fu-glow-s)" />
                <circle cx={m.x} cy={m.y} r={u(9)} fill="none" stroke="#8A6218" strokeWidth={u(3)} />
              </g>
            ),
          )}
        </svg>

        <div style={{ position: "absolute", left: WALL_X + WALL_W / 2, top: SLIT_MID }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[corPassa, corPortao]} count={12} spread={u(150)} />
        </div>
      </div>

      <Flash opacity={flash * 0.8} color={corPortao} at="61% 54%" />
      <Flash opacity={carimboFlash} color={corPilha} at="42% 69%" />
    </AbsoluteFill>
  );
};

export const filtroDaUtilidadeDefaults: Props = {
  pergunta: "MELHORA A SUA VIDA?",
  labelPassa: "PASSA",
  carimbo: "TE FAZ SENTIR ATRASADO",
  chips: 21,
  moedas: 8,
  impactFrame: 12,
  carimboFrame: 147,
  tombaFrame: 210,
  durF: 225,
  corPassa: KIN.green,
  corPilha: KIN.red,
  corMoeda: KIN.gold,
  corPortao: KIN.cyan,
  transparent: false,
  anchor: "center",
};

export const calcFiltroDaUtilidade = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 225)),
});

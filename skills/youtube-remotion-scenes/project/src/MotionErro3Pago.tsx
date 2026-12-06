import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, PISO, Ricochet, Scrim, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const HALO = "drop-shadow(0 3px 10px rgba(0,0,0,0.95))";

export const erro3Schema = z.object({

  eyebrow: z.string(),

  numero: z.string(),

  cardLabel: z.string(),

  reguaIni: z.string(),

  reguaFim: z.string(),

  carimbo: z.string(),

  impactFrame: z.number(),
  durF: z.number(),
  corReu: z.string(),
  corCaneta: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
});
export type Props = z.infer<typeof erro3Schema>;

const VU = 1680, VUH = 880;
const CX0 = 430, CY0 = 410, CWD = 820, CHT = 300;
const CCX = CX0 + CWD / 2, CCY = CY0 + CHT / 2;
const REG_Y = 560;
const REG_X0 = 430, REG_X1 = 2400;
const BLK_C = 4, BLK_R = 2, CEL_W = 130, CEL_H = 86, CEL_G = 14;
const BLK_W = BLK_C * CEL_W + (BLK_C - 1) * CEL_G;
const BLK_H = BLK_R * CEL_H + (BLK_R - 1) * CEL_G;
const BLK_X = CCX - BLK_W / 2, BLK_Y = CCY - BLK_H / 2;

const jz = (i: number) => ((i * 137 + 41) % 61) - 30;

const FX = [0, 0.24, 0.5, 0.76, 1];
const FY = [0, 0.52, 1];
const P = (r: number, c: number) => ({
  x: CX0 + CWD * FX[c] + (c === 0 || c === FX.length - 1 ? 0 : jz(r * 5 + c)),
  y: CY0 + CHT * FY[r] + (r === 0 || r === FY.length - 1 ? 0 : jz(r * 7 + c + 3)),
});

export const MotionErro3Pago: React.FC<Props> = ({
  eyebrow, numero, cardLabel, reguaIni, reguaFim, carimbo,
  impactFrame, durF, corReu, corCaneta, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.9 : 3.5, pulse: 0.09,
  });

  const op = interpolate(frame, [1, 6, durF - 12, durF - 3], [0, 1, 1, 0], clamp);

  const S = atTop ? 0.6 : 1;
  const VW = VU * S, VH = VUH * S;
  const minFs = Math.ceil(PISO / S);

  const sug = interpolate(frame, [0, 14], [0, 1], { ...clamp, easing: SUCK });
  const cardDX = (1 - sug) * -180;
  const cardBlur = interpolate(frame, [0, 7, 12], [9, 2, 0], clamp);

  const rasgou = frame >= impactFrame;

  const reguaFimX = interpolate(frame, [impactFrame, impactFrame + 28], [REG_X1, REG_X0 + 12],
    { ...clamp, easing: SUCK });
  const rotuloOp = interpolate(frame - impactFrame, [0, 9], [1, 0], clamp);

  const playX = interpolate(frame, [8, 208], [1300, 1560], { ...clamp, easing: OUT });
  const playOp = interpolate(frame, [8, 16], [0, 1], clamp) * rotuloOp;

  const TRACO_L = 1180;
  const tTraco = interpolate(frame, [impactFrame - 11, impactFrame], [0, 1], { ...clamp, easing: OUT });
  const tracoOp = interpolate(frame - impactFrame, [22, 70], [1, 0.14], clamp);
  const tracoD =
    "M 360 372 L 600 452 L 746 528 L 840 574 L 958 604 L 1080 662 L 1202 700 L 1320 748";

  const lascas = [] as { pts: string; cx: number; cy: number; dx: number; dy: number; rot: number; alvoX: number; alvoY: number; i: number }[];
  for (let r = 0; r < FY.length - 1; r++) {
    for (let c = 0; c < FX.length - 1; c++) {
      const a = P(r, c), b = P(r, c + 1), d = P(r + 1, c + 1), e = P(r + 1, c);
      const cx = (a.x + b.x + d.x + e.x) / 4, cy = (a.y + b.y + d.y + e.y) / 4;
      const i = r * (FX.length - 1) + c;
      lascas.push({
        pts: `${a.x},${a.y} ${b.x},${b.y} ${d.x},${d.y} ${e.x},${e.y}`,
        cx, cy,
        dx: (cx - CCX) / (CWD / 2), dy: (cy - CCY) / (CHT / 2),
        rot: ((i * 73 + 17) % 29) - 14,
        alvoX: BLK_X + c * (CEL_W + CEL_G) + CEL_W / 2,
        alvoY: BLK_Y + r * (CEL_H + CEL_G) + CEL_H / 2,
        i,
      });
    }
  }

  const passo = Math.floor(Math.max(0, frame - impactFrame - 52) / 7) % (BLK_C * BLK_R);

  const CARIMBO_AT = impactFrame + 50;
  const carIn = spring({ frame: frame - CARIMBO_AT, fps, config: { damping: 11, mass: 0.8, stiffness: 190 } });
  const carOp = interpolate(frame - CARIMBO_AT, [0, 6], [0, 1], clamp);

  const svgL = atTop ? 74 : (1920 - VW) / 2;
  const svgT = atTop ? 104 : (1080 - VH) / 2;
  const hitX = svgL + CCX * S;
  const hitY = svgT + CCY * S;

  const fsEyebrow = Math.max(minFs, 34);
  const fsCard = Math.max(minFs, 38);
  const fsRegua = Math.max(minFs, 32);
  const fsCarimbo = Math.max(minFs, 84);

  const ticks: number[] = [];
  for (let x = REG_X0; x < REG_X1; x += 62) ticks.push(x);

  const face = (
    <>
      <rect x={CX0} y={CY0} width={CWD} height={CHT} rx={14}
        fill="#12161F" fillOpacity={0.97} stroke={corReu} strokeWidth={5} strokeOpacity={0.95} />
      <polygon points={`${CX0},${CY0 + 96} ${CX0},${CY0} ${CX0 + 96},${CY0}`}
        fill={corReu} fillOpacity={0.22} stroke={corReu} strokeWidth={2.4} strokeOpacity={0.85} />
      {[0, 1, 2].map((k) => (
        <line key={k} x1={CX0 + 14 + k * 24} y1={CY0} x2={CX0} y2={CY0 + 14 + k * 24}
          stroke={corReu} strokeWidth={2.4} strokeOpacity={0.75} />
      ))}
      <text x={CX0 + 62} y={CY0 + 222} fontFamily={SANS} fontWeight={800} fontSize={128}
        fill={corReu} letterSpacing={-3} style={{ filter: HALO }}>{numero}</text>
      <text x={CX0 + 244} y={CY0 + 178} fontFamily={SANS} fontWeight={800} fontSize={fsCard}
        fill="#E6E8EE" letterSpacing={1.6} style={{ filter: HALO }}>{cardLabel}</text>
      <line x1={CX0 + 244} y1={CY0 + 206} x2={CX0 + 244 + 420} y2={CY0 + 206}
        stroke={corReu} strokeWidth={3} strokeOpacity={0.7} />
    </>
  );

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg, overflow: "hidden",
      justifyContent: atTop ? "flex-start" : "center",
      alignItems: atTop ? "flex-start" : "center",
      paddingTop: atTop ? 104 : 0, paddingLeft: atTop ? 74 : 0,
    }}>
      {!transparent && <Vignette color={corReu} />}
      {atTop ? <Scrim cx={44} cy={30} rx={58} ry={38} intensity={0.88 * op} /> : null}

      <div style={{
        position: "relative",
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`, opacity: op,
      }}>
        <svg width={VW} height={VH} viewBox={`0 0 ${VU} ${VUH}`} style={{ overflow: "visible" }}>
          <defs>
            <GlowDefs id="e3-glow-s" std={2.6} />
            {lascas.map((l) => (
              <clipPath key={l.i} id={`e3-sh${l.i}`}><polygon points={l.pts} /></clipPath>
            ))}
          </defs>

          <g>
            <line x1={REG_X0} y1={REG_Y} x2={reguaFimX} y2={REG_Y} stroke={corReu}
              strokeWidth={16} strokeOpacity={0.12} strokeLinecap="round" />
            <line x1={REG_X0} y1={REG_Y} x2={reguaFimX} y2={REG_Y} stroke={corReu}
              strokeWidth={3.4} strokeOpacity={0.92} strokeLinecap="round" />
            {ticks.map((x, i) =>
              x > reguaFimX ? null : (
                <line key={i} x1={x} y1={REG_Y - (i % 4 === 0 ? 20 : 11)} x2={x} y2={REG_Y + (i % 4 === 0 ? 20 : 11)}
                  stroke={corReu} strokeWidth={i % 4 === 0 ? 3.2 : 2} strokeOpacity={0.8} />
              ),
            )}
            <text x={1330} y={REG_Y - 40} opacity={rotuloOp} fontFamily={SANS} fontWeight={800} fontSize={fsRegua}
              fill={corReu} letterSpacing={3} style={{ filter: HALO }}>{reguaIni}</text>
            <text x={1590} y={REG_Y - 40} opacity={rotuloOp} fontFamily={SANS} fontWeight={800} fontSize={fsRegua}
              fill={corReu} letterSpacing={3} style={{ filter: HALO }}>{reguaFim}</text>
          </g>
          {playOp > 0.01 ? (
            <g opacity={playOp}>
              <circle cx={playX} cy={REG_Y} r={26} fill="#0B0D12" stroke={corReu} strokeWidth={3} />
              <polygon points={`${playX - 8},${REG_Y - 12} ${playX + 13},${REG_Y} ${playX - 8},${REG_Y + 12}`}
                fill={corReu} />
            </g>
          ) : null}

          {!rasgou ? (
            <g transform={`translate(${cardDX} 0)`}
              style={cardBlur > 0.4 ? { filter: `blur(${cardBlur}px)` } : undefined}>
              {face}
            </g>
          ) : null}

          {rasgou
            ? lascas.map((l) => {
                const ex = interpolate(frame - impactFrame, [0, 13], [0, 1], { ...clamp, easing: OUT });
                const sk = interpolate(frame - impactFrame, [18, 44], [0, 1], { ...clamp, easing: SUCK });
                const dist = (150 + (l.i % 3) * 46) * ex;
                const px = l.cx + l.dx * dist, py = l.cy + l.dy * dist - 26 * ex;
                const tx = px + (l.alvoX - px) * sk, ty = py + (l.alvoY - py) * sk;
                const rot = l.rot * ex * (1 - sk);
                const opL = interpolate(sk, [0.55, 1], [1, 0], clamp);
                if (opL <= 0.01) return null;
                const cor = sk > 0.4 ? corCaneta : corReu;
                return (
                  <g key={l.i} opacity={opL}
                    transform={`translate(${tx - l.cx} ${ty - l.cy}) rotate(${rot} ${l.cx} ${l.cy}) translate(${l.cx} ${l.cy}) scale(${1 - 0.28 * sk}) translate(${-l.cx} ${-l.cy})`}>
                    <g clipPath={`url(#e3-sh${l.i})`} opacity={interpolate(sk, [0, 0.5], [1, 0], clamp)}>
                      {face}
                    </g>
                    <polygon points={l.pts} fill={cor} fillOpacity={sk > 0.5 ? 0.1 : 0}
                      stroke={cor} strokeWidth={3.4} strokeOpacity={0.95} />
                  </g>
                );
              })
            : null}

          {rasgou
            ? Array.from({ length: BLK_C * BLK_R }, (_, i) => {
                const r = Math.floor(i / BLK_C), c = i % BLK_C;
                const nasce = interpolate(frame - impactFrame - 26 - (i % 4) * 3, [0, 14], [0, 1], { ...clamp, easing: OUT });
                if (nasce <= 0.01) return null;
                const aceso = frame >= impactFrame + 52 && passo === i;
                const x = BLK_X + c * (CEL_W + CEL_G), y = BLK_Y + r * (CEL_H + CEL_G);
                return (
                  <g key={i} opacity={nasce}>
                    <rect x={x} y={y} width={CEL_W} height={CEL_H} rx={10}
                      fill={corCaneta} fillOpacity={aceso ? 0.26 : 0.12}
                      stroke={corCaneta} strokeWidth={aceso ? 4.8 : 3.6}
                      strokeOpacity={aceso ? 1 : 0.86}
                      filter="url(#e3-glow-s)" />
                    <rect x={x + 18} y={y + CEL_H / 2 - 4} width={CEL_W - 36} height={8} rx={4}
                      fill={corCaneta} opacity={aceso ? 0.92 : 0.46} />
                  </g>
                );
              })
            : null}

          {tTraco > 0.001 ? (
            <g opacity={tracoOp}>
              <path d={tracoD} fill="none" stroke={corCaneta} strokeWidth={26} strokeOpacity={0.14}
                strokeLinecap="round" strokeLinejoin="round"
                strokeDasharray={TRACO_L} strokeDashoffset={TRACO_L * (1 - tTraco)} />
              <path d={tracoD} fill="none" stroke={corCaneta} strokeWidth={9} strokeOpacity={0.98}
                strokeLinecap="round" strokeLinejoin="round"
                strokeDasharray={TRACO_L} strokeDashoffset={TRACO_L * (1 - tTraco)} />
            </g>
          ) : null}

          <text x={CX0} y={CY0 - 42} fontFamily={SANS} fontWeight={800} fontSize={fsEyebrow}
            fill={corReu} letterSpacing={4.4} style={{ filter: HALO }}
            opacity={interpolate(frame, [3, 12], [0, 1], clamp)}>{eyebrow}</text>
        </svg>

        {carOp > 0.01 ? (
          <div style={{
            position: "absolute",

            left: (CCX - 260) * S, top: (CCY + 82) * S,
            opacity: carOp,
            transform: `scale(${interpolate(carIn, [0, 0.5, 1], [1.9, 0.94, 1], clamp)}) rotate(-7deg)`,
            transformOrigin: "50% 50%",
          }}>
            <span style={{
              display: "inline-block", fontFamily: SANS, fontWeight: 800, fontSize: fsCarimbo * S,
              color: KIN.bg, background: corCaneta, padding: `${6 * S}px ${30 * S}px`,
              borderRadius: 8 * S, letterSpacing: 6 * S, textShadow: "none",
              boxShadow: `0 ${14 * S}px ${34 * S}px rgba(0,0,0,0.75)`,
            }}>{carimbo}</span>
          </div>
        ) : null}
      </div>

      <div style={{ position: "absolute", left: hitX, top: hitY, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corCaneta, corReu]}
          count={14} spread={200 * S} />
      </div>
      <Flash opacity={flash} color={corCaneta}
        at={`${(hitX / 1920) * 100}% ${(hitY / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

export const erro3Defaults: Props = {
  eyebrow: "ERRO Nº 3 · 06:17",
  numero: "03",
  cardLabel: "A OPINIÃO DOS OUTROS",
  reguaIni: "MESES",
  reguaFim: "ANOS",
  carimbo: "PAGO",
  impactFrame: 75,
  durF: 195,
  corReu: KIN.red,
  corCaneta: KIN.gold,
  transparent: false,
  anchor: "center",
};

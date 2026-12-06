import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, PISO, Ricochet, Scrim, SNAP, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const HALO = "drop-shadow(0 2px 6px rgba(0,0,0,0.98)) drop-shadow(0 0 14px rgba(0,0,0,0.9))";

export const terceiraSchema = z.object({
  labelEsq: z.string(),
  labelDir: z.string(),

  gotaEsq: z.string(),

  gotaDir: z.string(),

  labelNova: z.string(),
  seloL1: z.string(),
  seloL2: z.string(),

  gotaEsqAt: z.number(),

  gotaDirAt: z.number(),
  impactFrame: z.number(),
  durF: z.number(),
  corColuna: z.string(),
  corGota: z.string(),
  corNova: z.string(),
  corFlash: z.string(),
  scrimIntensity: z.number(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "left"]),
});
export type Props = z.infer<typeof terceiraSchema>;

const CW = 706, CH = 378;
const CHAO = 262;
const COL_W = 104, COL_H = 152;
const X_E = 170, X_D = 536, X_V = 353;
const TILT = 55;
const TOP_Y = 46;

const INK_L = 34, INK_R = 672, INK_T = 6, INK_B = 380;

export const MotionTerceiraColuna: React.FC<Props> = ({
  labelEsq, labelDir, gotaEsq, gotaDir, labelNova, seloL1, seloL2,
  gotaEsqAt, gotaDirAt, impactFrame, durF,
  corColuna, corGota, corNova, corFlash, scrimIntensity, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const noSlot = anchor === "left";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: noSlot ? 1.7 : 3.2, pulse: 0.10,
  });

  const S = noSlot ? 1 : 2.4;
  const boxL = noSlot ? 154 : (1920 - CW * S) / 2;

  const boxT = noSlot ? 540 : (1080 - CH * S) / 2;
  const minFs = Math.ceil(PISO / S);

  const op = interpolate(frame, [1, 7, durF - 12, durF - 3], [0, 1, 1, 0], clamp);
  const chao = interpolate(frame, [1, 12], [0, 1], { ...clamp, easing: OUT });

  const sobe = (i: number) =>
    interpolate(frame, [2 + i * 3, 2 + i * 3 + 13], [0, 1], { ...clamp, easing: SNAP });

  const QUEDA = 26;
  const gota = (startF: number) => {
    const t = interpolate(frame, [startF, startF + QUEDA], [0, 1], { ...clamp, easing: SUCK });
    const y = 30 + (196 - 30) * t;
    const vivo = frame >= startF - 6;
    const entrada = interpolate(frame, [startF - 6, startF], [0, 1], clamp);
    const some = interpolate(frame - (startF + QUEDA), [0, 9], [1, 0], clamp);
    return { y, op: vivo ? entrada * some : 0, t };
  };
  const gE = gota(gotaEsqAt);
  const gD = gota(gotaDirAt);
  const nivelE = interpolate(frame - (gotaEsqAt + QUEDA), [0, 20], [0, 0.86], { ...clamp, easing: OUT });
  const nivelD = interpolate(frame - (gotaDirAt + QUEDA), [0, 20], [0, 0.86], { ...clamp, easing: OUT });

  const tombo = interpolate(frame, [impactFrame - 16, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const baseE = X_E + (X_V - X_E) * tombo;
  const baseD = X_D + (X_V - X_D) * tombo;
  const angE = -TILT * tombo;
  const angD = TILT * tombo;

  const CRESCE = impactFrame + 2;
  const cres = spring({ frame: frame - CRESCE, fps, config: { damping: 15, mass: 0.9, stiffness: 140 } });
  const alturaN = (CHAO - TOP_Y) * cres;
  const topoN = CHAO - alturaN;
  const meiaBaseB = 22, meiaBaseT = 74;
  const meiaT = meiaBaseB + (meiaBaseT - meiaBaseB) * cres;

  const PRONTA = CRESCE + 34;
  const nomeOp = interpolate(frame - PRONTA, [0, 8], [0, 1], clamp);
  const nomeIn = spring({ frame: frame - PRONTA, fps, config: { damping: 12, mass: 0.5, stiffness: 210 } });
  const seloOp = interpolate(frame - PRONTA - 10, [0, 9], [0, 1], clamp);

  const hitX = boxL + X_V * S;
  const hitY = boxT + CHAO * S;

  const fsCol = Math.max(minFs, 30);
  const fsGota = Math.max(minFs, 28);
  const fsNome = Math.max(minFs, 32);
  const fsSelo = Math.max(minFs, 28);

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg, overflow: "hidden",
    }}>
      {!transparent && <Vignette color={corColuna} />}
      {transparent ? (
        <Scrim
          cx={((boxL + ((INK_L + INK_R) / 2) * S) / 1920) * 100}
          cy={((boxT + ((INK_T + INK_B) / 2) * S) / 1080) * 100}
          rx={(((INK_R - INK_L) * S) / 1920) * 70}
          ry={(((INK_B - INK_T) * S) / 1080) * 70}
          intensity={scrimIntensity * op} />
      ) : null}

      <div style={{
        position: "relative", left: boxL, top: boxT, width: CW * S, height: CH * S,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`, opacity: op,
      }}>
        <svg width={CW * S} height={CH * S} viewBox={`0 0 ${CW} ${CH}`} style={{ overflow: "visible" }}>
          <defs>
            <GlowDefs id="tc-glow" std={5} />
            <GlowDefs id="tc-glow-s" std={2.2} />
            <linearGradient id="tc-nova" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor={corNova} stopOpacity="0.34" />
              <stop offset="100%" stopColor={corNova} stopOpacity="0.06" />
            </linearGradient>
          </defs>

          <line x1={34} y1={CHAO} x2={34 + (638) * chao} y2={CHAO} stroke="#7C879A"
            strokeWidth={10} strokeOpacity={0.16} strokeLinecap="round" />
          <line x1={34} y1={CHAO} x2={34 + (638) * chao} y2={CHAO} stroke="#8B95A7"
            strokeWidth={2.8} strokeOpacity={0.9} strokeLinecap="round" />

          {[
            { bx: baseE, ang: angE, p: sobe(0), nivel: nivelE },
            { bx: baseD, ang: angD, p: sobe(1), nivel: nivelD },
          ].map((c, i) => {
            if (c.p <= 0.002) return null;
            const h = COL_H * c.p;

            const fade = interpolate(tombo, [0.55, 1], [1, 0.72], clamp);
            return (
              <g key={i} transform={`translate(${c.bx} ${CHAO}) rotate(${c.ang})`} opacity={fade}>
                <rect x={-COL_W / 2} y={-h} width={COL_W} height={h} rx={8}
                  fill={corColuna} fillOpacity={0.07}
                  stroke={corColuna} strokeWidth={3.2} strokeOpacity={0.92}
                  filter="url(#tc-glow-s)" />
                {c.nivel > 0.01 ? (
                  <rect x={-COL_W / 2 + 4} y={-h * c.nivel + 4} width={COL_W - 8}
                    height={Math.max(0, h * c.nivel - 8)} rx={5}
                    fill={corColuna} fillOpacity={0.30} />
                ) : null}
              </g>
            );
          })}

          {cres > 0.004 ? (
            <g>
              <polygon
                points={`${X_V - meiaBaseB},${CHAO} ${X_V + meiaBaseB},${CHAO} ${X_V + meiaT},${topoN} ${X_V - meiaT},${topoN}`}
                fill="url(#tc-nova)" stroke={corNova} strokeWidth={4} strokeOpacity={0.96} />
              <line x1={X_V - meiaT + 10} y1={topoN} x2={X_V + meiaT - 10} y2={topoN}
                stroke={corNova} strokeWidth={12} strokeOpacity={0.22} strokeLinecap="round" />
              <line x1={X_V - meiaT + 10} y1={topoN} x2={X_V + meiaT - 10} y2={topoN}
                stroke={corNova} strokeWidth={4.4} strokeOpacity={0.98} strokeLinecap="round" />
            </g>
          ) : null}

          {tombo > 0.35 ? (
            <circle cx={X_V} cy={CHAO} r={interpolate(
              spring({ frame: frame - impactFrame + 2, fps, config: { damping: 9, mass: 0.4, stiffness: 240 } }),
              [0, 0.5, 1], [3, 22, 12], clamp)}
              fill={corFlash} filter="url(#tc-glow)" opacity={0.95} />
          ) : null}

          {[{ g: gE, x: X_E, txt: gotaEsq }, { g: gD, x: X_D, txt: gotaDir }].map((d, i) =>
            d.g.op <= 0.01 ? null : (
              <g key={i} opacity={d.g.op}>
                <rect x={d.x - 80} y={d.g.y - 23} width={160} height={46} rx={23}
                  fill="#0B0D12" fillOpacity={0.9} stroke={corGota} strokeWidth={2.4} strokeOpacity={0.9} />
                <text x={d.x} y={d.g.y + 10.5} textAnchor="middle" fontFamily={SANS} fontWeight={800}
                  fontSize={fsGota} fill={corGota} letterSpacing={1.2}>{d.txt}</text>
              </g>
            ),
          )}

          <text x={X_E} y={300} textAnchor="middle" fontFamily={SANS} fontWeight={800}
            fontSize={fsCol} fill="#E6E8EE" letterSpacing={2.4} style={{ filter: HALO }}
            opacity={interpolate(frame, [3, 10], [0, 1], clamp)}>{labelEsq}</text>
          <text x={X_D} y={300} textAnchor="middle" fontFamily={SANS} fontWeight={800}
            fontSize={fsCol} fill="#E6E8EE" letterSpacing={2.4} style={{ filter: HALO }}
            opacity={interpolate(frame, [6, 13], [0, 1], clamp)}>{labelDir}</text>

          {nomeOp > 0.01 ? (
            <g opacity={nomeOp} transform={`translate(${X_V} 34) scale(${interpolate(nomeIn, [0, 0.6, 1], [1.4, 0.97, 1], clamp)}) translate(${-X_V} -34)`}>
              <text x={X_V} y={34} textAnchor="middle" fontFamily={SANS} fontWeight={800}
                fontSize={fsNome} fill={corNova} letterSpacing={3} style={{ filter: HALO }}>{labelNova}</text>
            </g>
          ) : null}

          {seloOp > 0.01 ? (
            <g opacity={seloOp}>
              <rect
                x={34 - 14}
                y={340 - Math.round(fsSelo * 0.95)}
                rx={7}
                width={Math.round(
                  Math.max(seloL1.length, seloL2.length) * (fsSelo * 0.62 + 1.6) + 28,
                )}
                height={Math.round(fsSelo * 1.25) + 32}
                fill="rgba(9,11,15,0.95)"
              />
              <text x={34} y={340} fontFamily={SANS} fontWeight={800} fontSize={fsSelo}
                fill={corNova} letterSpacing={1.6} style={{ filter: HALO }}>{seloL1}</text>
              <text x={34} y={372} fontFamily={SANS} fontWeight={800} fontSize={fsSelo}
                fill="#E6E8EE" letterSpacing={1.6} style={{ filter: HALO }}>{seloL2}</text>
            </g>
          ) : null}
        </svg>
      </div>

      <div style={{ position: "absolute", left: hitX, top: hitY, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corNova, corFlash]}
          count={12} spread={120 * S} />
      </div>
      <Flash opacity={flash} color={corFlash}
        at={`${(hitX / 1920) * 100}% ${(hitY / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

export const terceiraDefaults: Props = {
  labelEsq: "TÉCNICA",
  labelDir: "LÓGICA",
  gotaEsq: "ESTUDO",
  gotaDir: "PRÁTICA",
  labelNova: "MAESTRIA",
  seloL1: "NÃO É A 3ª COLUNA.",
  seloL2: "É O QUE NASCE DAS OUTRAS DUAS.",
  gotaEsqAt: 60,
  gotaDirAt: 162,
  impactFrame: 204,
  durF: 330,
  corColuna: KIN.cyan,
  corGota: KIN.paper,
  corNova: KIN.gold,
  corFlash: KIN.paper,
  scrimIntensity: 0.92,
  transparent: true,
  anchor: "left",
};

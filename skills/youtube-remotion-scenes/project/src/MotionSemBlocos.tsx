import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { clamp, fit, Flash, GlowDefs, KIN, OUT, PISO, Ricochet, Scrim, SNAP, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;
const MONO = loadMono("normal", { weights: ["400", "700"], subsets: ["latin"] }).fontFamily;

const PAINEL = "#0B0D12";
const CARD = "#131A25";
const ARESTA_MORTA = "#586377";
const HALO = "0 0 3px #000, 0 0 10px rgba(0,0,0,0.95)";

const linhaSchema = z.object({
  txt: z.string(),

  ind: z.number(),
});

export const semBlocosSchema = z.object({

  linhas: z.array(linhaSchema),

  selo: z.string(),

  seloAt: z.number(),

  impactFrame: z.number(),
  durF: z.number(),
  corMoldura: z.string(),
  corTexto: z.string(),
  corFio: z.string(),

  padLeft: z.number(),
  padTop: z.number(),
  boxW: z.number(),
  boxH: z.number(),

  scrim: z.number(),
  scrimCx: z.number(),
  scrimCy: z.number(),
  scrimRx: z.number(),
  scrimRy: z.number(),
  transparent: z.boolean(),
});
export type Props = z.infer<typeof semBlocosSchema>;

export const MotionSemBlocos: React.FC<Props> = ({
  linhas, selo, seloAt, impactFrame, durF,
  corMoldura, corTexto, corFio,
  padLeft, padTop, boxW, boxH, scrim, scrimCx, scrimCy, scrimRx, scrimRy, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: 1.7, pulse: 0.12,
  });

  const op = interpolate(frame, [1, 8, durF - 12, durF - 2], [0, 1, 1, 0], clamp);

  const GUT = boxW * 0.058;
  const PADX = boxW * 0.028;
  const RH = boxH * 0.19;
  const GAP = boxH * 0.03;
  const ROWS_TOP = boxH * 0.02;
  const INDENT = boxW * 0.045;
  const rowY = (i: number) => ROWS_TOP + i * (RH + GAP);
  const rowsBottom = rowY(Math.max(0, linhas.length - 1)) + RH;

  const indMax = Math.max(0, ...linhas.map((l) => l.ind));
  const DOT = boxW * 0.078;

  const availTxt = boxW - GUT - PADX * 2 - INDENT * indMax - DOT;
  const maxChars = Math.max(1, ...linhas.map((l) => l.txt.length));
  const txtFs = fit(maxChars, availTxt, PISO, 40, 0.6);

  const off = interpolate(frame - impactFrame, [0, 20], [0, 1], { ...clamp, easing: OUT });
  const back = interpolate(frame - seloAt, [0, 16], [0, 1], { ...clamp, easing: SNAP });
  const peel = Math.min(1, Math.max(0, off - back));

  const seloEntra = Math.max(impactFrame + 20, seloAt - 72);
  const seloLinhas = selo.split("|");
  const SELO_TOP = boxH * 0.70;
  const seloFs = fit(
    Math.max(1, ...seloLinhas.map((l) => l.length)),
    boxW,
    PISO,
    Math.floor((boxH - SELO_TOP) / (seloLinhas.length * 1.15)),
    0.6,
  );
  const seloOp = interpolate(frame - seloEntra, [0, 8], [0, 1], clamp);
  const stampIn = spring({ frame: frame - seloAt, fps, config: { damping: 12, mass: 0.5, stiffness: 230 } });
  const stamp = interpolate(stampIn, [0, 0.5, 1], [0, 1, 1], clamp);
  const stampScale = 1 + interpolate(stampIn, [0, 0.4, 1], [0, 0.09, 0], clamp);

  const hitX = boxW * 0.5;
  const hitY = rowsBottom * 0.5;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={corMoldura} />}
      {scrim > 0 ? (
        <Scrim cx={scrimCx} cy={scrimCy} rx={scrimRx} ry={scrimRy} intensity={scrim * op} />
      ) : null}

      <div style={{
        position: "absolute", left: padLeft, top: padTop, width: boxW, height: boxH,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`,
        transformOrigin: "50% 40%", opacity: op,
      }}>
        <svg width={boxW} height={boxH} viewBox={`0 0 ${boxW} ${boxH}`} style={{ overflow: "visible" }}>
          <defs>
            <GlowDefs id="sb-glow" std={4} />
          </defs>

          <rect x={0} y={ROWS_TOP - GAP * 0.6} width={boxW} height={rowsBottom - ROWS_TOP + GAP * 1.2}
            rx={6} fill={PAINEL} opacity={0.92 * peel} />
          <rect x={0} y={ROWS_TOP - GAP * 0.6} width={boxW} height={rowsBottom - ROWS_TOP + GAP * 1.2}
            rx={6} fill="none" stroke={ARESTA_MORTA} strokeWidth={1.5} opacity={0.75 * peel} />

          {linhas.map((_, i) => {
            const p = spring({ frame: frame - (1 + i * 4), fps, config: { damping: 14, mass: 0.5, stiffness: 200 } });
            if (p <= 0.01 || i === 0) return null;
            const y0 = rowY(i - 1) + RH * 0.5;
            const y1 = rowY(i) + RH * 0.5;
            const x = GUT * 0.5;
            return (
              <g key={`fio-${i}`} opacity={p}>
                <line x1={x} y1={y0} x2={x} y2={y1} stroke={corFio} strokeWidth={13} opacity={0.16} />
                <line x1={x} y1={y0} x2={x} y2={y1} stroke={corFio} strokeWidth={3.4} />
              </g>
            );
          })}
          {linhas.map((_, i) => {
            const p = spring({ frame: frame - (1 + i * 4), fps, config: { damping: 14, mass: 0.5, stiffness: 200 } });
            if (p <= 0.01) return null;
            return (
              <circle key={`no-${i}`} cx={GUT * 0.5} cy={rowY(i) + RH * 0.5} r={6.5}
                fill={corFio} opacity={p} filter="url(#sb-glow)" />
            );
          })}

          {linhas.map((l, i) => {
            const p = spring({ frame: frame - (1 + i * 4), fps, config: { damping: 14, mass: 0.5, stiffness: 200 } });
            if (p <= 0.01) return null;
            const x = GUT + INDENT * l.ind;
            const y = rowY(i);
            const w = boxW - x;
            const nasce = interpolate(p, [0, 1], [0.86, 1], clamp);
            const veste = 1 - peel;

            const d = Math.max(0, Math.min(1, (off - i * 0.06) / 0.94)) - back;
            const fuga = Math.max(0, Math.min(1, d));
            return (
              <g key={`bloco-${i}`} opacity={p} transform={`translate(${x} ${y}) scale(${nasce})`}>
                <rect x={0} y={0} width={w} height={RH} rx={14} fill={CARD} opacity={0.94 * veste} />
                <rect x={0} y={0} width={w} height={RH} rx={14} fill="none"
                  stroke={corMoldura} strokeWidth={2.2} opacity={0.85 * veste} />
                <rect x={16} y={7} width={Math.min(126, w * 0.34)} height={7} rx={3.5}
                  fill={corMoldura} opacity={veste === 0 ? 0 : 1 - fuga}
                  transform={`translate(${-fuga * 34} ${-fuga * 52}) rotate(${-fuga * 16} 16 10)`} />
                <circle cx={w - 22} cy={RH * 0.5} r={7}
                  fill={corMoldura} opacity={veste === 0 ? 0 : 1 - fuga}
                  transform={`translate(${fuga * 26} ${fuga * 78})`} />
                {[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sy], k) => {
                  const cxp = sx > 0 ? 14 : w - 14;
                  const cyp = sy > 0 ? 14 : RH - 14;
                  return (
                    <path key={k}
                      d={`M${cxp - sx * 14},${cyp} L${cxp},${cyp} L${cxp},${cyp - sy * 14}`}
                      fill="none" stroke={corMoldura} strokeWidth={3.4}
                      strokeLinecap="round" strokeLinejoin="round"
                      opacity={veste === 0 ? 0 : (1 - fuga) * 0.95}
                      transform={`translate(${-sx * fuga * 58} ${-sy * fuga * 46}) rotate(${fuga * 30 * sx} ${cxp} ${cyp})`} />
                  );
                })}
              </g>
            );
          })}
        </svg>

        {linhas.map((l, i) => {
          const p = spring({ frame: frame - (1 + i * 4), fps, config: { damping: 14, mass: 0.5, stiffness: 200 } });
          if (p <= 0.01) return null;
          return (
            <div key={`txt-${i}`} style={{
              position: "absolute",
              left: GUT + INDENT * l.ind + PADX,
              top: rowY(i) + RH * 0.5,
              transform: "translateY(-50%)",
              fontFamily: MONO, fontWeight: 400, fontSize: txtFs, lineHeight: 1.2,
              color: corTexto, whiteSpace: "pre", opacity: p, textShadow: HALO,
            }}>{l.txt}</div>
          );
        })}

        <div style={{
          position: "absolute", left: 0, top: SELO_TOP, width: boxW,
          textAlign: "center", opacity: seloOp,
          transform: `scale(${stampScale})`, transformOrigin: "50% 0%",
          fontFamily: SANS, fontWeight: 800, fontSize: seloFs, lineHeight: 1.15,
          textShadow: HALO,
        }}>
          {seloLinhas.map((l, i) => (
            <div key={i} style={{
              color: i === seloLinhas.length - 1
                ? (stamp > 0.5 ? corFio : corTexto)
                : corTexto,
            }}>{l}</div>
          ))}
        </div>

        <div style={{ position: "absolute", left: hitX, top: hitY }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corMoldura, corFio]}
            count={12} spread={boxW * 0.32} />
        </div>
      </div>

      <Flash opacity={flash * 0.8} color={corMoldura} at={`${padLeft + hitX}px ${padTop + hitY}px`} />
    </AbsoluteFill>
  );
};

export const semBlocosDefaults: Props = {
  linhas: [
    { txt: "se comprou → não envia", ind: 0 },
    { txt: "se não tem tag → etiqueta", ind: 0 },
    { txt: "então dispara", ind: 1 },
  ],
  selo: "TIRE OS BLOCOS.|A ORDEM CONTINUA LÁ.",
  seloAt: 226,
  impactFrame: 141,
  durF: 261,
  corMoldura: KIN.cyan,
  corTexto: KIN.paper,
  corFio: KIN.gold,
  padLeft: 1306,
  padTop: 32,
  boxW: 576,
  boxH: 335,
  scrim: 0.6,
  scrimCx: 83,
  scrimCy: 18.5,
  scrimRx: 44,
  scrimRy: 46,
  transparent: true,
};

export const calcSemBlocos = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 261)),
});

import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { loadFont as loadSerif } from "@remotion/google-fonts/PlayfairDisplay";
import { clamp, fit, Flash, KIN, OUT, PISO, Ricochet, Scrim, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;
const SERIF = loadSerif("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;

export const palavraChiqueSchema = z.object({

  palavra: z.string(),

  traducao: z.string(),

  highlight: z.string(),
  corSerifa: z.string(),
  corOrnamento: z.string(),
  corTraducao: z.string(),
  corMarca: z.string(),

  boxL: z.number(),
  boxT: z.number(),
  boxW: z.number(),
  boxH: z.number(),

  scrimIntensity: z.number(),

  scrimSpread: z.number(),
  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean(),
});
export type Props = z.infer<typeof palavraChiqueSchema>;

const VOO: [number, number, number][] = [
  [240, -380, -34],
  [150, -430, 26],
  [400, -300, 34],
  [200, -330, 30],
  [330, -280, -24],
  [460, -240, -30],
];

export const MotionPalavraChique: React.FC<Props> = ({
  palavra, traducao, highlight, corSerifa, corOrnamento, corTraducao, corMarca,
  boxL, boxT, boxW, boxH, scrimIntensity, scrimSpread, impactFrame, durF, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: transparent ? 1.8 : 3.2, pulse: 0.12,
  });

  const op = interpolate(frame, [1, 5, durF - 7, durF - 2], [0, 1, 1, 0], clamp);
  const nasce = spring({ frame: frame - 1, fps, config: { damping: 13, mass: 0.5, stiffness: 210 } });
  const orna = interpolate(nasce, [0, 0.55, 1], [0.9, 1.04, 1], clamp);

  const gingado = Math.sin(frame * 0.21) * 0.9;

  const t = Math.max(0, frame - impactFrame);
  const rip = interpolate(t, [0, 7], [0, 1], clamp);
  const ripAcc = rip * rip;
  const ripOp = interpolate(t, [2, 7], [1, 0], clamp);

  const poe = spring({ frame: frame - impactFrame - 4, fps, config: { damping: 11, mass: 0.5, stiffness: 240 } });
  const traOp = interpolate(frame - impactFrame, [4, 8], [0, 1], clamp);
  const traSc = interpolate(poe, [0, 0.6, 1], [1.24, 0.97, 1], clamp);

  const paint = interpolate(frame - impactFrame, [9, 19], [0, 1], { ...clamp, easing: OUT });

  const CX = boxW / 2;
  const CY = boxH * 0.49;

  const linhas = traducao.split("|");
  const maxChars = Math.max(...linhas.map((l) => l.length));
  const fsTrad = fit(maxChars, boxW - 30, PISO, 88, 0.6);

  const fsSerif = fit(palavra.length, boxW - 62, PISO, 78, 0.72);

  const inkHalfH = Math.max(linhas.length * fsTrad * 1.06, fsSerif * 1.9) / 2 + 18;
  const scrimRx = (((boxW / 2 + 40) / 0.38) * scrimSpread * 100) / 1920;
  const scrimRy = ((inkHalfH / 0.38) * scrimSpread * 100) / 1080;

  const orn = (i: number, children: React.ReactNode) => (
    <g key={i}
      transform={`translate(${VOO[i][0] * ripAcc} ${VOO[i][1] * ripAcc}) rotate(${VOO[i][2] * ripAcc} ${CX} ${CY})`}
      opacity={ripOp}>
      {children}
    </g>
  );

  const filete = (y: number, sinal: number) => {
    const xa = sinal < 0 ? 46 : CX + 46;
    const xb = sinal < 0 ? CX - 46 : boxW - 46;
    const ponta = sinal < 0 ? xa : xb;
    return (
      <>
        <line x1={xa} y1={y - 4} x2={xb} y2={y - 4} stroke={corOrnamento} strokeWidth={3} strokeLinecap="round" />
        <line x1={xa + (sinal < 0 ? 16 : 0)} y1={y + 4} x2={xb - (sinal < 0 ? 0 : 16)} y2={y + 4}
          stroke={corOrnamento} strokeWidth={1.6} strokeLinecap="round" opacity={0.85} />
        <rect x={ponta - 6} y={y - 6} width={12} height={12} fill={corOrnamento}
          transform={`rotate(45 ${ponta} ${y})`} />
      </>
    );
  };

  const laco = (y: number, flip: number) => (
    <g transform={`translate(${CX} ${y}) scale(1 ${flip})`}>
      <path d="M -40 0 C -30 -16, -10 -16, 0 -3 C 10 -16, 30 -16, 40 0 C 30 14, 10 14, 0 2 C -10 14, -30 14, -40 0 Z"
        fill="none" stroke={corOrnamento} strokeWidth={2.6} strokeLinejoin="round" />
      <circle cx={0} cy={0} r={3.4} fill={corOrnamento} />
    </g>
  );

  const yTop = CY - fsSerif * 0.92;
  const yBot = CY + fsSerif * 0.92;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={corMarca} />}
      {transparent && scrimIntensity > 0 ? (
        <Scrim cx={((boxL + boxW / 2) / 1920) * 100} cy={((boxT + CY) / 1080) * 100}
          rx={scrimRx} ry={scrimRy} intensity={scrimIntensity} />
      ) : null}

      <div style={{
        position: "absolute", left: boxL, top: boxT, width: boxW, height: boxH, opacity: op,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`, transformOrigin: "50% 50%",
      }}>
        {ripOp > 0.01 ? (
          <div style={{
            position: "absolute", inset: 0,
            transform: `scale(${orna}) rotate(${gingado * (1 - rip)}deg)`, transformOrigin: "50% 50%",
          }}>
            <svg width={boxW} height={boxH} viewBox={`0 0 ${boxW} ${boxH}`}
              style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              <g stroke="rgba(7,9,14,0.9)" fill="rgba(7,9,14,0.9)" opacity={ripOp}>
                <g transform={`translate(${VOO[0][0] * ripAcc} ${VOO[0][1] * ripAcc})`}>
                  <line x1={46} y1={yTop - 4} x2={CX - 46} y2={yTop - 4} strokeWidth={9} strokeLinecap="round" />
                </g>
                <g transform={`translate(${VOO[2][0] * ripAcc} ${VOO[2][1] * ripAcc})`}>
                  <line x1={CX + 46} y1={yTop - 4} x2={boxW - 46} y2={yTop - 4} strokeWidth={9} strokeLinecap="round" />
                </g>
                <g transform={`translate(${VOO[3][0] * ripAcc} ${VOO[3][1] * ripAcc})`}>
                  <line x1={46} y1={yBot - 4} x2={CX - 46} y2={yBot - 4} strokeWidth={9} strokeLinecap="round" />
                </g>
                <g transform={`translate(${VOO[5][0] * ripAcc} ${VOO[5][1] * ripAcc})`}>
                  <line x1={CX + 46} y1={yBot - 4} x2={boxW - 46} y2={yBot - 4} strokeWidth={9} strokeLinecap="round" />
                </g>
              </g>
              {orn(0, filete(yTop, -1))}
              {orn(2, filete(yTop, 1))}
              {orn(3, filete(yBot, -1))}
              {orn(5, filete(yBot, 1))}
              {orn(1, laco(yTop, -1))}
              {orn(4, laco(yBot, 1))}
            </svg>

            <div style={{
              position: "absolute", left: 0, top: CY - fsSerif * 0.72, width: boxW,
              textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: fsSerif,
              lineHeight: 1.06, letterSpacing: 2, color: corSerifa, whiteSpace: "pre",
              textShadow: "0 0 3px #000, 0 0 9px #000, 0 6px 18px rgba(0,0,0,0.95)",
              opacity: ripOp,

              transform: `translate(${40 * ripAcc}px, ${-340 * ripAcc}px) rotate(${-14 * ripAcc}deg) scale(${1 + 0.14 * ripAcc}, ${1 - 0.3 * ripAcc})`,
              transformOrigin: "50% 50%",
            }}>{palavra}</div>
          </div>
        ) : null}

        {traOp > 0.01 ? (
          <div style={{
            position: "absolute", left: 0, top: 0, width: boxW, height: boxH,
            display: "flex", alignItems: "center", justifyContent: "center",
            opacity: traOp, transform: `scale(${traSc})`, transformOrigin: "50% 50%",
          }}>
            <div style={{
              position: "relative", fontFamily: SANS, fontWeight: 800, fontSize: fsTrad,
              lineHeight: 1.06, color: corTraducao, textAlign: "center", whiteSpace: "pre-wrap",
              letterSpacing: -0.5,
              textShadow: "0 0 2px #000, 0 0 5px #000, 0 0 14px rgba(0,0,0,0.95), 0 8px 20px rgba(0,0,0,0.95)",
            }}>
              {linhas.map((linha, li) => {
                const i = highlight ? linha.toLowerCase().indexOf(highlight.toLowerCase()) : -1;
                if (i < 0) return <div key={li}>{linha}</div>;
                const antes = linha.slice(0, i);
                const hit = linha.slice(i, i + highlight.length);
                const depois = linha.slice(i + highlight.length);
                return (
                  <div key={li}>
                    {antes}
                    <span style={{ position: "relative", display: "inline-block", whiteSpace: "pre-wrap", margin: "0 0.06em" }}>
                      <span style={{ position: "relative", zIndex: 0, color: corTraducao }}>{hit}</span>
                      <span style={{

                        position: "absolute", left: "-0.06em", top: "-0.05em", bottom: "-0.07em",
                        background: corMarca, width: `calc(${paint * 100}% + 0.12em)`,
                        borderRadius: 4, transform: "rotate(-0.6deg)", opacity: 0.95, zIndex: 1,
                      }} />
                      <span style={{
                        position: "absolute", left: 0, top: 0, width: "100%",
                        clipPath: `inset(-30% ${(1 - paint) * 100}% -30% 0)`,
                        zIndex: 2, color: KIN.bg, whiteSpace: "pre", textShadow: "none",
                      }}>{hit}</span>
                    </span>
                    {depois}
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        <div style={{ position: "absolute", left: CX, top: CY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[corMarca, corTraducao]} count={12} spread={132} />
        </div>
      </div>

      <Flash opacity={flash} color={corMarca} at={`${boxL + boxW / 2}px ${boxT + boxH / 2}px`} />
    </AbsoluteFill>
  );
};

export const palavraChiqueDefaults: Props = {
  palavra: "SOBERANO",
  traducao: "SEM PEDIR|LICENÇA",
  highlight: "LICENÇA",
  corSerifa: KIN.gold,
  corOrnamento: "#8A7A4E",
  corTraducao: KIN.paper,
  corMarca: KIN.gold,
  boxL: 1440,
  boxT: 60,
  boxW: 460,
  boxH: 410,
  scrimIntensity: 0.88,
  scrimSpread: 1,
  impactFrame: 12,
  durF: 48,
  transparent: true,
};

export const calcPalavraChique = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF)),
});

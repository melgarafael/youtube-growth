import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, OUT, PISO, Ricochet, Scrim, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const HALO = "0 0 2px #000, 0 0 6px #000, 0 3px 16px rgba(0,0,0,0.92)";
const TRILHO = "#586377";

export const estoqueDeAnosSchema = z.object({
  mode: z.enum(["comprime", "acervo"]),

  barras: z.number(),
  eyebrow: z.string(),

  unidade: z.string(),

  carimbo: z.string(),

  densidade: z.string(),

  anoDe: z.string(),
  anoAte: z.string(),

  porMarcador: z.number(),

  impactFrame: z.number(),

  travaF: z.number(),
  durF: z.number(),
  color: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top", "topRight"]),

  scale: z.number(),
  padTop: z.number(),
  padSide: z.number(),

  scrim: z.boolean(),
});
export type Props = z.infer<typeof estoqueDeAnosSchema>;

export const MotionEstoqueDeAnos: React.FC<Props> = ({
  mode, barras, eyebrow, unidade, carimbo, densidade, anoDe, anoAte, porMarcador,
  impactFrame, travaF, durF, color, transparent, anchor, scale, padTop, padSide, scrim,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const acervo = mode === "acervo";
  const S = Math.max(0.2, scale);

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: transparent ? 1.7 : 3.2,
    pulse: 0.11,
  });

  const op = interpolate(frame, [1, 8, durF - 12, durF - 3], [0, 1, 1, 0], clamp);

  const DW = acervo ? 1680 : 900;
  const VH = acervo ? 820 : 740;
  const FW = DW * S, FH = VH * S;
  const boxLeft =
    anchor === "topRight" ? 1920 - padSide - FW : anchor === "top" ? padSide : (1920 - FW) / 2;
  const boxTop = anchor === "center" ? (1080 - FH) / 2 : padTop;

  const minFs = Math.ceil(PISO / S);
  const fsEyebrow = Math.max(minFs, acervo ? 56 : 66);
  const fsUnidade = Math.max(minFs, acervo ? 60 : 78);
  const fsCarimbo = Math.max(minFs, acervo ? 52 : 72);
  const fsNumero = Math.max(minFs, acervo ? 120 : 200);
  const fsDensidade = Math.max(minFs, acervo ? 66 : 60);

  const alturaDe = (i: number) => {
    const env = Math.sin(((i + 0.5) / barras) * Math.PI) ** 0.6;
    const ruido = ((i * 137 + 41) % 100) / 100;
    return (0.80 + 0.20 * env) * (0.60 + 0.40 * ruido);
  };

  const BAND_X0 = acervo ? 60 : 24;
  const BAND_X1 = DW - BAND_X0;
  const BAND_W = BAND_X1 - BAND_X0;
  const BASE_Y = acervo ? 470 : 588;
  const H_MAX = acervo ? 380 : 186;
  const pitch = BAND_W / barras;
  const BW = pitch * 0.62;

  const fimSweep = acervo ? Math.max(24, travaF - 18) : Math.max(10, impactFrame - 2);
  const nasceEm = (i: number) => 1 + (i / barras) * (fimSweep - 1);
  const nascidos = Math.min(barras, Math.max(0, Math.floor(((frame - 1) / Math.max(1, fimSweep - 1)) * barras)));

  const kColapso = acervo ? 0 : interpolate(frame, [travaF - 20, travaF], [0, 1], { ...clamp, easing: SUCK });
  const blocoW = BAND_W * 0.34;
  const blocoX0 = BAND_X0 + (BAND_W - blocoW) / 2;
  const pitchDenso = blocoW / barras;

  const aterrissa = spring({ frame: frame - travaF, fps, config: { damping: 9, mass: 0.7, stiffness: 210 } });
  const squash = acervo ? 0 : interpolate(aterrissa, [0, 0.42, 1], [0, 1, 0], clamp);

  const reguaT = interpolate(frame - Math.max(10, impactFrame), [0, 9], [0.24, 1], { ...clamp, easing: OUT });
  const reguaDes = interpolate(frame, [2, 12], [0, 1], { ...clamp, easing: OUT });
  const travaT = interpolate(frame - travaF, [0, 9], [0, 1], { ...clamp, easing: SUCK });

  const seloAt = travaF + 8;
  const seloIn = spring({ frame: frame - seloAt, fps, config: { damping: 12, mass: 0.6, stiffness: 200 } });
  const seloOp = interpolate(frame - seloAt, [0, 6], [0, 1], clamp);

  const hitX = boxLeft + FW / 2;
  const hitY = boxTop + (acervo ? BASE_Y - H_MAX * 0.45 : BASE_Y - 40) * S;

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        overflow: "hidden",
        justifyContent: anchor === "center" ? "center" : "flex-start",
        alignItems: anchor === "topRight" ? "flex-end" : anchor === "top" ? "flex-start" : "center",
        paddingTop: anchor === "center" ? 0 : padTop,
        paddingRight: anchor === "topRight" ? padSide : 0,
        paddingLeft: anchor === "top" ? padSide : 0,
      }}
    >
      {!transparent && <Vignette color={color} />}
      {scrim && (
        <Scrim
          cx={((boxLeft + FW / 2) / 1920) * 100}
          cy={((boxTop + FH / 2) / 1080) * 100}
          rx={(FW / 1920) * 100 * 1.3}
          ry={(FH / 1080) * 100 * 1.1}
          intensity={0.78 * op}
        />
      )}

      <div
        style={{
          position: "relative",
          width: FW,
          height: FH,
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`,
          opacity: op,
        }}
      >
        <div style={{ position: "relative", width: DW, height: VH, transform: `scale(${S})`, transformOrigin: "top left" }}>
          {eyebrow ? (
            <div
              style={{
                position: "absolute", left: 0, top: 0, whiteSpace: "nowrap",
                fontFamily: SANS, fontWeight: 800, fontSize: fsEyebrow, letterSpacing: fsEyebrow * 0.09,
                color: "#D6D2C6", textShadow: HALO,
                opacity: interpolate(frame, [1, 7], [0, 1], clamp),
              }}
            >
              {eyebrow}
            </div>
          ) : null}

          {!acervo ? (
            <>
              <div
                style={{
                  position: "absolute", left: 0, top: fsEyebrow + 24, whiteSpace: "nowrap",
                  fontFamily: SANS, fontWeight: 800, fontSize: fsNumero, lineHeight: 0.92,
                  color, letterSpacing: -fsNumero * 0.02,
                  textShadow: `0 0 ${10 + flash * 60}px ${color}66, 0 4px 22px rgba(0,0,0,0.95)`,
                }}
              >
                {nascidos}
              </div>
              {unidade ? (
                <div
                  style={{
                    position: "absolute", left: 4, top: fsEyebrow + 26 + fsNumero * 0.98, whiteSpace: "nowrap",
                    fontFamily: SANS, fontWeight: 800, fontSize: fsUnidade, letterSpacing: fsUnidade * 0.03,
                    color: "#FFFFFF", textShadow: HALO,
                    opacity: interpolate(frame - (impactFrame + 5), [0, 7], [0, 1], clamp),
                  }}
                >
                  {unidade}
                </div>
              ) : null}
            </>
          ) : null}

          <svg
            width={DW} height={VH} viewBox={`0 0 ${DW} ${VH}`}
            style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
          >
            <defs>
              <linearGradient id="eda-barra" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor={color} stopOpacity="0.42" />
                <stop offset="100%" stopColor={color} stopOpacity="1" />
              </linearGradient>
            </defs>

            <rect
              x={(BAND_X0 - 10) + (blocoX0 - 8 - (BAND_X0 - 10)) * kColapso}
              y={BASE_Y}
              width={(BAND_W + 20) + (blocoW + 16 - (BAND_W + 20)) * kColapso}
              height={4} rx={2} fill={TRILHO} opacity={0.9}
            />

            <g
              transform={
                acervo
                  ? undefined
                  : `translate(${(BAND_X0 + BAND_W / 2)} ${BASE_Y}) scale(${1 + 0.05 * squash} ${1 - 0.09 * squash}) translate(${-(BAND_X0 + BAND_W / 2)} ${-BASE_Y})`
              }
            >
              {Array.from({ length: barras }, (_, i) => {
                const p = spring({
                  frame: frame - nasceEm(i), fps,
                  config: { damping: 17, mass: 0.5, stiffness: 190 },
                });
                if (p <= 0.003) return null;
                const h = H_MAX * alturaDe(i) * Math.min(1, p);
                const xSolto = BAND_X0 + i * pitch + (pitch - BW) / 2;
                const xDenso = blocoX0 + i * pitchDenso;
                const x = xSolto + (xDenso - xSolto) * kColapso;
                const w = BW + (pitchDenso * 1.02 - BW) * kColapso;
                const idade = Math.max(0, frame - nasceEm(i));
                const quente = interpolate(idade, [0, 12], [1, 0], clamp);
                return (
                  <g key={i}>
                    <rect x={x} y={BASE_Y - h} width={Math.max(1.6, w)} height={h} rx={Math.min(3, w / 2)} fill="url(#eda-barra)" />
                    {quente > 0.03 ? (
                      <rect x={x} y={BASE_Y - h - 2} width={Math.max(1.6, w)} height={5} rx={2} fill="#FFF3D6" opacity={quente} />
                    ) : null}
                  </g>
                );
              })}
            </g>

            {acervo
              ? Array.from({ length: Math.floor(barras / Math.max(1, porMarcador)) }, (_, k) => {
                  const idx = (k + 1) * porMarcador;
                  const x = BAND_X0 + idx * pitch;
                  const aceso = frame >= nasceEm(Math.min(barras - 1, idx - 1)) + 4;
                  return (
                    <g key={`m-${k}`} opacity={aceso ? 1 : 0.34}>
                      <rect x={x - 2.5} y={BASE_Y - 16} width={5} height={40} rx={2.5} fill={aceso ? color : TRILHO} />
                      {aceso ? (
                        <rect
                          x={x - 6} y={BASE_Y - 18} width={12} height={44} rx={6}
                          fill={color} opacity={0.16 + 0.14 * travaT}
                        />
                      ) : null}
                    </g>
                  );
                })
              : null}

            {acervo ? (
              <>
                <rect
                  x={BAND_X0 - 10} y={BASE_Y + 40} width={(BAND_W + 20) * reguaDes} height={16} rx={8}
                  fill={color} opacity={(0.10 + 0.16 * travaT) * reguaT}
                />
                <rect
                  x={BAND_X0 - 10} y={BASE_Y + 44.5} width={(BAND_W + 20) * reguaDes} height={7} rx={3.5}
                  fill={color} opacity={0.30 + 0.62 * reguaT}
                />
              </>
            ) : null}
          </svg>

          {acervo ? (
            <>
              <div
                style={{
                  position: "absolute", left: BAND_X0 - 10, top: BASE_Y + 74, whiteSpace: "nowrap",
                  fontFamily: SANS, fontWeight: 800, fontSize: fsUnidade, color: "#E6E8EE", textShadow: HALO,
                  opacity: interpolate(frame, [2, 9], [0, 1], clamp),
                }}
              >
                {anoDe}
              </div>
              <div
                style={{
                  position: "absolute", right: BAND_X0 - 10, top: BASE_Y + 74, whiteSpace: "nowrap",
                  fontFamily: SANS, fontWeight: 800, fontSize: fsUnidade, color: "#E6E8EE", textShadow: HALO,
                  opacity: interpolate(frame - Math.max(6, impactFrame - 6), [0, 8], [0, 1], clamp),
                }}
              >
                {anoAte}
              </div>
            </>
          ) : null}

          {(acervo ? densidade : carimbo) ? (
            <div
              style={{
                position: "absolute",
                left: acervo ? 0 : 0,
                right: acervo ? 0 : undefined,
top: acervo ? BASE_Y + 178 : BASE_Y + 44,
                textAlign: acervo ? "center" : "left",
                opacity: seloOp,
                transform: `translateY(${(1 - Math.min(1, seloIn)) * 22}px) rotate(${acervo ? 0 : -1.6}deg)`,
                transformOrigin: "left top",
              }}
            >
              <span
                style={{
                  display: "inline-block", whiteSpace: "nowrap",
                  fontFamily: SANS, fontWeight: 800,
                  fontSize: acervo ? fsDensidade : fsCarimbo,
                  letterSpacing: (acervo ? fsDensidade : fsCarimbo) * 0.02,
                  color: acervo ? "#FFFFFF" : KIN.bg,
                  background: acervo ? "transparent" : color,
                  border: acervo ? "none" : `3px solid ${color}`,
                  borderRadius: acervo ? 0 : 10,
                  padding: acervo ? 0 : `${fsCarimbo * 0.16}px ${fsCarimbo * 0.3}px`,
                  textShadow: acervo ? HALO : "none",
                  boxShadow: acervo ? "none" : `0 0 ${26 * Math.min(1, seloIn)}px ${color}66`,
                }}
              >
                {acervo ? densidade : carimbo}
              </span>
            </div>
          ) : null}
        </div>
      </div>

      <div style={{ position: "absolute", left: hitX, top: hitY }}>
        <Ricochet
          frame={frame} fps={fps} impactFrame={travaF} colors={[color, color]}
          count={acervo ? 6 : 4} spread={(acervo ? 150 : 120) * S}
        />
      </div>
      <Flash opacity={flash * (transparent ? 0.55 : 1)} color={color} at={`${hitX}px ${hitY}px`} />
    </AbsoluteFill>
  );
};

export const estoqueDeAnosDefaults: Props = {
  mode: "comprime",
  barras: 48,
  eyebrow: "O QUE CUSTOU",
  unidade: "MESES DE PRÁTICA",
  carimbo: "1 MÊS DE ENTREGA",
  densidade: "",
  anoDe: "",
  anoAte: "",
  porMarcador: 12,
  impactFrame: 13,
  travaF: 84,
  durF: 165,
  color: KIN.gold,
  transparent: true,
  anchor: "topRight",
  scale: 0.44,
  padTop: 210,
  padSide: 42,
  scrim: true,
};

export const calcEstoqueDeAnos = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 165)),
});

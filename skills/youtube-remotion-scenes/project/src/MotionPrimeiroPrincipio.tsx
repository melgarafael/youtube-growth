import {
  AbsoluteFill,
  Easing,
  interpolate,
  interpolateColors,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, cobre, fit, Flash, KIN, OUT, PISO, Ricochet, Scrim, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const HALO =
  "0 0 2px #000, 0 0 4px #000, 0 0 9px rgba(0,0,0,0.95), 0 2px 18px rgba(0,0,0,0.92)";
const DW = 1180;
const DH = 640;
const IND = 46;
const RESERVA_NUM = 86;

const K = 0.64;
const FLIP = 34;

const PILULA = "rgba(9,11,15,0.95)";
const PILL_X = 18;
const PILL_Y = 5;

export const principioSchema = z.object({
  mode: z.enum(["descida", "inversao"]),

  degraus: z.array(z.object({ label: z.string(), n: z.string(), at: z.number() })),
  selo: z.string(),

  flipStart: z.number(),

  subidaStart: z.number(),
  corDegrau: z.string(),
  corFio: z.string(),
  corAcende: z.string(),
  impactFrame: z.number(),
  durF: z.number(),

  scale: z.number(),

  padLeft: z.number(),
  padTop: z.number(),
  anchor: z.enum(["topLeft", "center"]),
  transparent: z.boolean(),
  scrim: z.boolean(),
});
export type Props = z.infer<typeof principioSchema>;

export const MotionPrimeiroPrincipio: React.FC<Props> = ({
  mode,
  degraus,
  selo,
  flipStart,
  subidaStart,
  corDegrau,
  corFio,
  corAcende,
  impactFrame,
  durF,
  scale,
  padLeft,
  padTop,
  anchor,
  transparent,
  scrim,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const canto = anchor === "topLeft";
  const S = scale;
  const inv = mode === "inversao";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: canto ? 1.7 : 3.2,
    pulse: 0.1,
  });

  const op = interpolate(frame, [1, 8, durF - 5, durF - 1], [0, 1, 1, 0], clamp);

  const n = Math.max(1, degraus.length);
  const minFs = Math.ceil(PISO / S);

  const pitch = Math.floor(DH / n);

  const fsCap = Math.min(
    ...degraus.map((d, i) => (DW - 30 - RESERVA_NUM - i * IND) / Math.max(1, d.label.length * K)),
  );
  const labFs = Math.max(minFs, Math.min(62, pitch - 10, Math.floor(fsCap)));
  const rowH = labFs + 14;
  const numFs = Math.max(minFs, Math.round(labFs * 0.66));
  const badgeD = Math.round(labFs * 1.15);
  const seloGap = 12;

  const seloFs = Math.max(minFs, fit(selo.length, DW - 40, minFs, 60, K));

  const rowTop = (i: number) => i * pitch + (pitch - rowH) / 2;

  const gx = canto ? padLeft : (1920 - DW * S) / 2;

  const gy = canto ? padTop : (1080 - (DH + 90) * S) / 2;

  const seloW = (selo.length * 0.7 * seloFs + 30) * S + PILL_X * 2;
  const seloLeft = Math.min(gx, 1870 - seloW);

  const flipDeg = inv
    ? interpolate(frame, [flipStart, flipStart + FLIP], [0, 180], {
        ...clamp,
        easing: Easing.inOut(Easing.cubic),
      })
    : 0;
  const espelhado = flipDeg >= 90;

  const litT = inv
    ? interpolate(frame, [subidaStart, impactFrame], [n, -0.6], { ...clamp, easing: SUCK })
    : interpolate(frame, [impactFrame, impactFrame + 22], [n, -0.6], { ...clamp, easing: OUT });

  const chegada = inv ? interpolate(frame, [impactFrame - 2, impactFrame + 4], [0, 1], clamp) : 1;
  const idxDestino = inv ? 0 : n - 1;

  const numDe = flipStart + FLIP;

  const seloIn = interpolate(frame, [impactFrame + 4, impactFrame + 10], [0, 1], clamp);

  const resp = 0.86 + 0.14 * Math.sin(frame / 14);

  const nasceDe = (i: number) => (inv ? 1 + i * 0.7 : degraus[i].at - 11);

  const hitIdx = inv ? 0 : n - 1;
  const hitDesignX = hitIdx * IND + 80;
  const hitX = gx + (espelhado ? DW - hitDesignX : hitDesignX) * S;
  const hitY = gy + (rowTop(hitIdx) + rowH / 2) * S;

  const pt = Math.max(0, Math.min(n - 1, litT));
  const pulsoVivo = inv && frame >= subidaStart && frame <= impactFrame + 3;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={corAcende} />}
      {scrim && (
        <Scrim
          cx={((gx + (DW * S) / 2) / 1920) * 100}
          cy={((gy + (DH * S) / 2) / 1080) * 100}
          rx={((DW * S) / 1920) * 100}

          ry={cobre((DH * S) / 2, 1080)}
          intensity={0.86 * op}
        />
      )}

      <div
        style={{
          position: "absolute",
          left: gx,
          top: gy,
          width: DW * S,
          height: DH * S,
          opacity: op,
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse}) perspective(2200px) rotateY(${flipDeg}deg)`,
          transformOrigin: "50% 50%",
        }}
      >
        <div
          style={{
            position: "relative",
            width: DW,
            height: DH,
            transform: `scale(${S})`,
            transformOrigin: "0 0",
          }}
        >
          <svg
            width={DW}
            height={DH}
            viewBox={`0 0 ${DW} ${DH}`}
            style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
          >
            {degraus.slice(0, n - 1).map((_, i) => {
              const p = spring({
                frame: frame - nasceDe(i + 1) - 3,
                fps,
                config: { damping: 17, mass: 0.5, stiffness: 200 },
              });
              if (p <= 0.01) return null;
              const x1 = i * IND + 12;
              const y1 = rowTop(i) + rowH;
              const yFim = rowTop(i + 1) + rowH * 0.6;
              const x2 = (i + 1) * IND + 12;
              const yV = y1 + (yFim - y1) * Math.min(1, p / 0.7);
              const tH = Math.max(0, (p - 0.7) / 0.3);
              const xH = x1 + (x2 - x1) * tH;
              const o = resp * (0.9 * p);
              return (
                <g key={i}>
                  <line x1={x1} y1={y1} x2={x1} y2={yV} stroke="#05070B" strokeWidth={11} strokeOpacity={0.62 * o} />
                  <line x1={x1} y1={y1} x2={x1} y2={yV} stroke={corFio} strokeWidth={16} strokeOpacity={0.16 * o} />
                  <line x1={x1} y1={y1} x2={x1} y2={yV} stroke={corFio} strokeWidth={4} strokeOpacity={0.92 * o} />
                  {tH > 0 && (
                    <>
                      <line x1={x1} y1={yFim} x2={xH} y2={yFim} stroke="#05070B" strokeWidth={11} strokeOpacity={0.62 * o} />
                      <line x1={x1} y1={yFim} x2={xH} y2={yFim} stroke={corFio} strokeWidth={16} strokeOpacity={0.16 * o} />
                      <line x1={x1} y1={yFim} x2={xH} y2={yFim} stroke={corFio} strokeWidth={4} strokeOpacity={0.92 * o} />
                    </>
                  )}
                </g>
              );
            })}
          </svg>

          {degraus.map((d, i) => {
            const nasce = nasceDe(i);
            const p = spring({
              frame: frame - nasce,
              fps,
              config: { damping: 15, mass: 0.5, stiffness: 210 },
            });
            if (p <= 0.004) return null;

            const varre = Math.max(0, 1 - Math.abs(litT - i) / 1.6);
            const passou = litT < i ? 1 : 0;
            const destino = i === idxDestino ? chegada : 0;
            const brilho = Math.max(varre, passou * 0.34, destino);
            const cor = interpolateColors(destino, [0, 1], [corDegrau, corAcende]);
            const corHex = destino > 0.5 ? corAcende : corFio;
            const numOp = inv
              ? interpolate(frame, [numDe + (n - 1 - i) * 4, numDe + (n - 1 - i) * 4 + 8], [0, 1], clamp)
              : 0;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: i * IND,
                  top: rowTop(i),
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  paddingBottom: 6,
                  borderBottom: `3px solid ${cor}`,
                  boxShadow: `0 2px 3px rgba(0,0,0,0.85), 0 3px ${8 + 22 * brilho}px ${corHex}${brilho > 0.45 ? "88" : "2A"}`,
                  opacity: interpolate(p, [0, 0.35], [0, 1], clamp),
                  transform: `${espelhado ? "scaleX(-1) " : ""}translateY(${interpolate(p, [0, 1], [-16, 0])}px)`,
                }}
              >
                {numOp > 0.01 && (
                  <div
                    style={{
                      width: badgeD,
                      height: badgeD,
                      borderRadius: "50%",
                      border: `3px solid ${corFio}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: SANS,
                      fontWeight: 800,
                      fontSize: numFs,
                      lineHeight: 1,
                      color: corFio,
                      opacity: numOp,
                      textShadow: HALO,
                      flexShrink: 0,
                    }}
                  >
                    {d.n}
                  </div>
                )}
                <span
                  style={{
                    fontFamily: SANS,
                    fontWeight: 800,
                    fontSize: labFs,
                    lineHeight: 1.04,
                    letterSpacing: 0.5,
                    color: cor,
                    whiteSpace: "pre",
                    textShadow: HALO,
                    filter: `brightness(${1 + 0.35 * brilho})`,
                  }}
                >
                  {d.label}
                </span>
              </div>
            );
          })}

          {pulsoVivo && (
            <div
              style={{
                position: "absolute",
                left: pt * IND + 12 - 11,
                top: pt * pitch + (pitch - rowH) / 2 + rowH - 11,
                width: 22,
                height: 22,
                borderRadius: "50%",
                background: corAcende,
                boxShadow: `0 0 22px ${corAcende}, 0 0 60px ${corAcende}88`,
              }}
            />
          )}
        </div>
      </div>

      {inv && Math.abs(flipDeg - 90) < 24 && (
        <div
          style={{
            position: "absolute",
            left: gx + (DW * S) / 2 - 3,
            top: gy + 10 * S,
            width: 6,
            height: DH * S - 20 * S,
            background: corFio,
            borderRadius: 3,
            opacity: Math.max(0, 1 - Math.abs(flipDeg - 90) / 24) * 0.9,
            boxShadow: `0 0 26px ${corFio}, 0 0 70px ${corFio}66`,
          }}
        />
      )}

      {seloIn > 0.01 && (
        <div
          style={{
            position: "absolute",
            left: seloLeft,
            top: gy + (DH + seloGap) * S + interpolate(seloIn, [0, 1], [14, 0]),
            display: "flex",
            alignItems: "center",
            gap: 14 * S,

            background: PILULA,
            borderRadius: 8,
            padding: `${PILL_Y}px ${PILL_X}px`,
            opacity: seloIn,
          }}
        >
          <div
            style={{

              width: Math.max(5, 7 * S),
              height: seloFs * S,
              background: corAcende,
              borderRadius: 4,
            }}
          />
          <span
            style={{
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: seloFs * S,
              lineHeight: 1,
              letterSpacing: 1.5 * S,
              color: KIN.paper,
              whiteSpace: "pre",
              textShadow: HALO,
            }}
          >
            {selo}
          </span>
        </div>
      )}

      <div style={{ position: "absolute", left: hitX, top: hitY, width: 0, height: 0 }}>
        <Ricochet
          frame={frame}
          fps={fps}
          impactFrame={impactFrame}
          colors={[corAcende, corFio]}
          count={12}
          spread={150 * S}
        />
      </div>
      <Flash opacity={flash} color={corAcende} at={`${hitX}px ${hitY}px`} />
    </AbsoluteFill>
  );
};

export const principioDefaults: Props = {
  mode: "descida",
  degraus: [
    { label: "DINHEIRO", n: "8", at: 12 },
    { label: "TRANSAÇÃO ENTRE 2 PESSOAS", n: "7", at: 72 },
    { label: "UM ITEM DE VALOR", n: "6", at: 264 },
    { label: "UM PRODUTO", n: "5", at: 507 },
    { label: "PESSOAS QUE QUEREM", n: "4", at: 597 },
    { label: "ONDE ELAS ESTÃO", n: "3", at: 882 },
    { label: "COMO APRESENTAR", n: "2", at: 1029 },
    { label: "ESTRATÉGIAS DE VENDA", n: "1", at: 1134 },
  ],
  selo: "8 PERGUNTAS. NENHUMA FERRAMENTA.",
  flipStart: 12,
  subidaStart: 120,
  corDegrau: KIN.paper,
  corFio: KIN.cyan,
  corAcende: KIN.gold,
  impactFrame: 1134,
  durF: 1200,
  scale: 0.504,
  padLeft: 1240,
  padTop: 43,
  anchor: "topLeft",
  transparent: true,
  scrim: true,
};

export const calcPrincipio = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF)),
});

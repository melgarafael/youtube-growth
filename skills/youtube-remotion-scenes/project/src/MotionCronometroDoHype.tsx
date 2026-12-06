import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, KIN, PISO, Ricochet, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const VW0 = 1720;
const VH0 = 900;
const CX = 520, CY = 460, R = 300;
const G_X0 = 1000, G_DX = 300;
const G_Y0 = 360, G_DY = -80;
const G_K0 = 0.6, G_KF = 0.73;
const ZERO_F = 3;

const dois = (n: number) => String(Math.floor(n)).padStart(2, "0");

export const cronometroSchema = z.object({

  ciclos: z.array(z.string()),

  fecho: z.string(),

  taxa: z.number(),

  reinicio: z.number(),

  impactFrame: z.number(),

  beat2: z.number(),

  passoFantasma: z.number(),
  durF: z.number(),
  scale: z.number(),
  corAtivo: z.string(),
  corFantasma: z.string(),

  corFantasmaTexto: z.string(),
  corFecho: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
});
export type Props = z.infer<typeof cronometroSchema>;

export const MotionCronometroDoHype: React.FC<Props> = ({
  ciclos, fecho, taxa, reinicio, impactFrame, beat2, passoFantasma, durF, scale,
  corAtivo, corFantasma, corFantasmaTexto, corFecho, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const S = scale;
  const atTop = transparent && anchor === "top";

  const i1 = useImpact(frame, fps, impactFrame, { shake: atTop ? 1.8 : 3.2, pulse: 0 });

  const i2 = useImpact(frame, fps, beat2, { shake: 1.2, pulse: 0.09 });

  const op = interpolate(frame, [1, 6, durF - 8, durF - 2], [0, 1, 1, 0], clamp);
  const nasce = spring({ frame: frame - 1, fps, config: { damping: 16, mass: 0.5, stiffness: 190 } });

  const v =
    frame < impactFrame
      ? (impactFrame - frame) * taxa
      : frame < impactFrame + ZERO_F
        ? 0
        : (reinicio - (frame - impactFrame - ZERO_F)) * taxa;
  const hh = dois((v / 3600) % 100);
  const mm = dois((v / 60) % 60);
  const ss = dois(v % 60);
  const zerado = frame >= impactFrame && frame < impactFrame + ZERO_F;

  const cheio = frame < impactFrame ? (impactFrame - frame) / Math.max(1, impactFrame) : v / (reinicio * taxa);
  const CIRC = 2 * Math.PI * R;

  const ang = -frame * 23;

  const fsCarimbo = (txt: string) => fit(Math.max(1, txt.length), 420 * S, PISO, 44 * S, 0.6);

  const fechoOp = interpolate(frame - beat2 - 6, [0, 8], [0, 1], clamp);
  const fsFecho = fit(Math.max(1, fecho.length), 1240 * S, PISO, 52 * S, 0.5);

  const VW = VW0 * S, VH = VH0 * S;
  const frameHitX = (1920 - VW) / 2 + CX * S;
  const frameHitY = (1080 - VH) / 2 + CY * S;

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        overflow: "hidden",
        justifyContent: atTop ? "flex-start" : "center",
        alignItems: atTop ? "flex-start" : "center",
        paddingTop: atTop ? 96 : 0,
        paddingLeft: atTop ? 74 : 0,
      }}
    >
      {!transparent && <Vignette color={corAtivo} />}

      <div
        style={{
          position: "relative",
          width: VW,
          height: VH,
          transform: `translate(${i1.shakeX + i2.shakeX}px, ${i1.shakeY + i2.shakeY}px) scale(${1 + i2.pulse})`,
          opacity: op,
        }}
      >
        <svg width={VW} height={VH} viewBox={`0 0 ${VW0} ${VH0}`} style={{ overflow: "visible" }}>
          {ciclos.map((_, i) => {
            const born = impactFrame + 4 + i * passoFantasma;
            const p = spring({ frame: frame - born, fps, config: { damping: 15, mass: 0.5, stiffness: 150 } });
            if (p <= 0.003) return null;
            const t = interpolate(p, [0, 1], [0, 1], { ...clamp, easing: SUCK });
            const gx = CX + (G_X0 + i * G_DX - CX) * t;
            const gy = CY + (G_Y0 + i * G_DY - CY) * t;
            const gk = 1 + (G_K0 * Math.pow(G_KF, i) - 1) * t;
            const gr = R * gk;
            return (
              <g key={`gh-${i}`} opacity={(0.62 - i * 0.09) * Math.min(1, p * 2)}>
                <circle cx={gx} cy={gy} r={gr} fill="none" stroke={corFantasma} strokeWidth={16 * gk} opacity={0.14} />
                <circle cx={gx} cy={gy} r={gr} fill="none" stroke={corFantasma} strokeWidth={6 * gk} />
                <circle
                  cx={gx} cy={gy} r={gr * 0.8} fill="none" stroke={corFantasma}
                  strokeWidth={12 * gk} strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * gr * 0.8 * (0.18 + i * 0.11)} ${2 * Math.PI * gr * 0.8}`}
                  transform={`rotate(-90 ${gx} ${gy})`} opacity={0.7}
                />
                <line
                  x1={gx} y1={gy}
                  x2={gx + gr * 0.62 * Math.cos(((-64 - i * 47) * Math.PI) / 180)}
                  y2={gy + gr * 0.62 * Math.sin(((-64 - i * 47) * Math.PI) / 180)}
                  stroke={corFantasma} strokeWidth={7 * gk} strokeLinecap="round" opacity={0.85}
                />
              </g>
            );
          })}

          <g opacity={nasce}>
            <circle cx={CX} cy={CY} r={R} fill="none" stroke={corAtivo} strokeWidth={26} opacity={0.1} />
            <circle cx={CX} cy={CY} r={R} fill={KIN.bg} fillOpacity={0.72} stroke={corAtivo}
              strokeWidth={7} opacity={0.22} />
            <circle
              cx={CX} cy={CY} r={R} fill="none" stroke={corAtivo} strokeWidth={14} strokeLinecap="butt"
              strokeDasharray={`${CIRC * Math.max(0, Math.min(1, cheio))} ${CIRC}`}
              transform={`rotate(-90 ${CX} ${CY})`}
              opacity={zerado ? 0.25 : 1}
            />
            {Array.from({ length: 12 }, (_, i) => {
              const a = ((i * 30 - 90) * Math.PI) / 180;
              const r1 = R - 46, r2 = R - 26;
              return (
                <line key={`tk-${i}`}
                  x1={CX + r1 * Math.cos(a)} y1={CY + r1 * Math.sin(a)}
                  x2={CX + r2 * Math.cos(a)} y2={CY + r2 * Math.sin(a)}
                  stroke={corAtivo} strokeWidth={i % 3 === 0 ? 6 : 3}
                  opacity={i % 3 === 0 ? 0.72 : 0.34} />
              );
            })}
            <line
              x1={CX} y1={CY}
              x2={CX + (R - 52) * Math.cos(((ang - 90) * Math.PI) / 180)}
              y2={CY + (R - 52) * Math.sin(((ang - 90) * Math.PI) / 180)}
              stroke={corAtivo} strokeWidth={8} strokeLinecap="round" opacity={0.9}
            />
            <circle cx={CX} cy={CY} r={12} fill={corAtivo} />
          </g>
        </svg>

        <div style={{ position: "absolute", left: CX * S, top: CY * S, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[corAtivo, corFantasma]} count={12} spread={220 * S} />
        </div>

        <div
          style={{
            position: "absolute",
            left: (CX - R) * S, top: (CY - 60) * S, width: 2 * R * S,
            display: "flex", justifyContent: "center",
            opacity: nasce,
          }}
        >
          <div
            style={{
              display: "flex", alignItems: "baseline",
              fontFamily: SANS, fontWeight: 800, fontSize: 92 * S,
              letterSpacing: -1 * S,
              color: zerado ? "#FFFFFF" : corAtivo,
              textShadow: "0 0 2px #000, 0 0 10px #000",
              background: "rgba(11,13,18,0.94)",
              padding: `${6 * S}px ${20 * S}px`,
              borderRadius: 8 * S,
              whiteSpace: "nowrap",
            }}
          >
            <span>{hh}</span>
            <span style={{ opacity: 0.55, padding: `0 ${4 * S}px` }}>:</span>
            <span>{mm}</span>
            <span style={{ opacity: 0.55, padding: `0 ${4 * S}px` }}>:</span>
            <span style={{ filter: zerado ? "none" : `blur(${1.9 * S}px)` }}>{ss}</span>
          </div>
        </div>

        {ciclos.map((txt, i) => {
          const born = impactFrame + 4 + i * passoFantasma;
          const p = spring({ frame: frame - born, fps, config: { damping: 15, mass: 0.5, stiffness: 150 } });
          if (p <= 0.02) return null;
          const t = interpolate(p, [0, 1], [0, 1], { ...clamp, easing: SUCK });
          const gx = CX + (G_X0 + i * G_DX - CX) * t;
          const gy = CY + (G_Y0 + i * G_DY - CY) * t;
          const fsc = fsCarimbo(txt);
          const w = txt.length * fsc * 0.62 + 44 * S;
          const gk = 1 + (G_K0 * Math.pow(G_KF, i) - 1) * t;
          return (
            <div
              key={`st-${i}`}
              style={{
                position: "absolute",
                left: gx * S - w / 2,
                top: (gy + R * gk) * S + 14 * S,
                width: w,
                padding: `${8 * S}px 0`,
                textAlign: "center",
                border: `${3 * S}px solid ${corFantasmaTexto}`,
                borderRadius: 6 * S,
                background: "rgba(11,13,18,0.8)",
                transform: `rotate(-5deg) scale(${interpolate(p, [0, 0.5, 1], [1.7, 1.04, 1], clamp)})`,
                opacity: interpolate(p, [0, 0.3], [0, 1], clamp) * (0.92 - i * 0.06),
                fontFamily: SANS, fontWeight: 800, fontSize: fsc,
                letterSpacing: 3 * S, color: corFantasmaTexto,
                textShadow: "0 0 2px #000, 0 0 8px #000",
                whiteSpace: "nowrap",
              }}
            >
              {txt}
            </div>
          );
        })}

        <div
          style={{
            position: "absolute", left: 0, top: (VH0 - 108) * S, width: VW, textAlign: "center",
            fontFamily: SANS, fontWeight: 600, fontSize: fsFecho, color: corFecho,
            opacity: fechoOp,
            transform: `translateY(${interpolate(fechoOp, [0, 1], [16 * S, 0], clamp)}px)`,
            textShadow: "0 0 2px #000, 0 0 6px #000",
            whiteSpace: "nowrap",
          }}
        >
          {fecho}
        </div>

      </div>

      <Flash opacity={i1.flash} color={corAtivo} at={`${frameHitX}px ${frameHitY}px`} />
    </AbsoluteFill>
  );
};

export const cronometroDefaults: Props = {
  ciclos: ["METAVERSO", "NO-CODE", "“DATA DRIVEN”"],
  fecho: "você já ouviu esse cronômetro. 3 vezes.",
  taxa: 887,
  reinicio: 275,
  impactFrame: 26,
  beat2: 90,
  passoFantasma: 23,
  durF: 195,
  scale: 1,
  corAtivo: KIN.red,
  corFantasma: "#5A6172",
  corFantasmaTexto: "#98A1B2",
  corFecho: KIN.paper,
  transparent: false,
  anchor: "center",
};

export const calcCronometro = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 195)),
});

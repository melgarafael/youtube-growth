import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, cobre, Flash, GlowDefs, KIN, PISO, Ricochet, Scrim, SNAP, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const estrelaMetaSchema = z.object({

  de: z.number(),

  meta: z.number(),
  rotuloDe: z.string(),
  rotuloMeta: z.string(),

  selo: z.string(),

  impactFrame: z.number(),
  durF: z.number(),

  larguraMax: z.number(),
  cor: z.string(),
  corMeta: z.string(),
  scrim: z.number(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  top: z.number(),
});
type Props = z.infer<typeof estrelaMetaSchema>;

const BH = 56;
const Y_BLOCO = 0;
const H_BLOCO = 96;
const Y_PISTA = 118;
const Y_TRACOS = Y_PISTA + BH + 8;
const Y_SELO = Y_TRACOS + 34;

const ROT = Math.max(PISO, 36);
const NUM = 50;
const W_BLOCO = 620;
const STAGE_H = Y_SELO + 58;

const br = (v: number) => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const Estrela: React.FC<{ cor: string; s: number; glow: number }> = ({ cor, s, glow }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" style={{
    flexShrink: 0,
    filter: glow > 0.02 ? `drop-shadow(0 0 ${4 + glow * 10}px ${cor})` : undefined,
  }}>
    <path
      d="M12 2.6 L14.9 9.1 L22 9.9 L16.7 14.6 L18.2 21.6 L12 18 L5.8 21.6 L7.3 14.6 L2 9.9 L9.1 9.1 Z"
      fill={cor}
    />
  </svg>
);

export const MotionEstrelaMeta: React.FC<Props> = ({
  de, meta, rotuloDe, rotuloMeta, selo, impactFrame, durF, larguraMax,
  cor, corMeta, scrim, transparent, anchor, top,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";

  const px = larguraMax / Math.max(1, meta);
  const xA = px * de;
  const xB = larguraMax;

  const entra = interpolate(frame, [1, 9], [0, 1], clamp);

  const vida = interpolate(frame, [1, 9, durF - 4, durF - 1], [0, 1, 1, 0], clamp);

  const fimFill = Math.max(6, impactFrame);
  const iniFill = Math.max(1, fimFill - 48);
  const tFill = interpolate(frame, [iniFill, fimFill], [0, 1], { ...clamp, easing: SUCK });
  const burst = interpolate(frame - impactFrame, [0, 3, 10], [0, 1, 0], clamp);
  const fillW = xA * tFill + burst * xA * 0.14;
  const ext = interpolate(frame - impactFrame, [3, 24], [0, 1], { ...clamp, easing: SNAP });
  const pistaW = xA + (xB - xA) * ext;

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.8 : 3.4, pulse: 0.07,
  });

  const mb = spring({ frame: frame - impactFrame - 12, fps, config: { damping: 12, mass: 0.6, stiffness: 190 } });
  const mbOp = interpolate(frame - impactFrame - 12, [0, 7], [0, 1], clamp);
  const mbY = interpolate(mb, [0, 1], [-78, 0], clamp);
  const mbS = interpolate(mb, [0, 0.6, 1], [1.45, 0.97, 1], clamp);

  const seloIn = spring({ frame: frame - impactFrame - 26, fps, config: { damping: 13, mass: 0.6, stiffness: 200 } });
  const seloOp = interpolate(frame - impactFrame - 26, [0, 6], [0, 1], clamp);

  const respira = 0.72 + 0.28 * Math.sin(Math.max(0, frame - impactFrame - 20) * 0.16);

  const passo = Math.max(1, de / 5);
  const tracos: { x: number; op: number; k: number }[] = [];
  for (let k = 1; k * passo * px <= larguraMax + 0.5; k++) {
    const x = k * passo * px;
    tracos.push({
      x, k,
      op: Math.min(
        interpolate(frame, [4 + k * 3, 13 + k * 3], [0, 1], clamp),
        interpolate(pistaW, [x - 26, x], [0, 1], clamp),
      ),
    });
  }

  const stageL = Math.round((1920 - larguraMax) / 2);
  const stageT = atTop ? top : Math.round((1080 - STAGE_H) / 2);

  const slide = (1 - ext) * ((xB - xA) / 2);
  const pctX = ((stageL + slide + xA) / 1920) * 100;
  const pctY = ((stageT + Y_PISTA + BH / 2) / 1080) * 100;

  const valor = Math.round(de * tFill);

  const xValor = Math.max(190, Math.min(fillW, xA));

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, fontFamily: SANS }}>
      {!transparent && <Vignette color={cor} />}
      {transparent && scrim > 0 && (
        <Scrim
          cx={Math.round(((stageL + larguraMax / 2) / 1920) * 100)}
          cy={Math.round(((stageT + STAGE_H / 2) / 1080) * 100)}

          rx={Math.round(cobre(larguraMax / 2 + 150, 1920))}
          ry={Math.round(cobre(STAGE_H / 2 + 70, 1080))}
          intensity={scrim}
        />
      )}

      <div
        style={{
          position: "absolute", left: stageL, top: stageT, width: larguraMax, height: STAGE_H,
          opacity: vida,
          transform: `translate(${shakeX + slide}px, ${shakeY}px) scale(${1 + pulse})`,
          transformOrigin: "center",
        }}
      >
        <svg
          width={larguraMax} height={STAGE_H} viewBox={`0 0 ${larguraMax} ${STAGE_H}`}
          style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
        >
          <defs>
            <GlowDefs id="em-glow" std={7} />
          </defs>

          <rect
            x={0} y={Y_PISTA} width={Math.max(2, pistaW)} height={BH} rx={BH / 2}
            fill="#141922" stroke="#4A5566" strokeWidth={2.6} opacity={entra}
          />

          {tracos.map((t) => (
            <rect
              key={t.k} x={t.x - 2} y={Y_TRACOS} width={4} height={18}
              fill={t.x <= xA + 0.5 ? "#8C97A8" : corMeta} opacity={t.op * (t.x <= xA + 0.5 ? 1 : 0.85)}
            />
          ))}

          <rect
            x={0} y={Y_PISTA} width={Math.max(0.1, fillW)} height={BH} rx={BH / 2}
            fill={cor} opacity={entra} filter="url(#em-glow)"
          />
          <rect
            x={xA - 3.5} y={Y_PISTA - 30} width={7} height={BH + 60} rx={2}
            fill={KIN.paper} opacity={entra * (0.86 + 0.14 * respira)}
            style={{ filter: burst > 0.02 ? `drop-shadow(0 0 ${burst * 26}px #FFFFFF)` : undefined }}
          />
          {[0, 1, 2, 3, 4].map((k) => (
            <rect
              key={k} x={xB - 3} y={Y_PISTA - 26 + k * 22} width={6} height={13}
              fill={corMeta} opacity={mbOp * 0.95}
            />
          ))}
        </svg>

        <div
          style={{
            position: "absolute", left: xValor, top: Y_BLOCO, width: W_BLOCO, height: H_BLOCO,
            transform: "translateX(-50%)", textAlign: "center", opacity: entra,
          }}
        >
          <div style={{ fontWeight: 600, fontSize: ROT, letterSpacing: 1.6, color: "#D6D2C6" }}>
            {rotuloDe}
          </div>
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginTop: 8,
          }}>
            <Estrela cor={cor} s={46} glow={0.3 + burst} />
            <span style={{
              fontWeight: 800, fontSize: NUM, lineHeight: 1, color: cor,
              textShadow: `0 0 ${12 + burst * 26}px ${cor}AA, 0 4px 16px rgba(0,0,0,0.9)`,
            }}>{br(valor)}</span>
          </div>
        </div>

        <div
          style={{
            position: "absolute", left: xB, top: Y_BLOCO, width: W_BLOCO, height: H_BLOCO,
            transform: `translateX(-50%) translateY(${mbY}px) scale(${mbS})`,
            transformOrigin: "center bottom", textAlign: "center", opacity: mbOp,
          }}
        >
          <div style={{ fontWeight: 600, fontSize: ROT, letterSpacing: 1.6, color: "#CFE9D8" }}>
            {rotuloMeta}
          </div>
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginTop: 8,
          }}>
            <Estrela cor={corMeta} s={46} glow={0.35} />
            <span style={{
              fontWeight: 800, fontSize: NUM, lineHeight: 1, color: corMeta,
              textShadow: `0 0 16px ${corMeta}AA, 0 4px 16px rgba(0,0,0,0.9)`,
            }}>{br(meta)}</span>
          </div>
        </div>

        {selo ? (
          <div
            style={{
              position: "absolute", left: xA / 2, top: Y_SELO, transform:
                `translateX(-50%) scale(${interpolate(seloIn, [0, 0.6, 1], [1.5, 0.97, 1], clamp)}) rotate(-1.6deg)`,
              opacity: seloOp, fontWeight: 800, fontSize: 32, letterSpacing: 1.4,
              color: KIN.bg, background: corMeta, padding: "10px 26px", borderRadius: 7,
              whiteSpace: "nowrap", boxShadow: `0 12px 32px rgba(0,0,0,0.72), 0 0 ${seloOp * 22}px ${corMeta}66`,
            }}
          >
            {selo}
          </div>
        ) : null}

        <div style={{ position: "absolute", left: xA, top: Y_PISTA + BH / 2 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[cor, "#FFFFFF"]} count={14} spread={150} />
        </div>
      </div>

      <Flash opacity={flash * 0.5} color={cor} at={`${pctX.toFixed(1)}% ${pctY.toFixed(1)}%`} />
    </AbsoluteFill>
  );
};

export const estrelaMetaDefaults: Props = {
  de: 100,
  meta: 500,

  rotuloDe: "META DE 100 ⭐ · BATIDA",
  rotuloMeta: "PRÓXIMA: 500",

  selo: "",
  impactFrame: 72,
  durF: 150,
  larguraMax: 1240,
  cor: KIN.gold,
  corMeta: KIN.green,
  scrim: 0,
  transparent: false,
  anchor: "center",
  top: 150,
};

export const calcEstrelaMeta = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF)),
});

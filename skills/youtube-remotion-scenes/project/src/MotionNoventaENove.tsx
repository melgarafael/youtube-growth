import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, GlowDefs, KIN, OUT, Scrim, SUCK, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const MORTO = "#3E4654";
const MORTO_BORDA = "#59647A";

export const noventaSchema = z.object({

  cols: z.number().default(10),

  morrem: z.number().default(99),

  selo: z.string().default("VENDA PERDIDA"),

  sobrevivente: z.string().default(""),

  revelaFrame: z.number().default(38),
  impactFrame: z.number().default(56),
  durF: z.number().default(102),
  corVivo: z.string().default(KIN.green),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("center"),
});
type Props = z.infer<typeof noventaSchema>;

export const MotionNoventaENove: React.FC<Props> = ({
  cols, morrem, selo, sobrevivente, revelaFrame, impactFrame, durF, corVivo, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";

  const { shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: atTop ? 1.6 : 3.4, pulse: 0 });

  const op = interpolate(frame, [1, 7, durF - 9, durF - 2], [0, 1, 1, 0], clamp);

  const S = atTop ? 0.62 : 1;
  const VW = 1720 * S, VH = 900 * S;

  const total = cols * cols;
  const GAP = 14 * S;
  const BW = (VW - GAP * (cols + 1)) / cols;
  const BH = BW * 0.62;
  const gridH = cols * BH + GAP * (cols - 1);
  const gridY = (VH - gridH) / 2;

  const survCol = Math.floor(cols / 2) - 1;
  const survRow = Math.floor(cols / 2);
  const survIdx = survRow * cols + survCol;

  const cellX = (i: number) => GAP + (i % cols) * (BW + GAP);
  const cellY = (i: number) => gridY + Math.floor(i / cols) * (BH + GAP);

  const zoomT = interpolate(frame, [6, revelaFrame], [0, 1], { ...clamp, easing: SUCK });

  const ZOOM_MAX = cols * 1.15;
  const scale = interpolate(zoomT, [0, 1], [ZOOM_MAX, 1]);
  const survCX = cellX(survIdx) + BW / 2;
  const survCY = cellY(survIdx) + BH / 2;

  const camX = interpolate(zoomT, [0, 1], [VW / 2 - survCX, 0]);
  const camY = interpolate(zoomT, [0, 1], [VH / 2 - survCY, 0]);

  const maxD = Math.hypot(cols, cols);
  const mortos = new Set<number>();
  for (let i = 0, k = 0; i < total && k < morrem; i++) {
    if (i !== survIdx) { mortos.add(i); k++; }
  }

  const cells = Array.from({ length: total }, (_, i) => {
    const vivo = !mortos.has(i);
    const gx = i % cols, gy = Math.floor(i / cols);
    const d = Math.hypot(gx - survCol, gy - survRow) / maxD;
    const morreEm = impactFrame + d * 22;
    const t = frame - morreEm;

    const nasce = interpolate(frame, [4 + d * 10, 12 + d * 10], [0, 1], clamp);

    if (vivo || t <= 0) {
      return { i, gx, gy, y: 0, rot: 0, fade: nasce, vivo: true, morrendo: false };
    }

    const y = 1.05 * S * t * t;
    const rot = t * (gx < survCol ? -1.9 : 1.9) * 0.6;
    const fade = interpolate(y, [0, VH * 0.55, VH * 0.9], [1, 1, 0], clamp) * nasce;

    const cinza = interpolate(t, [0, 3], [0, 1], clamp);
    return { i, gx, gy, y, rot, fade, vivo: false, morrendo: true, cinza };
  });

  const restam = Math.max(
    total - morrem,
    Math.round(interpolate(frame, [impactFrame, impactFrame + 26], [total, total - morrem], { ...clamp, easing: OUT })),
  );
  const contOp = interpolate(frame, [revelaFrame - 6, revelaFrame + 4], [0, 1], clamp);

  const implode = interpolate(frame - impactFrame, [0, 5, 30], [0, 0.62, 0.22], clamp);

  const seloIn = spring({ frame: frame - impactFrame - 8, fps, config: { damping: 12, mass: 0.6, stiffness: 190 } });
  const seloScale = interpolate(seloIn, [0, 0.6, 1], [1.7, 0.96, 1], clamp);
  const seloOp = interpolate(frame - impactFrame - 8, [0, 5], [0, 1], clamp);

  const survPulse = 1 + 0.055 * Math.sin(Math.max(0, frame - impactFrame - 20) * 0.22);

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg, overflow: "hidden",
      justifyContent: atTop ? "flex-start" : "center", alignItems: atTop ? "flex-start" : "center",
      paddingTop: atTop ? 96 : 0, paddingLeft: atTop ? 74 : 0,
    }}>
      {atTop && <Scrim cx={42} cy={30} rx={56} ry={34} />}
      <div style={{ position: "relative", transform: `translate(${shakeX}px, ${shakeY}px)`, opacity: op }}>
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ overflow: "visible" }}>
          <defs>
            <GlowDefs id="n99-glow" std={6 * S} />
            <GlowDefs id="n99-glow-s" std={2.2 * S} />
          </defs>

          <g transform={`translate(${VW / 2}, ${VH / 2}) scale(${scale}) translate(${-VW / 2 + camX}, ${-VH / 2 + camY})`}>
            {cells.map((c) => {
              if (c.fade <= 0.012) return null;
              const x = cellX(c.i), y0 = cellY(c.i);
              const cor = c.vivo ? corVivo : MORTO;
              const borda = c.vivo ? corVivo : MORTO_BORDA;
              const opCor = c.vivo ? 1 : interpolate(c.cinza ?? 1, [0, 1], [1, 0.85]);
              const sc = c.i === survIdx ? survPulse : 1;
              return (
                <g key={c.i}
                  transform={`translate(${x + BW / 2}, ${y0 + c.y + BH / 2}) rotate(${c.rot}) scale(${sc}) translate(${-BW / 2}, ${-BH / 2})`}
                  opacity={c.fade * opCor}>
                  <path
                    d={`M ${BH * 0.22} 0 H ${BW - BH * 0.22} A ${BH * 0.22} ${BH * 0.22} 0 0 1 ${BW} ${BH * 0.22}
                        V ${BH - BH * 0.22} A ${BH * 0.22} ${BH * 0.22} 0 0 1 ${BW - BH * 0.22} ${BH}
                        H ${BH * 0.34} L 0 ${BH + BH * 0.2} V ${BH * 0.22}
                        A ${BH * 0.22} ${BH * 0.22} 0 0 1 ${BH * 0.22} 0 Z`}
                    fill={c.vivo ? cor : "#232A36"}
                    stroke={borda}
                    strokeWidth={(c.vivo ? 3.4 : 2.2) * S}
                    filter={c.vivo ? "url(#n99-glow)" : undefined}
                  />
                  {c.vivo ? (
                    <>
                      <rect x={BW * 0.14} y={BH * 0.3} width={BW * 0.62} height={BH * 0.11} rx={BH * 0.055} fill="#0B2A18" opacity={0.55} />
                      <rect x={BW * 0.14} y={BH * 0.54} width={BW * 0.4} height={BH * 0.11} rx={BH * 0.055} fill="#0B2A18" opacity={0.4} />
                    </>
                  ) : null}
                </g>
              );
            })}
          </g>
        </svg>

        <div style={{
          position: "absolute", right: atTop ? 18 * S : 40 * S, top: 26 * S, opacity: contOp,
          fontFamily: SANS, fontWeight: 800, textAlign: "right",
          textShadow: "0 3px 14px rgba(0,0,0,0.95)",
        }}>
          <div style={{ fontSize: 88 * S, color: restam <= total - morrem ? MORTO_BORDA : "#E6E8EE", lineHeight: 1 }}>
            {restam}
            <span style={{ fontSize: 40 * S, opacity: 0.5 }}>/{total}</span>
          </div>
          <div style={{ fontSize: 22 * S, color: "#8A93A5", letterSpacing: 3 * S, marginTop: 4 * S }}>
            AINDA VIVAS
          </div>
        </div>

        {selo ? (
          <div style={{
            position: "absolute", left: "50%", bottom: 34 * S,
            transform: `translateX(-50%) scale(${seloScale}) rotate(-2deg)`, opacity: seloOp,
            fontFamily: SANS, fontWeight: 800, fontSize: 46 * S, color: "#fff",
            background: KIN.red, padding: `${10 * S}px ${26 * S}px`, borderRadius: 7 * S,
            letterSpacing: 2 * S, boxShadow: `0 ${12 * S}px ${34 * S}px rgba(0,0,0,0.7)`,
          }}>{selo}</div>
        ) : null}

        {sobrevivente ? (
          <div style={{
            position: "absolute", left: `${((survCX) / VW) * 100}%`, top: `${((survCY + BH * 1.1) / VH) * 100}%`,
            transform: "translateX(-50%)",
            opacity: interpolate(frame - impactFrame, [22, 32], [0, 1], clamp),
            fontFamily: SANS, fontWeight: 800, fontSize: 26 * S, color: corVivo,
            letterSpacing: 2 * S, whiteSpace: "nowrap", textShadow: "0 3px 12px rgba(0,0,0,0.95)",
          }}>{sobrevivente}</div>
        ) : null}
      </div>

      {!transparent ? (
        <AbsoluteFill style={{
          background: `radial-gradient(58% 58% at 50% 50%, rgba(11,13,18,0) 30%, rgba(11,13,18,1) 100%)`,
          opacity: implode, mixBlendMode: "multiply", pointerEvents: "none",
        }} />
      ) : null}
    </AbsoluteFill>
  );
};

export const noventaDefaults: Props = {
  cols: 10,
  morrem: 99,
  selo: "VENDA PERDIDA",
  sobrevivente: "",
  revelaFrame: 38,
  impactFrame: 56,
  durF: 102,
  corVivo: KIN.green,
  anchor: "center",
};

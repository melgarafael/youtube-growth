import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, Ricochet, OUT, Scrim, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const ilhaSchema = z.object({
  impactFrame: z.number().default(38),

  rede: z.array(z.object({ label: z.string(), x: z.number(), y: z.number() })).default([
    { label: "AUTENTICAÇÃO", x: -520, y: -190 },
    { label: "USUÁRIO", x: -190, y: -250 },
    { label: "ORGANIZAÇÃO", x: 130, y: -160 },
    { label: "CRM", x: 430, y: -20 },
    { label: "AGENTE DE IA", x: 250, y: 190 },
    { label: "CONTATOS", x: -110, y: 230 },
    { label: "MEMÓRIA", x: -450, y: 110 },
  ]),
  ilha: z.string().default("SISTEMA DE NOTÍCIAS"),
  carimbo: z.string().default("TÁ FORA"),
  durF: z.number().default(110),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).default("center"),
});
type Props = z.infer<typeof ilhaSchema>;

export const MotionIlhaRejeitada: React.FC<Props> = ({
  impactFrame, rede, ilha, carimbo, durF, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 4.4, pulse: 0 });
  const op = interpolate(frame, [1, 8, durF - 10, durF - 2], [0, 1, 1, 0], clamp);
  const anchorY = anchor === "top" ? -120 : 0;

  const CX = 960;
  const CY = 500 + anchorY;

  const atTop = Boolean(transparent) && anchor === "top";

  const S = atTop ? 0.5 : 1;

  const TX = atTop ? 453 - 960 : 0;
  const TY = atTop ? 240 - (540 + (CY - 540) * S) : 0;

  const arestas: Array<[number, number]> = [];
  for (let i = 0; i < rede.length; i++) {
    arestas.push([i, (i + 1) % rede.length]);
    arestas.push([i, (i + 3) % rede.length]);
  }

  const ilhaX = 690, ilhaY = 330;
  const tIlha = interpolate(frame - 20, [0, 14], [0, 1], { ...clamp, easing: SUCK });

  const tentativas = [1, 3, 5].map((alvo, k) => {
    const t0 = 30 + k * 9;
    const p = interpolate(frame - t0, [0, 6, 12], [0, 1, 0], clamp);
    return { alvo, p };
  });

  const ej = interpolate(
    spring({ frame: frame - impactFrame, fps, config: { damping: 12, mass: 0.8, stiffness: 110 } }),
    [0, 1], [0, 1], { extrapolateLeft: "clamp" },
  );
  const ejX = ilhaX + ej * 900;
  const ejY = ilhaY + ej * 420;
  const ejRot = ej * 38;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden", opacity: op }}>
      {!transparent && <Vignette color={KIN.cyan} />}
      {atTop && <Scrim cx={24} cy={24} rx={32} ry={26} />}
      <div style={{ position: "absolute", inset: 0, transform: atTop
        ? `translate(${shakeX + TX}px, ${shakeY + TY}px) scale(${S})`
        : `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <filter id="ilhaGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          {arestas.map(([a, b], i) => {
            const na = rede[a], nb = rede[b];
            const draw = interpolate(frame - (3 + i * 1.1), [0, 10], [0, 1], { ...clamp, easing: OUT });
            if (draw <= 0.01) return null;
            const x1 = CX + na.x, y1 = CY + na.y, x2 = CX + nb.x, y2 = CY + nb.y;
            const len = Math.hypot(x2 - x1, y2 - y1);

            const ph = ((frame * 0.018 + i * 0.11) % 1);
            return (
              <g key={`e${i}`}>
                <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * draw} y2={y1 + (y2 - y1) * draw}
                  stroke={KIN.cyan} strokeWidth={3} opacity={0.4} filter="url(#ilhaGlow)" />
                {draw > 0.98 && (
                  <circle cx={x1 + (x2 - x1) * ph} cy={y1 + (y2 - y1) * ph} r={6}
                    fill={KIN.green} opacity={0.9} filter="url(#ilhaGlow)">
                  </circle>
                )}
                <title>{len.toFixed(0)}</title>
              </g>
            );
          })}

          {frame < impactFrame && tentativas.map((t, k) => {
            if (t.p <= 0.02) return null;
            const n = rede[t.alvo];
            const x1 = CX + ejX, y1 = CY + ejY;
            const x2 = CX + n.x, y2 = CY + n.y;

            const f = t.p * 0.72;
            return (
              <line key={`t${k}`} x1={x1} y1={y1} x2={x1 + (x2 - x1) * f} y2={y1 + (y2 - y1) * f}
                stroke={KIN.red} strokeWidth={4} strokeDasharray="14 12"
                opacity={t.p * 0.85} filter="url(#ilhaGlow)" />
            );
          })}
        </svg>

        {rede.map((n, i) => {
          const t = interpolate(frame - (2 + i * 2), [0, 11], [0, 1], { ...clamp, easing: SUCK });
          if (t <= 0.001) return null;

          const uni = interpolate(
            spring({ frame: frame - impactFrame - 4, fps, config: { damping: 9, mass: 0.5, stiffness: 200 } }),
            [0, 0.4, 1], [0, 1, 0.25], { extrapolateLeft: "clamp" },
          );
          return (
            <div key={i} style={{
              position: "absolute", left: CX + n.x, top: CY + n.y, transform: `translate(-50%,-50%) scale(${
                interpolate(t, [0, 1], [0.6, 1]) * (1 + uni * 0.08)})`,
              padding: "18px 26px", borderRadius: 16,
              background: `linear-gradient(150deg, rgba(77,208,225,${0.16 + uni * 0.3}), rgba(11,13,18,0.94))`,
              border: `2px solid rgba(77,208,225,${0.55 + uni * 0.45})`,
              boxShadow: `0 0 ${20 + uni * 26}px rgba(77,208,225,${0.35 + uni * 0.4})`,
              fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "#fff", letterSpacing: 1,
              whiteSpace: "nowrap", opacity: interpolate(t, [0, 0.2], [0, 1], clamp),
            }}>{n.label}</div>
          );
        })}

        {tIlha > 0.001 && ej < 0.98 && (
          <div style={{
            position: "absolute", left: CX + ejX, top: CY + ejY,
            transform: `translate(-50%,-50%) rotate(${ejRot}deg) scale(${interpolate(tIlha, [0, 1], [0.5, 1])})`,
            padding: "22px 30px", borderRadius: 16,
            background: "linear-gradient(150deg, rgba(228,87,76,0.2), rgba(11,13,18,0.95))",
            border: `3px solid ${KIN.red}`,

            boxShadow: `0 0 ${24 + (frame > 30 && frame < impactFrame ? Math.abs(Math.sin(frame * 0.5)) * 34 : 10)}px rgba(228,87,76,0.75)`,
            fontFamily: SANS, fontWeight: 800, fontSize: 28, color: "#fff", letterSpacing: 1,
            whiteSpace: "nowrap", opacity: interpolate(tIlha, [0, 0.2], [0, 1], clamp) * (1 - ej * 0.9),
          }}>{ilha}</div>
        )}

        {frame >= impactFrame - 2 && (
          <div style={{

            position: "absolute", left: "63%", top: anchor === "top" ? "58%" : "74%",
            transform: `translate(-50%,-50%) rotate(-11deg) scale(${interpolate(
              spring({ frame: frame - impactFrame, fps, config: { damping: 7, mass: 0.5, stiffness: 260 } }),
              [0, 0.4, 1], [2.4, 0.94, 1], { extrapolateLeft: "clamp" })})`,
            padding: "16px 46px", border: `7px solid ${KIN.red}`, borderRadius: 10,
            fontFamily: SANS, fontWeight: 800, fontSize: 78, color: KIN.red, letterSpacing: 4,
            textShadow: "0 6px 28px rgba(0,0,0,0.9)", boxShadow: `0 0 40px rgba(228,87,76,0.6)`,
            background: "rgba(11,13,18,0.72)",
            opacity: interpolate(frame - impactFrame, [0, 3], [0, 1], clamp),
          }}>{carimbo}</div>
        )}
      </div>

      <div style={{ position: "absolute", left: atTop ? "24%" : "50%", top: atTop ? "22%" : "50%" }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.red, "#fff"]}
          spread={atTop ? 130 : 230} count={16} />
      </div>
      <Flash opacity={flash} color={KIN.red} at={atTop ? "24% 22%" : "50% 50%"} />
    </AbsoluteFill>
  );
};

export const ilhaDefaults: Props = {
  impactFrame: 38,
  rede: ilhaSchema.shape.rede.parse(undefined),
  ilha: "SISTEMA DE NOTÍCIAS",
  carimbo: "TÁ FORA",
  durF: 110,
  anchor: "center",
};

export const calcIlha = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(24, Math.round(props.durF ?? 110)),
});

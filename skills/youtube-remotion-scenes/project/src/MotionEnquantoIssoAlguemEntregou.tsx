import { AbsoluteFill, interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, GlowDefs, KIN, PISO, Ricochet, Scrim, SNAP, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const CORPO = "#161A22";

const alfa = (v: number) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0");
const LINHA = "#2A3340";

export const enquantoIssoSchema = z.object({

  frase: z.string(),

  destaque: z.string(),

  cards: z.number(),

  entregas: z.number(),

  impactFrame: z.number(),
  durF: z.number(),

  corParado: z.string(),

  corAlerta: z.string(),

  corEntrega: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
});
export type Props = z.infer<typeof enquantoIssoSchema>;

export const MotionEnquantoIssoAlguemEntregou: React.FC<Props> = ({
  frase, destaque, cards, entregas, impactFrame, durF,
  corParado, corAlerta, corEntrega, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = transparent && anchor === "top";
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: atTop ? 1.6 : 3.2,
    pulse: 0.13,
  });

  const op = interpolate(frame, [1, 8, durF - 8, durF - 2], [0, 1, 1, 0], clamp);

  const S = atTop ? 0.6 : 1;
  const u = (n: number) => n * S;
  const VW = u(1680);
  const VH = u(800);

  const nEnt = Math.max(1, Math.round(entregas));
  const gap = Math.max(18, Math.round((impactFrame - 30) / nEnt));
  const entregaF = (i: number) => 30 + i * gap;
  const chegaram = Array.from({ length: nEnt }, (_, i) => (frame >= entregaF(i) ? 1 : 0))
    .reduce((a: number, b: number) => a + b, 0);

  const W0 = 0.055, ACC = 0.00055;
  const ang = W0 * frame + ACC * frame * frame;
  const omega = W0 + 2 * ACC * frame;
  const RX = u(300), RY = u(112);
  const CCX = u(420), CCY = u(400);
  const nCards = Math.max(3, Math.round(cards));
  const blurMov = Math.min(12, Math.max(0, (omega * 300 - 14) * 0.22));

  const carrossel = Array.from({ length: nCards }, (_, i) => {
    const a = ang + (i / nCards) * Math.PI * 2;
    const z = Math.cos(a);
    const esc = 0.6 + 0.4 * ((z + 1) / 2);
    return {
      i,
      x: CCX + RX * Math.sin(a),
      y: CCY + u(46) * z,
      esc,
      z,
      blur: blurMov * esc + (1 - (z + 1) / 2) * 2.6,
      op: 0.42 + 0.58 * ((z + 1) / 2),
    };
  });

  const GX = u(902);
  const SLOT_X = u(1070), SLOT_W = u(420), SLOT_H = u(76);
  const slotY = (i: number) => u(246 + i * 94);

  const pega = Math.max(...Array.from({ length: nEnt }, (_, i) => {
    const t = frame - (entregaF(i) - 18);
    return interpolate(t, [-10, 0, 9], [0, 1, 0], clamp);
  }));

  const contIn = spring({
    frame: frame - (chegaram > 0 ? entregaF(chegaram - 1) : 0), fps,
    config: { damping: 10, mass: 0.5, stiffness: 210 },
  });
  const contEsc = chegaram > 0 ? interpolate(contIn, [0, 0.5, 1], [0.6, 1.18, 1], clamp) : 0;

  const seloIn = spring({ frame: frame - impactFrame, fps, config: { damping: 12, mass: 0.5, stiffness: 210 } });
  const seloEsc = interpolate(seloIn, [0, 1], [1.22, 1], clamp);
  const seloOp = interpolate(frame - impactFrame, [0, 4], [0, 1], clamp);

  const linhas = frase.split("|");
  const maxCh = Math.max(...linhas.map((l) => l.length));
  const fraseFs = fit(maxCh, u(790), PISO, u(54), 0.55);
  const fraseF = Math.max(entregaF(nEnt - 1) + 10, impactFrame - 30);
  const fraseOp = interpolate(frame - fraseF, [0, 9], [0, 1], clamp);
  const fraseIn = spring({ frame: frame - fraseF, fps, config: { damping: 14, mass: 0.5, stiffness: 180 } });
  const pinta = interpolate(frame - impactFrame, [0, 5], [0, 1], clamp);

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        overflow: "hidden",
        justifyContent: atTop ? "flex-start" : "center",
        alignItems: atTop ? "flex-start" : "center",
        paddingTop: atTop ? 104 : 0,
        paddingLeft: atTop ? 74 : 0,
      }}
    >
      {!transparent && <Vignette color={corEntrega} />}
      {atTop && <Scrim cx={50} cy={32} rx={62} ry={38} />}

      <div
        style={{
          position: "relative",
          width: VW,
          height: VH,
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`,
          opacity: op,
        }}
      >
        {carrossel.map((c) => (
          <div
            key={`k-${c.i}`}
            style={{
              position: "absolute",
              left: c.x - u(105) * c.esc,
              top: c.y - u(70) * c.esc,
              width: u(210) * c.esc,
              height: u(140) * c.esc,
              borderRadius: u(14) * c.esc,
              background: CORPO,
              border: `${Math.max(2, u(3) * c.esc)}px solid ${c.i % 3 === 0 ? corAlerta : corParado}`,
              opacity: c.op,
              filter: `blur(${c.blur}px)`,
              zIndex: Math.round((c.z + 1) * 50),
              boxSizing: "border-box",
              padding: `${u(18) * c.esc}px ${u(18) * c.esc}px`,
            }}
          >
            <div style={{
              width: "58%", height: u(9) * c.esc, borderRadius: 99,
              background: c.i % 3 === 0 ? corAlerta : corParado, opacity: 0.9,
            }} />
            <div style={{ width: "88%", height: u(7) * c.esc, borderRadius: 99, background: LINHA, marginTop: u(18) * c.esc }} />
            <div style={{ width: "72%", height: u(7) * c.esc, borderRadius: 99, background: LINHA, marginTop: u(12) * c.esc }} />
            <div style={{ width: "40%", height: u(7) * c.esc, borderRadius: 99, background: LINHA, marginTop: u(12) * c.esc }} />
          </div>
        ))}

        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ overflow: "visible", position: "relative", zIndex: 200 }}>
          <defs>
            <GlowDefs id="ei-glow" std={7 * S} />
            <GlowDefs id="ei-glow-s" std={2.6 * S} />
          </defs>

          <line x1={u(840)} y1={u(40)} x2={u(840)} y2={u(760)} stroke={LINHA} strokeWidth={u(16)} opacity={0.5} />
          <line x1={u(840)} y1={u(40)} x2={u(840)} y2={u(760)} stroke="#586377" strokeWidth={u(3)} opacity={0.9} />

          <g transform={`translate(${GX - pega * u(120)} ${u(376)})`} opacity={0.35 + pega * 0.65}>
            <line x1={u(0)} y1={0} x2={SLOT_X - GX + pega * u(120)} y2={0}
              stroke={corEntrega} strokeWidth={u(7)} strokeLinecap="round" opacity={0.85} />
            <path d={`M ${u(-4)} ${-u(46) + pega * u(16)} L ${u(-46)} ${-u(46) + pega * u(16)} L ${u(-46)} ${-u(16) + pega * u(8)}`}
              fill="none" stroke={corEntrega} strokeWidth={u(8)} strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M ${u(-4)} ${u(46) - pega * u(16)} L ${u(-46)} ${u(46) - pega * u(16)} L ${u(-46)} ${u(16) - pega * u(8)}`}
              fill="none" stroke={corEntrega} strokeWidth={u(8)} strokeLinecap="round" strokeLinejoin="round" />
          </g>

          {Array.from({ length: nEnt }, (_, i) => (
            <rect key={`s-${i}`} x={SLOT_X} y={slotY(i)} width={SLOT_W} height={SLOT_H} rx={u(12)}
              fill="none" stroke={LINHA} strokeWidth={u(3)} strokeDasharray={`${u(14)} ${u(12)}`} opacity={0.75} />
          ))}

          {Array.from({ length: nEnt }, (_, i) => {
            const p = interpolate(frame - (entregaF(i) - 14), [0, 14], [0, 1], { ...clamp, easing: SNAP });
            if (p <= 0.001) return null;
            const x = u(902) + (SLOT_X - u(902)) * p;
            const w = u(96) + (SLOT_W - u(96)) * p;
            const y = u(376) + (slotY(i) - u(376)) * p;
            return (
              <g key={`e-${i}`}>
                <rect x={x} y={y} width={w} height={SLOT_H} rx={u(12)}
                  fill="#0F1A15" stroke={corEntrega} strokeWidth={u(4)} />
                <rect x={x} y={y} width={w} height={SLOT_H} rx={u(12)}
                  fill="none" stroke={corEntrega} strokeWidth={u(2)} opacity={0.8} filter="url(#ei-glow)" />
                <line x1={x + u(24)} y1={y + u(28)} x2={x + w * 0.62} y2={y + u(28)}
                  stroke={corEntrega} strokeWidth={u(5)} opacity={0.75} strokeLinecap="round" />
                <line x1={x + u(24)} y1={y + u(50)} x2={x + w * 0.4} y2={y + u(50)}
                  stroke={corEntrega} strokeWidth={u(5)} opacity={0.4} strokeLinecap="round" />
              </g>
            );
          })}

          {frame >= impactFrame ? (
            <g transform={`translate(${SLOT_X + SLOT_W / 2} ${slotY(0) + (slotY(nEnt - 1) + SLOT_H - slotY(0)) / 2}) scale(${seloEsc})`}
              opacity={seloOp}>
              <rect x={-(SLOT_W / 2 + u(26))} y={-((slotY(nEnt - 1) + SLOT_H - slotY(0)) / 2 + u(26))}
                width={SLOT_W + u(52)} height={slotY(nEnt - 1) + SLOT_H - slotY(0) + u(52)} rx={u(18)}
                fill="none" stroke={corEntrega} strokeWidth={u(7)} filter="url(#ei-glow-s)" />
            </g>
          ) : null}

          {chegaram > 0 ? (
            <text x={SLOT_X + SLOT_W / 2} y={u(178)} textAnchor="middle" fontFamily={SANS} fontWeight={800}
              fontSize={u(150) * contEsc} fill={corEntrega}
              style={{ paintOrder: "stroke", stroke: "#05070B", strokeWidth: u(12), strokeLinejoin: "round" }}>
              {chegaram}
            </text>
          ) : null}
        </svg>

        <div
          style={{
            position: "absolute",
            left: u(880),
            top: u(590),
            width: u(790),
            textAlign: "center",
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: fraseFs,
            lineHeight: 1.18,
            color: "#E6E8EE",
            opacity: fraseOp,
            transform: `translateY(${(1 - fraseIn) * u(20)}px)`,
            textShadow: "0 0 2px #000, 0 0 5px #000",
            zIndex: 300,
          }}
        >
          {linhas.map((ln, li) => (
            <div key={`l-${li}`}>
              {ln.split(" ").map((w, wi) =>
                w === destaque ? (
                  <span
                    key={`w-${li}-${wi}`}
                    style={{

                      padding: `${u(2)}px ${u(11)}px`,
                      borderRadius: u(7),
                      background: `${corEntrega}${alfa(pinta)}`,
                      color: interpolateColors(
                        Math.max(0.35, Math.min(0.7, pinta)), [0.35, 0.7], ["#E6E8EE", "#08130D"],
                      ),
                      textShadow: pinta > 0.5 ? "none" : "0 0 2px #000, 0 0 5px #000",
                    }}
                  >
                    {w}
                  </span>
                ) : (
                  <span key={`w-${li}-${wi}`}>{w}</span>
                ),
              ).reduce((acc: React.ReactNode[], el, idx) => (idx === 0 ? [el] : [...acc, " ", el]), [])}
            </div>
          ))}
        </div>

        <div style={{ position: "absolute", left: SLOT_X + SLOT_W / 2, top: slotY(1) + SLOT_H / 2, zIndex: 250 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[corEntrega, KIN.gold]} count={14} spread={u(170)} />
        </div>
      </div>

      <Flash opacity={flash * 0.85} color={corEntrega} at="73% 44%" />
    </AbsoluteFill>
  );
};

export const enquantoIssoDefaults: Props = {
  frase: "ele não escolheu a MELHOR.|escolheu UMA.",
  destaque: "UMA.",
  cards: 7,
  entregas: 3,
  impactFrame: 179,
  durF: 225,
  corParado: "#5A6172",
  corAlerta: KIN.red,
  corEntrega: KIN.green,
  transparent: false,
  anchor: "center",
};

export const calcEnquantoIsso = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 225)),
});

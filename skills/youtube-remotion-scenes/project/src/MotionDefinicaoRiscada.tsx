import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, GlowDefs, KIN, OUT, PISO, Ricochet, Scrim, SNAP, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const definicaoSchema = z.object({

  errada: z.string(),

  certa: z.string(),

  boxL: z.number(),
  boxT: z.number(),
  boxW: z.number(),
  boxH: z.number(),

  scrim: z.number(),
  impactFrame: z.number(),
  durF: z.number(),

  color: z.string(),

  corRisco: z.string(),

  corCerta: z.string(),

  corErrada: z.string(),
  transparent: z.boolean(),
});
export type Props = z.infer<typeof definicaoSchema>;

export const MotionDefinicaoRiscada: React.FC<Props> = ({
  errada, certa, boxL, boxT, boxW, boxH, scrim,
  impactFrame, durF, color, corRisco, corCerta, corErrada, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 1.6, pulse: 0 });

  const op = interpolate(frame, [1, 7, durF - 8, durF - 2], [0, 1, 1, 0], clamp);

  const KW = 0.68;
  const ew = (t: string) => t.length - (t.split(" ").length - 1) * 0.65;
  const PAD = boxW * 0.065;
  const avail = boxW - PAD - boxW * 0.028;
  const fs = fit(Math.max(ew(errada), ew(certa)), avail, PISO, Math.round(boxH * 0.135), KW);

  const yA = boxH * 0.385;
  const yB = boxH * 0.61;
  const yFim = boxH * 0.50;
  const larguraCerta = ew(certa) * fs * KW;

  const entra = (d: number) => interpolate(frame, [1 + d, 8 + d], [0, 1], { ...clamp, easing: OUT });
  const eA = entra(0);
  const eB = entra(3);

  const risco = interpolate(frame, [impactFrame, impactFrame + 3], [0, 1], { ...clamp, easing: OUT });

  const puxa = interpolate(frame, [impactFrame + 2, impactFrame + 14], [0, 1], { ...clamp, easing: OUT });
  const puxaX = puxa * (boxW * 1.25);
  const puxaOp = interpolate(frame - impactFrame, [8, 14], [1, 0], clamp);

  const vel = interpolate(frame - impactFrame, [2, 6, 14], [0, 1, 0], clamp);

  const dissolve = Math.min(1, puxa * 6) * puxaOp;
  const mascaraDir = `linear-gradient(90deg,#000 ${100 - 14 * dissolve}%, transparent 100%)`;

  const sobe = interpolate(frame, [impactFrame + 4, impactFrame + 16], [0, 1], { ...clamp, easing: SNAP });
  const yCerta = yB + (yFim - yB) * sobe;
  const arestaOp = interpolate(frame - impactFrame, [11, 17], [0, 1], clamp);

  const respira = frame > impactFrame + 16 ? 1 + 0.014 * Math.sin((frame - impactFrame - 16) * 0.34) : 1;
  const encaixe = interpolate(
    spring({ frame: frame - impactFrame - 14, fps, config: { damping: 10, mass: 0.5, stiffness: 200 } }),
    [0, 0.45, 1], [1, 1.05, 1], clamp,
  );

  const escalaMax = 1 + (PAD - fs * 0.42 - 2) / ((larguraCerta + fs * 0.84) / 2);
  const escala = Math.min(encaixe * respira, escalaMax);

  const fileteTopo = yA - fs * 0.78;
  const fileteBase = (yB + fs * 0.78) + ((yFim + fs * 0.78) - (yB + fs * 0.78)) * sobe;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={color} />}
      {transparent && scrim > 0 ? (
        <Scrim
          cx={((boxL + boxW / 2) / 1920) * 100}
          cy={((boxT + boxH / 2) / 1080) * 100}
          rx={((boxW * 1.22) / 1920) * 100}
          ry={((boxH * 1.1) / 1080) * 100}
          intensity={scrim * op}
        />
      ) : null}

      <div style={{
        position: "absolute",
        left: boxL, top: boxT, width: boxW, height: boxH,
        overflow: "hidden",
        maskImage: mascaraDir,
        WebkitMaskImage: mascaraDir,
        transform: `translate(${shakeX}px, ${shakeY}px)`, opacity: op,
      }}>
        <svg width={boxW} height={boxH} viewBox={`0 0 ${boxW} ${boxH}`}>
          <defs>
            <GlowDefs id="dr-glow" std={6} />
          </defs>

          <line x1={boxW * 0.03} y1={fileteTopo - 4} x2={boxW * 0.03} y2={fileteBase + 4}
            stroke="#05070B" strokeWidth={13} opacity={0.6 * eA * (1 - arestaOp)} strokeLinecap="round" />
          <line x1={boxW * 0.03} y1={fileteTopo} x2={boxW * 0.03} y2={fileteBase}
            stroke={color} strokeWidth={9} opacity={0.18 * eA * (1 - arestaOp)} strokeLinecap="round" />
          <line x1={boxW * 0.03} y1={fileteTopo} x2={boxW * 0.03} y2={fileteBase}
            stroke={color} strokeWidth={3.4} opacity={0.9 * eA * (1 - arestaOp)} strokeLinecap="round" />

          <g transform={`translate(${puxaX} 0)`} opacity={puxaOp * eA}>
            {vel > 0.02 ? (
              <rect x={PAD - 40 * vel} y={yA - fs * 0.62} width={40 * vel} height={fs * 1.24}
                fill={corRisco} opacity={0.22 * vel} />
            ) : null}
            <text x={PAD} y={yA + fs * 0.36} fontFamily={SANS} fontWeight={800} fontSize={fs}
              fill={corErrada} letterSpacing={0.4}
              style={{ filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.9))" }}>{errada}</text>
            {risco > 0.001 ? (
              <>
                <line x1={PAD - 10} y1={yA} x2={PAD - 10 + (avail + 20) * risco} y2={yA}
                  stroke="#05070B" strokeWidth={17} opacity={0.5} strokeLinecap="round" />
                <line x1={PAD - 10} y1={yA} x2={PAD - 10 + (avail + 20) * risco} y2={yA}
                  stroke={corRisco} strokeWidth={12} opacity={0.24} strokeLinecap="round" />
                <line x1={PAD - 10} y1={yA} x2={PAD - 10 + (avail + 20) * risco} y2={yA}
                  stroke={corRisco} strokeWidth={5} strokeLinecap="round" />
              </>
            ) : null}
          </g>

          <g opacity={eB}
            transform={`translate(${PAD + larguraCerta / 2} ${yCerta}) scale(${escala}) translate(${-(PAD + larguraCerta / 2)} ${-yCerta})`}>
            {arestaOp > 0.02 ? (
              <rect x={PAD - fs * 0.42} y={yCerta - fs * 0.9} width={larguraCerta + fs * 0.84}
                height={fs * 1.8} rx={8} fill={KIN.bg} fillOpacity={0.7 * arestaOp}
                stroke={color} strokeWidth={3.2} opacity={arestaOp} filter="url(#dr-glow)" />
            ) : null}
            <text x={PAD} y={yCerta + fs * 0.36} fontFamily={SANS} fontWeight={800} fontSize={fs}
              fill={corCerta} letterSpacing={0.4}
              style={{ filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.9))" }}>{certa}</text>
          </g>
        </svg>

        <div style={{ position: "absolute", left: boxW * 0.55, top: yA, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corRisco, color]}
            count={8} spread={66} />
        </div>
      </div>

      <Flash opacity={flash * 0.45} color={corRisco} at={`${boxL + boxW * 0.55}px ${boxT + yA}px`} />
    </AbsoluteFill>
  );
};

export const definicaoDefaults: Props = {
  errada: "APRENDE SOZINHO",
  certa: "DECIDE A ORDEM",
  boxL: 1440, boxT: 60, boxW: 460, boxH: 410,
  scrim: 0.7,
  impactFrame: 31,
  durF: 69,
  color: KIN.gold,
  corRisco: KIN.red,
  corCerta: KIN.paper,
  corErrada: "#7C848E",
  transparent: true,
};

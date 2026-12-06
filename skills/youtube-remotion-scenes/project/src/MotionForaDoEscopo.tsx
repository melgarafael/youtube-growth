import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, GlowDefs, KIN, OUT, PISO, Ricochet, SUCK, useImpact, Vignette } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const CALHA = "#3E4A5A";
const FRIO = "#8B96A6";

export const foraDoEscopoSchema = z.object({

  linha1: z.string(),
  realce: z.string(),

  linha2: z.string(),

  tickets: z.number(),
  impactFrame: z.number(),
  durF: z.number(),
  corEscopo: z.string(),
  corTrilho: z.string(),
  corGrande: z.string(),
  transparent: z.boolean(),
  escala: z.number(),
});
type Props = z.infer<typeof foraDoEscopoSchema>;

const qx = (t: number, a: number, b: number, c: number) =>
  (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;

export const MotionForaDoEscopo: React.FC<Props> = ({
  linha1, realce, linha2, tickets, impactFrame, durF, corEscopo, corTrilho, corGrande,
  transparent, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: 4.2, pulse: 0.05 });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(10, durF - SAIDA);
  const op = interpolate(frame, [1, 7, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const CX = 900;
  const Y0 = 26, Y1 = 806;
  const HW0 = 200, HW1 = 106;
  const TW = 168, TH = 60;
  const GW = 430, GH = 214;
  const POUSO = 588;
  const P0x = 1660, P0y = 320, P1x = 1330, P1y = 350;

  const hw = (y: number) => interpolate(y, [Y0, Y1], [HW0, HW1], clamp);

  const inCalha = interpolate(frame, [0, 6], [0, 1], clamp);
  const inFila = interpolate(frame, [1, 8], [0, 1], clamp);
  const inBloco = interpolate(frame, [2, 9], [0, 1], clamp);

  const desenha = interpolate(frame, [4, impactFrame - 1], [0, 1], { ...clamp, easing: OUT });
  const desliza = interpolate(frame, [impactFrame - 6, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const chegou = frame >= impactFrame;

  const VEL = 3.2, PASSO = 178;
  const solav = interpolate(spring({ frame: frame - impactFrame, fps, config: { damping: 9, mass: 0.6, stiffness: 130 } }),
    [0, 0.5, 1], [0, 1, 0], clamp);

  const barriga = interpolate(frame - impactFrame, [0, 5], [0, 1], { ...clamp, easing: OUT });
  const blocoY = chegou ? POUSO + (frame - impactFrame) * VEL : qx(desliza, P0y, P1y, POUSO);
  const blocoX = chegou ? CX : qx(desliza, P0x, P1x, CX);
  const bob = chegou ? 0 : Math.sin(frame * 0.16) * 9;

  const GAP = GH / 2 + TH / 2 + 18;
  const empurraFila = (y: number) => {
    if (!chegou) return 0;
    const d = y - blocoY;
    const s0 = d >= 0 ? 1 : -1;
    const dura = Math.abs(d) >= GAP ? 0 : s0 * (GAP - Math.abs(d));
    return dura + solav * 40 * s0 * Math.exp(-Math.pow(d / 240, 2));
  };

  const rail = (y: number, lado: -1 | 1) => {
    const b = 105 * barriga * Math.exp(-Math.pow((y - blocoY) / 168, 2));
    return CX + lado * (hw(y) + b);
  };
  const linhaCalha = (lado: -1 | 1) =>
    Array.from({ length: 44 }, (_, i) => {
      const y = Y0 + ((Y1 - Y0) / 43) * i;
      return `${i ? "L" : "M"}${rail(y, lado).toFixed(1)},${y.toFixed(1)}`;
    }).join(" ");

  const velBloco = !chegou && frame > impactFrame - 6
    ? Math.hypot(qx(desliza, P0x, P1x, CX) - qx(Math.max(0, desliza - 0.14), P0x, P1x, CX),
      qx(desliza, P0y, P1y, POUSO) - qx(Math.max(0, desliza - 0.14), P0y, P1y, POUSO))
    : 0;

  const minFS = PISO / Math.max(0.5, escala);
  const FS1 = fit(linha1.length, 1700, minFS, 62, 0.6);
  const FS2 = fit(linha2.length, 1500, minFS, 46, 0.6);
  const t1 = interpolate(spring({ frame: frame - impactFrame, fps, config: { damping: 12, mass: 0.5, stiffness: 200 } }), [0, 1], [0, 1], clamp);
  const t2 = interpolate(frame - impactFrame - 10, [0, 12], [0, 1], { ...clamp, easing: OUT });
  const i1 = linha1.toUpperCase().indexOf(realce.toUpperCase());
  const parts = i1 < 0 ? [linha1, "", ""] : [linha1.slice(0, i1), linha1.slice(i1, i1 + realce.length), linha1.slice(i1 + realce.length)];
  const halo = "0 0 3px #000, 0 6px 22px rgba(0,0,0,0.9)";

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {!transparent && <Vignette color={corTrilho} />}
      <AbsoluteFill style={{
        opacity: op,
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${escala * (1 + pulse)})`,
        transformOrigin: "center center",
      }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ overflow: "visible" }}>
          <defs>
            <GlowDefs id="fe-glow" std={4} />
            <GlowDefs id="fe-glow-s" std={2.4} />
            <linearGradient id="fe-fade" x1="0" y1={Y0} x2="0" y2={Y1} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#000" />
              <stop offset="0.07" stopColor="#fff" />
              <stop offset="0.86" stopColor="#fff" />
              <stop offset="1" stopColor="#000" />
            </linearGradient>
            <mask id="fe-clip"><rect x={0} y={Y0} width={1920} height={Y1 - Y0} fill="url(#fe-fade)" /></mask>
          </defs>

          <g opacity={inCalha}>
            <path d={linhaCalha(-1)} fill="none" stroke={CALHA} strokeWidth={4} />
            <path d={linhaCalha(1)} fill="none" stroke={CALHA} strokeWidth={4} />
            {Array.from({ length: 12 }, (_, i) => {
              const y = Y0 + ((Y1 - Y0) / 11) * i;
              return <line key={i} x1={rail(y, -1)} y1={y} x2={rail(y, -1) + 22} y2={y} stroke={CALHA} strokeWidth={3} opacity={0.5} />;
            })}
          </g>

          <g mask="url(#fe-clip)" opacity={inFila}>
            {Array.from({ length: tickets }, (_, i) => {
              const base = ((frame * VEL + i * PASSO) % (PASSO * tickets)) - 130;
              const y = Y0 + base;
              if (y < Y0 - 90 || y > Y1 + 60) return null;
              const yy = y + empurraFila(y);
              return (
                <g key={i} opacity={0.92}>
                  <rect x={CX - TW / 2} y={yy - TH / 2} width={TW} height={TH} rx={14}
                    fill="none" stroke={corEscopo} strokeWidth={2.8} filter="url(#fe-glow-s)" />
                  <rect x={CX - 44} y={yy - 5} width={88} height={10} rx={5} fill={corEscopo} opacity={0.55} />
                </g>
              );
            })}
          </g>

          <path d={`M${P0x - 150},${P0y + 40} Q${P1x + 40},${P1y + 30} ${CX + 250},${POUSO - 30}`}
            fill="none" stroke={FRIO} strokeWidth={3} strokeDasharray="14 16"
            opacity={(1 - desenha) * 0.8 * inBloco}
            pathLength={100} strokeDashoffset={0} />
          <path d={`M${P0x - 150},${P0y + 40} Q${P1x + 40},${P1y + 30} ${CX + 40},${POUSO}`}
            fill="none" stroke={corTrilho} strokeWidth={5} filter="url(#fe-glow)"
            pathLength={100} strokeDasharray="100" strokeDashoffset={100 - 100 * desenha}
            opacity={interpolate(frame - impactFrame, [6, 26], [1, 0.22], clamp)} />

          <g opacity={inBloco} mask={chegou ? "url(#fe-clip)" : undefined}
            style={velBloco > 3 ? { filter: `blur(${Math.min(9, velBloco * 0.16)}px)` } : undefined}>
            <rect x={blocoX - GW / 2} y={blocoY + bob - GH / 2} width={GW} height={GH} rx={22}
              fill="none" stroke={chegou ? corGrande : FRIO} strokeWidth={chegou ? 6 : 4}
              filter="url(#fe-glow)"
              transform={`scale(${1 + 0.05 * interpolate(frame - impactFrame, [0, 6, 16], [0, 1, 0], clamp)})`}
              style={{ transformOrigin: `${blocoX}px ${blocoY + bob}px` }} />
            <rect x={blocoX - 108} y={blocoY + bob - 13} width={216} height={26} rx={13}
              fill={chegou ? corGrande : FRIO} opacity={chegou ? 0.85 : 0.4} />
          </g>

        </svg>

        {chegou ? (
          <div style={{ position: "absolute", left: CX, top: POUSO }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corGrande, corTrilho]} count={16} spread={210} />
          </div>
        ) : null}

        <div style={{
          position: "absolute", left: 0, right: 0, top: 852, textAlign: "center",
          fontFamily: SANS, fontWeight: 800, color: "#FFFFFF", textShadow: halo,
        }}>
          <div style={{
            fontSize: FS1, lineHeight: 1.06,
            opacity: t1, transform: `translateY(${(1 - t1) * 22}px) scale(${0.94 + 0.06 * t1})`,
          }}>
            {parts[0]}<span style={{ color: corGrande }}>{parts[1]}</span>{parts[2]}
          </div>
          <div style={{
            marginTop: 14, fontSize: FS2, fontWeight: 700, color: "#E6E9EF",
            opacity: t2, transform: `translateY(${(1 - t2) * 14}px)`,
          }}>
            {linha2}
          </div>
        </div>
      </AbsoluteFill>
      <Flash opacity={flash} color={corGrande} at={`${(CX / 1920) * 100}% ${(POUSO / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

export const foraDoEscopoDefaults: Props = {
  linha1: "O DINHEIRO GRANDE CHEGA FORA DO SCRIPT",
  realce: "FORA DO SCRIPT",
  linha2: "SE ELA TRAVA AÍ, ELE NÃO ENTRA",
  tickets: 7,
  impactFrame: 12,
  durF: 90,
  corEscopo: KIN.green,
  corTrilho: KIN.cyan,
  corGrande: KIN.gold,
  transparent: false,
  escala: 1,
};

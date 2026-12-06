import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, SUCK, OUT, SNAP, KIN, useImpact } from "./fx";

export const osDoisPesosSchema = z.object({
  durF: z.number().default(375),

  impactFrame: z.number().default(12),

  picoFrame: z.number().default(313),
  transparent: z.boolean().default(true),

  zonaX: z.number().default(0),
  zonaY: z.number().default(0),
  zonaW: z.number().default(540),
  zonaH: z.number().default(290),

  fulcroX: z.number().default(183),
  beamY: z.number().default(96),
  halfLen: z.number().default(95),
  beamW: z.number().default(6),
  tiltDeg: z.number().default(18),
  fulcroBase: z.number().default(52),
  fulcroH: z.number().default(52),
  hangerH: z.number().default(12),
  panWL: z.number().default(132),
  panWR: z.number().default(124),

  pesoGrandeW: z.number().default(132),
  pesoGrandeH: z.number().default(80),
  pesoVerdeW: z.number().default(62),
  pesoVerdeH: z.number().default(34),
  pesoTerceiroX: z.number().default(380),
  pesoTerceiroY: z.number().default(132),
  pesoTerceiroW: z.number().default(110),
  pesoTerceiroH: z.number().default(44),

  lajeX: z.number().default(240),
  lajeY: z.number().default(176),
  lajeW: z.number().default(260),
  lajeH: z.number().default(44),

  traceY: z.number().default(262),
  barraW: z.number().default(120),
  traceSW: z.number().default(5),

  rotaX0: z.number().default(26),
  rotaY0: z.number().default(74),
  rotaTopY: z.number().default(26),
  rotaDescX: z.number().default(490),
  rotaSW: z.number().default(5),
  rotaDim: z.number().default(0.3),

  fPesoGrande: z.number().default(17),
  fTilt: z.number().default(21),
  fRotuloGrande: z.number().default(17),
  fPesoVerde: z.number().default(95),
  fRotuloVerde: z.number().default(115),
  fLaje: z.number().default(174),
  fRota: z.number().default(206),
  fPesoTerceiro: z.number().default(256),
  fPulsoVerde: z.number().default(335),
  rampF: z.number().default(10),

  rotuloGrande: z.string().default(""),
  rotuloVerde: z.string().default(""),
  rotuloTerceiro: z.string().default(""),
  corpoGrande: z.number().default(34),
  corpoPequeno: z.number().default(30),

  scrimOp: z.number().default(0.88),
  scrimR0: z.number().default(220),

  scrimT0: z.number().default(6),
  scrimB0: z.number().default(190),
  dR1: z.number().default(140),
  dR2: z.number().default(130),
  dR3: z.number().default(26),
  dT1: z.number().default(0),
  dT5: z.number().default(-6),
  dB1: z.number().default(20),
  dB3: z.number().default(30),
  dB4: z.number().default(36),
  featherX: z.number().default(72),
  featherY: z.number().default(60),

  fadeInF: z.number().default(6),
  fadeOutF: z.number().default(10),
  shakePx: z.number().default(3),

  gold: z.string().default(KIN.gold),
  cyan: z.string().default(KIN.cyan),
  green: z.string().default(KIN.green),
  frio: z.string().default("#6B7280"),
  frioClaro: z.string().default("#98A2AE"),
  paper: z.string().default(KIN.paper),
  bg: z.string().default(KIN.bg),
});

export type OsDoisPesosProps = z.infer<typeof osDoisPesosSchema>;
export const osDoisPesosDefaults: OsDoisPesosProps = osDoisPesosSchema.parse({});

const bounce = (dt: number, amp: number, n = 10, tau = 2.6) =>
  dt < 0 || dt > n ? 0 : amp * Math.exp(-dt / tau) * Math.sin(dt * 1.15);

export const MotionOsDoisPesos: React.FC<OsDoisPesosProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, p.fadeInF], [0, 1], clamp);
  const fadeOutStart = p.durF - 3 - p.fadeOutF;
  const fadeOut = interpolate(frame, [fadeOutStart, fadeOutStart + p.fadeOutF], [1, 0], clamp);
  const fade = Math.min(fadeIn, fadeOut);

  const ancora = useImpact(frame, fps, p.impactFrame, { shake: 0, flashDur: 6, pulse: 0.09 });
  const pico = useImpact(frame, fps, p.picoFrame, { shake: p.shakePx, flashDur: 6, pulse: 0.07 });

  const eixoT = interpolate(frame, [0, p.impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const eixoOp = interpolate(frame, [0, Math.max(1, p.impactFrame - 6)], [0, 1], clamp);

  const tiltT = interpolate(frame, [p.fTilt, p.fTilt + 14], [0, 1], { ...clamp, easing: SNAP });
  const tremor = bounce(frame - (p.fTilt + 14), 1.1, 12, 3.4);
  const ang = ((p.tiltDeg * tiltT) * Math.PI) / 180;
  const cos = Math.cos(ang);
  const sen = Math.sin(ang);
  const meia = p.halfLen * interpolate(eixoT, [0, 1], [0.4, 1]);
  const lx = p.fulcroX - meia * cos;
  const ly = p.beamY + meia * sen + tremor;
  const rx = p.fulcroX + meia * cos;
  const ry = p.beamY - meia * sen - tremor;

  const nlen = Math.hypot(rx - lx, ry - ly) || 1;
  const hx = (-(ry - ly) / nlen) * (p.beamW / 2);
  const hy = ((rx - lx) / nlen) * (p.beamW / 2);
  const barraPts = `${lx + hx},${ly + hy} ${rx + hx},${ry + hy} ${rx - hx},${ry - hy} ${lx - hx},${ly - hy}`;

  const rimL = ly + p.hangerH;
  const rimR = ry + p.hangerH;
  const panL = interpolate(frame, [p.impactFrame - 5, p.impactFrame + 2], [0, 1], { ...clamp, easing: SNAP });
  const panR = interpolate(frame, [p.impactFrame - 1, p.impactFrame + 6], [0, 1], { ...clamp, easing: SNAP });

  const quedaT = interpolate(frame, [p.fPesoGrande - 12, p.fPesoGrande], [0, 1], {
    ...clamp,
    easing: SUCK,
  });
  const quedaDy = (1 - quedaT) * -210;

  const blurY = (18 * (Math.pow(quedaT, 1.6) * (1 - quedaT))) / 0.179;
  const quique = bounce(frame - p.fPesoGrande, 11, 12, 2.2);
  const grandeCx = lx;
  const grandeTop = rimL + 4 + quedaDy - quique;
  const grandeOp = interpolate(frame, [p.fPesoGrande - 12, p.fPesoGrande - 9], [0, 1], clamp);

  const verdeT = interpolate(frame, [p.fPesoVerde - p.rampF, p.fPesoVerde], [0, 1], {
    ...clamp,
    easing: SUCK,
  });
  const verdeOver = bounce(frame - p.fPesoVerde, 5, 12, 2.8);
  const verdeCx = rx;
  const verdeTop = rimR + 8 + (1 - verdeT) * 62 + verdeOver;
  const verdeOp = interpolate(frame, [p.fPesoVerde - p.rampF, p.fPesoVerde - p.rampF + 4], [0, 1], clamp);

  const lajeT = interpolate(frame, [p.fLaje, p.fLaje + 10], [0, 1], { ...clamp, easing: OUT });
  const lajeCx = p.lajeX + p.lajeW / 2;
  const lajePulso = 1 + pico.pulse * 0.6;

  const barraT = interpolate(frame, [p.fRota, p.fRota + 7], [0, 1], { ...clamp, easing: OUT });
  const traceT = interpolate(frame, [p.fRota + 3, p.fRota + 16], [0, 1], { ...clamp, easing: SUCK });

  const traceTopY = p.lajeY + p.lajeH;
  const traceLen = Math.max(0, p.traceY - traceTopY);

  const ciclo = (frame - (p.fRota + 16)) % 46;
  const pulsoCiano = frame > p.fRota + 16 && ciclo >= 0 && ciclo < 20 ? ciclo / 20 : -1;
  const pulsoVerdeT = interpolate(frame, [p.fPulsoVerde, p.fPulsoVerde + 18], [0, 1], clamp);
  const pulsoVerdeOn = frame >= p.fPulsoVerde && frame <= p.fPulsoVerde + 19;

  const rotaT = interpolate(frame, [p.fPesoTerceiro - 20, p.fPesoTerceiro], [0, 1], {
    ...clamp,
    easing: OUT,
  });
  const terceiroT = interpolate(frame, [p.fPesoTerceiro - 8, p.fPesoTerceiro], [0, 1], {
    ...clamp,
    easing: SNAP,
  });
  const terceiroOp = interpolate(frame, [p.fPesoTerceiro - 8, p.fPesoTerceiro - 5], [0, 1], clamp);
  const terceiroRic = bounce(frame - p.fPesoTerceiro, 3, 10, 2.4);

  const dimLonga = interpolate(frame, [p.picoFrame - 2, p.picoFrame], [1, p.rotaDim], clamp);

  const acende = interpolate(frame - p.picoFrame, [-2, 0, 2, 6], [0, 1, 1, 0], clamp);

  const rotaD =
    `M ${p.rotaX0} ${p.rotaY0} L ${p.rotaX0} ${p.rotaTopY + 14} ` +
    `Q ${p.rotaX0} ${p.rotaTopY} ${p.rotaX0 + 14} ${p.rotaTopY} ` +
    `L ${p.rotaDescX - 14} ${p.rotaTopY} ` +
    `Q ${p.rotaDescX} ${p.rotaTopY} ${p.rotaDescX} ${p.rotaTopY + 14} ` +
    `L ${p.rotaDescX} ${p.pesoTerceiroY}`;
  const rotaLen =
    p.rotaY0 - p.rotaTopY + (p.rotaDescX - p.rotaX0) + (p.pesoTerceiroY - p.rotaTopY) + 40;

  const zonaStyle: React.CSSProperties = {
    position: "absolute",
    left: p.zonaX,
    top: p.zonaY,
    width: p.zonaW,
    height: p.zonaH,
    overflow: "hidden",
    pointerEvents: "none",
  };
  const svgStyle: React.CSSProperties = {
    position: "absolute",
    left: -p.zonaX,
    top: -p.zonaY,
    width: 1920,
    height: 1080,
    overflow: "visible",
  };

  const ease = (a: number, b: number) => interpolate(frame, [a, b], [0, 1], { ...clamp, easing: OUT });

  const g1 = ease(p.fPesoGrande - 5, p.fPesoGrande + 7);
  const g2 = ease(p.fRotuloVerde - 8, p.fRotuloVerde + 8);
  const g3 = ease(p.fLaje - 4, p.fLaje + 12);
  const g4 = ease(p.fRota - 2, p.fRota + 12);
  const g5 = ease(p.fPesoTerceiro - 20, p.fPesoTerceiro - 2);
  const scrimW = p.scrimR0 + p.dR1 * g1 + p.dR2 * g2 + p.dR3 * g3;
  const scrimTop = p.scrimT0 + p.dT1 * g1 + p.dT5 * g5;
  const scrimBot = p.scrimB0 + p.dB1 * g1 + p.dB3 * g3 + p.dB4 * g4;
  const scrimH = scrimBot - scrimTop;
  const sOp =
    p.scrimOp * fade * interpolate(frame, [0, p.fPesoGrande], [0.42, 1], clamp);
  const cR = (a: number) => `rgba(7,9,14,${a})`;
  const fx = Math.min(45, (p.featherX / scrimW) * 100);
  const fy = Math.min(45, (p.featherY / scrimH) * 100);
  const maskV =
    `linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgb(0,0,0) ${fy}%, ` +
    `rgb(0,0,0) ${100 - fy}%, rgba(0,0,0,0) 100%)`;

  const glow = "url(#odp-glow)";

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <div style={zonaStyle}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: scrimTop,
            width: scrimW,
            height: scrimH,
            transform: `translate(${pico.shakeX * 0.4}px, ${pico.shakeY * 0.4}px)`,
            background: `linear-gradient(to right, ${cR(sOp)} 0%, ${cR(sOp)} ${100 - fx}%, ${cR(0)} 100%)`,
            maskImage: maskV,
            WebkitMaskImage: maskV,
            pointerEvents: "none",
          }}
        />
      </div>

      <div style={zonaStyle}>
        <div
          style={{
            position: "absolute",
            left: p.lajeX - 60 - p.zonaX,
            top: p.lajeY - 90 - p.zonaY,
            width: p.lajeW + 120,
            height: p.lajeH + 180,
            background: `radial-gradient(50% 50% at 50% 50%, ${p.cyan}, transparent 62%)`,
            opacity: pico.flash * 0.85 * fade,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      </div>

      <div style={zonaStyle}>
        <svg style={svgStyle} viewBox="0 0 1920 1080">
          <defs>
            <filter id="odp-glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="3.4" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="odp-queda" x="-50%" y="-120%" width="200%" height="340%">
              <feGaussianBlur stdDeviation={`0 ${blurY}`} />
            </filter>
            <filter id="odp-halo" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
            <filter id="odp-sombra" x="-25%" y="-25%" width="150%" height="150%">
              <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#05070B" floodOpacity="0.95" />
            </filter>
          </defs>

          <g opacity={fade} transform={`translate(${pico.shakeX}, ${pico.shakeY})`}>
            {frame >= p.fPesoTerceiro - 20 && (
              <g opacity={dimLonga}>
                <path
                  d={rotaD}
                  fill="none"
                  stroke="#05070B"
                  strokeWidth={p.rotaSW + 8}
                  strokeLinecap="round"
                  strokeDasharray={rotaLen}
                  strokeDashoffset={rotaLen * (1 - rotaT)}
                  opacity={0.8}
                  filter="url(#odp-halo)"
                />
                <path
                  d={rotaD}
                  fill="none"
                  stroke={p.frioClaro}
                  strokeWidth={p.rotaSW}
                  strokeLinecap="round"
                  strokeDasharray={rotaLen}
                  strokeDashoffset={rotaLen * (1 - rotaT)}
                />
                <rect
                  x={p.rotaX0 - 17}
                  y={p.rotaY0 - 24}
                  width={34}
                  height={48}
                  rx={6}
                  fill="#0B0D12"
                  opacity={0.9}
                />
                <rect
                  x={p.rotaX0 - 17}
                  y={p.rotaY0 - 24}
                  width={34}
                  height={48}
                  rx={6}
                  fill="none"
                  stroke={p.frioClaro}
                  strokeWidth={3.5}
                />
                <circle cx={p.rotaX0 + 8} cy={p.rotaY0} r={3.5} fill={p.frioClaro} />
              </g>
            )}

            {frame >= p.fRota && (
              <g filter="url(#odp-sombra)">
                <rect
                  x={verdeCx - (p.barraW * barraT) / 2}
                  y={p.traceY - 3}
                  width={p.barraW * barraT}
                  height={7}
                  rx={3.5}
                  fill={p.cyan}
                  opacity={0.55 + 0.45 * acende}
                  filter={glow}
                />
                <rect
                  x={verdeCx - p.traceSW / 2}
                  y={traceTopY}
                  width={p.traceSW}
                  height={traceLen * traceT}
                  fill={p.cyan}
                  opacity={0.55 + 0.45 * acende}
                  filter={glow}
                />
              </g>
            )}

            {frame >= p.fLaje && (
              <rect
                x={verdeCx - 3}
                y={verdeTop + p.pesoVerdeH}
                width={6}
                height={Math.max(0, (p.lajeY - verdeTop - p.pesoVerdeH) * interpolate(frame, [p.fLaje, p.fLaje + 8], [0, 1], { ...clamp, easing: SUCK }))}
                fill={p.gold}
                opacity={0.9}
                filter="url(#odp-sombra)"
              />
            )}

            {frame >= p.fLaje && (
              <g
                transform={`translate(${lajeCx}, ${p.lajeY + p.lajeH / 2}) scale(${lajeT * lajePulso}, ${Math.min(1, lajeT * 1.6) * lajePulso}) translate(${-lajeCx}, ${-(p.lajeY + p.lajeH / 2)})`}
              >
                <rect
                  x={p.lajeX}
                  y={p.lajeY}
                  width={p.lajeW}
                  height={p.lajeH}
                  rx={7}
                  fill="#12161E"
                  opacity={0.97}
                />
                <rect
                  x={p.lajeX}
                  y={p.lajeY}
                  width={p.lajeW}
                  height={p.lajeH}
                  rx={7}
                  fill="none"
                  stroke={p.gold}
                  strokeWidth={4}
                  filter={glow}
                />
                <rect
                  x={p.lajeX + 8}
                  y={p.lajeY + 6}
                  width={p.lajeW - 16}
                  height={5}
                  rx={2.5}
                  fill={p.gold}
                  opacity={0.35}
                />
                {[0, 1, 2].map((i) => {
                  const bw = (p.lajeW - 96) / 3;
                  const on = interpolate(frame, [p.fLaje + 4 + i * 4, p.fLaje + 12 + i * 4], [0, 1], clamp);
                  return (
                    <rect
                      key={i}
                      x={p.lajeX + 20 + i * bw + 5}
                      y={p.lajeY + 17}
                      width={bw - 10}
                      height={p.lajeH - 27}
                      rx={3}
                      fill={p.gold}
                      opacity={0.22 + 0.6 * on * (0.7 + 0.3 * acende)}
                    />
                  );
                })}
                <circle
                  cx={p.lajeX + p.lajeW - 30}
                  cy={p.lajeY + p.lajeH / 2 + 2}
                  r={8}
                  fill={p.green}
                  opacity={0.55 + 0.45 * interpolate(frame, [p.fLaje + 12, p.fLaje + 20], [0, 1], clamp)}
                  filter={glow}
                />
              </g>
            )}

            <g opacity={eixoOp} filter="url(#odp-sombra)">
              <path
                d={`M ${p.fulcroX} ${p.beamY} L ${p.fulcroX + p.fulcroBase / 2} ${p.beamY + p.fulcroH} L ${p.fulcroX - p.fulcroBase / 2} ${p.beamY + p.fulcroH} Z`}
                fill={p.gold}
                opacity={0.55}
              />
              <path
                d={`M ${p.fulcroX} ${p.beamY} L ${p.fulcroX + p.fulcroBase / 2} ${p.beamY + p.fulcroH} L ${p.fulcroX - p.fulcroBase / 2} ${p.beamY + p.fulcroH} Z`}
                fill="none"
                stroke={p.gold}
                strokeWidth={4}
                strokeLinejoin="round"
                filter={glow}
              />
              <polygon points={barraPts} fill={p.gold} filter={glow} />
              <circle cx={p.fulcroX} cy={p.beamY} r={8} fill={p.gold} filter={glow} />

              <g opacity={panL} transform={`translate(${lx}, ${rimL}) scale(${0.3 + 0.7 * panL}) translate(${-lx}, ${-rimL})`}>
              <line x1={lx} y1={ly} x2={lx} y2={rimL} stroke={p.gold} strokeWidth={3} opacity={0.85} />
              <path
                d={`M ${lx - p.panWL / 2} ${rimL} L ${lx + p.panWL / 2} ${rimL} L ${lx + p.panWL / 2 - 16} ${rimL + 14} L ${lx - p.panWL / 2 + 16} ${rimL + 14} Z`}
                fill={p.gold}
                opacity={0.42}
              />
              <path
                d={`M ${lx - p.panWL / 2} ${rimL} L ${lx + p.panWL / 2} ${rimL} L ${lx + p.panWL / 2 - 16} ${rimL + 14} L ${lx - p.panWL / 2 + 16} ${rimL + 14} Z`}
                fill="none"
                stroke={p.gold}
                strokeWidth={3.5}
                strokeLinejoin="round"
                filter={glow}
              />

              </g>
              <g opacity={panR} transform={`translate(${rx}, ${rimR}) scale(${0.3 + 0.7 * panR}) translate(${-rx}, ${-rimR})`}>
              <line x1={rx} y1={ry} x2={rx} y2={rimR} stroke={p.gold} strokeWidth={3} opacity={0.85} />
              <path
                d={`M ${rx - p.panWR / 2} ${rimR} L ${rx + p.panWR / 2} ${rimR} L ${rx + p.panWR / 2 - 12} ${rimR + 12} L ${rx - p.panWR / 2 + 12} ${rimR + 12} Z`}
                fill={p.gold}
                opacity={0.42}
              />
              <path
                d={`M ${rx - p.panWR / 2} ${rimR} L ${rx + p.panWR / 2} ${rimR} L ${rx + p.panWR / 2 - 12} ${rimR + 12} L ${rx - p.panWR / 2 + 12} ${rimR + 12} Z`}
                fill="none"
                stroke={p.gold}
                strokeWidth={3.5}
                strokeLinejoin="round"
                filter={glow}
              />
              </g>
            </g>

            {frame >= p.fPesoGrande - 12 && (
              <g opacity={grandeOp} filter={blurY > 0.6 ? "url(#odp-queda)" : undefined}>
                <rect
                  x={grandeCx - p.pesoGrandeW / 2}
                  y={grandeTop}
                  width={p.pesoGrandeW}
                  height={p.pesoGrandeH}
                  rx={8}
                  fill={p.frio}
                />
                <rect
                  x={grandeCx - p.pesoGrandeW / 2}
                  y={grandeTop}
                  width={p.pesoGrandeW}
                  height={p.pesoGrandeH}
                  rx={8}
                  fill="none"
                  stroke="#C3CAD3"
                  strokeWidth={3}
                />
                <rect
                  x={grandeCx - p.pesoGrandeW / 2 + 10}
                  y={grandeTop + 8}
                  width={p.pesoGrandeW - 20}
                  height={6}
                  rx={3}
                  fill="#AAB3BE"
                  opacity={0.5}
                />
                {p.rotuloGrande !== "" && (
                  <text
                    x={grandeCx}
                    y={grandeTop + p.pesoGrandeH / 2 + 8}
                    textAnchor="middle"
                    fontFamily="Inter, system-ui, sans-serif"
                    fontWeight={800}
                    fontSize={p.corpoGrande * (1 + ancora.pulse * 0.4)}
                    fill="#0B0D12"
                    opacity={interpolate(frame, [p.fRotuloGrande - 5, p.fRotuloGrande], [0, 1], clamp)}
                  >
                    {p.rotuloGrande}
                  </text>
                )}
              </g>
            )}

            {frame >= p.fPesoVerde - p.rampF && (
              <g opacity={verdeOp}>
                <rect
                  x={verdeCx - p.pesoVerdeW / 2}
                  y={verdeTop}
                  width={p.pesoVerdeW}
                  height={p.pesoVerdeH}
                  rx={6}
                  fill={p.green}
                  filter={glow}
                />
                <rect
                  x={verdeCx - p.pesoVerdeW / 2}
                  y={verdeTop}
                  width={p.pesoVerdeW}
                  height={p.pesoVerdeH}
                  rx={6}
                  fill="none"
                  stroke="#EAFBF0"
                  strokeWidth={2.5}
                  opacity={0.8}
                />
              </g>
            )}
            {p.rotuloVerde !== "" && frame >= p.fRotuloVerde - 9 && (
              <g
                opacity={interpolate(frame, [p.fRotuloVerde - 9, p.fRotuloVerde], [0, 1], clamp)}
                transform={`translate(${interpolate(frame, [p.fRotuloVerde - 9, p.fRotuloVerde], [-14, 0], { ...clamp, easing: OUT })}, 0)`}
              >
                <rect
                  x={verdeCx + p.pesoVerdeW / 2 + 12}
                  y={verdeTop + p.pesoVerdeH / 2 - 22}
                  width={158}
                  height={44}
                  rx={10}
                  fill="#07110C"
                  opacity={0.95}
                />
                <rect
                  x={verdeCx + p.pesoVerdeW / 2 + 12}
                  y={verdeTop + p.pesoVerdeH / 2 - 22}
                  width={158}
                  height={44}
                  rx={10}
                  fill="none"
                  stroke={p.green}
                  strokeWidth={3}
                  filter={glow}
                />
                <text
                  x={verdeCx + p.pesoVerdeW / 2 + 12 + 79}
                  y={verdeTop + p.pesoVerdeH / 2 + 8}
                  textAnchor="middle"
                  fontFamily="Inter, system-ui, sans-serif"
                  fontWeight={800}
                  fontSize={p.corpoPequeno}
                  fill={p.green}
                >
                  {p.rotuloVerde}
                </text>
              </g>
            )}

            {frame >= p.fPesoTerceiro - 8 && (
              <g
                opacity={terceiroOp}
                transform={`translate(${p.pesoTerceiroX + p.pesoTerceiroW / 2}, ${p.pesoTerceiroY + p.pesoTerceiroH}) scale(${interpolate(terceiroT, [0, 1], [0.62, 1])}) translate(${-(p.pesoTerceiroX + p.pesoTerceiroW / 2)}, ${-(p.pesoTerceiroY + p.pesoTerceiroH)})`}
              >
                <rect
                  x={p.pesoTerceiroX}
                  y={p.pesoTerceiroY + terceiroRic}
                  width={p.pesoTerceiroW}
                  height={p.pesoTerceiroH}
                  rx={7}
                  fill={p.frioClaro}
                />
                <rect
                  x={p.pesoTerceiroX}
                  y={p.pesoTerceiroY + terceiroRic}
                  width={p.pesoTerceiroW}
                  height={p.pesoTerceiroH}
                  rx={7}
                  fill="none"
                  stroke="#D7DDE4"
                  strokeWidth={3}
                />
                {p.rotuloTerceiro !== "" && (
                  <text
                    x={p.pesoTerceiroX + p.pesoTerceiroW / 2}
                    y={p.pesoTerceiroY + terceiroRic + p.pesoTerceiroH / 2 + 10}
                    textAnchor="middle"
                    fontFamily="Inter, system-ui, sans-serif"
                    fontWeight={800}
                    fontSize={p.corpoPequeno}
                    fill="#0B0D12"
                  >
                    {p.rotuloTerceiro}
                  </text>
                )}
              </g>
            )}

            {pulsoCiano >= 0 && traceLen > 10 && (
              <circle
                cx={verdeCx}
                cy={traceTopY + traceLen * pulsoCiano}
                r={8}
                fill={p.cyan}
                opacity={0.9 * (1 - Math.abs(pulsoCiano - 0.5) * 0.6)}
                filter={glow}
              />
            )}
            {pulsoVerdeOn && traceLen > 10 && (
              <circle
                cx={verdeCx}
                cy={traceTopY + traceLen * pulsoVerdeT}
                r={11}
                fill={p.green}
                opacity={0.95}
                filter={glow}
              />
            )}
          </g>
        </svg>
      </div>
    </AbsoluteFill>
  );
};

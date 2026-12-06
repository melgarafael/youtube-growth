import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, Ricochet, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";

export const enderecoDaMaquinaSchema = z.object({
  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean(),
  padLeft: z.number(),
  padTop: z.number(),
  escala: z.number(),
  scrim: z.number(),
  corRota: z.string(),
});
type Props = z.infer<typeof enderecoDaMaquinaSchema>;

const ST = { w: 220, h: 620 };
const PAD = { L: 110, R: 92, T: 97, B: 97 };

const CAP = { x: 5, y: 20, w: 210, h: 50 };
const CEL = [24, 84, 144].map((x) => ({ x, y: 35, w: 52, h: 20 }));
const MAQ = { x: 10, y: 400, w: 200, h: 140 };
const LAM = [0, 1, 2].map((i) => ({ x: 24, y: 412 + i * 44, w: 172, h: 34 }));
const LAJE = { y: 552, h: 20 };
const ROTA = { x: 110, y0: CAP.y + CAP.h, y1: MAQ.y };
const MARCA5 = { x: 110, y: 592 };

const F_ROTA = 7;
const F_DUPLA = 30;
const F_PASSO5 = 52;
const F_OPCIONAL = 86;
const F_PULAR = 104;
const F_GERA = 121;

export const MotionEnderecoDaMaquina: React.FC<Props> = ({
  impactFrame, durF, transparent, padLeft, padTop, escala, scrim, corRota,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: 3.4, pulse: 0.06,
  });

  const FIM = durF - 3;
  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fade = interpolate(frame, [0, 6, FIM - SAIDA, FIM], [0, 1, 1, 0], clamp);

  const nasce = (d: number) =>
    spring({ frame: frame - d, fps, config: { damping: 14, mass: 0.5, stiffness: 230 } });
  const vMaq = nasce(0);
  const vCap = nasce(3);
  const resp = 1 + Math.sin(frame * 0.08) * 0.01;

  const rota = interpolate(frame, [F_ROTA, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const rotaAnt = interpolate(frame - 1, [F_ROTA, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const velRota = Math.abs(rota - rotaAnt) * (ROTA.y1 - ROTA.y0);

  const led = (i: number) => interpolate(frame, [impactFrame + i * 2, impactFrame + i * 2 + 4], [0, 1], clamp);

  const opc = interpolate(frame, [F_OPCIONAL, F_OPCIONAL + 10], [0, 1], clamp);

  const suga = interpolate(frame, [F_PULAR, F_PULAR + 12], [0, 1], { ...clamp, easing: SUCK });

  const brota = spring({
    frame: frame - F_GERA, fps, config: { damping: 11, mass: 0.5, stiffness: 150 },
  });
  const yProv = interpolate(brota, [0, 1], [MAQ.y - 10, CAP.y + CAP.h / 2], clamp);
  const provOp = interpolate(frame, [F_GERA - 2, F_GERA + 4], [0, 1], clamp);

  const reacende = interpolate(frame, [F_GERA, F_GERA + 10], [0, 1], clamp);
  const brilhoRota = (1 - opc * 0.45) + reacende * 0.45;

  const dupla = interpolate(frame, [F_DUPLA, F_DUPLA + 14], [0, 1], clamp);
  const passo5 = spring({
    frame: frame - F_PASSO5, fps, config: { damping: 12, mass: 0.4, stiffness: 220 },
  });

  const S = escala;
  const enc = { x: padLeft + ROTA.x * S, y: padTop + ROTA.y1 * S };

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        transform: `translate(${shakeX}px, ${shakeY}px)`,
      }}
    >
      <ScrimBox
        x={padLeft - PAD.L} y={padTop - PAD.T}
        w={ST.w * S + PAD.L + PAD.R} h={ST.h * S + PAD.T + PAD.B}
        fadeL={PAD.L} fadeR={PAD.R} fadeT={PAD.T} fadeB={PAD.B}
        op={scrim * fade}
      />

      <div
        style={{
          position: "absolute", left: padLeft, top: padTop, width: ST.w, height: ST.h,
          transform: `scale(${S * (1 + pulse) * resp})`, transformOrigin: "50% 70%",
          opacity: fade,
        }}
      >
        <svg width={ST.w} height={ST.h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <g opacity={interpolate(vMaq, [0, 1], [0, 1])}>
            <path d={`M 4 ${LAJE.y} L 216 ${LAJE.y} L 200 ${LAJE.y + LAJE.h} L 20 ${LAJE.y + LAJE.h} Z`}
              fill={KIN.grid} fillOpacity={0.5} stroke={KIN.grid} strokeOpacity={0.95}
              strokeWidth={2.4} />
            {[0.25, 0.5, 0.75].map((t) => (
              <line key={t} x1={4 + 212 * t} y1={LAJE.y} x2={20 + 180 * t} y2={LAJE.y + LAJE.h}
                stroke={KIN.grid} strokeOpacity={0.9} strokeWidth={1.8} />
            ))}
          </g>

          <g opacity={interpolate(vMaq, [0, 1], [0, 1])}
             transform={`translate(0 ${interpolate(vMaq, [0, 1], [16, 0])})`}>
            <rect x={MAQ.x} y={MAQ.y} width={MAQ.w} height={MAQ.h} rx={6} fill={KIN.gold}
              fillOpacity={0.05} stroke={KIN.gold} strokeOpacity={0.14} strokeWidth={14} />
            <rect x={MAQ.x} y={MAQ.y} width={MAQ.w} height={MAQ.h} rx={6} fill="none"
              stroke={KIN.gold} strokeOpacity={0.92} strokeWidth={4} />
            {LAM.map((l, i) => (
              <g key={i}>
                <rect x={l.x} y={l.y} width={l.w} height={l.h} rx={4} fill={KIN.gold}
                  fillOpacity={0.04 + led(i) * 0.08} stroke={KIN.gold}
                  strokeOpacity={0.5 + led(i) * 0.45} strokeWidth={2.4} />
                <rect x={l.x + 44} y={l.y + 12} width={90} height={4} rx={2} fill={KIN.gold}
                  fillOpacity={0.22 + led(i) * 0.3} />
                <rect x={l.x + 44} y={l.y + 21} width={58} height={4} rx={2} fill={KIN.gold}
                  fillOpacity={0.16 + led(i) * 0.24} />
                <circle cx={l.x + 20} cy={l.y + l.h / 2} r={11} fill={corRota}
                  fillOpacity={0.1 + led(i) * 0.26} />
                <circle cx={l.x + 20} cy={l.y + l.h / 2} r={5.4} fill={corRota}
                  fillOpacity={0.18 + led(i) * 0.82} />
              </g>
            ))}
          </g>

          <g opacity={passo5}>
            <line x1={ROTA.x} y1={LAJE.y + LAJE.h} x2={ROTA.x} y2={MARCA5.y - 12}
              stroke={KIN.gold} strokeOpacity={0.16} strokeWidth={12} />
            <line x1={ROTA.x} y1={LAJE.y + LAJE.h} x2={ROTA.x} y2={MARCA5.y - 12}
              stroke={KIN.gold} strokeOpacity={0.55 + 0.4 * passo5} strokeWidth={2.6}
              strokeDasharray="8 9" />
            <circle cx={MARCA5.x} cy={MARCA5.y} r={16 + (1 - passo5) * 8} fill={KIN.gold}
              fillOpacity={0.12} />
            <circle cx={MARCA5.x} cy={MARCA5.y} r={9} fill="none" stroke={KIN.gold}
              strokeOpacity={0.95} strokeWidth={3} />
            <circle cx={MARCA5.x} cy={MARCA5.y} r={3.4} fill={KIN.gold} fillOpacity={0.95} />
          </g>

          {rota > 0.002 && (
            <g>
              <line x1={ROTA.x} y1={ROTA.y0} x2={ROTA.x} y2={ROTA.y0 + (ROTA.y1 - ROTA.y0) * rota}
                stroke={reacende > 0.4 ? corRota : KIN.gold}
                strokeOpacity={Math.min(0.34, 0.16 + velRota / 400) * brilhoRota}
                strokeWidth={14 + Math.min(10, velRota / 14)} strokeLinecap="round" />
              <line x1={ROTA.x} y1={ROTA.y0} x2={ROTA.x} y2={ROTA.y0 + (ROTA.y1 - ROTA.y0) * rota}
                stroke={reacende > 0.4 ? corRota : KIN.gold} strokeOpacity={0.95 * brilhoRota}
                strokeWidth={3.4} strokeLinecap="round"
                strokeDasharray={opc > 0.5 && reacende < 0.4 ? "12 12" : undefined} />
            </g>
          )}

          {dupla > 0.01 && (
            <g opacity={dupla * brilhoRota}>
              {Array.from({ length: 9 }, (_, i) => {
                const t = ((frame * 0.011 + i / 9) % 1);
                return (
                  <circle key={`d${i}`} cx={ROTA.x - 7}
                    cy={ROTA.y0 + (ROTA.y1 - ROTA.y0) * t} r={3.2}
                    fill={corRota} fillOpacity={0.85} />
                );
              })}
              {Array.from({ length: 9 }, (_, i) => {
                const t = 1 - ((frame * 0.0084 + i / 9) % 1);
                return (
                  <circle key={`u${i}`} cx={ROTA.x + 7}
                    cy={ROTA.y0 + (ROTA.y1 - ROTA.y0) * t} r={3.2}
                    fill={KIN.gold} fillOpacity={0.8} />
                );
              })}
            </g>
          )}

          {suga < 0.985 && (
            <g
              opacity={interpolate(vCap, [0, 1], [0, 1]) * (1 - suga)}
              transform={`translate(${CAP.x + CAP.w / 2} ${CAP.y + CAP.h / 2}) scale(${(1 - suga * 0.88) * interpolate(vCap, [0, 1], [0.86, 1])}) translate(${-(CAP.x + CAP.w / 2)} ${-(CAP.y + CAP.h / 2)})`}
            >
              <rect x={CAP.x} y={CAP.y} width={CAP.w} height={CAP.h} rx={25} fill={KIN.gold}
                fillOpacity={0.06} stroke={KIN.gold} strokeOpacity={0.14} strokeWidth={13} />
              <rect x={CAP.x} y={CAP.y} width={CAP.w} height={CAP.h} rx={25} fill="none"
                stroke={KIN.gold} strokeOpacity={0.92} strokeWidth={3} />
              {CEL.map((c, i) => (
                <rect key={i} x={c.x} y={c.y} width={c.w} height={c.h} rx={4} fill={KIN.gold}
                  fillOpacity={0.42 + (i === 1 ? 0.16 : 0)} />
              ))}
            </g>
          )}

          {provOp > 0.01 && (
            <g opacity={provOp} transform={`translate(0 ${Math.sin(frame * 0.5) * (brota > 0.9 ? 1 : 0)})`}>
              <rect x={44} y={yProv - 19} width={132} height={38} rx={19} fill={KIN.bg}
                fillOpacity={0.6} stroke={corRota} strokeOpacity={0.2} strokeWidth={12} />
              <rect x={44} y={yProv - 19} width={132} height={38} rx={19} fill="none"
                stroke={corRota} strokeOpacity={0.95} strokeWidth={3} strokeDasharray="9 8" />
              {[0, 1, 2].map((i) => (
                <rect key={i} x={60 + i * 38} y={yProv - 7} width={30} height={14} rx={3}
                  fill={corRota} fillOpacity={0.38} />
              ))}
            </g>
          )}
        </svg>
      </div>

      <div style={{ position: "absolute", left: enc.x, top: enc.y, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corRota, KIN.gold]}
          count={10} spread={110} />
      </div>

      <Flash opacity={flash * fade * 0.7} color={corRota}
        at={`${(enc.x / 1920) * 100}% ${(enc.y / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

export const enderecoDaMaquinaDefaults: Props = {
  impactFrame: 12,
  durF: 150,
  transparent: true,
  padLeft: 165,
  padTop: 300,
  escala: 1,
  scrim: 0.92,
  corRota: KIN.cyan,
};

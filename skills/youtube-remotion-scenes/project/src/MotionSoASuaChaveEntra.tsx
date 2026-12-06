import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import {
  AGENDA, BALOES, Camadas, Estado, FICHAS, PULSOS, SILO, SiloWire,
} from "./bancoDeDados";
import { clamp, Flash, KIN, Ricochet, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";

export const soASuaChaveEntraSchema = z.object({
  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean(),
  padLeft: z.number(),
  padTop: z.number(),
  escala: z.number(),
  scrim: z.number(),
  corIA: z.string(),
  corChave: z.string(),

  raioFx: z.number(),
});
type Props = z.infer<typeof soASuaChaveEntraSchema>;

const PAD = { L: 110, R: 92, T: 97, B: 97 };

const W = { x: -15, y: -12, w: 250, h: 612 };

const F_PAREDE = 12;
const F_SONDAS = 25;
const F_DENOVO = 58;
const F_CHAVE = 85;
const F_BIFURCA = 110;
const F_CRAVA = 139;

type Sonda = { x0: number; y0: number; x1: number; y1: number; ini: number; chega: number };

const ANG_1 = [
  { x0: -50, y0: 100, x1: -17, y1: 208 },
  { x0: 280, y0: 128, x1: 237, y1: 252 },
  { x0: -50, y0: 330, x1: -17, y1: 300 },
  { x0: -50, y0: 546, x1: -17, y1: 438 },
  { x0: 278, y0: 672, x1: 237, y1: 566 },
];

const ANG_2 = [
  { x0: 284, y0: 200, x1: 237, y1: 176 },
  { x0: -54, y0: 396, x1: -17, y1: 366 },
  { x0: 284, y0: 500, x1: 237, y1: 470 },
  { x0: -52, y0: 640, x1: -17, y1: 596 },
  { x0: 282, y0: 300, x1: 237, y1: 336 },
];
const JITTER = [0, -2, 2, -1, 1];
const LENTAS = [26, 24, 22, 20, 18];

export const MotionSoASuaChaveEntra: React.FC<Props> = ({
  impactFrame, durF, transparent, padLeft, padTop, escala, scrim, corIA, corChave, raioFx,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: 3.6, pulse: 0.05,
  });

  const FIM = durF - 3;

  const SAIDA = 5;
  const fade = interpolate(frame, [0, 5, FIM - SAIDA, FIM], [0, 1, 1, 0], clamp);

  const resp = 1 + Math.sin(frame * 0.075) * 0.01;

  const guardado = interpolate(frame, [0, 10], [1, 0.8], clamp);

  const cascata = (i: number) =>
    interpolate(frame, [F_CRAVA + i, F_CRAVA + i + 4], [0, 1], clamp);

  const estado = (camada: number): Estado => ({
    dy: 0,
    op: 1,
    lit: Math.min(1, guardado * 0.62 + cascata(camada) * 0.5),
  });
  const fichas = FICHAS.map(() => estado(0));
  const baloes = BALOES.map(() => estado(1));
  const pulsos = PULSOS.map(() => estado(2));
  const agenda = AGENDA.map(() => estado(3));
  const linhas = [0, 1, 2, 3].map(() => 0.85 * guardado);

  const drawW = interpolate(frame, [F_PAREDE, F_PAREDE + 8], [0, 1], clamp);

  const acendeW = interpolate(
    frame, [impactFrame - 2, impactFrame, impactFrame + 3, impactFrame + 8],
    [0, 1, 1, 0], clamp,
  );

  const fresta = interpolate(
    frame, [F_CHAVE - 4, F_CHAVE + 4, F_CRAVA, F_CRAVA + 6], [0, 1, 1, 0], clamp,
  );

  const SONDAS_1: Sonda[] = ANG_1.map((a, i) => ({
    ...a, ini: F_SONDAS + i * 3, chega: impactFrame + JITTER[i],
  }));
  const SONDAS_2: Sonda[] = ANG_2.map((a, i) => ({
    ...a, ini: F_DENOVO + i * 5, chega: F_DENOVO + i * 5 + LENTAS[i],
  }));
  const sonda = (s: Sonda) => {
    const t = interpolate(frame, [s.ini, s.chega], [0, 1], clamp);
    const tp = interpolate(frame - 1, [s.ini, s.chega], [0, 1], clamp);

    const volta = interpolate(frame, [s.chega, s.chega + 9], [0, 1], clamp);
    const k = t - volta * 0.55;
    const x = s.x0 + (s.x1 - s.x0) * k;
    const y = s.y0 + (s.y1 - s.y0) * k;
    const vel = Math.abs(t - tp) * Math.hypot(s.x1 - s.x0, s.y1 - s.y0);
    const ang = (Math.atan2(s.y1 - s.y0, s.x1 - s.x0) * 180) / Math.PI + volta * 120;
    return {
      x, y, ang,
      len: 28 + Math.min(26, vel * 1.3),
      op: interpolate(frame, [s.ini - 2, s.ini + 1], [0, 1], clamp) * (1 - volta),

      bx: s.x1, by: s.y1,
      bat: interpolate(frame, [s.chega, s.chega + 2, s.chega + 7], [0, 1, 0], clamp),
    };
  };
  const l1 = SONDAS_1.map(sonda);
  const l2 = SONDAS_2.map(sonda);

  const subiu = interpolate(frame, [F_CHAVE, F_CHAVE + 16], [0, 1], clamp);
  const yChave = 700 - 370 * subiu;

  const bif = interpolate(frame, [F_BIFURCA, F_BIFURCA + 13], [0, 1], clamp);
  const volta2 = interpolate(frame, [F_BIFURCA + 13, F_BIFURCA + 26], [0, 1], clamp);
  const yRamo = 686 - 306 * volta2;
  const xRamo = 128;
  const crava = spring({
    frame: frame - F_CRAVA, fps, config: { damping: 12, mass: 0.4, stiffness: 260 },
  });

  const S = escala;
  const cxG = padLeft + 110 * S;
  const cyG = padTop + 300 * S;

  const boxL = padLeft - 110 * (1 - S);
  const boxT = padTop - SILO.h * (1 - S);
  const rico = raioFx > 0 ? Math.max(6, raioFx - 80) : 150;

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        transform: `translate(${shakeX}px, ${shakeY}px)`,
      }}
    >
      <ScrimBox
        x={padLeft - PAD.L * S} y={padTop - PAD.T * S}
        w={(SILO.w + PAD.L + PAD.R) * S} h={(SILO.h + PAD.T + PAD.B) * S}
        fadeL={PAD.L * S} fadeR={PAD.R * S} fadeT={PAD.T * S} fadeB={PAD.B * S}
        op={scrim * fade}
      />

      <div
        style={{
          position: "absolute", left: boxL, top: boxT,
          width: SILO.w, height: SILO.h,
          transform: `scale(${S * (1 + pulse) * resp})`, transformOrigin: "50% 100%",
          opacity: fade,
        }}
      >
        <svg width={SILO.w} height={SILO.h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <SiloWire draw={1} lit={0.3 * guardado + cascata(3) * 0.55} />
          <Camadas fichas={fichas} baloes={baloes} pulsos={pulsos} agenda={agenda}
            corIA={corIA} linhas={linhas} />

          <g opacity={drawW > 0 ? 1 : 0}>
            <rect x={W.x} y={W.y} width={W.w} height={W.h} fill="none" stroke={KIN.gold}
              strokeOpacity={(0.1 + acendeW * 0.3) * drawW} strokeWidth={16}
              pathLength={1000} strokeDasharray={1000} strokeDashoffset={1000 * (1 - drawW)} />
            <rect x={W.x} y={W.y} width={W.w} height={W.h} fill="none" stroke={KIN.gold}
              strokeOpacity={0.5 + acendeW * 0.5} strokeWidth={2.6}
              pathLength={1000} strokeDasharray={1000} strokeDashoffset={1000 * (1 - drawW)} />
            {fresta > 0.01 && (
              <rect x={95} y={W.y + W.h - 4} width={30} height={8} fill={KIN.bg}
                fillOpacity={0.99 * fresta} />
            )}
          </g>

          {[...l1, ...l2].map((s, i) =>
            s.bat <= 0.02 ? null : (
              <g key={`bat${i}`} opacity={s.bat}>
                <circle cx={s.bx} cy={s.by} r={6 + (1 - s.bat) * 26} fill="none" stroke={KIN.gold}
                  strokeOpacity={0.9} strokeWidth={3} />
                <circle cx={s.bx} cy={s.by} r={13} fill={KIN.gold} fillOpacity={0.5} />
                {[0, 60, 120].map((a) => (
                  <line key={a} x1={s.bx + Math.cos((a * Math.PI) / 180) * 10}
                    y1={s.by + Math.sin((a * Math.PI) / 180) * 10}
                    x2={s.bx + Math.cos((a * Math.PI) / 180) * (22 + (1 - s.bat) * 16)}
                    y2={s.by + Math.sin((a * Math.PI) / 180) * (22 + (1 - s.bat) * 16)}
                    stroke={KIN.gold} strokeOpacity={0.95} strokeWidth={3} strokeLinecap="round" />
                ))}
                {[180, 240, 300].map((a) => (
                  <line key={a} x1={s.bx + Math.cos((a * Math.PI) / 180) * 10}
                    y1={s.by + Math.sin((a * Math.PI) / 180) * 10}
                    x2={s.bx + Math.cos((a * Math.PI) / 180) * (22 + (1 - s.bat) * 16)}
                    y2={s.by + Math.sin((a * Math.PI) / 180) * (22 + (1 - s.bat) * 16)}
                    stroke={KIN.gold} strokeOpacity={0.95} strokeWidth={3} strokeLinecap="round" />
                ))}
              </g>
            ),
          )}

          {[...l1, ...l2].map((s, i) =>
            s.op <= 0.01 ? null : (
              <g key={i} transform={`translate(${s.x} ${s.y}) rotate(${s.ang})`} opacity={s.op}>
                <line x1={-s.len} y1={0} x2={0} y2={0} stroke="#070910" strokeOpacity={0.8}
                  strokeWidth={11} strokeLinecap="round" />
                <line x1={-s.len} y1={0} x2={0} y2={0} stroke={KIN.ink} strokeOpacity={0.9}
                  strokeWidth={3.4} strokeLinecap="round" />
                <circle cx={0} cy={0} r={4} fill={KIN.ink} fillOpacity={0.95} />
              </g>
            ),
          )}

          {subiu > 0.001 && (
            <g>
              <line x1={110} y1={700} x2={110} y2={yChave} stroke="#070910" strokeOpacity={0.75}
                strokeWidth={14} strokeLinecap="round" />
              <line x1={110} y1={700} x2={110} y2={yChave} stroke={corChave} strokeOpacity={0.95}
                strokeWidth={3.4} strokeLinecap="round" />
              <Ponta x={110} y={yChave} cor={corChave} crava={crava} />
              {bif > 0.01 && (
                <g opacity={bif}>
                  {[13, 3].map((sw, k) => (
                    <path key={sw}
                      d={`M 110 700 C ${110 - 200 * bif} 700, ${110 - 200 * bif} 646, ${xRamo} 686`}
                      fill="none" stroke={k === 0 ? "#070910" : corChave}
                      strokeOpacity={k === 0 ? 0.7 : 0.9} strokeWidth={sw} strokeLinecap="round" />
                  ))}
                  {volta2 > 0.02 && (
                    <>
                      <line x1={xRamo} y1={686} x2={xRamo} y2={yRamo} stroke="#070910"
                        strokeOpacity={0.75} strokeWidth={14} strokeLinecap="round" />
                      <line x1={xRamo} y1={686} x2={xRamo} y2={yRamo} stroke={corChave}
                        strokeOpacity={0.95} strokeWidth={3.4} strokeLinecap="round" />
                    </>
                  )}
                  {volta2 > 0.06 && <Ponta x={xRamo} y={yRamo} cor={corChave} crava={crava} />}
                </g>
              )}
            </g>
          )}
        </svg>
      </div>

      <div style={{ position: "absolute", left: cxG, top: cyG, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.gold, KIN.ink]}
          count={12} spread={rico} />
      </div>

      {raioFx > 0 ? (
        <div
          style={{
            position: "absolute",
            left: cxG - raioFx, top: cyG - raioFx,
            width: raioFx * 2, height: raioFx * 2,
            background: `radial-gradient(50% 50% at 50% 50%, ${KIN.gold}, transparent 60%)`,
            opacity: flash * fade,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      ) : (
        <Flash opacity={flash * fade} color={KIN.gold}
          at={`${(cxG / 1920) * 100}% ${(cyG / 1080) * 100}%`} />
      )}
    </AbsoluteFill>
  );
};

const Ponta: React.FC<{ x: number; y: number; cor: string; crava: number }> = ({
  x, y, cor, crava,
}) => (
  <g transform={`translate(${x} ${y}) scale(${1 + crava * 0.18})`}>
    <line x1={-15} y1={0} x2={15} y2={0} stroke="#070910" strokeOpacity={0.75} strokeWidth={13}
      strokeLinecap="round" />
    <line x1={-15} y1={0} x2={15} y2={0} stroke={cor} strokeOpacity={0.98} strokeWidth={3.4}
      strokeLinecap="round" />
    <line x1={9} y1={0} x2={9} y2={-11} stroke={cor} strokeOpacity={0.98} strokeWidth={3.4}
      strokeLinecap="round" />
    <circle cx={0} cy={0} r={5 + crava * 3} fill={cor} fillOpacity={0.28 + crava * 0.5} />
  </g>
);

export const soASuaChaveEntraDefaults: Props = {
  impactFrame: 44,
  durF: 150,
  transparent: true,
  padLeft: 165,
  padTop: 292,
  escala: 1,
  scrim: 0.92,
  corIA: KIN.cyan,
  corChave: KIN.green,
  raioFx: 0,
};

import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import {
  AGENDA, BALOES, BOCA, Camadas, Estado, FICHAS, PULSOS, SILO, SiloWire,
} from "./bancoDeDados";
import { clamp, Flash, KIN, Ricochet, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";

export const ondeODadoMoraSchema = z.object({
  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean(),
  padLeft: z.number(),
  padTop: z.number(),
  escala: z.number(),
  scrim: z.number(),
  corIA: z.string(),
});
type Props = z.infer<typeof ondeODadoMoraSchema>;

const PAD = { L: 110, R: 92, T: 97, B: 97 };

const F_FICHA = 12;
const F_BALAO = 31;
const F_IA = 49;
const F_PULSO = 71;
const F_AGENDA = 98;

const CAD = [0, 4, 11, 23];

const GRAV = Easing.bezier(0.5, 0, 0.85, 0.35);

const cai = (f: number, ini: number, dur: number, alto: number): Estado => {
  const t = interpolate(f, [ini, ini + dur], [0, 1], { ...clamp, easing: GRAV });
  const tp = interpolate(f - 1, [ini, ini + dur], [0, 1], { ...clamp, easing: GRAV });
  const quique = interpolate(f, [ini + dur, ini + dur + 3, ini + dur + 8], [0, -4, 0], clamp);
  return {
    dy: -alto * (1 - t) + quique,
    op: interpolate(f, [ini - 2, ini + 2], [0, 1], clamp),
    lit: interpolate(f, [ini + dur - 2, ini + dur + 4], [0.35, 1], clamp),
    blur: Math.abs(t - tp) * alto,
  };
};

const MASSA = Array.from({ length: 200 }, (_, i) => {
  const a = ((i + 1) * 0.6180339887) % 1;
  const b = ((i + 1) * 0.7548776662) % 1;
  return { x: 18 + a * 184, y: 96 + b * 128, r: 1.5 + ((i * 0.4142136) % 1) * 2.4, d: (i % 11) * 0.6 };
});

export const MotionOndeODadoMora: React.FC<Props> = ({
  impactFrame, durF, transparent, padLeft, padTop, escala, scrim, corIA,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: 3.0, pulse: 0.08,
  });

  const FIM = durF - 3;
  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fade = interpolate(frame, [0, 6, FIM - SAIDA, FIM], [0, 1, 1, 0], clamp);

  const draw = interpolate(frame, [0, 12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const resp = 1 + Math.sin(frame * 0.075) * 0.01;

  const litCorpo = Math.min(
    1,
    0.28 +
      interpolate(frame, [F_FICHA, F_FICHA + 20], [0, 0.14], clamp) +
      interpolate(frame, [F_BALAO, F_BALAO + 26], [0, 0.16], clamp) +
      interpolate(frame, [F_PULSO, F_PULSO + 26], [0, 0.14], clamp) +
      interpolate(frame, [F_AGENDA, F_AGENDA + 20], [0, 0.14], clamp) +
      interpolate(frame, [impactFrame - 4, impactFrame], [0, 0.34], clamp),
  );

  const fichas = FICHAS.map((p, i) => cai(frame, F_FICHA + i * 3, 9, p.y - BOCA.y));

  const baloes = BALOES.map((p, i) => {
    const e = cai(frame, F_BALAO + i * 0.9, 8, p.y - BOCA.y);
    if (!p.ia) return e;
    const acende = interpolate(frame, [F_IA + p.col * 4, F_IA + p.col * 4 + 5], [0, 1], clamp);
    return { ...e, lit: Math.max(e.lit * 0.55, e.op * acende) };
  });

  const pulsos = PULSOS.map((p, i) => {
    const ini = F_PULSO + CAD[i];
    const e = cai(frame, ini, 10, p.y - BOCA.y);

    const pisca =
      i === 3 && frame > impactFrame + 6
        ? 0.55 + 0.45 * Math.abs(Math.sin((frame - impactFrame) * 0.26))
        : 1;
    return { ...e, lit: e.lit * pisca };
  });

  const agenda = AGENDA.map((p, i) => {
    const ini = F_AGENDA + i * 2.5;
    const s = spring({ frame: frame - ini, fps, config: { damping: 13, mass: 0.4, stiffness: 260 } });
    const lado = i % 3 === 2 ? 1 : -1;
    return {
      dy: 0,
      dx: lado * 130 * (1 - s),
      op: interpolate(frame, [ini - 2, ini + 2], [0, 1], clamp),
      lit: interpolate(frame, [ini + 5, ini + 11], [0.3, 1], clamp),
    };
  });

  const nivel = interpolate(
    frame, [impactFrame - 6, impactFrame, impactFrame + 26], [226, 96, 168], clamp,
  );
  const massaOp = interpolate(
    frame, [impactFrame - 5, impactFrame, impactFrame + 22, durF], [0, 0.95, 0.6, 0.32], clamp,
  );

  const linhas = [
    interpolate(frame, [F_FICHA + 20, F_FICHA + 30], [0, 0.85], clamp),
    interpolate(frame, [F_BALAO + 28, F_BALAO + 38], [0, 0.85], clamp),
    interpolate(frame, [F_PULSO + 26, F_PULSO + 36], [0, 0.85], clamp),
    interpolate(frame, [F_AGENDA + 18, F_AGENDA + 28], [0, 0.85], clamp),
  ];

  const S = escala;
  const G = (lx: number, ly: number) => ({ x: padLeft + lx * S, y: padTop + ly * S });
  const boca = G(BOCA.x, BOCA.y);

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        transform: `translate(${shakeX}px, ${shakeY}px)`,
      }}
    >
      <ScrimBox
        x={padLeft - PAD.L} y={padTop - PAD.T}
        w={SILO.w * S + PAD.L + PAD.R} h={SILO.h * S + PAD.T + PAD.B}
        fadeL={PAD.L} fadeR={PAD.R} fadeT={PAD.T} fadeB={PAD.B}
        op={scrim * fade}
      />

      <div
        style={{
          position: "absolute", left: padLeft, top: padTop,
          width: SILO.w, height: SILO.h,
          transform: `scale(${S * (1 + pulse) * resp})`, transformOrigin: "50% 100%",
          opacity: fade,
        }}
      >
        <svg width={SILO.w} height={SILO.h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <SiloWire draw={draw} lit={litCorpo} />

          {massaOp > 0.01 && (
            <g opacity={massaOp}>
              <rect x={14} y={nivel} width={192} height={556 - nivel} rx={6} fill={KIN.gold}
                fillOpacity={0.1} />
              {MASSA.map((m, i) =>
                m.y < nivel ? null : (
                  <circle key={i} cx={m.x} cy={m.y - Math.sin((frame - impactFrame) * 0.2 + m.d) * 2}
                    r={m.r} fill={KIN.gold} fillOpacity={0.32 + ((i * 0.29) % 1) * 0.42} />
                ),
              )}
              <line x1={14} y1={nivel} x2={206} y2={nivel} stroke={KIN.gold} strokeOpacity={0.85}
                strokeWidth={3} />
            </g>
          )}

          <Camadas
            fichas={fichas}
            baloes={baloes}
            pulsos={pulsos}
            agenda={agenda}
            corIA={corIA}
            linhas={linhas}
          />
        </svg>
      </div>

      <div style={{ position: "absolute", left: boca.x, top: boca.y, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.gold, corIA]}
          count={14} spread={120} />
      </div>

      <Flash opacity={flash * fade} color={KIN.gold}
        at={`${(boca.x / 1920) * 100}% ${(boca.y / 1080) * 100}%`} />
    </AbsoluteFill>
  );
};

export const ondeODadoMoraDefaults: Props = {
  impactFrame: 119,
  durF: 150,
  transparent: true,
  padLeft: 165,
  padTop: 292,
  escala: 1,
  scrim: 0.92,
  corIA: KIN.cyan,
};

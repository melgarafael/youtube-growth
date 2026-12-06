import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { AUREOLA, Rot } from "./kitB3";

const ROWS = [260, 400, 540, 680, 820];
const ATIVA = 2;
const G = {
  conX: 420, conW: 220, conY: 180, conH: 720,
  seatX: 800,
  foneX: 170,
  toolX: 1560, toolS: 150, toolY: [270, 540, 810],
  humX: 1200, humY: 150,
  fs: 38,
};
const CY = ROWS[ATIVA];
const APAGADO = "#5A6678";

type P = { x: number; y: number };
const bez = (p: [P, P, P, P], t: number): P => {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return {
    x: a * p[0].x + b * p[1].x + c * p[2].x + d * p[3].x,
    y: a * p[0].y + b * p[1].y + c * p[2].y + d * p[3].y,
  };
};
const dBez = (p: [P, P, P, P]) =>
  `M${p[0].x} ${p[0].y}C${p[1].x} ${p[1].y} ${p[2].x} ${p[2].y} ${p[3].x} ${p[3].y}`;

const BRACOS: [P, P, P, P][] = G.toolY.map((ty) => [
  { x: G.seatX + 62, y: CY },
  { x: 1090, y: CY },
  { x: 1240, y: ty },
  { x: G.toolX - G.toolS / 2 - 22, y: ty },
]);
const RAMO: [P, P, P, P] = [
  { x: G.seatX + 30, y: CY - 52 },
  { x: 910, y: 260 },
  { x: 1000, y: G.humY },
  { x: G.humX - 66, y: G.humY },
];

export const centralOperadaPorAgentesSchema = z.object({
  durF: z.number().int().default(283),
  fAgentes: z.number().int().default(66),
  fAtende: z.number().int().default(122),
  fExecuta: z.number().int().default(137),
  fConsulta: z.number().int().default(190),
  fDesliga: z.number().int().default(219),
  impactFrame: z.number().int().default(227),
  rotuloCentral: z.string().default("CENTRAL"),
  rotuloAgentes: z.string().default("AGENTES"),
  rotuloAtende: z.string().default("ATENDE"),
  rotuloFerramentas: z.string().default("FERRAMENTAS"),
  rotuloHumano: z.string().default("HUMANO"),
  rotuloSegue: z.string().default("SEGUE TRABALHANDO"),
});
export type CentralOperadaPorAgentesProps = z.infer<typeof centralOperadaPorAgentesSchema>;
export const centralOperadaPorAgentesDefaults: CentralOperadaPorAgentesProps = {
  durF: 283,
  fAgentes: 66,
  fAtende: 122,
  fExecuta: 137,
  fConsulta: 190,
  fDesliga: 219,
  impactFrame: 227,
  rotuloCentral: "CENTRAL",
  rotuloAgentes: "AGENTES",
  rotuloAtende: "ATENDE",
  rotuloFerramentas: "FERRAMENTAS",
  rotuloHumano: "HUMANO",
  rotuloSegue: "SEGUE TRABALHANDO",
};

const Icone: React.FC<{ k: number; cor: string; frame: number; vivo: number }> = ({ k, cor, frame, vivo }) => {
  const s = { fill: "none", stroke: cor, strokeWidth: 5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (k === 0) {

    const cel = Math.floor(frame / 9) % 6;
    return (
      <g>
        <rect x={-40} y={-34} width={80} height={72} rx={9} {...s} />
        <path d="M-40 -14H40M-20 -44V-26M20 -44V-26" {...s} />
        {Array.from({ length: 6 }, (_, i) => (
          <rect key={i} x={-28 + (i % 3) * 21} y={-4 + Math.floor(i / 3) * 18} width={13} height={11} rx={2}
                fill={cor} opacity={vivo > 0 && i === cel ? 1 : 0.22} />
        ))}
      </g>
    );
  }
  if (k === 1) {

    const d = Math.floor(frame / 8) % 3;
    return (
      <g>
        {[0, 1, 2].map((i) => (
          <ellipse key={i} cx={0} cy={-26 + i * 26} rx={38} ry={12} {...s}
                   fill={cor} fillOpacity={vivo > 0 && i === d ? 0.55 : 0.06} />
        ))}
        <path d="M-38 -26V26M38 -26V26" {...s} />
      </g>
    );
  }

  return (
    <g>
      <path d="M-40 -32H40V18H-8L-26 38V18H-40Z" {...s} />
      {[-18, 0, 18].map((x, i) => (
        <circle key={i} cx={x} cy={-7} r={5.5} fill={cor}
                opacity={vivo > 0 ? 0.3 + 0.7 * Math.max(0, Math.sin(frame * 0.4 - i * 1.1)) : 0.3} />
      ))}
    </g>
  );
};

export const MotionCentralOperadaPorAgentes: React.FC<CentralOperadaPorAgentesProps> = ({
  durF, fAgentes, fAtende, fExecuta, fConsulta, fDesliga, impactFrame,
  rotuloCentral, rotuloAgentes, rotuloAtende, rotuloFerramentas, rotuloHumano, rotuloSegue,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tr = (a: number, b: number, e = OUT) => interpolate(frame, [a, b], [0, 1], { ...clamp, easing: e });

  const iAt = useImpact(frame, fps, fAtende, { shake: 2.2 });
  const iFim = useImpact(frame, fps, impactFrame, { shake: 4.2, pulse: 0.22 });
  const shakeX = iAt.shakeX + iFim.shakeX;
  const shakeY = iAt.shakeY + iFim.shakeY;

  const abre = tr(fAtende + 6, fExecuta + 8, Easing_inOut);
  const cam = {
    s: 1.1 - 0.1 * abre,
    x: interpolate(frame, [0, fAgentes, fAtende - 16], [640, 700, 600], clamp) * (1 - abre) + 960 * abre,
  };

  const fToca = fAtende - 14;
  const emChamada = frame >= fAtende && frame < fDesliga;
  const desligou = tr(fDesliga, fDesliga + 8);
  const fHumano = fConsulta + 9;
  const pos = frame >= impactFrame;

  const sentou = (i: number) =>
    spring({ frame: frame - fAgentes - i * 5, fps, config: { damping: 11, mass: 0.6, stiffness: 150 } });

  const rot = (f: number, hold = 62) =>
    interpolate(frame, [f, f + 6, f + hold, f + hold + 10], [0, 1, 1, 0], clamp);

  const voz = 0.4 + 0.6 * Math.abs(Math.sin(frame * 0.23) * Math.cos(frame * 0.11 + 1));
  const ondaEnv = tr(fAtende, fAtende + 6) * (1 - desligou);
  const onda = (x0: number, x1: number, amp: number) => {
    const n = Math.round((x1 - x0) / 6);
    return Array.from({ length: n + 1 }, (_, i) => {
      const u = i / n;
      const y = CY + Math.sin(u * Math.PI) * amp * voz * ondaEnv * Math.sin(u * 15 - frame * 0.7);
      return `${i ? "L" : "M"}${(x0 + u * (x1 - x0)).toFixed(1)} ${y.toFixed(1)}`;
    }).join("");
  };

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="coa-glow" filterUnits="userSpaceOnUse" x={-300} y={-300} width={2520} height={1680}>
            <feGaussianBlur stdDeviation={4} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        <g transform={`translate(${960 + shakeX} ${540 + shakeY}) scale(${cam.s}) translate(${-cam.x} -540)`}>
          <g filter="url(#coa-glow)" strokeLinecap="round" strokeLinejoin="round">
            <rect x={G.conX} y={G.conY} width={G.conW} height={G.conH} rx={22}
                  fill={KIN.gold} fillOpacity={0.05} stroke={KIN.gold} strokeWidth={4.5} />
            {ROWS.map((y, i) => {
              const s = Math.min(1, Math.max(0, sentou(i)));
              const ativa = i === ATIVA;
              const morta = ativa ? desligou : 0;
              const pisca = Math.sin(frame * 0.42 + i * 1.9) > 0.1 ? 1 : 0.25;
              const led = ativa && emChamada ? KIN.green : morta > 0.5 ? APAGADO : s > 0.5 ? KIN.cyan : KIN.gold;
              const ledOp = ativa && emChamada ? 1 : morta > 0.5 ? 0.5 : pisca;

              const u = ((frame * 0.018 + i * 0.37) % 1 + 1) % 1;
              return (
                <g key={i}>
                  <path d={`M-200 ${y}H${G.conX}`} stroke={ativa && emChamada ? KIN.green : APAGADO}
                        strokeWidth={3.5} opacity={ativa ? 1 - morta * 0.7 : 0.75} fill="none" />
                  {!(ativa && frame >= fToca) ? (
                    <circle cx={-200 + u * (G.conX + 200)} cy={y} r={5} fill={KIN.gold} opacity={0.85} />
                  ) : null}
                  <circle cx={G.conX + 44} cy={y} r={17} fill="none" stroke={KIN.gold} strokeWidth={4} />
                  <circle cx={G.conX + 44} cy={y} r={5} fill={KIN.gold} />
                  <circle cx={G.conX + 110} cy={y} r={13} fill={led} opacity={ledOp} />
                  <rect x={G.conX + 150} y={y - 16} width={44} height={32} rx={7}
                        fill="none" stroke={KIN.gold} strokeWidth={3.5} opacity={0.8} />
                  <path d={`M${G.conX + G.conW} ${y}H${G.seatX - 50}`} fill="none"
                        stroke={s > 0.5 ? KIN.cyan : APAGADO} strokeWidth={3.5} opacity={0.4 + 0.6 * s} />
                  <circle cx={G.seatX} cy={y} r={46} fill="none" stroke={APAGADO} strokeWidth={3}
                          strokeDasharray="9 11" opacity={0.75 * (1 - s)}
                          transform={`rotate(${frame * 0.8} ${G.seatX} ${y})`} />
                </g>
              );
            })}

            {ROWS.map((y, i) => {
              const sp = sentou(i);
              if (frame < fAgentes + i * 5) return null;
              const ativa = i === ATIVA;
              const pega = ativa ? tr(fAtende, fAtende + 7, SNAP) : 0;
              const esc = Math.min(1.15, sp) * (1 + pega * 0.42 + (ativa ? iFim.pulse : 0));
              const x = G.seatX + (1 - Math.min(1, sp)) * 520;
              const resp = 0.75 + 0.25 * Math.sin(frame * 0.2 + i * 1.3);
              const giro = frame * (ativa && frame >= fAtende ? 3.2 : 1.1) + i * 40;
              const hex = Array.from({ length: 6 }, (_, k) => {
                const a = (k * 60 * Math.PI) / 180;
                return `${k ? "L" : "M"}${(Math.cos(a) * 40).toFixed(1)} ${(Math.sin(a) * 40).toFixed(1)}`;
              }).join("") + "Z";
              return (
                <g key={i} transform={`translate(${x} ${y}) scale(${esc})`}>
                  <path d={hex} fill={KIN.cyan} fillOpacity={0.08} stroke={KIN.cyan} strokeWidth={4}
                        transform={`rotate(${giro})`} />
                  <circle r={26} fill="none" stroke={KIN.cyan} strokeWidth={3} strokeDasharray="30 22"
                          opacity={0.8} transform={`rotate(${-giro * 1.6})`} />
                  <circle r={13 + resp * 4} fill={ativa && pos ? KIN.gold : KIN.cyan} opacity={0.55 + 0.45 * resp} />
                  <circle r={6} fill={AUREOLA} />
                </g>
              );
            })}

            {frame >= fToca - 6 ? (() => {
              const entra = tr(fToca - 6, fToca, SNAP);
              const tocando = frame >= fToca && frame < fAtende;
              const cor = desligou > 0.5 ? APAGADO : KIN.green;
              const treme = tocando ? Math.sin(frame * 2.6) * 7 : 0;

              const ang = -28 * (1 - desligou) + treme;
              return (
                <g transform={`translate(${G.foneX} ${CY}) scale(${entra})`} opacity={1 - desligou * 0.35}>
                  <circle r={68} fill={cor} fillOpacity={0.06} stroke={cor} strokeWidth={4.5} />
                  <g transform={`translate(0 ${desligou * 14}) rotate(${ang})`}>
                    <path d="M-34 14Q0 -30 34 14" fill="none" stroke={cor} strokeWidth={13} />
                    <rect x={-48} y={6} width={28} height={22} rx={8} fill={cor} />
                    <rect x={20} y={6} width={28} height={22} rx={8} fill={cor} />
                  </g>
                  {tocando ? [0, 1].map((k) => {
                    const t = ((frame - fToca) / 9 + k * 0.5) % 1;
                    return <circle key={k} r={72 + t * 40} fill="none" stroke={KIN.green} strokeWidth={4} opacity={1 - t} />;
                  }) : null}
                </g>
              );
            })() : null}
            {frame >= fToca && frame < fAtende ? (
              <circle cx={G.foneX + 70 + tr(fToca, fAtende, SUCK) * (G.conX - G.foneX - 70)} cy={CY} r={11} fill={KIN.green} />
            ) : null}
            {ondaEnv > 0.01 ? (
              <g fill="none" stroke={KIN.gold} strokeWidth={5}>
                <path d={onda(G.foneX + 74, G.conX - 4, 46)} />
                <path d={onda(G.conX + G.conW + 6, G.seatX - 62, 20)} />
              </g>
            ) : null}

            {BRACOS.map((b, k) => {
              const f0 = fExecuta + k * 5;
              if (frame < f0) return null;
              const cresce = tr(f0, f0 + 10, SUCK);
              const encaixe = tr(f0 + 10, f0 + 15, SNAP);
              const ponta = bez(b, cresce);
              const per = pos ? 13 : 24;
              const ty = G.toolY[k];

              const fase = (((frame - f0 - 15) / per + k * 0.33) % 1 + 1) % 1;
              const chegou = encaixe >= 1 ? Math.max(0, 1 - ((fase + 0.02) % 1) * 3.2) : 0;
              const cor = pos ? KIN.gold : KIN.cyan;
              return (
                <g key={k}>
                  <g transform={`translate(${G.toolX} ${ty}) scale(${0.7 + 0.3 * tr(f0, f0 + 8, SNAP) + chegou * 0.05})`}
                     opacity={tr(f0, f0 + 6)}>
                    <rect x={-G.toolS / 2} y={-G.toolS / 2} width={G.toolS} height={G.toolS} rx={24}
                          fill={KIN.green} fillOpacity={0.05 + chegou * 0.16}
                          stroke={encaixe > 0.5 ? KIN.green : APAGADO} strokeWidth={4.5} />
                    <rect x={-G.toolS / 2 - 9} y={-17} width={18} height={34} rx={5} fill={KIN.bg}
                          stroke={encaixe > 0.5 ? KIN.green : APAGADO} strokeWidth={4} />
                    <Icone k={k} cor={encaixe > 0.5 ? KIN.green : APAGADO} frame={frame} vivo={encaixe >= 1 ? 1 : 0} />
                  </g>
                  <path d={dBez(b)} pathLength={1} strokeDasharray={`${cresce} 1`} fill="none"
                        stroke={cor} strokeWidth={4.5} />
                  <g transform={`translate(${ponta.x + encaixe * 14} ${ponta.y})`}>
                    <rect x={-22} y={-13} width={24} height={26} rx={6} fill={cor} />
                    <path d="M2 -6H13M2 6H13" stroke={cor} strokeWidth={4} fill="none" />
                  </g>
                  {encaixe >= 1 ? [0, 0.5].map((o) => {
                    const u = (fase + o) % 1;
                    const p = bez(b, u);
                    return <circle key={o} cx={p.x} cy={p.y} r={9} fill={AUREOLA} opacity={0.95} />;
                  }) : null}
                </g>
              );
            })}

            {frame >= fConsulta ? (() => {
              const cresce = tr(fConsulta, fConsulta + 8, SUCK);
              const nasce = tr(fConsulta + 6, fConsulta + 12, SNAP);
              const ida = tr(fConsulta + 9, fConsulta + 17);
              const volta = tr(fConsulta + 19, fConsulta + 28);
              const acende = interpolate(frame, [fConsulta + 16, fConsulta + 19, fConsulta + 30], [0, 1, 0.25], clamp);
              const cor = AUREOLA;
              const pIda = bez(RAMO, ida);
              const pVolta = bez(RAMO, 1 - volta);
              return (
                <g>
                  <path d={dBez(RAMO)} pathLength={1} strokeDasharray={`${cresce} 1`} fill="none"
                        stroke={cor} strokeWidth={4} opacity={0.8} />
                  <g transform={`translate(${G.humX} ${G.humY}) scale(${nasce * (1 + acende * 0.08)})`}>
                    <circle r={62} fill={KIN.gold} fillOpacity={0.06 + acende * 0.2} stroke={cor} strokeWidth={4.5} />
                    <circle cy={-14} r={19} fill="none" stroke={cor} strokeWidth={5} />
                    <path d="M-34 40Q-34 12 0 12Q34 12 34 40" fill="none" stroke={cor} strokeWidth={5} />
                  </g>
                  {ida > 0 && ida < 1 ? <circle cx={pIda.x} cy={pIda.y} r={12} fill={KIN.cyan} /> : null}
                  {volta > 0 && volta < 1 ? <circle cx={pVolta.x} cy={pVolta.y} r={12} fill={KIN.gold} /> : null}
                </g>
              );
            })() : null}

            {pos ? [0, 1].map((k) => {
              const t = ((frame - impactFrame) / 26 + k * 0.5) % 1;
              return (
                <circle key={k} cx={G.seatX} cy={CY} r={64 + t * 70} fill="none" stroke={KIN.gold}
                        strokeWidth={4} opacity={(1 - t) * 0.8} />
              );
            }) : null}
          </g>

          <Rot t={rotuloCentral} x={G.conX + G.conW / 2} y={128} fs={G.fs} anchor="middle"
               o={interpolate(frame, [0, 56, 66], [1, 1, 0], clamp)} fill={KIN.gold} />
          <Rot t={rotuloAgentes} x={G.seatX + 20} y={128} fs={G.fs} anchor="middle"
               o={rot(fAgentes + 23, 40)} fill={KIN.cyan} />
          <Rot t={rotuloAtende} x={(G.foneX + G.conX) / 2 + 30} y={CY - 84} fs={G.fs} anchor="middle"
               o={rot(fAtende, 80) * (1 - desligou)} fill={KIN.green} />
          <Rot t={rotuloFerramentas} x={G.toolX} y={128} fs={G.fs} anchor="middle"
               o={interpolate(frame, [fExecuta + 12, fExecuta + 18], [0, 1], clamp)} fill={KIN.green} />
          <Rot t={rotuloHumano} x={G.humX - 84} y={G.humY - 44} fs={G.fs} anchor="end"
               o={rot(fHumano + 6, 200)} fill={AUREOLA} />
          <Rot t={rotuloSegue} x={1180} y={990} fs={60} anchor="middle"
               o={interpolate(frame, [impactFrame, impactFrame + 5], [0, 1], clamp)} fill={KIN.gold} />
        </g>
      </svg>

      <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {frame >= impactFrame && frame < impactFrame + 30 ? (
          <div style={{ position: "absolute", left: G.seatX, top: CY, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.gold, KIN.cyan]}
                      count={16} spread={170} />
          </div>
        ) : null}
      </div>
      {iFim.flash > 0.004 ? <Flash opacity={iFim.flash * 0.7} color={KIN.gold} at="42% 50%" /> : null}
    </AbsoluteFill>
  );
};

const Easing_inOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

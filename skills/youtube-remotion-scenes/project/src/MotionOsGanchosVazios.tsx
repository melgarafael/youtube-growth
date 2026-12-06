import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SUCK, useImpact, Flash } from "./fx";
import { MORTO, NoIa, Avatar } from "./avatarHumanoXIa";
import { ScrimBox } from "./scrimBox";

export const osGanchosVaziosSchema = z.object({
  durF: z.number().default(168),

  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),

  zonaX: z.number().default(0),
  zonaY: z.number().default(60),
  zonaW: z.number().default(560),
  zonaH: z.number().default(470),
  scrimOp: z.number().default(0.93),
  fadeInF: z.number().default(7),
  fadeOutF: z.number().default(8),

  noX: z.number().default(118),
  noY: z.number().default(300),
  noR: z.number().default(52),

  blocoX: z.number().default(370),
  blocoY0: z.number().default(190),
  blocoDY: z.number().default(98),
  blocoW: z.number().default(160),
  blocoH: z.number().default(68),
  socketD: z.number().default(22),

  chamarF: z.number().default(27),

  paredeX: z.number().default(362),
  paredeW: z.number().default(44),
  paredeBase: z.number().default(154),
  paredeTopo: z.number().default(16),
  humX: z.number().default(458),
  humY: z.number().default(92),
  humTam: z.number().default(130),
  humOp: z.number().default(0.4),

  ticketF: z.number().default(91),
  ticketX: z.number().default(500),
  ticketY: z.number().default(290),
  ticketW: z.number().default(88),
  ticketH: z.number().default(106),

  ticketFrac: z.number().default(0.7),

  esforcoF: z.number().default(116),

  picoF: z.number().default(145),
});
export type OsGanchosVaziosProps = z.infer<typeof osGanchosVaziosSchema>;
export const osGanchosVaziosDefaults: OsGanchosVaziosProps = osGanchosVaziosSchema.parse({});

type P = { x: number; y: number };

const andar = (pts: P[], u: number) => {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y));
  const total = seg.reduce((a, b) => a + b, 0);
  let resta = Math.max(0, Math.min(1, u)) * total;
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  let tip = pts[0];
  let ang = 0;
  for (let i = 0; i < seg.length; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
    if (resta >= seg[i]) {
      d += ` L ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      tip = b;
      resta -= seg[i];
    } else {
      const f = seg[i] === 0 ? 0 : resta / seg[i];
      tip = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
      d += ` L ${tip.x.toFixed(1)} ${tip.y.toFixed(1)}`;
      resta = 0;
      break;
    }
  }
  return { d, tip, ang };
};

const rnd = (i: number, k: number) => {
  const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

export const MotionOsGanchosVazios: React.FC<OsGanchosVaziosProps> = ({
  durF, impactFrame, zonaX, zonaY, zonaW, zonaH, scrimOp, fadeInF, fadeOutF,
  noX, noY, noR, blocoX, blocoY0, blocoDY, blocoW, blocoH, socketD,
  chamarF, paredeX, paredeW, paredeBase, paredeTopo, humX, humY, humTam, humOp,
  ticketF, ticketX, ticketY, ticketW, ticketH, ticketFrac, esforcoF, picoF,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, picoF, { shake: 2, flashDur: 6, pulse: 0.05 });

  const fadeIn = interpolate(frame, [0, fadeInF], [0, 1], { ...clamp, easing: OUT });
  const fadeOut = interpolate(frame, [durF - fadeOutF - 1, durF - 1], [1, 0], { ...clamp, easing: OUT });
  const fade = fadeIn * fadeOut;

  const bw = blocoW / 2;
  const bh = blocoH / 2;
  const sh = blocoH * 0.5;
  const pathBloco = (cx: number, cy: number) =>
    `M ${cx - bw} ${cy - bh} H ${cx + bw} V ${cy + bh} H ${cx - bw} V ${cy + sh / 2}` +
    ` H ${cx - bw + socketD} V ${cy - sh / 2} H ${cx - bw} Z`;
  const blocos = [0, 1, 2].map((i) => ({
    i,
    cx: blocoX,
    cy: blocoY0 + i * blocoDY,
    t: interpolate(frame, [i * 2, fadeInF + i * 2], [0, 1], { ...clamp, easing: OUT }),
  }));

  const piscaEm = (f0: number, hold: number) =>
    interpolate(frame, [f0 - 3, f0], [0, 1], clamp) *
    interpolate(frame, [f0 + hold, f0 + hold + 3], [1, 0], clamp);
  const vermelho = Math.max(piscaEm(impactFrame, 2), piscaEm(picoF, 3));

  const esf = interpolate(frame, [esforcoF, esforcoF + 10], [0, 1], { ...clamp, easing: OUT });
  const ciclo = Math.max(0, Math.sin(((frame - esforcoF) / 12) * Math.PI * 2));
  const estouro = esf * ciclo * ciclo;
  const pulsoNo = 0.055 * estouro;

  const sobe = interpolate(frame, [chamarF, chamarF + 8], [0, 1], { ...clamp, easing: OUT });
  const paredeTop = paredeBase - (paredeBase - paredeTopo) * sobe;
  const paredeAlt = paredeBase - paredeTop;

  const entra = interpolate(frame, [chamarF, chamarF + 14], [0, 1], { ...clamp, easing: OUT });
  const humYAtual = humY + (1 - entra) * 64;
  const morta = interpolate(frame, [picoF - 3, picoF], [0, 1], clamp);

  const paredeFace = paredeX - paredeW / 2;
  const juntas: P[] = [
    { x: noX + noR * 0.66, y: noY - noR * 0.78 },
    { x: noX + noR * 0.66 + 54, y: noY - noR * 0.78 - 84 },
    { x: paredeFace - 74, y: paredeBase - 16 },
    { x: paredeFace - 4, y: paredeBase - 18 },
  ];
  const braIni = chamarF + 10;
  const braToca = braIni + 16;
  const ext =
    frame < braIni
      ? 0
      : frame <= braToca + 8
        ? interpolate(
            frame,
            [braIni, braToca, braToca + 3, braToca + 6, braToca + 8],
            [0, 1, 0.86, 0.97, 0.94],
            { ...clamp, easing: SUCK },
          )
        : interpolate(frame, [picoF - 4, picoF], [0.94, 0], { ...clamp, easing: OUT });
  const tremor = frame > braToca + 8 && frame < picoF - 4 ? Math.sin(frame * 1.7) * 0.012 : 0;
  const ext2 = Math.max(0, ext + tremor);
  const bracoVis = interpolate(frame, [braIni, braIni + 3], [0, 1], clamp) * (ext2 > 0.02 ? 1 : 0);
  const g0 = andar(juntas, ext2);
  const batida = piscaEm(braToca, 1);

  const tp = interpolate(frame, [ticketF, ticketF + 22], [0, ticketFrac], { ...clamp, easing: OUT });
  const desmF = ticketF + 23;
  const desm = interpolate(frame, [desmF, desmF + 10], [0, 1], { ...clamp, easing: OUT });
  const tw = ticketW / 2;
  const th = ticketH / 2;
  const dentes = 7;
  const topo = Array.from({ length: dentes }, (_, i) => {
    const x0 = ticketX - tw + ((i + 0.5) * ticketW) / dentes;
    const x1 = ticketX - tw + ((i + 1) * ticketW) / dentes;
    return `L ${x0.toFixed(1)} ${(ticketY - th + 7).toFixed(1)} L ${x1.toFixed(1)} ${(ticketY - th).toFixed(1)}`;
  }).join(" ");
  const pathTicket =
    `M ${ticketX - tw} ${ticketY - th} ${topo} V ${ticketY + th} H ${ticketX - tw} Z`;
  const poeira = Array.from({ length: 30 }, (_, i) => {
    const p = interpolate(frame - desmF - (i % 6), [0, 24], [0, 1], { ...clamp, easing: SUCK });
    const px = ticketX - tw + rnd(i, 1) * ticketW;
    const py = ticketY - th + rnd(i, 2) * ticketH * 0.9;
    const cai = p * p * (zonaH + 30 - py);
    const y = py + cai + rnd(i, 3) * 12;
    return { x: px + (rnd(i, 4) - 0.5) * 26 * p, y, op: interpolate(p, [0, 0.12, 0.78, 1], [0, 1, 0.9, 0]) };
  });

  const CLIP = "u5_06_clip";
  const contato = { x: juntas[3].x + 6, y: juntas[3].y };

  return (
    <AbsoluteFill>
      <div
        style={{ position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH, overflow: "hidden" }}
      >
        <ScrimBox x={0} y={0} w={zonaW} h={zonaH} fadeL={60} fadeR={70} fadeT={60} fadeB={70} op={scrimOp * fade} />

        <svg width={zonaW} height={zonaH} viewBox={`0 0 ${zonaW} ${zonaH}`} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <clipPath id={CLIP}>
              <rect x={0} y={0} width={zonaW} height={zonaH} />
            </clipPath>
            <radialGradient id="u5_06_halo">
              <stop offset="0%" stopColor="#07090E" stopOpacity={0.66} />
              <stop offset="58%" stopColor="#07090E" stopOpacity={0.44} />
              <stop offset="100%" stopColor="#07090E" stopOpacity={0} />
            </radialGradient>
          </defs>
          <g clipPath={`url(#${CLIP})`} opacity={fade}>
            <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
              {paredeAlt > 1 && (
                <g opacity={0.97}>
                  <rect
                    x={paredeX - paredeW / 2}
                    y={paredeTop}
                    width={paredeW}
                    height={paredeAlt}
                    fill={MORTO}
                    fillOpacity={0.26}
                    stroke={MORTO}
                    strokeWidth={3.6}
                    strokeLinejoin="round"
                  />
                  <g stroke={MORTO} strokeWidth={2.2} opacity={0.72}>
                    {Array.from({ length: 12 }, (_, i) => paredeBase - 26 * (i + 1)).map((y, i) =>
                      y > paredeTop + 7 ? (
                        <g key={i}>
                          <path d={`M ${paredeX - paredeW / 2} ${y} h ${paredeW}`} />
                          <path d={`M ${paredeX + (i % 2 ? -1 : 1) * paredeW * 0.2} ${y} v ${Math.min(26, y - paredeTop)}`} />
                        </g>
                      ) : null,
                    )}
                  </g>
                </g>
              )}

              {entra > 0.01 && (
                <>
                  <ellipse
                    cx={humX}
                    cy={humYAtual}
                    rx={humTam * 0.86}
                    ry={humTam * 0.82}
                    fill="url(#u5_06_halo)"
                    opacity={entra}
                  />
                  <Avatar x={humX} y={humYAtual} tam={humTam} estado="chega" dono="humano" op={humOp * entra * (1 - morta)} />
                  <Avatar x={humX} y={humYAtual} tam={humTam} estado="morto" dono="humano" op={entra * morta} />
                </>
              )}

              {blocos.map((b) => (
                <g key={b.i} opacity={b.t}>
                  <path d={pathBloco(b.cx, b.cy)} fill={KIN.gold} fillOpacity={0.06} stroke="none" />
                  <path d={pathBloco(b.cx, b.cy)} fill="none" stroke={KIN.gold} strokeWidth={3} strokeLinejoin="round" opacity={0.82} />
                  <g stroke={KIN.gold} strokeWidth={4.4} strokeLinecap="round" opacity={0.95}>
                    <path d={`M ${b.cx - bw} ${b.cy - sh / 2} h ${socketD * 0.55}`} />
                    <path d={`M ${b.cx - bw} ${b.cy + sh / 2} h ${socketD * 0.55}`} />
                  </g>
                  {vermelho > 0.01 && (
                    <g opacity={vermelho}>
                      <rect
                        x={b.cx - bw}
                        y={b.cy - sh / 2}
                        width={socketD}
                        height={sh}
                        fill={KIN.red}
                        fillOpacity={0.3}
                      />
                      <g stroke={KIN.red} strokeWidth={5} strokeLinecap="round">
                        <path d={`M ${b.cx - bw} ${b.cy - sh / 2} h ${socketD}`} />
                        <path d={`M ${b.cx - bw} ${b.cy + sh / 2} h ${socketD}`} />
                        <path d={`M ${b.cx - bw + socketD} ${b.cy - sh / 2} v ${sh}`} />
                      </g>
                    </g>
                  )}
                </g>
              ))}

              {tp > 0.005 && (
                <g opacity={1 - desm}>
                  <path d={pathTicket} fill={KIN.bg} fillOpacity={0.86 * Math.min(1, tp / 0.35)} stroke="none" />
                  <path
                    d={pathTicket}
                    fill="none"
                    stroke={KIN.gold}
                    strokeWidth={3.2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    pathLength={1}
                    strokeDasharray="1 1"
                    strokeDashoffset={1 - tp}
                  />
                  {tp > 0.4 && (
                    <g stroke={KIN.gold} strokeWidth={3} strokeLinecap="round" opacity={0.5}>
                      <path d={`M ${ticketX - tw + 16} ${ticketY + 8} h ${ticketW - 40}`} />
                      <path d={`M ${ticketX - tw + 16} ${ticketY + 24} h ${ticketW - 58}`} />
                    </g>
                  )}
                </g>
              )}
              {desm > 0.01 && (
                <g fill={KIN.gold}>
                  {poeira.map((p, i) =>
                    p.op <= 0.02 ? null : <circle key={i} cx={p.x} cy={p.y} r={5} opacity={p.op} />,
                  )}
                </g>
              )}

              {bracoVis > 0.01 && (
                <g opacity={bracoVis}>
                  {[0.2, 0.12, 0.06].map((op, k) => (
                    <path
                      key={k}
                      d={andar(juntas, Math.max(0, ext2 - (k + 1) * 0.035)).d}
                      fill="none"
                      stroke={KIN.cyan}
                      strokeWidth={7}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={op}
                    />
                  ))}
                  <path
                    d={g0.d}
                    fill="none"
                    stroke={KIN.cyan}
                    strokeWidth={5.4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {juntas.slice(1, 3).map((j, i) => (
                    <circle key={i} cx={j.x} cy={j.y} r={4.8} fill={KIN.cyan} opacity={0.85} />
                  ))}
                  <g
                    transform={`translate(${g0.tip.x.toFixed(1)} ${g0.tip.y.toFixed(1)}) rotate(${g0.ang.toFixed(1)})`}
                    fill="none"
                    stroke={KIN.cyan}
                    strokeWidth={4.4}
                    strokeLinecap="round"
                  >
                    <path d="M 1 -12 A 12 12 0 0 0 1 12" />
                    <path d="M 1 -12 l 11 -4" />
                    <path d="M 1 12 l 11 4" />
                  </g>
                </g>
              )}

              {batida > 0.01 && (
                <g opacity={batida}>
                  <circle cx={contato.x} cy={contato.y} r={15} fill={KIN.red} fillOpacity={0.28} />
                  <g stroke={KIN.red} strokeWidth={3.4} strokeLinecap="round">
                    {[-0.7, -0.25, 0.25, 0.7].map((a, i) => (
                      <path
                        key={i}
                        d={`M ${contato.x - 4} ${contato.y} l ${(-16 * Math.cos(a)).toFixed(1)} ${(16 * Math.sin(a)).toFixed(1)}`}
                      />
                    ))}
                  </g>
                </g>
              )}

              <NoIa x={noX} y={noY} r={noR} estado="acesa" t={1} bracos={0} bracoT={0} pulso={pulsoNo + imp.pulse * 0.4} respiro={0} />
              {esf > 0.01 && (
                <>
                  <circle cx={noX} cy={noY} r={noR + 8} fill="none" stroke={KIN.red} strokeWidth={2.8} opacity={0.8 * esf} />
                  <circle cx={noX} cy={noY} r={noR} fill="none" stroke="#FFFFFF" strokeWidth={3.4} opacity={0.85 * estouro} />
                </>
              )}
            </g>
          </g>
        </svg>

        <div style={{ position: "absolute", left: zonaX + noX, top: noY, width: 0, height: 0, opacity: fade }}>
          <Ricochet frame={frame} fps={fps} impactFrame={picoF} colors={[KIN.red, MORTO]} count={12} spread={92} />
        </div>

        <Flash opacity={imp.flash * 0.5 * fade} color={KIN.red} at="40% 55%" />
      </div>
    </AbsoluteFill>
  );
};

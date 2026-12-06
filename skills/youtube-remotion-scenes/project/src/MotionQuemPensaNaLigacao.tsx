import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

export const quemPensaNaLigacaoSchema = z.object({
  durF: z.number(),

  beats: z.array(z.number()),

  impactFrame: z.number(),

  loop: z.array(z.number()),
});
export type QuemPensaNaLigacaoProps = z.infer<typeof quemPensaNaLigacaoSchema>;
export const quemPensaNaLigacaoDefaults: QuemPensaNaLigacaoProps = {
  durF: 726,
  beats: [53, 137, 285, 422, 454, 557, 595],
  impactFrame: 483,
  loop: [33, 73, 114],
};

const OY = -50;
const Y1 = 420;
const Y2 = 580;
const PH = { x: 250, y: 500 };
const EN = { x0: 640, x1: 1020, y0: 300, y1: 700 };
const C = { x: 1490, y: 500, r: 130 };
const WX0 = 340, WX1 = 628, TX0 = 1032, TX1 = 1376;
const BAL = { x: 1490, y: 850 };

const onda = (x0: number, x1: number, y: number, dir: number, amp: number, frame: number) => {
  const pts: string[] = [];
  for (let k = 0; k <= 48; k++) {
    const t = k / 48;
    const off = Math.sin(t * 7 * Math.PI - dir * frame * 0.42) * amp * Math.sin(Math.PI * t);
    pts.push(`${(x0 + (x1 - x0) * t).toFixed(1)} ${(y + off).toFixed(1)}`);
  }
  return `M ${pts.join(" L ")}`;
};

const Texto: React.FC<{ x0: number; x1: number; y: number; dir: number; frame: number; reveal: number; cor: string }> = ({
  x0, x1, y, dir, frame, reveal, cor,
}) => {
  const lo = dir > 0 ? x0 : x1 - (x1 - x0) * reveal;
  const hi = dir > 0 ? x0 + (x1 - x0) * reveal : x1;
  const P = 212;
  const segs = [[0, 60], [78, 38], [134, 62]];
  const out: React.ReactNode[] = [];
  [-11, 11].forEach((dy, row) => {
    const sh = (((frame * 6 * dir + row * 90) % P) + P) % P;
    for (let n = -1; n < 3; n++)
      segs.forEach(([s, w], j) => {
        const a = Math.max(lo, x0 + n * P + sh + s);
        const b = Math.min(hi, x0 + n * P + sh + s + w);
        if (b - a > 4) out.push(<rect key={`${row}-${n}-${j}`} x={a} y={y + dy - 4} width={b - a} height={8} rx={4} fill={cor} />);
      });
  });
  return <>{out}</>;
};

export const MotionQuemPensaNaLigacao: React.FC<QuemPensaNaLigacaoProps> = ({ durF, beats, impactFrame, loop }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [bTrans, bCore, bModelo, bVoz, bEscuta, bWpp, bLoop] = beats;
  const imp = Math.min(impactFrame, durF - 8);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, imp, { shake: 5, pulse: 0.2 });
  const boost = interpolate(frame - imp, [0, 3, 24], [0, 1, 0], clamp);
  const lab = (b: number) => interpolate(frame - b, [0, 7], [0, 1], clamp);
  const sp = (b: number) => spring({ frame: frame - b, fps, config: { damping: 11, mass: 0.6, stiffness: 150 } });

  const trans = interpolate(frame - bTrans, [0, 22], [0, 1], { ...clamp, easing: OUT });
  const transKick = interpolate(frame - bTrans, [0, 4, 20], [0, 1, 0], clamp);
  const core = frame >= bCore ? sp(bCore) : 0;
  const volta = interpolate(frame - bVoz, [0, 26], [0, 1], { ...clamp, easing: OUT });
  const vozKick = interpolate(frame - bVoz, [0, 4, 24], [0, 1, 0], clamp);
  const escKick = interpolate(frame - bEscuta, [0, 4, 24], [0, 1, 0], clamp);
  const wppFio = interpolate(frame - bWpp, [0, 14], [0, 1], { ...clamp, easing: OUT });
  const wpp = frame >= bWpp + 12 ? sp(bWpp + 12) : 0;

  const [lTrab, lDev, lFim] = loop;
  const L = frame - bLoop;
  const segs: [number, number, number, number, number, number][] = [
    [0, 13, WX0, Y1, WX1, Y1],
    [13, 19, WX1, Y1, TX0, Y1],
    [19, lTrab, TX0, Y1, TX1, Y1],
    [lDev, lDev + 14, TX1, Y2, TX0, Y2],
    [lDev + 14, lDev + 20, TX0, Y2, WX1, Y2],
    [lDev + 20, lFim, WX1, Y2, WX0, Y2],
  ];
  const seg = segs.find(([a, b]) => L >= a && L < b);
  const dot = seg ? { x: seg[2] + ((seg[4] - seg[2]) * (L - seg[0])) / (seg[1] - seg[0]), y: seg[3] } : null;
  const trabalha = L >= lTrab && L < lDev;
  const chegou = interpolate(L - lFim, [0, 4, 20], [0, 1, 0.5], clamp);
  const noMotor = L >= 13 && L < 19 ? 1 : L >= lDev + 14 && L < lDev + 20 ? 1 : 0;

  const respira = 1 + 0.03 * Math.sin(frame * 0.16) + pulse + (trabalha ? 0.05 * Math.sin(frame * 0.9) : 0);
  const giro = frame * 1.2 + (trabalha ? (L - lTrab) * 9 : 0) + boost * 40;
  const corCore = core > 0 ? KIN.cyan : KIN.grid;
  const NOS: [number, number][] = [[-52, -38], [48, -52], [0, 4], [-44, 54], [56, 44]];
  const ELOS: [number, number][] = [[0, 2], [1, 2], [2, 3], [2, 4], [0, 1], [3, 4]];

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <filter id="qp-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
              <feGaussianBlur stdDeviation={5} result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <radialGradient id="qp-core">
              <stop offset="0%" stopColor={KIN.cyan} stopOpacity={0.6} />
              <stop offset="60%" stopColor={KIN.cyan} stopOpacity={0.15} />
              <stop offset="100%" stopColor={KIN.cyan} stopOpacity={0} />
            </radialGradient>
          </defs>

          <g filter="url(#qp-glow)" transform={`translate(0 ${OY})`}>
            <g stroke={KIN.grid} strokeWidth={3} strokeDasharray="6 14" fill="none">
              <path d={`M ${TX0} ${Y1} H ${TX1} M ${TX0} ${Y2} H ${TX1} M ${WX0} ${Y2} H ${WX1}`} />
            </g>

            <path d={onda(WX0, WX1, Y1, 1, 26 + transKick * 14, frame)} fill="none" stroke={KIN.gold} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
            <Texto x0={TX0} x1={TX1} y={Y1} dir={1} frame={frame} reveal={trans} cor={KIN.paper} />
            <Texto x0={TX0} x1={TX1} y={Y2} dir={-1} frame={frame} reveal={volta} cor={KIN.paper} />
            {volta > 0.5 ? (
              <path d={onda(WX0, WX1, Y2, -1, 26 + vozKick * 14 + chegou * 12, frame)} fill="none" stroke={KIN.gold} strokeWidth={6}
                strokeLinecap="round" strokeLinejoin="round" opacity={interpolate(volta, [0.5, 1], [0, 1])} />
            ) : null}

            <g transform={`translate(${PH.x} ${PH.y}) scale(${1 + chegou * 0.06})`} fill="none" stroke={KIN.paper} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
              <rect x={-80} y={-150} width={160} height={300} rx={26} fill={KIN.bg} />
              <path d="M -22 -122 H 22" strokeWidth={4} />
              <circle r={50 + 4 * Math.sin(frame * 0.2)} stroke={KIN.green} strokeWidth={3} opacity={0.7} />
              <g stroke={KIN.green}>
                <path d="M -24 8 Q 0 -30 24 8" strokeWidth={11} />
                <rect x={-33} y={2} width={16} height={18} rx={5} fill={KIN.bg} strokeWidth={4} />
                <rect x={17} y={2} width={16} height={18} rx={5} fill={KIN.bg} strokeWidth={4} />
              </g>
              {chegou > 0 ? [0, 1].map((k) => {
                const t = ((L - lFim + k * 9) % 18) / 18;
                return <rect key={k} x={-80 - t * 40} y={-150 - t * 40} width={160 + t * 80} height={300 + t * 80} rx={26 + t * 30}
                  stroke={KIN.gold} strokeWidth={3} opacity={(1 - t) * 0.8} />;
              }) : null}
            </g>

            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <rect x={EN.x0} y={EN.y0} width={EN.x1 - EN.x0} height={EN.y1 - EN.y0} rx={28} fill={`${KIN.gold}12`}
                stroke={KIN.gold} strokeWidth={5 + (transKick + noMotor) * 4} />
              <path d={`M ${EN.x0 + 30} 500 H ${EN.x1 - 30}`} stroke={KIN.gold} strokeWidth={3} strokeDasharray="4 12" opacity={0.6} />
              <g transform={`translate(720 ${Y1 - 14}) scale(${1 + (escKick + transKick) * 0.18})`} stroke={KIN.paper} strokeWidth={5}>
                <rect x={-17} y={-46} width={34} height={58} rx={17} fill={`${KIN.paper}22`} />
                <path d="M -32 -4 Q -32 32 0 32 Q 32 32 32 -4 M 0 32 V 52 M -18 52 H 18" />
              </g>
              <g transform={`translate(712 ${Y2 + 10}) scale(${1 + vozKick * 0.18})`} stroke={KIN.paper} strokeWidth={5}
                opacity={interpolate(volta, [0, 1], [0.35, 1])}>
                <path d="M -34 -16 H -14 L 12 -40 V 40 L -14 16 H -34 Z" fill={`${KIN.paper}22`} />
                {[20, 36].map((r, k) => (
                  <path key={r} d={`M ${12 + r * 0.6} ${-r * 0.8} Q ${12 + r * 1.25} 0 ${12 + r * 0.6} ${r * 0.8}`}
                    opacity={volta > 0.5 ? 0.4 + 0.6 * Math.max(0, Math.sin(frame * 0.3 - k)) : 0.5} />
                ))}
              </g>
            </g>
            <text x={880} y={Y1 - 10} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800} fontSize={42}
              letterSpacing={3} fill={KIN.paper} opacity={lab(bEscuta)}>ESCUTA</text>
            <text x={880} y={Y2 + 10} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800} fontSize={42}
              letterSpacing={3} fill={KIN.paper} opacity={lab(bVoz)}>VOZ</text>
            <text x={(EN.x0 + EN.x1) / 2} y={EN.y1 + 62} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800}
              fontSize={46} letterSpacing={3} fill={KIN.gold} opacity={interpolate(frame, [0, 8], [0.85, 1], clamp)}>MOTOR DE VOZ</text>

            {wppFio > 0 ? (
              <path d={`M ${C.x} ${C.y + C.r + 14} V ${C.y + C.r + 14 + (BAL.y - 62 - C.y - C.r - 14) * wppFio}`} stroke={KIN.cyan} strokeWidth={5}
                strokeDasharray="12 10" strokeDashoffset={-frame * 1.5} fill="none" />
            ) : null}
            {wpp > 0 ? (
              <g transform={`translate(${BAL.x} ${BAL.y}) scale(${interpolate(wpp, [0, 1], [0.5, 1])})`} opacity={Math.min(1, wpp * 1.6)}>
                <path d="M -110 -56 H 110 Q 130 -56 130 -36 V 30 Q 130 50 110 50 H -70 L -112 82 L -100 50 H -110 Q -130 50 -130 30 V -36 Q -130 -56 -110 -56 Z"
                  fill={`${KIN.green}22`} stroke={KIN.green} strokeWidth={5} strokeLinejoin="round" />
                {[-44, 0, 44].map((dx, k) => (
                  <circle key={dx} cx={dx} cy={-3 - 9 * Math.max(0, Math.sin(frame * 0.3 - k * 0.9))} r={11} fill={KIN.green} />
                ))}
              </g>
            ) : null}
            <text x={BAL.x} y={BAL.y + 124} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800} fontSize={42}
              letterSpacing={3} fill={KIN.green} opacity={lab(bWpp + 15)}>WHATSAPP</text>

            <g transform={`translate(${C.x} ${C.y})`}>
              {core > 0 ? [0, 1].map((k) => {
                const t = ((frame + k * 30) % 60) / 60;
                return <circle key={k} r={C.r + 10 + t * (110 + boost * 80)} fill="none" stroke={KIN.cyan} strokeWidth={3} opacity={(1 - t) * 0.45} />;
              }) : null}
              <g transform={`scale(${(core > 0 ? interpolate(core, [0, 1], [0.7, 1]) : 1) * respira})`}>
                {core > 0 ? <circle r={C.r * 2} fill="url(#qp-core)" opacity={Math.min(1, core) * (0.8 + boost * 0.6)} /> : null}
                <circle r={C.r} fill="none" stroke={corCore} strokeWidth={16} strokeDasharray="25.5 25.55" transform={`rotate(${core > 0 ? giro : 0})`} />
                <circle r={C.r - 12} fill={KIN.bg} stroke={corCore} strokeWidth={5} />
                {core > 0 ? (
                  <g>
                    {ELOS.map(([a, b], k) => {
                      const on = interpolate(frame - bCore - 50 - k * 22, [0, 8], [0, 1], clamp);
                      return <path key={k} d={`M ${NOS[a][0]} ${NOS[a][1]} L ${NOS[b][0]} ${NOS[b][1]}`} stroke={KIN.cyan} strokeWidth={3}
                        opacity={on * (0.45 + 0.55 * Math.max(0, Math.sin(frame * 0.25 - k * 1.1)) + boost)} />;
                    })}
                    {NOS.map(([x, y], k) => (
                      <circle key={k} cx={x} cy={y} r={k === 2 ? 15 : 10} fill={KIN.paper}
                        opacity={interpolate(frame - bCore - 6 - k * 5, [0, 6], [0, 1], clamp) * (0.6 + 0.4 * Math.sin(frame * 0.3 + k * 1.7) ** 2)} />
                    ))}
                  </g>
                ) : null}
              </g>
            </g>
            <text x={C.x} y={C.y - C.r - 48} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={800} fontSize={40}
              letterSpacing={3} fill={KIN.cyan} opacity={lab(bModelo)}>MODELO DE IA</text>
            <text x={C.x} y={C.y - C.r - 118} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={900} fontSize={62}
              letterSpacing={3} fill={KIN.gold} opacity={lab(imp)}
              transform={`translate(${C.x} ${C.y - C.r - 118}) scale(${1 + boost * 0.18}) translate(${-C.x} ${-(C.y - C.r - 118)})`}>QUEM PENSA</text>

            {dot ? (
              <g>
                <circle cx={dot.x} cy={dot.y} r={30} fill={KIN.paper} opacity={0.25} />
                <circle cx={dot.x} cy={dot.y} r={15} fill={KIN.paper} />
              </g>
            ) : null}
          </g>
        </svg>
        <div style={{ position: "absolute", left: C.x - 960, top: C.y + OY - 540, width: 1920, height: 1080 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={imp} colors={[KIN.cyan, KIN.gold]} count={16} spread={240} />
        </div>
      </AbsoluteFill>
      <Flash opacity={flash * 0.8} color={KIN.cyan} at="78% 42%" />
    </AbsoluteFill>
  );
};

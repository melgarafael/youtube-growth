import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, cobre, KIN, OUT, Scrim, useImpact } from "./fx";
import { Traco } from "./kitAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const escadaFollowupSchema = z.object({
  durF: z.number().default(120),
  impactFrame: z.number().default(74),
  transparent: z.boolean().optional(),

  anchor: z.enum(["center", "top", "topRight", "bottom"]).default("topRight"),

  caixa: z.array(z.number()).length(4).default([1490, 60, 1900, 620]),
  fase: z.enum(["morre", "retoma"]).default("morre"),
  degraus: z.number().default(5),
  degrauW: z.number().default(96),
  degrauH: z.number().default(14),
  dx: z.number().default(62),
  dy: z.number().default(92),
  origem: z.array(z.number()).length(2).default([1520, 560]),

  degrauQuebrado: z.number().default(4),
  rotuloDegrau: z.string().default("PREÇO"),
  rotuloPx: z.number().default(44),
  frameNomeia: z.number().default(68),
  frameSome: z.number().default(74),
  frameCai: z.number().default(78),

  hops: z.array(z.number()).default([12, 30, 52]),

  escadas: z.number().default(1),

  offsetX: z.array(z.number()).default([-56, 0, 56]),

  escalaLateral: z.number().default(0.84),

  degrauInicial: z.number().default(3),
  corTrilha: z.string().default(KIN.cyan),
  corAlerta: z.string().default(KIN.gold),
  corMorto: z.string().default(KIN.grid),
  scrim: z.number().default(0.62),

  poeira: z.boolean().default(true),

  fadeInF: z.number().default(9),

  fadeOutF: z.number().default(11),
});
type Props = z.infer<typeof escadaFollowupSchema>;

const TOK_W = 44;
const TOK_H = 30;

const arco = (a: { x: number; y: number }, b: { x: number; y: number }, t: number, apex: number) => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t - 4 * t * (1 - t) * apex,
});

export const MotionEscadaFollowup: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fCheio = Math.max(2, Math.min(p.fadeInF, p.durF - 4));
  const fSaida = Math.max(fCheio + 1, p.durF - Math.max(2, p.fadeOutF));
  const fFim = Math.max(fSaida + 1, p.durF - 2);
  const fade = interpolate(frame, [1, fCheio, fSaida, fFim], [0, 1, 1, 0], clamp);
  const morre = p.fase === "morre";
  const n = p.degraus;
  const quebrado = p.degrauQuebrado - 1;
  const nTok = Math.max(1, p.escadas);

  const { flash, shakeX, shakeY } = useImpact(frame, fps, p.impactFrame - 2, {
    shake: morre ? 2 : 0,
    pulse: 0,
    flashDur: morre ? 7 : 11,
  });

  const [ox, oy] = p.origem;
  const deg = (i: number) => {
    const x = ox + p.dx * i;
    const y = oy - p.dy * i;
    return { x, y, w: p.degrauW, h: p.degrauH, cx: x + p.degrauW / 2 };
  };
  const escTok = (k: number) => (nTok === 1 ? 1 : k === Math.floor(nTok / 2) ? 1 : p.escalaLateral);
  const offTok = (k: number) => (nTok === 1 ? 0 : (p.offsetX[k] ?? 0) * 0.85);
  const pouso = (i: number, k = 0) => {
    const d = deg(i);
    return { x: d.cx + offTok(k), y: d.y - d.h / 2 - (TOK_H / 2 + 4) * escTok(k) };
  };
  const A = deg(0);
  const B = deg(n - 1);

  let x0 = A.x, x1 = B.x + B.w;
  let y0 = B.y - B.h / 2 - 40, y1 = A.y + A.h / 2 + 6;
  if (morre) x0 = Math.min(x0, deg(quebrado).x - 20 - p.rotuloDegrau.length * p.rotuloPx * 0.62);
  const cxp = (((x0 + x1) / 2) / 1920) * 100;
  const cyp = (((y0 + y1) / 2) / 1080) * 100;
  const rxp = cobre((x1 - x0) / 2 + 30, 1920);
  const ryp = cobre((y1 - y0) / 2 + 30, 1080);

  const Degrau: React.FC<{ i: number; pd: number; viva: boolean; cor: string; op: number }> =
    ({ i, pd, viva, cor, op }) => {
      const d = deg(i);
      if (pd <= 0.001 || op <= 0.01) return null;
      return (
        <g opacity={op}>
          <Traco x1={d.x} y1={d.y} x2={d.x + d.w} y2={d.y} p={pd} w={d.h}
            cor={viva ? cor : p.corMorto} opacity={viva ? 0.3 : 0.9} linecap="butt" />
          {[-1, 1].map((s) => (
            <Traco key={s} x1={d.x} y1={d.y + (s * d.h) / 2} x2={d.x + d.w} y2={d.y + (s * d.h) / 2}
              p={pd} w={3.4} cor={viva ? cor : KIN.paper} opacity={viva ? 1 : 0.52} halo linecap="butt" />
          ))}
        </g>
      );
    };

  const Token: React.FC<{ x: number; y: number; cor: string; op: number; sy?: number; s?: number }> =
    ({ x, y, cor, op, sy = 1, s = 1 }) =>
      op <= 0.01 ? null : (
        <g opacity={op} transform={`translate(${x} ${y}) scale(${s} ${s * sy})`}>
          <rect x={-TOK_W / 2} y={-TOK_H / 2} width={TOK_W} height={TOK_H} rx={9} fill={cor} opacity={0.16} />
          <rect x={-TOK_W / 2} y={-TOK_H / 2} width={TOK_W} height={TOK_H} rx={9} fill="none"
            stroke={cor} strokeWidth={9} opacity={0.16} />
          <rect x={-TOK_W / 2} y={-TOK_H / 2} width={TOK_W} height={TOK_H} rx={9} fill="none"
            stroke={cor} strokeWidth={3} />
          <path d={`M ${-TOK_W / 2 + 9} ${TOK_H / 2} l 7 9 l 3 -9`} fill={cor} opacity={0.85} />
        </g>
      );

  const acende = [...p.hops, p.frameNomeia];
  const colapso = interpolate(frame, [p.frameSome, p.frameSome + 3], [1, 0], clamp);
  const inicio = { x: A.x - 40, y: A.y + 52 };
  let tokPos = inicio;
  let tokOp = morre ? interpolate(frame, [8, 13], [0, 1], clamp) : 0;
  let tokSy = 1;
  if (morre) {
    const trajeto = [inicio, pouso(0), pouso(1), pouso(2)];
    for (let j = 0; j < p.hops.length; j++) {
      const t = interpolate(frame, [p.hops[j], p.hops[j] + 10], [0, 1], { ...clamp, easing: OUT });
      if (t > 0) tokPos = arco(trajeto[j], trajeto[j + 1], t, 62);
    }
    if (frame >= p.frameCai) {

      const tf = frame - p.frameCai;
      const de = pouso(2);
      const sobe = interpolate(tf, [0, 6], [de.y, de.y - 58], { ...clamp, easing: OUT });
      const queda = tf <= 6 ? 0 : 2.2 * (tf - 6) ** 2;
      tokPos = { x: interpolate(tf, [0, 22], [de.x, pouso(quebrado).x], clamp), y: sobe + queda };
      tokSy = 1 + Math.min(2.4, (tf <= 6 ? 0 : 5.2 * (tf - 6)) / 22);
      tokOp *= interpolate(tf, [12, 19], [1, 0], clamp);
    }
  }
  const spawnF = p.frameCai + 13;
  const baseQ = { x: pouso(2).x + (pouso(quebrado).x - pouso(2).x) * (13 / 22), y: pouso(2).y - 58 + 2.2 * 49 };

  const tPulso = (e: number) =>

    interpolate(frame, [p.impactFrame - 2 + 4 * e, p.impactFrame + 13 + 4 * e], [0, 1], { ...clamp, easing: OUT });
  const pDesenha = (i: number) =>
    i < p.degrauInicial
      ? 1
      : interpolate(frame, [16 + (i - p.degrauInicial) * 7, 28 + (i - p.degrauInicial) * 7],
        [0, 1], { ...clamp, easing: OUT });
  const conversa = (k: number) => {
    const a = pouso(p.degrauInicial - 1, k);
    const b = pouso(p.degrauInicial, k);
    const c = pouso(n - 1, k);
    const t1 = interpolate(frame, [20 + 4 * k, 34 + 4 * k], [0, 1], { ...clamp, easing: OUT });
    const t2 = interpolate(frame, [36 + 4 * k, 50 + 4 * k], [0, 1], { ...clamp, easing: OUT });
    const pos = t2 > 0 ? arco(b, c, t2, 44) : t1 > 0 ? arco(a, b, t1, 44) : a;
    const bat = frame > 52 ? 1 + 0.07 * Math.sin((frame - 52) * 0.28 + k * 2.2) : 1;
    return { pos, viva: frame >= 18 + 4 * k, s: escTok(k) * bat };
  };

  const len = Math.hypot(B.x - A.x, B.y - A.y);
  const cl = `escl-${Math.round(p.caixa[0])}-${Math.round(p.caixa[1])}`;
  const pLong = morre ? interpolate(frame, [2, 18], [0, 1], { ...clamp, easing: OUT }) : 1;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      {p.scrim > 0 && <Scrim cx={cxp} cy={cyp} rx={rxp} ry={ryp} intensity={p.scrim * fade} />}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <radialGradient id={`${cl}-fl`}>
            <stop offset="0%" stopColor={morre ? p.corAlerta : p.corTrilha} stopOpacity={0.95} />
            <stop offset="45%" stopColor={morre ? p.corAlerta : p.corTrilha} stopOpacity={0.42} />
            <stop offset="100%" stopColor={morre ? p.corAlerta : p.corTrilha} stopOpacity={0} />
          </radialGradient>
          <clipPath id={cl}>
            <rect x={p.caixa[0] - 48} y={p.caixa[1] - 48}
              width={p.caixa[2] - p.caixa[0] + 96} height={p.caixa[3] - p.caixa[1] + 96} />
          </clipPath>
        </defs>
        <g opacity={fade} clipPath={`url(#${cl})`} transform={`translate(${shakeX} ${shakeY})`}>
          {[0, 1].map((e) => {
            const tp = morre ? 0 : tPulso(e);
            const dash = 62;
            return (
              <g key={e}>
                <Traco x1={A.x + e * A.w} y1={A.y} x2={B.x + e * B.w} y2={B.y}
                  p={pLong} w={3} cor={KIN.paper} opacity={0.4} linecap="butt" />
                {tp > 0 && tp < 1 && (
                  <line x1={A.x + e * A.w} y1={A.y} x2={B.x + e * B.w} y2={B.y}
                    stroke={p.corTrilha} strokeWidth={7} strokeLinecap="round"
                    strokeDasharray={`${dash} ${len * 2}`}
                    strokeDashoffset={-(tp * (len + dash) - dash)} opacity={0.95} />
                )}
              </g>
            );
          })}

          {Array.from({ length: n }, (_, i) => {
            if (morre) {
              const pd = interpolate(frame, [2 + 3 * i, 8 + 3 * i], [0, 1], { ...clamp, easing: OUT });
              const on = acende[i] !== undefined && frame >= acende[i];
              let op = 1;
              if (i === quebrado) op = colapso;

              if (i === n - 1 && frame >= 92) op = 0.62 + 0.38 * Math.sin((frame - 92) * 0.24);
              return <Degrau key={i} i={i} pd={pd} viva={on}
                cor={i === quebrado ? p.corAlerta : p.corTrilha} op={op} />;
            }
            const pd = pDesenha(i);
            const nasce = i >= p.degrauInicial;
            const tp0 = tPulso(0);
            const on = nasce ? pd > 0.05 : tp0 > 0.03 && tp0 >= i / (n - 1) - 0.06;
            return <Degrau key={i} i={i} pd={pd} viva={on} cor={p.corTrilha} op={1} />;
          })}

          {morre && (() => {
            const d = deg(quebrado);
            const t = interpolate(frame, [p.frameNomeia, p.frameNomeia + 6], [0, 1], { ...clamp, easing: OUT });
            if (t <= 0.01) return null;
            return (
              <g opacity={t} transform={`translate(${interpolate(t, [0, 1], [14, 0])} 0)`}>
                <text x={d.x - 20} y={d.y + p.rotuloPx * 0.36} textAnchor="end" fontFamily={SANS}
                  fontWeight={800} fontSize={p.rotuloPx} letterSpacing={1.5} fill={p.corAlerta}
                  stroke="#070910" strokeWidth={7} paintOrder="stroke" strokeLinejoin="round">
                  {p.rotuloDegrau}
                </text>
                <Traco x1={d.x - 14} y1={d.y} x2={d.x + 4} y2={d.y} w={3} cor={p.corAlerta} opacity={0.8} />
              </g>
            );
          })()}

          {morre
            ? <Token x={tokPos.x} y={tokPos.y} cor={p.corTrilha} op={tokOp} sy={tokSy} />
            : Array.from({ length: nTok }, (_, k) => {
              const c = conversa(k);
              return <Token key={k} x={c.pos.x} y={c.pos.y} cor={c.viva ? p.corTrilha : KIN.paper}
                op={c.viva ? 1 : 0.45} s={c.s} />;
            })}

          {morre && p.poeira && Array.from({ length: 5 }, (_, i) => {
            const tp2 = frame - spawnF - i * 2;
            if (tp2 <= 0) return null;
            const op = interpolate(tp2, [0, 3, 22], [0, 0.95, 0], clamp);
            if (op <= 0.01) return null;
            return (
              <circle key={i} r={7} cx={baseQ.x + (i - 2) * 9 + (i - 2) * 1.1 * tp2}
                cy={baseQ.y + 1.5 * tp2 * tp2 * 0.5 + 7 * i} fill={p.corTrilha} opacity={op} />
            );
          })}

          {flash > 0.01 && (
            <circle cx={deg(morre ? quebrado : n - 2).cx} cy={deg(morre ? quebrado : n - 2).y}
              r={morre ? 265 : 190} fill={`url(#${cl}-fl)`} opacity={Math.min(1, flash * (morre ? 2.1 : 1.3))} />
          )}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const escadaFollowupDefaults: Props = {
  durF: 120,
  impactFrame: 74,
  transparent: true,
  anchor: "topRight",
  caixa: [1490, 60, 1900, 620],
  fase: "morre",
  degraus: 5,
  degrauW: 96,
  degrauH: 14,
  dx: 62,
  dy: 92,
  origem: [1520, 560],
  degrauQuebrado: 4,
  rotuloDegrau: "PREÇO",
  rotuloPx: 44,
  frameNomeia: 68,
  frameSome: 74,
  frameCai: 78,
  hops: [12, 30, 52],
  escadas: 1,
  offsetX: [-56, 0, 56],
  escalaLateral: 0.84,
  degrauInicial: 3,
  corTrilha: KIN.cyan,
  corAlerta: KIN.gold,
  corMorto: KIN.grid,
  scrim: 0.62,
  poeira: true,
  fadeInF: 9,
  fadeOutF: 11,
};

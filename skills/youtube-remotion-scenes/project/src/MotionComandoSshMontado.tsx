import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

const MONO = loadMono("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;

const T = { x: 60, y: 240, w: 1000, h: 560, bar: 70 };
const V = { x: 1380, y: 250, w: 430, h: 580, head: 60 };
const FS = 46;
const CW = FS * 0.6;
const CMD_X = 124;
const CMD_Y = 556;
const S = { x: T.x + T.w, y: 540 };
const DOOR = { w: 54, h: 76, x: V.x + 8, ys: [412, 502, 592, 682, 772], alvo: 3 };
const SLOT = { x: 1650, w: 140, h: 78, ys: [738, 648, 558] };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const tunel = (yE: number, dy = 0) =>
  `M${S.x} ${S.y + dy}C${S.x + 170} ${S.y + dy} ${V.x - 170} ${yE + dy} ${V.x} ${yE + dy}`;

const noTunel = (t: number, yE: number) => {
  const u = 1 - t;
  const b = (p0: number, p1: number, p2: number, p3: number) =>
    u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
  return { x: b(S.x, S.x + 170, V.x - 170, V.x), y: b(S.y, S.y, yE, yE) };
};

export const comandoSshMontadoSchema = z.object({
  durF: z.number().int().default(800),

  beats: z.array(z.number().int()).default([161, 209, 227, 305, 343, 396, 440, 535, 550, 596, 628, 694, 752]),
  tokens: z.array(z.string()).default(["ssh", " -p", " 22022", " root@", "IP-DA-SUA-VPS"]),
  rotuloTerminal: z.string().default("TERMINAL"),
  rotuloTunel: z.string().default("TÚNEL SSH"),
  rotuloVps: z.string().default("VPS"),
  rotuloPorta: z.string().default("PORTA"),
  porta: z.string().default("22022"),
});
export type ComandoSshMontadoProps = z.infer<typeof comandoSshMontadoSchema>;
export const comandoSshMontadoDefaults: ComandoSshMontadoProps = {
  durF: 800,
  beats: [161, 209, 227, 305, 343, 396, 440, 535, 550, 596, 628, 694, 752],
  tokens: ["ssh", " -p", " 22022", " root@", "IP-DA-SUA-VPS"],
  rotuloTerminal: "TERMINAL",
  rotuloTunel: "TÚNEL SSH",
  rotuloVps: "VPS",
  rotuloPorta: "PORTA",
  porta: "22022",
};

const TOKEN_COR = [KIN.paper, KIN.gold, KIN.gold, KIN.paper, KIN.cyan];

export const MotionComandoSshMontado: React.FC<ComandoSshMontadoProps> = ({
  beats, tokens, rotuloTerminal, rotuloTunel, rotuloVps, rotuloPorta, porta,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [fTunel, fVps, fInst, fSsh, fP, fNum, fPorta, fServ, fQual, fAbre, fRot, fRoot, fIp] = beats;
  const fTok = [fSsh, fP, fNum, fRoot, fIp];

  const up = (f: number, d = 10, e = OUT) => interpolate(frame, [f, f + d], [0, 1], { ...clamp, easing: e });
  const mola = (f: number) =>
    frame < f ? 0 : spring({ frame: frame - f, fps, config: { damping: 11, mass: 0.6, stiffness: 170 } });

  const imp = useImpact(frame, fps, fAbre, { shake: 4 });

  const cresce = up(fTunel, fVps - fTunel - 4);
  const encaixe = interpolate(frame, [fAbre, fAbre + 12], [0, 1], { ...clamp, easing: SNAP });
  const yE = lerp(540, DOOR.ys[DOOR.alvo], encaixe);
  const hw = lerp(36, 25, Math.min(1, encaixe));

  const procura = up(fPorta, 14) * (1 - up(fAbre, 4));
  const vivo = 1 - procura * 0.62;
  const batida = 0.5 + 0.5 * Math.sin(frame * 0.21);

  const vps = mola(fVps);
  const serv = up(fServ, 14);
  const portas = (i: number) => mola(fPorta + i * 3);
  const varre = [0, 1, 2, 3, 4, 3];
  const passo = Math.floor((frame - fQual) / 7);
  const acesa = frame < fQual ? -1 : frame >= fAbre ? DOOR.alvo : varre[Math.min(varre.length - 1, passo)];
  const abre = interpolate(frame, [fAbre, fAbre + 9], [0, 1], { ...clamp, easing: SNAP });

  let col = 0;
  const partes = tokens.map((tk, i) => {
    const dur = Math.max(4, Math.min(22, Math.round(tk.length * 1.7)));
    const n = Math.round(up(fTok[i], dur, (x) => x) * tk.length);
    const parte = { txt: tk.slice(0, n), x: CMD_X + col * CW, n, cheio: tk.length, i };
    col += tk.length;
    return parte;
  });
  const digitados = partes.reduce((a, p) => a + p.n, 0);
  const digitando = fTok.some((f, i) => frame >= f && frame < f + tokens[i].length * 1.7 + 3);
  const cursorOn = digitando || frame >= fIp || Math.floor(frame / 14) % 2 === 0;

  const realce = (i: number) =>
    Math.max(
      interpolate(frame, [fTok[i], fTok[i] + 4, fTok[i] + 26], [0, 0.34, 0], clamp),
      i === 2 ? interpolate(frame, [fRot, fRot + 5, fRot + 40], [0, 0.42, 0.1], clamp) : 0,
    );

  const entra = interpolate(frame, [0, 10], [0.965, 1], { ...clamp, easing: OUT });

  const centro = 400 * (1 - interpolate(frame, [fTunel - 24, fTunel - 2], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }));

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="csm-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
            <feGaussianBlur stdDeviation={4} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <clipPath id="csm-cresce">
            <rect x={S.x} y={0} width={(V.x - S.x) * cresce} height={1080} />
          </clipPath>
          <clipPath id="csm-tela">
            <rect x={T.x} y={T.y + T.bar} width={T.w} height={T.h - T.bar} />
          </clipPath>
        </defs>

        <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
          {serv > 0
            ? [2, 1].map((k) => (
                <g key={k} opacity={serv * (0.5 - k * 0.12)}
                   transform={`translate(${k * 35 * serv} ${-k * 35 * serv})`}>
                  <rect x={V.x} y={V.y} width={V.w} height={V.h} rx={18}
                        fill={KIN.bg} stroke={KIN.ink} strokeWidth={3} />
                  <line x1={V.x} y1={V.y + V.head} x2={V.x + V.w} y2={V.y + V.head}
                        stroke={KIN.ink} strokeWidth={3} />
                </g>
              ))
            : null}

          {cresce > 0 ? (
            <g clipPath="url(#csm-cresce)" opacity={vivo} filter="url(#csm-glow)">
              <path d={tunel(yE)} fill="none" stroke={KIN.cyan} strokeWidth={hw * 2}
                    opacity={0.1 + 0.06 * batida} />
              <path d={tunel(yE, -hw)} fill="none" stroke={KIN.cyan} strokeWidth={4} />
              <path d={tunel(yE, hw)} fill="none" stroke={KIN.cyan} strokeWidth={4} />
              <path d={tunel(yE)} fill="none" stroke={KIN.paper} strokeWidth={7} strokeLinecap="round"
                    strokeDasharray="22 74" strokeDashoffset={-frame * 9 * (1 - procura)}
                    opacity={0.9 * (1 - procura)} />
            </g>
          ) : null}

          {vps > 0 ? (
            <g opacity={Math.min(1, vps * 1.4)}
               transform={`translate(${V.x + V.w / 2} ${V.y + V.h / 2}) scale(${0.86 + 0.14 * vps}) translate(${-(V.x + V.w / 2)} ${-(V.y + V.h / 2)})`}>
              <g filter="url(#csm-glow)">
                <rect x={V.x} y={V.y} width={V.w} height={V.h} rx={18}
                      fill={KIN.bg} stroke={KIN.cyan} strokeWidth={5} />
                <line x1={V.x} y1={V.y + V.head} x2={V.x + V.w} y2={V.y + V.head}
                      stroke={KIN.cyan} strokeWidth={4} />
                {[0, 1, 2].map((k) => (
                  <circle key={k} cx={V.x + V.w - 40 - k * 34} cy={V.y + V.head / 2} r={8}
                          fill={k === 0 ? KIN.green : KIN.cyan}
                          opacity={0.35 + 0.65 * (Math.sin(frame * 0.33 + k * 2.1) > 0 ? 1 : 0.2)} />
                ))}
                {[0, 1, 2].map((k) => (
                  <line key={k} x1={V.x + 200} y1={V.y + V.head + 38 + k * 22} x2={V.x + V.w - 30}
                        y2={V.y + V.head + 38 + k * 22} stroke={KIN.cyan} strokeWidth={3} opacity={0.3} />
                ))}

                {DOOR.ys.map((dy, i) => {
                  const p = portas(i);
                  if (p <= 0) return null;
                  const alvo = i === DOOR.alvo;
                  const on = acesa === i;
                  const cor = on ? KIN.gold : KIN.ink;
                  const a = alvo ? abre : 0;
                  return (
                    <g key={i} opacity={Math.min(1, p) * (frame >= fAbre && !alvo ? 0.45 : 1)}
                       transform={`translate(${(1 - p) * -18} 0)`}>
                      <rect x={DOOR.x} y={dy - DOOR.h / 2} width={DOOR.w} height={DOOR.h} rx={6}
                            fill={KIN.gold} fillOpacity={a * (0.5 + 0.15 * batida)}
                            stroke={cor} strokeWidth={on ? 5 : 3.2} />
                      <rect x={DOOR.x + DOOR.w - (DOOR.w - 10) * (1 - a * 0.84) - 5} y={dy - DOOR.h / 2 + 5}
                            width={(DOOR.w - 10) * (1 - a * 0.84)} height={DOOR.h - 10} rx={3}
                            fill={cor} fillOpacity={on ? 0.3 : 0.12} stroke={cor} strokeWidth={3} />
                      {a < 0.5 ? <circle cx={DOOR.x + 15} cy={dy} r={4} fill={cor} /> : null}
                    </g>
                  );
                })}
              </g>

              <text x={V.x + 26} y={V.y + 44} fontFamily={SANS} fontWeight={800} fontSize={38}
                    letterSpacing={3} fill={KIN.cyan}>{rotuloVps}</text>
              <text x={DOOR.x + 2} y={V.y + V.head + 46} fontFamily={SANS} fontWeight={800} fontSize={34}
                    letterSpacing={2} fill={KIN.gold} opacity={up(fPorta + 2, 8)}>{rotuloPorta}</text>
              {frame >= fRot ? (
                <text x={DOOR.x + DOOR.w + 14} y={DOOR.ys[DOOR.alvo] + 15} fontFamily={MONO} fontWeight={700}
                      fontSize={lerp(52, 42, mola(fRot))} fill={KIN.gold} opacity={up(fRot, 5)}>{porta}</text>
              ) : null}
            </g>
          ) : null}

          {SLOT.ys.map((sy, k) => {
            const f0 = fInst + k * 13;
            if (frame < f0) return null;
            const viaja = interpolate(frame, [f0, f0 + 20], [0, 1], clamp);
            const pousa = interpolate(frame, [f0 + 20, f0 + 32], [0, 1], { ...clamp, easing: SNAP });
            const p = noTunel(viaja, 540);
            const cx = lerp(p.x, SLOT.x + SLOT.w / 2, pousa);
            const cy = lerp(p.y, sy + SLOT.h / 2, pousa);
            const w = lerp(46, SLOT.w, Math.min(1, pousa));
            const h = lerp(40, SLOT.h, Math.min(1, pousa));
            const brilho = interpolate(frame, [f0 + 30, f0 + 34, f0 + 52], [0, 0.5, 0], clamp);
            return (
              <g key={k} filter="url(#csm-glow)">
                <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={10}
                      fill={KIN.green} fillOpacity={0.14 + brilho} stroke={KIN.green} strokeWidth={4} />
                <line x1={cx - w / 2 + 14} y1={cy} x2={cx + w / 2 - 14} y2={cy}
                      stroke={KIN.green} strokeWidth={3} opacity={0.6 * Math.min(1, pousa)} />
              </g>
            );
          })}

          <g transform={`translate(${T.x + T.w / 2 + centro} ${T.y + T.h / 2}) scale(${entra}) translate(${-(T.x + T.w / 2)} ${-(T.y + T.h / 2)})`}>
            <g filter="url(#csm-glow)">
              <rect x={T.x} y={T.y} width={T.w} height={T.h} rx={20}
                    fill="#05070A" stroke={KIN.paper} strokeWidth={4.5} />
              <line x1={T.x} y1={T.y + T.bar} x2={T.x + T.w} y2={T.y + T.bar} stroke={KIN.paper} strokeWidth={3} />
              {[KIN.red, KIN.gold, KIN.green].map((c, k) => (
                <circle key={k} cx={T.x + 40 + k * 36} cy={T.y + T.bar / 2} r={10} fill={c} />
              ))}
              {cresce > 0 ? (
                <ellipse cx={S.x} cy={S.y} rx={9} ry={36} fill={KIN.bg} stroke={KIN.cyan} strokeWidth={4}
                         opacity={Math.min(1, cresce * 4)} />
              ) : null}
            </g>
            <g clipPath="url(#csm-tela)">
              <rect x={T.x} y={T.y + T.bar + ((frame * 4) % (T.h - T.bar))} width={T.w} height={46}
                    fill={KIN.green} opacity={0.045} />
            </g>
            <text x={T.x + T.w / 2} y={T.y + 48} textAnchor="middle" fontFamily={SANS} fontWeight={800}
                  fontSize={36} letterSpacing={4} fill={KIN.paper}>{rotuloTerminal}</text>

            <path d={`M${CMD_X - 40} ${CMD_Y - 32}L${CMD_X - 20} ${CMD_Y - 16}L${CMD_X - 40} ${CMD_Y}`}
                  fill="none" stroke={KIN.green} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
            {partes.map((p) => {
              if (p.n === 0) return null;
              const lead = p.txt.length - p.txt.trimStart().length;
              const r = realce(p.i);
              return (
                <g key={p.i}>
                  {r > 0.01 ? (
                    <rect x={p.x + lead * CW - 5} y={CMD_Y - 46} width={(p.n - lead) * CW + 10} height={62} rx={8}
                          fill={TOKEN_COR[p.i]} opacity={r} />
                  ) : null}
                  <text x={p.x} y={CMD_Y} fontFamily={MONO} fontWeight={700} fontSize={FS}
                        fill={TOKEN_COR[p.i]} xmlSpace="preserve"
                        textLength={p.n * CW} lengthAdjust="spacing">{p.txt}</text>
                </g>
              );
            })}
            {cursorOn ? (
              <rect x={CMD_X + digitados * CW + 3} y={CMD_Y - 42} width={22} height={52} fill={KIN.green} />
            ) : null}
          </g>

          <text x={(S.x + V.x) / 2} y={456} textAnchor="middle" fontFamily={SANS} fontWeight={800}
                fontSize={36} letterSpacing={2} fill={KIN.cyan} stroke={KIN.bg} strokeWidth={8}
                paintOrder="stroke" opacity={up(fTunel + 6, 8)}>{rotuloTunel}</text>
        </g>
      </svg>

      {frame >= fAbre && frame < fAbre + 28 ? (
        <div style={{ position: "absolute", left: V.x, top: DOOR.ys[DOOR.alvo], width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={fAbre} colors={[KIN.gold, KIN.cyan]} count={14} spread={150} />
        </div>
      ) : null}
      {imp.flash > 0.004 ? <Flash opacity={imp.flash * 0.6} color={KIN.gold} at="72% 62%" /> : null}
    </AbsoluteFill>
  );
};

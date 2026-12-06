import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, SNAP, useImpact, Vignette } from "./fx";
import { SANS } from "./kitB3";

const MONO = loadMono("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;

const T = { x: 110, y: 180, w: 1700, h: 720, bar: 84 };
const FS = 84;
const CW = FS * 0.6;
const CMD_X = 355;
const CMD_Y = 560;

export const sshNaVps16Schema = z.object({
  durF: z.number().int().default(336),

  beats: z.array(z.number().int()).default([27, 64, 84, 108, 197, 208, 214, 256, 295, 315]),
  tokens: z.array(z.string()).default(["ssh", " -p", " 22022", " root", "@", "SEU-IP"]),
  rotuloTerminal: z.string().default("TERMINAL"),
  rotuloPorta: z.string().default("PORTA"),
  rotuloUsuario: z.string().default("USUÁRIO"),
  rotuloIp: z.string().default("IP DA VPS"),
});
export type SshNaVps16Props = z.infer<typeof sshNaVps16Schema>;
export const sshNaVps16Defaults: SshNaVps16Props = {
  durF: 336,
  beats: [27, 64, 84, 108, 197, 208, 214, 256, 295, 315],
  tokens: ["ssh", " -p", " 22022", " root", "@", "SEU-IP"],
  rotuloTerminal: "TERMINAL",
  rotuloPorta: "PORTA",
  rotuloUsuario: "USUÁRIO",
  rotuloIp: "IP DA VPS",
};

const TOKEN_COR = [KIN.paper, KIN.gold, KIN.gold, KIN.green, KIN.paper, KIN.cyan];

const TOKEN_DUR = [8, 8, 40, 9, 3, 0];

export const MotionSshNaVps16: React.FC<SshNaVps16Props> = ({
  beats, tokens, rotuloTerminal, rotuloPorta, rotuloUsuario, rotuloIp,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [fTerm, fSsh, fP, fNum, fRoot, fAt, fUsuario, fCola, fIp, fVps] = beats;
  const fTok = [fSsh, fP, fNum, fRoot, fAt, fIp];

  const up = (f: number, d = 10) => interpolate(frame, [f, f + d], [0, 1], { ...clamp, easing: OUT });
  const mola = (f: number) =>
    frame < f ? 0 : spring({ frame: frame - f, fps, config: { damping: 11, mass: 0.6, stiffness: 170 } });
  const imp = useImpact(frame, fps, fIp, { shake: 4 });

  let col = 0;
  const partes = tokens.map((tk, i) => {
    const d = TOKEN_DUR[i] ?? 8;
    const n = d === 0 ? (frame >= fTok[i] ? tk.length : 0)
      : Math.round(interpolate(frame, [fTok[i], fTok[i] + d], [0, 1], clamp) * tk.length);
    const parte = { txt: tk.slice(0, n), col, n, i };
    col += tk.length;
    return parte;
  });
  const digitados = partes.reduce((a, p) => a + p.n, 0);
  const digitando = fTok.some((f, i) => frame >= f && frame < f + (TOKEN_DUR[i] ?? 8) + 3);
  const vaga = up(fCola, 6) * (1 - up(fIp, 3));
  const cursorOn = vaga < 0.5 && (digitando || Math.floor(frame / 14) % 2 === 0);
  const realce = (i: number) => interpolate(frame, [fTok[i], fTok[i] + 4, fTok[i] + 30], [0, 0.34, 0], clamp);

  const colIp = tokens.slice(0, 5).join("").length;
  const ipX = CMD_X + colIp * CW;
  const ipW = (tokens[5] ?? "").length * CW;
  const cai = interpolate(frame, [fIp, fIp + 9], [0, 1], { ...clamp, easing: SNAP });

  const cPorta = tokens[0].length + 1;
  const cRoot = tokens.slice(0, 3).join("").length + 1;
  const etiquetas = [
    { a: cPorta, b: tokens.slice(0, 3).join("").length, cor: KIN.gold, txt: rotuloPorta, fCol: fP, fTxt: fNum + TOKEN_DUR[2] },
    { a: cRoot, b: cRoot + tokens[3].trim().length, cor: KIN.green, txt: rotuloUsuario, fCol: fRoot + 4, fTxt: fUsuario },
    { a: colIp, b: colIp + (tokens[5] ?? "").length, cor: KIN.cyan, txt: rotuloIp, fCol: fIp + 2, fTxt: fVps },
  ];

  const entra = interpolate(frame, [0, 10], [0.965, 1], { ...clamp, easing: OUT });
  const pulsoTerm = interpolate(frame, [fTerm, fTerm + 5, fTerm + 22], [0, 1, 0], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="ssh16-glow" filterUnits="userSpaceOnUse" x={-100} y={-100} width={2120} height={1280}>
            <feGaussianBlur stdDeviation={4} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <clipPath id="ssh16-tela">
            <rect x={T.x} y={T.y + T.bar} width={T.w} height={T.h - T.bar} />
          </clipPath>
        </defs>

        <g transform={`translate(${960 + imp.shakeX} ${540 + imp.shakeY}) scale(${entra}) translate(-960 -540)`}>
          <g filter="url(#ssh16-glow)">
            <rect x={T.x} y={T.y} width={T.w} height={T.h} rx={24} fill="#05070A"
                  stroke={KIN.paper} strokeWidth={4.5 + pulsoTerm * 3} />
            <line x1={T.x} y1={T.y + T.bar} x2={T.x + T.w} y2={T.y + T.bar} stroke={KIN.paper} strokeWidth={3} />
            {[KIN.red, KIN.gold, KIN.green].map((c, k) => (
              <circle key={k} cx={T.x + 48 + k * 42} cy={T.y + T.bar / 2} r={12} fill={c} />
            ))}
          </g>
          <g clipPath="url(#ssh16-tela)">
            <rect x={T.x} y={T.y + T.bar + ((frame * 4) % (T.h - T.bar))} width={T.w} height={60}
                  fill={KIN.green} opacity={0.045} />
          </g>
          <text x={T.x + T.w / 2} y={T.y + 58} textAnchor="middle" fontFamily={SANS} fontWeight={800}
                fontSize={42} letterSpacing={5} fill={KIN.paper}
                opacity={0.35 + 0.65 * up(fTerm, 6)}>{rotuloTerminal}</text>

          <path d={`M${CMD_X - 78} ${CMD_Y - 58}L${CMD_X - 42} ${CMD_Y - 29}L${CMD_X - 78} ${CMD_Y}`}
                fill="none" stroke={KIN.green} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />

          {vaga > 0.01 ? (
            <rect x={ipX - 8} y={CMD_Y - 80} width={ipW + 16} height={106} rx={12} fill={KIN.cyan}
                  fillOpacity={0.08 + 0.05 * Math.sin(frame * 0.4)} stroke={KIN.cyan} strokeWidth={4}
                  strokeDasharray="18 12" strokeDashoffset={-frame * 2.4} opacity={vaga} />
          ) : null}

          {partes.map((p) => {
            if (p.n === 0) return null;
            const lead = p.txt.length - p.txt.trimStart().length;
            const x = CMD_X + p.col * CW;
            const r = realce(p.i);
            const colado = p.i === 5;
            const cx = x + (p.n * CW) / 2;
            const s = colado ? 1.5 - 0.5 * cai : 1;
            return (
              <g key={p.i} opacity={colado ? Math.min(1, cai * 2) : 1}
                 transform={`translate(${cx} ${CMD_Y - 28}) scale(${s}) translate(${-cx} ${-(CMD_Y - 28)})`}>
                {r > 0.01 ? (
                  <rect x={x + lead * CW - 8} y={CMD_Y - 80} width={(p.n - lead) * CW + 16} height={106} rx={12}
                        fill={TOKEN_COR[p.i]} opacity={r} />
                ) : null}
                <text x={x} y={CMD_Y} fontFamily={MONO} fontWeight={700} fontSize={FS}
                      fill={TOKEN_COR[p.i]} xmlSpace="preserve"
                      textLength={p.n * CW} lengthAdjust="spacing">{p.txt}</text>
              </g>
            );
          })}
          {cursorOn ? (
            <rect x={CMD_X + digitados * CW + 6} y={CMD_Y - 74} width={38} height={92} fill={KIN.green} />
          ) : null}

          {etiquetas.map((e, k) => {
            const c = up(e.fCol, 8);
            if (c <= 0) return null;
            const x0 = CMD_X + e.a * CW + 4;
            const x1 = CMD_X + e.b * CW - 4;
            const xm = (x0 + x1) / 2;
            const y = CMD_Y + 34;
            const t = mola(e.fTxt);
            const vivo = 0.82 + 0.18 * Math.sin(frame * 0.16 + k * 2);
            return (
              <g key={k} filter="url(#ssh16-glow)">
                <g opacity={c * vivo} transform={`translate(${xm} 0) scale(${c} 1) translate(${-xm} 0)`}>
                  <path d={`M${x0} ${y}L${x0} ${y + 18}L${x1} ${y + 18}L${x1} ${y}M${xm} ${y + 18}L${xm} ${y + 54}`}
                        fill="none" stroke={e.cor} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
                </g>
                {t > 0 ? (
                  <text x={xm} y={y + 112} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={48}
                        letterSpacing={3} fill={e.cor} opacity={Math.min(1, t * 1.6)}
                        transform={`translate(0 ${(1 - t) * 22})`}>{e.txt}</text>
                ) : null}
              </g>
            );
          })}
        </g>
      </svg>

      {frame >= fIp && frame < fIp + 28 ? (
        <div style={{ position: "absolute", left: ipX + ipW / 2, top: CMD_Y - 28, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={fIp} colors={[KIN.cyan, KIN.gold]} count={14} spread={170} />
        </div>
      ) : null}
      {imp.flash > 0.004 ? <Flash opacity={imp.flash * 0.55} color={KIN.cyan} at="72% 50%" /> : null}
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, OUT, Ricochet, useImpact, Vignette } from "./fx";
import { Rot } from "./kitB3";
import { MONOFONE } from "./MotionChegouAHoraDaLigacao";

export const tresDefeitosDaLigacaoSchema = z.object({
  durF: z.number(),
  fAnos: z.number(),
  fBrincava: z.number(),
  fNucleo: z.number(),
  fLigacao: z.number(),
  fPorem: z.number(),

  beats: z.array(z.number()),
  rotuloAnos: z.string(),
  rotulos: z.array(z.string()),
});
export type TresDefeitosDaLigacaoProps = z.infer<typeof tresDefeitosDaLigacaoSchema>;

export const tresDefeitosDaLigacaoDefaults: TresDefeitosDaLigacaoProps = {
  durF: 309,
  fAnos: 37,
  fBrincava: 76,
  fNucleo: 110,
  fLigacao: 156,
  fPorem: 172,
  beats: [185, 214, 236, 240, 276],
  rotuloAnos: "2 ANOS ATRÁS",
  rotulos: ["DEVAGAR", "NÃO ENTENDIA", "ALUCINAVA"],
};

const Y = 540;
const TX = 400;
const NX = 1510;
const NR = 135;
const X0 = 620;
const X1 = NX - NR - 30;
const MID = (X0 + X1) / 2;
const APAGADO = "#4A5668";
const ROT_X = [400, 960, 1520];
const ROT_Y = 965;

const hash = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

const onda = (xa: number, xb: number, fn: (x: number, u: number) => number) => {
  let d = "";
  for (let x = xa; x <= xb; x += 8) {
    const u = (x - X0) / (X1 - X0);
    d += `${x === xa ? "M" : "L"} ${x} ${(Y + fn(x, u)).toFixed(1)} `;
  }
  return d;
};
const pacote = (xc: number, w: number, amp: number, f: number) => (x: number) =>
  amp * Math.exp(-(((x - xc) / w) ** 2)) * Math.sin(x / 15 - f * 0.7);

export const MotionTresDefeitosDaLigacao: React.FC<TresDefeitosDaLigacaoProps> = (p) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [fResp, fDevagar, fNao, fEntendia, fAluc] = p.beats;
  const iNuc = useImpact(f, fps, p.fNucleo, { shake: 2 });
  const iQ = useImpact(f, fps, fEntendia, { shake: 2.6 });
  const iAl = useImpact(f, fps, fAluc, { shake: 6, flashDur: 10 });

  const fase = f < fResp ? 0 : f < fNao - 4 ? 1 : f < fAluc ? 2 : 3;
  const nucleoOn = f >= p.fNucleo;
  const corNucleo = fase === 3 ? KIN.red : fase === 2 && f >= fEntendia ? APAGADO : nucleoOn ? KIN.cyan : APAGADO;
  const sp = (at: number, damping = 10) =>
    spring({ frame: f - at, fps, config: { damping, mass: 0.5, stiffness: 200 } });

  const pulo = f >= p.fBrincava ? Math.sin((f - p.fBrincava) * 0.9) * 10 * Math.exp(-(f - p.fBrincava) / 14) : 0;
  const discoRot = f * 2.2;

  const anos = sp(p.fAnos);
  const voltaRot = -f * 5;

  const saudeAmp = interpolate(f, [p.fPorem, fResp], [1, 0], clamp);
  const saudeRev = interpolate(f, [p.fLigacao, p.fLigacao + 10], [0, 1], { ...clamp, easing: OUT });

  const perguntaX = interpolate(f, [fResp, fResp + 11], [X0, X1], clamp);
  const chegou = fResp + 11;
  const respostaX = X1 - interpolate(f, [chegou + 2, fNao], [0, 190], { ...clamp, easing: OUT });
  const espera = interpolate(f, [chegou, fNao], [0.04, 0.3], clamp);
  const esperaO = interpolate(f, [chegou, chegou + 4, fNao - 6, fNao - 2], [0, 1, 1, 0], clamp);
  const ampGiro = interpolate(f, [fDevagar, fDevagar + 12], [0, 180], { ...clamp, easing: OUT });
  const areia = interpolate(f, [chegou, fNao], [0, 1], clamp);

  const embRev = interpolate(f, [fNao - 4, fNao + 5], [0, 1], clamp);
  const q = sp(fEntendia, 8);

  const alRev = interpolate(f, [fAluc, fAluc + 9], [0, 1], { ...clamp, easing: OUT });
  const alAmp = interpolate(f, [fAluc, fAluc + 14], [0.35, 1], clamp);

  let d = "";
  let cor: string = KIN.gold;
  let largura = 6;
  if (fase === 0 && f >= p.fLigacao) {
    d = onda(X0, X0 + (X1 - X0) * saudeRev, (x, u) => 46 * saudeAmp * Math.sin(Math.PI * u) * Math.sin(x / 34 - f * 0.4));
  } else if (fase === 1) {
    const perg = pacote(perguntaX, 70, f < chegou ? 60 : 0, f);
    const resp = pacote(respostaX, 55, f >= chegou + 2 ? 44 : 0, f * 0.25);
    d = onda(X0, X1, (x) => perg(x) + resp(x));
    cor = f < chegou ? KIN.gold : KIN.cyan;
  } else if (fase === 2) {
    d = onda(X0, X0 + (X1 - X0) * embRev, (x, u) => {
      const limpa = 46 * Math.sin(x / 34 - f * 0.4) * Math.min(1, u * 5);
      const k = Math.max(0, (u - 0.4) / 0.6);
      const ruido = (hash(Math.floor(x / 16) * 7 + Math.floor(f / 2) * 13) - 0.5) * 210 * k;
      return limpa * (1 - k) + ruido;
    });
    cor = KIN.gold;
  } else if (fase === 3) {
    const xa = X1 - (X1 - X0) * alRev;
    d = onda(xa, X1, (x, u) => {
      const env = Math.min(1, (1 - u) * 6 + 0.25) * Math.min(1, u * 8 + 0.2);
      const bruto =
        150 * Math.sin(x / 47 + f * 0.7) + 130 * Math.sin(x / 21 - f * 1.1) + (hash(Math.floor(x / 24) + Math.floor(f / 2) * 31) - 0.5) * 220;
      return Math.max(-300, Math.min(300, bruto * env * alAmp));
    });
    cor = KIN.red;
    largura = 8;
  }

  const rotDefeito = (i: number, at: number, c: string) => {
    const s = sp(at, 9);
    const ativo = i === fase - 1;
    return f >= at ? (
      <Rot key={i} t={p.rotulos[i] ?? ""} x={ROT_X[i]} y={ROT_Y} fs={64 * interpolate(s, [0, 1], [0.6, 1])}
        o={ativo ? 1 : 0.45} anchor="middle" fill={c} />
    ) : null;
  };

  const sx = iNuc.shakeX + iQ.shakeX + iAl.shakeX;
  const sy = iNuc.shakeY + iQ.shakeY + iAl.shakeY;

  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <Vignette color={fase === 3 ? KIN.red : KIN.gold} />
      <svg viewBox="0 0 1920 1080" width="100%" height="100%"
        style={{ position: "absolute", inset: 0, transform: `translate(${sx}px, ${sy}px)` }}>
        <defs>
          <filter id="tdlGlow" filterUnits="userSpaceOnUse" x={-400} y={-400} width={2720} height={1880}>
            <feGaussianBlur stdDeviation={7} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="tdlMiolo">
            <stop offset="0%" stopColor={KIN.paper} />
            <stop offset="45%" stopColor={corNucleo} stopOpacity={0.85} />
            <stop offset="100%" stopColor={corNucleo} stopOpacity={0} />
          </radialGradient>
        </defs>

        <line x1={X0} y1={Y} x2={X1} y2={Y} stroke={APAGADO} strokeWidth={4} strokeDasharray="6 18"
          strokeDashoffset={-f * 1.5} strokeLinecap="round" opacity={fase === 3 ? 0.9 : 0.7} />

        {d ? (
          <path d={d} fill="none" stroke={cor} strokeWidth={largura} strokeLinecap="round" strokeLinejoin="round" filter="url(#tdlGlow)" />
        ) : null}

        <g transform={`translate(${TX},${Y + 40}) scale(1.3)`} filter="url(#tdlGlow)">
          <g fill={KIN.bg} stroke={KIN.gold} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
            <path d="M -150 120 L -108 -40 Q -104 -55 -90 -55 L 90 -55 Q 104 -55 108 -40 L 150 120 Q 153 136 138 136 L -138 136 Q -153 136 -150 120 Z" />
            <circle cx={0} cy={45} r={60} />
            <circle cx={0} cy={45} r={20} />
            <g transform={`rotate(${discoRot} 0 45)`}>
              {Array.from({ length: 8 }, (_, k) => {
                const a = (k / 8) * Math.PI * 2;
                return <circle key={k} cx={Math.cos(a) * 40} cy={45 + Math.sin(a) * 40} r={7} />;
              })}
            </g>
            <g transform={`translate(0,${-122 - Math.abs(pulo) * 1.6}) rotate(${pulo}) scale(1.2)`}>
              <path d={MONOFONE} />
            </g>
          </g>
        </g>

        <g transform={`translate(${NX},${Y}) scale(${1 + iNuc.pulse * 0.6 + iAl.pulse * 0.8})`} filter="url(#tdlGlow)">
          {nucleoOn ? <circle r={NR * (0.62 + Math.sin(f * 0.25) * 0.05)} fill="url(#tdlMiolo)" /> : null}
          <circle r={nucleoOn ? 16 : 10} fill={nucleoOn ? KIN.paper : APAGADO} />
          <circle r={NR} fill="none" stroke={corNucleo} strokeWidth={5} strokeDasharray="150 62" strokeLinecap="round"
            transform={`rotate(${f * (fase === 3 ? 9 : 2.4)})`} />
          <circle r={NR * 0.72} fill="none" stroke={corNucleo} strokeWidth={4} strokeDasharray="60 44" strokeLinecap="round"
            transform={`rotate(${-f * (fase === 3 ? 13 : 3.6)})`} opacity={0.85} />
          {Array.from({ length: 8 }, (_, k) => {
            const a = (k / 8) * Math.PI * 2 + f * 0.02;
            const l = nucleoOn ? 22 + 14 * Math.abs(Math.sin(f * 0.2 + k)) * (fase === 3 ? 2.6 : 1) : 10;
            return (
              <line key={k} x1={Math.cos(a) * (NR + 16)} y1={Math.sin(a) * (NR + 16)} x2={Math.cos(a) * (NR + 16 + l)}
                y2={Math.sin(a) * (NR + 16 + l)} stroke={corNucleo} strokeWidth={4} strokeLinecap="round" />
            );
          })}
        </g>

        <g opacity={f >= p.fAnos ? 1 : 0.35}>
          <g transform={`translate(${960 - 330},150) rotate(${voltaRot})`} filter="url(#tdlGlow)">
            <path d="M 34 0 A 34 34 0 1 0 0 34" fill="none" stroke={KIN.gold} strokeWidth={6} strokeLinecap="round" />
            <path d="M 20 -14 L 34 2 L 50 -12" fill="none" stroke={KIN.gold} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
          </g>
          {f >= p.fAnos ? (
            <Rot t={p.rotuloAnos} x={980} y={150} fs={72 * interpolate(anos, [0, 1], [0.6, 1])} anchor="middle" fill={KIN.gold} />
          ) : null}
        </g>

        {esperaO > 0.01 ? (
          <g opacity={esperaO}>
            <g transform={`translate(${MID},${Y - 210}) rotate(${ampGiro})`} fill="none" stroke={KIN.gold} strokeWidth={6}
              strokeLinecap="round" strokeLinejoin="round" filter="url(#tdlGlow)">
              <path d="M -46 -72 H 46 M -46 72 H 46 M -36 -72 Q -36 -22 0 0 Q 36 -22 36 -72 M -36 72 Q -36 22 0 0 Q 36 22 36 72" />
              <line x1={0} y1={4} x2={0} y2={50} strokeDasharray="4 10" strokeDashoffset={-f * 2} />
              <path d={`M ${-26 * areia} 66 Q 0 ${66 - 40 * areia} ${26 * areia} 66`} />
            </g>
            <rect x={MID - 230} y={Y + 150} width={460} height={34} rx={17} fill="none" stroke={APAGADO} strokeWidth={4} />
            <rect x={MID - 224} y={Y + 156} width={448 * espera} height={22} rx={11} fill={KIN.gold} />
          </g>
        ) : null}

        {fase === 2 && f >= fEntendia ? (
          <g transform={`translate(${NX},${Y - NR - 130}) rotate(${Math.sin(f * 0.5) * 7}) scale(${interpolate(q, [0, 1], [0.3, 1])})`}
            fill="none" stroke={KIN.gold} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" filter="url(#tdlGlow)">
            <path d="M -42 -46 Q -42 -92 0 -92 Q 44 -92 44 -50 Q 44 -22 16 -6 Q 0 4 0 30" />
            <circle cx={0} cy={68} r={5} fill={KIN.gold} />
          </g>
        ) : null}

        {rotDefeito(0, fDevagar, KIN.gold)}
        {rotDefeito(1, fEntendia, KIN.gold)}
        {rotDefeito(2, fAluc, KIN.red)}
      </svg>

      <div style={{ position: "absolute", inset: 0, transform: `translate(${NX - 960}px, 0px)` }}>
        <Ricochet frame={f} fps={fps} impactFrame={fAluc} colors={[KIN.red, KIN.gold]} count={18} spread={320} />
      </div>
      {iNuc.flash > 0.004 ? <Flash opacity={iNuc.flash * 0.6} color={KIN.cyan} at="79% 50%" /> : null}
      {iQ.flash > 0.004 ? <Flash opacity={iQ.flash * 0.4} color={KIN.gold} at="79% 30%" /> : null}
      {iAl.flash > 0.004 ? <Flash opacity={iAl.flash} color={KIN.red} at="60% 50%" /> : null}
    </AbsoluteFill>
  );
};

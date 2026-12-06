import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont as loadSans } from "@remotion/google-fonts/Inter";
import { clamp, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";

const SANS = loadSans("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const doisPrecosDoLinkSchema = z.object({
  durF: z.number(),
  impactFrame: z.number(),
  transparent: z.boolean(),

  zonaX: z.number(), zonaY: z.number(), zonaW: z.number(), zonaH: z.number(), margem: z.number(),

  scrimOp: z.number(),
  fadeL: z.number(), fadeR: z.number(), fadeT: z.number(), fadeB: z.number(),
  fEntra: z.number(), fSai: z.number(), fMorre: z.number(),

  rotuloBarato: z.string(), rotuloCaro: z.string(), fonte: z.number(),

  barraX: z.number(), barraY: z.number(), barraW: z.number(), barraH: z.number(),
  conectorX: z.number(), conectorY0: z.number(), conectorY1: z.number(),

  verdeX: z.number(), verdeY: z.number(), verdeW: z.number(), verdeH: z.number(),
  fVerde: z.number(), verdeSobeDe: z.number(),

  cinzaX: z.number(), cinzaW: z.number(), cinzaH: z.number(),
  cinzaAltoY: z.number(), cinzaQuicaY: z.number(), cinzaFinalY: z.number(),
  fCinza: z.number(), fPousa: z.number(), fQuica: z.number(), fTrava: z.number(),
  fRasga: z.number(), tremor: z.number(),
  fAfunda: z.number(), afundaMais: z.number(),

  fTraco: z.number(), fAcelera: z.number(), tracoDobraX: z.number(), tracoFimY: z.number(),

  buscaX: z.number(), buscaY: z.number(), buscaW: z.number(), buscaH: z.number(),
  fBusca: z.number(), anelR: z.number(), ricoF: z.number(),
  shake: z.number(),
  corVerde: z.string(), corCinza: z.string(), corOuro: z.string(),
  corCiano: z.string(), corGrid: z.string(),
});
export type DoisPrecosDoLinkProps = z.infer<typeof doisPrecosDoLinkSchema>;

const ip = (f: number, a: number, b: number, x: number, y: number, e?: (t: number) => number) =>
  interpolate(f, [a, b], [x, y], e ? { ...clamp, easing: e } : clamp);

const noTraco = (segs: number[][], t: number) => {
  const lens = segs.slice(1).map((p, i) => Math.hypot(p[0] - segs[i][0], p[1] - segs[i][1]));
  const total = lens.reduce((a, b) => a + b, 0);
  let d = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] || i === lens.length - 1) {
      const k = lens[i] === 0 ? 0 : Math.min(1, d / lens[i]);
      return [segs[i][0] + (segs[i + 1][0] - segs[i][0]) * k,
              segs[i][1] + (segs[i + 1][1] - segs[i][1]) * k, total];
    }
    d -= lens[i];
  }
  return [segs[0][0], segs[0][1], total];
};

const RASGO: number[][] = [[0.00, 0.19, 0], [0.26, 0.47, 3], [0.55, 0.73, -2], [0.80, 1.00, 4]];

export const MotionDoisPrecosDoLink: React.FC<DoisPrecosDoLinkProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, p.impactFrame, { shake: p.shake, pulse: 0.13, flashDur: 8 });

  const fade = ip(frame, 0, p.fEntra, 0, 1, OUT) * (1 - ip(frame, p.fSai, p.fMorre, 0, 1));

  const dx = p.zonaX + p.margem;
  const dy = p.zonaY + p.margem;
  const dw = p.zonaW - p.margem * 2;
  const dh = p.zonaH - p.margem * 2;

  const barraP = ip(frame, 0, 8, 0, 1, OUT);
  const conP = ip(frame, 6, 13, 0, 1, OUT);
  const verdeOp = ip(frame, p.fVerde, p.fVerde + 6, 0, 1);
  const verdeY = ip(frame, p.fVerde, p.fVerde + 9, p.verdeY + p.verdeSobeDe, p.verdeY, SNAP);

  const verdeFlash = frame >= p.impactFrame ? ip(frame, p.impactFrame, p.impactFrame + 2, 1, 0) : 0;

  const cinzaY =
    interpolate(
      frame,
      [p.fCinza, p.fPousa, p.fQuica, p.fTrava],
      [p.cinzaAltoY, p.cinzaQuicaY, p.cinzaQuicaY - 14, p.cinzaFinalY],
      { ...clamp, easing: SUCK },
    ) + ip(frame, p.fAfunda, p.fAfunda + 6, 0, p.afundaMais, OUT);
  const cinzaOp = ip(frame, p.fCinza, p.fCinza + 4, 0, 1);
  const tremor = frame >= p.fRasga ? Math.sin(frame * 1.9) * p.tremor : 0;
  const rasgado = frame >= p.fRasga;

  const tracoT = interpolate(
    frame, [p.fTraco, p.fAcelera, p.impactFrame], [0, 0.42, 1], clamp,
  );
  const tSaiY = cinzaY + p.cinzaH / 2;
  const segs = [
    [p.cinzaX + p.cinzaW, tSaiY],
    [p.tracoDobraX, tSaiY],
    [p.tracoDobraX, p.tracoFimY],
    [p.buscaX + p.buscaW, p.tracoFimY],
  ];
  const [px, py, tTotal] = noTraco(segs, tracoT);
  const veloz = frame >= p.fAcelera && frame < p.impactFrame + 2;

  const buscaP = ip(frame, p.fBusca, p.impactFrame, 0, 1, SNAP);
  const aceso = ip(frame, p.impactFrame - 2, p.impactFrame, 0, 1);
  const rico = frame >= p.impactFrame
    ? Math.sin((frame - p.impactFrame) * 1.7) * ip(frame, p.impactFrame, p.impactFrame + p.ricoF, 3, 0)
    : 0;
  const anel = ip(frame, p.impactFrame, p.impactFrame + 16, 0, 1, OUT);
  const faisca = frame < p.impactFrame
    ? ip(frame, p.impactFrame - 3, p.impactFrame, 0, 1, OUT)
    : ip(frame, p.impactFrame, p.impactFrame + 10, 1, 0, OUT);
  const bcx = p.buscaX + p.buscaW / 2;
  const bcy = p.buscaY + p.buscaH / 2;

  const pulsoT = ip(frame, p.impactFrame, p.impactFrame + 12, 0, 1, OUT);
  const pulsoOn = frame >= p.impactFrame && frame <= p.impactFrame + 13;

  const corCaro = p.corCinza;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={p.zonaX} y={p.zonaY} w={p.zonaW} h={p.zonaH}
        fadeL={p.fadeL} fadeR={p.fadeR} fadeT={p.fadeT} fadeB={p.fadeB}
        op={p.scrimOp * fade}
      />
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="dpl-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation={2.4} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="dpl-blur" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation={4.2} />
          </filter>
          <radialGradient id="dpl-flash">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.85} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
          </radialGradient>
          <clipPath id="dpl-ilha"><rect x={dx} y={dy} width={dw} height={dh} /></clipPath>
        </defs>

        <g clipPath="url(#dpl-ilha)" opacity={fade}>
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>

            <rect
              x={p.barraX} y={p.barraY} width={p.barraW * barraP} height={p.barraH}
              rx={p.barraH / 2} fill={p.corOuro} opacity={0.92} filter="url(#dpl-glow)"
            />
            <line
              x1={p.conectorX} y1={p.conectorY0}
              x2={p.conectorX} y2={p.conectorY0 + (p.conectorY1 - p.conectorY0) * conP}
              stroke={p.corOuro} strokeWidth={2} opacity={0.8}
            />
            {pulsoOn && (
              <circle
                cx={p.barraX + p.barraW * pulsoT} cy={p.barraY + p.barraH / 2}
                r={7} fill={p.corCiano} opacity={(1 - pulsoT) * 0.95} filter="url(#dpl-glow)"
              />
            )}

            <g opacity={verdeOp} transform={`translate(0 ${verdeY - p.verdeY})`}>
              <rect
                x={p.verdeX} y={p.verdeY} width={p.verdeW} height={p.verdeH} rx={10}
                fill={p.corGrid} fillOpacity={0.92}
                stroke={p.corVerde} strokeWidth={2.6 + imp.pulse * 3}
                filter="url(#dpl-glow)"
              />
              <text
                x={p.verdeX + p.verdeW / 2} y={p.verdeY + p.verdeH / 2}
                textAnchor="middle" dominantBaseline="central"
                fontFamily={SANS} fontWeight={800} fontSize={p.fonte} fill={p.corVerde}
              >
                {p.rotuloBarato}
              </text>
              {verdeFlash > 0.01 && (
                <rect
                  x={p.verdeX} y={p.verdeY} width={p.verdeW} height={p.verdeH} rx={10}
                  fill={p.corVerde} opacity={verdeFlash * 0.4}
                  style={{ mixBlendMode: "screen" }}
                />
              )}
            </g>

            {frame >= p.fTraco && (
              <g filter="url(#dpl-glow)">
                <path
                  d={`M ${segs[0][0]} ${segs[0][1]} L ${segs[1][0]} ${segs[1][1]} L ${segs[2][0]} ${segs[2][1]} L ${segs[3][0]} ${segs[3][1]}`}
                  fill="none" stroke={aceso > 0.02 ? p.corCiano : corCaro} strokeWidth={2.4}
                  strokeLinecap="round" strokeLinejoin="round"
                  strokeDasharray={tTotal} strokeDashoffset={tTotal * (1 - tracoT)}
                  opacity={0.9}
                />
                {tracoT > 0.02 && tracoT < 1 && (
                  <circle
                    cx={px} cy={py} r={veloz ? 6 : 4} fill={corCaro}
                    opacity={0.95} filter={veloz ? "url(#dpl-blur)" : undefined}
                  />
                )}
              </g>
            )}

            {frame >= p.fCinza && (
              <g opacity={cinzaOp}>
                <rect
                  x={p.cinzaX} y={cinzaY} width={p.cinzaW} height={p.cinzaH} rx={10}
                  fill={p.corGrid} fillOpacity={0.96}
                />
                <path
                  d={`M ${p.cinzaX} ${cinzaY + p.cinzaH} L ${p.cinzaX} ${cinzaY + 10} ` +
                     `Q ${p.cinzaX} ${cinzaY} ${p.cinzaX + 10} ${cinzaY} ` +
                     `L ${p.cinzaX + p.cinzaW - 10} ${cinzaY} ` +
                     `Q ${p.cinzaX + p.cinzaW} ${cinzaY} ${p.cinzaX + p.cinzaW} ${cinzaY + 10} ` +
                     `L ${p.cinzaX + p.cinzaW} ${cinzaY + p.cinzaH}`}
                  fill="none" stroke={corCaro} strokeWidth={3.6} strokeLinecap="round"
                  filter="url(#dpl-glow)"
                />
                {!rasgado ? (
                  <line
                    x1={p.cinzaX} y1={cinzaY + p.cinzaH}
                    x2={p.cinzaX + p.cinzaW} y2={cinzaY + p.cinzaH}
                    stroke={corCaro} strokeWidth={3.6} strokeLinecap="round"
                  />
                ) : (
                  RASGO.map(([a, b, dyy], i) => (
                    <line
                      key={i}
                      x1={p.cinzaX + p.cinzaW * a} y1={cinzaY + p.cinzaH + dyy + tremor}
                      x2={p.cinzaX + p.cinzaW * b} y2={cinzaY + p.cinzaH + dyy * 0.4 - tremor}
                      stroke={corCaro} strokeWidth={3.6} strokeLinecap="round" opacity={0.95}
                    />
                  ))
                )}
                <text
                  x={p.cinzaX + p.cinzaW / 2} y={cinzaY + p.cinzaH / 2}
                  textAnchor="middle" dominantBaseline="central"
                  fontFamily={SANS} fontWeight={800} fontSize={p.fonte} fill={corCaro}
                >
                  {p.rotuloCaro}
                </text>
              </g>
            )}

            {frame >= p.fBusca && (
              <g
                opacity={buscaP}
                transform={`translate(${bcx + rico} ${bcy}) scale(${0.86 + 0.14 * buscaP + imp.pulse * 0.5}) translate(${-bcx} ${-bcy})`}
                filter="url(#dpl-glow)"
              >
                <rect
                  x={p.buscaX} y={p.buscaY} width={p.buscaW} height={p.buscaH}
                  rx={p.buscaH / 2} fill={p.corGrid} fillOpacity={0.9}
                  stroke={aceso > 0.02 ? p.corCiano : corCaro} strokeWidth={2.8}
                />
                <circle
                  cx={p.buscaX + 34} cy={bcy} r={13} fill="none"
                  stroke={aceso > 0.02 ? p.corCiano : corCaro} strokeWidth={2.8}
                />
                <line
                  x1={p.buscaX + 43} y1={bcy + 9} x2={p.buscaX + 53} y2={bcy + 19}
                  stroke={aceso > 0.02 ? p.corCiano : corCaro} strokeWidth={2.8}
                  strokeLinecap="round"
                />
                {faisca > 0.01 && (
                  <circle
                    cx={p.buscaX + p.buscaW} cy={bcy} r={5 + faisca * 7}
                    fill={p.corCiano} opacity={faisca} filter="url(#dpl-glow)"
                  />
                )}
                {anel > 0.01 && anel < 1 && (
                  <circle
                    cx={p.buscaX + p.buscaW} cy={bcy} r={p.anelR * anel}
                    fill="none" stroke={p.corCiano} strokeWidth={2.4} opacity={(1 - anel) * 0.9}
                  />
                )}
              </g>
            )}

            {imp.flash > 0.01 && (
              <circle
                cx={bcx} cy={bcy} r={190} fill="url(#dpl-flash)"
                opacity={imp.flash * 0.8} style={{ mixBlendMode: "screen" }}
              />
            )}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const doisPrecosDoLinkDefaults: DoisPrecosDoLinkProps = {
  durF: 138,
  impactFrame: 118,
  transparent: true,
  zonaX: 0, zonaY: 0, zonaW: 540, zonaH: 290, margem: 26,
  scrimOp: 0.9,
  fadeL: 24, fadeR: 24, fadeT: 24, fadeB: 24,
  fEntra: 6, fSai: 130, fMorre: 137,
  rotuloBarato: "", rotuloCaro: "", fonte: 40,
  barraX: 44, barraY: 50, barraW: 152, barraH: 9,
  conectorX: 56, conectorY0: 59, conectorY1: 84,
  verdeX: 44, verdeY: 84, verdeW: 224, verdeH: 60,
  fVerde: 3, verdeSobeDe: 26,
  cinzaX: 292, cinzaW: 194, cinzaH: 60,
  cinzaAltoY: 8, cinzaQuicaY: 106, cinzaFinalY: 98,
  fCinza: 12, fPousa: 20, fQuica: 23, fTrava: 29,
  fRasga: 26, tremor: 1,
  fAfunda: 92, afundaMais: 4,
  fTraco: 47, fAcelera: 92, tracoDobraX: 506, tracoFimY: 232,
  buscaX: 226, buscaY: 205, buscaW: 260, buscaH: 54,
  fBusca: 112, anelR: 22, ricoF: 12,
  shake: 2.4,
  corVerde: KIN.green, corCinza: KIN.ink, corOuro: KIN.gold,
  corCiano: KIN.cyan, corGrid: KIN.grid,
};

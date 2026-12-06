import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, Flash, GlowDefs, KIN, OUT, PISO, Ricochet, Scrim, SNAP, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const ordemPreferenciaSchema = z.object({

  pecaFrames: z.array(z.number()),

  rotulos: z.array(z.string()),
  durF: z.number(),
  impactFrame: z.number(),
  corVencedor: z.string(),
  corSinal: z.string(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
});
type Props = z.infer<typeof ordemPreferenciaSchema>;

const VW = 520;
const VH = 400;
const ENT = { x: 34, y: 200 };
const J = { x: 108, y: 200 };
const A = { x: 410, y: 96 };
const B = { x: 410, y: 304 };
const R = 72;
const CA: [number, number] = [185, 30];
const CB: [number, number] = [185, 370];
const ENC = { x: 258, y: 200, w: 156, h: 84 };
const ACO = "#8090A2";
const ESCURO = "rgba(7,9,14,0.9)";

const curva = (c: [number, number], p: { x: number; y: number }) =>
  `M ${J.x} ${J.y} Q ${c[0]} ${c[1]} ${p.x} ${p.y}`;

const emCurva = (c: [number, number], p: { x: number; y: number }, t: number): [number, number] => [
  (1 - t) * (1 - t) * J.x + 2 * (1 - t) * t * c[0] + t * t * p.x,
  (1 - t) * (1 - t) * J.y + 2 * (1 - t) * t * c[1] + t * t * p.y,
];

const T: React.FC<{ d: string; cor: string; w?: number; op?: number; tracejado?: string; extra?: object }> = ({
  d, cor, w = 4, op = 1, tracejado, extra,
}) => (
  <>
    <path d={d} fill="none" stroke={ESCURO} strokeWidth={w + 4.5} strokeLinecap="round"
      strokeLinejoin="round" opacity={op * 0.7} strokeDasharray={tracejado} {...extra} />
    <path d={d} fill="none" stroke={cor} strokeWidth={w} strokeLinecap="round"
      strokeLinejoin="round" opacity={op} strokeDasharray={tracejado} {...extra} />
  </>
);

export const MotionOrdemPreferencia: React.FC<Props> = ({
  pecaFrames, rotulos, durF, impactFrame, corVencedor, corSinal,
  transparent, anchor, padTop, padLeft, scrim, escala,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: transparent ? 1.6 : 3, pulse: 0,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(8, durF - SAIDA);
  const op = interpolate(frame, [0, 6, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const pf = (i: number, fb: number) => (pecaFrames.length > i ? pecaFrames[i] : fb);
  const rot = (i: number) => (rotulos.length > i ? rotulos[i] : "");
  const CRAVA_A = pf(0, 12);
  const CRAVA_B = pf(1, 67);
  const DISPARA = pf(2, 106);
  const DEVOLVE = pf(3, impactFrame);
  const ENCAIXE = pf(4, 230);

  const cravou = (f: number) => spring({ frame: frame - f, fps, config: { damping: 11, mass: 0.5, stiffness: 260 } });
  const cA = cravou(CRAVA_A);
  const cB = cravou(CRAVA_B);
  const respA = 1 + (frame >= CRAVA_A ? 0.045 : 0.02) * Math.sin(frame * 0.13);
  const respB = 1 + 0.02 * Math.sin(frame * 0.11 + 1.7);
  const escalaA = (frame >= CRAVA_A ? interpolate(cA, [0, 0.55, 1], [1, 1.28, 1.16], clamp) : 1) * respA;
  const escalaB = (frame >= CRAVA_B ? interpolate(cB, [0, 1], [1, 0.84], clamp) : 1) * respB;
  const vivoA = frame >= CRAVA_A ? interpolate(cA, [0, 0.4], [0.45, 1], clamp) : 0.45;
  const vivoB = frame >= CRAVA_B ? interpolate(cB, [0, 0.6], [0.45, 0.34], clamp) : 0.45;
  const corA = frame >= CRAVA_A ? corVencedor : ACO;

  const PULSO = 30;
  const idas: number[] = [];
  for (let f = DISPARA; f < durF; f += PULSO) idas.push(f);
  const trilha = idas.reduce((acc, f) => {
    const t = interpolate(frame - f, [0, 15], [0, 1], { ...clamp, easing: OUT });
    return frame >= f && t < 1.001 ? Math.max(acc, t) : acc;
  }, 0);
  const acesaA = idas.some((f) => frame >= f && frame < f + 26) ? trilha : 0;
  const sinalNaCurva = idas.find((f) => frame >= f && frame - f <= 15);
  const tSinal = sinalNaCurva === undefined ? -1 : interpolate(frame - sinalNaCurva, [0, 15], [0, 1], { ...clamp, easing: OUT });

  const tVolta = interpolate(frame - DEVOLVE, [0, 16], [0, 1], { ...clamp, easing: OUT });
  const voltando = frame >= DEVOLVE && tVolta < 1;

  const encOn = interpolate(frame - ENCAIXE, [0, 9], [0, 1], clamp);
  const pisca = frame >= ENCAIXE ? 0.55 + 0.45 * Math.abs(Math.sin((frame - ENCAIXE) * 0.34)) : 0;

  const espera = 1 + 0.16 * Math.abs(Math.sin(frame * 0.16));

  const S = escala * (atTop ? 1 : 1.7);
  const corpoNum = (txt: string) => Math.max(PISO, fit(Math.max(1, txt.length), R * 1.7, 30, 62, 0.62));
  const corpoEnc = (txt: string) => Math.max(PISO, fit(Math.max(1, txt.length), ENC.w - 22, 24, 34, 0.62));

  const numero = (txt: string, desde: number, cor: string, corpo: number) => {
    if (!txt || frame < desde) return null;
    const e = spring({ frame: frame - desde, fps, config: { damping: 11, mass: 0.5, stiffness: 260 } });
    const dy = interpolate(e, [0, 1], [-46, 0], clamp);
    const k = interpolate(e, [0, 0.5, 1], [1.5, 0.9, 1], clamp);
    return (
      <g transform={`translate(0 ${dy}) scale(${k})`} opacity={interpolate(frame - desde, [0, 4], [0, 1], clamp)}>
        <text x={0} y={corpo * 0.35} textAnchor="middle" fontFamily={SANS} fontWeight={800}
          fontSize={corpo} fill={cor} stroke="#000" strokeWidth={7} paintOrder="stroke">
          {txt}
        </text>
      </g>
    );
  };

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        overflow: "hidden",
        justifyContent: atTop ? "flex-start" : "center",
        alignItems: atTop ? "flex-start" : "center",
        paddingTop: atTop ? padTop : 0,
        paddingLeft: atTop ? padLeft : 0,
      }}
    >
      {scrim > 0 ? (
        <Scrim
          cx={atTop ? ((padLeft + (VW * S) / 2) / 1920) * 100 : 50}
          cy={atTop ? ((padTop + (VH * S) / 2) / 1080) * 100 : 50}
          rx={((VW * S) / 1920) * 100 * 0.84}
          ry={((VH * S) / 1080) * 100 * 0.9}
          intensity={scrim * op}
        />
      ) : null}

      <div
        style={{
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${S})`,
          transformOrigin: atTop ? "top left" : "center",
          opacity: op,
        }}
      >
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ display: "block", overflow: "visible" }}>
          <defs>
            <GlowDefs id="opGlow" std={4} />
            <GlowDefs id="opGlowForte" std={8} />
          </defs>

          <T d={`M -20 ${ENT.y} H ${J.x}`} cor={ACO} />

          <T d={curva(CB, B)} cor={ACO} op={0.6} />
          <T d={curva(CA, A)} cor={ACO} op={0.85} />
          {acesaA > 0.01 ? (
            <path d={curva(CA, A)} fill="none" stroke={corVencedor} strokeWidth={6}
              strokeLinecap="round" filter="url(#opGlow)"
              pathLength={1} strokeDasharray={1} strokeDashoffset={1 - acesaA} />
          ) : null}

          {encOn > 0.01 ? (
            <g opacity={encOn}>
              <rect x={ENC.x - ENC.w / 2} y={ENC.y - ENC.h / 2} width={ENC.w} height={ENC.h} rx={16}
                fill="rgba(9,11,16,0.55)" stroke={ESCURO} strokeWidth={6.5} />
              <rect x={ENC.x - ENC.w / 2} y={ENC.y - ENC.h / 2} width={ENC.w} height={ENC.h} rx={16}
                fill="none" stroke={ACO} strokeWidth={4} strokeDasharray="13 11" opacity={pisca} />
              {rot(4) ? (
                <text x={ENC.x} y={ENC.y + corpoEnc(rot(4)) * 0.35} textAnchor="middle" fontFamily={SANS}
                  fontWeight={800} fontSize={corpoEnc(rot(4))} fill={ACO} opacity={pisca}
                  stroke="#000" strokeWidth={6} paintOrder="stroke" letterSpacing={1}>
                  {rot(4)}
                </text>
              ) : null}
            </g>
          ) : null}

          {tSinal < 0 && !voltando ? (
            <g filter="url(#opGlow)">
              <circle cx={ENT.x} cy={ENT.y} r={13 * espera} fill={corSinal} />
              <circle cx={ENT.x} cy={ENT.y} r={24 * espera} fill="none" stroke={corSinal} strokeWidth={2.4} opacity={0.4} />
            </g>
          ) : null}

          {tSinal >= 0 ? (() => {
            const [x, y] = emCurva(CA, A, tSinal);
            return (
              <g filter="url(#opGlow)">
                <circle cx={x} cy={y} r={13} fill={corVencedor} />
                <circle cx={x} cy={y} r={26} fill="none" stroke={corVencedor} strokeWidth={2} opacity={0.35} />
              </g>
            );
          })() : null}

          {voltando ? (() => {
            const [x, y] = emCurva(CA, A, 1 - tVolta);
            return (
              <g filter="url(#opGlow)">
                <circle cx={x} cy={y} r={11} fill={corSinal} />
              </g>
            );
          })() : null}

          {[
            { p: A, e: escalaA, v: vivoA, c: corA, txt: rot(0), desde: CRAVA_A, ganha: true },
            { p: B, e: escalaB, v: vivoB, c: ACO, txt: rot(1), desde: CRAVA_B, ganha: false },
          ].map((nd, i) => {
            const corpo = corpoNum(nd.txt || "0");
            const pico = nd.ganha
              ? interpolate(
                  spring({ frame: frame - DEVOLVE, fps, config: { damping: 9, mass: 0.5, stiffness: 220 } }),
                  [0, 0.5, 1], [1, 1.16, 1], clamp)
              : 1;
            return (
              <g key={i} transform={`translate(${nd.p.x} ${nd.p.y}) scale(${nd.e * pico})`}>
                <circle r={R} fill="rgba(9,11,16,0.5)" stroke={ESCURO} strokeWidth={6.5} />
                <circle r={R} fill="none" stroke={nd.c} strokeWidth={nd.ganha ? 6 : 4} opacity={nd.v}
                  filter={nd.ganha && frame >= CRAVA_A ? "url(#opGlowForte)" : undefined} />
                {nd.ganha && frame >= CRAVA_A ? (
                  <circle r={R + 17} fill="none" stroke={nd.c} strokeWidth={2.4} opacity={0.42}
                    strokeDasharray="15 13" transform={`rotate(${frame * 1.3})`} />
                ) : null}
                {numero(nd.txt, nd.desde, nd.ganha ? nd.c : "#C3CDDA", corpo)}
              </g>
            );
          })}
        </svg>
      </div>

      <div style={{ position: "absolute", left: (atTop ? padLeft : 0) + A.x * S, top: (atTop ? padTop : 0) + A.y * S }}>
        <Ricochet frame={frame} fps={fps} impactFrame={DEVOLVE} colors={[corVencedor, corSinal]}
          spread={atTop ? 90 : 150} count={9} />
      </div>
      <Flash opacity={flash * 0.5} color={corVencedor} />
    </AbsoluteFill>
  );
};

export const ordemPreferenciaDefaults: Props = {
  pecaFrames: [12, 67, 106, 152, 230],
  rotulos: ["999", "1", "", "", "ROTEADOR"],
  durF: 261,
  impactFrame: 152,
  corVencedor: KIN.gold,
  corSinal: KIN.cyan,
  transparent: false,
  anchor: "center",
  padTop: 80,
  padLeft: 1250,
  scrim: 0,
  escala: 1,
};

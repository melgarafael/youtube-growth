import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, PISO, Scrim, SNAP, useImpact } from "./fx";
import { Glifo } from "./glifosV2";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const barreiraRecusaSchema = z.object({
  pecaFrames: z.array(z.number()),
  pecaRotulos: z.array(z.string()),
  pecaGlifos: z.array(z.string()),
  pecaDeDentro: z.array(z.number()),
  vereditos: z.array(z.string()),
  viagemF: z.number(),
  barreiraGlifo: z.enum(["anel", "comporta", "peneira", "perimetro", "circulo", "lacre", "portao", "freio"]),
  barreiraFrame: z.number(),
  barreiraRotulo: z.string(),
  travaFrames: z.array(z.number()),
  orbitaGlifos: z.array(z.string()),
  nucleoGlifo: z.string(),
  nucleoFrame: z.number(),
  alvoGlifo: z.string(),
  alvoFrame: z.number(),
  destravaFrame: z.number(),
  condicaoGlifo: z.string(),
  recusas: z.number(),
  ritmoFrames: z.array(z.number()),
  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean(),
  anchor: z.enum(["center", "top"]),
  padTop: z.number(),
  padLeft: z.number(),
  scrim: z.number(),
  escala: z.number(),
  corPrimaria: z.string(),
  corSinal: z.string(),
  corAlerta: z.string(),
});
type Props = z.infer<typeof barreiraRecusaSchema>;

const VW = 1200;
const VH = 620;
const CX = 600;
const CY = 310;
const R = 196;
const CINZA = "#46525F";
const PORTAO_X = 610;
const NUC_X = 150;
const ALVO_X = 1058;
const rad = (g: number) => (g * Math.PI) / 180;
const nasce = (frame: number, f: number, dur = 8) => interpolate(frame - f, [0, dur], [0, 1], clamp);

export const MotionBarreiraRecusa: React.FC<Props> = ({
  pecaFrames, pecaRotulos, pecaGlifos, pecaDeDentro, vereditos, viagemF,
  barreiraGlifo, barreiraFrame, barreiraRotulo, travaFrames, orbitaGlifos,
  nucleoGlifo, nucleoFrame, alvoGlifo, alvoFrame,
  destravaFrame, condicaoGlifo, recusas, ritmoFrames,
  impactFrame, durF, transparent, anchor, padTop, padLeft, scrim, escala,
  corPrimaria, corSinal, corAlerta,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: transparent ? 1.4 : 2.6, pulse: 0,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(8, durF - SAIDA);
  const op = interpolate(frame, [0, 6, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const S = escala * (atTop ? 0.78 : 1);
  const CORPO = Math.max(30, Math.ceil(PISO / Math.max(0.35, S)));

  const fechado = ["anel", "circulo", "perimetro"].includes(barreiraGlifo);
  const ehFreio = barreiraGlifo === "freio";
  const ehLacre = barreiraGlifo === "lacre";
  const LEG = Math.round(viagemF * 0.62);

  const cedeu = destravaFrame >= 0 && frame >= destravaFrame + 14;
  const abrindo = destravaFrame >= 0 ? nasce(frame, destravaFrame + 6, 12) : 0;

  const recusaAgora = pecaFrames.reduce((acc, f, k) => {
    const v = vereditos[k] ?? "";
    if (v === "" || v === "passa") return acc;
    const d = frame - (f + viagemF);
    return d >= 0 && d < 10 ? Math.max(acc, 1 - d / 10) : acc;
  }, 0);
  const barTrem = recusaAgora * 9 * Math.sin(frame * 2.2);

  const tentativa = (k: number) => {
    const f = pecaFrames[k] ?? 0;
    const v = vereditos[k] ?? "";
    const dentro = (pecaDeDentro[k] ?? 0) === 1;
    const n = pecaFrames.length;
    const fora = pecaFrames.filter((_, j) => (pecaDeDentro[j] ?? 0) === 0).length;
    const idxFora = pecaFrames.filter((_, j) => j < k && (pecaDeDentro[j] ?? 0) === 0).length;
    const idxDentro = pecaFrames.filter((_, j) => j < k && (pecaDeDentro[j] ?? 0) === 1).length;

    let ini: number[];
    let lim: number[];
    let alvo: number[];
    if (fechado) {

      const a = dentro
        ? rad(0 + (idxDentro - (n - 1) / 2) * 30)
        : v === "passa"
          ? rad(-90 + (idxFora - (Math.max(1, fora) - 1) / 2) * 26)
          : rad(180 + (idxFora - (Math.max(1, fora) - 1) / 2) * 22);
      const rIni = dentro ? 8 : R * 2.4;

      const rLim = dentro ? R : R + 72;
      const rAlvo = dentro ? R * 1.9 : 96;
      ini = [CX + Math.cos(a) * rIni, CY + Math.sin(a) * rIni];
      lim = [CX + Math.cos(a) * rLim, CY + Math.sin(a) * rLim];
      alvo = [CX + Math.cos(a) * rAlvo, CY + Math.sin(a) * rAlvo];
    } else if (v === "desfaz") {

      ini = [ALVO_X, -120];
      lim = [ALVO_X, CY - 74];
      alvo = [ALVO_X, CY - 74];
    } else {
      const faixas = pecaFrames.filter((_, j) => (vereditos[j] ?? "") !== "" && (vereditos[j] ?? "") !== "desfaz").length;
      const iFaixa = pecaFrames.filter((_, j) => j < k && (vereditos[j] ?? "") !== "" && (vereditos[j] ?? "") !== "desfaz").length;
      const y = CY + (iFaixa - (Math.max(1, faixas) - 1) / 2) * 82;
      ini = [dentro ? NUC_X + 92 : -70, y];
      lim = [ehLacre ? ALVO_X - 34 : PORTAO_X - 62, y];
      alvo = [ehLacre ? VW + 30 : ALVO_X - 92, CY];
    }

    const fVer = f + viagemF;
    const tIda = interpolate(frame - f, [0, viagemF], [0, 1], { ...clamp, easing: OUT });
    const P = (t: number) => [ini[0] + (lim[0] - ini[0]) * t, ini[1] + (lim[1] - ini[1]) * t];
    if (frame < fVer) {
      return { p: P(tIda), v, f, fVer, ini, lim, alvo, op: 1, escala: 1, dentro, fase: "vai" as const };
    }
    const d = frame - fVer;
    if (v === "passa") {
      const t2 = interpolate(d, [0, LEG], [0, 1], { ...clamp, easing: OUT });
      return {
        p: [lim[0] + (alvo[0] - lim[0]) * t2, lim[1] + (alvo[1] - lim[1]) * t2],
        v, f, fVer, ini, lim, alvo, op: 1, escala: 1, dentro, fase: "passou" as const,
      };
    }
    if (v === "trava") {

      const ciclo = Math.max(1, recusas) * 26;
      const q = Math.min(1, d / ciclo);
      const push = Math.sin(q * Math.PI * Math.max(1, recusas)) * 26;
      const volta = interpolate(d, [ciclo, ciclo + 16], [0, 1], clamp);
      const px = lim[0] + push - (lim[0] - ini[0]) * volta;
      return { p: [px, lim[1]], v, f, fVer, ini, lim, alvo,
        op: interpolate(d, [ciclo, ciclo + 18], [1, 0], clamp), escala: 1, dentro, fase: "trava" as const };
    }
    if (v === "cortado") {
      return { p: lim, v, f, fVer, ini, lim, alvo, op: interpolate(d, [4, 22], [1, 0], clamp), escala: 1, dentro, fase: "cortado" as const };
    }
    if (v === "desfaz") {
      return { p: lim, v, f, fVer, ini, lim, alvo, op: interpolate(d, [8, 34], [1, 0], clamp), escala: 1 + d * 0.009, dentro, fase: "desfaz" as const };
    }

    const b = interpolate(spring({ frame: d, fps, config: { damping: 13, mass: 0.6, stiffness: 150 } }), [0, 1], [0, 1], clamp);
    const cai = fechado ? 0 : b * 150;
    const bx = lim[0] + (ini[0] - lim[0]) * b * 0.42;
    const by = lim[1] + (ini[1] - lim[1]) * b * 0.42 + cai;
    return {
      p: [bx, by], v, f, fVer, ini, lim, alvo,
      op: fechado ? 1 : interpolate(d, [10, 34], [1, 0], clamp),
      escala: 1, dentro, fase: "ricochete" as const,
    };
  };

  const alvoAceso = pecaFrames.some((f, k) => (vereditos[k] ?? "") === "passa" && frame >= f + viagemF + LEG);

  const rajada = ritmoFrames[0] ?? -1;
  const freia = ritmoFrames[1] ?? -1;
  const pulsosFreio = () => {
    if (!ehFreio || rajada < 0 || frame < rajada) return [];
    const out: { x: number; cor: string; blur: number; op: number }[] = [];

    for (let i = 0; i < 26; i++) {
      const nasceF = i < 9 ? rajada + i * 4 : freia + 10 + (i - 9) * 16;
      if (nasceF > durF || frame < nasceF) continue;
      const vel = i < 9 ? 26 : 46;
      const t = (frame - nasceF) / vel;
      if (t > 1) continue;
      const x = NUC_X + 78 + (ALVO_X - NUC_X - 150) * t;
      out.push({
        x,
        cor: i < 9 ? corAlerta : corSinal,
        blur: i < 9 ? 26 : 8,
        op: i < 9 ? 0.95 : 1,
      });
    }
    return out;
  };

  const BOXW = VW;
  const BOXH = VH;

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
          cx={atTop ? ((padLeft + (BOXW * S) / 2) / 1920) * 100 : 50}
          cy={atTop ? ((padTop + (BOXH * S) / 2) / 1080) * 100 : 50}
          rx={((BOXW * S) / 1920) * 100 * 0.74}
          ry={((BOXH * S) / 1080) * 100 * 0.8}
          intensity={scrim * op}
        />
      ) : null}

      <div
        style={{
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${S})`,
          transformOrigin: atTop ? "top left" : "center",
          opacity: op,
          fontFamily: SANS,
        }}
      >
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ display: "block", overflow: "visible" }}>
          <defs>
            <GlowDefs id="brGlow" std={4} />
            <GlowDefs id="brForte" std={8} />
          </defs>

          {!fechado ? (
            <path d={`M ${NUC_X} ${CY} H ${ALVO_X}`} fill="none"
              stroke={ehFreio ? corPrimaria : CINZA} strokeWidth={ehFreio ? 13 : 5}
              strokeLinecap="round" opacity={ehFreio ? 0.9 : 0.6} />
          ) : null}
          {ehFreio ? (
            <path d={`M ${NUC_X} ${CY} H ${ALVO_X}`} fill="none" stroke={KIN.bg} strokeWidth={8}
              opacity={0.55} pathLength={1} strokeDasharray="0.0055 0.0105"
              strokeDashoffset={-frame * (frame < freia ? 0.006 : 0.0016)} />
          ) : null}

          {fechado && orbitaGlifos.map((g, i) => {
            if (!g) return null;
            const a = rad(frame * 0.42 + (i / Math.max(1, orbitaGlifos.length)) * 360);
            return (
              <Glifo key={`o${i}`} nome={g} cor={corPrimaria} tam={62}
                x={CX + Math.cos(a) * 116} y={CY + Math.sin(a) * 116}
                opacidade={0.8} filtro="url(#brGlow)" />
            );
          })}

          {nucleoGlifo ? (() => {
            const g = nasce(frame, nucleoFrame, 10);
            const respiro = 1 + 0.05 * Math.sin(frame * 0.11);

            const dorme = !fechado && !!alvoGlifo ? 1 : 1;
            const x = fechado ? CX : NUC_X;
            return (
              <g opacity={g * dorme} transform={`translate(${x} ${CY}) scale(${respiro})`}>
                <Glifo nome={nucleoGlifo} cor={corPrimaria} tam={fechado ? 150 : 140} x={0} y={0}
                  filtro="url(#brGlow)" />
              </g>
            );
          })() : null}

          {pecaFrames.map((_, k) => {
            const t = tentativa(k);
            if (t.v !== "cortado" || frame < t.f) return null;
            const cortou = frame >= t.fVer;
            const meio = [(t.ini[0] + t.p[0]) / 2, (t.ini[1] + t.p[1]) / 2];
            const g = interpolate(frame - t.f, [0, viagemF], [0, 1], { ...clamp, easing: OUT });
            return (
              <g key={`d${k}`}>
                <path d={`M ${t.ini[0]} ${t.ini[1]} L ${t.p[0]} ${t.p[1]}`} fill="none"
                  stroke={cortou ? corAlerta : corPrimaria} strokeWidth={11} strokeLinecap="round"
                  opacity={cortou ? 0.5 : 0.95} pathLength={1} strokeDasharray={`${g} 1`} />
                {cortou ? (
                  <g opacity={interpolate(frame - t.fVer, [0, 3, 14], [0, 1, 0], clamp)}>
                    <circle cx={meio[0]} cy={meio[1]} r={26} fill="none" stroke={corAlerta} strokeWidth={7}
                      filter="url(#brForte)" />
                  </g>
                ) : null}
              </g>
            );
          })}

          {pecaFrames.map((_, k) => {
            const t = tentativa(k);
            if (frame < t.f) return null;
            const entra = interpolate(
              spring({ frame: frame - t.f, fps, config: { damping: 12, mass: 0.5, stiffness: 200 } }),
              [0, 0.5, 1], [0, 1.2, 1], clamp);

            const cresceu = !t.dentro && fechado && t.v === "ricocheteia"
              ? interpolate(frame - t.f, [0, viagemF], [1, 1.85], clamp) : 1;
            const cor = t.v === "passa" ? (frame >= t.fVer ? corSinal : corPrimaria)
              : t.v === "" ? corPrimaria : corAlerta;
            const torto = t.v === "ricocheteia" || t.v === "desfaz" ? -13 : 0;
            const pulsa = t.fase === "ricochete" && fechado
              ? 1 + 0.09 * Math.sin(frame * 0.34) : 1;
            const nome = pecaGlifos[k] ?? "";

            const cacos = t.fase === "desfaz"
              ? interpolate(frame - t.fVer, [0, 22], [0, 1], { ...clamp, easing: OUT }) : 0;
            return (
              <g key={`t${k}`} opacity={Math.min(1, entra * 1.6) * t.op}>
                <g transform={`translate(${t.p[0]} ${t.p[1]}) rotate(${torto}) scale(${entra * cresceu * t.escala * pulsa})`}>
                  {cacos > 0.01 ? null : nome ? (
                    <Glifo nome={nome} cor={cor} tam={96} x={0} y={0} filtro="url(#brGlow)" />
                  ) : (
                    <rect x={-42} y={-30} width={84} height={60} rx={8} fill="none" stroke={cor}
                      strokeWidth={6} filter="url(#brGlow)" />
                  )}
                  {barreiraGlifo === "portao" && t.v === "passa" ? (
                    <path d="M 46 -108 L -34 -152 V -64 Z" fill="none" stroke={cor} strokeWidth={9}
                      strokeLinejoin="round" filter="url(#brForte)" />
                  ) : null}
                  {barreiraGlifo === "portao" && t.v === "ricocheteia" ? (
                    <rect x={-40} y={-152} width={80} height={80} rx={6} fill="none" stroke={cor}
                      strokeWidth={9} filter="url(#brForte)" />
                  ) : null}
                </g>
                {pecaRotulos[k] ? (
                  <text x={t.p[0]} y={t.p[1] - (48 * cresceu + 44)} textAnchor="middle"
                    fontFamily={SANS} fontWeight={800} fontSize={CORPO} fill={cor}
                    stroke="#000" strokeWidth={6} paintOrder="stroke"
                    opacity={nasce(frame, t.f + 10, 8)}>
                    {pecaRotulos[k]}
                  </text>
                ) : null}
                {(t.fase === "ricochete" || t.fase === "desfaz") ? (
                  <g>
                    {Array.from({ length: 9 }, (_, i) => {
                      const a = rad((i / 9) * 360 + 20);
                      const q = interpolate(
                        spring({ frame: frame - t.fVer - (i % 3), fps, config: { damping: 15, mass: 0.4, stiffness: 120 } }),
                        [0, 1], [0, 1], clamp);
                      const dd = q * (t.fase === "desfaz" ? 130 : 96);
                      const o2 = interpolate(q, [0, 0.18, 1], [0, 1, 0], clamp);
                      return o2 <= 0.02 ? null : (
                        <circle key={i} cx={t.lim[0] + Math.cos(a) * dd} cy={t.lim[1] + Math.sin(a) * dd}
                          r={7 - q * 4} fill={corAlerta} opacity={o2} />
                      );
                    })}
                  </g>
                ) : null}
              </g>
            );
          })}

          <g transform={`translate(${barTrem} 0)`}>
            {fechado ? (() => {
              const g = nasce(frame, barreiraFrame, 12);
              const respiro = 1 + 0.015 * Math.sin(frame * 0.09);
              const cor = recusaAgora > 0.05 ? corAlerta : corPrimaria;
              return (
                <g opacity={1}>
                  {barreiraGlifo === "perimetro" ? (
                    <rect x={CX - 250} y={CY - 190} width={500} height={380} rx={16} fill="none"
                      stroke={g > 0.02 ? cor : CINZA} strokeWidth={g > 0.02 ? 7 : 5} strokeDasharray="16 12"
                      opacity={0.35 + 0.6 * g}
                      transform={`scale(${respiro})`} style={{ transformOrigin: `${CX}px ${CY}px` }} />
                  ) : (
                    <>
                      <circle cx={CX} cy={CY} r={R * respiro} fill="none" stroke={CINZA} strokeWidth={6}
                        opacity={0.75} />
                      <circle cx={CX} cy={CY} r={R * respiro} fill="none" stroke={cor} strokeWidth={9}
                        pathLength={1} strokeDasharray={`${g} 1`} filter="url(#brGlow)" />
                      {barreiraGlifo === "anel" ? (
                        <circle cx={CX} cy={CY} r={R + 26} fill="none" stroke={cor} strokeWidth={3}
                          strokeDasharray="15 13" opacity={0.55 * g} transform={`rotate(${frame * 1.1} ${CX} ${CY})`} />
                      ) : null}
                    </>
                  )}
                  {travaFrames.map((tf, i) => {
                    const a = rad(-50 + i * 110);
                    const q = interpolate(
                      spring({ frame: frame - tf, fps, config: { damping: 11, mass: 0.5, stiffness: 210 } }),
                      [0, 0.5, 1], [0, 1.35, 1], clamp);
                    if (q <= 0.02) return null;
                    const rr = barreiraGlifo === "perimetro" ? 210 : R;
                    return (
                      <g key={`tv${i}`} opacity={Math.min(1, q * 1.5)}>
                        <Glifo nome="cadeado" cor={corPrimaria} tam={72}
                          x={CX + Math.cos(a) * rr} y={CY + Math.sin(a) * rr} filtro="url(#brGlow)" />
                      </g>
                    );
                  })}
                  {travaFrames.map((tf, i) => {
                    const q = interpolate(frame - tf, [0, 20], [0, 1], clamp);
                    if (q <= 0.01 || q >= 1) return null;
                    const a = rad(-50 + i * 110 + q * 360);
                    return <circle key={`tp${i}`} cx={CX + Math.cos(a) * R} cy={CY + Math.sin(a) * R}
                      r={11} fill={corSinal} opacity={1 - q} filter="url(#brGlow)" />;
                  })}
                </g>
              );
            })() : ehFreio ? (() => {
              const g = nasce(frame, barreiraFrame, 10);
              const morde = freia >= 0
                ? interpolate(spring({ frame: frame - freia, fps, config: { damping: 10, mass: 0.5, stiffness: 220 } }),
                    [0, 0.5, 1], [0, 1.3, 1], clamp)
                : 0;
              return (
                <g opacity={g}>
                  <g transform={`translate(0 ${interpolate(frame - barreiraFrame, [0, 12], [-150, 0], { ...clamp, easing: SNAP })})`}>
                    <Glifo nome="freio" cor={morde > 0.4 ? corSinal : corPrimaria} tam={150}
                      x={CX} y={CY - 12} filtro="url(#brForte)" />
                  </g>
                </g>
              );
            })() : (() => {

              const g = nasce(frame, barreiraFrame, 12);
              const cor = recusaAgora > 0.05 ? corAlerta : cedeu ? corSinal : corPrimaria;
              const x = ehLacre ? ALVO_X + 66 : PORTAO_X;
              const desce = interpolate(frame - barreiraFrame, [0, 14], [-260, 0], { ...clamp, easing: SNAP });
              return (
                <g opacity={g} transform={`translate(0 ${desce})`}>
                  {!ehLacre ? (
                    <>
                      <rect x={x - 13} y={54} width={26} height={CY - 54 - 76} rx={7} fill="none"
                        stroke={cor} strokeWidth={9} />
                      <rect x={x - 13} y={CY + 76} width={26} height={VH - 54 - CY - 76} rx={7} fill="none"
                        stroke={cor} strokeWidth={9} />
                    </>
                  ) : null}
                  {barreiraGlifo !== "portao" ? (
                    <g transform={`rotate(${abrindo * 42} ${x} ${CY}) translate(0 ${abrindo * 96})`}
                      opacity={1 - abrindo * 0.72}>
                      <Glifo nome={barreiraGlifo} cor={abrindo > 0.2 ? corSinal : cor}
                        tam={ehLacre ? 130 : 176} x={x} y={CY} filtro="url(#brForte)" />
                    </g>
                  ) : (() => {

                    const q = travaFrames.length ? nasce(frame, travaFrames[0], 10) : 1;
                    const pop = travaFrames.length
                      ? interpolate(spring({ frame: frame - travaFrames[0], fps, config: { damping: 11, mass: 0.5, stiffness: 210 } }),
                          [0, 0.5, 1], [0, 1.4, 1], clamp)
                      : 1;
                    return (
                      <g opacity={q}>
                        <path d={`M ${x + 60} ${CY} L ${x - 42} ${CY - 66} V ${CY + 66} Z`} fill="none"
                          stroke={cor} strokeWidth={10} strokeLinejoin="round"
                          transform={`scale(${pop})`} style={{ transformOrigin: `${x}px ${CY}px` }}
                          filter="url(#brForte)" />
                      </g>
                    );
                  })()}
                </g>
              );
            })()}

            {barreiraRotulo ? (
              <text
                x={fechado ? CX : ehLacre ? ALVO_X + 66 : PORTAO_X}
                y={fechado ? CY - R - 46 : 46}
                textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={CORPO}
                fill={recusaAgora > 0.05 ? corAlerta : corPrimaria} stroke="#000" strokeWidth={6}
                paintOrder="stroke" opacity={nasce(frame, barreiraFrame, 10)}>
                {barreiraRotulo}
              </text>
            ) : null}
          </g>

          {condicaoGlifo ? (() => {
            const mx = ehLacre || !fechado ? PORTAO_X : CX;
            const my = VH - 84;
            const g = nasce(frame, nucleoFrame, 10);
            const cheio = destravaFrame >= 0 ? nasce(frame, destravaFrame, 10) : 0;
            const sobe = destravaFrame >= 0
              ? interpolate(frame - destravaFrame - 8, [0, 16], [0, 1], { ...clamp, easing: OUT }) : 0;
            const alvoX = ehLacre ? ALVO_X + 66 : PORTAO_X;
            void alvoX;
            return (
              <g opacity={g}>
                <path d={`M ${mx} ${my - 58} V ${CY + 148} H ${alvoX} V ${CY + 78}`}
                  stroke={cheio > 0.5 ? corSinal : corAlerta} strokeWidth={5} strokeLinejoin="round"
                  strokeDasharray="12 10" fill="none" opacity={0.28 + 0.72 * Math.max(recusaAgora, cheio)} />
                <circle cx={mx} cy={my} r={58} fill="none" stroke={corPrimaria} strokeWidth={5}
                  strokeDasharray={cheio > 0.9 ? undefined : "12 10"} filter="url(#brGlow)" />
                <Glifo nome={condicaoGlifo} cor={cheio > 0.5 ? corSinal : CINZA} tam={72} x={mx} y={my}
                  opacidade={0.45 + 0.55 * cheio} filtro="url(#brGlow)" />
                {sobe > 0.01 && sobe < 1 ? (() => {

                  const q = sobe;
                  const pt = q < 0.34
                    ? [mx, my - 58 + (CY + 148 - (my - 58)) * (q / 0.34)]
                    : q < 0.78
                      ? [mx + (alvoX - mx) * ((q - 0.34) / 0.44), CY + 148]
                      : [alvoX, CY + 148 - 70 * ((q - 0.78) / 0.22)];
                  return <circle cx={pt[0]} cy={pt[1]} r={13} fill={corSinal} filter="url(#brGlow)" />;
                })() : null}
              </g>
            );
          })() : null}

          {pulsosFreio().map((p, i) => (
            <g key={`fp${i}`} opacity={p.op}>
              <ellipse cx={p.x} cy={CY} rx={9 + p.blur} ry={9} fill={p.cor} filter="url(#brGlow)" />
            </g>
          ))}

          {alvoGlifo && !fechado ? (() => {
            const g = nasce(frame, alvoFrame, 10);
            const respiro = 1 + 0.045 * Math.sin(frame * 0.1 + 1.3);
            const pop = alvoAceso
              ? interpolate(spring({ frame: frame - impactFrame, fps, config: { damping: 10, mass: 0.5, stiffness: 220 } }),
                  [0, 0.5, 1], [1, 1.26, 1], clamp)
              : 1;
            return (
              <g opacity={g} transform={`translate(${ALVO_X} ${CY}) scale(${respiro * pop})`}>
                <Glifo nome={alvoGlifo} cor={alvoAceso ? corSinal : ehFreio ? corPrimaria : CINZA}
                  tam={150} x={0} y={0} opacidade={alvoAceso || ehFreio ? 1 : 0.5}
                  filtro={alvoAceso ? "url(#brForte)" : "url(#brGlow)"} />
              </g>
            );
          })() : null}
        </svg>
      </div>

      {!transparent ? <Flash opacity={flash * 0.5} color={corAlerta} /> : null}
    </AbsoluteFill>
  );
};

export const barreiraRecusaDefaults: Props = {
  pecaFrames: [94],
  pecaRotulos: [""],
  pecaGlifos: ["balao"],
  pecaDeDentro: [1],
  vereditos: ["ricocheteia"],
  viagemF: 16,
  barreiraGlifo: "anel",
  barreiraFrame: 12,
  barreiraRotulo: "",
  travaFrames: [53, 60, 67],
  orbitaGlifos: [],
  nucleoGlifo: "agente",
  nucleoFrame: 2,
  alvoGlifo: "",
  alvoFrame: 2,
  destravaFrame: -1,
  condicaoGlifo: "",
  recusas: 1,
  ritmoFrames: [],
  impactFrame: 110,
  durF: 135,
  transparent: false,
  anchor: "center",
  padTop: 172,
  padLeft: 1000,
  scrim: 0,
  escala: 1.4,
  corPrimaria: KIN.gold,
  corSinal: KIN.green,
  corAlerta: KIN.red,
};

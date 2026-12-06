import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, GlowDefs, KIN, OUT, PISO, Ricochet, Scrim, SNAP, SUCK, useImpact } from "./fx";
import { Glifo } from "./glifosV2";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const troncoRamosSchema = z.object({
  pecaFrames: z.array(z.number()),
  pecaRotulos: z.array(z.string()),
  pecaGlifos: z.array(z.string()),
  troncoGlifo: z.string(),
  sementeGlifo: z.string(),
  forma: z.enum(["leque", "coroa", "queda"]),
  sentido: z.enum(["saida", "entrada", "ida-volta"]),
  nRamos: z.number(),
  incontavel: z.boolean(),
  topologiaNoFrame0: z.boolean(),
  pontaExecuta: z.boolean(),
  acumuloFrame: z.number(),
  troncoGanhaPecaFrame: z.number(),
  defeitosFrame: z.number(),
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
type Props = z.infer<typeof troncoRamosSchema>;

const VW = 1200;
const VH = 620;
const APAGADO = "#3A4553";
const MORNO = "#7C8A9C";

const geo = (forma: Props["forma"], n: number, comPote: boolean) => {
  if (forma === "coroa") {
    const T = { x: VW / 2, y: VH / 2 };
    const R = { x: 430, y: 262 };
    return {
      T,
      ponta: (i: number) => {
        const a = -Math.PI / 2 + (i / Math.max(1, n)) * Math.PI * 2;
        return { x: T.x + Math.cos(a) * R.x, y: T.y + Math.sin(a) * R.y, a };
      },
      raio: R,
    };
  }
  if (forma === "queda") {

    const T = { x: VW / 2, y: 30 };
    return {
      T,
      ponta: (i: number) => {
        const t = n === 1 ? 0.5 : i / (n - 1);
        return { x: VW / 2 + (t - 0.5) * 196, y: VH - 108, a: Math.PI / 2 };
      },
      raio: { x: 0, y: 0 },
    };
  }

  const cy = comPote ? 210 : VH / 2;
  const T = { x: 152, y: cy };
  return {
    T,
    ponta: (i: number) => {
      const t = n === 1 ? 0.5 : i / (n - 1);
      const span = comPote ? Math.min(200, 52 + n * 24) : Math.min(258, 86 + n * 30);
      const x = 950 + ((i % 3) - 1) * 72;
      return { x, y: T.y - span + t * span * 2, a: 0 };
    },
    raio: { x: 0, y: 0 },
  };
};

const curva = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  `M ${a.x} ${a.y} Q ${(a.x + b.x) / 2} ${a.y + (b.y - a.y) * 0.18} ${b.x} ${b.y}`;

const emCurva = (a: { x: number; y: number }, b: { x: number; y: number }, t: number) => {
  const cx = (a.x + b.x) / 2;
  const cy = a.y + (b.y - a.y) * 0.18;
  const u = 1 - t;
  return {
    x: u * u * a.x + 2 * u * t * cx + t * t * b.x,
    y: u * u * a.y + 2 * u * t * cy + t * t * b.y,
  };
};

export const MotionTroncoEmiteRamos: React.FC<Props> = ({
  pecaFrames, pecaRotulos, pecaGlifos, troncoGlifo, sementeGlifo,
  forma, sentido, nRamos, incontavel, topologiaNoFrame0, pontaExecuta,
  acumuloFrame, troncoGanhaPecaFrame, defeitosFrame,
  impactFrame, durF, transparent, anchor, padTop, padLeft, scrim, escala,
  corPrimaria, corSinal, corAlerta,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atTop = anchor === "top";
  const { flash, shakeX, shakeY } = useImpact(frame, fps, impactFrame, {
    shake: transparent ? 1.5 : 2.8, pulse: 0,
  });

  const SAIDA = Math.max(3, Math.min(10, Math.round(durF * 0.058)));
  const fadeIni = Math.max(8, durF - SAIDA);
  const op = interpolate(frame, [0, 6, fadeIni, Math.max(fadeIni + 1, durF)], [0, 1, 1, 0], clamp);

  const S = escala * (atTop ? 0.78 : 1);

  const corpo = Math.max(Math.round(PISO / Math.max(0.2, S)), 30);

  const beats = pecaFrames.length ? pecaFrames : [10];
  const n = nRamos > 0 ? nRamos : Math.max(1, beats.length);
  const g = geo(forma, n, acumuloFrame >= 0);

  const espac = n > 1 ? Math.hypot(g.ponta(1).x - g.ponta(0).x, g.ponta(1).y - g.ponta(0).y) : 400;
  const raioPonta = Math.max(19, Math.min(46, espac * 0.44));

  const base0 = topologiaNoFrame0 ? interpolate(frame, [0, 12], [0, 1], clamp) : 0;

  const lacoRadial = forma === "coroa" && sentido === "ida-volta";

  const ONDA = beats[0];
  const VARRE = beats[1] ?? ONDA + 40;
  const IGNITA = beats[2] ?? VARRE + 20;
  const RETORNA = beats[3] ?? IGNITA + 36;

  const nasce = (i: number) =>
    sentido === "entrada" || lacoRadial
      ? beats[0] + i * 1.15
      : (beats[i] ?? beats[beats.length - 1] + i * 4);

  const salvos = sentido === "entrada" ? beats.slice(1) : [];

  const temPote = acumuloFrame >= 0;
  const pote = { x: forma === "queda" ? VW / 2 : 950, y: VH - 24, w: 270, h: 104 };

  const chegou = Array.from({ length: n }, (_, i) => frame >= nasce(i) + 22).filter(Boolean).length;
  const nivel = interpolate(chegou, [0, n], [0.08, 0.82], clamp);
  const transborda = interpolate(frame - acumuloFrame, [0, 10, 34], [0, 1, 0.55], clamp);

  const glowTronco = frame >= (troncoGanhaPecaFrame >= 0 ? troncoGanhaPecaFrame : 1e9);
  const respiroTronco = 1 + 0.045 * Math.sin(frame * 0.09);
  const camada = troncoGanhaPecaFrame >= 0
    ? interpolate(
        spring({ frame: frame - troncoGanhaPecaFrame, fps, config: { damping: 11, mass: 0.6, stiffness: 190 } }),
        [0, 1], [0, 1], clamp)
    : 0;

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
          rx={((VW * S) / 1920) * 100 * 0.78}
          ry={((VH * S) / 1080) * 100 * 0.84}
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
            <GlowDefs id="trGlow" std={4} />
            <GlowDefs id="trForte" std={8} />
          </defs>

          {incontavel
            ? Array.from({ length: 11 }, (_, k) => {
                const a = (forma === "queda" ? Math.PI / 2 : 0) + (((k * 137) % 100) / 100 - 0.5) * (forma === "queda" ? 2.1 : 2.4);
                const L = 620 + ((k * 53) % 7) * 74;
                const p = { x: g.T.x + Math.cos(a) * L, y: g.T.y + Math.sin(a) * L };
                const t = interpolate(frame - (beats[0] + k * 2.4), [0, 16], [0, 1], { ...clamp, easing: OUT });
                if (t <= 0.01) return null;
                return (
                  <path key={`ic${k}`} d={curva(g.T, p)} fill="none" stroke={APAGADO}
                    strokeWidth={2} opacity={0.5 + 0.2 * Math.sin(frame * 0.07 + k)}
                    pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} />
                );
              })
            : null}

          {lacoRadial
            ? Array.from({ length: 74 }, (_, k) => {
                const a = ((k * 137.508) * Math.PI) / 180;
                const rr = Math.sqrt((k + 0.5) / 74);
                const x = g.T.x + Math.cos(a) * g.raio.x * rr * 1.02;
                const y = g.T.y + Math.sin(a) * g.raio.y * rr * 1.02;
                const frente = interpolate(frame - ONDA, [0, VARRE - ONDA + 26], [0, 1], { ...clamp, easing: OUT });
                const aceso = rr <= frente ? interpolate(frame - ONDA - rr * (VARRE - ONDA + 26), [0, 12], [0, 1], clamp) : 0;
                return (
                  <circle key={`pv${k}`} cx={x} cy={y} r={2.6 + aceso * 2.2}
                    fill={aceso > 0.4 ? corSinal : "#4B586A"}
                    opacity={0.16 + aceso * (0.5 + 0.22 * Math.sin(frame * 0.13 + k))} />
                );
              })
            : null}

          {lacoRadial && sementeGlifo
            ? Array.from({ length: 7 }, (_, k) => {
                const t = interpolate(frame - (ONDA + k * 3), [0, 30], [0, 1], { ...clamp, easing: OUT });
                if (t <= 0.01 || t >= 1) return null;
                const a = -Math.PI / 2 + (((k * 97) % 100) / 100 - 0.5) * 2.6;
                const d = 78 + t * 150;
                return (
                  <Glifo key={`sm${k}`} nome={sementeGlifo} cor={corPrimaria} tam={46 - t * 16}
                    peso={2.2} opacidade={interpolate(t, [0, 0.25, 1], [0, 1, 0], clamp)}
                    x={g.T.x + Math.cos(a) * d} y={g.T.y + Math.sin(a) * d} filtro="url(#trGlow)" />
                );
              })
            : null}

          {lacoRadial ? (() => {
            const t = interpolate(frame - ONDA, [0, VARRE - ONDA + 26], [0, 1], { ...clamp, easing: OUT });
            if (t <= 0.01) return null;
            return (
              <>
                <ellipse cx={g.T.x} cy={g.T.y} rx={g.raio.x * t * 1.06} ry={g.raio.y * t * 1.06}
                  fill="none" stroke={corSinal} strokeWidth={4 - 1.6 * t}
                  opacity={interpolate(t, [0, 0.15, 1], [0, 0.95, 0.28], clamp)} filter="url(#trGlow)" />
                <ellipse cx={g.T.x} cy={g.T.y} rx={g.raio.x * t * 0.72} ry={g.raio.y * t * 0.72}
                  fill="none" stroke={corSinal} strokeWidth={2} opacity={0.22 * (1 - t)} />
              </>
            );
          })() : null}

          {lacoRadial ? (() => {
            const t = interpolate(frame - IGNITA, [0, 26], [0, 1], { ...clamp, easing: OUT });
            if (t <= 0.01) return null;
            const arco = (dir: number) =>
              Array.from({ length: 34 }, (_, k) => {
                const a = -Math.PI / 2 + dir * (k / 33) * Math.PI * t;
                return `${k ? "L" : "M"} ${(g.T.x + Math.cos(a) * g.raio.x * 1.06).toFixed(1)} ${(g.T.y + Math.sin(a) * g.raio.y * 1.06).toFixed(1)}`;
              }).join(" ");
            return (
              <>
                <path d={arco(1)} fill="none" stroke={corPrimaria} strokeWidth={6} strokeLinecap="round"
                  filter="url(#trForte)" opacity={0.95} />
                <path d={arco(-1)} fill="none" stroke={corPrimaria} strokeWidth={6} strokeLinecap="round"
                  filter="url(#trForte)" opacity={0.95} />
              </>
            );
          })() : null}

          {lacoRadial
            ? Array.from({ length: 12 }, (_, k) => {
                const t = interpolate(frame - (RETORNA + k * 2.2), [0, 24], [0, 1], { ...clamp, easing: SUCK });
                if (t <= 0.01 || t >= 1) return null;
                const a = -Math.PI / 2 + (k / 12) * Math.PI * 2 + 0.35;
                const r = 1 - t;
                const x = g.T.x + Math.cos(a) * g.raio.x * 1.06 * r;
                const y = g.T.y + Math.sin(a) * g.raio.y * 1.06 * r;
                const cauda = 48 + 68 * (1 - Math.abs(0.5 - t) * 2);
                return (
                  <g key={`rt${k}`} filter="url(#trGlow)">
                    <path d={`M ${x + Math.cos(a) * cauda} ${y + Math.sin(a) * cauda} L ${x} ${y}`}
                      stroke={corPrimaria} strokeWidth={6} strokeLinecap="round" opacity={0.5} />
                    <circle cx={x} cy={y} r={9} fill={corPrimaria} />
                  </g>
                );
              })
            : null}

          {!lacoRadial
            ? Array.from({ length: n }, (_, i) => {
                const p = g.ponta(i);
                const t = Math.max(base0, interpolate(frame - nasce(i), [0, 13], [0, 1], { ...clamp, easing: OUT }));
                if (t <= 0.01) return null;
                const viva = frame >= nasce(i) + 10;
                return (
                  <path key={`e${i}`} d={curva(g.T, p)} fill="none"
                    stroke={viva ? MORNO : corPrimaria} strokeWidth={3.2}
                    opacity={0.5 + 0.28 * Math.sin(frame * 0.08 + i * 1.7)}
                    pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} />
                );
              })
            : null}

          {!lacoRadial
            ? Array.from({ length: n }, (_, i) => {
                const p = g.ponta(i);
                const cor = sementeGlifo === "moeda" ? KIN.green : corSinal;
                const bolas: { x: number; y: number; op: number }[] = [];

                if (sentido === "entrada") {

                  salvos.forEach((s, j) => {
                    const off = j === 0 ? (i % 7) * 3.4 : 0;
                    const t = interpolate(frame - (s + off), [0, 17], [0, 1], { ...clamp, easing: SUCK });
                    if (t > 0.01 && t < 1) {
                      const q = emCurva(p, g.T, t);
                      bolas.push({ x: q.x, y: q.y, op: 1 });
                    }
                  });
                } else {
                  const t = interpolate(frame - (nasce(i) + 5), [0, 15], [0, 1], { ...clamp, easing: OUT });
                  if (t > 0.01 && t < 1) {
                    const q = emCurva(g.T, p, t);
                    bolas.push({ x: q.x, y: q.y, op: 1 });
                  }
                  if (sentido === "ida-volta") {
                    const v = interpolate(frame - (nasce(i) + 24), [0, 17], [0, 1], { ...clamp, easing: SUCK });
                    if (v > 0.01 && v < 1) {
                      const q = emCurva(p, g.T, v);
                      bolas.push({ x: q.x, y: q.y, op: 0.9 });
                    }
                  }
                }
                return (
                  <g key={`p${i}`} filter="url(#trGlow)">
                    {bolas.map((b, k) =>
                      sementeGlifo ? (
                        <Glifo key={k} nome={sementeGlifo} cor={cor} tam={40} x={b.x} y={b.y}
                          peso={2.4} opacidade={b.op} />
                      ) : (
                        <circle key={k} cx={b.x} cy={b.y} r={10} fill={cor} opacity={b.op} />
                      ),
                    )}
                  </g>
                );
              })
            : null}

          {temPote && forma !== "queda"
            ? Array.from({ length: n }, (_, i) => {
                const p = g.ponta(i);
                const t = interpolate(frame - (nasce(i) + 20), [0, 17], [0, 1], { ...clamp, easing: SUCK });
                if (t <= 0.01 || t >= 1) return null;
                return (
                  <Glifo key={`md${i}`} nome="moeda" cor={KIN.green} tam={38} peso={2.4}
                    x={p.x + (pote.x - p.x) * t}
                    y={p.y + (pote.y - pote.h * 0.4 - p.y) * t * t} filtro="url(#trGlow)" />
                );
              })
            : null}

          {!lacoRadial
            ? Array.from({ length: n }, (_, i) => {
                const p = g.ponta(i);
                const pop = Math.max(base0, interpolate(
                  spring({ frame: frame - nasce(i) - 8, fps, config: { damping: 11, mass: 0.5, stiffness: 210 } }),
                  [0, 0.5, 1], [0, 1.18, 1], clamp));
                if (pop <= 0.02) return null;
                const acesa = Math.max(base0 * 0.34, interpolate(frame - (nasce(i) + 18), [0, 9], [0.42, 1], clamp));
                const cor = frame >= nasce(i) + 18 ? corPrimaria : MORNO;
                const respiro = 1 + 0.05 * Math.sin(frame * 0.12 + i * 2.3);
                const raio = raioPonta;
                const gl = pecaGlifos[i] ?? "";
                return (
                  <g key={`t${i}`} transform={`translate(${p.x} ${p.y}) scale(${pop * respiro})`} opacity={acesa}>
                    {forma === "queda" && !gl ? null : pontaExecuta && !gl ? (

                      <path d={`M ${raio * 0.62} ${-raio * 0.52} A ${raio * 0.78} ${raio * 0.78} 0 1 0 ${raio * 0.62} ${raio * 0.52}`}
                        fill="none" stroke={MORNO} strokeWidth={3} strokeLinecap="round" opacity={0.75} />
                    ) : (
                      <circle r={raio} fill="rgba(11,13,18,0.86)" stroke={cor} strokeWidth={3.2}
                        filter={frame >= nasce(i) + 18 ? "url(#trGlow)" : undefined} />
                    )}
                    {gl ? (
                      <Glifo nome={gl} cor={cor} tam={raio * 1.32} peso={1.9}
                        opacidade={interpolate(frame - nasce(i), [0, 8], [0, 1], clamp)} />
                    ) : null}
                    {pontaExecuta ? <Executa glifo={gl} cor={corSinal} t={frame - (nasce(i) + 12)} r={raio} /> : null}
                    {pecaRotulos[i] ? (
                      <text x={0} y={raio + corpo + 6} textAnchor="middle" fontFamily={SANS} fontWeight={800}
                        fontSize={corpo} fill={cor} stroke="#000" strokeWidth={corpo * 0.17}
                        paintOrder="stroke" letterSpacing={1}>
                        {pecaRotulos[i]}
                      </text>
                    ) : null}
                  </g>
                );
              })
            : null}

          {temPote ? (
            <g>
              <path d={`M ${pote.x - pote.w / 2} ${pote.y - pote.h} L ${pote.x - pote.w / 2 + 22} ${pote.y}
                        L ${pote.x + pote.w / 2 - 22} ${pote.y} L ${pote.x + pote.w / 2} ${pote.y - pote.h}`}
                fill="none" stroke={corPrimaria} strokeWidth={3.4} strokeLinejoin="round" filter="url(#trGlow)" />
              <rect x={pote.x - pote.w / 2 + 14} y={pote.y - pote.h * nivel} width={pote.w - 28}
                height={pote.h * nivel} fill={KIN.green} opacity={0.24} />
              <path d={`M ${pote.x - pote.w / 2 + 14} ${pote.y - pote.h * nivel} H ${pote.x + pote.w / 2 - 14}`}
                stroke={KIN.green} strokeWidth={5} />
              {transborda > 0.02
                ? Array.from({ length: 7 }, (_, k) => {
                    const t = interpolate(frame - acumuloFrame - k * 2, [0, 22], [0, 1], clamp);
                    const dir = k % 2 ? 1 : -1;
                    return (
                      <circle key={`tb${k}`} cx={pote.x + dir * (pote.w / 2 - 10) + dir * t * 30}
                        cy={pote.y - pote.h * nivel + t * t * 120} r={7} fill={KIN.green}
                        opacity={(1 - t) * transborda} />
                    );
                  })
                : null}
            </g>
          ) : null}

          <g transform={`translate(${g.T.x} ${g.T.y}) scale(${respiroTronco * (1 + camada * 0.06)})`}>
            <circle r={72} fill="rgba(11,13,18,0.93)" stroke={corPrimaria} strokeWidth={3.6}
              filter={glowTronco ? "url(#trForte)" : "url(#trGlow)"} />
            {flash > 0.01 ? (
              <circle r={72 + flash * 420} fill="none" stroke={corPrimaria}
                strokeWidth={2 + flash * 10} opacity={Math.min(1, flash * 2.1)} filter="url(#trGlow)" />
            ) : null}
            <Glifo nome={troncoGlifo} cor={corPrimaria} tam={82} peso={1.8} />
            {camada > 0.01 ? (
              <>
                <circle r={72 + 26 * camada} fill="none" stroke={corPrimaria} strokeWidth={3}
                  opacity={0.85 * camada} strokeDasharray="16 11" transform={`rotate(${frame * 0.9})`} />
                <circle r={72 + 44 * camada} fill="none" stroke={corSinal} strokeWidth={2}
                  opacity={0.45 * camada} />
              </>
            ) : null}
            {defeitosFrame >= 0
              ? Array.from({ length: 3 }, (_, k) => {
                  const nasceD = interpolate(frame - (defeitosFrame + k * 3), [0, 8], [0, 1], clamp);
                  const esmaga = interpolate(frame - (defeitosFrame + 16 + k * 6), [0, 11], [1, 0], clamp);
                  const v = nasceD * esmaga;
                  if (v <= 0.02) return null;
                  const a = -0.9 + k * 1.25;
                  return (
                    <g key={`d${k}`} transform={`translate(${Math.cos(a) * 84} ${Math.sin(a) * 84}) scale(${v})`}>
                      <circle r={21} fill="none" stroke={corAlerta} strokeWidth={5} filter="url(#trGlow)" />
                      <path d="M -10 -10 L 10 10 M 10 -10 L -10 10" stroke={corAlerta} strokeWidth={5} strokeLinecap="round" />
                    </g>
                  );
                })
              : null}
          </g>
        </svg>
      </div>

      {!atTop ? (
        <div style={{ position: "absolute", left: "50%", top: "50%" }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[corPrimaria, corSinal]}
            spread={150} count={10} />
        </div>
      ) : null}
      {!transparent ? <Flash opacity={flash * 0.5 * op} color={corPrimaria} /> : null}
    </AbsoluteFill>
  );
};

const Executa: React.FC<{ glifo: string; cor: string; t: number; r: number }> = ({ glifo, cor, t, r }) => {

  if (!glifo || t < 0) return null;
  const p = interpolate(t, [0, 18], [0, 1], { ...clamp, easing: SNAP });
  if (glifo === "kanban") {

    return (
      <rect x={-r * 0.5 + p * r * 0.66} y={r * 0.72} width={r * 0.42} height={r * 0.3} rx={3}
        fill="none" stroke={cor} strokeWidth={5.5} filter="url(#trGlow)" opacity={interpolate(t, [0, 6], [0, 1], clamp)} />
    );
  }
  if (glifo === "documento" || glifo === "pagina" || glifo === "card") {

    const q = interpolate(t, [8, 18, 24], [-r * 1.5, -r * 0.95, -r * 1.25], clamp);
    return (
      <g opacity={interpolate(t, [6, 11], [0, 1], clamp)}>
        <rect x={-r * 0.34} y={q} width={r * 0.68} height={r * 0.26} rx={3} fill="none"
          stroke={cor} strokeWidth={6} filter="url(#trGlow)" />
        <circle r={r * 1.05} fill="none" stroke={cor} strokeWidth={4.5}
          opacity={interpolate(t, [18, 30], [0.9, 0], clamp)} />
      </g>
    );
  }

  return (
    <g opacity={interpolate(t, [0, 6], [0, 1], clamp)}>
      <path d={`M ${-r * 0.56} ${-r * 0.62} H ${r * 0.56}`} stroke={cor} strokeWidth={6}
        strokeLinecap="round" filter="url(#trGlow)"
        transform={`translate(0 ${-p * r * 0.5}) rotate(${-p * 15})`} />
      {[0, 1].map((k) => (
        <rect key={k} x={-r * 0.3 + k * r * 0.2} y={-r * 0.5 - p * r * (0.34 + k * 0.2)}
          width={r * 0.34} height={r * 0.4} rx={2} fill="none" stroke={cor} strokeWidth={4.4}
          opacity={p} />
      ))}
    </g>
  );
};

export const troncoRamosDefaults: Props = {
  pecaFrames: [12, 43, 89],
  pecaRotulos: ["SUPORTE", "COMERCIAL", "FINANCEIRO"],
  pecaGlifos: ["whatsapp", "capsula", "moeda"],
  troncoGlifo: "whatsapp",
  sementeGlifo: "",
  forma: "leque",
  sentido: "saida",
  nRamos: -1,
  incontavel: false,
  topologiaNoFrame0: false,
  pontaExecuta: false,
  acumuloFrame: -1,
  troncoGanhaPecaFrame: -1,
  defeitosFrame: -1,
  impactFrame: 89,
  durF: 138,
  transparent: false,
  anchor: "center",
  padTop: 172,
  padLeft: 120,
  scrim: 0,
  escala: 1,
  corPrimaria: KIN.gold,
  corSinal: KIN.cyan,
  corAlerta: KIN.red,
};

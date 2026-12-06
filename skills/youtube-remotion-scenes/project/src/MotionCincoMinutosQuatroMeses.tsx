import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SUCK, useImpact } from "./fx";
import { ArvoreDefs, Enxerto, POSES, Tronco, berco, corpo, flanco } from "./arvoreDoRepo";
import { MostradorDefs, REGUAS, Regua, glowMostrador, reguaGeo } from "./mostradorDeTempo";
import { ScrimBox } from "./scrimBox";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const cincoMinutosQuatroMesesSchema = z.object({
  durF: z.number().default(129),

  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),
  fadeInF: z.number().default(5),
  fadeOutF: z.number().default(11),

  zonaX: z.number().default(80),
  zonaY: z.number().default(270),
  zonaW: z.number().default(300),
  zonaH: z.number().default(740),

  scrimX: z.number().default(80),
  scrimY: z.number().default(270),
  scrimW: z.number().default(300),
  scrimH: z.number().default(740),
  scrimOp: z.number().default(0.88),
  featherL: z.number().default(18),
  featherR: z.number().default(26),
  featherT: z.number().default(24),
  featherB: z.number().default(60),

  troncoAneis: z.number().default(3),
  troncoGrossura: z.number().default(1.12),
  enxertos: z.number().default(8),

  enxertoT0: z.number().default(0.1),
  enxertoDT: z.number().default(0.114),

  lBase: z.number().default(450),

  lFinal: z.number().default(900),

  fDepIni: z.number().default(27),
  fDepFim: z.number().default(61),
  laminas: z.number().default(44),
  laminaDurF: z.number().default(16),

  panMaxPx: z.number().default(18),

  reguaX: z.number().default(272),
  reguaY: z.number().default(620),
  reguaW: z.number().default(28),
  reguaH: z.number().default(200),
  reguaN: z.number().default(REGUAS.cincoMin.n),
  reguaEstouroBase: z.number().default(0.8),
  fPulsoFinal: z.number().default(108),

  fCinta1: z.number().default(87),
  cintaPassoF: z.number().default(3),
  cintaFr: z.array(z.number()).default([0.133, 0.333, 0.533, 0.711]),
  cintaCor: z.string().default("#FFE9BE"),

  rotuloRegua: z.string().default(""),
  rotuloCinta: z.string().default(""),
  rotuloPx: z.number().default(28),

  rotuloCx: z.number().default(286),

  rotuloReguaY: z.number().default(856),

  corTronco: z.string().default(KIN.gold),
  corEnxerto: z.string().default(KIN.green),
  corRotuloRegua: z.string().default(KIN.red),
});

export type CincoMinutosQuatroMesesProps = z.infer<typeof cincoMinutosQuatroMesesSchema>;
export const cincoMinutosQuatroMesesDefaults: CincoMinutosQuatroMesesProps =
  cincoMinutosQuatroMesesSchema.parse({});

const bump = (f: number, at: number, dur: number) =>
  f < at || f > at + dur ? 0 : Math.sin(((f - at) / dur) * Math.PI);

const rnd = (i: number, seed = 3) => {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const Traco: React.FC<{
  d: string; cor: string; sw: number; op: number; halo?: number;
}> = ({ d, cor, sw, op, halo = 3 }) => (
  <>
    <path d={d} fill="none" stroke={cor} strokeWidth={sw + halo} strokeOpacity={op * 0.2}
          strokeLinecap="round" />
    <path d={d} fill="none" stroke={cor} strokeWidth={sw} strokeOpacity={op}
          strokeLinecap="round" />
  </>
);

export const MotionCincoMinutosQuatroMeses: React.FC<CincoMinutosQuatroMesesProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const G = "url(#c5m-glow)";

  const fade = Math.min(
    interpolate(frame, [0, p.fadeInF], [0, 1], { ...clamp, easing: OUT }),
    interpolate(frame, [p.durF - p.fadeOutF - 1, p.durF - 1], [1, 0], clamp),
  );
  if (fade <= 0.004) return null;

  const g = POSES.CALHA;
  const c = corpo(g);
  const GR = p.troncoGrossura;

  const nRajadas = Math.max(1, Math.round(p.laminas / 2));
  const frameDaRajada = (b: number) =>
    p.fDepIni + Math.round((b * (p.fDepFim - p.fDepIni)) / nRajadas);
  let cresce = 0;
  for (let b = 0; b < nRajadas; b++) {
    cresce += interpolate(frame, [frameDaRajada(b), frameDaRajada(b) + 3], [0, 1], {
      ...clamp,
      easing: SUCK,
    });
  }
  cresce /= nRajadas;
  const lNow = p.lBase + (p.lFinal - p.lBase) * cresce;

  const cC = { ...c, L: lNow };

  const pan = p.panMaxPx * cresce;

  const topoColuna = g.base + pan - lNow;
  const scrimTopo = Math.max(p.scrimY, Math.min(topoColuna - 74, p.reguaY - 120));
  const scrimAlt = p.scrimY + p.scrimH - scrimTopo;

  const volta = interpolate(frame, [0, 10], [0, 1], { ...clamp, easing: SUCK });
  const dyVolta = (1 - volta) * -6;

  const imp = useImpact(frame, fps, p.impactFrame, { shake: 1.8, pulse: 0.07 });
  const estouro = interpolate(
    frame,
    [p.impactFrame - 4, p.impactFrame],
    [p.reguaEstouroBase, 1],
    { ...clamp, easing: OUT },
  );
  const flashTique =
    (frame === p.impactFrame ? 1 : frame === p.impactFrame + 1 ? 0.4 : 0) +
    (frame === p.fPulsoFinal ? 0.85 : 0);
  const rico = bump(frame, p.impactFrame, 6) * 2.4;

  const fCintaN = p.fCinta1 + (p.cintaFr.length - 1) * p.cintaPassoF;
  const impCinta = useImpact(frame, fps, fCintaN, { shake: 2, pulse: 0.05 });

  const tPulso = interpolate(frame, [p.fDepIni + 2, p.fDepFim - 2], [0, 1], clamp);
  const pulsos = frame > p.fDepIni && frame < p.fDepFim ? [tPulso] : [];

  const fibras = Array.from({ length: Math.max(0, Math.round(p.enxertos)) }, (_, i) => {
    const f = flanco(c, p.enxertoT0 + i * p.enxertoDT, -1, GR);
    return { i, x: f.x * 0.72, y: f.y };
  });

  const laminas = Array.from({ length: Math.max(0, Math.round(p.laminas)) }, (_, i) => {
    const raj = Math.floor(i / 2);
    const f0 = frameDaRajada(raj);
    const u = interpolate(frame, [f0, f0 + p.laminaDurF], [0, 1], { ...clamp, easing: SUCK });
    if (u <= 0.001 || u >= 0.999) return null;
    const sobe = 78 + 74 * rnd(i, 11);
    const larg = (c.W * GR * (0.46 + 0.3 * rnd(i + 7, 5))) / 2;
    const dx = (rnd(i + 19, 9) - 0.5) * c.W * 0.16;
    return {
      i,
      x: dx,
      y: -sobe * u,
      larg,
      op: interpolate(u, [0, 0.16, 0.72, 1], [0, 1, 0.85, 0], clamp),
      borra: u < 0.2,
    };
  }).filter(Boolean) as { i: number; x: number; y: number; larg: number; op: number; borra: boolean }[];

  const cintas = p.cintaFr.map((fr, i) => {
    const at = p.fCinta1 + i * p.cintaPassoF;
    const acende = interpolate(frame, [at - 3, at], [0, 1], { ...clamp, easing: OUT });
    const y = -p.lFinal * fr;
    const tt = Math.max(0, Math.min(1, -y / Math.max(1, cC.L)));
    const meia = (c.W * GR * (1 - 0.14 * tt)) / 2 + 7;
    return { i, y, meia, acende, snap: bump(frame, at, 6) };
  });
  const cintaAlta = cintas[cintas.length - 1];

  const rg = reguaGeo(p.reguaX, p.reguaY, p.reguaW, p.reguaH, p.reguaN);
  const tiqueX = p.reguaX + p.reguaW / 2;
  const tiqueY = rg.marcas[rg.n - 1];

  const flashOver = p.reguaW * 0.8;

  const sx = imp.shakeX + impCinta.shakeX;
  const sy = imp.shakeY + impCinta.shakeY;
  const rotuloUp = interpolate(frame, [p.fCinta1 - 2, p.fCinta1 + 3], [0, 1], { ...clamp, easing: OUT });

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0 }}>
        <ScrimBox
          x={p.scrimX} y={scrimTopo} w={p.scrimW} h={scrimAlt}
          fadeL={p.featherL} fadeR={p.featherR} fadeT={p.featherT} fadeB={p.featherB}
          op={p.scrimOp * fade}
        />

        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
          <ArvoreDefs id="c5m" />
          <MostradorDefs />
          <defs>
            <clipPath id="c5m-zona">
              <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
            </clipPath>
            <filter id="c5m-mb" x="-50%" y="-140%" width="200%" height="380%">
              <feGaussianBlur stdDeviation="0.8 5.5" />
            </filter>
          </defs>

          <g clipPath="url(#c5m-zona)" opacity={fade}>
            <g transform={`translate(${sx.toFixed(2)} ${sy.toFixed(2)})`}>
              <g transform={`${berco(g)} translate(0 ${(pan + dyVolta).toFixed(2)})`} opacity={volta}>
                <Tronco
                  c={cC}
                  p={1}
                  aneis={p.troncoAneis}
                  grossura={GR}
                  pulsos={pulsos}
                  cor={p.corTronco}
                  glow={undefined}
                />

                {fibras.map((f) => (
                  <Enxerto
                    key={`fib${f.i}`}
                    c={c}
                    x={f.x}
                    y={f.y}
                    p={1}
                    soldado={1}
                    cor={p.corEnxerto}
                    op={0.42 * volta}
                    glow={G}
                  />
                ))}

                {laminas.map((l) => (
                  <g key={`lam${l.i}`} filter={l.borra ? "url(#c5m-mb)" : undefined}>
                    <Traco
                      d={`M ${(l.x - l.larg).toFixed(1)} ${l.y.toFixed(1)} L ${(l.x + l.larg).toFixed(1)} ${l.y.toFixed(1)}`}
                      cor={p.corTronco}
                      sw={2.4}
                      op={l.op * 0.95}
                      halo={2.4}
                    />
                  </g>
                ))}

                {cintas.map((k) =>
                  k.acende <= 0.004 ? null : (
                    <g key={`cinta${k.i}`}>
                      <Traco
                        d={`M ${(-k.meia).toFixed(1)} ${k.y.toFixed(1)} L ${k.meia.toFixed(1)} ${k.y.toFixed(1)}`}
                        cor={p.cintaCor}
                        sw={4.6 + 2.4 * k.snap}
                        op={0.96 * k.acende}
                        halo={4.4}
                      />
                      {k.snap > 0.02 && (
                        <>
                          <rect x={-k.meia} y={k.y - 2.4} width={k.meia * 2} height={4.8}
                                fill={p.cintaCor} fillOpacity={0.55 * k.snap} />
                          <rect x={-k.meia * 0.8} y={k.y - 1.2} width={k.meia * 1.6} height={2.4}
                                fill="#FFFFFF" fillOpacity={0.88 * k.snap} />
                        </>
                      )}
                    </g>
                  ),
                )}

                {p.rotuloCinta !== "" && rotuloUp > 0.004 && (
                  <text
                    x={p.rotuloCx - g.cx}
                    y={cintaAlta.y - 26}
                    fill={p.cintaCor}
                    fontFamily={SANS}
                    fontSize={p.rotuloPx}
                    fontWeight={600}
                    textAnchor="middle"
                    opacity={rotuloUp}
                    style={{ paintOrder: "stroke", stroke: "rgba(7,9,14,0.92)", strokeWidth: 6, strokeLinejoin: "round" }}
                  >
                    {p.rotuloCinta}
                  </text>
                )}
              </g>

              <g transform={`translate(${(rico * 0.5).toFixed(2)} 0)`} opacity={volta}>
                <Regua
                  x={p.reguaX}
                  y={p.reguaY}
                  w={p.reguaW}
                  h={p.reguaH}
                  n={p.reguaN}
                  p={1}
                  cheio={1}
                  travado={1}
                  estouro={estouro}
                  borrao={0}
                  pulso={imp.pulse}
                  glow={glowMostrador}
                />
                {flashTique > 0.01 && (
                  <>
                    <circle cx={tiqueX} cy={tiqueY} r={p.reguaW * 0.54} fill={KIN.red} fillOpacity={0.34 * flashTique} />
                    <rect x={p.reguaX - flashOver} y={tiqueY - 3} width={p.reguaW + flashOver * 2} height={6} rx={3}
                          fill={KIN.red} fillOpacity={0.9 * flashTique} />
                    <rect x={p.reguaX - flashOver * 0.45} y={tiqueY - 1.4} width={p.reguaW + flashOver * 0.9} height={2.8}
                          fill="#FFFFFF" fillOpacity={0.9 * flashTique} />
                  </>
                )}

                {p.rotuloRegua !== "" && (
                  <text
                    x={p.rotuloCx}
                    y={p.rotuloReguaY}
                    fill={p.corRotuloRegua}
                    fontFamily={SANS}
                    fontSize={p.rotuloPx}
                    fontWeight={600}
                    textAnchor="middle"
                  >
                    {p.rotuloRegua}
                  </text>
                )}
              </g>
            </g>
          </g>
        </svg>

        <div
          style={{
            position: "absolute",
            left: tiqueX - 1,
            top: tiqueY - 1,
            width: 2,
            height: 2,
            opacity:
              fade * (1 - interpolate(frame, [p.impactFrame + 3, p.impactFrame + 10], [0, 1], clamp)),
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={p.impactFrame}
            colors={[KIN.red, p.corTronco]}
            count={8}
            spread={64}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, countUp, fit, KIN, OUT, PISO, Ricochet, SNAP, SUCK, useImpact } from "./fx";

export const asCamadasDeReceitaSchema = z.object({
  durF: z.number().int().default(102),

  impactFrame: z.number().int().default(0),
  fase: z
    .enum(["adsense", "cursos", "consultoria", "maodeobra", "afiliacao", "patrocinio", "ecossistema"])
    .default("adsense"),
  transparent: z.boolean().default(true),
  fadeInF: z.number().int().default(6),
  fadeOutF: z.number().int().default(8),

  haloOp: z.number().default(0.9),

  valor: z.boolean().default(true),
});
export type AsCamadasDeReceitaProps = z.infer<typeof asCamadasDeReceitaSchema>;
export const asCamadasDeReceitaDefaults: AsCamadasDeReceitaProps = asCamadasDeReceitaSchema.parse({});

type Fase = AsCamadasDeReceitaProps["fase"];

const CAMADAS = [
  { u: 1.0, rot: "AdSense" },
  { u: 3.6, rot: "cursos" },
  { u: 5.0, rot: "consultoria" },
  { u: 6.8, rot: "implementação" },
  { u: 8.4, rot: "afiliação" },
  { u: 10.4, rot: "patrocínio" },
] as const;

const FASES: Record<Fase, { n: number; nova: number; zona: "esq" | "dir" }> = {
  adsense: { n: 1, nova: 0, zona: "esq" },
  cursos: { n: 2, nova: 1, zona: "esq" },
  consultoria: { n: 3, nova: 2, zona: "esq" },
  maodeobra: { n: 4, nova: 3, zona: "esq" },
  afiliacao: { n: 5, nova: 4, zona: "dir" },
  patrocinio: { n: 6, nova: 5, zona: "dir" },
  ecossistema: { n: 6, nova: -1, zona: "dir" },
};

const BEAT: Record<Fase, number> = {
  adsense: 0.118,
  cursos: 0.133,
  consultoria: 0.133,
  maodeobra: 0.118,
  afiliacao: 0.198,
  patrocinio: 0.232,
  ecossistema: 0.059,
};

const ZONAS = {
  esq: { x0: 60, x1: 520, y0: 60, y1: 620, cx: 220, torreW: 240, baseW: 300, chao: 500, passo: 24 },
  dir: { x0: 1380, x1: 1900, y0: 40, y1: 560, cx: 1610, torreW: 300, baseW: 388, chao: 452, passo: 22 },
} as const;

const GAPK = 0.44;
const U_BASE = 17;
const FADE_TOPO = 32;

const VERDE_APAGADO = "#5FA882";

export const MotionAsCamadasDeReceita: React.FC<AsCamadasDeReceitaProps> = ({
  durF,
  impactFrame: impactProp,
  fase,
  transparent,
  fadeInF,
  fadeOutF,
  haloOp,
  valor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const impactFrame = impactProp > 0 ? impactProp : Math.max(4, Math.round(BEAT[fase] * durF));

  const F = FASES[fase];
  const Z = ZONAS[F.zona];
  const nova = F.nova;
  const temNova = nova >= 0;
  const cascata = fase === "patrocinio";
  const cresce = fase === "ecossistema";

  const fadeIn = interpolate(frame, [0, Math.max(1, fadeInF)], [0, 1], { ...clamp, easing: OUT });
  const fadeOut = Math.pow(interpolate(frame, [durF - fadeOutF, durF - 2], [1, 0], clamp), 2.2);
  const fade = fadeIn * fadeOut;
  const imp = useImpact(frame, fps, impactFrame, { shake: 3.0, pulse: 0.1 });

  const somaU = CAMADAS.slice(0, F.n).reduce((s, c) => s + c.u, 0);
  const denom = somaU + (F.n - 1) * GAPK;
  const tetoTorre = Z.y0 + FADE_TOPO + 12;
  const U = F.n === 6 ? (Z.chao - tetoTorre) / denom : U_BASE;
  const GAP = U * GAPK;

  const lajes: { i: number; esp: number; base: number; topo: number }[] = [];
  let cursor = Z.chao;
  for (let i = 0; i < F.n; i++) {
    const esp = CAMADAS[i].u * U;
    lajes.push({ i, esp, base: cursor, topo: cursor - esp });
    cursor = cursor - esp - GAP;
  }
  const topoTorre = lajes[lajes.length - 1].topo;

  const cresceFimF = impactFrame + 0.45 * (durF - impactFrame);
  const kCresce = cresce
    ? interpolate(frame, [impactFrame, cresceFimF], [0.78, 1], { ...clamp, easing: SUCK })
    : 1;
  const baseW = Z.baseW * (cresce ? interpolate(kCresce, [0.78, 1], [1, 1.165], clamp) : 1);
  const baseX0 = Z.cx - baseW / 2;
  const baseX1 = Z.cx + baseW / 2;

  const lajeNova = temNova ? lajes[nova] : null;
  const descDur = Math.min(Math.max(8, impactFrame), 16);
  const desc0 = impactFrame - descDur;
  const queda = lajeNova
    ? Math.max(90, Math.min(360, lajeNova.base - (Z.y0 + FADE_TOPO + lajeNova.esp + 16)))
    : 200;
  const pDesc = interpolate(frame, [desc0, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const pDescAnt = interpolate(frame - 1, [desc0, impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const dyNova = temNova && !cascata ? -(1 - pDesc) * queda : 0;

  const borrao =
    temNova && !cascata && frame < impactFrame
      ? Math.min(18, (pDesc - pDescAnt) * queda * 0.35)
      : 0;

  const squash =
    temNova && !cascata && frame >= impactFrame
      ? interpolate(frame - impactFrame, [0, 2, 7], [1, 0.9, 1], clamp)
      : 1;

  const casc0 = Math.max(2, impactFrame - 18);
  const acendeF = (i: number) => (F.n > 1 ? casc0 + (i * (impactFrame - casc0)) / (F.n - 1) : impactFrame);
  const ouroDe = (i: number) => {
    if (cascata) {
      const a = acendeF(i);
      if (i === nova) return interpolate(frame, [a, a + 4], [0, 1], clamp);
      return interpolate(frame, [a, a + 3, a + 15], [0, 1, 0], clamp);
    }
    if (i !== nova) return 0;
    return interpolate(frame, [impactFrame, impactFrame + 4], [0, 1], clamp);
  };
  const nasceDe = (i: number) => {

    if (cascata) return interpolate(frame, [acendeF(i) - 3, acendeF(i)], [0.55, 1], clamp);
    return 1;
  };

  const baseF = impactFrame + 0.35 * (durF - impactFrame);
  const pulsoOn = cascata;
  const ondaY = interpolate(frame, [impactFrame + 4, baseF], [topoTorre, Z.chao], {
    ...clamp,
    easing: SUCK,
  });
  const ondaOp = pulsoOn ? interpolate(frame, [impactFrame + 4, impactFrame + 8, baseF], [0, 1, 1], clamp) : 0;
  const batida = pulsoOn ? interpolate(frame - baseF, [0, 3, 18], [0, 1, 0], clamp) : 0;

  const nPes = Math.max(2, Math.floor((baseW - 10) / Z.passo));
  const passoReal = (baseW - 10) / nPes;
  const pessoas = Array.from({ length: nPes }, (_, i) => {
    const x = baseX0 + 5 + passoReal * (i + 0.5);

    const d = Math.abs(i - (nPes - 1) / 2);
    const p = pulsoOn ? interpolate(frame - baseF - d * 1.1, [0, 3, 12], [0, 1, 0], clamp) : 0;
    return { i, x, p };
  });

  const marcas = cresce
    ? [
        { k: 0, x: baseX1 - 16, lado: 1 },
        { k: 1, x: baseX1 - 16 - Z.passo * 1.6, lado: 1 },
        { k: 2, x: baseX0 + 16, lado: -1 },
      ].map((m) => {
        const t0 = impactFrame + m.k * 5;
        const p = interpolate(frame, [t0, t0 + 11], [0, 1], { ...clamp, easing: SNAP });
        return { ...m, p, dx: (1 - p) * 52 * m.lado };
      })
    : [];

  const rotP = interpolate(frame, [impactFrame, impactFrame + 5], [0, 1], { ...clamp, easing: SUCK });
  const dentro = Z.torreW - 24;
  const rotNova = temNova ? CAMADAS[nova].rot : "";

  const bandaTopo = lajeNova ? Math.max(lajeNova.topo, Z.y0 + FADE_TOPO + 6) : 0;
  const bandaH = lajeNova ? Math.max(1, lajeNova.base - bandaTopo) : 1;

  const corpoNova = Math.max(
    PISO,
    Math.min(fit(rotNova.length, dentro, PISO, 56, 0.55), Math.round(bandaH * 0.56)),
  );
  const corpoCalha = fit(7, Z.x1 - (Z.cx + Z.torreW / 2) - 28, PISO, 34, 0.55);
  const rotBase = cascata ? "audiência" : cresce ? "marcas" : "";
  const corpoBase = cascata ? 40 : 34;

  const seamY = lajeNova ? lajeNova.base : Z.chao;
  const rico = temNova && !cascata;

  const txt = {
    fontFamily: "Inter, sans-serif",
    fontWeight: 800 as const,
    textAnchor: "middle" as const,
  };

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="acr-halo" x="-16%" y="-14%" width="132%" height="128%">
            <feMorphology in="SourceAlpha" operator="dilate" radius={7} result="hd" />
            <feGaussianBlur in="hd" stdDeviation={7} result="hb" />
            <feFlood floodColor={KIN.bg} floodOpacity={Math.max(0, Math.min(1, haloOp))} result="hf" />
            <feComposite in="hf" in2="hb" operator="in" result="halo" />
            <feMerge>
              <feMergeNode in="halo" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter
            id="acr-queda"
            filterUnits="userSpaceOnUse"
            x={Z.x0 - 60}
            y={Z.y0 - queda - 200}
            width={Z.x1 - Z.x0 + 120}
            height={queda + (Z.y1 - Z.y0) + 400}
          >
            <feGaussianBlur stdDeviation={`0 ${Math.max(0.001, borrao)}`} />
          </filter>

          <filter
            id="acr-glow"
            filterUnits="userSpaceOnUse"
            x={Z.x0 - 30}
            y={Z.y0 - 30}
            width={Z.x1 - Z.x0 + 60}
            height={Z.y1 - Z.y0 + 60}
          >
            <feGaussianBlur stdDeviation={5} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <radialGradient id="acr-flash">
            <stop offset="0%" stopColor={KIN.gold} stopOpacity={0.9} />
            <stop offset="100%" stopColor={KIN.gold} stopOpacity={0} />
          </radialGradient>
          <radialGradient id="acr-flash-base">
            <stop offset="0%" stopColor={KIN.cyan} stopOpacity={0.85} />
            <stop offset="100%" stopColor={KIN.cyan} stopOpacity={0} />
          </radialGradient>

          <linearGradient id="acr-poco" gradientUnits="userSpaceOnUse" x1={0} y1={Z.chao} x2={0} y2={Z.y0}>
            <stop offset="0%" stopColor={KIN.cyan} stopOpacity={0.62} />
            <stop offset="70%" stopColor={KIN.cyan} stopOpacity={0.22} />
            <stop offset="100%" stopColor={KIN.cyan} stopOpacity={0} />
          </linearGradient>

          <linearGradient id="acr-teto" gradientUnits="userSpaceOnUse" x1={0} y1={Z.y0} x2={0} y2={Z.y0 + FADE_TOPO}>
            <stop offset="0%" stopColor="#000" stopOpacity={1} />
            <stop offset="100%" stopColor="#000" stopOpacity={0} />
          </linearGradient>
          <mask id="acr-zona" maskUnits="userSpaceOnUse" x={Z.x0} y={Z.y0} width={Z.x1 - Z.x0} height={Z.y1 - Z.y0}>
            <rect x={Z.x0} y={Z.y0} width={Z.x1 - Z.x0} height={Z.y1 - Z.y0} fill="#fff" />
            <rect x={Z.x0} y={Z.y0} width={Z.x1 - Z.x0} height={FADE_TOPO} fill="url(#acr-teto)" />
          </mask>
        </defs>

        <g mask="url(#acr-zona)">
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`} opacity={fade}>
            <g filter="url(#acr-halo)">
              {[-1, 1].map((s) => (
                <line
                  key={s}
                  x1={Z.cx + s * (Z.torreW / 2 + 16)}
                  y1={Z.chao}
                  x2={Z.cx + s * (Z.torreW / 2 + 16)}
                  y2={Z.y0 + 6}
                  stroke="url(#acr-poco)"
                  strokeWidth={3}
                  strokeDasharray="9 13"
                />
              ))}

              <g transform={`translate(${Z.cx} ${Z.chao}) scale(${kCresce}) translate(${-Z.cx} ${-Z.chao})`}>
                {lajes.map((L) => {
                  const ehNova = L.i === nova;
                  const dy = ehNova ? dyNova : 0;
                  const sq = ehNova ? squash : 1;
                  const ouro = ouroDe(L.i);
                  const nasce = nasceDe(L.i);
                  const verde = L.i === 0 ? VERDE_APAGADO : KIN.green;
                  const h = Math.max(2, L.esp * sq);
                  const y = L.base - h + dy;
                  const w = Z.torreW;
                  const x = Z.cx - w / 2;
                  return (
                    <g
                      key={L.i}
                      opacity={nasce}
                      filter={ehNova && borrao > 0.5 ? "url(#acr-queda)" : undefined}
                    >
                      <rect x={x} y={y} width={w} height={h} rx={3} fill={verde} opacity={0.94} />
                      <rect x={x} y={y} width={w} height={Math.max(2, Math.min(4, h * 0.14))} fill="#fff" opacity={0.3} />
                      {ouro > 0.01 ? (
                        <g filter="url(#acr-glow)">
                          <rect x={x} y={y} width={w} height={h} rx={3} fill={KIN.gold} opacity={ouro} />
                        </g>
                      ) : null}
                      {ondaOp > 0.01 && ondaY >= y && ondaY <= y + h ? (
                        <rect x={x - 6} y={ondaY - 3} width={w + 12} height={6} fill={KIN.cyan} opacity={ondaOp * 0.9} />
                      ) : null}
                    </g>
                  );
                })}

              <rect x={Z.cx - Z.torreW / 2} y={Z.chao} width={Z.torreW} height={3} fill={KIN.bg} opacity={0.9} />

                {rico
                  ? (() => {
                      const t = interpolate(frame, [impactFrame, impactFrame + 10], [0, 1], clamp);
                      if (frame < impactFrame || t >= 1) return null;
                      return (
                        <rect
                          x={Z.cx - Z.torreW / 2 - t * 46}
                          y={seamY - 2}
                          width={Z.torreW + t * 92}
                          height={4}
                          fill={KIN.gold}
                          opacity={(1 - t) * 0.9}
                        />
                      );
                    })()
                  : null}
              </g>

              <rect
                x={baseX0}
                y={Z.chao}
                width={baseW}
                height={8}
                rx={4}
                fill={KIN.cyan}
                opacity={0.8 + batida * 0.2}
              />
              {pessoas.map((p) => (
                <g
                  key={p.i}
                  transform={`translate(${p.x} ${Z.chao + 12}) scale(${1 + p.p * 0.26})`}
                  stroke={KIN.cyan}
                  strokeWidth={3.2}
                  fill="none"
                  opacity={0.68 + p.p * 0.32}
                >
                  <circle cx={0} cy={11} r={7} />
                  <path d={`M -12 40 L -12 30 A 12 12 0 0 1 12 30 L 12 40`} strokeLinecap="round" />
                </g>
              ))}
              {marcas.map((m) =>
                m.p <= 0.01 ? null : (
                  <g key={m.k} transform={`translate(${m.x + m.dx} ${Z.chao + 12})`} opacity={m.p}>
                    <rect x={-13} y={4} width={26} height={26} rx={6} fill={KIN.gold} opacity={0.92} />
                    <circle cx={0} cy={17} r={5} fill={KIN.bg} />
                    <line x1={0} y1={4} x2={0} y2={-6} stroke={KIN.gold} strokeWidth={3} strokeLinecap="round" />
                  </g>
                ),
              )}

              {fase === "adsense" && lajeNova ? (
                <g opacity={rotP}>
                  <line
                    x1={Z.cx + Z.torreW / 2}
                    y1={lajeNova.base - lajeNova.esp / 2}
                    x2={Z.cx + Z.torreW / 2 + 14}
                    y2={lajeNova.base - lajeNova.esp / 2}
                    stroke={KIN.gold}
                    strokeWidth={3}
                  />
                  <text
                    {...txt}
                    textAnchor="start"
                    x={Z.cx + Z.torreW / 2 + 20}
                    y={lajeNova.base - lajeNova.esp / 2 - corpoCalha - 4 + (1 - rotP) * 10}
                    fontSize={corpoCalha}
                    fill={KIN.gold}
                    stroke={KIN.bg}
                    strokeWidth={8}
                    paintOrder="stroke"
                    strokeLinejoin="round"
                  >
                    AdSense
                  </text>
                  {valor ? (
                  <text
                    {...txt}
                    textAnchor="start"
                    x={Z.cx + Z.torreW / 2 + 20}
                    y={lajeNova.base - lajeNova.esp / 2 + 4}
                    fontSize={corpoCalha}
                    fill={KIN.paper}
                    stroke={KIN.bg}
                    strokeWidth={8}
                    paintOrder="stroke"
                    strokeLinejoin="round"
                  >
                    {`US$ ${Math.round(countUp(frame, impactFrame, 18, 254))}`}
                  </text>
                  ) : null}
                </g>
              ) : null}

              {temNova && fase !== "adsense" && lajeNova ? (
                <text
                  {...txt}
                  x={Z.cx}
                  y={bandaTopo + bandaH / 2 + corpoNova * 0.36 + (1 - rotP) * 10}
                  fontSize={corpoNova}
                  fill={KIN.bg}
                  opacity={rotP}
                >
                  {rotNova}
                </text>
              ) : null}

              {rotBase !== "" ? (
                (() => {
                  const t0 = cascata ? baseF : impactFrame;
                  const p = interpolate(frame, [t0, t0 + 5], [0, 1], { ...clamp, easing: SUCK });
                  if (p <= 0.01) return null;

                  const x = cascata ? Z.cx : Math.min(Z.x1 - 122, baseX1 - Z.passo * 2.2);
                  return (
                    <text
                      {...txt}
                      x={x}
                      y={Z.chao + 90 + (1 - p) * 10}
                      fontSize={corpoBase}
                      fill={cascata ? KIN.cyan : KIN.gold}
                      stroke={KIN.bg}
                      strokeWidth={9}
                      paintOrder="stroke"
                      strokeLinejoin="round"
                      opacity={p}
                    >
                      {rotBase}
                    </text>
                  );
                })()
              ) : null}
            </g>

            {imp.flash > 0.004 ? (
              <circle cx={Z.cx} cy={seamY} r={Z.torreW * 0.55} fill="url(#acr-flash)" opacity={imp.flash * 0.7} />
            ) : null}
            {batida > 0.01 ? (
              <circle cx={Z.cx} cy={Z.chao + 6} r={baseW * 0.42} fill="url(#acr-flash-base)" opacity={batida * 0.55} />
            ) : null}
          </g>
        </g>
      </svg>

      {rico ? (
        <div
          style={{
            position: "absolute",
            left: Z.x0,
            top: Z.y0,
            width: Z.x1 - Z.x0,
            height: Z.y1 - Z.y0,
            overflow: "hidden",
            opacity: fade,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              transform: `translate(${Z.cx - (Z.x0 + Z.x1) / 2}px, ${seamY - (Z.y0 + Z.y1) / 2}px)`,
            }}
          >
            <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.gold, KIN.ink]} count={12} spread={62} />
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

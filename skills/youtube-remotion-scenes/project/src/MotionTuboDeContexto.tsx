import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, cobre, KIN, OUT, Ricochet, Scrim, SNAP, SUCK, useImpact } from "./fx";
import { Posto, Traco, Trilho, TRILHO } from "./kitAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const RAZAO_TUBO = 420 / 76;

export const tuboContextoSchema = z.object({
  durF: z.number().default(180),
  impactFrame: z.number().default(130),
  fase: z.enum(["folga", "clear"]).default("folga"),
  transparent: z.boolean().optional(),
  anchor: z.string().default("center"),

  postosX: z.array(z.number()).default([...TRILHO.postosX]),
  trilhoY: z.number().default(TRILHO.trilhoY),
  postoY: z.number().default(TRILHO.postoY),
  tuboTopoY: z.number().default(160),
  tuboLargura: z.number().default(150),
  enchimentoPct: z.number().default(0.38),
  formas: z.array(z.enum(["pip", "cunha", "anel", "barra", "cruz"])).default(["cunha", "anel", "barra", "cruz"]),
  fFormasNascem: z.number().default(12),
  fTubosCrescem: z.number().default(42),
  fEnchimentoPara: z.number().default(106),
  fBracketsSnap: z.number().default(130),
  fPipsPulsam: z.number().default(144),
  rotuloXY: z.array(z.number()).default([960, 930]),
  corPosto: z.string().default(KIN.gold),
  corBracket: z.string().default(KIN.cyan),

  caixa: z.array(z.number()).default([60, 240, 700, 960]),
  tubos: z.number().default(4),
  tuboW: z.number().default(76),
  tuboGap: z.number().default(40),
  tuboH: z.number().default(420),
  nivelInicial: z.number().default(1),
  bracketFolgaNoTopo: z.boolean().default(true),
  bracketVoltaNoF: z.number().default(57),
  valvulaNoFundo: z.boolean().default(false),
  descarga: z.boolean().default(false),
  corValvula: z.string().default(KIN.gold),
  scrim: z
    .object({
      cx: z.number().default(330),
      cy: z.number().default(600),
      meiaCaixa: z.array(z.number()).default([212, 210]),
      raioPorCobre: z.boolean().default(true),
      rxMaxPx: z.number().default(570),
      intensity: z.number().default(0.7),
    })
    .optional(),
  fadeF: z.array(z.number()).default([]),

  rotulo: z.string().default("contexto"),
  rotuloEntraF: z.number().default(129),
  rotuloPx: z.number().default(64),
  corTubo: z.string().default(KIN.cyan),
  corMiolo: z.string().default(KIN.cyan),
});
type Props = z.infer<typeof tuboContextoSchema>;

export const tuboContextoDefaults: Props = tuboContextoSchema.parse({});

const Tubo: React.FC<{
  x: number; base: number; topo: number; w: number;
  nivel: number; p?: number; cor: string; corMiolo: string; idHach: string; opacity?: number;
}> = ({ x, base, topo, w, nivel, p = 1, cor, corMiolo, idHach, opacity = 1 }) => {
  const h = base - topo;
  const desenhado = base - h * Math.max(0, Math.min(1, p));
  const nv = Math.max(0, Math.min(1, nivel));
  const yNivel = base - h * nv;
  return (
    <g opacity={opacity}>
      {nv > 0.004 && (
        <>
          <rect x={x - w / 2 + 3} y={yNivel} width={w - 6} height={base - yNivel} fill={`url(#${idHach})`} />
          <Traco x1={x - w / 2} y1={yNivel} x2={x + w / 2} y2={yNivel} w={4} cor={corMiolo} />
        </>
      )}
      <Traco x1={x - w / 2} y1={base} x2={x - w / 2} y2={desenhado} w={3.5} cor={cor} linecap="butt" />
      <Traco x1={x + w / 2} y1={base} x2={x + w / 2} y2={desenhado} w={3.5} cor={cor} linecap="butt" />
      {p > 0.985 && (
        <rect x={x - w / 2 - 9} y={topo - 8} width={w + 18} height={9} rx={2} fill={cor} fillOpacity={0.9} />
      )}
    </g>
  );
};

const Paquimetro: React.FC<{ x: number; yA: number; yB: number; w: number; p: number; cor: string }> = ({
  x, yA, yB, w, p, cor,
}) => {
  const t = Math.max(0, Math.min(1, p));
  if (t < 0.02) return null;
  const meio = (yA + yB) / 2;
  const a = meio - ((meio - yA) * t);
  const b = meio + ((yB - meio) * t);
  const seta = (y: number, dir: number) => `M ${x - 9} ${y + dir * 16} L ${x} ${y} L ${x + 9} ${y + dir * 16}`;
  return (
    <g opacity={interpolate(t, [0, 0.25], [0, 1], clamp)}>
      <Traco x1={x} y1={a} x2={x} y2={b} w={3} cor={cor} />
      <path d={seta(a, 1)} fill="none" stroke={cor} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
      <path d={seta(b, -1)} fill="none" stroke={cor} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
      <Traco x1={x - w / 2} y1={a} x2={x + w / 2} y2={a} w={2.5} cor={cor} opacity={0.75} dash="10 7" />
      <Traco x1={x - w / 2} y1={b} x2={x + w / 2} y2={b} w={2.5} cor={cor} opacity={0.75} dash="10 7" />
    </g>
  );
};

export const MotionTuboDeContexto: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ehClear = p.fase === "clear";

  const stops = p.fadeF.length === 4 ? p.fadeF : [1, 9, p.durF - 11, p.durF - 2];
  const fade = interpolate(frame, stops as number[], [0, 1, 1, 0], clamp);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, { shake: 3.4, pulse: 0.18 });

  const rotuloOp = interpolate(frame - p.rotuloEntraF, [0, 10], [0, 1], clamp);

  const hach = (
    <pattern id="tc-hach" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
      <line x1={0} y1={0} x2={0} y2={14} stroke={p.corMiolo} strokeWidth={3.5} opacity={0.6} />
    </pattern>
  );

  if (ehClear) {
    const [cx0, cy0, cx1, cy1] = p.caixa;
    const CW = cx1 - cx0;
    const CH = cy1 - cy0;
    const w = Math.round(p.tuboH / RAZAO_TUBO);
    const bloco = p.tubos * w + (p.tubos - 1) * p.tuboGap;
    const x0 = (CW - bloco) / 2 + w / 2;
    const base = CH / 2 + p.tuboH / 2;
    const topo = CH / 2 - p.tuboH / 2;

    const abreValvula = (i: number) =>
      interpolate(frame, [i === 0 ? 7 : 13 + (i - 1) * 4, (i === 0 ? 7 : 13 + (i - 1) * 4) + 7], [0, 1], {
        ...clamp,
        easing: SNAP,
      });

    const cai = interpolate(frame, [43, p.impactFrame], [0, 1], { ...clamp, easing: SUCK });
    const nivel = p.nivelInicial * (1 - cai);
    const quedaPx = cai * (CH - base + p.tuboH + 60);
    const blur = interpolate(frame, [43, 49, p.impactFrame], [0, 14, 26], clamp);

    const sc = p.scrim;
    const rx = sc
      ? Math.min(sc.rxMaxPx, (cobre(sc.meiaCaixa[0], 1920) / 100) * 1920) / 1920 * 100
      : 30;
    const ry = sc ? cobre(sc.meiaCaixa[1], 1080) : 52;

    return (
      <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg }}>
        {sc && (
          <div style={{ opacity: fade }}>
            <Scrim
              cx={((cx0 + CW / 2) / 1920) * 100}
              cy={((cy0 + CH / 2) / 1080) * 100}
              rx={rx}
              ry={ry}
              intensity={sc.intensity}
            />
          </div>
        )}
        <div style={{ position: "absolute", left: cx0, top: cy0, width: CW, height: CH, overflow: "hidden" }}>
          <svg width={CW} height={CH} viewBox={`0 0 ${CW} ${CH}`} style={{ display: "block" }}>
            <defs>
              {hach}
              <filter id="tc-mb" x="-30%" y="-60%" width="160%" height="260%">
                <feGaussianBlur stdDeviation={`0 ${blur}`} />
              </filter>
              <radialGradient id="tc-flash">
                <stop offset="0" stopColor={p.corValvula} stopOpacity={flash} />
                <stop offset="1" stopColor={p.corValvula} stopOpacity="0" />
              </radialGradient>
            </defs>
            <g opacity={fade} transform={`translate(${shakeX} ${shakeY})`}>
              {flash > 0.01 && <ellipse cx={CW / 2} cy={base} rx={bloco * 0.8} ry={200} fill="url(#tc-flash)" />}

              {Array.from({ length: p.tubos }, (_, i) => {
                const x = x0 + i * (w + p.tuboGap);
                const va = abreValvula(i);
                return (
                  <g key={i}>
                    {p.descarga && cai > 0.01 && cai < 1 && (
                      <g filter="url(#tc-mb)" opacity={interpolate(cai, [0, 0.75, 1], [1, 0.9, 0], clamp)}>
                        <rect
                          x={x - w / 2 + 3}
                          y={base + quedaPx - p.tuboH}
                          width={w - 6}
                          height={p.tuboH * p.nivelInicial}
                          fill="url(#tc-hach)"
                        />
                      </g>
                    )}
                    <Tubo
                      x={x}
                      base={base}
                      topo={topo}
                      w={w}
                      nivel={nivel}
                      cor={p.corTubo}
                      corMiolo={p.corMiolo}
                      idHach="tc-hach"
                    />
                    <Traco
                      x1={x - w / 2}
                      y1={base}
                      x2={x + w / 2}
                      y2={base}
                      w={4}
                      cor={p.corValvula}
                      opacity={interpolate(cai, [0.6, 1], [0.25, 1], clamp)}
                    />
                    {p.valvulaNoFundo &&
                      [-1, 1].map((s) => (
                        <g key={s} transform={`translate(${x + (s * w) / 2} ${base}) rotate(${s * 78 * va})`}>
                          <path
                            d={`M 0 0 A ${w / 2} ${w / 2} 0 0 ${s > 0 ? 0 : 1} ${(-s * w) / 2} 0 Z`}
                            fill={p.corValvula}
                            fillOpacity={0.16}
                            stroke={p.corValvula}
                            strokeWidth={3}
                            strokeLinejoin="round"
                          />
                        </g>
                      ))}
                    <Paquimetro
                      x={x}
                      yA={topo}
                      yB={base}
                      w={w}
                      p={interpolate(
                        frame,

                        [p.bracketFolgaNoTopo ? 0 : p.bracketVoltaNoF, (p.bracketFolgaNoTopo ? 0 : p.bracketVoltaNoF) + 9],
                        [0, 1],
                        { ...clamp, easing: OUT },
                      )}
                      cor={p.corBracket}
                    />
                  </g>
                );
              })}

              <text
                x={CW / 2}
                y={base + 78}
                textAnchor="middle"
                fontSize={p.rotuloPx}
                fontWeight={600}
                fill={KIN.paper}
                opacity={rotuloOp}
                style={{ fontFamily: SANS, letterSpacing: 1.5 }}
              >
                {p.rotulo}
              </text>
            </g>
          </svg>
          <div style={{ position: "absolute", left: CW / 2, top: base, width: 0, height: 0, opacity: fade }}>
            <Ricochet
              frame={frame}
              fps={fps}
              impactFrame={p.impactFrame}
              colors={[p.corMiolo, p.corValvula]}
              count={14}
              spread={150}
            />
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  const R = 50;
  const baseTubo = p.postoY - R - 6;
  const w = Math.round((baseTubo - p.tuboTopoY) / RAZAO_TUBO);

  const pParede = (i: number) =>
    interpolate(frame, [p.fTubosCrescem + i * 4, p.fTubosCrescem + i * 4 + 26], [0, 1], { ...clamp, easing: OUT });
  const nivel = interpolate(frame, [p.fTubosCrescem + 26, p.fEnchimentoPara], [0, p.enchimentoPct], {
    ...clamp,
    easing: OUT,
  });
  const yNivel = baseTubo - (baseTubo - p.tuboTopoY) * nivel;
  const pBracket = interpolate(frame, [p.fEnchimentoPara, p.fBracketsSnap], [0, 1], { ...clamp, easing: SNAP });
  const snap = interpolate(
    spring({ frame: frame - p.fBracketsSnap, fps, config: { damping: 9, mass: 0.5, stiffness: 240 } }),
    [0, 0.45, 1],
    [0, 0.05, 0],
    clamp,
  );

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ display: "block" }}>
        <defs>
          {hach}
          <radialGradient id="tc-flash2">
            <stop offset="0" stopColor={p.corBracket} stopOpacity={flash} />
            <stop offset="1" stopColor={p.corBracket} stopOpacity="0" />
          </radialGradient>
        </defs>
        <g opacity={fade} transform={`translate(${shakeX} ${shakeY}) translate(960 540) scale(${1 + pulse * 0.12 + snap}) translate(-960 -540)`}>
          {flash > 0.01 && <ellipse cx={960} cy={(p.tuboTopoY + baseTubo) / 2} rx={900} ry={480} fill="url(#tc-flash2)" />}

          <Trilho x1={160} x2={1760} y={p.trilhoY} marcasX={p.postosX} p={1} stroke={4} marcaH={26} />

          {p.postosX.map((x, i) => {
            const nasceF = p.fFormasNascem + i * 4;
            const pIn = interpolate(frame, [nasceF, nasceF + 10], [0, 1], { ...clamp, easing: SNAP });
            const pOut = 1 - interpolate(frame, [nasceF, nasceF + 8], [0, 1], clamp);
            const pulsa = frame >= p.fPipsPulsam;
            return (
              <g key={i}>
                <Traco x1={x - 22} y1={p.postoY + R} x2={x - 22} y2={p.trilhoY} w={3} cor={TRILHO.cor} linecap="butt" />
                <Traco x1={x + 22} y1={p.postoY + R} x2={x + 22} y2={p.trilhoY} w={3} cor={TRILHO.cor} linecap="butt" />

                <Tubo
                  x={x}
                  base={baseTubo}
                  topo={p.tuboTopoY}
                  w={w}
                  nivel={0}
                  cor={p.corTubo}
                  corMiolo={p.corMiolo}
                  idHach="tc-hach"
                  opacity={0.13 * (1 - Math.max(0, (pParede(i) - 0.85) / 0.15))}
                />
                <Tubo
                  x={x}
                  base={baseTubo}
                  topo={p.tuboTopoY}
                  w={w}
                  nivel={nivel}
                  p={pParede(i)}
                  cor={p.corTubo}
                  corMiolo={p.corMiolo}
                  idHach="tc-hach"
                />
                <Paquimetro x={x} yA={p.tuboTopoY + 4} yB={yNivel} w={w} p={pBracket} cor={p.corBracket} />

                {pOut > 0.02 && (
                  <Posto x={x} y={p.postoY} estado="aceso" forma="pip" r={R} d={60} corPip={p.corPosto} stroke={3} p={pOut} />
                )}
                {pIn > 0.02 && (
                  <Posto
                    x={x}
                    y={p.postoY}
                    estado={pulsa ? "pulsando" : "aceso"}
                    forma={p.formas[i] ?? "pip"}
                    fase={(frame / fps) * 0.6 + i * 0.28}
                    r={R}
                    d={60}
                    corPip={p.corPosto}
                    stroke={3}
                    p={pIn}
                  />
                )}
              </g>
            );
          })}

          <text
            x={p.rotuloXY[0]}
            y={p.rotuloXY[1]}
            textAnchor="middle"
            fontSize={p.rotuloPx}
            fontWeight={600}
            fill={KIN.paper}
            opacity={rotuloOp}
            style={{ fontFamily: SANS, letterSpacing: 2 }}
          >
            {p.rotulo}
          </text>
        </g>
      </svg>
      <div style={{ position: "absolute", left: 960, top: (p.tuboTopoY + baseTubo) / 2, width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame} colors={[p.corBracket, p.corPosto]} count={16} spread={180} />
      </div>
    </AbsoluteFill>
  );
};

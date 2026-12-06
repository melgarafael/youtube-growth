import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import {
  BERCO,
  ChassiSO,
  Fachada,
  Grafo,
  GRAFO,
  KitDefs,
  LOJA,
  No,
  POSE_CHASSI_LETREIRO,
  ScrimBerco,
  Tr,
  comprimentoPolilinha,
  pontoNaPolilinha,
} from "./kitEnxameLoja";

export const correnteEntraNaLojaSchema = z.object({
  durF: z.number().int().default(45),

  transparent: z.boolean().default(true),

  zonaX: z.number().default(0),
  zonaY: z.number().default(0),
  zonaW: z.number().default(440),
  zonaH: z.number().default(520),

  scrimOp: z.number().default(1),

  fDespeja: z.number().int().default(12),

  staggerF: z.number().default(1.7),

  descF: z.number().default(5),

  fCrava0: z.number().int().default(27),
  fCravaN: z.number().int().default(35),

  ordemNos: z.array(z.number()).default([2, 7, 8, 4, 3, 1, 5, 6, 0]),

  ordemPostos: z.array(z.number()).default([8, 5, 2, 7, 4, 1, 6, 3, 0]),

  escalaNo: z.number().default(0.68),

  blurMaxPx: z.number().default(6),

  derivaX: z.number().default(308),
  derivaY: z.number().default(381),

  fInterior: z.number().int().default(2),
  interiorF: z.number().int().default(8),

  quadBase: z.number().default(0.2),
  quadPico: z.number().default(0.55),

  fFiacao: z.number().int().default(26),
  fFiacaoFundo: z.number().int().default(35),
  fFiacaoFim: z.number().int().default(40),

  impactFrame: z.number().int().default(38),
  shake: z.number().default(4),
  pulse: z.number().default(0.05),
  ricochetN: z.number().int().default(12),
  ricochetSpread: z.number().default(26),

  aneisF: z.number().default(7),
  anelRaio: z.number().default(21),

  estaloF: z.number().default(4),

  estaloPortaTodos: z.boolean().default(false),

  velSinal: z.number().default(0.026),

  fadeEntradaF: z.number().int().default(5),

  fadeSaidaF: z.number().int().default(0),

  corCorpo: z.string().default(KIN.gold),
  corPulso: z.string().default(KIN.cyan),
  corNucleo: z.string().default(KIN.gold),
  corFaisca: z.string().default(KIN.paper),
  sw: z.number().default(3),
});

export const correnteEntraNaLojaDefaults = correnteEntraNaLojaSchema.parse({});

const ip = (f: number, a: number[], b: number[], easing?: (n: number) => number) =>
  interpolate(f, a, b, easing ? { ...clamp, easing } : clamp);

const c01 = (v: number) => Math.max(0, Math.min(1, v));

const NOS_BERCO = [...GRAFO.losango, ...GRAFO.novos].map((p) => ({
  x: p.x * POSE_CHASSI_LETREIRO.escala + POSE_CHASSI_LETREIRO.x,
  y: p.y * POSE_CHASSI_LETREIRO.escala + POSE_CHASSI_LETREIRO.y,
}));

const TRILHO_Y = 353 * POSE_CHASSI_LETREIRO.escala + POSE_CHASSI_LETREIRO.y;

const DESCE = Easing.bezier(0.3, 0, 0.7, 1);

export const MotionCorrenteEntraNaLoja: React.FC<
  z.infer<typeof correnteEntraNaLojaSchema>
> = ({
  durF, transparent, zonaX, zonaY, zonaW, zonaH, scrimOp,
  fDespeja, staggerF, descF, fCrava0, fCravaN, ordemNos, ordemPostos, escalaNo, blurMaxPx,
  derivaX, derivaY,
  fInterior, interiorF, quadBase, quadPico, fFiacao, fFiacaoFundo, fFiacaoFim,
  impactFrame, shake, pulse, ricochetN, ricochetSpread, aneisF, anelRaio,
  estaloF, estaloPortaTodos, velSinal,
  fadeEntradaF, fadeSaidaF, corCorpo, corPulso, corNucleo, corFaisca, sw,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const k = Math.min(zonaW / BERCO.w, zonaH / BERCO.h);

  const fadeIn = fadeEntradaF > 0 ? ip(frame, [0, fadeEntradaF], [0, 1], OUT) : 1;
  const fadeOut = fadeSaidaF > 0 ? ip(frame, [durF - fadeSaidaF, durF - 1], [1, 0], OUT) : 1;
  const fade = Math.min(fadeIn, fadeOut);

  const imp = useImpact(frame, fps, impactFrame, { shake, pulse, flashDur: 9 });

  const fila = Array.from({ length: 9 }, (_, i) => {
    const origem = NOS_BERCO[ordemNos[i] ?? i] ?? NOS_BERCO[0];
    const alvo = LOJA.postos[ordemPostos[i] ?? i] ?? LOJA.postos[0];
    const pts: [number, number][] = [
      [origem?.x ?? 220, origem?.y ?? 130],
      LOJA.rotaEntrada[0] as [number, number],
      LOJA.rotaEntrada[1] as [number, number],
      LOJA.rotaEntrada[2] as [number, number],
      [derivaX, derivaY],
      [alvo?.x ?? 220, alvo?.y ?? 381],
    ];
    const total = comprimentoPolilinha(pts);

    const d1 = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]);
    const d2 = Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1]);
    const d3 = Math.hypot(pts[3][0] - pts[2][0], pts[3][1] - pts[2][1]);
    const inicio = fDespeja + staggerF * i;
    const fPorta = inicio + descF;
    const crava = Math.max(fPorta + 2, fCrava0 + ((fCravaN - fCrava0) * i) / 8);

    const uPorta = (d1 + d2 + d3) / total;
    return {
      pts,
      inicio,
      crava,
      uPorta,
      fPorta,
      fTrilho: inicio + (d1 / (d1 + d2 + d3)) * descF,
    };
  });

  const emVoo = fila.map((n) => {
    const prog = (f: number) =>
      f < n.fPorta
        ? ip(f, [n.inicio, n.fPorta], [0, n.uPorta], DESCE)
        : ip(f, [n.fPorta, n.crava], [n.uPorta, 1], SUCK);
    const u = prog(frame);
    const uAnt = prog(frame - 1);
    const p = pontoNaPolilinha(n.pts, u);
    const pAnt = pontoNaPolilinha(n.pts, uAnt);
    const vel = Math.hypot(p.x - pAnt.x, p.y - pAnt.y);

    const nasc = ip(frame, [n.inicio, n.inicio + 4], [0, 1], SNAP);
    const absorve = ip(frame, [n.crava, n.crava + 3], [0, 1], SUCK);
    return {
      x: p.x,
      y: p.y,
      nasc: c01(nasc),
      escala: escalaNo * (1 - 0.88 * absorve),
      op: 1 - absorve,
      blur: Math.min(blurMaxPx, vel / 7),
      vivo: frame >= n.inicio - 1 && frame < n.crava + 4,
    };
  });

  const decai = (f0: number) => interpolate(frame - f0, [-1, 0, estaloF - 1], [0, 1, 0], clamp);
  const brilhoTrilho = Math.max(0, ...fila.map((n) => decai(n.fTrilho)));
  const brilhoPorta = estaloPortaTodos
    ? Math.max(0, ...fila.map((n) => decai(n.fPorta)))
    : Math.max(0, decai(fila[0]?.fPorta ?? 17));

  const postos = Array.from({ length: 9 }, (_, i) => {
    const pos = ordemPostos.indexOf(i);
    const n = fila[pos < 0 ? 0 : pos];
    return n ? c01(ip(frame, [n.crava, n.crava + 3], [0, 1], SNAP)) : 0;
  });

  const fiacao = ip(
    frame,
    [fFiacao, fFiacaoFundo, impactFrame, fFiacaoFim],
    [0, 0.64, 1.05, 1.25],
  );
  const interior = ip(frame, [fInterior, fInterior + interiorF], [0, 1], OUT);
  const quad = ip(frame, [impactFrame - 5, impactFrame], [quadBase, quadPico], OUT);

  const anel = interpolate(frame - impactFrame, [0, 1, aneisF], [0, 1, 0], clamp);
  const anelR = ip(frame, [impactFrame, impactFrame + aneisF], [3, anelRaio], OUT);

  const zonaT = `translate(${zonaX},${zonaY}) scale(${k})`;
  const respiraT =
    `translate(${LOJA.centro.x},${LOJA.centro.y}) scale(${1 + imp.pulse}) ` +
    `translate(${-LOJA.centro.x},${-LOJA.centro.y})`;
  const sinal = (frame * velSinal) % 1;
  const flash = imp.flash * fade;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <div
        style={{
          position: "absolute",
          left: zonaX,
          top: zonaY,
          width: BERCO.w,
          height: BERCO.h,
          transform: `scale(${k})`,
          transformOrigin: "0 0",
          pointerEvents: "none",
        }}
      >
        <ScrimBerco op={fade * scrimOp} />

        {flash > 0.004 ? (
          <div
            style={{
              position: "absolute",
              left: 0,
              top: LOJA.interior.y - 90,
              width: BERCO.w,
              height: 340,
              background:
                `radial-gradient(46% 44% at ${LOJA.centro.x}px ${derivaY - LOJA.interior.y + 90}px, ` +
                `rgba(255,255,255,${flash * 0.95}), rgba(77,208,225,${flash * 0.46}) 46%, transparent 74%)`,
              mixBlendMode: "screen",
            }}
          />
        ) : null}

        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: LOJA.centro.x * 2,
            height: derivaY * 2,
            opacity: fade,
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={impactFrame}
            colors={[corPulso, corCorpo]}
            count={ricochetN}
            spread={ricochetSpread}
          />
        </div>
      </div>

      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <KitDefs />

        <g transform={`translate(${imp.shakeX},${imp.shakeY})`}>
          <g transform={zonaT} opacity={fade}>
            <g transform={respiraT}>
              <Fachada
                pecas={[1, 1, 1, 1]}
                acesa={0}
                interior={interior}
                quadrantes={[quad, quad, quad, quad]}
                fiacao={fiacao}
                postos={postos}
                sombra={0}
                cor={corCorpo}
                sw={sw}
              />

              {brilhoPorta > 0.02 ? (
                <g opacity={brilhoPorta}>
                  <Tr
                    d={`M ${LOJA.porta.x} ${LOJA.porta.y + LOJA.porta.h} L ${LOJA.porta.x} ${LOJA.porta.y} ` +
                      `L ${LOJA.porta.x + LOJA.porta.w} ${LOJA.porta.y} ` +
                      `L ${LOJA.porta.x + LOJA.porta.w} ${LOJA.porta.y + LOJA.porta.h}`}
                    cor={corFaisca}
                    sw={sw * 1.1}
                    op={0.85}
                    halo={5}
                  />
                </g>
              ) : null}

              <g transform={`translate(${POSE_CHASSI_LETREIRO.x},${POSE_CHASSI_LETREIRO.y}) scale(${POSE_CHASSI_LETREIRO.escala})`}>
                <ChassiSO
                  fecha={1}
                  barramento={1}
                  baias={[1, 1, 1, 1, 1]}
                  trilho={1}
                  aceso={1 + brilhoTrilho * 0.5 + imp.pulse * 2}
                  cor={corCorpo}
                  sw={sw}
                />
                <Grafo
                  abertura={1}
                  arestas={[1, 1, 1, 1]}
                  replicas={[1, 1, 1, 1, 1]}
                  sinal={sinal}
                  cor={corPulso}
                  corNucleo={corNucleo}
                />
              </g>

              {brilhoTrilho > 0.02 ? (
                <g opacity={brilhoTrilho}>
                  <Tr
                    d={`M ${LOJA.rotaEntrada[0][0] - 30} ${TRILHO_Y} L ${LOJA.rotaEntrada[0][0] + 30} ${TRILHO_Y}`}
                    cor={corPulso}
                    sw={sw * 1.2}
                    op={0.9}
                    halo={5}
                  />
                </g>
              ) : null}

              {anel > 0.02 ? (
                <g opacity={anel}>
                  {LOJA.postos.map((p, i) => (
                    <circle
                      key={`a${i}`}
                      cx={p.x}
                      cy={p.y}
                      r={anelR}
                      fill="none"
                      stroke={corPulso}
                      strokeOpacity={0.85}
                      strokeWidth={2.6}
                    />
                  ))}
                </g>
              ) : null}

              {emVoo.map((n, i) =>
                !n.vivo || n.op <= 0.02 ? null : (
                  <g
                    key={i}
                    transform={`translate(${n.x},${n.y}) scale(${n.escala})`}
                    opacity={n.op}
                    style={n.blur > 0.06 ? { filter: `blur(${n.blur}px)` } : undefined}
                  >
                    <No x={0} y={0} nasc={n.nasc} fase={i * 0.7} cor={corPulso} corNucleo={corNucleo} />
                  </g>
                ),
              )}
            </g>
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

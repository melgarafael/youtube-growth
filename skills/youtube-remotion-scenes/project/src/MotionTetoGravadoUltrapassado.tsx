import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SUCK, useImpact } from "./fx";
import { useFade } from "./kitAgenda";
import { Caixa, FlashLocal, Palco, parseCaixa, Placa } from "./zonaAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const CAIXA_PADRAO: Caixa = [0, 0, 440, 520];

const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const tetoGravadoUltrapassadoSchema = z.object({
  durF: z.number().default(96),
  impactFrame: z.number().default(31),
  transparent: z.boolean().default(true),

  anchor: z.string().default("0,0,440,520"),

  rotuloTeto: z.string().default("10 bilhões"),

  rotuloHoje: z.string().default("50"),
  corpoTeto: z.number().default(38),
  corpoHoje: z.number().default(72),

  cxTrilho: z.number().default(350),

  larguraTrilho: z.number().default(100),

  larguraColuna: z.number().default(56),
  baseY: z.number().default(508),
  topoY: z.number().default(46),

  fracTeto: z.number().default(0.18),

  fracHoje: z.number().default(0.9),

  tick: z.number().default(24),

  fTrilho: z.number().default(3),
  fTrilhoFim: z.number().default(14),
  fSulco1: z.number().default(5),
  fRotulo1: z.number().default(8),
  fColuna: z.number().default(12),
  fChegaSulco: z.number().default(22),

  fHesita: z.number().default(2),

  fCota: z.number().default(39),

  scrimRotulo: z.number().default(0.72),
  margemScrim: z.number().default(12),
  featherScrim: z.number().default(11),

  corTrilho: z.string().default(KIN.gold),
  corGrao: z.string().default(KIN.cyan),
  corFundo: z.string().default("#0B0D12"),
  opacidadeTrilho: z.number().default(0.9),
  graosPorLinha: z.number().default(3),
  passoGrao: z.number().default(13),
  shake: z.number().default(3),
  ricochetN: z.number().default(10),
  fadeSaidaF: z.number().default(10),
});
type Props = z.infer<typeof tetoGravadoUltrapassadoSchema>;
export const tetoGravadoUltrapassadoDefaults: Props = tetoGravadoUltrapassadoSchema.parse({});

export const MotionTetoGravadoUltrapassado: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);
  const fade = useFade(p.durF, p.fadeSaidaF);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, { shake: p.shake });

  const RX0 = p.cxTrilho - p.larguraTrilho / 2;
  const RX1 = p.cxTrilho + p.larguraTrilho / 2;
  const CX0 = p.cxTrilho - p.larguraColuna / 2;
  const CX1 = p.cxTrilho + p.larguraColuna / 2;
  const H = p.baseY - p.topoY;
  const yTeto = p.baseY - p.fracTeto * H;
  const yHoje = p.baseY - p.fracHoje * H;
  const cotaX = RX0 - p.tick;
  const lblRight = cotaX - 24;
  const fadeTopo = 28;

  const topoTrilho = interpolate(frame, [p.fTrilho, p.fTrilhoFim], [p.baseY, p.topoY], {
    ...clamp,
    easing: OUT,
  });
  const trilhoVivo = frame >= p.fTrilho;

  const fPassa = p.fChegaSulco + p.fHesita;
  const topoEm = (f: number) => {
    const a = interpolate(f, [p.fColuna, p.fChegaSulco], [p.baseY, yTeto], { ...clamp, easing: SUCK });
    const b = interpolate(f, [fPassa, p.impactFrame], [yTeto, yHoje], { ...clamp, easing: SUCK });
    return f < fPassa ? a : b;
  };

  const respiro = frame >= p.fCota ? Math.sin((frame - p.fCota) / 13) * 2.6 : 0;

  const yTopo = topoEm(frame) - pulse * 88 + respiro;
  const vel = Math.abs(topoEm(frame) - topoEm(frame - 1));
  const borrao = Math.min(1, vel / 26);

  const gravaTeto = interpolate(frame, [p.fSulco1, p.fSulco1 + 6], [0, 1], { ...clamp, easing: OUT });
  const gravaHoje = interpolate(frame, [p.impactFrame - 4, p.impactFrame], [0, 1], {
    ...clamp,
    easing: OUT,
  });

  const recuo = interpolate(frame, [fPassa, fPassa + 10], [1, 0.62], clamp);

  const cota = interpolate(frame, [p.fCota, p.fCota + 14], [0, 1], { ...clamp, easing: OUT });

  const entraTeto = interpolate(frame, [p.fRotulo1, p.fRotulo1 + 8], [0, 1], { ...clamp, easing: OUT });
  const entraHoje = interpolate(frame, [p.impactFrame - 3, p.impactFrame + 5], [0, 1], {
    ...clamp,
    easing: OUT,
  });
  const escalaHoje = 0.72 + 0.28 * entraHoje + pulse * 0.55;

  const nCols = Math.max(1, Math.round(p.graosPorLinha));
  const gapG = 5;
  const gw = (p.larguraColuna - 8 - (nCols - 1) * gapG) / nCols;
  const nRows = Math.max(1, Math.floor((p.baseY - 9 - (p.topoY + 4)) / p.passoGrao));

  const graos: { x: number; y: number; w: number; h: number; op: number }[] = [];
  for (let r = 0; r < nRows; r++) {
    const y = p.baseY - 9 - r * p.passoGrao;
    for (let c = 0; c < nCols; c++) {
      const i = r * nCols + c;
      const jx = (rnd(i) - 0.5) * 3.4;
      const x = CX0 + 4 + c * (gw + gapG) + jx;

      const prof = interpolate(y - yTopo, [0, 260], [1, 0.72], clamp);
      const op = interpolate(y - yTopo, [-5, 9], [0, 1], clamp) * (0.76 + rnd(i + 91) * 0.24) * prof;
      if (op > 0.015) graos.push({ x, y, w: gw - Math.abs(jx), h: 6 + rnd(i + 17) * 3, op });
    }
  }

  const larg = (t: string, corpo: number, k: number) => t.length * corpo * k;
  const boxTeto = { w: larg(p.rotuloTeto, p.corpoTeto, 0.5), h: p.corpoTeto * 1.12 };
  const boxHoje = { w: larg(p.rotuloHoje, p.corpoHoje, 0.62), h: p.corpoHoje * 0.9 };
  const yLblHoje = yHoje + 13;
  const padScrim = p.margemScrim + p.featherScrim * 2.44;

  const opTeto =
    fade * entraTeto * interpolate(frame, [p.impactFrame, p.impactFrame + 6], [1, 0.84], clamp);

  const Traco: React.FC<{
    x1: number; y1: number; x2: number; y2: number; w: number; cor: string; op?: number;
  }> = ({ x1, y1, x2, y2, w, cor, op = 1 }) =>
    op <= 0.01 ? null : (
      <g opacity={op} strokeLinecap="round">
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#05070B" strokeWidth={w + 8} opacity={0.9} />
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={cor} strokeWidth={w + 7} opacity={0.22} />
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={cor} strokeWidth={w} />
      </g>
    );

  const Sulco: React.FC<{ y: number; g: number; escala: number; op: number; peso: number }> = ({
    y, g, escala, op, peso,
  }) => {
    if (g <= 0.01 || op <= 0.01) return null;
    const t = p.tick * escala;
    const x0 = RX0 - t;
    const x1 = RX1 + t;
    return (
      <g
        opacity={op}
        transform={`translate(${p.cxTrilho} ${y}) scale(${g} 1) translate(${-p.cxTrilho} ${-y})`}
      >
        <Traco x1={x0} y1={y} x2={x1} y2={y} w={peso} cor={p.corTrilho} />
        <line
          x1={x0 + 12}
          y1={y + peso * 0.9 + 4}
          x2={x1 - 12}
          y2={y + peso * 0.9 + 4}
          stroke={p.corTrilho}
          strokeWidth={1.8}
          opacity={0.42}
        />
        {[x0, x1].map((x, k) => (
          <Traco key={k} x1={x} y1={y - 13} x2={x} y2={y + 13} w={peso - 1} cor={p.corTrilho} />
        ))}
      </g>
    );
  };

  const foco: [number, number, number, number] = [0, 0, caixa[2] - caixa[0], caixa[3] - caixa[1]];
  const impX = caixa[0] + p.cxTrilho;
  const impY = caixa[1] + yHoje;
  const boxW = caixa[2] - caixa[0];
  const boxH = caixa[3] - caixa[1];

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Palco caixa={caixa} foco={foco} intensity={0} contido scrimOp={0} shakeX={shakeX} shakeY={shakeY}>
        <defs>
          <GlowDefs id="b106-glow-forte" std={6} />
          <linearGradient id="b106-streak" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.corGrao} stopOpacity={0} />
            <stop offset="100%" stopColor={p.corGrao} stopOpacity={0.55} />
          </linearGradient>
          <linearGradient
            id="b106-fade-topo"
            gradientUnits="userSpaceOnUse"
            x1={0}
            y1={p.topoY}
            x2={0}
            y2={p.topoY + fadeTopo}
          >
            <stop offset="0%" stopColor="#fff" stopOpacity={0} />
            <stop offset="100%" stopColor="#fff" stopOpacity={1} />
          </linearGradient>
          <mask id="b106-mask-topo" maskUnits="userSpaceOnUse" x={0} y={0} width={boxW} height={boxH}>
            <rect x={0} y={p.topoY} width={boxW} height={fadeTopo} fill="url(#b106-fade-topo)" />
            <rect x={0} y={p.topoY + fadeTopo} width={boxW} height={boxH} fill="#fff" />
          </mask>
        </defs>

        {trilhoVivo && (
          <g opacity={fade}>
            <g mask="url(#b106-mask-topo)">
              <rect
                x={RX0}
                y={topoTrilho}
                width={p.larguraTrilho}
                height={Math.max(0, p.baseY - topoTrilho)}
                fill={p.corFundo}
                opacity={p.opacidadeTrilho}
              />
              {Array.from({ length: 11 }, (_, i) => {
                const y = p.baseY - ((i + 1) * H) / 12;
                if (y < topoTrilho) return null;
                const longo = (i + 1) % 3 === 0;
                const c = longo ? 15 : 9;
                return (
                  <g key={i} stroke={p.corTrilho} strokeWidth={longo ? 2.6 : 1.8} opacity={longo ? 0.62 : 0.4}>
                    <line x1={RX0 + 5} y1={y} x2={RX0 + 5 + c} y2={y} />
                    <line x1={RX1 - 5} y1={y} x2={RX1 - 5 - c} y2={y} />
                  </g>
                );
              })}
              <Traco x1={RX0 + 3} y1={topoTrilho} x2={RX0 + 3} y2={p.baseY} w={5} cor={p.corTrilho} />
              <Traco x1={RX1 - 3} y1={topoTrilho} x2={RX1 - 3} y2={p.baseY} w={5} cor={p.corTrilho} />
              <line x1={CX0 - 3} y1={Math.max(topoTrilho, p.topoY)} x2={CX0 - 3} y2={p.baseY}
                    stroke={p.corTrilho} strokeWidth={1.8} opacity={0.34} />
              <line x1={CX1 + 3} y1={Math.max(topoTrilho, p.topoY)} x2={CX1 + 3} y2={p.baseY}
                    stroke={p.corTrilho} strokeWidth={1.8} opacity={0.34} />
            </g>

            {frame >= p.fColuna && (
              <g>
                {borrao > 0.06 && (
                  <rect
                    x={CX0 + 3}
                    y={Math.max(p.topoY, yTopo - vel * 1.5)}
                    width={p.larguraColuna - 6}
                    height={Math.max(0, yTopo - Math.max(p.topoY, yTopo - vel * 1.5))}
                    fill="url(#b106-streak)"
                    opacity={borrao}
                  />
                )}
                {graos.map((g, i) => (
                  <rect key={i} x={g.x} y={g.y} width={g.w} height={g.h} rx={3} fill={p.corGrao} opacity={g.op} />
                ))}
                <g strokeLinecap="round">
                  <line x1={CX0 + 2} y1={yTopo} x2={CX1 - 2} y2={yTopo} stroke={p.corGrao} strokeWidth={12} opacity={0.24} />
                  <line x1={CX0 + 2} y1={yTopo} x2={CX1 - 2} y2={yTopo} stroke={p.corGrao} strokeWidth={5} />
                </g>
              </g>
            )}

            <Sulco y={yTeto} g={gravaTeto} escala={recuo} op={0.55 + 0.45 * recuo} peso={4.5} />
            <Sulco y={yHoje} g={gravaHoje} escala={1} op={1} peso={6.5} />
            {flash > 0.02 && (
              <line
                x1={RX0 - p.tick}
                y1={yHoje}
                x2={RX1 + p.tick}
                y2={yHoje}
                stroke="#FFF3D6"
                strokeWidth={7}
                strokeLinecap="round"
                opacity={Math.min(1, flash * 2.2)}
              />
            )}

            <Traco x1={RX0 - 14} y1={p.baseY} x2={RX1 + 14} y2={p.baseY} w={6} cor={p.corTrilho} />
          </g>
        )}

        {cota > 0.01 && (
          <g opacity={fade}>
            <Traco
              x1={cotaX}
              y1={yHoje}
              x2={cotaX}
              y2={yHoje + (yTeto - yHoje) * cota}
              w={4.5}
              cor={p.corTrilho}
            />
            {cota > 0.98 && (
              <line x1={cotaX} y1={yTeto} x2={RX0} y2={yTeto} stroke={p.corTrilho} strokeWidth={2}
                    opacity={0.5} />
            )}
            {cota > 0.88 &&
              [
                [yHoje, 1],
                [yTeto, -1],
              ].map(([y, s], k) => (
                <polyline
                  key={k}
                  points={`${cotaX - 10},${y + 18 * s} ${cotaX},${y + 3 * s} ${cotaX + 10},${y + 18 * s}`}
                  fill="none"
                  stroke={p.corTrilho}
                  strokeWidth={3.4}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              ))}
          </g>
        )}

        {p.rotuloTeto !== "" && (
          <g>
            <Placa
              id="b106-p1"
              x={lblRight - boxTeto.w - padScrim}
              y={yTeto - boxTeto.h / 2 - padScrim}
              w={boxTeto.w + 2 * padScrim}
              h={boxTeto.h + 2 * padScrim}
              opacity={p.scrimRotulo * opTeto}
              feather={p.featherScrim}
            />
            <text
              x={lblRight}
              y={yTeto}
              textAnchor="end"
              dominantBaseline="central"
              fontFamily={SANS}
              fontWeight={600}
              fontSize={p.corpoTeto}
              fill={p.corTrilho}
              opacity={opTeto}
              letterSpacing={0.4}
              stroke="#05070B"
              strokeWidth={7}
              paintOrder="stroke"
              strokeLinejoin="round"
            >
              {p.rotuloTeto}
            </text>
          </g>
        )}

        {p.rotuloHoje !== "" && entraHoje > 0.01 && (
          <g>
            <Placa
              id="b106-p2"
              x={lblRight - boxHoje.w - padScrim}
              y={yLblHoje - boxHoje.h / 2 - padScrim}
              w={boxHoje.w + 2 * padScrim}
              h={boxHoje.h + 2 * padScrim}
              opacity={p.scrimRotulo * fade * entraHoje}
              feather={p.featherScrim}
            />
            <g
              transform={`translate(${lblRight} ${yLblHoje}) scale(${escalaHoje}) translate(${-lblRight} ${-yLblHoje})`}
            >
              <text
                x={lblRight}
                y={yLblHoje}
                textAnchor="end"
                dominantBaseline="central"
                fontFamily={SANS}
                fontWeight={800}
                fontSize={p.corpoHoje}
                fill={p.corTrilho}
                opacity={fade * entraHoje}
                letterSpacing={1}
                stroke="#05070B"
                strokeWidth={9}
                paintOrder="stroke"
                strokeLinejoin="round"
                filter="url(#b106-glow-forte)"
              >
                {p.rotuloHoje}
              </text>
            </g>
          </g>
        )}
      </Palco>

      <div
        style={{
          position: "absolute",
          left: caixa[0],
          top: caixa[1],
          width: boxW,
          height: boxH,
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        <FlashLocal
          x={impX - caixa[0]}
          y={impY - caixa[1]}
          r={128}
          opacity={Math.min(1, flash * 1.9) * fade}
          color={p.corTrilho}
        />
        <div
          style={{
            position: "absolute",
            left: impX - caixa[0],
            top: impY - caixa[1],
            width: 0,
            height: 0,
            opacity: fade,
          }}
        >
          <Ricochet
            frame={frame}
            fps={fps}
            impactFrame={p.impactFrame}
            colors={[p.corTrilho, p.corGrao]}
            count={p.ricochetN}
            spread={24}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

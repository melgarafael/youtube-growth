import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { useFade } from "./kitAgenda";
import { Caixa, FlashLocal, Palco, parseCaixa } from "./zonaAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const CAIXA_PADRAO: Caixa = [1130, 280, 1880, 880];

const ZW = 750;
const N = 8;
const CELL_W = 60;
const GAP = 8;
const BAR_H = 140;
const CAP_W = 118;
const CAP_GAP = 16;
const CELLS_W = N * CELL_W + (N - 1) * GAP;
const REGUA_W = CAP_W + CAP_GAP + CELLS_W;
const CAP_X = (ZW - REGUA_W) / 2;
const CELLS_X = CAP_X + CAP_W + CAP_GAP;
const celulaX = (i: number) => CELLS_X + i * (CELL_W + GAP);
const Y_UNICA = 230;
const Y_TOPO = 96;
const Y_BAIXO = 336;

export const ramEngolidaSchema = z.object({
  durF: z.number().default(150),
  impactFrame: z.number().default(78),
  transparent: z.boolean().default(true),
  anchor: z.string().default("1130,280,1880,880"),
  scrim: z.number().default(0.85),

  rotuloBloco: z.string().default("4GB"),

  rotuloRam: z.string().default("RAM"),
  corpoBloco: z.number().default(58),
  corpoRam: z.number().default(44),
  celulas: z.number().default(N),

  engolidas: z.number().default(4),

  engolidasVps: z.number().default(1.5),
  fBloco: z.number().default(12),
  fFimIncha: z.number().default(58),
  fSobra: z.number().default(53),
  fSegundaRegua: z.number().default(102),
  staggerCelula: z.number().default(2),
  corRegua: z.string().default(KIN.gold),
  corBloco: z.string().default(KIN.cyan),
  corSobra: z.string().default(KIN.red),
  corMorta: z.string().default(KIN.grid),
  corFundo: z.string().default("#0B0D12"),
  opacidadeFundo: z.number().default(0.92),
  shake: z.number().default(3),
  ricochetN: z.number().default(12),
  fadeSaidaF: z.number().default(6),
});
type Props = z.infer<typeof ramEngolidaSchema>;
export const ramEngolidaDefaults: Props = ramEngolidaSchema.parse({});

export const MotionRamEngolida: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);
  const fade = useFade(p.durF, p.fadeSaidaF);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, { shake: p.shake });

  const n = Math.max(1, Math.round(p.celulas));

  const entra = (i: number) =>
    interpolate(frame, [i * p.staggerCelula, i * p.staggerCelula + 6], [0, 1], { ...clamp, easing: OUT });

  const incha = interpolate(frame, [p.fBloco, p.fFimIncha], [0, 1], { ...clamp, easing: SUCK });
  const larguraDe = (cels: number) => cels * CELL_W + Math.max(0, Math.ceil(cels) - 1) * GAP;
  const larguraCheia = larguraDe(p.engolidas);
  const larguraAgora = interpolate(incha, [0, 1], [CELL_W * 0.34, larguraCheia]);
  const nasceBloco = interpolate(frame, [p.fBloco, p.fBloco + 6], [0, 1], { ...clamp, easing: OUT });

  const inchaAnt = interpolate(frame - 1, [p.fBloco, p.fFimIncha], [0, 1], { ...clamp, easing: SUCK });
  const vel = Math.abs(incha - inchaAnt) * larguraCheia;
  const borrao = Math.min(1, vel / 9);

  const bordaBloco = CELLS_X + larguraAgora;
  const morta = (i: number) => bordaBloco >= celulaX(i) + CELL_W * 0.5;

  const sobraOp = interpolate(frame - p.fSobra, [0, 5], [0, 1], clamp);
  const pisca = interpolate(frame - p.fSobra, [0, 4, 9, 14], [0, 1, 1, 0.55], clamp);

  const sobe = spring({ frame: frame - p.fSegundaRegua, fps, config: { damping: 14, mass: 0.6, stiffness: 170 } });
  const y1 = interpolate(sobe, [0, 1], [Y_UNICA, Y_TOPO], { ...clamp, easing: SNAP });
  const entra2 = (i: number) =>
    spring({ frame: frame - p.fSegundaRegua - 6 - i * 2, fps, config: { damping: 15, mass: 0.42, stiffness: 240 } });
  const y2 = (i: number) => interpolate(entra2(i), [0, 1], [Y_BAIXO + 190, Y_BAIXO], clamp);
  const viva2 = frame >= p.fSegundaRegua;
  const larguraVps = larguraDe(p.engolidasVps);

  const respiro = (i: number) => 0.10 + 0.06 * Math.sin(frame / 21 + i * 0.9);

  const Celula: React.FC<{ x: number; y: number; e: number; estado: "viva" | "morta" | "acesa"; i: number }> =
    ({ x, y, e, estado, i }) => {
      if (e <= 0) return null;
      const cx = x + CELL_W / 2, cy = y + BAR_H / 2;
      const cor = estado === "morta" ? p.corMorta : p.corRegua;
      return (
        <g opacity={e}
           transform={`translate(${cx} ${cy}) scale(${interpolate(e, [0, 1], [0.6, 1], clamp)}) translate(${-cx} ${-cy})`}>
          <rect x={x} y={y} width={CELL_W} height={BAR_H} rx={5}
                fill={p.corFundo} opacity={p.opacidadeFundo} />
          {estado === "acesa" && (
            <rect x={x + 5} y={y + 5} width={CELL_W - 10} height={BAR_H - 10} rx={3}
                  fill={p.corRegua} opacity={0.22 + 0.05 * Math.sin(frame / 17 + i)} />
          )}
          {estado === "viva" && (
            <g stroke={p.corRegua} strokeWidth={2} opacity={respiro(i)}>
              <line x1={x + 8} y1={y + BAR_H - 8} x2={x + CELL_W - 8} y2={y + BAR_H - 8 - (CELL_W - 16)} />
              <line x1={x + 8} y1={y + BAR_H - 54} x2={x + CELL_W - 8} y2={y + BAR_H - 54 - (CELL_W - 16)} />
            </g>
          )}
          <rect x={x} y={y} width={CELL_W} height={BAR_H} rx={5}
                fill="none" stroke={cor} strokeWidth={3} opacity={estado === "morta" ? 0.5 : 1} />
        </g>
      );
    };

  const Plaqueta: React.FC<{ y: number; e: number }> = ({ y, e }) =>
    e <= 0 ? null : (
      <g opacity={e}>
        <rect x={CAP_X} y={y} width={CAP_W} height={BAR_H} rx={5}
              fill={p.corFundo} opacity={p.opacidadeFundo} />
        <rect x={CAP_X} y={y} width={CAP_W} height={BAR_H} rx={5}
              fill="none" stroke={p.corRegua} strokeWidth={3} />
        {p.rotuloRam !== "" && (
          <text x={CAP_X + CAP_W / 2} y={y + BAR_H / 2} textAnchor="middle" dominantBaseline="central"
                fontFamily={SANS} fontWeight={800} fontSize={p.corpoRam} fill={p.corRegua}
                letterSpacing={1.5} stroke="#05070B" strokeWidth={5} paintOrder="stroke"
                strokeLinejoin="round">
            {p.rotuloRam}
          </text>
        )}
      </g>
    );

  const larguraDoRotulo = (r: string) => r.length * p.corpoBloco * 0.62;
  const Bloco: React.FC<{ y: number; w: number; rotulo: string; e: number }> = ({ y, w, rotulo, e }) => {
    if (e <= 0 || w <= 0) return null;
    const opRotulo = interpolate(
      w, [larguraDoRotulo(rotulo) + 24, larguraDoRotulo(rotulo) + 64], [0, 1], clamp);
    return (
      <g opacity={e}>
        <rect x={CELLS_X} y={y} width={w} height={BAR_H} rx={5} fill="#05070B" />
        <rect x={CELLS_X} y={y} width={w} height={BAR_H} rx={5} fill={p.corBloco} opacity={0.24} />
        {[0.28, 0.52, 0.76].map((t, k) => (
          <line key={k} x1={CELLS_X + 6} y1={y + BAR_H * t} x2={CELLS_X + w - 6} y2={y + BAR_H * t}
                stroke={p.corBloco} strokeWidth={2} opacity={0.35} />
        ))}
        <rect x={CELLS_X} y={y} width={w} height={BAR_H} rx={5}
              fill="none" stroke={p.corBloco} strokeWidth={4} />
        {rotulo !== "" && opRotulo > 0.01 && (
          <text opacity={opRotulo}
                x={CELLS_X + w / 2} y={y + BAR_H / 2} textAnchor="middle" dominantBaseline="central"
                fontFamily={SANS} fontWeight={800} fontSize={p.corpoBloco} fill={KIN.paper}
                letterSpacing={1} stroke="#05070B" strokeWidth={6} paintOrder="stroke"
                strokeLinejoin="round">
            {rotulo}
          </text>
        )}
      </g>
    );
  };

  const escalaPico = 1 + pulse * 0.9;

  const duasReguas = p.fSegundaRegua < p.durF;
  const foco: [number, number, number, number] = duasReguas
    ? [(ZW - 394) / 2, 6, 394, 560]
    : [CAP_X, Y_UNICA - 90, REGUA_W, BAR_H + 180];
  const impactoAbs = { x: caixa[0] + CELLS_X + larguraCheia, y: caixa[1] + Y_UNICA + BAR_H / 2 };

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Palco caixa={caixa} foco={foco} intensity={p.scrim} margem={[0, 0]} contido
             scrimOp={interpolate(frame, [0, 8], [0, 1], clamp) * fade} shakeX={shakeX} shakeY={shakeY}>
        <g opacity={fade}>
          <Plaqueta y={y1} e={entra(0)} />
          {Array.from({ length: n }, (_, i) => (
            <Celula key={i} i={i} x={celulaX(i)} y={y1} e={entra(i)}
                    estado={morta(i) ? "morta" : "viva"} />
          ))}
          {sobraOp > 0 && Array.from({ length: n }, (_, i) =>
            morta(i) ? null : (
              <rect key={i} x={celulaX(i) - 3} y={y1 - 3} width={CELL_W + 6} height={BAR_H + 6} rx={7}
                    fill="none" stroke={p.corSobra} strokeWidth={2.5} opacity={sobraOp * pisca} />
            ))}
          <g transform={`translate(${CELLS_X + larguraAgora / 2} ${y1 + BAR_H / 2}) scale(${escalaPico}) translate(${-(CELLS_X + larguraAgora / 2)} ${-(y1 + BAR_H / 2)})`}>
            {borrao > 0.08 && [2, 1].map((k) => (
              <g key={k} opacity={0.16 * borrao}>
                <Bloco y={y1} w={Math.max(0, larguraAgora - vel * 1.5 * k)} rotulo="" e={nasceBloco} />
              </g>
            ))}
            <Bloco y={y1} w={larguraAgora} rotulo={p.rotuloBloco} e={nasceBloco} />
          </g>
        </g>

        {viva2 && (
          <g opacity={fade}>
            <Plaqueta y={y2(0)} e={interpolate(entra2(0), [0, 0.3], [0, 1], clamp)} />
            {Array.from({ length: n }, (_, i) => (
              <Celula key={i} i={i + 40} x={celulaX(i)} y={y2(i)}
                      e={interpolate(entra2(i), [0, 0.3], [0, 1], clamp)} estado="acesa" />
            ))}
            <Bloco y={y2(0)} w={larguraVps} rotulo=""
                   e={interpolate(entra2(0), [0, 0.3], [0, 1], clamp)} />
          </g>
        )}
      </Palco>

      <div style={{ position: "absolute", left: impactoAbs.x, top: impactoAbs.y, width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame} colors={[p.corBloco, p.corRegua]}
                  count={p.ricochetN} spread={130} />
      </div>
      <FlashLocal x={impactoAbs.x} y={impactoAbs.y} r={230} opacity={flash * fade} color={p.corBloco} />
    </AbsoluteFill>
  );
};

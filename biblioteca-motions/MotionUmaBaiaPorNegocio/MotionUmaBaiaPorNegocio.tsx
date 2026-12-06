import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, SUCK, SNAP, Ricochet } from "./fx";
import { ScrimBox } from "./scrimBox";
import { CS, swDaPose, respiro } from "./chassiSoVendas";
import { ROTEADOR, TILE, AGENTES, Roteador, Tile, TimeDefs, glow } from "./timeAgencia";
import { Glifo } from "./glifosV2";

const ESP = { x: 1560, y0: 128, y1: 584, w: 6 };

const BERCO = { x: 1590, y: 230, w: 280, h: 180 };
const CHANFRO = (BERCO.w * CS.carc.ch) / CS.carc.w;

const SLOT_H = 110;
const SLOT_CY = [200, 320, 440] as const;
const ROT = { cx: ESP.x, cy: 112, esc: 0.75 };
const TILE_ESC = 64 / TILE.tam;
const TILE_CX = 1524;
const BRACO_X1 = 1650;

const POSE_LOCAL = { cx: 0, cy: 0, escala: 1, rot: 0 as 0 };
const SW = swDaPose(POSE_LOCAL, 2.6);

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (t: number, f: (x: number) => number) => f(c01(t));

const GLIFOS: { nome: string; x: number; y: number }[] = [
  { nome: "calendario", x: 1512, y: 150 },
  { nome: "gradedias", x: 1628, y: 115 },
  { nome: "sino", x: 1745, y: 158 },
  { nome: "local", x: 1858, y: 118 },
  { nome: "chave", x: 1672, y: 205 },
  { nome: "documento", x: 1512, y: 470 },
  { nome: "carrinho", x: 1630, y: 545 },
  { nome: "etiquetapreco", x: 1748, y: 462 },
  { nome: "caixa", x: 1862, y: 540 },
];
const GLIFO_TAM = 58;

const MIOLO_REC = 0.88;

type Miolo = "agenda" | "imoveis" | "produtos";
const MB = { w: 240, h: 120 };

const MioloArte: React.FC<{ tipo: Miolo; cor: string; sw: number; p: number }> = ({ tipo, cor, sw, p }) => {
  const base = { fill: "none", stroke: cor, strokeWidth: sw, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (tipo === "agenda") {

    const col = MB.w / 7;
    return (
      <g {...base}>
        <rect x={0} y={0} width={MB.w} height={MB.h} rx={6} />
        {Array.from({ length: 6 }, (_, i) => (
          <line key={i} x1={col * (i + 1)} y1={0} x2={col * (i + 1)} y2={MB.h} opacity={0.85} />
        ))}
        <line x1={0} y1={26} x2={MB.w} y2={26} />
        <line x1={0} y1={57} x2={MB.w} y2={57} opacity={0.6} />
        <line x1={0} y1={88} x2={MB.w} y2={88} opacity={0.6} />
        <rect x={col * 1 + 5} y={31} width={col - 10} height={21} rx={4} fill={cor} fillOpacity={0.9 * p} stroke="none" />
        <rect x={col * 4 + 5} y={62} width={col - 10} height={21} rx={4} fill={cor} fillOpacity={0.9 * p} stroke="none" />
      </g>
    );
  }
  if (tipo === "imoveis") {

    const cw = 70, gap = 15, x0 = (MB.w - (cw * 3 + gap * 2)) / 2;
    return (
      <g {...base}>
        {[0, 1, 2].map((i) => {
          const x = x0 + i * (cw + gap);
          return (
            <g key={i}>
              <polyline points={`${x - 4},${44} ${x + cw / 2},${12} ${x + cw + 4},${44}`} />
              <rect x={x + 5} y={44} width={cw - 10} height={64} rx={4} />
              <rect x={x + 14} y={82} width={cw - 28} height={17} rx={4} opacity={0.95} />
            </g>
          );
        })}
      </g>
    );
  }

  const bw = 64, bh = 40, xs = [8, 88, 168];
  return (
    <g {...base}>
      <line x1={0} y1={54} x2={MB.w} y2={54} strokeWidth={sw * 1.25} />
      <line x1={0} y1={116} x2={MB.w} y2={116} strokeWidth={sw * 1.25} />
      {[0, 1].map((r) =>
        xs.map((x, i) => {
          const y = r === 0 ? 54 - bh : 116 - bh;
          return (
            <g key={`${r}-${i}`} opacity={r === 1 && i === 2 ? 0.45 : 1}>
              <rect x={x} y={y} width={bw} height={bh} rx={3} />
              <line x1={x} y1={y + 13} x2={x + bw} y2={y + 13} opacity={0.7} />
              {[0, 1, 2, 3].map((k) => (
                <line key={k} x1={x + 16 + k * 9} y1={y + 21} x2={x + 16 + k * 9} y2={y + 33} strokeWidth={sw * 0.8} opacity={0.9} />
              ))}
            </g>
          );
        }),
      )}
    </g>
  );
};

const MioloEm: React.FC<{
  tipo: Miolo; cx: number; cy: number; w: number; h: number; cor: string; op: number; p: number; escala?: number; filtro?: string;
}> = ({ tipo, cx, cy, w, h, cor, op, p, escala = 1, filtro }) => {
  const s = Math.min((w - 28) / MB.w, (h - 26) / MB.h) * escala;
  if (op <= 0.004) return null;
  return (
    <g opacity={op} filter={filtro} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-MB.w / 2} ${-MB.h / 2})`}>
      <MioloArte tipo={tipo} cor={cor} sw={SW / s} p={p} />
    </g>
  );
};

export const motionUmaBaiaPorNegocioSchema = z.object({
  durF: z.number().default(360),

  impactFrame: z.number().default(12),
  fadeInF: z.number().default(7),
  fadeOutF: z.number().default(8),

  fClinica: z.number().default(89),
  fImovel: z.number().default(128),
  fEcom: z.number().default(185),
  fLeque: z.number().default(262),
  fAgentes: z.number().default(289),
  fDisparo: z.number().default(325),
  fChegada: z.number().default(334),

  zx: z.number().default(1480),
  zy: z.number().default(60),
  zw: z.number().default(420),
  zh: z.number().default(560),
  scrimOp: z.number().default(0.9),
  scrimFeather: z.number().default(64),
  corOuro: z.string().default(KIN.gold),
  corCiano: z.string().default(KIN.cyan),

  nGlifos: z.number().default(9),
});
export type MotionUmaBaiaPorNegocioProps = z.infer<typeof motionUmaBaiaPorNegocioSchema>;
export const motionUmaBaiaPorNegocioDefaults: MotionUmaBaiaPorNegocioProps =
  motionUmaBaiaPorNegocioSchema.parse({});

export const MotionUmaBaiaPorNegocio: React.FC<MotionUmaBaiaPorNegocioProps> = (props) => {
  const {
    durF, impactFrame, fadeInF, fadeOutF, fClinica, fImovel, fEcom, fLeque, fAgentes,
    fDisparo, fChegada, zx, zy, zw, zh, scrimOp, scrimFeather, corOuro, corCiano, nGlifos,
  } = { ...motionUmaBaiaPorNegocioDefaults, ...props };
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, fadeInF], [0, 1], clamp);
  const fadeOut = interpolate(frame, [durF - fadeOutF, durF - 1], [1, 0], clamp);
  const fade = fadeIn * fadeOut;

  const pEsp = ease(frame / 11, SUCK);
  const pBerco = ease((frame - 3) / 13, SNAP);

  const snapBerco = interpolate(frame, [fClinica - 3, fClinica, fClinica + 7], [1, 1.08, 1], clamp);
  const flashBerco = frame === fClinica ? 0.55 : frame === fClinica + 1 ? 0.2 : 0;

  const BEATS: { tipo: Miolo; nasce: number; sai: number }[] = [
    { tipo: "agenda", nasce: fClinica, sai: fImovel },
    { tipo: "imoveis", nasce: fImovel, sai: fEcom },
    { tipo: "produtos", nasce: fEcom, sai: fLeque },
  ];

  const nasceSlot = [fLeque + 4, fLeque, fLeque + 8];
  const pSlot = nasceSlot.map((f0) => ease((frame - f0) / 14, SNAP));
  const hBerco = interpolate(frame, [fLeque, fLeque + 13], [BERCO.h, SLOT_H], clamp);
  const cyProdutos = interpolate(frame, [fLeque, fLeque + 13], [SLOT_CY[1], SLOT_CY[2]], clamp);

  const pRot = ease((frame - (fLeque + 10)) / 13, SNAP);
  const yRot = interpolate(frame, [fLeque + 10, fLeque + 22], [ROT.cy - 18, ROT.cy], { ...clamp, easing: SNAP });
  const pTile = [0, 1, 2].map((i) => ease((frame - (fAgentes + i * 3)) / 12, SNAP));
  const pFio = [0, 1, 2].map((i) => ease((frame - (fAgentes + 2 + i * 3)) / 12, SUCK));
  const qBraco = ease((frame - fDisparo) / Math.max(1, fChegada - fDisparo), SUCK);
  const pBus = ease((frame - fDisparo) / 7, SUCK);

  const flashPico = interpolate(frame - fChegada, [0, 1, 6], [0.75, 0.45, 0], clamp);
  const shakeAmt = interpolate(frame - fChegada, [0, 6], [2, 0], clamp);
  const shX = frame >= fChegada && frame < fChegada + 6 ? Math.sin(frame * 3.1) * shakeAmt : 0;
  const shY = frame >= fChegada && frame < fChegada + 6 ? Math.cos(frame * 2.7) * shakeAmt : 0;
  const piscaPeca = interpolate(frame - fChegada, [0, 2, 8], [1, 0.45, 0], clamp);

  const vida = respiro(frame, fps, 0.055, true);

  const gid = "ubn-glow";
  const gidF = "ubn-glowf";

  const chanf = (w: number, h: number, ch: number) => {
    const X = w / 2, Y = h / 2;
    return `M ${-X + ch} ${-Y} L ${X - ch} ${-Y} L ${X} ${-Y + ch} L ${X} ${Y - ch} L ${X - ch} ${Y} ` +
      `L ${-X + ch} ${Y} L ${-X} ${Y - ch} L ${-X} ${-Y + ch} Z`;
  };
  const escBerco = (0.6 + 0.4 * Math.min(c01(pBerco) * 1.05, 1)) * snapBerco;
  const espY1 = ESP.y0 + (ESP.y1 - ESP.y0) * c01(pEsp);

  const pSobe = ease((frame - (fClinica - 11)) / 11, SUCK);
  const yPulso = ESP.y1 + (SLOT_CY[1] - ESP.y1) * c01(pSobe);
  const pulsoVivo = frame > fClinica - 12 && frame <= fClinica + 1;

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <ScrimBox x={zx} y={zy} w={zw} h={zh}
        fadeL={scrimFeather} fadeR={scrimFeather} fadeT={scrimFeather} fadeB={scrimFeather}
        op={scrimOp * fade} />
      <AbsoluteFill>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <GlowDefs id={gid} std={3.4} />
            <GlowDefs id={gidF} std={8} />
            <radialGradient id="ubn-pico">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
              <stop offset="55%" stopColor="#FFE9B8" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#FFE9B8" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="ubn-halo">
              <stop offset="0%" stopColor="#070910" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#070910" stopOpacity="0" />
            </radialGradient>
          </defs>
          <TimeDefs id="u502" />

          <g opacity={fade} transform={`translate(${shX} ${shY})`}>
            <g filter={`url(#${gid})`}>
              <rect x={ESP.x - ESP.w / 2} y={ESP.y0} width={ESP.w} height={Math.max(0.1, espY1 - ESP.y0)}
                rx={ESP.w / 2} fill={corOuro} />
              <rect x={ESP.x - 1.1} y={ESP.y0 + 6} width={2.2}
                height={Math.max(0.1, espY1 - ESP.y0 - 12)} rx={1.1} fill={corCiano} opacity={0.42 * vida} />
              {pBus > 0.004 && (
                <rect x={ESP.x - 1.8} y={ESP.y0} width={3.6} height={Math.max(0.1, (ESP.y1 - ESP.y0) * c01(pBus))}
                  rx={1.8} fill={corCiano} opacity={0.95} />
              )}
              {pulsoVivo && (
                <circle cx={ESP.x} cy={yPulso} r={7} fill={corCiano} opacity={0.95} />
              )}
            </g>

            {GLIFOS.slice(0, Math.max(0, Math.min(9, Math.round(nGlifos)))).map((g, i) => {
              const beat = [fClinica, fImovel, fEcom][Math.floor(i / 3)]!;
              const nascer = c01((frame - (impactFrame - 2 + i * 3)) / 8);
              const suck = ease((frame - (beat - 7)) / 7, SUCK);
              if (nascer <= 0.002 || suck >= 1) return null;
              const t = (frame + i * 19) / fps;
              const dx = Math.sin(2 * Math.PI * 0.19 * t + i) * 8;
              const dy = Math.cos(2 * Math.PI * 0.15 * t + i * 1.7) * 6;
              const alvoX = BERCO.x + BERCO.w / 2, alvoY = SLOT_CY[1];
              const px = (k: number) => g.x + dx + (alvoX - g.x - dx) * k;
              const py = (k: number) => g.y + dy + (alvoY - g.y - dy) * k;
              const sc = (0.55 + 0.45 * nascer) * (1 - 0.86 * suck);
              const op = c01(nascer * 1.5) * (1 - 0.92 * suck);
              return (
                <g key={g.nome} filter={`url(#${gid})`}>
                  {suck > 0.05 &&
                    [0.22, 0.42].map((b, k) => (
                      <Glifo key={k} nome={g.nome} cor={corOuro} tam={GLIFO_TAM * sc}
                        x={px(Math.max(0, suck - b))} y={py(Math.max(0, suck - b))}
                        peso={2.1} opacidade={op * (k === 0 ? 0.3 : 0.15)} />
                    ))}
                  <Glifo nome={g.nome} cor={corOuro} tam={GLIFO_TAM * sc} x={px(suck)} y={py(suck)}
                    peso={2.1} opacidade={op} />
                </g>
              );
            })}

            {pBerco > 0.002 && frame < fLeque + 16 && (
              <g opacity={c01(pBerco * 1.3)} filter={`url(#${gid})`}>
                <g transform={`translate(${BERCO.x + BERCO.w / 2} ${SLOT_CY[1]}) scale(${escBerco})`}>
                  <path d={chanf(BERCO.w, hBerco, CHANFRO)} fill="none" stroke={corOuro}
                    strokeWidth={SW / escBerco} strokeLinejoin="round" />
                  <line x1={-BERCO.w / 2} y1={0} x2={-BERCO.w / 2 - 30} y2={0}
                    stroke={corOuro} strokeWidth={SW / escBerco} strokeLinecap="round" />
                </g>
                {flashBerco > 0 && (
                  <circle cx={BERCO.x + BERCO.w / 2} cy={SLOT_CY[1]} r={158}
                    fill="url(#ubn-pico)" opacity={flashBerco} />
                )}
              </g>
            )}

            {BEATS.map((b, bi) => {
              const opIn = c01((frame - b.nasce) / 6);
              if (opIn <= 0.004) return null;
              const ejeta = bi < 2 ? c01((frame - b.sai) / 5) : 0;
              if (bi < 2 && ejeta >= 1) return null;
              const viaja = bi === 2 ? c01((frame - fLeque) / 13) : 0;
              if (bi === 2 && frame > fLeque + 14) return null;
              const cy = bi === 2 ? cyProdutos : SLOT_CY[1] - 52 * ejeta;
              const hh = bi === 2 ? interpolate(viaja, [0, 1], [BERCO.h, SLOT_H]) : BERCO.h;
              const sc = 1 - 0.3 * ejeta;
              const op = opIn * (1 - ejeta);
              return (
                <g key={b.tipo}>
                  {ejeta > 0.02 &&
                    [1.4, 1.8].map((m, k) => (
                      <MioloEm key={k} tipo={b.tipo} cx={BERCO.x + BERCO.w / 2}
                        cy={SLOT_CY[1] - 52 * ejeta * m} w={BERCO.w} h={hh} cor={corOuro}
                        op={op * (k === 0 ? 0.26 : 0.12)} p={1} escala={sc * MIOLO_REC} />
                    ))}
                  <MioloEm tipo={b.tipo} cx={BERCO.x + BERCO.w / 2} cy={cy} w={BERCO.w} h={hh}
                    cor={corOuro} op={op} p={opIn} escala={sc * MIOLO_REC} filtro={`url(#${gid})`} />
                </g>
              );
            })}

            {[0, 1, 2].map((i) => {
              const p = i === 1 ? ease((frame - (fLeque + 8)) / 14, SNAP) : pSlot[i]!;
              const pFrame = i === 1 ? c01((frame - fLeque) / 10) : c01(pSlot[i]!);
              if (pFrame <= 0.004) return null;
              const cy = SLOT_CY[i]!;
              const tipo: Miolo = (["agenda", "imoveis", "produtos"] as const)[i]!;
              const sy = interpolate(Math.min(pFrame, 1.1), [0, 1], [0.24, 1]);
              return (
                <g key={`slot-${i}`} filter={`url(#${gid})`}>
                  {i !== 1 && (
                    <g transform={`translate(${BERCO.x + BERCO.w / 2} ${cy}) scale(1 ${sy})`} opacity={c01(pFrame * 1.4)}>
                      <path d={chanf(BERCO.w, SLOT_H, CHANFRO)} fill="none" stroke={corOuro}
                        strokeWidth={SW / Math.max(0.3, sy)} strokeLinejoin="round" />
                    </g>
                  )}
                  <line x1={ESP.x} y1={cy} x2={BERCO.x} y2={cy} stroke={corOuro}
                    strokeWidth={SW} strokeLinecap="round" opacity={c01(pFrame * 1.4) * 0.9} />
                  {i !== 2 && (
                    <MioloEm tipo={tipo} cx={BERCO.x + BERCO.w / 2} cy={cy} w={BERCO.w} h={SLOT_H}
                      cor={corOuro} op={c01(p * 1.3)} p={c01(p)} />
                  )}
                  {i === 2 && frame > fLeque + 13 && (
                    <MioloEm tipo="produtos" cx={BERCO.x + BERCO.w / 2} cy={cy} w={BERCO.w} h={SLOT_H}
                      cor={corOuro} op={1} p={1} />
                  )}
                  {piscaPeca > 0.01 && frame >= fChegada && (
                    <MioloEm tipo={tipo} cx={BERCO.x + BERCO.w / 2} cy={cy} w={BERCO.w} h={SLOT_H}
                      cor="#FFF3D6" op={piscaPeca * 0.85} p={1} filtro={`url(#${gidF})`} />
                  )}
                </g>
              );
            })}

            {pRot > 0.004 && (
              <g>
                <circle cx={ROT.cx} cy={yRot} r={20 + 22 * c01(pRot)} fill="url(#ubn-halo)" opacity={c01(pRot)} />
                <Roteador estado="ativo" p={c01(pRot)} x={ROT.cx} y={yRot} escala={ROT.esc}
                  agulha={90 + (frame - fLeque) * 1.6} filtro={glow("u502")}
                  glowOp={frame >= fDisparo ? 1 : 0.2} />
              </g>
            )}

            {[0, 1, 2].map((i) => {
              const p = c01(pFio[i]!);
              if (p <= 0.004) return null;
              const ty = SLOT_CY[i]!;
              const ang = [(200 * Math.PI) / 180, (160 * Math.PI) / 180, (135 * Math.PI) / 180][i]!;
              const rr = ROTEADOR.r * ROT.esc + 3;
              const sx = ROT.cx + rr * Math.cos(ang), sy0 = yRot - rr * Math.sin(ang);
              const d = `M ${sx} ${sy0} C 1494 ${sy0 + (ty - sy0) * 0.45}, 1492 ${ty - 66}, ${TILE_CX} ${ty - 36}`;
              return (
                <path key={`fio-${i}`} d={d} fill="none" stroke={corCiano} strokeWidth={2.4}
                  strokeLinecap="round" opacity={0.8} pathLength={1}
                  strokeDasharray={`${p} 1`} filter={`url(#${gid})`} />
              );
            })}

            {[0, 1, 2].map((i) => {
              const p = c01(pTile[i]!);
              if (p <= 0.004) return null;
              return (
                <Tile key={`tile-${i}`} agente={AGENTES[i]!} estado={frame >= fChegada ? "ativo" : "vivo"}
                  p={p} x={TILE_CX} y={SLOT_CY[i]!} escala={TILE_ESC}
                  filtro={glow("u502")} glowOp={frame >= fChegada ? 1 : 0} />
              );
            })}
            {frame >= fDisparo &&
              [0, 1, 2].map((i) => {
                const y = SLOT_CY[i]!;
                const x0 = TILE_CX + (TILE.tam / 2) * TILE_ESC;
                const x1 = x0 + (BRACO_X1 - x0) * c01(qBraco);
                return (
                  <g key={`braco-${i}`} filter={`url(#${gid})`}>
                    <line x1={x0} y1={y} x2={x1} y2={y} stroke={corCiano} strokeWidth={3.4} strokeLinecap="round" />
                    <circle cx={x1} cy={y} r={frame >= fChegada ? 6.5 : 5} fill={corCiano} />
                  </g>
                );
              })}

            {frame >= fChegada && flashPico > 0.01 && (
              <circle cx={1694} cy={SLOT_CY[1]} r={190} fill="url(#ubn-pico)" opacity={flashPico * 0.6} />
            )}
          </g>
        </svg>
      </AbsoluteFill>

      {frame >= fClinica && frame < fClinica + 22 && (
        <div style={{ position: "absolute", left: BERCO.x + BERCO.w / 2, top: SLOT_CY[1], width: 0, height: 0, opacity: fade }}>
          <Ricochet frame={frame} fps={fps} impactFrame={fClinica} colors={[corOuro, corCiano]} count={10} spread={92} />
        </div>
      )}
    </AbsoluteFill>
  );
};

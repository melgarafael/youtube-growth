import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { celulaXY, Horario, Traco, useFade } from "./kitAgenda";
import { Caixa, FlashLocal, Palco, parseCaixa } from "./zonaAgenda";
import { Glifo } from "./glifosV2";

const TOMADOS: readonly number[] = [1, 4, 6];
const LIVRES: readonly number[] = [0, 2, 3, 5, 7];

const BEATS = {

  le: { feixe0: -49, feixeDur: 16, verde0: -40, verdeGap: 3 },

  escreve: { crava: -93, desliza: -35, deslizaDur: 14 },
} as const;

const DE = 3;
const PARA = 5;

export const agendaOperadaSchema = z.object({
  durF: z.number().default(102),
  impactFrame: z.number().default(61),
  estado: z.enum(["le", "escreve"]).default("le"),
  transparent: z.boolean().optional(),
  anchor: z.string().default("110,280,395,1010"),
  fadeOutF: z.number().default(11),
  scrimIntensity: z.number().default(0.92),

  slots: z.number().default(8),
  slotW: z.number().default(180),
  slotH: z.number().default(62),
  slotGap: z.number().default(8),
  reguaX: z.number().default(45),
  reguaY: z.number().default(88),
  noX: z.number().default(135),
  noY: z.number().default(46),
  noTam: z.number().default(44),
  corNo: z.string().default(KIN.cyan),
  corLivre: z.string().default(KIN.green),
  corTomado: z.string().default(KIN.gold),
  rotulos: z.array(z.string()).default([]),
});
type Props = z.infer<typeof agendaOperadaSchema>;

const CAIXA_PADRAO: Caixa = [110, 280, 395, 1010];

export const MotionAgendaOperada: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);
  const fade = useFade(p.durF, p.fadeOutF);
  const le = p.estado === "le";

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: le ? 3.0 : 3.4, pulse: 0.15,
  });

  const geo = {
    x: p.reguaX, y: p.reguaY, eixo: "vertical" as const,
    w: p.slotW, h: p.slotH, gap: p.slotGap,
  };
  const alturaCol = p.slots * (p.slotH + p.slotGap) - p.slotGap;
  const cel = (i: number) => celulaXY(i, geo);

  const B = BEATS.le;

  const pRegua = le ? interpolate(frame, [0, 10], [0, 1], clamp) : 1;
  const fFeixe = p.impactFrame + B.feixe0;
  const tFeixe = interpolate(frame, [fFeixe, fFeixe + B.feixeDur], [0, 1], { ...clamp, easing: OUT });
  const feixeY = p.reguaY - 8 + (alturaCol + 16) * tFeixe;
  const feixeVivo = le && tFeixe > 0 && tFeixe < 1;

  const tVerdeLe = (k: number) => {
    const f0 = p.impactFrame + B.verde0 + k * B.verdeGap;
    return interpolate(frame, [f0, f0 + 7], [0, 1], { ...clamp, easing: SNAP });
  };

  const recua = interpolate(frame, [p.impactFrame, p.impactFrame + 9], [0, 1], clamp);

  const E = BEATS.escreve;
  const fCrava = p.impactFrame + E.crava;
  const fDesliza = p.impactFrame + E.desliza;
  const fPousa = fDesliza + E.deslizaDur;

  const tCrava = interpolate(frame, [fCrava - 8, fCrava], [0, 1], { ...clamp, easing: SNAP });
  const tDesliza = interpolate(frame, [fDesliza, fPousa], [0, 1], { ...clamp, easing: SUCK });
  const tPousa = interpolate(frame, [fPousa - 4, fPousa + 5], [0, 1], { ...clamp, easing: SNAP });

  const tEstoura = interpolate(frame, [p.impactFrame - 2, p.impactFrame + 11], [0, 1], { ...clamp, easing: SUCK });
  const movVivo = !le && frame >= fCrava - 8 && tEstoura < 0.999;

  const cDe = cel(DE);
  const cPara = cel(PARA);

  const cravaDy = interpolate(tCrava, [0, 1], [-(cDe.y - p.noY) * 0.62, 0], { ...clamp, easing: SNAP });
  const movY = cDe.y + (cPara.y - cDe.y) * tDesliza + cravaDy;
  const movScale = interpolate(tEstoura, [0, 1], [1, 0.12], clamp)
    * interpolate(tPousa, [0, 0.55, 1], [1, 1.07, 1], clamp);
  const movOp = interpolate(tEstoura, [0, 0.45, 1], [1, 0.85, 0], clamp);
  const lacreMov = interpolate(frame, [fCrava, fCrava + 6], [0, 1], { ...clamp, easing: SNAP })
    * (tEstoura > 0.02 ? 0 : 1);

  const ocupadaPeloMov = (i: number) =>
    !le && ((i === DE && frame >= fCrava && frame < fDesliza + 1) ||
            (i === PARA && frame >= fPousa && tEstoura < 0.35));

  const estadoDe = (i: number) => (TOMADOS.includes(i) ? "tomado" as const : "livre" as const);

  const piscaViz = (i: number) =>
    !le && (i === DE - 1 || i === DE + 1)
      ? interpolate(frame, [fCrava, fCrava + 4, fCrava + 14], [0, 1, 0], clamp)
      : 0;

  const pBraco = !le
    ? interpolate(frame, [fCrava - 10, fCrava - 1], [0, 1], { ...clamp, easing: OUT })
      * interpolate(frame, [fCrava + 6, fCrava + 16], [1, 0], clamp)
    : 0;

  const foco: [number, number, number, number] =
    [p.reguaX - 16, p.noY - p.noTam / 2 - 12, p.slotW + 32, (p.reguaY + alturaCol + 16) - (p.noY - p.noTam / 2 - 12)];

  const picoLocal = le
    ? { x: cel(4).x + p.slotW / 2, y: cel(4).y + p.slotH / 2 }
    : { x: cPara.x + p.slotW / 2, y: cPara.y + p.slotH / 2 };
  const picoAbs = { x: caixa[0] + picoLocal.x, y: caixa[1] + picoLocal.y };

  const scrimOp = interpolate(frame, [0, 8], [0, 1], clamp) * fade;
  const corPico = le ? p.corTomado : p.corLivre;

  const metade = (sinal: number) => {
    const d = interpolate(tEstoura, [0, 1], [0, 74 * sinal], { ...clamp, easing: OUT });
    const rot = interpolate(tEstoura, [0, 1], [0, 58 * sinal], clamp);
    const op = interpolate(tEstoura, [0, 0.15, 1], [0, 1, 0], clamp);
    return { d, rot, op };
  };

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Palco caixa={caixa} foco={foco} intensity={p.scrimIntensity} margem={[20, 16]}
             scrimOp={scrimOp} shakeX={shakeX} shakeY={shakeY}>
        <g opacity={fade}
           transform={`translate(${p.noX} ${p.noY}) scale(${1 + pulse * 0.6}) translate(${-p.noX} ${-p.noY})`}>
          <Glifo nome="nucleo" cor={p.corNo} tam={p.noTam} x={p.noX} y={p.noY} peso={2.1} />
        </g>

        {pBraco > 0.01 && (
          <g opacity={fade * pBraco}>
            <Traco x1={p.noX} y1={p.noY + p.noTam / 2 + 4}
                   x2={p.noX} y2={cDe.y + p.slotH / 2} p={1} w={2.6} cor={p.corNo} halo />
          </g>
        )}

        <g opacity={fade}
           transform={`translate(${p.reguaX + p.slotW / 2} ${p.reguaY + alturaCol / 2}) scale(${1 + pulse}) translate(${-(p.reguaX + p.slotW / 2)} ${-(p.reguaY + alturaCol / 2)})`}>
          {Array.from({ length: p.slots }, (_, i) => {
            const nasce = Math.max(0, Math.min(1, pRegua * p.slots - i));
            if (nasce <= 0 || ocupadaPeloMov(i)) return null;
            const c = cel(i);
            const tomado = TOMADOS.includes(i);
            const kLivre = LIVRES.indexOf(i);

            if (tomado) {

              const tRev = le
                ? interpolate(frame, [p.impactFrame - 6, p.impactFrame], [0, 1], { ...clamp, easing: SNAP })
                : 1;
              const tLacre = le
                ? interpolate(frame, [p.impactFrame, p.impactFrame + 6], [0, 1], { ...clamp, easing: SNAP })
                : 1;
              return (
                <React.Fragment key={i}>
                  <Horario x={c.x} y={c.y} w={c.w} h={c.h}
                           estado={tRev > 0.02 ? "tomado" : "neutro"} t={nasce}
                           lacre={tLacre} brilho={le ? tRev * (1 - recua * 0.5) : 0} />
                </React.Fragment>
              );
            }

            const acende = le ? tVerdeLe(Math.max(0, kLivre)) : 1;
            const op = le
              ? (acende > 0.02 ? interpolate(recua, [0, 1], [1, 0.62], clamp) : 0.55)
              : 0.62;
            const est = le && acende <= 0.02 ? "neutro" as const : "livre" as const;
            return (
              <Horario key={i} x={c.x} y={c.y} w={c.w} h={c.h} estado={est} t={nasce}
                       opacity={op} brilho={le ? acende * (1 - recua) : piscaViz(i)} />
            );
          })}
        </g>

        {feixeVivo && (
          <g opacity={fade}>
            <rect x={p.reguaX - 12} y={feixeY - 3} width={p.slotW + 24} height={6} rx={3}
                  fill={p.corNo} fillOpacity={0.5} />
            <rect x={p.reguaX - 12} y={feixeY - 16} width={p.slotW + 24} height={32}
                  fill={p.corNo} fillOpacity={0.13} />
            <Traco x1={p.noX} y1={p.noY + p.noTam / 2 + 4} x2={p.noX} y2={feixeY}
                   p={1} w={2.2} cor={p.corNo} opacity={0.7} />
          </g>
        )}

        {movVivo && (
          <g opacity={fade * movOp}>
            {tDesliza > 0.02 && tDesliza < 0.98 && [3, 2, 1].map((k) => (
              <g key={k} opacity={0.1 * (1 - tDesliza)}>
                <rect x={cDe.x} y={movY - ((movY - cDe.y) * k) / 9} width={cDe.w} height={cDe.h}
                      rx={2} fill={p.corTomado} fillOpacity={0.5} stroke="none" />
              </g>
            ))}
            {tDesliza > 0.02 && tDesliza < 0.99 && (
              <rect x={cDe.x - 3} y={movY - 3} width={cDe.w + 6} height={cDe.h + 6} rx={3}
                    fill={KIN.bg} opacity={0.93} />
            )}
            <g transform={`translate(${cDe.x + cDe.w / 2} ${movY + cDe.h / 2}) scale(${movScale}) translate(${-(cDe.x + cDe.w / 2)} ${-(movY + cDe.h / 2)})`}>
              <Horario x={cDe.x} y={movY} w={cDe.w} h={cDe.h} estado="tomado"
                       t={tCrava} lacre={lacreMov} brilho={interpolate(tPousa, [0, 0.5, 1], [0, 0.9, 0], clamp)} />
            </g>
            {tEstoura > 0.01 && [1, -1].map((s) => {
              const m = metade(s);
              const cx = cDe.x + cDe.w / 2, cy = cPara.y + cDe.h / 2;
              return (
                <g key={s} opacity={m.op}
                   transform={`translate(${cx + m.d} ${cy - Math.abs(m.d) * 0.35}) rotate(${m.rot})`}>
                  <line x1={-20} y1={s * 8} x2={20} y2={-s * 8}
                        stroke={p.corTomado} strokeWidth={3.4} strokeLinecap="round" />
                </g>
              );
            })}
          </g>
        )}
      </Palco>

      <div style={{ position: "absolute", left: picoAbs.x, top: picoAbs.y, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                  colors={le ? [p.corTomado, p.corNo] : [p.corTomado, p.corLivre]}
                  count={13} spread={le ? 130 : 150} />
      </div>
      <FlashLocal x={picoAbs.x} y={picoAbs.y} r={210}
                  opacity={flash * 0.84 * fade} color={corPico} />
    </AbsoluteFill>
  );
};

export const agendaOperadaDefaults: Props = {
  durF: 102,
  impactFrame: 61,
  estado: "le",
  transparent: true,
  anchor: "110,280,395,1010",
  fadeOutF: 11,
  scrimIntensity: 0.92,
  slots: 8, slotW: 180, slotH: 62, slotGap: 8,
  reguaX: 45, reguaY: 88,
  noX: 135, noY: 46, noTam: 44,
  corNo: KIN.cyan,
  corLivre: KIN.green,
  corTomado: KIN.gold,
  rotulos: [],
};

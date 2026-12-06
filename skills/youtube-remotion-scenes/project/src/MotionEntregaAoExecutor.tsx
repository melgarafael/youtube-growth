import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { Flash, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, clamp, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Chassi, centroBaia, emZona, paraTela } from "./chassiSoVendas";
import type { EstadoBaia } from "./chassiSoVendas";
import { Moldura, Nucleo, TC, TerminalDefs, moldGeo } from "./terminalCodex";

const BANDA = { x: 12, y: 284, w: 276, h: 92 };

const NUC = { x: 150, y: 120 };

const Q = { x: 150, y: 258 };
const CTRL = { x: 240, y: 196 };

const bez = (u: number, a: { x: number; y: number }, c: { x: number; y: number }, b: { x: number; y: number }) => {
  const m = 1 - u;
  return { x: m * m * a.x + 2 * m * u * c.x + u * u * b.x, y: m * m * a.y + 2 * m * u * c.y + u * u * b.y };
};

const chanfro = (cx: number, cy: number, w: number, h: number, c: number) => {
  const x0 = cx - w / 2, y0 = cy - h / 2, x1 = cx + w / 2, y1 = cy + h / 2;
  return `M${x0 + c} ${y0} H${x1 - c} L${x1} ${y0 + c} V${y1 - c} L${x1 - c} ${y1} H${x0 + c} L${x0} ${y1 - c} V${y0 + c} Z`;
};

export const motionEntregaAoExecutorSchema = z.object({

  durF: z.number().default(83),

  impactFrame: z.number().default(12),

  nucleoF: z.number().default(37),

  filaF: z.number().default(50),

  absorveF: z.number().default(68),

  achataF: z.number().default(74),

  estado: z.enum(["chega", "parada"]).default("chega"),
  transparent: z.boolean().default(true),
  x: z.number().default(1600),
  y: z.number().default(16),
  w: z.number().default(300),
  h: z.number().default(376),
  scrimOp: z.number().default(0.84),

  fadeInF: z.number().default(3),

  fadeOutF: z.number().default(5),

  faseF: z.number().default(0),
  opChassi: z.number().default(0.9),

  nPecas: z.number().default(6),

  moldW: z.number().default(190),

  rotulo: z.string().default(""),
});
export type MotionEntregaAoExecutorProps = z.infer<typeof motionEntregaAoExecutorSchema>;
export const motionEntregaAoExecutorDefaults: MotionEntregaAoExecutorProps =
  motionEntregaAoExecutorSchema.parse({});

export const MotionEntregaAoExecutor: React.FC<MotionEntregaAoExecutorProps> = ({
  durF, impactFrame, nucleoF, filaF, absorveF, achataF, estado, transparent,
  x, y, w, h, scrimOp, fadeInF, fadeOutF, faseF, opChassi, nPecas, moldW, rotulo,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = Math.max(1, Math.round(nPecas));

  const imp = useImpact(frame, fps, impactFrame, { shake: 2.4, flashDur: 8, pulse: 0.11 });
  const impAbs = useImpact(frame, fps, absorveF, { shake: 3.0, flashDur: 9, pulse: 0.14 });

  const fIn = fadeInF > 0 ? interpolate(frame, [0, fadeInF], [0, 1], clamp) : 1;
  const fOut = fadeOutF > 0 ? interpolate(frame, [durF - fadeOutF, durF - 1], [1, 0], clamp) : 1;
  const fade = fIn * fOut;

  const pose = emZona(BANDA, -90, 8);
  const respiroFase = 0.02 * Math.sin((2 * Math.PI * 0.6 * (frame + faseF)) / fps);
  const pulsos = frame >= impactFrame && frame < impactFrame + 12
    ? [interpolate(frame, [impactFrame, impactFrame + 5], [0, 1], { ...clamp, easing: OUT })]
    : [];

  const topoCorpo = paraTela(pose, { x: 190, y: 165 }).y;
  const carga = Array.from({ length: n }, (_, i) => {
    const p = paraTela(pose, centroBaia(i, n));
    const pw = 17 + (i % 3) * 2;
    return { x: p.x, y: topoCorpo - 15, w: pw, h: pw * 1.28 };
  });

  const voo = carga.map((c, i) => {
    const s0 = filaF + i * 2;
    const s1 = absorveF + i;
    const u = interpolate(frame, [s0, s1], [0, 1], { ...clamp, easing: SUCK });
    const j = Math.min(1, Math.max(0, u / 0.18));
    const a = bez(u, Q, CTRL, NUC);
    const ant = bez(Math.max(0, u - 0.06), Q, CTRL, NUC);
    const pos = { x: c.x + (a.x - c.x) * j, y: c.y + (a.y - c.y) * j };
    const vel = Math.hypot(a.x - ant.x, a.y - ant.y);

    const eng = interpolate(frame, [s1 - 4, s1], [1, 0.12], { ...clamp, easing: SUCK });
    const op = interpolate(frame, [s1 - 2, s1], [1, 0], clamp);
    const fora = frame < s0 ? 0 : 1;
    return {
      ...c, pos, escala: frame < s0 ? 1 : eng, op, fora,
      blur: fora * Math.min(2.4, vel * 0.14) * (u > 0.02 && u < 0.98 ? 1 : 0),
      chegou: interpolate(frame, [s1, s1 + 3], [0, 1], clamp),
    };
  });
  const aneis = voo.reduce((a, v) => a + v.chegou, 0);

  const estados: EstadoBaia[] = voo.map((v) => (v.fora > 0 ? "vazia" : "acesa"));
  const acende = voo.map((v) => (v.fora > 0 ? 0.25 : 1));

  const nucOp = interpolate(frame, [nucleoF, nucleoF + 3], [0, 1], clamp);
  const nucY = interpolate(frame, [nucleoF, nucleoF + 9], [-90, NUC.y], { ...clamp, easing: SNAP });
  const nucBlur = interpolate(frame, [nucleoF, nucleoF + 6, nucleoF + 9], [15, 4, 0], clamp);

  const moldH = moldW / TC.moldura.ratio;
  const ach = interpolate(frame, [achataF, achataF + 6], [0, 1], { ...clamp, easing: SUCK });
  const sqX = interpolate(ach, [0, 1], [1, moldW / TC.nucleo.d]);
  const sqY = interpolate(ach, [0, 1], [1, moldH / TC.nucleo.d]);
  const nucVivo = nucOp * interpolate(frame, [achataF + 3, achataF + 6], [1, 0], clamp);
  const nucEscala = (1 + (frame >= absorveF ? impAbs.pulse : 0));
  const moldP = interpolate(frame, [achataF + 2, achataF + 6], [0, 1], { ...clamp, easing: SNAP });
  const g = moldGeo(NUC.x, NUC.y, moldW, moldH);

  const abre = interpolate(frame, [nucleoF - 6, nucleoF], [0, 1], { ...clamp, easing: OUT });
  const bercoY = interpolate(abre, [0, 1], [BANDA.y - 44, 0]);
  const bercoT = interpolate(abre, [0, 1], [44, 96]);

  const shakeX = imp.shakeX + impAbs.shakeX;
  const shakeY = imp.shakeY + impAbs.shakeY;

  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : KIN.bg }}>
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden" }}>
        <ScrimBox x={0} y={bercoY} w={w} h={h - bercoY} fadeL={64} fadeR={48} fadeT={bercoT} fadeB={30}
                  op={scrimOp * fade} />

        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}
             style={{ position: "absolute", left: 0, top: 0, opacity: fade,
                      transform: `translate(${shakeX}px, ${shakeY}px)` }}>
          <defs>
            <GlowDefs id="csvGlow" std={3} />
            <filter id="eae-vb" x="-60%" y="-80%" width="220%" height="260%">
              <feGaussianBlur stdDeviation={`0 ${nucBlur.toFixed(2)}`} />
            </filter>
          </defs>
          <TerminalDefs />

          <Chassi
            pose={pose}
            estados={estados}
            acende={acende}
            nasce={1}
            paredes={1}
            trilhoOn={1}
            busOn={1}
            pulsos={pulsos}
            pulse={respiroFase + (frame < filaF ? imp.pulse : 0)}
            respiroOn={false}
            op={opChassi}
            glowId="csvGlow"
          />

          {voo.map((v, i) =>
            v.op <= 0.01 ? null : (
              <g key={i} opacity={v.op}
                 style={v.blur > 0.25 ? { filter: `blur(${v.blur.toFixed(2)}px)` } : undefined}>
                <g transform={`translate(${v.pos.x.toFixed(2)} ${v.pos.y.toFixed(2)}) scale(${v.escala.toFixed(3)})`}>
                  <path d={chanfro(0, 0, v.w, v.h, 4)} fill={KIN.gold} opacity={0.18} />
                  <path d={chanfro(0, 0, v.w, v.h, 4)} fill="none" stroke={KIN.gold}
                        strokeWidth={2.4} strokeLinejoin="round" filter="url(#csvGlow)" />
                </g>
              </g>
            ),
          )}

          {nucVivo > 0.005 ? (
            <g filter={nucBlur > 0.3 ? "url(#eae-vb)" : undefined}>
              <g transform={`translate(${NUC.x} ${nucY.toFixed(2)}) scale(${sqX.toFixed(3)} ${sqY.toFixed(3)}) translate(${-NUC.x} ${-nucY.toFixed(2)})`}>
                <Nucleo x={NUC.x} y={nucY} d={TC.nucleo.d}
                        estado={frame >= absorveF ? "cheio" : "respira"}
                        aneis={aneis} escala={nucEscala} giro={frame * 0.011}
                        op={nucVivo} />
              </g>
            </g>
          ) : null}

          {moldP > 0.005 ? (
            <Moldura x={g.x} y={g.y} w={g.w} h={g.h} estado={estado} p={moldP}
                     perspectiva linhas={0} />
          ) : null}
        </svg>

        <div style={{ position: "absolute", left: NUC.x, top: NUC.y, width: 0, height: 0, opacity: fade }}>
          <Ricochet frame={frame} fps={fps} impactFrame={absorveF} colors={[KIN.cyan, KIN.gold]}
                    count={10} spread={58} />
        </div>

        <Flash opacity={impAbs.flash * (0.45 / 0.42) * fade} color={KIN.cyan}
               at={`${((NUC.x / w) * 100).toFixed(1)}% ${((NUC.y / h) * 100).toFixed(1)}%`} />

        {rotulo ? (
          <div style={{ position: "absolute", left: 16, top: h - 46, fontFamily: "Inter, sans-serif",
                        fontWeight: 800, fontSize: 30, color: KIN.gold, opacity: fade,
                        textShadow: "0 2px 18px rgba(0,0,0,0.9)" }}>
            {rotulo}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

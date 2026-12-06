import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import {
  AGENDA,
  BALOES,
  Camadas,
  Estado,
  FICHAS,
  Ficha,
  LINHAS,
  PULSOS,
  SILO,
  SILO_PATH,
  SiloWire,
} from "./bancoDeDados";

const VAO_X = 12;
const VAO_W = SILO.w - VAO_X * 2;

const CLIP_M = 60;

const Anel: React.FC<{
  x: number; y: number; w: number; h: number; op: number; cor: string;
}> = ({ x, y, w, h, op, cor }) => {
  if (op <= 0.02) return null;
  const g = 7 * (1 - op) + 3;
  return (
    <rect
      x={x - g} y={y - g} width={w + g * 2} height={h + g * 2} rx={7}
      fill="none" stroke={cor} strokeOpacity={op * 0.85} strokeWidth={2.6}
    />
  );
};

export const oRegistroDoSistemaSchema = z.object({
  durF: z.number().default(267),
  transparent: z.boolean().default(true),

  impactFrame: z.number().default(12),
  fadeInF: z.number().default(6),

  fadeOutF: z.number().default(9),

  zonaX: z.number().default(996),
  zonaY: z.number().default(280),
  zonaW: z.number().default(624),
  zonaH: z.number().default(368),
  scrimOp: z.number().default(0.93),

  scrimFadeL: z.number().default(0),
  scrimFadeR: z.number().default(0),
  scrimFadeT: z.number().default(40),
  scrimFadeB: z.number().default(0),

  siloX: z.number().default(1256),
  siloY: z.number().default(320),
  escala: z.number().default(0.51),

  nasceF: z.number().default(5),
  drawF: z.number().default(14),

  baloesF: z.number().default(64),
  baloesStaggerF: z.number().default(2),

  fichasEsqF: z.number().default(130),
  fichasDirF: z.number().default(148),
  fichasStaggerF: z.number().default(4),
  corLead: z.string().default(KIN.green),
  corContato: z.string().default(KIN.gold),

  atividadesF: z.number().default(190),
  pulsosStaggerF: z.number().default(2),
  agendaStaggerF: z.number().default(1),

  travaF: z.number().default(221),
  linhaStaggerF: z.number().default(2),
  linhaApagada: z.number().default(0.22),

  varreduraF: z.number().default(240),
  varreduraDurF: z.number().default(10),
  varreduraDim: z.number().default(0.2),

  afundaF: z.number().default(258),
  afundaPx: z.number().default(24),
});
export type ORegistroDoSistemaProps = z.infer<typeof oRegistroDoSistemaSchema>;
export const oRegistroDoSistemaDefaults: ORegistroDoSistemaProps =
  oRegistroDoSistemaSchema.parse({});

export const MotionORegistroDoSistema: React.FC<ORegistroDoSistemaProps> = ({
  durF, transparent, impactFrame, fadeInF, fadeOutF,
  zonaX, zonaY, zonaW, zonaH,
  scrimOp, scrimFadeL, scrimFadeR, scrimFadeT, scrimFadeB,
  siloX, siloY, escala,
  nasceF, drawF,
  baloesF, baloesStaggerF,
  fichasEsqF, fichasDirF, fichasStaggerF, corLead, corContato,
  atividadesF, pulsosStaggerF, agendaStaggerF,
  travaF, linhaStaggerF, linhaApagada,
  varreduraF, varreduraDurF, varreduraDim,
  afundaF, afundaPx,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fade = interpolate(frame, [durF - fadeOutF, durF - 3], [1, 0], { ...clamp, easing: OUT });
  const scrimNasce = interpolate(frame, [0, fadeInF], [0, 1], clamp);

  const draw = interpolate(frame, [nasceF, nasceF + drawF], [0, 1], { ...clamp, easing: OUT });

  const revela = interpolate(frame, [nasceF, nasceF + drawF], [SILO.h - 40, 4], clamp);

  const scanY = interpolate(
    frame, [varreduraF, varreduraF + varreduraDurF], [10, SILO.h - 40], clamp,
  );
  const scanVivo = frame >= varreduraF && frame <= varreduraF + varreduraDurF + 2;
  const passou = (cy: number) => {
    if (!scanVivo) return 1;
    const d = (cy - scanY) / 30;
    return 1 - varreduraDim * Math.exp(-d * d);
  };

  const nascer = (b: number, cy: number): Estado & { anel: number } => {
    const f = passou(cy);
    return {
      dy: 0,
      op: interpolate(frame, [b, b + 3], [0, 1], clamp) * f,
      lit: interpolate(frame, [b, b + 6], [0, 1], clamp) * f,
      anel: interpolate(frame, [b, b + 1, b + 4], [0, 0.9, 0], clamp),
    };
  };

  const baloes = BALOES.map((p) => nascer(baloesF + p.col * baloesStaggerF, p.y + p.h / 2));
  const pulsos = PULSOS.map((p, i) => nascer(atividadesF + i * pulsosStaggerF, p.y + p.h / 2));
  const agenda = AGENDA.map((p, i) => nascer(atividadesF + i * agendaStaggerF, p.y + p.h / 2));

  const fichas = FICHAS.map((p, i) => {
    const col = i % 2;
    const linha = Math.floor(i / 2);
    const base = col === 0 ? fichasEsqF : fichasDirF;
    return nascer(base + (2 - linha) * fichasStaggerF, p.y + p.h / 2);
  });
  const invisivel: Estado[] = FICHAS.map(() => ({ dy: 0, op: 0, lit: 0 }));

  const linhaBase = linhaApagada * interpolate(frame, [nasceF + 6, nasceF + drawF], [0, 1], clamp);
  const linhas = LINHAS.map((y, i) => {
    const t = travaF - (LINHAS.length - 1 - i) * linhaStaggerF;
    return interpolate(frame, [t - 3, t], [linhaBase, 1], { ...clamp, easing: OUT }) * passou(y);
  });

  const litBase = interpolate(
    frame,
    [nasceF + drawF, baloesF + 12, fichasDirF + 12, atividadesF + 16],
    [0.1, 0.22, 0.34, 0.46],
    clamp,
  );
  const litTrava = interpolate(frame, [travaF - 8, travaF], [0, 0.45], { ...clamp, easing: OUT });

  const nasceGlow = interpolate(
    frame, [impactFrame - 8, impactFrame, impactFrame + 10], [0, 0.22, 0], clamp,
  );
  const siloLit = Math.min(1, litBase + litTrava + nasceGlow) * passou(300);

  const imp = useImpact(frame, fps, travaF, { shake: 2.0, flashDur: 6, pulse: 0.09 });

  const branco = interpolate(frame, [travaF - 1, travaF, travaF + 2], [0, 1, 0], clamp);

  const respiro = interpolate(
    frame,
    [varreduraF + varreduraDurF, varreduraF + varreduraDurF + 5, varreduraF + varreduraDurF + 13],
    [0, 0.006, 0],
    clamp,
  );
  const afunda = interpolate(frame, [afundaF, durF - 3], [0, afundaPx], clamp);

  const cx = SILO.w / 2;
  const cy = 300;
  const corpo = 1 + imp.pulse + respiro;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={zonaX} y={zonaY} w={zonaW} h={zonaH}
        fadeL={scrimFadeL} fadeR={scrimFadeR} fadeT={scrimFadeT} fadeB={scrimFadeB}
        op={scrimOp * fade * scrimNasce}
      />

      <div
        style={{
          position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
          overflow: "hidden", pointerEvents: "none", opacity: fade,
        }}
      >
        <svg width={zonaW} height={zonaH} viewBox={`0 0 ${zonaW} ${zonaH}`}>
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
            <g transform={`translate(${siloX - zonaX} ${siloY - zonaY + afunda}) scale(${escala})`}>
              <g transform={`translate(${cx} ${cy}) scale(${corpo}) translate(${-cx} ${-cy})`}>
                <defs>
                  <clipPath id="regSistemaRevela">
                    <rect x={-CLIP_M} y={revela} width={SILO.w + CLIP_M * 2}
                      height={SILO.h + CLIP_M + 20 - revela} />
                  </clipPath>
                </defs>
                <g clipPath="url(#regSistemaRevela)">
                  <SiloWire draw={draw} lit={siloLit} />
                </g>

                <Camadas
                  fichas={invisivel}
                  baloes={baloes}
                  pulsos={pulsos}
                  agenda={agenda}
                  linhas={linhas}
                />

                {FICHAS.map((p, i) => (
                  <Ficha
                    key={`fi${i}`} p={p} e={fichas[i]}
                    cor={i % 2 === 0 ? corLead : corContato}
                  />
                ))}

                {FICHAS.map((p, i) => {
                  const e = fichas[i];
                  if (i % 2 !== 0 || e.op <= 0.02) return null;
                  const t = 0.5 + 0.5 * Math.sin(frame * 0.42 + i);
                  return (
                    <g key={`fa${i}`} opacity={e.op}>
                      <circle cx={p.x + p.w - 8} cy={p.y + p.h / 2} r={9 + t * 5}
                        fill={corLead} fillOpacity={0.1 + t * 0.14} />
                      <circle cx={p.x + p.w - 8} cy={p.y + p.h / 2} r={5}
                        fill={corLead} fillOpacity={0.45 + t * 0.55} />
                    </g>
                  );
                })}

                {BALOES.map((p, i) => (
                  <Anel key={`ab${i}`} x={p.x} y={p.y} w={p.w} h={p.h - 5}
                    op={baloes[i].anel} cor={p.ia ? KIN.cyan : KIN.gold} />
                ))}
                {PULSOS.map((p, i) => (
                  <Anel key={`ap${i}`} x={p.x} y={p.y} w={p.w} h={p.h}
                    op={pulsos[i].anel} cor={KIN.green} />
                ))}
                {AGENDA.map((p, i) => (
                  <Anel key={`aa${i}`} x={p.x} y={p.y} w={p.w} h={p.h}
                    op={agenda[i].anel} cor={KIN.gold} />
                ))}
                {FICHAS.map((p, i) => (
                  <Anel key={`af${i}`} x={p.x} y={p.y} w={p.w} h={p.h}
                    op={fichas[i].anel} cor={i % 2 === 0 ? corLead : corContato} />
                ))}

                {branco > 0.01 && (
                  <path d={SILO_PATH} fill="none" stroke={KIN.paper}
                    strokeOpacity={branco * 0.9} strokeWidth={7}
                    strokeLinecap="round" strokeLinejoin="round" />
                )}

                {scanVivo && (
                  <g opacity={interpolate(
                    frame,
                    [varreduraF, varreduraF + 2,
                     varreduraF + varreduraDurF - 1, varreduraF + varreduraDurF + 2],
                    [0, 1, 1, 0], clamp,
                  )}>
                    <rect x={VAO_X} y={scanY - 28} width={VAO_W} height={56} fill={KIN.paper}
                      fillOpacity={0.1} />
                    <line x1={VAO_X} y1={scanY} x2={VAO_X + VAO_W} y2={scanY} stroke={KIN.paper}
                      strokeOpacity={0.2} strokeWidth={13} />
                    <line x1={VAO_X} y1={scanY} x2={VAO_X + VAO_W} y2={scanY} stroke={KIN.paper}
                      strokeOpacity={0.88} strokeWidth={3.2} />
                  </g>
                )}
              </g>
            </g>
          </g>
        </svg>

        <div
          style={{
            position: "absolute",
            left: siloX + 56 * escala - zonaX,
            top: siloY + 300 * escala - zonaY,
            width: 0, height: 0,
          }}
        >
          <Ricochet frame={frame} fps={fps} impactFrame={travaF}
            colors={[KIN.gold, KIN.cyan]} count={8} spread={40} />
        </div>
      </div>

      <div
        style={{
          position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
          pointerEvents: "none", mixBlendMode: "screen", opacity: imp.flash * 0.7 * fade,
          background:
            `radial-gradient(22% 34% at ${((siloX + 56 * escala - zonaX) / zonaW) * 100}% ` +
            `${((siloY + 300 * escala - zonaY) / zonaH) * 100}%, ${KIN.paper}, transparent 70%)`,
        }}
      />
    </AbsoluteFill>
  );
};

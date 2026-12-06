import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Glifo } from "./glifosV2";
import { BolhaMsg, dBolha } from "./kitEnxameLoja";
import { LajeDefs, MORTO, ModuloSistema } from "./lajeVps";

export const mensagemQueChegaSchema = z.object({
  durF: z.number(), impactFrame: z.number(), transparent: z.boolean(), fSai: z.number(),
  zonaX: z.number(), zonaY: z.number(), zonaW: z.number(), zonaH: z.number(),
  scrimOp: z.number(), fadeL: z.number(), fadeR: z.number(), fadeT: z.number(), fadeB: z.number(),
  colunaX: z.number(),
  clinicaY: z.number(), clinicaTam: z.number(),
  recepY: z.number(), recepTam: z.number(),
  nBaloes: z.number(), balaoTam: z.number(),
  balaoY: z.number(), balaoW: z.number(), balaoH: z.number(),
  avatarY: z.number(), avatarTam: z.number(),
  placaY: z.number(), placaW: z.number(), placaH: z.number(),
  fClinica: z.number(), fRecep: z.number(), fPilha: z.number(), fWhats: z.number(),
  fCusta: z.number(), fCondensa: z.number(), fVoce: z.number(), fAgencia: z.number(),
  fDesce: z.number(),
  shake: z.number(),
  corOuro: z.string(), corCiano: z.string(), corVerde: z.string(), corMorto: z.string(),
});
type Props = z.infer<typeof mensagemQueChegaSchema>;
const ip = (f: number, a: number, b: number, x: number, y: number, e?: (t: number) => number) =>
  interpolate(f, [a, b], [x, y], e ? { ...clamp, easing: e } : clamp);

export const MotionMensagemQueChega: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, p.impactFrame, { shake: p.shake, pulse: 0.16, flashDur: 9 });
  const fade = ip(frame, 0, 5, 0, 1) * (1 - ip(frame, p.fSai, p.durF, 0, 1));
  const cx = p.colunaX;
  const pClinica = ip(frame, p.fClinica, p.fClinica + 8, 0, 1, SNAP);
  const pRecep = ip(frame, p.fRecep, p.fRecep + 8, 0, 1, OUT);
  const condensa = ip(frame, p.fCondensa, p.fCondensa + 8, 0, 1, SUCK);
  const pBalao = ip(frame, p.fCondensa + 4, p.fCondensa + 10, 0, 1);
  const pAvatar = ip(frame, p.fVoce, p.fVoce + 9, 0, 1, SNAP);
  const pPlaca = ip(frame, p.fAgencia, p.fAgencia + 12, 0, 1, OUT);
  const pModulo = ip(frame, p.impactFrame, p.impactFrame + 6, 0, 1, SNAP);

  const tDesce = ip(frame, p.fDesce, p.impactFrame, 0, 1, SUCK);
  const balY = p.balaoY + tDesce * (p.placaY - p.placaH / 2 - p.balaoY);
  const balYant = p.balaoY + ip(frame - 1, p.fDesce, p.impactFrame, 0, 1, SUCK) * (p.placaY - p.placaH / 2 - p.balaoY);
  const vel = Math.abs(balY - balYant);

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg }}>
      <ScrimBox x={p.zonaX} y={p.zonaY} w={p.zonaW} h={p.zonaH}
                fadeL={p.fadeL} fadeR={p.fadeR} fadeT={p.fadeT} fadeB={p.fadeB}
                op={p.scrimOp * fade} />
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <LajeDefs id="mqc" />
          <clipPath id="mqc-clip">
            <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
          </clipPath>
        </defs>
        <g clipPath="url(#mqc-clip)" opacity={fade}>
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>
            <g opacity={pClinica * (1 - condensa * 0.55)}>
              <Glifo nome="clinica" cor={p.corOuro} tam={p.clinicaTam * (0.7 + 0.3 * pClinica)}
                     x={cx} y={p.clinicaY} peso={1.9} filtro="url(#mqc-glow)" />
            </g>
            <g opacity={(1 - condensa)}>
              <Glifo nome="silhueta" cor={p.corOuro} tam={p.recepTam} x={cx} y={p.recepY}
                     peso={1.9} opacidade={pRecep} />
              {Array.from({ length: p.nBaloes }, (_, i) => {
                const f0 = p.fPilha + i * 2;
                const t = ip(frame, f0, f0 + 10, 0, 1, SNAP);
                if (t <= 0.01) return null;
                const col = i % 4; const lin = Math.floor(i / 4);
                const x = cx - 48 + col * 32 + lin * 16;
                const y = p.recepY + 4 + lin * 22;
                return (
                  <path key={i} d={dBolha(x, y - (1 - t) * 90, p.balaoTam, p.balaoTam * 0.66, 5)}
                        fill={p.corVerde} fillOpacity={0.2} stroke={p.corVerde} strokeWidth={1.8}
                        opacity={t * 0.95} />
                );
              })}
              <Glifo nome="whatsapp" cor={p.corVerde} tam={40} x={cx} y={p.recepY + 16} peso={2}
                     opacidade={ip(frame, p.fWhats, p.fWhats + 6, 0, 1)} filtro="url(#mqc-glow)" />
              <g opacity={ip(frame, p.fCusta, p.fCusta + 6, 0, 1)}>
                <Glifo nome="etiquetapreco" cor={p.corOuro} tam={40} x={cx + 74} y={p.recepY + 34}
                       peso={1.9} filtro="url(#mqc-glow)" />
                <text x={cx + 74} y={p.recepY + 30} fontSize={30} fill={p.corCiano}
                      textAnchor="middle" fontFamily="ui-sans-serif, system-ui"
                      opacity={0.6 + 0.4 * Math.sin(frame * 0.28)}>?</text>
              </g>
            </g>
            {pBalao > 0.01 && (
              <g opacity={pBalao} transform={`translate(0 ${vel > 4 ? Math.sin(frame) * 0 : 0})`}>
                {[0.28, 0.16, 0.08].map((o, i) =>
                  vel > 1.2 ? (
                    <g key={i} opacity={o}>
                      <BolhaMsg cx={cx} cy={balY - (i + 1) * vel * 1.6} w={p.balaoW} h={p.balaoH}
                                cor={p.corVerde} sw={2.4} op={0.7} fillOp={0.1} r={12} />
                    </g>
                  ) : null,
                )}
                <BolhaMsg cx={cx} cy={balY} w={p.balaoW} h={p.balaoH} cor={p.corVerde}
                          sw={3} op={0.95} fillOp={0.14} r={12} />
                {[0, 1, 2].map((i) => (
                  <line key={i} x1={cx - p.balaoW * 0.32} y1={balY - 14 + i * 13}
                        x2={cx + p.balaoW * (i === 2 ? 0.06 : 0.3)} y2={balY - 14 + i * 13}
                        stroke={p.corVerde} strokeWidth={2.4} opacity={0.75} strokeLinecap="round" />
                ))}
              </g>
            )}
            {pPlaca > 0.01 && (
              <g opacity={pPlaca}>
                <rect x={cx - p.placaW / 2} y={p.placaY - p.placaH / 2} width={p.placaW}
                      height={p.placaH} rx={10} fill={KIN.bg} fillOpacity={0.4}
                      stroke={p.corOuro} strokeWidth={2.6} />
                {[0, 1, 2].map((i) => (
                  <Glifo key={i} nome="agente" cor={p.corCiano} tam={18}
                         x={cx - 42 + i * 42} y={p.placaY - p.placaH / 2 + 16} peso={2}
                         opacidade={ip(frame, p.fAgencia + 6 + i * 3, p.fAgencia + 14 + i * 3, 0, 1)} />
                ))}
                {pModulo > 0.01 && (
                  <ModuloSistema x={cx} y={p.placaY + p.placaH / 2 - 12} w={72} h={44}
                                 estado="solido" whats={pModulo} pulso={1 + imp.pulse}
                                 op={pModulo} cor={p.corOuro} glow="url(#mqc-glow)" />
                )}
              </g>
            )}
            {pAvatar > 0.01 && (
              <g opacity={pAvatar}>
                <circle cx={cx} cy={p.avatarY} r={p.avatarTam * 0.62} fill="none"
                        stroke={p.corOuro} strokeWidth={1.8} opacity={0.5} />
                <Glifo nome="avatar" cor={p.corOuro} tam={p.avatarTam} x={cx} y={p.avatarY}
                       peso={1.9} filtro="url(#mqc-glow)" />
              </g>
            )}
          </g>
        </g>
      </svg>
      <div style={{ display: "none" }}>{`${MORTO}${p.corMorto}`}</div>
    </AbsoluteFill>
  );
};

export const mensagemQueChegaDefaults: Props = {
  durF: 347, impactFrame: 339, transparent: true, fSai: 339,
  zonaX: 1080, zonaY: 140, zonaW: 410, zonaH: 510,
  scrimOp: 0.8, fadeL: 40, fadeR: 40, fadeT: 40, fadeB: 40,
  colunaX: 1285,
  clinicaY: 220, clinicaTam: 84,
  recepY: 330, recepTam: 60,
  nBaloes: 7, balaoTam: 28,
  balaoY: 420, balaoW: 200, balaoH: 64,
  avatarY: 560, avatarTam: 72,
  placaY: 570, placaW: 300, placaH: 110,
  fClinica: 12, fRecep: 67, fPilha: 86, fWhats: 98,
  fCusta: 126, fCondensa: 155, fVoce: 210, fAgencia: 236,
  fDesce: 249,
  shake: 2,
  corOuro: KIN.gold, corCiano: KIN.cyan, corVerde: KIN.green, corMorto: MORTO,
};

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { Feixe, fendaGap, fendaXY, Porta, PORTA, Telinha } from "./portaDaVps";

export const senhaAsCegasSchema = z.object({
  durF: z.number().default(249),

  impactFrame: z.number().default(12),
  transparent: z.boolean().default(true),

  fadeInF: z.number().default(4),
  fadeOutF: z.number().default(10),

  zonaX: z.number().default(1450),
  zonaY: z.number().default(0),
  zonaW: z.number().default(250),
  zonaH: z.number().default(630),

  placaX: z.number().default(1458),
  placaY: z.number().default(8),
  placaW: z.number().default(234),
  placaH: z.number().default(616),
  scrimOp: z.number().default(1),
  bordaSw: z.number().default(2),

  portaX: z.number().default(1590),
  portaY: z.number().default(580),
  portaW: z.number().default(168),
  portaH: z.number().default(330),

  portaSw: z.number().default(5),

  macanetaL: z.number().default(38),
  macanetaSw: z.number().default(10),
  macanetaPivoR: z.number().default(9),
  giroIni: z.number().default(20),
  giroFim: z.number().default(90),

  eloTam: z.number().default(74),
  eloX0: z.number().default(1430),
  senhaTam: z.number().default(68),
  senhaX0: z.number().default(1430),

  fEloEntra: z.number().default(0),
  fEloLanda: z.number().default(9),
  fVarredura: z.number().default(32),
  varreduraDurF: z.number().default(6),
  fPulsoSeis: z.number().default(38),
  fSenhaEntra: z.number().default(81),
  fSenhaEncosta: z.number().default(101),
  fSenhaLanda: z.number().default(105),
  fGira: z.number().default(140),
  giraDurF: z.number().default(12),
  fConectado: z.number().default(187),
  abreDurF: z.number().default(12),
  feixeDurF: z.number().default(6),
  feixeMorreF: z.number().default(8),
  fMaquina: z.number().default(215),
  maquinaDurF: z.number().default(10),

  feixeX: z.number().default(1590),
  feixeY0: z.number().default(480),
  feixeY1: z.number().default(26),
  feixeSw: z.number().default(5),

  telinhaX: z.number().default(1596),
  telinhaY: z.number().default(520),
  telinhaW: z.number().default(112),
  telinhaH: z.number().default(58),

  telinhaFillOp: z.number().default(0.3),
  statusR: z.number().default(8),
  statusX1: z.number().default(1570),
  statusX2: z.number().default(1596),
  statusY: z.number().default(528),

  shakeIp: z.number().default(2.4),
  shakeConectado: z.number().default(4),

  corOuro: z.string().default(KIN.gold),
  corVerde: z.string().default(KIN.green),
  corCiano: z.string().default(KIN.cyan),
  corMorto: z.string().default("#5A6470"),
});

export type SenhaAsCegasProps = z.infer<typeof senhaAsCegasSchema>;
export const senhaAsCegasDefaults: SenhaAsCegasProps = senhaAsCegasSchema.parse({});

const ABRE_FX = 0.82;

const bump = (f: number, at: number, dur: number) =>
  f < at || f > at + dur ? 0 : Math.sin(((f - at) / dur) * Math.PI);

const Elo: React.FC<{
  x: number; y: number; tam: number; cor: string; esc?: number; op?: number; luz?: boolean; glow?: string;
}> = ({ x, y, tam, cor, esc = 1, op = 1, luz = true, glow }) => {
  if (op <= 0.005 || esc <= 0.02) return null;
  return (
    <g opacity={op} transform={`translate(${x} ${y}) scale(${esc.toFixed(4)})`}>
      <ellipse cx={0} cy={0} rx={tam * 0.34} ry={tam * 0.23} fill={cor} fillOpacity={luz ? 0.16 : 0.5}
               stroke={cor} strokeWidth={tam * 0.1} filter={luz ? glow : undefined} />
    </g>
  );
};

export const MotionSenhaAsCegas: React.FC<SenhaAsCegasProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const G = "url(#sac-glow)";

  const fade = Math.min(
    interpolate(frame + 1, [0, p.fadeInF], [0, 1], { ...clamp, easing: OUT }),
    interpolate(frame, [p.durF - p.fadeOutF - 1, p.durF - 1], [1, 0], clamp),
  );
  if (fade <= 0.004) return null;

  const x0 = p.portaX - p.portaW / 2;
  const y0 = p.portaY - p.portaH;
  const fenda = fendaXY({ x: p.portaX, y: p.portaY, h: p.portaH });
  const gap = fendaGap(p.portaW);
  const total = PORTA.pontos * gap;
  const pontoR = PORTA.pontoR * (p.portaW / PORTA.w);
  const pontoCx = (i: number) => fenda.x - total / 2 + gap * (i + 0.5);
  const sextoX = pontoCx(PORTA.pontos - 1);

  const abertura = interpolate(frame, [p.fConectado - 2, p.fConectado + p.abreDurF], [0, 1], { ...clamp, easing: SNAP });
  const sxFolha = 1 - ABRE_FX * abertura;
  const macX = x0 + p.portaW * PORTA.macaneta.fx * sxFolha;
  const macY = y0 + p.portaH * PORTA.macaneta.fy;

  const uElo = interpolate(frame, [p.fEloEntra, p.fEloLanda], [0, 1], { ...clamp, easing: SUCK });
  const eloX = p.eloX0 + (sextoX - p.eloX0) * uElo;
  const uEloAnt = interpolate(frame - 1, [p.fEloEntra, p.fEloLanda], [0, 1], { ...clamp, easing: SUCK });
  const velElo = Math.abs(eloX - (p.eloX0 + (sextoX - p.eloX0) * uEloAnt));

  const uEngole = interpolate(frame, [p.fEloLanda, p.impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const escElo = 1 - 0.88 * uEngole;
  const opElo = frame < p.fEloEntra ? 0 : 1 - interpolate(uEngole, [0.55, 1], [0, 1], clamp);

  const trava = interpolate(frame, [p.impactFrame - 4, p.impactFrame], [0, 1], { ...clamp, easing: SNAP });
  const imp = useImpact(frame, fps, p.impactFrame, { shake: p.shakeIp, pulse: 0.1 });

  const respiro = 0.5 + 0.5 * Math.cos((frame / fps) * 1.4 * Math.PI * 2);
  const opVao = 1 - interpolate(frame, [p.impactFrame - 5, p.impactFrame - 1], [0, 1], clamp);

  const uVarr = interpolate(frame, [p.fVarredura, p.fVarredura + p.varreduraDurF], [0, 1], { ...clamp, easing: OUT });
  const varrX = fenda.x - total / 2 - 8 + (total + 16) * uVarr;
  const opVarr = frame >= p.fVarredura && frame <= p.fVarredura + p.varreduraDurF + 1
    ? Math.min(1, Math.sin(Math.max(0.001, uVarr) * Math.PI) * 1.8) : 0;
  const pulsoSeis = Math.max(bump(frame, p.fPulsoSeis, 8), bump(frame, p.fGira, 10));

  const uSenha = interpolate(frame, [p.fSenhaEntra, p.fSenhaEncosta], [0, 1], clamp);
  const senhaX = p.senhaX0 + (macX - p.senhaX0) * uSenha;
  const escSenha = 1 - 0.86 * interpolate(frame, [p.fSenhaEncosta, p.fSenhaLanda], [0, 1], { ...clamp, easing: SUCK });
  const opSenha = frame < p.fSenhaEntra ? 0
    : 1 - interpolate(frame, [p.fSenhaLanda - 3, p.fSenhaLanda], [0, 1], clamp);

  const ESPERA_F = 14;
  const OCIO: [number, number][] = [
    [p.impactFrame + 11, p.fVarredura],
    [p.fPulsoSeis + 8, p.fSenhaEntra],
    [p.fSenhaLanda, p.fGira],
    [p.fGira + p.giraDurF + ESPERA_F, p.fConectado - 2],
  ];
  const jan = OCIO.find(([a, b]) => frame > a && frame < b);
  const carga = jan
    ? (0.5 - 0.5 * Math.cos(((frame - jan[0]) / fps) * Math.PI * 2)) * Math.min(1, (jan[1] - frame) / 6)
    : 0;

  const uGira = interpolate(frame, [p.fGira - p.giraDurF, p.fGira], [0, 1], { ...clamp, easing: SNAP });
  const giro = p.giroIni + (p.giroFim - p.giroIni) * uGira;

  const impC = useImpact(frame, fps, p.fConectado, { shake: p.shakeConectado, pulse: 0.14 });
  const pFeixe = interpolate(frame, [p.fConectado, p.fConectado + p.feixeDurF], [0, 1], { ...clamp, easing: OUT });
  const opFeixe = pFeixe * (1 - interpolate(frame,
    [p.fConectado + p.feixeDurF, p.fConectado + p.feixeDurF + p.feixeMorreF], [0, 1], clamp));
  const flashC = interpolate(frame - p.fConectado, [0, 2, 9], [0.95, 0.5, 0], clamp) * (frame >= p.fConectado ? 1 : 0);

  const opFresta = interpolate(frame,
    [p.fConectado + p.feixeDurF + p.feixeMorreF - 2, p.fConectado + p.feixeDurF + p.feixeMorreF + 6],
    [0, 1], clamp);

  const brilhoFresta = 0.86 + 0.14 * (0.5 - 0.5 * Math.cos((frame / fps) * Math.PI * 2));

  const pMaq = interpolate(frame, [p.fMaquina, p.fMaquina + p.maquinaDurF], [0, 1], { ...clamp, easing: OUT });
  const pisc1 = 0.35 + 0.65 * (Math.sin((frame / fps) * 2.2 * Math.PI * 2) > 0 ? 1 : 0);
  const pisc2 = 0.35 + 0.65 * (Math.cos((frame / fps) * 1.5 * Math.PI * 2) > 0 ? 1 : 0);

  const shakeX = imp.shakeX + impC.shakeX;
  const shakeY = imp.shakeY + impC.shakeY;
  const pulsoPorta = 1 + imp.pulse * 0.5 + impC.pulse;

  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <GlowDefs id="sac-glow" std={4.2} />
          <clipPath id="sac-placa">
            <rect x={p.placaX} y={p.placaY} width={p.placaW} height={p.placaH} />
          </clipPath>
          <filter id="sac-mbh" x="-90%" y="-60%" width="280%" height="220%">
            <feGaussianBlur stdDeviation={`${Math.min(9, velElo * 0.42).toFixed(2)} 0.8`} />
          </filter>
          <radialGradient id="sac-flash">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.5} />
            <stop offset="42%" stopColor="#FFFFFF" stopOpacity={0.16} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="sac-clarao">
            <stop offset="0%" stopColor={p.corOuro} stopOpacity={0.55} />
            <stop offset="45%" stopColor={p.corOuro} stopOpacity={0.14} />
            <stop offset="100%" stopColor={p.corOuro} stopOpacity={0} />
          </radialGradient>
          <linearGradient id="sac-fresta" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.corCiano} stopOpacity={0} />
            <stop offset="28%" stopColor={p.corCiano} stopOpacity={0.55} />
            <stop offset="72%" stopColor={p.corCiano} stopOpacity={0.55} />
            <stop offset="100%" stopColor={p.corCiano} stopOpacity={0} />
          </linearGradient>
        </defs>

        <g clipPath="url(#sac-placa)" opacity={fade}>
          <rect x={p.placaX} y={p.placaY} width={p.placaW} height={p.placaH}
                fill={KIN.bg} fillOpacity={p.scrimOp} />
          <rect x={p.placaX + p.bordaSw / 2} y={p.placaY + p.bordaSw / 2}
                width={p.placaW - p.bordaSw} height={p.placaH - p.bordaSw}
                fill="none" stroke={p.corOuro} strokeWidth={p.bordaSw} strokeOpacity={0.5} />

          <g transform={`translate(${shakeX.toFixed(2)} ${shakeY.toFixed(2)})`}>
            <Porta x={p.portaX} y={p.portaY} w={p.portaW} h={p.portaH}
                   p={1} abertura={abertura} pontosAcesos={5} pontosPiscando={0}
                   pulso={pulsoPorta} cor={p.corOuro} sw={p.portaSw} glow={G} />

            {abertura > 0.05 && (
              <rect x={x0 + p.portaW * sxFolha - 2} y={y0 + 4} width={4} height={p.portaH - 8}
                    fill="url(#sac-fresta)" opacity={opFresta * brilhoFresta} />
            )}

            {pMaq > 0.01 && (
              <g>
                <Telinha x={p.telinhaX} y={p.telinhaY} w={p.telinhaW} h={p.telinhaH}
                         cursor={0} p={pMaq} fillOp={p.telinhaFillOp}
                         op={Math.min(1, pMaq * 1.4)} glow={G} />
                {pMaq > 0.85 && (
                  <g>
                    <circle cx={p.statusX1} cy={p.statusY} r={p.statusR} fill={p.corVerde}
                            opacity={pisc1} filter={G} />
                    <circle cx={p.statusX2} cy={p.statusY} r={p.statusR} fill={p.corCiano}
                            opacity={pisc2} filter={G} />
                  </g>
                )}
              </g>
            )}

            {opVao > 0.01 && (
              <circle cx={sextoX} cy={fenda.y} r={pontoR} fill="none" stroke={p.corMorto}
                      strokeWidth={2.8} strokeDasharray="5 4"
                      opacity={opVao * (0.45 + 0.55 * respiro)} />
            )}

            {trava > 0.01 && (
              <g>
                <circle cx={sextoX} cy={fenda.y} r={pontoR * 1.18 * (1 + 0.35 * (1 - trava))}
                        fill={p.corVerde} opacity={Math.min(1, trava * 1.2)} filter={G} />
              </g>
            )}

            {opVarr > 0.01 && (
              <rect x={varrX - 7} y={fenda.y - pontoR * 2.1} width={14} height={pontoR * 4.2} rx={7}
                    fill={p.corVerde} opacity={opVarr * 0.85} filter={G} />
            )}
            {pulsoSeis > 0.01 && (
              <g opacity={pulsoSeis}>
                {Array.from({ length: PORTA.pontos }, (_, i) => (
                  <circle key={i} cx={pontoCx(i)} cy={fenda.y} r={pontoR * (1.5 + 0.5 * pulsoSeis)}
                          fill="none" stroke={i === PORTA.pontos - 1 ? p.corVerde : p.corOuro}
                          strokeWidth={2.4} opacity={0.8} filter={G} />
                ))}
              </g>
            )}

            {carga > 0.01 && (
              <g opacity={0.42 * carga}>
                {Array.from({ length: PORTA.pontos }, (_, i) => (
                  <circle key={i} cx={pontoCx(i)} cy={fenda.y} r={pontoR * (1.2 + 0.26 * carga)}
                          fill="none" stroke={i === PORTA.pontos - 1 ? p.corVerde : p.corOuro}
                          strokeWidth={2} filter={G} />
                ))}
              </g>
            )}

            <g transform={`translate(${macX} ${macY}) rotate(${giro.toFixed(2)})`}>
              <rect x={-p.macanetaSw * 0.5} y={-p.macanetaSw / 2} width={p.macanetaL + p.macanetaSw * 0.5}
                    height={p.macanetaSw} rx={p.macanetaSw / 2} fill={p.corOuro} opacity={0.94} filter={G} />
            </g>
            <circle cx={macX} cy={macY} r={p.macanetaPivoR * (1 + 0.16 * carga)} fill={KIN.bg}
                    stroke={p.corOuro} strokeWidth={3} filter={G} />

            {opFeixe > 0.01 && (
              <Feixe x1={p.feixeX} y1={p.feixeY0} x2={p.feixeX} y2={p.feixeY1}
                     p={pFeixe} rastro={1 - pFeixe} cor={p.corCiano} sw={p.feixeSw}
                     op={opFeixe} glow={G} />
            )}

            {opElo > 0.01 && (
              <g filter={velElo > 2 ? "url(#sac-mbh)" : undefined}>
                <Elo x={eloX} y={fenda.y} tam={p.eloTam} cor={p.corOuro} esc={escElo} op={opElo} glow={G} />
              </g>
            )}

            {opSenha > 0.01 && (
              <Elo x={senhaX} y={macY} tam={p.senhaTam} cor={p.corMorto} esc={escSenha}
                   op={opSenha} luz={false} />
            )}

            {imp.flash > 0.01 && (
              <circle cx={sextoX} cy={fenda.y} r={150} fill="url(#sac-clarao)" opacity={imp.flash * 2} />
            )}

            {flashC > 0.01 && (
              <circle cx={fenda.x} cy={fenda.y} r={230} fill="url(#sac-flash)" opacity={flashC} />
            )}
          </g>
        </g>
      </svg>

      <div style={{
        position: "absolute", left: p.placaX, top: p.placaY, width: p.placaW, height: p.placaH,
        overflow: "hidden", pointerEvents: "none",
      }}>
        <div style={{
          position: "absolute", left: sextoX - p.placaX - 1, top: fenda.y - p.placaY - 1,
          width: 2, height: 2,
          opacity: fade * (1 - interpolate(frame, [p.impactFrame + 5, p.impactFrame + 11], [0, 1], clamp)),
        }}>
          <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                    colors={[p.corVerde, p.corOuro]} count={7} spread={26} />
        </div>
        <div style={{
          position: "absolute", left: p.portaX - p.placaX - 1, top: fenda.y - p.placaY - 1,
          width: 2, height: 2,
          opacity: fade * (1 - interpolate(frame, [p.fConectado + 8, p.fConectado + 16], [0, 1], clamp)),
        }}>
          <Ricochet frame={frame} fps={fps} impactFrame={p.fConectado}
                    colors={[p.corCiano, p.corOuro]} count={12} spread={62} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

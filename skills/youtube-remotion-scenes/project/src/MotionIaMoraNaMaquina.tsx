import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, SNAP, SUCK, useImpact } from "./fx";
import {
  ChassiMaquina, FlashNaZona, ledsDaBaia, MAQUINA, maquinaGeo, RicocheteNaZona,
} from "./maquinaRemota";
import { Baia, Notebook, notebookGeo } from "./rackVps";
import { ScrimBox } from "./scrimBox";

export const iaMoraNaMaquinaSchema = z.object({
  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean(),

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),

  baseX: z.number(),
  baseY: z.number(),
  notebookY: z.number(),
  escalaNotebook: z.number(),
  scrim: z.number(),

  scrimFranjaDir: z.number(),
  corMaquina: z.string(),
  corIA: z.string(),
  corLed: z.string(),
});
type Props = z.infer<typeof iaMoraNaMaquinaSchema>;

const F_NUCLEO = 12;
const F_COMPORTA = 27;
const F_TRAVA = 42;
const F_CHIP = 71;
const F_CODE = 120;

const GRAV = Easing.bezier(0.5, 0, 0.85, 0.35);

export const MotionIaMoraNaMaquina: React.FC<Props> = ({
  impactFrame, durF, transparent, zonaX, zonaY, zonaW, zonaH,
  baseX, baseY, notebookY, escalaNotebook, scrim, scrimFranjaDir,
  corMaquina, corIA, corLed,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: 3.0, pulse: 0.07,
  });

  const FIM = durF - 1;
  const fade = interpolate(frame, [0, 6, FIM - 5, FIM], [0, 1, 1, 0], clamp);

  const g = maquinaGeo(baseX, baseY);
  const nb = notebookGeo(baseX, notebookY, escalaNotebook);
  const bIA = g.baia(MAQUINA.BAIA_IA);
  const cxIA = bIA.x + bIA.w / 2;
  const cyIA = bIA.y + bIA.h / 2;

  const A = { x: nb.boca.x, y: nb.boca.y };
  const B = { x: baseX, y: notebookY + 4 };
  const CTRL = { x: baseX - 14, y: (notebookY + cyIA) / 2 + 40 };
  const C = { x: bIA.x, y: cyIA };
  const FIO = `M ${B.x} ${B.y} Q ${CTRL.x} ${CTRL.y} ${C.x} ${C.y}`;
  const bez = (k: number) => ({
    x: (1 - k) ** 2 * B.x + 2 * (1 - k) * k * CTRL.x + k * k * C.x,
    y: (1 - k) ** 2 * B.y + 2 * (1 - k) * k * CTRL.y + k * k * C.y,
  });
  const rota = (t: number) => {
    if (t < 0.2) return { x: A.x + (B.x - A.x) * (t / 0.2), y: A.y + (B.y - A.y) * (t / 0.2) };
    if (t < 0.8) return bez((t - 0.2) / 0.6);
    const k = (t - 0.8) / 0.2;
    return { x: C.x + (cxIA - C.x) * k, y: C.y + (cyIA - C.y) * k };
  };

  const tRota = interpolate(frame, [F_TRAVA - 11, F_TRAVA], [0, 1], { ...clamp, easing: SUCK });
  const tAnt = interpolate(frame - 1, [F_TRAVA - 11, F_TRAVA], [0, 1], { ...clamp, easing: SUCK });
  const p = rota(tRota);
  const pAnt = rota(tAnt);
  const velN = Math.hypot(p.x - pAnt.x, p.y - pAnt.y);
  const angN = velN > 0.01 ? (Math.atan2(p.y - pAnt.y, p.x - pAnt.x) * 180) / Math.PI : 0;

  const rastro =
    Math.min(1.2, velN / 12) * interpolate(frame, [F_TRAVA - 4, F_TRAVA], [1, 0], clamp);
  const nasce = spring({
    frame: frame - F_NUCLEO, fps, config: { damping: 11, mass: 0.4, stiffness: 220 },
  });
  const pulsoCode = spring({
    frame: frame - F_CODE, fps, config: { damping: 9, mass: 0.5, stiffness: 200 },
  });
  const rNucleo = 15 * nasce * (1 + interpolate(pulsoCode, [0, 0.45, 1], [0, 0.4, 0], clamp));

  const telaOn =
    interpolate(frame, [F_NUCLEO, F_NUCLEO + 5], [0, 1], clamp) *
    interpolate(frame, [F_TRAVA - 1, F_TRAVA], [1, 0], clamp);
  const brilhoNb = interpolate(frame, [F_TRAVA, F_TRAVA + 6], [1, 0.42], clamp);

  const porta = interpolate(frame, [F_COMPORTA, F_COMPORTA + 7], [0, 1], { ...clamp, easing: SNAP });
  const fioDraw = interpolate(frame, [F_COMPORTA + 2, F_COMPORTA + 12], [0, 1], {
    ...clamp, easing: Easing.out(Easing.cubic),
  });
  const fioOp = interpolate(frame, [F_CODE, F_CODE + 14], [1, 0], clamp);

  const ocupada = interpolate(frame, [F_TRAVA - 3, F_TRAVA + 1], [0, 1], clamp);

  const fenda = { x: g.caixa.x + g.caixa.w - 54, y: g.caixa.y - 13, w: 52, h: 10 };
  const chipX = fenda.x + fenda.w / 2;
  const chipDe = notebookY + 26;
  const tChip = interpolate(frame, [F_CHIP, F_CHIP + 13], [0, 1], { ...clamp, easing: GRAV });
  const tChipAnt = interpolate(frame - 1, [F_CHIP, F_CHIP + 13], [0, 1], { ...clamp, easing: GRAV });
  const yChip = chipDe + (fenda.y + 2 - chipDe) * tChip;
  const stChip = Math.min(0.6, ((tChip - tChipAnt) * (fenda.y - chipDe)) / 16);
  const entra = interpolate(frame, [F_CHIP + 13, F_CHIP + 22], [0, 1], { ...clamp, easing: SUCK });
  const opChip =
    interpolate(frame, [F_CHIP - 1, F_CHIP + 2], [0, 1], clamp) *
    interpolate(frame, [F_CHIP + 17, F_CHIP + 23], [1, 0], clamp);

  const degrau = interpolate(frame, [F_CODE, F_CODE + 9], [0, 1], clamp);
  const ledsIA = ledsDaBaia(g, MAQUINA.BAIA_IA);
  const ledsBanco = ledsDaBaia(g, MAQUINA.BAIA_BANCO);
  const brilhoLed = (k: number, vivo: number) =>
    vivo *
    (0.3 + 0.28 * (0.5 + 0.5 * Math.sin((frame / fps) * 0.8 * Math.PI * 2 + k * 2.1))) *
    (1 + 0.9 * degrau);

  const resp = 1 + Math.sin(frame * 0.07) * 0.006;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={0} y={zonaY} w={zonaX + zonaW + scrimFranjaDir} h={zonaH}
        fadeL={0} fadeR={scrimFranjaDir} fadeT={40} fadeB={44}
        op={scrim * fade}
      />

      <div
        style={{
          position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute", left: 0, top: 0, width: zonaW, height: zonaH,
            transform: `translate(${shakeX}px, ${shakeY}px)`, opacity: fade,
          }}
        >
          <svg width={zonaW} height={zonaH} style={{ position: "absolute", inset: 0 }}>
            {fioDraw > 0.01 && fioOp > 0.01 && (
              <g opacity={fioOp}>
                <path d={FIO} fill="none" stroke={corIA} strokeOpacity={0.16} strokeWidth={16}
                  pathLength={1000} strokeDasharray={1000} strokeDashoffset={1000 * (1 - fioDraw)}
                  strokeLinecap="round" />
                <path d={FIO} fill="none" stroke={corIA} strokeOpacity={0.85} strokeWidth={3.4}
                  pathLength={1000} strokeDasharray={1000} strokeDashoffset={1000 * (1 - fioDraw)}
                  strokeLinecap="round" />
              </g>
            )}

            <g>
              {telaOn > 0.01 && (
                <rect x={nb.tela.x + 6} y={nb.tela.y + 6} width={nb.tela.w - 12}
                  height={nb.tela.h - 12} rx={7} fill={corIA} fillOpacity={0.16 * telaOn} />
              )}
              <Notebook x={baseX} y={notebookY} escala={escalaNotebook} cor={corMaquina}
                brilho={brilhoNb} stroke={6} />
            </g>

            <g transform={`translate(${baseX} ${baseY}) scale(${resp * (1 + pulse * 0.3)}) translate(${-baseX} ${-baseY})`}>
              <ChassiMaquina g={g} cor={corMaquina} />

              <rect x={fenda.x} y={fenda.y} width={fenda.w} height={fenda.h} rx={3}
                fill={KIN.bg} stroke={corMaquina} strokeWidth={2.6} strokeOpacity={0.6} />

              <Baia g={g} i={MAQUINA.BAIA_BANCO} estado="ocupada" cor={corMaquina}
                corLed="transparent" p={1} />
              <Baia g={g} i={MAQUINA.BAIA_IA} estado="vazia" cor={corMaquina} p={1} />
              {ocupada > 0.01 && (
                <Baia g={g} i={MAQUINA.BAIA_IA} estado="ocupada" cor={corMaquina}
                  corLed="transparent" p={ocupada} />
              )}

              {porta > 0.02 && (
                <>
                  <line x1={C.x} y1={cyIA - 16} x2={C.x} y2={cyIA + 16} stroke={corIA}
                    strokeWidth={5} strokeLinecap="round" opacity={porta * 0.9} />
                  <g transform={`rotate(${64 * porta} ${C.x} ${cyIA - 16})`}>
                    <path d={`M ${C.x} ${cyIA - 16} L ${C.x} ${cyIA + 16} L ${C.x + 9} ${cyIA + 12} L ${C.x + 9} ${cyIA - 12} Z`}
                      fill={KIN.bg} fillOpacity={0.92} stroke={corMaquina} strokeWidth={3}
                      strokeLinejoin="round" opacity={0.45 + porta * 0.55} />
                  </g>
                </>
              )}

              {ledsBanco.map((l, k) => (
                <circle key={`b${k}`} cx={l.cx} cy={l.cy} r={l.r} fill={corLed}
                  opacity={brilhoLed(k, 1)} />
              ))}
              {ledsIA.map((l, k) => (
                <circle key={`i${k}`} cx={l.cx} cy={l.cy} r={l.r} fill={corLed}
                  opacity={brilhoLed(k + 5, ocupada)} />
              ))}
            </g>

            {nasce > 0.01 && (
              <g
                opacity={interpolate(frame, [F_NUCLEO - 1, F_NUCLEO + 3], [0, 1], clamp)}
                transform={`translate(${p.x} ${p.y})`}
              >
                <g transform={`rotate(${angN}) scale(${1 + rastro} ${1 / (1 + rastro * 0.4)})`}>
                  <circle r={rNucleo * 2.3} fill={corIA} fillOpacity={0.14} />
                </g>
                <circle r={rNucleo} fill={corIA} fillOpacity={0.8} />
                <circle r={rNucleo * 1.85} fill="none" stroke={corIA} strokeWidth={2.6}
                  strokeOpacity={0.5 + 0.4 * degrau} />
              </g>
            )}

            {opChip > 0.01 && (
              <g opacity={opChip}
                transform={`translate(${chipX} ${yChip}) scale(${1 - entra * 0.5} ${(1 + stChip) * (1 - entra * 0.85)})`}>
                <rect x={-19} y={-12} width={38} height={24} rx={4} fill={KIN.bg}
                  stroke={corMaquina} strokeWidth={3} />
                <rect x={-9} y={-5} width={18} height={10} rx={2} fill={corMaquina}
                  fillOpacity={0.55} />
                {[-1, 1].map((s) =>
                  [0, 1, 2].map((k) => (
                    <line key={`${s}${k}`} x1={s * 19} y1={-7 + k * 7} x2={s * 26} y2={-7 + k * 7}
                      stroke={corMaquina} strokeWidth={2.6} strokeLinecap="round" opacity={0.8} />
                  )),
                )}
              </g>
            )}
          </svg>

          <FlashNaZona zw={zonaW} zh={zonaH} cx={cxIA} cy={cyIA} r={190}
            opacity={flash * 0.8} color={corIA} />
          <RicocheteNaZona zw={zonaW} zh={zonaH} cx={cxIA} cy={cyIA}
            frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[corIA, corMaquina]} count={12} spread={46} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const iaMoraNaMaquinaDefaults: Props = {
  impactFrame: F_TRAVA,
  durF: 138,
  transparent: true,
  zonaX: 100,
  zonaY: 300,
  zonaW: 320,
  zonaH: 690,
  baseX: 160,
  baseY: 620,
  notebookY: 232,
  escalaNotebook: 0.62,
  scrim: 0.94,
  scrimFranjaDir: 24,
  corMaquina: KIN.gold,
  corIA: KIN.cyan,
  corLed: KIN.green,
};

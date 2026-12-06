import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, SUCK, useImpact } from "./fx";
import { FlashNaZona, RicocheteNaZona } from "./maquinaRemota";
import { ScrimBox } from "./scrimBox";
import {
  celulaCx, COR, FiosDoAcople, Onda, ONDA, sobeDoAudio, TIRA, Tira, tiraW,
} from "./linhaDoTempoDesteVideo";

export const oComandoFicaNoAudioSchema = z.object({
  durF: z.number(),
  impactFrame: z.number(),
  transparent: z.boolean(),

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),

  tiraX: z.number(),
  tiraY: z.number(),
  tiraN: z.number(),

  ondaY: z.number(),
  ondaH: z.number(),

  celulaTorta: z.number(),

  celulaAlvo: z.number(),

  colunaAteY: z.number(),
  sw: z.number(),

  scrimX: z.number(),
  scrimY: z.number(),
  scrimW: z.number(),
  scrimH: z.number(),
  scrimOp: z.number(),
  fadeOutF: z.number(),
  corTira: z.string(),
  corOnda: z.string(),
});
type Props = z.infer<typeof oComandoFicaNoAudioSchema>;

const F_TIRA = 12;
const F_ONDA = 38;
const F_TORTA = 68;
const F_COMANDO = 127;
const F_MARCA = 149;
const F_BORRA = 166;
const F_POUSO = 174;
const F_VE = 200;
const F_FALO = 245;
const F_ACHATA = 275;

export const MotionOComandoFicaNoAudio: React.FC<Props> = ({
  durF, impactFrame, transparent, zonaX, zonaY, zonaW, zonaH,
  tiraX, tiraY, tiraN, ondaY, ondaH, celulaTorta, celulaAlvo, colunaAteY, sw,
  scrimX, scrimY, scrimW, scrimH, scrimOp, fadeOutF, corTira, corOnda,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const impNasce = useImpact(frame, fps, impactFrame, { shake: 1.0, pulse: 0.02 });
  const impPousa = useImpact(frame, fps, F_POUSO, { shake: 2.0, pulse: 0.05 });
  const shakeX = impNasce.shakeX + impPousa.shakeX;
  const shakeY = impNasce.shakeY + impPousa.shakeY;

  const FIM = durF - 1;
  const fade = interpolate(frame, [0, 5, FIM - fadeOutF, FIM], [0, 1, 1, 0], clamp);

  const larg = tiraW(tiraN);
  const marcaX = celulaCx(celulaAlvo);
  const meioOnda = ondaH / 2;

  const tTira = interpolate(frame, [F_TIRA - 8, F_TIRA + 18], [0, 1], { ...clamp, easing: OUT });
  const tortas = frame >= F_TORTA ? [celulaTorta] : [];

  const borraoT = interpolate(frame, [F_POUSO, F_POUSO + 5], [0, 1], clamp);
  const borradas = frame >= F_POUSO ? [celulaAlvo - 1, celulaAlvo, celulaAlvo + 1] : [];

  const tOnda = interpolate(frame, [F_ONDA, F_ONDA + 10], [0, 1], { ...clamp, easing: OUT });

  const brilho =
    frame < F_MARCA
      ? 1
      : frame < F_VE
        ? interpolate(frame, [F_MARCA, F_MARCA + 6], [1, 0.45], clamp)
        : frame < F_FALO
          ? interpolate(frame, [F_VE, F_VE + 8], [0.45, 1], clamp)
          : interpolate(frame, [F_FALO, F_FALO + 6], [1, 0.55], clamp);

  const marcaForca =
    frame < F_MARCA
      ? interpolate(frame, [F_COMANDO, F_MARCA], [0, 1], { ...clamp, easing: SUCK })
      : interpolate(frame, [F_MARCA, F_MARCA + 5], [1, 0.22], clamp);

  const marcaOp =
    frame < F_MARCA
      ? interpolate(frame, [F_MARCA - 2, F_MARCA], [0, 1], clamp)
      : frame < F_FALO
        ? interpolate(frame, [F_VE, F_VE + 8], [1, 0.12], clamp)
        : interpolate(frame, [F_FALO - 1, F_FALO], [0.12, 1], clamp);
  const achata = interpolate(frame, [F_ACHATA, FIM], [0, 1], { ...clamp, easing: OUT });

  const sobe = sobeDoAudio(
    interpolate(frame, [F_BORRA, F_POUSO + 2], [0, 1], clamp),
    meioOnda,
    colunaAteY,
  );
  const colunaOp = sobe.op * interpolate(frame, [F_POUSO + 6, F_POUSO + 16], [1, 0], clamp);

  const flashComando = interpolate(frame - F_COMANDO, [0, 1, 6], [0, 0.30, 0], clamp);
  const flashFalo = interpolate(frame - F_FALO, [0, 1, 6], [0, 0.34, 0], clamp);
  const flash = Math.max(impPousa.flash * 0.8, flashComando, flashFalo) * fade;

  const alvoCx = tiraX + marcaX;
  const alvoCyTira = tiraY + TIRA.quadroH / 2;
  const alvoCyOnda = ondaY + meioOnda;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={scrimX} y={scrimY} w={scrimW} h={scrimH}
        fadeL={40} fadeR={70} fadeT={40} fadeB={28}
        op={scrimOp * fade}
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
            <defs><GlowDefs id="oc-glow" std={2.4} /></defs>

            <g transform={`translate(${tiraX},${tiraY})`}>
              <Tira
                n={tiraN}
                t={tTira}
                tortas={tortas}
                borrados={borradas}
                borraoT={borraoT}
                sw={sw}
                cor={corTira}
                pulso={impNasce.pulse + impPousa.pulse}
                glowId="oc-glow"
                borraoId="oc-borrao"
              />
              <FiosDoAcople
                n={tiraN}
                ateY={ondaY - tiraY}
                t={tOnda}
                cor={corOnda}
                op={0.45 * interpolate(frame, [F_ONDA, F_ONDA + 8], [0, 1], clamp)}
              />
            </g>

            <g transform={`translate(${tiraX},${ondaY})`}>
              <Onda
                w={larg}
                h={ondaH}
                t={tOnda}
                fase={frame}
                sw={sw}
                cor={corOnda}
                brilho={brilho}
                achata={achata}
                marca={marcaX}
                marcaOp={marcaOp}
                marcaForca={marcaForca}
                corMarca={corTira}
                glowId="oc-glow"
              />
              {colunaOp > 0.005 && (
                <line
                  x1={marcaX} y1={meioOnda} x2={marcaX} y2={sobe.y}
                  stroke={corTira} strokeWidth={sobe.sw} strokeLinecap="round"
                  opacity={colunaOp} filter="url(#oc-glow)"
                />
              )}
            </g>
          </svg>

          <RicocheteNaZona
            zw={zonaW} zh={zonaH} cx={alvoCx} cy={alvoCyOnda}
            frame={frame} fps={fps} impactFrame={F_MARCA}
            colors={[corTira, corOnda]} count={8} spread={26} opacity={0.8}
          />
          <RicocheteNaZona
            zw={zonaW} zh={zonaH} cx={alvoCx} cy={alvoCyTira}
            frame={frame} fps={fps} impactFrame={F_POUSO}
            colors={[corTira, corOnda]} count={12} spread={42}
          />
          <FlashNaZona
            zw={zonaW} zh={zonaH} cx={alvoCx} cy={alvoCyTira} r={190}
            opacity={flash} color={corTira}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const oComandoFicaNoAudioDefaults: Props = {
  durF: 288,
  impactFrame: 12,
  transparent: true,
  zonaX: 0,
  zonaY: 0,
  zonaW: 620,
  zonaH: 170,
  tiraX: 30,
  tiraY: 28,
  tiraN: 18,
  ondaY: 78,
  ondaH: ONDA.h,
  celulaTorta: 9,
  celulaAlvo: 9,
  colunaAteY: -44,
  sw: 2,
  scrimX: -40,
  scrimY: -40,
  scrimW: 580,
  scrimH: 210,
  scrimOp: 0.86,
  fadeOutF: 5,
  corTira: COR.tira,
  corOnda: COR.onda,
};

import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, KIN, OUT, PISO, SUCK } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const hexA = (v: number) =>
  Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0").toUpperCase();

export const hudMetodoRodandoSchema = z.object({

  chips: z.array(z.string()),

  steps: z.array(z.object({ at: z.number(), chip: z.number(), peca: z.string() })),

  resetAt: z.array(z.number()),

  travaF: z.number(),
  selo: z.string(),
  color: z.string(),
  corInativo: z.string(),

  opacidadeBase: z.number(),
  top: z.number(),
  left: z.number(),
  durF: z.number(),
});
export type Props = z.infer<typeof hudMetodoRodandoSchema>;

export const HudMetodoRodando: React.FC<Props> = ({
  chips, steps, resetAt, travaF, selo, color, corInativo, opacidadeBase, top, left, durF,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const FS_CHIP = Math.max(PISO, 30);
  const FS_PECA = Math.max(PISO, 28);
  const FS_SELO = Math.max(PISO, 28);
  const PAD = 15;
  const GAP = 24;
  const CH_PADX = 19;
  const CHIP_H = FS_CHIP + 16;
  const PECA_H = FS_PECA + 6;

  const GAP_PECA = 24;
  const RODAPE = 14;

  const chipW = chips.map((c) => Math.ceil(c.length * FS_CHIP * 0.54) + CH_PADX * 2);
  const chipX: number[] = [];
  let acc = 0;
  for (let i = 0; i < chips.length; i++) {
    chipX.push(acc);
    acc += chipW[i] + GAP;
  }
  const railW = Math.max(0, acc - GAP);
  const width = railW + PAD * 2;
  const height = PAD * 2 + CHIP_H + GAP_PECA + PECA_H + RODAPE;

  const eventos = [
    ...steps.map((s) => ({ at: s.at, chip: Math.max(0, Math.min(chips.length - 1, s.chip)) })),
    ...resetAt.map((r) => ({ at: r, chip: 0 })),
  ].sort((a, b) => a.at - b.at);

  let atual = 0;
  for (let i = 0; i < eventos.length; i++) if (eventos[i].at <= frame) atual = i;
  const evAtual = eventos.length ? eventos[atual] : { at: 0, chip: 0 };
  const ligado = eventos.length > 0 && evAtual.at <= frame;

  const LEAD = 12;
  let alvo = 0;
  for (let i = 0; i < eventos.length; i++) if (eventos[i].at - LEAD <= frame) alvo = i;
  const evAlvo = eventos.length ? eventos[alvo] : { at: 0, chip: 0 };
  const evAnt = eventos.length && alvo > 0 ? eventos[alvo - 1] : evAlvo;

  const lead = Math.max(1, Math.min(LEAD, evAlvo.at - evAnt.at));
  const desliza = interpolate(frame - (evAlvo.at - lead), [0, lead], [0, 1], { ...clamp, easing: SUCK });
  const iA = evAnt.chip, iB = evAlvo.chip;
  const ptX = chipX[iA] + (chipX[iB] - chipX[iA]) * desliza;
  const ptW = chipW[iA] + (chipW[iB] - chipW[iA]) * desliza;

  const dEvento = ligado ? frame - evAtual.at : 999;
  const brilho = interpolate(dEvento, [0, 7, 46], [0.6, 1, 0], clamp);
  const travado = interpolate(frame - travaF, [0, 8], [0, 1], { ...clamp, easing: OUT });

  const chao = interpolate(frame, [0, 4, durF - 6, durF - 2], [0, 1, 1, 0], clamp);
  const fadeInOut =
    interpolate(frame, [0, 9], [0, 1], clamp) *
    interpolate(frame, [durF - 24, durF - 8], [1, 0], clamp);
  const acende = Math.min(1, Math.max(brilho, travado));
  const respiro = Math.min(1, opacidadeBase + acende * (1 - opacidadeBase));

  const opInativo = Math.min(1, 0.72 / Math.max(0.05, respiro));

  const pop = interpolate(
    spring({ frame: frame - evAtual.at, fps, config: { damping: 11, mass: 0.5, stiffness: 230 } }),
    [0, 0.45, 1], [0, 0.045, 0], clamp,
  );

  const resetRecente = resetAt.reduce((m, r) => (frame >= r && frame < r + 18 ? r : m), -1);
  const varreT = resetRecente >= 0 ? interpolate(frame - resetRecente, [0, 16], [1, 0], { ...clamp, easing: SUCK }) : 0;

  const seloIn = spring({ frame: frame - travaF, fps, config: { damping: 12, mass: 0.6, stiffness: 210 } });
  const seloOp = interpolate(frame - travaF, [0, 7], [0, 1], clamp);
  const seloW = Math.ceil(selo.length * FS_SELO * 0.6) + 40;

  return (
    <AbsoluteFill style={{ background: "transparent" }}>
      <div
        style={{
          position: "absolute", left, top, width, height,
          transform: `scale(${1 + pop})`,
          transformOrigin: "top left",
          borderRadius: 16,
          background: `rgba(9,11,15,${((0.95 + 0.04 * acende) * chao).toFixed(3)})`,
          border: `2px solid ${color}${hexA((travado > 0.5 ? 0.867 : 0.4) * fadeInOut)}`,
          boxShadow: `0 14px 36px rgba(0,0,0,${(0.7 * chao).toFixed(3)}), 0 0 ${10 + brilho * 14 + travado * 16}px ${color}${hexA(0.267 * chao)}`,
          overflow: "hidden",
        }}
      >
      <div style={{ position: "absolute", inset: 0, opacity: respiro * fadeInOut }}>
        {chips.slice(0, -1).map((c, i) => (
          <div
            key={`t-${c}`}
            style={{
              position: "absolute",
              left: PAD + chipX[i] + chipW[i] + 4,
              top: PAD + CHIP_H / 2 - 1.5,
              width: Math.max(0, chipX[i + 1] - (chipX[i] + chipW[i]) - 8),
              height: 3, borderRadius: 2,
              background: ligado && i < evAtual.chip ? color : corInativo,
              opacity: ligado && i < evAtual.chip ? 0.75 : 0.3,
            }}
          />
        ))}

        {ligado ? (
          <div
            style={{
              position: "absolute", left: PAD + ptX, top: PAD, width: ptW, height: CHIP_H,
              borderRadius: 11,
              background: `${color}22`,
              border: `2px solid ${color}`,
              boxShadow: `0 0 ${12 + brilho * 22}px ${color}77, inset 0 0 ${10 + brilho * 12}px ${color}33`,
            }}
          />
        ) : null}

        {chips.map((c, i) => {
          const noCiclo = ligado && i <= evAtual.chip;
          const aceso = travado > 0.5 || noCiclo;
          const ativo = ligado && i === evAtual.chip;
          return (
            <div
              key={c}
              style={{
                position: "absolute", left: PAD + chipX[i], top: PAD, width: chipW[i], height: CHIP_H,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: SANS, fontWeight: aceso ? 800 : 600, fontSize: FS_CHIP,
                whiteSpace: "nowrap", letterSpacing: 0.2,
                color: aceso ? (ativo ? "#FFFFFF" : color) : corInativo,
                opacity: aceso ? 1 : opInativo,
                textShadow: ativo ? `0 0 ${8 + brilho * 14}px ${color}` : "0 2px 8px rgba(0,0,0,0.9)",
              }}
            >
              {c}
            </div>
          );
        })}

        {steps.map((s, i) => {
          if (!s.peca || frame < s.at) return null;
          const ci = Math.max(0, Math.min(chips.length - 1, s.chip));
          const apagaEm = resetAt.find((r) => r > s.at);
          const opOut = apagaEm === undefined ? 1 : interpolate(frame - apagaEm, [0, 10], [1, 0], clamp);
          if (opOut <= 0.01) return null;
          const ent = interpolate(frame - s.at, [0, 10], [0, 1], { ...clamp, easing: OUT });
          const fs = fit(s.peca.length, chipW[ci] + 70, PISO, FS_PECA, 0.5);
          return (
            <div
              key={`${i}-${s.peca}`}
              style={{
                position: "absolute",
                left: PAD + chipX[ci] + chipW[ci] / 2,
                top: PAD + CHIP_H + GAP_PECA,
                transform: `translate(-50%, ${(1 - ent) * 10}px)`,
                opacity: opOut * ent,
                whiteSpace: "nowrap",
                fontFamily: SANS, fontWeight: 800, fontSize: fs,
                color: "#FFFFFF",
                textShadow: `0 0 2px #000, 0 0 6px #000, 0 0 ${10 * ent}px ${color}`,
              }}
            >
              {s.peca}
            </div>
          );
        })}

        {varreT > 0.01 ? (
          <div
            style={{
              position: "absolute", top: 0, bottom: 0, width: 150,
              left: PAD + varreT * railW - 75,
              background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
              opacity: 0.34, mixBlendMode: "screen", pointerEvents: "none",
            }}
          />
        ) : null}
      </div>
      </div>

      {selo && seloOp > 0.01 ? (
        <div
          style={{
            position: "absolute", left: left + width + 18, top: top + PAD,
            width: seloW, height: CHIP_H,
            display: "flex", alignItems: "center", justifyContent: "center",
            opacity: Math.min(1, seloOp) * fadeInOut,
            transform: `rotate(-2deg) scale(${0.86 + 0.14 * Math.min(1, seloIn)})`,
            borderRadius: 11,
            background: color,
            border: `3px solid ${color}`,
            boxShadow: `0 0 ${24 * Math.min(1, seloIn)}px ${color}66, 0 8px 20px rgba(0,0,0,0.7)`,
            fontFamily: SANS, fontWeight: 800, fontSize: FS_SELO, letterSpacing: 1.2,
            color: KIN.bg, whiteSpace: "nowrap",
          }}
        >
          {selo}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const hudMetodoRodandoDefaults: Props = {
  chips: ["Resultado", "Desmembrar", "Identificação", "Aprendizado e Execução"],
  steps: [
    { at: 0, chip: 0, peca: "" },
    { at: 142, chip: 1, peca: "banco de dados" },
    { at: 547, chip: 2, peca: "MCP Tool" },
    { at: 820, chip: 3, peca: "" },
    { at: 1556, chip: 1, peca: "" },
    { at: 1600, chip: 2, peca: "crons" },
    { at: 1852, chip: 3, peca: "" },
  ],
  resetAt: [1497],
  travaF: 2663,
  selo: "2º CICLO",
  color: KIN.gold,
  corInativo: KIN.ink,
  opacidadeBase: 0.62,
  top: 62,
  left: 110,
  durF: 2742,
};

export const calcHudMetodoRodando = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 2742)),
});

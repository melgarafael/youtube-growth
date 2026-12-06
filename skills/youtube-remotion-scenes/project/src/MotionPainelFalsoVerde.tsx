import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, fit, KIN, OUT, PISO, SUCK, useImpact } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const hexA = (v: number) =>
  Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0").toUpperCase();

export const painelFalsoVerdeSchema = z.object({
  eyebrow: z.string(),

  tiles: z.array(z.string()),

  falhas: z.array(z.object({ at: z.number(), tag: z.string(), linha: z.string() })),

  impactFrame: z.number(),

  estouroF: z.number(),
  durF: z.number(),
  corTile: z.string(),
  corFalha: z.string(),

  opacidadeBase: z.number(),
  top: z.number(),
  left: z.number(),

  width: z.number(),
});
export type Props = z.infer<typeof painelFalsoVerdeSchema>;

export const MotionPainelFalsoVerde: React.FC<Props> = ({
  eyebrow, tiles, falhas, impactFrame, estouroF, durF, corTile, corFalha,
  opacidadeBase, top, left, width,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { shakeX, shakeY } = useImpact(frame, fps, impactFrame, { shake: 1.9, pulse: 0 });

  const ultimo = falhas.reduce<{ i: number; d: number } | null>((best, f, i) => {
    const d = frame - f.at;
    return d >= 0 && (!best || d < best.d) ? { i, d } : best;
  }, null);
  const brilho = ultimo ? interpolate(ultimo.d, [0, 6, 40], [0.6, 1, 0], clamp) : 0;
  const est = interpolate(frame - estouroF, [0, 8], [0, 1], { ...clamp, easing: OUT });

  const chao = interpolate(frame, [0, 4, durF - 6, durF - 2], [0, 1, 1, 0], clamp);

  const fadeInOut =
    interpolate(frame, [0, 12], [0, 1], clamp) *
    interpolate(frame, [durF - 14, durF - 6], [1, 0], clamp);
  const acende = Math.min(1, Math.max(brilho, est));
  const respiro = Math.min(1, opacidadeBase + acende * (1 - opacidadeBase));

  const pop = interpolate(
    spring({
      frame: frame - (ultimo ? falhas[ultimo.i].at : -999), fps,
      config: { damping: 11, mass: 0.5, stiffness: 230 },
    }),
    [0, 0.45, 1], [0, 0.05, 0], clamp,
  );

  const PAD = 18;
  const inner = width - PAD * 2;
  const FS_EYE = Math.max(PISO, 30);
  const FS_TILE = Math.max(PISO, 31);
  const FS_TAG = Math.max(PISO, 28);
  const maxLinha = falhas.reduce((m, f) => Math.max(m, f.linha.length), 1);
  const FS_LINHA = fit(maxLinha, inner - 40, PISO, 34, 0.55);

  const TILE_H = 50, TILE_GAP = 8;
  const CARD_H = FS_TAG + FS_LINHA + 34;
  const CARD_PITCH = CARD_H + 14;
  const yTiles = FS_EYE + 18;
  const hTiles = tiles.length * TILE_H + Math.max(0, tiles.length - 1) * TILE_GAP;
  const yPalco = yTiles + hTiles + 22;
  const hPalco = falhas.length * CARD_H + Math.max(0, falhas.length - 1) * 14 + 16;
  const H_GAVETA = 76;

  const abre = Math.min(1, Math.max(0, spring({
    frame: frame - estouroF, fps, config: { damping: 14, mass: 0.7, stiffness: 170 },
  })));
  const hPalcoAtual = hPalco * abre;
  const yGaveta = yPalco + hPalcoAtual;
  const height = yGaveta + H_GAVETA + PAD * 2;

  const QUEDA = 44;
  const bocaY = yGaveta + 8;

  const rachadura = interpolate(frame - estouroF, [0, 5], [0, 1], clamp);

  const contadoEm = (f: { at: number }) => Math.min(f.at + QUEDA * 0.7, estouroF);
  const contados = falhas.filter((f) => frame >= contadoEm(f)).length;
  const ultimoContado = falhas[Math.max(0, contados - 1)];
  const contadorPop = interpolate(
    spring({
      frame: frame - (ultimoContado ? contadoEm(ultimoContado) : -999), fps,
      config: { damping: 10, mass: 0.5, stiffness: 250 },
    }),
    [0, 0.45, 1], [0, 0.22, 0], clamp,
  );

  const corBorda = est > 0.4 ? corFalha : corTile;

  return (
    <AbsoluteFill style={{ background: "transparent" }}>
      <div
        style={{
          position: "absolute", left, top, width, height,
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pop})`,
          transformOrigin: "top left",
          borderRadius: 18,
          background: `rgba(9,11,15,${((0.95 + 0.04 * acende) * chao).toFixed(3)})`,
          border: `2px solid ${corBorda}${hexA((est > 0.4 ? 0.933 : 0.439) * fadeInOut)}`,
          boxShadow: `0 16px 40px rgba(0,0,0,${(0.72 * chao).toFixed(3)}), 0 0 ${11 + brilho * 14 + est * 34}px ${corBorda}${hexA(0.267 * chao)}`,
          overflow: "hidden",
        }}
      >
      <div style={{ position: "absolute", inset: 0, opacity: respiro * fadeInOut }}>
        <div
          style={{
            position: "absolute", left: PAD, top: PAD, whiteSpace: "nowrap",
            fontFamily: SANS, fontWeight: 800, fontSize: FS_EYE, letterSpacing: FS_EYE * 0.07,
            color: "#D6D2C6",
          }}
        >
          {eyebrow}
        </div>

        {tiles.map((t, i) => {
          const vira = interpolate(frame - (estouroF + 6 + i * 4), [0, 6], [0, 1], clamp);
          const cor = vira > 0.5 ? corFalha : corTile;
          const pisca = interpolate(frame - (estouroF + 6 + i * 4), [0, 3, 14], [0, 1, 0], clamp);
          return (
            <div
              key={t}
              style={{
                position: "absolute", left: PAD, top: PAD + yTiles + i * (TILE_H + TILE_GAP),
                width: inner, height: TILE_H,
                display: "flex", alignItems: "center", gap: 13,
                borderRadius: 12,
                background: `${cor}${vira > 0.5 ? "26" : "16"}`,
                border: `2px solid ${cor}${vira > 0.5 ? "DD" : "66"}`,
                boxShadow: pisca > 0.02 ? `0 0 ${10 + pisca * 26}px ${cor}88` : undefined,
                paddingLeft: 15, paddingRight: 12,
              }}
            >
              <div
                style={{
                  width: 15, height: 15, borderRadius: 8, flexShrink: 0,
                  background: cor, boxShadow: `0 0 ${9 + pisca * 20}px ${cor}`,
                }}
              />
              <span
                style={{
                  fontFamily: SANS, fontWeight: 800, fontSize: FS_TILE, whiteSpace: "nowrap",
                  color: vira > 0.5 ? "#FFD9D5" : "#E9F7FA", letterSpacing: 0.2,
                }}
              >
                {t}
              </span>
            </div>
          );
        })}

        {falhas.map((f, i) => {
          const t = frame - f.at;
          if (t < 0) return null;

          const q = interpolate(t, [0, QUEDA], [0, 1], { ...clamp, easing: SUCK });
          const yTopo = yTiles + 4;
          const yQueda = yTopo + (bocaY - yTopo) * q;

          const opQueda = interpolate(q, [0, 0.55, 1], [1, 1, 0], clamp);

          const entra = interpolate(t, [0, 4], [0, 1], { ...clamp, easing: OUT });

          const sobeT = spring({
            frame: frame - (estouroF + i * 4), fps,
            config: { damping: 14, mass: 0.6, stiffness: 180 },
          });
          const yLeque = bocaY + (yPalco + 6 + i * CARD_PITCH - bocaY) * Math.min(1, sobeT);
          const rot = [-2.6, 1.4, -1.1][i % 3] * Math.min(1, sobeT);

          const dentro = frame >= estouroF;
          const y = dentro ? yLeque : yQueda;
          const opac = dentro ? Math.max(opQueda, Math.min(1, sobeT)) : opQueda * entra;
          if (opac <= 0.01) return null;

          return (
            <div
              key={f.tag}
              style={{
                position: "absolute", left: PAD + 6, top: PAD + y,
                width: inner - 12, height: CARD_H,
                opacity: opac,
                transform: `rotate(${rot}deg) scale(${dentro ? 0.94 + 0.06 * Math.min(1, sobeT) : 1 - 0.1 * q})`,
                transformOrigin: "center bottom",
                borderRadius: 12,
                background: "#1A0D0D",
                border: `2px solid ${corFalha}${dentro ? "DD" : "88"}`,
                boxShadow: dentro
                  ? `0 10px 28px rgba(0,0,0,0.8), 0 0 ${18 * Math.min(1, sobeT)}px ${corFalha}55`
                  : "0 8px 20px rgba(0,0,0,0.7)",
                padding: "8px 13px",
              }}
            >
              <div
                style={{
                  fontFamily: SANS, fontWeight: 800, fontSize: FS_TAG, whiteSpace: "nowrap",
                  color: corFalha, letterSpacing: FS_TAG * 0.05,
                }}
              >
                {f.tag}
              </div>
              <div
                style={{
                  marginTop: 4, fontFamily: SANS, fontWeight: 800, fontSize: FS_LINHA,
                  whiteSpace: "nowrap", color: "#FFFFFF", letterSpacing: 0.1,
                }}
              >
                {f.linha}
              </div>
            </div>
          );
        })}

        <div
          style={{
            position: "absolute", left: PAD, top: PAD + yGaveta, width: inner, height: H_GAVETA,
            borderRadius: 12,
            background: "rgba(255,255,255,0.03)",
            border: `2px solid ${est > 0.4 ? corFalha : "#3A4250"}`,
            boxShadow: est > 0.4 ? `inset 0 0 ${30 * est}px ${corFalha}33` : undefined,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute", left: 16, right: 86, top: 15, height: 10, borderRadius: 5,
              background: "rgba(0,0,0,0.88)", boxShadow: "inset 0 2px 5px rgba(0,0,0,0.9)",
            }}
          />
          <div
            style={{
              position: "absolute", left: 16, right: 86, top: 15, height: 10, borderRadius: 5,
              background: corFalha, opacity: rachadura * 0.9,
              transform: `scaleY(${1 + rachadura * 2.6})`,
              boxShadow: `0 0 ${26 * rachadura}px ${corFalha}`,
            }}
          />
          <div
            style={{
              position: "absolute", left: 16, right: 86, bottom: 16, height: 5, borderRadius: 3,
              background: "#4B5464", opacity: 0.85,
            }}
          />
          <div
            style={{
              position: "absolute", right: 16, top: 0, bottom: 0,
              display: "flex", alignItems: "center",
              fontFamily: SANS, fontWeight: 800, fontSize: Math.max(PISO, 44),
              color: contados > 0 ? corFalha : "#4B5464",
              textShadow: contados > 0 ? `0 0 ${12 + brilho * 16}px ${corFalha}88` : undefined,
              transform: `scale(${1 + contadorPop})`,
            }}
          >
            {contados}
          </div>
        </div>

        {rachadura > 0.01 ? (
          <div
            style={{
              position: "absolute", left: 0, right: 0, top: PAD + yPalco - 20,
              height: hPalcoAtual + H_GAVETA + 40,
              background: `radial-gradient(62% 52% at 50% 100%, ${corFalha}, transparent 72%)`,
              opacity: interpolate(frame - estouroF, [0, 4, 22], [0, 0.44, 0], clamp),
              mixBlendMode: "screen", pointerEvents: "none",
            }}
          />
        ) : null}
      </div>
      </div>
    </AbsoluteFill>
  );
};

export const painelFalsoVerdeDefaults: Props = {
  eyebrow: "O QUE VOCÊ NÃO VÊ",
  tiles: ["AGENTE ONLINE", "RESPONDENDO", "0 PENDÊNCIAS"],
  falhas: [
    { at: 107, tag: "PREÇO ERRADO", linha: "quem honra é você" },
    { at: 367, tag: "PROMETEU HUMANO", linha: "o lead vira reclamação" },
    { at: 549, tag: "JARGÃO PRO LEIGO", linha: "parece amador" },
  ],
  impactFrame: 549,
  estouroF: 573,
  durF: 645,
  corTile: KIN.cyan,
  corFalha: KIN.red,
  opacidadeBase: 0.62,
  top: 140,
  left: 64,
  width: 486,
};

export const calcPainelFalsoVerde = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 645)),
});

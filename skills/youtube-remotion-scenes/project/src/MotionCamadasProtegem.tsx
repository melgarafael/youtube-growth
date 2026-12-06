import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { AbsoluteFill as Camada } from "remotion";
import { clamp, KIN, Ricochet, Scrim, SNAP, SUCK, useImpact } from "./fx";
import {
  alturaCartao, alturaDoCarimbo, BORDA, Cartao, Carimbo, CARTAO_W, CINZA_FANTASMA, CORPO,
  corpoDoCarimbo, Faixa, PAD_X, pulsoContador, RAIO, SLOT, tremorDoPalco,
} from "./pilha";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const VOO = 18;

const X_ENTRADA = 1990;

export const camadasProtegemSchema = z.object({
  camadas: z.array(z.object({ at: z.number(), label: z.string() })),

  falhasAbsorvidas: z.array(z.string()),
  titulo: z.string(),
  glifo: z.string(),
  glifoFalha: z.string(),
  rotuloEntrada: z.string(),
  rotuloSaida: z.string(),
  cor: z.string(),
  carimbo: z.string(),
  carimboAt: z.number(),
  carimboCorpoMax: z.number(),
  impactFrame: z.number(),
  corpo: z.number(),
  largura: z.number(),

  faixaY: z.number(),
  trilhoY: z.number(),
  paredeY: z.number(),
  fantasmaY: z.number(),
  carimboY: z.number(),
  carimboW: z.number(),
  paredeX: z.number(),
  scrim: z.boolean(),
  scrimCx: z.number(),
  scrimCy: z.number(),
  scrimRx: z.number(),
  scrimRy: z.number(),
  scrimIntensidade: z.number(),
  durF: z.number(),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).optional(),
});
type Props = z.infer<typeof camadasProtegemSchema>;

export const MotionCamadasProtegem: React.FC<Props> = ({
  camadas, falhasAbsorvidas, titulo, glifo, glifoFalha, rotuloEntrada, rotuloSaida, cor,
  carimbo, carimboAt, carimboCorpoMax, impactFrame, corpo, largura,
  faixaY, trilhoY, paredeY, fantasmaY, carimboY, carimboW, paredeX,
  scrim, scrimCx, scrimCy, scrimRx, scrimRy, scrimIntensidade, durF, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const beats = camadas.map((c) => c.at);

  const folga = Math.min(paredeX, 1920 - paredeX - camadas.length * largura);
  const shakeAmp = transparent ? 1.9 : 3.2;
  const pulseTeto = Math.max(0, (960 - shakeAmp - 12) / Math.max(1, 960 - folga) - 1);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: shakeAmp,
    pulse: Math.min(0.08, pulseTeto),
  });
  const tr = tremorDoPalco(frame, beats, transparent ? 1.5 : 2.1);

  const op = interpolate(frame, [1, 8, durF - 14, durF - 2], [0, 1, 1, 0], clamp);

  const assenta = interpolate(frame, [durF - 16, durF - 3], [0, 1], { ...clamp, easing: SUCK });

  const alturaPlaca = alturaCartao(
    camadas.reduce((a, c) => (c.label.length > a.length ? c.label : a), ""), corpo,
  );
  const slotX = (i: number) => paredeX + i * largura;
  const feitos = camadas.filter((c) => frame >= c.at).length;
  const pop = pulsoContador(frame, beats);

  const trilhoX0 = paredeX + 202;
  const trilhoX1 = 1920 - paredeX - 212;
  const trilhoW = trilhoX1 - trilhoX0;
  let protegido = 0;
  for (const b of beats) {
    protegido += interpolate(frame - b, [0, 12], [0, 1], { ...clamp, easing: SNAP }) / beats.length;
  }
  protegido = Math.max(0, Math.min(1, protegido));

  const carimboCorpo = corpoDoCarimbo(carimbo, carimboW, carimboCorpoMax);
  const hCarimbo = alturaDoCarimbo(carimbo, carimboW, carimboCorpo);
  const carimboLuz = interpolate(frame - carimboAt, [0, 6, 18], [0, 1, 0.66], clamp);
  const carimboEnt = interpolate(frame - carimboAt, [0, 14], [0, 1], { ...clamp, easing: SNAP });

  const paredeW = camadas.length * largura;
  const faixaW = 520;

  const tracos = Array.from({ length: 7 }, (_, i) => {
    const ciclo = trilhoW + 160;
    const x = ((frame * 8 + i * (ciclo / 7)) % ciclo) - 80;
    return { x, op: interpolate(x, [-80, 10, trilhoW - 10, trilhoW + 80], [0, 1, 1, 0], clamp) };
  });

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : "#EFEFEA",
        fontFamily: SANS,
        opacity: op,
        transform: `translate(${shakeX + tr.x}px, ${shakeY + tr.y}px) scale(${1 + pulse})`,
      }}
    >
      {scrim && (
        <Scrim cx={scrimCx} cy={scrimCy} rx={scrimRx} ry={scrimRy} intensity={scrimIntensidade} />
      )}

      <div
        style={{
          position: "absolute", inset: 0,
          transform: `scale(${1 - assenta * 0.035}) translateY(${assenta * 16}px)`,
          transformOrigin: "50% 50%",
        }}
      >
        <div style={{ position: "absolute", left: 960 - faixaW / 2, top: faixaY, zIndex: 5 }}>
          <Faixa
            titulo={titulo} n={feitos} total={camadas.length} mostrarTotal
            cor={cor} fonte={SANS} pop={pop} largura={faixaW}
          />
        </div>

        <Pino texto={rotuloEntrada} x={paredeX} y={trilhoY - 24} cor={KIN.cyan} fonte={SANS}
          entra={interpolate(frame, [1, 8], [0, 1], clamp)} />
        <Pino texto={rotuloSaida} x={1920 - paredeX - 190} y={trilhoY - 24} cor={cor} fonte={SANS}
          entra={interpolate(frame, [4, 11], [0, 1], clamp)} />

        <div
          style={{
            position: "absolute", left: trilhoX0, top: trilhoY, width: trilhoW, height: 12,
            borderRadius: 6, background: "rgba(9,11,15,0.965)",
            border: `2px solid ${CINZA_FANTASMA}66`, boxSizing: "border-box",
            opacity: interpolate(frame, [5, 14], [0, 1], clamp), overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute", left: 0, top: 0, height: "100%", width: `${protegido * 100}%`,
              background: `linear-gradient(90deg, ${KIN.cyan}, ${cor})`,
              boxShadow: `0 0 ${10 + pop * 24}px ${cor}`,
            }}
          />
          {tracos.map((t, i) => (
            <div
              key={i}
              style={{
                position: "absolute", left: t.x, top: 2, width: 46, height: 4, borderRadius: 2,
                background: "#FFFFFF", opacity: t.op * 0.72,
              }}
            />
          ))}
        </div>

        {camadas.map((c, i) => (
          <div
            key={`s${i}`}
            style={{
              position: "absolute", left: slotX(i), top: paredeY,
              width: largura, height: alturaPlaca, boxSizing: "border-box",
              borderRadius: RAIO, border: `2px dashed ${CINZA_FANTASMA}`,

              background: "rgba(9,11,15,0.88)",
              display: "flex", alignItems: "center", paddingLeft: PAD_X,
              opacity: interpolate(frame, [2 + i * 2, 10 + i * 2], [0, 1], clamp) *
                interpolate(frame - c.at, [-6, 4], [1, 0], clamp),
              zIndex: 1,
            }}
          >
            <span style={{
              fontFamily: SANS, fontWeight: 800, fontSize: corpo, color: "#D6D2C6",
              width: SLOT, textAlign: "center",
            }}>
              {i + 1}
            </span>
          </div>
        ))}

        {camadas.map((c, i) => {
          const rot = falhasAbsorvidas[i];
          if (!rot) return null;
          const nasce = interpolate(frame - (c.at - 10), [0, 7], [0, 1], clamp);

          const eng = interpolate(frame - (c.at + 8), [0, 14], [0, 1], { ...clamp, easing: SUCK });
          const vis = nasce * (1 - eng);
          if (vis <= 0.01) return null;
          return (
            <div
              key={`f${i}`}
              style={{
                position: "absolute", left: slotX(i), top: fantasmaY, zIndex: 2,
                transform: `translate(${interpolate(nasce, [0, 1], [26, 0])}px, ${-eng * (fantasmaY - paredeY - alturaPlaca / 2)}px) scale(${interpolate(eng, [0, 1], [1, 0.12])})`,
                transformOrigin: "50% 0%",
                opacity: vis,
                filter: eng > 0.05 ? `blur(${eng * 5}px)` : undefined,
              }}
            >
              <Cartao label={rot} glifo={glifoFalha} cor={CINZA_FANTASMA} corpo={corpo}
                largura={largura} altura={alturaPlaca} tom="fantasma" fonte={SANS} />
            </div>
          );
        })}

        {camadas.map((c, i) => {
          const t = frame - (c.at - VOO);
          if (t < -2) return null;
          const p = interpolate(t, [0, VOO], [0, 1], { ...clamp, easing: SUCK });
          const d = frame - c.at;
          const x = slotX(i) + (1 - p) * (X_ENTRADA - slotX(i));

          const bate = interpolate(d, [0, 3, 9, 16], [0, -9, 3, 0], clamp);

          let empurrao = 0;
          for (let j = i + 1; j < camadas.length; j++) {
            const dj = frame - camadas[j].at;
            if (dj >= 0 && dj < 10) {
              empurrao = Math.min(
                empurrao,
                -interpolate(dj, [0, 2, 10], [0, 4, 0], clamp) * Math.max(0.25, 1 - (j - i - 1) * 0.25),
              );
            }
          }
          const blur = interpolate(t, [0, VOO * 0.4, VOO * 0.85, VOO], [0, 5, 10, 0], clamp);
          const luz = interpolate(d, [0, 5, 30], [0.3, 1, 0.6], clamp);
          return (
            <div
              key={`c${i}`}
              style={{
                position: "absolute", left: 0, top: paredeY, zIndex: 3 + i,
                transform: `translateX(${x + bate + empurrao}px) scaleX(${interpolate(d, [0, 3, 9], [1, 0.94, 1], clamp)})`,
                transformOrigin: "0% 50%",
                filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
                opacity: interpolate(t, [0, 5], [0, 1], clamp),
              }}
            >
              <Cartao label={c.label} glifo={glifo} cor={cor} corpo={corpo} largura={largura}
                altura={alturaPlaca} fonte={SANS} luz={luz} />
            </div>
          );
        })}

        {camadas.map((c, i) => (
          <div key={`r${i}`} style={{ position: "absolute", left: slotX(i), top: paredeY + alturaPlaca / 2 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={c.at} colors={[cor, KIN.cyan]}
              count={9} spread={78} />
          </div>
        ))}

        {frame >= carimboAt - 2 && (
          <div
            style={{
              position: "absolute", left: paredeX, top: carimboY, zIndex: 6,
              transform: `scale(${interpolate(carimboEnt, [0, 1], [0.9, 1])})`,
              transformOrigin: "0% 0%",

              opacity: frame >= carimboAt ? 1 : 0,
            }}
          >
            <Carimbo texto={carimbo} cor={cor} fonte={SANS} largura={carimboW}
              corpo={carimboCorpo} luz={carimboLuz} />
          </div>
        )}

        <div style={{ position: "absolute", left: paredeX + carimboW / 2, top: carimboY + hCarimbo / 2 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[cor, KIN.gold]}
            count={14} spread={170} />
        </div>
      </div>

      <Camada
        style={{
          background: `radial-gradient(48% 42% at ${Math.round(((paredeX + paredeW / 2) / 1920) * 100)}% ${Math.round(((paredeY + alturaPlaca / 2) / 1080) * 100)}%, ${cor}, transparent 64%)`,
          opacity: flash * 1.1,
          mixBlendMode: "multiply",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

const Pino: React.FC<{ texto: string; x: number; y: number; cor: string; fonte: string; entra: number }> = ({
  texto, x, y, cor, fonte, entra,
}) => (
  <div
    style={{
      position: "absolute", left: x, top: y, width: 190, boxSizing: "border-box",
      padding: "12px 10px", borderRadius: RAIO,
      border: `${BORDA}px solid ${cor}`, background: "rgba(9,11,15,0.965)",
      boxShadow: `0 8px 22px rgba(0,0,0,0.6), 0 0 18px ${cor}55`,
      fontFamily: fonte, fontWeight: 800, fontSize: 30, letterSpacing: 1.4,
      color: "#fff", textAlign: "center", whiteSpace: "nowrap", overflow: "hidden",
      opacity: entra, transform: `scale(${interpolate(entra, [0, 1], [0.86, 1])})`,
      zIndex: 4,
    }}
  >
    {texto}
  </div>
);

export const camadasProtegemDefaults: Props = {

  camadas: [
    { at: 11, label: "FILTRO" },
    { at: 351, label: "AGENTE CERTO" },
    { at: 434, label: "FERRAMENTAS" },
    { at: 513, label: "REVISÃO" },
    { at: 593, label: "REGISTRO" },
  ],

  falhasAbsorvidas: ["RESPONDE MAL", "ERRA O DADO", "NÃO CUMPRE", "ALUCINA", "PERDE O FIO"],
  titulo: "O QUE PROTEGE",
  glifo: "✓",
  glifoFalha: "✕",
  rotuloEntrada: "INPUT",
  rotuloSaida: "OUTPUT",
  cor: KIN.green,
  carimbo: "NENHUM DELES CHEGA NO SEU CLIENTE",
  carimboAt: 609,
  carimboCorpoMax: 56,
  impactFrame: 609,
  corpo: CORPO,
  largura: CARTAO_W,
  faixaY: 214,
  trilhoY: 372,
  paredeY: 452,
  fantasmaY: 566,
  carimboY: 690,
  carimboW: 1440,
  paredeX: 60,

  scrim: false,
  scrimCx: 46,
  scrimCy: 42,
  scrimRx: 46,
  scrimRy: 32,
  scrimIntensidade: 0.42,

  durF: 645,
  anchor: "top",
};

export const calcCamadasProtegem = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 645)),
});

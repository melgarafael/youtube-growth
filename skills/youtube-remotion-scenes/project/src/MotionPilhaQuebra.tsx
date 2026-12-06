import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, Flash, KIN, Ricochet, Scrim, SNAP, SUCK, useImpact } from "./fx";
import {
  alturaCartao, alturaDoCarimbo, Cartao, Carimbo, CARTAO_W, CORPO, corpoDoCarimbo, Faixa,
  FAIXA_H, GAP_CARTAO, pulsoContador, tremorDoPalco,
} from "./pilha";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const VOO = 13;

const QUEDA = 440;

export const pilhaQuebraSchema = z.object({
  itens: z.array(z.object({ at: z.number(), label: z.string() })),
  titulo: z.string(),
  glifo: z.string(),
  cor: z.string(),
  carimbo: z.string(),
  carimboAt: z.number(),
  impactFrame: z.number(),

  lado: z.enum(["left", "right"]),
  margem: z.number(),

  baseY: z.number(),
  corpo: z.number(),
  carimboCorpoMax: z.number(),
  largura: z.number(),
  mostrarTotal: z.boolean(),
  scrim: z.boolean(),
  scrimIntensidade: z.number(),
  scrimRx: z.number(),
  durF: z.number(),
  transparent: z.boolean().optional(),
  anchor: z.enum(["center", "top"]).optional(),
});
type Props = z.infer<typeof pilhaQuebraSchema>;

export const MotionPilhaQuebra: React.FC<Props> = ({
  itens, titulo, glifo, cor, carimbo, carimboAt, impactFrame, lado, margem,
  baseY, corpo, carimboCorpoMax, largura, mostrarTotal, scrim, scrimIntensidade, scrimRx,
  durF, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const beats = itens.map((i) => i.at);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: transparent ? 1.9 : 3.2,
    pulse: 0.09,
  });

  const tr = tremorDoPalco(frame, beats, transparent ? 1.6 : 2.2);

  const op = interpolate(frame, [1, 8, durF - 18, durF - 4], [0, 1, 1, 0], clamp);

  const desaba = interpolate(frame, [durF - 22, durF - 4], [0, 1], { ...clamp, easing: SUCK });

  const alturas = itens.map((it) => alturaCartao(it.label, corpo));
  const topos: number[] = [];
  let cursor = baseY;
  for (let i = 0; i < itens.length; i++) {
    cursor -= alturas[i];
    topos.push(cursor);
    cursor -= GAP_CARTAO;
  }

  const feitos = itens.filter((it) => frame >= it.at).length;
  const pop = pulsoContador(frame, beats);

  let alturaViva = 0;
  for (let i = 0; i < itens.length; i++) {
    alturaViva += (alturas[i] + GAP_CARTAO) *
      interpolate(frame - itens[i].at, [0, 9], [0, 1], { ...clamp, easing: SNAP });
  }
  const faixaTop = baseY - alturaViva - FAIXA_H;

  const carimboLuz = interpolate(frame - carimboAt, [0, 6, 16], [0, 1, 0.62], clamp);
  const carimboEnt = interpolate(frame - carimboAt, [0, 14], [0, 1], { ...clamp, easing: SNAP });
  const carimboCorpo = corpoDoCarimbo(carimbo, largura, carimboCorpoMax);
  const alturaCarimbo = alturaDoCarimbo(carimbo, largura, carimboCorpo);

  const railLeft = lado === "left" ? margem : 1920 - margem - largura;
  const faixaTopMin = baseY - (alturas.reduce((a, b) => a + b, 0) + GAP_CARTAO * itens.length) - FAIXA_H;
  const railCx = railLeft + largura / 2;
  const carimboTop = baseY + 18;
  const carimboCy = carimboTop + alturaCarimbo / 2;

  return (
    <AbsoluteFill
      style={{
        background: transparent ? "transparent" : KIN.bg,
        fontFamily: SANS,
        opacity: op,
        transform: `translate(${shakeX + tr.x}px, ${shakeY + tr.y}px) scale(${1 + pulse})`,

        transformOrigin: lado === "right" ? "100% 50%" : "0% 50%",
      }}
    >
      {scrim && (
        <Scrim
          cx={Math.round((railCx / 1920) * 100)}
          cy={Math.round((((faixaTopMin + carimboTop + alturaCarimbo) / 2) / 1080) * 100)}
          rx={scrimRx}
          ry={98}
          intensity={scrimIntensidade}
        />
      )}

      <div
        style={{
          position: "absolute", left: railLeft, top: 0, width: largura, height: 1080,
          transform: `scaleY(${1 - desaba * 0.92}) scaleX(${1 - desaba * 0.06})`,
          transformOrigin: `50% ${baseY}px`,
          filter: desaba > 0.02 ? `blur(${desaba * 4}px)` : undefined,
        }}
      >
        <div style={{ position: "absolute", left: 0, top: faixaTop, zIndex: 5 }}>
          <Faixa
            titulo={titulo} n={feitos} total={itens.length} mostrarTotal={mostrarTotal}
            cor={cor} fonte={SANS} pop={pop} largura={largura}
          />
        </div>

        <div
          style={{
            position: "absolute", left: 0, top: baseY + 4, width: largura, height: 5,
            borderRadius: 3,
            background: `linear-gradient(90deg, ${cor}00, ${cor}CC 22%, ${cor}CC 78%, ${cor}00)`,
            boxShadow: `0 0 ${12 + pop * 26}px ${cor}88`,
            opacity: 0.9 * interpolate(frame, [5, 12], [0, 1], clamp),
          }}
        />

        {itens.map((it, i) => {
          const t = frame - (it.at - VOO);
          if (t < -2) return null;
          const nasce = interpolate(t, [0, 5], [0, 1], clamp);

          const q = interpolate(t, [0, VOO], [0, 1], { ...clamp, easing: SUCK });
          const d = frame - it.at;

          const quique = interpolate(d, [0, 3, 8, 14], [0, -10, 3, 0], clamp);
          const squash = interpolate(d, [0, 2, 6, 12], [1, 0.9, 1.05, 1], clamp);

          const blur = interpolate(t, [0, VOO * 0.45, VOO * 0.86, VOO], [0, 3.5, 8, 0], clamp);

          let recuo = 0;
          for (let j = i + 1; j < itens.length; j++) {
            const dj = frame - itens[j].at;
            if (dj >= 0 && dj < 10) {
              recuo = Math.max(
                recuo,
                interpolate(dj, [0, 2, 10], [0, 4, 0], clamp) * Math.max(0.25, 1 - (j - i - 1) * 0.22),
              );
            }
          }
          const y = topos[i] - (1 - q) * QUEDA + quique + recuo;
          const rot = (1 - q) * (i % 2 ? 7 : -7);
          const luz = interpolate(d, [0, 5, 26], [0.3, 1, 0.55], clamp);
          return (
            <div
              key={`${i}-${it.label}`}
              style={{
                position: "absolute", left: 0, top: 0, zIndex: 2,
                transform: `translateY(${y}px) rotate(${rot}deg) scale(${interpolate(q, [0, 1], [0.84, 1])}, ${interpolate(q, [0, 1], [0.84, 1]) * squash})`,
                transformOrigin: "50% 100%",
                filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
                opacity: nasce,
              }}
            >
              <Cartao label={it.label} glifo={glifo} cor={cor} corpo={corpo} largura={largura}
                altura={alturas[i]} fonte={SANS} luz={luz} />
            </div>
          );
        })}

        {itens.map((it, i) => (
          <div key={`p${i}`} style={{ position: "absolute", left: largura / 2, top: topos[i] }}>
            <Ricochet frame={frame} fps={fps} impactFrame={it.at} colors={[cor, KIN.gold]}
              count={9} spread={74} />
          </div>
        ))}

        {frame >= carimboAt - 2 && (
          <div
            style={{
              position: "absolute", left: 0, top: carimboTop, zIndex: 6,
              transform: `scale(${interpolate(carimboEnt, [0, 1], [0.88, 1])})`,
              transformOrigin: "50% 0%",

              opacity: frame >= carimboAt ? 1 : 0,
            }}
          >
            <Carimbo texto={carimbo} cor={cor} fonte={SANS} largura={largura}
              corpo={carimboCorpo} luz={carimboLuz} />
          </div>
        )}

        <div style={{ position: "absolute", left: largura / 2, top: carimboCy }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[cor, KIN.gold]}
            count={14} spread={130} />
        </div>
      </div>

      <Flash opacity={flash * (transparent ? 0.62 : 1)} color={cor}
        at={`${Math.round(railCx)}px ${Math.round(carimboCy)}px`} />
    </AbsoluteFill>
  );
};

export const pilhaQuebraDefaults: Props = {

  itens: [
    { at: 12, label: "ALUCINA" },
    { at: 61, label: "NÃO CUMPRE" },
    { at: 100, label: "ERRA O DADO" },
    { at: 148, label: "RESPONDE MAL" },
    { at: 195, label: "PERDE O FIO" },
    { at: 255, label: "NÃO VOLTA" },
    { at: 293, label: "NÃO TE CHAMA" },
  ],
  titulo: "O QUE QUEBRA",
  glifo: "✕",
  cor: KIN.red,

  carimbo: "",
  carimboAt: 9999,
  impactFrame: 429,
  lado: "right",
  margem: 40,
  baseY: 782,
  corpo: CORPO,
  carimboCorpoMax: 34,
  largura: CARTAO_W,
  mostrarTotal: false,
  scrim: true,
  scrimIntensidade: 0.5,
  scrimRx: 22,

  durF: 562,
  anchor: "top",
};

export const calcPilhaQuebra = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 655)),
});

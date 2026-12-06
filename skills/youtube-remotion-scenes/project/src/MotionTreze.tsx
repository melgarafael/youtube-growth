import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, KIN, PISO, Ricochet, SUCK, useImpact } from "./fx";
import {
  alturaDoCarimbo, Badge, BORDA, Carimbo, CARTAO_W, CORPO, corpoDoCarimbo, GAP_CARTAO, GAP_SLOT,
  linhasDoRotulo,
  MARGEM, PAD_X, RAIO, SLOT,
} from "./pilha";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const trezeSchema = z.object({

  title: z.string(),

  itens: z.array(z.object({ label: z.string(), at: z.number() })),

  rotuloRestam: z.string(),
  cor: z.string(),

  corFeito: z.string(),
  lado: z.enum(["left", "right"]),
  top: z.number(),
  width: z.number(),

  janelaAte: z.number(),

  holdF: z.number(),

  seloFim: z.string(),
  durF: z.number(),
});
type Props = z.infer<typeof trezeSchema>;

const PAD = PAD_X;
const LINHA_TITULO = 34;
const HEAD_NUM = 52;
const HEAD_GAP = 10;
const LINHA = Math.round(CORPO * 1.14);
const ROW_LASCA = 15;
const GAP = GAP_CARTAO;
const CHAVE = 26;
const CONTADOR = 46;

const Chave: React.FC<{ cor: string; s: number; glow: number }> = ({ cor, s, glow }) => (
  <svg
    width={CHAVE} height={CHAVE} viewBox="0 0 24 24"
    style={{
      flexShrink: 0,
      display: "block",
      transform: `scale(${s}) rotate(-18deg)`,

      filter: glow > 0.02 ? `drop-shadow(0 0 ${5 + glow * 9}px ${cor})` : undefined,
    }}
  >
    <circle cx="7.2" cy="12" r="4.9" fill="none" stroke={cor} strokeWidth="3.1" />
    <rect x="10.4" y="10.45" width="11.6" height="3.1" fill={cor} />
    <rect x="15.9" y="13.55" width="2.8" height="4.1" fill={cor} />
    <rect x="19.5" y="13.55" width="2.6" height="2.8" fill={cor} />
  </svg>
);

export const MotionTreze: React.FC<Props> = ({
  title, itens, rotuloRestam, cor, corFeito, lado, top, width, janelaAte, holdF, seloFim, durF,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = itens.length;

  const textoW = width - PAD * 2 - SLOT - GAP_SLOT;

  const tituloW = width - (PAD + 2) * 2;
  const headTitle = LINHA_TITULO * linhasDoRotulo(title, PISO, tituloW);

  const linhas = itens.map((it, i) => {
    const t = frame - it.at;
    const dobra = interpolate(frame, [janelaAte + i * 2, janelaAte + i * 2 + 14], [1, 0], clamp);
    const bloom = interpolate(t, [0, 5, holdF, holdF + 12], [0, 1, 1, 0], clamp);
    const exp = Math.max(dobra, bloom);
    const acende = interpolate(t, [0, 3, 20], [0, 1, 0], clamp);
    const escurece = interpolate(t - holdF, [0, 10], [0, 1], clamp);

    const some = interpolate(t - holdF - 12, [0, 12], [0, 1], clamp);

    const rowAberta = Math.max(SLOT, linhasDoRotulo(it.label, CORPO, textoW) * LINHA);
    const ang = (((i * 47) % 360) * Math.PI) / 180;
    const dist = 240 + (i % 3) * 90;
    const voo = interpolate(frame - 2 - i * 2, [0, 13], [0, 1], { ...clamp, easing: SUCK });
    return {
      it, i, exp, acende, escurece, t,
      dx: Math.cos(ang) * dist * (1 - voo),
      dy: Math.sin(ang) * dist * (1 - voo),
      nasce: interpolate(voo, [0, 0.6, 1], [0.6, 1.06, 1], clamp),
      vop: interpolate(voo, [0, 0.28], [0, 1], clamp),

      pousou: interpolate(voo, [0.74, 1], [0, 1], clamp),
      blur: interpolate(voo, [0.25, 0.7, 0.93, 1], [0, 3, 7, 0], clamp),
      some,
      hAberta: (ROW_LASCA + (rowAberta - ROW_LASCA) * exp) * (1 - some),
      h: (ROW_LASCA + (rowAberta - ROW_LASCA) * exp)
        * interpolate(voo, [0, 0.45], [0, 1], clamp)
        * (1 - some),
    };
  });

  const restam = itens.filter((it) => frame < it.at + holdF).length;
  const fimEm = itens.reduce((m, it) => Math.max(m, it.at + holdF), 0);

  const selo = restam === 0 && seloFim ? seloFim : "";
  const seloCorpo = selo ? corpoDoCarimbo(selo, (width - PAD * 2) * 1.9, 46) : 0;
  const headNum = selo
    ? Math.max(HEAD_NUM, alturaDoCarimbo(selo, width - PAD * 2, seloCorpo))
    : HEAD_NUM;

  let y = PAD + headTitle + headNum + HEAD_GAP;

  const tops = linhas.map((l) => { const t0 = y; y += l.h + (l.h > 0.5 ? GAP : 0); return t0; });
  const panelH = y - GAP + PAD;

  const ultimo = linhas.reduce<{ d: number; i: number } | null>(
    (b, l) => (l.t >= 0 && (!b || l.t < b.d) ? { d: l.t, i: l.i } : b), null);
  const brilho = ultimo ? interpolate(ultimo.d, [0, 6, 44], [0.5, 1, 0], clamp) : 0;
  const { shakeX, shakeY, pulse } = useImpact(frame, fps, ultimo ? itens[ultimo.i].at : -999, {
    shake: 1.2, pulse: 0.05,
  });

  const saiEm = durF - Math.min(4, Math.round(durF * 0.02));
  const saiDur = Math.min(18, Math.max(4, Math.round(durF * 0.04)));
  const vida = interpolate(frame, [0, 12, saiEm - saiDur, saiEm], [0, 1, 1, 0], clamp);

  return (
    <AbsoluteFill style={{ background: "transparent" }}>
      <div
        style={{
          position: "absolute",
          top,
          left: lado === "left" ? MARGEM : undefined,
          right: lado === "right" ? MARGEM : undefined,
          width,
          height: panelH,
          opacity: vida,
          transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`,
          transformOrigin: lado === "left" ? "top left" : "top right",
          fontFamily: SANS,
        }}
      >
        <div
          style={{
            position: "absolute", inset: 0, borderRadius: RAIO,
            background: "rgba(9,11,15,0.965)",
            border: `${BORDA}px solid ${cor}${brilho > 0.4 ? "DD" : "66"}`,
            boxShadow: `0 18px 44px rgba(0,0,0,0.74), 0 0 ${12 + brilho * 16}px ${cor}44`,
          }}
        />

        <div
          style={{
            position: "absolute", left: PAD + 2, right: PAD + 2, top: PAD, height: headTitle,
            fontWeight: 800, fontSize: PISO, letterSpacing: 1.1, color: "#D6D2C6",

            lineHeight: `${LINHA_TITULO}px`,
          }}
        >
          {title}
        </div>
        <div
          style={{
            position: "absolute", left: PAD + 2, right: PAD + 2, top: PAD + headTitle,
            height: headNum, display: "flex", alignItems: "center", gap: 14,
          }}
        >
          {restam === 0 ? (seloFim ? (
            <Carimbo
              texto={seloFim} cor={cor} fonte={SANS} largura={width - PAD * 2}
              corpo={seloCorpo}
              luz={interpolate(frame - fimEm, [0, 10], [0, 1], clamp)}
              style={{
                alignSelf: "center",
                transform: `scale(${interpolate(frame - fimEm, [0, 6, 12], [1.6, 0.97, 1], clamp)})`,
              }}
            />
          ) : null) : (
            <>
              <span
                style={{
                  fontWeight: 800, fontSize: CONTADOR, lineHeight: 1, color: cor,
                  textShadow: `0 0 ${10 + brilho * 20}px ${cor}99`,
                }}
              >
                {restam}
              </span>
              <span style={{ fontWeight: 800, fontSize: PISO, letterSpacing: 1.4, color: "#D6D2C6" }}>
                {rotuloRestam}
              </span>
            </>
          )}
        </div>
        <div
          style={{
            position: "absolute", left: PAD, right: PAD, top: PAD + headTitle + headNum + 6,
            height: 2, background: `${cor}33`,
          }}
        />

        {linhas.map((l) => {
          const corLinha = l.escurece > 0 ? corFeito : cor;
          const labelOp = interpolate(l.exp, [0.45, 0.85], [0, 1], clamp) * l.pousou;
          const lascaOp = (1 - l.exp) * l.vop;
          return (
            <div
              key={`${l.i}-${l.it.label}`}
              style={{ position: "absolute", left: PAD, right: PAD, top: tops[l.i], height: l.h }}
            >
              <div
                style={{
                  position: "absolute", left: 0, top: l.h / 2 - 2.5, height: 5, borderRadius: 2.5,

                  width: `${76 - 46 * l.escurece}%`,
                  background: corLinha,

                  opacity: lascaOp * (1 - l.some) * (l.escurece > 0 ? 0.82 : 0.72 + brilho * 0.28),
                  boxShadow: l.escurece > 0 ? undefined : `0 0 ${4 + brilho * 8}px ${cor}55`,
                }}
              />
              <div
                style={{
                  position: "absolute", left: 0, right: 0, top: (l.h - l.hAberta) / 2, height: l.hAberta,
                  display: "flex", alignItems: "center", gap: GAP_SLOT,
                  opacity: l.vop * (1 - l.some),
                  transform: `translate(${l.dx}px, ${l.dy}px)`,
                  filter: l.blur > 0.05 ? `blur(${l.blur}px)` : undefined,
                }}
              >
                <Badge
                  cor={corLinha}
                  fonte={SANS}
                  corpo={CORPO}
                  fantasma={l.escurece > 0.5}
                  luz={0.25 + l.acende}
                  style={{ opacity: interpolate(l.exp, [0.25, 0.7], [0, 1], clamp) }}
                  glifo={
                    <Chave
                      cor={corLinha}

                      s={l.nasce * (0.34 + 0.66 * l.exp) * (1 + l.acende * 0.22)}
                      glow={l.exp * (0.25 + l.acende)}
                    />
                  }
                />
                <span
                  style={{
                    fontWeight: l.escurece > 0 ? 600 : 800, fontSize: CORPO, lineHeight: 1.14,
                    letterSpacing: 0.2,

                    color: l.escurece > 0 ? "#7C8595" : "#FFFFFF",
                    opacity: labelOp,
                    textShadow: l.acende > 0.02 ? `0 0 ${l.acende * 18}px ${cor}` : undefined,
                  }}
                >
                  {l.it.label}
                </span>
              </div>
            </div>
          );
        })}

        {ultimo && ultimo.d < 26 ? (
          <div style={{ position: "absolute", left: width - PAD - 8, top: tops[ultimo.i] + linhas[ultimo.i].h / 2 }}>
            <Ricochet
              frame={frame} fps={fps} impactFrame={itens[ultimo.i].at}
              colors={[cor, "#FFFFFF"]} count={6} spread={52}
            />
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

export const trezeDefaults: Props = {
  title: "VOCÊ VAI PRECISAR DE",
  itens: [
    { label: "DOMÍNIO", at: 200 },
    { label: "E-MAIL SSL", at: 240 },
    { label: "CHAVE OPENAI", at: 280 },
    { label: "URL SUPABASE", at: 320 },
    { label: "ANON KEY", at: 360 },
    { label: "SERVICE ROLE", at: 400 },
    { label: "CONN. STRING", at: 440 },
    { label: "SENHA DO BD", at: 480 },
    { label: "E-MAIL ADMIN", at: 520 },
    { label: "SENHA ADMIN", at: 560 },
    { label: "MARCA E COR", at: 600 },
    { label: "E-MAIL SUPORTE", at: 640 },
    { label: "RESEND + DNS", at: 680 },
  ],
  rotuloRestam: "AINDA FALTAM",
  cor: KIN.gold,
  corFeito: "#4A5566",
  lado: "left",
  top: 170,

  width: CARTAO_W,
  janelaAte: 150,
  holdF: 26,

  seloFim: "TREZE. E ACABOU.",
  durF: 760,
};

export const calcTreze = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF)),
});

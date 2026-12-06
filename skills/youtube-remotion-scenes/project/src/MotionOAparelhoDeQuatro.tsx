import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { KIN, SUCK, clamp, useImpact, Ricochet, GlowDefs } from "./fx";
import { QV, Verbo } from "./MotionQuatroVerbos";
import type { VerboNome } from "./MotionQuatroVerbos";

export const oAparelhoDeQuatroSchema = z.object({
  durF: z.number().default(304),
  transparent: z.boolean().default(true),

  impactFrame: z.number().default(12),

  picoFrame: z.number().default(269),

  zonaX: z.number().default(1600),
  zonaY: z.number().default(20),
  zonaW: z.number().default(300),
  zonaH: z.number().default(430),

  baiaW: z.number().default(268),
  baiaH: z.number().default(48),
  passoBaia: z.number().default(50),
  stackTopY: z.number().default(72),
  marteloY: z.number().default(38),
  marteloR: z.number().default(13),
  fBaia2: z.number().default(29),
  fBaia3: z.number().default(56),
  fCinzas: z.number().default(82),
  nCinzas: z.number().default(4),

  fHaste: z.number().default(142),
  fConta: z.number().default(164),
  fLer: z.number().default(195),
  fAtualizar: z.number().default(203),
  fDeletar: z.number().default(224),
  fInserir: z.number().default(251),
  hasteW: z.number().default(66),
  passoAberto: z.number().default(94),
  passoFechado: z.number().default(62),
  sobra: z.number().default(10),

  fadeInF: z.number().default(6),
  fadeOutF: z.number().default(9),
  scrimOp: z.number().default(0.34),
  scrimBlur: z.number().default(24),
  scrimCoreW: z.number().default(168),

  corBaia: z.string().default(KIN.gold),
  corMartelo: z.string().default(KIN.cyan),
  corCinza: z.string().default("#3A3F48"),
  corDel: z.string().default(KIN.red),
  corFundo: z.string().default(KIN.bg),
});
export type OAparelhoDeQuatroProps = z.infer<typeof oAparelhoDeQuatroSchema>;
export const oAparelhoDeQuatroDefaults: OAparelhoDeQuatroProps =
  oAparelhoDeQuatroSchema.parse({});

const VERBOS: readonly VerboNome[] = ["ler", "atualizar", "deletar", "criar"] as const;

const hex2 = (h: string): number[] => {
  const n = parseInt(h.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const mix = (a: number[], b: number[], t: number) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;

const GB = 34;
const glifoBaia = (i: number, cor: string) => {
  const s = { stroke: cor, strokeWidth: 2.4, fill: "none" as const, strokeLinecap: "round" as const };
  if (i === 0)

    return (
      <g {...s}>
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => (
            <rect key={`${r}${c}`} x={4 + c * 9.5} y={4 + r * 9.5} width={7} height={7} rx={1.4} />
          )),
        )}
      </g>
    );
  if (i === 1)

    return (
      <g {...s}>
        <path d="M4 7 H30 L21 19 V29 L13 29 V19 Z" />
      </g>
    );
  if (i === 2)

    return (
      <g {...s}>
        <path d="M5 9 h13 M14 5.5 l4 3.5 -4 3.5" />
        <path d="M5 17 h18 M19 13.5 l4 3.5 -4 3.5" />
        <path d="M5 25 h23 M24 21.5 l4 3.5 -4 3.5" />
      </g>
    );

  return (
    <g {...s}>
      <circle cx={8} cy={17} r={2.8} fill={cor} />
      <circle cx={17} cy={17} r={2.8} fill={cor} />
      <circle cx={26} cy={17} r={2.8} fill={cor} />
    </g>
  );
};

export const MotionOAparelhoDeQuatro: React.FC<OAparelhoDeQuatroProps> = (p) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cx = p.zonaX + p.zonaW / 2;
  const baiaX = cx - p.baiaW / 2;
  const nBaias = 3 + p.nCinzas;

  const fade = interpolate(
    f,
    [0, p.fadeInF, p.durF - p.fadeOutF, p.durF - 1],
    [0, 1, 1, 0],
    clamp,
  );

  const impA = useImpact(f, fps, p.fCinzas + 4, { shake: 5, flashDur: 5, pulse: 0.08 });
  const impB = useImpact(f, fps, p.picoFrame, { shake: 7, flashDur: 6, pulse: 0.12 });
  const shakeX = impA.shakeX + impB.shakeX;
  const shakeY = impA.shakeY + impB.shakeY;
  const flash = Math.max(impA.flash, impB.flash);

  type Baia = {
    i: number;
    ent: number;
    top: number;
    luz: number;
    cinza: boolean;
    ouro: number;
    pulso: number;
  };
  const ouroRGB = hex2(p.corBaia);
  const cinzaRGB = hex2(p.corCinza);

  const entradaF = (i: number) =>
    i === 0 ? p.impactFrame : i === 1 ? p.fBaia2 : i === 2 ? p.fBaia3 : p.fCinzas;
  const cascataF = (i: number) =>
    i === 0 ? p.impactFrame + 2 : i === 1 ? p.fBaia2 + 2 : i === 2 ? p.fBaia3 + 2 : p.fCinzas + 4;
  const cascataStep = (i: number) => (i === 0 ? 3 : i === 1 ? 2.4 : i === 2 ? 2 : 0);

  const entDur = (i: number) => (i >= 3 ? 4 : 7);
  const ents = Array.from({ length: nBaias }, (_, i) =>

    interpolate(f, [entradaF(i) - entDur(i), entradaF(i)], [0, 1], { ...clamp, easing: SUCK }),
  );
  const nAtivo = ents.reduce((a, b) => a + b, 0);

  const saida = interpolate(f, [p.fHaste, p.fHaste + 5], [0, 1], { ...clamp, easing: SUCK });

  const baias: Baia[] = Array.from({ length: nBaias }, (_, i) => {
    const ent = ents[i];

    const idxTopo = ents.slice(i + 1).reduce((a, b) => a + b, 0);
    const top = p.stackTopY + idxTopo * p.passoBaia + (1 - ent) * 34;
    const cinza = i >= 3;

    const c0 = cascataF(i);
    const st = cascataStep(i);
    const batidas = st === 0
      ? (f >= c0 ? 4 : 0)
      : Array.from({ length: 4 }, (_, k): number => (f >= c0 + k * st ? 1 : 0)).reduce((a, b) => a + b, 0);
    const luz = interpolate(batidas, [0, 4], [0, 1], clamp);

    const ouro = cinza
      ? interpolate(f, [p.fCinzas + 4 + (i - 3) * 2, p.fCinzas + 8 + (i - 3) * 2], [0, 1], clamp)
      : 1;
    const quarta = st === 0 ? c0 : c0 + 3 * st;
    const pulso = interpolate(f, [quarta, quarta + 3, quarta + 10], [0, 1, 0], clamp);
    return { i, ent, top, luz, cinza, ouro, pulso };
  });

  const stackTop = p.stackTopY;
  const stackBottom =
    p.stackTopY + Math.max(0, Math.ceil(nAtivo) - 1) * p.passoBaia + p.baiaH;
  const pisoScrim = p.zonaY + p.zonaH - 60;

  const fecha = interpolate(f, [p.picoFrame - 6, p.picoFrame], [0, 1], { ...clamp, easing: SUCK });
  const passo = p.passoAberto + (p.passoFechado - p.passoAberto) * fecha;
  const hasteH = 3 * passo + QV.slot + 2 * p.sobra;
  const hasteTop = p.zonaY + (p.zonaH - hasteH) / 2;
  const hasteVis = interpolate(f, [p.fHaste, p.fHaste + 10], [0, 1], { ...clamp, easing: SUCK });
  const slotCy = (i: number) => hasteTop + p.sobra + QV.slot / 2 + i * passo;

  const verbF = [p.fLer, p.fAtualizar, p.fDeletar, p.fInserir];
  const slots = VERBOS.map((nome, i) => {
    const tracado = interpolate(f, [p.fHaste + 2 + i * 2, p.fHaste + 10 + i * 2], [0, 1], clamp);

    const conta = interpolate(
      f,
      [p.fConta + i * 2, p.fConta + i * 2 + 1, p.fConta + i * 2 + 4],
      [0, 1, 0],
      clamp,
    );
    const v0 = verbF[i];
    const chega = interpolate(f, [v0, v0 + 7], [0, 1], { ...clamp, easing: SUCK });
    const prog = interpolate(f, [v0 + 2, v0 + 14], [0, 1], clamp);
    const scan = nome === "ler" ? interpolate(f, [v0 + 7, v0 + 15], [0, 1], clamp) : -1;
    const trava = interpolate(f, [v0 + 5, v0 + 9, v0 + 14], [0, 1, 0], clamp);
    const ric = f >= v0 + 7 ? Math.sin((f - v0 - 7) * 0.9) * 6 * Math.exp(-(f - v0 - 7) / 6) : 0;

    const destroi = nome === "deletar" ? interpolate(f, [v0 + 6, v0 + 18], [0, 1], clamp) : 0;
    const rubro = nome === "deletar" ? interpolate(f, [v0 + 6, v0 + 8, v0 + 10], [0, 1, 0], clamp) : 0;
    return { nome, i, tracado, conta, chega, prog, scan, trava, ric, destroi, rubro };
  });

  const anel = interpolate(f, [p.picoFrame, p.picoFrame + 6], [0, 1], { ...clamp, easing: SUCK });
  const anelPulso =
    f >= p.picoFrame
      ? 1 + 0.09 * Math.sin((f - p.picoFrame) * 0.62) * Math.exp(-(f - p.picoFrame) / 16)
      : 1;

  const varre = interpolate(f, [p.picoFrame, p.picoFrame + 16], [0, 1], clamp);

  const coreW = p.scrimCoreW + (p.hasteW + 18 - p.scrimCoreW) * Math.min(1, saida);
  const coreTop0 = Math.max(p.zonaY + 62, stackTop - 10);
  const coreBot0 = Math.min(pisoScrim, stackBottom + 10);
  const coreTop = coreTop0 + (Math.max(p.zonaY + 62, hasteTop) - coreTop0) * Math.min(1, saida);
  const coreBot =
    coreBot0 + (Math.min(pisoScrim, hasteTop + hasteH) - coreBot0) * Math.min(1, saida);
  const scrimLive = Math.min(1, nAtivo * 1.6);

  const clip = `inset(${p.zonaY}px ${1920 - (p.zonaX + p.zonaW)}px ${1080 - (p.zonaY + p.zonaH)}px ${p.zonaX}px)`;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : p.corFundo }}>
      <svg width={0} height={0}>
        <defs>
          <GlowDefs id="aparelho4Glow" std={4} />
        </defs>
      </svg>

      <div style={{ position: "absolute", inset: 0, clipPath: clip }}>
        <div
          style={{
            position: "absolute",
            left: cx - coreW / 2,
            top: coreTop,
            width: coreW,
            height: Math.max(2, coreBot - coreTop),
            borderRadius: 26,
            background: p.corFundo,
            filter: `blur(${p.scrimBlur}px)`,
            opacity: p.scrimOp * fade * scrimLive,
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${shakeX}px, ${shakeY}px)`,
            opacity: fade,
          }}
        >
          {baias.map((b) => {
            if (b.ent <= 0.01 || saida >= 1) return null;
            const borda = mix(cinzaRGB, ouroRGB, b.cinza ? b.ouro : 1);
            const tinta = b.cinza ? 0.4 + 0.6 * b.ouro : 1;
            const esc = (0.78 + 0.22 * b.ent) * (1 + b.pulso * 0.05) * (1 - saida * 0.88);
            const sobeSai = -saida * 190;
            return (
              <div
                key={b.i}
                style={{
                  position: "absolute",
                  left: baiaX,
                  top: b.top + sobeSai,
                  width: p.baiaW,
                  height: p.baiaH,
                  opacity: b.ent * (1 - saida),
                  transform: `scale(${esc})`,
                  borderRadius: 8,
                  border: `2.4px solid ${borda}`,
                  background: `rgba(11,13,18,${0.9 * tinta})`,
                  boxShadow: `0 0 ${10 + b.pulso * 16}px rgba(255,194,75,${0.22 + b.pulso * 0.5})`,
                  display: "flex",
                  alignItems: "center",
                  paddingLeft: 13,
                  boxSizing: "border-box",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    width: `${b.luz * 100}%`,
                    height: "100%",
                    background: `linear-gradient(90deg, rgba(255,194,75,0.30), rgba(255,194,75,0.14))`,
                  }}
                />
                <svg width={GB} height={GB} viewBox={`0 0 ${GB} ${GB}`} style={{ zIndex: 1 }}>
                  {glifoBaia(b.i, borda)}
                </svg>
                <div
                  style={{
                    marginLeft: 12,
                    flex: 1,
                    height: 9,
                    borderRadius: 5,
                    zIndex: 1,
                    background: `linear-gradient(90deg, ${borda}66, ${borda}18)`,
                    opacity: 0.5 + 0.5 * b.luz,
                  }}
                />
              </div>
            );
          })}

          {saida < 1 &&
            VERBOS.map((nome, k) => {
              const nasce = interpolate(f, [k * 2, k * 2 + 8], [0, 1], { ...clamp, easing: SUCK });
              if (nasce <= 0.01) return null;
              const mx = baiaX + (p.baiaW * (k + 0.5)) / 4;

              let desce = 0;
              let ric = 0;
              for (let i = 0; i < nBaias; i++) {
                const t0 = cascataF(i) + k * cascataStep(i);
                const golpe = interpolate(f, [t0 - 5, t0, t0 + 6], [0, 1, 0], clamp);
                desce = Math.max(desce, golpe);
                if (f >= t0) {
                  const dt = f - t0;
                  const amp = i >= 3 ? 10 : 6;
                  ric += Math.sin(dt * 0.8) * amp * Math.exp(-dt / 6);
                }
              }
              const alvoY = p.stackTopY + p.baiaH / 2;
              const y = p.marteloY + (alvoY - p.marteloY) * desce - ric;
              const vel = Math.abs(y - (p.marteloY + (alvoY - p.marteloY) * desce));

              const blur = Math.min(2.2, desce * (1 - desce) * 9 + vel * 0.12);
              const lado = p.marteloR * 2 + 6;
              return (
                <div
                  key={`m${k}`}
                  style={{
                    position: "absolute",
                    left: mx - lado / 2,
                    top: y - lado / 2,
                    width: lado,
                    height: lado,
                    opacity: nasce * (1 - saida),
                    transform: `scale(${0.6 + 0.4 * nasce})`,
                    borderRadius: 8,
                    border: `1.6px solid ${p.corMartelo}`,
                    background: `rgba(11,13,18,0.9)`,
                    boxShadow: `0 0 ${8 + desce * 14}px rgba(77,208,225,${0.3 + desce * 0.5})`,
                    filter: blur > 0.5 ? `blur(${blur}px)` : undefined,
                    boxSizing: "border-box",
                  }}
                >
                  <svg width={lado} height={lado} viewBox={`0 0 ${lado} ${lado}`}>
                    <Verbo
                      nome={nome}
                      cx={lado / 2}
                      cy={lado / 2}
                      r={p.marteloR - 2}
                      p={1}
                      cor={p.corMartelo}
                      sw={2}
                    />
                  </svg>
                </div>
              );
            })}

          {hasteVis > 0.01 && (
            <svg
              width={1920}
              height={1080}
              style={{
                position: "absolute",
                inset: 0,
                opacity: hasteVis,
                transform: `scale(${anelPulso})`,
                transformOrigin: `${cx}px ${hasteTop + hasteH / 2}px`,
              }}
            >
              <defs>
                <GlowDefs id="aparelho4GlowS" std={4} />
                <linearGradient id="ap4Varre" x1="0" y1="0" x2="0" y2="1">
                  <stop offset={Math.max(0, varre - 0.18)} stopColor={p.corBaia} stopOpacity={0.25} />
                  <stop offset={varre} stopColor="#FFFFFF" stopOpacity={varre > 0 && varre < 1 ? 0.95 : 0.25} />
                  <stop offset={Math.min(1, varre + 0.18)} stopColor={p.corBaia} stopOpacity={0.25} />
                </linearGradient>
              </defs>
              <rect
                x={cx - p.hasteW / 2}
                y={hasteTop}
                width={p.hasteW}
                height={hasteH}
                rx={12}
                fill="rgba(11,13,18,0.92)"
                stroke={p.corBaia}
                strokeWidth={2.6}
              />
              {varre > 0 && varre < 1 && (
                <rect
                  x={cx - p.hasteW / 2}
                  y={hasteTop}
                  width={p.hasteW}
                  height={hasteH}
                  rx={12}
                  fill="none"
                  stroke="url(#ap4Varre)"
                  strokeWidth={4}
                />
              )}
              {slots.map((s) => {
                const cyS = slotCy(s.i);
                const meio = QV.slot / 2;
                const cor = s.rubro > 0.05 ? p.corDel : s.conta > 0.05 ? p.corMartelo : p.corBaia;
                const vib = s.rubro > 0.05 ? Math.sin(f * 2.4) * 4 * s.rubro : 0;
                return (
                  <g key={s.i} opacity={s.tracado}>
                    <rect
                      x={cx - meio + vib}
                      y={cyS - meio}
                      width={QV.slot}
                      height={QV.slot * s.tracado}
                      rx={7}
                      fill={`rgba(77,208,225,${0.1 * s.conta + 0.16 * s.trava})`}
                      stroke={cor}
                      strokeWidth={2}
                      filter={s.conta > 0.1 || s.trava > 0.1 ? "url(#aparelho4GlowS)" : undefined}
                    />
                    {s.chega > 0.01 && (
                      <g
                        transform={`translate(${(1 - s.chega) * (p.zonaW * 0.36)}, ${s.ric})`}
                        opacity={Math.min(1, s.chega * 1.6)}
                        filter={s.chega < 0.9 ? "url(#aparelho4GlowS)" : undefined}
                      >
                        <Verbo
                          nome={s.nome}
                          cx={cx}
                          cy={cyS}
                          r={QV.rGlifo}
                          p={Math.max(0.02, s.prog)}
                          cor={s.rubro > 0.05 ? p.corDel : p.corMartelo}
                          sw={2.6}
                          scan={s.scan}
                        />
                      </g>
                    )}
                    {s.destroi > 0 && s.destroi < 1 &&
                      Array.from({ length: 7 }, (_, k) => (
                        <circle
                          key={k}
                          cx={cx - 18 + k * 6}
                          cy={cyS + s.destroi * (26 + (k % 3) * 9)}
                          r={2.4}
                          fill={p.corDel}
                          opacity={(1 - s.destroi) * 0.9}
                        />
                      ))}
                  </g>
                );
              })}
              {anel > 0.01 && (
                <rect
                  x={cx - p.hasteW / 2 - 16 * (1 + (1 - anel) * 2)}
                  y={hasteTop - 16 * (1 + (1 - anel) * 2)}
                  width={p.hasteW + 32 * (1 + (1 - anel) * 2)}
                  height={hasteH + 32 * (1 + (1 - anel) * 2)}
                  rx={20}
                  fill="none"
                  stroke={p.corMartelo}
                  strokeWidth={2.4}
                  opacity={anel * 0.85}
                  filter="url(#aparelho4GlowS)"
                />
              )}
            </svg>
          )}

          <div style={{ position: "absolute", left: cx, top: p.stackTopY + 30, width: 0, height: 0 }}>
            <Ricochet
              frame={f}
              fps={fps}
              impactFrame={p.fCinzas + 4}
              colors={[p.corMartelo, p.corBaia]}
              count={10}
              spread={44}
            />
          </div>
          <div
            style={{ position: "absolute", left: cx, top: hasteTop + hasteH / 2, width: 0, height: 0 }}
          >
            <Ricochet
              frame={f}
              fps={fps}
              impactFrame={p.picoFrame}
              colors={[p.corMartelo, p.corBaia]}
              count={12}
              spread={52}
            />
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: p.zonaX,
            top: p.zonaY,
            width: p.zonaW,
            height: p.zonaH,
            background:
              "radial-gradient(46% 34% at 50% 46%, rgba(255,255,255,0.72), rgba(77,208,225,0) 66%)",

            opacity: flash * fade * 0.55,
            mixBlendMode: "screen",
            pointerEvents: "none",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

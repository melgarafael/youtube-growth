import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, random, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro, comAlfa } from "./vidro";

export const bolhaDaIASchema = z.object({ durF: z.number() });
export type BolhaDaIAProps = z.infer<typeof bolhaDaIASchema>;
export const bolhaDaIADefaults: BolhaDaIAProps = { durF: 698 };

const F_BOLHA = 28, F_ENTENDE = 93, F_AUTONOMA = 169, F_TRABALHA = 182;
const F_MUITA = 264, F_MUITA2 = 283, F_MAIORIA = 308;
const F_80 = 383, F_GPT = 434, F_VIDEO = 510, F_MUSICA = 553, F_POUCOS = 576, F_EMPRESA = 662;

type Pt = [number, number];
const C0: Pt = [960, 540];
const C1: Pt = [1610, 590];
const R = 170;
const GX = 204, GY = 352, PASSO = 68;
const TRAY = { chat: [130, 296, 760, 588], video: [990, 296, 300, 270], musica: [990, 614, 300, 270] } as const;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (f: number, a: number, b: number, e = PASSEIO) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });

type Ponto = { s: Pt; hold: Pt; t: Pt; grupo: 0 | 1 | 2; onda: number; atraso: number; k: number };
const MULTIDAO: Ponto[] = (() => {
  const celulas: { p: Pt; k: number }[] = [];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 15; c++) {
    const i = r * 15 + c;
    const x = 120 + c * 120 + (random(`bx${i}`) - 0.5) * 56;
    const y = 100 + r * 125.7 + (random(`by${i}`) - 0.5) * 56;
    const d = Math.hypot(x - C0[0], y - C0[1]);
    if (d < 225 || (Math.abs(x - C0[0]) < 220 && y > 250 && y < 400)) continue;
    celulas.push({ p: [x, y], k: random(`bk${i}`) });
  }
  const porX = celulas.sort((a, b) => a.k - b.k).slice(0, 95).map((c) => c.p).sort((a, b) => a[0] - b[0]);
  const base = (s: Pt, i: number) => {
    const d = Math.hypot(s[0] - C0[0], s[1] - C0[1]);
    return { s, onda: d < 430 ? F_MUITA : d < 720 ? F_MUITA2 : F_MAIORIA, atraso: random(`ba${i}`) * 22, k: i };
  };
  const out: Ponto[] = [];

  for (let c = 0; c < 10; c++) {
    porX.slice(c * 8, c * 8 + 8).sort((a, b) => a[1] - b[1]).forEach((s, r) => {
      const t: Pt = [GX + c * PASSO, GY + r * PASSO];
      out.push({ ...base(s, c * 8 + r), hold: t, t, grupo: 0 });
    });
  }

  porX.slice(80).sort((a, b) => a[1] - b[1]).forEach((s, j) => {
    const i = 80 + j;
    const video = j < 8;
    const n = video ? j : j - 8;
    const linha = n < 4 ? 0 : 1;
    const col = n % 4 + (!video && linha === 1 ? 0.5 : 0);
    const t: Pt = [1140 + (col - 1.5) * 62, (video ? 366 : 684) + linha * 62];
    const hold: Pt = [1140 + (random(`bh${i}`) - 0.5) * 220, 590 + (random(`bv${i}`) - 0.5) * 380];
    out.push({ ...base(s, i), hold, t, grupo: video ? 1 : 2 });
  });
  return out;
})();

const NOS: Pt[] = [0, 1, 2, 3, 4].map((i) => {
  const a = (i * 72 - 90) * Math.PI / 180;
  return [Math.cos(a) * 84, Math.sin(a) * 84];
});
const FIOS: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 2], [1, 3]];

const texto: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, whiteSpace: "nowrap",
  letterSpacing: -1, textShadow: "0 4px 18px #000C" };

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();

  const perto = interpolate(f, [0, 244], [1.5, 1.42], clamp);
  const zoom = lerp(perto, 1, ease(f, 244, 322));
  const zoomFim = 1 + 0.05 * ease(f, F_POUCOS - 6, 698);

  const mb = ease(f, F_80 - 11, F_80 + 35);
  const bx = lerp(C0[0], C1[0], mb), by = lerp(C0[1], C1[1], mb) + Math.sin(f / 38) * 5;
  const anel = ease(f, 8, 30, DESLIZE);
  const foco = 1 - 0.4 * ease(f, F_80 - 7, F_80 + 9) + 0.4 * ease(f, F_POUCOS - 8, F_POUCOS + 8);
  const aceso = ease(f, F_ENTENDE - 4, F_ENTENDE + 34);
  const final = ease(f, F_POUCOS - 6, F_POUCOS + 14);
  const chamada = ease(f, F_POUCOS - 4, F_POUCOS + 26, DESLIZE);
  const giro = f * 0.004;
  const nos = NOS.map(([x, y]): Pt => [x * Math.cos(giro) - y * Math.sin(giro), x * Math.sin(giro) + y * Math.cos(giro)]);
  const corAnel = interpolateColors(aceso, [0, 1], [VIDRO.tinta, VIDRO.acento]);

  const assentaChat = ease(f, F_VIDEO - 12, F_VIDEO + 4);
  const assentaVideo = ease(f, F_MUSICA - 8, F_MUSICA + 8);
  const assentaMusica = ease(f, F_POUCOS - 8, F_POUCOS + 8);
  const assenta = [assentaChat, assentaVideo, assentaMusica];

  const bandeja = (k: keyof typeof TRAY, entra: number, de: "esq" | "cima" | "baixo") => {
    const [x, y, w, h] = TRAY[k];
    const d = deslize(f, { entra, de, dist: 90 });
    return (
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: d.transform }}>
        <Vidro densidade={0.5} brilho={interpolate(f - entra, [0, 30], [0.1, 1], clamp)}
               style={{ opacity: Number(d.opacity), height: h }} />
      </div>
    );
  };

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="bolhadaia" />
      <AbsoluteFill style={{ transform: `scale(${zoomFim})`, transformOrigin: `${C1[0]}px ${C1[1]}px` }}>
        <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${C0[0]}px ${C0[1]}px` }}>
          {bandeja("chat", F_80 - 10, "esq")}
          {bandeja("video", F_VIDEO - 6, "cima")}
          {bandeja("musica", F_MUSICA - 6, "baixo")}

          <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round"
               style={{ position: "absolute", inset: 0 }}>
            <defs>
              <radialGradient id="bolhaBrilho">
                <stop offset="0%" stopColor={VIDRO.acento} stopOpacity={0.34} />
                <stop offset="55%" stopColor={VIDRO.acento} stopOpacity={0.1} />
                <stop offset="100%" stopColor={VIDRO.acento} stopOpacity={0} />
              </radialGradient>
            </defs>

            {MULTIDAO.map((p) => {
              const m1 = ease(f, F_80 - 9 + p.atraso, F_80 + 31 + p.atraso);
              const fPalavra = p.grupo === 1 ? F_VIDEO : F_MUSICA;
              const m2 = p.grupo === 0 ? m1 : ease(f, fPalavra - 6 + (p.k % 4) * 2, fPalavra + 16 + (p.k % 4) * 2);
              const arco = Math.sin(m1 * Math.PI) * 46 * (p.k % 2 ? 1 : -1);
              const vivo = 1 - 0.6 * m2;
              const x = lerp(lerp(p.s[0], p.hold[0], m1), p.t[0], m2) + Math.sin(f / 40 + p.k) * 6 * vivo;
              const y = lerp(lerp(p.s[1], p.hold[1], m1), p.t[1], m2) + Math.cos(f / 47 + p.k * 1.7) * 6 * vivo + arco;
              const onda = ease(f, p.onda - 4, p.onda + 12, DESLIZE);
              const espera = p.grupo === 0 ? 1 : 1 - 0.45 * m1 * (1 - m2);
              const op = lerp(0.28 + 0.44 * onda, 1, m2) * espera * (1 - 0.45 * assenta[p.grupo]);
              return <circle key={p.k} cx={x} cy={y} r={11 + 1.5 * m2 + 3 * onda * (1 - onda)} fill={VIDRO.tinta} opacity={op} />;
            })}

            <g transform={`translate(${bx} ${by})`} opacity={foco}>
              <circle r={R * (1.5 + 0.25 * final)} fill="url(#bolhaBrilho)" opacity={0.25 + 0.5 * aceso + 0.25 * final} />
              {chamada > 0 && chamada < 1 ? (
                <circle r={R + 70 * chamada} stroke={VIDRO.acento} strokeWidth={3} opacity={(1 - chamada) * 0.7} />
              ) : null}
              <circle r={R + Math.sin(f / 26) * 3} fill={comAlfa(VIDRO.acento, 0.07)} stroke={corAnel} strokeWidth={3 + final}
                      pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - anel} transform="rotate(-90)" />
              <path d={`M ${-R * 0.76} ${-R * 0.42} A ${R * 0.87} ${R * 0.87} 0 0 1 ${-R * 0.3} ${-R * 0.82}`}
                    stroke={VIDRO.tinta} strokeWidth={5} opacity={0.5 * anel} />
              {FIOS.map(([a, b], i) => {
                const d = ease(f, F_AUTONOMA - 8 + i * 3, F_AUTONOMA + 10 + i * 3, DESLIZE);
                const t = (f * 0.018 + i * 0.29) % 1;
                const anda = ease(f, F_TRABALHA - 4, F_TRABALHA + 6);
                return (
                  <g key={i}>
                    <path d={`M ${nos[a][0]} ${nos[a][1]} L ${nos[b][0]} ${nos[b][1]}`} stroke={VIDRO.acento} strokeWidth={2.5}
                          opacity={0.55} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - d} />
                    <circle cx={lerp(nos[a][0], nos[b][0], t)} cy={lerp(nos[a][1], nos[b][1], t)} r={5}
                            fill={VIDRO.tinta} opacity={anda * Math.sin(t * Math.PI)} />
                  </g>
                );
              })}
              {nos.map(([x, y], i) => {
                const c = ease(f, F_ENTENDE - 4 + i * 6, F_ENTENDE + 8 + i * 6, DESLIZE);
                return (
                  <g key={i}>
                    <circle cx={x} cy={y} r={17 + 9 * c} fill={VIDRO.acento} opacity={0.22 * c} />
                    <circle cx={x} cy={y} r={17} fill={interpolateColors(c, [0, 1], [VIDRO.tinta, VIDRO.acento])} />
                  </g>
                );
              })}
            </g>
          </svg>

          <div style={{ ...texto, left: bx - 300, width: 600, top: by - R - 74, textAlign: "center", fontSize: 42,
            color: interpolateColors(final, [0, 1], [VIDRO.tinta, VIDRO.apagado]),
            ...deslize(f, { entra: F_BOLHA - 4, de: "baixo", dist: 30, dur: 16 }),
            opacity: Number(deslize(f, { entra: F_BOLHA - 4, dur: 16 }).opacity) * foco * (1 - 0.3 * final) }}>
            bolha da IA
          </div>
          <div style={{ ...texto, left: C1[0] - 300, width: 600, top: C1[1] + R + 34, textAlign: "center", fontSize: 50,
            color: VIDRO.acento, textShadow: `0 0 34px ${VIDRO.acento}88, 0 4px 18px #000C`,
            ...deslize(f, { entra: F_EMPRESA - 6, de: "baixo", dist: 36, dur: 16 }) }}>
            empresa autônoma
          </div>

          <div style={{ ...texto, left: 130, top: 112, fontSize: 150, lineHeight: 1, letterSpacing: -5, color: VIDRO.acento,
            ...deslize(f, { entra: F_80 - 4, de: "esq", dist: 70, dur: 16 }),
            opacity: Number(deslize(f, { entra: F_80 - 4, dur: 16 }).opacity) * (1 - 0.45 * assentaChat) }}>
            80%
          </div>
          <div style={{ ...texto, left: 490, width: 400, top: 190, textAlign: "right", fontSize: 60, color: VIDRO.tinta,
            ...deslize(f, { entra: F_GPT - 4, de: "dir", dist: 50, dur: 16 }),
            opacity: Number(deslize(f, { entra: F_GPT - 4, dur: 16 }).opacity) * (1 - 0.45 * assentaChat) }}>
            ChatGPT
          </div>
          <div style={{ ...texto, left: 990, width: 300, top: 478, textAlign: "center", fontSize: 44, color: VIDRO.tinta,
            ...deslize(f, { entra: F_VIDEO - 4, de: "cima", dist: 30, dur: 16 }),
            opacity: Number(deslize(f, { entra: F_VIDEO - 4, dur: 16 }).opacity) * (1 - 0.45 * assentaVideo) }}>
            vídeo
          </div>
          <div style={{ ...texto, left: 990, width: 300, top: 796, textAlign: "center", fontSize: 44, color: VIDRO.tinta,
            ...deslize(f, { entra: F_MUSICA - 4, de: "baixo", dist: 30, dur: 16 }),
            opacity: Number(deslize(f, { entra: F_MUSICA - 4, dur: 16 }).opacity) * (1 - 0.45 * assentaMusica) }}>
            música
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const MotionBolhaDaIA: React.FC<BolhaDaIAProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);

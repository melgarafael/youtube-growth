import React from "react";
import { AbsoluteFill, Easing, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Rotulo, SAIDA, SANS, VIDRO, Vidro, comAlfa } from "./vidro";

export const metaMilInscritosSchema = z.object({
  durF: z.number(),
  fObjetivos: z.number(),
  fMil: z.number(),
  fYoutube: z.number(),
  fFazer: z.number(),
  fCriar: z.number(),
  fPostar: z.number(),
  fMetricas: z.number(),
  fRuim: z.number(),
  fNaoFunciona: z.number(),
  fOutro: z.number(),
  fEmpresa: z.number(),
  fCabeca: z.number(),
  fDados: z.number(),
  fEstaRuim: z.number(),
  f50: z.number(),
  fEsteAqui: z.number(),
  fBom: z.number(),
  f70: z.number(),
  fMilViews: z.number(),
  fRepetir: z.number(),
  fMais: z.number(),
  fTrabalhando: z.number(),
  fMetas: z.number(),
  rotuloMeta: z.string(),
  rotuloAlvo: z.string(),
});
export type MetaMilInscritosProps = z.infer<typeof metaMilInscritosSchema>;

export const metaMilInscritosDefaults: MetaMilInscritosProps = {
  durF: 876,
  fObjetivos: 18,
  fMil: 76,
  fYoutube: 136,
  fFazer: 179,
  fCriar: 204,
  fPostar: 231,
  fMetricas: 264,
  fRuim: 293,
  fNaoFunciona: 338,
  fOutro: 364,
  fEmpresa: 409,
  fCabeca: 450,
  fDados: 476,
  fEstaRuim: 547,
  f50: 574,
  fEsteAqui: 603,
  fBom: 630,
  f70: 658,
  fMilViews: 704,
  fRepetir: 754,
  fMais: 767,
  fTrabalhando: 809,
  fMetas: 855,
  rotuloMeta: "meta",
  rotuloAlvo: "1.000 inscritos",
};

const MX = 210, MW = 1500, MY = 40, MH = 270;
const BAR1 = 770, BAR2 = 1290, ALVO = 1392;
const EY = 370, EH = 260;
const X1 = 380, X2 = 780, X3 = 1360;
const TOP = 790, BOT = 980, R = (BOT - TOP) / 2, MID = (TOP + BOT) / 2;
const L = X3 - X1, ARC = Math.PI * R, PER = 2 * L + 2 * ARC;

const noCircuito = (s0: number): [number, number] => {
  const s = ((s0 % PER) + PER) % PER;
  if (s < L) return [X1 + s, TOP];
  if (s < L + ARC) { const a = (s - L) / R; return [X3 + R * Math.sin(a), MID - R * Math.cos(a)]; }
  if (s < 2 * L + ARC) return [X3 - (s - L - ARC), BOT];
  const a = (s - 2 * L - ARC) / R;
  return [X1 - R * Math.sin(a), MID + R * Math.cos(a)];
};

const vis = (f: number, at: number, d = 8) => interpolate(f - at, [0, d], [0, 1], clamp);
const foco = (f: number, at: number, seg = 40) => interpolate(f - at, [0, 10, seg, seg + 30], [0, 1, 1, 0], clamp);
const tom = (a: number, para: string = VIDRO.acento) => interpolateColors(a, [0, 1], [VIDRO.tinta, para]);

const Video: React.FC<{ x: number; y: number; c: string; o: number; rot?: number; s?: number; xis?: number; brilho?: number }> = ({
  x, y, c, o, rot = 0, s = 1, xis = 0, brilho,
}) => (
  <div style={{ position: "absolute", left: x - 92, top: y - 56, width: 184, height: 112, transform: `rotate(${rot}deg) scale(${s})` }}>
    <Vidro raio={22} densidade={0.82} brilho={brilho} style={{ opacity: o, height: 112 }}>
      <svg viewBox="-92 -56 184 112" width={184} height={112} style={{ display: "block" }}>
        <path d="M -15 -22 L 25 0 L -15 22 Z" fill={c} />
        {xis > 0 ? <path d="M -58 -34 L 58 34 M 58 -34 L -58 34" stroke={VIDRO.perigo} strokeWidth={6} strokeLinecap="round" opacity={xis} /> : null}
      </svg>
    </Vidro>
    <div style={{ position: "absolute", inset: 0, borderRadius: 22, opacity: o, boxShadow: `inset 0 0 0 2.5px ${c}, 0 0 30px ${c}44` }} />
  </div>
);

const Estacao: React.FC<{
  f: number; entra: number; x: number; w: number; aceso: number; cor?: string; children: React.ReactNode;
}> = ({ f, entra, x, w, aceso, cor = VIDRO.acento, children }) => {
  const mov = deslize(f, { entra, dur: 18, de: "baixo", dist: 110 });
  return (
    <div style={{ position: "absolute", left: x, top: EY, width: w, height: EH, transform: mov.transform }}>
      <Vidro brilho={interpolate(f - entra, [4, 30], [0, 1], { ...clamp, easing: DESLIZE })}
             style={{ opacity: Number(mov.opacity) * (0.6 + 0.4 * aceso), height: EH }}>
        <div style={{ height: EH }}>{children}</div>
      </Vidro>
      <div style={{ position: "absolute", inset: 0, borderRadius: 30, opacity: Number(mov.opacity) * aceso,
        boxShadow: `inset 0 0 0 2px ${cor}, 0 0 46px ${cor}50` }} />
    </div>
  );
};

const titulo: React.CSSProperties = { fontFamily: SANS, fontWeight: 700, fontSize: 42, letterSpacing: -0.5, color: VIDRO.tinta };

const Conteudo: React.FC<MetaMilInscritosProps> = (p) => {
  const f = useCurrentFrame();

  const k = interpolate(f, [p.fFazer - 16, p.fFazer + 8], [1, 0], { ...clamp, easing: PASSEIO });
  const metaIn = deslize(f, { entra: -12, de: "baixo", dist: 80 });
  const bateu = vis(f, p.fMetas, 10);
  const metaAc = Math.max(1 - vis(f, p.fFazer + 8, 20), vis(f, p.fRepetir, 14));

  const prog = Math.min(1,
    interpolate(f, [0, p.fMilViews], [0.03, 0.1], clamp) +
    interpolate(f, [p.fMilViews, p.fMilViews + 16], [0, 0.1], { ...clamp, easing: PASSEIO }) +
    interpolate(f, [p.fRepetir, p.fMetas], [0, 0.8], { ...clamp, easing: Easing.in(Easing.quad) }));
  const fimX = BAR1 + (BAR2 - BAR1) * prog;
  const [alvoPrim, numInscritos] = [p.rotuloAlvo.split(" ")[0], p.rotuloAlvo.split(" ").slice(1).join(" ")];

  const ruim = (f >= p.fRuim && f < p.fOutro + 6) || (f >= p.fEstaRuim && f < p.fEsteAqui);
  const bom = f >= p.fBom;
  const corM = ruim ? VIDRO.perigo : bom ? VIDRO.acento : VIDRO.apagado;
  const alt = (i: number) =>
    ruim ? 16 + 6 * i + 4 * Math.sin(f / 5 + i) : bom ? 34 + 22 * i + 6 * Math.sin(f / 6 + i) : 30 + 40 * Math.abs(Math.sin(f / 12 + i * 1.4));
  const milViews = Math.round(interpolate(f, [p.fMilViews, p.fMilViews + 16], [70, 1000], { ...clamp, easing: DESLIZE }));

  const leituras: { de: number; ate: number; t: string; cor: string; num?: boolean }[] = [
    { de: p.fRuim, ate: p.fOutro + 6, t: "ruim", cor: VIDRO.perigo },
    { de: p.fDados, ate: p.fEstaRuim - 6, t: "dados", cor: VIDRO.tinta },
    { de: p.fEstaRuim, ate: p.f50 - 4, t: "ruim", cor: VIDRO.perigo },
    { de: p.f50, ate: p.fEsteAqui, t: "50", cor: VIDRO.perigo, num: true },
    { de: p.fBom, ate: p.f70 - 4, t: "bom", cor: VIDRO.acento },
    { de: p.f70, ate: 99999, t: f >= p.fMilViews ? milViews.toLocaleString("pt-BR") : "70", cor: VIDRO.acento, num: true },
  ];
  const brilhoMil = interpolate(f - p.fMilViews, [0, 12], [0, 1], clamp);

  const io = { ...clamp, easing: PASSEIO };
  const ax = interpolate(f, [p.fCriar, p.fPostar, p.fPostar + 1, p.fMetricas], [X1, X2, X2, X3], io);
  const aCai = interpolate(f - (p.fOutro - 12), [0, 20], [0, 1], { ...clamp, easing: SAIDA });
  const bx = interpolate(f, [p.fEmpresa, p.fCabeca, p.fCabeca + 1, p.fDados + 15], [X1, X2, X2, X3], io);
  const bCai = interpolate(f - (p.fEsteAqui - 6), [0, 20], [0, 1], { ...clamp, easing: SAIDA });
  const cTopo = interpolate(f, [p.fEsteAqui, p.fBom], [0, L], io);
  const cVolta = interpolate(f, [p.fRepetir, p.fRepetir + 44], [0, PER - L], io);
  const [cx, cy] = noCircuito(cTopo + cVolta);
  const nasce = (at: number) => interpolate(f - at, [0, 14], [0, 1], { ...clamp, easing: DESLIZE });

  const fase = f * 4 + Math.max(0, f - p.fRepetir) * 9;
  const ciclo = vis(f, p.fFazer, 14);
  const criarAc = Math.max(foco(f, p.fCriar, 24), foco(f, p.fOutro, 30), foco(f, p.fEsteAqui - 4, 16), vis(f, p.fRepetir + 30, 12));
  const postarAc = Math.max(foco(f, p.fPostar, 26), foco(f, p.fCabeca - 14, 20), foco(f, p.fEsteAqui + 8, 12));
  const metrAc = Math.max(
    interpolate(f, [p.fMetricas, p.fMetricas + 10, p.fOutro, p.fOutro + 30], [0, 1, 1, 0], clamp),
    vis(f, p.fDados, 10) * (1 - 0.45 * vis(f, p.fRepetir + 24, 20)), bateu);

  return (
    <AbsoluteFill>
      <Fundo frame={f} />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }} fill="none" opacity={ciclo}>
        {[X1, X2, X3].map((x) => <path key={x} d={`M ${x} ${EY + EH} V ${TOP}`} stroke={VIDRO.apagado} strokeWidth={2.5} opacity={0.6} />)}
        <rect x={X1 - R} y={TOP} width={L + 2 * R} height={BOT - TOP} rx={R} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.5} />
        <rect x={X1 - R} y={TOP} width={L + 2 * R} height={BOT - TOP} rx={R} stroke={VIDRO.acento} strokeWidth={3}
              strokeDasharray="14 30" strokeDashoffset={-fase} opacity={0.75} />
        {[0, 1, 2].map((i) => {
          const [x, y] = noCircuito(fase + (i * PER) / 3 + PER / 2);
          return <circle key={i} cx={x} cy={y} r={9} fill={VIDRO.acento} style={{ filter: `drop-shadow(0 0 10px ${VIDRO.acento})` }} />;
        })}
        {Array.from({ length: 8 }, (_, i) => {
          const t = interpolate(f - p.fMais - i * 11, [0, 26], [0, 1], { ...clamp, easing: PASSEIO });
          if (t <= 0 || t >= 1) return null;
          return <circle key={i} cx={X3 + (MX + fimX - X3) * t} cy={EY + (MY + 150 - EY) * t - Math.sin(t * Math.PI) * 40} r={8} fill={VIDRO.acento} />;
        })}
      </svg>

      <Estacao f={f} entra={p.fFazer} x={210} w={340} aceso={criarAc}>
        <div style={{ height: EH, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
          <svg viewBox="-70 -50 140 100" width={168} height={120} fill="none" stroke={tom(criarAc)} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round">
            <rect x={-56} y={-36} width={82} height={72} rx={12} />
            <path d="M 26 -10 L 58 -30 V 30 L 26 10" />
            <circle cx={-15} cy={0} r={7 + 3 * Math.sin(f / 5)} fill={VIDRO.acento} stroke="none" opacity={vis(f, p.fCriar)} />
          </svg>
          <div style={{ ...titulo, opacity: vis(f, p.fCriar, 8) }}>criar</div>
        </div>
      </Estacao>
      <Estacao f={f} entra={p.fFazer + 4} x={610} w={340} aceso={postarAc}>
        <div style={{ height: EH, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
          <svg viewBox="-70 -50 140 100" width={168} height={120} fill="none" stroke={tom(postarAc)} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round">
            <path d="M -44 18 V 40 H 44 V 18" />
            <g transform={`translate(0 ${-5 * Math.abs(Math.sin(f / 9))})`}><path d="M 0 22 V -34 M -22 -14 L 0 -38 L 22 -14" /></g>
          </svg>
          <div style={{ ...titulo, opacity: vis(f, p.fPostar, 8) }}>postar</div>
        </div>
      </Estacao>
      <Estacao f={f} entra={p.fFazer + 8} x={1010} w={700} aceso={metrAc} cor={ruim ? VIDRO.perigo : VIDRO.acento}>
        <div style={{ height: EH, display: "flex", alignItems: "center", padding: "0 44px", gap: 40 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 16, width: 230 }}>
            <svg viewBox="0 0 200 120" width={200} height={120}>
              <path d="M 4 112 H 196" stroke={VIDRO.apagado} strokeWidth={3} strokeLinecap="round" />
              {[0, 1, 2, 3].map((i) => <rect key={i} x={16 + i * 46} y={104 - alt(i)} width={28} height={alt(i)} rx={6} fill={corM} />)}
            </svg>
            <div style={{ ...titulo, opacity: vis(f, p.fMetricas, 8) }}>métricas</div>
          </div>
          <div style={{ position: "relative", flex: 1, height: EH }}>
            {leituras.map((l, i) => {
              const m = deslize(f, { entra: l.de, sai: l.ate, dur: 14, durSai: 8, de: "baixo", dist: 44 });
              const luz = l.num && l.cor === VIDRO.acento ? 20 + 50 * brilhoMil : 22;
              return (
                <div key={i} style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "flex-start",
                  justifyContent: "center", gap: 6, ...m }}>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: l.num ? 128 : 92, lineHeight: 1, letterSpacing: -3, color: l.cor,
                    fontVariantNumeric: "tabular-nums", textShadow: l.cor === VIDRO.tinta ? "none" : `0 0 ${luz}px ${l.cor}77` }}>{l.t}</div>
                  {l.num ? <Rotulo corpo={30} cor={l.cor}>visualizações</Rotulo> : null}
                </div>
              );
            })}
          </div>
        </div>
      </Estacao>

      {f >= p.fCriar && f < p.fOutro + 10 ? (
        <Video x={ax + aCai * 150} y={TOP - (1 - nasce(p.fCriar)) * 70 + aCai * 300} rot={aCai * 22} o={nasce(p.fCriar) * (1 - aCai)}
               c={tom(vis(f, p.fRuim, 8), VIDRO.perigo)} xis={vis(f, p.fNaoFunciona, 6)} />
      ) : null}
      {f >= p.fOutro && f < p.fEsteAqui + 16 ? (
        <Video x={bx + bCai * 150} y={TOP - (1 - nasce(p.fOutro)) * 70 + bCai * 300} rot={bCai * 22} o={nasce(p.fOutro) * (1 - bCai)}
               c={tom(vis(f, p.fEstaRuim, 8), VIDRO.perigo)} xis={vis(f, p.f50 + 6, 6)} />
      ) : null}
      {Array.from({ length: 9 }, (_, i) => {
        const t0 = p.fMais + i * 12;
        const t = interpolate(f - t0, [0, 40], [0, 1], clamp);
        if (f < t0 || t >= 1) return null;
        return (
          <div key={i} style={{ position: "absolute", left: X1 + L * t - 70, top: TOP - 43, width: 140, height: 86, borderRadius: 18,
            background: comAlfa(VIDRO.bg2, 0.86), boxShadow: `inset 0 0 0 2.5px ${VIDRO.acento}`,
            opacity: Math.min(1, t * 8) * (t > 0.9 ? (1 - t) * 10 : 1), display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg viewBox="-20 -20 40 40" width={40} height={40}><path d="M -11 -16 L 18 0 L -11 16 Z" fill={VIDRO.acento} /></svg>
          </div>
        );
      })}
      {f >= p.fEsteAqui ? (
        <Video x={cx} y={cy - (1 - nasce(p.fEsteAqui)) * 70} o={nasce(p.fEsteAqui)} c={tom(vis(f, p.fBom, 10))}
               s={1 + 0.1 * brilhoMil * (1 - vis(f, p.fRepetir, 10))}
               brilho={interpolate(f - p.fMilViews, [0, 24], [0, 1], { ...clamp, easing: DESLIZE })} />
      ) : null}

      <div style={{ position: "absolute", left: MX, top: MY, width: MW, height: MH,
        transform: `translateY(${k * (540 - MY - MH / 2)}px) scale(${1 + 0.2 * k}) ${metaIn.transform}` }}>
        <Vidro raio={34} brilho={Math.max(interpolate(f, [2, 34], [0, 1], { ...clamp, easing: DESLIZE }) % 1,
                 interpolate(f - p.fMetas, [0, 20], [0, 1], { ...clamp, easing: DESLIZE }) % 1)}
               style={{ opacity: Number(metaIn.opacity) * (0.7 + 0.3 * metaAc), height: MH }}>
          <div style={{ height: MH, position: "relative" }}>
            <div style={{ position: "absolute", left: 52, top: 44 }}><Rotulo corpo={30}>{p.rotuloMeta}</Rotulo></div>
            <div style={{ position: "absolute", left: 50, top: 96, display: "flex", alignItems: "baseline", gap: 20,
              ...deslize(f, { entra: p.fMil, dur: 16, de: "baixo", dist: 40 }) }}>
              <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 124, lineHeight: 1, letterSpacing: -4, color: VIDRO.acento,
                fontVariantNumeric: "tabular-nums", textShadow: `0 0 ${24 + 50 * bateu}px ${VIDRO.acento}88` }}>{alvoPrim}</span>
              <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, color: VIDRO.tinta, letterSpacing: -0.5 }}>{numInscritos}</span>
            </div>
            <svg viewBox={`0 0 ${MW} ${MH}`} width={MW} height={MH} style={{ position: "absolute", inset: 0 }} fill="none">
              <g transform={`translate(700 ${MH / 2})`} opacity={vis(f, p.fYoutube, 10)}>
                <rect x={-38} y={-27} width={76} height={54} rx={15} stroke={VIDRO.tinta} strokeWidth={3} />
                <path d="M -8 -13 L 15 0 L -8 13 Z" fill={VIDRO.tinta} />
              </g>
              <rect x={BAR1} y={MH / 2 - 8} width={BAR2 - BAR1} height={16} rx={8} fill="rgba(255,255,255,0.10)" />
              {Array.from({ length: 9 }, (_, i) => (
                <path key={i} d={`M ${BAR1 + ((BAR2 - BAR1) * (i + 1)) / 10} ${MH / 2 + 22} v 12`} stroke={VIDRO.apagado} strokeWidth={2.5} opacity={0.6} />
              ))}
              <rect x={BAR1} y={MH / 2 - 8} width={fimX - BAR1} height={16} rx={8} fill={VIDRO.acento}
                    style={{ filter: `drop-shadow(0 0 ${10 + 14 * bateu}px ${VIDRO.acento})` }} />
              <circle cx={fimX} cy={MH / 2} r={15 + 2 * Math.sin(f / 5)} fill={VIDRO.tinta} />
              <g transform={`translate(${ALVO} ${MH / 2})`}>
                {[62, 40].map((r) => <circle key={r} r={r} stroke={tom(bateu)} strokeWidth={3} opacity={0.9} />)}
                <circle r={18 + 44 * bateu} fill={VIDRO.acento} opacity={0.18 * bateu} />
                <circle r={18} fill={tom(bateu)} style={{ filter: `drop-shadow(0 0 ${30 * bateu}px ${VIDRO.acento})` }} />
              </g>
            </svg>
          </div>
        </Vidro>
        <div style={{ position: "absolute", inset: 0, borderRadius: 34, opacity: bateu,
          boxShadow: `inset 0 0 0 2px ${VIDRO.acento}, 0 0 70px ${VIDRO.acento}66` }} />
      </div>
    </AbsoluteFill>
  );
};

export const MotionMetaMilInscritos: React.FC<MetaMilInscritosProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

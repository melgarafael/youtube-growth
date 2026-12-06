import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const tiposDeOperacaoSchema = z.object({ durF: z.number() });
export type TiposDeOperacaoProps = z.infer<typeof tiposDeOperacaoSchema>;
export const tiposDeOperacaoDefaults: TiposDeOperacaoProps = { durF: 267 };

const F_OPERACAO = 31, F_TODOS = 254;
const KW = 440, KH = 300;
const NW = 380, NH = 290, NX = 960, NY = 520;
type Pt = [number, number];
const VITRINES: { x: number; y: number; rotulo: string; entra: number; fRotulo: number; ate: number }[] = [
  { x: 130, y: 110, rotulo: "e-commerce", entra: 42, fRotulo: 46, ate: 84 },
  { x: 1350, y: 650, rotulo: "negócio físico", entra: 87, fRotulo: 114, ate: 173 },
  { x: 130, y: 650, rotulo: "contabilidade", entra: 177, fRotulo: 177, ate: 230 },
  { x: 1350, y: 110, rotulo: "jurídica", entra: 234, fRotulo: 234, ate: 999 },
];

const rampa = (f: number, a: number, d = 8) => interpolate(f - a, [0, d], [0, 1], clamp);
const janela = (f: number, a: number, b: number) => Math.min(rampa(f, a - 4), 1 - rampa(f, b));
const assenta = (ativo: number) => 0.55 + 0.45 * ativo;
const bz = (t: number, [a, b, c, d]: [Pt, Pt, Pt, Pt]): Pt => {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]];
};
const rotulo: React.CSSProperties = { fontFamily: SANS, fontWeight: 800, fontSize: 44, letterSpacing: -1, textAlign: "center",
  whiteSpace: "nowrap", textShadow: "0 4px 18px #000C" };
const anel = (op: number): React.CSSProperties => ({ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none",
  opacity: op, boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 46px ${VIDRO.acento}55` });

const Objeto: React.FC<{ i: number; f: number; c: string }> = ({ i, f, c }) => {
  const t = (f % 40) / 40;
  if (i === 0) {
    return (
      <>
        <path d="M 46 34 H 70 L 90 104 H 172 L 190 56 H 78" />
        <circle cx={102} cy={126} r={10} /><circle cx={160} cy={126} r={10} />
        <rect x={112} y={-6 + 56 * Math.min(1, t * 1.6)} width={40} height={34} rx={6} fill={c} fillOpacity={0.35} opacity={Math.min(1, (1 - t) * 4)} />
      </>
    );
  }
  if (i === 1) {
    return (
      <>
        <circle cx={78} cy={58} r={17} />
        <path d="M 46 104 a 32 26 0 0 1 64 0" />
        <path d="M 24 104 H 216 M 40 104 V 140 M 200 104 V 140" />
        <path d="M 128 18 a 10 10 0 0 1 10 -10 H 206 a 10 10 0 0 1 10 10 V 52 a 10 10 0 0 1 -10 10 H 152 L 134 78 V 62 a 10 10 0 0 1 -6 -10 Z" fill={c} fillOpacity={0.14} />
        {[0, 1, 2].map((k) => <circle key={k} cx={152 + k * 20} cy={35} r={5} fill={c} stroke="none" opacity={0.3 + 0.7 * (Math.floor(f / 6) % 3 === k ? 1 : 0)} />)}
      </>
    );
  }
  if (i === 2) {
    const n = Math.floor(f / 7) % 9;
    return (
      <>
        {Array.from({ length: 9 }, (_, k) => (
          <rect key={k} x={52 + (k % 3) * 46} y={14 + Math.floor(k / 3) * 42} width={44} height={40} fill={c} stroke="none" opacity={k <= n ? 0.32 : 0} />
        ))}
        <rect x={52} y={12} width={138} height={126} rx={10} />
        <path d="M 52 54 H 190 M 52 96 H 190 M 98 12 V 138 M 144 12 V 138" />
      </>
    );
  }
  const g = Math.sin(f / 13) * 5;
  return (
    <>
      <path d="M 120 20 V 132 M 84 134 H 156" />
      <g transform={`rotate(${g} 120 34)`}>
        <path d="M 52 34 H 188" />
        <path d="M 52 34 L 30 86 a 22 12 0 0 0 44 0 Z M 188 34 L 166 86 a 22 12 0 0 0 44 0 Z" fill={c} fillOpacity={0.14} />
      </g>
      <circle cx={120} cy={18} r={7} fill={c} />
    </>
  );
};

const Conteudo: React.FC<TiposDeOperacaoProps> = () => {
  const f = useCurrentFrame();
  const fim = rampa(f, F_TODOS - 4, 10);

  const esc = interpolate(f, [34, 58], [1.7, 1], { ...clamp, easing: PASSEIO });
  const ativoNucleo = Math.max(janela(f, -10, 40), fim);
  const cN = interpolateColors(ativoNucleo, [0, 1], [VIDRO.apagado, VIDRO.acento]);
  const rot = deslize(f, { entra: F_OPERACAO - 4, de: "baixo", dist: 40 });

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="tiposdeoperacao" />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
        {VITRINES.map((v, i) => {
          const esq = v.x < 960, cima = v.y < 400;
          const a: Pt = [NX + (esq ? -1 : 1) * NW / 2, NY + (cima ? -70 : 70)];
          const d: Pt = [esq ? v.x + KW : v.x, v.y + KH / 2];
          const meio = (a[0] + d[0]) / 2;
          const fio: [Pt, Pt, Pt, Pt] = [a, [meio, a[1]], [meio, d[1]], d];
          const des = interpolate(f, [v.entra + 6, v.entra + 22], [0, 1], { ...clamp, easing: PASSEIO });
          const ativo = Math.max(janela(f, v.entra, v.ate), fim);
          return (
            <g key={i} opacity={des > 0 ? 1 : 0}>
              <path d={`M ${a} C ${fio[1]}, ${fio[2]}, ${d}`} stroke={interpolateColors(ativo, [0, 1], [VIDRO.apagado, VIDRO.acento])} strokeWidth={3}
                    opacity={assenta(ativo)} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - des} />
              {[0, 1].map((k) => {
                const t = (f * 0.02 + k / 2 + i * 0.13) % 1;
                if (t > des) return null;
                const [x, y] = bz(t, fio);
                return <circle key={k} cx={x} cy={y} r={8} fill={VIDRO.tinta} opacity={Math.sin(t * Math.PI) * assenta(ativo)} />;
              })}
            </g>
          );
        })}
      </svg>

      {VITRINES.map((v, i) => {
        const e = deslize(f, { entra: v.entra, de: v.x < 960 ? "esq" : "dir", dist: 150 });
        const ativo = Math.max(janela(f, v.entra, v.ate), fim);
        const c = interpolateColors(ativo, [0, 1], [VIDRO.tinta, VIDRO.acento]);
        const r = deslize(f, { entra: v.fRotulo, de: "baixo", dist: 30, dur: 15 });
        return (
          <div key={i} style={{ position: "absolute", left: v.x, top: v.y, width: KW, height: KH, transform: e.transform }}>
            <Vidro densidade={0.8} brilho={interpolate(f, [v.entra, v.entra + 26], [0.1, 1], { ...clamp, easing: DESLIZE })}
                   style={{ height: KH, opacity: Number(e.opacity) }}>
              <svg viewBox="0 0 240 150" width={320} height={200} fill="none" stroke={c} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round"
                   style={{ display: "block", margin: "18px auto 0", opacity: assenta(ativo) }}>
                <Objeto i={i} f={f} c={c} />
              </svg>
              <div style={{ ...rotulo, marginTop: 6, color: c, opacity: Number(r.opacity) * assenta(ativo), transform: r.transform }}>{v.rotulo}</div>
            </Vidro>
            <div style={anel(Number(e.opacity) * ativo)} />
          </div>
        );
      })}

      <div style={{ position: "absolute", left: NX - NW / 2, top: NY - NH / 2, width: NW, height: NH, transform: `scale(${esc})` }}>
        <Vidro densidade={0.82} brilho={interpolate(f, [0, 26], [0.3, 1], { ...clamp, easing: DESLIZE })} style={{ height: NH }}>
          <svg viewBox="0 0 380 290" width={NW} height={NH} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
            <path d="M 190 112 V 150 M 80 186 V 150 H 300 V 186 M 190 150 V 186" stroke={cN} strokeWidth={4} opacity={0.6} />
            {[80, 190, 300].map((x, i) => {
              const t = (f * 0.024 + i / 3) % 1;
              const px = t < 0.35 ? 190 : t < 0.75 ? 190 + (x - 190) * ((t - 0.35) / 0.4) : x;
              const py = t < 0.35 ? 112 + 38 * (t / 0.35) : t < 0.75 ? 150 : 150 + 36 * ((t - 0.75) / 0.25);
              return <circle key={i} cx={px} cy={py} r={7} fill={VIDRO.tinta} opacity={Math.sin(t * Math.PI)} />;
            })}
            {([[190, 72], [80, 226], [190, 226], [300, 226]] as Pt[]).map(([x, y], i) => (
              <g key={i}>
                <rect x={x - 46} y={y - 36} width={92} height={72} rx={16} fill="rgba(9,15,20,0.92)" stroke={cN} strokeWidth={5} />
                <circle cx={x - 20} cy={y} r={9} fill={cN} />
                <path d={`M ${x - 2} ${y - 9} H ${x + 28} M ${x - 2} ${y + 9} H ${x + 16}`} stroke={cN} strokeWidth={5} opacity={0.7} />
              </g>
            ))}
          </svg>
        </Vidro>
        <div style={anel(0.3 + 0.7 * ativoNucleo)} />
      </div>
      <div style={{ ...rotulo, position: "absolute", left: NX - 300, width: 600, top: NY + (NH / 2) * esc + 22, color: VIDRO.acento,
        opacity: Number(rot.opacity) * assenta(ativoNucleo), transform: rot.transform }}>
        operação
      </div>
    </AbsoluteFill>
  );
};

export const MotionTiposDeOperacao: React.FC<TiposDeOperacaoProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const modeloCaroTarefaSimplesSchema = z.object({ durF: z.number() });
export type ModeloCaroTarefaSimplesProps = z.infer<typeof modeloCaroTarefaSimplesSchema>;
export const modeloCaroTarefaSimplesDefaults: ModeloCaroTarefaSimplesProps = { durF: 502 };

type Pt = [number, number];
type Bz = [Pt, Pt, Pt, Pt];
const bz = (t: number, [a, b, c, d]: Bz): Pt => {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]];
};
const dPath = ([a, b, c, d]: Bz) => `M ${a[0]} ${a[1]} C ${b[0]} ${b[1]}, ${c[0]} ${c[1]}, ${d[0]} ${d[1]}`;
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
const ent = (f: number, at: number, dur = 16) => interpolate(f - at, [0, dur], [0, 1], { ...clamp, easing: DESLIZE });
const passo = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: PASSEIO });
const foco = (f: number, ...j: Pt[]) => Math.max(...j.map(([a, b]) => Math.min(lin(f, a - 4, a + 6), 1 - lin(f, b, b + 14))));
const cor = (a: number, base: string = VIDRO.apagado, alvo: string = VIDRO.acento) => interpolateColors(a, [0, 1], [base, alvo]);
const ESCURO = "rgba(7,13,18,0.94)";

const TAREFA = { x: 110, y: 430, w: 300, h: 220 };
const PIV: Pt = [640, 540];
const GRANDE = { x: 900, y: 110, w: 520, h: 330 };
const PEQ = { x: 900, y: 760, w: 240, h: 150 };
const MED_G = { x: 1490, y: 110, w: 70, h: 330 };
const MED_P = { x: 1490, y: 760, w: 70, h: 150 };
const RA: Bz = [[410, 540], [490, 540], [560, 540], PIV];
const RB: Bz = [PIV, [755, 460], [760, 275], [900, 275]];
const RS: Bz = [PIV, [755, 620], [760, 835], [900, 835]];
const F_VIRA = 478;

const borda = (a: number, alvo: string = VIDRO.acento): React.CSSProperties => ({
  position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: a,
  boxShadow: `inset 0 0 0 2.5px ${alvo}, 0 0 44px ${alvo}55`,
});

const Medidor: React.FC<{ m: typeof MED_G; nivel: number; c: string; a: number; f: number }> = ({ m, nivel, c, a, f }) => {
  const h = (m.h - 12) * nivel;
  return (
    <g>
      <rect x={m.x - 6} y={m.y - 6} width={m.w + 12} height={m.h + 12} rx={26} stroke={c} strokeWidth={12} opacity={0.16 * a} />
      <rect x={m.x} y={m.y} width={m.w} height={m.h} rx={20} fill={ESCURO} stroke={cor(a, VIDRO.apagado, c)} strokeWidth={3} />
      {h > 0 ? <rect x={m.x + 6} y={m.y + m.h - 6 - h + Math.sin(f / 6) * 1.5 * a} width={m.w - 12} height={h} rx={14} fill={c} opacity={0.55 + 0.4 * a} /> : null}
      {Array.from({ length: Math.round(m.h / 55) - 1 }, (_, i) => (
        <path key={i} d={`M ${m.x + m.w + 10} ${m.y + (i + 1) * 55} h 16`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.6} />
      ))}
      <g transform={`translate(${m.x + m.w / 2} ${m.y - 44})`}>
        <circle r={24} fill={ESCURO} stroke={cor(a, VIDRO.apagado, c)} strokeWidth={3.5} />
        <text y={11} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={30} fill={cor(a, VIDRO.apagado, c)} stroke="none">$</text>
      </g>
    </g>
  );
};

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();
  const virou = passo(f, F_VIRA - 2, F_VIRA + 12);

  const aTarefa = foco(f, [-10, 62], [461, 476]);
  const aSwap = Math.max(foco(f, [100, 150], [283, 308]), virou);
  const aGrande = foco(f, [159, 256]);
  const aOpus = foco(f, [169, 205]);
  const aFable = foco(f, [207, 256]);
  const aBarato = Math.max(foco(f, [306, 366]), virou);
  const aCaro = foco(f, [369, F_VIRA]);

  const bump = (a: number, b: number) => Math.sin(Math.PI * lin(f, a, b));

  const ang = -35 + 26 * (bump(127, 152) + bump(283, 308)) + 70 * virou;
  const pRA = passo(f, 12, 28), pRB = passo(f, 150, 166), pRS = passo(f, F_VIRA + 2, F_VIRA + 16);
  const chave = ent(f, 96, 18);
  const nivel = interpolate(f, [185, 256, 369, F_VIRA], [0, 0.3, 0.5, 0.97], clamp);
  const grande = deslize(f, { entra: 155, de: "dir", dist: 130 });
  const peq = deslize(f, { entra: 302, de: "dir", dist: 130 });
  const tarefa = deslize(f, { entra: -14, de: "esq", dist: 130 });
  const medG = ent(f, 163), medP = ent(f, 318);
  const marcha = -f * 0.4;
  const onda = (col: number, vel: number, larg: number) => Math.exp(-((col - ((f * vel) % (larg + 5) - 2)) ** 2) / 3);
  const rot = (corpo: number): React.CSSProperties => ({ position: "absolute", fontFamily: SANS, fontWeight: 800, fontSize: corpo,
    letterSpacing: -1, lineHeight: 1.24, whiteSpace: "nowrap", textShadow: "0 4px 18px #000C" });
  const sobe = (entra: number, sai?: number) => deslize(f, { entra, sai, de: "baixo", dist: 36 });

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="modelocaro" />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round"
           style={{ position: "absolute", inset: 0 }}>
        <g stroke={VIDRO.tinta} strokeWidth={2.5} strokeDasharray="8 12" strokeDashoffset={marcha}>
          <rect x={GRANDE.x} y={GRANDE.y} width={GRANDE.w} height={GRANDE.h} rx={30} opacity={0.2 * (1 - lin(f, 155, 167))} />
          <rect x={PEQ.x} y={PEQ.y} width={PEQ.w} height={PEQ.h} rx={30} opacity={0.2 * (1 - lin(f, 302, 314))} />
          <rect x={MED_G.x} y={MED_G.y} width={MED_G.w} height={MED_G.h} rx={20} opacity={0.2 * (1 - medG)} />
          <rect x={MED_P.x} y={MED_P.y} width={MED_P.w} height={MED_P.h} rx={20} opacity={0.2 * (1 - medP)} />
          <path d={dPath(RA)} opacity={0.2 * (1 - pRA)} />
          <path d={dPath(RB)} opacity={0.2 * (1 - pRB)} />
          <path d={dPath(RS)} opacity={(0.2 + 0.25 * lin(f, 302, 318)) * (1 - pRS)} />
          <path d={`M ${GRANDE.x + GRANDE.w} 275 H ${MED_G.x}`} opacity={0.3} />
          <path d={`M ${PEQ.x + PEQ.w} 835 H ${MED_P.x}`} opacity={0.3} />
        </g>

        {pRA > 0 ? <path d={dPath(RA)} stroke={VIDRO.apagado} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - pRA} /> : null}
        {pRB > 0 ? <path d={dPath(RB)} stroke={cor(aCaro, VIDRO.apagado, VIDRO.perigo)} strokeWidth={3} opacity={1 - 0.45 * virou}
                         pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - pRB} /> : null}
        {pRS > 0 ? <path d={dPath(RS)} stroke={VIDRO.acento} strokeWidth={3.5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - pRS} /> : null}

        {Array.from({ length: 19 }, (_, n) => {
          const s = 17 + 26 * n, chega = s + 22;
          if (f < s) return null;
          const baixo = chega >= F_VIRA;
          const tB = (f - chega) / 26;
          if (tB >= 1) return null;
          const [x, y] = f < chega ? bz((f - s) / 22, RA) : bz(tB, baixo ? RS : RB);
          const c = baixo && f >= chega ? VIDRO.acento : VIDRO.tinta;
          return (
            <g key={n} transform={`translate(${x} ${y})`} opacity={Math.min(1, (f - s) / 4, (1 - tB) * 6)}>
              <rect x={-16} y={-16} width={32} height={32} rx={7} fill={ESCURO} stroke={c} strokeWidth={3.5} />
              <path d="M -16 -4 H 16 M -4 -16 V 16" stroke={c} strokeWidth={2.5} />
            </g>
          );
        })}

        <g transform={`translate(${PIV[0]} ${PIV[1]})`} opacity={Math.min(1, chave * 3)}>
          <path d={`M 0 0 L ${118 * chave} 0`} transform={`rotate(${ang})`} stroke={cor(aSwap, VIDRO.tinta)} strokeWidth={9} />
          <circle r={19} fill={ESCURO} stroke={cor(aSwap, VIDRO.tinta)} strokeWidth={5} />
          <circle r={6} fill={cor(aSwap, VIDRO.tinta)} />
        </g>

        <g opacity={medG}><Medidor m={MED_G} nivel={nivel} c={VIDRO.perigo} a={Math.max(aCaro, lin(f, 185, 200) * 0.5) * (1 - 0.5 * virou)} f={f} /></g>
        <g opacity={medP}><Medidor m={MED_P} nivel={0.12} c={VIDRO.acento} a={aBarato} f={f} /></g>
      </svg>

      <div style={{ position: "absolute", left: TAREFA.x, top: TAREFA.y, width: TAREFA.w, height: TAREFA.h, transform: tarefa.transform }}>
        <Vidro densidade={0.8} brilho={interpolate(f, [0, 26], [0.2, 1], { ...clamp, easing: DESLIZE })} style={{ opacity: Number(tarefa.opacity), height: TAREFA.h }}>
          <svg viewBox="0 0 300 220" width={300} height={220} fill="none" strokeLinecap="round" stroke={cor(aTarefa)} strokeWidth={5} style={{ display: "block" }}>
            <rect x={50 + (Math.floor(f / 20) % 3) * 67} y={74 + (Math.floor(f / 60) % 3) * 36} width={66} height={36} fill={VIDRO.acento} stroke="none" opacity={0.3} />
            <rect x={50} y={38} width={200} height={144} rx={14} />
            <path d="M 50 74 H 250 M 50 110 H 250 M 50 146 H 250 M 117 38 V 182 M 183 38 V 182" strokeWidth={3.5} />
          </svg>
        </Vidro>
        <div style={borda(Number(tarefa.opacity) * aTarefa)} />
      </div>
      <div style={{ ...rot(40), left: TAREFA.x - 100, width: TAREFA.w + 200, top: 678, textAlign: "center", color: cor(foco(f, [36, 62]), VIDRO.tinta), ...sobe(36, 452) }}>casos simples</div>
      <div style={{ ...rot(40), left: TAREFA.x - 100, width: TAREFA.w + 200, top: 678, textAlign: "center", color: cor(aTarefa, VIDRO.tinta), ...sobe(461) }}>tarefa simples</div>
      <div style={{ ...rot(40), left: PIV[0] - 190, width: 200, top: 618, textAlign: "center", color: cor(aSwap, VIDRO.tinta),
        ...sobe(132), opacity: Number(sobe(132).opacity) * (0.62 + 0.38 * aSwap) }}>swap</div>

      <div style={{ position: "absolute", left: GRANDE.x, top: GRANDE.y, width: GRANDE.w, height: GRANDE.h, transform: grande.transform }}>
        <Vidro densidade={0.8} brilho={interpolate(f - 155, [0, 26], [0.2, 1], { ...clamp, easing: DESLIZE })} style={{ opacity: Number(grande.opacity), height: GRANDE.h }}>
          <svg viewBox="0 0 520 220" width={520} height={220} style={{ display: "block" }}>
            {Array.from({ length: 60 }, (_, i) => {
              const col = i % 12, lin_ = Math.floor(i / 12);
              return <circle key={i} cx={51 + col * 38} cy={42 + lin_ * 37} r={8} fill={cor(aGrande, VIDRO.tinta)} opacity={0.22 + 0.78 * onda(col + lin_ * 0.4, 0.22, 12)} />;
            })}
          </svg>
          <div style={{ display: "flex", justifyContent: "space-around", padding: "0 20px", fontFamily: SANS, fontWeight: 800, fontSize: 46, letterSpacing: -1, lineHeight: 1.3, whiteSpace: "nowrap" }}>
            <span style={{ color: cor(aOpus, VIDRO.tinta), opacity: Number(sobe(169).opacity) * (0.62 + 0.38 * aOpus) }}>Opus 5.5</span>
            <span style={{ color: cor(aFable, VIDRO.tinta), opacity: Number(sobe(207).opacity) * (0.62 + 0.38 * aFable) }}>Fable 5.2</span>
          </div>
        </Vidro>
        <div style={borda(Number(grande.opacity) * aGrande)} />
        <div style={borda(Number(grande.opacity) * aCaro * 0.8, VIDRO.perigo)} />
      </div>
      <div style={{ ...rot(46), left: 1600, top: 275 - 29, color: VIDRO.perigo, ...sobe(438), opacity: Number(sobe(438).opacity) * (1 - 0.4 * virou) }}>mais caro</div>

      <div style={{ position: "absolute", left: PEQ.x, top: PEQ.y, width: PEQ.w, height: PEQ.h, transform: peq.transform }}>
        <Vidro densidade={0.8} brilho={interpolate(f - 302, [0, 26], [0.2, 1], { ...clamp, easing: DESLIZE })} style={{ opacity: Number(peq.opacity), height: PEQ.h }}>
          <svg viewBox="0 0 240 150" width={240} height={150} style={{ display: "block" }}>
            {[0, 1, 2].map((i) => <circle key={i} cx={70 + i * 50} cy={75} r={11} fill={cor(aBarato, VIDRO.tinta)} opacity={0.3 + 0.7 * onda(i, 0.08, 3)} />)}
          </svg>
        </Vidro>
        <div style={borda(Number(peq.opacity) * aBarato)} />
      </div>
      <div style={{ ...rot(44), left: PEQ.x - 100, width: PEQ.w + 200, top: 684, textAlign: "center", color: cor(aBarato, VIDRO.tinta),
        ...sobe(319), opacity: Number(sobe(319).opacity) * (0.62 + 0.38 * aBarato) }}>mais barato</div>
    </AbsoluteFill>
  );
};

export const MotionModeloCaroTarefaSimples: React.FC<ModeloCaroTarefaSimplesProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);

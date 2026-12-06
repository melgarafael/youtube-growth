import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const maquinaDeReciprocidadeSchema = z.object({ durF: z.number() });
export type MaquinaDeReciprocidadeProps = z.infer<typeof maquinaDeReciprocidadeSchema>;
export const maquinaDeReciprocidadeDefaults: MaquinaDeReciprocidadeProps = { durF: 1438 };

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
const cor = (a: number, base: string = VIDRO.apagado) => interpolateColors(a, [0, 1], [base, VIDRO.acento]);
const mix = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const ESCURO = "rgba(7,13,18,0.94)";

const PW = 420, PH = 140;
const REPO: Pt = [60, 300], CANAL: Pt = [60, 640], PROD: Pt = [1440, 170], PARC: Pt = [1440, 470], PATR: Pt = [1440, 770];
const PECAS: Pt[] = [REPO, CANAL, PROD, PARC, PATR];
const C: Pt = [960, 540];
const L1: Bz = [[480, 370], [700, 370], [700, 540], C];
const L2: Bz = [[480, 710], [700, 710], [700, 540], C];
const R1: Bz = [C, [1230, 540], [1220, 240], [1440, 240]];
const R2: Bz = [C, [1120, 540], [1280, 540], [1440, 540]];
const R3: Bz = [C, [1230, 540], [1220, 840], [1440, 840]];
const ARCO: Bz = [[1650, 170], [1650, 30], [270, 30], [270, 296]];
const GENTE: Pt[] = [...[40, 65, 90, 115, 140].map((a): Pt => [225, a]), ...[52, 77, 103, 128].map((a): Pt => [300, a])];
const polar = (r: number, graus: number, o: Pt = C): Pt => [o[0] + r * Math.cos(graus * Math.PI / 180), o[1] + r * Math.sin(graus * Math.PI / 180)];

const ESC = 0.26, CELW = 499, CELH = 281;
const CEL: Pt[] = [[800, 421], [800, 120], [800, 722], [1319, 421], [1319, 120], [1319, 722]];
const MY = 561;
const HEAD: Pt = [230, 470];
const IAX = 455, IAW = 200;
const MI: Bz = [[HEAD[0] + 62, HEAD[1]], [380, HEAD[1]], [380, MY], [IAX, MY]];
const estacao = (i: number): Pt => (i < 6 ? polar(140, -150 + i * 24, HEAD) : polar(212, -140 + (i - 6) * 20, HEAD));
const vaga = (i: number): Pt => [160 + (i % 4) * 47, 838 + Math.floor(i / 4) * 60];
const nasce = (k: number) => (k === 0 ? 846 : 885 + (k - 1) * 7);
const aceso = (f: number, k: number) =>
  Math.max(foco(f, [nasce(k) + 2, nasce(k) + 40]), foco(f, [1046 + k * 5, 1122]), lin(f, 1364 + k * 6, 1376 + k * 6));

const ideia = (i: number, f: number): { x: number; y: number; op: number; dim: number } | null => {
  const e = estacao(i), v = vaga(i);
  const go2 = 1298 + i * 6;
  if (f >= go2) {
    const t = passo(f, go2, go2 + 28);
    const [x, y] = bz(t, [v, [v[0] + 150, v[1] - 10], [IAX + IAW / 2, 850], [IAX + IAW / 2, MY + 104]]);
    return { x, y, op: 1 - lin(t, 0.85, 1), dim: 0 };
  }
  const b2 = 1127 + i * 3;
  if (f >= b2) {
    const a = ent(f, b2);
    const desce = passo(f, 1181 + i * 2, 1203 + i * 2);
    const p = mix(mix(HEAD, e, a), v, desce);
    return { x: p[0], y: p[1] + Math.sin(f / 11 + i) * 5 * (1 - desce), op: Math.min(1, a * 3), dim: desce };
  }
  if (i >= 6) return null;
  const b = 981 + i * 4, go = 1016 + i * 5;
  if (f < b) return null;
  if (f >= go) {
    const t = passo(f, go, go + 24);
    if (t >= 1) return null;
    const [x, y] = bz(t, [e, [380, e[1]], [390, MY], [IAX, MY]]);
    return { x, y, op: 1 - lin(t, 0.8, 1), dim: 0 };
  }
  const a = ent(f, b);
  const p = mix(HEAD, e, a);
  return { x: p[0], y: p[1] + Math.sin(f / 11 + i) * 5, op: Math.min(1, a * 3), dim: 0 };
};

const Peca: React.FC<{ f: number; pos: Pt; entra: number; de: "esq" | "dir"; a: number; txt: number; rot: string; children: React.ReactNode }> = ({
  f, pos, entra, de, a, txt, rot, children,
}) => {
  const d = deslize(f, { entra, de, dist: 130 });
  return (
    <div style={{ position: "absolute", left: pos[0], top: pos[1], width: PW, height: PH, transform: d.transform }}>
      <Vidro densidade={0.8} brilho={interpolate(f - entra, [0, 26], [0.2, 1], { ...clamp, easing: DESLIZE })}
             style={{ opacity: Number(d.opacity), height: PH }}>
        <div style={{ display: "flex", alignItems: "center", height: PH }}>
          <svg viewBox="-65 -65 130 130" width={130} height={130} fill="none" strokeLinecap="round" strokeLinejoin="round"
               stroke={cor(a)} strokeWidth={6} style={{ flexShrink: 0, marginLeft: 6, marginRight: 10 }}>
            {children}
          </svg>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36, letterSpacing: -0.8, whiteSpace: "nowrap",
            color: cor(a, VIDRO.tinta), opacity: (0.62 + 0.38 * a) * txt }}>
            {rot}
          </div>
        </div>
      </Vidro>
      <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: Number(d.opacity) * a,
        boxShadow: `inset 0 0 0 2.5px ${VIDRO.acento}, 0 0 44px ${VIDRO.acento}55` }} />
    </div>
  );
};

const Autonomo: React.FC<{ f: number; desde: number }> = ({ f, desde }) => (
  <circle r={50} strokeWidth={4} strokeDasharray="66 38.7" opacity={0.85 * lin(f, desde - 4, desde + 8)} transform={`rotate(${f * 2.4})`} />
);
const Pessoa: React.FC<{ x: number; y: number; c: string; op: number }> = ({ x, y, c, op }) => (
  <g transform={`translate(${x} ${y})`} opacity={op}>
    <circle cy={-12} r={10} fill={c} />
    <path d="M -16 19 a 16 16 0 0 1 32 0" stroke={c} strokeWidth={4.5} />
  </g>
);
const Lampada: React.FC<{ x: number; y: number; dim: number; op: number }> = ({ x, y, dim, op }) => (
  <g transform={`translate(${x} ${y})`} opacity={op * (1 - 0.45 * dim)} stroke={cor(1 - dim)} strokeWidth={3.5}>
    <circle cy={-4} r={12} fill={cor(1 - dim)} fillOpacity={0.28} />
    <path d="M -5 13 H 5" />
  </g>
);

const Mini: React.FC<{ f: number; lit: number; k: number }> = ({ f, lit, k }) => {
  const c = cor(lit);
  return (
    <svg viewBox="0 0 1920 1080" width={CELW} height={CELH} fill="none" strokeLinecap="round" style={{ display: "block", opacity: 0.6 + 0.4 * lit }}>
      {[L1, L2, R1, R2, R3, ARCO].map((d, i) => <path key={i} d={dPath(d)} stroke={c} strokeWidth={10} opacity={0.55} />)}
      {PECAS.map(([x, y], i) => <rect key={i} x={x} y={y} width={PW} height={PH} rx={30} stroke={c} strokeWidth={10} fill={ESCURO} />)}
      <circle cx={C[0]} cy={C[1]} r={120} stroke={c} strokeWidth={10} fill={ESCURO} />
      <circle cx={C[0]} cy={C[1]} r={52} stroke={c} strokeWidth={8} opacity={0.6} />
      {GENTE.map(([r, a], i) => { const [x, y] = polar(r, a); return <circle key={i} cx={x} cy={y} r={15} fill={c} opacity={0.7} />; })}
      {[L1, L2, R1, R2, R3].map((d, i) => {
        const t = (f * 0.012 + i * 0.37 + k * 0.21) % 1;
        const [x, y] = bz(t, d);
        return <circle key={i} cx={x} cy={y} r={20} fill={VIDRO.tinta} opacity={Math.min(1, t * 8, (1 - t) * 8)} />;
      })}
    </svg>
  );
};

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();

  const zoom = passo(f, 778, 850);
  const S = 1 - zoom * (1 - ESC);
  const sw = 3 + zoom * 7;
  const txt = 1 - lin(f, 772, 792);
  const roda = zoom * aceso(f, 0);

  const aRepo = foco(f, [-10, 56]);
  const aCanal = foco(f, [56, 125]);
  const aProd = foco(f, [129, 172], [346, 380]);
  const aAtraves = foco(f, [175, 215]);
  const aGraca = foco(f, [218, 254], [563, 604]);
  const aAut = foco(f, [256, 283]);
  const aPes = foco(f, [283, 345], [585, 604]);
  const aParc = foco(f, [382, 399]);
  const aPatr = foco(f, [401, 434]);
  const aRecip = foco(f, [436, 604]);
  const aDin = foco(f, [606, 775]);

  const pL = passo(f, 173, 190), pR1 = passo(f, 186, 204), pR2 = passo(f, 380, 394), pR3 = passo(f, 399, 413), pArco = passo(f, 448, 478);
  const aL = Math.max(aAtraves, aGraca, roda);
  const fios: { d: Bz; p: number; a: number }[] = [
    { d: L1, p: pL, a: aL }, { d: L2, p: pL, a: aL },
    { d: R1, p: pR1, a: Math.max(aAtraves, aProd * lin(f, 340, 350), aRecip, roda) },
    { d: R2, p: pR2, a: Math.max(aParc, aRecip, roda) },
    { d: R3, p: pR3, a: Math.max(aPatr, aRecip, roda) },
    { d: ARCO, p: pArco, a: Math.max(aRecip, aDin, roda) },
  ];
  const R = 14 * ent(f, 175, 14) + 56 * ent(f, 254, 22) + 50 * lin(f, 280, 520);
  const cAut = cor(Math.max(aAut, aRecip * 0.6, roda));
  const fora = (x: number, y: number) => lin(Math.hypot(x - C[0], y - C[1]), R + 14, R + 44);
  const marcha = -f * 0.4;
  const etq = (entra: number, cx: number, cy: number, corpo: number, a: number, op = 1): React.CSSProperties => {
    const d = deslize(f, { entra, de: "baixo", dist: 36 });
    return { position: "absolute", left: cx - 350, width: 700, top: cy - corpo * 0.62, textAlign: "center", whiteSpace: "nowrap",
      fontFamily: SANS, fontWeight: 800, fontSize: corpo, letterSpacing: -1, lineHeight: 1.24, textShadow: "0 4px 18px #000C",
      color: cor(a, VIDRO.tinta), opacity: Number(d.opacity) * op * (0.62 + 0.38 * a), transform: d.transform };
  };

  const fig = ent(f, 797, 18);
  const aFig = foco(f, [946, 1016], [1213, 1246]);
  const mente = lin(f, 950, 962);
  const aIA = Math.max(foco(f, [1020, 1122]), lin(f, 1250, 1262));
  const pOut = passo(f, 1040, 1056);
  const aOut = Math.max(foco(f, [1044, 1122]), lin(f, 1330, 1345));
  const jorro = Math.max(foco(f, [1050, 1118]), lin(f, 1385, 1395));
  const papel = ent(f, 1172, 18);
  const aPapel = foco(f, [1176, 1250]);
  const ia = deslize(f, { entra: 1014, de: "esq", dist: 110 });
  const guia = lin(f, 860, 880) * (1 - lin(f, 1014, 1026));

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="reciprocidade" />

      {CEL.map(([x, y], k) => {
        const lit = aceso(f, k);
        const d = k === 0 ? { opacity: ent(f, nasce(0), 14), transform: undefined } : deslize(f, { entra: nasce(k), de: "dir", dist: 90 });
        return (
          <div key={k} style={{ position: "absolute", left: x, top: y, width: CELW, height: CELH, borderRadius: 20, overflow: "hidden",
            background: "rgba(7,13,18,0.5)", opacity: Number(d.opacity), transform: d.transform,
            border: `2px solid ${interpolateColors(lit, [0, 1], ["rgba(255,255,255,0.22)", VIDRO.acento])}`,
            boxShadow: `0 0 ${46 * lit}px ${VIDRO.acento}55` }}>
            {k > 0 ? <Mini f={f} lit={lit} k={k} /> : null}
          </div>
        );
      })}

      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "0 0",
        transform: `translate(${zoom * CEL[0][0]}px, ${zoom * CEL[0][1]}px) scale(${S})` }}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round"
             style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <g stroke={VIDRO.tinta} strokeWidth={2.5} strokeDasharray="8 12" strokeDashoffset={marcha}>
            {[-14, 56, 129, 382, 401].map((at, i) => (
              <rect key={i} x={PECAS[i][0]} y={PECAS[i][1]} width={PW} height={PH} rx={30} opacity={0.2 * (1 - lin(f, at, at + 10))} />
            ))}
            {fios.map((w, i) => <path key={i} d={dPath(w.d)} opacity={0.13 * (1 - w.p)} />)}
            <circle cx={C[0]} cy={C[1]} r={70} opacity={0.2 * (1 - lin(f, 250, 264))} />
          </g>

          {fios.map((w, i) => (w.p <= 0 ? null : (
            <path key={i} d={dPath(w.d)} stroke={cor(w.a)} strokeWidth={sw} opacity={0.45 + 0.55 * w.a}
                  pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - w.p} />
          )))}
          <path d="M -15 -22 L 0 0 L 15 -22" transform={`translate(${ARCO[3][0]} ${ARCO[3][1]})`} stroke={cor(fios[5].a)}
                strokeWidth={sw + 1} opacity={lin(f, 474, 482)} />

          {[L1, L2].map((d, w) => [0, 1, 2].map((i) => {
            const bruto = (f - 218) * 0.011 - i / 3 - w * 0.17;
            if (bruto < 0) return null;
            const t = bruto % 1;
            const [x, y] = bz(t, d);
            return <rect key={`${w}-${i}`} x={x - 9} y={y - 9} width={18} height={18} rx={5} fill={cor(Math.max(aGraca, roda), VIDRO.tinta)}
                         opacity={Math.min(1, t * 8, (1 - t) * 5)} />;
          }))}

          {[0, 1, 2].map((i) => {
            const bruto = (f - 474) * 0.008 - i / 3;
            if (bruto < 0 || f > 624) return null;
            const t = bruto % 1;
            const [x, y] = bz(t, ARCO);
            return <circle key={i} cx={x} cy={y} r={9} fill={VIDRO.acento} opacity={Math.min(1, t * 8, (1 - t) * 8) * (1 - lin(f, 606, 622))} />;
          })}
          {[0, 1, 2, 3].map((i) => {
            const bruto = (f - 612) * 0.006 - i * 0.25;
            if (bruto < 0) return null;
            const t = bruto % 1;
            const [x, y] = bz(t, ARCO);
            return (
              <g key={i} transform={`translate(${x} ${y})`} opacity={Math.min(1, t * 10, (1 - t) * 10)}>
                <circle r={24} fill={ESCURO} stroke={cor(Math.max(aDin, roda))} strokeWidth={4} />
                <text y={11} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={30} fill={cor(Math.max(aDin, roda))}>$</text>
              </g>
            );
          })}

          {R > 0 ? (
            <g>
              {[0, 1, 2].map((i) => {
                const ph = (f / 54 + i / 3) % 1;
                return <circle key={i} cx={C[0]} cy={C[1]} r={R + 8 + ph * 96} stroke={VIDRO.acento} strokeWidth={2.5}
                               opacity={(1 - ph) * 0.42 * lin(f, 262, 290)} />;
              })}
              <circle cx={C[0]} cy={C[1]} r={R} fill={ESCURO} stroke={cAut} strokeWidth={sw + 1.5} />
              <circle cx={C[0]} cy={C[1]} r={R * 0.64} stroke={cAut} strokeWidth={sw} opacity={0.6 * lin(f, 262, 276)} />
              <circle cx={C[0]} cy={C[1]} r={R * 0.3} fill={cAut} opacity={0.35 + 0.25 * Math.sin(f / 8)} />
              <circle cx={C[0]} cy={C[1]} r={R + 13} stroke={cAut} strokeWidth={sw} strokeDasharray="4 15" opacity={0.7 * lin(f, 262, 276)}
                      transform={`rotate(${f * 0.6} ${C[0]} ${C[1]})`} />
            </g>
          ) : null}

          {GENTE.map(([r, a], i) => {
            const e = ent(f, 283 + i * 3, 22);
            if (e <= 0) return null;
            const [x, y] = polar(r + (1 - e) * 440 + Math.sin(f / 14 + i * 1.7) * 5, a);
            return <Pessoa key={i} x={x} y={y} c={cor(Math.max(aPes, roda), VIDRO.tinta)} op={Math.min(1, e * 3) * (0.6 + 0.4 * aPes)} />;
          })}
          {[R1, R2, R3].map((d, w) => {
            const s = [346, 382, 401][w];
            if (f < 436) {
              const t = passo(f, s + 2, s + 34);
              if (f < s || t >= 1) return null;
              const [x, y] = bz(t, d);
              return <Pessoa key={w} x={x} y={y} c={VIDRO.acento} op={Math.min(fora(x, y), (1 - t) * 6)} />;
            }
            return [0, 1, 2].map((i) => {
              const bruto = (f - 436) * 0.009 - i / 3 - w * 0.11;
              if (bruto < 0) return null;
              const t = bruto % 1;
              const [x, y] = bz(t, d);
              return <Pessoa key={`${w}-${i}`} x={x} y={y} c={cor(Math.max(aRecip, roda), VIDRO.tinta)} op={Math.min(fora(x, y), (1 - t) * 6)} />;
            });
          })}
        </svg>

        <Peca f={f} pos={REPO} entra={-14} de="esq" a={aRepo} txt={txt} rot="repositórios">
          <path d="M -16 -22 L -38 0 L -16 22 M 16 -22 L 38 0 L 16 22 M 8 -30 L -8 30" />
          <Autonomo f={f} desde={42} />
        </Peca>
        <Peca f={f} pos={CANAL} entra={56} de="esq" a={aCanal} txt={txt} rot="canais">
          <rect x={-36} y={-25} width={72} height={50} rx={13} />
          <path d="M -9 -12 L 14 0 L -9 12 Z" fill={cor(aCanal)} />
          <Autonomo f={f} desde={78} />
        </Peca>
        <Peca f={f} pos={PROD} entra={129} de="dir" a={aProd} txt={txt} rot="produtos">
          <path d="M -34 -16 L 0 -34 L 34 -16 V 22 L 0 40 L -34 22 Z M -34 -16 L 0 2 L 34 -16 M 0 2 V 40" />
        </Peca>
        <Peca f={f} pos={PARC} entra={382} de="dir" a={aParc} txt={txt} rot="parceria">
          <circle cx={-15} r={25} />
          <circle cx={15} r={25} />
        </Peca>
        <Peca f={f} pos={PATR} entra={401} de="dir" a={aPatr} txt={txt} rot="patrocínio">
          <circle cy={-10} r={24} />
          <path d="M -14 12 L -22 42 L 0 30 L 22 42 L 14 12" />
        </Peca>

        <div style={etq(236, 610, 540, 44, aGraca, txt)}>de graça</div>
        <div style={etq(256, 960, 350, 46, aAut, txt)}>autoridade</div>
        <div style={etq(283, 960, 902, 40, aPes, txt)}>pessoas</div>
        <div style={{ ...etq(448, 960, 81, 50, Math.max(aRecip, aDin * 0.5), txt), left: 960 - 195, width: 390, background: VIDRO.bg, borderRadius: 30 }}>
          reciprocidade
        </div>
      </div>

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round"
           style={{ position: "absolute", inset: 0 }}>
        <g stroke={VIDRO.tinta} strokeWidth={2.5} strokeDasharray="8 12" strokeDashoffset={marcha} opacity={0.2 * guia}>
          <rect x={IAX} y={MY - 100} width={IAW} height={200} rx={30} />
          <path d={dPath(MI)} />
        </g>
        {f >= 1010 ? <path d={dPath(MI)} stroke={cor(Math.max(aIA, jorro))} strokeWidth={3} opacity={(0.45 + 0.55 * jorro) * lin(f, 1010, 1022)} /> : null}

        {pOut > 0 ? [0, 1, 2].map((k) => {
          const cy = CEL[k][1] + CELH / 2;
          const d: Bz = [[IAX + IAW, MY], [735, MY], [720, cy], [800, cy]];
          return (
            <g key={k}>
              <path d={dPath(d)} stroke={cor(aOut)} strokeWidth={3} opacity={0.45 + 0.55 * aOut} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - pOut} />
              <path d={`M ${800 + CELW} ${cy} H ${CEL[3][0]}`} stroke={cor(aOut)} strokeWidth={3} opacity={(0.45 + 0.55 * aOut) * pOut} />
              {[0, 1].map((i) => {
                const t = (f * 0.03 + i / 2 + k * 0.2) % 1;
                const [x, y] = bz(t, d);
                return <circle key={i} cx={x} cy={y} r={7} fill={VIDRO.acento} opacity={aOut * lin(pOut, 0.9, 1)} />;
              })}
            </g>
          );
        }) : null}

        <g transform={`translate(${-(1 - fig) * 120} 0)`} opacity={Math.min(1, fig * 3)}>
          <g stroke={cor(aFig, VIDRO.tinta)} strokeWidth={5} opacity={0.62 + 0.38 * aFig}>
            <circle cx={HEAD[0]} cy={HEAD[1]} r={62} fill={ESCURO} />
            <path d={`M ${HEAD[0] - 118} 668 C ${HEAD[0] - 118} 556, ${HEAD[0] + 118} 556, ${HEAD[0] + 118} 668`} fill={ESCURO} />
          </g>
          <circle cx={HEAD[0]} cy={HEAD[1]} r={30 + 5 * Math.sin(f / 9)} fill={VIDRO.acento} opacity={0.16 * mente} />
          <circle cx={HEAD[0]} cy={HEAD[1]} r={15 + 2.5 * Math.sin(f / 9)} fill={VIDRO.acento} opacity={mente * (0.7 + 0.3 * aFig)} />
        </g>

        {papel > 0 ? (
          <g transform={`translate(0 ${(1 - papel) * 60})`} opacity={Math.min(1, papel * 3) * (0.62 + 0.38 * aPapel)}
             stroke={cor(aPapel, VIDRO.tinta)} strokeWidth={3.5}>
            <path d="M 125 782 H 300 L 335 817 V 1022 H 125 Z" fill={ESCURO} />
            <path d="M 300 782 V 817 H 335" />
          </g>
        ) : null}

        {Array.from({ length: 12 }, (_, i) => {
          const s = ideia(i, f);
          return s ? <Lampada key={i} x={s.x} y={s.y} dim={s.dim} op={s.op} /> : null;
        })}
        {jorro > 0 ? [0, 1, 2].map((j) => {
          const t = (f * 0.022 + j / 3) % 1;
          const [x, y] = bz(t, MI);
          return <Lampada key={`j${j}`} x={x} y={y} dim={0} op={jorro * Math.min(1, t * 6, (1 - t) * 6)} />;
        }) : null}
      </svg>

      <div style={{ position: "absolute", left: IAX, top: MY - 100, width: IAW, height: 200, transform: ia.transform }}>
        <Vidro densidade={0.8} brilho={interpolate(f - 1014, [0, 26], [0.2, 1], { ...clamp, easing: DESLIZE })}
               style={{ opacity: Number(ia.opacity), height: 200 }}>
          <div style={{ height: 200, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 86, lineHeight: 1, letterSpacing: -2, color: cor(aIA, VIDRO.tinta) }}>IA</div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 30 }}>
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} style={{ width: 12, borderRadius: 6, background: cor(aIA),
                  height: 8 + 22 * (0.5 + 0.5 * Math.sin(f / (4 + 3 * (1 - aOut)) + i * 1.3)) }} />
              ))}
            </div>
          </div>
        </Vidro>
        <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: Number(ia.opacity) * aIA,
          boxShadow: `inset 0 0 0 2.5px ${VIDRO.acento}, 0 0 44px ${VIDRO.acento}55` }} />
      </div>

      <div style={{ ...etq(850, 1309, 72, 40, foco(f, [850, 912])), ...deslize(f, { entra: 850, sai: 906, de: "baixo", dist: 36 }) }}>modelo de negócio</div>
      <div style={etq(916, 1309, 72, 40, Math.max(foco(f, [916, 946]), lin(f, 1364, 1376)))}>grande escala</div>
      <div style={etq(954, HEAD[0], 716, 38, aFig)}>a mente</div>
      <div style={{ ...etq(1128, HEAD[0], 190, 38, foco(f, [1128, 1172])), ...deslize(f, { entra: 1128, sai: 1196, de: "baixo", dist: 36 }) }}>muitas ideias</div>
      <div style={etq(1196, 420, 900, 38, aPapel)}>papel</div>
    </AbsoluteFill>
  );
};

export const MotionMaquinaDeReciprocidade: React.FC<MaquinaDeReciprocidadeProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);

import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Pilula, Rotulo, SANS, VIDRO, Vidro } from "./vidro";

export const doGratisAoCloudSchema = z.object({ durF: z.number() });
export type DoGratisAoCloudProps = z.infer<typeof doGratisAoCloudSchema>;
export const doGratisAoCloudDefaults: DoGratisAoCloudProps = { durF: 512 };

const F_N8N = 35, F_100 = 55, F_OPEN = 67, F_DEPOIS = 97, F_CLOUD = 214, F_IGUAL = 249,
  F_GRATUITO = 293, F_LANCARAM = 327, F_VERSAO = 339, F_PAGA = 346, F_HOSPEDADA = 372,
  F_SEGUIR = 459, F_MESMO = 472, F_NOD = 488;

const Y1 = 300, Y2 = 770;
const LX0 = 350, LX1 = 1820;
const M1 = 420, M2 = 1160, MW = 580, MH = 240;
const AQUI = 1080;
const C1 = M1 + 450, C2 = M2 + 450;

const pulaVaga = (ate: number) =>
  `M ${AQUI} ${Y2} H ${Math.min(ate, M2)}` + (ate > M2 + MW ? ` M ${M2 + MW} ${Y2} H ${ate}` : "");
const ramp = (f: number, a: number, b: number, de = 0, ate = 1) =>
  interpolate(f, [a, b], [de, ate], { ...clamp, easing: PASSEIO });

const foco = (f: number, janelas: [number, number][]) =>
  Math.max(...janelas.map(([a, b]) => Math.min(interpolate(f, [a - 4, a + 6], [0, 1], clamp), interpolate(f, [b, b + 14], [1, 0], clamp))));
const assenta = (k: number) => 0.55 + 0.45 * k;
const tinta = (k: number) => interpolateColors(k, [0, 1], [VIDRO.tinta, VIDRO.acento]);

const titulo: React.CSSProperties = { fontFamily: SANS, fontWeight: 800, fontSize: 42, letterSpacing: -0.8, whiteSpace: "nowrap", color: VIDRO.tinta };

const IconeCodigo: React.FC<{ cor: string; p: number }> = ({ cor, p }) => (
  <svg viewBox="0 0 120 120" width={120} height={120} fill="none" stroke={cor} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    {["M 42 34 L 12 60 L 42 86", "M 78 34 L 108 60 L 78 86", "M 69 22 L 51 98"].map((d, i) => (
      <path key={i} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
    ))}
  </svg>
);

const NUVEM = "M 50 120 H 150 a 34 34 0 0 0 6 -67 a 48 48 0 0 0 -92 -12 a 40 40 0 0 0 -14 79 Z";

const IconeNuvem: React.FC<{ cor: string; solido: number; racks: number; f: number }> = ({ cor, solido, racks, f }) => (
  <svg viewBox="0 -12 200 140" width={170} height={119} fill="none" stroke={cor} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <path d={NUVEM} strokeDasharray="12 12" opacity={1 - solido} />
    <path d={NUVEM} opacity={solido} />
    <g opacity={racks} strokeWidth={5}>
      {[58, 86].map((y, i) => (
        <g key={i}>
          <rect x={66} y={y} width={76} height={22} rx={6} />
          <path d={`M 96 ${y + 11} H 130`} opacity={0.6} />
          <circle cx={79} cy={y + 11} r={4} fill={cor} stroke="none" opacity={0.45 + 0.55 * Math.max(0, Math.sin(f / 5 + i * 2))} />
        </g>
      ))}
    </g>
  </svg>
);

const Marco: React.FC<{
  x: number; y: number; ent: React.CSSProperties; k: number; vidro?: number; brilho?: number; children: React.ReactNode;
}> = ({ x, y, ent, k, vidro = 1, brilho, children }) => {
  const op = Number(ent.opacity) * assenta(k);
  return (
    <div style={{ position: "absolute", left: x, top: y - MH / 2, width: MW, height: MH, transform: ent.transform }}>
      <Vidro densidade={0.92} brilho={brilho} style={{ opacity: Number(ent.opacity) * vidro, height: MH }} />
      <svg width={MW} height={MH} fill="none" style={{ position: "absolute", inset: 0, opacity: op * (1 - vidro) }}>
        <rect x={2} y={2} width={MW - 4} height={MH - 4} rx={29} stroke={k > 0.5 ? VIDRO.acento : VIDRO.apagado} strokeWidth={3} strokeDasharray="16 14" />
      </svg>
      <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: op * k * vidro,
        boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 44px ${VIDRO.acento}55` }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 26, padding: "0 32px", boxSizing: "border-box", opacity: op }}>
        {children}
      </div>
    </div>
  );
};

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();

  const kNod = foco(f, [[-20, F_N8N - 6], [F_NOD - 4, 600]]);
  const kN8n = foco(f, [[F_N8N - 4, F_100 - 2], [F_IGUAL - 4, F_GRATUITO - 8]]);
  const kOpen1 = foco(f, [[F_100 - 4, F_OPEN + 8], [F_GRATUITO - 8, F_LANCARAM - 6]]);
  const kOpen2 = foco(f, [[F_OPEN + 8, F_DEPOIS + 70]]);
  const kVaga = foco(f, [[F_DEPOIS + 70, F_IGUAL - 6], [F_MESMO - 2, 600]]);
  const kCloud = foco(f, [[F_LANCARAM - 4, F_SEGUIR - 2]]);

  const topo = f < 300 ? ramp(f, -22, 26, LX0, AQUI) : ramp(f, F_LANCARAM - 4, F_HOSPEDADA, AQUI, LX1);
  const base = ramp(f, -26, 22, LX0, AQUI);
  const futuro = f < F_CLOUD - 6 ? ramp(f, F_DEPOIS, F_CLOUD - 14, AQUI, M2) : ramp(f, F_CLOUD - 6, F_CLOUD + 14, M2, LX1);
  const cumpre = ramp(f, F_MESMO, F_MESMO + 22, AQUI, LX1);
  const preenche = ramp(f, F_MESMO, F_MESMO + 20);
  const fio1 = ramp(f, F_OPEN, F_OPEN + 14);
  const fio2 = ramp(f, F_SEGUIR, F_MESMO);
  const kTopo = Math.max(kN8n, kOpen1, kCloud);
  const kBase = Math.max(kNod, kOpen2, kVaga);
  const onda = (f % 36) / 36;

  const ent = (entra: number) => deslize(f, { entra, dur: 18, de: "esq", dist: 150 });
  const desce = (entra: number) => deslize(f, { entra, dur: 16, de: "cima", dist: 34 });
  const nome = (y: number, k: number, entra: number): React.CSSProperties => {
    const d = deslize(f, { entra, dur: 16, de: "esq", dist: 90 });
    return { position: "absolute", left: 40, width: 300, top: y - 66, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 104,
      letterSpacing: -3, lineHeight: "132px", color: tinta(k), textShadow: `0 0 ${36 * k}px ${VIDRO.acento}77, 0 4px 18px #000C`,
      transform: d.transform, opacity: Number(d.opacity) * assenta(k) };
  };
  const corOpen1 = tinta(kOpen1), corOpen2 = tinta(kOpen2), corCloud = tinta(kCloud), corVaga = preenche > 0 ? tinta(kVaga) : kVaga > 0.5 ? VIDRO.tinta : VIDRO.apagado;

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="gratisaocloud" />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
        {topo > LX0 ? <path d={`M ${LX0} ${Y1} H ${topo}`} stroke={tinta(kTopo)} strokeWidth={3} opacity={assenta(kTopo)} /> : null}
        <path d={`M ${LX0} ${Y2} H ${base}`} stroke={tinta(kBase)} strokeWidth={3} opacity={assenta(kBase)} />
        {futuro > AQUI ? <path d={pulaVaga(futuro)} stroke={VIDRO.apagado} strokeWidth={3} strokeDasharray="14 14" opacity={0.7 * (1 - preenche)} /> : null}
        {cumpre > AQUI ? <path d={pulaVaga(cumpre)} stroke={VIDRO.acento} strokeWidth={3} /> : null}

        {topo > LX0 + 60 ? [0, 1, 2].map((i) => {
          const t = (f * 0.006 + i / 3) % 1;
          return <circle key={i} cx={LX0 + t * (topo - LX0)} cy={Y1} r={6} fill={VIDRO.tinta} opacity={0.8 * Math.sin(t * Math.PI)} />;
        }) : null}
        {cumpre > AQUI + 60 ? [0, 1].map((i) => {
          const t = (f * 0.012 + i / 2) % 1;
          return <circle key={i} cx={AQUI + t * (cumpre - AQUI)} cy={Y2} r={6} fill={VIDRO.tinta} opacity={0.8 * Math.sin(t * Math.PI)} />;
        }) : null}

        {[{ x: C1, p: fio1, k: Math.max(kOpen2, preenche) }, { x: C2, p: fio2, k: 1 }].map((c, i) => {
          const y0 = Y1 + MH / 2 + 4, y1 = Y2 - MH / 2 - 4;
          const t = ((f - F_SEGUIR + i * 18) % 44) / 44;
          const corre = i === 0 ? fio1 >= 1 && (f < F_DEPOIS + 60 || f > F_MESMO) : f >= F_SEGUIR;
          return c.p > 0 ? (
            <g key={i}>
              <path d={`M ${c.x} ${y0} V ${y0 + (y1 - y0) * c.p}`} stroke={tinta(c.k)} strokeWidth={3} opacity={assenta(c.k)} strokeDasharray="4 12" />
              {corre ? <circle cx={c.x} cy={y0 + (y1 - y0) * (i === 1 && f < F_MESMO ? c.p : t)} r={9} fill={VIDRO.acento}
                opacity={i === 1 && f < F_MESMO ? 1 : Math.sin(t * Math.PI)} style={{ filter: `drop-shadow(0 0 10px ${VIDRO.acento})` }} /> : null}
            </g>
          ) : null;
        })}

        <circle cx={base} cy={Y2} r={10 + 30 * onda} stroke={VIDRO.acento} strokeWidth={3} opacity={1 - onda} />
        <circle cx={base} cy={Y2} r={10} fill={VIDRO.acento} style={{ filter: `drop-shadow(0 0 12px ${VIDRO.acento})` }} />
      </svg>

      <div style={nome(Y1, kN8n, -30)}>n8n</div>
      <div style={nome(Y2, kNod, -30)}>Nod</div>

      <Marco x={M1} y={Y1} ent={ent(F_100 - 4)} k={kOpen1} brilho={ramp(f, F_100 - 4, F_100 + 24, 0.1, 1)}>
        <IconeCodigo cor={corOpen1} p={ramp(f, F_OPEN - 6, F_OPEN + 10)} />
        <div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 104, lineHeight: "104px", letterSpacing: -3, color: VIDRO.acento }}>100%</div>
          <div style={{ ...titulo, marginTop: 6, opacity: ramp(f, F_OPEN - 4, F_OPEN + 6, 0.2, 1) }}>open source</div>
        </div>
      </Marco>
      <div style={{ position: "absolute", left: M1 + 10, top: Y1 + MH / 2 + 22, transform: desce(F_GRATUITO - 4).transform,
        opacity: Number(desce(F_GRATUITO - 4).opacity) * assenta(kOpen1) }}>
        <Pilula corpo={36}>gratuito</Pilula>
      </div>

      <Marco x={M2} y={Y1} ent={ent(F_VERSAO - 6)} k={kCloud} brilho={ramp(f, F_VERSAO - 6, F_VERSAO + 22, 0.1, 1)}>
        <IconeNuvem cor={corCloud} solido={1} racks={ramp(f, F_HOSPEDADA - 4, F_HOSPEDADA + 10, 0.12, 1)} f={f} />
        <div>
          <div style={titulo}>versão cloud</div>
          <div style={{ marginTop: 16, opacity: Number(desce(F_HOSPEDADA - 4).opacity), transform: desce(F_HOSPEDADA - 4).transform }}>
            <Rotulo corpo={30}>hospedada</Rotulo>
          </div>
        </div>
      </Marco>
      <div style={{ position: "absolute", left: M2 + 10, top: Y1 + MH / 2 + 22, transform: desce(F_PAGA - 4).transform,
        opacity: Number(desce(F_PAGA - 4).opacity) * assenta(kCloud) }}>
        <Pilula corpo={36}>paga</Pilula>
      </div>

      <Marco x={M1} y={Y2} ent={ent(F_OPEN + 6)} k={kOpen2} brilho={ramp(f, F_OPEN + 6, F_OPEN + 34, 0.1, 1)}>
        <IconeCodigo cor={corOpen2} p={ramp(f, F_OPEN + 10, F_OPEN + 26)} />
        <div style={{ ...titulo, fontSize: 50 }}>open source</div>
      </Marco>

      <Marco x={M2} y={Y2} ent={ent(F_CLOUD - 6)} k={kVaga} vidro={preenche} brilho={ramp(f, F_MESMO, F_MESMO + 26, 0.1, 1)}>
        <IconeNuvem cor={corVaga} solido={preenche} racks={preenche} f={f} />
        <div style={{ ...titulo, color: preenche > 0.5 ? VIDRO.tinta : corVaga }}>versão cloud</div>
      </Marco>

      <div style={{ position: "absolute", left: C2 - 240, width: 480, top: (Y1 + Y2) / 2 - 2, textAlign: "center", ...desce(F_MESMO - 4) }}>
        <Pilula corpo={40}>mesmo funil</Pilula>
      </div>
    </AbsoluteFill>
  );
};

export const MotionDoGratisAoCloud: React.FC<DoGratisAoCloudProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);

import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Pilula, SAIDA, SANS, VIDRO, Vidro } from "./vidro";

export const licencaApacheSchema = z.object({ durF: z.number() });
export type LicencaApacheProps = z.infer<typeof licencaApacheSchema>;
export const licencaApacheDefaults: LicencaApacheProps = { durF: 675 };

const F_PERMITE = 44;
const F_APONTAR = 196;
const F_SAI_LISTA = 224;
const F_REPO = 235;
const F_FORK = 301;
const F_FORK2 = 329;
const F_MODIFICOU = 381;
const F_ORIGINAL = 421;
const F_SAI_FORK = 458;
const F_VOLTA = 466;
const F_LIVRE = 548;
const F_COMERCIAL2 = 564;

const ITENS: [string, number][] = [
  ["uso comercial", 79], ["revender", 120], ["clonar", 137], ["modificações", 152],
  ["monetizar", 588], ["vender", 609],
];

const DX = 110, DY = 130, DW = 540, DH = 820;
const LX = 860, LW = 800, LH = 110, LGAP = 22;
const topoLista = (n: number) => (1080 - (n * LH + (n - 1) * LGAP)) / 2;
const RX = 780, RY = 170, FX = 1300, FY = 560, CW = 440, CH = 300;
const RAMO_PTS = [[RX + 220, RY + CH], [RX + 220, FY + 150], [FX - 200, FY + 150], [FX, FY + 150]];
const RAMO = `M ${RAMO_PTS[0]} C ${RAMO_PTS[1]}, ${RAMO_PTS[2]}, ${RAMO_PTS[3]}`;
const LINHAS = [0.7, 0.5, 0.85, 0.6, 0.4];
const LINHAS_FORK = [0.7, 0.5, 0.62, 0.9, 0.4];

const vis = (f: number, at: number, d = 8) => interpolate(f - at, [0, d], [0, 1], clamp);
const rotulo: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, fontSize: 60, letterSpacing: -1.5,
  whiteSpace: "nowrap", textShadow: "0 4px 18px #000C" };

const Repo: React.FC<{ escrita: number; mod?: number; linhas: number[]; cor: string }> = ({ escrita, mod = 0, linhas, cor }) => (
  <svg viewBox={`0 0 ${CW} ${CH}`} width={CW} height={CH} fill="none" strokeLinecap="round" style={{ display: "block" }}>
    <rect x={36} y={30} width={34} height={42} rx={6} stroke={cor} strokeWidth={3} />
    <path d="M 46 30 V 72" stroke={cor} strokeWidth={3} />
    <path d={`M 88 51 H ${CW - 150}`} stroke={cor} strokeWidth={10} opacity={0.75} />
    <path d={`M 36 96 H ${CW - 36}`} stroke={VIDRO.apagado} strokeWidth={2} opacity={0.3} />
    {linhas.map((w, i) => {
      const a = interpolate(escrita, [i / 6, (i + 2) / 6], [0, 1], clamp);
      const alterada = i === 2 || i === 3;
      const larg = alterada ? LINHAS[i] + (w - LINHAS[i]) * mod : w;
      const y = 132 + i * 34;
      return (
        <g key={i}>
          {alterada ? <path d={`M 40 ${y - 9} V ${y + 9}`} stroke={VIDRO.acento} strokeWidth={5} opacity={mod} /> : null}
          <path d={`M 62 ${y} H ${62 + (CW - 110) * larg * a}`} strokeWidth={10} opacity={a * (alterada ? 0.4 + 0.6 * mod : 0.4)}
                stroke={alterada ? interpolateColors(mod, [0, 1], [VIDRO.apagado, VIDRO.acento]) : VIDRO.apagado} />
        </g>
      );
    })}
  </svg>
);

const Conteudo: React.FC<LicencaApacheProps> = () => {
  const f = useCurrentFrame();
  const pulso = 0.5 + 0.5 * Math.sin(f / 9);

  const doc = deslize(f, { entra: -14, de: "esq", dist: 150 });
  const docDx = interpolate(f, [F_PERMITE - 4, F_PERMITE + 20], [580, 0], { ...clamp, easing: PASSEIO });
  const noFork = vis(f, F_REPO - 6, 12) * (1 - vis(f, F_VOLTA - 4, 12));
  const clausula = vis(f, F_APONTAR - 4, 10) * (1 - vis(f, F_VOLTA, 12));
  const livre = interpolate(f, [F_LIVRE, F_LIVRE + 16], [0, 1], { ...clamp, easing: DESLIZE });
  const cresce = interpolate(f, [F_LIVRE + 16, 674], [0, 1], clamp);

  const saiFork = interpolate(f, [F_SAI_FORK, F_SAI_FORK + 10], [0, 1], { ...clamp, easing: SAIDA });
  const repo = deslize(f, { entra: F_REPO - 4, sai: F_SAI_FORK, de: "dir" });
  const escrita = interpolate(f, [F_REPO + 8, F_REPO + 50], [0, 1], clamp);
  const k = interpolate(f, [F_FORK - 4, F_FORK + 18], [0, 1], { ...clamp, easing: PASSEIO });
  const forkOn = vis(f, F_FORK - 4, 5) * (1 - saiFork);
  const mod = vis(f, F_MODIFICOU - 4, 12);
  const repoAceso = 1 - vis(f, F_FORK - 4, 10) + vis(f, F_ORIGINAL - 4, 8) * (1 - vis(f, F_ORIGINAL + 20, 12));
  const forkAceso = vis(f, F_FORK - 4, 8) * (1 - 0.6 * vis(f, F_FORK + 22, 10)) + 0.6 * vis(f, F_FORK2 - 4, 8) * (1 - vis(f, F_FORK2 + 18, 12))
    + 0.6 * vis(f, F_MODIFICOU - 4, 8);
  const tPulso = (f * 0.018) % 1;
  const u = 1 - tPulso;
  const kb = [u * u * u, 3 * u * u * tPulso, 3 * u * tPulso * tPulso, tPulso * tPulso * tPulso];
  const pulsoRamo = [0, 1].map((e) => kb[0] * RAMO_PTS[0][e] + kb[1] * RAMO_PTS[1][e] + kb[2] * RAMO_PTS[2][e] + kb[3] * RAMO_PTS[3][e]);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="apache" />

      <div style={{ position: "absolute", left: DX, top: DY, width: DW, height: DH, transform: `translateX(${docDx}px) ${doc.transform}` }}>
        <Vidro densidade={0.8} brilho={interpolate(f, [0, 30], [0.15, 1], { ...clamp, easing: DESLIZE })}
               style={{ height: DH, opacity: Number(doc.opacity) * (1 - 0.45 * noFork) }}>
          <div style={{ padding: "44px 48px", fontFamily: SANS, fontWeight: 800, fontSize: 122, lineHeight: 1, letterSpacing: -4,
            color: VIDRO.acento, textShadow: `0 0 ${28 + 14 * pulso}px ${VIDRO.acento}55` }}>
            Apache<br />2.0
          </div>
          <svg viewBox={`0 0 ${DW} 300`} width={DW} height={300} fill="none" strokeLinecap="round" style={{ display: "block" }}>
            {[0.9, 0.75, 0.86, 0.6, 0.82, 0.5].map((w, i) => {
              const a = vis(f, 2 + i * 3, 14);
              const acesa = i === 3 ? clausula : 0;
              return <path key={i} d={`M 48 ${20 + i * 40} H ${48 + (DW - 96) * w * a}`} strokeWidth={12}
                           stroke={interpolateColors(acesa, [0, 1], [VIDRO.apagado, VIDRO.acento])} opacity={0.35 + 0.65 * acesa} />;
            })}
            <path d={`M 48 262 H ${DW - 48}`} stroke={VIDRO.apagado} strokeWidth={2} opacity={0.3} />
          </svg>
          <svg viewBox="0 0 200 180" width={200} height={180} fill="none" strokeLinecap="round" strokeLinejoin="round"
               style={{ position: "absolute", left: 48, top: 608, opacity: 0.7 * (1 - livre) }}>
            <circle cx={70} cy={66} r={46} stroke={VIDRO.apagado} strokeWidth={3} />
            <circle cx={70} cy={66} r={30} stroke={VIDRO.apagado} strokeWidth={3} strokeDasharray="4 9" transform={`rotate(${f * 0.6} 70 66)`} />
            <path d="M 46 106 L 34 164 L 58 148 L 70 170 L 82 148 L 106 164 L 94 106" stroke={VIDRO.apagado} strokeWidth={3} />
          </svg>
          <div style={{ position: "absolute", left: 48, top: 596, fontFamily: SANS, fontWeight: 800, fontSize: 150, lineHeight: 1,
            letterSpacing: -5, color: VIDRO.acento, opacity: Math.min(1, livre * 3), transformOrigin: "0% 60%",
            transform: `scale(${0.55 + 0.45 * livre + 0.1 * cresce})`, textShadow: `0 0 ${30 + 30 * pulso}px ${VIDRO.acento}88` }}>
            livre
          </div>
        </Vidro>
      </div>

      {ITENS.map(([texto, fCarimbo], i) => {
        const fecho = f >= 350;
        if (i > 3 && !fecho) return null;
        const mov = fecho
          ? deslize(f, { entra: i > 3 ? fCarimbo - 4 : F_VOLTA + i * 3, de: "baixo", dist: 110 })
          : deslize(f, { entra: F_PERMITE + 8 + i * 4, sai: F_SAI_LISTA + i * 2, de: "baixo", dist: 110 });
        const top = fecho ? topoLista(6) + i * (LH + LGAP) : topoLista(4) + i * (LH + LGAP);
        const carimbo = interpolate(f, [fCarimbo, fCarimbo + 12], [0, 1], { ...clamp, easing: DESLIZE });
        const fProx = i < 3 ? ITENS[i + 1][1] : F_APONTAR - 8;
        const aceso = fecho
          ? Math.max(vis(f, i > 3 ? fCarimbo : F_LIVRE + i * 3, 10), i === 0 ? vis(f, F_COMERCIAL2 - 4, 6) : 0)
          : vis(f, fCarimbo, 8) * (1 - vis(f, fProx, 12));
        const reforco = fecho && i === 0 ? vis(f, F_COMERCIAL2 - 4, 6) * (1 - vis(f, F_COMERCIAL2 + 14, 14)) : 0;
        const cor = interpolateColors(aceso, [0, 1], [VIDRO.tinta, VIDRO.acento]);
        return (
          <div key={i} style={{ position: "absolute", left: LX, top, width: LW, height: LH,
            transform: `${mov.transform} scale(${1 + 0.025 * reforco})` }}>
            <Vidro raio={26} densidade={0.74} style={{ height: LH, opacity: Number(mov.opacity) * (0.4 + 0.15 * carimbo + 0.45 * aceso) }}>
              <div style={{ display: "flex", alignItems: "center", gap: 30, height: LH, padding: "0 34px" }}>
                <svg viewBox="0 0 70 70" width={70} height={70} fill="none" strokeLinecap="round" strokeLinejoin="round"
                     style={{ filter: `drop-shadow(0 0 ${10 * aceso * (0.6 + 0.4 * pulso)}px ${VIDRO.acento})` }}>
                  <circle cx={35} cy={35} r={31} stroke={carimbo > 0 ? cor : VIDRO.apagado} strokeWidth={3} opacity={0.45 + 0.55 * carimbo} />
                  <path d="M 20 36 L 31 47 L 51 24" stroke={cor} strokeWidth={5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - carimbo} />
                </svg>
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 56, letterSpacing: -1.5, color: cor, whiteSpace: "nowrap",
                  opacity: carimbo, transform: `translateX(${(1 - carimbo) * 46}px)` }}>
                  {texto}
                </div>
              </div>
            </Vidro>
            <div style={{ position: "absolute", inset: 0, borderRadius: 26, pointerEvents: "none", opacity: Number(mov.opacity) * aceso,
              boxShadow: `inset 0 0 0 2.5px ${VIDRO.acento}, 0 0 ${26 + 18 * pulso}px ${VIDRO.acento}55` }} />
          </div>
        );
      })}

      {f >= F_REPO - 6 && f < F_SAI_FORK + 12 ? (
        <>
          <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round"
               style={{ position: "absolute", inset: 0, opacity: 1 - saiFork, transform: `translateX(${-saiFork * 140}px)` }}>
            <path d={RAMO} stroke={VIDRO.acento} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k}
                  style={{ filter: `drop-shadow(0 0 8px ${VIDRO.acento})` }} />
            <circle cx={RX + 220} cy={RY + CH} r={9} fill={VIDRO.bg} stroke={VIDRO.acento} strokeWidth={3} opacity={vis(f, F_FORK - 6, 6)} />
            <circle cx={FX} cy={FY + 150} r={9} fill={VIDRO.bg} stroke={VIDRO.acento} strokeWidth={3} opacity={vis(f, F_FORK + 14, 6)} />
            {k >= 1 ? <circle cx={pulsoRamo[0]} cy={pulsoRamo[1]} r={7} fill={VIDRO.tinta} opacity={Math.sin(tPulso * Math.PI)} /> : null}
          </svg>

          <div style={{ position: "absolute", left: RX, top: RY, width: CW, height: CH, transform: repo.transform }}>
            <Vidro densidade={0.78} style={{ height: CH, opacity: Number(repo.opacity) * (0.55 + 0.45 * Math.min(1, repoAceso)) }}>
              <Repo escrita={escrita} linhas={LINHAS} cor={VIDRO.tinta} />
            </Vidro>
          </div>
          <div style={{ ...rotulo, left: RX + 4, top: RY - 92, color: VIDRO.tinta,
            ...deslize(f, { entra: F_ORIGINAL - 4, sai: F_SAI_FORK, de: "dir", dist: 60 }) }}>
            original
          </div>

          <div style={{ position: "absolute", left: FX, top: FY, width: CW, height: CH,
            transform: `translate(${(1 - k) * (RX - FX) - saiFork * 140}px, ${(1 - k) * (RY - FY)}px)` }}>
            <Vidro densidade={0.78} brilho={k} style={{ height: CH, opacity: forkOn * (0.6 + 0.4 * Math.min(1, forkAceso)) }}>
              <Repo escrita={1} mod={mod} linhas={LINHAS_FORK} cor={VIDRO.acento} />
            </Vidro>
            <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: forkOn * Math.min(1, forkAceso),
              boxShadow: `inset 0 0 0 2.5px ${VIDRO.acento}, 0 0 ${30 + 16 * pulso}px ${VIDRO.acento}55` }} />
          </div>
          <div style={{ ...rotulo, left: FX + 4, top: FY + CH + 18, color: VIDRO.acento,
            ...deslize(f, { entra: F_FORK + 6, sai: F_SAI_FORK, de: "dir", dist: 60 }) }}>
            fork
          </div>
          <div style={{ position: "absolute", left: FX + 190, top: FY - 40,
            ...deslize(f, { entra: F_MODIFICOU - 4, sai: F_SAI_FORK, de: "dir", dist: 80 }) }}>
            <Pilula corpo={40}>modificou</Pilula>
          </div>
        </>
      ) : null}
    </AbsoluteFill>
  );
};

export const MotionLicencaApache: React.FC<LicencaApacheProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

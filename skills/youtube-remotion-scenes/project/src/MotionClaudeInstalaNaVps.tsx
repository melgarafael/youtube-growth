import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro, comAlfa } from "./vidro";

export const claudeInstalaNaVpsSchema = z.object({ durF: z.number(), transparent: z.boolean().optional() });
export type ClaudeInstalaNaVpsProps = z.infer<typeof claudeInstalaNaVpsSchema>;
export const claudeInstalaNaVpsDefaults: ClaudeInstalaNaVpsProps = { durF: 243 };

const F_ABRIR = 20;
const F_CLAUDE = 31;
const F_COMPUTADOR = 51;
const F_PEDIR = 71;
const F_INSTALACAO = 92;
const F_VPS = 132;
const F_PROPRIO = 156;
const F_TODAS = 186;
const F_INFORMACOES = 200;
const F_DA = 213;
const F_VPS2 = 221;

const NX = 110, NY = 230, NW = 660, NH = 420;
const SX = 1340, SY = 200, SW = 420, SH = 600;
const SELO: [number, number] = [NX + 510, NY + 250];
const P: [number, number][] = [[SELO[0] + 64, SELO[1]], [920, 330], [1120, 640], [SX, 500]];
const FEIXE = `M${P[0][0]} ${P[0][1]}C${P[1][0]} ${P[1][1]} ${P[2][0]} ${P[2][1]} ${P[3][0]} ${P[3][1]}`;
const noFeixe = (t: number): [number, number] => {
  const u = 1 - t, w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [0, 1].map((i) => w.reduce((s, wj, j) => s + wj * P[j][i], 0)) as [number, number];
};
const FICHAS = [
  { t: "IP", at: F_TODAS, slot: [NX + 44, NY + 196] },
  { t: "senha", at: F_INFORMACOES, slot: [NX + 44, NY + 266] },
  { t: "porta", at: F_DA, slot: [NX + 44, NY + 336] },
];
const FW = 220, FH = 52;
const A = VIDRO.acento, T = VIDRO.tinta, G = VIDRO.apagado;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const nome: React.CSSProperties = { fontFamily: SANS, fontWeight: 800, fontSize: 54, letterSpacing: -1, color: T, whiteSpace: "nowrap" };

const Aro: React.FC<{ o: number; raio?: number }> = ({ o, raio = 30 }) => (
  <div style={{ position: "absolute", inset: 0, borderRadius: raio, opacity: o, pointerEvents: "none",
    boxShadow: `inset 0 0 0 3px ${A}, 0 0 60px ${A}66` }} />
);

const Ficha: React.FC<{ t: string; x: number; y: number; o: number; ac: number }> = ({ t, x, y, o, ac }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <rect width={FW} height={FH} rx={FH / 2} fill="rgba(9,15,20,0.94)" stroke={A} strokeWidth={2.5}
      style={{ filter: `drop-shadow(0 0 ${6 + 16 * ac}px ${A})` }} />
    <circle cx={28} cy={FH / 2} r={8} fill={A} />
    <text x={50} y={FH / 2 + 1} dominantBaseline="central" fontFamily={SANS} fontWeight={700} fontSize={32} fill={T}>{t}</text>
    {t === "senha" ? [0, 1, 2, 3].map((k) => <circle key={k} cx={162 + k * 14} cy={FH / 2} r={4.5} fill={G} />) : null}
  </g>
);

const Conteudo: React.FC<ClaudeInstalaNaVpsProps> = () => {
  const f = useCurrentFrame();
  const on = (at: number, d = 12) => interpolate(f, [at, at + d], [0, 1], { ...clamp, easing: DESLIZE });
  const foco = (at: number, seg = 30) => interpolate(f - at, [0, 8, seg, seg + 24], [0, 1, 1, 0], clamp);
  const pisca = Math.floor(f / 8) % 2;

  const note = deslize(f, { entra: -10, dur: 20, de: "esq", dist: 160 });
  const noteAc = Math.max(foco(F_COMPUTADOR, 30), foco(F_ABRIR, 14) * 0.6);
  const selo = on(F_CLAUDE - 3, 10);
  const seloAc = Math.max(foco(F_PROPRIO, 26), foco(F_PEDIR, 16) * 0.6);
  const digita = interpolate(f, [F_PEDIR, F_INSTALACAO + 4], [0, 300], clamp);
  const feixe = interpolate(f, [F_INSTALACAO, F_VPS - 4], [0, 1], { ...clamp, easing: PASSEIO });
  const serv = deslize(f, { entra: F_INSTALACAO - 12, dur: 20, de: "dir", dist: 160 });
  const servAc = Math.max(foco(F_VPS, 26), foco(F_VPS2, 20));
  const instala = interpolate(f, [F_VPS, F_VPS + 40], [0, 1], { ...clamp, easing: PASSEIO });

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="claudeinstala" />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }} fill="none">
        <rect x={SX} y={SY} width={SW} height={SH} rx={30} stroke={G} strokeWidth={2.5} strokeDasharray="16 14"
          strokeDashoffset={-f * 0.6} opacity={0.35 * (1 - on(F_INSTALACAO - 6, 10))} />
      </svg>

      <div style={{ position: "absolute", left: NX, top: NY, width: NW, height: NH, transform: note.transform }}>
        <Vidro brilho={interpolate(f, [0, 28], [0, 1], { ...clamp, easing: DESLIZE })} densidade={0.74}
          style={{ opacity: Number(note.opacity), height: NH }}>
          <svg viewBox={`0 0 ${NW} ${NH}`} width={NW} height={NH} style={{ display: "block" }} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={`M0 66H${NW}`} stroke={G} strokeWidth={2.5} opacity={0.4} />
            {[0, 1, 2].map((i) => <circle key={i} cx={42 + i * 36} cy={33} r={9} fill={i === 0 && f >= F_ABRIR ? A : G} opacity={0.7} />)}
            <path d="M40 112l22 17l-22 17" stroke={A} strokeWidth={6} />
            <rect x={86} y={118} height={22} rx={6} fill={T} opacity={0.85} width={digita} />
            <rect x={94 + digita} y={110} width={18} height={38} fill={A} opacity={pisca} />
          </svg>
        </Vidro>
        <Aro o={Number(note.opacity) * noteAc} />
        <svg viewBox="0 0 800 60" width={800} height={60} style={{ position: "absolute", left: -70, top: NH + 6, opacity: Number(note.opacity) }}>
          <path d="M40 4H760L796 44a8 8 0 0 1 -8 12H12a8 8 0 0 1 -8 -12Z" fill={comAlfa(VIDRO.bg2, 0.8)} stroke={G} strokeWidth={3} />
          <path d="M330 30H470" stroke={G} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
        </svg>
        <div style={{ ...nome, position: "absolute", left: 0, top: NH + 84, textShadow: `0 0 ${30 * noteAc}px ${A}`,
          ...deslize(f, { entra: F_COMPUTADOR - 4, dur: 14, de: "baixo", dist: 30 }) }}>seu computador</div>
      </div>

      <div style={{ position: "absolute", left: SX, top: SY, width: SW, height: SH, transform: serv.transform }}>
        <Vidro brilho={interpolate(f, [F_VPS, F_VPS + 28], [0, 1], { ...clamp, easing: DESLIZE }) % 1} densidade={0.7}
          style={{ opacity: Number(serv.opacity), height: SH }}>
          <svg viewBox={`0 0 ${SW} ${SH}`} width={SW} height={SH} style={{ display: "block" }} fill="none" strokeLinecap="round">
            {[0, 1, 2, 3].map((i) => (
              <g key={i} transform={`translate(34 ${36 + i * 136})`}>
                <rect width={SW - 68} height={110} rx={18} fill="rgba(255,255,255,0.05)" stroke={G} strokeWidth={2.5} opacity={0.8} />
                {[0, 1, 2].map((j) => (
                  <circle key={j} cx={40 + j * 38} cy={55} r={10} fill={j === 0 ? A : T}
                    opacity={(0.25 + 0.75 * Math.abs(Math.sin(f / (5 + j + i) + i * 1.9 + j))) * (f >= F_VPS ? 1 : 0.35)} />
                ))}
                <rect x={170} y={46} width={SW - 68 - 200} height={18} rx={9} fill={T} opacity={0.12} />
                <rect x={170} y={46} height={18} rx={9} fill={A}
                  width={(SW - 68 - 200) * Math.min(1, Math.max(0, instala * 1.6 - i * 0.2))} />
              </g>
            ))}
          </svg>
        </Vidro>
        <Aro o={Number(serv.opacity) * servAc} />
        <div style={{ ...nome, position: "absolute", left: 0, right: 0, top: SH + 30, textAlign: "center", textShadow: `0 0 ${30 * servAc}px ${A}`,
          ...deslize(f, { entra: F_VPS - 4, dur: 14, de: "baixo", dist: 30 }) }}>sua VPS</div>
      </div>

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }} fill="none" strokeLinecap="round">
        <path d={FEIXE} stroke={A} strokeWidth={16} opacity={0.15 * feixe} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - feixe} />
        <path d={FEIXE} stroke={A} strokeWidth={5} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - feixe} />
        {feixe > 0 && feixe < 1 ? <circle cx={noFeixe(feixe)[0]} cy={noFeixe(feixe)[1]} r={14} fill={A} /> : null}
        {feixe >= 1 && f < F_TODAS - 6
          ? [0, 1, 2].map((i) => {
              const t = (f * 0.03 + i / 3) % 1;
              const [x, y] = noFeixe(t);
              return <circle key={i} cx={x} cy={y} r={10} fill={T} opacity={Math.sin(t * Math.PI)} style={{ filter: `drop-shadow(0 0 10px ${A})` }} />;
            })
          : null}

        <g transform={`translate(${SELO[0]} ${SELO[1]}) scale(${0.85 + 0.15 * selo + 0.06 * seloAc})`} opacity={selo}>
          <circle r={62} fill={A} fillOpacity={0.16} stroke={A} strokeWidth={4} strokeDasharray="48 18" transform={`rotate(${f * 1.4})`}
            style={{ filter: `drop-shadow(0 0 ${8 + 24 * seloAc}px ${A})` }} />
          <circle r={30} fill={A} opacity={0.8 + 0.2 * Math.sin(f / 5)} />
          <path d="M-12 -10L0 0L-12 10M4 12H16" stroke="#03161A" strokeWidth={5} strokeLinejoin="round" />
        </g>
        <text x={SELO[0]} y={SELO[1] + 118} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={44} fill={A} opacity={selo}>Claude</text>

        {FICHAS.map((c, k) => {
          const u = interpolate(f, [c.at - 4, c.at + 22], [0, 1], { ...clamp, easing: PASSEIO });
          if (u <= 0) return null;
          let x: number, y: number;
          if (u < 0.72) {
            const [bx, by] = noFeixe(1 - u / 0.72);
            x = bx - FW / 2; y = by - FH / 2;
          } else {
            const v = (u - 0.72) / 0.28;
            const [bx, by] = noFeixe(0);
            x = lerp(bx - FW / 2, c.slot[0], v); y = lerp(by - FH / 2, c.slot[1], v);
          }
          const pousou = on(c.at + 20, 8);
          const ac = Math.max(1 - pousou * 0.6, foco(F_VPS2 + k * 2, 14));
          return <Ficha key={k} t={c.t} x={x} y={y} o={Math.min(1, u * 6)} ac={ac} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const MotionClaudeInstalaNaVps: React.FC<ClaudeInstalaNaVpsProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

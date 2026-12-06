import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Rotulo, SANS, VIDRO, Vidro } from "./vidro";

export const suporteNosComentariosSchema = z.object({ durF: z.number() });
export type SuporteNosComentariosProps = z.infer<typeof suporteNosComentariosSchema>;
export const suporteNosComentariosDefaults: SuporteNosComentariosProps = { durF: 375 };

const F_DUVIDAS = 33, F_IA = 75, F_REPO = 104, F_ARTEFATO = 174, F_TRANSCR = 194, F_CONTEXTO = 230,
  F_SUPORTE = 272, F_COMENTARIOS = 328;

type Pt = [number, number];
type Bz = [Pt, Pt, Pt, Pt];
const BW = 520, BH = 230;
const C1: Pt = [110, 270], C2: Pt = [200, 560];
const NX = 890, NY = 420, NS = 240;
const FW = 420, FH = 190, FX = 1400;
const FONTES = [
  { rot: "repositório", y: 150, ny: 495, entra: F_REPO - 4, ate: F_ARTEFATO - 6 },
  { rot: "artefato", y: 445, ny: 540, entra: F_ARTEFATO - 4, ate: F_TRANSCR - 6 },
  { rot: "transcrição", y: 740, ny: 585, entra: F_TRANSCR - 4, ate: F_CONTEXTO - 6 },
] as const;
const fioFonte = (y: number, ny: number): Bz => [[FX, y + FH / 2], [1265, y + FH / 2], [1265, ny], [NX + NS, ny]];
const FIO_PERGUNTA: Bz = [[C1[0] + BW, 385], [760, 385], [760, 520], [NX, 520]];
const FIO_RESPOSTA: Bz = [[NX, 585], [800, 585], [800, 675], [C2[0] + BW, 675]];

const bz = (t: number, [a, b, c, d]: Bz): Pt => {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]];
};
const dPath = ([a, b, c, d]: Bz) => `M ${a[0]} ${a[1]} C ${b[0]} ${b[1]}, ${c[0]} ${c[1]}, ${d[0]} ${d[1]}`;
const sobe = (f: number, at: number, d = 12) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });

const vez = (f: number, de: number, ate: number) => interpolate(f, [de, de + 8, ate, ate + 14], [0, 1, 1, 0], clamp);

const Cartao: React.FC<{ x: number; y: number; w: number; h: number; st: React.CSSProperties; op: number; aceso: number;
  brilho?: number; children: React.ReactNode }> = ({ x, y, w, h, st, op, aceso, brilho, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: st.transform }}>
    <Vidro densidade={0.8} brilho={brilho} style={{ opacity: Number(st.opacity) * op, height: h }}>{children}</Vidro>
    <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: Number(st.opacity) * aceso,
      boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 46px ${VIDRO.acento}55` }} />
  </div>
);

const Fio: React.FC<{ f: number; b: Bz; de: number; ate: number }> = ({ f, b, de, ate }) => {
  const desenha = interpolate(f, [de - 8, de + 6], [0, 1], { ...clamp, easing: PASSEIO });
  const t = interpolate(f, [de, ate], [0, 1], { ...clamp, easing: PASSEIO });
  const ativo = interpolate(f, [de - 4, de, ate, ate + 16], [0, 1, 1, 0], clamp);
  const [px, py] = bz(t, b);
  const lento = ((f - ate) * 0.012) % 1;
  const [lx, ly] = bz(Math.max(0, lento), b);
  return (
    <g>
      <path d={dPath(b)} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.4 * desenha} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - desenha} />
      <path d={dPath(b)} stroke={VIDRO.acento} strokeWidth={3.5} opacity={ativo} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} />
      {f >= de && f <= ate + 4 ? <circle cx={px} cy={py} r={11} fill={VIDRO.acento} style={{ filter: `drop-shadow(0 0 12px ${VIDRO.acento})` }} /> : null}
      {f > ate + 16 ? <circle cx={lx} cy={ly} r={6} fill={VIDRO.acento} opacity={0.75 * Math.sin(lento * Math.PI)} /> : null}
    </g>
  );
};

const Avatar: React.FC<{ cor: string }> = ({ cor }) => (
  <g stroke={cor} strokeWidth={3}>
    <circle cx={74} cy={84} r={38} />
    <circle cx={74} cy={74} r={12} />
    <path d="M 52 108 a 22 20 0 0 1 44 0" />
  </g>
);

const ICONES: React.FC<{ cor: string }>[] = [

  ({ cor }) => (
    <g stroke={cor} strokeWidth={3}>
      <path d="M 34 60 a 8 8 0 0 1 8 -8 h 28 l 12 14 h 42 a 8 8 0 0 1 8 8 v 56 a 8 8 0 0 1 -8 8 h -82 a 8 8 0 0 1 -8 -8 Z" />
      <path d="M 70 92 l -12 12 l 12 12 M 96 92 l 12 12 l -12 12" />
    </g>
  ),

  ({ cor }) => (
    <g stroke={cor} strokeWidth={3}>
      <path d="M 48 40 h 46 l 24 24 v 78 a 8 8 0 0 1 -8 8 h -62 a 8 8 0 0 1 -8 -8 v -94 a 8 8 0 0 1 8 -8 Z M 94 40 v 24 h 24" />
      <path d="M 58 90 h 46 M 58 108 h 46 M 58 126 h 28" />
    </g>
  ),

  ({ cor }) => (
    <g stroke={cor} strokeWidth={3}>
      <path d="M 38 84 v -12 M 52 84 v -30 M 66 84 v -18 M 80 84 v -40 M 94 84 v -22 M 108 84 v -34 M 122 84 v -14" />
      <rect x={32} y={104} width={98} height={40} rx={10} />
      <path d="M 46 124 h 34 M 92 124 h 24" />
    </g>
  ),
];

const Conteudo: React.FC<SuporteNosComentariosProps> = () => {
  const f = useCurrentFrame();
  const pulso = 0.5 + 0.5 * Math.sin(f / 9);

  const abre = interpolate(f, [F_REPO - 26, F_REPO + 4], [0, 1], { ...clamp, easing: PASSEIO });

  const stC = deslize(f, { entra: -12, de: "esq", dist: 150 });
  const thread = sobe(f, F_COMENTARIOS - 4, 14);
  const vezC = Math.max(vez(f, -8, F_IA - 10), thread);
  const interroga = sobe(f, F_DUVIDAS - 4, 14);

  const acordou = sobe(f, F_IA - 4, 14);
  const cheio = interpolate(f, [F_CONTEXTO - 4, F_CONTEXTO + 14], [0, 1], { ...clamp, easing: PASSEIO });
  const chegou = FONTES.map((s) => sobe(f, s.entra + 28, 10));
  const cx = NS / 2;

  const stR = deslize(f, { entra: F_SUPORTE - 4, de: "cima", dist: 90 });
  const check = interpolate(f, [F_SUPORTE + 10, F_SUPORTE + 26], [0, 1], { ...clamp, easing: PASSEIO });
  const linhasR = sobe(f, F_SUPORTE + 4, 22);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="suporte" />

      <div style={{ position: "absolute", inset: 0, transformOrigin: "620px 500px",
        transform: `translateX(${340 * (1 - abre)}px) scale(${1 + 0.14 * (1 - abre)})` }}>

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
        <Fio f={f} b={FIO_PERGUNTA} de={F_DUVIDAS + 8} ate={F_IA - 4} />
        {FONTES.map((s) => <Fio key={s.rot} f={f} b={fioFonte(s.y, s.ny)} de={s.entra + 10} ate={s.entra + 30} />)}
        <Fio f={f} b={FIO_RESPOSTA} de={F_SUPORTE - 18} ate={F_SUPORTE} />
        <path d={`M ${C1[0] + 46} ${C1[1] + BH + 8} V ${C2[1] + BH / 2 - 24} a 24 24 0 0 0 24 24 H ${C2[0] - 8}`}
              stroke={thread > 0 ? VIDRO.acento : VIDRO.apagado} strokeWidth={3} opacity={(0.5 + 0.5 * thread) * Number(stR.opacity)}
              style={{ filter: thread > 0 ? `drop-shadow(0 0 ${8 * thread + 6 * thread * pulso}px ${VIDRO.acento})` : undefined }} />
      </svg>

      <Cartao x={C1[0]} y={C1[1]} w={BW} h={BH} st={stC} op={0.55 + 0.45 * vezC} aceso={vezC * 0.9}
              brilho={interpolate(f, [0, 30], [0.2, 1], { ...clamp, easing: DESLIZE })}>
        <svg viewBox={`0 0 ${BW} ${BH}`} width={BW} height={BH} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
          <Avatar cor={VIDRO.tinta} />
          <path d={`M 140 70 h ${250 * sobe(f, 4, 20)}`} stroke={VIDRO.tinta} strokeWidth={10} opacity={0.85} />
          <path d={`M 140 108 h ${170 * sobe(f, 10, 20)}`} stroke={VIDRO.apagado} strokeWidth={10} opacity={0.6} />
          <path d={`M 48 172 h ${300 * sobe(f, 16, 20)}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.5} />
          <text x={452} y={132} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={120} fill={VIDRO.acento}
                opacity={interroga} transform={`translate(0 ${(1 - interroga) * 24})`}>?</text>
        </svg>
      </Cartao>

      <Cartao x={NX} y={NY} w={NS} h={NS} st={deslize(f, { entra: -8, de: "baixo", dist: 60 })} op={0.6 + 0.4 * acordou}
              aceso={Math.max(acordou * 0.55, cheio * (0.8 + 0.2 * pulso))}>
        <svg viewBox={`0 0 ${NS} ${NS}`} width={NS} height={NS} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
          <circle cx={cx} cy={cx} r={92 * cheio} fill={VIDRO.acento} opacity={0.22 * cheio * (0.75 + 0.25 * pulso)} />
          {chegou.map((a, i) => (
            <circle key={i} cx={cx} cy={cx} r={86} stroke={a > 0 ? VIDRO.acento : VIDRO.apagado} strokeWidth={a > 0 ? 5 : 3}
                    opacity={0.35 + 0.65 * a} pathLength={3} strokeDasharray="0.8 2.2" strokeDashoffset={-i - 0.1}
                    transform={`rotate(${-90 + f * 0.25} ${cx} ${cx})`} />
          ))}
          <path d={`M ${cx} ${cx - 54} Q ${cx + 8} ${cx - 8} ${cx + 54} ${cx} Q ${cx + 8} ${cx + 8} ${cx} ${cx + 54} Q ${cx - 8} ${cx + 8} ${cx - 54} ${cx} Q ${cx - 8} ${cx - 8} ${cx} ${cx - 54} Z`}
                stroke={acordou > 0 ? VIDRO.acento : VIDRO.tinta} strokeWidth={3.5} fill={VIDRO.acento} fillOpacity={cheio * 0.9}
                transform={`rotate(${Math.sin(f / 40) * 6} ${cx} ${cx}) scale(${1 + 0.04 * pulso * acordou})`} style={{ transformOrigin: `${cx}px ${cx}px` }} />
        </svg>
      </Cartao>

      {FONTES.map((s, i) => {
        const Icone = ICONES[i];
        const v = vez(f, s.entra, s.ate);
        const no = interpolate(f, [F_CONTEXTO - 4, F_CONTEXTO + 10, F_SUPORTE - 10, F_SUPORTE + 4], [0, 1, 1, 0], clamp);
        const a = Math.max(v, no * 0.7);
        return (
          <Cartao key={s.rot} x={FX} y={s.y} w={FW} h={FH} st={deslize(f, { entra: s.entra, de: "dir", dist: 150 })}
                  op={0.55 + 0.45 * a} aceso={a * 0.9} brilho={interpolate(f - s.entra, [0, 26], [0.2, 1], { ...clamp, easing: DESLIZE })}>
            <div style={{ display: "flex", alignItems: "center", height: FH }}>
              <svg viewBox="0 0 164 190" width={164} height={FH} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}>
                <Icone cor={a > 0.5 ? VIDRO.acento : VIDRO.tinta} />
              </svg>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 38, letterSpacing: -0.5, color: VIDRO.tinta, whiteSpace: "nowrap" }}>{s.rot}</div>
            </div>
          </Cartao>
        );
      })}

      <Cartao x={C2[0]} y={C2[1]} w={BW} h={BH} st={stR} op={1} aceso={0.75 + 0.25 * pulso}
              brilho={interpolate(f - F_SUPORTE, [0, 28], [0.2, 1], { ...clamp, easing: DESLIZE })}>
        <div style={{ position: "absolute", left: 132, top: 34 }}><Rotulo corpo={30}>suporte</Rotulo></div>
        <svg viewBox={`0 0 ${BW} ${BH}`} width={BW} height={BH} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
          <circle cx={74} cy={84} r={38} stroke={VIDRO.acento} strokeWidth={3} />
          <path d="M 74 60 Q 78 80 98 84 Q 78 88 74 108 Q 70 88 50 84 Q 70 80 74 60 Z" stroke={VIDRO.acento} strokeWidth={3} fill={VIDRO.acento} fillOpacity={0.5} />
          <path d={`M 140 112 h ${230 * linhasR}`} stroke={VIDRO.tinta} strokeWidth={10} opacity={0.85} />
          <path d={`M 140 150 h ${160 * linhasR}`} stroke={VIDRO.apagado} strokeWidth={10} opacity={0.6} />
          <path d={`M 48 196 h ${300 * linhasR}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.5} />
          <path d="M 416 132 l 26 28 l 48 -58" stroke={VIDRO.acento} strokeWidth={9} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - check}
                opacity={check > 0 ? 1 : 0} style={{ filter: `drop-shadow(0 0 10px ${VIDRO.acento})` }} />
        </svg>
      </Cartao>
      </div>
    </AbsoluteFill>
  );
};

export const MotionSuporteNosComentarios: React.FC<SuporteNosComentariosProps> = (p) => <Borrao amostras={5}><Conteudo {...p} /></Borrao>;

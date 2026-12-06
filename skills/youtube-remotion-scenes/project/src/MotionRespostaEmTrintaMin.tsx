import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const respostaEmTrintaMinSchema = z.object({ durF: z.number() });
export type RespostaEmTrintaMinProps = z.infer<typeof respostaEmTrintaMinSchema>;
export const respostaEmTrintaMinDefaults: RespostaEmTrintaMinProps = { durF: 400 };

const F_IA = 18, F_REPO = 81, F_CONTEXTO = 117, F_HIST = 159, F_RESPONDER = 214, F_AGIL = 244,
  F_30 = 285, F_MIN = 291, F_RESPOSTAS = 327, F_COMENTARIO = 367;

type Pt = [number, number];
type Bz = [Pt, Pt, Pt, Pt];
const BW = 520, BH = 230;
const C1: Pt = [110, 170], C2: Pt = [200, 640];
const NX = 890, NY = 250, NS = 240;
const FW = 460, FH = 190, FX = 1380;
const RX = 1010, RY = 760, RR = 108;
const FONTES = [
  { rot: ["repositórios"], y: 90, ny: 320, entra: F_REPO - 4, ate: F_CONTEXTO - 6 },
  { rot: ["contexto", "do vídeo"], y: 345, ny: 370, entra: F_CONTEXTO - 4, ate: F_HIST - 6 },
  { rot: ["histórico de", "comentários"], y: 600, ny: 420, entra: F_HIST - 4, ate: F_RESPONDER - 10 },
] as const;
const fioFonte = (y: number, ny: number): Bz => [[FX, y + FH / 2], [1255, y + FH / 2], [1255, ny], [NX + NS, ny]];
const FIO_PERGUNTA: Bz = [[C1[0] + BW, 285], [760, 285], [760, 370], [NX, 370]];
const FIO_DESCE: Bz = [[RX, NY + NS], [RX, 540], [RX, 600], [RX, RY - RR]];
const FIO_RESPOSTA: Bz = [[RX - RR, RY], [820, RY], [800, 755], [C2[0] + BW, 755]];

const bz = (t: number, [a, b, c, d]: Bz): Pt => {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]];
};
const dPath = ([a, b, c, d]: Bz) => `M ${a[0]} ${a[1]} C ${b[0]} ${b[1]}, ${c[0]} ${c[1]}, ${d[0]} ${d[1]}`;
const sobe = (f: number, at: number, d = 12) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });
const vez = (f: number, de: number, ate: number) => interpolate(f, [de, de + 8, ate, ate + 14], [0, 1, 1, 0], clamp);
const texto: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, whiteSpace: "nowrap",
  letterSpacing: -1, textShadow: "0 4px 18px #000C" };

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
      {f >= de && f <= ate + 4 ? <circle cx={px} cy={py} r={11} fill={VIDRO.acento} /> : null}
      {f > ate + 16 ? <circle cx={lx} cy={ly} r={6} fill={VIDRO.acento} opacity={0.75 * Math.sin(lento * Math.PI)} /> : null}
    </g>
  );
};

const ICONES: React.FC<{ cor: string }>[] = [

  ({ cor }) => (
    <g stroke={cor} strokeWidth={3}>
      <path d="M 34 60 a 8 8 0 0 1 8 -8 h 28 l 12 14 h 42 a 8 8 0 0 1 8 8 v 56 a 8 8 0 0 1 -8 8 h -82 a 8 8 0 0 1 -8 -8 Z" />
      <path d="M 70 92 l -12 12 l 12 12 M 96 92 l 12 12 l -12 12" />
    </g>
  ),

  ({ cor }) => (
    <g stroke={cor} strokeWidth={3}>
      <rect x={32} y={46} width={100} height={64} rx={10} />
      <path d="M 74 64 L 94 78 L 74 92 Z" />
      <path d="M 34 128 h 96 M 34 146 h 60" />
    </g>
  ),

  ({ cor }) => (
    <g stroke={cor} strokeWidth={3}>
      <path d="M 34 44 h 70 a 8 8 0 0 1 8 8 v 26 a 8 8 0 0 1 -8 8 h -44 l -12 10 v -10 h -14 a 8 8 0 0 1 -8 -8 v -26 a 8 8 0 0 1 8 -8 Z" />
      <path d="M 122 100 h 4 a 8 8 0 0 1 8 8 v 26 a 8 8 0 0 1 -8 8 h -10 v 10 l -12 -10 h -44 a 8 8 0 0 1 -8 -8 v -18" />
    </g>
  ),
];

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();
  const pulso = 0.5 + 0.5 * Math.sin(f / 9);
  const abre = interpolate(f, [F_REPO - 28, F_REPO + 4], [0, 1], { ...clamp, easing: PASSEIO });

  const sobeQuadro = interpolate(f, [F_RESPONDER - 10, F_AGIL - 4], [0, 1], { ...clamp, easing: PASSEIO });

  const stC = deslize(f, { entra: -14, de: "esq", dist: 150 });
  const thread = sobe(f, F_COMENTARIO - 4, 14);
  const vezC = Math.max(vez(f, -8, F_IA - 6), thread);

  const acordou = sobe(f, F_IA - 4, 14);
  const cheio = interpolate(f, [F_RESPONDER - 8, F_RESPONDER + 10], [0, 1], { ...clamp, easing: PASSEIO });
  const chegou = FONTES.map((s) => sobe(f, s.entra + 28, 10));
  const cx = NS / 2;

  const stRel = deslize(f, { entra: F_AGIL - 10, de: "baixo", dist: 80 });
  const corre = interpolate(f, [F_AGIL, F_MIN], [0, 1], { ...clamp, easing: PASSEIO });
  const ang = Math.max(0.5, 179.5 * corre);
  const fim: Pt = [Math.sin(ang * Math.PI / 180) * (RR - 22), -Math.cos(ang * Math.PI / 180) * (RR - 22)];
  const vezRel = vez(f, F_AGIL - 6, F_RESPOSTAS - 8);

  const stR = deslize(f, { entra: F_RESPOSTAS - 6, de: "dir", dist: 130 });
  const check = interpolate(f, [F_RESPOSTAS + 8, F_RESPOSTAS + 24], [0, 1], { ...clamp, easing: PASSEIO });
  const linhasR = sobe(f, F_RESPOSTAS + 2, 22);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="resposta30" />

      <div style={{ position: "absolute", inset: 0, transformOrigin: "620px 330px",
        transform: `translate(${340 * (1 - abre)}px, ${190 * (1 - abre) + 130 * abre * (1 - sobeQuadro)}px) scale(${1 + 0.35 * (1 - abre)})` }}>

        <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
          <Fio f={f} b={FIO_PERGUNTA} de={2} ate={F_IA} />
          {FONTES.map((s) => <Fio key={s.y} f={f} b={fioFonte(s.y, s.ny)} de={s.entra + 10} ate={s.entra + 30} />)}
          <Fio f={f} b={FIO_DESCE} de={F_RESPONDER + 2} ate={F_AGIL - 4} />
          <Fio f={f} b={FIO_RESPOSTA} de={F_RESPOSTAS - 22} ate={F_RESPOSTAS - 2} />
          <path d={`M ${C1[0] + 46} ${C1[1] + BH + 8} V ${C2[1] + BH / 2 - 24} a 24 24 0 0 0 24 24 H ${C2[0] - 8}`}
                stroke={thread > 0 ? VIDRO.acento : VIDRO.apagado} strokeWidth={3 + thread} opacity={(0.5 + 0.5 * thread) * Number(stR.opacity)} />

          <g transform={`translate(${RX} ${RY + (1 - Number(stRel.opacity)) * 50})`} opacity={Number(stRel.opacity) * (0.65 + 0.35 * vezRel)}>
            <circle r={RR} fill="rgba(9,15,20,0.94)" stroke={vezRel > 0.3 ? VIDRO.acento : VIDRO.apagado} strokeWidth={3.5} />
            <path d={`M 0 0 L 0 ${-(RR - 22)} A ${RR - 22} ${RR - 22} 0 0 1 ${fim[0]} ${fim[1]} Z`} fill={VIDRO.acento} opacity={0.3} />
            {Array.from({ length: 12 }, (_, i) => (
              <path key={i} d={`M 0 ${-(RR - 14)} V ${-(RR - (i % 3 === 0 ? 30 : 22))}`} stroke={VIDRO.tinta} strokeWidth={3} opacity={0.7}
                    transform={`rotate(${i * 30})`} />
            ))}
            <path d={`M 0 0 L ${fim[0]} ${fim[1]}`} stroke={VIDRO.acento} strokeWidth={6} />
            <path d="M 0 0 L 0 -46" stroke={VIDRO.tinta} strokeWidth={6} transform={`rotate(${-60 + 15 * corre + Math.sin(f / 30) * 1.5})`} />
            <circle r={8} fill={VIDRO.tinta} />
          </g>
        </svg>

        <Cartao x={C1[0]} y={C1[1]} w={BW} h={BH} st={stC} op={0.55 + 0.45 * vezC} aceso={vezC * 0.9}
                brilho={interpolate(f, [0, 30], [0.2, 1], { ...clamp, easing: DESLIZE })}>
          <svg viewBox={`0 0 ${BW} ${BH}`} width={BW} height={BH} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
            <g stroke={VIDRO.tinta} strokeWidth={3}>
              <circle cx={74} cy={84} r={38} />
              <circle cx={74} cy={74} r={12} />
              <path d="M 52 108 a 22 20 0 0 1 44 0" />
            </g>
            <path d="M 140 70 h 250" stroke={VIDRO.tinta} strokeWidth={10} opacity={0.85} />
            <path d="M 140 108 h 170" stroke={VIDRO.apagado} strokeWidth={10} opacity={0.6} />
            <path d="M 48 172 h 300" stroke={VIDRO.apagado} strokeWidth={3} opacity={0.5} />
            <text x={452} y={132} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={120} fill={VIDRO.acento}>?</text>
          </svg>
        </Cartao>

        <Cartao x={NX} y={NY} w={NS} h={NS} st={deslize(f, { entra: -10, de: "baixo", dist: 60 })} op={0.6 + 0.4 * acordou}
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
                  transform={`rotate(${Math.sin(f / 40) * 6} ${cx} ${cx})`} />
          </svg>
        </Cartao>

        {FONTES.map((s, i) => {
          const Icone = ICONES[i];
          const v = vez(f, s.entra, s.ate);
          return (
            <Cartao key={s.y} x={FX} y={s.y} w={FW} h={FH} st={deslize(f, { entra: s.entra, de: "dir", dist: 150 })}
                    op={0.55 + 0.45 * v} aceso={v * 0.9} brilho={interpolate(f - s.entra, [0, 26], [0.2, 1], { ...clamp, easing: DESLIZE })}>
              <div style={{ display: "flex", alignItems: "center", height: FH }}>
                <svg viewBox="0 0 164 190" width={164} height={FH} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}>
                  <Icone cor={v > 0.5 ? VIDRO.acento : VIDRO.tinta} />
                </svg>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 38, lineHeight: 1.15, letterSpacing: -0.5, color: VIDRO.tinta, whiteSpace: "nowrap" }}>
                  {s.rot.map((l) => <div key={l}>{l}</div>)}
                </div>
              </div>
            </Cartao>
          );
        })}

        <div style={{ ...texto, left: RX + RR + 36, top: RY - 104, fontSize: 136, lineHeight: 1, letterSpacing: -5, color: VIDRO.acento,
          textShadow: `0 0 40px ${VIDRO.acento}66, 0 4px 18px #000C`, ...deslize(f, { entra: F_30 - 4, de: "esq", dist: 60, dur: 16 }) }}>30</div>
        <div style={{ ...texto, left: RX + RR + 42, top: RY + 38, fontSize: 42, color: VIDRO.tinta,
          ...deslize(f, { entra: F_MIN - 4, de: "cima", dist: 24, dur: 14 }) }}>minutos</div>

        <Cartao x={C2[0]} y={C2[1]} w={BW} h={BH} st={stR} op={1} aceso={0.75 + 0.25 * pulso}
                brilho={interpolate(f - F_RESPOSTAS, [0, 28], [0.2, 1], { ...clamp, easing: DESLIZE })}>
          <svg viewBox={`0 0 ${BW} ${BH}`} width={BW} height={BH} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
            <circle cx={74} cy={84} r={38} stroke={VIDRO.acento} strokeWidth={3} />
            <path d="M 74 60 Q 78 80 98 84 Q 78 88 74 108 Q 70 88 50 84 Q 70 80 74 60 Z" stroke={VIDRO.acento} strokeWidth={3} fill={VIDRO.acento} fillOpacity={0.5} />
            <path d={`M 140 70 h ${230 * linhasR}`} stroke={VIDRO.tinta} strokeWidth={10} opacity={0.85} />
            <path d={`M 140 108 h ${160 * linhasR}`} stroke={VIDRO.apagado} strokeWidth={10} opacity={0.6} />
            <path d={`M 48 172 h ${300 * linhasR}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.5} />
            <path d="M 416 92 l 26 28 l 48 -58" stroke={VIDRO.acento} strokeWidth={9} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - check}
                  opacity={check > 0 ? 1 : 0} />
          </svg>
        </Cartao>
      </div>
    </AbsoluteFill>
  );
};

export const MotionRespostaEmTrintaMin: React.FC<RespostaEmTrintaMinProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const coletaFeedbackSchema = z.object({ durF: z.number() });
export type ColetaFeedbackProps = z.infer<typeof coletaFeedbackSchema>;
export const coletaFeedbackDefaults: ColetaFeedbackProps = { durF: 497 };

const F_FONTE = [42, 59, 77, 93];
const F_FEEDBACKS = 120, F_REDDIT2 = 239, F_FORUNS = 269, F_CRITICAS = 291, F_ELOGIOS = 316,
  F_RUIM = 402, F_BOA = 428, F_TRAZ = 441, F_DESENVOLVE = 465;

const AX = 800, AY = 515, AS = 200;
const FW = 320, FH = 110;
const FONTES = [
  { nome: "Reddit", x: 1400, y: 95 },
  { nome: "Twitter", x: 1500, y: 340 },
  { nome: "Instagram", x: 1500, y: 580 },
  { nome: "YouTube", x: 1400, y: 825 },
];
const SX = 110, SY = 560, SW = 460, SH = 400;
const PILHA = { critica: 136, elogio: 376, y: 190, dx: 100, dy: 78 };
const N = 12;
const NASCE = [116, 120, 124, 128, 132, 136, 140, 144, F_REDDIT2, 257, F_FORUNS, 277];

const sobe = (f: number, at: number, d = 12) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });
const anda = (f: number, at: number, d = 24) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: PASSEIO });
const vez = (f: number, de: number, ate: number) => interpolate(f, [de, de + 8, ate, ate + 14], [0, 1, 1, 0], clamp);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const polar = (r: number, graus: number): [number, number] => [AX + r * Math.cos(graus * Math.PI / 180), AY + r * Math.sin(graus * Math.PI / 180)];
const arco = (r: number, a0: number, a1: number) => {
  const [x0, y0] = polar(r, a0), [x1, y1] = polar(r, a1);
  return `M ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1}`;
};

const Cartao: React.FC<{ x: number; y: number; w: number; h: number; st: React.CSSProperties; op: number; aceso: number;
  brilho?: number; children: React.ReactNode }> = ({ x, y, w, h, st, op, aceso, brilho, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: st.transform }}>
    <Vidro densidade={0.8} brilho={brilho} style={{ opacity: Number(st.opacity) * op, height: h }}>{children}</Vidro>
    <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: Number(st.opacity) * aceso,
      boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 46px ${VIDRO.acento}55` }} />
  </div>
);

const Conteudo: React.FC<ColetaFeedbackProps> = () => {
  const f = useCurrentFrame();
  const pulso = 0.5 + 0.5 * Math.sin(f / 9);

  const varre = f < 110
    ? interpolate(f, [0, 20, 42, 59, 77, 93, 110], [-52, -46, -31, -11, 11, 31, 46], { ...clamp, easing: PASSEIO })
    : 46 * Math.cos((f - 110) / 22);
  const onda = (f % 54) / 54;

  const dentro = sobe(f, F_TRAZ - 4, 16);
  const vezSistema = Math.max(vez(f, -20, 30), dentro);

  const baloes = Array.from({ length: N }, (_, i) => {
    const critica = i % 2 === 0;
    const j = Math.floor(i / 2);
    const src = FONTES[i < 8 ? i % 4 : [0, 1, 2, 3][i - 8]];
    const viaja = anda(f, NASCE[i], 28);
    const ang = (i * 30 + f * 0.7) * Math.PI / 180;
    const orbita: [number, number] = [AX + 178 * Math.cos(ang), AY + 168 * Math.sin(ang)];
    const fSepara = (critica ? F_CRITICAS : F_ELOGIOS) - 4 + j * 3;
    const separa = anda(f, fSepara, 22);
    const slot: [number, number] = [(critica ? PILHA.critica : PILHA.elogio) + 42 + (j % 2) * PILHA.dx, PILHA.y + 30 + Math.floor(j / 2) * PILHA.dy];
    const fEntra = F_TRAZ - 2 + j * 3 + (critica ? 0 : 5);
    const entra = anda(f, fEntra, 20);
    const alvo: [number, number] = [SX + 200 + (j % 3) * 70, SY + 190 + (critica ? 0 : 70)];
    let x = mix(src.x, orbita[0], viaja), y = mix(src.y + FH / 2, orbita[1], viaja);
    x = mix(x, slot[0], separa); y = mix(y, slot[1], separa);
    x = mix(x, alvo[0], entra); y = mix(y, alvo[1], entra);

    const destaque = critica && j === 3 ? vez(f, F_RUIM - 4, F_BOA - 8) : !critica && j === 2 ? vez(f, F_BOA - 4, F_TRAZ - 6) : 0;
    const op = Math.min(1, viaja * 5) * (1 - entra) * (separa >= 1 && destaque === 0 && f > F_RUIM - 4 && f < F_TRAZ ? 0.6 : 1);
    return { i, x, y, critica, separa, destaque, op, escala: (0.7 + 0.3 * Math.min(1, viaja * 2)) * (1 + 0.4 * destaque) * (1 - 0.5 * entra) };
  });

  const rotuloPilha = (cor: string, at: number, x: number): React.CSSProperties => ({
    position: "absolute", left: x - 30, width: 250, top: 96, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 42,
    letterSpacing: -0.8, color: cor, whiteSpace: "nowrap", textShadow: "0 4px 18px #000C",
    ...deslize(f, { entra: at - 4, de: "cima", dist: 40 }),
    opacity: Number(deslize(f, { entra: at - 4, de: "cima", dist: 40 }).opacity) * (1 - 0.45 * anda(f, F_TRAZ + 14, 16)),
  });

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="coleta" />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
        {[300, 520, 740].map((r) => <path key={r} d={arco(r, -50, 50)} stroke={VIDRO.apagado} strokeWidth={2.5} opacity={0.22} />)}
        <path d={arco(120 + onda * 760, -50, 50)} stroke={VIDRO.acento} strokeWidth={3} opacity={0.5 * Math.sin(onda * Math.PI)} />
        <path d={`M ${AX} ${AY} L ${polar(880, varre - 9).join(" ")} A 880 880 0 0 1 ${polar(880, varre + 9).join(" ")} Z`} fill={VIDRO.acento} opacity={0.08} />
        <path d={`M ${AX} ${AY} L ${polar(880, varre).join(" ")}`} stroke={VIDRO.acento} strokeWidth={3} opacity={0.55} />
        {FONTES.map((s, i) => {
          const a = sobe(f, F_FONTE[i] + 2, 16);
          return <path key={s.nome} d={`M ${s.x} ${s.y + FH / 2} L ${AX + AS / 2 + 8} ${AY + (i - 1.5) * 26}`} stroke={VIDRO.apagado} strokeWidth={2.5}
                       opacity={0.3 * a} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - a} />;
        })}
        {[PILHA.critica, PILHA.elogio].map((px) => [0, 1, 2, 3, 4, 5].map((j) => (
          <rect key={`${px}-${j}`} x={px + (j % 2) * PILHA.dx} y={PILHA.y + Math.floor(j / 2) * PILHA.dy} width={84} height={60} rx={16}
                stroke={VIDRO.apagado} strokeWidth={2.5} strokeDasharray="6 8" opacity={0.3 * anda(f, F_TRAZ + 14, 16)} />
        )))}
        <path d={`M 345 ${PILHA.y + 3 * PILHA.dy + 6} V ${SY - 10}`} stroke={VIDRO.acento} strokeWidth={3} opacity={0.8 * dentro}
              strokeDasharray="10 12" strokeDashoffset={-f * 1.6} />
      </svg>

      <Cartao x={SX} y={SY} w={SW} h={SH} st={deslize(f, { entra: -14, de: "esq", dist: 150 })} op={0.55 + 0.45 * vezSistema}
              aceso={dentro * (0.8 + 0.2 * pulso)} brilho={interpolate(f, [0, 30], [0.2, 1], { ...clamp, easing: DESLIZE })}>
        <svg viewBox={`0 0 ${SW} ${SH}`} width={SW} height={SH} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
          {[34, 60, 86].map((cx) => <circle key={cx} cx={cx} cy={36} r={8} stroke={VIDRO.apagado} strokeWidth={3} />)}
          <path d={`M 0 70 H ${SW} M 120 70 V ${SH}`} stroke={VIDRO.apagado} strokeWidth={2.5} opacity={0.45} />
          {[110, 146, 182, 218].map((y, i) => <path key={y} d={`M 30 ${y} h ${i % 2 ? 44 : 62}`} stroke={VIDRO.apagado} strokeWidth={8} opacity={0.5} />)}
          {[0, 1, 2, 3, 4, 5].map((k) => {
            const bx = 146 + (k % 3) * 98, by = 96 + Math.floor(k / 3) * 144;
            if (k < 2) return <rect key={k} x={bx} y={by} width={82} height={124} rx={14} stroke={VIDRO.tinta} strokeWidth={3} opacity={0.7} />;
            const a = sobe(f, F_TRAZ + 14 + (k - 2) * 7, 16);
            return (
              <g key={k} opacity={Math.min(1, a * 3)} transform={`translate(0 ${(1 - a) * 26})`}>
                <rect x={bx} y={by} width={82} height={124} rx={14} stroke={VIDRO.acento} strokeWidth={3.5} fill={VIDRO.acento}
                      fillOpacity={0.2 + 0.14 * pulso} style={{ filter: `drop-shadow(0 0 10px ${VIDRO.acento}88)` }} />
                <path d={`M ${bx + 16} ${by + 30} h 50 M ${bx + 16} ${by + 54} h 30`} stroke={VIDRO.acento} strokeWidth={6} />
              </g>
            );
          })}
        </svg>
      </Cartao>

      <Cartao x={AX - AS / 2} y={AY - AS / 2} w={AS} h={AS} st={deslize(f, { entra: -8, de: "baixo", dist: 60 })} op={1} aceso={0.6 + 0.3 * pulso}>
        <svg viewBox="0 0 200 200" width={AS} height={AS} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
          <circle cx={100} cy={100} r={70} stroke={VIDRO.acento} strokeWidth={3} opacity={0.6} strokeDasharray="14 12" transform={`rotate(${f * 0.5} 100 100)`} />
          <path d="M 100 54 Q 107 93 146 100 Q 107 107 100 146 Q 93 107 54 100 Q 93 93 100 54 Z" stroke={VIDRO.acento} strokeWidth={3.5}
                fill={VIDRO.acento} fillOpacity={0.35 + 0.3 * pulso} />
        </svg>
      </Cartao>

      {FONTES.map((s, i) => {
        const de = F_FONTE[i] - 4;
        const emite = vez(f, F_FEEDBACKS - 6, 150) * 0.6;
        const volta = i === 0 ? vez(f, F_REDDIT2 - 4, 255) : vez(f, 255, F_CRITICAS - 8) * 0.6;
        const a = Math.max(vez(f, de, i < 3 ? F_FONTE[i + 1] - 6 : 110), emite, volta);
        return (
          <Cartao key={s.nome} x={s.x} y={s.y} w={FW} h={FH} st={deslize(f, { entra: de, de: "dir", dist: 150 })} op={0.55 + 0.45 * a} aceso={a * 0.9}
                  brilho={interpolate(f - de, [0, 26], [0.2, 1], { ...clamp, easing: DESLIZE })}>
            <div style={{ height: FH, display: "flex", alignItems: "center", gap: 22, paddingLeft: 34, fontFamily: SANS, fontWeight: 700, fontSize: 44,
              letterSpacing: -0.8, color: VIDRO.tinta }}>
              <span style={{ width: 16, height: 16, borderRadius: "50%", background: a > 0.3 ? VIDRO.acento : VIDRO.apagado,
                boxShadow: a > 0.3 ? `0 0 18px ${VIDRO.acento}` : undefined }} />
              {s.nome}
            </div>
          </Cartao>
        );
      })}

      <div style={rotuloPilha(VIDRO.perigo, F_CRITICAS, PILHA.critica)}>críticas</div>
      <div style={rotuloPilha(VIDRO.acento, F_ELOGIOS, PILHA.elogio)}>elogios</div>

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", inset: 0 }}>
        {baloes.map((b) => {
          const cor = b.critica ? VIDRO.perigo : VIDRO.acento;
          return b.op <= 0 ? null : (
            <g key={b.i} transform={`translate(${b.x} ${b.y}) scale(${b.escala})`} opacity={b.op}
               style={b.destaque > 0 ? { filter: `drop-shadow(0 0 ${18 * b.destaque}px ${cor})` } : undefined}>
              <path d="M -42 -14 a 16 16 0 0 1 16 -16 h 52 a 16 16 0 0 1 16 16 v 28 a 16 16 0 0 1 -16 16 h -40 l -16 14 v -14 h -12 Z"
                    fill="rgba(9,15,20,0.96)" stroke={b.separa > 0.5 ? cor : VIDRO.tinta} strokeWidth={3} transform="translate(0 0)" />
              {b.separa < 0.5 ? (
                <path d="M -24 -8 h 46 M -24 10 h 28" stroke={VIDRO.apagado} strokeWidth={6} opacity={1 - b.separa * 2} />
              ) : b.critica ? (
                <path d="M -12 -12 l 24 24 M 12 -12 l -24 24" stroke={cor} strokeWidth={6} opacity={b.separa * 2 - 1} />
              ) : (
                <path d="M -16 0 l 11 12 l 22 -24" stroke={cor} strokeWidth={6} opacity={b.separa * 2 - 1} />
              )}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const MotionColetaFeedback: React.FC<ColetaFeedbackProps> = (p) => <Borrao amostras={5}><Conteudo {...p} /></Borrao>;

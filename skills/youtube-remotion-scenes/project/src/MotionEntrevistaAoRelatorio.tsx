import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro, comAlfa } from "./vidro";

export const entrevistaAoRelatorioSchema = z.object({ durF: z.number() });
export type EntrevistaAoRelatorioProps = z.infer<typeof entrevistaAoRelatorioSchema>;
export const entrevistaAoRelatorioDefaults: EntrevistaAoRelatorioProps = { durF: 340 };

const F_ENTREVISTAR = 15, F_DECIDIR = 110, F_PRECISA = 148, F_INSTALAR = 190, F_CONECTAR = 209,
  F_PROVAR = 256, F_CADA = 270, F_RELATORIO = 309;
const BALOES = [-8, 30, 52, 68, 84];

const P = 150;
const GRADE: [number, number][] = [[560, 200], [740, 200], [920, 200], [1100, 200], [650, 380], [830, 380], [1010, 380]];
const DECIDIDAS = [0, 2, 5, 6];
const LAJE = { x: 530, y: 610, w: 750, h: 220 };
const vaga = (k: number): [number, number] => [560 + k * 180, 628];
const DOC = { x: 1480, y: 280, w: 320, h: 420 };

const rampa = (f: number, a: number, d = 8) => interpolate(f - a, [0, d], [0, 1], clamp);
const janela = (f: number, a: number, b: number) => Math.min(rampa(f, a - 4), 1 - rampa(f, b));
const assenta = (ativo: number) => 0.55 + 0.45 * ativo;
const rotulo: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, fontSize: 42, letterSpacing: -1,
  textAlign: "center", whiteSpace: "nowrap", textShadow: "0 4px 18px #000C" };
const anel = (op: number, raio: number): React.CSSProperties => ({ position: "absolute", inset: 0, borderRadius: raio, pointerEvents: "none",
  opacity: op, boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 34px ${VIDRO.acento}55` });

const Forma: React.FC<{ i: number; c: string }> = ({ i, c }) => {
  const s = { stroke: c, strokeWidth: 5, fill: c, fillOpacity: 0.14 };
  return [
    <circle key={0} cx={60} cy={60} r={26} {...s} />,
    <path key={1} d="M 60 30 L 90 84 H 30 Z" {...s} />,
    <rect key={2} x={34} y={34} width={52} height={52} rx={8} {...s} />,
    <path key={3} d="M 60 28 L 92 60 L 60 92 L 28 60 Z" {...s} />,
    <path key={4} d="M 30 44 H 90 M 30 60 H 90 M 30 76 H 70" {...s} />,
    <path key={5} d="M 60 28 L 88 44 V 76 L 60 92 L 32 76 V 44 Z" {...s} />,
    <path key={6} d="M 34 80 V 56 M 60 80 V 36 M 86 80 V 48" {...s} />,
  ][i];
};

const Conteudo: React.FC<EntrevistaAoRelatorioProps> = () => {
  const f = useCurrentFrame();
  const ativoEntrevista = janela(f, -10, F_DECIDIR - 6);

  const q = interpolate(f, [F_DECIDIR - 16, F_DECIDIR + 6], [0, 1], { ...clamp, easing: PASSEIO });
  const nBaloes = BALOES.reduce((n, en) => n + interpolate(f - en, [0, 15], [0, 1], { ...clamp, easing: DESLIZE }), 0);
  const falta = (BALOES.length - nBaloes) * (1 - q);
  const ativoDecidir = janela(f, F_DECIDIR - 4, F_INSTALAR - 6);
  const ativoInstalar = janela(f, F_INSTALAR - 4, F_CONECTAR - 4);
  const ativoConectar = janela(f, F_CONECTAR - 4, F_PROVAR - 4);
  const ativoProvar = janela(f, F_PROVAR - 4, F_RELATORIO - 12);
  const ativoRelatorio = rampa(f, F_RELATORIO - 13, 8);
  const laje = deslize(f, { entra: F_INSTALAR - 8, de: "baixo", dist: 90 });
  const barra = interpolate(f, [F_CONECTAR - 4, F_CONECTAR + 16], [0, 1], { ...clamp, easing: PASSEIO });
  const doc = deslize(f, { entra: F_RELATORIO - 13, de: "dir", dist: 150 });
  const fioDoc = interpolate(f, [F_RELATORIO - 13, F_RELATORIO + 3], [0, 1], { ...clamp, easing: PASSEIO });
  const fioGrade = interpolate(f, [F_DECIDIR - 6, F_DECIDIR + 10], [0, 1], { ...clamp, easing: PASSEIO });
  const etapa = (txt: string, cx: number, top: number, entra: number, ativo: number) => {
    const d = deslize(f, { entra, de: "baixo", dist: 30, dur: 15 });
    return (
      <div style={{ ...rotulo, left: cx - 200, width: 400, top, color: interpolateColors(ativo, [0, 1], [VIDRO.tinta, VIDRO.acento]),
        opacity: Number(d.opacity) * assenta(ativo), transform: d.transform }}>{txt}</div>
    );
  };

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="entrevistaaorelatorio" />

      <AbsoluteFill style={{ transformOrigin: "330px 500px", transform: `translate(${630 * (1 - q) - 70 * q}px, ${falta * 48}px) scale(${1.3 - 0.5 * q})`, opacity: assenta(ativoEntrevista) }}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", inset: 0 }}>
          <rect x={110} y={178} width={96} height={72} rx={16} stroke={VIDRO.acento} strokeWidth={5} fill="rgba(9,15,20,0.9)" />
          <circle cx={138} cy={214} r={9} fill={VIDRO.acento} />
          <path d="M 156 205 H 188 M 156 223 H 176" stroke={VIDRO.acento} strokeWidth={5} opacity={0.7} />
          <circle cx={510} cy={200} r={22} stroke={VIDRO.tinta} strokeWidth={5} />
          <path d="M 470 254 a 40 30 0 0 1 80 0" stroke={VIDRO.tinta} strokeWidth={5} />
          {BALOES.map((en, i) => {
            const a = interpolate(f - en, [0, 15], [0, 1], { ...clamp, easing: DESLIZE });
            if (a <= 0) return null;
            const pergunta = i % 2 === 0;
            const atual = i === BALOES.length - 1 || f < BALOES[i + 1] ? 1 : 0.6;
            const c = pergunta ? VIDRO.acento : VIDRO.tinta;
            const x = pergunta ? 110 : 270, y = 286 + i * 96 + (1 - a) * 40;
            const digita = interpolate(f - en, [4, 22], [0, 1], clamp);
            return (
              <g key={i} transform={`translate(${x} ${y})`} opacity={Math.min(1, a * 3) * atual}>
                <rect width={280} height={76} rx={24} stroke={c} strokeWidth={4} fill={pergunta ? comAlfa(VIDRO.acento, 0.10) : "rgba(9,15,20,0.85)"} />
                {pergunta ? <text x={30} y={55} fontFamily={SANS} fontWeight={800} fontSize={48} fill={c}>?</text> : null}
                <path d={`M ${pergunta ? 76 : 34} 30 h ${(pergunta ? 170 : 212) * digita}`} stroke={c} strokeWidth={6} opacity={0.75} />
                <path d={`M ${pergunta ? 76 : 34} 50 h ${(pergunta ? 110 : 140) * digita}`} stroke={c} strokeWidth={6} opacity={0.45} />
              </g>
            );
          })}
        </svg>
        {etapa("entrevistar", 330, 790 - falta * 96, F_ENTREVISTAR - 4, 1)}
      </AbsoluteFill>

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", inset: 0 }}>
        <path d="M 446 436 C 500 436, 500 350, 546 350" stroke={VIDRO.apagado} strokeWidth={3} opacity={0.7} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - fioGrade} />
        {fioGrade > 0.95 ? <circle cx={446 + 100 * ((f * 0.03) % 1)} cy={436 - 86 * Math.min(1, Math.max(0, ((f * 0.03) % 1) * 2 - 0.5))} r={7} fill={VIDRO.acento} opacity={0.9} /> : null}
        <rect x={DOC.x} y={DOC.y} width={DOC.w} height={DOC.h} rx={30} stroke={VIDRO.apagado} strokeWidth={3} strokeDasharray="14 14"
              strokeDashoffset={-f * 0.6} opacity={0.6 * rampa(f, F_DECIDIR - 4, 12) * (1 - ativoRelatorio)} />
        {[0, 1, 2, 3].map((j) => (
          <path key={j} d={`M ${DOC.x + 44} ${DOC.y + 150 + j * 68} h ${DOC.w - 88}`} stroke={VIDRO.apagado} strokeWidth={3} strokeDasharray="10 14"
                opacity={0.35 * rampa(f, F_DECIDIR + j * 3, 12) * (1 - ativoRelatorio)} />
        ))}
        <path d={`M ${LAJE.x + LAJE.w} 720 C 1390 720, 1380 490, ${DOC.x} 490`} stroke={VIDRO.acento} strokeWidth={3} opacity={0.8} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - fioDoc} />
      </svg>
      <div style={{ position: "absolute", left: LAJE.x, top: LAJE.y, width: LAJE.w, height: LAJE.h, transform: laje.transform }}>
        <Vidro densidade={0.7} style={{ height: LAJE.h, opacity: Number(laje.opacity) }} />
        <div style={anel(Number(laje.opacity) * (0.25 + 0.75 * Math.max(ativoInstalar, ativoConectar)), 30)} />
      </div>

      {GRADE.map(([gx, gy], i) => {
        const k = DECIDIDAS.indexOf(i);
        const e = deslize(f, { entra: F_DECIDIR - 6 + i * 3, de: "cima", dist: 70 });
        const acesa = k < 0 ? 0 : rampa(f, F_PRECISA - 6 + k * 4, 8);
        const fora = k < 0 ? rampa(f, F_PRECISA - 2, 14) : 0;
        const m = k < 0 ? 0 : interpolate(f - (F_INSTALAR - 4 + k * 4), [0, 20], [0, 1], { ...clamp, easing: PASSEIO });
        const [vx, vy] = k < 0 ? [gx, gy] : vaga(k);
        const c = interpolateColors(acesa, [0, 1], [VIDRO.tinta, VIDRO.acento]);
        const check = k < 0 ? 0 : interpolate(f - (F_CADA - 6 + k * 6), [0, 12], [0, 1], { ...clamp, easing: DESLIZE });
        return (
          <div key={i} style={{ position: "absolute", left: gx + (vx - gx) * m, top: gy + (vy - gy) * m, width: P, height: P, transform: e.transform }}>
            <Vidro raio={22} densidade={0.82} style={{ height: P, opacity: Number(e.opacity) * (1 - 0.7 * fora) }}>
              <svg viewBox="0 0 120 120" width={P} height={P} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
                <Forma i={i} c={c} />
              </svg>
            </Vidro>
            <div style={anel(acesa, 22)} />
            {check > 0 ? (
              <svg viewBox="0 0 60 60" width={60} height={60} fill="none" strokeLinecap="round" strokeLinejoin="round"
                   style={{ position: "absolute", right: -22, top: -22, opacity: Math.min(1, check * 3), transform: `scale(${0.6 + 0.4 * check})` }}>
                <circle cx={30} cy={30} r={26} fill={VIDRO.acento} />
                <path d="M 18 31 L 27 40 L 43 21" stroke="#03161A" strokeWidth={7} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - check} />
              </svg>
            ) : null}
          </div>
        );
      })}
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", inset: 0 }}>
        <g opacity={assenta(Math.max(ativoConectar, ativoProvar * 0.6))}>
          <path d={`M ${vaga(0)[0] + P / 2} 806 H ${vaga(3)[0] + P / 2}`} stroke={VIDRO.acento} strokeWidth={4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - barra} />
          {DECIDIDAS.map((_, k) => (
            <path key={k} d={`M ${vaga(k)[0] + P / 2} 806 V 782`} stroke={VIDRO.acento} strokeWidth={4} opacity={rampa(f, F_CONECTAR + k * 4, 6)} />
          ))}
          {barra > 0.95 ? [0, 1].map((i) => (
            <circle key={i} cx={vaga(0)[0] + P / 2 + 540 * ((f * 0.018 + i / 2) % 1)} cy={806} r={8} fill={VIDRO.tinta} />
          )) : null}
        </g>
      </svg>
      {etapa("decidir", 905, 112, F_DECIDIR - 4, ativoDecidir)}
      {etapa("instalar", 690, 850, F_INSTALAR - 4, ativoInstalar)}
      {etapa("conectar", 905, 850, F_CONECTAR - 4, ativoConectar)}
      {etapa("provar", 1120, 850, F_PROVAR - 4, ativoProvar)}

      <div style={{ position: "absolute", left: DOC.x, top: DOC.y, width: DOC.w, height: DOC.h, transform: doc.transform }}>
        <Vidro densidade={0.82} brilho={interpolate(f, [F_RELATORIO - 13, F_RELATORIO + 13], [0.1, 1], { ...clamp, easing: DESLIZE })}
               style={{ height: DOC.h, opacity: Number(doc.opacity) }}>
          <svg viewBox="0 0 320 420" width={DOC.w} height={DOC.h} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
            <path d="M 40 58 H 190" stroke={VIDRO.tinta} strokeWidth={10} />
            <path d="M 40 96 H 280" stroke={VIDRO.apagado} strokeWidth={3} opacity={0.4} />
            {DECIDIDAS.map((_, j) => {
              const a = interpolate(f - (F_RELATORIO - 6 + j * 5), [0, 12], [0, 1], { ...clamp, easing: DESLIZE });
              const y = 150 + j * 68;
              return (
                <g key={j} opacity={Math.min(1, a * 3)}>
                  <circle cx={62} cy={y} r={20} fill={VIDRO.acento} />
                  <path d={`M 52 ${y + 1} L 59 ${y + 8} L 72 ${y - 8}`} stroke="#03161A" strokeWidth={6} />
                  <path d={`M 104 ${y} h ${(150 - (j % 2) * 40) * a}`} stroke={VIDRO.tinta} strokeWidth={7} opacity={0.7} />
                </g>
              );
            })}
            <path d={`M 40 ${392 - 0} h ${240 * ((f % 60) / 60)}`} stroke={VIDRO.acento} strokeWidth={3} opacity={0.5} />
          </svg>
        </Vidro>
        <div style={anel(Number(doc.opacity) * ativoRelatorio, 30)} />
      </div>
      {etapa("relatório", DOC.x + DOC.w / 2, DOC.y + DOC.h + 24, F_RELATORIO - 4, ativoRelatorio)}
    </AbsoluteFill>
  );
};

export const MotionEntrevistaAoRelatorio: React.FC<EntrevistaAoRelatorioProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

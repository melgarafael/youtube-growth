import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, MONO, PASSEIO, Rotulo, SANS, VIDRO, Vidro } from "./vidro";

export const atalhosDoTerminalSchema = z.object({ durF: z.number() });
export type AtalhosDoTerminalProps = z.infer<typeof atalhosDoTerminalSchema>;
export const atalhosDoTerminalDefaults: AtalhosDoTerminalProps = { durF: 319 };

const F_TERMINAL = 23, F_WINDOWS = 36, F_SIMBOLO = 61, F_SIMB_WIN = 72, F_DIGITA = 85, F_POWERSHELL = 93, F_ABRE = 116,
  F_MAC = 170, F_COMMAND = 182, F_ESPACO = 198, F_DIGITA2 = 223, F_TERMINAL2 = 231,
  F_LINUX = 261, F_CTRL = 280, F_ALT = 284, F_T = 291;

const CHEGA = [F_ABRE + 16, F_TERMINAL2 + 24, F_T + 20];

type Pt = [number, number];
type Bz = [Pt, Pt, Pt, Pt];
const TW = 700, TH = 300, TX = 610, TY = 56;
const CW = 540, CH = 470, CY = 512;
const CX = [90, 690, 1290];
const FIOS: Bz[] = [
  [[CX[0] + CW / 2, CY], [CX[0] + CW / 2, 400], [760, 470], [760, TY + TH]],
  [[CX[1] + CW / 2, CY], [CX[1] + CW / 2, 460], [960, 420], [960, TY + TH]],
  [[CX[2] + CW / 2, CY], [CX[2] + CW / 2, 400], [1160, 470], [1160, TY + TH]],
];

const bz = (t: number, [a, b, c, d]: Bz): Pt => {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]];
};
const dPath = ([a, b, c, d]: Bz) => `M ${a[0]} ${a[1]} C ${b[0]} ${b[1]}, ${c[0]} ${c[1]}, ${d[0]} ${d[1]}`;
const sobe = (f: number, at: number, d = 12) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });
const vez = (f: number, de: number, ate: number) => interpolate(f, [de, de + 8, ate, ate + 14], [0, 1, 1, 0], clamp);

const aperta = (f: number, at: number) => interpolate(f, [at - 3, at + 2, at + 11, at + 20], [0, 1, 1, 0], { ...clamp, easing: PASSEIO });

const Fio: React.FC<{ f: number; b: Bz; de: number; ate: number }> = ({ f, b, de, ate }) => {
  const desenha = interpolate(f, [de - 10, de + 4], [0, 1], { ...clamp, easing: PASSEIO });
  const t = interpolate(f, [de, ate], [0, 1], { ...clamp, easing: PASSEIO });
  const ativo = interpolate(f, [de - 4, de, ate, ate + 16], [0, 1, 1, 0], clamp);
  const [px, py] = bz(t, b);
  const lento = ((f - ate) * 0.014) % 1;
  const [lx, ly] = bz(Math.max(0, lento), b);
  return (
    <g>
      <path d={dPath(b)} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.4 * desenha} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - desenha} />
      <path d={dPath(b)} stroke={VIDRO.acento} strokeWidth={3.5} opacity={ativo} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} />
      {f >= de && f <= ate + 3 ? <circle cx={px} cy={py} r={11} fill={VIDRO.acento} style={{ filter: `drop-shadow(0 0 12px ${VIDRO.acento})` }} /> : null}
      {f > ate + 16 ? <circle cx={lx} cy={ly} r={6} fill={VIDRO.acento} opacity={0.75 * Math.sin(lento * Math.PI)} /> : null}
    </g>
  );
};

const Tecla: React.FC<{ f: number; x: number; y: number; w: number; h: number; entra: number; at: number; op: number;
  children: React.ReactNode }> = ({ f, x, y, w, h, entra, at, op, children }) => {
  const st = deslize(f, { entra, de: "baixo", dist: 50, dur: 15 });
  const p = aperta(f, at);
  const dito = sobe(f, at - 3, 8);
  const o = Number(st.opacity) * op;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: st.transform }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 12, height: h, borderRadius: 24, opacity: o,
        background: "rgba(3,8,12,0.75)", boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,0.14)" }} />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${p * 10}px)` }}>
        <Vidro raio={24} densidade={0.72} style={{ height: h, opacity: o }}>
          <div style={{ height: h, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 700,
            fontSize: 38, letterSpacing: -0.5, color: dito > 0.5 ? VIDRO.acento : VIDRO.tinta, whiteSpace: "nowrap" }}>{children}</div>
        </Vidro>
        <div style={{ position: "absolute", inset: 0, borderRadius: 24, pointerEvents: "none", opacity: o * Math.max(p, dito * 0.45),
          boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${20 + 26 * p}px ${VIDRO.acento}66` }} />
      </div>
    </div>
  );
};

const Busca: React.FC<{ f: number; entra: number; de: number; ate: number; texto: string; op: number }> = ({ f, entra, de, ate, texto, op }) => {
  const st = deslize(f, { entra, de: "baixo", dist: 50, dur: 15 });
  const n = Math.round(interpolate(f, [de, ate], [0, texto.length], clamp));
  const ativo = f >= de - 2 && f < ate + 30;
  const pisca = Math.floor(f / 8) % 2 === 0 || (f >= de && f <= ate);
  return (
    <div style={{ position: "absolute", left: 36, top: 336, width: CW - 72, height: 96, borderRadius: 48, transform: st.transform,
      opacity: Number(st.opacity) * op, background: "rgba(255,255,255,0.06)", display: "flex", alignItems: "center",
      boxShadow: `inset 0 0 0 2.5px ${ativo ? VIDRO.acento : "rgba(169,187,196,0.55)"}` }}>
      <svg viewBox="0 0 96 96" width={96} height={96} fill="none" strokeLinecap="round" style={{ flex: "none" }}>
        <circle cx={46} cy={45} r={15} stroke={VIDRO.apagado} strokeWidth={3} />
        <path d="M 57 56 l 12 12" stroke={VIDRO.apagado} strokeWidth={3} />
      </svg>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 42, letterSpacing: -0.5, color: VIDRO.tinta, whiteSpace: "nowrap" }}>{texto.slice(0, n)}</div>
      <div style={{ width: 4, height: 46, marginLeft: 6, borderRadius: 2, background: VIDRO.acento, opacity: pisca ? 1 : 0 }} />
    </div>
  );
};

const Coluna: React.FC<{ f: number; i: number; nome: string; entra: number; ate: number; children: (op: number) => React.ReactNode }> = ({
  f, i, nome, entra, ate, children }) => {
  const st = deslize(f, { entra, de: "baixo", dist: 130 });
  const v = vez(f, entra, ate);
  const op = 0.55 + 0.45 * v;
  const o = Number(st.opacity);
  return (
    <div style={{ position: "absolute", left: CX[i], top: CY, width: CW, height: CH, transform: st.transform }}>
      <Vidro densidade={0.8} brilho={interpolate(f - entra, [0, 26], [0.2, 1], { ...clamp, easing: DESLIZE })} style={{ height: CH, opacity: o * op }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: o * v * 0.9,
        boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 46px ${VIDRO.acento}55` }} />
      <div style={{ position: "absolute", left: 40, top: 34, display: "flex", alignItems: "center", gap: 16, opacity: o * op,
        fontFamily: SANS, fontWeight: 800, fontSize: 50, letterSpacing: -1, color: VIDRO.tinta }}>
        <span style={{ width: 16, height: 16, borderRadius: 8, background: v > 0.3 ? VIDRO.acento : VIDRO.apagado,
          boxShadow: v > 0.3 ? `0 0 18px ${VIDRO.acento}` : undefined }} />
        {nome}
      </div>
      {children(o * op)}
    </div>
  );
};

const Conteudo: React.FC<AtalhosDoTerminalProps> = () => {
  const f = useCurrentFrame();
  const pulso = 0.5 + 0.5 * Math.sin(f / 9);
  const abre = interpolate(f, [F_WINDOWS - 20, F_WINDOWS + 8], [0, 1], { ...clamp, easing: PASSEIO });

  const passo = (at: number) => interpolate(f, [at - 18, at + 14], [0, 1], { ...clamp, easing: PASSEIO });
  const camX = abre * (300 - 150 * passo(F_MAC) - 150 * passo(F_LINUX));

  const stT = deslize(f, { entra: -12, de: "cima", dist: 90 });
  const chegou = CHEGA.map((c) => sobe(f, c - 2, 10));
  const clarao = Math.max(...CHEGA.map((c) => interpolate(f, [c - 2, c + 5, c + 30, c + 46], [0, 1, 1, 0.4], clamp)));
  const acesoT = Math.max(vez(f, -8, F_WINDOWS - 8), clarao, sobe(f, CHEGA[2], 10) * (0.8 + 0.2 * pulso));
  const cursor = Math.floor(f / 10) % 2 === 0;

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="atalhos" />

      <div style={{ position: "absolute", inset: 0, transformOrigin: "960px 200px",
        transform: `translate(${camX}px, ${230 * (1 - abre)}px) scale(${1 + 0.55 * (1 - abre)})` }}>

        <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
          {FIOS.map((b, i) => <Fio key={i} f={f} b={b} de={CHEGA[i] - 16} ate={CHEGA[i]} />)}
        </svg>

        <div style={{ position: "absolute", left: TX, top: TY, width: TW, height: TH, transform: stT.transform }}>
          <Vidro densidade={0.86} brilho={interpolate(f, [0, 30], [0.2, 1], { ...clamp, easing: DESLIZE })}
                 style={{ height: TH, opacity: Number(stT.opacity) }}>
            <div style={{ position: "absolute", right: 34, top: 22, opacity: sobe(f, F_TERMINAL - 4, 12) }}><Rotulo corpo={30}>terminal</Rotulo></div>
            <svg viewBox={`0 0 ${TW} ${TH}`} width={TW} height={TH} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
              {[0, 1, 2].map((i) => <circle key={i} cx={44 + i * 34} cy={40} r={10} stroke={VIDRO.apagado} strokeWidth={2.5} opacity={0.7} />)}
              <path d={`M 0 76 H ${TW}`} stroke="rgba(255,255,255,0.14)" strokeWidth={2} />
              {chegou.map((a, i) => (
                <g key={i} opacity={a}>
                  <path d={`M 44 ${116 + i * 40} l 12 10 l -12 10`} stroke={VIDRO.acento} strokeWidth={3.5} />
                  <path d={`M 76 ${126 + i * 40} h ${[250, 190, 150][i] * a}`} stroke={VIDRO.tinta} strokeWidth={9} opacity={0.75} />
                </g>
              ))}
            </svg>
            <div style={{ position: "absolute", left: 38, top: 92 + 40 * (chegou[0] + chegou[1] + chegou[2]) + 36 * (1 - chegou[0]),
              fontFamily: MONO, fontWeight: 500, fontSize: 64 - 16 * chegou[0], lineHeight: 1, color: VIDRO.acento, whiteSpace: "nowrap",
              textShadow: `0 0 ${14 + 14 * acesoT}px ${VIDRO.acento}88` }}>
              {">"}<span style={{ opacity: cursor ? 1 : 0.15 }}>_</span>
            </div>
          </Vidro>
          <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: Number(stT.opacity) * acesoT,
            boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${50 + 40 * clarao}px ${VIDRO.acento}66` }} />
        </div>

        <Coluna f={f} i={0} nome="Windows" entra={F_WINDOWS - 4} ate={F_MAC - 12}>
          {(op) => (
            <>
              <Tecla f={f} x={(CW - 160) / 2} y={132} w={160} h={160} entra={F_SIMBOLO - 4} at={F_SIMB_WIN} op={op}>
                <svg viewBox="0 0 80 80" width={84} height={84} fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinejoin="round">
                  <rect x={8} y={8} width={28} height={28} rx={3} /><rect x={44} y={8} width={28} height={28} rx={3} />
                  <rect x={8} y={44} width={28} height={28} rx={3} /><rect x={44} y={44} width={28} height={28} rx={3} />
                </svg>
              </Tecla>
              <Busca f={f} entra={F_DIGITA - 4} de={F_POWERSHELL} ate={F_POWERSHELL + 16} texto="PowerShell" op={op} />
            </>
          )}
        </Coluna>

        <Coluna f={f} i={1} nome="Mac" entra={F_MAC - 4} ate={F_LINUX - 12}>
          {(op) => (
            <>
              <Tecla f={f} x={30} y={150} w={250} h={130} entra={F_COMMAND - 6} at={F_COMMAND} op={op}>command</Tecla>
              <Tecla f={f} x={300} y={150} w={210} h={130} entra={F_COMMAND - 2} at={F_ESPACO} op={op}>espaço</Tecla>
              <Busca f={f} entra={F_DIGITA2 - 4} de={F_TERMINAL2} ate={F_TERMINAL2 + 12} texto="terminal" op={op} />
            </>
          )}
        </Coluna>

        <Coluna f={f} i={2} nome="Linux" entra={F_LINUX - 4} ate={999}>
          {(op) => (
            <>
              <Tecla f={f} x={30} y={190} w={150} h={170} entra={F_LINUX + 4} at={F_CTRL} op={op}>Ctrl</Tecla>
              <Tecla f={f} x={195} y={190} w={150} h={170} entra={F_LINUX + 7} at={F_ALT} op={op}>Alt</Tecla>
              <Tecla f={f} x={360} y={190} w={150} h={170} entra={F_LINUX + 10} at={F_T} op={op}>T</Tecla>
            </>
          )}
        </Coluna>
      </div>
    </AbsoluteFill>
  );
};

export const MotionAtalhosDoTerminal: React.FC<AtalhosDoTerminalProps> = (p) => <Borrao amostras={5}><Conteudo {...p} /></Borrao>;

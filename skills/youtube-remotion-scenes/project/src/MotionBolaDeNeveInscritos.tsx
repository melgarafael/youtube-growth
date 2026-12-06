import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Rotulo, SANS, VIDRO, Vidro } from "./vidro";

const X0 = 200, X1 = 1720, Y0 = 300, Y1 = 860, K = 3, EIXO = 1160, BASE = 960;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const U_DIAS = 0.04, U_MES = 0.42, U_TRES = 0.78;
const PLACA_W = 250, PLACA_H = 138;

export const bolaDeNeveInscritosSchema = z.object({
  durF: z.number().int().default(481),

  beats: z.array(z.number().int()).default([38, 77, 220, 267, 320, 355, 379, 442]),
  rotDias: z.string().default("5 dias"),
  rotMes: z.string().default("1 mês"),
  rotTres: z.string().default("3 meses"),
  n0: z.string().default("37"),
  n1: z.string().default("500"),
  n2: z.string().default("10 mil"),
});
export type BolaDeNeveInscritosProps = z.infer<typeof bolaDeNeveInscritosSchema>;
export const bolaDeNeveInscritosDefaults: BolaDeNeveInscritosProps = {
  durF: 481,
  beats: [38, 77, 220, 267, 320, 355, 379, 442],
  rotDias: "5 dias", rotMes: "1 mês", rotTres: "3 meses",
  n0: "37", n1: "500", n2: "10 mil",
};

const FLOCOS = Array.from({ length: 46 }, (_, i) => {
  const u = 0.1 + 0.86 * Math.pow((i + 0.5) / 46, 0.62);
  return { u, alt: 10 + ((i * 37) % 23), r: 4 + (i % 3) * 1.6 };
});

const Conteudo: React.FC<BolaDeNeveInscritosProps> = ({ beats, rotDias, rotMes, rotTres, n0, n1, n2 }) => {
  const frame = useCurrentFrame();
  const [fDias, f37, fBola, fMes, f500, fTres, f10k, fExp] = beats;

  const flip = interpolate(frame, [fExp, fExp + 20], [0, 1], { ...clamp, easing: PASSEIO });
  const P = (u: number) => {
    const y = Y0 + (Y1 - Y0) * (Math.exp(K * u) - 1) / (Math.exp(K) - 1);
    return { x: lerp(X0, X1, u), y: lerp(y, EIXO - y, flip) };
  };
  const trecho = (ate: number) => Array.from({ length: 61 }, (_, i) => {
    const p = P((i / 60) * ate);
    return `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }).join("");
  const p1 = P(1);

  const uB = interpolate(
    frame,
    [0, fBola, fMes, f500, fTres, f10k, fExp],
    [U_DIAS, U_DIAS, 0.22, U_MES, 0.62, U_TRES, 0.97],
    clamp,
  ) + (frame < fBola ? Math.sin(frame * 0.12) * 0.003 : 0);
  const rB = 32 + 86 * Math.pow(Math.max(0, (uB - U_DIAS) / 0.93), 1.3);
  const a = P(uB - 0.004), b = P(uB + 0.004);
  let nx = b.y - a.y, ny = -(b.x - a.x);
  const nl = Math.hypot(nx, ny) || 1;
  nx /= nl; ny /= nl;
  if (ny > 0) { nx = -nx; ny = -ny; }
  const pb = P(uB);
  const bx = pb.x + nx * rB, by = pb.y + ny * rB;
  const giro = uB * 2600;
  const bolaOp = 1 - interpolate(frame, [fExp, fExp + 10], [0, 1], clamp);

  const fNum = frame >= fExp ? fExp : frame >= f10k ? f10k : frame >= f500 ? f500 : f37;
  const aceso = interpolate(frame - fNum, [0, 10, 34], [0, 1, 0.4], clamp);
  const brilho = interpolate(frame - fNum, [0, 26], [0, 1], { ...clamp, easing: DESLIZE });
  const contador = frame >= f10k ? n2 : frame >= f500 ? n1 : n0;
  const numIn = interpolate(frame - fNum, [0, 12], [0, 1], { ...clamp, easing: DESLIZE });
  const painel = deslize(frame, { entra: f37 - 6, de: "cima", dist: 60 });
  const painelX = lerp(1220, 190, flip);

  const seta = interpolate(frame, [fExp + 16, fExp + 32], [0, 1], { ...clamp, easing: DESLIZE });
  const eixos = interpolate(frame, [fExp + 6, fExp + 24], [0, 1], { ...clamp, easing: DESLIZE });
  const luzCurva = interpolate(frame, [fExp + 8, fExp + 24], [0, 1], clamp);

  const marcos = [
    { u: U_DIAS, f: fDias, ate: fMes, rot: rotDias, num: n0, fN: f37 },
    { u: U_MES, f: fMes, ate: fTres, rot: rotMes, num: n1, fN: f500 },
    { u: U_TRES, f: fTres, ate: 99999, rot: rotTres, num: n2, fN: f10k },
  ];

  return (
    <AbsoluteFill>
      <Fundo frame={frame} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="bn-bola" cx="34%" cy="28%" r="80%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.42} />
            <stop offset="55%" stopColor="#FFFFFF" stopOpacity={0.1} />
            <stop offset="100%" stopColor={VIDRO.acento} stopOpacity={0.16} />
          </radialGradient>
        </defs>

        {Array.from({ length: 38 }, (_, i) => {
          const p = P((i + 0.5) / 38);
          return (
            <line key={i} x1={p.x} y1={p.y + 10} x2={p.x} y2={Math.max(p.y + 10, BASE)}
                  stroke={flip > 0.5 ? VIDRO.acento : VIDRO.apagado} strokeWidth={2.5}
                  opacity={(flip > 0.5 ? 0.22 : 0.16) + 0.06 * Math.sin(frame * 0.06 + i * 0.5)} />
          );
        })}
        {eixos > 0 ? (
          <path d={`M${X0 - 40} ${lerp(BASE, 200, eixos)}L${X0 - 40} ${BASE}L${lerp(X0 - 40, X1 + 60, eixos)} ${BASE}`}
                fill="none" stroke={VIDRO.apagado} strokeWidth={2.5} strokeLinecap="round" opacity={0.7} />
        ) : null}

        <path d={trecho(1)} fill="none" stroke={VIDRO.tinta} strokeWidth={3} strokeLinecap="round"
              strokeLinejoin="round" opacity={0.85 * (1 - luzCurva)} />
        <path d={trecho(flip > 0 ? lerp(Math.min(uB, 1), 1, flip) : uB)} fill="none" stroke={VIDRO.acento}
              strokeWidth={3 + 3 * luzCurva} strokeLinecap="round" strokeLinejoin="round"
              style={{ filter: `drop-shadow(0 0 ${6 + 18 * luzCurva}px ${VIDRO.acento})` }} />
        {[0, 1, 2].map((k) => {
          const vel = flip > 0.5 ? 60 : 120;
          const t = ((frame + k * (vel / 3)) % vel) / vel;
          const p = P(t * t);
          return <circle key={k} cx={p.x} cy={p.y} r={5} fill={flip > 0.5 ? VIDRO.tinta : VIDRO.acento}
                         opacity={0.9 * Math.sin(t * Math.PI)} />;
        })}

        {FLOCOS.map((fl, i) => {
          if (fl.u < uB + 0.012 || flip > 0.02) return null;
          const p = P(fl.u);
          const perto = interpolate(fl.u - uB, [0.012, 0.06], [1, 0], clamp);
          return (
            <circle key={i} cx={lerp(p.x, bx, perto * 0.7)} cy={lerp(p.y - fl.alt, by, perto * 0.7)}
                    r={fl.r} fill={VIDRO.tinta} opacity={0.5 + 0.3 * Math.sin(frame * 0.1 + i)} />
          );
        })}

        {seta > 0 ? (() => {
          const q = P(0.985);
          const dx = p1.x - q.x, dy = p1.y - q.y, l = Math.hypot(dx, dy) || 1;
          const ex = p1.x + (dx / l) * 130 * seta, ey = p1.y + (dy / l) * 130 * seta;
          const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
          return (
            <g style={{ filter: `drop-shadow(0 0 16px ${VIDRO.acento})` }}>
              <line x1={p1.x} y1={p1.y} x2={ex} y2={ey} stroke={VIDRO.acento} strokeWidth={6} strokeLinecap="round" />
              <path d="M0 0L-40 -22L-40 22Z" fill={VIDRO.acento}
                    transform={`translate(${ex} ${ey}) rotate(${ang}) translate(24 0)`} />
            </g>
          );
        })() : null}

        {marcos.map((m, i) => {
          const o = interpolate(frame, [m.f, m.f + 8], [0, 1], clamp);
          if (o <= 0) return null;
          const p = P(m.u);
          const sent = lerp(1, -1, flip);
          const ativo = frame < m.ate;
          return (
            <g key={i} opacity={o * (ativo ? 1 : 0.55)}>
              <line x1={p.x} y1={p.y} x2={p.x} y2={p.y + 40 * sent} stroke={ativo ? VIDRO.acento : VIDRO.apagado} strokeWidth={2.5} />
              <circle cx={p.x} cy={p.y} r={8} fill={VIDRO.bg} stroke={ativo ? VIDRO.acento : VIDRO.apagado} strokeWidth={3} />
            </g>
          );
        })}

        {bolaOp > 0 ? (
          <g opacity={bolaOp} transform={`translate(${bx} ${by})`}>
            <circle r={rB} fill="url(#bn-bola)" stroke={VIDRO.tinta} strokeWidth={3} />
            <g transform={`rotate(${giro})`}>
              {[0, 72, 144, 216, 288].map((d) => (
                <path key={d} d={`M${rB * 0.25} 0A${rB * 0.55} ${rB * 0.55} 0 0 1 ${rB * 0.78} ${rB * 0.42}`}
                      fill="none" stroke={VIDRO.acento} strokeWidth={2.5} strokeLinecap="round"
                      transform={`rotate(${d})`} opacity={0.75} />
              ))}
            </g>
          </g>
        ) : null}
      </svg>

      {marcos.map((m, i) => {
        if (frame < m.f) return null;
        const p = P(m.u);
        const mov = deslize(frame, { entra: m.f, dur: 16, de: "baixo", dist: 40 });
        const ativo = frame < m.ate;
        const apaga = interpolate(frame - m.ate, [0, 12], [1, 0.55], clamp);
        const oN = interpolate(frame - m.fN, [0, 10], [0, 1], { ...clamp, easing: DESLIZE });
        const top = lerp(p.y + 40, p.y - 40 - PLACA_H, flip);
        return (
          <div key={i} style={{ position: "absolute", left: p.x - PLACA_W / 2, top, width: PLACA_W, transform: mov.transform }}>
            <Vidro raio={24} brilho={interpolate(frame - m.f, [2, 24], [0, 1], clamp)}
                   style={{ opacity: (mov.opacity as number) * apaga, height: PLACA_H, padding: "20px 24px" }}>
              <Rotulo corpo={30} cor={ativo ? VIDRO.acento : VIDRO.apagado}>{m.rot}</Rotulo>
              {m.num ? (
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 50, lineHeight: 1.1, marginTop: 8,
                  color: VIDRO.tinta, opacity: oN, transform: `translateY(${(1 - oN) * 12}px)` }}>{m.num}</div>
              ) : (
                <div style={{ height: 3, width: 60, marginTop: 30, borderRadius: 2, background: VIDRO.apagado, opacity: 0.5 }} />
              )}
            </Vidro>
          </div>
        );
      })}

      {frame >= f37 - 6 ? (
        <div style={{ position: "absolute", left: painelX, top: 56, width: 520, transform: painel.transform }}>
          <Vidro raio={34} brilho={brilho} style={{ opacity: painel.opacity as number, padding: "28px 38px 30px" }}>
            <Rotulo corpo={30}>{frame >= fExp ? "exponencial" : "inscritos"}</Rotulo>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 124, lineHeight: 1.05, marginTop: 6,
              letterSpacing: -3, color: VIDRO.acento, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap",
              opacity: 0.35 + 0.65 * numIn, transform: `translateY(${(1 - numIn) * 22}px)`,
              textShadow: `0 0 ${20 + 50 * aceso}px ${VIDRO.acento}${aceso > 0.5 ? "AA" : "55"}` }}>{contador}</div>
          </Vidro>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const MotionBolaDeNeveInscritos: React.FC<BolaDeNeveInscritosProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

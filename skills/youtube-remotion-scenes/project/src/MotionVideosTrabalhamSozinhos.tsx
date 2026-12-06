import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const videosTrabalhamSozinhosSchema = z.object({ durF: z.number() });
export type VideosTrabalhamSozinhosProps = z.infer<typeof videosTrabalhamSozinhosSchema>;
export const videosTrabalhamSozinhosDefaults: VideosTrabalhamSozinhosProps = { durF: 364 };

const F_GRAVA = [12, 24, 34, 43];
const F_HOJE = 69;
const F_PROG = 86;
const F_VIAJO = 102;
const F_TRAB = 127;
const F_RENDA = 185;
const F_POTES = [244, 292, 330];
const POTES = ["monetização", "curso", "VPS"];
const PASSO_DIA = 18;

const DIAS = 7, DW = 190, DH = 240, DG = 26;
const DX0 = (1920 - (DIAS * DW + (DIAS - 1) * DG)) / 2, DY = 290;
const cxDia = (d: number) => DX0 + d * (DW + DG) + DW / 2;
const TW = 150, TH = 88, TY = DY + 134;
const VID = [0, 2, 4, 6];
const PW = 400, PH = 200, PY = 770;
const cxPote = (j: number) => 960 + (j - 1) * 480;
const acende = (i: number) => Math.max(F_TRAB - 4, F_VIAJO + 2 + VID[i] * PASSO_DIA);

const rotulo: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, letterSpacing: -1.2,
  whiteSpace: "nowrap", textAlign: "center", textShadow: "0 4px 18px #000C" };
const sobe = (f: number, at: number, d = 16) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });

const Conteudo: React.FC<VideosTrabalhamSozinhosProps> = () => {
  const f = useCurrentFrame();
  const pulso = 0.5 + 0.5 * Math.sin(f / 8);

  const m = interpolate(f, [F_VIAJO + 2, F_VIAJO + 2 + (DIAS - 1) * PASSO_DIA], [0, DIAS - 1], clamp);
  const mx = DX0 + m * (DW + DG);
  const hoje = sobe(f, F_HOJE - 4, 16);

  const p = interpolate(f, [F_VIAJO - 4, F_VIAJO + 118], [0, 1], { ...clamp, easing: PASSEIO });
  const sobeAviao = interpolate(p, [0, 0.3], [0, 1], { ...clamp, easing: DESLIZE });
  const ax = cxDia(0) + p * 1850, ay = 258 - 108 * sobeAviao;
  const aAng = -20 * (1 - sobeAviao) * Math.min(1, p * 30);

  const prog = deslize(f, { entra: F_PROG, sai: F_TRAB - 8, de: "baixo", dist: 40 });

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="videossozinhos" />

      {Array.from({ length: DIAS }, (_, d) => {
        const e = deslize(f, { entra: -22 + d * 2, dur: 18, de: "dir", dist: 120 });
        const passou = interpolate(m - d, [0, 1], [0, 1], clamp);
        return (
          <div key={d} style={{ position: "absolute", left: DX0 + d * (DW + DG), top: DY, width: DW, height: DH, transform: e.transform }}>
            <Vidro raio={22} densidade={0.7} brilho={interpolate(f - d * 3, [0, 30], [0.1, 1], clamp)}
                   style={{ height: DH, opacity: Number(e.opacity) * (1 - 0.2 * passou) }}>
              <svg viewBox={`0 0 ${DW} ${DH}`} width={DW} height={DH} fill="none" strokeLinecap="round" style={{ display: "block" }}>
                <path d={`M 0 54 H ${DW}`} stroke={VIDRO.tinta} strokeWidth={2.5} opacity={0.25} />
                {[58, 132].map((x) => <path key={x} d={`M ${x} 18 V 38`} stroke={VIDRO.apagado} strokeWidth={5} opacity={0.7} />)}
              </svg>
            </Vidro>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: mx - 7, top: DY - 7, width: DW + 14, height: DH + 14, borderRadius: 28, pointerEvents: "none",
        opacity: 0.4 + 0.6 * hoje, boxShadow: `inset 0 0 0 3.5px ${VIDRO.acento}, 0 0 ${22 + 16 * pulso}px ${VIDRO.acento}77` }} />
      <div style={{ ...rotulo, fontSize: 46, left: mx - 60, width: DW + 120, top: DY + DH + 20, color: VIDRO.acento,
        opacity: hoje, transform: `translateY(${(1 - hoje) * 30}px)` }}>hoje</div>

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", inset: 0 }}>
        {POTES.map((_, j) => (
          <rect key={j} x={cxPote(j) - PW / 2} y={PY} width={PW} height={PH} rx={26} stroke={VIDRO.apagado} strokeWidth={2.5}
                strokeDasharray="14 12" strokeDashoffset={-f * 0.4} opacity={0.5 * sobe(f, F_RENDA - 4 + j * 4, 18) * (1 - sobe(f, F_POTES[j] - 4, 12))} />
        ))}

        {p > 0 && ax < 2100 ? (
          <g>
            <path d={`M ${cxDia(0)} 258 Q ${cxDia(0) + 200} 150 ${Math.max(cxDia(0) + 1, ax - 70)} ${ay + (ax - 70 < cxDia(0) + 380 ? 20 * (1 - sobeAviao) : 0)}`}
                  stroke={VIDRO.apagado} strokeWidth={3} strokeDasharray="4 16" opacity={0.6 * Math.min(1, p * 12)} />
            <g transform={`translate(${ax} ${ay}) rotate(${aAng}) scale(1.5)`} opacity={Math.min(1, p * 25)} stroke={VIDRO.tinta} strokeWidth={2.4}
               style={{ filter: `drop-shadow(0 0 10px ${VIDRO.acento})` }}>
              <path d="M -46 4 H 30 Q 52 4 46 -5 Q 40 -11 26 -11 H -30 L -44 -32 H -54 L -46 4 Z" fill={VIDRO.bg} />
              <path d="M -4 -2 L -24 24 H -12 L 16 -2" fill={VIDRO.bg} />
              <path d="M 22 -4 H 34" stroke={VIDRO.acento} />
            </g>
          </g>
        ) : null}

        {VID.map((d, i) => {
          const base = Math.max(acende(i) + 6, 0);

          const pu = interpolate(f - base, [0, 26], [0, 1], clamp);
          const curto = pu > 0 && pu < 1
            ? <circle key="c" cx={cxDia(d)} cy={TY + TH / 2 + 10 + pu * 150} r={11} fill={VIDRO.acento} opacity={Math.sin(pu * Math.PI)} />
            : null;
          const L0 = Math.max(F_RENDA - 4, base) + i * 6;
          const nMax = Math.floor((f - L0) / 24);
          const voo = [nMax, nMax - 1].filter((n) => n >= 0).map((n) => {
            const t = (f - L0 - n * 24) / 30;
            if (t < 0 || t > 1) return null;
            const j = (n + i) % 3, te = PASSEIO(t);
            return <circle key={n} cx={cxDia(d) + (cxPote(j) - cxDia(d)) * te} cy={TY + TH / 2 + 14 + (PY + 6 - TY - TH / 2 - 14) * t * t}
                           r={11} fill={VIDRO.acento} opacity={Math.min(1, t * 6, (1 - t) * 5)} />;
          });
          return <g key={i} style={{ filter: `drop-shadow(0 0 8px ${VIDRO.acento})` }}>{curto}{voo}</g>;
        })}

        {VID.map((d, i) => {
          const entra = sobe(f, F_GRAVA[i] - 4, 16);
          if (entra <= 0) return null;
          const vai = interpolate(f - (F_PROG - 4 + i * 4), [0, 20], [0, 1], { ...clamp, easing: PASSEIO });
          const x = cxDia(0) + (i * 9 - 13) * (1 - vai) + (cxDia(d) - cxDia(0)) * vai;
          const y = TY - (i * 20 - 30) * (1 - vai) - (1 - entra) * 90 - Math.sin(vai * Math.PI) * 46;
          const on = sobe(f, acende(i), 14);
          const cor = on > 0 ? VIDRO.acento : VIDRO.tinta;
          const rel = sobe(f, F_PROG + 12 + i * 4, 14) * (1 - on);
          const gira = (f * 4) % 360;
          return (
            <g key={i} transform={`translate(${x} ${y})`} opacity={Math.min(1, entra * 3)}
               style={on > 0 ? { filter: `drop-shadow(0 0 ${(10 + 12 * pulso) * on}px ${VIDRO.acento})` } : undefined}>
              <rect x={-TW / 2} y={-TH / 2} width={TW} height={TH} rx={12} fill="#0A1218" stroke={cor} strokeWidth={3} />
              <rect x={-TW / 2} y={-TH / 2} width={TW} height={TH} rx={12} fill={VIDRO.acento} fillOpacity={0.24 * on} />
              <path d="M -13 -18 L 19 0 L -13 18 Z" stroke={cor} strokeWidth={3} fill={VIDRO.acento} fillOpacity={on} />
              {rel > 0 ? (
                <g transform={`translate(${TW / 2 - 6} ${TH / 2 - 2})`} opacity={rel}>
                  <circle r={28} fill={VIDRO.bg} stroke={VIDRO.acento} strokeWidth={3.5} />
                  <path d="M 0 0 V -17" stroke={VIDRO.acento} strokeWidth={3.5} transform={`rotate(${gira})`} />
                  <path d="M 0 0 H 11" stroke={VIDRO.tinta} strokeWidth={3.5} />
                </g>
              ) : null}
            </g>
          );
        })}
      </svg>

      <div style={{ ...rotulo, fontSize: 60, left: 560, width: 800, top: 138, color: VIDRO.acento,
        textShadow: `0 0 26px ${VIDRO.acento}66, 0 4px 18px #000C`, ...prog }}>programado</div>

      {POTES.map((nome, j) => {
        const e = deslize(f, { entra: F_POTES[j] - 4, dur: 17, de: "baixo", dist: 110 });
        const prox = j < 2 ? sobe(f, F_POTES[j + 1] - 4, 16) : 0;
        const n = Math.min(7, Math.max(0, Math.floor((f - F_POTES[j]) / 5) + 1));
        return (
          <div key={j} style={{ position: "absolute", left: cxPote(j) - PW / 2, top: PY, width: PW, height: PH, transform: e.transform }}>
            <Vidro raio={26} densidade={0.76} brilho={interpolate(f - F_POTES[j], [0, 28], [0.1, 1], clamp)}
                   style={{ height: PH, opacity: Number(e.opacity) * (1 - 0.25 * prox) }}>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 50, letterSpacing: -1.2, textAlign: "center", marginTop: 26,
                color: prox > 0.5 ? VIDRO.tinta : VIDRO.acento, opacity: 1 - 0.3 * prox }}>{nome}</div>
              <svg viewBox={`0 0 ${PW} 80`} width={PW} height={80} style={{ display: "block", marginTop: 14 }}>
                {Array.from({ length: n }, (_, k) => (
                  <circle key={k} cx={PW / 2 + (k - 3) * 44} cy={38} r={15} fill={VIDRO.acento} fillOpacity={0.9 - 0.35 * prox}
                          opacity={sobe(f, F_POTES[j] + k * 5, 8)} />
                ))}
              </svg>
            </Vidro>
            <div style={{ position: "absolute", inset: 0, borderRadius: 26, pointerEvents: "none", opacity: Number(e.opacity) * (1 - prox),
              boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${26 + 14 * pulso}px ${VIDRO.acento}66` }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const MotionVideosTrabalhamSozinhos: React.FC<VideosTrabalhamSozinhosProps> = (p) => <Borrao amostras={5}><Conteudo {...p} /></Borrao>;

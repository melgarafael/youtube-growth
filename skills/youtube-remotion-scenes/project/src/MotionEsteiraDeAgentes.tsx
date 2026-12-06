import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, deslize, Fundo, PASSEIO, Rotulo, SANS, VIDRO, Vidro } from "./vidro";

export const esteiraDeAgentesSchema = z.object({
  durF: z.number(),
  fUmPorVez: z.number(),
  fEsteira: z.number(),
  estacoes: z.array(z.string()),
});
export type EsteiraDeAgentesProps = z.infer<typeof esteiraDeAgentesSchema>;

export const esteiraDeAgentesDefaults: EsteiraDeAgentesProps = {
  durF: 205,
  fUmPorVez: 40,
  fEsteira: 114,
  estacoes: ["pauta", "roteiro", "arte", "edição", "capa", "publica"],
};

const N = 15;
const T = 150;
const GX = 830, GY = 291, GP = 174;
const RX = 145, RY = 96, RP = 110, RS = 0.6;
const EW = 230, EH = 280, EX = 130, EP = 286, EY = 300;
const CW = 250, CH = 150, CY = 640;
const BY = 794;
const ORDEM = [7, 2, 11, 4, 13, 0, 9, 6, 14, 3, 10, 1, 12, 5, 8];
const NA_FILEIRA = [1, 3, 6, 8, 11, 13];

const tom = (a: number) => interpolateColors(a, [0, 1], [VIDRO.apagado, VIDRO.acento]);

const Boneco: React.FC<{ a: number; s?: number }> = ({ a, s = 1 }) => (
  <svg width={100 * s} height={100 * s} viewBox="-50 -50 100 100" style={{ display: "block",
    opacity: 0.38 + 0.62 * a, filter: a > 0.02 ? `drop-shadow(0 0 ${22 * a}px ${VIDRO.acento})` : undefined }}>
    <circle cy={-16} r={19} fill={tom(a)} />
    <path d="M -36 44 a 36 38 0 0 1 72 0 Z" fill={tom(a)} />
  </svg>
);

const Aro: React.FC<{ o: number; raio: number }> = ({ o, raio }) => (
  <div style={{ position: "absolute", inset: 0, borderRadius: raio, opacity: o, pointerEvents: "none",
    boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 60px ${VIDRO.acento}66` }} />
);

const Conteudo: React.FC<EsteiraDeAgentesProps> = (p) => {
  const f = useCurrentFrame();
  const fim = p.durF - 8;
  const k = interpolate(f, [p.fEsteira - 14, p.fEsteira + 8], [0, 1], { ...clamp, easing: PASSEIO });

  const cx = interpolate(f, [p.fEsteira, p.durF - 2], [-CW, 1920 + CW]);
  const ex = (i: number) => EX + i * EP + EW / 2;
  const perto = (i: number) => (f < p.fEsteira ? 0 : interpolate(Math.abs(cx - ex(i)), [70, 170], [1, 0], clamp));
  const nEst = p.estacoes.length;
  const prog = p.estacoes.reduce((s, _, i) => s + interpolate(cx - ex(i), [-70, 50], [0, 1], clamp), 0) / nEst;

  const contador = deslize(f, { entra: -10, sai: p.fEsteira - 14, de: "esq", dist: 120 });
  const n = Math.min(N, Math.max(1, Math.floor((f + 8) / 2) + 1));
  const saiOp = interpolate(f - fim, [0, 8], [1, 0], clamp);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="esteira" />

      <div style={{ position: "absolute", left: 150, top: 330, width: 600, ...contador }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 330, lineHeight: 1, letterSpacing: -12,
          color: VIDRO.tinta, textShadow: "0 8px 40px #000A", fontVariantNumeric: "tabular-nums" }}>{n}</div>
        <div style={{ marginTop: 18, marginLeft: 12 }}><Rotulo corpo={46}>agentes</Rotulo></div>
      </div>

      {Array.from({ length: N }, (_, i) => {
        const gx = GX + (i % 5) * GP, gy = GY + Math.floor(i / 5) * GP;
        const x = gx + (RX + i * RP - gx) * k, y = gy + (RY - gy) * k;
        const vez = ORDEM.indexOf(i);
        const pulo = interpolate(((f - p.fUmPorVez) % (N * 9) + N * 9) % (N * 9) - vez * 9, [0, 3, 8, 11], [0, 1, 1, 0], clamp);
        const est = NA_FILEIRA.indexOf(i);
        const a = f < p.fUmPorVez ? 0 : Math.max(pulo * (1 - k), est >= 0 && est < nEst ? perto(est) * k : 0);
        const ent = deslize(f, { entra: -8 + i * 2, dur: 14, de: "baixo", dist: 60 });
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: T, height: T, transformOrigin: "0 0",
            transform: `translateY(${(saiOp - 1) * 70}px) scale(${1 + (RS - 1) * k})`, opacity: saiOp }}>
            <div style={ent}>
              <Vidro raio={28} style={{ width: T, height: T }}>
                <div style={{ width: T, height: T, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Boneco a={a} />
                </div>
              </Vidro>
              <Aro o={a} raio={28} />
            </div>
          </div>
        );
      })}

      {p.estacoes.map((nome, i) => {
        const a = perto(i);
        const ent = deslize(f, { entra: p.fEsteira - 12 + i * 2, sai: fim, durSai: 8, dur: 16, de: "baixo", dist: 90 });
        return (
          <div key={i} style={{ position: "absolute", left: EX + i * EP, top: EY, width: EW, ...ent }}>
            <Vidro raio={34} style={{ width: EW, height: EH }}>
              <div style={{ height: EH, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
                <Boneco a={a} s={1.5} />
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, letterSpacing: -1, color: tom(a),
                  opacity: 0.6 + 0.4 * a }}>{nome}</div>
              </div>
            </Vidro>
            <Aro o={a} raio={34} />
            <div style={{ position: "absolute", left: EW / 2 - 3, top: EH, width: 6, height: CY - EY - EH - 14, borderRadius: 3,
              background: tom(a), opacity: 0.3 + 0.7 * a }} />
          </div>
        );
      })}

      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k * saiOp }}>
        <rect x={-20} y={BY} width={1960} height={44} rx={22} fill="rgba(9,15,20,0.9)" stroke={VIDRO.apagado} strokeOpacity={0.5} strokeWidth={2.5} />
        <path d={`M -80 ${BY + 22} H 2000`} stroke={VIDRO.acento} strokeOpacity={0.75} strokeWidth={8} strokeLinecap="round"
              strokeDasharray="34 46" strokeDashoffset={-f * 9} />
      </svg>

      {f >= p.fEsteira ? (
        <div style={{ position: "absolute", left: cx - CW / 2, top: CY, width: CW }}>
          <Vidro raio={26} densidade={0.8} style={{ width: CW, height: CH }}>
            <div style={{ height: CH, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
              <svg width={64} height={64} viewBox="-32 -32 64 64">
                <path d="M -16 -24 L 26 0 L -16 24 Z" fill={VIDRO.tinta} stroke={VIDRO.tinta} strokeWidth={6} strokeLinejoin="round" />
              </svg>
              <div style={{ width: CW - 56, height: 16, borderRadius: 8, background: "rgba(255,255,255,0.14)", overflow: "hidden" }}>
                <div style={{ width: `${prog * 100}%`, height: "100%", borderRadius: 8, background: VIDRO.acento,
                  boxShadow: `0 0 18px ${VIDRO.acento}` }} />
              </div>
            </div>
          </Vidro>
          <Aro o={interpolate(prog, [0.9, 1], [0, 1], clamp)} raio={26} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const MotionEsteiraDeAgentes: React.FC<EsteiraDeAgentesProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

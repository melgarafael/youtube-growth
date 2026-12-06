import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, Fundo, PASSEIO, Rotulo, SAIDA, SANS, VIDRO, Vidro } from "./vidro";

export const vinteOuCemDolaresSchema = z.object({
  durF: z.number().int().default(407),

  beats: z.array(z.number().int()).default([12, 25, 74, 109, 178, 247, 277, 307, 346, 390]),
  labels: z.array(z.string()).default(["começar", "escalar", "20 dólares", "500 reais", "100 dólares"]),
});
export type VinteOuCemDolaresProps = z.infer<typeof vinteOuCemDolaresSchema>;
export const vinteOuCemDolaresDefaults: VinteOuCemDolaresProps = {
  durF: 407,
  beats: [12, 25, 74, 109, 178, 247, 277, 307, 346, 390],
  labels: ["começar", "escalar", "20 dólares", "500 reais", "100 dólares"],
};

const F1 = 790;
const F2 = 520;
const X0 = 120, XR = 900, X1 = 1800, YB = 1000;
const SX = 546;
const LX = 1362;
const MW = 120, MH = 90, PASSO = 106, COL = 136;
const LINHA = "rgba(243,247,249,0.55)";

type Estado = "off" | "on" | "ruim";
const COR: Record<Estado, string> = { off: VIDRO.apagado, on: VIDRO.acento, ruim: VIDRO.perigo };

const Mod: React.FC<{
  x: number; base: number; h?: number; estado: Estado; op?: number; frame: number; fase: number; dy?: number;
}> = ({ x, base, h = MH, estado, op = 1, frame, fase, dy = 0 }) => {
  const cor = COR[estado];
  const vivo = estado === "off" ? 0.4 : 0.7 + 0.3 * Math.sin(frame * 0.12 + fase);
  return (
    <div style={{ position: "absolute", left: x - MW / 2, top: base - h, transform: `translateY(${dy}px)` }}>
      <Vidro raio={16} style={{ width: MW, height: h, opacity: op,
        boxShadow: `0 10px 26px rgba(0,0,0,0.4), inset 0 1.5px 0 rgba(255,255,255,0.42), inset 0 0 0 1.5px ${cor}${estado === "off" ? "33" : "88"}` }}>
        {h > 70 ? (
          <>
            <div style={{ position: "absolute", left: MW / 2 - 11, top: 20, width: 22, height: 22, borderRadius: "50%",
              background: cor, opacity: vivo, boxShadow: estado === "off" ? undefined : `0 0 18px ${cor}` }} />
            <div style={{ position: "absolute", left: 28, top: 62, width: MW - 56, height: 3, borderRadius: 2,
              background: cor, opacity: 0.35 + 0.4 * vivo }} />
          </>
        ) : null}
      </Vidro>
    </div>
  );
};

const Conteudo: React.FC<VinteOuCemDolaresProps> = ({ beats, labels }) => {
  const frame = useCurrentFrame();
  const [bLiga, bComecar, bVinte, bEscalar, bNao, bSubir, bQuinhentos, bCem, bCem2, bVai] = beats;
  const [lComecar, lEscalar, lVinte, lQuinhentos, lCem] = labels;

  const ent = (f: number, d = 16) => interpolate(frame, [f, f + d], [0, 1], { ...clamp, easing: DESLIZE });
  const lin = (f: number, d = 10) => interpolate(frame, [f, f + d], [0, 1], clamp);

  const emCima = frame >= bQuinhentos;
  const bloqueado = frame >= bNao && frame < bSubir;
  const estNeg: Estado = bloqueado ? "ruim" : frame >= bComecar ? "on" : "off";

  const meio = bSubir + Math.round((bQuinhentos - bSubir) * 0.5);
  const sobe = interpolate(frame, [bSubir + 4, meio + 2], [0, 1], { ...clamp, easing: PASSEIO });
  const desliza = interpolate(frame, [meio - 2, bQuinhentos + 4], [0, 1], { ...clamp, easing: PASSEIO });
  const dx = (LX - SX) * desliza;
  const dy = (F2 - F1) * sobe;

  const m2 = ent(bEscalar);
  const m3 = ent(bEscalar + 10);
  const aperta = frame >= bEscalar + 26 && frame < bNao ? -3 * Math.max(0, Math.sin((frame - bEscalar - 26) * 0.18)) : 0;
  const m3sai = interpolate(frame, [bNao + 8, bNao + 18], [0, 1], { ...clamp, easing: SAIDA });

  const abre = interpolate(frame, [bSubir - 6, bSubir + 6], [0, 1], { ...clamp, easing: PASSEIO }) -
    interpolate(frame, [bQuinhentos - 4, bQuinhentos + 8], [0, 1], { ...clamp, easing: PASSEIO });
  const perigoTeto = lin(bNao, 10) * (1 - lin(bSubir - 6, 10));
  const corTeto = perigoTeto > 0.5 ? VIDRO.perigo : LINHA;

  const fantOp = (k: number) => (frame < bNao ? ent(bEscalar + 4 + k * 4, 14) * 0.7 : 0.7 * (1 - lin(bNao + 6, 26)));

  const direita: { x: number; r: number; at: number }[] = [];
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 5; c++) {
      const x = 1090 + COL * c;
      if (x === LX && r < 2) continue;
      direita.push({ x, r, at: bCem + (Math.abs(c - 2) + r) * 4 });
    }
  const esquerda: { x: number; r: number; at: number }[] = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 6; c++) esquerda.push({ x: 954 - COL * c, r, at: bCem2 + c * 4 + r * 3 });
  const grade = [...direita, ...esquerda];

  const fluxo = -frame * 1.6;
  const acendeVinte = ent(bVinte, 10);
  const acendeQuin = ent(bQuinhentos, 10);
  const acendeCem = ent(bCem, 10);
  const pulsoCem2 = interpolate(frame - bCem2, [0, 10, 40], [0, 1, 0.4], clamp);
  const escalarCor = frame >= bCem ? VIDRO.acento : frame >= bNao ? VIDRO.perigo : VIDRO.tinta;
  const escalarOp = frame < bNao
    ? ent(bEscalar, 12)
    : frame < bCem ? interpolate(frame, [bSubir, bSubir + 14], [1, 0.45], clamp) : 0.45 + 0.55 * ent(bCem, 12);

  return (
    <AbsoluteFill>
      <Fundo frame={frame} />

      <div style={{ position: "absolute", left: X0, top: F1, transform: `translateY(${(1 - ent(-14, 18)) * 30}px)` }}>
        <Vidro raio={26} brilho={interpolate(frame - bVinte, [0, 26], [0, 1], { ...clamp, easing: DESLIZE })}
          style={{ width: XR - X0 - 14, height: YB - F1, opacity: emCima ? 1 - 0.45 * lin(bQuinhentos, 14) : 1 }}>
          <div style={{ height: YB - F1, display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: SANS, fontWeight: 800, fontSize: 104, letterSpacing: -2.5, fontVariantNumeric: "tabular-nums",
            color: VIDRO.acento, opacity: acendeVinte, transform: `translateY(${(1 - acendeVinte) * 26}px)`,
            textShadow: `0 0 ${46 * acendeVinte}px ${VIDRO.acento}77` }}>
            {lVinte}
          </div>
        </Vidro>
      </div>
      <div style={{ position: "absolute", left: XR, top: F2, transform: `translateY(${(1 - ent(-10, 18)) * 30}px)` }}>
        <Vidro raio={26} brilho={interpolate(frame - bQuinhentos, [0, 28], [0, 1], { ...clamp, easing: DESLIZE })}
          style={{ width: X1 - XR, height: YB - F2, opacity: 0.6 + 0.4 * lin(bQuinhentos - 8, 12) }}>
          <div style={{ height: YB - F2, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            gap: 22, fontFamily: SANS, fontWeight: 800, fontSize: 124, lineHeight: 1.05, letterSpacing: -3,
            fontVariantNumeric: "tabular-nums" }}>
            <div style={{ color: frame >= bCem ? VIDRO.tinta : VIDRO.acento, opacity: acendeQuin * (frame >= bCem ? 0.6 : 1),
              transform: `translateY(${(1 - acendeQuin) * 30}px)`,
              textShadow: frame >= bCem ? "none" : `0 0 ${50 * acendeQuin}px ${VIDRO.acento}77` }}>
              {lQuinhentos}
            </div>
            <div style={{ color: VIDRO.acento, opacity: acendeCem, transform: `translateY(${(1 - acendeCem) * 30}px)`,
              textShadow: `0 0 ${40 * acendeCem + 40 * pulsoCem2}px ${VIDRO.acento}88` }}>
              {lCem}
            </div>
          </div>
        </Vidro>
      </div>

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <g fill="none" strokeLinecap="round">
          <path d={`M ${X0 + 2} ${F1 - 6} V ${F2}`} stroke={LINHA} strokeWidth={3} opacity={0.5} />
          <g stroke={corTeto} strokeWidth={3 + 2 * perigoTeto}
            style={{ filter: perigoTeto > 0 ? `drop-shadow(0 0 ${14 * perigoTeto}px ${VIDRO.perigo})` : undefined }}>
            <path d={`M ${X0 + 2} ${F2} H ${SX - 90} M ${SX + 90} ${F2} H ${XR - 8}`} />
            <path d={`M ${SX - 90 - 176 * abre} ${F2 - 10 * Math.min(1, abre * 4)} h 180`} />
          </g>
          <g stroke={VIDRO.apagado} strokeWidth={2.5} strokeDasharray="3 11">
            {grade.map((m, i) =>
              frame >= m.at + 6 ? null : (
                <rect key={i} x={m.x - MW / 2} y={F2 - PASSO * m.r - MH - 8} width={MW} height={MH} rx={16}
                  opacity={(0.22 + 0.1 * Math.sin(frame * 0.06 + m.x * 0.01 + m.r)) * (1 - lin(m.at, 6))} />
              ),
            )}
          </g>
          {[0, 1, 2].map((k) => (
            <rect key={k} x={SX - MW / 2} y={F2 - 14 - PASSO * k - MH + (frame >= bNao ? lin(bNao, 26) * 22 : (1 - ent(bEscalar + 4 + k * 4, 14)) * 24)}
              width={MW} height={MH} rx={16} stroke={frame >= bNao ? VIDRO.perigo : VIDRO.tinta} strokeWidth={3}
              strokeDasharray="12 10" opacity={fantOp(k)} />
          ))}
          {frame >= bSubir && frame < bQuinhentos + 12 ? (
            <g stroke={VIDRO.acento} strokeWidth={3} opacity={lin(bSubir, 6) * (1 - lin(bQuinhentos, 12))}>
              <path d={`M ${SX} ${F1 - 4} V ${F1 + dy + 4}`} strokeDasharray="10 10" strokeDashoffset={fluxo} />
              <path d={`M ${SX - 84 + dx} ${F1 + dy - 3} h 168`} />
            </g>
          ) : null}
          {frame >= bVai ? (
            <g stroke={VIDRO.acento} strokeWidth={4} strokeLinejoin="round">
              {[0, 1, 2].map((k) => (
                <path key={k} d={`M 1734 ${330 - k * 62 - ent(bVai + k * 3, 16) * 34} l 28 -30 l 28 30`}
                  opacity={ent(bVai + k * 3, 10) * (1 - k * 0.28)} />
              ))}
            </g>
          ) : null}
        </g>
      </svg>

      {grade.map((m, i) => {
        if (frame < m.at) return null;
        const p = ent(m.at);
        const novo = frame < m.at + 30;
        return (
          <Mod key={i} x={m.x} base={F2 - PASSO * m.r - 8} estado="on" frame={frame} fase={i * 1.3}
            op={Math.min(1, p / 0.35) * (novo ? 1 : 0.82)} dy={(1 - p) * 36} />
        );
      })}

      <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${dx}px, ${dy}px)` }}>
        <Mod x={SX} base={F1 - 8} estado={estNeg} frame={frame} fase={0} />
        {frame >= bEscalar ? (
          <Mod x={SX} base={F1 - 8 - PASSO} estado={estNeg} frame={frame} fase={1.7}
            op={Math.min(1, m2 / 0.35)} dy={(1 - m2) * 40} />
        ) : null}
        {frame >= bEscalar + 10 && m3sai < 1 ? (
          <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${m3sai * 190}px, ${aperta}px)` }}>
            <Mod x={SX} base={F1 - 8 - 2 * PASSO} h={50} estado={frame >= bNao ? "ruim" : "on"} frame={frame} fase={3}
              op={Math.min(1, m3 / 0.35) * (1 - m3sai)} dy={(1 - m3) * 30} />
          </div>
        ) : null}
      </div>

      <div style={{ position: "absolute", left: 178, top: F1 - 72,
        opacity: ent(bComecar, 12) * (emCima ? 0.45 : 1), transform: `translateX(${(1 - ent(bComecar)) * -40}px)` }}>
        <Rotulo corpo={32}>{lComecar}</Rotulo>
      </div>
      <div style={{ position: "absolute", left: SX - 240, top: 84, width: 480, textAlign: "center",
        fontFamily: SANS, fontWeight: 800, fontSize: 72, letterSpacing: -1.5, color: escalarCor, opacity: escalarOp,
        transform: `translateY(${(1 - ent(bEscalar)) * 30}px)`,
        textShadow: frame >= bCem ? `0 0 ${40 * ent(bCem, 10)}px ${VIDRO.acento}77` : "0 3px 14px #000A" }}>
        {lEscalar}
        {frame >= bNao && frame < bCem ? (
          <div style={{ position: "absolute", left: 90, top: 48, height: 5, borderRadius: 3, background: VIDRO.perigo,
            width: 300 * ent(bNao, 12) }} />
        ) : null}
      </div>
      <div style={{ position: "absolute", left: SX - 1.5, top: F1 - 8, width: 3, height: 8,
        background: VIDRO.acento, opacity: emCima ? 0 : lin(bLiga, 8) }} />
    </AbsoluteFill>
  );
};

export const MotionVinteOuCemDolares: React.FC<VinteOuCemDolaresProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

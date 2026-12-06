import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Pilula, Rotulo, VIDRO, Vidro, comAlfa } from "./vidro";

const CX = 960, GY = 900, W = 500, FH = 96, STEP = 106;
const PIV = { x: 250, y: 840 }, L = 380;
const slotY = (k: number) => GY - (k + 1) * STEP;
const PX = 1400, PW = 430, ROW_H = 150;
const ENT_Y = [330, 540, 750];
const ENT_ANDAR = [4, 2, 0];
const ENT_COT = [1345, 1310, 1275];
const COROA = { w: 320, h: 78 };

export const maestroEInvestidorSchema = z.object({
  durF: z.number(),
  fMaestro: z.number(),
  fAgentes: z.number(),
  andares: z.array(z.number()),
  feixes: z.array(z.number()),
  fInvestidor: z.number(),
  entradas: z.array(z.number()),
  fVe: z.number(),
  fTrabalho: z.number(),
  fExecutado: z.number(),
  fIA: z.number(),
  rotuloMaestro: z.string(),
  rotuloInvestidor: z.string(),
  rotulosEntradas: z.array(z.string()),
});
export type MaestroEInvestidorProps = z.infer<typeof maestroEInvestidorSchema>;

export const maestroEInvestidorDefaults: MaestroEInvestidorProps = {
  durF: 656,
  fMaestro: 50,
  fAgentes: 89,
  andares: [127, 160, 174],
  feixes: [230, 256, 286],
  fInvestidor: 356,
  entradas: [397, 448, 491],
  fVe: 532,
  fTrabalho: 556,
  fExecutado: 582,
  fIA: 618,
  rotuloMaestro: "maestro",
  rotuloInvestidor: "investidor",
  rotulosEntradas: ["assinatura", "recursos", "direção"],
};

const ROT_FEIXE = ["ideia", "direção", "decisões"];

const Agente: React.FC<{ x: number; y: number; f: number; i: number; s?: number; quente?: number }> = ({
  x, y, f, i, s = 1, quente = 0,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={40 + quente * 26} fill={VIDRO.acento} opacity={0.07 + 0.03 * Math.sin(f * 0.2 + i) + quente * 0.2} />
    <circle r={21} fill={VIDRO.bg} stroke={VIDRO.tinta} strokeWidth={2.5} />
    <circle r={8 + quente * 4} fill={VIDRO.acento} />
    <circle r={31} fill="none" stroke={quente > 0.3 ? VIDRO.acento : VIDRO.apagado} strokeWidth={2.5}
            strokeDasharray="10 14" transform={`rotate(${f * 3 + i * 40})`} opacity={0.7} />
  </g>
);

const noFio = (i: number, t: number) => {
  const y0 = ENT_Y[i], y1 = slotY(ENT_ANDAR[i]) + FH / 2, xc = ENT_COT[i];
  const a = PX - xc, b = Math.abs(y1 - y0), c = xc - (CX + W / 2);
  const d = t * (a + b + c);
  if (d < a) return { x: PX - d, y: y0 };
  if (d < a + b) return { x: xc, y: y0 + Math.sign(y1 - y0) * (d - a) };
  return { x: xc - (d - a - b), y: y1 };
};
const lenFio = (i: number) =>
  PX - ENT_COT[i] + Math.abs(slotY(ENT_ANDAR[i]) + FH / 2 - ENT_Y[i]) + ENT_COT[i] - (CX + W / 2);

const Icone: React.FC<{ i: number; f: number; gira: number }> = ({ i, f, gira }) => {
  const b = { fill: "none", stroke: VIDRO.tinta, strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const c = { ...b, stroke: VIDRO.acento };
  return (
    <svg width={84} height={84} viewBox="-50 -50 100 100" style={{ flex: "none" }}>
      {i === 0 ? (
        <>
          <rect x={-40} y={-20} width={66} height={46} rx={7} {...b} />
          <line x1={-40} y1={-6} x2={26} y2={-6} {...b} />
          <g transform={`translate(26 -22) rotate(${f * 3})`}>
            <path d="M-15 0A15 15 0 1 1 0 15" {...c} />
            <path d="M-5 9L1 15L-5 21" {...c} />
          </g>
        </>
      ) : i === 1 ? (
        <>
          <rect x={-38} y={-26} width={70} height={52} rx={9} {...b} />
          <line x1={39} y1={-9} x2={39} y2={9} {...b} />
          <path d="M3 -17L-13 3H-1L-5 17L11 -3H-1Z" fill={VIDRO.acento} />
        </>
      ) : (
        <>
          <circle r={36} {...b} />
          {[0, 90, 180, 270].map((a) => <line key={a} x1={0} y1={-36} x2={0} y2={-28} {...b} transform={`rotate(${a})`} />)}
          <g transform={`rotate(${-90 + 150 * (1 - gira) + Math.sin(f * 0.12) * 3})`}>
            <path d="M0 -25L7 0H-7Z" fill={VIDRO.acento} />
            <path d="M0 25L7 0H-7Z" fill="none" stroke={VIDRO.apagado} strokeWidth={2.5} strokeLinejoin="round" />
          </g>
        </>
      )}
    </svg>
  );
};

const Conteudo: React.FC<MaestroEInvestidorProps> = (p) => {
  const f = useCurrentFrame();
  const ent = (at: number, d = 16) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });
  const op = (a: number) => interpolate(a, [0, 0.35], [0, 1], clamp);

  const abre = interpolate(f, [p.fInvestidor - 14, p.fInvestidor + 22], [0, 1], { ...clamp, easing: PASSEIO });
  const shift = 250 * (1 - abre);
  const dimMaestro = 1 - 0.45 * abre;
  const ve = interpolate(f, [p.fVe, p.fVe + 20], [0, 1], { ...clamp, easing: PASSEIO });
  const dimInv = 1 - 0.38 * ve;

  const gestos = [p.fMaestro, p.fAgentes, ...p.andares, ...p.feixes];
  const angEm = (ff: number) => {
    let a = -52 + Math.sin(ff * 0.07) * 2;
    for (const b of gestos) a -= 17 * interpolate(ff - b, [-8, 0, 24], [0, 1, 0], { ...clamp, easing: PASSEIO });
    a += 12 * interpolate(ff, [p.fInvestidor - 6, p.fInvestidor + 18], [0, 1], { ...clamp, easing: PASSEIO });
    a += 26 * interpolate(ff, [p.fVe - 4, p.fVe + 22], [0, 1], { ...clamp, easing: PASSEIO });
    return a;
  };
  const ang = angEm(f);
  const tip = { x: PIV.x + L * Math.cos((ang * Math.PI) / 180), y: PIV.y + L * Math.sin((ang * Math.PI) / 180) };
  const regendo = Math.max(0, ...gestos.map((b) => interpolate(f - b, [-4, 4, 30], [0, 1, 0], clamp)));
  const pontaAcesa = interpolate(f - p.fMaestro, [0, 10], [0.35, 1], clamp);

  const fAndar = [...p.andares, p.feixes[0], p.feixes[1]];
  const sobe = fAndar.map((b) => ent(b, 18));
  const coroa = ent(p.feixes[2] + 4, 18);
  const nivel = sobe.reduce((a, b) => a + b, 0);
  const yTopo = GY - nivel * STEP - coroa * (COROA.h + 10);
  const exec = interpolate(f - p.fExecutado, [0, 10], [0, 1], clamp);

  const inv = interpolate(f, [p.fInvestidor - 8, p.fInvestidor + 22], [0, 1], { ...clamp, easing: PASSEIO });
  const orb = interpolate(f, [p.fVe, p.fVe + 28], [0, 1], { ...clamp, easing: PASSEIO });
  const yA = Math.min(yTopo, GY - 250);
  const casas = [
    { x: CX - W / 2 - 80, y: yA + 40 },

    { x: CX + W / 2 + 80 - inv * (W / 2 - 72), y: yA + 40 - inv * 130 },
    { x: CX - 150, y: yA - 78 },
    { x: CX - W / 2 - 96, y: Math.min(GY - 60, yA + 210) },
    { x: CX + W / 2 + 96 - inv * (W + 192), y: Math.min(GY - 60, yA + 210 + inv * 170) },
  ];
  const iaQuente = interpolate(f - p.fIA, [0, 10, 40], [0, 1, 0.6], clamp);
  const agentes = casas.map((c, i) => {
    const nasce = ent(p.fAgentes + i * 4, 18);
    const bx = c.x + Math.sin(f * 0.07 + i * 2.1) * 8;
    const by = c.y + Math.cos(f * 0.09 + i * 1.3) * 10;
    const hx = tip.x + (bx - tip.x) * nasce, hy = tip.y + (by - tip.y) * nasce;

    const a = ((i * 72 + (f - p.fVe) * 2.2) * Math.PI) / 180;
    const ox = CX + Math.cos(a) * 400, oy = 610 + Math.sin(a) * 64;
    return {
      x: hx + (ox - hx) * orb, y: hy + (oy - hy) * orb, i, nasce,
      s: (0.5 + 0.6 * nasce) * (1 + orb * 0.18 * Math.sin(a)),
      atras: orb > 0.5 && Math.sin(a) < 0,
    };
  });
  const solda = (b: number) => interpolate(f - b, [0, 4, 26], [0, 1, 0], clamp);
  const soldando = Math.max(...fAndar.map(solda), 0.25 + 0.15 * Math.sin(f * 0.4)) * (1 - orb);

  const fio = p.entradas.map((b) => interpolate(f, [b + 5, b + 24], [0, 1], { ...clamp, easing: PASSEIO }));
  const energia = fio.reduce((a, b) => a + b, 0) / 3;
  const invOn = ent(p.fInvestidor, 16);

  const alvoFeixe = [
    { x: CX - W / 2, y: slotY(3) + FH / 2 },
    { x: CX - W / 2, y: slotY(4) + FH / 2 },
    { x: CX - COROA.w / 2, y: slotY(4) - 10 - COROA.h / 2 },
  ];
  const feixeVivo = interpolate(f, [p.fInvestidor - 10, p.fInvestidor + 20], [1, 0], clamp);
  const linha = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const desenhaAgente = (a: (typeof agentes)[number]) =>
    a.nasce <= 0.01 ? null : <Agente key={`ag${a.i}`} x={a.x} y={a.y} f={f} i={a.i} s={a.s} quente={iaQuente} />;

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="maestro" />
      <AbsoluteFill style={{ transform: `translateX(${shift}px)` }}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
          <line x1={CX - 340} y1={GY + 6} x2={CX + 340} y2={GY + 6} stroke={VIDRO.apagado} strokeWidth={3} {...linha} opacity={0.7} />
          <g opacity={interpolate(nivel + coroa, [0, 6], [0.55, 0], clamp)}>
            <rect x={CX - W / 2} y={slotY(4)} width={W} height={5 * STEP - 10} rx={22} fill="none" stroke={VIDRO.apagado}
                  strokeWidth={2.5} strokeDasharray="14 12" strokeDashoffset={-f * 0.5} />
            {[1, 2, 3, 4].map((k) => (
              <line key={k} x1={CX - W / 2 + 16} y1={slotY(k) + FH + 5} x2={CX + W / 2 - 16} y2={slotY(k) + FH + 5}
                    stroke={VIDRO.apagado} strokeWidth={2.5} strokeDasharray="6 14" />
            ))}
          </g>
          <ellipse cx={CX} cy={610} rx={400} ry={64} fill="none" stroke={VIDRO.apagado} strokeWidth={2.5}
                   strokeDasharray="4 16" strokeDashoffset={-f * 1.2} opacity={orb * 0.4} />
          {[0, 1, 2].map((i) => {
            if (fio[i] <= 0.001) return null;
            const d = `M${PX} ${ENT_Y[i]}H${ENT_COT[i]}V${slotY(ENT_ANDAR[i]) + FH / 2}H${CX + W / 2}`;
            const len = lenFio(i);
            return (
              <g key={`d${i}`}>
                <path d={d} stroke={VIDRO.apagado} strokeWidth={2.5} {...linha} strokeDasharray={`${len * fio[i]} ${len}`} opacity={0.5} />
                <path d={d} stroke={VIDRO.acento} strokeWidth={3} {...linha}
                      strokeDasharray={`${len * 0.16} ${len}`} strokeDashoffset={-len * fio[i] + len * 0.16}
                      opacity={fio[i] < 1 ? 1 : 0} />
                {fio[i] >= 1
                  ? [0, 1, 2].map((j) => {
                      const q = noFio(i, (f * 0.016 + j / 3 + i * 0.13) % 1);
                      return <circle key={j} cx={q.x} cy={q.y} r={6} fill={VIDRO.acento} />;
                    })
                  : null}
              </g>
            );
          })}
          {agentes.filter((a) => a.atras).map(desenhaAgente)}
        </svg>

        {sobe.map((s, k) => {
          if (s <= 0.001) return null;
          const aceso = interpolate(f - fAndar[k], [0, 10, 40], [0, 1, 0], clamp);
          const fim = interpolate(f - p.fExecutado - k * 3, [0, 10], [0, 1], clamp);
          const b1 = interpolate(f - fAndar[k], [4, 30], [0, 1], { ...clamp, easing: DESLIZE });
          const b2 = interpolate(f - p.fExecutado - k * 3, [0, 26], [0, 1], { ...clamp, easing: DESLIZE });
          const anel = Math.max(aceso, fim * 0.85);
          return (
            <div key={`a${k}`} style={{ position: "absolute", left: CX - W / 2, top: slotY(k), width: W,
              transform: `translateY(${(1 - s) * 80}px) scale(${0.95 + 0.05 * s})` }}>
              <Vidro raio={22} brilho={b1 > 0 && b1 < 1 ? b1 : b2} style={{ opacity: op(s) }}>
                <div style={{ position: "relative", height: FH, display: "flex", alignItems: "center",
                  justifyContent: "space-between", padding: "0 30px" }}>
                  {k >= 3 ? <Rotulo corpo={32}>{ROT_FEIXE[k - 3]}</Rotulo> : null}
                  <div style={{ display: "flex", gap: 18 }}>
                    {Array.from({ length: k >= 3 ? 2 : 6 }, (_, j) => {
                      const viva = orb > 0.2
                        ? Math.sin(f * 0.22 + j * 1.9 + k * 2.7) > -0.35
                        : Math.sin(f * 0.12 + j * 1.9 + k * 2.7) > 0.3 - energia * 0.7;
                      return (
                        <div key={j} style={{ width: 55, height: 40, borderRadius: 8,
                          border: `2.5px solid ${viva ? VIDRO.acento : "rgba(169,187,196,0.4)"}`,
                          background: viva ? comAlfa(VIDRO.acento, 0.7) : "transparent",
                          boxShadow: viva ? `0 0 ${14 + exec * 14}px ${comAlfa(VIDRO.acento, 0.6)}` : undefined }} />
                      );
                    })}
                  </div>
                  <div style={{ position: "absolute", inset: 0, borderRadius: 22, opacity: anel,
                    boxShadow: `inset 0 0 0 2.5px ${VIDRO.acento}, inset 0 0 44px ${comAlfa(VIDRO.acento, 0.35)}` }} />
                </div>
              </Vidro>
            </div>
          );
        })}
        {coroa > 0.001 ? (
          <div style={{ position: "absolute", left: CX - COROA.w / 2, top: slotY(4) - 10 - COROA.h, width: COROA.w,
            transform: `translateY(${(1 - coroa) * 60}px)` }}>
            <Vidro raio={22} brilho={interpolate(f - p.feixes[2], [8, 34], [0, 1], { ...clamp, easing: DESLIZE })}
                   style={{ opacity: op(coroa) }}>
              <div style={{ position: "relative", height: COROA.h, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Rotulo corpo={32}>{ROT_FEIXE[2]}</Rotulo>
                <div style={{ position: "absolute", inset: 0, borderRadius: 22,
                  opacity: Math.max(interpolate(f - p.feixes[2] - 4, [0, 10, 40], [0, 1, 0], clamp), exec * 0.85),
                  boxShadow: `inset 0 0 0 2.5px ${VIDRO.acento}, inset 0 0 40px ${comAlfa(VIDRO.acento, 0.35)}` }} />
              </div>
            </Vidro>
          </div>
        ) : null}

        <div style={{ position: "absolute", left: PX + 6, top: 176, opacity: op(invOn) * dimInv,
          transform: `translateX(${(1 - invOn) * 120}px)` }}>
          <Rotulo corpo={40}>{p.rotuloInvestidor}</Rotulo>
        </div>
        {[0, 1, 2].map((i) => {
          const mv = deslize(f, { entra: p.entradas[i], de: "dir", dist: 130 });
          const aceso = interpolate(f - p.entradas[i], [0, 10, 44], [0, 1, 0], clamp);
          return (
            <div key={`e${i}`} style={{ position: "absolute", left: PX, top: ENT_Y[i] - ROW_H / 2, width: PW, transform: mv.transform }}>
              <Vidro raio={26} brilho={interpolate(f - p.entradas[i], [4, 30], [0, 1], { ...clamp, easing: DESLIZE })}
                     style={{ opacity: (mv.opacity as number) * dimInv }}>
                <div style={{ position: "relative", height: ROW_H, display: "flex", alignItems: "center", gap: 20, padding: "0 26px" }}>
                  <Icone i={i} f={f} gira={ent(p.entradas[i] + 4, 26)} />
                  <Rotulo corpo={30}>{p.rotulosEntradas[i] ?? ""}</Rotulo>
                  <div style={{ position: "absolute", inset: 0, borderRadius: 26, opacity: aceso,
                    boxShadow: `inset 0 0 0 2.5px ${VIDRO.acento}, inset 0 0 44px ${comAlfa(VIDRO.acento, 0.3)}` }} />
                </div>
              </Vidro>
            </div>
          );
        })}

        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
          {[0, 1, 2].map((i) => (
            <rect key={`v${i}`} x={PX} y={ENT_Y[i] - ROW_H / 2} width={PW} height={ROW_H} rx={26} fill="none"
                  stroke={VIDRO.apagado} strokeWidth={2.5} strokeDasharray="12 12" strokeDashoffset={f * 0.4}
                  opacity={0.5 * op(ent(p.fInvestidor + 4 + i * 4)) * (1 - op(ent(p.entradas[i])))}
                  transform={`translate(${(1 - ent(p.fInvestidor + 4 + i * 4)) * 120} 0)`} />
          ))}
          {coroa > 0.5 ? (
            <g opacity={op((coroa - 0.5) * 2)}>
              <line x1={CX + 96} y1={slotY(4) - 10 - COROA.h} x2={CX + 96} y2={slotY(4) - 62 - COROA.h}
                    stroke={VIDRO.tinta} strokeWidth={2.5} {...linha} />
              <circle cx={CX + 96} cy={slotY(4) - 68 - COROA.h} r={6 + 2 * Math.sin(f * 0.25)} fill={VIDRO.acento} />
            </g>
          ) : null}
          {[0, 1, 2].map((i) => {
            const pr = interpolate(f, [p.feixes[i] - 3, p.feixes[i] + 9], [0, 1], { ...clamp, easing: DESLIZE });
            if (pr <= 0.001) return null;
            const t = alvoFeixe[i];
            const x2 = tip.x + (t.x - tip.x) * pr, y2 = tip.y + (t.y - tip.y) * pr;
            const quente = interpolate(f - p.feixes[i], [0, 6, 34], [1, 1, 0.45], clamp) * feixeVivo;
            return (
              <g key={`fx${i}`} opacity={quente}>
                <line x1={tip.x} y1={tip.y} x2={x2} y2={y2} stroke={VIDRO.tinta} strokeWidth={2.5} {...linha} opacity={0.7} />
                {pr >= 1
                  ? [0, 1].map((j) => {
                      const u = (f * 0.028 + j / 2 + i * 0.2) % 1;
                      return <circle key={j} cx={tip.x + (t.x - tip.x) * u} cy={tip.y + (t.y - tip.y) * u} r={5.5} fill={VIDRO.acento} />;
                    })
                  : null}
                <circle cx={x2} cy={y2} r={8} fill={VIDRO.acento} />
              </g>
            );
          })}
          {f >= p.fTrabalho
            ? [0, 1, 2, 3, 4].map((j) => {
                const u = ((f - p.fTrabalho) / 50 + j / 5) % 1;
                const x = CX - 150 + j * 62 + Math.sin(j * 3.1) * 14;
                return (
                  <g key={`o${j}`} opacity={interpolate(u, [0, 0.18, 0.75, 1], [0, 1, 1, 0]) * ent(p.fTrabalho + j * 4, 12)}
                     transform={`translate(${x} ${slotY(4) - COROA.h - 40 - u * 150})`}>
                    <rect x={-24} y={-17} width={48} height={34} rx={9} fill={comAlfa(VIDRO.acento, 0.14)} stroke={VIDRO.acento} strokeWidth={2.5} />
                    <path d="M-10 0l7 7 13-14" stroke={VIDRO.tinta} strokeWidth={3} {...linha} />
                  </g>
                );
              })
            : null}
          {agentes.map((a) =>
            a.nasce > 0.01 && orb < 0.9 && nivel > 0.05 ? (
              <line key={`s${a.i}`} x1={a.x} y1={a.y} x2={a.x < CX ? CX - W / 2 + 6 : CX + W / 2 - 6}
                    y2={a.i === 2 ? yTopo : Math.min(GY - 8, a.y + 10)}
                    stroke={VIDRO.acento} strokeWidth={2.5} strokeDasharray="6 9" strokeDashoffset={-f * 1.6}
                    opacity={soldando * a.nasce} />
            ) : null,
          )}
          {agentes.filter((a) => !a.atras).map(desenhaAgente)}
          <g opacity={dimMaestro}>
            <circle cx={tip.x} cy={tip.y} r={30 + regendo * 26} fill={VIDRO.acento} opacity={(0.1 + regendo * 0.22) * pontaAcesa} />
            <g transform={`translate(${PIV.x} ${PIV.y}) rotate(${ang})`}>
              <path d={`M0 -7L${L} -2V2L0 7Z`} fill={VIDRO.tinta} />
              <ellipse cx={-30} cy={0} rx={40} ry={21} fill={VIDRO.bg} stroke={VIDRO.tinta} strokeWidth={3} />
              <line x1={-48} y1={-8} x2={-48} y2={8} stroke={VIDRO.apagado} strokeWidth={2.5} {...linha} />
            </g>
            <circle cx={tip.x} cy={tip.y} r={7 + regendo * 3} fill={VIDRO.acento} opacity={pontaAcesa} />
          </g>
        </svg>

        <div style={{ position: "absolute", left: PIV.x - 150, top: PIV.y + 66,
          ...deslize(f, { entra: p.fMaestro, de: "baixo", dist: 34 }) }}>
          <div style={{ opacity: dimMaestro }}><Rotulo corpo={40}>{p.rotuloMaestro}</Rotulo></div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: GY + 44, display: "flex", justifyContent: "center",
          ...deslize(f, { entra: p.fExecutado, de: "baixo", dist: 50 }) }}>
          <Pilula corpo={42}>executado</Pilula>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const MotionMaestroEInvestidor: React.FC<MaestroEInvestidorProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

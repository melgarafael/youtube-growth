import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Rotulo, VIDRO, Vidro, comAlfa } from "./vidro";

const CX = 960, W = 1100, X0 = CX - W / 2, BASE = 780, FAIXA = 130, H = 400, TOPO = BASE - H, PASSO = H + 26;
const MESA = { w: 150, h: 84, y: 486 };
const MESAS = [0, 1, 2, 3, 4].map((i) => CX + (i - 2) * 200);
const CAM_Y = 560;

export const vpsAndarDoPredioSchema = z.object({
  durF: z.number(),
  fVps: z.number(),
  fMotor: z.number(),
  fTrabalhadores: z.number(),
  fTerreno: z.number(),
  fOpera: z.number(),
  fEscritorio: z.number(),
  fAndar: z.number(),
  fPredio: z.number(),
  fVolta: z.number(),
  fEspaco: z.number(),
  fAgentes: z.number(),
  rotuloVps: z.string(),
  rotuloTerreno: z.string(),
  rotuloEscritorio: z.string(),
});
export type VpsAndarDoPredioProps = z.infer<typeof vpsAndarDoPredioSchema>;

export const vpsAndarDoPredioDefaults: VpsAndarDoPredioProps = {
  durF: 421,
  fVps: 49,
  fMotor: 104,
  fTrabalhadores: 125,
  fTerreno: 192,
  fOpera: 261,
  fEscritorio: 286,
  fAndar: 314,
  fPredio: 326,
  fVolta: 356,
  fEspaco: 378,
  fAgentes: 403,
  rotuloVps: "VPS",
  rotuloTerreno: "terreno",
  rotuloEscritorio: "escritório",
};

const Conteudo: React.FC<VpsAndarDoPredioProps> = (p) => {
  const f = useCurrentFrame();
  const ent = (at: number, d = 16) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });
  const pas = (a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: PASSEIO });
  const op = (a: number) => interpolate(a, [0, 0.35], [0, 1], clamp);
  const linha = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

  const longe = pas(p.fAndar, p.fPredio + 10), volta = pas(p.fVolta, p.fEspaco);
  const cam = 1.15 - 0.73 * longe + 0.58 * volta;
  const perto = interpolate(cam, [0.5, 0.85], [0, 1], clamp);

  const liga = ent(p.fVps, 12);
  const motor = ent(p.fMotor, 16);
  const gira = Math.max(0, f - p.fMotor);
  const angMotor = gira < 30 ? gira * gira * 0.2 : 180 + (gira - 30) * 12;
  const terreno = pas(p.fTerreno, p.fTerreno + 24);
  const corda = pas(p.fTerreno + 2, p.fTerreno + 30);
  const sala = pas(p.fEscritorio, p.fEscritorio + 20);
  const h = FAIXA + (H - FAIXA) * sala;
  const forca = pas(p.fTrabalhadores, p.fTrabalhadores + 18);

  const mx = CX - 470 * terreno, my = 500 - 190 * terreno, ms = 1 - 0.45 * terreno;
  const postoY = BASE - FAIXA - (BASE - FAIXA - MESA.y - MESA.h) * sala;
  const aceso = Math.max(
    interpolate(f - p.fVps, [0, 10, 40], [0, 1, 0.25], clamp) * (1 - sala),
    longe * (1 - 0.5 * volta),
    interpolate(f - p.fAgentes, [0, 10], [0, 1], clamp),
  );
  const b1 = interpolate(f - p.fVps, [2, 28], [0, 1], { ...clamp, easing: DESLIZE });
  const b2 = interpolate(f - p.fEscritorio, [4, 30], [0, 1], { ...clamp, easing: DESLIZE });
  const b3 = interpolate(f - p.fAgentes, [0, 18], [0, 1], { ...clamp, easing: DESLIZE });
  const brilho = b1 > 0 && b1 < 1 ? b1 : b2 > 0 && b2 < 1 ? b2 : b3;
  const iaQuente = interpolate(f - p.fAgentes, [0, 10], [0, 1], clamp);
  const per = 2 * (W + 36) + 2 * (H + 36);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="andar" />
      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: `${CX}px ${CAM_Y}px` }}>
        {longe > 0.001
          ? [-3, -2, -1, 1, 2, 3].map((k) => {
              const s = ent(p.fAndar + Math.abs(k) * 3, 16);
              return (
                <div key={k} style={{ position: "absolute", left: X0, top: TOPO + k * PASSO, width: W,
                  transform: `translateY(${(1 - s) * Math.sign(k) * 70}px)` }}>
                  <Vidro raio={30} style={{ opacity: op(s) * (0.7 - 0.5 * volta) }}>
                    <div style={{ height: H, display: "flex", alignItems: "center", justifyContent: "center", gap: 40 }}>
                      {[0, 1, 2, 3, 4, 5].map((j) => (
                        <div key={j} style={{ width: 120, height: 170, borderRadius: 14,
                          border: "3px solid rgba(169,187,196,0.35)",
                          background: Math.sin(k * 5.3 + j * 2.1 + Math.floor(f / 16)) > 0.55 ? "rgba(169,187,196,0.2)" : "transparent" }} />
                      ))}
                    </div>
                  </Vidro>
                </div>
              );
            })
          : null}

        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
          {terreno > 0.001 ? (
            <rect x={X0 - 18} y={TOPO - 18} width={W + 36} height={H + 36} rx={44} stroke={VIDRO.tinta}
                  strokeWidth={2.5} strokeDasharray={`${per * corda} ${per}`} opacity={0.75 * (1 - sala)} {...linha} />
          ) : null}
          {forca > 0.001
            ? MESAS.map((x, i) => {
                const x2 = mx + (x - mx) * forca, y2 = my + (postoY - my) * forca;
                const t = (f * 0.03 + i * 0.21) % 1;
                const r = f >= p.fOpera ? ((f - p.fOpera + i * 6) % 36) / 36 : 0;
                return (
                  <g key={i} opacity={1 - 0.6 * sala}>
                    <line x1={mx} y1={my} x2={x2} y2={y2} stroke={VIDRO.apagado} strokeWidth={2.5} opacity={0.6} />
                    <circle cx={mx + (x - mx) * t * forca} cy={my + (postoY - my) * t * forca} r={6} fill={VIDRO.acento} />
                    <circle cx={x2} cy={y2} r={11} fill={VIDRO.bg} stroke={VIDRO.acento} strokeWidth={2.5}
                            opacity={interpolate(forca, [0.3, 0.7], [0, 1], clamp)} />
                    {f >= p.fOpera && sala < 1 ? (
                      <circle cx={x} cy={postoY} r={12 + r * 40} fill="none" stroke={VIDRO.acento} strokeWidth={2.5}
                              opacity={(1 - r) * 0.8} />
                    ) : null}
                  </g>
                );
              })
            : null}
        </svg>

        <div style={{ position: "absolute", left: X0, top: BASE - h, width: W }}>
          <Vidro raio={30} brilho={brilho}>
            <div style={{ position: "relative", height: h }}>
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: FAIXA, display: "flex",
                alignItems: "center", justifyContent: "space-between", padding: "0 44px",
                borderTop: `1.5px solid rgba(255,255,255,${0.14 * sala})` }}>
                <div style={{ opacity: 0.35 + 0.65 * liga * Math.max(perto, 0.001) }}>
                  <Rotulo corpo={46} cor={liga > 0.5 ? VIDRO.acento : VIDRO.apagado}>{p.rotuloVps}</Rotulo>
                </div>
                <div style={{ display: "flex", gap: 16 }}>
                  {Array.from({ length: 14 }, (_, i) => (
                    <div key={i} style={{ width: 3, height: 54, borderRadius: 2, background: VIDRO.apagado, opacity: 0.45 }} />
                  ))}
                </div>
                <div style={{ display: "flex", gap: 22 }}>
                  {[0, 1, 2, 3].map((i) => {
                    const on = liga > 0.5 && Math.sin(f * 0.22 + i * 1.7) > -0.3;
                    return <div key={i} style={{ width: 18, height: 18, borderRadius: "50%",
                      background: on ? VIDRO.acento : "rgba(169,187,196,0.3)",
                      boxShadow: on ? `0 0 16px ${VIDRO.acento}` : undefined }} />;
                  })}
                </div>
              </div>
              {liga < 0.99 ? (
                <div style={{ position: "absolute", top: 0, bottom: 0, width: 3, left: `${((f % 44) / 44) * 100}%`,
                  background: VIDRO.tinta, opacity: 0.35 * (1 - liga) }} />
              ) : null}
              <div style={{ position: "absolute", inset: 0, borderRadius: 30, opacity: aceso,
                boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, inset 0 0 70px ${comAlfa(VIDRO.acento, 0.32)}` }} />
            </div>
          </Vidro>
        </div>

        {MESAS.map((x, i) => {
          const mv = deslize(f, { entra: p.fEscritorio + 8 + i * 4, de: "baixo", dist: 60 });
          const on = interpolate(f - (p.fEspaco + i * 5 + 6), [0, 10], [0, 1], clamp);
          return (
            <div key={i} style={{ position: "absolute", left: x - MESA.w / 2, top: MESA.y, width: MESA.w, transform: mv.transform }}>
              <Vidro raio={18} style={{ opacity: mv.opacity }}>
                <div style={{ height: MESA.h, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <div style={{ width: 84, height: 40, borderRadius: 8,
                    border: `2.5px solid ${on > 0.5 ? VIDRO.acento : "rgba(169,187,196,0.5)"}`,
                    background: `${comAlfa(VIDRO.acento, on * (0.55 + 0.2 * Math.sin(f * 0.3 + i)))}`,
                    boxShadow: on > 0.5 ? `0 0 ${18 + iaQuente * 18}px ${comAlfa(VIDRO.acento, 0.6)}` : undefined }} />
                </div>
              </Vidro>
            </div>
          );
        })}

        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
          {motor > 0.001 ? (
            <g transform={`translate(${mx} ${my + (1 - motor) * 50}) scale(${ms})`} opacity={op(motor) * (1 - 0.45 * sala)}>
              {[0, 1].map((i) => {
                const r = ((gira + i * 20) % 40) / 40;
                return <circle key={i} r={84 + r * 90} fill="none" stroke={VIDRO.acento} strokeWidth={2.5}
                               opacity={(1 - r) * 0.55 * (1 - terreno * 0.6)} />;
              })}
              <circle r={84} fill={VIDRO.bg} fillOpacity={0.92} stroke={VIDRO.tinta} strokeWidth={3} />
              {Array.from({ length: 8 }, (_, i) => (
                <line key={i} x1={22} y1={0} x2={68} y2={0} stroke={VIDRO.acento} strokeWidth={3} {...linha}
                      transform={`rotate(${angMotor + i * 45})`} />
              ))}
              <circle r={13} fill={VIDRO.acento} />
            </g>
          ) : null}
          {MESAS.map((x, i) => {
            const ag = ent(p.fEspaco - 6 + i * 5, 18);
            if (ag <= 0.001) return null;
            const ay = MESA.y - 52 - (1 - ag) * 240 + Math.sin(f * 0.1 + i * 1.7) * 4;
            return (
              <g key={i} transform={`translate(${x} ${ay})`} opacity={op(ag)}>
                <circle r={38 + iaQuente * 24} fill={VIDRO.acento} opacity={0.08 + iaQuente * 0.2} />
                <circle r={21} fill={VIDRO.bg} stroke={VIDRO.tinta} strokeWidth={2.5} />
                <circle r={8 + iaQuente * 4} fill={VIDRO.acento} />
                <circle r={31} fill="none" stroke={iaQuente > 0.3 ? VIDRO.acento : VIDRO.apagado} strokeWidth={2.5}
                        strokeDasharray="10 14" transform={`rotate(${f * 3 + i * 40})`} opacity={0.75} />
              </g>
            );
          })}
        </svg>

        <div style={{ position: "absolute", right: 1920 - X0 - W, top: TOPO - 96,
          ...deslize(f, { entra: p.fTerreno + 4, sai: p.fEscritorio - 6, de: "dir", dist: 80 }) }}>
          <Rotulo corpo={40}>{p.rotuloTerreno}</Rotulo>
        </div>
        <div style={{ position: "absolute", right: 1920 - X0 - W, top: TOPO - 96,
          ...deslize(f, { entra: p.fEscritorio + 3, de: "dir", dist: 80 }) }}>
          <div style={{ opacity: perto }}><Rotulo corpo={40}>{p.rotuloEscritorio}</Rotulo></div>
        </div>
      </AbsoluteFill>

      <div style={{ position: "absolute", left: CX + (W / 2) * cam + 44, top: CAM_Y + (TOPO + H / 2 - CAM_Y) * cam - 26,
        ...deslize(f, { entra: p.fAndar + 8, sai: p.fVolta - 2, de: "dir", dist: 90 }) }}>
        <Rotulo corpo={40}>andar</Rotulo>
      </div>
    </AbsoluteFill>
  );
};

export const MotionVpsAndarDoPredio: React.FC<VpsAndarDoPredioProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

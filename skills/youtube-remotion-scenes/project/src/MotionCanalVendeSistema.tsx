import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Pilula, Rotulo, SAIDA, SANS, VIDRO, Vidro } from "./vidro";

export const canalVendeSistemaSchema = z.object({
  durF: z.number(),
  fSistema: z.number(),
  fCalendario: z.number(),
  fEscala: z.number(),
  fAuto: z.number(),
  fReps: z.number(),
  fSaas: z.number(),
  fCanal: z.number(),
  fDivulgar: z.number(),
  fAcende: z.number(),
  fDonos: z.number(),
});
export type CanalVendeSistemaProps = z.infer<typeof canalVendeSistemaSchema>;

export const canalVendeSistemaDefaults: CanalVendeSistemaProps = {
  durF: 978,
  fSistema: 45,
  fCalendario: 114,
  fEscala: 165,
  fAuto: 366,
  fReps: 462,
  fSaas: 645,
  fCanal: 723,
  fDivulgar: 780,
  fAcende: 876,
  fDonos: 924,
};

const MX = 60, MY = 390, MW = 300, MH = 300;
const SX = 400, SW = 520, SY0 = 445, SH0 = 190, SY1 = 170, SH1 = 740;
const CEL = 48, PASSO = 56, GX = 96, GY = 250, LIN = 76;
const CX = 990, CY = 400, CW = 300, CH = 220;
const REPS: [number, number][] = [[1490, 250], [1640, 250], [1790, 250]];
const DONOS: [number, number][] = [[1545, 800], [1765, 800]];
const DIAS = ["D", "S", "T", "Q", "Q", "S", "S"];

const FOLGAS: [number, number][][] = [
  [[0, 1], [0, 1], [0, 6], [0, 6], [5, 6]],
  [[0, 1], [1, 2], [3, 4], [4, 5], [0, 6]],
  [[2, 3], [5, 6], [0, 1], [1, 2], [4, 5]],
];
const acesas = (folga: [number, number]) => [0, 1, 2, 3, 4, 5, 6].filter((c) => !folga.includes(c));

const vis = (f: number, at: number, d = 8) => interpolate(f - at, [0, d], [0, 1], clamp);
const foco = (f: number, at: number, seg = 40) => interpolate(f - at, [0, 10, seg, seg + 30], [0, 1, 1, 0], clamp);
const tom = (a: number) => interpolateColors(a, [0, 1], [VIDRO.apagado, VIDRO.acento]);
const varre = (f: number, at: number) => interpolate(f - at, [0, 28], [0, 1], { ...clamp, easing: DESLIZE }) % 1;

const Aro: React.FC<{ o: number; raio?: number }> = ({ o, raio = 30 }) => (
  <div style={{ position: "absolute", inset: 0, borderRadius: raio, opacity: o, pointerEvents: "none",
    boxShadow: `inset 0 0 0 2px ${VIDRO.acento}, 0 0 50px ${VIDRO.acento}55` }} />
);

const Loja: React.FC<{ cor: string; s?: number }> = ({ cor, s = 1 }) => (
  <g transform={`scale(${s})`} fill="none" stroke={VIDRO.tinta} strokeWidth={6 / s} strokeLinejoin="round" strokeLinecap="round">
    <path d="M -90 -20 V 90 H 90 V -20" fill="rgba(9,15,20,0.9)" />
    <path d="M -104 -70 H 104 L 116 -20 H -116 Z" fill={cor} fillOpacity={0.22} stroke={cor} />
    <path d="M -58 -70 L -64 -20 M 0 -70 V -20 M 58 -70 L 64 -20" stroke={cor} />
    <path d="M -20 90 V 24 H 20 V 90" />
    <path d="M -66 16 H -40 V 46 H -66 Z M 40 16 H 66 V 46 H 40 Z" stroke={cor} />
  </g>
);

const Pessoa: React.FC<{ a: number }> = ({ a }) => {
  const cor = tom(a);
  return (
    <g fill="none" stroke={cor} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" opacity={0.55 + 0.45 * a}
       style={{ filter: a > 0 ? `drop-shadow(0 0 ${16 * a}px ${VIDRO.acento})` : undefined }}>
      <circle cy={-62} r={24} fill={cor} fillOpacity={0.15 + 0.5 * a} />
      <path d="M -44 50 V 6 a 44 40 0 0 1 88 0 V 50" fill="rgba(9,15,20,0.9)" />
      <rect x={-30} y={34} width={60} height={44} rx={8} fill={cor} fillOpacity={0.2 + 0.6 * a} />
      <path d="M -12 34 V 22 H 12 V 34" />
    </g>
  );
};

const Conteudo: React.FC<CanalVendeSistemaProps> = (p) => {
  const f = useCurrentFrame();

  const k = interpolate(f, [p.fReps - 34, p.fReps + 16], [1, 0], { ...clamp, easing: PASSEIO });
  const fim = interpolate(f, [p.durF - 8, p.durF], [0, 1], { ...clamp, easing: SAIDA });
  const camX = k * 300 + Math.sin(f / 70) * 8 - 14 * vis(f, p.fCanal, 60) - fim * 180;
  const camY = Math.cos(f / 90) * 6;
  const cam = 1 + 0.3 * k + 0.012 * Math.sin(f / 110);

  const merc = deslize(f, { entra: -12, de: "esq", dist: 120 });
  const carro = interpolate(f, [-4, 30], [-150, 0], { ...clamp, easing: DESLIZE }) + Math.sin(f / 28) * 5;
  const mercAc = Math.max(foco(f, 4, 40), vis(f, p.fDonos, 12));

  const sis = deslize(f, { entra: p.fSistema, dur: 18, de: "dir", dist: 140 });
  const g = interpolate(f, [p.fCalendario, p.fCalendario + 26], [0, 1], { ...clamp, easing: DESLIZE });
  const sy = SY0 + (SY1 - SY0) * g, sh = SH0 + (SH1 - SH0) * g;
  const auto = vis(f, p.fAuto, 12);
  const sisAc = Math.max(foco(f, p.fSistema, 50), foco(f, p.fAuto, 70), foco(f, p.fSaas, 40), vis(f, p.fAcende + 30, 14));
  const pulso = ((f - p.fAuto) % 50) / 50;
  const saas = deslize(f, { entra: p.fSaas, dur: 20, de: "dir", dist: 220 });

  const canal = deslize(f, { entra: p.fCanal, dur: 20, de: "baixo", dist: 120 });
  const canalAc = vis(f, p.fCanal + 4, 12) * (0.75 + 0.25 * Math.sin(f / 9));

  const repsAc = vis(f, p.fAcende, 14);
  const donosAc = vis(f, p.fDonos + 12, 12);
  const linhaR = interpolate(f, [p.fAcende - 6, p.fAcende + 16], [0, 1], { ...clamp, easing: DESLIZE });
  const linhaD = interpolate(f, [p.fDonos + 2, p.fDonos + 20], [0, 1], { ...clamp, easing: DESLIZE });

  const venda = (de: [number, number], t0: number, i: number) => {
    const t = ((f - t0) / 34 + i / 3) % 1;
    if (f < t0 + (i * 34) / 3) return null;
    const x = interpolate(t, [0, 0.45, 0.8, 1], [de[0], CX + CW, CX, SX + SW]);
    const y = interpolate(t, [0, 0.45, 0.8, 1], [de[1], CY + CH / 2, CY + CH / 2, CY + CH / 2]);
    return <circle key={`${de[1]}-${i}`} cx={x} cy={y} r={10} fill={VIDRO.acento} opacity={Math.sin(t * Math.PI) ** 0.5}
                   style={{ filter: `drop-shadow(0 0 10px ${VIDRO.acento})` }} />;
  };
  const RX = REPS[0][0] - 70, RYc = REPS[0][1] + 40, DXc = DONOS[0][0] - 110, DYc = DONOS[0][1];

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="canal-sistema" />
      <AbsoluteFill style={{ transformOrigin: "0% 50%", opacity: fim > 0 ? 1 - fim : undefined,
        transform: `translate(${camX}px, ${camY}px) scale(${cam})` }}>

        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }} fill="none" strokeLinecap="round">
          <path d={`M ${MX + MW - 20} 540 H ${SX}`} stroke={VIDRO.apagado} strokeWidth={3} strokeDasharray="10 12" strokeDashoffset={-f * 0.8}
                opacity={0.7 * vis(f, p.fSistema + 10, 12)} />
          <path d={`M ${CX} ${CY + CH / 2} H ${SX + SW}`} stroke={VIDRO.acento} strokeWidth={3} opacity={0.8 * vis(f, p.fAcende + 6, 12)} />
          {f >= p.fDivulgar ? [0, 1, 2, 3].map((i) => {
            const t = ((f - p.fDivulgar) / 48 + i / 4) % 1;
            if (f - p.fDivulgar < (i * 48) / 4) return null;
            const r = 170 + 190 * t, c = Math.cos(0.62) * r, s = Math.sin(0.62) * r;
            const ox = CX + CW / 2, oy = CY + CH / 2;
            return <path key={i} d={`M ${ox + c} ${oy - s} A ${r} ${r} 0 0 1 ${ox + c} ${oy + s}`} stroke={VIDRO.acento}
                         strokeWidth={5} opacity={0.85 * Math.sin(t * Math.PI)} />;
          }) : null}
          <path d={`M ${CX + CW} ${CY + 60} C ${CX + CW + 90} ${CY + 60}, ${RX - 90} ${RYc}, ${RX} ${RYc}`} pathLength={1}
                stroke={VIDRO.acento} strokeWidth={4} strokeDasharray="1" strokeDashoffset={1 - linhaR} opacity={linhaR > 0 ? 0.9 : 0} />
          <path d={`M ${CX + CW} ${CY + CH - 60} C ${CX + CW + 90} ${CY + CH - 60}, ${DXc - 90} ${DYc}, ${DXc} ${DYc}`} pathLength={1}
                stroke={VIDRO.acento} strokeWidth={4} strokeDasharray="1" strokeDashoffset={1 - linhaD} opacity={linhaD > 0 ? 0.9 : 0} />
          {[0, 1, 2].map((i) => venda([RX, RYc], p.fAcende + 10, i))}
          {[0, 1, 2].map((i) => venda([DXc, DYc], p.fDonos + 16, i))}
        </svg>

        <div style={{ position: "absolute", left: MX, top: MY, width: MW, height: MH, ...merc }}>
          <svg viewBox="-150 -150 300 300" width={MW} height={MH} style={{ overflow: "visible" }} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <g transform="translate(0 -30)" style={{ filter: `drop-shadow(0 0 ${20 * mercAc}px ${VIDRO.acento})` }}>
              <Loja cor={VIDRO.acento} s={1.15} />
            </g>
            <g transform={`translate(${-78 + carro} 92)`} stroke={VIDRO.acento} strokeWidth={6}>
              <path d="M -52 -40 H -34 L -20 14 H 36 L 46 -22 H -28" fill="rgba(9,15,20,0.9)" />
              <circle cx={-14} cy={32} r={9} fill={VIDRO.acento} />
              <circle cx={30} cy={32} r={9} fill={VIDRO.acento} />
            </g>
          </svg>
          <div style={{ position: "absolute", left: 0, right: 0, top: MH - 6, display: "flex", justifyContent: "center" }}>
            <Rotulo corpo={24}>supermercados</Rotulo>
          </div>
        </div>

        <div style={{ position: "absolute", left: SX, top: sy, width: SW, height: sh, transform: sis.transform }}>
          <Vidro raio={34} densidade={0.7} brilho={Math.max(varre(f, p.fSistema + 4), varre(f, p.fAuto))}
                 style={{ opacity: Number(sis.opacity), height: sh }}>
            <div style={{ height: SH1, position: "relative" }}>
              <svg viewBox="-50 -50 100 100" width={96} height={96} style={{ position: "absolute", left: 34, top: 46 }}
                   fill="none" stroke={VIDRO.acento} strokeWidth={6} strokeLinejoin="round">
                <path d="M 0 -42 L 38 -22 V 22 L 0 42 L -38 22 V -22 Z" fill={VIDRO.acento} fillOpacity={0.14} />
                <path d="M -38 -22 L 0 -2 L 38 -22 M 0 -2 V 42" />
              </svg>
              <div style={{ position: "absolute", left: 144, top: 76 }}><Rotulo corpo={34}>sistema</Rotulo></div>
              <svg viewBox="-60 -60 120 120" width={84} height={84} style={{ position: "absolute", right: 22, top: 54, opacity: auto, overflow: "visible" }} fill="none">
                <circle r={30 + 44 * pulso} stroke={VIDRO.acento} strokeWidth={3} opacity={(1 - pulso) * 0.8} />
                <g transform={`rotate(${(f - p.fAuto) * 2.2})`} stroke={VIDRO.acento} strokeLinecap="round">
                  {Array.from({ length: 8 }, (_, i) => (
                    <path key={i} d="M 0 -30 V -44" strokeWidth={13} transform={`rotate(${i * 45})`} />
                  ))}
                  <circle r={28} strokeWidth={9} fill="rgba(9,15,20,0.9)" />
                  <circle r={9} fill={VIDRO.acento} stroke="none" />
                </g>
              </svg>

              <div style={{ position: "absolute", left: 0, top: 0, opacity: g }}>
                {DIAS.map((d, c) => (
                  <div key={c} style={{ position: "absolute", left: GX + c * PASSO, top: GY - 62, width: CEL, textAlign: "center",
                    fontFamily: SANS, fontWeight: 800, fontSize: 34, color: VIDRO.tinta, opacity: vis(f, p.fCalendario + 8 + c * 3, 8) }}>{d}</div>
                ))}
                <div style={{ position: "absolute", left: GX - 5 + (3 + 3 * Math.sin((f - p.fCalendario) / 34)) * PASSO, top: GY - 8,
                  width: CEL + 10, height: 5 * LIN - 12, borderRadius: 14, boxShadow: `inset 0 0 0 2px ${VIDRO.tinta}`, opacity: 0.3 }} />
                {[0, 1, 2, 3, 4].map((r) => {
                  const at = p.fCalendario + 20 + r * 40;
                  const m = deslize(f, { entra: at, dur: 14, de: "esq", dist: 40 });
                  const a1 = interpolate(f - (p.fAuto + 8 + r * 7), [0, 26], [0, 1], { ...clamp, easing: PASSEIO });
                  const a2 = interpolate(f - (p.fAuto + 190 + r * 7), [0, 26], [0, 1], { ...clamp, easing: PASSEIO });
                  const [A, B, C] = FOLGAS.map((l) => acesas(l[r]));
                  return (
                    <div key={r} style={{ position: "absolute", left: 0, top: GY + r * LIN, ...m }}>
                      <svg viewBox="-24 -24 48 48" width={48} height={48} style={{ position: "absolute", left: 30, top: 0 }}>
                        <circle cy={-8} r={9} fill={VIDRO.tinta} />
                        <path d="M -16 22 a 16 17 0 0 1 32 0 Z" fill={VIDRO.tinta} />
                      </svg>
                      {DIAS.map((_, c) => (
                        <div key={c} style={{ position: "absolute", left: GX + c * PASSO, top: 0, width: CEL, height: CEL, borderRadius: 12,
                          background: "rgba(255,255,255,0.05)", boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.2)" }} />
                      ))}
                      {A.map((cA, j) => {
                        const col = cA + (B[j] - cA) * a1 + (C[j] - B[j]) * a2;
                        return (
                          <div key={j} style={{ position: "absolute", left: GX + col * PASSO, top: 0, width: CEL, height: CEL, borderRadius: 12,
                            background: VIDRO.acento, opacity: vis(f, at + 6 + j * 4, 7),
                            boxShadow: `0 0 ${14 + 10 * Math.sin(f / 11 + r + j)}px ${VIDRO.acento}88, inset 0 1px 0 #FFFFFF99` }} />
                        );
                      })}
                    </div>
                  );
                })}
                <div style={{ position: "absolute", left: 40, top: GY + 5 * LIN + 26, width: 400, ...deslize(f, { entra: p.fEscala, dur: 16, de: "baixo", dist: 40 }) }}>
                  <Rotulo corpo={36}>escala 5x2</Rotulo>
                </div>
              </div>
            </div>
          </Vidro>
          <Aro o={Number(sis.opacity) * sisAc} raio={34} />
        </div>

        <div style={{ position: "absolute", left: SX + SW - 170, top: SY1 - 64, ...saas }}>
          <Pilula corpo={52}>SaaS</Pilula>
        </div>

        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }} fill="none">
          {REPS.map(([x, y], i) => {
            const m = interpolate(f - (p.fReps + i * 10), [0, 18], [0, 1], { ...clamp, easing: DESLIZE });
            return (
              <g key={i} transform={`translate(${x + (1 - m) * 120} ${y + Math.sin(f / 22 + i * 1.7) * 5}) scale(1.15)`} opacity={Math.min(1, m * 3)}>
                <Pessoa a={vis(f, p.fAcende + i * 6, 12)} />
              </g>
            );
          })}
          {DONOS.map(([x, y], i) => {
            const m = interpolate(f - (p.fDonos + i * 6), [0, 16], [0, 1], { ...clamp, easing: DESLIZE });
            return (
              <g key={i} transform={`translate(${x + (1 - m) * 120} ${y})`} opacity={Math.min(1, m * 3)}
                 style={{ filter: `drop-shadow(0 0 ${18 * donosAc}px ${VIDRO.acento})` }}>
                <Loja cor={tom(donosAc)} s={0.72} />
              </g>
            );
          })}
        </svg>
        <div style={{ position: "absolute", left: REPS[0][0] - 70, top: REPS[0][1] + 122, ...deslize(f, { entra: p.fReps + 20, dur: 16, de: "dir", dist: 60 }) }}>
          <Rotulo corpo={30} cor={tom(repsAc)}>representantes</Rotulo>
        </div>
        <div style={{ position: "absolute", left: DONOS[0][0] - 20, top: DONOS[0][1] + 88, ...deslize(f, { entra: p.fDonos + 10, dur: 14, de: "dir", dist: 60 }) }}>
          <Rotulo corpo={30}>donos</Rotulo>
        </div>

        <div style={{ position: "absolute", left: CX, top: CY, width: CW, height: CH, transform: canal.transform }}>
          <Vidro raio={36} densidade={0.8} brilho={varre(f, p.fCanal + 4)} style={{ opacity: Number(canal.opacity), height: CH }}>
            <svg viewBox={`0 0 ${CW} ${CH}`} width={CW} height={CH} fill="none" strokeLinejoin="round">
              <rect x={24} y={24} width={CW - 48} height={CH - 48} rx={22} fill={VIDRO.acento} fillOpacity={0.16 + 0.1 * canalAc} stroke={VIDRO.acento} strokeWidth={5} />
              <path d={`M ${CW / 2 - 28} ${CH / 2 - 40} L ${CW / 2 + 44} ${CH / 2} L ${CW / 2 - 28} ${CH / 2 + 40} Z`} fill={VIDRO.acento} stroke={VIDRO.acento} strokeWidth={8}
                    style={{ filter: `drop-shadow(0 0 ${10 + 14 * canalAc}px ${VIDRO.acento})` }} />
            </svg>
          </Vidro>
          <Aro o={Number(canal.opacity) * canalAc} raio={36} />
        </div>
        <div style={{ position: "absolute", left: CX, width: CW, top: CY + CH + 26, display: "flex", justifyContent: "center",
          ...deslize(f, { entra: p.fCanal + 10, dur: 16, de: "baixo", dist: 40 }) }}>
          <Rotulo corpo={40}>canal</Rotulo>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const MotionCanalVendeSistema: React.FC<CanalVendeSistemaProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

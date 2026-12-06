import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Rotulo, SANS, VIDRO, Vidro } from "./vidro";

export const claudeCriaOTimeSchema = z.object({
  durF: z.number(),
  fContratou: z.number(),
  fVps: z.number(),
  fTerminal: z.number(),
  fComputador: z.number(),
  fDocumento: z.number(),
  fClaude: z.number(),
  fFalar: z.number(),
  fPaperclip: z.number(),
  fNaVps: z.number(),
  campos: z.array(z.number()),
  camposRotulos: z.array(z.string()),
  fLink: z.number(),
  fConversar: z.number(),
  fIA: z.number(),
  fConsegue: z.number(),
  fCriar: z.number(),
  fFecha: z.number(),
});
export type ClaudeCriaOTimeProps = z.infer<typeof claudeCriaOTimeSchema>;

export const claudeCriaOTimeDefaults: ClaudeCriaOTimeProps = {
  durF: 859,
  fContratou: 40,
  fVps: 190,
  fTerminal: 256,
  fComputador: 270,
  fDocumento: 309,
  fClaude: 349,
  fFalar: 394,
  fPaperclip: 460,
  fNaVps: 512,
  campos: [566, 620, 638, 657],
  camposRotulos: ["empresa", "nicho", "público", "produto"],
  fLink: 685,
  fConversar: 704,
  fIA: 736,
  fConsegue: 775,
  fCriar: 791,
  fFecha: 838,
};

const TX = 90, TY = 250, TW = 610, TH = 600;
const VX = 900, VY = 150, VW = 930, VH = 790;
const CLX = 950, PPX = 1370, PY = 300, PW = 370, PH = 520, PPW = 410;
const CABO = 550;
const NUC: [number, number] = [CLX + PW / 2, PY + 220];

const NOS: [number, number, number][] = [
  [PPX + PPW / 2, 450, -1],
  [PPX + 110, 595, 0], [PPX + PPW - 110, 595, 0],
  [PPX + 55, 735, 1], [PPX + 160, 735, 1], [PPX + PPW - 160, 735, 2], [PPX + PPW - 55, 735, 2],
];

const vis = (f: number, at: number, d = 8) => interpolate(f - at, [0, d], [0, 1], clamp);
const foco = (f: number, at: number, seg = 40) => interpolate(f - at, [0, 10, seg, seg + 30], [0, 1, 1, 0], clamp);
const tom = (a: number) => interpolateColors(a, [0, 1], [VIDRO.tinta, VIDRO.acento]);
const varre = (f: number, at: number) => interpolate(f - at, [0, 28], [0, 1], { ...clamp, easing: DESLIZE }) % 1;
const titulo: React.CSSProperties = { fontFamily: SANS, fontWeight: 800, fontSize: 44, letterSpacing: -1, color: VIDRO.tinta };

const Aro: React.FC<{ o: number; raio?: number }> = ({ o, raio = 30 }) => (
  <div style={{ position: "absolute", inset: 0, borderRadius: raio, opacity: o, pointerEvents: "none",
    boxShadow: `inset 0 0 0 2px ${VIDRO.acento}, 0 0 50px ${VIDRO.acento}55` }} />
);

const Balao: React.FC<{ x: number; y: number; cor: string; o: number; esq?: boolean }> = ({ x, y, cor, o, esq }) => (
  <g transform={`translate(${x} ${y}) scale(${esq ? -1 : 1} 1)`} opacity={o}>
    <path d="M -58 -34 H 58 a 12 12 0 0 1 12 12 V 18 a 12 12 0 0 1 -12 12 H -24 L -50 54 V 30 H -58 a 12 12 0 0 1 -12 -12 V -22 a 12 12 0 0 1 12 -12 Z"
          fill="rgba(9,15,20,0.92)" stroke={cor} strokeWidth={3} strokeLinejoin="round" />
    <path d="M -42 -10 H 42 M -42 10 H 14" stroke={cor} strokeWidth={4} strokeLinecap="round" />
  </g>
);

const Conteudo: React.FC<ClaudeCriaOTimeProps> = (p) => {
  const f = useCurrentFrame();
  const pisca = Math.floor(f / 8) % 2;

  const k = interpolate(f, [p.fTerminal - 18, p.fTerminal + 6], [1, 0], { ...clamp, easing: PASSEIO });
  const laje = deslize(f, { entra: -12, de: "baixo", dist: 80 });
  const lajeAc = Math.max(foco(f, p.fContratou, 60), foco(f, p.fVps, 40), foco(f, p.fNaVps, 24));
  const vpsNome = deslize(f, { entra: p.fContratou + 12, sai: p.fTerminal - 16, dur: 16, de: "baixo", dist: 50 });

  const term = deslize(f, { entra: p.fTerminal - 6, dur: 18, de: "esq", dist: 160 });
  const termAc = Math.max(foco(f, p.fTerminal, 60), foco(f, p.fFalar, 40), vis(f, p.campos[0] ?? p.fFalar, 10) * (1 - vis(f, p.fIA, 16)));
  const digita = interpolate(f, [p.fTerminal, p.fComputador + 10], [0, 230], clamp);
  const cabo = interpolate(f, [p.fComputador, p.fComputador + 22], [0, 1], { ...clamp, easing: DESLIZE });

  const claude = deslize(f, { entra: p.fClaude, dur: 18, de: "esq", dist: 120 });
  const pensando = vis(f, p.fConsegue, 10);
  const claudeAc = Math.max(foco(f, p.fClaude, 40), foco(f, p.fIA, 30), vis(f, p.fConsegue, 10) * (1 - 0.5 * vis(f, p.fFecha, 12)));
  const clip = deslize(f, { entra: p.fPaperclip, dur: 18, de: "dir", dist: 120 });
  const fecha = vis(f, p.fFecha, 10);
  const clipAc = Math.max(foco(f, p.fPaperclip, 46), vis(f, p.fCriar + 14, 14));
  const doc = deslize(f, { entra: p.fDocumento, sai: p.fFalar - 6, dur: 16, de: "cima", dist: 40 });

  return (
    <AbsoluteFill>
      <Fundo frame={f} />

      <div style={{ position: "absolute", left: VX, top: VY, width: VW, height: VH,
        transform: `translateX(${-k * (VX + VW / 2 - 960)}px) scale(${1 + 0.06 * k}) ${laje.transform}` }}>
        <Vidro raio={38} densidade={0.42} brilho={Math.max(varre(f, 2), varre(f, p.fVps))}
               style={{ opacity: Number(laje.opacity) * (0.7 + 0.3 * Math.max(lajeAc, vis(f, p.fClaude, 10))), height: VH }}>
          <div style={{ height: VH, position: "relative" }}>
            <div style={{ position: "absolute", left: 46, top: 40, opacity: vis(f, p.fContratou + 12, 8) }}><Rotulo corpo={34}>VPS</Rotulo></div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 60, display: "flex", alignItems: "center", justifyContent: "center", ...vpsNome }}>
              <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 260, letterSpacing: -8, color: VIDRO.acento,
                textShadow: `0 0 ${30 + 50 * foco(f, p.fVps, 30)}px ${VIDRO.acento}88` }}>VPS</span>
            </div>
            <svg viewBox={`0 0 ${VW} ${VH}`} width={VW} height={VH} style={{ position: "absolute", inset: 0 }} fill="none">
              <path d={`M 0 ${VH - 78} H ${VW}`} stroke={VIDRO.apagado} strokeWidth={2.5} opacity={0.35} />
              {Array.from({ length: 14 }, (_, i) => (
                <circle key={i} cx={60 + i * 44} cy={VH - 39} r={7} fill={i % 4 === 0 ? VIDRO.tinta : VIDRO.acento}
                        opacity={0.25 + 0.75 * Math.abs(Math.sin(f / (5 + (i % 3)) + i * 1.9))} />
              ))}
              {[0, 1, 2].map((i) => (
                <path key={i} d={`M ${VW - 200 + i * 50} ${VH - 54} v 30`} stroke={VIDRO.apagado} strokeWidth={4} strokeLinecap="round" opacity={0.7} />
              ))}
            </svg>
          </div>
        </Vidro>
        <Aro o={Math.max(lajeAc, 0) * vis(f, p.fContratou, 6)} raio={38} />
      </div>

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }} fill="none">
        <path d={`M ${TX + TW} ${CABO} H ${TX + TW + (CLX - TX - TW) * cabo}`} stroke={VIDRO.acento} strokeWidth={3} />
        {cabo >= 1 ? [0, 1, 2].map((i) => {
          const t = (f * 0.03 + i / 3) % 1;
          return <circle key={i} cx={TX + TW + (CLX - TX - TW) * t} cy={CABO} r={7} fill={VIDRO.acento} opacity={Math.sin(t * Math.PI)} />;
        }) : null}
      </svg>

      <div style={{ position: "absolute", left: TX, top: TY, width: TW, height: TH, transform: term.transform }}>
        <Vidro brilho={varre(f, p.fTerminal)} densidade={0.74} style={{ opacity: Number(term.opacity) * (0.62 + 0.38 * termAc), height: TH }}>
          <div style={{ height: TH, position: "relative" }}>
            <svg viewBox={`0 0 ${TW} ${TH}`} width={TW} height={TH} style={{ position: "absolute", inset: 0 }} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d={`M 0 64 H ${TW}`} stroke={VIDRO.apagado} strokeWidth={2.5} opacity={0.4} />
              {[0, 1, 2].map((i) => <circle key={i} cx={40 + i * 34} cy={32} r={8} fill={VIDRO.apagado} opacity={0.6} />)}
              <path d="M 36 104 l 18 14 l -18 14" stroke={VIDRO.tinta} strokeWidth={4} />
              <rect x={76} y={109} height={18} rx={5} fill={VIDRO.tinta} opacity={0.8} width={digita} />
              {f < p.fFalar ? <rect x={84 + digita} y={102} width={16} height={32} fill={VIDRO.acento} opacity={pisca} /> : null}
              <g opacity={vis(f, p.fFalar)}>
                <path d="M 36 170 l 18 14 l -18 14" stroke={VIDRO.acento} strokeWidth={4} />
                <rect x={76} y={175} height={18} rx={5} fill={VIDRO.acento} opacity={0.85}
                      width={interpolate(f, [p.fFalar, p.fPaperclip, p.fNaVps + 20], [0, 150, 420], clamp)} />
              </g>
              <g transform={`translate(88 ${262 + 4 * 74 - 8})`} opacity={vis(f, p.fLink, 8)} stroke={VIDRO.acento} strokeWidth={5}>
                <g transform="rotate(-25)">
                  <rect x={-40} y={-13} width={48} height={26} rx={13} />
                  <rect x={-6} y={-13} width={48} height={26} rx={13} />
                </g>
                <path d="M 76 0 H 460" strokeWidth={3.5} strokeDasharray="14 12" strokeDashoffset={-f} opacity={0.85} />
              </g>
            </svg>
            {p.campos.map((at, i) => {
              const m = deslize(f, { entra: at, dur: 14, de: "esq", dist: 50 });
              const quente = interpolate(f - at, [0, 6, 22, 40], [0, 1, 1, 0], clamp);
              const w = interpolate(f - at, [2, 16], [0, 150 + ((i * 53) % 90)], clamp);
              return (
                <div key={i} style={{ position: "absolute", left: 30, top: 228 + i * 74, width: TW - 60, height: 58, borderRadius: 14,
                  background: "rgba(255,255,255,0.05)", boxShadow: `inset 0 0 0 2px ${interpolateColors(quente, [0, 1], ["rgba(255,255,255,0.16)", VIDRO.acento])}`,
                  display: "flex", alignItems: "center", ...m }}>
                  <span style={{ width: 230, paddingLeft: 24, fontFamily: SANS, fontWeight: 700, fontSize: 34, color: tom(quente) }}>
                    {p.camposRotulos[i] ?? ""}
                  </span>
                  <span style={{ height: 16, width: w, borderRadius: 5, background: VIDRO.tinta, opacity: 0.7 }} />
                  {f - at < 22 ? <span style={{ width: 12, height: 30, marginLeft: 6, background: VIDRO.acento, opacity: pisca }} /> : null}
                </div>
              );
            })}
          </div>
        </Vidro>
        <Aro o={Number(term.opacity) * termAc} />
      </div>

      <div style={{ position: "absolute", left: TX + 20, top: TY - 104, display: "flex", alignItems: "center", gap: 22, ...doc }}>
        <svg viewBox="-50 -66 100 132" width={56} height={74} fill="none" stroke={VIDRO.tinta} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
          <path d="M -44 -62 H 22 L 46 -38 V 62 H -44 Z" />
          <path d="M -24 -18 H 26 M -24 8 H 26 M -24 34 H 6" stroke={VIDRO.acento} />
        </svg>
        <Rotulo corpo={30}>documento</Rotulo>
      </div>

      <div style={{ position: "absolute", left: CLX, top: PY, width: PW, height: PH, transform: claude.transform }}>
        <Vidro brilho={varre(f, p.fClaude + 4)} densidade={0.78} style={{ opacity: Number(claude.opacity) * (0.66 + 0.34 * claudeAc), height: PH }}>
          <div style={{ height: PH, position: "relative" }}>
            <div style={{ ...titulo, position: "absolute", left: 0, right: 0, top: 34, textAlign: "center" }}>Claude</div>
            <svg viewBox={`0 0 ${PW} ${PH}`} width={PW} height={PH} style={{ position: "absolute", inset: 0 }} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <g transform={`translate(${PW / 2} 220)`}>
                <circle r={82} fill={VIDRO.acento} fillOpacity={0.06 + 0.1 * pensando} stroke={VIDRO.acento} strokeWidth={3}
                        strokeDasharray="60 22" transform={`rotate(${f * 0.8 + Math.max(0, f - p.fConsegue) * 2.4})`} />
                <path d="M -26 -22 L 0 0 L -26 22" stroke={VIDRO.acento} strokeWidth={6} />
                <rect x={10} y={13} width={30} height={8} rx={3} fill={VIDRO.acento} opacity={pisca ? 1 : 0.3} />
              </g>
              {[0, 1, 2].map((i) => (
                <rect key={i} x={50} y={356 + i * 44} height={16} rx={5} fill={tom(pensando)} opacity={0.7}
                      width={90 + 170 * Math.abs(Math.sin(f / (10 - 5 * pensando) + i * 1.3))} />
              ))}
            </svg>
          </div>
        </Vidro>
        <Aro o={Number(claude.opacity) * claudeAc} />
      </div>

      <div style={{ position: "absolute", left: PPX, top: PY, width: PPW, height: PH, transform: clip.transform }}>
        <Vidro brilho={Math.max(varre(f, p.fPaperclip + 4), varre(f, p.fFecha))} densidade={0.78}
               style={{ opacity: Number(clip.opacity) * (0.66 + 0.34 * clipAc), height: PH }}>
          <div style={{ height: PH, position: "relative" }}>
            <div style={{ ...titulo, position: "absolute", left: 0, right: 0, top: 34, textAlign: "center",
              textShadow: `0 0 ${36 * fecha}px ${VIDRO.acento}` }}>Paperclip</div>
            <svg viewBox={`${PPX} ${PY} ${PPW} ${PH}`} width={PPW} height={PH} style={{ position: "absolute", inset: 0 }} fill="none">
              {NOS.map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r={30} stroke={VIDRO.apagado} strokeWidth={2.5} strokeDasharray="7 9"
                        opacity={(1 - vis(f, p.fCriar + i * 6 + 12, 4)) * (0.45 + 0.2 * Math.sin(f / 7 + i))} />
              ))}
            </svg>
          </div>
        </Vidro>
        <Aro o={Number(clip.opacity) * Math.max(clipAc * 0.7, fecha)} />
      </div>

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }} fill="none" strokeLinecap="round">
        {[0, 1, 2, 3, 4].map((i) => {
          const t0 = p.fConversar + i * 15;
          if (f < t0 || f > t0 + 34) return null;
          const t = interpolate(f - t0, [0, 26], [0, 1], { ...clamp, easing: PASSEIO });
          const ida = i % 2 === 0;
          return <Balao key={i} x={ida ? 640 + 380 * t : 1020 - 380 * t} y={ida ? CABO - 96 : CABO + 86} cor={ida ? VIDRO.tinta : VIDRO.acento} esq={!ida}
                        o={Math.min(1, (f - t0) / 4) * interpolate(f - t0, [26, 34], [1, 0], clamp)} />;
        })}
        {NOS.map(([x, y, pai], i) => {
          const t0 = p.fCriar + i * 6;
          if (f < t0) return null;
          const t = interpolate(f - t0, [0, 16], [0, 1], { ...clamp, easing: DESLIZE });
          const ax = NUC[0] + (x - NUC[0]) * t;
          const ay = NUC[1] + (y - NUC[1]) * t - Math.sin(t * Math.PI) * 70;
          const pousou = vis(f, t0 + 12, 10);
          const pv = pai < 0 ? null : NOS[pai];
          return (
            <g key={i}>
              {pv ? (
                <path d={`M ${pv[0]} ${pv[1] + 30} V ${(pv[1] + y) / 2} H ${x} V ${y - 30}`} stroke={VIDRO.acento} strokeWidth={2.5}
                      opacity={0.8 * pousou} />
              ) : null}
              <g transform={`translate(${ax} ${ay}) scale(${0.6 + 0.4 * t})`} opacity={Math.min(1, t * 4)}
                 style={{ filter: `drop-shadow(0 0 ${6 + 12 * pousou + 10 * fecha}px ${VIDRO.acento})` }}>
                <circle r={30} fill={i === 0 ? VIDRO.acento : "rgba(9,15,20,0.95)"} stroke={VIDRO.acento} strokeWidth={3} />
                <circle cy={-7} r={8} fill={i === 0 ? "#03161A" : VIDRO.acento} />
                <path d="M -14 17 a 14 15 0 0 1 28 0 Z" fill={i === 0 ? "#03161A" : VIDRO.acento} />
              </g>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const MotionClaudeCriaOTime: React.FC<ClaudeCriaOTimeProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

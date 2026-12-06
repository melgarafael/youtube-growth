import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, Pilula, Rotulo, SANS, VIDRO, Vidro, comAlfa } from "./vidro";

const LOJA = { x: 620, y: 360, w: 460, h: 500 };
const CX = LOJA.x + LOJA.w / 2, CY = 610;
const CAIXA = { x: 1160, y: 540, w: 370, h: 320 };
const LAMP = { x: 400, y: 170 };
const OLHOS = [
  { x: 230, y: 450 }, { x: 330, y: 660 }, { x: 220, y: 850 }, { x: 560, y: 965 },
  { x: 1700, y: 240 }, { x: 1770, y: 470 }, { x: 1720, y: 720 },
];

export const precisaSerVistaSchema = z.object({
  durF: z.number().int().default(361),

  beats: z.array(z.number().int()).default([44, 122, 151, 185, 233, 295, 338]),
  rotVista: z.string().default("vista"),
  rotFaturamento: z.string().default("faturamento"),
  rotMarketing: z.string().default("marketing"),
});
export type PrecisaSerVistaProps = z.infer<typeof precisaSerVistaSchema>;
export const precisaSerVistaDefaults: PrecisaSerVistaProps = {
  durF: 361,
  beats: [44, 122, 151, 185, 233, 295, 338],
  rotVista: "vista", rotFaturamento: "faturamento", rotMarketing: "marketing",
};

const Conteudo: React.FC<PrecisaSerVistaProps> = ({ beats, rotVista, rotFaturamento, rotMarketing }) => {
  const frame = useCurrentFrame();
  const [fNegocio, fEmpresa, fVista, fPessoas, fFat, fSerVista, fMkt] = beats;
  const pico = (f: number) => interpolate(frame - f, [0, 10, 36], [0, 1, 0], clamp);

  const luz = interpolate(frame, [fVista, fVista + 10], [0, 1], { ...clamp, easing: DESLIZE });
  const reforco = pico(fSerVista);

  const lampejo = Math.max(pico(fNegocio) * 0.14, pico(fEmpresa) * 0.2);
  const lojaOp = 0.34 + 0.02 * Math.sin(frame * 0.12) + lampejo + (0.66 - lampejo) * luz;
  const traco = luz > 0.5 ? VIDRO.tinta : VIDRO.apagado;

  const vende = interpolate(frame, [fFat, fFat + 12], [0, 1], { ...clamp, easing: DESLIZE });
  const caixaOp = 0.34 + 0.16 * luz + 0.5 * vende;
  const linhas = Math.min(5, Math.floor(Math.max(0, frame - fFat - 6) / 9));

  const assenta = 1 - 0.28 * vende * (1 - reforco);

  const ang = (Math.atan2(CY - LAMP.y, CX - LAMP.x) * 180) / Math.PI;
  const corLamp = luz > 0.5 ? VIDRO.acento : VIDRO.apagado;
  const vista = deslize(frame, { entra: fVista + 4, dur: 16, de: "baixo", dist: 30 });
  const mkt = deslize(frame, { entra: fMkt, dur: 16, de: "esq", dist: 60 });

  return (
    <AbsoluteFill>
      <Fundo frame={frame} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="psv-cone" gradientUnits="userSpaceOnUse" x1={LAMP.x} y1={LAMP.y} x2={CX + 100} y2={CY + 200}>
            <stop offset="0" stopColor={VIDRO.acento} stopOpacity={0.3} />
            <stop offset="1" stopColor={VIDRO.acento} stopOpacity={0.04} />
          </linearGradient>
        </defs>
        <line x1={120} y1={872} x2={1800} y2={872} stroke={VIDRO.apagado} strokeWidth={2.5} opacity={0.35} />

        {luz > 0 ? (
          <g opacity={luz * (0.82 + 0.06 * Math.sin(frame * 0.1) + 0.3 * reforco)}>
            <path d={`M${LAMP.x + 30} ${LAMP.y + 26}L540 880L1150 880L1130 330Z`} fill="url(#psv-cone)" />
            <path d={`M${LAMP.x + 30} ${LAMP.y + 26}L540 880M${LAMP.x + 30} ${LAMP.y + 26}L1130 330`}
                  stroke={VIDRO.acento} strokeWidth={2.5} opacity={0.45} fill="none" />
            <ellipse cx={850} cy={878} rx={330} ry={22} fill={VIDRO.acento} opacity={0.22} />
          </g>
        ) : null}

        <line x1={LAMP.x} y1={0} x2={LAMP.x} y2={LAMP.y} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.7} />
        <g transform={`translate(${LAMP.x} ${LAMP.y}) rotate(${ang})`}
           style={{ filter: luz > 0.5 ? `drop-shadow(0 0 ${14 + 16 * reforco}px ${VIDRO.acento})` : undefined }}>
          <path d="M-52 -30L44 -52L44 52L-52 30Z" fill={VIDRO.bg2} stroke={corLamp} strokeWidth={3} strokeLinejoin="round" />
          <line x1={44} y1={-52} x2={44} y2={52} stroke={corLamp} strokeWidth={6} strokeLinecap="round" />
          {luz > 0.5 ? <ellipse cx={50} cy={0} rx={7} ry={42} fill={VIDRO.tinta} opacity={0.9} /> : null}
        </g>

        <path d={`M${LOJA.x + LOJA.w} 700Q${(LOJA.x + LOJA.w + CAIXA.x) / 2} 640 ${CAIXA.x} 700`} fill="none"
              stroke={vende > 0.5 ? VIDRO.acento : VIDRO.apagado} strokeWidth={2.5} opacity={0.3 + 0.5 * vende} />
        {frame >= fFat ? [0, 1, 2].map((k) => {
          const t = (((frame - fFat) + k * 10) % 30) / 30;
          const x = interpolate(t, [0, 1], [LOJA.x + LOJA.w, CAIXA.x]);
          const y = 700 - Math.sin(t * Math.PI) * 30;
          return <circle key={k} cx={x} cy={y} r={7} fill={VIDRO.acento} opacity={Math.sin(t * Math.PI)}
                         style={{ filter: `drop-shadow(0 0 8px ${VIDRO.acento})` }} />;
        }) : null}

        {OLHOS.map((o, i) => {
          const vira = interpolate(frame, [fPessoas + i * 3, fPessoas + i * 3 + 14], [0, 1], { ...clamp, easing: DESLIZE });
          const alvo = Math.atan2(CY - o.y, CX - o.x);
          const longe = alvo + Math.PI + Math.sin(frame * 0.05 + i * 1.7) * 0.9;
          const a = longe + (alvo - longe) * vira;
          const pisca = (frame + i * 23) % 70 < 3 ? 0.15 : 1;
          const abre = 1 + reforco * 0.16;
          return (
            <g key={i}>
              {vira > 0.3 ? (
                <line x1={o.x} y1={o.y} x2={o.x < CX ? LOJA.x - 16 : CAIXA.x + CAIXA.w + 16} y2={CY}
                      stroke={VIDRO.tinta} strokeWidth={2.5} strokeDasharray="8 18" strokeDashoffset={-frame * 1.4}
                      opacity={vira * (0.2 + 0.25 * reforco)} />
              ) : null}
              <g transform={`translate(${o.x} ${o.y}) scale(${abre} ${abre * pisca})`} opacity={0.5 + 0.5 * vira}>
                <path d="M-64 0Q0 -44 64 0Q0 44 -64 0Z" fill={VIDRO.bg} fillOpacity={0.7}
                      stroke={vira > 0.5 ? VIDRO.tinta : VIDRO.apagado} strokeWidth={3} strokeLinejoin="round" />
                <circle cx={Math.cos(a) * 24} cy={Math.sin(a) * 9} r={15} fill={vira > 0.5 ? VIDRO.acento : VIDRO.apagado} />
              </g>
            </g>
          );
        })}
      </svg>

      <div style={{ position: "absolute", left: LOJA.x, top: LOJA.y, width: LOJA.w }}>
        <Vidro raio={30} brilho={interpolate(frame - fVista, [2, 30], [0, 1], clamp)}
               style={{ opacity: lojaOp * assenta, height: LOJA.h, padding: "30px 34px",
                 boxShadow: `0 34px 90px rgba(0,0,0,0.46), inset 0 1.5px 0 rgba(255,255,255,0.42), inset 0 0 0 1px rgba(255,255,255,0.09), 0 0 ${60 * luz + 50 * reforco}px ${comAlfa(VIDRO.acento, 0.3 * luz + 0.3 * reforco)}` }}>
          <div style={{ opacity: interpolate(frame - fEmpresa, [0, 10], [0, 1], clamp) }}>
            <Rotulo corpo={30} cor={luz > 0.5 ? VIDRO.acento : VIDRO.apagado}>empresa</Rotulo>
          </div>
          <svg width={392} height={380} viewBox="0 0 392 380" style={{ display: "block", marginTop: 22 }}>
            <path d="M24 0L368 0L392 64L0 64Z" fill={VIDRO.tinta} fillOpacity={0.06} stroke={traco} strokeWidth={3} strokeLinejoin="round" />
            {[1, 2, 3, 4].map((k) => (
              <line key={k} x1={24 + (k * 344) / 5} y1={0} x2={(k * 392) / 5} y2={64} stroke={traco} strokeWidth={2.5} opacity={0.55} />
            ))}
            <rect x={14} y={104} width={196} height={170} rx={10} fill={VIDRO.acento} fillOpacity={0.2 * luz} stroke={traco} strokeWidth={3} />
            <line x1={112} y1={104} x2={112} y2={274} stroke={traco} strokeWidth={2.5} opacity={0.7} />
            <rect x={250} y={104} width={128} height={274} rx={10} fill={VIDRO.acento} fillOpacity={0.14 * luz} stroke={traco} strokeWidth={3} />
            <circle cx={272} cy={250} r={6} fill={traco} />
            <rect x={14} y={300} width={196} height={78} rx={10} fill="none" stroke={traco} strokeWidth={2.5} opacity={0.5} />
          </svg>
        </Vidro>
      </div>

      <div style={{ position: "absolute", left: CAIXA.x, top: CAIXA.y, width: CAIXA.w }}>
        <Vidro raio={30} brilho={interpolate(frame - fFat, [2, 28], [0, 1], clamp)}
               style={{ opacity: caixaOp, height: CAIXA.h, padding: "28px 30px",
                 boxShadow: `0 34px 90px rgba(0,0,0,0.46), inset 0 1.5px 0 rgba(255,255,255,0.42), inset 0 0 0 1px rgba(255,255,255,0.09), 0 0 ${70 * vende}px ${comAlfa(VIDRO.acento, 0.4 * vende)}` }}>
          <div style={{ opacity: vende }}>
            <Rotulo corpo={30} cor={VIDRO.acento}>{rotFaturamento}</Rotulo>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 12, height: 96, marginTop: 22 }}>
            {[0, 1, 2, 3, 4, 5].map((k) => {
              const h = vende < 0.02 ? 5 : 5 + vende * (22 + k * 10 + 14 * Math.abs(Math.sin(frame * 0.09 + k * 1.1)));
              return <div key={k} style={{ flex: 1, height: h, borderRadius: 5,
                background: vende > 0.5 ? VIDRO.acento : VIDRO.apagado, opacity: vende > 0.5 ? 1 : 0.5,
                boxShadow: vende > 0.5 ? `0 0 18px ${VIDRO.acento}88` : undefined }} />;
            })}
          </div>
          <div style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 12 }}>
            {[0, 1, 2].map((k) => {
              const cheia = interpolate(frame - (fFat + 8 + ((linhas + k) % 3) * 9), [0, 12], [0, 1], { ...clamp, easing: DESLIZE });
              return (
                <div key={k} style={{ height: 6, borderRadius: 3, background: "rgba(169,187,196,0.25)" }}>
                  <div style={{ height: 6, borderRadius: 3, width: `${(vende < 0.02 ? 0 : cheia) * (92 - k * 22)}%`, background: VIDRO.tinta, opacity: 0.85 }} />
                </div>
              );
            })}
          </div>
        </Vidro>
      </div>

      {frame >= fVista + 4 ? (
        <div style={{ position: "absolute", left: LOJA.x, top: 236, width: LOJA.w, textAlign: "center", ...vista,
          fontFamily: SANS, fontWeight: 800, fontSize: 92, letterSpacing: -2, color: VIDRO.acento,
          textShadow: `0 0 ${24 + 50 * Math.max(pico(fVista + 4), reforco)}px ${VIDRO.acento}AA` }}>{rotVista}</div>
      ) : null}
      {frame >= fMkt ? (
        <div style={{ position: "absolute", left: LAMP.x + 96, top: 70, ...mkt }}>
          <Pilula corpo={54}>{rotMarketing}</Pilula>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const MotionPrecisaSerVista: React.FC<PrecisaSerVistaProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

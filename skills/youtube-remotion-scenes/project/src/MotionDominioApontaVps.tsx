import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, MONO, PASSEIO, Pilula, Rotulo, SANS, VIDRO, Vidro, comAlfa } from "./vidro";

export const dominioApontaVpsSchema = z.object({ durF: z.number(), transparent: z.boolean().optional() });
type Props = z.infer<typeof dominioApontaVpsSchema>;
export const dominioApontaVpsDefaults: Props = { durF: 418 };

const DOM1 = [{ t: "crm", f: 12 }, { t: ".fulaninho", f: 26 }, { t: ".com", f: 44 }, { t: ".br", f: 54 }];
const DOM2 = [{ t: "crm", f: 65 }, { t: ".empresadea", f: 85 }, { t: ".com", f: 121 }, { t: ".br", f: 131 }];
const F_DIRECIONAR = 166;
const F_REGISTRO = 184;
const F_A = 198;
const F_NOME = 228;
const F_PALAVRINHA = 284;
const F_DOMINIO = 320;
const F_APONTA = 341;
const F_IP = 369;
const F_VPS = 386;

const BAR_X = 120, BAR_W = 1080, BAR_H = 124;
const BAR_Y = [150, 318];
const TXT_X = BAR_X + 44 + 40 + 28;
const CRM_X = TXT_X + 52;
const TAB = { x: 120, y: 620, w: 1080, h: 250, cab: 80 };
const COL = [240, 340, 500];
const NOME_X = TAB.x + COL[0] + COL[1] / 2;
const LINHA_Y = TAB.y + TAB.cab + (TAB.h - TAB.cab) / 2;
const SRV = { x: 1420, y: 250, w: 380, h: 560 };
const PILULA_Y = SRV.y + 440;

const vis = (f: number, at: number, d = 12) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });

const foco = (f: number, de: number, ate: number) => vis(f, de - 4, 12) * (1 - 0.5 * vis(f, ate, 16));

const digitado = (f: number, partes: { t: string; f: number }[]) =>
  partes.map((p) => p.t.slice(0, Math.max(0, Math.min(p.t.length, Math.floor((f - p.f + 2) / 1.6)))));

const CelulasIP: React.FC<{ aceso: number }> = ({ aceso }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
    {[0, 1, 2, 3].map((i) => (
      <React.Fragment key={i}>
        {i > 0 ? <span style={{ width: 7, height: 7, borderRadius: "50%", background: VIDRO.apagado, opacity: 0.6 }} /> : null}
        <span style={{ width: 62, height: 46, borderRadius: 11,
          background: aceso > 0.6 ? comAlfa(VIDRO.acento, 0.32) : "rgba(169,187,196,0.2)",
          boxShadow: aceso > 0.6 ? `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${22 * aceso}px ${VIDRO.acento}66` : "inset 0 0 0 2px rgba(169,187,196,0.35)" }} />
      </React.Fragment>
    ))}
  </div>
);

const Barra: React.FC<{ f: number; i: number; partes: { t: string; f: number }[]; crmAceso: number; resto: number; sublinha: number }> = ({
  f, i, partes, crmAceso, resto, sublinha,
}) => {
  const st = deslize(f, { entra: partes[0].f - 14, de: "esq", dist: 140 });
  const [crm, ...outros] = digitado(f, partes);
  const fim = f >= partes[partes.length - 1].f + partes[partes.length - 1].t.length * 1.6;
  const caret = !fim || (f < partes[0].f + 150 && Math.floor(f / 9) % 2 === 0);
  return (
    <div style={{ position: "absolute", left: BAR_X, top: BAR_Y[i], width: BAR_W, height: BAR_H, transform: st.transform }}>
      <Vidro densidade={0.8} raio={32} brilho={interpolate(f - partes[0].f, [-10, 22], [0.1, 1], { ...clamp, easing: DESLIZE })}
             style={{ opacity: st.opacity, height: BAR_H }}>
        <div style={{ height: BAR_H, display: "flex", alignItems: "center", gap: 28, padding: "0 44px" }}>
          <svg viewBox="0 0 40 48" width={40} height={48} fill="none" stroke={VIDRO.apagado} strokeWidth={4} strokeLinecap="round">
            <rect x={4} y={20} width={32} height={24} rx={6} />
            <path d="M 11 20 V 13 a 9 9 0 0 1 18 0 V 20" />
          </svg>
          <div style={{ position: "relative", fontFamily: SANS, fontWeight: 700, fontSize: 58, letterSpacing: -1, color: VIDRO.tinta,
            whiteSpace: "nowrap", display: "flex", alignItems: "center" }}>
            <span style={{ position: "relative", zIndex: 0, color: crmAceso > 0.5 ? "#03161A" : VIDRO.tinta }}>
              <span style={{ position: "absolute", left: -9, right: -3, top: 2, bottom: -2, borderRadius: 14, zIndex: -1,
                background: VIDRO.acento, opacity: crmAceso, boxShadow: `0 0 ${34 * crmAceso}px ${VIDRO.acento}88` }} />
              {crm}
            </span>
            <span style={{ position: "relative", opacity: 1 - 0.55 * resto }}>
              {outros.join("")}
              <span style={{ position: "absolute", left: 18, right: 0, bottom: -12, height: 4, borderRadius: 2,
                background: VIDRO.apagado, opacity: 0.8 * sublinha, transformOrigin: "left", transform: `scaleX(${sublinha})` }} />
            </span>
            <span style={{ width: 4, height: 60, marginLeft: 6, background: VIDRO.acento, opacity: caret ? 1 : 0 }} />
          </div>
        </div>
      </Vidro>
    </div>
  );
};

const Conteudo: React.FC<Props> = () => {
  const f = useCurrentFrame();
  const pulso = 0.5 + 0.5 * Math.sin(f / 8);

  const k1 = interpolate(f, [150, 188], [0, 1], { ...clamp, easing: PASSEIO });
  const k2 = interpolate(f, [326, 352], [0, 1], { ...clamp, easing: PASSEIO });
  const esc = 1.18 - 0.18 * k1;
  const tx = 300 * (1 - k2), ty = 230 - 195 * k1 - 35 * k2;

  const crmAceso = vis(f, F_PALAVRINHA - 4, 10);
  const resto = vis(f, F_PALAVRINHA + 8, 14);
  const sublinha = interpolate(f, [F_DOMINIO - 6, F_DOMINIO + 10], [0, 1], { ...clamp, easing: PASSEIO });

  const tab = deslize(f, { entra: F_REGISTRO - 6, de: "baixo", dist: 120 });
  const focoA = foco(f, F_A, F_NOME);
  const focoNome = foco(f, F_NOME, F_APONTA);
  const crmNoNome = vis(f, F_PALAVRINHA, 12);
  const focoIP = vis(f, F_IP - 4, 12);
  const srv = deslize(f, { entra: F_APONTA - 8, de: "dir", dist: 160 });
  const focoSrv = vis(f, F_VPS - 4, 12);

  const desce = interpolate(f, [F_DIRECIONAR - 4, F_REGISTRO + 6], [0, 1], { ...clamp, easing: PASSEIO });
  const fioAceso = vis(f, F_PALAVRINHA - 4, 10);
  const y0 = BAR_Y[1] + BAR_H + 10, y1 = TAB.y - 10;
  const fioD = `M ${CRM_X} ${y0} C ${CRM_X} ${y0 + 90}, ${NOME_X} ${y1 - 90}, ${NOME_X} ${y1}`;
  const t = ((f - F_PALAVRINHA) * 0.035) % 1;
  const bz = (u: number) => {
    const a = (1 - u) ** 3, b = 3 * (1 - u) ** 2 * u, c = 3 * (1 - u) * u * u, d = u ** 3;
    return [a * CRM_X + b * CRM_X + c * NOME_X + d * NOME_X, a * y0 + b * (y0 + 90) + c * (y1 - 90) + d * y1];
  };
  const [px, py] = bz(Math.max(0, t));

  const aponta = interpolate(f, [F_APONTA - 2, F_APONTA + 20], [0, 1], { ...clamp, easing: PASSEIO });
  const ax0 = TAB.x + TAB.w + 16, ax1 = SRV.x - 18;
  const apontaD = `M ${ax0} ${LINHA_Y} C ${ax0 + 90} ${LINHA_Y}, ${ax1 - 100} ${PILULA_Y}, ${ax1} ${PILULA_Y}`;

  const borda = (v: number, raio: number): React.CSSProperties => ({ position: "absolute", inset: 0, borderRadius: raio, pointerEvents: "none",
    opacity: Math.min(1, v) ** 2, boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 44px ${VIDRO.acento}55` });

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="dominioapontavps" />
      <div style={{ position: "absolute", inset: 0, transformOrigin: "660px 505px", transform: `translate(${tx}px, ${ty}px) scale(${esc})` }}>

        <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round"
             style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <path d={fioD} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - desce}
                stroke={fioAceso > 0.5 ? VIDRO.acento : VIDRO.apagado} strokeWidth={fioAceso > 0.5 ? 4 : 3}
                opacity={0.55 + 0.45 * fioAceso} style={{ filter: fioAceso > 0.5 ? `drop-shadow(0 0 10px ${VIDRO.acento})` : undefined }} />
          {f >= F_PALAVRINHA ? <circle cx={px} cy={py} r={9} fill={VIDRO.acento} opacity={Math.min(1, t * 6, (1 - t) * 6)} /> : null}
          <path d={apontaD} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - aponta} stroke={VIDRO.acento} strokeWidth={4}
                style={{ filter: `drop-shadow(0 0 ${8 + 8 * pulso * focoSrv}px ${VIDRO.acento})` }} />
          <path d="M -24 -16 L 0 0 L -24 16" transform={`translate(${ax1} ${PILULA_Y})`} stroke={VIDRO.acento} strokeWidth={5}
                opacity={aponta > 0.95 ? 1 : 0} />
        </svg>

        <Barra f={f} i={0} partes={DOM1} crmAceso={crmAceso} resto={resto} sublinha={sublinha} />
        <Barra f={f} i={1} partes={DOM2} crmAceso={crmAceso} resto={resto} sublinha={sublinha} />

        <div style={{ position: "absolute", left: TAB.x, top: TAB.y, width: TAB.w, height: TAB.h, transform: tab.transform }}>
          <div style={{ position: "absolute", left: 6, top: -54, opacity: tab.opacity }}><Rotulo corpo={30}>registro</Rotulo></div>
          <Vidro densidade={0.8} raio={30} brilho={interpolate(f - F_REGISTRO, [-4, 24], [0.1, 1], { ...clamp, easing: DESLIZE })}
                 style={{ opacity: tab.opacity, height: TAB.h }}>
            <div style={{ display: "flex", height: TAB.cab, alignItems: "center", borderBottom: "1.5px solid rgba(255,255,255,0.12)",
              fontFamily: MONO, fontSize: 30, letterSpacing: 4, textTransform: "uppercase", color: VIDRO.apagado }}>
              {["tipo", "nome", "IP"].map((h, i) => (
                <div key={h} style={{ width: COL[i], paddingLeft: 40, color: [focoA, focoNome, focoIP][i] > 0.6 ? VIDRO.acento : undefined }}>{h}</div>
              ))}
            </div>
            <div style={{ display: "flex", height: TAB.h - TAB.cab, alignItems: "center" }}>
              <div style={{ width: COL[0], paddingLeft: 34 }}>
                <div style={{ width: 116, height: 108, borderRadius: 22, display: "flex", alignItems: "center", justifyContent: "center",
                  fontFamily: SANS, fontWeight: 800, fontSize: 82,
                  color: focoA > 0.5 ? "#03161A" : VIDRO.tinta,
                  background: focoA > 0.5 ? VIDRO.acento : "rgba(255,255,255,0.06)",
                  opacity: f < F_A - 4 ? 0.4 : 0.55 + 0.45 * focoA,
                  boxShadow: focoA > 0.5 ? `0 0 ${30 + 14 * pulso}px ${VIDRO.acento}88` : "none" }}>A</div>
              </div>
              <div style={{ width: COL[1], display: "flex", justifyContent: "center" }}>
                <div style={{ position: "relative", width: 230, height: 96, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center",
                  border: `3px dashed ${focoNome > 0.5 && crmNoNome < 0.5 ? VIDRO.acento : "rgba(169,187,196,0.45)"}`,
                  opacity: f < F_NOME - 4 ? 0.45 : 1,
                  boxShadow: focoNome > 0.5 && crmNoNome < 0.5 ? `0 0 ${16 + 16 * pulso}px ${VIDRO.acento}55` : "none" }}>
                  <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 66, color: VIDRO.acento, opacity: crmNoNome,
                    transform: `translateY(${(1 - crmNoNome) * -26}px)`, textShadow: `0 0 28px ${VIDRO.acento}88` }}>crm</span>
                </div>
              </div>
              <div style={{ width: COL[2], paddingLeft: 40, opacity: f < F_IP - 4 ? 0.5 : 1 }}>
                <CelulasIP aceso={focoIP} />
              </div>
            </div>
          </Vidro>
          <div style={borda(Number(tab.opacity) * focoNome * (1 - focoIP), 30)} />
        </div>

        <div style={{ position: "absolute", left: SRV.x, top: SRV.y, width: SRV.w, height: SRV.h, transform: srv.transform }}>
          <Vidro densidade={0.8} raio={28} brilho={interpolate(f - F_APONTA, [-6, 24], [0.1, 1], { ...clamp, easing: DESLIZE })}
                 style={{ opacity: srv.opacity, height: SRV.h }}>
            <svg viewBox={`0 0 ${SRV.w} 330`} width={SRV.w} height={330} fill="none" strokeLinecap="round" style={{ display: "block" }}>
              {[0, 1, 2].map((i) => {
                const y = 40 + i * 94;
                return (
                  <g key={i}>
                    <rect x={30} y={y} width={SRV.w - 60} height={72} rx={12} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.55} fill="rgba(255,255,255,0.03)" />
                    {[0, 1, 2, 3].map((k) => <path key={k} d={`M ${64 + k * 24} ${y + 22} V ${y + 50}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.35} />)}
                    <circle cx={SRV.w - 70} cy={y + 36} r={8} fill={VIDRO.acento} opacity={0.35 + 0.5 * (0.5 + 0.5 * Math.sin(f / 9 + i * 2))} />
                  </g>
                );
              })}
            </svg>
          </Vidro>
          <div style={{ position: "absolute", left: 0, width: SRV.w, top: PILULA_Y - SRV.y - 32, display: "flex", justifyContent: "center",
            ...deslize(f, { entra: F_IP - 4, de: "baixo", dist: 30 }) }}>
            <Pilula corpo={36}>IP da VPS</Pilula>
          </div>
          <div style={borda(Number(srv.opacity) * focoSrv * (0.75 + 0.25 * pulso), 28)} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const MotionDominioApontaVps: React.FC<Props> = (p) => <Borrao amostras={5}><Conteudo {...p} /></Borrao>;

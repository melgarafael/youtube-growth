import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Pilula, Rotulo, SANS, VIDRO, Vidro } from "./vidro";

export const viraSaasSchema = z.object({ durF: z.number(), transparent: z.boolean().optional() });
type Props = z.infer<typeof viraSaasSchema>;
export const viraSaasDefaults: Props = { durF: 337 };

const F_COBRANCA = 55;
const F_CONFIGURAR = 86;
const F_CONEXAO = 118;
const F_CONECTAR = 137;
const GATEWAYS = [
  { t: "Asaas", f: 156 },
  { t: "EFI Bank", f: 170 },
  { t: "Stripe", f: 201 },
];
const F_GERAR = 224;
const F_LINK = 240;
const F_COBRAR = 273;
const F_CLIENTE = 289;
const F_SAAS = 317;
const F_VOLTA = 306;
const VOLTA = 30;

const C = { x: 960, y: 540 }, R = 360;
const ponto = (u: number): [number, number] => {
  const a = Math.PI + (u * Math.PI) / 2;
  return [C.x + R * Math.cos(a), C.y + R * Math.sin(a)];
};
const ANEL = `M ${C.x - R} ${C.y} A ${R} ${R} 0 1 1 ${C.x + R} ${C.y} A ${R} ${R} 0 1 1 ${C.x - R} ${C.y}`;
const CRM = { w: 310, h: 180 }, GW = { w: 620, h: 196 }, LNK = { w: 400, h: 170 }, CLI = { w: 270, h: 170 };

const vis = (f: number, at: number, d = 12) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });
const trecho = (f: number, de: number, ate: number) => interpolate(f, [de, ate], [0, 1], { ...clamp, easing: PASSEIO });

const Estacao: React.FC<{ u: number; w: number; h: number; st: React.CSSProperties; aceso: number; brilho?: number; children: React.ReactNode }> = ({
  u, w, h, st, aceso, brilho, children,
}) => {
  const [x, y] = ponto(u);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: st.transform }}>
      <Vidro densidade={0.82} raio={30} brilho={brilho} style={{ opacity: st.opacity, height: h }}>{children}</Vidro>
      <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: Number(st.opacity) * aceso,
        boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 46px ${VIDRO.acento}55` }} />
    </div>
  );
};

const Conteudo: React.FC<Props> = () => {
  const f = useCurrentFrame();
  const pulso = 0.5 + 0.5 * Math.sin(f / 8);

  const abre = interpolate(f, [F_CONFIGURAR - 6, F_CONEXAO + 4], [0, 1], { ...clamp, easing: PASSEIO });
  const [crmX, crmY] = ponto(0);
  const esc = 1.45 - 0.45 * abre;
  const tx = (960 - crmX) * (1 - abre);

  const desenho = trecho(f, F_CONEXAO - 4, F_CONECTAR + 4) + trecho(f, F_GERAR - 2, F_LINK + 4)
    + trecho(f, F_COBRAR - 4, F_CLIENTE - 2) + trecho(f, F_CLIENTE - 2, F_VOLTA);
  const saas = vis(f, F_SAAS - 4, 14);

  const moedaU = f < F_CLIENTE - 2 ? -1 : f < F_VOLTA ? 3 + trecho(f, F_CLIENTE - 2, F_VOLTA) : 4 + (f - F_VOLTA) / VOLTA * 4;
  const [mx, my] = ponto(moedaU % 4);
  const meses = Array.from({ length: 12 }, (_, i) => {
    const u = (i / 12) * 4;
    const passou = moedaU >= 4 + u ? 1 : 0;
    return { u, aceso: passou };
  });

  const stCrm = deslize(f, { entra: -12, de: "esq", dist: 140 });
  const fatura = deslize(f, { entra: F_COBRANCA - 5, de: "cima", dist: 50 });
  const stGw = deslize(f, { entra: F_CONEXAO - 6, de: "cima", dist: 90 });
  const stLnk = deslize(f, { entra: F_LINK - 6, de: "dir", dist: 120 });
  const stCli = deslize(f, { entra: F_CLIENTE - 6, de: "baixo", dist: 100 });
  const chegou = interpolate(f, [F_VOLTA - 2, F_VOLTA + 4, F_VOLTA + 20], [0, 1, 0.4], clamp);

  const vezCrm = Math.max(1 - vis(f, F_CONEXAO, 14), chegou, saas * 0.8);
  const vezGw = interpolate(f, [F_CONEXAO - 4, F_CONEXAO + 4, F_GERAR, F_GERAR + 12], [0, 1, 1, 0.2], clamp);
  const vezLnk = interpolate(f, [F_LINK - 4, F_LINK + 4, F_COBRAR, F_COBRAR + 12], [0, 1, 1, 0.2], clamp);
  const vezCli = interpolate(f, [F_CLIENTE - 4, F_CLIENTE + 4, F_VOLTA, F_VOLTA + 10], [0, 1, 1, 0.2], clamp);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="virasaas" />
      <div style={{ position: "absolute", inset: 0, transformOrigin: `${crmX}px ${crmY}px`, transform: `translateX(${tx}px) scale(${esc})` }}>

        <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
          <path d={ANEL} stroke={VIDRO.apagado} strokeWidth={3} strokeDasharray="4 14" opacity={0.28 * abre} />
          <path d={ANEL} pathLength={4} strokeDasharray="4 4" strokeDashoffset={4 - desenho} stroke={VIDRO.acento}
                strokeWidth={4 + 4 * saas} opacity={0.7 + 0.3 * saas}
                style={{ filter: `drop-shadow(0 0 ${8 + 14 * saas * (0.6 + 0.4 * pulso)}px ${VIDRO.acento})` }} />
          {meses.map((m, i) => {
            const [x, y] = ponto(m.u);
            const [ix, iy] = [x + (C.x - x) * 0.11, y + (C.y - y) * 0.11];
            return <circle key={i} cx={ix} cy={iy} r={7} fill={m.aceso ? VIDRO.acento : "none"} stroke={VIDRO.apagado}
                           strokeWidth={2} opacity={f >= F_VOLTA - 4 ? (m.aceso ? 1 : 0.5) : 0}
                           style={{ filter: m.aceso ? `drop-shadow(0 0 6px ${VIDRO.acento})` : undefined }} />;
          })}
          {moedaU >= 0 ? (
            <g transform={`translate(${mx} ${my})`} style={{ filter: `drop-shadow(0 0 14px ${VIDRO.acento})` }}>
              <circle r={22} fill={VIDRO.acento} />
              <circle r={14} stroke="#03161A" strokeWidth={3} />
            </g>
          ) : null}
        </svg>

        <div style={{ position: "absolute", left: C.x - 200, width: 400, top: C.y - 50, display: "flex", justifyContent: "center",
          opacity: saas, transform: `scale(${0.85 + 0.15 * saas})` }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 88, letterSpacing: -2, color: VIDRO.acento,
            textShadow: `0 0 ${40 + 14 * pulso}px ${VIDRO.acento}88` }}>SaaS</div>
        </div>

        <Estacao u={0} w={CRM.w} h={CRM.h} st={stCrm} aceso={vezCrm * 0.9} brilho={interpolate(f, [0, 26], [0.1, 1], { ...clamp, easing: DESLIZE })}>
          <div style={{ display: "flex", alignItems: "center", gap: 22, height: CRM.h, padding: "0 30px" }}>
            <svg viewBox="0 0 120 100" width={120} height={100} fill="none" stroke={VIDRO.tinta} strokeWidth={3.5} strokeLinecap="round">
              <rect x={4} y={6} width={112} height={88} rx={12} />
              <path d="M 36 6 V 94" opacity={0.6} />
              <path d="M 50 30 h 50 M 50 50 h 38 M 50 70 h 46" opacity={0.8} />
              <path d="M 14 28 h 12 M 14 44 h 12 M 14 60 h 12" stroke={VIDRO.acento} />
            </svg>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, color: VIDRO.tinta }}>CRM</div>
          </div>
        </Estacao>
        <div style={{ position: "absolute", left: crmX + CRM.w / 2 - 62, top: crmY - CRM.h / 2 - 58, ...fatura }}>
          <svg viewBox="0 0 96 112" width={96} height={112} fill="none" strokeLinecap="round" strokeLinejoin="round"
               style={{ filter: `drop-shadow(0 0 14px ${VIDRO.acento}88)` }}>
            <path d="M 10 6 H 86 V 106 l -12 -8 l -13 8 l -13 -8 l -13 8 l -13 -8 l -12 8 Z" fill="#0B151C" stroke={VIDRO.acento} strokeWidth={4} />
            <path d="M 26 30 h 44 M 26 46 h 30" stroke={VIDRO.tinta} strokeWidth={4} opacity={0.8} />
            <circle cx={60} cy={72} r={13} fill={VIDRO.acento} />
            <circle cx={60} cy={72} r={7} stroke="#03161A" strokeWidth={2.5} />
          </svg>
        </div>

        <Estacao u={1} w={GW.w} h={GW.h} st={stGw} aceso={vezGw * 0.9} brilho={interpolate(f - F_CONEXAO, [-4, 24], [0.1, 1], { ...clamp, easing: DESLIZE })}>
          <div style={{ position: "absolute", left: 34, top: 26 }}><Rotulo corpo={28}>conexão</Rotulo></div>
          <div style={{ position: "absolute", left: 30, right: 30, top: 86, display: "flex", gap: 18, justifyContent: "center" }}>
            {GATEWAYS.map((g, i) => {
              const proxima = GATEWAYS[i + 1]?.f ?? F_GERAR;
              const vez = f >= g.f - 3 && f < proxima - 3;
              const st = deslize(f, { entra: g.f - 4, de: "baixo", dist: 30, dur: 14 });
              const base: React.CSSProperties = { whiteSpace: "nowrap", ...st };
              return vez ? (
                <Pilula key={g.t} corpo={34} style={base}>{g.t}</Pilula>
              ) : (
                <div key={g.t} style={{ ...base, padding: "10px 24px", borderRadius: 34, fontFamily: SANS, fontWeight: 700, fontSize: 34,
                  color: VIDRO.tinta, boxShadow: "inset 0 0 0 2px rgba(169,187,196,0.45)",
                  opacity: f < g.f - 4 ? 0 : Number(st.opacity) }}>{g.t}</div>
              );
            })}
          </div>
        </Estacao>

        <Estacao u={2} w={LNK.w} h={LNK.h} st={stLnk} aceso={vezLnk * 0.9} brilho={interpolate(f - F_LINK, [-4, 24], [0.1, 1], { ...clamp, easing: DESLIZE })}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, height: LNK.h }}>
            <svg viewBox="0 0 120 60" width={120} height={60} fill="none" stroke={VIDRO.acento} strokeWidth={6} strokeLinecap="round">
              <rect x={6} y={14} width={56} height={32} rx={16} />
              <rect x={58} y={14} width={56} height={32} rx={16} />
            </svg>
            <div style={{ whiteSpace: "nowrap" }}><Rotulo corpo={26}>link de pagamento</Rotulo></div>
          </div>
        </Estacao>

        <Estacao u={3} w={CLI.w} h={CLI.h} st={stCli} aceso={vezCli * 0.9} brilho={interpolate(f - F_CLIENTE, [-4, 24], [0.1, 1], { ...clamp, easing: DESLIZE })}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, height: CLI.h }}>
            <svg viewBox="0 0 80 80" width={80} height={80} fill="none" stroke={VIDRO.tinta} strokeWidth={4} strokeLinecap="round">
              <circle cx={40} cy={28} r={15} />
              <path d="M 12 74 a 28 26 0 0 1 56 0" />
            </svg>
            <Rotulo corpo={28}>cliente</Rotulo>
          </div>
        </Estacao>
      </div>
    </AbsoluteFill>
  );
};

export const MotionViraSaas: React.FC<Props> = (p) => <Borrao amostras={5}><Conteudo {...p} /></Borrao>;

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const loopDeConteudoSchema = z.object({ durF: z.number() });
export type LoopDeConteudoProps = z.infer<typeof loopDeConteudoSchema>;
export const loopDeConteudoDefaults: LoopDeConteudoProps = { durF: 589 };

const F_IA = 19, F_POSTS = 32, F_ANALISA = 48, F_DESEMP = 64, F_CERTO = 122, F_CONC = 211,
  F_VIEWS = 279, F_CURT = 294, F_COMENT = 311, F_UTILIZA = 378, F_FEEDBACK = 397, F_ELA = 431,
  F_PRODUZ = 448, F_REF = 508, F_SEUCONC = 556;

type Pt = [number, number];
const CX = 960, CY = 540, RX = 630, RY = 350;
const elipse = (pos: number): Pt => [CX - RX * Math.cos(2 * Math.PI * pos), CY - RY * Math.sin(2 * Math.PI * pos)];
const LACO = `M ${CX - RX} ${CY} A ${RX} ${RY} 0 0 1 ${CX + RX} ${CY} A ${RX} ${RY} 0 0 1 ${CX - RX} ${CY}`;
const PW = 340, PH = 380, PX = 130, PY = 350;
const TW = 420, TH = 250, TX = 750, TY = 60;
const KW = 380, KH = 440, KX = 1410, KY = 320;
const NS = 200, NX = 860, NY = 440;

const ease = (f: number, a: number, b: number, e = PASSEIO) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });
const sobe = (f: number, at: number, d = 12) => ease(f, at, at + d, DESLIZE);
const vez = (f: number, de: number, ate: number) => interpolate(f, [de, de + 8, ate, ate + 14], [0, 1, 1, 0], clamp);
const texto: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, whiteSpace: "nowrap",
  letterSpacing: -1, textShadow: "0 4px 18px #000C" };

const Cartao: React.FC<{ x: number; y: number; w: number; h: number; st: React.CSSProperties; op: number; aceso: number;
  brilho?: number; densidade?: number; children: React.ReactNode }> = ({ x, y, w, h, st, op, aceso, brilho, densidade = 0.8, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: st.transform }}>
    <Vidro densidade={densidade} brilho={brilho} style={{ opacity: Number(st.opacity) * op, height: h }}>{children}</Vidro>
    <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: Number(st.opacity) * aceso,
      boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 46px ${VIDRO.acento}55` }} />
  </div>
);

const Post: React.FC<{ cor: string }> = ({ cor }) => (
  <svg viewBox={`0 0 ${PW} ${PH}`} width={PW} height={PH} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
    <rect x={28} y={28} width={284} height={192} rx={16} stroke={cor} strokeWidth={3} />
    <circle cx={250} cy={82} r={18} stroke={cor} strokeWidth={3} />
    <path d="M 30 196 L 120 112 L 188 172 L 228 142 L 310 204" stroke={cor} strokeWidth={3} />
    <path d="M 30 268 h 210" stroke={cor} strokeWidth={10} opacity={0.85} />
    <path d="M 30 306 h 140" stroke={VIDRO.apagado} strokeWidth={10} opacity={0.6} />
    <path d="M 30 346 h 280" stroke={VIDRO.apagado} strokeWidth={3} opacity={0.5} />
  </svg>
);

const METRICAS = [
  { rot: "views", f: F_VIEWS, ate: F_CURT - 6, d: "M 4 20 Q 24 -6 44 20 Q 24 46 4 20 Z M 24 13 a 7 7 0 1 0 0.01 0" },
  { rot: "curtidas", f: F_CURT, ate: F_COMENT - 6, d: "M 24 40 C 4 26 2 12 12 6 C 18 2 24 8 24 12 C 24 8 30 2 36 6 C 46 12 44 26 24 40 Z" },
  { rot: "comentários", f: F_COMENT, ate: F_UTILIZA - 8, d: "M 6 6 h 36 a 4 4 0 0 1 4 4 v 20 a 4 4 0 0 1 -4 4 h -20 l -10 8 v -8 h -6 a 4 4 0 0 1 -4 -4 v -20 a 4 4 0 0 1 4 -4 Z" },
] as const;

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();
  const pulso = 0.5 + 0.5 * Math.sin(f / 9);
  const abre = ease(f, 168, 206);

  const p = 0.25 * (ease(f, F_ANALISA - 4, F_DESEMP) + ease(f, 181, F_CONC + 2) + ease(f, F_UTILIZA - 4, F_FEEDBACK + 2) + ease(f, F_REF - 8, F_REF + 24));
  const fechou = ease(f, F_REF + 20, F_REF + 36);

  const stPost = deslize(f, { entra: -12, de: "esq", dist: 150 });
  const stNovo = deslize(f, { entra: F_PRODUZ - 6, de: "dir", dist: 170 });
  const stTopo = deslize(f, { entra: F_DESEMP - 6, de: "cima", dist: 110 });
  const stConc = deslize(f, { entra: F_CONC - 4, de: "dir", dist: 150 });
  const stFeed = deslize(f, { entra: F_FEEDBACK - 6, de: "baixo", dist: 60 });
  const vezPost = vez(f, -8, F_ANALISA - 4);
  const vezTopo = vez(f, F_DESEMP - 4, 176);
  const vezConc = Math.max(vez(f, F_CONC - 4, F_UTILIZA - 8), vez(f, F_SEUCONC - 4, 620));
  const vezFeed = vez(f, F_FEEDBACK - 4, F_ELA - 6);
  const vezIA = Math.max(vez(f, F_IA - 6, F_POSTS + 8), vez(f, F_ELA - 4, F_PRODUZ + 6));
  const vezNovo = vez(f, F_PRODUZ - 4, 620);
  const certo = sobe(f, F_CERTO - 4, 14);
  const check = ease(f, F_CERTO + 4, F_CERTO + 18);

  const fioFaz = ease(f, 6, 20);
  const fazT = f < 200 ? ease(f, F_IA, F_POSTS + 2) : ease(f, F_PRODUZ - 10, F_PRODUZ + 8);
  const fazOn = f < 200 ? vez(f, F_IA - 2, F_POSTS + 2) : vez(f, F_PRODUZ - 12, F_PRODUZ + 8);
  const fioSobe = ease(f, F_FEEDBACK + 4, F_FEEDBACK + 20);
  const sobeT = ease(f, F_FEEDBACK + 12, F_ELA);
  const sobeOn = vez(f, F_FEEDBACK + 10, F_ELA);
  const c = NS / 2;

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="loopconteudo" />
      <div style={{ position: "absolute", inset: 0, transformOrigin: "650px 400px", transform: `translateX(${260 * (1 - abre)}px) scale(${1 + 0.12 * (1 - abre)})` }}>

        <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
          <defs>
            <mask id="loopForaDosCartoes" maskUnits="userSpaceOnUse">
              <rect width={1920} height={1080} fill="#fff" />
              {[[PX, PY, PW, PH], [TX, TY, TW, TH], [KX, KY, KW, KH], ...(f >= F_PRODUZ ? [[PX + 54, PY + 54, PW, PH]] : [])].map(([x, y, w, h], i) => (
                <rect key={i} x={x} y={y} width={w} height={h} rx={30} fill="#000" />
              ))}
            </mask>
          </defs>
          <g mask="url(#loopForaDosCartoes)">
          <path d={LACO} stroke={VIDRO.acento} strokeWidth={3.5} opacity={0.7 + 0.3 * fechou} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p}
                style={{ filter: fechou > 0 ? `drop-shadow(0 0 ${10 * fechou + 6 * fechou * pulso}px ${VIDRO.acento})` : undefined }} />
          {[0.14, 0.375, 0.625, 0.86].map((pos, i) => {
            const [x, y] = elipse(pos);
            const ang = Math.atan2(-RY * Math.cos(2 * Math.PI * pos), RX * Math.sin(2 * Math.PI * pos)) * 180 / Math.PI;
            return <path key={i} d="M -16 -14 L 4 0 L -16 14" stroke={VIDRO.acento} strokeWidth={4} strokeLinejoin="round"
                         transform={`translate(${x} ${y}) rotate(${ang})`} opacity={ease(f, 0, 1) * (p > pos + 0.02 ? 1 : 0)} />;
          })}
          {[0, 1, 2].map((i) => {
            const pos = (f * 0.0032 + i / 3) % 1;
            if (pos > p - 0.03) return null;
            const [x, y] = elipse(pos);
            return <circle key={i} cx={x} cy={y} r={8} fill={VIDRO.tinta} />;
          })}
          </g>
          <path d={`M ${NX} ${CY} H ${PX + PW}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.45} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - fioFaz} />
          <circle cx={NX - (NX - PX - PW) * fazT} cy={CY} r={11} fill={VIDRO.acento} opacity={fazOn} />
          <path d={`M ${CX} ${CY + RY - 40} V ${NY + NS}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.45} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - fioSobe} />
          <circle cx={CX} cy={CY + RY - 40 - (CY + RY - 40 - NY - NS) * sobeT} r={11} fill={VIDRO.acento} opacity={sobeOn} />
          <g transform={`translate(${CX} ${CY + RY + (1 - Number(stFeed.opacity)) * 30})`} opacity={Number(stFeed.opacity) * (0.6 + 0.4 * vezFeed)}>
            <circle r={40} fill="rgba(9,15,20,0.96)" stroke={vezFeed > 0.3 ? VIDRO.acento : VIDRO.apagado} strokeWidth={3.5} />
            <path d="M 16 6 A 17 17 0 1 1 8 -15 M 8 -27 V -13 H -6" stroke={vezFeed > 0.3 ? VIDRO.acento : VIDRO.tinta} strokeWidth={3.5} strokeLinejoin="round" />
          </g>
        </svg>

        <Cartao x={PX} y={PY} w={PW} h={PH} st={stPost} op={0.55 + 0.45 * vezPost} aceso={vezPost * 0.9}
                brilho={interpolate(f, [0, 30], [0.2, 1], { ...clamp, easing: DESLIZE })}>
          <Post cor={VIDRO.tinta} />
        </Cartao>
        <Cartao x={PX + 54} y={PY + 54} w={PW} h={PH} st={stNovo} op={1} aceso={0.3 + 0.6 * vezNovo} densidade={0.92}
                brilho={interpolate(f - F_PRODUZ, [0, 28], [0.2, 1], { ...clamp, easing: DESLIZE })}>
          <Post cor={VIDRO.acento} />
        </Cartao>
        <div style={{ ...texto, left: PX, top: PY - 70, fontSize: 46, color: VIDRO.tinta,
          ...deslize(f, { entra: F_POSTS - 4, de: "baixo", dist: 30, dur: 16 }) }}>posts</div>

        <Cartao x={NX} y={NY} w={NS} h={NS} st={deslize(f, { entra: -10, de: "baixo", dist: 60 })} op={0.7 + 0.3 * vezIA} aceso={0.35 + 0.6 * vezIA}>
          <svg viewBox={`0 0 ${NS} ${NS}`} width={NS} height={NS} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
            <circle cx={c} cy={78} r={58} stroke={VIDRO.acento} strokeWidth={3} opacity={0.6} pathLength={3} strokeDasharray="0.8 0.2"
                    transform={`rotate(${f * 0.6} ${c} 78)`} />
            <path d={`M ${c} 40 Q ${c + 6} 72 ${c + 38} 78 Q ${c + 6} 84 ${c} 116 Q ${c - 6} 84 ${c - 38} 78 Q ${c - 6} 72 ${c} 40 Z`}
                  stroke={VIDRO.acento} strokeWidth={3} fill={VIDRO.acento} fillOpacity={0.25 + 0.6 * vezIA} />
            <text x={c} y={180} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={40} fill={VIDRO.tinta}>IA</text>
          </svg>
        </Cartao>

        <Cartao x={TX} y={TY} w={TW} h={TH} st={stTopo} op={0.55 + 0.45 * vezTopo} aceso={vezTopo * 0.9}
                brilho={interpolate(f - F_DESEMP, [0, 28], [0.2, 1], { ...clamp, easing: DESLIZE })}>
          <svg viewBox={`0 0 ${TW} ${TH}`} width={TW} height={TH} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
            <path d={`M 60 212 H ${TW - 60}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.5} />
            {[64, 150, 96].map((h, i) => {
              const g = sobe(f, F_DESEMP + 2 + i * 4, 18);
              const ok = i === 1 ? certo : 0;
              return <rect key={i} x={96 + i * 86} y={208 - h * g} width={56} height={h * g} rx={8}
                           fill={ok > 0.5 ? VIDRO.acento : VIDRO.tinta} opacity={i === 1 ? 0.85 : 0.85 - 0.5 * certo} />;
            })}
            <path d="M 300 44 l 16 18 l 32 -38" stroke={VIDRO.acento} strokeWidth={7} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - check}
                  opacity={check > 0 ? 1 : 0} />
          </svg>
        </Cartao>
        <div style={{ ...texto, left: TX, width: TW, top: TY + TH + 14, textAlign: "center", fontSize: 40,
          color: vezTopo > 0.3 ? VIDRO.acento : VIDRO.apagado, ...deslize(f, { entra: F_DESEMP - 4, de: "cima", dist: 30, dur: 16 }) }}>desempenho</div>

        <Cartao x={KX} y={KY} w={KW} h={KH} st={stConc} op={0.55 + 0.45 * vezConc} aceso={vezConc * 0.9}
                brilho={interpolate(f - F_CONC, [0, 28], [0.2, 1], { ...clamp, easing: DESLIZE })}>
          <svg viewBox={`0 0 ${KW} ${KH}`} width={KW} height={KH} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
            <rect x={30} y={28} width={320} height={140} rx={16} stroke={VIDRO.tinta} strokeWidth={3} />
            <path d="M 174 74 L 214 98 L 174 122 Z" stroke={VIDRO.tinta} strokeWidth={3} />
            {METRICAS.map((m, i) => {
              const a = sobe(f, m.f - 4, 14);
              const v = vez(f, m.f - 4, m.ate);
              const cor = v > 0.3 ? VIDRO.acento : VIDRO.tinta;
              return (
                <g key={m.rot} transform={`translate(${36 + (1 - a) * 40} ${200 + i * 76})`} opacity={a * (0.6 + 0.4 * v)}>
                  <path d={m.d} stroke={cor} strokeWidth={3} />
                  <text x={72} y={34} fontFamily={SANS} fontWeight={700} fontSize={38} fill={cor}>{m.rot}</text>
                </g>
              );
            })}
          </svg>
        </Cartao>
        <div style={{ ...texto, left: KX, width: KW, top: KY - 68, textAlign: "center", fontSize: 44,
          color: vezConc > 0.3 ? VIDRO.acento : VIDRO.apagado, ...deslize(f, { entra: F_CONC - 4, de: "baixo", dist: 30, dur: 16 }) }}>concorrentes</div>

        <div style={{ ...texto, left: CX - 300, width: 600, top: CY + RY + 52, textAlign: "center", fontSize: 40,
          color: vezFeed > 0.3 ? VIDRO.acento : VIDRO.apagado, ...deslize(f, { entra: F_FEEDBACK - 4, de: "baixo", dist: 30, dur: 16 }) }}>feedback</div>
        <div style={{ ...texto, left: 130, top: 880, fontSize: 46, color: VIDRO.acento, textShadow: `0 0 30px ${VIDRO.acento}77, 0 4px 18px #000C`,
          ...deslize(f, { entra: F_REF - 4, de: "dir", dist: 60, dur: 16 }) }}>referência</div>
      </div>
    </AbsoluteFill>
  );
};

export const MotionLoopDeConteudo: React.FC<LoopDeConteudoProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Rotulo, SANS, VIDRO, Vidro } from "./vidro";

export const entrevistaDoClaudeSchema = z.object({ durF: z.number() });
export type EntrevistaDoClaudeProps = z.infer<typeof entrevistaDoClaudeSchema>;
export const entrevistaDoClaudeDefaults: EntrevistaDoClaudeProps = { durF: 537 };

const F_CARREGAR = 25, F_ARQUIVOS = 55, F_LA_DENTRO = 135, F_PROMPT = 164, F_TE = 198, F_PERGUNTAR = 203,
  F_PERGUNTAS = 275, F_PERGUNTAS2 = 313, F_TIPO = 362, F_QUER = 385, F_DESIGN = 442, F_ENTREVISTA = 488;
const FOLHAS = [F_CARREGAR, 45, 65, 85];
const VIAGEM = 34;
const P_SAI = 148, P_CHEGA = F_PROMPT + 10;
const EMITE = [F_PERGUNTAR - 4, F_PERGUNTAS - 4, F_PERGUNTAS2 - 4];
const ROTULO_EM = [F_TIPO - 4, F_DESIGN - 4];
const RESPOSTA = [F_QUER, F_DESIGN + 12];
const RAPIDO = [0, 1, 2, 3].map((i) => F_ENTREVISTA - 2 + i * 11);

type Pt = [number, number];
type Bz = [Pt, Pt, Pt, Pt];
const PX = 80, PY = 380, PW = 370, PH = 324;
const NX = 820, NY = 400, NS = 280;
const HX = 1580, HY = 400, HS = 280;
const QX = 1140, QY = [52, 168, 284], QH = 100, QW0 = 120, QW1 = 480;
const BX = 730, BY = 760, BW = 460, BH = 48;
const FIO_PASTA: Bz = [[PX + PW / 2, PY + 40], [PX + PW / 2 + 120, 190], [640, 300], [NX + 6, NY + NS / 2]];
const TOPO: Bz = [[NX + NS, 500], [1260, 465], [1420, 465], [HX, 500]];
const BAIXO: Bz = [[HX, 600], [1420, 640], [1260, 640], [NX + NS, 600]];

const bz = (t: number, [a, b, c, d]: Bz): Pt => {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]];
};
const dPath = ([a, b, c, d]: Bz) => `M ${a[0]} ${a[1]} C ${b[0]} ${b[1]}, ${c[0]} ${c[1]}, ${d[0]} ${d[1]}`;
const sobe = (f: number, at: number, d = 12) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });
const vez = (f: number, de: number, ate: number) => interpolate(f, [de, de + 8, ate, ate + 14], [0, 1, 1, 0], clamp);

const vai = (f: number, de: number, dur: number) => interpolate(f, [de, de + dur], [0, 1], { ...clamp, easing: PASSEIO });
const presente = (f: number, de: number, dur: number) => interpolate(f, [de, de + 4, de + dur - 4, de + dur], [0, 1, 1, 0], clamp);

const Cartao: React.FC<{ x: number; y: number; w: number; h: number; tr?: string; op: number; aceso: number; brilho?: number;
  raio?: number; children?: React.ReactNode }> = ({ x, y, w, h, tr, op, aceso, brilho, raio = 30, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: tr }}>
    <Vidro densidade={0.8} raio={raio} brilho={brilho} style={{ opacity: op, height: h }}>{children}</Vidro>
    <div style={{ position: "absolute", inset: 0, borderRadius: raio, pointerEvents: "none", opacity: op * aceso,
      boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 46px ${VIDRO.acento}55` }} />
  </div>
);

const Fio: React.FC<{ f: number; b: Bz; de: number; pulsos: [number, number][] }> = ({ f, b, de, pulsos }) => {
  const desenha = interpolate(f, [de, de + 16], [0, 1], { ...clamp, easing: PASSEIO });
  const ativo = Math.max(0, ...pulsos.map(([a, d]) => presente(f, a, d)));
  const lento = ((f - de) * 0.011) % 1;
  const [lx, ly] = bz(Math.max(0, lento), b);
  return (
    <g>
      <path d={dPath(b)} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.4 * desenha} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - desenha} />
      <path d={dPath(b)} stroke={VIDRO.acento} strokeWidth={3.5} opacity={ativo * 0.9} />
      {f > de + 16 ? <circle cx={lx} cy={ly} r={6} fill={VIDRO.acento} opacity={0.7 * Math.sin(lento * Math.PI) * (1 - ativo)} /> : null}
    </g>
  );
};

const Folha: React.FC<{ x: number; y: number; s: number; op: number; cor: string; giro: number }> = ({ x, y, s, op, cor, giro }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${s})`} opacity={op} stroke={cor} strokeWidth={3}>
    <path d="M -28 -38 h 36 l 20 20 v 48 a 8 8 0 0 1 -8 8 h -48 a 8 8 0 0 1 -8 -8 v -60 a 8 8 0 0 1 8 -8 Z" fill="#0B151C" />
    <path d="M 8 -38 v 20 h 20 M -16 2 h 32 M -16 18 h 20" />
  </g>
);

const Check: React.FC<{ t: number; lado: number }> = ({ t, lado }) => (
  <svg viewBox="0 0 100 100" width={lado} height={lado} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
    <path d="M 26 52 l 17 18 l 32 -40" stroke={VIDRO.acento} strokeWidth={9} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t}
          opacity={t > 0 ? 1 : 0} style={{ filter: `drop-shadow(0 0 8px ${VIDRO.acento})` }} />
  </svg>
);

const Interroga: React.FC<{ lado: number; cor?: string }> = ({ lado, cor = VIDRO.acento }) => (
  <div style={{ width: lado, height: lado, flex: "none", display: "flex", alignItems: "center", justifyContent: "center",
    fontFamily: SANS, fontWeight: 800, fontSize: lado * 0.72, lineHeight: 1, color: cor }}>?</div>
);

const Viajante: React.FC<{ f: number; b: Bz; de: number; dur: number; children: React.ReactNode }> = ({ f, b, de, dur, children }) => {
  if (f < de - 1 || f > de + dur + 1) return null;
  const [x, y] = bz(vai(f, de, dur), b);
  return (
    <Cartao x={x - 46} y={y - 40} w={92} h={80} raio={24} op={presente(f, de, dur)} aceso={0.9}>
      <div style={{ height: 80, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>
    </Cartao>
  );
};

const Conteudo: React.FC<EntrevistaDoClaudeProps> = () => {
  const f = useCurrentFrame();
  const pulso = 0.5 + 0.5 * Math.sin(f / 9);
  const abre = interpolate(f, [F_TE - 26, F_TE + 6], [0, 1], { ...clamp, easing: PASSEIO });

  const stP = deslize(f, { entra: -12, de: "esq", dist: 150 });
  const abriu = interpolate(f, [8, F_CARREGAR], [0, 1], { ...clamp, easing: PASSEIO });
  const vezP = vez(f, -8, F_LA_DENTRO - 16);
  const espia = sobe(f, F_LA_DENTRO - 4, 14) * (1 - sobe(f, P_SAI, 6));

  const chegou = FOLHAS.map((s) => sobe(f, s + VIAGEM - 4, 8));
  const aceso = interpolate(f, [P_CHEGA - 2, P_CHEGA + 14], [0, 1], { ...clamp, easing: PASSEIO });
  const final = sobe(f, F_ENTREVISTA - 4, 16);
  const cx = 120;

  const stH = deslize(f, { entra: F_TE - 8, de: "dir", dist: 150 });
  const respondendo = Math.max(...RESPOSTA.map((r) => vez(f, r - 8, r + 10)), final * 0.7);

  const stB = deslize(f, { entra: F_ENTREVISTA - 10, de: "baixo", dist: 60 });
  const prog = interpolate(f, [F_ENTREVISTA - 2, 534], [0.04, 0.94], clamp);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="entrevista" />

      <div style={{ position: "absolute", inset: 0, transformOrigin: "560px 540px",
        transform: `translateX(${340 * (1 - abre)}px) scale(${1 + 0.22 * (1 - abre)})` }}>

        <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", inset: 0 }}>
          <Fio f={f} b={FIO_PASTA} de={4} pulsos={[...FOLHAS.map((s): [number, number] => [s, VIAGEM]), [P_SAI, P_CHEGA - P_SAI]]} />
          <Fio f={f} b={TOPO} de={F_TE - 6} pulsos={[...EMITE.map((e): [number, number] => [e, 22]), ...ROTULO_EM.map((e): [number, number] => [e, 22]), ...RAPIDO.map((r): [number, number] => [r, 11])]} />
          <Fio f={f} b={BAIXO} de={F_TE + 4} pulsos={[...RESPOSTA.map((r): [number, number] => [r, 24]), ...RAPIDO.map((r): [number, number] => [r + 6, 11])]} />
        </svg>

        <Cartao x={PX} y={PY} w={PW} h={PH} tr={stP.transform} op={Number(stP.opacity) * (0.55 + 0.45 * vezP)} aceso={vezP * 0.9}
                brilho={interpolate(f, [0, 30], [0.2, 1], { ...clamp, easing: DESLIZE })}>
          <svg viewBox="0 0 320 280" width={PW} height={PH} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
            <path d="M 60 96 a 10 10 0 0 1 10 -10 h 62 l 22 24 h 96 a 10 10 0 0 1 10 10 v 96 a 10 10 0 0 1 -10 10 h -180 a 10 10 0 0 1 -10 -10 Z"
                  stroke={VIDRO.tinta} strokeWidth={3} opacity={0.8} />
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M ${96 + i * 44} 150 v ${-30 - 34 * abriu - i * 6} h 34 v ${30 + 34 * abriu + i * 6}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.75 * abriu} />
            ))}
            <path d={`M 184 150 v ${-70 * espia} h 40 v ${70 * espia}`} stroke={VIDRO.acento} strokeWidth={4} opacity={espia}
                  style={{ filter: `drop-shadow(0 0 10px ${VIDRO.acento})` }} />
            <path d={`M ${60 - 14 * abriu} ${150 + 6 * abriu} h ${200 + 28 * abriu} l ${-14 * abriu - 0.01} ${86 - 6 * abriu} h -200 Z`}
                  stroke={vezP > 0.5 ? VIDRO.acento : VIDRO.tinta} strokeWidth={3.5} fill="#0B151C" fillOpacity={0.9} />
          </svg>
        </Cartao>
        <div style={{ position: "absolute", left: PX, top: PY + PH + 26, width: PW, display: "flex", justifyContent: "center",
          opacity: sobe(f, F_ARQUIVOS - 4, 12) * (0.6 + 0.4 * vezP) }}><Rotulo corpo={32}>arquivos</Rotulo></div>

        <Cartao x={NX} y={NY} w={NS} h={NS} tr={deslize(f, { entra: -6, de: "baixo", dist: 60 }).transform}
                op={Number(deslize(f, { entra: -6, de: "baixo", dist: 60 }).opacity) * (0.65 + 0.35 * Math.max(aceso, chegou[0]))}
                aceso={Math.max(chegou[0] * 0.4, aceso * (0.75 + 0.25 * pulso))}>
          <svg viewBox="0 0 240 240" width={NS} height={NS} fill="none" strokeLinecap="round" style={{ display: "block" }}>
            <circle cx={cx} cy={cx} r={90 * aceso} fill={VIDRO.acento} opacity={0.18 * aceso * (0.7 + 0.3 * pulso)} />
            {chegou.map((a, i) => (
              <circle key={i} cx={cx} cy={cx} r={86} stroke={a > 0 ? VIDRO.acento : VIDRO.apagado} strokeWidth={a > 0 ? 5 : 3}
                      opacity={0.35 + 0.65 * a} pathLength={4} strokeDasharray="0.78 3.22" strokeDashoffset={-i - 0.11}
                      transform={`rotate(${-90 + f * (0.25 + 0.5 * final)} ${cx} ${cx})`} />
            ))}
            <circle cx={cx} cy={cx} r={58} stroke={VIDRO.tinta} strokeWidth={3} opacity={0.5} />
            <circle cx={cx} cy={cx} r={22 + 10 * aceso + 4 * pulso * aceso} fill={VIDRO.acento} fillOpacity={0.25 + 0.75 * aceso}
                    stroke={VIDRO.acento} strokeWidth={3.5} style={{ filter: `drop-shadow(0 0 ${6 + 18 * aceso}px ${VIDRO.acento})` }} />
          </svg>
        </Cartao>
        <div style={{ position: "absolute", left: NX - 40, top: NY - 66, width: NS + 80, display: "flex", justifyContent: "center",
          opacity: sobe(f, F_PROMPT - 4, 12) }}><Rotulo corpo={32}>prompt</Rotulo></div>

        <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", inset: 0 }}>
          {FOLHAS.map((s, i) => {
            const t = vai(f, s, VIAGEM);
            const [x, y] = bz(t, FIO_PASTA);
            return <Folha key={i} x={x} y={y} s={1 - 0.35 * t} op={presente(f, s, VIAGEM)} cor={VIDRO.tinta} giro={-14 + 22 * t + i * 3} />;
          })}
          {(() => {
            const t = vai(f, P_SAI, P_CHEGA - P_SAI);
            const [x, y] = bz(t, FIO_PASTA);
            return <g style={{ filter: `drop-shadow(0 0 12px ${VIDRO.acento})` }}>
              <Folha x={x} y={y} s={1.35 - 0.6 * t} op={presente(f, P_SAI, P_CHEGA - P_SAI + 3)} cor={VIDRO.acento} giro={-10 + 14 * t} />
            </g>;
          })()}
        </svg>

        <Cartao x={HX} y={HY} w={HS} h={HS} tr={stH.transform} op={Number(stH.opacity) * (0.6 + 0.4 * respondendo)} aceso={respondendo * 0.9}
                brilho={interpolate(f - F_TE, [-8, 20], [0.2, 1], { ...clamp, easing: DESLIZE })}>
          <svg viewBox="0 0 240 240" width={HS} height={HS} fill="none" strokeLinecap="round" style={{ display: "block" }}
               stroke={respondendo > 0.5 ? VIDRO.acento : VIDRO.tinta} strokeWidth={3.5}>
            <circle cx={120} cy={92} r={36} />
            <path d="M 52 196 a 68 62 0 0 1 136 0" />
          </svg>
        </Cartao>

        {EMITE.map((e, i) => {
          const tx = vai(f, e, 22);
          const ty = interpolate(f, [e, e + 22], [0, 1], { ...clamp, easing: DESLIZE });
          const larg = i < 2 ? sobe(f, ROTULO_EM[i], 16) : 0;
          const v = i < 2 ? vez(f, ROTULO_EM[i], RESPOSTA[i] + 26) : final;
          const novo = vez(f, e, e + 30);
          const x = NX + NS - 40 + (QX - (NX + NS - 40)) * tx;
          const y = 470 + (QY[i] - 470) * ty;
          const w = QW0 + (QW1 - QW0) * larg;
          const respondido = i < 2 ? sobe(f, RESPOSTA[i] + 2, 14) : 0;
          return (
            <Cartao key={i} x={x} y={y} w={w} h={QH} tr={`scale(${0.6 + 0.4 * ty})`} op={sobe(f, e, 6) * (0.6 + 0.4 * Math.max(v, novo))}
                    aceso={Math.max(v, novo) * 0.9}>
              <div style={{ width: QW1, height: QH, display: "flex", alignItems: "center", paddingLeft: 14 }}>
                <Interroga lado={92} />
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 38, letterSpacing: -0.5, color: VIDRO.tinta, whiteSpace: "nowrap",
                  opacity: larg }}>{["tipo de solução", "design system", ""][i]}</div>
              </div>
              <div style={{ position: "absolute", right: 14, top: 22, opacity: larg }}><Check t={respondido} lado={56} /></div>
            </Cartao>
          );
        })}

        {RESPOSTA.map((r) => <Viajante key={r} f={f} b={BAIXO} de={r} dur={24}><Check t={1} lado={60} /></Viajante>)}
        {RAPIDO.map((r) => (
          <React.Fragment key={r}>
            <Viajante f={f} b={TOPO} de={r} dur={11}><Interroga lado={64} /></Viajante>
            <Viajante f={f} b={BAIXO} de={r + 6} dur={11}><Check t={1} lado={60} /></Viajante>
          </React.Fragment>
        ))}

        <Cartao x={BX} y={BY} w={BW} h={BH} raio={22} tr={stB.transform} op={Number(stB.opacity)} aceso={0.5}>
          <div style={{ position: "absolute", left: 6, top: 6, height: BH - 12, width: (BW - 12) * prog, borderRadius: 16,
            background: `linear-gradient(90deg, ${VIDRO.acentoFundo}, ${VIDRO.acento})`, boxShadow: `0 0 22px ${VIDRO.acento}88` }} />
        </Cartao>
        <div style={{ position: "absolute", left: BX, top: BY + BH + 24, width: BW, display: "flex", justifyContent: "center",
          opacity: sobe(f, F_ENTREVISTA - 4, 12) }}><Rotulo corpo={32}>entrevista</Rotulo></div>
      </div>
    </AbsoluteFill>
  );
};

export const MotionEntrevistaDoClaude: React.FC<EntrevistaDoClaudeProps> = (p) => <Borrao amostras={5}><Conteudo {...p} /></Borrao>;

import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Rotulo, SANS, VIDRO, Vidro } from "./vidro";

export const cofreDeSenhasSchema = z.object({ durF: z.number() });
export type CofreDeSenhasProps = z.infer<typeof cofreDeSenhasSchema>;
export const cofreDeSenhasDefaults: CofreDeSenhasProps = { durF: 623 };

const F_ACESSAR = 23;
const PORTAS = [
  { t: "nota fiscal", f: 80, ate: 112 },
  { t: "contabilidade", f: 116, ate: 143 },
  { t: "gov.br", f: 145, ate: 221 },
  { t: "login", f: 225, ate: 273 },
];
const F_COFRE = 277, F_EMAIL = 303, F_SENHA = 321, F_CRIPTO = 385;
const F_CHAVE = 494, F_VAI = 524, F_ABRE = 549, F_VOLTA = 560, F_CHAT = 585;
const ALVO = 2;

type Pt = [number, number];
const AX = 300, AY = 540, AR = 120;
const PX = 1400, PW = 430, PH = 160, PY = [120, 340, 560, 780];
const VX = 750, VY = 330, VW = 420, VH = 420;
const fio = (i: number): [Pt, Pt, Pt, Pt] => [[AX + AR, AY], [820, AY], [1120, PY[i] + PH / 2], [PX, PY[i] + PH / 2]];
const bz = (t: number, [a, b, c, d]: [Pt, Pt, Pt, Pt]): Pt => {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]];
};
const dPath = ([a, b, c, d]: [Pt, Pt, Pt, Pt]) => `M ${a[0]} ${a[1]} C ${b[0]} ${b[1]}, ${c[0]} ${c[1]}, ${d[0]} ${d[1]}`;
const vis = (f: number, at: number, d = 8) => interpolate(f - at, [0, d], [0, 1], clamp);
const texto: React.CSSProperties = { fontFamily: SANS, fontWeight: 700, whiteSpace: "nowrap", letterSpacing: -0.5 };

const Fechadura: React.FC<{ cor: string; aberto?: number; s?: number }> = ({ cor, aberto = 0, s = 1 }) => (
  <g transform={`scale(${s})`} fill="none" stroke={cor} strokeWidth={3 / s + 2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M -15 -6 V -20 a 15 15 0 0 1 30 0 V -6" transform={`translate(0 ${-9 * aberto}) rotate(${-32 * aberto} 15 -6)`} />
    <rect x={-25} y={-6} width={50} height={40} rx={9} fill="rgba(9,15,20,0.9)" />
    <path d="M 0 9 V 20" />
  </g>
);

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();
  const pulso = 0.5 + 0.5 * Math.sin(f / 9);

  const cofre = deslize(f, { entra: F_COFRE - 4, de: "baixo", dist: 120 });
  const cripto = interpolate(f, [F_CRIPTO - 4, F_CRIPTO + 16], [0, 1], { ...clamp, easing: PASSEIO });
  const tranca = interpolate(f, [F_CRIPTO + 6, F_CRIPTO + 22], [1, 0], { ...clamp, easing: DESLIZE });
  const aberta = vis(f, F_ABRE, 10);
  const chat = deslize(f, { entra: F_CHAT - 4, de: "baixo", dist: 70 });
  const focoAgente = 1 - 0.5 * vis(f, PORTAS[0].f - 4, 12) + 0.5 * vis(f, F_CHAT - 4, 12);
  const focoCofre = vis(f, F_COFRE - 4, 10) * (1 - 0.6 * vis(f, F_VAI, 14)) * (1 - 0.5 * vis(f, F_CHAT, 12));

  const sai = interpolate(f, [F_CHAVE - 6, F_CHAVE + 12], [0, 1], { ...clamp, easing: DESLIZE });
  const ida = interpolate(f, [F_VAI, F_ABRE - 1], [0, 1], { ...clamp, easing: PASSEIO });
  const volta = interpolate(f, [F_VOLTA, F_VOLTA + 22], [0, 1], { ...clamp, easing: PASSEIO });
  const SX = VX + VW - 50, TX = PX + 14, TY = PY[ALVO] + PH / 2;
  const kx = SX + 120 * (sai - volta) + (TX - SX - 120) * (ida - volta);
  const ky = AY + (TY - AY) * (ida - volta) - 46 * Math.sin(Math.PI * (ida - volta));
  const kOp = Math.min(1, sai * 3) * (1 - vis(f, F_VOLTA + 16, 8));

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="cofre" />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
        {PORTAS.map((p, i) => (
          <rect key={`v${i}`} x={PX + 1.5} y={PY[i] + 1.5} width={PW - 3} height={PH - 3} rx={29} stroke={VIDRO.apagado} strokeWidth={2.5}
                strokeDasharray="14 12" strokeDashoffset={-f * 0.5}
                opacity={0.38 * interpolate(f, [i * 4 - 12, i * 4 + 4], [0, 1], clamp) * (1 - vis(f, p.f - 4, 8))} />
        ))}
        {PORTAS.map((p, i) => {
          const ini = i === 0 ? F_ACESSAR - 4 : p.f - 22;
          const prog = interpolate(f, [ini, p.f + 2], [0, 1], { ...clamp, easing: PASSEIO });
          if (prog <= 0) return null;
          const vivo = i === ALVO ? aberta : 0;
          const C = fio(i);
          return (
            <g key={i}>
              <path d={dPath(C)} stroke={vivo > 0 ? VIDRO.acento : VIDRO.apagado} strokeWidth={3} opacity={0.3 + 0.5 * vivo}
                    pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - prog} />
              {[0, 1].map((k) => {
                const t = (f * 0.008 + k / 2 + i * 0.17) % 1;
                if (t > prog) return null;
                const [x, y] = bz(t, C);
                return <circle key={k} cx={x} cy={y} r={5} fill={vivo > 0 || f < PORTAS[0].f ? VIDRO.acento : VIDRO.tinta}
                               opacity={Math.min(1, t * 8, (1 - t) * 8) * (0.5 + 0.5 * vivo)} />;
              })}
            </g>
          );
        })}
      </svg>

      <div style={{ position: "absolute", left: AX - AR, top: AY - AR, width: AR * 2, height: AR * 2,
        transform: deslize(f, { entra: -18, de: "esq" }).transform }}>
        <Vidro raio={AR} densidade={0.7} brilho={interpolate(f, [0, 30], [0.2, 1], { ...clamp, easing: DESLIZE })} style={{ height: AR * 2 }}>
          <svg viewBox="-120 -120 240 240" width={AR * 2} height={AR * 2} fill="none" strokeLinecap="round" style={{ display: "block" }}>
            <circle r={78} stroke={VIDRO.apagado} strokeWidth={2.5} opacity={0.35} />
            <circle r={78} stroke={VIDRO.acento} strokeWidth={3} strokeDasharray="70 420" transform={`rotate(${f * 2.2})`} opacity={0.4 + 0.5 * focoAgente} />
            <circle r={52} stroke={VIDRO.tinta} strokeWidth={2.5} strokeDasharray="40 287" transform={`rotate(${-f * 3.1})`} opacity={0.6} />
            <circle r={20 + 5 * pulso} fill={VIDRO.acento} opacity={0.25 + 0.2 * focoAgente} />
            <circle r={11 + 2 * pulso} fill={VIDRO.acento} />
          </svg>
        </Vidro>
      </div>

      {PORTAS.map((p, i) => {
        const e = deslize(f, { entra: p.f - 4, de: "dir", dist: 150 });
        const abriu = i === ALVO ? aberta : 0;
        const foco = Math.max(vis(f, p.f - 4, 8) * (1 - vis(f, p.ate - 4, 12)), abriu);
        const cor = foco > 0.5 ? VIDRO.acento : VIDRO.tinta;
        return (
          <div key={i} style={{ position: "absolute", left: PX, top: PY[i], width: PW, height: PH, transform: e.transform }}>
            <Vidro densidade={0.72} brilho={interpolate(f - p.f, [0, 26], [0.1, 1], { ...clamp, easing: DESLIZE })}
                   style={{ height: PH, opacity: Number(e.opacity) * (0.55 + 0.45 * foco) }}>
              <div style={{ height: PH, display: "flex", alignItems: "center", gap: 26, paddingLeft: 34 }}>
                <svg viewBox="-36 -48 72 96" width={72} height={96} style={{ overflow: "visible" }}>
                  <Fechadura cor={cor} aberto={abriu} s={1.15} />
                </svg>
                <div style={{ ...texto, fontSize: 42, color: cor }}>{p.t}</div>
              </div>
            </Vidro>
            <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: Number(e.opacity) * foco,
              boxShadow: `inset 0 0 0 2.5px ${VIDRO.acento}, 0 0 ${30 + 30 * abriu + 12 * abriu * pulso}px ${VIDRO.acento}66` }} />
          </div>
        );
      })}

      <div style={{ position: "absolute", left: VX, top: VY, width: VW, height: VH, transform: cofre.transform }}>
        <Vidro raio={38} densidade={0.82} brilho={interpolate(f - F_COFRE, [0, 28], [0.1, 1], { ...clamp, easing: DESLIZE })}
               style={{ height: VH, opacity: Number(cofre.opacity) }}>
          <div style={{ height: VH, position: "relative" }}>
            <div style={{ position: "absolute", left: 36, top: 30, display: "flex", alignItems: "center", gap: 20 }}>
              <svg viewBox="-36 -48 72 96" width={64} height={86} style={{ overflow: "visible" }}>
                <Fechadura cor={focoCofre > 0.4 ? VIDRO.acento : VIDRO.tinta} aberto={tranca} s={1.1} />
              </svg>
              <div style={{ ...texto, fontWeight: 800, fontSize: 54, color: focoCofre > 0.4 ? VIDRO.acento : VIDRO.tinta }}>cofre</div>
            </div>
            <div style={{ position: "absolute", left: 36, right: 36, top: 132, height: 2.5, background: VIDRO.apagado, opacity: 0.25 }} />

            {[{ t: "e-mail", ff: F_EMAIL, y: 160 }, { t: "senha", ff: F_SENHA, y: 250 }].map((r, i) => {
              const a = interpolate(f - (r.ff - 4), [0, 18], [0, 1], { ...clamp, easing: DESLIZE });
              const foco = vis(f, r.ff - 4, 6) * (1 - vis(f, i === 0 ? F_SENHA - 4 : F_CRIPTO - 8, 12));
              const cor = foco > 0.5 ? VIDRO.acento : VIDRO.tinta;
              return (
                <div key={i} style={{ position: "absolute", left: 36, top: r.y, height: 66, display: "flex", alignItems: "center", gap: 24,
                  opacity: Math.min(1, a * 3), transform: `translateY(${(a - 1) * 150}px)` }}>
                  <div style={{ position: "relative", width: 156, height: 66 }}>
                    <div style={{ position: "absolute", inset: 0, borderRadius: 16, border: `2.5px solid ${cor}`, background: "rgba(9,15,20,0.85)",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: 11, opacity: 1 - cripto }}>
                      {i === 0
                        ? <div style={{ ...texto, fontSize: 40, color: cor, lineHeight: 1, marginTop: -6 }}>@</div>
                        : [0, 1, 2, 3, 4].map((k) => <div key={k} style={{ width: 13, height: 13, borderRadius: "50%", background: cor }} />)}
                    </div>
                    <div style={{ position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "repeat(6, 21px)", gap: 6, alignContent: "center", opacity: cripto }}>
                      {Array.from({ length: 12 }, (_, k) => {
                        const passo = Math.floor(f / (f < F_CRIPTO + 40 ? 3 : 14));
                        const v = random(`b${i}-${k}-${passo}`);
                        return <div key={k} style={{ height: 21, borderRadius: 5, background: v > 0.62 ? VIDRO.acento : VIDRO.apagado, opacity: 0.25 + 0.75 * v }} />;
                      })}
                    </div>
                  </div>
                  <div style={{ ...texto, fontSize: 40, color: cor, opacity: 1 - 0.5 * cripto }}>{r.t}</div>
                </div>
              );
            })}

            <div style={{ position: "absolute", left: 0, right: 0, top: 344, textAlign: "center", ...texto, fontWeight: 800, fontSize: 42, color: VIDRO.acento,
              ...deslize(f, { entra: F_CRIPTO - 4, de: "baixo", dist: 30 }) }}>
              criptografado
            </div>
          </div>
        </Vidro>
        <div style={{ position: "absolute", inset: 0, borderRadius: 38, pointerEvents: "none", opacity: Number(cofre.opacity) * focoCofre,
          boxShadow: `inset 0 0 0 2.5px ${VIDRO.acento}, 0 0 ${36 + 14 * pulso}px ${VIDRO.acento}55` }} />
      </div>

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round"
           style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <g transform={`translate(${kx} ${ky}) scale(${0.7 + 0.3 * sai})`} opacity={kOp}
           stroke={VIDRO.acento} strokeWidth={6} style={{ filter: `drop-shadow(0 0 ${12 + 8 * pulso}px ${VIDRO.acento})` }}>
          <circle cx={-52} cy={0} r={20} fill="rgba(9,15,20,0.9)" />
          <path d="M -32 0 H 26 M 6 0 V 16 M 22 0 V 12" />
        </g>
      </svg>

      <div style={{ position: "absolute", left: 100, top: 130, width: 400, height: 210, transform: chat.transform }}>
        <Vidro raio={36} densidade={0.78} brilho={interpolate(f - F_CHAT, [0, 26], [0.1, 1], { ...clamp, easing: DESLIZE })}
               style={{ height: 210, opacity: Number(chat.opacity) }}>
          <div style={{ padding: "30px 34px" }}>
            <Rotulo corpo={32}>chat</Rotulo>
            <div style={{ marginTop: 34, height: 16, width: 250, borderRadius: 8, background: VIDRO.apagado, opacity: 0.28 }} />
            <div style={{ marginTop: 20, height: 16, width: 160, borderRadius: 8, background: VIDRO.apagado, opacity: 0.2 }} />
          </div>
        </Vidro>
        <div style={{ position: "absolute", inset: 0, borderRadius: 36, pointerEvents: "none", opacity: Number(chat.opacity),
          boxShadow: `inset 0 0 0 2.5px ${VIDRO.acento}, 0 0 ${28 + 10 * pulso}px ${VIDRO.acento}55` }} />
        <svg viewBox="0 0 60 50" width={60} height={50} style={{ position: "absolute", left: 170, top: 206, opacity: Number(chat.opacity) }}>
          <path d="M 4 2 L 30 44 L 56 2" fill="none" stroke={VIDRO.acento} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

export const MotionCofreDeSenhas: React.FC<CofreDeSenhasProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);

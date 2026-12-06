import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, SAIDA, SANS, VIDRO, Vidro } from "./vidro";

export const trilhoFixoSchema = z.object({ durF: z.number() });
export type TrilhoFixoProps = z.infer<typeof trilhoFixoSchema>;
export const trilhoFixoDefaults: TrilhoFixoProps = { durF: 323 };

const F_PENSA = 14;
const F_DECISAO = 42;
const F_ROTA = 80;
const F_TRAVA = 104;
const F_SOLTA = 128;
const F_PROATIV = 130;
const F_AUTOM = 174;
const F_SAIR = 252;
const F_FUGIR = 285;

const Y = 500;
const NOS = [260, 610, 960, 1310, 1660];
const X0 = NOS[0], X4 = NOS[4];
const N = 140;
const OBS = 1135;
const PARA = OBS - 34;
const VOLTA = 36;
const V = (X4 - X0) / VOLTA;

const volta = (f: number, ini: number) => {
  const t = (f - ini) / VOLTA;
  return { x: X0 + (X4 - X0) * Math.min(1, Math.max(0, t)), op: Math.max(0, Math.min(1, t * 8, (1 - t) * 8)), anda: t > 0 && t < 1 };
};

const pulso = (f: number) => {
  if (f < 40) return volta(f, -4);
  if (f < 82) return volta(f, 44);
  if (f < 180) {
    const x = f < F_SOLTA ? Math.min(PARA, X0 + V * (f - 82)) : Math.min(X4, PARA + V * (f - F_SOLTA));
    const anda = (f < F_SOLTA && x < PARA) || (f >= F_SOLTA && x < X4);
    return { x, op: Math.min(1, (f - 82) / 4, Math.max(0, (178 - f) / 4)), anda };
  }
  return volta(f, 180 + Math.floor((f - 180) / 44) * 44);
};

const vis = (f: number, at: number, d = 8) => interpolate(f - at, [0, d], [0, 1], clamp);

const foco = (f: number, a: number, b: number) => vis(f, a, 6) * (1 - vis(f, b, 10));
const rotulo: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, fontSize: 52, letterSpacing: -1,
  whiteSpace: "nowrap", textShadow: "0 4px 18px #000C" };
const corRot = (k: number) => ({ color: interpolateColors(k, [0, 1], [VIDRO.tinta, VIDRO.acento]) });

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();
  const p = pulso(f);
  const travado = vis(f, F_TRAVA - 1, 4) * (1 - vis(f, F_SOLTA - 2, 4));
  const corPulso = interpolateColors(travado, [0, 1], [VIDRO.acento, VIDRO.perigo]);
  const espera = f >= 142 && f < 176 ? 0.5 + 0.5 * Math.sin((f - 142) / 5) : 0;

  const kDec = foco(f, F_DECISAO, F_ROTA);
  const kRota = foco(f, F_ROTA, F_PROATIV);
  const kPro = foco(f, F_PROATIV, F_AUTOM);
  const kAut = foco(f, F_AUTOM, F_SAIR);
  const fechaCima = interpolate(f - F_SAIR, [0, 18], [0, 1], { ...clamp, easing: DESLIZE });
  const fechaBaixo = interpolate(f - F_FUGIR, [0, 18], [0, 1], { ...clamp, easing: DESLIZE });

  const ramo = vis(f, F_DECISAO, 14);
  const obst = deslize(f, { entra: F_ROTA, sai: F_SOLTA - 4, dur: 15, durSai: 9, de: "cima", dist: 110 });
  const halo = interpolate(f, [F_PENSA, F_PENSA + 10, F_PENSA + 15, F_PENSA + 19, F_PENSA + 25], [0, 0.85, 0.25, 0.55, 0], clamp);
  const haloR = interpolate(f, [F_PENSA, F_PENSA + 25], [78, 150], { ...clamp, easing: DESLIZE });

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="trilhofixo" />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
        <path d={`M ${X0} ${Y} H ${X4}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.6}
              pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - interpolate(f, [-8, 14], [0, 1], { ...clamp, easing: DESLIZE })} />

        <g opacity={ramo * (0.5 + 0.5 * kDec) * (1 - 0.6 * fechaCima)}
           stroke={interpolateColors(kDec, [0, 1], [VIDRO.apagado, VIDRO.acento])} strokeWidth={3}>
          <path d={`M ${NOS[2] + 40} ${Y - N / 2} C ${NOS[2] + 90} 300, 1150 250, 1262 250`} strokeDasharray="4 16"
                strokeDashoffset={-f * 0.5} />
          <circle cx={1310} cy={250} r={46} strokeDasharray="10 12" />
        </g>

        <path d={`M ${OBS - 110} ${Y - 14} C ${OBS - 70} ${Y - 130}, ${OBS + 70} ${Y - 130}, ${OBS + 110} ${Y - 14}`}
              stroke={VIDRO.apagado} strokeWidth={3} strokeDasharray="4 16" strokeDashoffset={-f * 0.5}
              opacity={vis(f, F_ROTA + 6, 10) * (1 - vis(f, F_SOLTA, 10)) * 0.8} />

        <g stroke={VIDRO.acento} strokeWidth={3} style={{ filter: `drop-shadow(0 0 10px ${VIDRO.acento})` }}>
          <path d={`M 150 ${Y} A 120 120 0 0 1 270 ${Y - 120} H 1650 A 120 120 0 0 1 1770 ${Y}`}
                opacity={Math.min(1, fechaCima * 3)} transform={`translate(0 ${(1 - fechaCima) * -130})`} />
          <path d={`M 150 ${Y} A 120 120 0 0 0 270 ${Y + 120} H 1650 A 120 120 0 0 0 1770 ${Y}`}
                opacity={Math.min(1, fechaBaixo * 3)} transform={`translate(0 ${(1 - fechaBaixo) * 130})`} />
        </g>
      </svg>

      {NOS.map((x, i) => {
        const e = deslize(f, { entra: -16 + i * 4, dur: 16, de: "baixo", dist: 60 });
        const perto = p.op * Math.max(0, 1 - Math.abs(p.x - x) / 110);
        const pensa = i === 2 ? halo : 0;
        const luz = Math.max(perto, pensa);
        return (
          <div key={i} style={{ position: "absolute", left: x - N / 2, top: Y - N / 2, width: N, height: N, transform: e.transform }}>
            <Vidro raio={38} densidade={0.8} brilho={i === 0 ? interpolate(f, [0, 26], [0.2, 1], { ...clamp, easing: DESLIZE }) : undefined}
                   style={{ opacity: Number(e.opacity), height: N }}>
              <svg viewBox={`0 0 ${N} ${N}`} width={N} height={N} fill="none" style={{ display: "block" }}>
                <circle cx={N / 2} cy={N / 2} r={24} stroke={interpolateColors(luz, [0, 1], [VIDRO.apagado, VIDRO.acento])} strokeWidth={3}
                        fill={VIDRO.acento} fillOpacity={0.35 * luz} />
              </svg>
            </Vidro>
          </div>
        );
      })}

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
        <circle cx={NOS[2]} cy={Y} r={haloR} stroke={VIDRO.acento} strokeWidth={3} opacity={halo} />
        <circle cx={NOS[2]} cy={Y} r={haloR + 34} stroke={VIDRO.acento} strokeWidth={2.5} opacity={halo * 0.45} />

        <g transform={`translate(0 ${(1 - Number(obst.opacity)) * -40})`} opacity={Number(obst.opacity)}>
          <rect x={OBS - 13} y={Y - 62} width={26} height={124} rx={10} fill={VIDRO.perigo} fillOpacity={0.22} stroke={VIDRO.perigo} strokeWidth={3} />
        </g>

        <g opacity={p.op} style={{ filter: `drop-shadow(0 0 ${14 + 10 * travado}px ${corPulso})` }}>
          {p.anda ? <path d={`M ${Math.max(X0, p.x - 120)} ${Y} H ${p.x}`} stroke={corPulso} strokeWidth={5} opacity={0.6} /> : null}
          <circle cx={p.x} cy={Y} r={15 + 2 * espera} fill={VIDRO.tinta} stroke={corPulso} strokeWidth={5} opacity={1 - 0.45 * espera} />
          <circle cx={p.x} cy={Y} r={40 + 14 * espera} stroke={VIDRO.acento} strokeWidth={2.5} opacity={espera > 0 ? 0.5 * (1 - espera) : 0} />
        </g>
      </svg>

      <div style={{ ...rotulo, left: 1384, top: 216, ...corRot(kDec),
        ...deslize(f, { entra: F_DECISAO + 4, dur: 15, de: "esq", dist: -50 }),
        opacity: Number(deslize(f, { entra: F_DECISAO + 4, dur: 15 }).opacity) * (0.55 + 0.45 * kDec) }}>
        decisão
      </div>
      <div style={{ ...rotulo, left: OBS - 200, width: 400, textAlign: "center", top: 652, ...corRot(kRota),
        ...deslize(f, { entra: F_ROTA + 14, dur: 15, de: "baixo", dist: 40 }),
        opacity: Number(deslize(f, { entra: F_ROTA + 14, dur: 15 }).opacity) * (0.55 + 0.45 * kRota) }}>
        rota
      </div>
      <div style={{ ...rotulo, left: 1390, width: 400, textAlign: "right", top: 652, ...corRot(kPro),
        ...deslize(f, { entra: F_PROATIV, dur: 15, de: "baixo", dist: 40 }),
        opacity: Number(deslize(f, { entra: F_PROATIV, dur: 15 }).opacity) * (0.55 + 0.45 * kPro) }}>
        proatividade
      </div>
      <div style={{ ...rotulo, fontSize: 116, letterSpacing: -3, left: 260, width: 1400, textAlign: "center", top: 760, ...corRot(kAut),
        ...deslize(f, { entra: F_AUTOM, dur: 17, de: "esq", dist: 120 }),
        textShadow: `0 0 ${50 * kAut}px ${VIDRO.acento}66, 0 4px 18px #000C` }}>
        automação
      </div>
    </AbsoluteFill>
  );
};

export const MotionTrilhoFixo: React.FC<TrilhoFixoProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);

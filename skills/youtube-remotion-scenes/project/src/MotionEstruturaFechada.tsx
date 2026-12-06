import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SAIDA, SANS, VIDRO, Vidro } from "./vidro";

export const estruturaFechadaSchema = z.object({ durF: z.number() });
export type EstruturaFechadaProps = z.infer<typeof estruturaFechadaSchema>;
export const estruturaFechadaDefaults: EstruturaFechadaProps = { durF: 367 };

const F_DENTRO = 12, F_ESTRUTURA = 27, F_FECHADA = 38, F_SEM = 59, F_COMPUTADOR = 92, F_MISTURAR = 121,
  F_PESSOAIS = 131, F_COM = 153, F_EMPRESARIAIS = 164, F_ALEM = 196,  F_REPLICAR = 229, F_VENDER = 273,
  F_EMPRESAS = 287, F_VENDER2 = 307, F_NEGOCIOS = 318, F_OPERACAO = 340;

type Pt = [number, number];
const BW = 600, BH = 480, BY = 250, BCY = BY + BH / 2;
const MURO = 880;
const LINHAS: Pt = [300, 740];
const CW = 260, CH = 208, PREDIO_X = 1590;

const rampa = (f: number, a: number, d = 8) => interpolate(f - a, [0, d], [0, 1], clamp);
const janela = (f: number, a: number, b: number) => Math.min(rampa(f, a - 4), 1 - rampa(f, b));
const assenta = (ativo: number) => 0.55 + 0.45 * ativo;
const bz = (t: number, [a, b, c, d]: [Pt, Pt, Pt, Pt]): Pt => {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]];
};
const rotulo: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, fontSize: 46, letterSpacing: -1,
  textAlign: "center", whiteSpace: "nowrap", textShadow: "0 4px 18px #000C" };

const NOS: Pt[] = [[130, 310], [300, 310], [470, 310]];
const Org: React.FC<{ f: number; luz: number; w: number }> = ({ f, luz, w }) => {
  const c = interpolateColors(luz, [0, 1], [VIDRO.apagado, VIDRO.acento]);
  const no = (x: number, y: number, k: number) => (
    <g key={k}>
      <rect x={x - 62} y={y - 40} width={124} height={80} rx={18} fill="rgba(9,15,20,0.92)" stroke={c} strokeWidth={5} />
      <circle cx={x - 30} cy={y} r={11} fill={c} />
      <path d={`M ${x - 8} ${y - 10} H ${x + 38} M ${x - 8} ${y + 10} H ${x + 22}`} stroke={c} strokeWidth={5} opacity={0.7} />
    </g>
  );
  return (
    <svg viewBox={`0 0 ${BW} ${BH}`} width={w} height={w * BH / BW} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
      <path d="M 300 150 V 215 M 130 270 V 215 H 470 V 270 M 300 215 V 270" stroke={c} strokeWidth={4} opacity={0.6} />
      {NOS.map(([x], i) => {
        const t = (f * 0.022 + i / 3) % 1;
        const px = t < 0.4 ? 300 : t < 0.75 ? 300 + (x - 300) * ((t - 0.4) / 0.35) : x;
        const py = t < 0.4 ? 150 + 65 * (t / 0.4) : t < 0.75 ? 215 : 215 + 55 * ((t - 0.75) / 0.25);
        return <circle key={i} cx={px} cy={py} r={8} fill={VIDRO.tinta} opacity={Math.sin(t * Math.PI) * (0.5 + 0.5 * luz)} />;
      })}
      {no(300, 110, 9)}
      {NOS.map(([x, y], i) => no(x, y, i))}
      <path d="M 44 396 H 556" stroke={VIDRO.apagado} strokeWidth={3} opacity={0.3} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={70 + i * 34} cy={432} r={8} fill={c} opacity={0.35 + 0.65 * (0.5 + 0.5 * Math.sin(f / 5 + i * 2.1))} />
      ))}
      <path d="M 400 424 H 540 M 400 440 H 540" stroke={VIDRO.apagado} strokeWidth={4} opacity={0.4} />
    </svg>
  );
};

const anel = (op: number, raio = 30): React.CSSProperties => ({ position: "absolute", inset: 0, borderRadius: raio, pointerEvents: "none",
  opacity: op, boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 46px ${VIDRO.acento}55` });

const Conteudo: React.FC<EstruturaFechadaProps> = () => {
  const f = useCurrentFrame();
  const fim = rampa(f, F_OPERACAO - 4, 10);

  const bx = interpolate(f, [F_SEM - 11, F_SEM + 13, F_ALEM, F_ALEM + 30], [960, 1330, 1330, 430], { ...clamp, easing: PASSEIO });

  const esc = interpolate(f, [F_SEM - 11, F_SEM + 13], [1.4, 1], { ...clamp, easing: PASSEIO });
  const caixa = deslize(f, { entra: F_DENTRO - 6, de: "baixo", dist: 90 });
  const luzOrg = Math.max(janela(f, -10, F_ESTRUTURA - 2), janela(f, F_EMPRESARIAIS - 4, F_ALEM), fim);
  const ativaCaixa = Math.max(janela(f, F_ESTRUTURA - 4, F_SEM), janela(f, F_REPLICAR - 4, F_VENDER - 4), fim);
  const fechou = interpolate(f, [F_FECHADA - 6, F_FECHADA + 4], [0, 1], { ...clamp, easing: DESLIZE });
  const cadeado = deslize(f, { entra: F_ESTRUTURA - 4, de: "cima", dist: 50, dur: 15 });

  const sai1 = interpolate(f, [F_ALEM, F_ALEM + 10], [0, 1], { ...clamp, easing: SAIDA });
  const muro = interpolate(f, [F_SEM, F_SEM + 16], [0, 1], { ...clamp, easing: PASSEIO });
  const laptop = deslize(f, { entra: F_SEM + 6, de: "esq", dist: 150 });
  const ativoLaptop = Math.max(janela(f, F_COMPUTADOR - 6, F_MISTURAR - 4), janela(f, F_PESSOAIS - 4, F_COM));
  const corLaptop = VIDRO.tinta;
  const barra = interpolate(f, [F_MISTURAR - 4, F_MISTURAR + 10], [0, 1], { ...clamp, easing: PASSEIO });
  const ativoBarra = janela(f, F_MISTURAR - 2, F_COM + 6);
  const vai = Math.abs(Math.sin((f - F_MISTURAR) / 11));
  const barra2 = interpolate(f, [F_COM - 4, F_COM + 10], [0, 1], { ...clamp, easing: PASSEIO });
  const vai2 = Math.abs(Math.sin((f - F_COM) / 11));

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="estruturafechada" />

      <AbsoluteFill style={{ opacity: 1 - sai1, transform: `translateX(${-sai1 * 320}px)` }}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", inset: 0 }}>
          <path d={`M ${MURO} 150 V 900`} stroke={VIDRO.tinta} strokeWidth={3} opacity={0.75} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - muro} />
          {muro > 0.9 ? <path d={`M ${MURO} ${150 + ((f * 5) % 690)} v 60`} stroke={VIDRO.acento} strokeWidth={5} opacity={0.9} /> : null}

          <g opacity={Number(laptop.opacity) * assenta(ativoLaptop)} transform={`translate(${(1 - Number(laptop.opacity)) * -60} 0)`}>
            <rect x={270} y={300} width={400} height={270} rx={18} stroke={corLaptop} strokeWidth={5} fill="rgba(9,15,20,0.75)" />
            <path d="M 222 592 H 718 L 690 622 H 250 Z" stroke={corLaptop} strokeWidth={5} fill="rgba(9,15,20,0.75)" />
            <path d="M 430 592 H 510" stroke={corLaptop} strokeWidth={5} opacity={0.5} />
            {[0, 1, 2].map((i) => {
              const a = interpolate(f - (F_PESSOAIS - 6 + i * 4), [0, 15], [0, 1], { ...clamp, easing: DESLIZE });
              const x = 350 + i * 120, y = 435 + (1 - a) * 40 + Math.sin(f / 14 + i * 2) * 5;
              return (
                <g key={i} transform={`translate(${x} ${y})`} opacity={Math.min(1, a * 3)} stroke={VIDRO.tinta} strokeWidth={5}>
                  {i === 0 ? <><rect x={-40} y={-34} width={80} height={68} rx={10} /><path d="M -32 22 L -8 -4 L 10 14 L 20 4 L 34 22" /><circle cx={18} cy={-14} r={7} /></> : null}
                  {i === 1 ? <path d="M 0 30 C -52 -6 -30 -42 0 -16 C 30 -42 52 -6 0 30 Z" /> : null}
                  {i === 2 ? <><path d="M -14 26 V -28 L 26 -36 V 18" /><circle cx={-26} cy={26} r={12} /><circle cx={14} cy={18} r={12} /></> : null}
                </g>
              );
            })}
          </g>

          <g opacity={barra > 0 ? assenta(ativoBarra) : 0}>
            <path d={`M 690 435 H ${MURO - 14}`} stroke={VIDRO.perigo} strokeWidth={3} strokeDasharray="10 12" pathLength={undefined} opacity={barra} />
            <circle cx={700 + (MURO - 30 - 700) * vai * barra} cy={435} r={11} fill={VIDRO.perigo} opacity={barra} />
            <g transform={`translate(${MURO} 435)`} opacity={rampa(f, F_MISTURAR + 6, 6)}>
              <circle r={30} fill="rgba(9,15,20,0.96)" stroke={VIDRO.perigo} strokeWidth={4} />
              <path d="M -12 -12 L 12 12 M 12 -12 L -12 12" stroke={VIDRO.perigo} strokeWidth={6} />
            </g>
          </g>
          <g opacity={barra2}>
            <path d={`M ${1030} 560 H ${MURO + 14}`} stroke={VIDRO.apagado} strokeWidth={3} strokeDasharray="10 12" opacity={0.8} />
            <circle cx={1020 - (1020 - MURO - 30) * vai2 * barra2} cy={560} r={11} fill={VIDRO.acento} />
            <g transform={`translate(${MURO} 560)`} opacity={rampa(f, F_COM + 6, 6)}>
              <circle r={30} fill="rgba(9,15,20,0.96)" stroke={VIDRO.tinta} strokeWidth={4} />
              <path d="M -12 -12 L 12 12 M 12 -12 L -12 12" stroke={VIDRO.tinta} strokeWidth={6} />
            </g>
          </g>
        </svg>
        <div style={{ ...rotulo, left: 170, width: 600, top: 650, color: VIDRO.tinta,
          opacity: Number(deslize(f, { entra: F_COMPUTADOR - 4, de: "baixo", dist: 40 }).opacity) * assenta(janela(f, F_COMPUTADOR - 4, F_MISTURAR - 4)),
          transform: deslize(f, { entra: F_COMPUTADOR - 4, de: "baixo", dist: 40 }).transform }}>
          computador pessoal
        </div>
        <div style={{ ...rotulo, left: 170, width: 600, top: 200, color: VIDRO.tinta,
          opacity: Number(deslize(f, { entra: F_PESSOAIS - 4, de: "cima", dist: 40 }).opacity) * assenta(janela(f, F_PESSOAIS - 4, F_COM)),
          transform: deslize(f, { entra: F_PESSOAIS - 4, de: "cima", dist: 40 }).transform }}>
          coisas pessoais
        </div>
      </AbsoluteFill>

      {LINHAS.map((ly, r) => {

        const e = interpolate(f - (F_ALEM + 10 + r * 4), [0, 22], [0, 1], { ...clamp, easing: DESLIZE });
        const chegou = rampa(f, F_ALEM + 22, 8);
        if (e <= 0) return null;
        const fVende = r ? F_VENDER2 - 4 : F_VENDER - 4;
        const fCliente = r ? F_NEGOCIOS - 6 : F_EMPRESAS - 6;
        const v = interpolate(f - fVende, [0, 20], [0, 1], { ...clamp, easing: PASSEIO });
        const cx = bx + (1010 - bx) * e + 220 * v, cy = BCY + (ly - BCY) * e;
        const ativo = Math.max(janela(f, F_REPLICAR - 4, F_VENDER - 4), janela(f, fVende, fVende + 34), fim);
        const fio: [Pt, Pt, Pt, Pt] = [[bx + BW / 2, BCY], [900, BCY], [900, cy], [cx - CW / 2, cy]];
        const liga = rampa(f, fVende + 14, 8);
        const predio = deslize(f, { entra: fCliente, de: "dir", dist: 120 });
        const ativoPredio = Math.max(janela(f, fCliente, fCliente + 30), fim);
        return (
          <React.Fragment key={r}>
            <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", inset: 0 }}>
              <path d={`M ${fio[0]} C ${fio[1]}, ${fio[2]}, ${fio[3]}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.7 * chegou} />
              {[0, 1].map((i) => {
                const t = (f * 0.016 + i / 2 + r * 0.25) % 1;
                const [x, y] = bz(t, fio);
                return <circle key={i} cx={x} cy={y} r={8} fill={VIDRO.acento} opacity={chegou * Math.sin(t * Math.PI)} />;
              })}
              <g opacity={liga}>
                <path d={`M ${cx + CW / 2} ${cy} H ${PREDIO_X - 120}`} stroke={VIDRO.acento} strokeWidth={3} opacity={assenta(ativoPredio)} />
                <circle cx={cx + CW / 2 + (PREDIO_X - 120 - cx - CW / 2) * ((f * 0.03 + r * 0.5) % 1)} cy={cy} r={8} fill={VIDRO.tinta} />
              </g>
              <g transform={`translate(${PREDIO_X - 120 + (1 - Number(predio.opacity)) * 60} ${ly - 130})`} opacity={Number(predio.opacity) * assenta(ativoPredio)}
                 stroke={VIDRO.acento} strokeWidth={5}>
                {r === 0 ? (
                  <>
                    <path d="M 80 250 V 10 H 210 V 250 M 80 120 H 24 V 250 M 0 250 H 240" fill="rgba(9,15,20,0.6)" />
                    {[0, 1, 2, 3].map((j) => [0, 1].map((k) => (
                      <rect key={`${j}${k}`} x={108 + k * 46} y={36 + j * 50} width={26} height={26} rx={4} stroke={VIDRO.tinta} strokeWidth={4}
                            fill={VIDRO.acento} fillOpacity={0.5 * ativoPredio * (0.5 + 0.5 * Math.sin(f / 7 + j * 1.7 + k * 2.3))} />
                    )))}
                    <rect x={40} y={150} width={24} height={24} rx={4} stroke={VIDRO.tinta} strokeWidth={4} />
                  </>
                ) : (
                  <>
                    <path d="M 28 104 H 212 V 250 H 28 Z M 0 250 H 240" fill="rgba(9,15,20,0.6)" />
                    <path d="M 44 20 H 196 L 228 104 H 12 Z M 84 20 L 70 104 M 120 20 V 104 M 156 20 L 170 104"
                          fill={VIDRO.acento} fillOpacity={0.12 + 0.3 * ativoPredio} />
                    <path d="M 56 250 V 164 H 108 V 250" />
                    <rect x={132} y={150} width={58} height={50} rx={6} stroke={VIDRO.tinta} strokeWidth={4} />
                  </>
                )}
              </g>
            </svg>
            <div style={{ position: "absolute", left: cx - CW / 2, top: cy - CH / 2, width: CW, height: CH, transform: `scale(${0.5 + 0.5 * e})` }}>
              <Vidro raio={20} densidade={0.8} style={{ height: CH, opacity: Math.min(1, e * 3) }}>
                <Org f={f + r * 13} luz={ativo} w={CW} />
              </Vidro>
              <div style={anel(Math.min(1, e * 3) * (0.3 + 0.7 * ativo), 20)} />
            </div>
            <div style={{ ...rotulo, left: PREDIO_X - 300, width: 600, top: ly + 132, color: VIDRO.acento,
              opacity: Number(predio.opacity) * assenta(ativoPredio), transform: predio.transform }}>
              {r === 0 ? "empresas" : "negócios"}
            </div>
          </React.Fragment>
        );
      })}
      <div style={{ ...rotulo, left: 760, width: 500, top: BCY - 30, fontSize: 52, color: VIDRO.acento,
        opacity: Number(deslize(f, { entra: F_REPLICAR - 4, de: "esq", dist: 60 }).opacity) * assenta(janela(f, F_REPLICAR - 4, F_VENDER - 4)),
        transform: deslize(f, { entra: F_REPLICAR - 4, de: "esq", dist: 60 }).transform }}>
        replicar
      </div>

      <div style={{ position: "absolute", left: bx - BW / 2, top: BY, width: BW, height: BH, transform: `scale(${esc})` }}>
        <div style={{ position: "absolute", inset: 0, transform: caixa.transform }}>
          <Vidro densidade={0.8} brilho={interpolate(f, [F_DENTRO - 6, F_DENTRO + 24], [0.1, 1], { ...clamp, easing: DESLIZE })}
                 style={{ height: BH, opacity: Number(caixa.opacity) }} />
          <div style={anel(rampa(f, F_ESTRUTURA - 4, 10) * (0.3 + 0.7 * ativaCaixa))} />
        </div>
        <div style={{ position: "absolute", inset: 0 }}><Org f={f} luz={luzOrg} w={BW} /></div>
        <svg viewBox="0 0 100 100" width={100} height={100} fill="none" strokeLinecap="round" strokeLinejoin="round"
             style={{ position: "absolute", left: BW / 2 - 50, top: -50, opacity: Number(cadeado.opacity), transform: cadeado.transform }}>
          <circle cx={50} cy={50} r={44} fill="rgba(9,15,20,0.97)" stroke={VIDRO.acento} strokeWidth={4} opacity={assenta(ativaCaixa)} />
          <g stroke={VIDRO.acento} strokeWidth={6} opacity={assenta(ativaCaixa)}>
            <path d="M 38 48 V 38 a 12 12 0 0 1 24 0 V 48" transform={`translate(0 ${-9 * (1 - fechou)}) rotate(${-28 * (1 - fechou)} 38 48)`} />
            <rect x={30} y={48} width={40} height={28} rx={7} fill={VIDRO.acento} fillOpacity={0.25 + 0.6 * fechou} />
          </g>
        </svg>
      </div>
      <div style={{ ...rotulo, left: bx - 400, width: 800, top: BCY + (BH / 2) * esc + 26, color: VIDRO.acento,
        opacity: Number(deslize(f, { entra: F_ESTRUTURA - 4, de: "baixo", dist: 40 }).opacity) * assenta(Math.max(janela(f, F_ESTRUTURA - 4, F_SEM), fim)),
        transform: deslize(f, { entra: F_ESTRUTURA - 4, de: "baixo", dist: 40 }).transform }}>
        estrutura fechada
      </div>
      <div style={{ ...rotulo, left: bx - 400, width: 800, top: BY - 130, color: VIDRO.acento,
        opacity: Number(deslize(f, { entra: F_EMPRESARIAIS - 4, de: "cima", dist: 40 }).opacity) * (1 - sai1),
        transform: deslize(f, { entra: F_EMPRESARIAIS - 4, de: "cima", dist: 40 }).transform }}>
        coisas empresariais
      </div>
    </AbsoluteFill>
  );
};

export const MotionEstruturaFechada: React.FC<EstruturaFechadaProps> = (p) => (
  <Borrao amostras={8}><Conteudo {...p} /></Borrao>
);

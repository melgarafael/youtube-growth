import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Pilula, SANS, VIDRO, Vidro } from "./vidro";

export const quatroOuOitoGBSchema = z.object({ durF: z.number(), transparent: z.boolean().optional() });
export type QuatroOuOitoGBProps = z.infer<typeof quatroOuOitoGBSchema>;
export const quatroOuOitoGBDefaults: QuatroOuOitoGBProps = { durF: 277 };

const F_4GB = 30;
const F_8GB = 57;
const F_8GB_B = 78;
const F_AGUENTAR = 93;
const F_VELOCIDADE = 119;
const F_BANCO = 198;
const F_SELF = 216;
const F_SUPABASE = 244;

const K = 112;
const PAD = 22, Y = 470, H = 300, GAP = 120;
const W4 = 4 * K + PAD * 2, W8 = 8 * K + PAD * 2;
const X4 = (1920 - W4 - W8 - GAP) / 2, X8 = X4 + W4 + GAP;
const BY = Y + 28, BH = 168;
const LY = Y + H - 56;
const CRM = 2.4 * K, BANCO = 2.2 * K;
const A = VIDRO.acento, T = VIDRO.tinta, G = VIDRO.apagado, P = VIDRO.perigo;
const L = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

const Bloco: React.FC<{ x: number; w: number; rot: string; cor: string; o: number; dx: number; banco?: boolean }> = ({ x, w, rot, cor, o, dx, banco }) => (
  <g transform={`translate(${x + dx} ${BY})`} opacity={o}>
    <rect width={w} height={BH} rx={18} fill={cor} fillOpacity={0.16} stroke={cor} strokeWidth={3} />
    <g transform={`translate(${w / 2} ${BH * 0.38})`} {...L} stroke={cor} strokeWidth={4}>
      {banco ? (
        <><ellipse cx={0} cy={-18} rx={26} ry={9} /><path d="M-26 -18V18A26 9 0 0 0 26 18V-18M-26 0A26 9 0 0 0 26 0" /></>
      ) : (
        <><rect x={-30} y={-26} width={60} height={52} rx={8} /><path d="M-30 -10H30M-10 -10V26" /></>
      )}
    </g>
    <text x={w / 2} y={BH - 30} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={38} fill={T}>{rot}</text>
  </g>
);

const Conteudo: React.FC<QuatroOuOitoGBProps> = () => {
  const f = useCurrentFrame();
  const on = (at: number, d = 14) => interpolate(f, [at, at + d], [0, 1], { ...clamp, easing: DESLIZE });

  const caixa4 = deslize(f, { entra: -14, de: "esq", dist: 120 });
  const caixa8 = deslize(f, { entra: -10, de: "dir", dist: 120 });
  const ac4 = on(F_4GB, 8) * (1 - on(F_4GB + 18, 18) * 0.7);
  const ac8 = Math.max(on(F_8GB, 8) * (1 - on(F_8GB + 16, 14) * 0.6), on(F_8GB_B, 8) * 0.9 * (1 - on(F_AGUENTAR + 20, 20) * 0.5));
  const crm = (d: number) => interpolate(f, [F_AGUENTAR - 12 + d, F_AGUENTAR + 4 + d], [0, 1], { ...clamp, easing: DESLIZE });
  const banco = interpolate(f, [F_BANCO - 2, F_BANCO + 14], [0, 1], { ...clamp, easing: DESLIZE });
  const estoura = on(F_BANCO + 10, 10);
  const folga = on(F_BANCO + 14, 14);
  const check = interpolate(f, [F_SELF, F_SELF + 14], [0, 1], { ...clamp, easing: PASSEIO });
  const vel = on(F_VELOCIDADE, 10);
  const pulso = 0.5 + 0.5 * Math.sin(f / 6);

  const faixa = (x0: number, w: number, rapido: boolean) => {
    const v = rapido ? 9 : 3 * (1 - 0.7 * estoura);
    const ini = f - F_VELOCIDADE;
    return Array.from({ length: rapido ? 9 : 4 }, (_, k) => {
      const passo = w / (rapido ? 9 : 4);
      const x = x0 + ((((ini > 0 ? ini : 0) * v) + k * passo) % w);
      return <rect key={k} x={x} y={LY - 7} width={rapido ? 34 : 22} height={14} rx={7} fill={rapido ? A : G} opacity={vel * Math.min(1, (x0 + w - x) / 40)} />;
    });
  };

  const borda4 = interpolateColors(estoura, [0, 1], [ac4 > 0.4 ? A : G, P]);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="quatrooito" />

      {[{ x: X4, w: W4, d: caixa4 }, { x: X8, w: W8, d: caixa8 }].map((c, k) => (
        <div key={k} style={{ position: "absolute", left: c.x, top: Y, width: c.w, height: H, transform: c.d.transform }}>
          <Vidro densidade={0.7} raio={30} brilho={interpolate(f, [k * 4, 34 + k * 4], [0.2, 1], { ...clamp, easing: DESLIZE })}
            style={{ height: H, opacity: Number(c.d.opacity) }} />
        </div>
      ))}

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <rect x={X4} y={Y} width={W4} height={H} rx={30} {...L} stroke={borda4} strokeWidth={3}
          opacity={Math.max(ac4, estoura)} style={{ filter: `drop-shadow(0 0 ${18 * Math.max(ac4, estoura)}px ${estoura > 0.5 ? P : A})` }} />
        <rect x={X8} y={Y} width={W8} height={H} rx={30} {...L} stroke={A} strokeWidth={3}
          opacity={Math.max(ac8, check * (0.5 + 0.5 * pulso))} style={{ filter: `drop-shadow(0 0 ${20 * Math.max(ac8, check * pulso)}px ${A})` }} />

        {[{ x: X4, w: W4 }, { x: X8, w: W8 }].map((c, k) => (
          <path key={k} d={`M${c.x + PAD} ${LY}H${c.x + c.w - PAD}`} stroke={T} strokeWidth={2} opacity={0.15 * vel} />
        ))}
        {faixa(X4 + PAD, W4 - PAD * 2 - 22, false)}
        {faixa(X8 + PAD, W8 - PAD * 2 - 34, true)}

        <rect x={X8 + PAD + CRM + BANCO + 16} y={BY} width={W8 - PAD * 2 - CRM - BANCO - 16} height={BH} rx={18} {...L}
          stroke={A} strokeWidth={2.5} strokeDasharray="12 10" strokeDashoffset={-f * 0.6} fill={A} fillOpacity={0.05} opacity={0.8 * folga} />

        <path d={`M${X4 + W4 - PAD + 4} ${Y - 26}V${Y + H + 26}`} stroke={P} strokeWidth={5} opacity={estoura} />
        <rect x={X4 + W4 - PAD + 4} y={BY} width={Math.max(0, PAD + CRM + BANCO + 8 - (W4 - PAD) - 4)} height={BH}
          fill={P} fillOpacity={0.35 * estoura + 0.15 * estoura * pulso} />

        <Bloco x={X4 + PAD} w={CRM} rot="CRM" cor={A} o={Math.min(1, crm(0) * 3)} dx={(1 - crm(0)) * -60} />
        <Bloco x={X8 + PAD} w={CRM} rot="CRM" cor={A} o={Math.min(1, crm(4) * 3)} dx={(1 - crm(4)) * -60} />
        <Bloco x={X4 + PAD + CRM + 8} w={BANCO} rot="banco" banco cor={interpolateColors(estoura, [0, 1], [A, P])}
          o={Math.min(1, banco * 3)} dx={(1 - banco) * -60} />
        <Bloco x={X8 + PAD + CRM + 8} w={BANCO} rot="banco" banco cor={A} o={Math.min(1, banco * 3)} dx={(1 - banco) * -60} />

        <g transform={`translate(${X8 + W8 - 110} ${BY + BH / 2})`} {...L} stroke={A} strokeWidth={7} opacity={check}
          style={{ filter: `drop-shadow(0 0 ${12 * pulso}px ${A})` }}>
          <circle r={44} strokeWidth={5} fill={A} fillOpacity={0.1} />
          <path d="M-20 2L-5 17L22 -14" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - check} />
        </g>
      </svg>

      {[{ x: X4, w: W4, at: F_4GB, t: "4 GB", ac: Math.max(ac4, estoura), cor: estoura > 0.5 ? P : A },
        { x: X8, w: W8, at: F_8GB, t: "8 GB", ac: Math.max(ac8, check), cor: A }].map((n, k) => (
        <div key={k} style={{ position: "absolute", left: n.x, width: n.w, top: Y - 168, textAlign: "center", fontFamily: SANS, fontWeight: 800,
          fontSize: 120, letterSpacing: -3, lineHeight: 1.1, whiteSpace: "nowrap",
          color: interpolateColors(n.ac, [0, 1], [T, n.cor]), textShadow: `0 0 ${36 * n.ac}px ${n.cor}88, 0 4px 18px #000C`,
          ...deslize(f, { entra: n.at - 4, dur: 14, de: "cima", dist: 50 }) }}>
          {n.t}
        </div>
      ))}

      <div style={{ position: "absolute", left: X8 + PAD + CRM + 8, width: BANCO, top: Y + H + 34, textAlign: "center",
        ...deslize(f, { entra: F_SUPABASE - 4, dur: 14, de: "baixo", dist: 30 }) }}>
        <Pilula corpo={38}>Supabase</Pilula>
      </div>
    </AbsoluteFill>
  );
};

export const MotionQuatroOuOitoGB: React.FC<QuatroOuOitoGBProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

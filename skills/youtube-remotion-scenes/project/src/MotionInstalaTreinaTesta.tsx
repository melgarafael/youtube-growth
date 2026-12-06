import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const instalaTreinaTestaSchema = z.object({ durF: z.number() });
export type InstalaTreinaTestaProps = z.infer<typeof instalaTreinaTestaSchema>;
export const instalaTreinaTestaDefaults: InstalaTreinaTestaProps = { durF: 186 };

const F_INSTALACAO = 49, F_FERRAMENTAS = 70, F_TREINAR = 101, F_AGENTES = 114, F_TESTAR = 147, F_TUDO = 157;

const XS = [360, 960, 1560];
const W = 480, H = 460, TOP = 255;
const cor = (a: number) => interpolateColors(a, [0, 1], [VIDRO.apagado, VIDRO.acento]);
const entra = (f: number, at: number, d = 14) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();
  const a = [
    interpolate(f, [F_TREINAR - 8, F_TREINAR + 6], [1, 0], clamp),
    interpolate(f, [F_TREINAR - 6, F_TREINAR + 4, F_TESTAR - 6, F_TESTAR + 8], [0, 1, 1, 0], clamp),
    interpolate(f, [F_TESTAR - 6, F_TESTAR + 4], [0, 1], clamp),
  ];

  const feito = [1, interpolate(f, [F_TREINAR - 6, F_TREINAR + 4], [0, 1], clamp), a[2]];
  const aprende = interpolate(f, [F_TREINAR, F_TESTAR - 8], [0, 1], { ...clamp, easing: PASSEIO });
  const fios = [interpolate(f, [F_TREINAR - 12, F_TREINAR], [0, 1], { ...clamp, easing: PASSEIO }),
    interpolate(f, [F_TESTAR - 12, F_TESTAR], [0, 1], { ...clamp, easing: PASSEIO })];
  const rotulos = [["instalação", F_INSTALACAO], ["treinar", F_TREINAR], ["testar", F_TESTAR]] as const;

  const desenho = [

    <g key="i">
      <rect x={70} y={318} width={340} height={64} rx={16} stroke={cor(a[0])} strokeWidth={5} />
      {[0, 1, 2].map((i) => <circle key={i} cx={104 + i * 26} cy={350} r={6} fill={cor(a[0])} opacity={0.4 + 0.6 * (0.5 + 0.5 * Math.sin(f / 5 + i * 2))} />)}
      {[0, 1, 2].map((i) => {
        const e = entra(f, F_INSTALACAO - 4 + i * 10, 16);
        const x = 84 + i * 110;
        return (
          <g key={i}>
            <rect x={x} y={176} width={92} height={124} rx={16} stroke={VIDRO.apagado} strokeWidth={3} strokeDasharray="10 10"
                  strokeDashoffset={f * 0.8} opacity={0.6 * (1 - e)} />
            <g transform={`translate(0 ${-(1 - e) * 150})`} opacity={Math.min(1, e * 3)}>
              <rect x={x} y={176} width={92} height={124} rx={16} stroke={cor(a[0])} strokeWidth={5} fill={VIDRO.acento} fillOpacity={0.14 * a[0]} />
              <path d={`M ${x + 24} 214 H ${x + 52 + i * 8} M ${x + 24} 238 H ${x + 68} M ${x + 24} 262 H ${x + 58 - i * 8}`} stroke={cor(a[0])} strokeWidth={5} opacity={0.75} />
              <path d={`M ${x + 30} 300 V 318 M ${x + 62} 300 V 318`} stroke={cor(a[0])} strokeWidth={5} opacity={e >= 1 ? 1 : 0} />
            </g>
          </g>
        );
      })}
    </g>,

    <g key="t">
      {[0, 1, 2, 3].map((i) => {
        const t = (f * 0.03 + i / 4) % 1;
        const lado = i % 2 ? 1 : -1;
        return <circle key={i} cx={240 + lado * (190 - 120 * t)} cy={190 + (i < 2 ? -40 : 40) * (1 - t)} r={7} fill={VIDRO.acento}
                       opacity={Math.sin(t * Math.PI) * a[1]} />;
      })}
      <circle cx={240} cy={190} r={74} fill="rgba(9,15,20,0.9)" stroke={cor(a[1])} strokeWidth={5} />
      <circle cx={240} cy={190} r={74} stroke={VIDRO.acento} strokeWidth={12} opacity={0.2 * a[1] * (0.5 + 0.5 * Math.sin(f / 4))} />
      <path d="M 240 150 Q 246 184 280 190 Q 246 196 240 230 Q 234 196 200 190 Q 234 184 240 150 Z" fill={cor(Math.max(a[1], aprende * 0.5))}
            transform={`rotate(${aprende * 90} 240 190)`} />
      <path d="M 80 344 H 400" stroke={VIDRO.apagado} strokeWidth={16} opacity={0.3} />
      {aprende > 0 ? <path d={`M 80 344 H ${80 + 320 * aprende}`} stroke={cor(Math.max(a[1], 0.25))} strokeWidth={16} /> : null}
    </g>,

    <g key="c">
      {[0, 1, 2].map((i) => {
        const y = 128 + i * 104;
        const c = interpolate(f - (F_TESTAR - 2 + i * 6), [0, 10], [0, 1], { ...clamp, easing: DESLIZE });
        return (
          <g key={i}>
            <circle cx={112} cy={y} r={34} stroke={c > 0 ? VIDRO.acento : VIDRO.apagado} strokeWidth={5} fill={VIDRO.acento} fillOpacity={0.18 * c} />
            <path d={`M ${96} ${y + 1} L ${108} ${y + 13} L ${130} ${y - 12}`} stroke={VIDRO.acento} strokeWidth={7} pathLength={1}
                  strokeDasharray="1 1" strokeDashoffset={1 - c} opacity={c > 0 ? 1 : 0} />
            <path d={`M 180 ${y - 12} H ${390 - i * 40} M 180 ${y + 14} H ${330 - i * 30}`} stroke={cor(c * 0.6)} strokeWidth={7} opacity={0.5 + 0.4 * c} />
          </g>
        );
      })}
    </g>,
  ];

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="instalatreinatesta" />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
        {[0, 1].map((i) => {
          const x0 = XS[i] + W / 2 + 14, x1 = XS[i + 1] - W / 2 - 14, y = TOP + H / 2;
          const t = (f * 0.03 + i * 0.5) % 1;
          return (
            <g key={i}>
              <path d={`M ${x0} ${y} H ${x1}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.35} />
              <path d={`M ${x0} ${y} H ${x0 + (x1 - x0) * fios[i]}`} stroke={VIDRO.acento} strokeWidth={3} />
              <path d={`M ${x1 - 16} ${y - 14} L ${x1} ${y} L ${x1 - 16} ${y + 14}`} stroke={fios[i] >= 1 ? VIDRO.acento : VIDRO.apagado} strokeWidth={3}
                    strokeLinejoin="round" opacity={0.35 + 0.65 * fios[i]} />
              {fios[i] >= 1 ? <circle cx={x0 + (x1 - x0) * t} cy={y} r={6} fill={VIDRO.tinta} opacity={Math.sin(t * Math.PI)} /> : null}
            </g>
          );
        })}
      </svg>

      {XS.map((x, i) => {
        const d = deslize(f, { entra: -14 + i * 4, de: "baixo", dist: 70 });
        return (
          <div key={i} style={{ position: "absolute", left: x - W / 2, top: TOP, width: W, height: H, transform: d.transform }}>
            <Vidro densidade={0.8} brilho={interpolate(f - i * 4, [0, 30], [0.2, 1], { ...clamp, easing: DESLIZE })}
                   style={{ height: H, opacity: Number(d.opacity) * (0.45 + 0.2 * feito[i] + 0.35 * a[i]) }}>
              <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
                {desenho[i]}
              </svg>
            </Vidro>
            <div style={{ position: "absolute", inset: 0, borderRadius: 30, opacity: Number(d.opacity) * a[i],
              boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 50px ${VIDRO.acento}55` }} />
          </div>
        );
      })}

      {rotulos.map(([t, at], i) => (
        <div key={t} style={{ position: "absolute", left: XS[i] - 300, width: 600, top: TOP + H + 30, textAlign: "center", fontFamily: SANS,
          fontWeight: 800, fontSize: 64, letterSpacing: -1.5, whiteSpace: "nowrap", textShadow: "0 4px 18px #000C", color: cor(a[i]),
          opacity: entra(f, at - 4, 12) * (0.6 + 0.4 * a[i]), transform: `translateY(${(1 - entra(f, at - 4, 12)) * 34}px)` }}>
          {t}
        </div>
      ))}
    </AbsoluteFill>
  );
};

export const MotionInstalaTreinaTesta: React.FC<InstalaTreinaTestaProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);

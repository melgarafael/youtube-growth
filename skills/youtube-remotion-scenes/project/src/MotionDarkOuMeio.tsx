import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SAIDA, SANS, VIDRO, Vidro } from "./vidro";

export const darkOuMeioSchema = z.object({
  durF: z.number(),
  fCanal: z.number(),
  fMonet: z.number(),
  fVolta: z.number(),
  fDiferente: z.number(),
  fCompleto: z.number(),
  rotuloCanal: z.string(),
  rotuloMonet: z.string(),
  rotuloNegocio: z.string(),
});
export type DarkOuMeioProps = z.infer<typeof darkOuMeioSchema>;

export const darkOuMeioDefaults: DarkOuMeioProps = {
  durF: 210,
  fCanal: 6,
  fMonet: 60,
  fVolta: 96,
  fDiferente: 135,
  fCompleto: 168,
  rotuloCanal: "canal dark",
  rotuloMonet: "monetização",
  rotuloNegocio: "seu negócio",
};

type Pt = [number, number];
const CX = 400, CY = 470, CW = 440, CH = 270;
const LACO: [Pt, Pt, Pt, Pt] = [[760, CY], [1000, 120], [240, 120], [480, CY]];
const MEIO: [Pt, Pt, Pt, Pt] = [[CX + CW + 8, 605], [1030, 500], [1190, 710], [1372, 620]];
const NX = 1400, NY = 440, NW = 290;

const bz = (t: number, [a, b, c, d]: [Pt, Pt, Pt, Pt]): Pt => {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]];
};
const dPath = ([a, b, c, d]: [Pt, Pt, Pt, Pt]) => `M ${a[0]} ${a[1]} C ${b[0]} ${b[1]}, ${c[0]} ${c[1]}, ${d[0]} ${d[1]}`;
const vis = (f: number, at: number, d = 8) => interpolate(f - at, [0, d], [0, 1], clamp);
const rotulo: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, fontSize: 60, letterSpacing: -1.5,
  textAlign: "center", whiteSpace: "nowrap", textShadow: "0 4px 18px #000C" };

const Conteudo: React.FC<DarkOuMeioProps> = (p) => {
  const f = useCurrentFrame();
  const fSai = p.durF - 8;
  const sai = interpolate(f, [fSai, p.durF], [0, 1], { ...clamp, easing: SAIDA });
  const virou = interpolate(f, [p.fDiferente, p.fDiferente + 20], [0, 1], { ...clamp, easing: PASSEIO });
  const forcaLaco = 1 - 0.65 * virou;

  const canal = deslize(f, { entra: p.fCanal - 18, sai: fSai, durSai: 8, de: "esq", dist: 150 });

  const laco = interpolate(f, [p.fCanal + 10, p.fMonet + 4, p.fVolta - 6, p.fVolta + 14], [0, 0.5, 0.56, 1], { ...clamp, easing: PASSEIO });
  const fechou = vis(f, p.fVolta + 10, 8);
  const meio = interpolate(f, [p.fDiferente + 4, p.fCompleto], [0, 1], { ...clamp, easing: PASSEIO });
  const brilha = vis(f, p.fCompleto - 4, 14);
  const loja = deslize(f, { entra: p.fDiferente + 8, sai: fSai, durSai: 8, de: "esq", dist: -120 });
  const pulso = 0.5 + 0.5 * Math.sin(f / 9);
  const ponta = Math.atan2(LACO[3][1] - LACO[2][1], LACO[3][0] - LACO[2][0]) * 180 / Math.PI;
  const play = interpolateColors(virou, [0, 1], [VIDRO.tinta, VIDRO.acento]);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="darkoumeio" />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round"
           style={{ position: "absolute", inset: 0, opacity: 1 - sai, transform: `translateX(${sai * 150}px)` }}>
        <g opacity={forcaLaco}>
          <path d={dPath(LACO)} stroke={VIDRO.perigo} strokeWidth={7} opacity={0.8} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - laco} />
          <g transform={`translate(${LACO[3][0]} ${LACO[3][1]}) rotate(${ponta})`} opacity={fechou}>
            <path d="M -34 -22 L 2 0 L -34 22" stroke={VIDRO.perigo} strokeWidth={8} strokeLinejoin="round" />
          </g>
          {fechou > 0 ? [0, 1, 2].map((i) => {
            const t = (f * 0.011 + i / 3) % 1;
            const [x, y] = bz(t, LACO);
            return <circle key={i} cx={x} cy={y} r={9} fill={VIDRO.perigo} opacity={fechou * Math.sin(t * Math.PI)} />;
          }) : null}
          {[0.34, 0.5, 0.66].map((t, i) => {
            const [x, y] = bz(t, LACO);
            const a = interpolate(f - (p.fMonet - 6 + i * 4), [0, 14], [0, 1], { ...clamp, easing: DESLIZE });
            return (
              <g key={i} transform={`translate(${x} ${y - (1 - a) * 40}) scale(${0.8 + 0.2 * a})`} opacity={Math.min(1, a * 3)}>
                <circle r={44} fill="rgba(9,15,20,0.96)" stroke={VIDRO.apagado} strokeWidth={5} />
                <circle r={31} stroke={VIDRO.perigo} strokeWidth={3} opacity={0.7} />
                <text y={17} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={48} fill={VIDRO.apagado}>$</text>
              </g>
            );
          })}
        </g>

        <g style={{ filter: `drop-shadow(0 0 ${10 + 22 * brilha + 8 * brilha * pulso}px ${VIDRO.acento})` }}>
          <path d={dPath(MEIO)} stroke={VIDRO.acento} strokeWidth={9} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - meio} />
          {meio > 0 ? [0, 1, 2, 3, 4].map((i) => {
            const t = (f * 0.014 + i / 5) % 1;
            if (t > meio) return null;
            const [x, y] = bz(t, MEIO);
            return <circle key={i} cx={x} cy={y} r={15} fill={VIDRO.tinta} stroke={VIDRO.acento} strokeWidth={5}
                           opacity={Math.min(1, t * 8, (1 - t) * 8)} />;
          }) : null}
        </g>
      </svg>

      <div style={{ position: "absolute", left: CX, top: CY, width: CW, height: CH, transform: canal.transform }}>
        <Vidro densidade={0.8} brilho={interpolate(f, [0, 26], [0.2, 1], { ...clamp, easing: DESLIZE })}
               style={{ opacity: Number(canal.opacity), height: CH }}>
          <svg viewBox={`0 0 ${CW} ${CH}`} width={CW} height={CH} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
            <circle cx={CW / 2} cy={112} r={66} stroke={play} strokeWidth={6} opacity={0.9} />
            <path d={`M ${CW / 2 - 20} 78 L ${CW / 2 + 36} 112 L ${CW / 2 - 20} 146 Z`} fill={play} />
            <path d={`M 44 222 H ${CW - 44}`} stroke={VIDRO.apagado} strokeWidth={8} opacity={0.35} />
            <path d={`M 44 222 H ${44 + (CW - 88) * ((f / p.durF) * 0.7 + 0.1)}`} stroke={play} strokeWidth={8} />
          </svg>
        </Vidro>
        <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: Number(canal.opacity) * virou,
          boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${40 + 30 * brilha}px ${VIDRO.acento}66` }} />
      </div>
      <div style={{ ...rotulo, left: CX - 100, width: CW + 200, top: CY + CH + 26, color: VIDRO.tinta,
        ...deslize(f, { entra: p.fCanal - 8, sai: fSai, durSai: 8, de: "baixo", dist: 40 }) }}>
        {p.rotuloCanal}
      </div>
      <div style={{ ...rotulo, left: 320, width: 600, top: 52, color: interpolateColors(virou, [0, 1], [VIDRO.tinta, VIDRO.apagado]),
        opacity: Number(deslize(f, { entra: p.fMonet, de: "cima", dist: 40 }).opacity) * (1 - 0.55 * virou) * (1 - sai),
        transform: `${deslize(f, { entra: p.fMonet, de: "cima", dist: 40 }).transform} translateX(${sai * 150}px)` }}>
        {p.rotuloMonet}
      </div>

      <div style={{ position: "absolute", left: NX, top: NY, width: NW, height: 330, ...loja }}>
        <svg viewBox="0 0 290 330" width={NW} height={330} fill="none" strokeLinejoin="round" strokeLinecap="round"
             style={{ overflow: "visible", filter: `drop-shadow(0 0 ${8 + 26 * brilha}px ${VIDRO.acento}AA)` }}>
          <path d="M 26 110 H 264 V 322 H 26 Z" fill="rgba(9,15,20,0.94)" stroke={VIDRO.acento} strokeWidth={7} />
          <path d="M 40 8 H 250 L 284 96 a 28 26 0 0 1 -56 0 a 28 26 0 0 1 -56 0 a 28 26 0 0 1 -56 0 a 28 26 0 0 1 -56 0 a 28 26 0 0 1 -54 0 Z"
                fill={VIDRO.acento} fillOpacity={0.18 + 0.5 * brilha} stroke={VIDRO.acento} strokeWidth={7} />
          <path d="M 58 322 V 190 a 10 10 0 0 1 10 -10 H 122 a 10 10 0 0 1 10 10 V 322" stroke={VIDRO.acento} strokeWidth={7}
                fill={VIDRO.acento} fillOpacity={0.25 * brilha * (0.6 + 0.4 * pulso)} />
          <rect x={160} y={180} width={78} height={78} rx={10} stroke={VIDRO.tinta} strokeWidth={6} />
          <circle cx={116} cy={256} r={6} fill={VIDRO.acento} />
        </svg>
      </div>
      <div style={{ ...rotulo, left: NX - 155, width: NW + 310, top: NY + 330 + 26, color: VIDRO.acento,
        ...deslize(f, { entra: p.fDiferente + 18, sai: fSai, durSai: 8, de: "baixo", dist: 40 }) }}>
        {p.rotuloNegocio}
      </div>
    </AbsoluteFill>
  );
};

export const MotionDarkOuMeio: React.FC<DarkOuMeioProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

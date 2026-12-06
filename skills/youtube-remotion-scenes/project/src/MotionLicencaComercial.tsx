import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Pilula, SANS, VIDRO, Vidro } from "./vidro";

export const licencaComercialSchema = z.object({ durF: z.number() });
export type LicencaComercialProps = z.infer<typeof licencaComercialSchema>;
export const licencaComercialDefaults: LicencaComercialProps = { durF: 398 };

const F_FECHA = 22;
const F_LOJA = 75;
const F_PAGAR = 138;
const F_PAPERCLIP = 243;
const F_ABRE = 255;
const F_MIT = 281;
const F_LIVRE = 302;
const F_ACENDE = 338;

type Pt = [number, number];
const PX = 90, PW = 420, PH = 270, K = 1.15;
const X0 = PX + PW * K, XR = 1100, XF = 1434;
const GX = 960;
const Y_CIMA = 270, Y_BAIXO = 810, Y_MEIO = 540;
const NX = 1440, NY = 340, NW = 348, NH = 396;

const vis = (f: number, at: number, d = 8) => interpolate(f - at, [0, d], [0, 1], clamp);
const curva = (y0: number, y1: number) => `C ${XR + 190} ${y0}, ${XR + 170} ${y1}, ${XF} ${y1}`;
const ponto = (t: number, y0: number, y1: number): Pt => {
  if (t < 0.56) return [X0 + (XR - X0) * (t / 0.56), y0];
  const s = (t - 0.56) / 0.44, u = 1 - s;
  const k = [u * u * u, 3 * u * u * s, 3 * u * s * s, s * s * s];
  return [k[0] * XR + k[1] * (XR + 190) + k[2] * (XR + 170) + k[3] * XF, k[0] * y0 + k[1] * y0 + k[2] * y1 + k[3] * y1];
};
const rotulo: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, fontSize: 54, letterSpacing: -1.2,
  textAlign: "center", whiteSpace: "nowrap", textShadow: "0 4px 18px #000C" };
const nome: React.CSSProperties = { position: "absolute", left: 34, top: 26, fontFamily: SANS, fontWeight: 800, fontSize: 50,
  letterSpacing: -1.2, whiteSpace: "nowrap" };

const Cancela: React.FC<{ y: number; aberta: number; cor: string; brilho?: number }> = ({ y, aberta, cor, brilho = 0 }) => (
  <g transform={`translate(${GX} ${y}) scale(${K})`} style={{ filter: `drop-shadow(0 0 ${6 + 22 * brilho}px ${cor})` }}>
    <path d="M -24 88 H 24" stroke={cor} strokeWidth={5} opacity={1 - aberta} />
    <g transform={`translate(0 -84) rotate(${-78 * aberta})`}>
      <path d="M 0 0 V 168" stroke={cor} strokeWidth={12} />
      <path d="M 0 22 V 168" stroke="rgba(9,15,20,0.9)" strokeWidth={12} strokeDasharray="20 26" strokeLinecap="butt" />
    </g>
    <circle cy={-84} r={13} fill="rgba(9,15,20,0.95)" stroke={cor} strokeWidth={5} />
  </g>
);

const Documento: React.FC<{ cor: string }> = ({ cor }) => (
  <svg viewBox={`0 0 ${PW} ${PH}`} width={PW} height={PH} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
    <path d="M 36 116 H 250" stroke={VIDRO.apagado} strokeWidth={3} opacity={0.6} />
    <path d="M 36 142 H 190" stroke={VIDRO.apagado} strokeWidth={3} opacity={0.4} />
    <circle cx={352} cy={64} r={26} stroke={cor} strokeWidth={3} />
    <circle cx={352} cy={64} r={11} fill={cor} opacity={0.8} />
    <path d="M 338 88 L 330 122 L 352 108 L 374 122 L 366 88" stroke={cor} strokeWidth={3} />
  </svg>
);

const Conteudo: React.FC<LicencaComercialProps> = () => {
  const f = useCurrentFrame();
  const pulso = 0.5 + 0.5 * Math.sin(f / 8);

  const sobe = interpolate(f, [F_PAPERCLIP - 8, F_PAPERCLIP + 12], [0, 1], { ...clamp, easing: PASSEIO });
  const yT = Y_MEIO + (Y_CIMA - Y_MEIO) * sobe;
  const yTF = 545 - 55 * sobe;
  const apaga = 1 - 0.55 * sobe;

  const placa1 = deslize(f, { entra: -14, de: "esq", dist: 150 });
  const tag1 = deslize(f, { entra: -6, de: "baixo", dist: 30 });
  const pista1 = interpolate(f, [-4, 20], [0, 1], { ...clamp, easing: PASSEIO });
  const fechada = interpolate(f, [F_FECHA, F_FECHA + 12], [0, 1], { ...clamp, easing: DESLIZE });
  const loja = deslize(f, { entra: 44, de: "esq", dist: -140 });
  const firma = 0.45 + 0.55 * vis(f, F_LOJA, 12);

  const fase = f >= 36 ? ((f - 36) % 44) / 44 : -1;
  const ida = fase < 0 ? -1 : PASSEIO(Math.min(1, fase / 0.6));
  const bate = fase < 0.6 ? 0 : Math.sin(((fase - 0.6) / 0.4) * Math.PI);
  const moeda = interpolate(f - F_PAGAR, [0, 16], [0, 1], { ...clamp, easing: DESLIZE });

  const placa2 = deslize(f, { entra: F_PAPERCLIP, de: "baixo", dist: 150 });
  const pista2 = interpolate(f, [F_ABRE, F_ABRE + 32], [0, 1], { ...clamp, easing: PASSEIO });
  const livre = vis(f, F_LIVRE, 12);
  const corrida = interpolate(f, [F_LIVRE, F_ACENDE], [0, 1], { ...clamp, easing: PASSEIO });
  const aceso = vis(f, F_ACENDE - 2, 14);
  const corPista2 = interpolateColors(livre, [0, 1], [VIDRO.tinta, VIDRO.acento]);
  const corLoja = interpolateColors(aceso, [0, 1], [VIDRO.tinta, VIDRO.acento]);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="licenca" />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round"
           style={{ position: "absolute", inset: 0 }}>
        <g opacity={apaga}>
          <path d={`M ${X0} ${yT} H ${GX - 14}`} stroke={VIDRO.tinta} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - pista1} opacity={0.9} />
          <path d={`M ${GX + 14} ${yT} H ${XR} ${curva(yT, yTF)}`} stroke={VIDRO.apagado} strokeWidth={3} strokeDasharray="4 16"
                opacity={0.7 * vis(f, 48, 16)} />
          {ida >= 0 ? <circle cx={X0 + (GX - 22 - X0) * ida} cy={yT} r={9} fill={VIDRO.tinta} opacity={(1 - bate) * (fase < 0.9 ? 1 : 0) * (1 - sobe)} /> : null}
          <g opacity={vis(f, 8, 8)}>
            <Cancela y={yT} aberta={1 - fechada} cor={interpolateColors(fechada, [0, 1], [VIDRO.tinta, VIDRO.perigo])} brilho={bate * (1 - sobe)} />
          </g>
          <g transform={`translate(${GX} ${yT - 166 - (1 - moeda) * 50 + Math.sin(f / 11) * 4 * moeda})`} opacity={Math.min(1, moeda * 3)}
             style={{ filter: `drop-shadow(0 0 ${8 + 14 * pulso * (1 - sobe)}px ${VIDRO.perigo})` }}>
            <circle r={46} fill="rgba(9,15,20,0.96)" stroke={VIDRO.perigo} strokeWidth={4} />
            <circle r={34} stroke={VIDRO.perigo} strokeWidth={2.5} opacity={0.6} />
            <text y={18} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={50} fill={VIDRO.perigo}>$</text>
          </g>
        </g>

        <g opacity={vis(f, F_ABRE - 4, 8)} style={{ filter: `drop-shadow(0 0 ${(10 + 8 * pulso) * livre}px ${VIDRO.acento})` }}>
          <path d={`M ${X0} ${Y_BAIXO} H ${XR} ${curva(Y_BAIXO, 600)}`} stroke={corPista2} strokeWidth={3 + 2 * livre} pathLength={1}
                strokeDasharray="1 1" strokeDashoffset={1 - pista2} />
          <Cancela y={Y_BAIXO} aberta={interpolate(f, [F_ABRE, F_ABRE + 14], [0.25, 1], { ...clamp, easing: DESLIZE })} cor={corPista2} />
          {livre > 0 ? [0, 1, 2, 3].map((i) => {
            const t = i === 0 && f < F_ACENDE ? corrida : (f * 0.012 + i / 4) % 1;
            if (t > corrida) return null;
            const [x, y] = ponto(t, Y_BAIXO, 600);
            return <circle key={i} cx={x} cy={y} r={11} fill={VIDRO.tinta} stroke={VIDRO.acento} strokeWidth={4}
                           opacity={Math.min(1, t * 10, (1 - t) * 10 + (f < F_ACENDE ? 1 : 0))} />;
          }) : null}
        </g>
      </svg>

      <div style={{ position: "absolute", left: PX, top: yT - (PH * K) / 2, width: PW, height: PH, transformOrigin: "0 0", transform: `${placa1.transform} scale(${K})` }}>
        <Vidro densidade={0.76} brilho={interpolate(f, [0, 26], [0.2, 1], { ...clamp, easing: DESLIZE })}
               style={{ opacity: Number(placa1.opacity) * apaga, height: PH }}>
          <Documento cor={interpolateColors(fechada, [0, 1], [VIDRO.tinta, VIDRO.perigo])} />
        </Vidro>
        <div style={{ ...nome, color: VIDRO.tinta, opacity: Number(placa1.opacity) * apaga }}>OpenBot</div>
        <div style={{ position: "absolute", left: 34, top: 178, opacity: Number(tag1.opacity) * apaga, transform: tag1.transform,
          padding: "9px 22px", borderRadius: 34, fontFamily: SANS, fontWeight: 800, fontSize: 34, whiteSpace: "nowrap",
          color: VIDRO.perigo, boxShadow: `inset 0 0 0 3px ${VIDRO.perigo}`, background: `${VIDRO.perigo}1F` }}>
          não comercial
        </div>
      </div>

      <div style={{ position: "absolute", left: PX, top: Y_BAIXO - (PH * K) / 2, width: PW, height: PH, transformOrigin: "0 0", transform: `${placa2.transform} scale(${K})` }}>
        <Vidro densidade={0.76} brilho={interpolate(f, [F_PAPERCLIP, F_PAPERCLIP + 26], [0.1, 1], { ...clamp, easing: DESLIZE })}
               style={{ opacity: Number(placa2.opacity), height: PH }}>
          <Documento cor={VIDRO.acento} />
        </Vidro>
        <div style={{ ...nome, color: VIDRO.tinta, opacity: Number(placa2.opacity) }}>Paperclip</div>
        <div style={{ position: "absolute", left: 34, top: 172, ...deslize(f, { entra: F_MIT, de: "baixo", dist: 30 }) }}>
          <Pilula corpo={40}>MIT</Pilula>
        </div>
        <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: Number(placa2.opacity),
          boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${30 + 20 * pulso}px ${VIDRO.acento}55` }} />
      </div>

      <div style={{ position: "absolute", left: NX, top: NY, width: NW, height: NH, transform: loja.transform, opacity: Number(loja.opacity) * firma }}>
        <svg viewBox="0 0 290 330" width={NW} height={NH} fill="none" strokeLinejoin="round" strokeLinecap="round"
             style={{ overflow: "visible", filter: `drop-shadow(0 0 ${(14 + 22 * pulso) * aceso}px ${VIDRO.acento})` }}>
          <path d="M 26 110 H 264 V 322 H 26 Z" fill="rgba(9,15,20,0.94)" stroke={corLoja} strokeWidth={4} />
          <path d="M 40 8 H 250 L 284 96 a 28 26 0 0 1 -56 0 a 28 26 0 0 1 -56 0 a 28 26 0 0 1 -56 0 a 28 26 0 0 1 -56 0 a 28 26 0 0 1 -54 0 Z"
                fill={VIDRO.acento} fillOpacity={0.55 * aceso} stroke={corLoja} strokeWidth={4} />
          <path d="M 58 322 V 190 a 10 10 0 0 1 10 -10 H 122 a 10 10 0 0 1 10 10 V 322" stroke={corLoja} strokeWidth={4}
                fill={VIDRO.acento} fillOpacity={0.3 * aceso * (0.6 + 0.4 * pulso)} />
          <rect x={160} y={180} width={78} height={78} rx={10} stroke={corLoja} strokeWidth={4}
                fill={VIDRO.acento} fillOpacity={0.3 * aceso * (0.6 + 0.4 * pulso)} />
          <circle cx={116} cy={256} r={5} fill={corLoja} />
        </svg>
      </div>
      <div style={{ ...rotulo, left: NX - 155, width: NW + 310, top: NY + NH + 22, color: corLoja,
        ...deslize(f, { entra: F_LOJA + 4, de: "baixo", dist: 40 }) }}>
        fins comerciais
      </div>
    </AbsoluteFill>
  );
};

export const MotionLicencaComercial: React.FC<LicencaComercialProps> = (p) => <Borrao amostras={5}><Conteudo {...p} /></Borrao>;

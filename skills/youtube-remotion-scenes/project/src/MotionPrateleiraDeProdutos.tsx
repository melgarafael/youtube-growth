import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Pilula, Rotulo, SANS, VIDRO, Vidro, comAlfa } from "./vidro";

export const prateleiraDeProdutosSchema = z.object({
  durF: z.number(),
  fEmpresa: z.number(),
  fOutros: z.number(),
  fDigital: z.number(),
  fSaas: z.number(),
  fMarket: z.number(),
  fFisicos: z.number(),
  fSegundaCaixa: z.number(),
  fLogistica: z.number(),
  fNaoDepende: z.number(),
  fAfiliado: z.number(),
  fDrop: z.number(),
  fExplorar: z.number(),
  fFormas: z.number(),
});
export type PrateleiraDeProdutosProps = z.infer<typeof prateleiraDeProdutosSchema>;

export const prateleiraDeProdutosDefaults: PrateleiraDeProdutosProps = {
  durF: 643,
  fEmpresa: 83,
  fOutros: 91,
  fDigital: 196,
  fSaas: 251,
  fMarket: 317,
  fFisicos: 346,
  fSegundaCaixa: 384,
  fLogistica: 428,
  fNaoDepende: 440,
  fAfiliado: 481,
  fDrop: 501,
  fExplorar: 557,
  fFormas: 610,
};

const FIO_Y = 540;
const P1 = 610, P2 = 1510;
const B1 = 527, B2 = 847;
const ALT = 270;
const PISTA = 1030;
const SOBE = 85;
const CLI_X = 1740;

const vis = (f: number, at: number, d = 8) => interpolate(f - at, [0, d], [0, 1], clamp);
const cor = (a: number) => interpolateColors(a, [0, 1], [VIDRO.tinta, VIDRO.acento]);

const Pulsos: React.FC<{ f: number; x1: number; x2: number; y: number; n?: number; v?: number; o?: number }> = ({
  f, x1, x2, y, n = 3, v = 0.022, o = 1,
}) => (
  <g opacity={o}>
    {Array.from({ length: n }, (_, i) => {
      const t = (f * v + i / n) % 1;
      return <circle key={i} cx={x1 + (x2 - x1) * t} cy={y} r={6} fill={VIDRO.acento} opacity={Math.sin(t * Math.PI)} />;
    })}
  </g>
);

const Produto: React.FC<{
  f: number; at: number; x: number; y: number; w: number; aceso: number; varre: number; rotulo?: string;
  children: (c: string) => React.ReactNode;
}> = ({ f, at, x, y, w, aceso, varre, rotulo, children }) => {
  const mov = deslize(f, { entra: at, dur: 16, de: "cima", dist: 80 });
  const c = cor(aceso);
  const brilho = Math.max(interpolate(f - at, [3, 26], [0, 1], { ...clamp, easing: DESLIZE }) % 1, varre % 1);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: ALT, transform: mov.transform }}>
      <Vidro raio={26} brilho={brilho} style={{ opacity: Number(mov.opacity) * (0.6 + 0.4 * aceso), height: ALT }}>
        <div style={{ height: ALT, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <svg viewBox="-110 -70 220 140" width={Math.min(w - 36, 236)} height={rotulo ? 150 : 180}
               fill="none" stroke={c} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
            {children(c)}
          </svg>
          {rotulo ? (
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, letterSpacing: -0.5, color: VIDRO.tinta,
              textShadow: `0 0 ${22 * aceso}px ${VIDRO.acento}88` }}>{rotulo}</div>
          ) : null}
        </div>
      </Vidro>
      <div style={{ position: "absolute", inset: 0, borderRadius: 26, opacity: Number(mov.opacity) * aceso,
        boxShadow: `inset 0 0 0 2px ${VIDRO.acento}, 0 0 44px ${VIDRO.acento}55` }} />
    </div>
  );
};

const Caminhao: React.FC<{ x: number; f: number; o: number }> = ({ x, f, o }) => (
  <g transform={`translate(${x} ${PISTA - 22})`} opacity={o} fill="none" stroke={VIDRO.tinta} strokeWidth={3}
     strokeLinejoin="round" strokeLinecap="round">
    <rect x={-104} y={-74} width={124} height={74} rx={8} fill={comAlfa(VIDRO.bg2, 0.7)} />
    <path d="M 20 -50 H 62 L 90 -22 V 0 H 20 Z" fill={comAlfa(VIDRO.bg2, 0.7)} />
    {[-66, 56].map((wx) => (
      <g key={wx} transform={`translate(${wx} 4) rotate(${f * 14})`}>
        <circle r={17} fill={VIDRO.bg} />
        <path d="M -17 0 H 17" />
      </g>
    ))}
    {[0, 1, 2].map((k) => (
      <path key={k} d={`M ${-134 - k * 30 - ((f * 3) % 30)} ${-56 + k * 20} h -38`} stroke={VIDRO.apagado} opacity={0.5} />
    ))}
  </g>
);

const Conteudo: React.FC<PrateleiraDeProdutosProps> = (p) => {
  const f = useCurrentFrame();
  const sobe = interpolate(f, [p.fLogistica - 16, p.fLogistica + 4], [0, -SOBE], { ...clamp, easing: PASSEIO });
  const final = vis(f, p.fFormas, 10);
  const estante = interpolate(f - p.fOutros, [0, 12], [0.4, 1], clamp);

  const aceso = (at: number, i: number) =>
    Math.min(1, Math.max(
      interpolate(f - at, [0, 10, 48, 78], [0, 1, 1, 0], clamp),
      interpolate(f - p.fExplorar - i * 7, [0, 8, 26], [0, 1, 0.2], clamp) * vis(f, p.fExplorar, 1),
      final,
    ));
  const varre = (i: number) => interpolate(f - p.fFormas - i * 3, [0, 26], [0, 1], { ...clamp, easing: DESLIZE });
  const digital = vis(f, p.fDigital, 10);
  const vendendo = vis(f, p.fSaas + 14, 12);
  const empresaAc = Math.max(interpolate(f - p.fEmpresa, [0, 10, 60, 100], [0, 1, 1, 0.25], clamp), final);

  const t1 = interpolate(f - p.fNaoDepende, [0, 64], [0, 1], { ...clamp, easing: PASSEIO });
  const t2 = interpolate(f - p.fDrop - 10, [0, 66], [0, 1], { ...clamp, easing: PASSEIO });
  const xT = (t: number, x0: number) => x0 + (CLI_X - 110 - x0) * t;
  const desce = interpolate(f - p.fLogistica, [0, 14], [0, 1], { ...clamp, easing: PASSEIO });
  const pista = vis(f, p.fLogistica - 6, 12);
  const chegou = Math.max(
    interpolate(f - p.fNaoDepende - 60, [0, 8, 34], [0, 1, 0], clamp),
    interpolate(f - p.fDrop - 72, [0, 8, 34], [0, 1, 0], clamp), final,
  );
  const cCli = cor(chegou);

  const empresa = deslize(f, { entra: -12, de: "esq", dist: 90 });
  const cliente = deslize(f, { entra: -8, de: "dir", dist: 90 });
  const vagas: [number, number, number, number][] = [
    [630, 245, 420, p.fSaas], [1070, 245, 420, p.fAfiliado], [630, 565, 190, p.fMarket], [840, 565, 330, p.fFisicos], [1190, 565, 300, p.fDrop],
  ];

  return (
    <AbsoluteFill>
      <Fundo frame={f} />
      <AbsoluteFill style={{ transform: `translateY(${sobe + Math.sin(f / 46) * 3}px)` }}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}
             fill="none" strokeLinecap="round">
          <path d={`M 400 ${FIO_Y} H ${P1}`} stroke={cor(digital)} strokeWidth={3} opacity={0.75} />
          <Pulsos f={f} x1={400} x2={P1} y={FIO_Y} />
          <path d={`M ${P2} ${FIO_Y} H 1620`} stroke={VIDRO.apagado} strokeWidth={3} strokeDasharray="10 12" opacity={0.7} />
          <Pulsos f={f} x1={1620} x2={P2} y={FIO_Y} n={2} v={0.03} o={vendendo} />
          <g opacity={estante} stroke={VIDRO.apagado} strokeWidth={3}>
            <path d={`M ${P1} 215 V 865 M ${P2} 215 V 865`} />
            <path d={`M ${P1} ${B1} H ${P2} M ${P1} ${B2} H ${P2}`} stroke={VIDRO.tinta} />
          </g>
          {vagas.map(([x, y, w, at], i) => (
            <rect key={i} x={x + 6} y={y + 6} width={w - 12} height={ALT - 12} rx={22} stroke={VIDRO.apagado} strokeWidth={2.5}
                  strokeDasharray="9 11" opacity={(1 - vis(f, at, 5)) * estante * (0.4 + 0.18 * Math.sin(f / 9 + i))} />
          ))}
          <g opacity={pista}>
            <path d={`M 650 ${PISTA} H ${CLI_X} V 706`} stroke={VIDRO.apagado} strokeWidth={3} strokeDasharray="22 16"
                  strokeDashoffset={-f * 2} strokeLinejoin="round" />
          </g>
        </svg>

        <div style={{ position: "absolute", left: 60, top: 335, width: 340, transform: empresa.transform }}>
          <Vidro brilho={interpolate(f - p.fEmpresa, [0, 28], [0, 1], { ...clamp, easing: DESLIZE })}
                 style={{ opacity: Number(empresa.opacity) * (0.72 + 0.28 * empresaAc), height: 410 }}>
            <div style={{ height: 410, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26 }}>
              <svg viewBox="-120 -110 240 220" width={250} height={230} fill="none" stroke={VIDRO.tinta} strokeWidth={3} strokeLinecap="round">
                <path d="M 0 -52 V -8 M -82 -8 H 82 M -82 -8 V 26 M 0 -8 V 26 M 82 -8 V 26" stroke={VIDRO.apagado} />
                <rect x={-30} y={-104} width={60} height={52} rx={14} stroke={cor(empresaAc)} />
                {[-82, 0, 82].map((ax, i) => {
                  const a = 0.5 + 0.5 * Math.sin(f / 9 + i * 2.1);
                  return <rect key={ax} x={ax - 27} y={26} width={54} height={48} rx={13} stroke={VIDRO.acento}
                               fill={VIDRO.acento} fillOpacity={0.1 + 0.25 * a} opacity={0.55 + 0.45 * a} />;
                })}
              </svg>
              <Rotulo corpo={30}>empresa</Rotulo>
            </div>
          </Vidro>
          <div style={{ position: "absolute", inset: 0, borderRadius: 30, opacity: empresaAc * vis(f, p.fEmpresa, 4),
            boxShadow: `inset 0 0 0 2px ${VIDRO.acento}, 0 0 50px ${VIDRO.acento}55` }} />
        </div>

        <div style={{ position: "absolute", left: 400, width: P1 - 400, top: FIO_Y - 62, display: "flex", justifyContent: "center",
          ...deslize(f, { entra: p.fDigital, dur: 16, de: "baixo", dist: 24 }) }}>
          <Rotulo corpo={30}>digital</Rotulo>
        </div>

        <Produto f={f} at={p.fSaas} x={630} y={245} w={420} aceso={aceso(p.fSaas, 0)} varre={varre(0)} rotulo="SaaS">
          {(c) => (
            <>
              <rect x={-96} y={-62} width={192} height={124} rx={12} />
              <path d="M -96 -32 H 96" />
              {[-76, -58, -40].map((dx) => <circle key={dx} cx={dx} cy={-47} r={5} fill={c} stroke="none" />)}
              {[0, 1, 2].map((k) => (
                <rect key={k} x={-76} y={-16 + k * 24} height={11} rx={5} fill={c} stroke="none" opacity={0.8}
                      width={60 + 80 * Math.abs(Math.sin(f / 14 + k * 1.3))} />
              ))}
            </>
          )}
        </Produto>
        <Produto f={f} at={p.fMarket} x={630} y={565} w={190} aceso={aceso(p.fMarket, 1)} varre={varre(1)}>
          {(c) => (
            <>
              <path d="M -78 -44 H -52 L -30 22 H 50 L 68 -20 H -44" />
              <circle cx={-18} cy={46} r={8} fill={c} stroke="none" /><circle cx={40} cy={46} r={8} fill={c} stroke="none" />
            </>
          )}
        </Produto>
        <Produto f={f} at={p.fFisicos} x={840} y={565} w={330} aceso={aceso(p.fFisicos, 2)} varre={varre(2)} rotulo="produtos físicos">
          {() => (
            <>
              {[-52, 52].map((bx) => (
                <g key={bx} transform={`translate(${bx} 14)`}>
                  <rect x={-44} y={-38} width={88} height={78} rx={8} />
                  <path d="M -44 -12 H 44 M -9 -38 V -12 M 9 -38 V -12" />
                </g>
              ))}
            </>
          )}
        </Produto>
        <Produto f={f} at={p.fAfiliado} x={1070} y={245} w={420} aceso={aceso(p.fAfiliado, 3)} varre={varre(3)} rotulo="afiliado">
          {() => (
            <>
              <path d="M -96 0 L -54 -50 H 78 a 12 12 0 0 1 12 12 V 38 a 12 12 0 0 1 -12 12 H -54 Z" />
              <circle cx={-56} cy={0} r={9} />
              <g transform="rotate(-30 22 0)" strokeWidth={5}>
                <rect x={-14} y={-12} width={42} height={24} rx={12} />
                <rect x={18} y={-12} width={42} height={24} rx={12} />
              </g>
            </>
          )}
        </Produto>
        <Produto f={f} at={p.fDrop} x={1190} y={565} w={300} aceso={aceso(p.fDrop, 4)} varre={varre(4)} rotulo="dropshipping">
          {() => (
            <>
              <path d="M -92 50 V -2 L -68 -20 V -2 L -44 -20 V 50 Z" />
              <circle cx={72} cy={-4} r={14} />
              <path d="M 48 50 a 24 28 0 0 1 48 0" />
              <path d="M -54 -36 Q 10 -92 60 -38" stroke={VIDRO.acento} strokeDasharray="9 9" strokeDashoffset={-f * 1.2} />
              <path d="M 44 -54 L 62 -36 L 40 -30" stroke={VIDRO.acento} />
            </>
          )}
        </Produto>

        <div style={{ position: "absolute", left: 1620, top: 390, width: 240, transform: cliente.transform }}>
          <Vidro style={{ opacity: cliente.opacity, height: 300 }}>
            <div style={{ height: 300, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg viewBox="-90 -90 180 190" width={180} height={190} fill="none" stroke={cCli} strokeWidth={3.5} strokeLinecap="round">
                <circle cx={0} cy={-36} r={36} />
                <path d="M -72 92 a 72 80 0 0 1 144 0" />
              </svg>
            </div>
          </Vidro>
          <div style={{ position: "absolute", inset: 0, borderRadius: 30, opacity: chegou,
            boxShadow: `inset 0 0 0 2px ${VIDRO.acento}, 0 0 50px ${VIDRO.acento}55` }} />
        </div>

        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }} fill="none">
          <Caminhao x={xT(t1, 1005)} f={f} o={pista * (1 - vis(f, p.fNaoDepende + 62, 8))} />
          <Caminhao x={xT(t2, 1340)} f={f} o={vis(f, p.fDrop + 4, 10) * (1 - vis(f, p.fDrop + 74, 8))} />
          <g opacity={vis(f, p.fSegundaCaixa, 6) * (1 - vis(f, p.fNaoDepende + 62, 8))}
             transform={`translate(${f < p.fNaoDepende ? 1005 : xT(t1, 1005)} ${
               585 - (1 - interpolate(f - p.fSegundaCaixa, [0, 14], [0, 1], { ...clamp, easing: DESLIZE })) * 60 + desce * (PISTA - 59 - 585)
             }) translate(${-42 * desce} 0)`}>
            <rect x={-30} y={-26} width={60} height={52} rx={7} fill={comAlfa(VIDRO.bg2, 0.85)} stroke={VIDRO.acento} strokeWidth={3.5} />
            <path d="M -30 -8 H 30" stroke={VIDRO.acento} strokeWidth={3} />
          </g>
          <g opacity={vis(f, p.fDrop + 4, 10) * (1 - vis(f, p.fDrop + 74, 8))} transform={`translate(${xT(t2, 1340) - 42} ${PISTA - 59})`}>
            <rect x={-30} y={-26} width={60} height={52} rx={7} fill={comAlfa(VIDRO.bg2, 0.85)} stroke={VIDRO.acento} strokeWidth={3.5} />
            <path d="M -30 -8 H 30" stroke={VIDRO.acento} strokeWidth={3} />
          </g>
        </svg>
        <div style={{ position: "absolute", left: 650, top: PISTA - 78, ...deslize(f, { entra: p.fLogistica, dur: 16, de: "esq", dist: 40 }) }}>
          <Rotulo corpo={30}>logística</Rotulo>
        </div>
      </AbsoluteFill>

      <div style={{ position: "absolute", left: 0, right: 0, top: 58, display: "flex", justifyContent: "center",
        ...deslize(f, { entra: p.fFormas - 4, dur: 16, de: "cima", dist: 40 }) }}>
        <Pilula corpo={42}>diversas formas</Pilula>
      </div>
    </AbsoluteFill>
  );
};

export const MotionPrateleiraDeProdutos: React.FC<PrateleiraDeProdutosProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

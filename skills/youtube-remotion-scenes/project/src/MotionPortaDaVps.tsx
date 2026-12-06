import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Glifo } from "./glifosV2";
import { Celulas, Laje, LajeDefs, MORTO, lajeGeo } from "./lajeVps";
import { Feixe, Porta, Telinha, fendaXY, portaNaLaje } from "./portaDaVps";

export const portaDaVpsSchema = z.object({
  estado: z.enum(["humano", "atalho", "credenciais"]),
  durF: z.number(),
  impactFrame: z.number(),
  transparent: z.boolean(),

  fSai: z.number(),
  zonaX: z.number(), zonaY: z.number(), zonaW: z.number(), zonaH: z.number(),
  scrimOp: z.number(), fadeL: z.number(), fadeR: z.number(), fadeT: z.number(), fadeB: z.number(),

  portaX: z.number(), portaY: z.number(), portaW: z.number(), portaH: z.number(),
  shake: z.number(),

  lajeCx: z.number(), lajeY: z.number(), lajeW: z.number(), lajeH: z.number(),
  telinhaX: z.number(), telinhaY: z.number(), telinhaW: z.number(), telinhaH: z.number(),
  placaX: z.number(), placaY: z.number(), placaW: z.number(), placaH: z.number(), nCelulas: z.number(),
  avatarX0: z.number(), avatarX1: z.number(), avatarY: z.number(), avatarTam: z.number(),
  pinoX: z.number(), pinoY: z.number(), pinoTam: z.number(),
  fPorta: z.number(), fPisca: z.number(), fConta: z.number(), fContaFim: z.number(),
  fRoot: z.number(), fDesliza: z.number(), fArroba: z.number(), fIp: z.number(),
  fVps: z.number(), fEnter: z.number(), fPede: z.number(),

  laptopX: z.number(), laptopY: z.number(), laptopTam: z.number(),
  nucleoX: z.number(), nucleoY: z.number(), nucleoTam: z.number(),
  perimetroTam: z.number(),
  fCelula: z.number(), fAbreAtalho: z.number(), fPerimetro: z.number(),
  fVolta: z.number(), fMaquina: z.number(), fPulso2: z.number(), fRisco: z.number(),

  silhuetaX: z.number(), silhuetaY: z.number(), silhuetaTam: z.number(),
  fichaTam: z.number(),
  fFicha1: z.number(), fFicha2: z.number(), fFicha3: z.number(),
  fAneis: z.number(), fTrava: z.number(), fPontos: z.number(), fAbre: z.number(),

  pontosBase: z.number(), pontosFim: z.number(),

  piscaSexto: z.number(),

  ricoSpread: z.number(),

  corOuro: z.string(), corCiano: z.string(), corVerde: z.string(), corMorto: z.string(),
});
type Props = z.infer<typeof portaDaVpsSchema>;

const ip = (f: number, a: number, b: number, x: number, y: number, e?: (t: number) => number) =>
  interpolate(f, [a, b], [x, y], e ? { ...clamp, easing: e } : clamp);

const Clarao: React.FC<{ x: number; y: number; r: number; cor: string; op: number; id: string }> =
  ({ x, y, r, cor, op, id }) =>
    op <= 0.004 ? null : (
      <g style={{ mixBlendMode: "screen" }} opacity={op}>
        <defs>
          <radialGradient id={id}>
            <stop offset="0%" stopColor={cor} stopOpacity={0.95} />
            <stop offset="45%" stopColor={cor} stopOpacity={0.28} />
            <stop offset="100%" stopColor={cor} stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
      </g>
    );

export const MotionPortaDaVps: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, p.impactFrame, { shake: p.shake, pulse: 0.16, flashDur: 9 });
  const fade = ip(frame, 0, 5, 0, 1) * (1 - ip(frame, p.fSai, p.durF - 1, 0, 1));
  const pisca = (hz: number) => (Math.sin((frame / 30) * hz * Math.PI * 2) > 0 ? 1 : 0);
  const respira = 0.72 + 0.28 * Math.sin((frame / 30) * 0.9 * Math.PI * 2);

  const g = lajeGeo(p.lajeCx, p.lajeY, p.lajeW, { h: p.lajeH });
  const pNasce = ip(frame, 0, 9, 0, 1, OUT);
  const pulsoPorta = 1 + 0.06 * ip(frame, p.fPorta, p.fPorta + 9, 1, 0, SNAP);
  const pPlaca = ip(frame, p.fPorta, p.fPorta + 9, 0, 1, OUT);
  const piscaPlaca = ip(frame, p.fPisca, p.fPisca + 4, 0, 1) * (1 - ip(frame, p.fPisca + 4, p.fPisca + 12, 0, 1));
  const acesas = ip(frame, p.fConta, p.fContaFim, 0, p.nCelulas, SUCK);
  const pAvatar = ip(frame, p.fRoot, p.fRoot + 8, 0, 1, SNAP);
  const avX = ip(frame, p.fDesliza, p.fDesliza + 12, p.avatarX0, p.avatarX1, SUCK);
  const pMeio = ip(frame, p.fArroba, p.fArroba + 10, 0, 1, OUT);
  const quedaPino = ip(frame, p.fIp, p.fIp + 9, -60, 0, SNAP);
  const opPino = ip(frame, p.fIp, p.fIp + 5, 0, 1);
  const costuraVps = frame >= p.fVps ? respira : 0.25;
  const pDispara = ip(frame, p.fEnter, p.fEnter + 6, 0, 1, SUCK);
  const pedindo = frame >= p.fPede ? 1 : 0;

  const celT =
    frame < p.fCelula ? 0
      : frame <= p.fAbreAtalho ? ip(frame, p.fCelula, p.fAbreAtalho, 0, 1, SUCK)
      : frame < p.fVolta ? 1
      : ip(frame, p.fVolta, p.fVolta + 12, 1, 0, SUCK);

  const celX = p.laptopX + 95 + celT * (p.portaX - p.portaW * 0.7 - p.laptopX - 95);
  const celY = p.laptopY - 90 + celT * (p.portaY - p.portaH * 0.5 - (p.laptopY - 90));

  const opCel = ip(frame, p.fCelula, p.fCelula + 4, 0, 1);
  const abreAtalho = ip(frame, p.fAbreAtalho, p.fAbreAtalho + 9, 0, 1, SNAP);
  const pPerim = ip(frame, p.fPerimetro, p.fPerimetro + 10, 0, 1, OUT);
  const pulsoPerim = 1 + 0.07 * ip(frame, p.fMaquina, p.fMaquina + 10, 1, 0, SNAP);
  const risco = ip(frame, p.fRisco, p.fRisco + 5, 0, 1, OUT);

  const pulsoIA = (f0: number) => {
    const t = ip(frame, f0, f0 + 14, 0, 1, SUCK);
    return { t, op: t > 0 && t < 1 ? 1 : 0 };
  };
  const pa = pulsoIA(p.fAbreAtalho + 2);
  const pb = pulsoIA(p.fPulso2);

  const fichas: { f: number; glifo: string }[] = [
    { f: p.fFicha1, glifo: "pinolocal" },
    { f: p.fFicha2, glifo: "portao" },
    { f: p.fFicha3, glifo: "chave" },
  ];
  const pontosCred = ip(frame, p.fPontos, p.fPontos + 6, p.pontosBase, p.pontosFim);
  const abreCred = ip(frame, p.fAbre, p.fAbre + 9, 0, 1, SNAP);
  const entraNucleo = ip(frame, p.fAbre, p.fAbre + 6, 0, 1, SUCK);
  const aneis = ip(frame, p.fAneis, p.fTrava, 0, 1, OUT);
  const giroAneis = frame < p.fTrava ? (frame - p.fAneis) * 5 : (p.fTrava - p.fAneis) * 5;
  const brilhoNuc = 1 + 0.08 * fichas.reduce((a, f) => a + ip(frame, f.f + 8, f.f + 16, 1, 0, SNAP), 0);

  const fenda = fendaXY({ x: p.portaX, y: p.portaY, h: p.portaH });
  const clipId = `pv-clip-${p.estado}`;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={p.zonaX} y={p.zonaY} w={p.zonaW} h={p.zonaH}
        fadeL={p.fadeL} fadeR={p.fadeR} fadeT={p.fadeT} fadeB={p.fadeB}
        op={p.scrimOp * fade}
      />
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <LajeDefs id="pv" />
          <clipPath id={clipId}>
            <rect x={p.zonaX} y={p.zonaY} width={p.zonaW} height={p.zonaH} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`} opacity={fade}>
          <g transform={`translate(${imp.shakeX} ${imp.shakeY})`}>

            {p.estado === "humano" && (
              <>
                <Telinha x={p.telinhaX} y={p.telinhaY} w={p.telinhaW} h={p.telinhaH}
                         cursor={pisca(1.2)} p={pNasce} />
                <Feixe x1={p.telinhaX + p.telinhaW / 2} y1={p.telinhaY}
                       x2={p.portaX - p.portaW} y2={p.portaY - p.portaH * 0.2}
                       p={pNasce} dash cor={p.corCiano} op={0.55} />
                <Feixe x1={p.telinhaX + p.telinhaW / 2} y1={p.telinhaY}
                       x2={p.telinhaX + p.telinhaW / 2 + (p.portaX - p.portaW - p.telinhaX - p.telinhaW / 2) * 0.55}
                       y2={p.telinhaY + (p.portaY - p.portaH * 0.2 - p.telinhaY) * 0.55}
                       p={pMeio} cor={p.corCiano} />
                <Laje g={g} p={pNasce} costura={costuraVps} grade={0.5} />
                <Porta x={p.portaX} y={p.portaY} w={p.portaW} h={p.portaH}
                       p={pNasce} pulso={pulsoPorta}
                       pontosPiscando={pedindo * (0.5 + 0.5 * pisca(2.2))}
                       cor={p.corOuro} glow="url(#pv-glow)" />
                {pPlaca > 0.01 && (
                  <g opacity={pPlaca}>
                    <rect x={p.placaX - p.placaW / 2} y={p.placaY - p.placaH / 2}
                          width={p.placaW} height={p.placaH} rx={4}
                          fill={KIN.bg} fillOpacity={0.85}
                          stroke={p.corOuro} strokeWidth={2.2} opacity={0.55 + 0.45 * piscaPlaca} />
                    <Celulas x={p.placaX} y={p.placaY} n={p.nCelulas} acesas={acesas}
                             cor={p.corOuro} />
                  </g>
                )}
                {pAvatar > 0.01 && (
                  <Glifo nome="avatar" cor={p.corOuro} tam={p.avatarTam * (0.6 + 0.4 * pAvatar)}
                         x={avX} y={p.avatarY} peso={1.9} opacidade={pAvatar} filtro="url(#pv-glow)" />
                )}
                {opPino > 0.01 && (
                  <Glifo nome="pinolocal" cor={p.corCiano} tam={p.pinoTam}
                         x={p.pinoX} y={p.pinoY + quedaPino} peso={1.9}
                         opacidade={opPino} filtro="url(#pv-glow)" />
                )}
                {pDispara > 0.01 && (
                  <Feixe x1={avX + p.avatarTam * 0.4} y1={p.avatarY} x2={p.pinoX} y2={p.pinoY}
                         p={pDispara} rastro={0.8} cor={p.corCiano} />
                )}
                <Clarao id="pv-cl-h" x={p.placaX} y={p.placaY} r={140} cor={p.corOuro}
                        op={imp.flash * 0.8} />
              </>
            )}

            {p.estado === "atalho" && (
              <>
                <Glifo nome="laptop" cor={p.corOuro} tam={p.laptopTam}
                       x={p.laptopX} y={p.laptopY} peso={1.9} opacidade={pNasce} filtro="url(#pv-glow)" />
                <Glifo nome="nucleo" cor={p.corCiano} tam={p.nucleoTam}
                       x={p.nucleoX} y={p.nucleoY} peso={2} opacidade={pNasce} filtro="url(#pv-glow)" />
                {pPerim > 0.01 && (
                  <g transform={`translate(${p.laptopX} ${p.laptopY}) scale(${pulsoPerim}) translate(${-p.laptopX} ${-p.laptopY})`}>
                    <Glifo nome="perimetro" cor={p.corCiano} tam={p.perimetroTam}
                           x={p.laptopX} y={p.laptopY} peso={1.6} opacidade={pPerim * 0.85} />
                  </g>
                )}
                <Porta x={p.portaX} y={p.portaY} w={p.portaW} h={p.portaH}
                       p={pNasce} abertura={abreAtalho} pontosAcesos={0} risco={risco}
                       cor={p.corOuro} glow="url(#pv-glow)" />
                {opCel > 0.01 && (
                  <Celulas x={celX} y={celY} n={1} acesas={1} w={30} h={22}
                           cor={p.corOuro} op={opCel} />
                )}
                {[pa, pb].map((q, i) =>
                  q.op > 0 ? (
                    <circle key={i}
                            cx={p.nucleoX + q.t * (p.portaX + p.portaW * 0.5 - p.nucleoX)}
                            cy={p.nucleoY + q.t * (p.portaY - p.portaH * 0.5 - p.nucleoY)}
                            r={7 + 3 * Math.sin(frame * 0.4)} fill={p.corCiano}
                            opacity={0.9 * (1 - Math.abs(q.t - 0.5) * 0.6)} filter="url(#pv-glow)" />
                  ) : null,
                )}
                <Clarao id="pv-cl-a" x={p.portaX} y={p.portaY - p.portaH / 2} r={120}
                        cor={p.corOuro} op={imp.flash * 0.75} />
              </>
            )}

            {p.estado === "credenciais" && (
              <>
                <Glifo nome="silhueta" cor={p.corOuro} tam={p.silhuetaTam}
                       x={p.silhuetaX} y={p.silhuetaY} peso={1.9} opacidade={pNasce} />
                {fichas.map((fi, i) => {
                  const t = ip(frame, fi.f, fi.f + 12, 0, 1, SUCK);
                  const op = ip(frame, fi.f, fi.f + 3, 0, 1) * (1 - ip(frame, fi.f + 10, fi.f + 14, 0, 1));
                  if (op <= 0.01) return null;

                  const borrao = Math.min(4.5, Math.abs(ip(frame + 1, fi.f, fi.f + 12, 0, 1, SUCK) - t) * 32);
                  const x = p.silhuetaX + 30 + t * (p.nucleoX - p.silhuetaX - 30);
                  const y = p.silhuetaY - 30 + t * (p.nucleoY - p.silhuetaY + 30);
                  const esc = 1 - 0.45 * t;
                  return (
                    <g key={i} opacity={op} style={borrao > 0.05 ? { filter: `blur(${borrao}px)` } : undefined}>
                      <rect x={x - (p.fichaTam * esc) / 2} y={y - (p.fichaTam * esc) / 2}
                            width={p.fichaTam * esc} height={p.fichaTam * esc} rx={8}
                            fill="none" stroke={p.corOuro} strokeWidth={2.6} />
                      <Glifo nome={fi.glifo} cor={p.corOuro} tam={p.fichaTam * esc * 0.52}
                             x={x} y={y} peso={1.9} />
                    </g>
                  );
                })}
                <g transform={`translate(${p.nucleoX} ${p.nucleoY}) rotate(${giroAneis}) scale(${1 + imp.pulse})`} opacity={aneis * 0.9}>
                  {[0, 1, 2].map((i) => (
                    <ellipse key={i} rx={p.nucleoTam * 0.85} ry={p.nucleoTam * (0.3 + i * 0.14)}
                             transform={`rotate(${i * 60})`}
                             fill="none" stroke={p.corCiano} strokeWidth={1.8} />
                  ))}
                </g>
                <g transform={`translate(${p.nucleoX} ${p.nucleoY}) scale(${brilhoNuc * (1 + imp.pulse)}) translate(${-p.nucleoX} ${-p.nucleoY})`}>
                  <Glifo nome="nucleo" cor={p.corCiano} tam={p.nucleoTam}
                         x={p.nucleoX + entraNucleo * (p.portaX - p.nucleoX)}
                         y={p.nucleoY + entraNucleo * (p.portaY - p.portaH * 0.5 - p.nucleoY)}
                         peso={2} opacidade={pNasce * (1 - 0.85 * entraNucleo)} filtro="url(#pv-glow)" />
                </g>
                <Porta x={p.portaX} y={p.portaY} w={p.portaW} h={p.portaH}
                       p={pNasce} abertura={abreCred} pontosAcesos={pontosCred}
                       pontosPiscando={frame >= p.impactFrame ? p.piscaSexto * (0.5 + 0.5 * pisca(2.2)) : 0}
                       cor={p.corOuro} glow="url(#pv-glow)" />
                <Clarao id="pv-cl-c" x={p.portaX} y={p.portaY - p.portaH / 2} r={130}
                        cor={p.corOuro} op={imp.flash * 0.75} />
              </>
            )}
          </g>
        </g>
      </svg>
      {p.ricoSpread > 0 && fade > 0.01 && (
        <div style={{ position: "absolute", left: p.zonaX, top: p.zonaY, width: p.zonaW, height: p.zonaH,
                      overflow: "hidden", opacity: fade, pointerEvents: "none" }}>
          <div style={{ position: "absolute", left: p.nucleoX - p.zonaX, top: p.nucleoY - p.zonaY, width: 0, height: 0 }}>
            <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                      colors={[p.corOuro, p.corCiano]} count={10} spread={p.ricoSpread} />
          </div>
        </div>
      )}
      <div style={{ display: "none" }}>{`${MORTO}${p.corMorto}${p.corVerde}`}</div>
    </AbsoluteFill>
  );
};

export const portaDaVpsDefaults: Props = {
  estado: "atalho",
  durF: 150,
  impactFrame: 12,
  transparent: true,
  fSai: 145,
  zonaX: 300, zonaY: 480, zonaW: 470, zonaH: 480,
  scrimOp: 0.8, fadeL: 40, fadeR: 40, fadeT: 40, fadeB: 40,
  portaX: 660, portaY: 790, portaW: 64, portaH: 104,
  shake: 3,
  lajeCx: 835, lajeY: 560, lajeW: 420, lajeH: 40,
  telinhaX: 345, telinhaY: 665, telinhaW: 160, telinhaH: 90,
  placaX: 760, placaY: 520, placaW: 116, placaH: 34, nCelulas: 5,
  avatarX0: 500, avatarX1: 700, avatarY: 660, avatarTam: 48,
  pinoX: 900, pinoY: 540, pinoTam: 40,
  fPorta: 12, fPisca: 69, fConta: 107, fContaFim: 148,
  fRoot: 209, fDesliza: 236, fArroba: 251, fIp: 306,
  fVps: 329, fEnter: 363, fPede: 383,
  laptopX: 400, laptopY: 720, laptopTam: 140,
  nucleoX: 400, nucleoY: 640, nucleoTam: 40,
  perimetroTam: 230,
  fCelula: 12, fAbreAtalho: 26, fPerimetro: 52,
  fVolta: 56, fMaquina: 77, fPulso2: 111, fRisco: 143,
  silhuetaX: 375, silhuetaY: 700, silhuetaTam: 120,
  fichaTam: 64,
  fFicha1: 12, fFicha2: 40, fFicha3: 61,
  fAneis: 91, fTrava: 105, fPontos: 133, fAbre: 146,
  pontosBase: 0, pontosFim: 6, piscaSexto: 0, ricoSpread: 0,
  corOuro: KIN.gold, corCiano: KIN.cyan, corVerde: KIN.green, corMorto: MORTO,
};

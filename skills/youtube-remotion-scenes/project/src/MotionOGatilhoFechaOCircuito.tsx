import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { BolhaMsg, KitDefs, Pulso, respiro, Tr } from "./kitEnxameLoja";

export const oGatilhoFechaOCircuitoSchema = z.object({
  durF: z.number().default(141),
  transparent: z.boolean().default(true),

  anchor: z.string().default("420,580,1470,1005"),

  poseX: z.number().default(0),
  poseY: z.number().default(0),
  fadeInF: z.number().default(5),

  entradaCheiaF: z.number().default(26),
  entradaGhost: z.number().default(0.42),
  fadeOutIniF: z.number().default(132),
  fadeOutF: z.number().default(8),

  impactFrame: z.number().default(113),

  fGatilho: z.number().default(12),

  fDado: z.number().default(25),

  fFecha: z.number().default(35),

  fPulso: z.number().default(83),

  fEntao: z.number().default(103),

  pulsoDurF: z.number().default(8),

  engAcelF: z.number().default(10),

  engGiro: z.number().default(1.6),

  saiPx: z.number().default(40),

  ricoPx: z.number().default(4),
  bolhaW: z.number().default(180),
  bolhaH: z.number().default(116),

  haloStd: z.number().default(6),
  haloGanho: z.number().default(3.6),
  haloOp: z.number().default(0.82),
  corSistema: z.string().default(KIN.gold),
  corIa: z.string().default(KIN.cyan),
  corOk: z.string().default(KIN.green),
  corEstalo: z.string().default(KIN.paper),
});
type Props = z.infer<typeof oGatilhoFechaOCircuitoSchema>;

const W = {

  parede: { x0: 560, y0: 700, x1: 836, y1: 884, r: 16 },
  eixoY: 792,
  olhal: { x: 560, y: 792, r: 14 },
  pacote: { x: 560, y: 792, w: 76, h: 52 },
  eng: { x: 652, y: 792, tam: 58 },
  no: { x: 753, y: 792, tam: 50 },

  riserX: 476,
  barY: 650,
  cL: 640,
  cR: 664,
  contatoH: 30,
  entraX: 762,

  saida: { x: 836, y: 792 },
  bolhaCx: 960,
};

const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M ${x + r} ${y} L ${x + w - r} ${y} A ${r} ${r} 0 0 1 ${x + w} ${y + r} ` +
  `L ${x + w} ${y + h - r} A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} ` +
  `L ${x + r} ${y + h} A ${r} ${r} 0 0 1 ${x} ${y + h - r} ` +
  `L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`;

const dEngrenagem = (r: number, dentes = 9) => {
  let d = "";
  for (let i = 0; i < dentes; i++) {
    const a = (i / dentes) * Math.PI * 2;
    const b = a + Math.PI / dentes / 1.6;
    d += `M ${Math.cos(a) * r * 0.78} ${Math.sin(a) * r * 0.78} L ${Math.cos(a) * r} ${Math.sin(a) * r} `;
    d += `M ${Math.cos(b) * r * 0.78} ${Math.sin(b) * r * 0.78} L ${Math.cos(b) * r} ${Math.sin(b) * r} `;
  }
  return d;
};

export const MotionOGatilhoFechaOCircuito: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame;

  const [zx, zy, zx1, zy1] = (p.anchor.split(",").map(Number).length === 4
    ? p.anchor.split(",").map(Number)
    : [420, 580, 1470, 1005]) as [number, number, number, number];

  const g = Math.max(0, Math.min(1, p.entradaGhost));
  const cheiaF = Math.max(p.entradaCheiaF, p.fadeInF);
  const entrada =
    p.fadeInF <= 0
      ? (cheiaF <= 0 ? 1 : interpolate(f, [0, cheiaF], [g, 1], { ...clamp, easing: OUT }))
      : f <= p.fadeInF
        ? interpolate(f, [0, p.fadeInF], [0.12, g], { ...clamp, easing: OUT })
        : cheiaF <= p.fadeInF
          ? 1
          : interpolate(f, [p.fadeInF, cheiaF], [g, 1], { ...clamp, easing: OUT });

  const saidaF = interpolate(f, [p.fadeOutIniF, p.fadeOutIniF + p.fadeOutF], [1, 0], clamp);
  const fade = entrada * saidaF;

  const pFio = f < p.fGatilho ? 0 : interpolate(f, [p.fGatilho, p.fGatilho + 9], [0.09, 1], { ...clamp, easing: OUT });
  const pContato = f < p.fGatilho ? 0 : interpolate(f, [p.fGatilho, p.fGatilho + 5], [0.45, 1], { ...clamp, easing: SNAP });

  const abertaAte = interpolate(f, [p.fFecha, p.fFecha + 3], [1, 0], clamp);
  const pisca = 0.55 + 0.45 * Math.abs(Math.sin(f * 0.36)) * abertaAte + (1 - abertaAte) * 0.45;

  const tDado = interpolate(f, [p.fDado, p.fFecha], [0, 1], { ...clamp, easing: SUCK });
  const rota: [number, number][] = [
    [W.olhal.x, W.eixoY],
    [W.riserX, W.eixoY],
    [W.riserX, W.barY],
    [W.cL, W.barY],
  ];
  const dadoVivo = f >= p.fDado && f <= p.fFecha + 2;
  const pontoNa = (t: number) => {
    const segs = rota.slice(1).map((b, i) => {
      const a = rota[i] as [number, number];
      return { a, b, l: Math.hypot(b[0] - a[0], b[1] - a[1]) };
    });
    const total = segs.reduce((s, x) => s + x.l, 0);
    let d = Math.max(0, Math.min(1, t)) * total;
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i]!;
      if (d > s.l && i < segs.length - 1) {
        d -= s.l;
        continue;
      }
      const u = s.l === 0 ? 0 : Math.min(1, d / s.l);
      return { x: s.a[0] + (s.b[0] - s.a[0]) * u, y: s.a[1] + (s.b[1] - s.a[1]) * u };
    }
    return { x: W.cL, y: W.barY };
  };
  const dado = pontoNa(tDado);
  const dadoDe = pontoNa(tDado - 0.07);

  const fecha = interpolate(f, [p.fFecha - 4, p.fFecha], [0, 1], { ...clamp, easing: SNAP });
  const estalo = f >= p.fFecha && f < p.fFecha + 2 ? 1 : 0;
  const cLx = W.cL + 12 * Math.min(1, fecha);
  const cRx = W.cR - 12 * Math.min(1, fecha);

  const tPulso1 = interpolate(f, [p.fPulso, p.fPulso + p.pulsoDurF], [0, 1], { ...clamp, easing: OUT });
  const tPulso2 = interpolate(f, [p.fEntao, p.impactFrame], [0, 1], { ...clamp, easing: SUCK });
  const carrega = f > p.fPulso + p.pulsoDurF && f < p.fEntao;
  const pulsoAtivo = f >= p.fPulso && f <= p.impactFrame;
  const pxPulso =
    f < p.fEntao
      ? W.parede.x0 + (W.saida.x - W.parede.x0) * tPulso1
      : W.saida.x + (W.bolhaCx - p.bolhaW / 2 + 10 - W.saida.x) * tPulso2;
  const pxPulsoDe =
    f < p.fEntao
      ? W.parede.x0 + (W.saida.x - W.parede.x0) * Math.max(0, tPulso1 - 0.12)
      : W.saida.x + (W.bolhaCx - p.bolhaW / 2 + 10 - W.saida.x) * Math.max(0, tPulso2 - 0.12);

  const giro =
    f * p.engGiro +
    interpolate(f, [p.fPulso, p.fPulso + p.engAcelF], [0, p.engGiro * p.engAcelF * 2], clamp);

  const nasceBolha = f < p.impactFrame ? 0 : interpolate(f, [p.impactFrame, p.impactFrame + 4], [0.58, 1], { ...clamp, easing: SNAP });
  const opBolha = f < p.impactFrame ? 0 : interpolate(f, [p.impactFrame, p.impactFrame + 2], [0.55, 1], clamp);
  const tSai = interpolate(f, [p.impactFrame, p.impactFrame + 8], [0, 1], { ...clamp, easing: OUT });
  const rico =
    f > p.impactFrame + 8
      ? Math.sin((f - p.impactFrame - 8) * 0.9) * p.ricoPx * interpolate(f, [p.impactFrame + 8, p.impactFrame + 16], [1, 0], clamp)
      : 0;
  const bolhaCx = W.bolhaCx - p.saiPx + p.saiPx * tSai + rico;

  const bolhaEsc = nasceBolha * respiro(f - p.impactFrame, 0, 0.045);

  const { flash, shakeX, shakeY, pulse } = useImpact(f, fps, p.impactFrame, {
    shake: 3,
    flashDur: 4,
    pulse: 0.05,
  });

  if (fade <= 0.004) return <AbsoluteFill style={{ backgroundColor: "transparent" }} />;

  const ID = "ogfc";
  const D_PAREDE = rr(W.parede.x0, W.parede.y0, W.parede.x1 - W.parede.x0, W.parede.y1 - W.parede.y0, W.parede.r);
  const D_FIO_ENTRA = `M ${W.olhal.x} ${W.eixoY} L ${W.riserX} ${W.eixoY} L ${W.riserX} ${W.barY} L ${cLx} ${W.barY}`;
  const D_FIO_SAI = `M ${cRx} ${W.barY} L ${W.entraX} ${W.barY} L ${W.entraX} ${W.parede.y0}`;

  return (
    <AbsoluteFill style={{ backgroundColor: p.transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0 }}>
        <KitDefs id={ID} />
        <defs>
          <filter id={`${ID}-halo`} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur in="SourceAlpha" stdDeviation={p.haloStd} result="b" />
            <feComponentTransfer in="b" result="d">
              <feFuncA type="linear" slope={p.haloGanho} intercept={0} />
            </feComponentTransfer>
            <feFlood floodColor={KIN.bg} floodOpacity={p.haloOp} result="cor" />
            <feComposite in="cor" in2="d" operator="in" result="s" />
            <feMerge>
              <feMergeNode in="s" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <clipPath id={`${ID}-zona`}>
            <rect x={zx} y={zy} width={zx1 - zx} height={zy1 - zy} />
          </clipPath>
          <radialGradient id={`${ID}-flash`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={p.corOk} stopOpacity={1} />
            <stop offset="100%" stopColor={p.corOk} stopOpacity={0} />
          </radialGradient>
        </defs>

        <g clipPath={`url(#${ID}-zona)`}>
          <g
            opacity={fade}
            filter={`url(#${ID}-halo)`}
            transform={`translate(${p.poseX + shakeX} ${p.poseY + shakeY})`}
          >
            <path d={D_PAREDE} fill={KIN.bg} fillOpacity={0.62} stroke="none" />
            <Tr d={D_PAREDE} cor={p.corSistema} sw={3} op={0.92} halo={3.6} />

            <g transform={`scale(${1 + pulse * 0.5})`} style={{ transformOrigin: `${W.pacote.x}px ${W.pacote.y}px` }}>
              <path
                d={rr(W.pacote.x - W.pacote.w / 2, W.pacote.y - W.pacote.h / 2, W.pacote.w, W.pacote.h, 7)}
                fill={KIN.bg}
                fillOpacity={0.9}
                stroke={p.corIa}
                strokeOpacity={0.95}
                strokeWidth={2.6}
              />
              <line
                x1={W.pacote.x - W.pacote.w / 2 + 12}
                y1={W.pacote.y}
                x2={W.pacote.x + W.pacote.w / 2 - 12}
                y2={W.pacote.y}
                stroke={p.corIa}
                strokeOpacity={0.7}
                strokeWidth={3}
                strokeLinecap="round"
              />
            </g>

            <g transform={`translate(${W.eng.x} ${W.eng.y}) rotate(${giro})`}>
              <circle r={W.eng.tam / 2} fill="none" stroke={p.corSistema} strokeOpacity={0.85} strokeWidth={2.8} />
              <circle r={W.eng.tam / 5} fill="none" stroke={p.corSistema} strokeOpacity={0.6} strokeWidth={2.4} />
              <path
                d={dEngrenagem(W.eng.tam / 2 + 8)}
                fill="none"
                stroke={p.corSistema}
                strokeOpacity={0.9}
                strokeWidth={3}
                strokeLinecap="round"
              />
            </g>

            <g transform={`translate(${W.no.x} ${W.no.y}) scale(${respiro(f, 1.4, 0.05)})`}>
              <circle r={W.no.tam / 2} fill="none" stroke={p.corIa} strokeOpacity={0.85} strokeWidth={2.6} />
              <circle r={W.no.tam / 6} fill={p.corSistema} filter={`url(#${ID}-glow)`} />
            </g>

            {pFio > 0.01 ? <Tr d={D_FIO_ENTRA} cor={p.corIa} sw={2.8} op={0.9} halo={4} draw={pFio} /> : null}
            {pFio > 0.3 ? (
              <Tr
                d={D_FIO_SAI}
                cor={p.corIa}
                sw={2.8}
                op={0.9}
                halo={4}
                draw={interpolate(f, [p.fGatilho + 3, p.fGatilho + 13], [0, 1], clamp)}
              />
            ) : null}

            {pContato > 0.02 ? (
              <g opacity={Math.min(1, pContato * 1.4)}>
                <line
                  x1={cLx}
                  y1={W.barY - W.contatoH / 2}
                  x2={cLx}
                  y2={W.barY + W.contatoH / 2}
                  stroke={p.corIa}
                  strokeOpacity={pisca}
                  strokeWidth={7}
                  strokeLinecap="round"
                />
                <line
                  x1={cRx}
                  y1={W.barY - W.contatoH / 2}
                  x2={cRx}
                  y2={W.barY + W.contatoH / 2}
                  stroke={p.corIa}
                  strokeOpacity={pisca}
                  strokeWidth={7}
                  strokeLinecap="round"
                />
              </g>
            ) : null}

            {estalo > 0 ? (
              <g opacity={0.95}>
                <line
                  x1={(cLx + cRx) / 2 - 26}
                  y1={W.barY - 22}
                  x2={(cLx + cRx) / 2 + 26}
                  y2={W.barY + 22}
                  stroke={p.corEstalo}
                  strokeWidth={4}
                  strokeLinecap="round"
                />
                <line
                  x1={(cLx + cRx) / 2 - 26}
                  y1={W.barY + 22}
                  x2={(cLx + cRx) / 2 + 26}
                  y2={W.barY - 22}
                  stroke={p.corEstalo}
                  strokeWidth={4}
                  strokeLinecap="round"
                />
                <circle cx={(cLx + cRx) / 2} cy={W.barY} r={14} fill={p.corEstalo} fillOpacity={0.75} />
              </g>
            ) : null}

            {dadoVivo ? (
              <Pulso x={dado.x} y={dado.y} de={dadoDe} r={8} cor={p.corIa} glow={`url(#${ID}-glow)`} />
            ) : null}

            {pulsoAtivo ? (
              <>
                {f < p.fEntao ? (
                  <line
                    x1={W.parede.x0}
                    y1={W.eixoY}
                    x2={pxPulso}
                    y2={W.eixoY}
                    stroke={p.corSistema}
                    strokeOpacity={0.5}
                    strokeWidth={4}
                    strokeLinecap="round"
                  />
                ) : null}
                <Pulso
                  x={pxPulso}
                  y={W.eixoY}
                  de={{ x: pxPulsoDe, y: W.eixoY }}
                  r={carrega ? 9 + 2.5 * Math.sin(f * 0.5) : 9}
                  cor={p.corSistema}
                  glow={`url(#${ID}-glow)`}
                />
              </>
            ) : null}

            {nasceBolha > 0.02 ? (
              <g
                transform={`translate(${bolhaCx} ${W.eixoY}) scale(${bolhaEsc}) translate(${-bolhaCx} ${-W.eixoY})`}
                opacity={opBolha}
              >
                <BolhaMsg
                  cx={bolhaCx}
                  cy={W.eixoY}
                  w={p.bolhaW}
                  h={p.bolhaH}
                  cor={p.corOk}
                  sw={3.2}
                  op={0.95}
                  fillOp={0.16}
                  r={16}
                />
                {[0, 1, 2].map((i) => (
                  <line
                    key={i}
                    x1={bolhaCx - p.bolhaW / 2 + 22}
                    y1={W.eixoY - 22 + i * 22}
                    x2={bolhaCx - p.bolhaW / 2 + 22 + (p.bolhaW - 44) * (i === 2 ? 0.52 : 0.88)}
                    y2={W.eixoY - 22 + i * 22}
                    stroke={p.corOk}
                    strokeOpacity={0.72}
                    strokeWidth={6}
                    strokeLinecap="round"
                  />
                ))}
              </g>
            ) : null}
          </g>

          {flash > 0.01 ? (
            <g opacity={flash * fade} style={{ mixBlendMode: "screen" }}>
              <circle cx={W.bolhaCx + p.poseX} cy={W.eixoY + p.poseY} r={150} fill={`url(#${ID}-flash)`} />
            </g>
          ) : null}
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: W.bolhaCx + p.poseX,
          top: W.eixoY + p.poseY,
          width: 0,
          height: 0,
          opacity: fade,
        }}
      >
        <Ricochet frame={f} fps={fps} impactFrame={p.impactFrame} colors={[p.corOk, p.corSistema]} count={8} spread={46} />
      </div>
    </AbsoluteFill>
  );
};

export const oGatilhoFechaOCircuitoDefaults: Props = oGatilhoFechaOCircuitoSchema.parse({});

export default MotionOGatilhoFechaOCircuito;

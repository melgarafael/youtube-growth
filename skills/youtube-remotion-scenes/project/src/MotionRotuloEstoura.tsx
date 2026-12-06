import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, KIN, OUT, Ricochet, SUCK, useImpact } from "./fx";
import { baiaRect, CHASSI, Chassi, Traco, useFade } from "./kitAgenda";
import { Caixa, FlashLocal, Palco, parseCaixa } from "./zonaAgenda";
import { CAIXA_CRM } from "./caixaCRM";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const rotuloEstouraSchema = z.object({
  durF: z.number().default(74),
  impactFrame: z.number().default(52),
  transparent: z.boolean().optional(),

  anchor: z.string().default("1540,250,1840,440"),
  fadeOutF: z.number().default(5),
  scrimIntensity: z.number().default(0.9),

  caixaX: z.number().default(75),
  caixaY: z.number().default(45),
  caixaW: z.number().default(CAIXA_CRM.w),
  caixaH: z.number().default(CAIXA_CRM.h),
  caixaStroke: z.number().default(CAIXA_CRM.stroke),
  corCaixa: z.string().default(KIN.paper),

  chassiX: z.number().default(20),
  chassiY: z.number().default(20),
  chassiW: z.number().default(260),
  chassiH: z.number().default(150),
  chassiStroke: z.number().default(3.5),
  corChassi: z.string().default(KIN.gold),
  baias: z.number().default(4),

  baiaW: z.number().default(120),
  baiaH: z.number().default(65),

  encolheEscala: z.number().default(0.42),
  paredesVooF: z.number().default(6),
  paredesRotMaxDeg: z.number().default(25),
  baiasAcendemF: z.array(z.number()).default([60, 65, 69]),
  glifosBaias: z.array(z.string()).default(["funil", "setas-conversa", "quadrado-antena"]),

  rotulo: z.string().default("CRM"),
  rotuloFSInicial: z.number().default(46),
  rotuloFSFinal: z.number().default(28),
  rotuloEntraF: z.number().default(12),
  rotuloCor: z.string().default(KIN.paper),

  escala: z.number().default(1),
});
type Props = z.infer<typeof rotuloEstouraSchema>;

const CAIXA_PADRAO: Caixa = [1540, 250, 1840, 440];
const F_ENCOLHE = 7;

const F_CHASSI = 8;

const Glifo: React.FC<{ tipo: string; cx: number; cy: number; cor: string }> = ({ tipo, cx, cy, cor }) => {
  const st = { fill: "none", stroke: cor, strokeWidth: 2.6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  if (tipo === "funil") {
    return (
      <g {...st}>
        <path d={`M ${cx - 22} ${cy - 13} H ${cx + 22} L ${cx + 6} ${cy + 2} V ${cy + 15} H ${cx - 6} V ${cy + 2} Z`} />
        <circle cx={cx - 10} cy={cy - 20} r={2.6} fill={cor} stroke="none" />
        <circle cx={cx + 9} cy={cy - 21} r={2.6} fill={cor} stroke="none" />
      </g>
    );
  }
  if (tipo === "setas-conversa") {
    return (
      <g {...st}>
        <path d={`M ${cx - 21} ${cy - 8} H ${cx + 17}`} />
        <path d={`M ${cx + 9} ${cy - 14} L ${cx + 17} ${cy - 8} L ${cx + 9} ${cy - 2}`} />
        <path d={`M ${cx + 21} ${cy + 9} H ${cx - 17}`} />
        <path d={`M ${cx - 9} ${cy + 3} L ${cx - 17} ${cy + 9} L ${cx - 9} ${cy + 15}`} />
      </g>
    );
  }

  return (
    <g {...st}>
      <rect x={cx - 17} y={cy - 1} width={34} height={20} rx={2} />
      <path d={`M ${cx} ${cy - 1} V ${cy - 21}`} />
      <circle cx={cx} cy={cy - 24} r={3.2} fill={cor} stroke="none" />
      <path d={`M ${cx + 8} ${cy - 29} q 8 6 8 15`} strokeWidth={2.2} />
      <path d={`M ${cx - 8} ${cy - 29} q -8 6 -8 15`} strokeWidth={2.2} />
    </g>
  );
};

export const MotionRotuloEstoura: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);
  const fade = useFade(p.durF, p.fadeOutF);
  const F = p.impactFrame;

  const gap = CHASSI.gap;
  const padX = (p.chassiW - 2 * p.baiaW - gap) / 2;
  const padY = (p.chassiH - 2 * p.baiaH - gap) / 2;
  const corpo = { x: p.chassiX, y: p.chassiY, w: p.chassiW, h: p.chassiH, padX, padY, gap };
  const baiaDoCrm = 2;
  const alvo = baiaRect(baiaDoCrm, corpo);

  const cx0 = p.caixaX + p.caixaW / 2;
  const cy0 = p.caixaY + p.caixaH / 2;
  const rotuloY0 = cy0 - 7;
  const cxF = alvo.x + alvo.w / 2;
  const cyF = alvo.y + alvo.h / 2;

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, F, { shake: 3.6, pulse: 0.2 });

  const fNasce = p.rotuloEntraF - 6;
  const nasce = spring({ frame: frame - fNasce, fps, config: { damping: 14, mass: 0.5, stiffness: 200 } });
  const entrada = interpolate(frame, [fNasce, fNasce + 3], [0, 1], clamp);
  const respira = frame < F ? 1 + 0.02 * (0.5 + 0.5 * Math.sin((frame - p.rotuloEntraF) * 0.34)) : 1;

  const t = interpolate(frame, [F, F + F_ENCOLHE], [0, 1], { ...clamp, easing: SUCK });
  const esc = interpolate(t, [0, 1], [1, p.encolheEscala]) * (frame < F ? respira * interpolate(nasce, [0, 1], [0.82, 1], clamp) : 1);
  const cxNow = interpolate(t, [0, 1], [cx0, cxF]);
  const cyNow = interpolate(t, [0, 1], [cy0, cyF]);
  const rotuloCyNow = interpolate(t, [0, 1], [rotuloY0, cyF]);

  const fs = interpolate(t, [0, 1], [p.rotuloFSInicial, p.rotuloFSFinal]);

  const voo = interpolate(frame, [F, F + p.paredesVooF], [0, 1], { ...clamp, easing: OUT });
  const paredeOp = interpolate(frame, [F, F + p.paredesVooF], [1, 0], clamp);
  const x1 = p.caixaX, y1 = p.caixaY, x2 = p.caixaX + p.caixaW, y2 = p.caixaY + p.caixaH;
  const paredes = [
    { a: [x1, y1], b: [x2, y1], d: [0, -1], r: +1 },
    { a: [x2, y1], b: [x2, y2], d: [1, 0], r: -1 },
    { a: [x2, y2], b: [x1, y2], d: [0, 1], r: +1 },
    { a: [x1, y2], b: [x1, y1], d: [-1, 0], r: -1 },
  ];

  const pChassi = interpolate(frame, [F, F + F_CHASSI], [0, 1], { ...clamp, easing: OUT });
  const fUltima = p.baiasAcendemF[p.baiasAcendemF.length - 1] ?? F + 17;
  const pulsoChassi = interpolate(
    spring({ frame: frame - fUltima, fps, config: { damping: 11, mass: 0.5, stiffness: 220 } }),
    [0, 0.45, 1], [0, 1, 0], clamp);

  const outras = Array.from({ length: Math.max(0, p.baias - 1) }, (_, k) => {
    const i = [0, 1, 3][k] ?? k;
    const f0 = p.baiasAcendemF[k] ?? fUltima;
    return { i, u: interpolate(frame, [f0, f0 + 3], [0, 1], { ...clamp, easing: OUT }), glifo: p.glifosBaias[k] ?? "funil" };
  });

  const opEtiqueta = interpolate(frame, [F + 4, F + F_ENCOLHE], [0, 1], clamp);
  const opRegistros = interpolate(frame, [F, F + 4], [1, 0], clamp) * entrada;

  const escCx = p.chassiX + p.chassiW / 2;
  const escCy = p.chassiY + p.chassiH / 2;
  const emEscala = (v: number, c: number) => c + (v - c) * p.escala;

  const foco: [number, number, number, number] = [
    emEscala(p.chassiX, escCx), emEscala(p.chassiY, escCy),
    p.chassiW * p.escala, p.chassiH * p.escala,
  ];
  const scrimOp = interpolate(frame, [fNasce - 2, fNasce + 5], [0, 1], clamp) * fade;
  const centroAbs = { x: caixa[0] + emEscala(cx0, escCx), y: caixa[1] + emEscala(cy0, escCy) };

  const larg = p.caixaW * esc, alt = p.caixaH * esc;

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Palco
        caixa={caixa}
        foco={foco}
        intensity={p.scrimIntensity}
        margem={[12, 12]}
        scrimOp={scrimOp}
        shakeX={shakeX}
        shakeY={shakeY}
      >
        <g transform={`translate(${escCx} ${escCy}) scale(${p.escala}) translate(${-escCx} ${-escCy})`}>
        {pChassi > 0.01 && (
          <g
            opacity={fade}
            transform={`translate(${corpo.x + corpo.w / 2} ${corpo.y + corpo.h / 2}) scale(${1 + pulse + 0.03 * pulsoChassi}) translate(${-(corpo.x + corpo.w / 2)} ${-(corpo.y + corpo.h / 2)})`}
          >
            <Chassi
              x={corpo.x} y={corpo.y} w={corpo.w} h={corpo.h}
              baias={[]}
              p={pChassi}
              cor={p.corChassi}
              stroke={p.chassiStroke + 1.2 * pulsoChassi}
              padX={padX} padY={padY} gap={gap}
            />
            {Array.from({ length: p.baias }, (_, i) => {
              const b = baiaRect(i, corpo);
              return <rect key={`s${i}`} x={b.x} y={b.y} width={b.w} height={b.h} rx={3} fill="none"
                           stroke={p.corChassi} strokeWidth={2} opacity={pChassi * 0.4} />;
            })}
            {outras.map(({ i, u, glifo }) => {
              if (u <= 0.01) return null;
              const b = baiaRect(i, corpo);
              return (
                <g key={i} opacity={u}>
                  <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={3}
                        fill={p.corChassi} fillOpacity={0.3 * u} stroke={p.corChassi} strokeWidth={p.chassiStroke} />
                  <Glifo tipo={glifo} cx={b.x + b.w / 2} cy={b.y + b.h / 2} cor={p.corChassi} />
                </g>
              );
            })}
          </g>
        )}

        {frame >= F && paredeOp > 0.01 && paredes.map((w, i) => {
          const dist = voo * 118;
          const mx = (w.a[0] + w.b[0]) / 2, my = (w.a[1] + w.b[1]) / 2;
          const rot = w.r * p.paredesRotMaxDeg * voo;
          return (
            <g key={i} opacity={fade}>
              {[0.42, 0.7, 1].map((k, j) => (
                <g key={j}
                   opacity={paredeOp * (j === 2 ? 1 : j === 1 ? 0.3 : 0.14)}
                   transform={`translate(${w.d[0] * dist * k} ${w.d[1] * dist * k}) rotate(${rot} ${mx} ${my})`}>
                  <Traco x1={w.a[0]} y1={w.a[1]} x2={w.b[0]} y2={w.b[1]} w={p.caixaStroke} cor={p.corCaixa} linecap="butt" />
                </g>
              ))}
            </g>
          );
        })}

        <g opacity={fade * entrada}>
          {frame < F && (
            <rect x={cxNow - larg / 2} y={cyNow - alt / 2} width={larg} height={alt}
                  fill="none" stroke={p.corCaixa} strokeWidth={p.caixaStroke} />
          )}
          {opEtiqueta > 0.01 && (
            <rect x={cxNow - larg / 2} y={cyNow - alt / 2} width={larg} height={alt} rx={3}
                  fill={p.corCaixa} fillOpacity={0.08 * opEtiqueta}
                  stroke={p.corCaixa} strokeWidth={2.4} opacity={opEtiqueta} />
          )}
          {opRegistros > 0.01 && [0, 1, 2].map((k) => (
            <Traco key={k}
                   x1={p.caixaX + CAIXA_CRM.registros.x}
                   y1={p.caixaY + CAIXA_CRM.registros.y0 + k * CAIXA_CRM.registros.dy}
                   x2={p.caixaX + CAIXA_CRM.registros.x + CAIXA_CRM.registros.larguras[k]}
                   y2={p.caixaY + CAIXA_CRM.registros.y0 + k * CAIXA_CRM.registros.dy}
                   w={CAIXA_CRM.registros.stroke} cor={p.corCaixa}
                   opacity={opRegistros * 0.62} linecap="butt" />
          ))}
        </g>

        {entrada > 0.01 && (
          <text
            x={cxNow} y={rotuloCyNow}
            textAnchor="middle" dominantBaseline="central"
            fontFamily={SANS} fontWeight={800} fontSize={fs}
            fill={p.rotuloCor}
            stroke="#07090E" strokeWidth={6} paintOrder="stroke" strokeLinejoin="round"
            opacity={fade * entrada}
            letterSpacing={interpolate(t, [0, 1], [1.5, 0])}
          >
            {p.rotulo}
          </text>
        )}
        </g>
      </Palco>

      <div style={{ position: "absolute", left: centroAbs.x, top: centroAbs.y, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={F} colors={[p.corChassi, p.corCaixa]} count={18} spread={160 * p.escala} />
      </div>
      <FlashLocal x={centroAbs.x} y={centroAbs.y} r={165 * p.escala} opacity={flash * (0.44 / 0.42) * fade} color={p.corChassi} />
    </AbsoluteFill>
  );
};

export const rotuloEstouraDefaults: Props = {
  durF: 74,
  impactFrame: 52,
  transparent: true,
  anchor: "1540,250,1840,440",
  fadeOutF: 5,
  scrimIntensity: 0.9,
  caixaX: 75, caixaY: 45, caixaW: CAIXA_CRM.w, caixaH: CAIXA_CRM.h,
  caixaStroke: CAIXA_CRM.stroke, corCaixa: KIN.paper,
  chassiX: 20, chassiY: 20, chassiW: 260, chassiH: 150, chassiStroke: 3.5, corChassi: KIN.gold,
  baias: 4, baiaW: 120, baiaH: 65,
  encolheEscala: 0.42, paredesVooF: 6, paredesRotMaxDeg: 25,
  baiasAcendemF: [60, 65, 69],
  glifosBaias: ["funil", "setas-conversa", "quadrado-antena"],
  rotulo: "CRM", rotuloFSInicial: 46, rotuloFSFinal: 28, rotuloEntraF: 12, rotuloCor: KIN.paper,
  escala: 1,
};

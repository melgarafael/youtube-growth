import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, KIN, OUT, Ricochet, SNAP, useImpact } from "./fx";
import { baiaRect, CHASSI, Chassi, Traco, useFade } from "./kitAgenda";
import { Caixa, FlashLocal, Palco, parseCaixa } from "./zonaAgenda";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const F_PALAVRA = 12;

export const agendaNasceSchema = z.object({
  durF: z.number().default(57),
  impactFrame: z.number().default(38),
  transparent: z.boolean().optional(),

  anchor: z.string().default("1450,250,1840,640"),
  estado: z.enum(["espera", "encaixa"]).default("espera"),
  fadeOutF: z.number().default(11),
  scrimIntensity: z.number().default(0.9),
  scrimCx: z.number().default(0.5),
  scrimCy: z.number().default(0.48),

  gradeX: z.number().default(10),
  gradeY: z.number().default(110),
  gradeW: z.number().default(170),
  gradeH: z.number().default(130),
  gradeCols: z.number().default(7),
  gradeRows: z.number().default(4),
  gradeStroke: z.number().default(2.5),
  gradeDash: z.string().default("8 6"),
  gradeTilt: z.number().default(-6),
  celulasComBloco: z.number().default(3),
  corGrade: z.string().default(KIN.cyan),

  corpoX: z.number().default(CHASSI.e02.x),
  corpoY: z.number().default(CHASSI.e02.y),
  corpoW: z.number().default(CHASSI.e02.w),
  corpoH: z.number().default(CHASSI.e02.h),
  corpoStroke: z.number().default(3),
  corpoCor: z.string().default(CHASSI.corCarcaca),
  baias: z.number().default(4),
  baiasOcupadas: z.number().default(3),
  corBaiaOcupada: z.string().default(KIN.ink),

  soqueteVazio: z.boolean().default(true),
  soqueteX: z.number().default(-1),
  soqueteY: z.number().default(-1),
  soqueteW: z.number().default(-1),
  soqueteH: z.number().default(-1),
  corSoquete: z.string().default(KIN.gold),

  entradaDirecao: z.enum(["esquerda", "direita"]).default("esquerda"),
  entradaVelPxF: z.number().default(40),
  corFicha: z.string().default(KIN.gold),

  rotulo: z.string().default(""),
  rotuloFS: z.number().default(0),
  rotuloEntraF: z.number().default(4),
  rotuloCor: z.string().default(KIN.paper),
  rotuloHalo: z.number().default(4),
});
type Props = z.infer<typeof agendaNasceSchema>;

const CAIXA_PADRAO: Caixa = [1450, 250, 1840, 640];

export const MotionAgendaNasce: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);
  const fade = useFade(p.durF, p.fadeOutF);
  const espera = p.estado === "espera";

  const fGrade = p.impactFrame - 26;
  const fCorpo = espera ? p.impactFrame - 11 : p.impactFrame - 8;
  const fPrimeira = espera ? fGrade : fCorpo;

  const corpo = { x: p.corpoX, y: p.corpoY, w: p.corpoW, h: p.corpoH };
  const soqueteBase = baiaRect(CHASSI.e02.baiaVazia, corpo);
  const soq = {
    x: p.soqueteX >= 0 ? p.soqueteX : soqueteBase.x,
    y: p.soqueteY >= 0 ? p.soqueteY : soqueteBase.y,
    w: p.soqueteW > 0 ? p.soqueteW : soqueteBase.w,
    h: p.soqueteH > 0 ? p.soqueteH : soqueteBase.h,
  };
  const soqAbs = { x: caixa[0] + soq.x + soq.w / 2, y: caixa[1] + soq.y + soq.h / 2 };

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, {
    shake: espera ? 3.0 : 3.4,
    pulse: espera ? 0.16 : 0.18,
  });

  const scrimOp = interpolate(frame, [fPrimeira - 2, fPrimeira + 6], [0, 1], clamp) * fade;

  const pCorpo = espera
    ? interpolate(frame, [fCorpo, fCorpo + 6], [0, 1], { ...clamp, easing: OUT })
    : 1;
  const opCorpo = espera ? 1 : interpolate(frame, [fCorpo, fCorpo + 4], [0, 1], clamp);

  const respira = 0.5 + 0.5 * Math.sin((frame - fCorpo) * 0.42);
  const forte = espera ? interpolate(frame - p.impactFrame, [0, 4], [0, 1], clamp) : 0;
  const pulsoSoq = Math.min(1, respira * (1 + forte));

  const travou = !espera && frame >= p.impactFrame;
  const baias: ("cheia" | "vazia" | "acesa")[] = Array.from({ length: p.baias }, (_, i) =>
    i === CHASSI.e02.baiaVazia
      ? travou
        ? ("acesa" as const)
        : ("vazia" as const)
      : ("cheia" as const),
  );

  const cascata = (i: number) =>
    !travou ? 0 : interpolate(frame - (p.impactFrame + 8 + i * 2), [0, 5], [0, 1], clamp);

  const respiroCorpo = travou
    ? interpolate(
        spring({ frame: frame - (p.impactFrame + 8), fps, config: { damping: 11, mass: 0.5, stiffness: 180 } }),
        [0, 0.5, 1], [0, 0.03, 0], clamp)
    : 0;

  const luzY = interpolate(frame - p.impactFrame, [0, 6], [corpo.y + corpo.h, corpo.y], clamp);
  const luzOp = interpolate(frame - p.impactFrame, [0, 1, 6], [0, 0.9, 0], clamp);

  const gx2 = p.gradeX + p.gradeW;
  const gy2 = p.gradeY + p.gradeH;
  const gcx = p.gradeX + p.gradeW / 2;
  const gcy = p.gradeY + p.gradeH / 2;

  const t = frame - p.impactFrame;
  const avanco = interpolate(t, [0, 3], [0, 1], clamp);
  const volta = t > 3 ? spring({ frame: t - 3, fps, config: { damping: 10, mass: 0.6, stiffness: 150 } }) : 0;
  const empurra = avanco * (1 - volta);

  const GRADE_FOLGA = -20;
  const gradeDx = GRADE_FOLGA + 18 * empurra;
  const gradeTilt = p.gradeTilt + 10 * empurra;

  const voo = 8;
  const dist = p.entradaVelPxF * voo * (p.entradaDirecao === "esquerda" ? -1 : 1);

  const tFicha = interpolate(
    frame - (p.impactFrame - voo), [0, voo / 2, voo], [0, 0.5, 1], { ...clamp, easing: OUT });
  const fichaDx = dist * (1 - tFicha);
  const fichaOp = interpolate(frame - (p.impactFrame - voo), [0, 2], [0, 1], clamp);

  const rotuloIn = spring({
    frame: frame - p.rotuloEntraF, fps, config: { damping: 14, mass: 0.5, stiffness: 190 },
  });

  const foco: [number, number, number, number] = espera
    ? [p.gradeX - 10, corpo.y - 12, corpo.x + corpo.w - p.gradeX + 20, corpo.h + 24]
    : [corpo.x - 24, corpo.y - 12, corpo.w + 48, corpo.h + 24];

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Palco
        caixa={caixa}
        foco={foco}
        centro={[caixa[0] + p.scrimCx * (caixa[2] - caixa[0]), caixa[1] + p.scrimCy * (caixa[3] - caixa[1])]}
        intensity={p.scrimIntensity}
        margem={[16, 2]}
        scrimOp={scrimOp}
        shakeX={shakeX}
        shakeY={shakeY}
      >
        <defs>
          <clipPath id="an-corpo">
            <rect x={corpo.x} y={corpo.y} width={corpo.w} height={corpo.h} rx={CHASSI.raio} />
          </clipPath>
        </defs>

        {espera && (
          <g
            opacity={fade}
            transform={`rotate(${gradeTilt} ${gcx} ${gcy}) translate(${gradeDx} 0)`}
          >
            {Array.from({ length: p.gradeCols }, (_, i) => {
              const x = p.gradeX + (i * p.gradeW) / (p.gradeCols - 1);
              const q = interpolate(frame, [fGrade + i, fGrade + i + 5], [0, 1], { ...clamp, easing: OUT });
              return q <= 0 ? null : (
                <Traco key={`v${i}`} x1={x} y1={p.gradeY} x2={x} y2={p.gradeY + p.gradeH * q}
                       w={p.gradeStroke} cor={p.corGrade} dash={p.gradeDash} linecap="butt" />
              );
            })}
            {Array.from({ length: p.gradeRows }, (_, j) => {
              const y = p.gradeY + (j * p.gradeH) / (p.gradeRows - 1);
              const f0 = fGrade + 7 + j;
              const q = interpolate(frame, [f0, f0 + 5], [0, 1], { ...clamp, easing: OUT });
              return q <= 0 ? null : (
                <Traco key={`h${j}`} x1={p.gradeX} y1={y} x2={p.gradeX + p.gradeW * q} y2={y}
                       w={p.gradeStroke} cor={p.corGrade} dash={p.gradeDash} linecap="butt" />
              );
            })}
            {Array.from({ length: p.celulasComBloco }, (_, k) => {
              const cw = p.gradeW / (p.gradeCols - 1);
              const ch = p.gradeH / (p.gradeRows - 1);
              const cel = [[1, 0], [3, 1], [4, 2]][k] ?? [k, 0];
              const f0 = fGrade + 14 + k * 3;
              const s = interpolate(frame, [f0, f0 + 4, f0 + 7], [0, 1.18, 1], { ...clamp, easing: SNAP });
              if (s <= 0) return null;
              const bw = Math.min(cw - 6, 30);
              const bx = p.gradeX + cel[0] * cw + (cw - bw) / 2;
              const by = p.gradeY + cel[1] * ch + (ch - 16) / 2;
              return (
                <rect key={`b${k}`} x={bx} y={by + 8 * (1 - s)} width={bw * s} height={16}
                      rx={2} fill={p.corGrade} fillOpacity={0.55} stroke={p.corGrade} strokeWidth={1.4} />
              );
            })}
            {frame >= fGrade + 18 && Math.floor((frame - fGrade - 18) / 5) % 2 === 0 && (
              <Traco x1={gx2 - 4} y1={gy2 - 40} x2={gx2 - 4} y2={gy2 - 14} w={2} cor={p.corGrade} />
            )}
          </g>
        )}

        <g
          opacity={fade * opCorpo}
          transform={`translate(${corpo.x + corpo.w / 2} ${corpo.y + corpo.h / 2}) scale(${1 + pulse + respiroCorpo}) translate(${-(corpo.x + corpo.w / 2)} ${-(corpo.y + corpo.h / 2)})`}
        >
          <Chassi
            x={corpo.x} y={corpo.y} w={corpo.w} h={corpo.h}
            baias={baias}
            p={pCorpo}
            pulso={p.soqueteVazio ? pulsoSoq : 0}
            cor={p.corpoCor}
            stroke={p.corpoStroke + (espera ? 0.5 * empurra : 0)}
          />
          {travou && Array.from({ length: p.baias }, (_, i) => {
            const b = baiaRect(i, corpo);
            const c = cascata(i);
            return c <= 0 ? null : (
              <rect key={`c${i}`} x={b.x} y={b.y} width={b.w} height={b.h} rx={3}
                    fill={p.corSoquete} fillOpacity={0.16 * c} stroke={p.corSoquete}
                    strokeWidth={2} opacity={c} />
            );
          })}
          {(travou || forte > 0.01) && <rect
            x={soq.x} y={soq.y} width={soq.w} height={soq.h} rx={3} fill="none"
            stroke={p.corSoquete}
            strokeWidth={travou ? 3.4 : 2.6}
            strokeDasharray={travou ? undefined : "9 7"}
            opacity={travou ? 1 : forte * (0.45 + 0.55 * pulsoSoq)}
          />}
          {!espera && fichaOp > 0 && (
            <g opacity={fichaOp} transform={`translate(${fichaDx} 0)`}>
              {[3, 2, 1].map((k) => (
                <rect key={k} x={soq.x + k * 26 * (1 - tFicha) * (p.entradaDirecao === "esquerda" ? -1 : 1)}
                      y={soq.y + 3} width={soq.w - 6} height={soq.h - 6} rx={3}
                      fill={p.corFicha} fillOpacity={0.10 * (1 - tFicha)} stroke="none" />
              ))}
              <rect x={soq.x + 3} y={soq.y + 3} width={soq.w - 6} height={soq.h - 6} rx={3}
                    fill={p.corFicha} fillOpacity={0.32} stroke={p.corFicha} strokeWidth={2.4} />
              <Traco x1={soq.x + 14} y1={soq.y + soq.h / 2} x2={soq.x + soq.w - 14} y2={soq.y + soq.h / 2}
                     w={2} cor={p.corFicha} opacity={0.8} />
            </g>
          )}
          {luzOp > 0.01 && (
            <g clipPath="url(#an-corpo)" opacity={luzOp}>
              <rect x={corpo.x - 4} y={luzY - 5} width={corpo.w + 8} height={10} fill={p.corSoquete} opacity={0.55} />
            </g>
          )}
          {p.rotulo !== "" && p.rotuloFS > 0 && rotuloIn > 0.01 && (
            <text
              x={corpo.x + corpo.w / 2}
              y={corpo.y + corpo.h + 34 + p.rotuloFS * 0.5}
              textAnchor="middle"
              fontFamily={SANS}
              fontWeight={800}
              fontSize={p.rotuloFS}
              fill={p.rotuloCor}
              stroke={KIN.bg}
              strokeWidth={p.rotuloHalo * 2}
              paintOrder="stroke"
              strokeLinejoin="round"
              opacity={interpolate(rotuloIn, [0, 1], [0, 1], clamp)}
              transform={`translate(0 ${interpolate(rotuloIn, [0, 1], [14, 0], clamp)})`}
            >
              {p.rotulo}
            </text>
          )}
        </g>
      </Palco>

      <div style={{ position: "absolute", left: soqAbs.x, top: soqAbs.y, width: 0, height: 0 }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame}
                  colors={[p.corSoquete, KIN.cyan]}
                  count={espera ? 10 : 14} spread={espera ? 110 : 130} />
      </div>
      <FlashLocal
        x={soqAbs.x} y={soqAbs.y} r={espera ? 190 : 230}
        opacity={flash * (espera ? 0.81 : 1) * fade}
        color={p.corSoquete}
      />
    </AbsoluteFill>
  );
};

export const agendaNasceDefaults: Props = {
  durF: 57,
  impactFrame: 38,
  transparent: true,
  anchor: "1450,250,1840,640",
  estado: "espera",
  fadeOutF: 11,
  scrimIntensity: 0.9,
  scrimCx: 0.5,
  scrimCy: 0.48,
  gradeX: 10, gradeY: 110, gradeW: 170, gradeH: 130,
  gradeCols: 7, gradeRows: 4, gradeStroke: 2.5, gradeDash: "8 6", gradeTilt: -6,
  celulasComBloco: 3,
  corGrade: KIN.cyan,
  corpoX: 170, corpoY: 70, corpoW: 200, corpoH: 250,
  corpoStroke: 3, corpoCor: "#5A6470",
  baias: 4, baiasOcupadas: 3, corBaiaOcupada: KIN.ink,
  soqueteVazio: true, soqueteX: -1, soqueteY: -1, soqueteW: -1, soqueteH: -1,
  corSoquete: KIN.gold,
  entradaDirecao: "esquerda", entradaVelPxF: 40, corFicha: KIN.gold,
  rotulo: "", rotuloFS: 0, rotuloEntraF: 4, rotuloCor: KIN.paper, rotuloHalo: 4,
};

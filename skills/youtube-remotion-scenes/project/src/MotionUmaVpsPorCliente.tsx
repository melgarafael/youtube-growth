import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, Ricochet, useImpact } from "./fx";
import { useFade } from "./kitAgenda";
import { Caixa, FlashLocal, Palco, parseCaixa } from "./zonaAgenda";

const CAIXA_PADRAO: Caixa = [1130, 200, 1880, 880];

const ZW = 750;
const Q = { x: 25, y: 40, w: 700, h: 600 };
const CX = Q.x + Q.w / 2;
const CY = Q.y + Q.h / 2;
const FICHA = { w: 200, h: 124 };

const APERTADO: readonly (readonly [number, number, number])[] = [
  [285, 278, -5], [468, 268, 6], [280, 404, 4], [472, 412, -6],
];

const SOZINHO: readonly (readonly [number, number])[] = [
  [Q.x + Q.w * 0.25, Q.y + Q.h * 0.25], [Q.x + Q.w * 0.75, Q.y + Q.h * 0.25],
  [Q.x + Q.w * 0.25, Q.y + Q.h * 0.75], [Q.x + Q.w * 0.75, Q.y + Q.h * 0.75],
];

const PAREDE_W = 22;

const naParede = (x: number, y: number, desvio: number): [number, number] => {
  const faceX = CX + (x < CX ? -PAREDE_W / 2 : PAREDE_W / 2);
  const faceY = CY + (y < CY ? -PAREDE_W / 2 : PAREDE_W / 2);
  return Math.abs(faceX - x) <= Math.abs(faceY - y)
    ? [faceX, y + desvio]
    : [x + desvio, faceY];
};

const quadPath = (a: readonly [number, number], c: readonly [number, number], b: readonly [number, number]) =>
  `M ${a[0].toFixed(1)} ${a[1].toFixed(1)} Q ${c[0].toFixed(1)} ${c[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
const compQuad = (a: readonly [number, number], c: readonly [number, number], b: readonly [number, number]) => {
  let L = 0;
  let px = a[0], py = a[1];
  for (let i = 1; i <= 20; i++) {
    const t = i / 20, u = 1 - t;
    const x = u * u * a[0] + 2 * u * t * c[0] + t * t * b[0];
    const y = u * u * a[1] + 2 * u * t * c[1] + t * t * b[1];
    L += Math.hypot(x - px, y - py); px = x; py = y;
  }
  return L;
};

export const umaVpsPorClienteSchema = z.object({
  durF: z.number().default(150),
  impactFrame: z.number().default(107),
  transparent: z.boolean().default(true),
  anchor: z.string().default("1130,200,1880,880"),
  scrim: z.number().default(0.85),
  fFichas: z.number().default(12),
  fCruzam: z.number().default(30),
  fDefeito: z.number().default(72),
  staggerFicha: z.number().default(4),
  corQuadro: z.string().default(KIN.gold),
  corFicha: z.string().default(KIN.gold),
  corFio: z.string().default(KIN.cyan),
  corDefeito: z.string().default(KIN.red),
  corParede: z.string().default(KIN.paper),
  corFundo: z.string().default("#0B0D12"),
  opacidadeFundo: z.number().default(0.9),
  shake: z.number().default(3),
  ricochetN: z.number().default(12),
  fadeSaidaF: z.number().default(6),
});
type Props = z.infer<typeof umaVpsPorClienteSchema>;
export const umaVpsPorClienteDefaults: Props = umaVpsPorClienteSchema.parse({});

export const MotionUmaVpsPorCliente: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const caixa = parseCaixa(p.anchor, CAIXA_PADRAO);
  const fade = useFade(p.durF, p.fadeSaidaF);
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, p.impactFrame, { shake: p.shake });

  const quadro = interpolate(frame, [0, 10], [0, 1], { ...clamp, easing: OUT });

  const parede = (k: number) =>
    spring({ frame: frame - p.impactFrame - k * 3, fps, config: { damping: 13, mass: 0.5, stiffness: 200 } });
  const partiu = frame >= p.impactFrame;

  const nasceFicha = (i: number) =>
    interpolate(frame, [p.fFichas + i * p.staggerFicha, p.fFichas + i * p.staggerFicha + 8], [0, 1],
      { ...clamp, easing: OUT });
  const separa = spring({ frame: frame - p.impactFrame, fps, config: { damping: 14, mass: 0.6, stiffness: 180 } });
  const fichaPos = (i: number): [number, number, number] => {
    const [ax, ay, rot] = APERTADO[i];
    const [sx, sy] = SOZINHO[i];
    return [
      interpolate(separa, [0, 1], [ax, sx], clamp),
      interpolate(separa, [0, 1], [ay, sy], clamp),
      interpolate(separa, [0, 1], [rot, 0], clamp),
    ];
  };

  const fios = APERTADO.map(([ax, ay], i) => {

    const a: [number, number] = [ax, ay];
    const dir: [number, number] = [CX - ax, CY - ay];
    const fim: [number, number] = [CX + dir[0] * 1.4, CY + dir[1] * 1.4];
    const dx = fim[0] - ax, dy = fim[1] - ay;
    const L = Math.hypot(dx, dy) || 1;
    const bow = [54, -54, 36, -36][i];
    const ctrl: [number, number] = [CX + (-dy / L) * bow, CY + (dx / L) * bow];

    const [sx, sy] = SOZINHO[i];
    const dono: [number, number] = [sx, sy];

    const bate = naParede(sx, sy, [30, -30, -34, 34][i]);
    const vx = bate[0] - sx, vy = bate[1] - sy;
    const vL = Math.hypot(vx, vy) || 1;

    const m1: [number, number] = [(bate[0] + sx) / 2 + (vy / vL) * 30, (bate[1] + sy) / 2 - (vx / vL) * 30];
    const m2: [number, number] = [(bate[0] + sx) / 2 - (vy / vL) * 30, (bate[1] + sy) / 2 + (vx / vL) * 30];
    return {
      d: quadPath(a, ctrl, fim),
      L: compQuad(a, ctrl, fim),
      fracParede: 0.28,
      volta: `${quadPath(dono, m1, bate)} Q ${m2[0].toFixed(1)} ${m2[1].toFixed(1)} ${sx.toFixed(1)} ${sy.toFixed(1)}`,
      voltaL: compQuad(dono, m1, bate) + compQuad(bate, m2, dono),
    };
  });
  const desenhaFio = interpolate(frame, [p.fCruzam, p.fCruzam + 16], [0, 1], { ...clamp, easing: OUT });

  const recuo = spring({ frame: frame - p.impactFrame, fps, config: { damping: 10, mass: 0.5, stiffness: 230 } });
  const voltaDraw = interpolate(frame - p.impactFrame - 4, [0, 12], [0, 1], { ...clamp, easing: OUT });

  const noOp = interpolate(frame, [p.fCruzam + 6, p.fCruzam + 14], [0, 1], clamp);
  const noRespira = 1 + 0.09 * Math.sin(frame / 8);
  const piscaDefeito = interpolate(frame - p.fDefeito, [0, 4, 10, 16], [0, 1, 1, 0], clamp);

  const noEngole = partiu ? interpolate(separa, [0, 1], [1, 0.12], clamp) : 1;
  const noFade = partiu ? interpolate(separa, [0, 0.7], [1, 0], clamp) : 1;

  const respiraCelula = (i: number) => 0.62 + 0.38 * (0.5 + 0.5 * Math.sin(frame / (13 + i * 3) + i * 1.7));

  const foco: [number, number, number, number] = [(ZW - 394) / 2, 30, 394, 620];
  const centroAbs = { x: caixa[0] + CX, y: caixa[1] + CY };

  return (
    <AbsoluteFill style={{ background: p.transparent ? "transparent" : KIN.bg, overflow: "hidden" }}>
      <Palco caixa={caixa} foco={foco} intensity={p.scrim} margem={[0, 0]} contido
             scrimOp={interpolate(frame, [0, 8], [0, 1], clamp) * fade} shakeX={shakeX} shakeY={shakeY}>
        <g opacity={fade}>
          <g opacity={quadro}
             transform={`translate(${CX} ${CY}) scale(${interpolate(quadro, [0, 1], [0.72, 1], clamp)}) translate(${-CX} ${-CY})`}>
            <rect x={Q.x} y={Q.y} width={Q.w} height={Q.h} rx={12}
                  fill={p.corFundo} opacity={p.opacidadeFundo} />
            <rect x={Q.x} y={Q.y} width={Q.w} height={Q.h} rx={12}
                  fill="none" stroke={p.corQuadro} strokeWidth={4} />
            {partiu && [0, 1, 2, 3].map((i) => {
              const cx0 = i % 2 ? CX + PAREDE_W / 2 : Q.x;
              const cy0 = i > 1 ? CY + PAREDE_W / 2 : Q.y;
              const cw = Q.w / 2 - PAREDE_W / 2, ch = Q.h / 2 - PAREDE_W / 2;
              return (
                <rect key={i} x={cx0 + 8} y={cy0 + 8} width={cw - 16} height={ch - 16} rx={8}
                      fill="none" stroke={p.corQuadro} strokeWidth={2}
                      opacity={0.42 * respiraCelula(i) * separa} />
              );
            })}
          </g>

          {[0, 1, 2, 3].map((i) => {
            const e = nasceFicha(i);
            if (e <= 0) return null;
            const [fx, fy, rot] = fichaPos(i);
            const s = interpolate(e, [0, 1], [0.6, 1], clamp) * (1 + pulse * 0.2);
            const x = fx - FICHA.w / 2, y = fy - FICHA.h / 2;
            return (
              <g key={i} opacity={e}
                 transform={`translate(${fx} ${fy}) rotate(${rot}) scale(${s}) translate(${-fx} ${-fy})`}>
                <rect x={x} y={y} width={FICHA.w} height={FICHA.h} rx={10} fill="#05070B" opacity={0.96} />
                <rect x={x} y={y} width={FICHA.w} height={FICHA.h} rx={10}
                      fill="none" stroke={p.corFicha} strokeWidth={3} />
                <circle cx={x + 40} cy={y + 42} r={21} fill="none" stroke={p.corFicha} strokeWidth={3} />
                <circle cx={x + 40} cy={y + 36} r={7.5} fill={p.corFicha} opacity={0.85} />
                <path d={`M ${x + 27} ${y + 58} a 13 13 0 0 1 26 0`} fill="none"
                      stroke={p.corFicha} strokeWidth={3} />
                {[0, 1, 2].map((k) => (
                  <rect key={k} x={x + 76} y={y + 26 + k * 22} width={[100, 78, 56][k]} height={11} rx={3}
                        fill={p.corFicha} opacity={[0.55, 0.4, 0.3][k]} />
                ))}
                <rect x={x + 18} y={y + FICHA.h - 30} width={FICHA.w - 36} height={12} rx={4}
                      fill={p.corFio} opacity={0.28} />
              </g>
            );
          })}
          {desenhaFio > 0 && fios.map((f, i) => {
            const cheio = f.L * desenhaFio;
            const alvo = f.L * f.fracParede;
            const vivo = partiu ? interpolate(recuo, [0, 1], [cheio, alvo], clamp) : cheio;
            return (
              <g key={i}>
                <path d={f.d} fill="none" stroke={p.corFio} strokeWidth={3.4} strokeLinecap="round"
                      strokeDasharray={`${vivo} ${f.L}`}
                      opacity={0.92 * (partiu ? interpolate(recuo, [0, 0.85], [1, 0], clamp) : 1)} />
                {partiu && voltaDraw > 0 && (
                  <path d={f.volta} fill="none" stroke={p.corFio} strokeWidth={3.4} strokeLinecap="round"
                        strokeDasharray={f.voltaL} strokeDashoffset={f.voltaL * (1 - voltaDraw)} opacity={0.92} />
                )}
              </g>
            );
          })}

          {noOp > 0 && noFade > 0.01 && (
            <g opacity={noOp * noFade}
               transform={`translate(${CX} ${CY}) scale(${noRespira * noEngole})`}>
              <circle r={30} fill="#05070B" opacity={0.9} />
              <circle r={30} fill="none" stroke={p.corFio} strokeWidth={3.5} />
              <circle r={11} fill={p.corFio} opacity={0.85} />
              {piscaDefeito > 0 && (
                <circle r={38} fill="none" stroke={p.corDefeito} strokeWidth={2.5} opacity={piscaDefeito} />
              )}
            </g>
          )}

          {partiu && (
            <g>
              <rect x={CX - PAREDE_W / 2} y={CY - (Q.h / 2) * parede(0)} width={PAREDE_W}
                    height={Q.h * parede(0)} fill={p.corParede} rx={3} />
              <rect x={CX - (Q.w / 2) * parede(1)} y={CY - PAREDE_W / 2} width={Q.w * parede(1)}
                    height={PAREDE_W} fill={p.corParede} rx={3} />
              <rect x={CX - 1.5} y={CY - (Q.h / 2) * parede(0)} width={3} height={Q.h * parede(0)}
                    fill="#05070B" opacity={0.55} />
              <rect x={CX - (Q.w / 2) * parede(1)} y={CY - 1.5} width={Q.w * parede(1)} height={3}
                    fill="#05070B" opacity={0.55} />
            </g>
          )}

        </g>
      </Palco>

      <div style={{ position: "absolute", left: centroAbs.x, top: centroAbs.y, width: 0, height: 0, opacity: fade }}>
        <Ricochet frame={frame} fps={fps} impactFrame={p.impactFrame} colors={[p.corParede, p.corFio]}
                  count={p.ricochetN} spread={150} />
      </div>
      <FlashLocal x={centroAbs.x} y={centroAbs.y} r={250} opacity={flash * fade} color={p.corParede} />
    </AbsoluteFill>
  );
};

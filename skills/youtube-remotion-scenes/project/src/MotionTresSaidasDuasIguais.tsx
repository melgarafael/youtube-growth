import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, SNAP, SUCK, useImpact, Vignette } from "./fx";
import { Avatar, MORTO, NoIa, POSE_FULL, swDaPose } from "./avatarHumanoXIa";

export const tresSaidasDuasIguaisSchema = z.object({
  durF: z.number().default(309),

  impactFrame: z.number().default(12),

  fDecisao: z.number().default(43),

  fPressX: z.number().default(100),

  fSolido: z.number().default(128),

  fPressTique: z.number().default(155),

  fCancela: z.number().default(170),

  fTampa: z.number().default(218),

  fRegistra: z.number().default(246),

  fPulsoFinal: z.number().default(278),

  fadeOutF: z.number().default(0),

  scrimOp: z.number().default(0),
  transparent: z.boolean().default(true),
});
export type TresSaidasDuasIguaisProps = z.infer<typeof tresSaidasDuasIguaisSchema>;
export const tresSaidasDuasIguaisDefaults: TresSaidasDuasIguaisProps =
  tresSaidasDuasIguaisSchema.parse({});

const SW = swDaPose(POSE_FULL);
const OX = 210;
const OY = 150;

const IA = { x: 250, y: 250, r: 64 };
const CX_AT = { x: 640, y: 150, w: 560, h: 300 };
const CX_CL = { x: 1400, y: 150, w: 390, h: 300 };
const BT_X = { x: 960, y: 310, r: 48 };
const BT_OK = { x: 1100, y: 310, r: 48 };
const AV_AT = { x: 750, y: 300, tam: 128 };
const AV_CL = { x: 1595, y: 300, tam: 148 };

type P = { x: number; y: number };

const FU: [P, P, P, P] = [
  { x: 1595, y: 450 },
  { x: 1560, y: 700 },
  { x: 1280, y: 940 },
  { x: 880, y: 940 },
];
const FU_RETA: [P, P, P, P] = [FU[0], { x: 1357, y: 613 }, { x: 1118, y: 777 }, FU[3]];

const DEC = { x: 300, y: 660, rx: 46, ry: 40 };
const FORK: P = { x: 442, y: 660 };
const J: P = { x: 1294, y: 813 };
const TOQUE: P = { x: 1050, y: 918 };
const CAMPO = { x: 1420, y: 958, s: 62 };

const RAMO_A: [P, P, P, P] = [FORK, { x: 700, y: 548 }, { x: 1030, y: 604 }, J];
const RAMO_B: [P, P, P, P] = [FORK, { x: 726, y: 748 }, { x: 1030, y: 796 }, J];
const RAMO_C: [P, P, P, P] = [FORK, { x: 700, y: 900 }, { x: 950, y: 930 }, { x: 1420, y: 916 }];

const bez = (c: [P, P, P, P], u: number): P => {
  const m = 1 - u;
  const a = m * m * m;
  const b = 3 * m * m * u;
  const d = 3 * m * u * u;
  const e = u * u * u;
  return {
    x: a * c[0].x + b * c[1].x + d * c[2].x + e * c[3].x,
    y: a * c[0].y + b * c[1].y + d * c[2].y + e * c[3].y,
  };
};
const dOf = (c: [P, P, P, P]) =>
  `M ${c[0].x} ${c[0].y} C ${c[1].x} ${c[1].y}, ${c[2].x} ${c[2].y}, ${c[3].x} ${c[3].y}`;
const lerpC = (a: [P, P, P, P], b: [P, P, P, P], t: number): [P, P, P, P] =>
  [0, 1, 2, 3].map((i) => ({
    x: a[i].x + (b[i].x - a[i].x) * t,
    y: a[i].y + (b[i].y - a[i].y) * t,
  })) as [P, P, P, P];

const Cresce: React.FC<{
  d: string;
  t: number;
  cor: string;
  sw?: number;
  op?: number;
  glow?: boolean;
  dash?: string;
}> = ({ d, t, cor, sw = SW, op = 1, glow = false, dash }) => {
  if (t <= 0.004 || op <= 0.004) return null;
  const cortado = t < 0.999 ? { strokeDasharray: `${t} 1` } : dash ? { strokeDasharray: dash } : {};
  return (
    <g opacity={op} fill="none" strokeLinecap="round">
      {glow && <path d={d} pathLength={1} stroke={cor} strokeWidth={sw * 3.4} opacity={0.16} {...cortado} />}
      <path d={d} pathLength={1} stroke={cor} strokeWidth={sw} {...cortado} />
    </g>
  );
};

export const MotionTresSaidasDuasIguais: React.FC<TresSaidasDuasIguaisProps> = ({
  durF,
  impactFrame,
  fDecisao,
  fPressX,
  fSolido,
  fPressTique,
  fCancela,
  fTampa,
  fRegistra,
  fPulsoFinal,
  fadeOutF,
  scrimOp,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lin = (a: number, b: number, easing?: Parameters<typeof interpolate>[3] extends never ? never : any) =>
    interpolate(frame, [a, b], [0, 1], { ...clamp, ...(easing ? { easing } : {}) });

  const fade = fadeOutF > 0 ? interpolate(frame, [durF - fadeOutF, durF - 1], [1, 0], clamp) : 1;

  const rep = 1;
  const k = 1;
  const R = (x: number, y: number): P => ({ x: OX + (x - OX) * k, y: OY + (y - OY) * k });
  const szK = 1;

  const impMao = useImpact(frame, fps, impactFrame, { shake: 2.4, pulse: 0.1 });
  const impX = useImpact(frame, fps, fPressX, { shake: 4 });
  const impOk = useImpact(frame, fps, fPressTique, { shake: 4 });
  const shakeX = impMao.shakeX + impX.shakeX + impOk.shakeX;
  const shakeY = impMao.shakeY + impX.shakeY + impOk.shakeY;

  const maoEntra = lin(impactFrame - 10, impactFrame, SUCK);

  const desce = interpolate(
    frame,
    [fPressX - 12, fPressX, fPressX + 14, fPressTique - 12, fPressTique, durF],
    [0, 1, 0.12, 0.12, 1, 1],
    { ...clamp, easing: SNAP },
  );
  const vai = interpolate(frame, [fPressX + 8, fPressTique - 8], [0, 1], { ...clamp, easing: SUCK });
  const maoAlvo: P = {
    x: BT_X.x + (BT_OK.x - BT_X.x) * vai,
    y: BT_X.y - 118 + 96 * desce,
  };
  const maoSai = interpolate(frame, [fPressTique + 26, fPressTique + 42], [1, 0], clamp);
  const mao = R(
    maoAlvo.x - (1 - maoEntra) * 260,
    maoAlvo.y - (1 - maoEntra) * 330,
  );

  const incha = 1 + 0.14 * lin(impactFrame - 6, impactFrame, SNAP);
  const afundaX = 4 * interpolate(frame - fPressX, [0, 3, 12], [0, 1, 0], clamp);
  const afundaOk = 4 * interpolate(frame - fPressTique, [0, 3, 12], [0, 1, 0], clamp);
  const anelX = interpolate(frame - fPressX, [0, 16], [0, 1], clamp);
  const anelOk = interpolate(frame - fPressTique, [0, 16], [0, 1], clamp);

  const tDec = lin(fDecisao, fDecisao + 8, SNAP);
  const tTronco = lin(fDecisao + 3, fDecisao + 11);
  const tA = lin(fDecisao + 6, fDecisao + 26, SUCK);
  const tBdesenho = lin(fDecisao + 9, fDecisao + 29, SUCK);
  const respiro = Math.sin((frame / 46) * Math.PI * 2);

  const bViaja = lin(fPressX, fPressX + 18, SUCK);
  const tJ = fPressX + 18;
  const acendeA = lin(fPressX, fPressX + 8);
  const flashJ = interpolate(frame - tJ, [0, 1, 5], [0, 1, 0], clamp);
  const engrossa = frame >= tJ ? 1 : 0;

  const fuSolido = interpolate(frame, [0, fSolido - 1, fSolido + 6], [0.5, 0.5, 1], clamp);
  const cPulso = lin(fCancela, fCancela + 16, SUCK);
  const tToque = fCancela + 16;
  const implode = lin(tToque, tToque + 14, SUCK);
  const endireita = lin(tToque, tToque + 20, SUCK);
  const flashToque = interpolate(frame - tToque, [0, 1, 3], [0, 1, 0], clamp);
  const fuCor = frame >= tToque ? MORTO : KIN.cyan;
  const fuOp = fuSolido * interpolate(implode, [0, 1], [1, 0.55], clamp);

  const tC = lin(fPressTique, fPressTique + 20, SUCK);
  const cSegue = lin(fRegistra - 10, fRegistra, SUCK);
  const uC = 0.7 * cPulso + 0.3 * cSegue;
  const pulsoC = bez(RAMO_C, uC);
  const pulsoCOp = interpolate(
    frame,
    [tToque + 24, tToque + 34, fRegistra - 10, fRegistra - 4],
    [1, 0, 0, 1],
    clamp,
  );
  const mostraPulsoC = frame >= fCancela && frame < fRegistra + 3 && pulsoCOp > 0.01;

  const tTampa = lin(fTampa, fTampa + 14, SNAP);
  const clienteOp = interpolate(tTampa, [0, 1], [1, 0.25], clamp);

  const tCampo = lin(fRegistra - 16, fRegistra - 6, SNAP);
  const tLasca = lin(fRegistra, fRegistra + 6, SNAP);
  const ricoCampo = 2 * interpolate(frame - fRegistra, [0, 4, 10], [0, 1, 0], clamp);
  const glowCampo = interpolate(frame - fRegistra, [0, 10], [1, 0], clamp);

  const uFinal = lin(fPulsoFinal, fPulsoFinal + 18, SUCK);
  const mostraFinal = frame >= fPulsoFinal && frame < fPulsoFinal + 20;

  const US = [0.25, 0.48, 0.7, 0.92];
  const ciclo = frame % 68;
  const BEATS = [0, 10, 26, 48];

  const fuCurva = lerpC(FU, FU_RETA, endireita);
  const fuPts = US.map((u) => bez(fuCurva, u));

  const g = (p: P) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;

  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <Vignette color={KIN.cyan} />
      {scrimOp > 0.004 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(62% 54% at 50% 46%, rgba(7,9,14,${scrimOp * fade}) 38%, rgba(7,9,14,0) 78%)`,
          }}
        />
      )}
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px)`, opacity: fade }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <Cresce
            d={`M ${g(R(IA.x + IA.r * szK + 8, IA.y + 20))} L ${g(R(CX_AT.x - 8, CX_AT.y + 140))}`}
            t={Math.min(1, rep * 1.4)}
            cor={KIN.cyan}
            sw={SW}
            op={0.85}
            glow
          />
          <NoIa
            x={R(IA.x, IA.y).x}
            y={R(IA.x, IA.y).y}
            r={IA.r * szK}
            estado="acesa"
            t={Math.min(1, rep * 1.6 + 0.08)}
            bracoT={0.55}
            respiro={frame / 46}
            pulso={impMao.pulse * 0.5}
            sw={SW * 0.7}
          />

          {(() => {
            const a = R(CX_AT.x, CX_AT.y);
            const b = R(CX_AT.x + CX_AT.w, CX_AT.y + CX_AT.h);
            return (
              <g opacity={Math.min(1, rep * 1.6)}>
                <rect
                  x={a.x}
                  y={a.y}
                  width={b.x - a.x}
                  height={b.y - a.y}
                  rx={18 * szK}
                  fill={KIN.cyan}
                  fillOpacity={0.1}
                  stroke={KIN.cyan}
                  strokeWidth={SW}
                />
                <path
                  d={`M ${a.x + 14} ${a.y + 30 * szK} L ${b.x - 14} ${a.y + 30 * szK}`}
                  stroke={KIN.cyan}
                  strokeWidth={SW}
                  strokeLinecap="round"
                  opacity={0.75}
                />
              </g>
            );
          })()}
          <Avatar
            x={R(AV_AT.x, AV_AT.y).x}
            y={R(AV_AT.x, AV_AT.y).y}
            tam={AV_AT.tam * szK}
            estado="acesa"
            dono="humano"
            t={Math.min(1, rep * 1.5)}
            respiro={frame / 46}
            sw={SW}
          />

          {[
            { b: BT_X, cor: KIN.red, af: afundaX, anel: anelX, x: true },
            { b: BT_OK, cor: KIN.green, af: afundaOk, anel: anelOk, x: false },
          ].map((o, i) => {
            const c = R(o.b.x, o.b.y + o.af);
            const r = o.b.r * szK * incha;
            const q = r * 0.42;
            return (
              <g key={i} opacity={Math.min(1, rep * 1.6)}>
                {o.anel > 0.01 && o.anel < 0.999 && (
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={r * (1 + o.anel * 1.5)}
                    fill="none"
                    stroke={o.cor}
                    strokeWidth={SW * (1 - o.anel)}
                    opacity={1 - o.anel}
                  />
                )}
                <circle cx={c.x} cy={c.y} r={r} fill={o.cor} fillOpacity={0.12} stroke={o.cor} strokeWidth={SW} />
                {o.x ? (
                  <g stroke={o.cor} strokeWidth={SW} strokeLinecap="round">
                    <path d={`M ${c.x - q} ${c.y - q} L ${c.x + q} ${c.y + q}`} />
                    <path d={`M ${c.x + q} ${c.y - q} L ${c.x - q} ${c.y + q}`} />
                  </g>
                ) : (
                  <path
                    d={`M ${c.x - q} ${c.y} L ${c.x - q * 0.16} ${c.y + q * 0.82} L ${c.x + q} ${c.y - q * 0.8}`}
                    fill="none"
                    stroke={o.cor}
                    strokeWidth={SW}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </g>
            );
          })}

          {(() => {
            const a = R(CX_CL.x, CX_CL.y);
            const b = R(CX_CL.x + CX_CL.w, CX_CL.y + CX_CL.h);
            const cor = tTampa > 0.6 ? MORTO : KIN.cyan;
            return (
              <g opacity={Math.min(1, rep * 1.6) * clienteOp}>
                <rect
                  x={a.x}
                  y={a.y}
                  width={b.x - a.x}
                  height={b.y - a.y}
                  rx={18 * szK}
                  fill={cor}
                  fillOpacity={0.1 * (1 - tTampa * 0.6)}
                  stroke={cor}
                  strokeWidth={SW}
                />
                <g
                  transform={`rotate(${-9 * (1 - tTampa)} ${a.x + 14} ${
                    a.y + 30 * szK - 52 * szK * (1 - tTampa)
                  })`}
                >
                  <path
                    d={`M ${a.x + 14} ${a.y + 30 * szK - 52 * szK * (1 - tTampa)} L ${b.x - 14} ${
                      a.y + 30 * szK - 52 * szK * (1 - tTampa)
                    }`}
                    stroke={cor}
                    strokeWidth={SW * 1.25}
                    strokeLinecap="round"
                    opacity={0.5 + 0.45 * tTampa}
                  />
                </g>
              </g>
            );
          })()}
          <Avatar
            x={R(AV_CL.x, AV_CL.y).x}
            y={R(AV_CL.x, AV_CL.y).y}
            tam={AV_CL.tam * szK}
            estado={tTampa > 0.6 ? "silêncio" : "acesa"}
            dono="humano"
            t={Math.min(1, rep * 1.5)}
            respiro={frame / 46}
            op={clienteOp}
            sw={SW}
          />

          <Cresce
            d={dOf(lerpC(
              [R(FU[0].x, FU[0].y), R(FU[1].x, FU[1].y), R(FU[2].x, FU[2].y), R(FU[3].x, FU[3].y)],
              fuCurva,
              rep,
            ))}
            t={Math.min(1, rep * 1.4)}
            cor={fuCor}
            sw={SW + engrossa}
            op={fuOp}
            glow={frame < tToque}
          />
          {fuPts.map((p, i) => {
            const q = R(p.x, p.y);
            const bt = (ciclo - BEATS[i] + 68) % 68;
            const acende = frame < tToque ? interpolate(bt, [0, 2, 12], [0, 1, 0], clamp) : 0;
            const r = (9 + 7 * acende) * szK * (1 - implode);
            if (r < 0.4) return null;
            return (
              <g key={i} opacity={fuOp}>
                <circle cx={q.x} cy={q.y} r={r * 2.1} fill={fuCor} opacity={0.16 * acende} />
                <circle cx={q.x} cy={q.y} r={r} fill={fuCor} opacity={0.5 + 0.5 * acende} />
              </g>
            );
          })}

          {tDec > 0.01 && (
            <g opacity={Math.min(1, tDec * 1.6)}>
              {(() => {
                const s = interpolate(tDec, [0, 0.62, 1], [0.6, 1.08, 1], clamp) * (1 + 0.022 * respiro);
                const rx = DEC.rx * s;
                const ry = DEC.ry * s;
                return (
                  <>
                    <path
                      d={`M ${DEC.x} ${DEC.y - ry} L ${DEC.x + rx} ${DEC.y} L ${DEC.x} ${DEC.y + ry} L ${
                        DEC.x - rx
                      } ${DEC.y} Z`}
                      fill={KIN.cyan}
                      fillOpacity={0.14}
                      stroke={KIN.cyan}
                      strokeWidth={SW * 3.4}
                      strokeOpacity={0.16}
                    />
                    <path
                      d={`M ${DEC.x} ${DEC.y - ry} L ${DEC.x + rx} ${DEC.y} L ${DEC.x} ${DEC.y + ry} L ${
                        DEC.x - rx
                      } ${DEC.y} Z`}
                      fill="none"
                      stroke={KIN.cyan}
                      strokeWidth={SW}
                      strokeLinejoin="round"
                    />
                    <circle cx={DEC.x} cy={DEC.y} r={7} fill={KIN.cyan} />
                  </>
                );
              })()}
            </g>
          )}
          <Cresce
            d={`M ${DEC.x + DEC.rx} ${DEC.y} L ${FORK.x} ${FORK.y}`}
            t={tTronco}
            cor={KIN.cyan}
            op={0.9}
          />

          <Cresce d={dOf(RAMO_A)} t={tA} cor={KIN.cyan} op={0.16 + 0.84 * acendeA} glow={acendeA > 0.5} />
          <Cresce d={dOf(RAMO_B)} t={tBdesenho} cor={KIN.cyan} op={0.16} />
          <Cresce d={dOf(RAMO_B)} t={bViaja} cor={KIN.cyan} op={0.95} glow />
          <Cresce d={dOf(RAMO_C)} t={tC} cor={KIN.cyan} op={0.85} glow={cSegue > 0.02} />

          {bViaja > 0.01 && bViaja < 0.999 && (
            <circle cx={bez(RAMO_B, bViaja).x} cy={bez(RAMO_B, bViaja).y} r={11} fill={KIN.cyan} />
          )}
          {flashJ > 0.01 && (
            <circle cx={J.x} cy={J.y} r={16 + 34 * (1 - flashJ)} fill={KIN.paper} opacity={flashJ} />
          )}
          {mostraPulsoC && (
            <g opacity={pulsoCOp}>
              <circle cx={pulsoC.x} cy={pulsoC.y} r={24} fill={KIN.green} opacity={0.18} />
              <circle cx={pulsoC.x} cy={pulsoC.y} r={11} fill={KIN.green} />
            </g>
          )}
          {flashToque > 0.01 && (
            <circle cx={TOQUE.x} cy={TOQUE.y} r={14 + 26 * (1 - flashToque)} fill={KIN.red} opacity={flashToque} />
          )}

          {tCampo > 0.01 && (
            <g opacity={Math.min(1, tCampo * 1.6)}>
              {glowCampo > 0.01 && tLasca > 0.01 && (
                <rect
                  x={CAMPO.x - CAMPO.s / 2 - 8}
                  y={CAMPO.y - CAMPO.s / 2 - 8 + ricoCampo}
                  width={CAMPO.s + 16}
                  height={CAMPO.s + 16}
                  rx={16}
                  fill="none"
                  stroke={KIN.green}
                  strokeWidth={SW * 2.6}
                  opacity={0.3 * glowCampo}
                />
              )}
              <rect
                x={CAMPO.x - CAMPO.s / 2}
                y={CAMPO.y - CAMPO.s / 2 + ricoCampo}
                width={CAMPO.s}
                height={CAMPO.s}
                rx={10}
                fill={tLasca > 0.5 ? KIN.green : KIN.gold}
                fillOpacity={tLasca > 0.5 ? 0.14 : 0.05}
                stroke={tLasca > 0.5 ? KIN.green : KIN.gold}
                strokeWidth={SW}
              />
              {tLasca > 0.01 && (
                <path
                  d={`M ${CAMPO.x - 18} ${CAMPO.y + ricoCampo} L ${CAMPO.x - 3} ${
                    CAMPO.y + 15 + ricoCampo
                  } L ${CAMPO.x + 19} ${CAMPO.y - 16 + ricoCampo}`}
                  fill="none"
                  stroke={KIN.green}
                  strokeWidth={SW}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={1}
                  strokeDasharray={`${tLasca} 1`}
                />
              )}
            </g>
          )}

          {mostraFinal &&
            [RAMO_A, RAMO_B, RAMO_C].map((c, i) => {
              const p = bez(c, Math.min(1, uFinal));
              return (
                <g key={i}>
                  <circle cx={p.x} cy={p.y} r={26} fill={i === 2 ? KIN.green : KIN.cyan} opacity={0.16} />
                  <circle cx={p.x} cy={p.y} r={12} fill={i === 2 ? KIN.green : KIN.cyan} />
                </g>
              );
            })}

          {maoEntra > 0.01 && maoSai > 0.01 && (
            <g
              opacity={Math.min(1, maoEntra * 1.6) * maoSai}
              transform={`translate(${mao.x} ${mao.y - (1 - maoSai) * 110}) scale(${szK})`}
              fill="none"
              stroke={KIN.gold}
              strokeWidth={SW}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M 0 0 L 0 -54" />
              <path d="M -26 -144 h 52 a 22 22 0 0 1 22 22 v 44 a 22 22 0 0 1 -22 22 h -52 a 22 22 0 0 1 -22 -22 v -44 a 22 22 0 0 1 22 -22 z" />
              <path d="M -48 -106 h -20 a 15 15 0 0 0 0 30 h 20" />
              <path d="M -16 -78 v 20 M 15 -78 v 20" opacity={0.55} />
            </g>
          )}
        </svg>
      </AbsoluteFill>
      <Flash opacity={impMao.flash * 0.35 * fade} color={KIN.cyan} at="53% 25%" />
      <Flash opacity={impX.flash * 0.9 * fade} color={KIN.red} at="50% 29%" />
      <Flash opacity={impOk.flash * 0.9 * fade} color={KIN.green} at="57% 29%" />
    </AbsoluteFill>
  );
};

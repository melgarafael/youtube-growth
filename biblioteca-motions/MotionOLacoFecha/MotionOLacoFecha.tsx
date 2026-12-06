import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, SNAP, SUCK, useImpact } from "./fx";

const JAN = { w: 356, h: 250, cab: 34 } as const;

const L = { x: 500, y: 630 } as const;

const R = { x: 964, y: 630 } as const;

const Lx1 = L.x + JAN.w;
const Ly1 = L.y + JAN.h;
const Rx1 = R.x + JAN.w;
const Ry1 = R.y + JAN.h;

const PA = { x: Lx1, y: 720 };
const PB = { x: R.x, y: 720 };
const PC = { x: 1180, y: Ry1 };
const PD = { x: 640, y: Ly1 };
const YV = 922;

const IDA: Pt[] = [PA, PB];

const VOLTA: Pt[] = [PC, { x: PC.x, y: YV }, { x: PD.x, y: YV }, PD];

const CIRCUITO: Pt[] = [
  PA,
  PB,
  { x: R.x, y: Ry1 },
  PC,
  { x: PC.x, y: YV },
  { x: PD.x, y: YV },
  PD,
  { x: Lx1, y: Ly1 },
  PA,
];

type Pt = { x: number; y: number };

const d = (a: Pt, b: Pt) => Math.hypot(b.x - a.x, b.y - a.y);
const poly = (p: Pt[]) => p.map((q, i) => `${i ? "L" : "M"} ${q.x} ${q.y}`).join(" ");

const acum = (p: Pt[]) => {
  const out = [0];
  for (let i = 1; i < p.length; i++) out.push(out[i - 1] + d(p[i - 1], p[i]));
  return out;
};
const LEN_IDA = acum(IDA);
const LEN_VOLTA = acum(VOLTA);
const LEN_CIRC = acum(CIRCUITO);

const andar = (p: Pt[], ac: number[], s: number): Pt => {
  const tot = ac[ac.length - 1];
  const u = ((s % tot) + tot) % tot;
  let i = 1;
  while (i < ac.length - 1 && ac[i] < u) i++;
  const t = (u - ac[i - 1]) / Math.max(1e-6, ac[i] - ac[i - 1]);
  return { x: p[i - 1].x + (p[i].x - p[i - 1].x) * t, y: p[i - 1].y + (p[i].y - p[i - 1].y) * t };
};

const prefixo = (p: Pt[], ac: number[], s: number) => {
  const pts: Pt[] = [p[0]];
  for (let i = 1; i < p.length; i++) {
    if (ac[i] <= s) pts.push(p[i]);
    else {
      const t = (s - ac[i - 1]) / Math.max(1e-6, ac[i] - ac[i - 1]);
      if (t > 0) pts.push({ x: p[i - 1].x + (p[i].x - p[i - 1].x) * t, y: p[i - 1].y + (p[i].y - p[i - 1].y) * t });
      break;
    }
  }
  return pts;
};

const colX = (x: number, i: number) => x + (JAN.w / 3) * i;

const CHIPS = [
  { lado: "fora" as const, x: colX(R.x, 1) + 9, y: 690, f: 46 },
  { lado: "dele" as const, x: colX(L.x, 0) + 9, y: 704, f: 51 },
  { lado: "fora" as const, x: colX(R.x, 0) + 9, y: 786, f: 55 },
  { lado: "dele" as const, x: colX(L.x, 2) + 9, y: 782, f: 59 },
];
const CHIP = { w: 100, h: 58 } as const;

export const oLacoFechaSchema = z.object({
  durF: z.number().int().default(69),

  impactFrame: z.number().int().default(43),
  transparent: z.boolean().default(true),
  zonaX: z.number().default(420),
  zonaY: z.number().default(560),

  recuoF: z.number().int().default(6),
  entraF: z.number().int().default(5),
  foraF: z.number().int().default(12),
  travaF: z.number().int().default(23),
  voltaF: z.number().int().default(37),
  pulsoVoltaF: z.number().int().default(20),
  fadeOutF: z.number().int().default(7),

  escInicial: z.number().default(1.25),
  cxInicial: z.number().default(910),

  corDele: z.string().default(KIN.gold),
  corFora: z.string().default(KIN.paper),
  corPulso: z.string().default(KIN.cyan),

  painelOp: z.number().default(0.94),
  auraOp: z.number().default(0.55),

  pesoFora: z.number().default(0.9),
  sw: z.number().default(3),
  swFio: z.number().default(4),
  shakePx: z.number().default(3),
  respiroHz: z.number().default(0.6),
});
export type OLacoFechaProps = z.infer<typeof oLacoFechaSchema>;
export const oLacoFechaDefaults: OLacoFechaProps = oLacoFechaSchema.parse({});

export const calculateMetadata = ({ props }: { props: OLacoFechaProps }) => ({
  durationInFrames: Math.max(1, Math.round(props.durF ?? 69)),
});

const Janela: React.FC<{
  x: number;
  y: number;
  cor: string;
  sw: number;
  painelOp: number;

  peso: number;

  brilho: number;
}> = ({ x, y, cor, sw, painelOp, peso, brilho }) => {
  const cols = [1, 2].map((i) => colX(x, i));
  const horas = [1, 2, 3, 4].map((i) => y + JAN.cab + ((JAN.h - JAN.cab) / 5) * i);
  return (
    <g>
      <rect x={x} y={y} width={JAN.w} height={JAN.h} rx={14} fill="rgb(7,9,14)" fillOpacity={painelOp} />
      <rect x={x} y={y} width={JAN.w} height={JAN.cab} rx={14} fill={cor} fillOpacity={0.1 * peso} />
      <rect x={x} y={y + JAN.cab - 14} width={JAN.w} height={14} fill={cor} fillOpacity={0.1 * peso} />
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={colX(x, i) + JAN.w / 6 - 24}
          y={y + JAN.cab / 2 - 5}
          width={48}
          height={10}
          rx={5}
          fill={cor}
          fillOpacity={0.5 * peso}
        />
      ))}
      <g stroke={cor} strokeWidth={1.6} opacity={0.34 * peso}>
        {cols.map((cx, i) => (
          <line key={`c${i}`} x1={cx} y1={y + JAN.cab} x2={cx} y2={y + JAN.h} />
        ))}
        {horas.map((hy, i) => (
          <line key={`h${i}`} x1={x} y1={hy} x2={x + JAN.w} y2={hy} />
        ))}
      </g>
      <g fill="none" stroke={cor} strokeWidth={sw} opacity={0.92 * peso}>
        <rect x={x} y={y} width={JAN.w} height={JAN.h} rx={14} />
        <line x1={x} y1={y + JAN.cab} x2={x + JAN.w} y2={y + JAN.cab} />
      </g>
      {brilho > 0.01 && (
        <rect
          x={x}
          y={y}
          width={JAN.w}
          height={JAN.h}
          rx={14}
          fill="none"
          stroke={KIN.cyan}
          strokeWidth={sw + 1.5}
          opacity={brilho * 0.85}
          filter="url(#lfGlow)"
        />
      )}
    </g>
  );
};

const Compromisso: React.FC<{ x: number; y: number; cor: string; t: number }> = ({ x, y, cor, t }) => {
  if (t <= 0.004) return null;
  const esc = interpolate(t, [0, 0.6, 1], [0.45, 1.08, 1], { ...clamp, easing: SNAP });
  const cx = x + CHIP.w / 2;
  const cy = y + CHIP.h / 2;
  return (
    <g opacity={Math.min(1, t * 2.2)} transform={`translate(${cx} ${cy}) scale(${esc}) translate(${-cx} ${-cy})`}>
      <rect x={x} y={y} width={CHIP.w} height={CHIP.h} rx={8} fill={cor} fillOpacity={0.82} />
      <rect x={x} y={y} width={6} height={CHIP.h} rx={3} fill={KIN.cyan} />
      <rect x={x} y={y} width={CHIP.w} height={CHIP.h} rx={8} fill="none" stroke={cor} strokeWidth={2} />
    </g>
  );
};

const Fagulhas: React.FC<{ at: Pt; k: number }> = ({ at, k }) => {
  if (k <= 0.01) return null;
  return (
    <g>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 + 0.4;
        const dist = 18 + k * (54 + (i % 3) * 20);
        return (
          <circle
            key={i}
            cx={at.x + Math.cos(a) * dist}
            cy={at.y + Math.sin(a) * dist * 0.7}
            r={4.2 * (1 - k * 0.55)}
            fill={i % 2 ? KIN.cyan : KIN.gold}
            opacity={interpolate(k, [0, 0.15, 1], [0, 1, 0], clamp)}
          />
        );
      })}
    </g>
  );
};

export const MotionOLacoFecha: React.FC<OLacoFechaProps> = ({
  durF,
  impactFrame,
  zonaX,
  zonaY,
  recuoF,
  entraF,
  foraF,
  travaF,
  voltaF,
  pulsoVoltaF,
  fadeOutF,
  escInicial,
  cxInicial,
  corDele,
  corFora,
  corPulso,
  painelOp,
  auraOp,
  pesoFora,
  sw,
  swFio,
  shakePx,
  respiroHz,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(f, fps, impactFrame, {
    shake: shakePx,
    pulse: 0.05,
  });

  const fade = interpolate(f, [durF - fadeOutF, durF - 1], [1, 0], clamp);

  const entra = interpolate(f, [0, entraF], [0, 1], clamp);
  const op = entra * fade;
  if (op <= 0.004) return null;

  const esc = interpolate(f, [0, recuoF], [escInicial, 1], { ...clamp, easing: SUCK });
  const cxNow = interpolate(f, [0, recuoF], [cxInicial, L.x + JAN.w / 2], { ...clamp, easing: SUCK });
  const cyL = L.y + JAN.h / 2;
  const recuo = `translate(${cxNow} ${cyL}) scale(${esc}) translate(${-(L.x + JAN.w / 2)} ${-cyL})`;
  const respiro = 1 + Math.sin((f / fps) * respiroHz * Math.PI * 2) * 0.004;

  const tFora = interpolate(f, [foraF, foraF + 9], [0, 1], { ...clamp, easing: SNAP });
  const escFora = interpolate(tFora, [0, 1], [0.66, 1]);
  const cxR = R.x + JAN.w / 2;
  const cyR = R.y + JAN.h / 2;

  const totIda = LEN_IDA[LEN_IDA.length - 1];
  const sIda = interpolate(f, [foraF, travaF], [0, totIda], { ...clamp, easing: SUCK });
  const pIda = andar(IDA, LEN_IDA, Math.min(sIda, totIda - 0.01));
  const idaViva = f >= foraF && sIda > 1;
  const travado = f >= travaF;
  const snapTrava = interpolate(f - travaF, [0, 3, 9], [0, 1, 0], clamp);

  const totVolta = LEN_VOLTA[LEN_VOLTA.length - 1];
  const sVolta = interpolate(f, [voltaF, impactFrame], [0, totVolta], { ...clamp, easing: SUCK });
  const pVolta = andar(VOLTA, LEN_VOLTA, Math.min(sVolta, totVolta - 0.01));
  const voltaViva = f >= voltaF && sVolta > 1;
  const fechado = f >= impactFrame;

  const maoUnica =
    f >= travaF && f < impactFrame
      ? [0, 1].map((i) => {
          const t = (((f - travaF) / 9 + i * 0.5) % 1 + 1) % 1;
          return { p: andar(IDA, LEN_IDA, t * (totIda - 0.01)), op: Math.sin(t * Math.PI) };
        })
      : [];

  const totCirc = LEN_CIRC[LEN_CIRC.length - 1];
  const sPulso = ((f - impactFrame) / pulsoVoltaF) * totCirc;
  const pPulso = fechado ? andar(CIRCUITO, LEN_CIRC, sPulso) : null;

  const volta01 = fechado ? (sPulso % totCirc) / totCirc : 0;
  const naFora = volta01 > LEN_CIRC[1] / totCirc && volta01 < LEN_CIRC[3] / totCirc;
  const naDele = volta01 > LEN_CIRC[6] / totCirc;
  const brilhoFora = naFora ? 0.9 : 0.22 * (fechado ? 1 : 0);
  const brilhoDele = naDele ? 0.9 : 0.22 * (fechado ? 1 : 0);

  const kFag = interpolate(f - impactFrame, [0, 16], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: "transparent" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <filter id="lfGlow" filterUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
            <feGaussianBlur stdDeviation={5} result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="lfAura" filterUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
            <feGaussianBlur stdDeviation={26} />
          </filter>
          <filter id="lfHalo" filterUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
            <feGaussianBlur stdDeviation={11} />
          </filter>
          <clipPath id="lfZona">
            <rect x={zonaX + 4} y={zonaY + 4} width={1400 - zonaX - 8} height={980 - zonaY - 8} />
          </clipPath>
          <radialGradient id="lfFlash">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
            <stop offset="45%" stopColor={corPulso} stopOpacity={0.6} />
            <stop offset="100%" stopColor={corPulso} stopOpacity={0} />
          </radialGradient>
          <linearGradient id="lfRastro" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={corPulso} stopOpacity={0} />
            <stop offset="100%" stopColor={corPulso} stopOpacity={0.8} />
          </linearGradient>
        </defs>

        <g opacity={op} clipPath="url(#lfZona)" transform={`translate(${shakeX} ${shakeY})`}>
          <g filter="url(#lfAura)" opacity={auraOp}>
            <rect
              x={L.x - 10}
              y={L.y - 10}
              width={JAN.w + 20}
              height={JAN.h + 20}
              rx={26}
              fill="rgb(7,9,14)"
              transform={recuo}
            />
            {tFora > 0.01 && (
              <rect
                x={R.x - 10}
                y={R.y - 10}
                width={JAN.w + 20}
                height={JAN.h + 20}
                rx={26}
                fill="rgb(7,9,14)"
                opacity={tFora}
              />
            )}
            {(idaViva || voltaViva) && (
              <g fill="none" stroke="rgb(7,9,14)" strokeWidth={30} strokeLinecap="round" strokeLinejoin="round">
                {idaViva && <path d={poly(prefixo(IDA, LEN_IDA, sIda))} />}
                {voltaViva && <path d={poly(prefixo(VOLTA, LEN_VOLTA, sVolta))} />}
              </g>
            )}
          </g>

          {(idaViva || voltaViva) && (
            <g
              filter="url(#lfHalo)"
              fill="none"
              stroke="rgb(7,9,14)"
              strokeWidth={16}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.95}
            >
              {idaViva && <path d={poly(prefixo(IDA, LEN_IDA, sIda))} />}
              {voltaViva && <path d={poly(prefixo(VOLTA, LEN_VOLTA, sVolta))} />}
            </g>
          )}

          <g transform={recuo}>
            <g transform={`translate(${L.x + JAN.w / 2} ${cyL}) scale(${respiro * (1 + pulse * 0.35)}) translate(${-(L.x + JAN.w / 2)} ${-cyL})`}>
              <Janela
                x={L.x}
                y={L.y}
                cor={corDele}
                sw={sw}
                painelOp={painelOp}
                peso={1}
                brilho={brilhoDele}
              />
              {CHIPS.filter((c) => c.lado === "dele").map((c, i) => (
                <Compromisso
                  key={i}
                  x={c.x}
                  y={c.y}
                  cor={corDele}
                  t={interpolate(f, [c.f, c.f + 7], [0, 1], clamp)}
                />
              ))}
            </g>
          </g>

          {tFora > 0.01 && (
            <g
              opacity={Math.min(1, tFora * 1.6)}
              transform={`translate(${cxR} ${cyR}) scale(${escFora}) translate(${-cxR} ${-cyR})`}
            >
              <Janela
                x={R.x}
                y={R.y}
                cor={corFora}
                sw={sw}
                painelOp={painelOp}
                peso={pesoFora}
                brilho={brilhoFora}
              />
              {CHIPS.filter((c) => c.lado === "fora").map((c, i) => (
                <Compromisso
                  key={i}
                  x={c.x}
                  y={c.y}
                  cor={corFora}
                  t={interpolate(f, [c.f, c.f + 7], [0, 1], clamp)}
                />
              ))}
            </g>
          )}

          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {idaViva && (
              <path d={poly(prefixo(IDA, LEN_IDA, sIda))} stroke={corPulso} strokeWidth={swFio} opacity={0.95} filter="url(#lfGlow)" />
            )}
            {voltaViva && (
              <path d={poly(prefixo(VOLTA, LEN_VOLTA, sVolta))} stroke={corPulso} strokeWidth={swFio} opacity={0.95} filter="url(#lfGlow)" />
            )}
          </g>

          {idaViva && !travado && <Ponta p={pIda} cor={corPulso} ang={0} />}
          {voltaViva && !fechado && (
            <Ponta p={pVolta} cor={corPulso} ang={sVolta < 40 ? 90 : sVolta < totVolta - 40 ? 180 : 270} />
          )}

          <Porta p={PA} cor={corDele} on={idaViva ? 1 : 0} />
          <Porta p={PB} cor={corFora} on={travado ? 1 : 0} k={snapTrava} />
          <Porta p={PC} cor={corFora} on={voltaViva ? 1 : 0} />
          <Porta p={PD} cor={corDele} on={fechado ? 1 : 0} k={interpolate(f - impactFrame, [0, 3, 14], [0, 1, 0], clamp)} />

          {maoUnica.map((g, i) => (
            <g key={i} opacity={g.op}>
              <circle cx={g.p.x} cy={g.p.y} r={12} fill={corPulso} opacity={0.22} />
              <circle cx={g.p.x} cy={g.p.y} r={5} fill={corPulso} filter="url(#lfGlow)" />
            </g>
          ))}

          {pPulso && (
            <g>
              <circle cx={pPulso.x} cy={pPulso.y} r={17} fill={corPulso} opacity={0.2} />
              <circle cx={pPulso.x} cy={pPulso.y} r={7.5} fill={corPulso} filter="url(#lfGlow)" />
            </g>
          )}

          {flash > 0.01 && (
            <circle cx={PD.x} cy={PD.y} r={92} fill="url(#lfFlash)" opacity={flash * 2.1} style={{ mixBlendMode: "screen" }} />
          )}
          {fechado && kFag < 1 && <Fagulhas at={PD} k={kFag} />}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const Ponta: React.FC<{ p: Pt; cor: string; ang: number }> = ({ p, cor, ang }) => (
  <g transform={`translate(${p.x} ${p.y}) rotate(${ang})`}>
    <rect x={-58} y={-4.5} width={58} height={9} rx={4.5} fill="url(#lfRastro)" />
    <circle cx={0} cy={0} r={16} fill={cor} opacity={0.22} />
    <circle cx={0} cy={0} r={7} fill={cor} filter="url(#lfGlow)" />
  </g>
);

const Porta: React.FC<{ p: Pt; cor: string; on: number; k?: number }> = ({ p, cor, on, k = 0 }) => {
  if (on <= 0.01 && k <= 0.01) return null;
  return (
  <g opacity={Math.max(on, k)}>
    <rect x={p.x - 9} y={p.y - 9} width={18} height={18} rx={4} fill="rgb(7,9,14)" />
    <rect
      x={p.x - 9}
      y={p.y - 9}
      width={18}
      height={18}
      rx={4}
      fill={on > 0.5 ? KIN.cyan : "none"}
      fillOpacity={0.9}
      stroke={cor}
      strokeWidth={2.5}
    />
    {k > 0.01 && (
      <circle
        cx={p.x}
        cy={p.y}
        r={interpolate(k, [0, 1], [46, 12], clamp)}
        fill="none"
        stroke={KIN.cyan}
        strokeWidth={3}
        opacity={k * 0.9}
      />
    )}
  </g>
  );
};

export default MotionOLacoFecha;

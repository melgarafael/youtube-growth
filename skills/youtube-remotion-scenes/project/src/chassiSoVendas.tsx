import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { clamp, GlowDefs, KIN, SUCK, SNAP, PISO, useImpact, Flash } from "./fx";
import { Glifo } from "./glifosV2";
import { z } from "zod";

export const CS = {
  w: 190,
  h: 330,

  carc: { x: 6, y: 8, w: 178, h: 296, ch: 10 },

  trilho: { y: 316, x0: 6, x1: 184 },

  bus: { x: 95, y0: 16, y1: 306 },

  faixa: { x: 18, w: 154, y0: 24, y1: 296, gap: 6 },
} as const;

export type Baia = { x: number; y: number; w: number; h: number };

export const baiasEm = (n: number): Baia[] => {
  const { x, w, y0, y1, gap } = CS.faixa;
  const h = (y1 - y0 - gap * (n - 1)) / n;
  return Array.from({ length: n }, (_, i) => ({ x, y: y0 + i * (h + gap), w, h }));
};

export const centroBaia = (i: number, n: number) => {
  const b = baiasEm(n)[Math.max(0, Math.min(n - 1, i))]!;
  return { x: b.x + b.w / 2, y: b.y + b.h / 2 };
};

export type Pose = { cx: number; cy: number; escala: number; rot: number };

export const emZona = (
  r: { x: number; y: number; w: number; h: number },
  rot: 0 | -90 = 0,
  folga = 16,
): Pose => {
  const lw = rot === 0 ? CS.w : CS.h;
  const lh = rot === 0 ? CS.h : CS.w;
  const escala = Math.min((r.w - 2 * folga) / lw, (r.h - 2 * folga) / lh);
  return { cx: r.x + r.w / 2, cy: r.y + r.h / 2, escala, rot };
};

export const mover = (p: Pose, cx: number, cy: number): Pose => ({ ...p, cx, cy });

export const POSE_BERCO: Pose = { cx: 1612 + CS.w / 2, cy: 40 + CS.h / 2, escala: 1, rot: 0 };

export const POSE_CANTO: Pose = emZona({ x: 1600, y: 16, w: 300, h: 314 }, -90);

export const POSE_BANDA: Pose = emZona({ x: 0, y: 0, w: 620, h: 200 }, -90);

export const POSE_CENTRO: Pose = { cx: 960, cy: 540, escala: 1300 / CS.h, rot: -90 };
export const POSE_FULL = POSE_CENTRO;

export const transf = (p: Pose) =>
  `translate(${p.cx} ${p.cy}) rotate(${p.rot}) scale(${p.escala}) translate(${-CS.w / 2} ${-CS.h / 2})`;

export const entrePoses = (a: Pose, b: Pose, t: number): Pose => ({
  cx: a.cx + (b.cx - a.cx) * t,
  cy: a.cy + (b.cy - a.cy) * t,
  escala: a.escala + (b.escala - a.escala) * t,
  rot: a.rot + (b.rot - a.rot) * t,
});

export const swDaPose = (p: Pose, telaPx = 2.6) =>
  Math.max(0.45, Math.min(7, telaPx / Math.max(0.01, p.escala)));

export const paraTela = (p: Pose, q: { x: number; y: number }) => {
  const vx = (q.x - CS.w / 2) * p.escala;
  const vy = (q.y - CS.h / 2) * p.escala;
  const a = (p.rot * Math.PI) / 180;
  return { x: p.cx + vx * Math.cos(a) - vy * Math.sin(a), y: p.cy + vx * Math.sin(a) + vy * Math.cos(a) };
};

export const RESPIRO_HZ = 0.6;
export const respiro = (frame: number, fps: number, amp = 0.02, on = true) =>
  on ? 1 + amp * Math.sin((2 * Math.PI * RESPIRO_HZ * frame) / fps) : 1;

export type EstadoBaia =
  | "vazia"
  | "acesa"
  | "selada"
  | "crua"
  | "fechada"
  | "marcada"
  | "resolvida";

const CORES: Record<EstadoBaia, string> = {
  vazia: KIN.gold,
  acesa: KIN.gold,
  selada: KIN.gold,
  crua: KIN.gold,
  fechada: KIN.gold,
  marcada: KIN.cyan,
  resolvida: KIN.green,
};

const chanfro = (x: number, y: number, w: number, h: number, cRaw: number) => {
  const c = Math.max(0, Math.min(cRaw, w / 2, h / 2));
  return (
    `M${x + c} ${y}H${x + w - c}L${x + w} ${y + c}V${y + h - c}L${x + w - c} ${y + h}` +
    `H${x + c}L${x} ${y + h - c}V${y + c}Z`
  );
};

export type BaiaProps = {
  baia: Baia;
  estado: EstadoBaia;

  acende?: number;

  glifo?: string;
  sw: number;
  glowId?: string;
  op?: number;
};

export const BaiaPeca: React.FC<BaiaProps> = ({
  baia,
  estado,
  acende = 1,
  glifo = "",
  sw,
  glowId,
  op = 1,
}) => {
  const { x, y, w, h } = baia;
  const cor = CORES[estado];
  const t = Math.max(0, Math.min(1, acende));
  const tracejado = estado === "vazia" || estado === "crua";
  const contorno = estado === "vazia" ? 0.3 * op : op;

  const d =
    estado === "crua"
      ? `M${x + w} ${y}H${x}V${y + h}H${x + w}`
      : chanfro(x, y, w, h, Math.min(6, h / 3));
  const preenche = estado === "acesa" || estado === "resolvida" || estado === "selada";
  const gl = glowId ? `url(#${glowId})` : undefined;
  return (
    <g opacity={op}>
      {preenche && t > 0.02 ? (
        <rect
          x={x + w - w * t}
          y={y}
          width={w * t}
          height={h}
          fill={cor}
          opacity={0.13 * op}
        />
      ) : null}
      <path
        d={d}
        fill="none"
        stroke={cor}
        strokeWidth={sw}
        strokeDasharray={tracejado ? `${sw * 2.6} ${sw * 2.2}` : undefined}
        strokeLinejoin="round"
        opacity={contorno}
      />
      {glifo && preenche && t > 0.3 ? (
        <Glifo
          nome={glifo}
          cor={cor}
          tam={Math.min(h * 0.72, w * 0.2)}
          x={x + h * 0.55}
          y={y + h / 2}
          peso={2.2}
          opacidade={interpolate(t, [0.3, 0.75], [0, op], clamp)}
          filtro={gl}
        />
      ) : null}
      {preenche && t > 0.6 ? (
        <circle cx={x + w - h * 0.42} cy={y + h / 2} r={Math.max(1.6, h * 0.11)} fill={cor} filter={gl} />
      ) : null}
      {estado === "selada" ? (
        <Glifo nome="lacre" cor={KIN.green} tam={h * 0.62} x={x + w - h * 0.42} y={y + h / 2} peso={2.4} opacidade={op} />
      ) : null}
      {estado === "marcada" ? (
        <path
          d={`M${x + w * 0.12} ${y - sw * 1.6}h${w * 0.76}M${x + w * 0.12} ${y - sw * 1.6}v${sw * 3}M${x + w * 0.88} ${y - sw * 1.6}v${sw * 3}`}
          stroke={KIN.cyan}
          strokeWidth={sw}
          fill="none"
          opacity={op}
        />
      ) : null}
      {estado === "fechada" ? (
        <g opacity={op}>
          {[0, 1, 2, 3].map((k) => (
            <line
              key={k}
              x1={x + sw}
              x2={x + w - sw}
              y1={y + (h / 4) * (k + 0.5)}
              y2={y + (h / 4) * (k + 0.5)}
              stroke={KIN.gold}
              strokeWidth={sw * 1.1}
              opacity={0.5}
            />
          ))}
        </g>
      ) : null}
    </g>
  );
};

export type ChassiProps = {
  pose: Pose;

  estados: EstadoBaia[];

  acende?: number[];

  glifos?: string[];

  nasce?: number;

  paredes?: number;

  trilhoOn?: number;

  busOn?: number;

  pulsos?: number[];

  pulse?: number;
  respiroOn?: boolean;

  op?: number;
  telaPx?: number;
  glowId?: string;
};

export const Chassi: React.FC<ChassiProps> = ({
  pose,
  estados,
  acende,
  glifos,
  nasce = 1,
  paredes = 1,
  trilhoOn = 1,
  busOn = 1,
  pulsos = [],
  pulse = 0,
  respiroOn = true,
  op = 1,
  telaPx = 2.6,
  glowId = "csvGlow",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = Math.max(1, estados.length);
  const baias = baiasEm(n);
  const sw = swDaPose(pose, telaPx);
  const resp = respiro(frame, fps, 0.02, respiroOn) * (1 + pulse);
  const c = CS.carc;

  const gh = interpolate(nasce, [0, 1], [0, c.h], { ...clamp, easing: SUCK });
  const gy = c.y + (c.h - gh);
  const gl = `url(#${glowId})`;
  if (op <= 0.004) return null;
  return (
    <g transform={transf(pose)} opacity={op}>
      <g transform={`translate(${CS.w / 2} ${CS.h / 2}) scale(${resp}) translate(${-CS.w / 2} ${-CS.h / 2})`}>
        {trilhoOn > 0.01 ? (
          <line
            x1={CS.trilho.x0}
            x2={CS.trilho.x0 + (CS.trilho.x1 - CS.trilho.x0) * Math.min(1, trilhoOn)}
            y1={CS.trilho.y}
            y2={CS.trilho.y}
            stroke={KIN.gold}
            strokeWidth={sw * 1.2}
            strokeLinecap="round"
            filter={gl}
          />
        ) : null}
        {nasce > 0.02 ? (
          <>
            <path d={chanfro(c.x, gy, c.w, gh, c.ch)} fill={KIN.gold} opacity={0.045} />
            <path
              d={chanfro(c.x, gy, c.w, gh, c.ch)}
              fill="none"
              stroke={KIN.gold}
              strokeWidth={sw * 2.6}
              opacity={0.14}
              strokeLinejoin="round"
            />
            <path
              d={chanfro(c.x, gy, c.w, gh, c.ch)}
              fill="none"
              stroke={KIN.gold}
              strokeWidth={sw * 1.15}
              strokeLinejoin="round"
            />
          </>
        ) : null}
        {busOn > 0.01 ? (
          <>
            <line
              x1={CS.bus.x}
              x2={CS.bus.x}
              y1={CS.bus.y0}
              y2={CS.bus.y0 + (CS.bus.y1 - CS.bus.y0) * Math.min(1, busOn)}
              stroke={KIN.cyan}
              strokeWidth={sw * 0.85}
              opacity={0.55}
            />
            {pulsos.map((t, i) => (
              <circle
                key={i}
                cx={CS.bus.x}
                cy={CS.bus.y0 + (CS.bus.y1 - CS.bus.y0) * Math.max(0, Math.min(1, t))}
                r={sw * 1.7}
                fill={KIN.cyan}
                filter={gl}
              />
            ))}
          </>
        ) : null}
        {paredes > 0.02
          ? baias.slice(1).map((b, i) => (
              <line
                key={i}
                x1={c.x + sw}
                x2={c.x + sw + (c.w - 2 * sw) * Math.min(1, paredes)}
                y1={b.y - CS.faixa.gap / 2}
                y2={b.y - CS.faixa.gap / 2}
                stroke={KIN.gold}
                strokeWidth={sw * 0.7}
                opacity={0.35}
              />
            ))
          : null}
        {paredes > 0.02
          ? baias.map((b, i) => (
              <BaiaPeca
                key={i}
                baia={b}
                estado={estados[i] ?? "vazia"}
                acende={acende?.[i] ?? 1}
                glifo={glifos?.[i] ?? ""}
                sw={sw}
                glowId={glowId}
              />
            ))
          : null}
      </g>
    </g>
  );
};

export const Fantasmas: React.FC<{
  pose: Pose;

  vida: number[];
  passo?: number;
  telaPx?: number;
}> = ({ pose, vida, passo = 10, telaPx = 2.6 }) => {
  const sw = swDaPose(pose, telaPx);
  const c = CS.carc;
  return (
    <>
      {vida.map((v, i) => {
        if (v <= 0.01) return null;
        const idade = i / Math.max(1, vida.length - 1);
        const p = { ...pose, cx: pose.cx + passo * (i + 1) * pose.escala, cy: pose.cy + passo * (i + 1) * pose.escala };
        const ch = idade > 0.7 ? 0 : c.ch * (1 - idade);
        return (
          <g key={i} transform={transf(p)} opacity={interpolate(idade, [0, 1], [0.3, 0.08], clamp) * v}>
            <path
              d={chanfro(c.x, c.y, c.w, c.h, ch)}
              fill="none"
              stroke={KIN.gold}
              strokeWidth={sw * (1 - idade * 0.6)}
              strokeLinejoin="round"
            />
            {idade < 0.55 ? (
              <line x1={CS.trilho.x0} x2={CS.trilho.x1} y1={CS.trilho.y} y2={CS.trilho.y} stroke={KIN.gold} strokeWidth={sw * 0.8} />
            ) : null}
          </g>
        );
      })}
    </>
  );
};

export const Etiqueta: React.FC<{
  texto?: string;
  x: number;
  y: number;
  cor?: string;
  corpo?: number;
  op?: number;
}> = ({ texto = "", x, y, cor = KIN.gold, corpo = 32, op = 1 }) => {
  if (!texto) return null;
  const px = Math.max(PISO, corpo);
  return (
    <text
      x={x}
      y={y}
      fill={cor}
      opacity={op}
      fontSize={px}
      fontFamily="Inter, system-ui, sans-serif"
      fontWeight={700}
      textAnchor="middle"
      dominantBaseline="middle"
      style={{ paintOrder: "stroke", stroke: "rgba(7,9,14,0.85)", strokeWidth: 5 }}
    >
      {texto}
    </text>
  );
};

export function verificarGeometria(): string[] {
  const p: string[] = [];
  for (const n of [5, 6]) {
    const b = baiasEm(n);
    if (b.length !== n) p.push(`baiasEm(${n}) devolveu ${b.length}`);
    const ult = b[n - 1]!;
    if (ult.y + ult.h > CS.faixa.y1 + 0.01) p.push(`baias de n=${n} passam da faixa útil`);
    if (b[0]!.y < CS.faixa.y0 - 0.01) p.push(`baias de n=${n} começam antes da faixa`);
    if (ult.y + ult.h > CS.carc.y + CS.carc.h) p.push(`baias de n=${n} vazam da carcaça`);
  }

  for (const pose of [POSE_BERCO, POSE_CANTO, POSE_BANDA, POSE_CENTRO]) {
    const telaSw = swDaPose(pose) * pose.escala;
    if (Math.abs(telaSw - 2.6) > 0.35) p.push(`swDaPose fora do peso em escala ${pose.escala.toFixed(2)}`);
  }

  const tl = paraTela(POSE_BERCO, { x: 0, y: 0 });
  if (Math.abs(tl.x - 1612) > 0.5 || Math.abs(tl.y - 40) > 0.5) p.push("POSE_BERCO fora do berço medido");
  return p;
}

const TODOS: EstadoBaia[] = ["vazia", "acesa", "selada", "crua", "fechada", "marcada", "resolvida"];
const GLIFO_BAIA = ["card", "whatsapp", "anel", "gradedias", "bloco", "peneira"];

export const provaChassiSoVendasSchema = z.object({ durF: z.number().default(180) });
export const provaChassiSoVendasDefaults = provaChassiSoVendasSchema.parse({});

export const ProvaChassiSoVendas: React.FC<z.infer<typeof provaChassiSoVendasSchema>> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, 130, { shake: 3.2, pulse: 0.14 });
  const nasce = interpolate(frame, [0, 12], [0, 1], { ...clamp, easing: SNAP });
  const paredes = interpolate(frame, [20, 34], [0, 1], { ...clamp, easing: SNAP });
  const bus = interpolate(frame, [34, 48], [0, 1], clamp);
  const acende6 = Array.from({ length: 6 }, (_, i) =>
    interpolate(frame, [50 + i * 8, 62 + i * 8], [0, 1], { ...clamp, easing: SUCK }),
  );
  const pulsos = [((frame - 40) % 45) / 45];
  const problemas = verificarGeometria();

  const cel = { w: 250, h: 400 };
  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <defs>
          <GlowDefs id="csvGlow" std={3.2} />
        </defs>
        {TODOS.map((e, i) => {
          const zx = 40 + i * 265;
          const pose = emZona({ x: zx, y: 90, w: cel.w, h: cel.h }, 0, 14);
          return (
            <g key={e}>
              <Chassi
                pose={pose}
                estados={Array.from({ length: 6 }, () => e)}
                acende={acende6}
                glifos={GLIFO_BAIA}
                nasce={nasce}
                paredes={paredes}
                busOn={bus}
                pulsos={pulsos}
                pulse={imp.pulse}
              />
              <Etiqueta texto={e} x={zx + cel.w / 2} y={540} cor={KIN.ink} corpo={30} />
            </g>
          );
        })}
        <Chassi
          pose={mover(POSE_BANDA, 330, 790)}
          estados={["acesa", "acesa", "vazia", "acesa", "selada", "vazia"]}
          acende={acende6}
          glifos={GLIFO_BAIA}
          nasce={nasce}
          paredes={paredes}
          busOn={bus}
          pulsos={pulsos}
          pulse={imp.pulse}
        />
        <Etiqueta texto="POSE_BANDA" x={330} y={930} cor={KIN.ink} corpo={30} />
        <Chassi
          pose={mover(POSE_CANTO, 830, 790)}
          estados={["fechada", "fechada", "acesa", "acesa", "fechada", "fechada"]}
          nasce={nasce}
          paredes={paredes}
          busOn={bus}
          pulsos={pulsos}
          pulse={imp.pulse}
          glifos={GLIFO_BAIA}
        />
        <Etiqueta texto="POSE_CANTO" x={830} y={930} cor={KIN.ink} corpo={30} />
        <g>
          <Fantasmas pose={mover(POSE_BERCO, 1290, 790)} vida={[1, 1, 1, 1, 1]} />
          <Chassi
            pose={mover(POSE_BERCO, 1290, 790)}
            estados={["acesa", "acesa", "acesa", "acesa", "vazia"]}
            acende={acende6}
            glifos={GLIFO_BAIA}
            nasce={nasce}
            paredes={paredes}
            busOn={bus}
            pulsos={pulsos}
            pulse={imp.pulse}
          />
          <Etiqueta texto="POSE_BERCO + Fantasmas" x={1330} y={975} cor={KIN.ink} corpo={30} />
        </g>
        <Chassi
          pose={{ cx: 1700, cy: 790, escala: 0.62, rot: -90 }}
          estados={["marcada", "resolvida", "acesa", "crua", "selada", "vazia"]}
          acende={acende6}
          glifos={GLIFO_BAIA}
          nasce={nasce}
          paredes={paredes}
          busOn={bus}
          pulsos={pulsos}
          pulse={imp.pulse}
        />
        <Etiqueta
          texto={problemas.length === 0 ? "geometria OK" : problemas[0]!}
          x={960}
          y={1045}
          cor={problemas.length === 0 ? KIN.green : KIN.red}
          corpo={30}
        />
      </svg>
      <Flash opacity={imp.flash} color="#FFFFFF" />
    </AbsoluteFill>
  );
};


import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, GlowDefs, KIN, PISO, SNAP, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";

export {
  Arco, arcoPath, CELULA, celulaXY, comprimentoArco, ctrlDoArco, Horario, HORARIO,
  pontoNoArco, Regua, useFade,
} from "./kitAgenda";
export type { EstadoHorario } from "./kitAgenda";
export { ScrimBox } from "./scrimBox";

export const AGENDA = {
  n: 7,
  idxLarga: 3,
  celW: 60,
  celLargaW: 130,
  celH: 90,
  gap: 6,
  x: 30,
  y: 26,
  stroke: 2.5,

  marcaLado: 26,
  paredeW: 3,
  vigiliaW: 3,
  vigiliaRastro: 40,

  scrimOp: 0.88,
  scrimFade: 40,
} as const;

export const COR = {
  corpo: KIN.gold,
  ia: KIN.cyan,
  ok: KIN.green,
  falha: KIN.red,
  apagado: "#5A6470",
} as const;

export const larguraCel = (i: number, aberta = 1) =>
  i === AGENDA.idxLarga
    ? interpolate(aberta, [0, 1], [AGENDA.celW, AGENDA.celLargaW], clamp)
    : AGENDA.celW;

export const celDia = (i: number, aberta = 1) => {
  let x = AGENDA.x;
  for (let k = 0; k < i; k++) x += larguraCel(k, aberta) + AGENDA.gap;
  return { x, y: AGENDA.y, w: larguraCel(i, aberta), h: AGENDA.celH };
};

export const larguraRegua = (aberta = 1) => {
  const u = celDia(AGENDA.n - 1, aberta);
  return u.x + u.w - AGENDA.x;
};

export const xNoDia = (frac: number, aberta = 1) =>
  AGENDA.x + larguraRegua(aberta) * Math.max(0, Math.min(1, frac));

export type EstadoJanela = "aberta" | "vigiando" | "fechada";
export type EstadoMarca = "vazia" | "ativa" | "marcada" | "falha";

export const Palco: React.FC<{
  x: number; y: number; w: number; h: number;
  scrimOp?: number; fadeBorda?: number; glowId?: string;
  children: React.ReactNode;
}> = ({ x, y, w, h, scrimOp = AGENDA.scrimOp, fadeBorda = AGENDA.scrimFade, glowId, children }) => (
  <>
    <ScrimBox x={x} y={y} w={w} h={h}
      fadeL={fadeBorda} fadeR={fadeBorda} fadeT={fadeBorda} fadeB={fadeBorda} op={scrimOp} />
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}
      style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>
      {glowId ? <defs><GlowDefs id={glowId} std={3} /></defs> : null}
      {children}
    </svg>
  </>
);

export const ReguaDia: React.FC<{
  p?: number; aberta?: number; n?: number;
  acesas?: number[]; vao?: number; foco?: number;
  opacity?: number; escala?: number; stroke?: number; filtro?: string;
}> = ({
  p = 1, aberta = 1, n = AGENDA.n, acesas = [], vao = -1, foco = -1,
  opacity = 1, escala = 1, stroke = AGENDA.stroke, filtro,
}) => {
  if (opacity <= 0.004) return null;
  return (
    <g opacity={opacity}
      transform={`translate(${AGENDA.x} ${AGENDA.y}) scale(${escala}) translate(${-AGENDA.x} ${-AGENDA.y})`}>
      {Array.from({ length: n }, (_, i) => {
        const local = Math.max(0, Math.min(1, p * n - i));
        if (local <= 0) return null;
        const c = celDia(i, aberta);
        const s = interpolate(local, [0, 0.62, 1], [0.86, 1.06, 1], { ...clamp, easing: SNAP });
        const cheia = acesas.includes(i);
        const eVao = i === vao;
        const cor = eVao ? COR.apagado : i === foco ? COR.ia : COR.corpo;
        return (
          <g key={i}
            transform={`translate(${c.x + c.w / 2} ${c.y + c.h / 2}) scale(${s}) translate(${-c.w / 2} ${-c.h / 2})`}>
            {cheia && !eVao && (
              <rect x={2} y={2} width={c.w - 4} height={c.h - 4} rx={2}
                fill={COR.corpo} fillOpacity={0.34} />
            )}
            <rect width={c.w} height={c.h} rx={2} fill="none" stroke={cor}
              strokeWidth={eVao ? stroke : cheia ? stroke : stroke * 0.8}
              strokeDasharray={eVao ? "6 5" : undefined}
              opacity={local * (eVao ? 0.38 : cheia ? 1 : 0.6)} filter={eVao ? undefined : filtro} />
          </g>
        );
      })}
      <line x1={AGENDA.x} y1={AGENDA.y + AGENDA.celH} x2={xNoDia(p, aberta)} y2={AGENDA.y + AGENDA.celH}
        stroke={COR.corpo} strokeWidth={stroke} strokeLinecap="round" opacity={0.9} filter={filtro} />
    </g>
  );
};

export const Soleira: React.FC<{
  p?: number; larguraFrac?: number; y?: number; opacity?: number; stroke?: number; filtro?: string;
}> = ({ p = 1, larguraFrac = 1, y = AGENDA.y + AGENDA.celH, opacity = 1, stroke = AGENDA.stroke, filtro }) => {
  if (opacity <= 0.004) return null;
  const x1 = AGENDA.x + larguraRegua() * larguraFrac * Math.max(0, Math.min(1, p));
  const bat = 14;
  return (
    <g opacity={opacity} filter={filtro}>
      <line x1={AGENDA.x} y1={y} x2={x1} y2={y} stroke={COR.corpo} strokeWidth={stroke} strokeLinecap="round" />
      <line x1={AGENDA.x} y1={y} x2={AGENDA.x} y2={y - bat} stroke={COR.corpo} strokeWidth={stroke} strokeLinecap="round" />
      {p > 0.97 && (
        <line x1={x1} y1={y} x2={x1} y2={y - bat} stroke={COR.corpo} strokeWidth={stroke} strokeLinecap="round" />
      )}
    </g>
  );
};

export const Marca: React.FC<{
  x: number; y: number; estado: EstadoMarca;
  lado?: number; t?: number; tique?: number; brilho?: number; opacity?: number; filtro?: string;
}> = ({ x, y, estado, lado = AGENDA.marcaLado, t = 1, tique = 1, brilho = 0, opacity = 1, filtro }) => {
  if (t <= 0 || opacity <= 0.004) return null;
  const cor = estado === "falha" ? COR.falha : COR.corpo;
  const tracejado = estado === "vazia" || estado === "falha";
  const s = interpolate(t, [0, 0.62, 1], [0.7, 1.12, 1], { ...clamp, easing: SNAP });
  const op = opacity * (estado === "vazia" ? 0.4 : 1);
  const h = lado / 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} filter={filtro}>
      {brilho > 0.01 && (
        <rect x={-h} y={-h} width={lado} height={lado} rx={2} fill="none" stroke={cor}
          strokeWidth={2 * 3.4} opacity={0.2 * brilho * opacity} />
      )}
      <rect x={-h} y={-h} width={lado} height={lado} rx={2} fill="none" stroke={cor}
        strokeWidth={2.2} strokeDasharray={tracejado ? "4 3.5" : undefined} opacity={op} />
      {estado === "marcada" && tique > 0.01 && (
        <path d={`M ${-h * 0.52} ${0} L ${-h * 0.1} ${h * 0.42} L ${h * 0.58} ${-h * 0.5}`}
          fill="none" stroke={COR.ok} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"
          strokeDasharray={lado * 1.3} strokeDashoffset={lado * 1.3 * (1 - Math.min(1, tique))}
          opacity={opacity} />
      )}
    </g>
  );
};

export const Contagem: React.FC<{
  x: number; y: number; n: number; cor?: string; h?: number; opacity?: number;
}> = ({ x, y, n, cor = COR.corpo, h = 16, opacity = 1 }) =>
  n <= 0 ? null : (
    <g opacity={opacity}>
      {Array.from({ length: n }, (_, i) => (
        <line key={i} x1={x + i * 7} y1={y - h / 2} x2={x + i * 7} y2={y + h / 2}
          stroke={cor} strokeWidth={2} strokeLinecap="round" />
      ))}
    </g>
  );

export const Janela: React.FC<{
  de: number; ate: number; y?: number; h?: number; estado?: EstadoJanela;
  pTrava?: number; pTrava2?: number; pBarra?: number; respiro?: number;
  opacity?: number; filtro?: string;
}> = ({
  de, ate, y = AGENDA.y, h = AGENDA.celH, estado = "aberta",
  pTrava = 1, pTrava2 = 1, pBarra = 1, respiro = 0, opacity = 1, filtro,
}) => {
  if (opacity <= 0.004) return null;
  const cor = estado === "vigiando" ? COR.ia : COR.corpo;
  const indefinida = estado === "vigiando";
  const q1 = interpolate(pTrava, [0, 1], [-h * 0.9, 0], { ...clamp, easing: SUCK });
  const q2 = interpolate(pTrava2, [0, 1], [-h * 0.9, 0], { ...clamp, easing: SUCK });
  const xd = ate + (indefinida ? Math.sin(respiro * Math.PI * 2) * 8 : 0);
  return (
    <g opacity={opacity} filter={filtro}>
      {pBarra > 0.01 && (
        <rect x={de} y={y} width={Math.max(0, (xd - de) * Math.min(1, pBarra))} height={h}
          fill={cor} fillOpacity={indefinida ? 0.1 : 0.18} />
      )}
      {pTrava > 0.01 && (
        <line x1={de} y1={y + q1} x2={de} y2={y + h + q1}
          stroke={cor} strokeWidth={AGENDA.paredeW} strokeLinecap="round" />
      )}
      {pTrava2 > 0.01 && (
        indefinida ? (

          <line x1={xd} y1={y} x2={xd} y2={y + h} stroke={cor} strokeWidth={AGENDA.paredeW}
            strokeDasharray="3 6" strokeLinecap="round" opacity={0.55} />
        ) : (
          <line x1={ate} y1={y + q2} x2={ate} y2={y + h + q2}
            stroke={cor} strokeWidth={AGENDA.paredeW} strokeLinecap="round" />
        )
      )}
    </g>
  );
};

export const Vigilia: React.FC<{
  t: number; de: number; ate: number; y?: number; h?: number;
  cor?: string; opacity?: number; id?: string;
}> = ({ t, de, ate, y = AGENDA.y, h = AGENDA.celH, cor = COR.ia, opacity = 1, id = "vg" }) => {
  if (opacity <= 0.004) return null;
  const x = de + (ate - de) * Math.max(0, Math.min(1, t));
  const r = Math.min(AGENDA.vigiliaRastro, x - de);
  return (
    <g opacity={opacity}>
      <defs>
        <linearGradient id={`rast-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor={cor} stopOpacity="0" />
          <stop offset="1" stopColor={cor} stopOpacity="0.45" />
        </linearGradient>
      </defs>
      {r > 1 && <rect x={x - r} y={y} width={r} height={h} fill={`url(#rast-${id})`} />}
      <line x1={x} y1={y} x2={x} y2={y + h} stroke={cor} strokeWidth={AGENDA.vigiliaW} strokeLinecap="round" />
    </g>
  );
};

export const PulsoDeVigilia: React.FC<{
  x: number; y0: number; y1: number; b: number; cor?: string; opacity?: number;
}> = ({ x, y0, y1, b, cor = COR.ia, opacity = 1 }) => {
  if (b <= 0 || b >= 1 || opacity <= 0.004) return null;
  const descendo = b < 0.5;
  const u = descendo
    ? interpolate(b, [0, 0.5], [0, 1], { ...clamp, easing: SUCK })
    : interpolate(b, [0.5, 1], [1, 0], clamp);
  const y = y0 + (y1 - y0) * u;
  const rastro = descendo ? 18 * u : 6;
  return (
    <g opacity={opacity}>
      <line x1={x} y1={y - rastro} x2={x} y2={y} stroke={cor} strokeWidth={3}
        strokeLinecap="round" opacity={0.5} />
      <circle cx={x} cy={y} r={4} fill={cor} />
    </g>
  );
};

export const EixoAno: React.FC<{
  x: number; y: number; w: number; marcas?: number; p?: number;
  acesa?: number; pAcende?: number; pulso?: number; opacity?: number; filtro?: string;
}> = ({ x, y, w, marcas = 9, p = 1, acesa = -1, pAcende = 1, pulso = 0, opacity = 1, filtro }) => {
  if (opacity <= 0.004) return null;
  const passo = w / (marcas - 1);
  const alcance = x + w * Math.max(0, Math.min(1, p));
  return (
    <g opacity={opacity} filter={filtro}>
      <line x1={x} y1={y} x2={alcance} y2={y} stroke={COR.corpo} strokeWidth={AGENDA.stroke}
        strokeLinecap="round" />
      {Array.from({ length: marcas }, (_, i) => {
        const mx = x + i * passo;
        if (mx > alcance) return null;
        const viva = i === acesa;
        const s = viva ? interpolate(pAcende, [0, 0.62, 1], [1, 1.75, 1.6], { ...clamp, easing: SNAP }) : 1;
        const alt = 13 * s * (viva ? 1 + pulso * 0.12 : 1);
        return (
          <line key={i} x1={mx} y1={y - alt} x2={mx} y2={y + (viva ? alt * 0.35 : 0)}
            stroke={COR.corpo} strokeWidth={viva ? AGENDA.stroke * 1.5 : 1.6}
            strokeLinecap="round" opacity={viva ? 1 : 0.42} />
        );
      })}
    </g>
  );
};

export const provaAgendaJanelaSchema = z.object({
  durF: z.number().default(150),
  impactFrame: z.number().default(90),
});
export const provaAgendaJanelaDefaults: z.infer<typeof provaAgendaJanelaSchema> =
  provaAgendaJanelaSchema.parse({});

const Rot: React.FC<{ x: number; y: number; t: string; cor?: string }> = ({ x, y, t, cor = KIN.ink }) => (
  <text x={x} y={y} fill={cor} fontFamily="Inter, sans-serif" fontWeight={800} fontSize={PISO}
    letterSpacing={0.4}>{t}</text>
);

export const ProvaAgendaJanela: React.FC<z.infer<typeof provaAgendaJanelaSchema>> = ({
  durF, impactFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const imp = useImpact(frame, fps, impactFrame, { shake: 3.2 });
  const ent = (d: number) => interpolate(frame, [d, d + 14], [0, 1], { ...clamp, easing: SUCK });

  const p = ent(0);
  const aberta = ent(18);
  const pTrava = ent(46);
  const pTrava2 = ent(50);
  const pBarra = ent(58);
  const varre = interpolate(frame, [70, durF - 20], [0, 1], clamp);
  const bat = ((frame - 74) % 24) / 24;
  const pAcende = ent(24);
  const nContagem = Math.max(0, Math.min(4, Math.floor((frame - 74) / 24) + 1));
  const falhou = frame >= impactFrame;

  const Y = 300;

  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs><GlowDefs id="pg" std={3} /></defs>

        <g transform={`translate(120 ${Y}) scale(1.35) translate(${-AGENDA.x} ${-AGENDA.y})`}>
          <ReguaDia p={p} aberta={aberta} acesas={[0, 1, 2, 4, 5]} vao={falhou ? 3 : -1}
            foco={falhou ? -1 : 3} filtro="url(#pg)" />
        </g>
        <Rot x={120} y={Y - 40} t="régua do dia" />

        <g transform={`translate(1180 ${Y + 60})`}>
          {(["vazia", "ativa", "marcada", "falha"] as EstadoMarca[]).map((e, i) => (
            <Marca key={e} x={i * 120} y={0} estado={e} lado={54}
              t={ent(30 + i * 6)} tique={ent(44)} brilho={imp.pulse * 4} />
          ))}
        </g>
        <Rot x={1150} y={Y - 40} t="campo de marca" />

        <g transform={`translate(120 640) scale(1.35) translate(${-AGENDA.x} ${-AGENDA.y})`}>
          <ReguaDia p={1} aberta={1} opacity={0.3} />
          <Janela de={xNoDia(0.22)} ate={xNoDia(0.62)} estado="aberta"
            pTrava={pTrava} pTrava2={pTrava2} pBarra={pBarra} filtro="url(#pg)" />
          <Janela de={xNoDia(0.3)} ate={xNoDia(0.52)} estado="vigiando" y={AGENDA.y + 16}
            h={AGENDA.celH - 32} pTrava={ent(66)} pTrava2={ent(66)} pBarra={ent(70)}
            respiro={frame / 25} />
          <Vigilia t={varre} de={xNoDia(0.3)} ate={xNoDia(0.52)} y={AGENDA.y + 16} h={AGENDA.celH - 32}
            opacity={ent(70)} />
          <PulsoDeVigilia x={xNoDia(0.3) + (xNoDia(0.52) - xNoDia(0.3)) * varre}
            y0={AGENDA.y + AGENDA.celH - 16} y1={AGENDA.y + AGENDA.celH + 56} b={bat} opacity={ent(70)} />
          <Marca x={xNoDia(0.3) + 20} y={AGENDA.y + AGENDA.celH + 56}
            estado={falhou ? "falha" : "vazia"} t={ent(62)} brilho={imp.pulse * 4} />
          <Contagem x={xNoDia(0.3) + 46} y={AGENDA.y + AGENDA.celH + 56} n={nContagem}
            cor={falhou ? COR.falha : COR.corpo} />
        </g>
        <Rot x={120} y={566} t="janela · vigília" />

        <g transform="translate(1150 700)">
          <EixoAno x={0} y={0} w={620} p={p} acesa={5} pAcende={pAcende} pulso={imp.pulse}
            filtro="url(#pg)" />
        </g>
        <Rot x={1150} y={566} t="eixo · ano" />
        <g transform="translate(1150 860) scale(1.1) translate(-30 -116)">
          <Soleira p={p} larguraFrac={0.95} filtro="url(#pg)" />
        </g>
        <Rot x={1150} y={840} t="soleira" />
      </svg>
      <Flash opacity={imp.flash} color={KIN.red} at="22% 30%" />
    </AbsoluteFill>
  );
};


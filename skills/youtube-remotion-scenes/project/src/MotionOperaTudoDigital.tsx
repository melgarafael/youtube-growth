import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, Fundo, Rotulo, VIDRO, Vidro } from "./vidro";

const C = { x: 960, y: 540 };
const W = 440;
const TOPO = 60;
const MIOLO = 224;
const ALT = TOPO + MIOLO;

const POS = [
  { x: 330, y: 250 },
  { x: 960, y: 162 },
  { x: 1590, y: 250 },
  { x: 1590, y: 830 },
  { x: 960, y: 918 },
  { x: 330, y: 830 },
];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const operaTudoDigitalSchema = z.object({
  durF: z.number().int().default(751),

  beats: z.array(z.number().int()).default([
    28, 59, 76, 109, 136, 169, 184, 211, 229, 309, 352, 392, 430, 471, 530, 593, 635, 664, 724,
  ]),
  rotulos: z.array(z.string()).default(["post", "concorrente", "aplicativos", "computador", "editar vídeo", "frames"]),
});
export type OperaTudoDigitalProps = z.infer<typeof operaTudoDigitalSchema>;
export const operaTudoDigitalDefaults: OperaTudoDigitalProps = {
  durF: 751,
  beats: [28, 59, 76, 109, 136, 169, 184, 211, 229, 309, 352, 392, 430, 471, 530, 593, 635, 664, 724],
  rotulos: ["post", "concorrente", "aplicativos", "computador", "editar vídeo", "frames"],
};

const L = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const A = VIDRO.acento;
const T = VIDRO.tinta;
const G = VIDRO.apagado;

const Conteudo: React.FC<OperaTudoDigitalProps> = ({ durF, beats, rotulos }) => {
  const frame = Math.min(useCurrentFrame(), durF);
  const [bOpera, bRede, bAba2, bAba3, bAba4, bPost, bLer, bAnalisa, bConc, bFerr, bApps, bPc, bMexe,
    bEdita, bAssiste, bTransc, bAnalisaF, bFrames, bFim] = beats;
  const on = (f: number, d = 12) => interpolate(frame, [f, f + d], [0, 1], { ...clamp, easing: DESLIZE });

  const bWin = [bRede, bAnalisa, bFerr, bPc, bEdita, bAssiste];
  const bRot = [bPost, bConc, bApps, bPc + 4, bEdita + 4, bFrames];

  const zoomF = on(bTransc, 18);
  const fimOk = on(bFim, 12);

  const dim = (i: number) => (i === 5 ? 1 : 1 - 0.45 * on(bWin[i + 1] - 4, 16) * (1 - 0.7 * fimOk));

  const conteudo = (i: number) => {
    const b = bWin[i];
    const t = frame - b;
    if (i === 0) {

      const aba = frame >= bAba4 ? 2 : frame >= bAba3 ? 1 : 0;
      const troca = Math.max(on(bAba2, 6) * (1 - on(bAba2 + 6, 8)), on(bAba3, 6) * (1 - on(bAba3 + 6, 8)), on(bAba4, 6) * (1 - on(bAba4 + 6, 8)));
      const novo = on(bPost, 16);
      const le = interpolate(frame, [bLer, bLer + 40], [0, 1], clamp);
      return (
        <g>
          {[0, 1, 2].map((k) => (
            <rect key={k} x={-190 + k * 62} y={-98} width={50} height={12} rx={6}
              fill={k === aba ? A : "none"} stroke={k === aba ? A : G} strokeWidth={2.5} />
          ))}
          <g transform={`translate(${troca * -26} 0)`} opacity={1 - troca * 0.6}>
            {[0, 1].map((k) => (
              <g key={k} transform={`translate(0 ${-44 + k * 64 + novo * 62})`} opacity={k === 1 ? 1 - novo : 1}>
                <circle cx={-160} cy={0} r={18} {...L} stroke={G} strokeWidth={2.5} />
                <path d={`M-126 -10H${60 - aba * 30}M-126 12H${130 - k * 50}`} {...L} stroke={G} strokeWidth={4} />
              </g>
            ))}
          </g>
          {novo > 0 ? (
            <g transform={`translate(0 ${-44 - (1 - novo) * 40})`} opacity={Math.min(1, novo * 2.8)}>
              <rect x={-196} y={-28} width={392} height={56} rx={14} fill={A} fillOpacity={0.14} stroke={A} strokeWidth={2.5} />
              <circle cx={-162} cy={0} r={15} fill={A} />
              <path d="M-128 -9H70M-128 11H10" {...L} stroke={T} strokeWidth={4} />
              <path d="M158 -11V11M147 0H169" {...L} stroke={A} strokeWidth={4} />
            </g>
          ) : null}
          {le > 0 && le < 1 ? <rect x={-200} y={lerp(-76, 96, le)} width={400} height={3} fill={A} opacity={0.9} /> : null}
        </g>
      );
    }
    if (i === 1) {

      const hs = [40, 62, 54, 86, 108];
      const hc = [70, 66, 80, 72, 60];
      const g = on(bConc, 30);
      const ln = on(bConc + 26, 30);
      return (
        <g>
          <path d="M-186 -96V92H190" {...L} stroke={G} strokeWidth={2.5} />
          {hs.map((h, k) => {
            const gk = Math.min(1, Math.max(0, g * 1.6 - k * 0.12));
            const viva = 1 + 0.04 * Math.sin(frame * 0.14 + k);
            return (
              <g key={k}>
                <rect x={-160 + k * 68} y={88 - h * gk * viva} width={22} height={h * gk * viva} rx={3} fill={A} />
                <rect x={-134 + k * 68} y={88 - hc[k] * gk} width={22} height={hc[k] * gk} rx={3} fill="none" stroke={G} strokeWidth={2.5} />
              </g>
            );
          })}
          <path d="M-150 30L-82 6L-14 16L54 -30L122 -62" {...L} stroke={T} strokeWidth={3}
            pathLength={1} strokeDasharray={`${ln} 1`} />
          {ln > 0.95 ? <circle cx={122} cy={-62} r={8 + 2 * Math.sin(frame * 0.2)} fill={A} /> : null}
        </g>
      );
    }
    if (i === 2) {

      const ativo = Math.floor(Math.max(0, t) / 10) % 8;
      return (
        <g>
          {Array.from({ length: 8 }, (_, k) => {
            const x = -150 + (k % 4) * 100;
            const y = -48 + Math.floor(k / 4) * 96;
            const a = k === ativo;
            const o = on(b + 4 + k * 3, 14);
            const c = a ? A : G;
            return (
              <g key={k} transform={`translate(${x} ${y + (1 - o) * 14})`} opacity={o}>
                <rect x={-36} y={-36} width={72} height={72} rx={18} fill={A} fillOpacity={a ? 0.28 : 0}
                  stroke={c} strokeWidth={2.5} />
                {k % 4 === 0 ? <circle r={13} {...L} stroke={c} strokeWidth={3} /> : null}
                {k % 4 === 1 ? <path d="M-14 -10H14M-14 2H14M-14 14H4" {...L} stroke={c} strokeWidth={3} /> : null}
                {k % 4 === 2 ? <path d="M-14 12L-2 -6L6 4L14 -12" {...L} stroke={c} strokeWidth={3} /> : null}
                {k % 4 === 3 ? <rect x={-13} y={-13} width={26} height={26} rx={4} {...L} stroke={c} strokeWidth={3} /> : null}
              </g>
            );
          })}
        </g>
      );
    }
    if (i === 3) {

      const pts = [[-120, -44], [70, -58], [110, 22], [-60, 30], [-120, -44]];
      const u = (Math.max(0, t) % 120) / 120;
      const seg = Math.min(3, Math.floor(u * 4));
      const v = u * 4 - seg;
      const e = v * v * (3 - 2 * v);
      const cx = lerp(pts[seg][0], pts[seg + 1][0], e);
      const cy = lerp(pts[seg][1], pts[seg + 1][1], e);
      const clique = frame >= bMexe ? 1 - Math.min(1, v * 3) : 0;
      return (
        <g>
          <rect x={-180} y={-100} width={360} height={170} rx={12} {...L} stroke={G} strokeWidth={2.5} />
          <path d="M-40 70V94M40 70V94M-80 96H80" {...L} stroke={G} strokeWidth={2.5} />
          {pts.slice(0, 4).map((p, k) => {
            const a = k === seg && clique > 0;
            return (
              <rect key={k} x={p[0] - 34} y={p[1] - 20} width={68} height={40} rx={10}
                fill={A} fillOpacity={a ? 0.35 : 0} stroke={a ? A : G} strokeWidth={2.5} />
            );
          })}
          {clique > 0 ? <circle cx={pts[seg][0]} cy={pts[seg][1]} r={12 + (1 - clique) * 34} {...L} stroke={A} strokeWidth={2.5} opacity={clique} /> : null}
          <path d="M0 0V34L9 26L16 42L23 39L16 23H28Z" fill={T} stroke={VIDRO.bg} strokeWidth={2}
            transform={`translate(${cx} ${cy}) scale(1.25)`} />
        </g>
      );
    }
    if (i === 4) {

      const cortes = [-80, 20, 110];
      const agulha = -180 + ((Math.max(0, t) * 3) % 360);
      const bordas = [-180, ...cortes, 180];
      return (
        <g>
          {bordas.slice(0, 4).map((x0, k) => {
            const gE = k > 0 ? on(b + 14 + (k - 1) * 24, 10) * 9 : 0;
            const gD = k < 3 ? on(b + 14 + k * 24, 10) * 9 : 0;
            const some = k === 2 ? on(b + 80, 16) : 0;
            return (
              <rect key={k} x={x0 + gE} y={-70 + some * 60} width={bordas[k + 1] - x0 - gE - gD} height={56} rx={10}
                fill={T} fillOpacity={0.08} stroke={T} strokeWidth={2.5} opacity={1 - some} />
            );
          })}
          {Array.from({ length: 30 }, (_, k) => {
            const h = 8 + 22 * Math.abs(Math.sin(k * 1.7 + frame * 0.1));
            return <rect key={k} x={-178 + k * 12} y={48 - h / 2} width={5} height={h} rx={2.5} fill={G} opacity={0.8} />;
          })}
          <path d={`M${agulha} -96V92`} stroke={A} strokeWidth={3} />
          <path d={`M${agulha - 10} -102H${agulha + 10}L${agulha} -86Z`} fill={A} />
        </g>
      );
    }

    const visto = Math.floor(Math.max(0, frame - bAnalisaF) / 16);
    const tr = on(bTransc, 10);
    const trSome = on(bAnalisaF, 14);
    return (
      <g>
        <rect x={-196} y={-98} width={392} height={104} rx={10} {...L} stroke={G} strokeWidth={2.5} />
        {Array.from({ length: 13 }, (_, k) => (
          <rect key={k} x={-184 + k * 28 - ((frame * 0.6) % 28) + 14} y={-92} width={10} height={7} rx={2} fill={G} opacity={0.7} />
        ))}
        {[0, 1, 2, 3, 4].map((k) => {
          const o = on(b + 6 + k * 4, 14);
          const ok = frame >= bAnalisaF && k < visto;
          const agora = frame >= bAnalisaF && k === Math.min(4, visto) && visto <= 4;
          const cor = ok ? A : agora ? T : G;
          const x = -186 + k * 76;
          return (
            <g key={k} opacity={o} transform={`translate(${x} ${-78 + (1 - o) * 20})`}>
              <rect width={68} height={72} rx={8} fill={A} fillOpacity={ok ? 0.16 : agora ? 0.08 : 0} stroke={cor} strokeWidth={agora ? 3.5 : 2.5} />
              <circle cx={18 + k * 7} cy={24 - (k % 2) * 6} r={7} fill={cor} />
              <path d={`M6 62L${24 + k * 5} ${40 - k * 2}L44 56L62 ${34 + k * 3}`} {...L} stroke={cor} strokeWidth={2.5} />
              {ok ? <path d="M40 10L48 19L62 3" {...L} stroke={T} strokeWidth={4} /> : null}
            </g>
          );
        })}
        {tr > 0
          ? [0, 1, 2].map((k) => (
              <path key={k} d={`M-186 ${34 + k * 26}H${[150, 90, 120][k]}`} {...L} stroke={G} strokeWidth={4}
                pathLength={1} strokeDasharray={`${Math.min(1, tr * 1.5 - k * 0.2)} 1`} opacity={1 - trSome * 0.72} />
            ))
          : null}
      </g>
    );
  };

  return (
    <AbsoluteFill>
      <Fundo frame={frame} />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        {POS.map((p, i) => {
          const toco = 0.16 * on(bOpera + i * 3, 14);
          const g = Math.max(toco, on(bWin[i] - 8, 16));

          const borda = 1 - Math.min(W / 2 / Math.abs(p.x - C.x || 1e-6), ALT / 2 / Math.abs(p.y - C.y || 1e-6));
          const ex = lerp(C.x, p.x, g * borda);
          const ey = lerp(C.y, p.y, g * borda);
          const vivo = frame >= bWin[i];
          return (
            <g key={i} opacity={dim(i)}>
              <path d={`M${C.x} ${C.y}L${ex} ${ey}`} stroke={vivo ? A : G} strokeWidth={2.5}
                strokeDasharray={vivo ? undefined : "8 10"} opacity={vivo ? 0.9 : 0.6} />
              {vivo
                ? [0, 1].map((k) => {
                    const u = ((frame * 0.022 + k * 0.5 + i * 0.13) % 1) * borda;
                    return <circle key={k} cx={lerp(C.x, p.x, u)} cy={lerp(C.y, p.y, u)} r={5} fill={T} />;
                  })
                : <circle cx={ex} cy={ey} r={5} fill={G} />}
            </g>
          );
        })}
        {POS.map((p, i) =>
          frame < bWin[i] + 8 ? (
            <rect key={i} x={p.x - W / 2} y={p.y - ALT / 2} width={W} height={ALT} rx={30} fill="none"
              stroke={G} strokeWidth={2.5} strokeDasharray="18 14" strokeDashoffset={-frame * 0.6}
              opacity={(0.4 + 0.1 * Math.sin(frame * 0.12 + i)) * (1 - on(bWin[i] - 4, 10))} />
          ) : null,
        )}
      </svg>

      {POS.map((p, i) => {
        if (frame < bWin[i]) return null;
        const a = on(bWin[i], 18);
        const z = i === 5 ? 1 + 0.26 * zoomF : 1;
        const px = (i === 5 ? p.x + 40 * zoomF : p.x) + (C.x - p.x) * 0.22 * (1 - a);
        const py = (i === 5 ? p.y - 34 * zoomF : p.y) + (C.y - p.y) * 0.22 * (1 - a);
        const brilho = interpolate(frame - bWin[i], [4, 30], [0, 1], { ...clamp, easing: DESLIZE });
        const aceso = i === 5 ? on(bFrames, 10) : 0;
        return (
          <div key={i} style={{ position: "absolute", left: px - W / 2, top: py - ALT / 2, width: W, height: ALT,
            transform: `scale(${(0.9 + 0.1 * a) * z})`, zIndex: i === 5 ? 2 : 1 }}>
            <Vidro brilho={brilho} raio={30} style={{ width: W, height: ALT,
              opacity: interpolate(a, [0, 0.35], [0, 1], clamp) * dim(i) }}>
              <div style={{ height: TOPO, display: "flex", alignItems: "center", paddingLeft: 26,
                borderBottom: "1.5px solid rgba(255,255,255,0.12)", boxSizing: "border-box" }}>
                <div style={{ opacity: on(bRot[i], 10), transform: `translateX(${(1 - on(bRot[i], 14)) * 24}px)` }}>
                  <Rotulo corpo={30}>{rotulos[i] ?? ""}</Rotulo>
                </div>
              </div>
              <svg width={W} height={MIOLO} viewBox={`${-W / 2} -112 ${W} ${MIOLO}`}>{conteudo(i)}</svg>
            </Vidro>
            {aceso > 0 ? (
              <div style={{ position: "absolute", inset: 0, borderRadius: 30, border: `3px solid ${A}`, opacity: aceso,
                boxShadow: `0 0 ${50 * aceso}px ${A}77` }} />
            ) : null}
          </div>
        );
      })}

      <div style={{ position: "absolute", left: C.x - 125, top: C.y - 125, width: 250, height: 250, zIndex: 3,
        transform: `scale(${1 + 0.02 * Math.sin(frame * 0.1) + 0.06 * fimOk})` }}>
        <Vidro raio={125} brilho={interpolate(frame, [bFim + 2, bFim + 26], [0, 1], { ...clamp, easing: DESLIZE })}
          style={{ width: 250, height: 250 }}>
          <svg width={250} height={250} viewBox="-125 -125 250 250">
            <path d="M0 -84L73 -42V42L0 84L-73 42V-42Z" {...L} stroke={A} strokeWidth={3} />
            <g transform={`rotate(${frame * 0.9})`}>
              <circle r={52} fill="none" stroke={A} strokeWidth={2.5} strokeDasharray="46 36" />
            </g>
            <g transform={`rotate(${-frame * 1.3})`}>
              <circle r={34} fill="none" stroke={T} strokeWidth={2.5} strokeDasharray="22 31" opacity={0.85} />
            </g>
            <circle r={13 + 2 * Math.sin(frame * 0.16)} fill={T} />
          </svg>
        </Vidro>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `3px solid ${A}`,
          opacity: 0.35 + 0.65 * fimOk, boxShadow: `0 0 ${30 + 60 * fimOk}px ${A}77` }} />
      </div>
    </AbsoluteFill>
  );
};

export const MotionOperaTudoDigital: React.FC<OperaTudoDigitalProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

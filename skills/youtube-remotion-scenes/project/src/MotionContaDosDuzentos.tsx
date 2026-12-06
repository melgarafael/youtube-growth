import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Rotulo, SANS, VIDRO, Vidro } from "./vidro";

export const contaDosDuzentosSchema = z.object({
  durF: z.number(),

  beats: z.array(z.number()),

  valueBeats: z.array(z.number()),
  impactFrame: z.number(),
  empresaFrame: z.number(),
  labels: z.array(z.string()),
  values: z.array(z.string()),
  total: z.string(),
  totalUnit: z.string(),
});
export type ContaDosDuzentosProps = z.infer<typeof contaDosDuzentosSchema>;
export const contaDosDuzentosDefaults: ContaDosDuzentosProps = {
  durF: 347,
  beats: [40, 92, 154],
  valueBeats: [57, 111, 221],
  impactFrame: 256,
  empresaFrame: 307,
  labels: ["Claude", "VPS", "comunidade"],
  values: ["110", "29,90", "49,90"],
  total: "200",
  totalUnit: "por mês",
};

const R = { w: 1340, h: 950 };
const LINHA_H = 172;
const TRACO = 3;

const Icone: React.FC<{ i: number; frame: number }> = ({ i, frame }) => {
  const s = { fill: "none", stroke: VIDRO.tinta, strokeWidth: TRACO, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={120} height={104} viewBox="-60 -52 120 104" style={{ flex: "none" }}>
      {i === 0 ? (

        <g {...s}>
          <rect x={-52} y={-40} width={104} height={80} rx={12} />
          <path d="M -52 -18 H 52" strokeWidth={2.5} />
          <path d="M -30 2 L -14 14 L -30 26" />
          <path d="M 0 26 H 26" stroke={VIDRO.acento} opacity={Math.sin(frame * 0.4) > 0 ? 1 : 0.2} />
        </g>
      ) : i === 1 ? (

        <g {...s}>
          <rect x={-54} y={-42} width={108} height={36} rx={8} />
          <rect x={-54} y={6} width={108} height={36} rx={8} />
          <path d="M -8 -24 H 36 M -8 24 H 36" strokeWidth={2.5} stroke={VIDRO.apagado} />
          <circle cx={-34} cy={-24} r={6} fill={VIDRO.acento} stroke="none" opacity={0.5 + 0.5 * Math.sin(frame * 0.5)} />
          <circle cx={-34} cy={24} r={6} fill={VIDRO.acento} stroke="none" opacity={0.5 + 0.5 * Math.sin(frame * 0.5 + 2)} />
        </g>
      ) : (

        <g {...s}>
          <path d="M 0 -20 L -40 26 M 0 -20 L 40 26 M -40 26 H 40" strokeWidth={2.5} stroke={VIDRO.apagado} />
          {[[0, -24], [-40, 24], [40, 24]].map(([x, y], k) => (
            <circle key={k} cx={x} cy={y} r={15} fill="#0D141A"
              stroke={Math.sin(frame * 0.3 - k * 2.1) > 0.5 ? VIDRO.acento : VIDRO.tinta} />
          ))}
        </g>
      )}
    </svg>
  );
};

const NOS: [number, number, number, number][] = [
  [960, 520, -1, 0],
  [460, 730, 0, 1], [960, 730, 0, 1], [1460, 730, 0, 1],
  [300, 940, 1, 2], [620, 940, 1, 2], [800, 940, 2, 2], [1120, 940, 2, 2], [1300, 940, 3, 2], [1620, 940, 3, 2],
];
const NO_W = [220, 180, 150];
const NO_H = 84;

const Conteudo: React.FC<ContaDosDuzentosProps> = ({
  durF, beats, valueBeats, impactFrame, empresaFrame, labels, values, total, totalUnit,
}) => {
  const frame = useCurrentFrame();
  const imp = Math.min(impactFrame, durF - 8);

  const sobe = interpolate(frame - empresaFrame, [0, 18], [0, 1], { ...clamp, easing: PASSEIO });
  const esc = interpolate(sobe, [0, 1], [1, 0.4]);
  const cy = interpolate(sobe, [0, 1], [540, 208]) + Math.sin(frame / 46) * 4 * (1 - sobe);
  const chega = deslize(frame, { entra: -9, de: "baixo", dist: 70 });
  const brilho = frame < imp
    ? interpolate(frame, [2, 30], [0, 1], { ...clamp, easing: DESLIZE })
    : interpolate(frame - imp, [0, 26], [0, 1], { ...clamp, easing: DESLIZE });

  const tot = interpolate(frame - imp, [0, 18], [0, 1], { ...clamp, easing: DESLIZE });
  const acende = interpolate(frame - imp, [0, 10, 44], [0, 1, 0.6], clamp);
  const fundoBaixo = R.h * esc / 2 + cy;

  return (
    <AbsoluteFill>
      <Fundo frame={frame} />

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        {frame >= empresaFrame ? NOS.map(([x, y, pai, nivel], i) => {
          const b = empresaFrame + 8 + nivel * 6 + (i % 3) * 2;
          const fio = interpolate(frame - b + 6, [0, 10], [0, 1], { ...clamp, easing: DESLIZE });
          const P = pai < 0 ? { x: 960, y: fundoBaixo } : { x: NOS[pai][0], y: NOS[pai][1] + NO_H / 2 };
          const topo = y - NO_H / 2;
          const my = (P.y + topo) / 2;
          const tp = ((frame - b) * 0.045 + i * 0.37) % 1;
          return (
            <g key={i}>
              <path d={`M ${P.x} ${P.y} V ${my} H ${x} V ${topo}`} fill="none" stroke={VIDRO.apagado} strokeOpacity={0.6}
                strokeWidth={TRACO} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - fio} />
              {fio >= 1 ? <circle cx={x} cy={my + (topo - my) * tp} r={5} fill={VIDRO.acento} /> : null}
            </g>
          );
        }) : null}
      </svg>

      {frame >= empresaFrame ? NOS.map(([x, y, , nivel], i) => {
        const b = empresaFrame + 8 + nivel * 6 + (i % 3) * 2;
        const m = deslize(frame, { entra: b, dur: 16, de: "cima", dist: 46 });
        const w = NO_W[nivel];
        const liga = interpolate(frame - b, [6, 16], [0, 1], clamp);
        return (
          <div key={i} style={{ position: "absolute", left: x - w / 2, top: y - NO_H / 2, width: w, transform: m.transform }}>
            <Vidro raio={22} style={{ opacity: m.opacity, height: NO_H,
              ...(nivel === 0 ? { boxShadow: `0 0 ${46 * liga}px ${VIDRO.acento}77, inset 0 0 0 2px ${VIDRO.acento}` } : {}) }}>
              <div style={{ height: NO_H, display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
                <span style={{ width: 20, height: 20, borderRadius: "50%", background: VIDRO.acento,
                  opacity: liga * (0.6 + 0.4 * Math.sin(frame * 0.3 + i)), boxShadow: `0 0 16px ${VIDRO.acento}` }} />
                <span style={{ width: w * 0.42, height: 10, borderRadius: 5, background: nivel === 0 ? VIDRO.tinta : VIDRO.apagado,
                  opacity: nivel === 0 ? 0.9 : 0.55 }} />
              </div>
            </Vidro>
          </div>
        );
      }) : null}
      {frame >= empresaFrame + 12 ? (
        <div style={{ position: "absolute", left: 1100, top: 502, ...deslize(frame, { entra: empresaFrame + 12, dur: 16, de: "esq", dist: 40 }) }}>
          <Rotulo corpo={34}>empresa</Rotulo>
        </div>
      ) : null}

      <div style={{ position: "absolute", left: 960 - R.w / 2, top: cy - R.h / 2, width: R.w,
        transform: `${chega.transform} scale(${esc})` }}>
        <Vidro brilho={brilho} raio={44} style={{ height: R.h, padding: "34px 76px 0" }}>
          {[0, 1, 2].map((i) => {
            const b = beats[i] ?? 0;
            const vb = valueBeats[i] ?? b;
            const prox = i < 2 ? beats[i + 1] ?? imp : imp;
            const assenta = interpolate(frame - prox, [0, 10], [1, 0.55], clamp);
            const borda = { height: LINHA_H, display: "flex", alignItems: "center", gap: 36,
              borderBottom: "1.5px solid rgba(255,255,255,0.10)" } as const;
            if (frame < b)
              return (
                <div key={i} style={borda}>
                  <span style={{ width: 96, height: 96, borderRadius: 24, background: VIDRO.apagado,
                    opacity: 0.1 + 0.05 * Math.sin(frame * 0.12 + i * 1.7) }} />
                  <span style={{ width: 300 + i * 60, height: 26, borderRadius: 13, background: VIDRO.apagado,
                    opacity: 0.12 + 0.06 * Math.sin(frame * 0.12 + i * 1.7) }} />
                </div>
              );
            const e = deslize(frame, { entra: b, dur: 16, de: "esq", dist: 60 });
            const v = deslize(frame, { entra: vb, dur: 16, de: "dir", dist: 70 });
            const espera = frame < vb;
            const luz = interpolate(frame - vb, [0, 10, 34], [0, 1, 0.4], clamp);
            return (
              <div key={i} style={{ ...borda, opacity: assenta }}>
                <div style={{ ...e, display: "flex", alignItems: "center", gap: 36, flex: "none" }}>
                  <Icone i={i} frame={frame} />
                  <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 70, color: VIDRO.tinta, letterSpacing: -1 }}>
                    {labels[i] ?? ""}
                  </span>
                </div>
                <div style={{ flex: 1, height: 8, marginTop: 30, opacity: (espera ? 1 : 0.4) * (e.opacity as number),
                  backgroundImage: `radial-gradient(circle, ${espera ? VIDRO.acento : VIDRO.apagado} 3px, transparent 3.5px)`,
                  backgroundSize: "24px 8px", backgroundPositionX: espera ? frame * 1.6 : 0 }} />
                {frame >= vb ? (
                  <span style={{ ...v, flex: "none", fontFamily: SANS, fontWeight: 800, fontSize: 108, color: VIDRO.acento,
                    letterSpacing: -2, fontVariantNumeric: "tabular-nums", textShadow: `0 0 ${46 * luz}px ${VIDRO.acento}88` }}>
                    {values[i] ?? ""}
                  </span>
                ) : (
                  <span style={{ flex: "none", width: 200 }} />
                )}
              </div>
            );
          })}

          <div style={{ height: R.h - 34 - LINHA_H * 3, display: "flex", alignItems: "center", justifyContent: "center", gap: 44 }}>
            {frame < imp ? (
              <span style={{ width: 420, height: 34, borderRadius: 17, background: VIDRO.apagado,
                opacity: 0.12 + 0.07 * Math.sin(frame * 0.2) }} />
            ) : (
              <>
                <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 300, lineHeight: 1, color: VIDRO.acento, letterSpacing: -8,
                  opacity: interpolate(tot, [0, 0.35], [0, 1], clamp), transform: `translateY(${(1 - tot) * 70}px)`,
                  textShadow: `0 0 ${90 * acende}px ${VIDRO.acento}99` }}>
                  {total}
                </span>
                <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 96, color: VIDRO.tinta, letterSpacing: -1,
                  ...deslize(frame, { entra: imp + 4, dur: 16, de: "dir", dist: 60 }) }}>
                  {totalUnit}
                </span>
              </>
            )}
          </div>
        </Vidro>
      </div>
    </AbsoluteFill>
  );
};

export const MotionContaDosDuzentos: React.FC<ContaDosDuzentosProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

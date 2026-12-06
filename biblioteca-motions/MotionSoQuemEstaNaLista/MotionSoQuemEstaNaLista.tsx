import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, GlowDefs, KIN, OUT, SUCK, useImpact } from "./fx";
import { ScrimBox } from "./scrimBox";
import { Avatar, DONO, GEO, MORTO, NoIa, POSE_FULL, swDaPose } from "./avatarHumanoXIa";

const RAD = Math.PI / 180;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const hexVertices = (cx: number, cy: number, R: number, rot: number) =>
  Array.from({ length: 6 }, (_, k) => {
    const a = (rot - 90 + 60 * k) * RAD;
    return { x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R };
  });

const raioHex = (R: number, theta: number, rot: number) => {
  const ap = R * Math.cos(30 * RAD);
  let d = (((theta - (rot - 60)) % 60) + 60) % 60;
  if (d > 30) d -= 60;
  return ap / Math.cos(d * RAD);
};

const arestaDe = (theta: number, rot: number) =>
  ((Math.round((theta - (rot - 60)) / 60) % 6) + 6) % 6;

const normalDa = (k: number, rot: number) => rot - 60 + 60 * k;

const Cerca: React.FC<{
  cx: number; cy: number; R: number; rot: number; sw: number;

  draw: number[];

  fenda: number; fendaK: number;

  tremor: number[];
  cor: string; op: number; filtro?: string;
}> = ({ cx, cy, R, rot, sw, draw, fenda, fendaK, tremor, cor, op, filtro }) => {
  const v = hexVertices(cx, cy, R, rot);
  return (
    <g fill="none" stroke={cor} strokeWidth={sw} strokeLinecap="round" opacity={op} filter={filtro}>
      {Array.from({ length: 6 }, (_, k) => {
        const a = v[k];
        const b = v[(k + 1) % 6];
        const L = Math.hypot(b.x - a.x, b.y - a.y);
        const ux = (b.x - a.x) / L;
        const uy = (b.y - a.y) / L;

        const rec = k === fendaK ? fenda / 2 : 0;

        const n = normalDa(k, rot) * RAD;
        const tx = Math.cos(n) * 4 * (tremor[k] ?? 0);
        const ty = Math.sin(n) * 4 * (tremor[k] ?? 0);
        const x1 = a.x + ux * rec + tx;
        const y1 = a.y + uy * rec + ty;
        const x2 = b.x - ux * rec + tx;
        const y2 = b.y - uy * rec + ty;
        const seg = Math.max(1, L - rec * 2);
        const d = draw[k] ?? 1;
        if (d <= 0.01) return null;
        return (
          <path
            key={k}
            d={`M ${x1.toFixed(2)} ${y1.toFixed(2)} L ${x2.toFixed(2)} ${y2.toFixed(2)}`}
            strokeDasharray={seg}
            strokeDashoffset={seg * (1 - d)}
          />
        );
      })}
    </g>
  );
};

const Adereco: React.FC<{
  tipo: "bone" | "coque" | "barriga" | "nenhum";
  x: number; y: number; tam: number; cor: string; sw: number; op: number; lado: number;
}> = ({ tipo, x, y, tam, cor, sw, op, lado }) => {
  if (tipo === "nenhum" || op <= 0.01) return null;
  const s = tam / GEO.avatar.vb;
  const hy = y + (GEO.avatar.cabecaCy - GEO.avatar.vb / 2) * s;
  const hr = GEO.avatar.cabecaR * s;
  const p = { fill: "none", stroke: cor, strokeLinecap: "round" as const, opacity: op };
  if (tipo === "bone") {

    const r = hr * 1.14;
    return (
      <g {...p} strokeWidth={sw * 1.15}>
        <path d={`M ${x - r} ${hy - hr * 0.34} a ${r} ${r} 0 0 1 ${r * 2} 0`} />
        <path d={`M ${x + lado * hr * 0.62} ${hy - hr * 0.42} h ${lado * hr * 1.12}`} />
      </g>
    );
  }
  if (tipo === "coque") {

    return (
      <circle cx={x - lado * hr * 1.02} cy={hy - hr * 0.62} r={hr * 0.6} {...p} strokeWidth={sw} />
    );
  }

  const oy = y + (GEO.avatar.ombroY - GEO.avatar.vb / 2) * s;
  const ox = GEO.avatar.ombroR * s;
  return (
    <path
      d={`M ${x + lado * ox * 0.58} ${oy - ox * 1.12} q ${lado * ox * 1.24} ${ox * 0.68} ${lado * ox * 0.3} ${ox * 1.2}`}
      {...p}
      strokeWidth={sw}
    />
  );
};

export const soQuemEstaNaListaSchema = z.object({
  pose: z.enum(["ilha", "full"]).default("ilha"),
  transparent: z.boolean().default(true),
  durF: z.number().default(150),
  impactFrame: z.number().default(121),
  fadeOutF: z.number().default(9),

  zx: z.number().default(140),
  zy: z.number().default(30),
  zw: z.number().default(300),
  zh: z.number().default(340),
  scrimOp: z.number().default(0.45),
  scrimFeather: z.number().default(62),

  cercaR: z.number().default(120),
  cercaRot: z.number().default(0),
  giroDeg: z.number().default(0),
  cercaF: z.number().default(21),
  swBase: z.number().default(2.5),
  noR: z.number().default(32),

  nMensagens: z.number().default(6),
  msgAngulos: z.array(z.number()).default([205, 255, 305, 345, 35, 95]),
  entradaF: z.number().default(12),
  primeiroImpactoF: z.number().default(30),
  passoImpactoF: z.number().default(10),
  setimoAng: z.number().default(160),
  setimoF: z.number().default(109),

  nSilhuetas: z.number().default(5),
  silhuetaFrames: z.array(z.number()).default([12, 23, 34, 45, 59]),
  luzAmbiente: z.number().default(0.16),
});
export type SoQuemEstaNaListaProps = z.infer<typeof soQuemEstaNaListaSchema>;
export const soQuemEstaNaListaDefaults: SoQuemEstaNaListaProps = soQuemEstaNaListaSchema.parse({});

type Chegada = { ang: number; tam: number; adereco: "bone" | "coque" | "barriga" | "nenhum"; dr: number };
const FAMILIA: Chegada[][] = [
  [{ ang: 180, tam: 176, adereco: "bone", dr: 0 }],
  [{ ang: 2, tam: 152, adereco: "coque", dr: 0 }],
  [{ ang: 92, tam: 140, adereco: "barriga", dr: 0 }],
  [
    { ang: 263, tam: 138, adereco: "nenhum", dr: 0 },
    { ang: 289, tam: 130, adereco: "nenhum", dr: 12 },
  ],
  [
    { ang: 120, tam: 84, adereco: "nenhum", dr: 0 },
    { ang: 131, tam: 80, adereco: "nenhum", dr: 4 },
    { ang: 142, tam: 82, adereco: "nenhum", dr: 0 },
    { ang: 153, tam: 78, adereco: "nenhum", dr: 6 },
    { ang: 125, tam: 80, adereco: "nenhum", dr: 74 },
    { ang: 137, tam: 84, adereco: "nenhum", dr: 78 },
    { ang: 149, tam: 80, adereco: "nenhum", dr: 72 },
  ],
];

export const MotionSoQuemEstaNaLista: React.FC<SoQuemEstaNaListaProps> = (p) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cheia = p.pose === "full";
  const sw = cheia ? swDaPose(POSE_FULL, p.swBase) : p.swBase;

  const fade = cheia
    ? 1
    : interpolate(frame, [p.durF - p.fadeOutF, p.durF - 2], [1, 0], clamp);
  const entra = interpolate(frame, [0, 6], [0, 1], clamp);

  const cx = cheia ? 960 : p.zx + p.zw / 2;
  const cy = cheia ? 540 : p.zy + p.zh / 2;
  const rot = p.cercaRot + interpolate(frame, [0, p.durF], [0, p.giroDeg], clamp);

  const imp = useImpact(frame, fps, p.impactFrame, {
    shake: cheia ? 10 : 6,
    pulse: 0.1,
    flashDur: 9,
  });

  const drawCerca = Array.from({ length: 6 }, (_, k) =>
    cheia ? 1 : interpolate(frame, [p.cercaF + k * 1.2, p.cercaF + 8 + k * 1.2], [0, 1], clamp),
  );

  const batidas: { f: number; ang: number }[] = cheia
    ? FAMILIA.slice(0, p.nSilhuetas).map((g, i) => ({ f: p.silhuetaFrames[i] ?? 12, ang: g[0].ang }))
    : Array.from({ length: p.nMensagens }, (_, i) => ({
        f: p.primeiroImpactoF + i * p.passoImpactoF,
        ang: p.msgAngulos[i] ?? 0,
      }));

  const tremor = Array.from({ length: 6 }, (_, k) => {
    let t = 0;
    for (const b of batidas) {
      if (arestaDe(b.ang, rot) !== k) continue;
      t = Math.max(t, interpolate(frame - b.f, [0, 5], [1, 0], clamp));
    }
    if (cheia && frame >= p.impactFrame) {
      t = Math.max(t, interpolate(frame - p.impactFrame, [0, 6], [1, 0], clamp));
    }
    return t;
  });

  const fendaK = arestaDe(p.setimoAng, rot);
  const fenda = cheia
    ? 0
    : interpolate(frame, [p.setimoF, p.setimoF + 3, p.impactFrame, p.impactFrame + 6], [0, 30, 30, 0], clamp);

  const alarme =
    cheia && frame >= p.impactFrame ? interpolate(frame - p.impactFrame, [0, 6], [1, 0], clamp) : 0;
  const corCerca = alarme > 0.5 ? KIN.red : KIN.cyan;

  const verde = !cheia && frame >= p.impactFrame && frame < p.impactFrame + 6;
  const noNasce = interpolate(frame, [0, 10], [0, 1], clamp);
  const respiro = frame / (fps * 1.7);

  const raioNaBorda = (ang: number, margem = 14) => {
    const c = Math.abs(Math.cos(ang * RAD));
    const s = Math.abs(Math.sin(ang * RAD));
    const rx = c < 1e-3 ? 1e6 : (p.zw / 2 - margem) / c;
    const ry = s < 1e-3 ? 1e6 : (p.zh / 2 - margem) / s;
    return Math.min(rx, ry);
  };

  const posMsg = (i: number, f: number) => {
    const ang = p.msgAngulos[i] ?? 0;
    const hitF = p.primeiroImpactoF + i * p.passoImpactoF;
    const nascF = hitF - 20;
    const rHit = raioHex(p.cercaR, ang, rot) + 9;
    const a = ang * RAD;
    if (f <= hitF) {
      const t = interpolate(f, [nascF, hitF], [0, 1], { ...clamp, easing: SUCK });
      const r = lerp(raioNaBorda(ang), rHit, t);
      return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, t };
    }

    const n = normalDa(arestaDe(ang, rot), rot) * RAD;
    const dx = -Math.cos(a);
    const dy = -Math.sin(a);
    const dn = dx * Math.cos(n) + dy * Math.sin(n);
    const rx = dx - 2 * dn * Math.cos(n);
    const ry = dy - 2 * dn * Math.sin(n);
    const rico = interpolate(f - hitF, [0, 7], [0, 1], { ...clamp, easing: OUT });
    const orb = interpolate(f - hitF, [6, 26], [0, 1], { ...clamp, easing: SUCK });
    const hx = cx + Math.cos(a) * rHit;
    const hy = cy + Math.sin(a) * rHit;
    const bx = hx + rx * 38 * rico;
    const by = hy + ry * 38 * rico;
    const ao = (ang + (f - hitF) * 0.16) * RAD;
    const ro = raioHex(p.cercaR, ang + (f - hitF) * 0.16, rot) + 20;
    return { x: lerp(bx, cx + Math.cos(ao) * ro, orb), y: lerp(by, cy + Math.sin(ao) * ro, orb), t: 1 };
  };

  const posSil = (ang: number, tam: number, dr: number, f: number, chegaF: number) => {
    const a = ang * RAD;
    const rPousa = raioHex(p.cercaR, ang, rot) + tam * 0.54 + dr;
    const px = cx + Math.cos(a) * rPousa;
    const py = cy + Math.sin(a) * rPousa;
    const t = interpolate(f, [chegaF - 9, chegaF], [0, 1], { ...clamp, easing: SUCK });

    const mart = f > chegaF ? Math.max(0, Math.sin((f - chegaF) * (Math.PI / 3))) * -3 : 0;
    const r0 = 1180;
    const rr = lerp(r0, 0, t) + mart;
    return { x: px + Math.cos(a) * rr, y: py + Math.sin(a) * rr, t };
  };

  const clipId = "listaZona";
  const glowId = "listaGlow";
  const corHumano = DONO.humano;

  return (
    <AbsoluteFill style={{ backgroundColor: cheia ? KIN.bg : "transparent" }}>
      {cheia && (
        <AbsoluteFill
          style={{
            background:
              `radial-gradient(88% 98% at 50% 50%, rgba(40,60,76,${p.luzAmbiente}) 0%, ` +
              `rgba(28,40,52,${p.luzAmbiente * 0.97}) 62%, rgba(11,13,18,0) 97%)`,
          }}
        />
      )}
      {!cheia && (
        <ScrimBox
          x={p.zx}
          y={p.zy}
          w={p.zw}
          h={p.zh}
          fadeL={p.scrimFeather}
          fadeR={p.scrimFeather}
          fadeT={p.scrimFeather}
          fadeB={p.scrimFeather}
          op={p.scrimOp * fade * entra}
        />
      )}

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute" }}>
        <defs>
          <GlowDefs id={glowId} std={cheia ? 5 : 3} />
          <radialGradient id="listaFaisca">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.95} />
            <stop offset="42%" stopColor="#FFFFFF" stopOpacity={0.45} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
          </radialGradient>
          <clipPath id={clipId}>
            <rect x={p.zx} y={p.zy} width={p.zw} height={p.zh} />
          </clipPath>
        </defs>
        <g clipPath={cheia ? undefined : `url(#${clipId})`} opacity={fade}>
          <g transform={`translate(${imp.shakeX.toFixed(2)} ${imp.shakeY.toFixed(2)})`}>
            <polygon
              points={hexVertices(cx, cy, p.cercaR * 0.985, rot)
                .map((v) => `${v.x.toFixed(1)},${v.y.toFixed(1)}`)
                .join(" ")}
              fill={KIN.cyan}
              fillOpacity={cheia ? 0.07 : 0.09}
              opacity={cheia ? 1 : Math.min(...drawCerca)}
            />

            <Cerca
              cx={cx}
              cy={cy}
              R={p.cercaR}
              rot={rot}
              sw={sw}
              draw={drawCerca}
              fenda={fenda}
              fendaK={fendaK}
              tremor={tremor}
              cor={corCerca}
              op={1}
              filtro={`url(#${glowId})`}
            />

            <NoIa
              x={cx}
              y={cy}
              r={p.noR}
              estado={verde ? "fechada" : "acesa"}
              t={cheia ? 1 : noNasce}
              bracos={6}
              bracoT={0.34}
              pulso={verde ? 0.12 : 0}
              respiro={respiro}
              sw={sw * 1.05}
            />
            {verde && (
              <circle
                cx={cx}
                cy={cy}
                r={p.noR * 1.02}
                fill="none"
                stroke={KIN.green}
                strokeWidth={sw * 1.5}
                opacity={interpolate(frame - p.impactFrame, [0, 6], [1, 0.2], clamp)}
              />
            )}

            {!cheia &&
              Array.from({ length: p.nMensagens }, (_, i) => {
                const hitF = p.primeiroImpactoF + i * p.passoImpactoF;
                if (frame < hitF - 20) return null;
                const pos = posMsg(i, frame);
                const barrado = frame > hitF;
                const cor = barrado ? MORTO : corHumano;
                const opPonto = barrado ? 0.88 : 1;
                return (
                  <g key={`m${i}`}>
                    {!barrado &&
                      [1, 2, 3].map((b) => {
                        const q = posMsg(i, frame - b);
                        return (
                          <circle
                            key={b}
                            cx={q.x}
                            cy={q.y}
                            r={11 - b * 1.8}
                            fill={corHumano}
                            opacity={0.34 - b * 0.08}
                          />
                        );
                      })}
                    <circle cx={pos.x} cy={pos.y} r={barrado ? 9 : 11} fill={cor} opacity={opPonto} />
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={barrado ? 14 : 17}
                      fill="none"
                      stroke={cor}
                      strokeWidth={2}
                      opacity={opPonto * 0.7}
                    />
                    {frame >= hitF && frame < hitF + 8 && (
                      <circle
                        cx={cx + Math.cos((p.msgAngulos[i] ?? 0) * RAD) * raioHex(p.cercaR, p.msgAngulos[i] ?? 0, rot)}
                        cy={cy + Math.sin((p.msgAngulos[i] ?? 0) * RAD) * raioHex(p.cercaR, p.msgAngulos[i] ?? 0, rot)}
                        r={interpolate(frame - hitF, [0, 8], [6, 20], clamp)}
                        fill="none"
                        stroke={KIN.red}
                        strokeWidth={3}
                        opacity={interpolate(frame - hitF, [0, 8], [0.95, 0], clamp)}
                      />
                    )}
                  </g>
                );
              })}

            {!cheia &&
              frame >= p.setimoF - 8 &&
              (() => {
                const a = p.setimoAng * RAD;
                const r0 = raioHex(p.cercaR, p.setimoAng, rot) + 36;
                const t = interpolate(frame, [p.setimoF - 8, p.impactFrame], [0, 1], { ...clamp, easing: SUCK });
                const r = lerp(r0, 0, t);
                const x = cx + Math.cos(a) * r;
                const y = cy + Math.sin(a) * r;
                const opS = frame > p.impactFrame + 4 ? 0 : 1;
                return (
                  <g opacity={opS}>
                    {[1, 2, 3].map((b) => {
                      const tb = interpolate(frame - b, [p.setimoF - 8, p.impactFrame], [0, 1], { ...clamp, easing: SUCK });
                      const rb = lerp(r0, 0, tb);
                      return (
                        <circle
                          key={b}
                          cx={cx + Math.cos(a) * rb}
                          cy={cy + Math.sin(a) * rb}
                          r={12 - b * 1.9}
                          fill={KIN.green}
                          opacity={0.36 - b * 0.09}
                        />
                      );
                    })}
                    <circle cx={x} cy={y} r={12} fill={KIN.green} />
                    <circle cx={x} cy={y} r={19} fill="none" stroke={KIN.green} strokeWidth={3} opacity={0.85} />
                  </g>
                );
              })()}

            {cheia &&
              FAMILIA.slice(0, p.nSilhuetas).map((grupo, gi) => {
                const chegaF = p.silhuetaFrames[gi] ?? 12;
                if (frame < chegaF - 9) return null;
                return (
                  <g key={`g${gi}`}>
                    {grupo.map((c, j) => {
                      const s = posSil(c.ang, c.tam, c.dr, frame, chegaF + j);
                      if (s.t <= 0.01) return null;
                      const lado = Math.cos(c.ang * RAD) > 0 ? -1 : 1;
                      return (
                        <g key={j}>
                          <Avatar
                            x={s.x}
                            y={s.y}
                            tam={c.tam}
                            estado="acesa"
                            dono="humano"
                            t={Math.min(1, s.t * 1.6)}
                            respiro={respiro + gi * 0.2}
                            sw={sw}
                          />
                          <Adereco
                            tipo={c.adereco}
                            x={s.x}
                            y={s.y}
                            tam={c.tam}
                            cor={corHumano}
                            sw={sw}
                            op={Math.min(1, s.t * 1.6)}
                            lado={lado}
                          />
                        </g>
                      );
                    })}
                  </g>
                );
              })}

            {batidas.map((b, i) => {
              const dt = frame - b.f;
              if (dt < 0 || dt > 2) return null;
              const bx = cx + Math.cos(b.ang * RAD) * raioHex(p.cercaR, b.ang, rot);
              const by = cy + Math.sin(b.ang * RAD) * raioHex(p.cercaR, b.ang, rot);
              const base = cheia ? 54 : 24;
              return (
                <g key={`fl${i}`} opacity={1 - dt * 0.42}>
                  <circle cx={bx} cy={by} r={base * (1 + dt * 0.35)} fill="url(#listaFaisca)" />
                  <circle
                    cx={bx}
                    cy={by}
                    r={base * (0.34 + dt * 0.5)}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth={sw}
                    opacity={0.9 - dt * 0.3}
                  />
                </g>
              );
            })}
          </g>
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: cheia ? 0 : p.zx,
          top: cheia ? 0 : p.zy,
          width: cheia ? 1920 : p.zw,
          height: cheia ? 1080 : p.zh,
          background: `radial-gradient(50% 50% at 50% 50%, #FFFFFF, transparent 66%)`,
          mixBlendMode: "screen",
          opacity: imp.flash * fade,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

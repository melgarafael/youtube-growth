import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, Ricochet, SNAP, useImpact, Vignette } from "./fx";
import { Rot } from "./kitB3";

export const canaisETimesAutonomosSchema = z.object({
  durF: z.number(),
  fYoutube: z.number(),
  fAfiliado: z.number(),
  fTiktok: z.number(),
  fInstagram: z.number(),
  fCanais: z.number(),
  fDistribuicao: z.number(),
  repete: z.array(z.number()),
  fMarca: z.number(),
  fTimes: z.number(),
  times: z.array(z.number()),
  fSistema: z.number(),
  fFabrica: z.number(),
  fCem: z.number(),
  canaisRotulos: z.array(z.string()),
  timesRotulos: z.array(z.string()),
  rotuloAfiliado: z.string(),
  rotuloMarca: z.string(),
  rotuloCem: z.string(),
});
export type CanaisETimesAutonomosProps = z.infer<typeof canaisETimesAutonomosSchema>;

export const canaisETimesAutonomosDefaults: CanaisETimesAutonomosProps = {
  durF: 740,
  fYoutube: 38,
  fAfiliado: 95,
  fTiktok: 161,
  fInstagram: 184,
  fCanais: 233,
  fDistribuicao: 261,
  repete: [298, 314, 335],
  fMarca: 373,
  fTimes: 425,
  times: [467, 490, 544, 634],
  fSistema: 565,
  fFabrica: 607,
  fCem: 700,
  canaisRotulos: ["YOUTUBE", "TIKTOK", "INSTAGRAM"],
  timesRotulos: ["MÉTRICAS", "RELATÓRIO", "CRM", "SOFTWARE HOUSE"],
  rotuloAfiliado: "AFILIADO",
  rotuloMarca: "MARCA",
  rotuloCem: "100%",
};

const NX = 330;
const NY = 540;
const CX = 860;
const CYS = [250, 540, 830];
const MX = 1560;
const TG = { x: 1230, y: 196 };
const TEAMS = [
  { x: -260, y: 300 },
  { x: -260, y: 770 },
  { x: -860, y: 300 },
  { x: -860, y: 770 },
];
const IO = Easing.inOut(Easing.cubic);
const CORES_CANAL = [KIN.red, KIN.paper, KIN.gold];

const hex = (r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");
const selo = (r: number, n = 14) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = (i / (n * 2)) * Math.PI * 2;
    const rr = i % 2 ? r * 0.88 : r;
    return `${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`;
  }).join(" ");
const estrela = (r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    return `${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`;
  }).join(" ");

const IconeCanal: React.FC<{ i: number; cor: string }> = ({ i, cor }) => {
  const st = { fill: "none", stroke: cor, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  if (i === 0)
    return (
      <g>
        <rect x={-66} y={-48} width={132} height={84} rx={10} {...st} />
        <path d="M -14 -26 L 22 -6 L -14 14 Z" fill={cor} stroke={cor} strokeWidth={4} strokeLinejoin="round" />
        <path d="M -30 52 h 60 M 0 36 v 16" {...st} />
      </g>
    );
  if (i === 1)
    return (
      <g>
        <rect x={-34} y={-56} width={68} height={112} rx={12} {...st} />
        <path d="M -10 -18 L 16 -2 L -10 14 Z" fill={cor} stroke={cor} strokeWidth={4} strokeLinejoin="round" />
        <path d="M -12 38 h 24" {...st} />
        <path d="M 50 -24 q 16 22 0 44 M 66 -38 q 28 36 0 72" {...st} strokeWidth={4} />
      </g>
    );
  return (
    <g>
      <rect x={-54} y={-50} width={108} height={100} rx={10} {...st} />
      <path d="M -44 34 L -12 -4 L 10 20 L 24 6 L 44 34" {...st} />
      <circle cx={24} cy={-22} r={10} fill={cor} />
    </g>
  );
};

const IconeTime: React.FC<{ i: number; cor: string; f: number }> = ({ i, cor, f }) => {
  const st = { fill: "none", stroke: cor, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  if (i === 0)
    return (
      <g>
        {[0, 1, 2].map((k) => {
          const h = 18 + k * 14 + 6 * Math.sin(f * 0.15 + k * 2);
          return <rect key={k} x={-28 + k * 22} y={24 - h} width={13} height={h} fill={cor} />;
        })}
        <path d="M -34 26 h 68" {...st} strokeWidth={4} />
      </g>
    );
  if (i === 1)
    return (
      <g>
        <path d="M -22 -30 h 30 l 14 14 v 46 h -44 z" {...st} />
        <path d="M -12 -4 h 24 M -12 10 h 24 M -12 -16 h 12" {...st} strokeWidth={4} />
      </g>
    );
  if (i === 2)
    return (
      <g>
        <rect x={-34} y={-26} width={68} height={52} rx={8} {...st} />
        <circle cx={-14} cy={-6} r={8} fill={cor} />
        <path d="M -26 16 q 12 -16 24 0 M 8 -10 h 16 M 8 6 h 16" {...st} strokeWidth={4} />
      </g>
    );
  return (
    <g>
      <path d="M -14 -20 l -20 20 l 20 20 M 14 -20 l 20 20 l -20 20 M 6 -26 l -12 52" {...st} />
    </g>
  );
};

export const MotionCanaisETimesAutonomos: React.FC<CanaisETimesAutonomosProps> = (p) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = (at: number, c = { damping: 10, mass: 0.6, stiffness: 190 }) =>
    spring({ frame: f - at, fps, config: c });
  const rot = (at: number, d = 7) => interpolate(f, [at, at + d], [0, 1], clamp);
  const ip = (a: number, b: number, e = IO) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });
  const bump = (at: number) => 1 + 0.1 * Math.sin(Math.min(Math.max(sp(at), 0), 1) * Math.PI);

  const iMarca = useImpact(f, fps, p.fMarca, { shake: 3 });
  const iCem = useImpact(f, fps, p.fCem, { shake: 5 });
  const shX = iMarca.shakeX + iCem.shakeX;
  const shY = iMarca.shakeY + iCem.shakeY;

  const cam = ip(p.fTimes - 8, p.fTimes + 28);

  const abre = ip(p.fCanais - 10, p.fDistribuicao + 10);
  const camS = 1.18 - 0.18 * abre;
  const camX = 800 + 160 * abre + (-300 - 960) * cam;
  const ato1 = 1 - cam;
  const cem = f >= p.fCem;
  const cemS = cem ? 1 + 0.12 * Math.sin(Math.min(sp(p.fCem), 1) * Math.PI) + 0.02 * Math.sin((f - p.fCem) * 0.5) : 1;

  const nasc = [p.fYoutube, p.fTiktok, p.fInstagram];
  const dist = ip(p.fDistribuicao, p.fDistribuicao + 30);
  const marca = sp(p.fMarca, { damping: 9, mass: 0.6, stiffness: 200 });
  const marcaOn = f >= p.fMarca;
  const tronco = ip(p.fTimes + 4, p.fTimes + 36);
  const corNucleo = cem ? KIN.green : KIN.cyan;

  const alvo = (y: number) => ({ x: MX - 135, y: NY + (y - NY) * 0.22 });

  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <Vignette color={cem ? KIN.green : cam > 0.5 ? KIN.gold : KIN.cyan} />
      <svg viewBox="0 0 1920 1080" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="ctGlow" filterUnits="userSpaceOnUse" x={-1800} y={-300} width={4200} height={1700}>
            <feGaussianBlur stdDeviation={5} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g transform={`translate(${960 + shX} ${540 + shY}) scale(${camS}) translate(${-camX} -540)`}>
          <g filter="url(#ctGlow)">
            <g opacity={ato1}>
            {CYS.map((y, i) => {
              const b = nasc[i];
              const on = f >= b;
              const cor = CORES_CANAL[i];
              const w = ip(b - 6, b + 8);
              const s = on ? Math.min(sp(b), 1.12) * bump(p.repete[i] ?? 9999) * (i === 0 ? 1 : 1) : 1;
              const a = alvo(y);
              const fluxo = f >= p.fCanais;
              return (
                <g key={i}>
                  {!on ? (
                    <rect x={CX - 115} y={y - 82} width={230} height={164} rx={16} fill="none" stroke={KIN.grid}
                          strokeWidth={3} strokeDasharray="10 12" strokeDashoffset={-f * 0.5} />
                  ) : null}
                  <path d={`M ${NX + 108} ${NY} L ${NX + 250} ${NY} L ${NX + 250} ${y} L ${CX - 115} ${y}`} fill="none"
                        stroke={fluxo ? KIN.cyan : cor} strokeWidth={fluxo ? 5 : 3} opacity={0.75} pathLength={1}
                        strokeDasharray={1} strokeDashoffset={1 - w} />
                  {on
                    ? [0, 1, 2].map((k) => {
                        const t = (f * (fluxo ? 0.03 : 0.018) + k / 3 + i * 0.2) % 1;
                        const seg1 = 142, seg2 = Math.abs(y - NY), seg3 = CX - 115 - NX - 250;
                        const d = t * (seg1 + seg2 + seg3);
                        const px = d < seg1 ? NX + 108 + d : d < seg1 + seg2 ? NX + 250 : NX + 250 + (d - seg1 - seg2);
                        const py = d < seg1 ? NY : d < seg1 + seg2 ? NY + Math.sign(y - NY) * (d - seg1) : y;
                        return fluxo ? (
                          <rect key={k} x={px - 11} y={py - 8} width={22} height={16} rx={3} fill={KIN.cyan} />
                        ) : (
                          <circle key={k} cx={px} cy={py} r={6} fill={KIN.paper} />
                        );
                      })
                    : null}
                  {on ? (
                    <g transform={`translate(${CX} ${y}) scale(${s})`}>
                      <rect x={-115} y={-82} width={230} height={164} rx={16} fill={KIN.bg} stroke={cor} strokeWidth={5} />
                      <rect x={-115} y={-82} width={230} height={164} rx={16} fill={`${cor}14`} />
                      <IconeCanal i={i} cor={cor} />
                    </g>
                  ) : null}
                  {dist > 0 ? (
                    <g>
                      <line x1={CX + 115} y1={y} x2={CX + 115 + (a.x - CX - 115) * dist} y2={y + (a.y - y) * dist}
                            stroke={cor} strokeWidth={4} opacity={0.8} />
                      {dist >= 1 ? (
                        <>
                          <path d="M -22 -14 L 0 0 L -22 14" fill="none" stroke={cor} strokeWidth={5}
                                strokeLinecap="round" strokeLinejoin="round"
                                transform={`translate(${a.x} ${a.y}) rotate(${(Math.atan2(a.y - y, a.x - CX - 115) * 180) / Math.PI})`} />
                          {[0, 1].map((k) => {
                            const t = (f * 0.028 + k / 2 + i * 0.3) % 1;
                            return (
                              <circle key={k} cx={CX + 115 + (a.x - CX - 115) * t} cy={y + (a.y - y) * t} r={7}
                                      fill={cor} />
                            );
                          })}
                        </>
                      ) : null}
                    </g>
                  ) : null}
                </g>
              );
            })}

            {f >= p.fAfiliado ? (
              <g>
                <line x1={CX + 115} y1={CYS[0] - 30} x2={TG.x - 160} y2={TG.y} stroke={KIN.green} strokeWidth={4}
                      opacity={rot(p.fAfiliado, 6)} />
                <g transform={`translate(${TG.x} ${TG.y}) scale(${Math.min(sp(p.fAfiliado), 1.12)}) rotate(${Math.sin(f * 0.08) * 2.5})`}>
                  <path d="M -160 0 L -118 -50 L 150 -50 L 150 50 L -118 50 Z" fill={`${KIN.green}1C`} stroke={KIN.green}
                        strokeWidth={5} strokeLinejoin="round" />
                  <circle cx={-122} cy={0} r={9} fill="none" stroke={KIN.green} strokeWidth={4} />
                </g>
                {[0, 1, 2].map((k) => {
                  const t = (f * 0.022 + k / 3) % 1;
                  const x = TG.x + 185 + t * 120;
                  const y = TG.y - 10 - Math.sin(t * Math.PI) * 60 + t * 60;
                  return (
                    <g key={k} transform={`translate(${x} ${y})`} opacity={Math.min(1, (f - p.fAfiliado - 6) / 8) * (1 - t * t)}>
                      <circle r={30} fill={`${KIN.green}26`} stroke={KIN.green} strokeWidth={5} />
                      <circle r={18} fill="none" stroke={KIN.green} strokeWidth={3} opacity={0.6} />
                      <line x1={0} y1={-10} x2={0} y2={10} stroke={KIN.green} strokeWidth={5} strokeLinecap="round" />
                    </g>
                  );
                })}
              </g>
            ) : null}

            {dist > 0 && !marcaOn ? (
              <circle cx={MX} cy={NY} r={112} fill="none" stroke={KIN.grid} strokeWidth={3} strokeDasharray="10 12"
                      strokeDashoffset={-f * 0.6} opacity={dist} />
            ) : null}
            {marcaOn ? (
              <g transform={`translate(${MX} ${NY}) scale(${Math.min(marca, 1.15)}) rotate(${f * 0.25})`}>
                <polygon points={selo(118)} fill={`${KIN.gold}1C`} stroke={KIN.gold} strokeWidth={5}
                         strokeLinejoin="round" />
                <circle r={84} fill="none" stroke={KIN.gold} strokeWidth={3} opacity={0.6} />
                <polygon points={estrela(52)} fill={`${KIN.gold}55`} stroke={KIN.gold} strokeWidth={4}
                         strokeLinejoin="round" transform={`rotate(${-f * 0.25})`} />
              </g>
            ) : null}

            </g>
            {cam > 0 ? (
              <g opacity={cam}>
                <line x1={NX + 108} y1={NY} x2={NX + 700} y2={NY} stroke={KIN.cyan} strokeWidth={5} opacity={0.75} />
                {[0, 1, 2].map((k) => (
                  <rect key={k} x={NX + 108 + 560 * ((f * 0.02 + k / 3) % 1) - 11} y={NY - 8} width={22} height={16}
                        rx={3} fill={KIN.cyan} />
                ))}
              </g>
            ) : null}

            {tronco > 0 ? (
              <>
                <line x1={NX - 108} y1={NY} x2={NX - 108 + (TEAMS[2].x - NX + 108) * tronco} y2={NY} stroke={corNucleo}
                      strokeWidth={5} opacity={0.8} />
                {[0, 1, 2, 3].map((k) => {
                  const t = (f * 0.014 + k / 4) % 1;
                  return t < tronco ? (
                    <rect key={k} x={NX - 108 + (TEAMS[2].x - NX + 108) * t - 11} y={NY - 8} width={22} height={16}
                          rx={3} fill={corNucleo} />
                  ) : null;
                })}
              </>
            ) : null}
            {TEAMS.map((tm, i) => {
              const b = p.times[i];
              const pre = i === 3 ? p.fFabrica : b - 8;
              const ramo = ip(pre, b);
              if (ramo <= 0)
                return cam > 0 ? (
                  <rect key={i} x={tm.x - 170} y={tm.y - 118} width={340} height={194} rx={16} fill="none"
                        stroke={KIN.grid} strokeWidth={3} strokeDasharray="10 12" strokeDashoffset={-f * 0.6}
                        opacity={cam} />
                ) : null;
              const on = f >= b;
              const cima = tm.y < NY;
              const yFim = cima ? tm.y + 76 : tm.y - 118;
              const cor = cem ? KIN.green : KIN.gold;
              const s = on ? Math.min(sp(b), 1.12) * (i === 2 ? bump(p.fSistema) : 1) * cemS : 1;
              return (
                <g key={i}>
                  <line x1={tm.x} y1={NY} x2={tm.x} y2={NY + (yFim - NY) * ramo} stroke={cor} strokeWidth={4}
                        opacity={0.8} />
                  <circle cx={tm.x} cy={NY} r={9} fill={cor} />
                  {on ? (
                    <>
                      <circle cx={tm.x} cy={NY + (yFim - NY) * ((f * 0.03 + i * 0.25) % 1)} r={7} fill={KIN.paper} />
                      <g transform={`translate(${tm.x} ${tm.y}) scale(${s})`}>
                        <rect x={-52} y={-118} width={104} height={84} rx={14} fill={KIN.bg} stroke={KIN.paper}
                              strokeWidth={4} />
                        <g transform="translate(0 -76)"><IconeTime i={i} cor={KIN.paper} f={f} /></g>
                        <path d="M -130 36 H 130 M 0 -34 V 36 M -130 36 L 0 -34 L 130 36" fill="none" stroke={cor}
                              strokeWidth={3} opacity={0.55} />
                        {[-130, 0, 130].map((dx, k) => (
                          <g key={k} transform={`translate(${dx} 36)`}>
                            <polygon points={hex(40)} fill={KIN.bg} stroke={cor} strokeWidth={5} />
                            <polygon points={hex(40)} fill={`${cor}20`} />
                            <circle r={10} fill={cor} opacity={0.5 + 0.5 * Math.sin(f * 0.3 + k * 2.1 + i)} />
                          </g>
                        ))}
                        <circle cx={-130 + 260 * ((f * 0.025 + i * 0.3) % 1)} cy={36} r={6} fill={KIN.paper} />
                      </g>
                    </>
                  ) : (
                    <rect x={tm.x - 170} y={tm.y - 118} width={340} height={194} rx={16} fill="none" stroke={KIN.grid}
                          strokeWidth={3} strokeDasharray="10 12" strokeDashoffset={-f * 0.6} />
                  )}
                </g>
              );
            })}

            <g transform={`translate(${NX} ${NY}) scale(${cemS * (1 + 0.025 * Math.sin(f * 0.14))})`}>
              {[0, 1].map((k) => {
                const t = (f * 0.016 + k / 2) % 1;
                return (
                  <circle key={k} r={108 + 70 * t} fill="none" stroke={corNucleo} strokeWidth={3} opacity={0.5 * (1 - t)} />
                );
              })}
              {[-48, 0, 48].map((d) => (
                <g key={d} stroke={corNucleo} strokeWidth={5} strokeLinecap="round">
                  <line x1={d} y1={-94} x2={d} y2={-116} /><line x1={d} y1={94} x2={d} y2={116} />
                  <line x1={-94} y1={d} x2={-116} y2={d} /><line x1={94} y1={d} x2={116} y2={d} />
                </g>
              ))}
              <rect x={-94} y={-94} width={188} height={188} rx={22} fill={KIN.bg} stroke={corNucleo} strokeWidth={6} />
              <rect x={-94} y={-94} width={188} height={188} rx={22} fill={`${corNucleo}18`} />
              <polygon points={hex(56)} fill="none" stroke={corNucleo} strokeWidth={4} transform={`rotate(${f * 0.9})`} />
              <circle r={20} fill={corNucleo} opacity={0.6 + 0.4 * Math.sin(f * 0.3)} />
            </g>
          </g>

          <g opacity={ato1}>
          {CYS.map((y, i) => (
            <Rot key={i} t={p.canaisRotulos[i] ?? ""} x={CX} y={y + 112} fs={38} anchor="middle"
                 fill={CORES_CANAL[i]} o={rot(nasc[i] + 3, 6)} />
          ))}
          <Rot t={p.rotuloAfiliado} x={TG.x + 22} y={TG.y} fs={40} anchor="middle" fill={KIN.green}
               o={rot(p.fAfiliado + 3, 6)} />
          <Rot t={p.rotuloMarca} x={MX} y={NY + 170} fs={56 * (0.85 + 0.15 * Math.min(marca, 1.1))} anchor="middle"
               fill={KIN.gold} o={rot(p.fMarca, 4)} />
          </g>
          {TEAMS.map((tm, i) => (
            <Rot key={i} t={p.timesRotulos[i] ?? ""} x={tm.x} y={tm.y < NY ? tm.y - 160 : tm.y + 130} fs={44}
                 anchor="middle" fill={cem ? KIN.green : KIN.gold} o={rot(p.times[i] + 2, 6)} />
          ))}
          <Rot t={p.rotuloCem} x={NX} y={250} fs={170 * (cem ? 0.7 + 0.3 * Math.min(sp(p.fCem, { damping: 8, mass: 0.6, stiffness: 220 }), 1.15) : 1)}
               anchor="middle" fill={KIN.green} o={rot(p.fCem, 3)} />
        </g>
      </svg>

      {marcaOn && f < p.fMarca + 30 ? (
        <div style={{ position: "absolute", left: MX, top: NY, width: 0, height: 0 }}>
          <Ricochet frame={f} fps={fps} impactFrame={p.fMarca} colors={[KIN.gold, KIN.paper]} count={16} spread={260} />
        </div>
      ) : null}
      {cem ? (
        <div style={{ position: "absolute", left: NX + 1260, top: NY, width: 0, height: 0 }}>
          <Ricochet frame={f} fps={fps} impactFrame={p.fCem} colors={[KIN.green, KIN.gold]} count={20} spread={420} />
        </div>
      ) : null}
      {iMarca.flash > 0.004 ? <Flash opacity={iMarca.flash * 0.6} color={KIN.gold} at="81% 50%" /> : null}
      {iCem.flash > 0.004 ? <Flash opacity={iCem.flash * 0.85} color={KIN.green} at="60% 50%" /> : null}
    </AbsoluteFill>
  );
};

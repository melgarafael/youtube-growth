import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro, comAlfa } from "./vidro";
import { CEL_W, Celular } from "./MotionCelularChatbot";

export const followUpPassivoSchema = z.object({ durF: z.number(), transparent: z.boolean().optional() });
export type FollowUpPassivoProps = z.infer<typeof followUpPassivoSchema>;
export const followUpPassivoDefaults: FollowUpPassivoProps = { durF: 126 };

const F_ME = 12;
const F_CHAMA = 26;
const F_DAQUI = 33;
const F_FOLHAS = [44, 53, 62];
const F_DIAS = 50;
const F_O = 85;
const F_FAZ = 97;
const F_ISSO = 107;

const PX = 390, PY = 200;
const CAL = { cx: 1340, cy: 540, w: 420, h: 470 };
const LEAD_Y = 316, IA_Y = 446;
type Pt = [number, number];
type Bz = [Pt, Pt, Pt, Pt];
const bz = (t: number, [a, b, c, d]: Bz): Pt => {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]];
};
const dPath = ([a, b, c, d]: Bz) => `M ${a[0]} ${a[1]} C ${b[0]} ${b[1]}, ${c[0]} ${c[1]}, ${d[0]} ${d[1]}`;
const IDA: Bz = [[PX + 244, PY + LEAD_Y + 31], [960, PY + LEAD_Y + 31], [980, 450], [CAL.cx - CAL.w / 2, 450]];
const VOLTA: Bz = [[CAL.cx - CAL.w / 2, 660], [980, 660], [960, PY + IA_Y + 31], [PX + CEL_W - 18, PY + IA_Y + 31]];

const ent = (f: number, at: number, d = 14) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });

const Calendarinho: React.FC<{ x: number; y: number; cor: string }> = ({ x, y, cor }) => (
  <g transform={`translate(${x} ${y})`} stroke={cor} strokeWidth={2.6}>
    <rect x={-13} y={-11} width={26} height={24} rx={4} />
    <path d="M -13 -3 H 13 M -6 -15 V -8 M 6 -15 V -8" />
  </g>
);

const Conteudo: React.FC<FollowUpPassivoProps> = () => {
  const f = useCurrentFrame();
  const lead = ent(f, F_ME - 2);
  const ia = ent(f, F_FAZ - 2);
  const check = ent(f, F_ISSO - 3, 10);
  const ida = interpolate(f, [F_CHAMA - 2, F_DAQUI + 8], [0, 1], { ...clamp, easing: PASSEIO });
  const volta = interpolate(f, [F_O, F_FAZ - 2], [0, 1], { ...clamp, easing: PASSEIO });
  const cal = deslize(f, { entra: F_DAQUI - 3, de: "dir", dist: 120 });
  const folha = F_FOLHAS.filter((t) => f >= t - 4).length;
  const tres = ent(f, F_FOLHAS[2] + 4, 10);

  const leadAceso = Math.max(0, lead - ida * 0.6);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="followuppassivo" />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
        <path d={dPath(IDA)} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.5}
              pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ida} />
        {ida > 0 && ida < 1 ? (() => { const [x, y] = bz(ida, IDA); return <circle cx={x} cy={y} r={10} fill={VIDRO.tinta} />; })() : null}
        <path d={dPath(VOLTA)} stroke={VIDRO.acento} strokeWidth={3.5} opacity={0.85}
              pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - volta} />
        {volta > 0 && volta < 1 ? (() => { const [x, y] = bz(volta, VOLTA); return (
          <circle cx={x} cy={y} r={12} fill={VIDRO.acento} style={{ filter: `drop-shadow(0 0 14px ${VIDRO.acento})` }} />
        ); })() : null}
      </svg>

      <div style={{ position: "absolute", left: PX, top: PY }}>
        <Celular borda={ia > 0 ? 0.25 + 0.5 * check : 0}>
          <g>
            <rect x={114} y={156} width={200} height={62} rx={18} fill={comAlfa(VIDRO.acento, 0.16)} stroke={VIDRO.acento} strokeWidth={2} strokeOpacity={0.6} />
            <path d="M 136 180 H 270 M 136 198 H 230" stroke={VIDRO.acento} strokeWidth={5} opacity={0.8} />
            <rect x={26} y={236} width={190} height={62} rx={18} fill="rgba(255,255,255,0.09)" stroke={VIDRO.apagado} strokeWidth={2} strokeOpacity={0.55} />
            <path d="M 48 267 H 170" stroke={VIDRO.tinta} strokeWidth={5} opacity={0.6} />
          </g>
          {lead > 0 ? (
            <g transform={`translate(0 ${(1 - lead) * 20})`} opacity={Math.min(1, lead * 2.5)}>
              <rect x={26} y={LEAD_Y} width={218} height={62} rx={18} fill="rgba(255,255,255,0.12)"
                    stroke={VIDRO.tinta} strokeWidth={2.5} strokeOpacity={0.45 + 0.5 * leadAceso} />
              <path d={`M 48 ${LEAD_Y + 22} H 170 M 48 ${LEAD_Y + 40} H 130`} stroke={VIDRO.tinta} strokeWidth={5} opacity={0.9} />
              <Calendarinho x={212} y={LEAD_Y + 31} cor={VIDRO.tinta} />
            </g>
          ) : null}
          {ia > 0 ? (
            <g transform={`translate(${(1 - ia) * 30} 0)`} opacity={Math.min(1, ia * 2.5)}>
              <rect x={96} y={IA_Y} width={220} height={62} rx={18} fill={VIDRO.acento} opacity={0.92} />
              <path d={`M 120 ${IA_Y + 22} H 278 M 120 ${IA_Y + 40} H 232`} stroke="#03161A" strokeWidth={5} />
            </g>
          ) : null}
          {check > 0 ? (
            <g transform={`translate(56 ${IA_Y + 31}) scale(${0.6 + 0.4 * check})`} opacity={check}>
              <circle r={32 + ((f - F_ISSO) % 30) * 0.6} stroke={VIDRO.acento} strokeWidth={3} opacity={Math.max(0, 1 - ((f - F_ISSO) % 30) / 30)} />
              <circle r={30} fill="#06222A" stroke={VIDRO.acento} strokeWidth={4} style={{ filter: `drop-shadow(0 0 16px ${VIDRO.acento})` }} />
              <path d="M -13 1 L -4 10 L 14 -9" stroke={VIDRO.acento} strokeWidth={6}
                    pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ent(f, F_ISSO, 8)} />
            </g>
          ) : null}
        </Celular>
      </div>

      <div style={{ position: "absolute", left: CAL.cx - CAL.w / 2, top: CAL.cy - CAL.h / 2, width: CAL.w, height: CAL.h, transform: cal.transform }}>
        <Vidro densidade={0.78} brilho={interpolate(f - F_DAQUI, [0, 28], [0.1, 1], { ...clamp, easing: DESLIZE })}
               style={{ opacity: Number(cal.opacity), height: CAL.h,
                 boxShadow: `0 34px 90px rgba(0,0,0,0.46), inset 0 1.5px 0 rgba(255,255,255,0.42), inset 0 0 0 ${3 * tres}px ${VIDRO.acento}, 0 0 ${50 * tres}px ${comAlfa(VIDRO.acento, 0.35 * tres)}` }}>
          <div style={{ height: 96, background: `${comAlfa(VIDRO.acento, 0.12 + 0.2 * tres)}`, borderBottom: `2px solid rgba(255,255,255,0.12)` }}>
            <svg viewBox={`0 0 ${CAL.w} 96`} width={CAL.w} height={96} fill="none">
              {[130, 290].map((x) => <rect key={x} x={x - 9} y={-6} width={18} height={50} rx={9} fill="#0B151C" stroke={VIDRO.tinta} strokeWidth={3} />)}
            </svg>
          </div>
          <div style={{ position: "relative", height: CAL.h - 96, perspective: 900 }}>
            <Folha n={folha} cor={folha === 3 ? VIDRO.acento : VIDRO.tinta} brilho={tres} rotulo={ent(f, F_DIAS - 2)} />
            {F_FOLHAS.map((t, i) => {
              const v = interpolate(f, [t - 4, t + 4], [0, 1], { ...clamp, easing: PASSEIO });
              if (v <= 0 || v >= 1) return null;
              return (
                <div key={i} style={{ position: "absolute", inset: 0, transformOrigin: "50% 0%",
                  transform: `rotateX(${v * 100}deg)`, opacity: 1 - v * 0.6, background: "#0E1A21", backfaceVisibility: "hidden" }}>
                  <Folha n={i} cor={VIDRO.tinta} brilho={0} rotulo={i === 0 ? 0 : 1} />
                </div>
              );
            })}
          </div>
        </Vidro>
      </div>
    </AbsoluteFill>
  );
};

const Folha: React.FC<{ n: number; cor: string; brilho: number; rotulo: number }> = ({ n, cor, brilho, rotulo }) => (
  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
    {n === 0 ? (
      <svg viewBox="0 0 200 120" width={200} height={120} fill="none" strokeLinecap="round">
        <path d="M 30 40 H 170 M 30 80 H 130" stroke={VIDRO.apagado} strokeWidth={8} opacity={0.35} />
      </svg>
    ) : (
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 230, lineHeight: 1, color: cor, letterSpacing: -6,
        textShadow: brilho > 0 ? `0 0 ${60 * brilho}px ${VIDRO.acento}88` : "0 6px 24px #000A", fontVariantNumeric: "tabular-nums" }}>{n}</div>
    )}
    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 50, color: VIDRO.apagado, marginTop: 6, opacity: rotulo,
      letterSpacing: -0.5 }}>dias</div>
  </div>
);

export const MotionFollowUpPassivo: React.FC<FollowUpPassivoProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

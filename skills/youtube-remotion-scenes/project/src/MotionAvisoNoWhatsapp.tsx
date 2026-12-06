import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro } from "./vidro";

export const avisoNoWhatsappSchema = z.object({ durF: z.number() });
export type AvisoNoWhatsappProps = z.infer<typeof avisoNoWhatsappSchema>;
export const avisoNoWhatsappDefaults: AvisoNoWhatsappProps = { durF: 566 };

type Pt = [number, number];
type Bz = [Pt, Pt, Pt, Pt];
const bz = (t: number, [a, b, c, d]: Bz): Pt => {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]];
};
const dPath = ([a, b, c, d]: Bz) => `M ${a[0]} ${a[1]} C ${b[0]} ${b[1]}, ${c[0]} ${c[1]}, ${d[0]} ${d[1]}`;
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
const ent = (f: number, at: number, dur = 16) => interpolate(f - at, [0, dur], [0, 1], { ...clamp, easing: DESLIZE });
const passo = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: PASSEIO });
const foco = (f: number, ...j: Pt[]) => Math.max(...j.map(([a, b]) => Math.min(lin(f, a - 4, a + 6), 1 - lin(f, b, b + 14))));
const cor = (a: number, base: string = VIDRO.apagado) => interpolateColors(a, [0, 1], [base, VIDRO.acento]);
const ESCURO = "rgba(7,13,18,0.94)";

const CLIP = { x: 80, y: 330, w: 440, h: 380 };
const PONTE = { x: 760, y: 430, w: 260, h: 180 };
const EXCL = { x: 740, y: 190, w: 300, h: 110 };
const CEL = { x: 1450, y: 200, w: 330, h: 640 };
const MY = 520;
const IDA: Bz = [[1020, MY - 10], [1160, 430], [1310, 430], [1450, MY - 10]];
const VOLTA: Bz = [[1450, 570], [1310, 660], [1160, 660], [1020, 570]];
const ENVIOS = [172, 244, 366, 394, 422];
const VOO = 30;
const F_RESP = 480;

const borda = (a: number): React.CSSProperties => ({
  position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: a,
  boxShadow: `inset 0 0 0 2.5px ${VIDRO.acento}, 0 0 44px ${VIDRO.acento}55`,
});
const Balao: React.FC<{ x: number; y: number; op: number; cheio?: boolean }> = ({ x, y, op, cheio }) => (
  <g transform={`translate(${x} ${y})`} opacity={op}>
    <path d="M -38 -26 H 38 a 14 14 0 0 1 14 14 V 10 a 14 14 0 0 1 -14 14 H -14 L -34 42 L -30 24 H -38 a 14 14 0 0 1 -14 -14 V -12 a 14 14 0 0 1 14 -14 Z"
          fill={cheio ? VIDRO.acento : ESCURO} stroke={VIDRO.acento} strokeWidth={4} />
    <path d="M -28 -8 H 28 M -28 8 H 10" stroke={cheio ? "#03161A" : VIDRO.acento} strokeWidth={4} />
  </g>
);

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();

  const aPonte = foco(f, [-10, 78], [512, 566]);
  const aZap = foco(f, [30, 78], [176, 196], [269, 289]);
  const aClip = foco(f, [81, 160]);
  const aCel = foco(f, [163, 196], [260, 289], [376, 469]);
  const aExcl = foco(f, [293, 372]);
  const entregue = lin(f, F_RESP + 56, F_RESP + 64);

  const ponte = deslize(f, { entra: -14, de: "baixo", dist: 90 });
  const clip = deslize(f, { entra: 81, de: "esq", dist: 130 });
  const cel = deslize(f, { entra: 163, de: "dir", dist: 130 });
  const excl = deslize(f, { entra: 289, de: "cima", dist: 90 });
  const junta = passo(f, 6, 30);
  const pCanal = passo(f, 28, 46), pFio = passo(f, 114, 132), pExcl = passo(f, 300, 314), pVolta = passo(f, F_RESP - 6, F_RESP + 12);
  const marcha = -f * 0.4;

  const fase = ((f - 198) / 24) % 4;
  const noAtivo = (k: number) => {
    if (f < 198) return 0;
    const d = Math.abs(fase - (k + 0.5));
    return Math.max(0, Math.min(1, 1.3 - Math.min(d, 4 - d) * 1.7));
  };
  const no = (k: number, x: number, y: number) => {
    const w = k === 3 ? Math.max(noAtivo(3), entregue) : noAtivo(k);
    const c = cor(Math.max(w, aClip * 0.7), VIDRO.tinta);
    return (
      <g key={k}>
        <rect x={x} y={y} width={100} height={64} rx={16} fill={VIDRO.acento} fillOpacity={0.28 * w} stroke={c} strokeWidth={4.5} />
        <circle cx={x + 30} cy={y + 32} r={9} fill={c} />
        <path d={`M ${x + 50} ${y + 32} H ${x + 80}`} stroke={c} strokeWidth={4.5} />
      </g>
    );
  };
  const rot = (corpo: number, cx: number, topo: number, a: number, entra: number, largura = 600): React.CSSProperties => {
    const d = deslize(f, { entra, de: "baixo", dist: 36 });
    return { position: "absolute", left: cx - largura / 2, width: largura, top: topo, textAlign: "center", fontFamily: SANS, fontWeight: 800,
      fontSize: corpo, letterSpacing: -1, lineHeight: 1.24, whiteSpace: "nowrap", textShadow: "0 4px 18px #000C",
      color: cor(a, VIDRO.tinta), opacity: Number(d.opacity) * (0.62 + 0.38 * a), transform: d.transform };
  };

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="avisozap" />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round"
           style={{ position: "absolute", inset: 0 }}>
        <g stroke={VIDRO.tinta} strokeWidth={2.5} strokeDasharray="8 12" strokeDashoffset={marcha}>
          <rect x={CLIP.x} y={CLIP.y} width={CLIP.w} height={CLIP.h} rx={30} opacity={0.2 * (1 - lin(f, 81, 93))} />
          <rect x={CEL.x} y={CEL.y} width={CEL.w} height={CEL.h} rx={52} opacity={0.2 * (1 - lin(f, 163, 175))} />
          <rect x={EXCL.x} y={EXCL.y} width={EXCL.w} height={EXCL.h} rx={30} opacity={0.2 * (1 - lin(f, 289, 301))} />
          <path d={`M ${CLIP.x + CLIP.w} ${MY} H ${PONTE.x}`} opacity={0.2 * (1 - pFio)} />
          <path d={dPath(IDA)} opacity={0.2 * (1 - pCanal)} />
          <path d={`M 890 ${EXCL.y + EXCL.h} V ${PONTE.y}`} opacity={0.2 * (1 - pExcl)} />
        </g>

        {pFio > 0 ? <path d={`M ${CLIP.x + CLIP.w} ${MY} H ${PONTE.x}`} stroke={cor(Math.max(foco(f, [114, 160]), entregue))} strokeWidth={3}
                          pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - pFio} /> : null}
        {pExcl > 0 ? <path d={`M 890 ${EXCL.y + EXCL.h} V ${PONTE.y}`} stroke={cor(aExcl)} strokeWidth={3}
                           pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - pExcl} /> : null}
        {pCanal > 0 ? <path d={dPath(IDA)} stroke={cor(aZap)} strokeWidth={3} opacity={0.55 + 0.45 * aZap} strokeDasharray="14 12" strokeDashoffset={-f * 1.4}
                            clipPath={`inset(0 ${(1 - pCanal) * 100}% 0 0)`} /> : null}
        {pVolta > 0 ? <path d={dPath(VOLTA)} stroke={VIDRO.acento} strokeWidth={3} strokeDasharray="14 12" strokeDashoffset={-f * 1.4} opacity={pVolta} /> : null}

        {ENVIOS.map((s, i) => {
          const t = (f - s) / VOO;
          const pre = lin(f, s - 16, s);
          return (
            <g key={i}>
              {pre > 0 && pre < 1 ? <circle cx={CLIP.x + CLIP.w + pre * (PONTE.x - CLIP.x - CLIP.w)} cy={MY} r={9} fill={VIDRO.acento} /> : null}
              {t >= 0 && t < 1 ? (() => { const [x, y] = bz(passo(t, 0, 1), IDA); return <Balao x={x} y={y} op={Math.min(1, t * 6, (1 - t) * 6)} />; })() : null}
            </g>
          );
        })}
        {(() => {
          const t = (f - F_RESP) / 32;
          const t2 = lin(f, F_RESP + 32, F_RESP + 56);
          if (t >= 0 && t < 1) { const [x, y] = bz(passo(t, 0, 1), VOLTA); return <Balao x={x} y={y} op={Math.min(1, t * 6, (1 - t) * 6)} cheio />; }
          if (t2 > 0 && t2 < 1) return <circle cx={PONTE.x - t2 * (PONTE.x - CLIP.x - CLIP.w)} cy={MY} r={11} fill={VIDRO.acento} />;
          return null;
        })()}
      </svg>

      <div style={{ position: "absolute", left: CLIP.x, top: CLIP.y, width: CLIP.w, height: CLIP.h, transform: clip.transform }}>
        <Vidro densidade={0.8} brilho={interpolate(f - 81, [0, 26], [0.2, 1], { ...clamp, easing: DESLIZE })} style={{ opacity: Number(clip.opacity), height: CLIP.h }}>
          <svg viewBox="0 0 440 380" width={440} height={380} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
            <path d="M 220 124 V 178 M 90 226 V 178 H 350 V 226 M 220 178 V 226" stroke={VIDRO.apagado} strokeWidth={4} />
            {no(3, 170, 60)}
            {no(0, 40, 226)}
            {no(1, 170, 226)}
            {no(2, 300, 226)}
          </svg>
        </Vidro>
        <div style={borda(Number(clip.opacity) * Math.max(aClip, entregue))} />
      </div>
      <div style={rot(44, CLIP.x + CLIP.w / 2, 728, Math.max(aClip, foco(f, [205, 232]), entregue), 85)}>Paperclip</div>

      <div style={{ position: "absolute", left: PONTE.x, top: PONTE.y, width: PONTE.w, height: PONTE.h, transform: ponte.transform }}>
        <Vidro densidade={0.8} brilho={interpolate(f, [0, 26], [0.2, 1], { ...clamp, easing: DESLIZE })} style={{ opacity: Number(ponte.opacity), height: PONTE.h }}>
          <svg viewBox="0 0 260 180" width={260} height={180} fill="none" strokeLinecap="round" strokeLinejoin="round" stroke={cor(aPonte, VIDRO.tinta)} strokeWidth={6} style={{ display: "block" }}>
            <g transform={`translate(${-(1 - junta) * 34} 0)`}>
              <path d="M 30 90 H 78 M 78 56 H 112 a 12 12 0 0 1 12 12 V 112 a 12 12 0 0 1 -12 12 H 78 Z" />
            </g>
            <g transform={`translate(${(1 - junta) * 34} 0)`}>
              <path d="M 230 90 H 186 M 186 52 H 160 a 22 22 0 0 0 -22 22 V 106 a 22 22 0 0 0 22 22 H 186 Z M 138 76 H 124 M 138 104 H 124" />
            </g>
            <circle cx={131} cy={90} r={5 + 2 * Math.sin(f / 7)} fill={VIDRO.acento} stroke="none" opacity={junta} />
          </svg>
        </Vidro>
        <div style={borda(Number(ponte.opacity) * aPonte)} />
      </div>
      <div style={rot(44, 890, 628, foco(f, [52, 78]), 52, 300)}>OpenWA</div>
      <div style={rot(40, 640, 446, foco(f, [528, 566]), 528, 200)}>API</div>
      <div style={rot(40, 1235, 366, aZap, 34, 400)}>WhatsApp</div>

      <div style={{ position: "absolute", left: EXCL.x, top: EXCL.y, width: EXCL.w, height: EXCL.h, transform: excl.transform }}>
        <Vidro densidade={0.8} brilho={interpolate(f - 289, [0, 26], [0.2, 1], { ...clamp, easing: DESLIZE })} style={{ opacity: Number(excl.opacity), height: EXCL.h }}>
          <svg viewBox="0 0 300 110" width={300} height={110} fill="none" strokeLinecap="round" strokeLinejoin="round" stroke={cor(aExcl, VIDRO.tinta)} strokeWidth={4.5} style={{ display: "block" }}>
            <path d="M 34 26 H 62 L 78 42 V 84 H 34 Z" />
            <rect x={44} y={52} width={24} height={22} rx={4} />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <circle key={i} cx={112 + i * 20 + (i > 3 ? 14 : 0)} cy={55} r={6} stroke="none" fill={cor(aExcl, VIDRO.tinta)}
                      opacity={0.45 + 0.55 * (0.5 + 0.5 * Math.sin(f / 6 - i * 0.7))} />
            ))}
          </svg>
        </Vidro>
        <div style={borda(Number(excl.opacity) * aExcl)} />
      </div>
      <div style={rot(40, 890, 118, aExcl, 302)}>número exclusivo</div>

      <div style={{ position: "absolute", left: CEL.x, top: CEL.y, width: CEL.w, height: CEL.h, transform: cel.transform }}>
        <Vidro raio={52} densidade={0.8} brilho={interpolate(f - 163, [0, 26], [0.2, 1], { ...clamp, easing: DESLIZE })} style={{ opacity: Number(cel.opacity), height: CEL.h }}>
          <svg viewBox="0 0 330 640" width={330} height={640} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
            <rect x={115} y={24} width={100} height={22} rx={11} fill={VIDRO.apagado} opacity={0.5} />
            {ENVIOS.map((s, i) => {
              const a = ent(f, s + VOO - 4, 14);
              if (a <= 0) return null;
              const novo = 1 - lin(f, s + VOO + 30, s + VOO + 46);
              const y = 80 + i * 88;
              return (
                <g key={i} transform={`translate(${-(1 - a) * 40} 0)`} opacity={Math.min(1, a * 3)}>
                  <rect x={24} y={y} width={214} height={70} rx={22} fill="rgba(255,255,255,0.07)" stroke={cor(novo, VIDRO.apagado)} strokeWidth={3.5} />
                  <path d={`M 46 ${y + 26} H 150 M 46 ${y + 46} H 112`} stroke={cor(novo, VIDRO.tinta)} strokeWidth={4.5} opacity={0.85} />
                  {[0, 1, 2].map((b) => (
                    <path key={b} d={`M ${178 + b * 16} ${y + 50} v ${-(12 + ((i + b * 2) % 3) * 9)}`} stroke={cor(novo, VIDRO.tinta)} strokeWidth={7} />
                  ))}
                </g>
              );
            })}
            {(() => {
              const a = ent(f, F_RESP - 12, 14);
              if (a <= 0) return null;
              return (
                <g transform={`translate(${(1 - a) * 40} 0)`} opacity={Math.min(1, a * 3)}>
                  <rect x={126} y={530} width={180} height={70} rx={22} fill={VIDRO.acento} opacity={0.92} />
                  <path d="M 150 556 H 280 M 150 576 H 236" stroke="#03161A" strokeWidth={4.5} />
                </g>
              );
            })()}
          </svg>
        </Vidro>
        <div style={{ ...borda(Number(cel.opacity) * aCel), borderRadius: 52 }} />
      </div>
      <div style={rot(42, CEL.x + CEL.w / 2, 862, foco(f, [376, 469]), 378)}>número pessoal</div>
    </AbsoluteFill>
  );
};

export const MotionAvisoNoWhatsapp: React.FC<AvisoNoWhatsappProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);

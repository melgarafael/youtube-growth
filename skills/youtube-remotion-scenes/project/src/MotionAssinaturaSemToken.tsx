import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Rotulo, SANS, VIDRO, Vidro, comAlfa } from "./vidro";

const BEATS = [20, 58, 139, 179, 212, 232, 255, 319, 353, 398, 431, 440, 469, 507, 523, 559];
export const assinaturaSemTokenSchema = z.object({
  durF: z.number().int().default(609),

  beats: z.array(z.number().int()).default(BEATS),
  ferramenta: z.string().default("Paperclip"),
  modelos: z.array(z.string()).default(["Claude", "Codex", "Gemini"]),
  rotuloAssinatura: z.string().default("assinatura"),
  rotuloToken: z.string().default("token extra"),
  rotuloDez: z.string().default("10×"),
});
export type AssinaturaSemTokenProps = z.infer<typeof assinaturaSemTokenSchema>;
export const assinaturaSemTokenDefaults: AssinaturaSemTokenProps = {
  durF: 609,
  beats: BEATS,
  ferramenta: "Paperclip",
  modelos: ["Claude", "Codex", "Gemini"],
  rotuloAssinatura: "assinatura",
  rotuloToken: "token extra",
  rotuloDez: "10×",
};

const ESQ = { x: 90, y: 150, w: 700, h: 780 };
const DIR = { x: 1130, w: 700 };
const SOQ = [1260, 1480, 1700];
const SOQ_Y = 440;
const CLIP = { x: 1480, y: 150, w: 460, h: 120 };
const BAR = { x: 960, w: 110, base: 900, h: 600 };
const C = VIDRO.acento;
const R = VIDRO.perigo;
const W = VIDRO.tinta;
const G = VIDRO.apagado;
const luz = (a: number) =>
  `0 34px 90px rgba(0,0,0,0.46), inset 0 1.5px 0 rgba(255,255,255,0.42), inset 0 0 0 ${1 + a * 1.5}px ${comAlfa(VIDRO.acento, 0.09 + a * 0.7)}, 0 0 ${a * 70}px ${comAlfa(VIDRO.acento, a * 0.32)}`;

const Conteudo: React.FC<AssinaturaSemTokenProps> = ({
  durF, beats, ferramenta, modelos, rotuloAssinatura, rotuloToken, rotuloDez,
}) => {
  const frame = useCurrentFrame();
  const [bClip, , , bConexao, bM1, bM2, bM3, bAssin, bMensal, , bTrava, bExtra, bReduz, bCai, bDez] = beats;
  const bm = [bM1, bM2, bM3];
  const on = (f: number, d = 14) => interpolate(frame - f, [0, d], [0, 1], { ...clamp, easing: DESLIZE });
  const pico = (f: number) => interpolate(frame - f, [0, 10, 34], [0, 1, 0], clamp);
  const varre = (f: number) => interpolate(frame - f, [0, 26], [0, 1], clamp);

  const sobe = interpolate(frame, [0, durF], [0.12, 1], clamp);
  const N = 14;
  const degraus = Array.from({ length: N + 1 }, (_, k) => ({
    x: 70 + (560 * k) / N,
    y: 712 - 200 * Math.pow(k / N, 1.5),
  }));
  const vis = sobe * N;
  const kf = Math.floor(vis);
  let dEsq = `M${degraus[0].x} ${degraus[0].y}`;
  for (let k = 1; k <= kf; k++) dEsq += `L${degraus[k].x} ${degraus[k - 1].y}L${degraus[k].x} ${degraus[k].y}`;
  const ponta = kf < N
    ? { x: degraus[kf].x + (degraus[kf + 1].x - degraus[kf].x) * (vis - kf), y: degraus[kf].y }
    : degraus[N];
  dEsq += `L${ponta.x} ${ponta.y}`;

  const esqOp = 1 - 0.42 * on(bConexao - 6, 14) + 0.3 * on(bReduz, 12) * (1 - on(bCai + 6, 12));

  const cabo = (i: number) => {
    const x0 = CLIP.x + (i - 1) * 22;
    const y0 = CLIP.y + CLIP.h;
    return `M${x0} ${y0}C${x0} ${y0 + 110} ${SOQ[i]} ${SOQ_Y - 120} ${SOQ[i]} ${SOQ_Y}`;
  };
  const caboT = (i: number) =>
    interpolate(frame, [bConexao, bConexao + 12, bm[i] - 9, bm[i]], [0, 0.3, 0.3, 1], { ...clamp, easing: PASSEIO });
  const planoT = interpolate(frame, [bAssin, bAssin + 40], [0, 1], { ...clamp, easing: PASSEIO });
  const trava = on(bTrava - 2, 16);
  const risco = interpolate(frame, [bExtra, bExtra + 9], [0, 1], { ...clamp, easing: DESLIZE });
  const dirOn = 0.5 + 0.5 * on(bClip - 2, 12);
  const dirOp = dirOn * (1 - 0.4 * on(bReduz, 12));

  const barSobe = interpolate(frame, [bReduz, bReduz + 16], [0, 1], { ...clamp, easing: DESLIZE });
  const barCai = interpolate(frame, [bCai, bDez], [0, 1], { ...clamp, easing: PASSEIO });
  const barH = BAR.h * barSobe * (1 - 0.9 * barCai);
  const barCor = barCai > 0.6 ? C : R;
  const travado = frame >= bTrava;

  return (
    <AbsoluteFill>
      <Fundo frame={frame} />

      <div style={{ position: "absolute", left: ESQ.x, top: ESQ.y, width: ESQ.w,
        transform: `translateY(${Math.sin(frame * 0.045) * 4}px)` }}>
        <Vidro brilho={varre(4)} style={{ height: ESQ.h, opacity: esqOp,
          boxShadow: `0 34px 90px rgba(0,0,0,0.46), inset 0 1.5px 0 rgba(255,255,255,0.42), inset 0 0 0 1.5px rgba(255,90,77,0.4)` }}>
          <svg width={ESQ.w} height={ESQ.h} viewBox={`0 0 ${ESQ.w} ${ESQ.h}`} style={{ display: "block" }}
            fill="none" strokeLinecap="round" strokeLinejoin="round">
            <g stroke={G} strokeWidth={3} opacity={0.8}>
              <path d="M270 76L350 40L430 76L430 148L350 184L270 148Z" fill="#0A1218" />
              <path d="M270 76L350 112L430 76M350 112L350 184" opacity={0.7} />
            </g>
            {[0, 1, 2, 3].map((k) => {
              const t = (frame * 0.045 + k / 4) % 1;
              return <circle key={k} cx={350 + Math.sin(k * 2.4) * 20} cy={194 + t * 66} r={7} fill={R}
                opacity={1 - t * 0.6} />;
            })}
            <circle cx={350} cy={380} r={108} fill="#0A1218" stroke={R} strokeWidth={3} />
            {Array.from({ length: 24 }, (_, k) => {
              const a = (k / 24) * Math.PI * 2;
              const r0 = k % 2 ? 96 : 88;
              return <line key={k} x1={350 + Math.cos(a) * r0} y1={380 + Math.sin(a) * r0}
                x2={350 + Math.cos(a) * 100} y2={380 + Math.sin(a) * 100} stroke={R} strokeWidth={2.5}
                opacity={k % 2 ? 0.5 : 1} />;
            })}
            <line x1={350} y1={380} x2={350 + Math.cos(frame * 0.22) * 78} y2={380 + Math.sin(frame * 0.22) * 78}
              stroke={R} strokeWidth={4} />
            <circle cx={350} cy={380} r={10} fill={R} />
            <path d="M70 510L70 720L630 720" stroke={G} strokeWidth={2.5} opacity={0.5} />
            <path d={`${dEsq}L${ponta.x} 720L70 720Z`} fill={R} opacity={0.1} stroke="none" />
            <path d={dEsq} stroke={R} strokeWidth={3.5} />
            <circle cx={ponta.x} cy={ponta.y} r={22 + Math.sin(frame * 0.25) * 4} fill={R} opacity={0.2} />
            <circle cx={ponta.x} cy={ponta.y} r={9} fill={R} />
          </svg>
        </Vidro>
      </div>

      <div style={{ position: "absolute", left: CLIP.x - CLIP.w / 2, top: CLIP.y, width: CLIP.w,
        transform: deslize(frame, { entra: bClip - 3, dur: 17, de: "cima", dist: 60 }).transform }}>
        <Vidro brilho={varre(bClip)} style={{ height: CLIP.h, boxSizing: "border-box", boxShadow: luz(pico(bClip)),
          opacity: Math.min(1, on(bClip - 3, 17) * 3) * (1 - 0.4 * on(bReduz, 12)),
          display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20, height: CLIP.h,
            fontFamily: SANS, fontWeight: 800, fontSize: 52, letterSpacing: -1.5, color: W }}>
            <svg width={48} height={72} viewBox="-26 -36 52 72" fill="none" stroke={C} strokeWidth={4.5} strokeLinecap="round">
              <path d="M-16 26L-16 -16A16 16 0 0 1 16 -16L16 22A10 10 0 0 1 -4 22L-4 -10" />
            </svg>
            {ferramenta}
          </div>
        </Vidro>
      </div>

      <div style={{ position: "absolute", left: DIR.x, top: 400, width: DIR.w,
        transform: deslize(frame, { entra: bAssin - 2, dur: 18, de: "baixo", dist: 70 }).transform }}>
        <Vidro brilho={varre(bAssin)} style={{ height: 300, boxSizing: "border-box",
          opacity: Math.min(1, on(bAssin - 2, 18) * 3) * (1 - 0.4 * on(bReduz, 12)),
          boxShadow: luz(Math.max(pico(bAssin), pico(bMensal) * 0.6) + 0.25) }}>
          <div style={{ position: "absolute", left: 36, top: 222, ...deslize(frame, { entra: bAssin + 2, dur: 15, de: "baixo", dist: 20 }) }}>
            <Rotulo corpo={32}>{rotuloAssinatura}</Rotulo>
          </div>
          <svg width={60} height={60} viewBox="-30 -30 60 60" fill="none" stroke={C} strokeWidth={3.5}
            strokeLinecap="round" strokeLinejoin="round"
            style={{ position: "absolute", left: 606, top: 212, opacity: on(bMensal - 2, 12),
              transform: `rotate(${frame * 3}deg)` }}>
            <path d="M-20 0A20 20 0 1 1 0 20" />
            <path d="M0 11L-11 20L0 29" />
          </svg>
        </Vidro>
      </div>

      {SOQ.map((sx, i) => {
        const lig = on(bm[i], 12);
        return (
          <div key={i} style={{ position: "absolute", left: sx - 95, top: SOQ_Y, width: 190 }}>
            <Vidro raio={22} brilho={varre(bm[i])} style={{ height: 136, boxSizing: "border-box",
              opacity: (0.55 + 0.45 * lig) * (frame < bClip ? dirOn : 1) * (1 - 0.4 * on(bReduz, 12)),
              boxShadow: luz(lig * 0.55 + pico(bm[i]) * 0.45) }}>
              <div style={{ display: "flex", justifyContent: "center", gap: 22, marginTop: 26 }}>
                {[0, 1].map((k) => (
                  <span key={k} style={{ width: 14, height: 14, borderRadius: "50%",
                    background: lig > 0.05 ? C : G, opacity: lig > 0.05 ? 1 : 0.5,
                    boxShadow: lig > 0.05 ? `0 0 14px ${C}` : undefined }} />
                ))}
              </div>
              <div style={{ textAlign: "center", marginTop: 20, fontFamily: SANS, fontWeight: 700, fontSize: 38,
                letterSpacing: -1, color: W, opacity: lig, transform: `translateY(${(1 - lig) * 12}px)` }}>
                {modelos[i] ?? ""}
              </div>
            </Vidro>
          </div>
        );
      })}

      <div style={{ position: "absolute", left: DIR.x, top: 740, width: DIR.w }}>
        <Vidro brilho={varre(bTrava)} style={{ height: 190, boxSizing: "border-box", opacity: dirOp,
          boxShadow: luz(pico(bTrava)) }}>
          <svg width={DIR.w} height={190} viewBox={`0 0 ${DIR.w} 190`} style={{ display: "block" }} fill="none"
            strokeLinecap="round" stroke={travado ? C : G}>
            <circle cx={100} cy={95} r={62} fill="#0A1218" strokeWidth={3} />
            {Array.from({ length: 12 }, (_, k) => {
              const a = (k / 12) * Math.PI * 2;
              return <line key={k} x1={100 + Math.cos(a) * 46} y1={95 + Math.sin(a) * 46}
                x2={100 + Math.cos(a) * 54} y2={95 + Math.sin(a) * 54} strokeWidth={2.5} />;
            })}
            {(() => {
              const a = -Math.PI / 2 + (travado ? 0 : Math.sin(frame * 0.2) * 0.09);
              return <line x1={100} y1={95} x2={100 + Math.cos(a) * 42} y2={95 + Math.sin(a) * 42} strokeWidth={4}
                opacity={1 - trava} />;
            })()}
            <g transform={`translate(100 ${96 - (1 - trava) * 14})`} opacity={Math.min(1, trava * 3)} stroke={C} strokeWidth={3.5}>
              <path d="M-13 -4L-13 -17A13 13 0 0 1 13 -17L13 -4" />
              <rect x={-21} y={-6} width={42} height={34} rx={8} fill="#0A1218" />
            </g>
            <line x1={200} y1={140} x2={660} y2={140} stroke={G} strokeWidth={2.5} opacity={0.35} />
            <line x1={200} y1={140} x2={200 + 460 * planoT} y2={140} stroke={C} strokeWidth={3.5}
              opacity={planoT > 0 ? 1 : 0} />
            {planoT > 0 ? (
              <g stroke="none" fill={C}>
                <circle cx={200 + 460 * planoT} cy={140} r={20 + Math.sin(frame * 0.2) * 3} opacity={0.2} />
                <circle cx={200 + 460 * planoT} cy={140} r={8} />
              </g>
            ) : null}
          </svg>
          <div style={{ position: "absolute", left: 200, top: 36, fontFamily: SANS, fontWeight: 700, fontSize: 44,
            letterSpacing: -1, color: G, ...deslize(frame, { entra: bTrava, dur: 15, de: "baixo", dist: 22 }) }}>
            {rotuloToken}
            <span style={{ position: "absolute", left: -8, top: "54%", height: 4, borderRadius: 2, background: W,
              width: `calc(${risco * 100}% + ${risco * 16}px)` }} />
          </div>
        </Vidro>
      </div>

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}
        opacity={1 - 0.4 * on(bReduz, 12)}>
        {SOQ.map((_, i) => {
          const t = caboT(i);
          if (t <= 0.01) return null;
          const lig = frame >= bm[i];
          return (
            <g key={i} fill="none" strokeLinecap="round">
              <path d={cabo(i)} stroke={lig ? C : W} strokeWidth={3} pathLength={1} strokeDasharray={`${t} 1`}
                opacity={lig ? 0.55 : 0.8} />
              {lig ? (
                <path d={cabo(i)} stroke={C} strokeWidth={4.5} pathLength={1} strokeDasharray="0.1 0.9"
                  strokeDashoffset={-((frame * 0.022 + i * 0.33) % 1)} />
              ) : null}
            </g>
          );
        })}
      </svg>

      {barSobe > 0.01 ? (
        <>
          <div style={{ position: "absolute", left: BAR.x - BAR.w / 2, top: BAR.base - BAR.h, width: BAR.w,
            height: BAR.h, borderRadius: 16, boxSizing: "border-box", border: `2.5px dashed ${G}`,
            opacity: 0.45 * barCai }} />
          <div style={{ position: "absolute", left: BAR.x - BAR.w / 2, top: BAR.base - barH, width: BAR.w,
            height: barH, borderRadius: 16, boxSizing: "border-box", border: `2.5px solid ${barCor}`,
            background: `linear-gradient(180deg, ${barCor}77, ${barCor}22)`,
            boxShadow: `0 0 ${30 + pico(bDez) * 60}px ${barCor}88` }} />
          <div style={{ position: "absolute", left: BAR.x - 120, top: BAR.base + 6, width: 240, height: 3,
            borderRadius: 2, background: G, opacity: 0.6 }} />
        </>
      ) : null}
      <div style={{ position: "absolute", left: BAR.x - 170, width: 340, top: 600, textAlign: "center",
        fontFamily: SANS, fontWeight: 800, fontSize: 136, letterSpacing: -4, lineHeight: 1, color: C,
        textShadow: `0 0 ${20 + on(bDez, 10) * 50}px ${C}99, 0 4px 18px #000A`,
        ...deslize(frame, { entra: bDez - 3, dur: 16, de: "cima", dist: 60 }) }}>
        {rotuloDez}
      </div>
    </AbsoluteFill>
  );
};

export const MotionAssinaturaSemToken: React.FC<AssinaturaSemTokenProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

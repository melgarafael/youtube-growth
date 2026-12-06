import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, Fundo, PASSEIO, Pilula, Rotulo, SAIDA, SANS, VIDRO, Vidro } from "./vidro";

const COLS = [300, 630, 960, 1290, 1620];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const naoESaasSchema = z.object({
  durF: z.number().int().default(591),

  beats: z.array(z.number().int()).default([42, 61, 102, 143, 170, 231, 263, 339, 385, 447, 488, 553]),
});
export type NaoESaasProps = z.infer<typeof naoESaasSchema>;
export const naoESaasDefaults: NaoESaasProps = {
  durF: 591,
  beats: [42, 61, 102, 143, 170, 231, 263, 339, 385, 447, 488, 553],
};

const Codigo: React.FC<{ w: number; h: number; frame: number; aceso: number; n?: number; k?: number }> = ({
  w, h, frame, aceso, n = 5, k = 0,
}) => (
  <div style={{ position: "relative", width: w, height: h }}>
    {Array.from({ length: n }, (_, i) => {
      const len = (0.38 + 0.56 * Math.abs(Math.sin(i * 2.3 + k))) * (w - 30);
      const vivo = 0.6 + 0.4 * Math.sin(frame * 0.14 + i * 1.1 + k);
      const esp = Math.max(5, h * 0.035);
      const base: React.CSSProperties = {
        position: "absolute", left: (i % 3) * 18, top: ((i + 0.5) * h) / n - esp / 2, width: len, height: esp, borderRadius: esp,
      };
      return (
        <React.Fragment key={i}>
          <div style={{ ...base, background: VIDRO.apagado, opacity: 0.4 * (1 - aceso) }} />
          <div style={{ ...base, background: VIDRO.acento, opacity: aceso * vivo }} />
        </React.Fragment>
      );
    })}
  </div>
);

const Conteudo: React.FC<NaoESaasProps> = ({ beats }) => {
  const frame = useCurrentFrame();
  const [bSaas, bNao, bCofre, bGratis, bOpen, bMit, bCopiar, bEstrutura, bPessoas, bPrecisam, bVps, bSegredo] = beats;
  const tw = (a: number, b: number, e = DESLIZE) => interpolate(frame, [a, b], [0, 1], { ...clamp, easing: e });
  const ent = (f0: number, dx: number, dy: number, dur = 17) => {
    const a = tw(f0, f0 + dur);
    return {
      op: interpolate(a, [0, 0.35], [0, 1], clamp),
      tf: `translate(${(1 - a) * dx}px, ${(1 - a) * dy}px) scale(${0.95 + 0.05 * a})`,
    };
  };

  const acende = tw(bSaas - 3, bSaas + 8);
  const risco = tw(bNao, bNao + 7);
  const tagSai = tw(bNao + 20, bNao + 30, SAIDA);
  const deriva = interpolate(frame, [0, bNao + 30], [0.96, 1.02], clamp);

  const cof = ent(bCofre - 14, 0, -170);
  const sobe = tw(bCopiar - 14, bCopiar + 8, PASSEIO);
  const cy = lerp(540, 170, sobe);
  const cs = lerp(1, 0.42, sobe);
  const abre = tw(bOpen, bOpen + 18, PASSEIO);
  const gira = tw(bGratis, bOpen, PASSEIO) * 300;
  const mit = ent(bMit, 0, -50, 15);
  const brilhoCofre = tw(bMit + 2, bMit + 28);
  const cofOp = cof.op * (1 - 0.45 * tw(bEstrutura, bEstrutura + 12));
  const ladoSai = tw(bCopiar - 16, bCopiar - 6, SAIDA);
  const gratis = ent(bGratis, -130, 0);
  const open = ent(bOpen, 130, 0);

  const desce = tw(bPrecisam, bVps, PASSEIO);
  const yC = lerp(560, 640, desce);
  const seg = tw(bSegredo, bSegredo + 10);
  const estGlow = tw(bEstrutura, bEstrutura + 12) * (1 - tw(bPessoas, bPessoas + 12));
  const passou = 1 - 0.45 * seg;

  return (
    <AbsoluteFill>
      <Fundo frame={frame} semente="naoesaas" />

      {frame < bNao + 31 ? (
        <>
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: 0.55 * (1 - risco) }}>
            <circle cx={960} cy={540} r={470} fill="none" stroke={VIDRO.apagado} strokeWidth={3}
                    strokeDasharray="34 22" strokeLinecap="round" transform={`rotate(${frame * 1.4} 960 540)`} />
          </svg>
          <div style={{ position: "absolute", left: 410, top: 260, width: 1100, height: 560,
            transform: `translateY(${tagSai * 760}px) scale(${deriva})` }}>
            <Vidro raio={56} style={{ width: 1100, height: 560, opacity: 1 - tagSai }}>
              <div style={{ width: 1100, height: 560, position: "relative" }}>
                <div style={{ position: "absolute", left: 130, top: 54 }}>
                  <Rotulo cor={acende > 0.5 ? VIDRO.perigo : VIDRO.apagado} corpo={34}>vendendo</Rotulo>
                </div>
                <div style={{ position: "absolute", left: 50, top: 248, width: 58, height: 58, borderRadius: "50%",
                  border: `3px solid ${VIDRO.apagado}`, background: VIDRO.bg, opacity: 0.8 }} />
                <div style={{ position: "absolute", left: 0, right: 0, top: 130, textAlign: "center", fontFamily: SANS,
                  fontWeight: 800, fontSize: 290, lineHeight: 1, letterSpacing: -8,
                  color: acende > 0.5 ? VIDRO.tinta : VIDRO.apagado, opacity: 0.6 + 0.4 * acende }}>SaaS</div>
              </div>
            </Vidro>
            <div style={{ position: "absolute", inset: 0, borderRadius: 56, border: `3px solid ${VIDRO.perigo}`,
              boxShadow: `0 0 ${50 * acende}px ${VIDRO.perigo}66`, opacity: acende * (1 - tagSai) }} />
            <div style={{ position: "absolute", left: -40, top: 440, width: 1180, height: 18, borderRadius: 9,
              background: VIDRO.perigo, boxShadow: `0 0 40px ${VIDRO.perigo}AA`, transformOrigin: "0 50%",
              transform: `rotate(-17deg) scaleX(${risco})`, opacity: 1 - tagSai }} />
          </div>
        </>
      ) : null}

      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {COLS.map((cx, i) => {
          const t = tw(bCopiar + i * 15, bCopiar + i * 15 + 18);
          if (t <= 0) return null;
          const d = `M960 ${cy + 110}C960 ${cy + 240} ${cx} ${yC - 300} ${cx} ${yC - 110}`;
          return (
            <g key={i} opacity={t * (1 - tw(bPessoas - 12, bPessoas, PASSEIO))}>
              <path d={d} fill="none" stroke={VIDRO.apagado} strokeWidth={2.5} opacity={0.35} />
              <path d={d} fill="none" stroke={VIDRO.acento} strokeWidth={3} strokeLinecap="round"
                    strokeDasharray="14 40" strokeDashoffset={-frame * 2.2} opacity={0.8} />
            </g>
          );
        })}
        {COLS.map((cx, i) => {
          const t = tw(bVps + i * 3, bVps + i * 3 + 12);
          return t <= 0 ? null : (
            <line key={i} x1={cx} y1={752} x2={cx} y2={752 + 120 * t} stroke={VIDRO.acento} strokeWidth={3}
                  strokeLinecap="round" opacity={0.85} />
          );
        })}
      </svg>

      {frame >= bCofre - 14 ? (
        <div style={{ position: "absolute", left: 580, top: cy - 260, width: 760, height: 520, transform: `scale(${cs})` }}>
          <div style={{ transform: cof.tf }}>
            <Vidro raio={44} brilho={brilhoCofre} style={{ width: 760, height: 520, opacity: cofOp }}>
              <div style={{ width: 760, height: 520, position: "relative" }}>
                <div style={{ position: "absolute", left: 60, top: 44 }}><Rotulo corpo={34}>código</Rotulo></div>
                <div style={{ position: "absolute", left: 60, top: 120 }}>
                  <Codigo w={640} h={350} n={7} frame={frame} aceso={abre} />
                </div>
                <div style={{ position: "absolute", inset: 0, transform: `translateX(${abre * 104}%)`,
                  borderRadius: 44, boxShadow: "inset 0 0 0 2.5px rgba(169,187,196,0.45)",
                  background: "linear-gradient(155deg, rgba(255,255,255,0.10), rgba(255,255,255,0) 55%), rgba(13,22,29,0.80)" }}>
                  <svg width={760} height={520}>
                    <g transform={`translate(380 260) rotate(${gira})`} fill="none" stroke={VIDRO.tinta}
                       strokeWidth={3} strokeLinecap="round">
                      <circle r={96} />
                      {[0, 45, 90, 135].map((a) => <path key={a} d="M-128 0L128 0" transform={`rotate(${a})`} />)}
                      <circle r={22} fill={VIDRO.acento} stroke="none" opacity={0.35 + 0.65 * tw(bGratis, bOpen)} />
                    </g>
                  </svg>
                </div>
              </div>
            </Vidro>
            <div style={{ position: "absolute", right: -46, top: -40, opacity: mit.op, transform: mit.tf }}>
              <Pilula corpo={72} style={{ transform: "rotate(4deg)" }}>MIT</Pilula>
            </div>
          </div>
        </div>
      ) : null}

      <div style={{ position: "absolute", left: 40, width: 520, top: 430, textAlign: "center",
        opacity: gratis.op * (1 - ladoSai) * (1 - 0.45 * tw(bOpen, bOpen + 10)),
        transform: `${gratis.tf} translateY(${-ladoSai * 260}px)` }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 150, lineHeight: 1, letterSpacing: -4,
          color: VIDRO.acento, textShadow: `0 0 50px ${VIDRO.acento}66` }}>100%</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 62, color: VIDRO.tinta, marginTop: 8 }}>gratuita</div>
      </div>
      <div style={{ position: "absolute", left: 1360, width: 520, top: 440, textAlign: "center",
        opacity: open.op * (1 - ladoSai) * (1 - 0.45 * tw(bMit, bMit + 10)),
        transform: `${open.tf} translateY(${-ladoSai * 260}px)` }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 84, lineHeight: 1.05, letterSpacing: -2,
          color: VIDRO.tinta }}>open<br />source</div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 22 }}><Rotulo corpo={32}>código aberto</Rotulo></div>
      </div>

      {COLS.map((cx, i) => {
        const v = ent(bVps - 14 + i * 3, 0, 170);
        if (v.op <= 0) return null;
        const pisca = 0.5 + 0.5 * Math.sin(frame * 0.4 + i * 1.7);
        return (
          <div key={i} style={{ position: "absolute", left: cx - 145, top: 874, width: 290, height: 116, transform: v.tf }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 26, border: `2.5px solid ${VIDRO.acento}`,
              boxShadow: `0 0 ${70 * seg}px ${VIDRO.acento}99`, opacity: seg }} />
            <Vidro raio={26} brilho={tw(bSegredo + i * 3, bSegredo + 26 + i * 3)} style={{ width: 290, height: 116, opacity: v.op }}>
              <div style={{ width: 290, height: 116, display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                  {[0, 1, 2].map((k) => (
                    <span key={k} style={{ width: 11, height: 11, borderRadius: "50%",
                      background: k === 0 ? VIDRO.acento : VIDRO.apagado, opacity: k === 0 ? 0.4 + 0.6 * pisca : 0.5 }} />
                  ))}
                </div>
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 60, letterSpacing: 1,
                  color: seg > 0.5 ? VIDRO.acento : VIDRO.tinta, textShadow: `0 0 ${36 * seg}px ${VIDRO.acento}AA` }}>VPS</div>
              </div>
            </Vidro>
          </div>
        );
      })}

      {COLS.map((cx, i) => {
        const t = tw(bCopiar + i * 15, bCopiar + i * 15 + 18);
        if (t <= 0) return null;
        const x = lerp(960, cx, t);
        const y = lerp(cy, yC, t);
        const est = tw(bEstrutura + i * 4, bEstrutura + i * 4 + 16);
        const dono = ent(bPessoas + i * 5, 0, -40, 15);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transform: `scale(${lerp(0.5, 1, t)})` }}>
            <div style={{ position: "absolute", left: -150, top: -112, width: 300, height: 224, borderRadius: 30,
              border: `2.5px solid ${VIDRO.tinta}`, boxShadow: `0 0 ${34 * estGlow}px ${VIDRO.acento}, inset 0 0 ${24 * estGlow}px ${VIDRO.acento}55`,
              opacity: est * 0.8 * passou, transform: `scale(${lerp(1.2, 1, est)})` }} />
            <Vidro raio={22} style={{ position: "absolute", left: -122, top: -84, width: 244, height: 168,
              opacity: interpolate(t, [0, 0.35], [0, 1], clamp) * passou }}>
              <div style={{ padding: "24px 26px" }}><Codigo w={192} h={120} frame={frame} aceso={1} k={i * 1.3} /></div>
            </Vidro>
            <svg width={100} height={100} viewBox="-50 -50 100 100" style={{ position: "absolute", left: -50, top: -236,
              opacity: dono.op * passou, transform: dono.tf, overflow: "visible" }}>
              <g fill="none" stroke={VIDRO.tinta} strokeWidth={3} strokeLinecap="round">
                <circle cx={0} cy={-18} r={20} />
                <path d="M-38 44A38 38 0 0 1 38 44" />
              </g>
            </svg>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const MotionNaoESaas: React.FC<NaoESaasProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

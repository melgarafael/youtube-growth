import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, Fundo, PASSEIO, Pilula, Rotulo, SAIDA, SANS, VIDRO, Vidro } from "./vidro";

const FX = [610, 785, 960, 1135, 1310];
const LY = 830;
const CANAL = 230;
const GATE = 1290;
const VPSX = 1630;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const TRECHOS: [number, number][] = [[CANAL + 140, 792], [1128, GATE - 72], [GATE + 72, VPSX - 160]];

export const forkComLinkAfiliadoSchema = z.object({
  durF: z.number().int().default(850),

  beats: z.array(z.number().int()).default(
    [37, 91, 158, 191, 255, 284, 386, 412, 473, 521, 545, 660, 688, 727, 809, 832],
  ),
});
export type ForkComLinkAfiliadoProps = z.infer<typeof forkComLinkAfiliadoSchema>;
export const forkComLinkAfiliadoDefaults: ForkComLinkAfiliadoProps = {
  durF: 850,
  beats: [37, 91, 158, 191, 255, 284, 386, 412, 473, 521, 545, 660, 688, 727, 809, 832],
};

const Ferramenta: React.FC<{ frame: number; aceso: number; op: number; mit: number; k: number }> = ({
  frame, aceso, op, mit, k,
}) => (
  <Vidro raio={36} style={{ width: 320, height: 520, opacity: op }}>
    <div style={{ width: 320, height: 520, position: "relative" }}>
      <div style={{ position: "absolute", left: 34, top: 34, display: "flex", gap: 12 }}>
        {[0, 1, 2].map((d) => (
          <span key={d} style={{ width: 16, height: 16, borderRadius: "50%",
            background: d === 0 && aceso > 0.5 ? VIDRO.acento : VIDRO.apagado, opacity: d === 0 ? 1 : 0.5 }} />
        ))}
      </div>
      {Array.from({ length: 6 }, (_, i) => {
        const len = (0.4 + 0.55 * Math.abs(Math.sin(i * 2.3 + k * 1.7))) * 240;
        const vivo = 0.6 + 0.4 * Math.sin(frame * 0.14 + i * 1.1 + k);
        const base: React.CSSProperties = { position: "absolute", left: 36 + (i % 3) * 20, top: 104 + i * 46, width: len, height: 11, borderRadius: 6 };
        return (
          <React.Fragment key={i}>
            <div style={{ ...base, background: VIDRO.apagado, opacity: 0.4 * (1 - aceso) }} />
            <div style={{ ...base, background: VIDRO.acento, opacity: aceso * vivo }} />
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 404, textAlign: "center",
        opacity: interpolate(mit, [0, 0.35], [0, 1], clamp), transform: `translateY(${(1 - mit) * -34}px)` }}>
        <Pilula corpo={50}>MIT</Pilula>
      </div>
    </div>
  </Vidro>
);

const Pessoa: React.FC<{ cor: string }> = ({ cor }) => (
  <g fill={VIDRO.bg} stroke={cor} strokeWidth={3} strokeLinecap="round">
    <circle cx={0} cy={-34} r={20} />
    <path d="M-34 34A34 38 0 0 1 34 34" />
  </g>
);

const Elo: React.FC<{ s: number; cor: string; esp?: number }> = ({ s, cor, esp = 7 }) => (
  <g transform={`scale(${s}) rotate(-35)`} fill="none" stroke={cor} strokeWidth={esp}>
    <rect x={-46} y={-16} width={56} height={32} rx={16} />
    <rect x={-10} y={-16} width={56} height={32} rx={16} />
  </g>
);

const Conteudo: React.FC<ForkComLinkAfiliadoProps> = ({ beats }) => {
  const frame = useCurrentFrame();
  const [bRep, bOutras, bMit, bCanal, bClonei, bFork, bLink, bAfil, bPessoas, bInstalar, ,
    bPrecisar, bVps, bInstLa, bGanha, bComissao] = beats;
  const tw = (a: number, b: number, e = DESLIZE) => interpolate(frame, [a, b], [0, 1], { ...clamp, easing: e });
  const ent = (f0: number, dx: number, dy: number, dur = 17) => {
    const a = tw(f0, f0 + dur);
    return {
      op: interpolate(a, [0, 0.35], [0, 1], clamp),
      tf: `translate(${(1 - a) * dx}px, ${(1 - a) * dy}px) scale(${0.95 + 0.05 * a})`,
    };
  };

  const fChega = bGanha + 30;

  const sobe = tw(bCanal - 10, bCanal + 14, PASSEIO);
  const rowY = lerp(600, 165, sobe);
  const rowS = lerp(1, 0.5, sobe) * interpolate(frame, [0, bCanal], [0.985, 1.01], clamp);
  const varre = tw(bRep, bRep + 46, PASSEIO);
  const titSai = tw(bCanal - 12, bCanal - 3, SAIDA);
  const rep = ent(bRep, -120, 0);
  const outras = ent(bOutras, 120, 0);
  const cima = 1 - 0.45 * tw(bPessoas, bPessoas + 14);
  const destaque = frame >= bInstalar && frame < bPrecisar ? Math.floor((frame - bInstalar) / 28) % 5 : -1;
  const moeda = tw(bGanha, fChega, PASSEIO);
  const chegou = tw(fChega - 2, fChega + 8);
  const canal = ent(bCanal, -150, 0);
  const passos = ent(bInstalar - 8, 0, 120);
  const gate = ent(bAfil + 10, 0, 110);
  const vps = ent(bVps - 14, 0, 180);
  const vpsLuz = tw(bVps, bVps + 10);
  const inst = tw(bInstLa, bInstLa + 16);
  const barra = tw(bInstLa + 14, bGanha);
  const ciclo = (frame - bInstalar) % 84;
  const passa = interpolate(frame, [bPrecisar + 20, bVps, bVps + 30], [0, 1, 0], clamp);
  const forkTxt = ent(bFork, -100, 0);
  const afil = ent(bAfil, 100, 0);
  const com = ent(bComissao - 6, 0, 40, 12);

  return (
    <AbsoluteFill>
      <Fundo frame={frame} semente="fork" />

      <div style={{ position: "absolute", left: 100, top: 118, opacity: rep.op * (1 - titSai),
        transform: `${rep.tf} translateY(${-titSai * 160}px)`, fontFamily: SANS, fontWeight: 800, fontSize: 104,
        letterSpacing: -3, lineHeight: 1, color: VIDRO.acento, textShadow: `0 0 46px ${VIDRO.acento}66` }}>repliquei</div>
      <div style={{ position: "absolute", right: 100, top: 128, opacity: outras.op * (1 - titSai),
        transform: `${outras.tf} translateY(${-titSai * 160}px)`, fontFamily: SANS, fontWeight: 800, fontSize: 88,
        letterSpacing: -2, lineHeight: 1, color: VIDRO.tinta }}>outras ferramentas</div>

      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <path d={`M${CANAL} ${LY - 96}C${CANAL} 420 380 200 ${FX[0] - 90} 180`} fill="none" stroke={VIDRO.apagado}
              strokeWidth={2.5} strokeDasharray="8 12" strokeDashoffset={-frame * 1.2}
              opacity={0.6 * tw(bCanal + 6, bCanal + 26) * (1 - tw(bPessoas, bPessoas + 20) * 0.7)} />
        {FX.map((x, i) => {
          const t = tw(bClonei + i * 12, bClonei + i * 12 + 18);
          const fio = tw(bAfil + 6 + i * 6, bAfil + 36 + i * 6);
          const tx = x + 108;
          return (
            <g key={i} opacity={cima}>
              {t > 0 ? (
                <path d={`M${x} 296L${x} 318C${x} 350 ${x + 40} 338 ${x + 40} 370`} fill="none" stroke={VIDRO.tinta}
                      strokeWidth={3} strokeLinecap="round" strokeDasharray={`${t * 90} 90`} />
              ) : null}
              {fio > 0 ? (
                <g opacity={fio}>
                  <path d={`M${tx} 606C${tx} 700 ${GATE} 640 ${GATE} ${LY - 66}`} fill="none" stroke={VIDRO.apagado}
                        strokeWidth={2.5} opacity={0.35} />
                  <path d={`M${tx} 606C${tx} 700 ${GATE} 640 ${GATE} ${LY - 66}`} fill="none" stroke={VIDRO.acento}
                        strokeWidth={3} strokeLinecap="round" strokeDasharray="12 38" strokeDashoffset={-frame * 2} opacity={0.85} />
                </g>
              ) : null}
            </g>
          );
        })}
        {TRECHOS.slice(0, 2).map(([xa, xb]) => (
          <path key={xa} d={`M${xa} ${LY}L${xb} ${LY}`} stroke={VIDRO.apagado} strokeWidth={3} strokeDasharray="14 12"
                strokeDashoffset={-frame * 2} opacity={0.7 * tw(bPessoas, bPessoas + 16)} />
        ))}
        <path d={`M${GATE + 72} ${LY}L${VPSX - 160} ${LY}`} stroke={VIDRO.acento} strokeWidth={3} strokeDasharray="14 12"
              strokeDashoffset={-frame * 2.4} opacity={tw(bPrecisar, bPrecisar + 14)} />
      </svg>

      <div style={{ position: "absolute", left: 960, top: rowY, width: 0, height: 0, transform: `scale(${rowS})` }}>
        {FX.map((_, i) => {
          const solido = i === 0 ? 1 : tw(bOutras + (i - 1) * 9, bOutras + (i - 1) * 9 + 14);
          const mit = tw(bMit + i * 4, bMit + i * 4 + 14);
          return (
            <div key={i} style={{ position: "absolute", left: (i - 2) * 350 - 160, top: -260,
              transform: `translateY(${(1 - solido) * 26 + Math.sin(frame * 0.05 + i) * 4 * (1 - sobe)}px)` }}>
              <Ferramenta frame={frame} aceso={solido} op={(0.42 + 0.58 * solido) * cima} mit={mit} k={i} />
            </div>
          );
        })}
        <div style={{ position: "absolute", left: lerp(-2, 2, varre) * 350 - 170, top: -270, width: 340, height: 540,
          borderRadius: 44, border: `3px solid ${VIDRO.acento}`, boxShadow: `0 0 44px ${VIDRO.acento}88`,
          opacity: (1 - tw(bRep + 40, bRep + 54)) * (0.7 + 0.3 * Math.sin(frame * 0.2)) }} />
      </div>

      {FX.map((x, i) => {
        const t = tw(bClonei + i * 12, bClonei + i * 12 + 18);
        if (t <= 0) return null;
        const tag = ent(bLink + i * 7, 0, -40, 14);
        const on = destaque === i;
        return (
          <div key={i} style={{ position: "absolute", left: lerp(x, x + 40, t), top: lerp(165, 480, t), width: 0, height: 0 }}>
            <div style={{ position: "absolute", left: -67, top: -109, transform: "scale(0.42)", transformOrigin: "0 0" }}>
              <Ferramenta frame={frame} aceso={1} op={interpolate(t, [0, 0.35], [0, 1], clamp) * (on ? 1 : cima)} mit={1} k={i + 5} />
            </div>
            {on ? (
              <div style={{ position: "absolute", left: -73, top: -115, width: 146, height: 230, borderRadius: 20,
                border: `3px solid ${VIDRO.acento}`, boxShadow: `0 0 30px ${VIDRO.acento}99` }} />
            ) : null}
            <div style={{ position: "absolute", left: 38, top: 68, width: 60, height: 60, borderRadius: "50%",
              background: VIDRO.acento, boxShadow: `0 8px 30px ${VIDRO.acento}77, inset 0 1px 0 #FFFFFF99`,
              opacity: tag.op * (0.75 + 0.25 * cima), transform: tag.tf }}>
              <svg width={60} height={60} viewBox="-30 -30 60 60"><Elo s={0.36} cor="#03161A" esp={9} /></svg>
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 250, top: 436, width: 250, textAlign: "right", opacity: forkTxt.op * cima,
        transform: forkTxt.tf, fontFamily: SANS, fontWeight: 800, fontSize: 76, letterSpacing: -2, color: VIDRO.tinta }}>fork</div>
      <div style={{ position: "absolute", left: 1486, top: 404, opacity: afil.op * cima, transform: afil.tf, fontFamily: SANS,
        fontWeight: 800, fontSize: 64, lineHeight: 1.08, letterSpacing: -1.5, color: VIDRO.acento,
        textShadow: `0 0 40px ${VIDRO.acento}66` }}>link de<br />afiliado</div>

      <div style={{ position: "absolute", left: CANAL - 130, top: LY - 90, width: 260, height: 180, transform: canal.tf }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 30, border: `3px solid ${VIDRO.acento}`,
          boxShadow: `0 0 ${70 * chegou}px ${VIDRO.acento}AA`, opacity: chegou }} />
        <Vidro raio={30} brilho={tw(fChega, fChega + 12)} style={{ width: 260, height: 180, opacity: canal.op }}>
          <svg width={260} height={180} viewBox="-130 -90 260 180">
            <path d="M-22 -44L44 -8L-22 28Z" fill="none" stroke={VIDRO.tinta} strokeWidth={3} strokeLinejoin="round" />
            <path d="M-84 58L84 58" stroke={VIDRO.apagado} strokeWidth={5} strokeLinecap="round" opacity={0.5} />
            <path d={`M-84 58L${-84 + ((frame * 1.4) % 168)} 58`} stroke={VIDRO.acento} strokeWidth={5} strokeLinecap="round" />
          </svg>
        </Vidro>
        <div style={{ position: "absolute", left: 0, top: -58, opacity: canal.op * (1 - com.op) }}><Rotulo corpo={32}>canal</Rotulo></div>
      </div>
      <div style={{ position: "absolute", left: CANAL - 190, width: 380, top: LY - 200, textAlign: "center", opacity: com.op,
        transform: com.tf, fontFamily: SANS, fontWeight: 800, fontSize: 76, letterSpacing: -2, color: VIDRO.acento,
        textShadow: `0 0 ${50 * chegou + 20}px ${VIDRO.acento}99` }}>comissão</div>

      <div style={{ position: "absolute", left: 960 - 160, top: LY - 110, width: 320, height: 220, transform: passos.tf }}>
        <Vidro raio={28} style={{ width: 320, height: 220, opacity: passos.op * (1 - 0.45 * tw(bVps, bVps + 20)) }}>
          <svg width={320} height={220} viewBox="-160 -110 320 220">
            {[0, 1, 2].map((k) => {
              const ok = frame >= bInstalar && ciclo >= k * 14 + 2;
              const y = -58 + k * 58;
              return (
                <g key={k}>
                  <rect x={-126} y={y - 18} width={36} height={36} rx={9} fill="none" stroke={ok ? VIDRO.acento : VIDRO.apagado} strokeWidth={3} />
                  {ok ? <path d={`M-118 ${y}L-110 ${y + 9}L-96 ${y - 9}`} fill="none" stroke={VIDRO.acento} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /> : null}
                  <path d={`M-68 ${y}L${46 + k * 30} ${y}`} stroke={ok ? VIDRO.tinta : VIDRO.apagado} strokeWidth={7} strokeLinecap="round" opacity={ok ? 0.9 : 0.45} />
                </g>
              );
            })}
          </svg>
        </Vidro>
        <div style={{ position: "absolute", left: 0, top: 236, opacity: passos.op * (1 - tw(bPrecisar - 14, bPrecisar)) }}>
          <Rotulo corpo={32}>instalar</Rotulo>
        </div>
      </div>

      <div style={{ position: "absolute", left: GATE - 66, top: LY - 66, width: 132, height: 132,
        transform: `${gate.tf} scale(${1 + passa * 0.14})` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `3px solid ${VIDRO.acento}`,
          boxShadow: `0 0 ${20 + 50 * passa}px ${VIDRO.acento}88`, opacity: gate.op }} />
        <Vidro raio={66} style={{ width: 132, height: 132, opacity: gate.op }}>
          <svg width={132} height={132} viewBox="-66 -66 132 132"><Elo s={0.78} cor={VIDRO.acento} /></svg>
        </Vidro>
      </div>

      <div style={{ position: "absolute", left: VPSX - 155, top: LY - 85, width: 310, height: 170, transform: vps.tf }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 30, border: `3px solid ${VIDRO.acento}`,
          boxShadow: `0 0 ${60 * vpsLuz}px ${VIDRO.acento}99`, opacity: vpsLuz * vps.op }} />
        <Vidro raio={30} brilho={tw(bVps, bVps + 26)} style={{ width: 310, height: 170, opacity: vps.op }}>
          <div style={{ width: 310, height: 170, position: "relative" }}>
            <div style={{ position: "absolute", right: 34, top: 26, fontFamily: SANS, fontWeight: 800, fontSize: 68, lineHeight: 1,
              color: vpsLuz > 0.5 ? VIDRO.acento : VIDRO.tinta, textShadow: `0 0 ${34 * vpsLuz}px ${VIDRO.acento}AA` }}>VPS</div>
            <div style={{ position: "absolute", left: 34, top: lerp(-70, 28, inst), width: 78, height: 70, borderRadius: 14,
              border: `3px solid ${VIDRO.acento}`, background: `${VIDRO.acento}22`, opacity: inst }} />
            <div style={{ position: "absolute", left: 34, right: 34, top: 124, height: 12, borderRadius: 6, background: VIDRO.apagado, opacity: 0.3 * inst }} />
            <div style={{ position: "absolute", left: 34, top: 124, width: 242 * barra, height: 12, borderRadius: 6, background: VIDRO.acento, opacity: inst }} />
          </div>
        </Vidro>
      </div>

      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2, 3].map((k) => {
          const t = tw(bPessoas + k * 7, bPessoas + k * 7 + 16);
          if (t <= 0) return null;
          const x0 = lerp(CANAL + 110, 440 + k * 84, t);
          const vai = tw(bPrecisar + k * 9, bVps + 14 + k * 9, PASSEIO);
          return (
            <g key={k} transform={`translate(${lerp(x0, VPSX - 130, vai)} ${LY}) scale(${lerp(1, 0.62, vai)})`}
               opacity={interpolate(t, [0, 0.35], [0, 1], clamp) * (1 - interpolate(vai, [0.82, 1], [0, 1], clamp))}>
              <Pessoa cor={vai > 0.72 ? VIDRO.acento : VIDRO.tinta} />
            </g>
          );
        })}
        {frame >= bGanha ? (
          <g>
            {TRECHOS.map(([xa, xb]) => {
              const xm = lerp(VPSX - 160, CANAL + 132, moeda);
              return xm >= xb ? null : (
                <path key={xa} d={`M${xb} ${LY}L${Math.max(xa, xm)} ${LY}`} stroke={VIDRO.acento} strokeWidth={5}
                      strokeLinecap="round" opacity={0.9} />
              );
            })}
            <g transform={`translate(${lerp(VPSX - 160, CANAL + 132, moeda)} ${LY})`} opacity={1 - chegou}>
              <circle r={18} fill={VIDRO.acento} style={{ filter: `drop-shadow(0 0 14px ${VIDRO.acento})` }} />
            </g>
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

export const MotionForkComLinkAfiliado: React.FC<ForkComLinkAfiliadoProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

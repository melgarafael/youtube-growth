import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, Fundo, PASSEIO, Rotulo, SANS, VIDRO, Vidro } from "./vidro";

const CARS = [560, 980, 1400];
const PUMPS = [350, 770, 1190];
const CHAO = 866;
const NOS = { x: 230, y: 250 };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const postoDeGasolinaSchema = z.object({
  durF: z.number().int().default(338),

  beats: z.array(z.number().int()).default([32, 78, 138, 151, 190, 215, 256, 275]),
});
export type PostoDeGasolinaProps = z.infer<typeof postoDeGasolinaSchema>;
export const postoDeGasolinaDefaults: PostoDeGasolinaProps = {
  durF: 338,
  beats: [32, 78, 138, 151, 190, 215, 256, 275],
};

const Conteudo: React.FC<PostoDeGasolinaProps> = ({ beats }) => {
  const frame = useCurrentFrame();
  const [bVps, bIa, bCarro, bGas, bVps2, bPosto, bAfil, bMoedas] = beats;
  const tw = (a: number, b: number, e = DESLIZE) => interpolate(frame, [a, b], [0, 1], { ...clamp, easing: e });
  const ent = (f0: number, dx: number, dy: number, dur = 17) => {
    const a = tw(f0, f0 + dur);
    return {
      op: interpolate(a, [0, 0.35], [0, 1], clamp),
      tf: `translate(${(1 - a) * dx}px, ${(1 - a) * dy}px) scale(${0.95 + 0.05 * a})`,
    };
  };

  const vel = (f: number) => interpolate(f, [0, bGas, bVps2, bPosto + 6], [20, 20, 5, 0], clamp);
  const f0 = Math.floor(frame);
  let dist = (frame - f0) * vel(f0);
  for (let f = 0; f < f0; f++) dist += vel(f);
  const andando = vel(frame) / 20;

  const fEnche = bPosto + 10;
  const tanque = frame < fEnche
    ? lerp(0.92, 0.06, tw(bGas, bGas + 22, PASSEIO)) + Math.sin(frame * 0.5) * 0.012
    : lerp(0.06, 0.95, tw(fEnche, fEnche + 44));
  const baixo = tanque < 0.3;
  const cheio = frame >= fEnche && tanque > 0.7;
  const corTanque = baixo ? VIDRO.perigo : cheio ? VIDRO.acento : VIDRO.tinta;
  const luzCheio = tw(fEnche + 26, fEnche + 40);
  const ia = tw(bIa, bIa + 10);
  const gas = ent(bGas, 0, 30, 12);
  const posto = ent(bPosto - 8, 0, -150);
  const totem = ent(bPosto - 8, 0, 220);
  const luzPosto = tw(bPosto, bPosto + 10);
  const fio = tw(bAfil, bAfil + 18);
  const nos = ent(bAfil, -140, 0);
  const pagou = frame >= bMoedas + 30 ? 1 - (((frame - bMoedas - 30) % 14) / 14) : 0;
  const placaX = 2060 - (frame - bVps + 14) * 20;

  const noFio = (px: number, t: number) => {
    const segs = [[px, 650], [px, 510], [NOS.x, 510], [NOS.x, NOS.y + 110]];
    const L = [140, px - NOS.x, 510 - NOS.y - 110];
    let d = t * (L[0] + L[1] + L[2]);
    for (let i = 0; i < 3; i++) {
      if (d <= L[i] || i === 2) {
        const k = Math.min(1, d / L[i]);
        return { x: lerp(segs[i][0], segs[i + 1][0], k), y: lerp(segs[i][1], segs[i + 1][1], k) };
      }
      d -= L[i];
    }
    return { x: NOS.x, y: NOS.y };
  };

  return (
    <AbsoluteFill>
      <Fundo frame={frame} semente="posto" />

      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <path d={`M0 ${CHAO}L1920 ${CHAO}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.7} />
        <path d={`M-200 ${CHAO + 76}L2120 ${CHAO + 76}`} stroke={VIDRO.tinta} strokeWidth={5} strokeDasharray="90 70"
              strokeDashoffset={dist} opacity={0.5} />
        <path d={`M0 ${CHAO + 150}L1920 ${CHAO + 150}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.4} />
        {[0, 1, 2, 3].map((k) => {
          const x = ((k * 640 - dist * 0.6) % 2560 + 2560) % 2560 - 320;
          return <path key={k} d={`M${x} ${CHAO}L${x} ${CHAO - 150}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.3 * (1 - posto.op)} />;
        })}
        {placaX > -200 && placaX < 2100 ? <path d={`M${placaX} ${CHAO}L${placaX} 620`} stroke={VIDRO.apagado} strokeWidth={3} /> : null}
        {[250, 1590].map((x) => (
          <path key={x} d={`M${x} 580L${x} ${CHAO}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.8 * posto.op} />
        ))}
        <path d={`M1770 ${CHAO}L1770 560`} stroke={VIDRO.apagado} strokeWidth={3} opacity={totem.op} />
      </svg>

      {placaX > -200 && placaX < 2100 ? (
        <div style={{ position: "absolute", left: placaX - 140, top: 480 }}>
          <Vidro raio={24} style={{ width: 280, height: 140 }}>
            <div style={{ width: 280, height: 140, display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
              <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 72, color: VIDRO.acento,
                textShadow: `0 0 30px ${VIDRO.acento}88` }}>VPS</span>
              <svg width={50} height={40} viewBox="0 0 50 40"><path d="M4 20L44 20M30 6L44 20L30 34" fill="none"
                stroke={VIDRO.tinta} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
          </Vidro>
        </div>
      ) : null}

      <div style={{ position: "absolute", left: 640, top: 56, width: 640, height: 410 }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 40, border: `3px solid ${VIDRO.acento}`,
          boxShadow: `0 0 ${60 * luzCheio}px ${VIDRO.acento}88`, opacity: luzCheio * (1 - 0.5 * tw(bMoedas, bMoedas + 14)) }} />
        <Vidro raio={40} brilho={tw(fEnche + 22, fEnche + 48)} style={{ width: 640, height: 410, opacity: 1 - 0.4 * tw(bMoedas, bMoedas + 14) }}>
          <svg width={640} height={410} viewBox="-320 -270 640 410">
            <path d="M-210 0A210 210 0 0 1 210 0" fill="none" stroke={VIDRO.apagado} strokeWidth={3} opacity={0.7} />
            <path d="M-210 0A210 210 0 0 1 -148.5 -148.5" fill="none" stroke={baixo ? VIDRO.perigo : VIDRO.apagado}
                  strokeWidth={9} strokeLinecap="round" opacity={baixo ? 1 : 0.6} />
            {[0, 1, 2, 3, 4].map((k) => (
              <path key={k} d="M-194 0L-172 0" stroke={VIDRO.tinta} strokeWidth={3} opacity={0.7} transform={`rotate(${k * 45})`} />
            ))}
            <g transform={`rotate(${lerp(0, 180, tanque)})`} style={{ filter: `drop-shadow(0 0 ${baixo || cheio ? 14 : 0}px ${corTanque})` }}>
              <path d="M-176 0L10 0" stroke={corTanque} strokeWidth={7} strokeLinecap="round" />
            </g>
            <circle r={18} fill={VIDRO.bg} stroke={corTanque} strokeWidth={4} />
            <path d="M0 -118C-26 -84 -30 -72 -30 -60A30 30 0 0 0 30 -60C30 -72 26 -84 0 -118Z" fill={corTanque}
                  fillOpacity={0.14} stroke={corTanque} strokeWidth={3} />
          </svg>
        </Vidro>
        <div style={{ position: "absolute", left: 0, right: 0, top: 316, textAlign: "center", opacity: gas.op * (1 - 0.4 * tw(bMoedas, bMoedas + 14)), transform: gas.tf,
          fontFamily: SANS, fontWeight: 800, fontSize: 62, letterSpacing: -1, color: corTanque,
          textShadow: cheio ? `0 0 34px ${VIDRO.acento}88` : undefined }}>gasolina</div>
      </div>

      <div style={{ position: "absolute", left: 220, top: 524, transform: posto.tf }}>
        <Vidro raio={20} brilho={tw(bPosto, bPosto + 30)} style={{ width: 1400, height: 56, opacity: posto.op }} />
      </div>
      <div style={{ position: "absolute", left: 1640, top: 400, width: 260, height: 160, transform: totem.tf }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 30, border: `3px solid ${VIDRO.acento}`,
          boxShadow: `0 0 ${70 * luzPosto}px ${VIDRO.acento}99`, opacity: luzPosto }} />
        <Vidro raio={30} brilho={tw(bPosto + 2, bPosto + 28)} style={{ width: 260, height: 160, opacity: totem.op }}>
          <div style={{ width: 260, height: 160, display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: SANS, fontWeight: 800, fontSize: 96, letterSpacing: 1, color: VIDRO.acento,
            textShadow: `0 0 ${20 + 30 * luzPosto}px ${VIDRO.acento}99` }}>VPS</div>
        </Vidro>
      </div>
      {PUMPS.map((px, i) => {
        const p = ent(bVps2 + i * 4, 0, 230);
        if (p.op <= 0) return null;
        const bombeia = frame >= fEnche ? 0.5 + 0.5 * Math.sin(frame * 0.6 + i) : 0;
        return (
          <div key={i} style={{ position: "absolute", left: px - 48, top: 650, transform: p.tf }}>
            <Vidro raio={18} style={{ width: 96, height: CHAO - 650, opacity: p.op }}>
              <div style={{ width: 96, height: CHAO - 650, position: "relative" }}>
                <div style={{ position: "absolute", left: 20, top: 22, width: 56, height: 42, borderRadius: 8,
                  border: `2.5px solid ${VIDRO.acento}`, background: VIDRO.acento, opacity: 0.25 + 0.75 * bombeia }} />
                {[0, 1].map((k) => (
                  <div key={k} style={{ position: "absolute", left: 24, top: 92 + k * 26, width: 48, height: 4, borderRadius: 2,
                    background: VIDRO.apagado, opacity: 0.6 }} />
                ))}
              </div>
            </Vidro>
          </div>
        );
      })}

      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {PUMPS.map((px, i) => {
          const manga = tw(fEnche - 6 + i * 3, fEnche + 8 + i * 3);
          return (
            <g key={i}>
              {manga > 0 ? (
                <path d={`M${px + 48} 700C${px + 116} 700 ${px + 60} 800 ${CARS[i] - 150} 792`} fill="none"
                      stroke={VIDRO.acento} strokeWidth={4} strokeLinecap="round" strokeDasharray={`${manga * 200} 200`} />
              ) : null}
              {fio > 0 ? (
                <g opacity={fio}>
                  <path d={`M${px} 650L${px} 510L${NOS.x} 510L${NOS.x} ${NOS.y + 110}`} fill="none" stroke={VIDRO.apagado}
                        strokeWidth={2.5} opacity={0.45} />
                  <path d={`M${px} 650L${px} 510L${NOS.x} 510L${NOS.x} ${NOS.y + 110}`} fill="none" stroke={VIDRO.acento}
                        strokeWidth={3} strokeDasharray="12 34" strokeDashoffset={-frame * 2} strokeLinecap="round" opacity={0.8} />
                </g>
              ) : null}
            </g>
          );
        })}
        {CARS.map((cx, i) => {
          const fraco = frame > bGas + 10 && frame < bPosto ? Math.sin(frame * 0.5 + i) * 2 : 0;
          const quica = Math.sin(frame * 0.5 + i * 2) * 2.5 * andando;
          const foco = interpolate(frame, [bCarro + i * 3, bCarro + i * 3 + 8, bCarro + i * 3 + 22], [0, 1, 0], clamp);
          const abast = frame >= fEnche ? tw(fEnche + i * 3, fEnche + 40 + i * 3) : 0;
          const cor = abast > 0.5 || foco > 0.5 ? VIDRO.acento : baixo ? VIDRO.apagado : VIDRO.tinta;
          const corpo = "M-150 34L-150 -8L-92 -20L-52 -72L62 -72L104 -20L150 -6L150 34Z";
          return (
            <g key={i} transform={`translate(${cx + fraco} ${800 + quica})`}>
              <path d={corpo} fill={VIDRO.bg} fillOpacity={0.85} />
              <path d={corpo} fill={cor} fillOpacity={0.07 + abast * 0.1} stroke={cor} strokeWidth={3} strokeLinejoin="round" />
              <path d="M-44 -58L-70 -20L-4 -20L-4 -58ZM10 -58L10 -20L82 -20L54 -58Z" fill="none" stroke={cor}
                    strokeWidth={2.5} opacity={0.7} strokeLinejoin="round" />
              <circle cx={-126} cy={-2} r={8} fill={abast > 0 ? VIDRO.acento : VIDRO.bg} stroke={cor} strokeWidth={2.5} />
              {[-86, 86].map((wx) => (
                <g key={wx} transform={`translate(${wx} 34) rotate(${dist * 1.9})`}>
                  <circle r={30} fill={VIDRO.bg} stroke={cor} strokeWidth={3} />
                  <path d="M-30 0L30 0M0 -30L0 30" stroke={cor} strokeWidth={2.5} opacity={0.7} />
                </g>
              ))}
              <g opacity={0.3 + 0.7 * ia} transform="translate(4 -108)">
                <path d="M-34 14L0 -16L34 14Z" fill="none" stroke={ia > 0.5 ? VIDRO.acento : VIDRO.apagado} strokeWidth={2.5} />
                {[[-34, 14], [0, -16], [34, 14]].map(([x, y], k) => (
                  <circle key={k} cx={x} cy={y} r={7 + 3 * Math.max(0, Math.sin(frame * 0.3 + k * 2 + i))}
                          fill={ia > 0.5 ? VIDRO.acento : VIDRO.apagado} />
                ))}
              </g>
              {andando > 0.3 ? (
                <path d={`M-170 10L${-170 - 60 * andando - ((frame * 9 + i * 30) % 40)} 10`} stroke={cor} strokeWidth={3}
                      strokeLinecap="round" opacity={0.5 * andando} />
              ) : null}
            </g>
          );
        })}
        {frame >= bMoedas
          ? Array.from({ length: 10 }, (_, k) => {
              const s = bMoedas + k * 10;
              const t = interpolate(frame, [s, s + 30], [0, 1], clamp);
              if (t <= 0 || t >= 1) return null;
              const p = noFio(PUMPS[k % 3], t);
              return (
                <g key={k} transform={`translate(${p.x} ${p.y})`}>
                  <circle r={22} fill={VIDRO.bg} stroke={VIDRO.acento} strokeWidth={3} />
                  <circle r={9} fill={VIDRO.acento} />
                </g>
              );
            })
          : null}
      </svg>

      <div style={{ position: "absolute", left: NOS.x - 110, top: NOS.y - 110, width: 220, height: 220, transform: nos.tf }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `3px solid ${VIDRO.acento}`,
          boxShadow: `0 0 ${20 + 60 * pagou}px ${VIDRO.acento}AA`, opacity: nos.op * (0.5 + 0.5 * pagou) }} />
        <Vidro raio={110} style={{ width: 220, height: 220, opacity: nos.op }}>
          <svg width={220} height={220} viewBox="-110 -110 220 220">
            <g fill="none" stroke={VIDRO.tinta} strokeWidth={3} strokeLinecap="round">
              <circle cx={0} cy={-26} r={30} />
              <path d="M-52 62A52 56 0 0 1 52 62" />
            </g>
          </svg>
        </Vidro>
        <div style={{ position: "absolute", left: 0, right: 0, top: -62, display: "flex", justifyContent: "center", opacity: nos.op }}>
          <Rotulo corpo={30}>a gente</Rotulo>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const MotionPostoDeGasolina: React.FC<PostoDeGasolinaProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

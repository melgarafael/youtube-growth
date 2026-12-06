import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SAIDA, SANS, VIDRO, Vidro } from "./vidro";

export const digitalOuFisicoSchema = z.object({ durF: z.number() });
export type DigitalOuFisicoProps = z.infer<typeof digitalOuFisicoSchema>;
export const digitalOuFisicoDefaults: DigitalOuFisicoProps = { durF: 671 };

const F_100 = 34, F_MKT = 89, F_SOFT = 133, F_CUIDA = 192;
const F_SE = 212, F_AREAS = 264, F_ECOM = 319, F_CLIN = 351, F_NAO = 381, F_NAO100 = 400;
const F_MAS = 426, F_FECHO = 614;

const W = 820, GH = 660, TOP = 90, PH = 448, RY = 224, BW = 240, BH = 160, PAD = 24, GAP = 26, STUB = 40;
const BARW = 520, BARY = 600;
const slot = (i: number) => {
  const c = i % 3, cima = i < 3;
  const x = PAD + c * (BW + GAP);
  return { x, y: cima ? PAD : RY + STUB, sx: x + BW / 2, ey: cima ? RY - STUB : RY + STUB };
};

const noTrilho = (i: number, t: number): [number, number] => {
  const s = slot(i);
  const d = t * (s.sx + STUB);
  return d <= s.sx ? [d, RY] : [s.sx, RY + Math.sign(s.ey - RY) * (d - s.sx)];
};
const vis = (f: number, at: number, d = 10) => interpolate(f - at, [0, d], [0, 1], clamp);

type Icone = "janela" | "caixa" | "maca";
type Bloco = { slot: number; nasce: number; ocupa?: number; rotulo?: string[]; icone: Icone };

const DIGITAL: Bloco[] = [
  { slot: 0, nasce: F_MKT - 4, ocupa: 106, rotulo: ["marketing", "digital"], icone: "janela" },
  { slot: 1, nasce: F_SOFT - 4, ocupa: 148, rotulo: ["software"], icone: "janela" },
  { slot: 2, nasce: 150, ocupa: 172, icone: "janela" },
  { slot: 3, nasce: 154, ocupa: 178, icone: "janela" },
  { slot: 4, nasce: 158, ocupa: 184, icone: "janela" },
  { slot: 5, nasce: 162, ocupa: 190, icone: "janela" },
];
const FISICA: Bloco[] = [
  { slot: 0, nasce: 222, ocupa: 244, icone: "janela" },
  { slot: 1, nasce: 226, ocupa: 252, icone: "janela" },
  { slot: 3, nasce: 230, ocupa: 260, icone: "janela" },
  { slot: 4, nasce: 234, ocupa: 268, icone: "janela" },
  { slot: 2, nasce: F_ECOM - 4, rotulo: ["e-commerce"], icone: "caixa" },
  { slot: 5, nasce: F_CLIN - 4, rotulo: ["clínica"], icone: "maca" },
];

const ICONE: Record<Icone, string> = {
  janela: "M -30 -20 H 30 V 20 H -30 Z M -30 -8 H 30 M -18 4 H 6 M -18 12 H -2",
  caixa: "M 0 -26 L 26 -13 V 14 L 0 27 L -26 14 V -13 Z M -26 -13 L 0 0 L 26 -13 M 0 0 V 27",
  maca: "M -32 12 H 32 M -32 12 V 26 M 32 12 V 26 M -32 12 V -6 M -24 2 H -10 a 7 7 0 0 1 7 7 V 12 M 14 -28 V -8 M 4 -18 H 24",
};

const Empresa: React.FC<{
  f: number; blocos: Bloco[]; dim: number; titulo: string; fTitulo: number; corTitulo: string;
  err?: number; numero: number; riscado?: boolean; cresce?: number; ativa: number;
}> = ({ f, blocos, dim, titulo, fTitulo, corTitulo, err = 0, numero, riscado, cresce = 0, ativa }) => {
  const frac = blocos.reduce((s, b) => s + (b.ocupa === undefined ? 0 : vis(f, b.ocupa, 12)), 0) / blocos.length;
  const cheio = vis(f, F_CUIDA, 12) * (riscado ? 0 : 1);
  const pulsa = 0.5 + 0.5 * Math.sin(f / 8);
  const corErro = interpolateColors(err, [0, 1], [VIDRO.apagado, VIDRO.perigo]);
  const barw = BARW - 100 * cresce;
  const tit = deslize(f, { entra: fTitulo - 4, de: "cima", dist: 40, dur: 16 });

  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, textAlign: "center", fontFamily: SANS, fontWeight: 800,
        fontSize: 56, letterSpacing: -1.2, whiteSpace: "nowrap", color: corTitulo, textShadow: "0 4px 18px #000C",
        transform: tit.transform, opacity: Number(tit.opacity) * dim }}>
        {titulo}
      </div>

      <svg viewBox={`0 0 ${W} ${PH}`} width={W} height={PH} fill="none" strokeLinecap="round" strokeLinejoin="round"
           style={{ position: "absolute", left: 0, top: TOP, overflow: "visible", opacity: dim }}>
        <rect x={1.5} y={1.5} width={W - 3} height={PH - 3} rx={34} fill="rgba(9,15,20,0.42)" stroke={VIDRO.tinta} strokeOpacity={0.32} strokeWidth={3} />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const s = slot(i);
          return <rect key={i} x={s.x} y={s.y} width={BW} height={BH} rx={26} stroke={VIDRO.apagado} strokeOpacity={0.3} strokeWidth={2.5} strokeDasharray="10 12" />;
        })}
        <path d={`M 0 ${RY} H ${slot(2).sx}`} stroke={VIDRO.tinta} strokeOpacity={0.3} strokeWidth={3} />
        {blocos.map((b) => {
          const s = slot(b.slot);
          const lit = b.ocupa === undefined ? 0 : vis(f, b.ocupa, 10);
          return (
            <g key={b.slot} opacity={vis(f, b.nasce + 4, 8)}>
              <path d={`M ${s.sx} ${RY} V ${s.ey}`} stroke={VIDRO.tinta} strokeOpacity={0.3} strokeWidth={3} />
              <path d={`M ${s.sx} ${RY} V ${s.ey}`} stroke={VIDRO.acento} strokeWidth={3} opacity={lit} />
            </g>
          );
        })}
        <path d={`M 0 ${RY} H ${slot(2).sx}`} stroke={VIDRO.acento} strokeWidth={3} opacity={0.75 * frac + 0.15} />
        <circle cx={0} cy={RY} r={13 + 3 * pulsa} fill={VIDRO.bg} stroke={VIDRO.acento} strokeWidth={4} />
        <circle cx={0} cy={RY} r={5} fill={VIDRO.acento} />

        {blocos.map((b) => {
          const s = slot(b.slot);
          if (b.ocupa !== undefined) {
            const chega = interpolate(f, [b.ocupa - 18, b.ocupa], [0, 1], { ...clamp, easing: PASSEIO });
            const ciclo = ((f - b.ocupa - b.slot * 9) % 54 + 54) % 54;
            const t = f < b.ocupa ? chega : ciclo / 22;
            if (f < b.ocupa - 18 || t > 1) return null;
            const [x, y] = noTrilho(b.slot, t);
            return <circle key={b.slot} cx={x} cy={y} r={8} fill={VIDRO.tinta} stroke={VIDRO.acento} strokeWidth={4}
                           opacity={Math.min(1, t * 8, (1 - t) * 6 + 0.2)} />;
          }

          const u = ((f - b.nasce - 10) % 34) / 34;
          if (f < b.nasce + 10 || f < ativa) return null;
          const t = u < 0.55 ? u / 0.55 : 1 - ((u - 0.55) / 0.45) * 0.45;
          const [x, y] = noTrilho(b.slot, t);
          const bate = Math.max(0, 1 - Math.abs(u - 0.58) / 0.16);
          return (
            <g key={b.slot}>
              <path d={`M ${s.sx - 46} ${s.ey} H ${s.sx + 46}`} stroke={corErro} strokeWidth={5} opacity={0.35 + 0.65 * bate} />
              <circle cx={x} cy={y} r={8} fill={VIDRO.tinta} stroke={u < 0.55 ? VIDRO.acento : corErro} strokeWidth={4}
                      opacity={Math.min(1, u * 8, (1 - u) * 3)} />
            </g>
          );
        })}
      </svg>

      {blocos.map((b) => {
        const s = slot(b.slot);
        const fisico = b.ocupa === undefined;
        const e = deslize(f, { entra: b.nasce, dur: 16, de: b.slot < 3 ? "cima" : "baixo", dist: 60 });
        const lit = fisico ? 0 : vis(f, b.ocupa as number, 10);
        const novo = 1 - vis(f, (fisico ? b.nasce : (b.ocupa as number)) + 26, 20);
        const cor = fisico ? VIDRO.apagado : interpolateColors(lit, [0, 1], [VIDRO.apagado, VIDRO.acento]);
        const corTxt = fisico ? interpolateColors(novo, [0, 1], [VIDRO.apagado, VIDRO.tinta])
          : interpolateColors(lit * novo, [0, 1], [VIDRO.tinta, VIDRO.acento]);
        const op = Number(e.opacity) * dim;
        return (
          <div key={b.slot} style={{ position: "absolute", left: s.x, top: TOP + s.y, width: BW, height: BH, transform: e.transform }}>
            <Vidro raio={26} densidade={fisico ? 0.88 : 0.72} brilho={interpolate(f - b.nasce, [0, 24], [0.1, 1], clamp)}
                   style={{ width: BW, height: BH, opacity: op * (fisico ? 0.8 : 1) }}>
              <svg viewBox={`${-BW / 2} ${-BH / 2} ${BW} ${BH}`} width={BW} height={BH} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
                <g transform={b.rotulo ? `translate(0 ${b.rotulo.length > 1 ? -44 : -30}) scale(${b.rotulo.length > 1 ? 0.95 : 1.15})` : "scale(1.7)"}>
                  <path d={ICONE[b.icone]} stroke={cor} strokeWidth={b.rotulo ? 3 : 2} />
                </g>
                {b.rotulo?.map((l, i) => (
                  <text key={i} y={(b.rotulo as string[]).length > 1 ? 18 + i * 32 : 44} textAnchor="middle" fontFamily={SANS} fontWeight={700}
                        fontSize={31} letterSpacing={-0.4} fill={corTxt}>{l}</text>
                ))}
              </svg>
            </Vidro>
            <div style={{ position: "absolute", inset: 0, borderRadius: 26, pointerEvents: "none", opacity: lit * op * (0.6 + 0.4 * novo),
              boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${18 + 26 * novo + 14 * cheio}px ${VIDRO.acento}77` }} />
            {fisico ? <div style={{ position: "absolute", inset: 0, borderRadius: 26, pointerEvents: "none", opacity: err * op,
              boxShadow: `inset 0 0 0 3px ${VIDRO.perigo}, 0 0 22px ${VIDRO.perigo}66` }} /> : null}
          </div>
        );
      })}

      <svg viewBox={`0 0 ${W} 120`} width={W} height={120} fill="none" strokeLinecap="round"
           style={{ position: "absolute", left: 0, top: BARY - 60, overflow: "visible", opacity: dim }}>
        <path d={`M 8 60 H ${barw}`} stroke={VIDRO.apagado} strokeOpacity={0.28} strokeWidth={16} />
        {riscado ? <path d={`M ${8 + (barw - 8) * frac + 18} 60 H ${barw}`} stroke={VIDRO.perigo} strokeWidth={16} opacity={err * 0.85} /> : null}
        {frac > 0.01 ? <path d={`M 8 60 H ${8 + (barw - 8) * frac}`} stroke={VIDRO.acento} strokeWidth={16}
              style={{ filter: `drop-shadow(0 0 ${8 + 10 * cheio + 6 * cresce}px ${VIDRO.acento})` }} /> : null}
        <path d={`M ${barw + 18} 38 V 82`} stroke={VIDRO.tinta} strokeOpacity={0.5 * (1 - cresce)} strokeWidth={3} />
      </svg>
      <div style={{ position: "absolute", right: 0, top: BARY - 56, height: 112, lineHeight: "112px", fontFamily: SANS, fontWeight: 800,
        fontSize: 92, letterSpacing: -3, whiteSpace: "nowrap", color: riscado ? VIDRO.apagado : VIDRO.acento,
        opacity: numero * dim, transformOrigin: "100% 60%",
        transform: `translateY(${(1 - numero) * 24}px) scale(${1 + 0.28 * cresce})`,
        textShadow: riscado ? "0 4px 18px #000C" : `0 0 ${24 + 40 * cresce}px ${VIDRO.acento}88, 0 4px 18px #000C` }}>
        100%
        {riscado ? <div style={{ position: "absolute", left: -8, right: -8, top: 58, height: 6, borderRadius: 3, background: VIDRO.perigo,
          transformOrigin: "0 50%", transform: `rotate(-6deg) scaleX(${vis(f, F_NAO100 + 4, 10)})` }} /> : null}
      </div>
    </>
  );
};

const Conteudo: React.FC<DigitalOuFisicoProps> = () => {
  const f = useCurrentFrame();

  const lado = interpolate(f, [F_SE - 12, F_SE + 18], [0, 1], { ...clamp, easing: PASSEIO })
    - interpolate(f, [F_MAS + 14, F_MAS + 44], [0, 1], { ...clamp, easing: PASSEIO });
  const sE = 1.4 - 0.35 * lado;
  const cxE = 960 - 459.5 * lado;
  const dimE = 1 - 0.45 * (vis(f, F_SE, 14) - vis(f, F_MAS - 2, 14));
  const entraE = deslize(f, { entra: -8, dur: 18, de: "baixo", dist: 60 });

  const a = interpolate(f, [F_SE + 8, F_SE + 26], [0, 1], { ...clamp, easing: DESLIZE });
  const b = interpolate(f, [F_MAS + 2, F_MAS + 16], [0, 1], { ...clamp, easing: SAIDA });
  const sD = 1.05;
  const xD = 989 + (1 - a) * 260 + b * 420;
  const err = interpolate(f, [F_NAO - 2, F_NAO + 6, F_MAS - 4, F_MAS + 6], [0, 1, 1, 0], clamp);
  const cresce = interpolate(f, [F_FECHO - 8, F_FECHO + 16], [0, 1], { ...clamp, easing: DESLIZE });
  const fundoD = Math.min(1, a * 3) * (1 - b);

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="digitaloufisico" />

      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: GH, transformOrigin: "0 0",
        transform: `translate(${cxE - (W / 2) * sE}px, ${540 - (GH / 2) * sE}px) scale(${sE}) ${entraE.transform}` }}>
        <Empresa f={f} blocos={DIGITAL} dim={dimE * Number(entraE.opacity)} titulo="100% digital" fTitulo={F_100} corTitulo={VIDRO.acento}
                 numero={vis(f, F_CUIDA - 4, 12)} cresce={cresce} ativa={0} />
      </div>

      {f >= F_SE + 8 && b < 1 ? (
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: GH, transformOrigin: "0 0",
          transform: `translate(${xD}px, ${540 - (GH / 2) * sD}px) scale(${sD})` }}>
          <Empresa f={f} blocos={FISICA} dim={fundoD} titulo="áreas físicas" fTitulo={F_AREAS} corTitulo={VIDRO.tinta}
                   err={err} numero={vis(f, F_NAO100 - 4, 10)} riscado ativa={F_SE} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const MotionDigitalOuFisico: React.FC<DigitalOuFisicoProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

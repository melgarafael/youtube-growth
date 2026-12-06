import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Rotulo, SANS, VIDRO, Vidro, comAlfa } from "./vidro";

const BEATS = [31, 55, 62, 89, 96, 159, 218, 251, 299, 314, 322, 331, 367, 404, 452, 497, 562, 611];
export const afiliadoDeCorretoraSchema = z.object({
  durF: z.number().int().default(658),

  beats: z.array(z.number().int()).default(BEATS),
  rotuloLink: z.string().default("link de afiliado"),
  rotuloConta: z.string().default("conta"),
  rotuloDeposito: z.string().default("depósito"),
  rotuloComissao: z.string().default("comissão"),
});
export type AfiliadoDeCorretoraProps = z.infer<typeof afiliadoDeCorretoraSchema>;
export const afiliadoDeCorretoraDefaults: AfiliadoDeCorretoraProps = {
  durF: 658,
  beats: BEATS,
  rotuloLink: "link de afiliado",
  rotuloConta: "conta",
  rotuloDeposito: "depósito",
  rotuloComissao: "comissão",
};

type P = { x: number; y: number };
const CANAL = { x: 100, y: 360, w: 500, h: 480 };
const COR = { x: 1320, y: 360, w: 480, h: 480 };
const CHIP: P = { x: CANAL.x + CANAL.w, y: 772 };
const PES: P[] = [{ x: 960, y: 620 }, { x: 960, y: 440 }, { x: 960, y: 800 }];
const EXTRA: P[] = [{ x: 845, y: 530 }, { x: 1075, y: 530 }, { x: 845, y: 710 }, { x: 1075, y: 710 }];
const PORTA: P = { x: COR.x, y: 600 };
const A0: P = { x: 1560, y: COR.y };
const A1: P = { x: 960, y: 40 };
const A2: P = { x: 350, y: CANAL.y };
const arco = (t: number): P => ({
  x: (1 - t) ** 2 * A0.x + 2 * (1 - t) * t * A1.x + t * t * A2.x,
  y: (1 - t) ** 2 * A0.y + 2 * (1 - t) * t * A1.y + t * t * A2.y,
});
const NO = arco(0.5);
const mix = (a: P, b: P, t: number): P => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const C = VIDRO.acento;
const W = VIDRO.tinta;
const G = VIDRO.apagado;

const luz = (a: number) =>
  `0 34px 90px rgba(0,0,0,0.46), inset 0 1.5px 0 rgba(255,255,255,0.42), inset 0 0 0 ${1 + a * 1.5}px ${comAlfa(VIDRO.acento, 0.09 + a * 0.7)}, 0 0 ${a * 70}px ${comAlfa(VIDRO.acento, a * 0.32)}`;

const Conteudo: React.FC<AfiliadoDeCorretoraProps> = ({
  durF, beats, rotuloLink, rotuloConta, rotuloDeposito, rotuloComissao,
}) => {
  const frame = useCurrentFrame();
  const [bLink, bClica1, bConta1, bClica2, bConta2, bCanais, bAfiliar, bAfiliacao, bPessoa, bCria,
    bConta3, bDeposita, bCorretoras, bComissao, bConteudo, bAfiliar2, bVender, bPessoas] = beats;

  const on = (f: number, d = 14) => interpolate(frame - f, [0, d], [0, 1], { ...clamp, easing: DESLIZE });

  const pico = (f: number) => interpolate(frame - f, [0, 10, 34], [0, 1, 0], clamp);
  const varre = (f: number) => interpolate(frame - f, [0, 26], [0, 1], clamp);

  const vai = (f0: number, dur: number, a: P, b: P): P | null => {
    if (frame < f0 || frame > f0 + dur) return null;
    return mix(a, b, interpolate(frame, [f0, f0 + dur], [0, 1], { ...clamp, easing: PASSEIO }));
  };

  type J = { f: number; p: P; dep: boolean };
  const jornadas: J[] = [
    { f: bClica1, p: PES[0], dep: false },
    { f: bClica2, p: PES[1], dep: false },
    { f: bCria, p: PES[2], dep: false },
  ];
  const ciclo: number[] = [];
  for (let f = bVender, k = 0; f < durF - 20; f += 13, k++) {
    ciclo.push(f);
    const todos = f >= bPessoas + 16 ? [...PES, ...EXTRA] : PES;
    jornadas.push({ f, p: todos[(k * 2) % todos.length], dep: true });
  }
  const fatias = [bComissao - 7, ...ciclo.map((f) => f + 18)];
  const pilha = fatias.filter((f) => frame >= f + 15);

  const contas = [bConta1, bConta2, bConta3];
  const pessoaOn = [0, 80, bPessoa];
  const depT = interpolate(frame, [bDeposita, bDeposita + 14], [0, 1], { ...clamp, easing: PASSEIO });
  const cofre = Math.min(1, depT * 0.35 + ciclo.filter((f) => frame > f + 18).length * 0.08);
  const arcoT = interpolate(frame, [bAfiliar, bAfiliacao], [0, 1], { ...clamp, easing: PASSEIO });
  const corOn = Math.max(on(bConta1, 10) * 0.6, on(bAfiliacao, 10) * 0.8, on(bDeposita, 10));

  const canalOp = 1 - 0.45 * on(bPessoa, 12) * (1 - on(bConteudo - 8, 12));
  const canalLuz = Math.max(pico(bLink), pico(bConteudo), pico(bComissao + 8) * 0.8);
  const linkOn = on(bLink - 2, 16);
  const ativa = (p: P) => jornadas.some((j) => j.p === p && frame >= j.f - 2 && frame < j.f + 30);

  const pessoa = (p: P, cor: string, key: string, o = 1, s = 1) => (
    <g key={key} transform={`translate(${p.x} ${p.y + Math.sin(frame * 0.06 + p.y) * 3}) scale(${s})`} opacity={o}
      fill="#0A1218" stroke={cor} strokeWidth={3} strokeLinecap="round">
      <circle cy={-30} r={23} />
      <path d="M-42 44C-42 4 42 4 42 44" />
    </g>
  );
  const ponto = (p: P, r: number, key: string, o = 1) => (
    <g key={key} opacity={o}>
      <circle cx={p.x} cy={p.y} r={r * 2.2} fill={C} opacity={0.18} />
      <circle cx={p.x} cy={p.y} r={r} fill={C} />
    </g>
  );
  const visiveis: P[] = [
    ...PES.filter((_, i) => frame >= pessoaOn[i]),
    ...EXTRA.filter((_, i) => frame >= bPessoas + i * 4),
  ];

  return (
    <AbsoluteFill>
      <Fundo frame={frame} />

      {[2, 1].map((k) => {
        const o = on(bCanais + (2 - k) * 4, 16);
        return (
          <div key={k} style={{ position: "absolute", left: CANAL.x, top: CANAL.y, width: CANAL.w,
            transform: `translate(${-k * 26 * o}px, ${-k * 24 * o}px)` }}>
            <Vidro style={{ height: CANAL.h, opacity: o * 0.6 * canalOp }} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: CANAL.x, top: CANAL.y, width: CANAL.w,
        transform: `translateY(${Math.sin(frame * 0.045) * 4}px)` }}>
        <Vidro brilho={Math.max(varre(bLink), varre(bConteudo))}
          style={{ height: CANAL.h, padding: 34, boxSizing: "border-box", opacity: canalOp, boxShadow: luz(canalLuz) }}>
          <svg width={432} height={250} viewBox="0 0 432 250" style={{ display: "block" }} fill="none"
            strokeWidth={3} strokeLinecap="round">
            <rect x={1.5} y={1.5} width={429} height={247} rx={18} stroke={G} opacity={0.45} />
            <circle cx={108} cy={92} r={36} stroke={W} opacity={0.85} />
            <path d="M40 212C40 146 176 146 176 212" stroke={W} opacity={0.85} />
            {[0, 1, 2, 3, 4].map((k) => {
              const h = 44 + k * 20 + Math.sin(frame * 0.1 + k * 1.3) * 14;
              return <line key={k} x1={236 + k * 38} y1={196} x2={236 + k * 38} y2={196 - h} strokeWidth={14}
                stroke={k === 4 ? C : G} opacity={k === 4 ? 0.9 : 0.5} strokeLinecap="butt" />;
            })}
            <line x1={24} y1={228} x2={408} y2={228} stroke={G} opacity={0.4} strokeWidth={5} />
            <line x1={24} y1={228} x2={24 + ((frame / durF) * 0.8 + 0.1) * 384} y2={228} stroke={W} strokeWidth={5} />
          </svg>
          <div style={{ marginTop: 24, height: 12, width: "86%", borderRadius: 6, background: G, opacity: 0.35 }} />
          <div style={{ marginTop: 14, height: 12, width: "62%", borderRadius: 6, background: G, opacity: 0.35 }} />
          <div style={{ marginTop: 26, height: 72, borderRadius: 36, boxSizing: "border-box",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 16,
            border: `2.5px solid ${C}`, background: `${comAlfa(VIDRO.acento, 0.1 + 0.12 * pico(bLink))}`,
            boxShadow: `0 0 ${14 + pico(bLink) * 50}px ${comAlfa(VIDRO.acento, 0.25 + pico(bLink) * 0.5)}`,
            fontFamily: SANS, fontWeight: 700, fontSize: 34, letterSpacing: -0.5, color: C,
            ...deslize(frame, { entra: bLink - 2, dur: 16, de: "baixo", dist: 30 }) }}>
            <svg width={50} height={26} viewBox="0 0 50 26" fill="none" stroke={C} strokeWidth={3}>
              <rect x={1.5} y={3} width={28} height={20} rx={10} />
              <rect x={20.5} y={3} width={28} height={20} rx={10} />
            </svg>
            {rotuloLink}
          </div>
        </Vidro>
      </div>

      <div style={{ position: "absolute", left: COR.x, top: COR.y, width: COR.w,
        transform: `translateY(${Math.sin(frame * 0.045 + 2) * 4}px)` }}>
        <Vidro brilho={Math.max(varre(bCorretoras), varre(bDeposita))}
          style={{ height: COR.h, padding: 36, boxSizing: "border-box", opacity: 0.6 + 0.4 * corOn,
            boxShadow: luz(Math.max(pico(bCorretoras), pico(bDeposita) * 0.7)) }}>
          <svg width={408} height={96} viewBox="0 0 408 96" style={{ display: "block" }}>
            {Array.from({ length: 12 }, (_, k) => {
              const h = 26 + ((Math.sin(frame * 0.09 + k * 1.9) + 1) / 2) * 34;
              const y = 48 + Math.sin(k * 1.1 + frame * 0.03) * 16;
              const viva = k === 11;
              return (
                <g key={k} stroke={viva ? C : G} opacity={viva ? 1 : 0.5}>
                  <line x1={18 + k * 34} y1={y - h / 2 - 9} x2={18 + k * 34} y2={y + h / 2 + 9} strokeWidth={2.5} />
                  <line x1={18 + k * 34} y1={y - h / 2} x2={18 + k * 34} y2={y + h / 2} strokeWidth={13} />
                </g>
              );
            })}
          </svg>
          <div style={{ marginTop: 30, opacity: 0.3 + 0.7 * on(bDeposita, 10) }}>
            <Rotulo corpo={30}>{rotuloDeposito}</Rotulo>
            <div style={{ marginTop: 18, height: 18, borderRadius: 9, background: "rgba(169,187,196,0.22)" }}>
              <div style={{ height: 18, borderRadius: 9, width: `${cofre * 100}%`, background: C,
                boxShadow: `0 0 22px ${C}` }} />
            </div>
          </div>
          <div style={{ marginTop: 34, opacity: 0.3 + 0.7 * on(bConta1, 10) }}>
            <Rotulo corpo={30}>{rotuloConta}</Rotulo>
          </div>
          <div style={{ marginTop: 18, display: "flex", gap: 24 }}>
            {contas.map((f, i) => {
              const a = on(f - 2, 16);
              return (
                <div key={i} style={{ width: 120, height: 100, borderRadius: 18, boxSizing: "border-box",
                  border: `2.5px solid ${a > 0.02 ? C : "rgba(169,187,196,0.3)"}`,
                  background: `${comAlfa(VIDRO.acento, a * (0.08 + 0.2 * pico(f)))}`,
                  boxShadow: `0 0 ${pico(f) * 40}px ${comAlfa(VIDRO.acento, pico(f) * 0.6)}`,
                  transform: `translateY(${(1 - a) * 14}px)` }}>
                  <svg width={115} height={95} viewBox="0 0 115 95" fill="none" stroke={C} strokeWidth={3}
                    strokeLinecap="round" opacity={a}>
                    <circle cx={30} cy={36} r={12} />
                    <line x1={54} y1={30} x2={94} y2={30} />
                    <line x1={54} y1={44} x2={80} y2={44} opacity={0.6} />
                    <line x1={18} y1={70} x2={18 + 78 * (i === 2 ? depT : 0)} y2={70} strokeWidth={5}
                      opacity={i === 2 && depT > 0 ? 1 : 0} />
                  </svg>
                </div>
              );
            })}
          </div>
        </Vidro>
      </div>

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        {arcoT > 0.01 ? (
          <g fill="none" strokeLinecap="round">
            <path d={`M${A0.x} ${A0.y}Q${A1.x} ${A1.y} ${A2.x} ${A2.y}`} stroke={G} strokeWidth={2.5}
              pathLength={1000} strokeDasharray={`${arcoT * 1000} 1000`} opacity={0.4} />
            <path d={`M${A0.x} ${A0.y}Q${A1.x} ${A1.y} ${A2.x} ${A2.y}`} stroke={C} strokeWidth={3}
              pathLength={1000} strokeDasharray="26 224" strokeDashoffset={-frame * 3.2}
              opacity={0.85 * on(bAfiliacao, 10)} />
            <g transform={`translate(${NO.x} ${NO.y - (1 - on(bAfiliacao - 2, 16)) * 26})`}
              opacity={Math.min(1, on(bAfiliacao - 2, 16) * 3)} stroke={C} strokeWidth={3.5}>
              <circle r={50 + pico(bAfiliar2) * 10} fill="#0A1218" stroke="none" opacity={0.9} />
              <circle r={50 + pico(bAfiliar2) * 10} stroke={C} strokeWidth={2.5}
                opacity={0.4 + 0.6 * Math.max(pico(bAfiliacao), pico(bAfiliar2), pico(bComissao))} />
              <rect x={-36} y={-13} width={42} height={26} rx={13} />
              <rect x={-6} y={-13} width={42} height={26} rx={13} />
            </g>
          </g>
        ) : null}

        {visiveis.map((p, i) => {
          const j = jornadas.find((q) => q.p === p && frame >= q.f && frame < q.f + 20);
          return (
            <path key={i} d={`M${CHIP.x} ${CHIP.y}L${p.x - 60} ${p.y}M${p.x + 60} ${p.y}L${PORTA.x} ${PORTA.y}`}
              fill="none" stroke={j ? C : G} strokeWidth={2.5} strokeLinecap="round"
              opacity={(j ? 0.85 : PES.includes(p) ? 0.2 : 0) * linkOn} />
          );
        })}

        {PES.map((p, i) => {
          if (frame < pessoaOn[i] - 2) return null;
          const foco = i === 2 && frame >= bPessoa && frame < bConteudo;
          const a = i === 0 ? 1 : on(pessoaOn[i] - 2, 16);
          return pessoa({ x: p.x, y: p.y + (1 - a) * 30 }, ativa(p) || foco ? C : frame >= bConteudo ? W : G,
            `p${i}`, Math.min(1, a * 3), foco ? 1.1 : 1);
        })}
        {EXTRA.map((p, i) => {
          const f = bPessoas + i * 4;
          if (frame < f) return null;
          const a = on(f, 16);
          return pessoa({ x: p.x, y: p.y + (1 - a) * 30 }, ativa(p) ? C : W, `e${i}`, Math.min(1, a * 3), 0.85);
        })}
        {[0, 9, 18].map((d) => {
          const t = interpolate(frame, [bConteudo + d, bConteudo + d + 30], [0, 1], clamp);
          return t > 0 && t < 1 ? (
            <path key={d} d={`M${630 + t * 230} ${470 - t * 130}Q${690 + t * 240} 620 ${630 + t * 230} ${770 + t * 130}`}
              fill="none" stroke={C} strokeWidth={3} opacity={(1 - t) * 0.9} strokeLinecap="round" />
          ) : null;
        })}

        {jornadas.map((j, k) => {
          const a = vai(j.f, 8, CHIP, { x: j.p.x - 60, y: j.p.y });
          const b = vai(j.f + 8, 9, { x: j.p.x + 60, y: j.p.y }, PORTA);
          const d = j.dep ? vai(j.f + 11, 10, { x: j.p.x + 60, y: j.p.y }, PORTA) : null;
          return (
            <g key={k}>
              {a ? ponto(a, 9, "a") : null}
              {b ? ponto(b, 9, "b") : null}
              {d ? ponto(d, 13, "d") : null}
            </g>
          );
        })}
        {[bClica1, bClica2, bCria].map((f) => {
          const t = interpolate(frame, [f, f + 14], [0, 1], clamp);
          return t > 0 && t < 1 ? (
            <circle key={f} cx={CHIP.x - 40} cy={CHIP.y} r={14 + t * 46} fill="none" stroke={C}
              strokeWidth={3} opacity={1 - t} />
          ) : null;
        })}
        {frame >= bDeposita - 2 && depT < 1
          ? ponto(mix({ x: PES[2].x + 60, y: PES[2].y }, PORTA, depT), 18, "dep") : null}
        {fatias.map((f, k) => {
          const t = interpolate(frame, [f, f + 15], [0, 1], { ...clamp, easing: PASSEIO });
          return frame < f || t >= 1 ? null : ponto(arco(t), 15, `f${k}`);
        })}
        {pilha.slice(0, 9).map((f, k) => {
          const a = interpolate(frame - f - 15, [0, 12], [0, 1], { ...clamp, easing: DESLIZE });
          return ponto({ x: A2.x - 150 + k * 38, y: CANAL.y - 84 - (1 - a) * 14 }, 11, `pl${k}`, 0.55 + 0.45 * (1 - a) + (k === pilha.length - 1 ? 0.45 * a : 0));
        })}
      </svg>

      <div style={{ position: "absolute", left: NO.x - 300, width: 600, top: NO.y + 62, textAlign: "center",
        fontFamily: SANS, fontWeight: 800, fontSize: 50, letterSpacing: -1, color: C,
        textShadow: `0 0 ${10 + pico(bComissao) * 40}px ${C}AA, 0 3px 14px #000A`,
        ...deslize(frame, { entra: bComissao - 4, dur: 16, de: "baixo", dist: 24 }) }}>
        {rotuloComissao}
      </div>
    </AbsoluteFill>
  );
};

export const MotionAfiliadoDeCorretora: React.FC<AfiliadoDeCorretoraProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

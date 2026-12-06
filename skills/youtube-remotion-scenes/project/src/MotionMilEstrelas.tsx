import React from "react";
import { AbsoluteFill, Easing, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, MONO, Pilula, Rotulo, SANS, VIDRO, Vidro } from "./vidro";

export const milEstrelasSchema = z.object({ durF: z.number() });
export type MilEstrelasProps = z.infer<typeof milEstrelasSchema>;
export const milEstrelasDefaults: MilEstrelasProps = { durF: 410 };

export const EST = { x: 140, y: 198, s: 364 };
export const TRILHA = { x1: 540, x2: 1430, y: 380 };
export const CAD = { cx: 1580, cy: 380, base: 526 };
export const CARTAO = { x: 1300, y: 600, w: 520, h: 370 };
export const NUM = { cx: 1580, top: 76, corpo: 124 };

const ponto = (r: number, a: number): string => `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`;
export const estrelaPts = (r: number) =>
  Array.from({ length: 10 }, (_, i) => ponto(i % 2 ? r * 0.45 : r, -Math.PI / 2 + (i * Math.PI) / 5)).join(" ");

export const vis = (f: number, at: number, d = 10) => interpolate(f - at, [0, d], [0, 1], { ...clamp, easing: DESLIZE });

export const foco = (f: number, proxima: number) => interpolate(f, [proxima, proxima + 12], [1, 0.55], clamp);

export const CartaoEstrela: React.FC<{ f: number; acesa: number }> = ({ f, acesa }) => {
  const cor = interpolateColors(acesa, [0, 1], [VIDRO.apagado, VIDRO.acento]);
  const e = deslize(f, { entra: -6, de: "esq", dist: 120 });
  return (
    <div style={{ position: "absolute", left: EST.x, top: EST.y, width: EST.s, height: EST.s, transform: e.transform }}>
      <Vidro densidade={0.78} brilho={interpolate(f, [0, 28], [0.25, 1], clamp)} style={{ opacity: Number(e.opacity), height: EST.s }}>
        <svg viewBox="-130 -130 260 260" width={EST.s} height={EST.s} style={{ display: "block", overflow: "visible" }}>
          <g transform={`rotate(${Math.sin(f / 40) * 6}) scale(${1 + 0.04 * Math.sin(f / 11)})`}
             style={{ filter: `drop-shadow(0 0 ${14 + 16 * acesa}px ${cor})` }}>
            <polygon points={estrelaPts(82)} fill={cor} fillOpacity={0.16} stroke={cor} strokeWidth={7} strokeLinejoin="round" />
          </g>
        </svg>
      </Vidro>
    </div>
  );
};

export const Trilha: React.FC<{ f: number; prog: number; marcas: number; op?: number }> = ({ f, prog, marcas, op = 1 }) => {
  const { x1, x2, y } = TRILHA;
  const xp = x1 + (x2 - x1) * prog;
  const desenha = interpolate(f, [0, 22], [0, 1], { ...clamp, easing: DESLIZE });
  return (
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0, opacity: op }}>
      <path d={`M ${x1} ${y} H ${x2}`} stroke={VIDRO.apagado} strokeOpacity={0.45} strokeWidth={3} pathLength={1}
            strokeDasharray="1 1" strokeDashoffset={1 - desenha} />
      {Array.from({ length: marcas + 1 }, (_, i) => {
        const x = x1 + ((x2 - x1) * i) / marcas;
        return <path key={i} d={`M ${x} ${y - 12} V ${y + 12}`} stroke={x <= xp ? VIDRO.acento : VIDRO.apagado}
                     strokeOpacity={(x <= xp ? 0.9 : 0.4) * desenha} strokeWidth={3} />;
      })}
      <path d={`M ${x1} ${y} H ${xp}`} stroke={VIDRO.acento} strokeWidth={6} style={{ filter: `drop-shadow(0 0 10px ${VIDRO.acento})` }} />
      <g transform={`translate(${xp} ${y}) rotate(${f * 1.2})`} opacity={desenha}>
        <polygon points={estrelaPts(30)} fill={VIDRO.acento} style={{ filter: `drop-shadow(0 0 12px ${VIDRO.acento})` }} />
      </g>
    </svg>
  );
};

export const Cadeado: React.FC<{ abre: number; acesa: number; op?: number }> = ({ abre, acesa, op = 1 }) => {
  const cor = interpolateColors(acesa, [0, 1], [VIDRO.apagado, VIDRO.acento]);
  return (
    <svg viewBox="0 0 170 210" width={238} height={294} fill="none" strokeLinecap="round" strokeLinejoin="round"
         style={{ position: "absolute", left: CAD.cx - 119, top: CAD.cy - 154, overflow: "visible", opacity: op,
           filter: `drop-shadow(0 0 ${8 + 18 * acesa}px ${cor}AA)` }}>
      <g transform={`translate(0 ${-30 * abre}) rotate(${-32 * abre} 128 104)`}>
        <path d="M 42 104 V 66 a 43 43 0 0 1 86 0 V 104" stroke={cor} strokeWidth={10} />
      </g>
      <rect x={20} y={100} width={130} height={104} rx={20} fill="rgba(9,15,20,0.94)" stroke={cor} strokeWidth={8} />
      <circle cx={85} cy={142} r={12} fill={cor} />
      <path d="M 85 150 V 172" stroke={cor} strokeWidth={8} />
    </svg>
  );
};

const Plug: React.FC<{ cor: string }> = ({ cor }) => (
  <svg viewBox="0 0 64 64" width={64} height={64} fill="none" stroke={cor} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
    <path d="M 22 8 V 22 M 42 8 V 22 M 14 22 H 50 V 32 a 18 18 0 0 1 -36 0 Z M 32 50 V 60" />
  </svg>
);
export const Pessoa: React.FC<{ cor: string; s: number }> = ({ cor, s }) => (
  <svg viewBox="0 0 100 100" width={s} height={s} fill="none" stroke={cor} strokeWidth={5} strokeLinecap="round">
    <circle cx={50} cy={36} r={17} />
    <path d="M 18 88 a 32 30 0 0 1 64 0" />
  </svg>
);

const F = { mil: 42, estrelas: 57, liberar: 91, modulo: 122, stripe: 184, asaas: 204, cobrar: 289, cliente: 331, saas: 381 };
const CLI = { cx: 760, cy: 785 };
const FIO: [number, number, number, number] = [CARTAO.x - 10, 785, CLI.cx + 90, 785];

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();

  const prog = interpolate(f, [0, F.estrelas], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0.2, 0.4, 1) });

  const n = Math.round(1000 * interpolate(Math.round(f), [0, F.estrelas], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0.2, 0.4, 1) }));
  const abre = interpolate(f, [F.liberar - 4, F.liberar + 14], [0, 1], { ...clamp, easing: DESLIZE });
  const fase1 = foco(f, F.liberar);

  const mod = deslize(f, { entra: F.modulo - 6, de: "cima", dist: 160 });
  const modOp = Number(mod.opacity) * interpolate(f, [F.cobrar, F.cobrar + 12, F.saas, F.saas + 12], [1, 0.75, 0.75, 0.9], clamp);
  const linha = (at: number, prox: number) => ({ ...deslize(f, { entra: at - 4, de: "dir", dist: 60 }), cor: f < prox ? VIDRO.acento : VIDRO.tinta });
  const lStripe = linha(F.stripe, F.asaas);
  const lAsaas = linha(F.asaas, F.cobrar);

  const fio = interpolate(f, [F.cobrar - 4, F.cliente], [0, 1], { ...clamp, easing: DESLIZE });
  const cli = deslize(f, { entra: F.cliente - 10, de: "esq", dist: 100 });
  const corCli = interpolateColors(foco(f, F.saas), [0.55, 1], [VIDRO.tinta, VIDRO.acento]);
  const saas = deslize(f, { entra: F.saas - 4, de: "baixo", dist: 80 });

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="milestrelas" />

      <div style={{ position: "absolute", left: 580, top: 555, width: 1280, height: 465, transform: saas.transform }}>
        <Vidro densidade={0.5} raio={36} brilho={interpolate(f, [F.saas, F.saas + 26], [0.01, 1], clamp)}
               style={{ opacity: Number(saas.opacity), height: 465, boxShadow: `0 0 0 3px ${VIDRO.acento}88, 0 30px 90px rgba(0,0,0,0.5)` }}>
          <div style={{ display: "flex", gap: 14, padding: "24px 30px" }}>
            {[0, 1, 2].map((i) => <div key={i} style={{ width: 18, height: 18, borderRadius: 9, background: VIDRO.apagado, opacity: 0.6 }} />)}
          </div>
        </Vidro>
      </div>
      <div style={{ position: "absolute", left: 730, top: 567, ...deslize(f, { entra: F.saas, de: "baixo", dist: 40 }) }}>
        <Pilula corpo={44}>SaaS</Pilula>
      </div>

      <Trilha f={f} prog={prog} marcas={10} op={fase1} />
      <CartaoEstrela f={f} acesa={fase1 > 0.6 ? 1 : 0} />
      <div style={{ position: "absolute", left: EST.x - 40, width: EST.s + 80, top: EST.y + EST.s + 26, display: "flex", justifyContent: "center",
        ...deslize(f, { entra: F.estrelas - 4, de: "baixo", dist: 30 }) }}>
        <div style={{ opacity: fase1 }}><Rotulo corpo={34}>estrelas</Rotulo></div>
      </div>

      <div style={{ position: "absolute", left: NUM.cx - 300, width: 600, top: NUM.top, textAlign: "center", fontFamily: SANS, fontWeight: 800,
        fontSize: NUM.corpo, letterSpacing: -3, lineHeight: 1, color: f >= F.estrelas ? VIDRO.acento : VIDRO.tinta, opacity: 0.4 + 0.6 * fase1,
        textShadow: `0 0 ${f >= F.estrelas ? 40 : 0}px ${VIDRO.acento}88, 0 4px 18px #000C`, fontVariantNumeric: "tabular-nums" }}>
        {n.toLocaleString("pt-BR")}
      </div>
      <Cadeado abre={abre} acesa={f >= F.estrelas - 6 && f < F.modulo + 10 ? 1 : 0} op={interpolate(f, [F.modulo + 10, F.modulo + 24], [1, 0.55], clamp)} />

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
        <path d={`M ${CAD.cx} ${CAD.base} V ${CARTAO.y - 10}`} stroke={VIDRO.acento} strokeWidth={3} strokeOpacity={0.7}
              pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - vis(f, F.modulo - 8, 14)} />
        <path d={`M ${FIO[0]} ${FIO[1]} H ${FIO[0] - (FIO[0] - FIO[2]) * fio}`} stroke={VIDRO.acento} strokeWidth={3}
              style={{ filter: `drop-shadow(0 0 8px ${VIDRO.acento})` }} />
        {fio > 0 ? [0, 1, 2, 3].map((i) => {
          const t = (f * 0.018 + i / 4) % 1;
          if (t > fio) return null;
          return <circle key={i} cx={FIO[0] - (FIO[0] - FIO[2]) * t} cy={FIO[1]} r={9} fill={VIDRO.acento}
                         opacity={Math.min(1, t * 6, (1 - t) * 6)} />;
        }) : null}
      </svg>
      <div style={{ position: "absolute", left: (FIO[0] + FIO[2]) / 2 - 150, width: 300, top: FIO[1] - 84, display: "flex", justifyContent: "center",
        ...deslize(f, { entra: F.cobrar - 2, de: "baixo", dist: 30 }) }}>
        <Rotulo corpo={34}>cobrar</Rotulo>
      </div>

      <div style={{ position: "absolute", left: CARTAO.x, top: CARTAO.y, width: CARTAO.w, height: CARTAO.h, transform: mod.transform }}>
        <Vidro densidade={0.82} brilho={interpolate(f, [F.modulo, F.modulo + 26], [0.01, 1], clamp)}
               style={{ opacity: modOp, height: CARTAO.h, boxShadow: f < F.stripe ? `inset 0 0 0 3px ${VIDRO.acento}, 0 0 40px ${VIDRO.acento}55` : undefined }}>
          <div style={{ padding: "34px 40px", display: "flex", flexDirection: "column", gap: 26 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
              <Plug cor={f < F.stripe ? VIDRO.acento : VIDRO.tinta} />
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 56, color: VIDRO.tinta, letterSpacing: -1 }}>módulo</div>
            </div>
            {[{ t: "Stripe", l: lStripe }, { t: "Asaas", l: lAsaas }].map(({ t, l }) => (
              <div key={t} style={{ opacity: l.opacity, transform: l.transform, display: "flex", alignItems: "center", gap: 18,
                padding: "16px 24px", borderRadius: 18, background: "rgba(255,255,255,0.06)", boxShadow: `inset 0 0 0 2px ${l.cor}66` }}>
                <div style={{ width: 14, height: 14, borderRadius: 7, background: l.cor, boxShadow: `0 0 12px ${l.cor}` }} />
                <div style={{ fontFamily: MONO, fontSize: 44, color: l.cor }}>{t}</div>
              </div>
            ))}
          </div>
        </Vidro>
      </div>

      <div style={{ position: "absolute", left: CLI.cx - 90, top: CLI.cy - 90, width: 180, height: 180, transform: cli.transform }}>
        <Vidro densidade={0.82} raio={90} style={{ opacity: Number(cli.opacity), height: 180, width: 180 }}>
          <div style={{ display: "flex", justifyContent: "center", paddingTop: 20 }}><Pessoa cor={corCli} s={130} /></div>
        </Vidro>
      </div>
      <div style={{ position: "absolute", left: CLI.cx - 160, width: 320, top: CLI.cy + 110, display: "flex", justifyContent: "center",
        ...deslize(f, { entra: F.cliente - 4, de: "baixo", dist: 30 }) }}>
        <Rotulo corpo={34}>cliente</Rotulo>
      </div>
    </AbsoluteFill>
  );
};

export const MotionMilEstrelas: React.FC<MilEstrelasProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);

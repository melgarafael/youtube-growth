import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro, comAlfa } from "./vidro";

export const chatOuOrganogramaSchema = z.object({ durF: z.number() });
export type ChatOuOrganogramaProps = z.infer<typeof chatOuOrganogramaSchema>;
export const chatOuOrganogramaDefaults: ChatOuOrganogramaProps = { durF: 394 };

const F = {
  pede: 52, chat: 62, nodExecuta: 73, tarefa: 85, paralelo: 93,
  paperclip: 115, metas: 139, objetivo: 173, monta: 189, organograma: 194,
  agentes: 213, papeis: 221, delegar: 248, estrutura: 300,
};
const LANES = [195, 385, 575, 765];
const LANE_DUR = [34, 27, 38, 31];
const LY0 = 650, LY1 = 880;
const ROLES = [200, 480, 760];
const BUS = 545, RY = 610, RH = 150, LATERAL = RY + RH / 2;

const vis = (f: number, at: number, d = 8) => interpolate(f - at, [0, d], [0, 1], clamp);

const on = (f: number, a: number, b: number) => Math.min(vis(f, a, 8), 1 - vis(f, b, 12));
const cor = (a: number) => interpolateColors(a, [0, 1], [VIDRO.apagado, VIDRO.acento]);
const forca = (a: number) => 0.55 + 0.45 * a;

const rotulo: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, fontSize: 38, letterSpacing: -0.5,
  whiteSpace: "nowrap", textShadow: "0 4px 18px #000C" };

const Icone: React.FC<{ tipo: "faisca" | "chefe" | "lapis" | "codigo" | "lupa"; cor: string; tam?: number }> = ({ tipo, cor: c, tam = 76 }) => (
  <svg viewBox="0 0 80 80" width={tam} height={tam} fill="none" stroke={c} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
    {tipo === "faisca" ? <path d="M40 8 C42 28 52 38 72 40 C52 42 42 52 40 72 C38 52 28 42 8 40 C28 38 38 28 40 8 Z" /> : null}
    {tipo === "chefe" ? <><circle cx={40} cy={26} r={13} /><path d="M14 68 C14 50 26 44 40 44 C54 44 66 50 66 68" /></> : null}
    {tipo === "lapis" ? <><path d="M16 64 L20 48 L52 16 L64 28 L32 60 Z" /><path d="M46 22 L58 34" /></> : null}
    {tipo === "codigo" ? <><path d="M30 22 L12 40 L30 58" /><path d="M50 22 L68 40 L50 58" /></> : null}
    {tipo === "lupa" ? <><circle cx={34} cy={34} r={18} /><path d="M48 48 L66 66" /></> : null}
  </svg>
);

const No: React.FC<{ x: number; y: number; w: number; h: number; ent: React.CSSProperties; a: number; children?: React.ReactNode }> = ({
  x, y, w, h, ent, a, children,
}) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: ent.transform }}>
    <Vidro densidade={0.8} raio={26} style={{ opacity: Number(ent.opacity) * forca(a), height: h }}>
      <div style={{ height: h, display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>{children}</div>
    </Vidro>
    <div style={{ position: "absolute", inset: 0, borderRadius: 26, pointerEvents: "none", opacity: Number(ent.opacity) * a,
      boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 44px ${VIDRO.acento}66` }} />
  </div>
);

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();

  const m = interpolate(f, [F.paperclip - 14, F.paperclip + 8], [0, 1], { ...clamp, easing: PASSEIO });
  const tudo = vis(f, F.estrutura - 4, 14);

  const aLadoE = 1 - vis(f, F.paperclip - 6, 12);
  const aAgente = Math.max(on(f, -8, F.pede - 5), on(f, F.nodExecuta - 3, F.tarefa - 1));
  const aBalao = on(f, F.pede - 4, F.nodExecuta - 2);
  const aLanes = on(f, F.tarefa - 2, F.paperclip - 6);
  const aLadoD = vis(f, F.paperclip - 4);
  const aMetas = Math.max(on(f, F.metas - 5, F.monta - 2), tudo);
  const aChefe = Math.max(on(f, F.monta - 3, F.agentes - 8), tudo);
  const aPapeis = Math.max(on(f, F.agentes - 8, F.delegar - 4), tudo);
  const aDelegar = vis(f, F.delegar - 4);

  const eBalao = deslize(f, { entra: F.pede - 4, de: "cima", dist: 90 });
  const eAgente = deslize(f, { entra: -12, de: "baixo", dist: 90 });
  const pedido = interpolate(f, [F.chat, F.nodExecuta + 2], [0, 1], { ...clamp, easing: PASSEIO });
  const leque = interpolate(f, [F.nodExecuta, F.tarefa], [0, 1], { ...clamp, easing: PASSEIO });

  const eMetas = deslize(f, { entra: F.metas - 4, de: "cima", dist: 90 });
  const eChefe = deslize(f, { entra: F.monta - 4, de: "cima", dist: 70 });
  const acertou = vis(f, F.objetivo - 2, 10);
  const fio1 = interpolate(f, [F.monta - 6, F.monta + 6], [0, 1], clamp);
  const ramos = interpolate(f, [F.organograma + 2, F.agentes], [0, 1], { ...clamp, easing: PASSEIO });
  const elo = interpolate(f, [F.delegar - 6, F.delegar + 8], [0, 1], { ...clamp, easing: PASSEIO });

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="chatouorg" />

      <div style={{ position: "absolute", left: 959, top: 130, width: 2, height: 820, background: VIDRO.tinta, opacity: 0.16 * m,
        transform: `scaleY(${m})` }} />

      <div style={{ position: "absolute", left: 0, top: 0, width: 960, height: 1080, transformOrigin: "480px 40px",
        transform: `translateX(${480 * (1 - m)}px) scale(${interpolate(f, [F.nodExecuta - 7, F.tarefa + 5], [1.6, 1.04], { ...clamp, easing: PASSEIO }) - 0.04 * m})` }}>
        <div style={{ ...rotulo, left: 0, width: 960, top: 52, textAlign: "center", fontSize: 68, letterSpacing: -2, color: cor(aLadoE),
          ...deslize(f, { entra: -12, de: "cima", dist: 50 }) }}>
          Nod
        </div>

        <svg viewBox="0 0 960 1080" width={960} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round"
             style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <path d="M 330 318 L 330 352 L 368 318" fill={comAlfa(VIDRO.bg2, 0.8)} stroke="rgba(255,255,255,0.3)" strokeWidth={2}
                opacity={Number(eBalao.opacity) * forca(aBalao)} />
          <path d="M 480 322 V 408" stroke={cor(aBalao)} strokeWidth={3} opacity={forca(aBalao) * vis(f, F.chat - 4)} />
          {pedido > 0 && pedido < 1 ? <circle cx={480} cy={322 + 86 * pedido} r={9} fill={VIDRO.acento}
            style={{ filter: `drop-shadow(0 0 10px ${VIDRO.acento})` }} /> : null}

          <g opacity={forca(aLanes)}>
            {LANES.map((x, i) => {
              const p = interpolate(f, [F.tarefa, F.tarefa + LANE_DUR[i]], [0, 1], { ...clamp, easing: PASSEIO });
              const feito = vis(f, F.tarefa + LANE_DUR[i] - 2, 8);
              const ronda = ((f - F.tarefa) * 0.011 + i * 0.27) % 1;
              return (
                <g key={i}>
                  <path d={`M 480 562 C 480 612, ${x} 600, ${x} ${LY0}`} stroke={cor(aLanes)} strokeWidth={3}
                        pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - leque} opacity={0.8} />
                  <path d={`M ${x} ${LY0} V ${LY1}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.3 * leque} />
                  <path d={`M ${x} ${LY0} V ${LY0 + (LY1 - LY0) * p}`} stroke={cor(aLanes)} strokeWidth={6} opacity={p > 0 ? 1 : 0} />
                  {p > 0 && p < 1 ? <circle cx={x} cy={LY0 + (LY1 - LY0) * p} r={10} fill={VIDRO.tinta} /> : null}
                  {feito >= 1 ? <circle cx={x} cy={LY0 + (LY1 - LY0) * ronda} r={7} fill={VIDRO.tinta}
                    opacity={Math.sin(ronda * Math.PI)} /> : null}
                  <g transform={`translate(${x} ${LY1 + 38}) scale(${0.7 + 0.3 * feito})`} opacity={feito}>
                    <circle r={24} fill="rgba(9,15,20,0.9)" stroke={cor(aLanes)} strokeWidth={4} />
                    <path d="M -10 1 L -3 8 L 11 -7" stroke={cor(aLanes)} strokeWidth={5} />
                  </g>
                </g>
              );
            })}
          </g>
        </svg>

        <No x={290} y={170} w={380} h={150} ent={eBalao} a={aBalao}>
          <div style={{ width: 300, display: "flex", flexDirection: "column", gap: 16 }}>
            {[280, 300, 170].map((w, i) => (
              <div key={i} style={{ height: 16, borderRadius: 8, background: VIDRO.tinta, opacity: 0.8,
                width: w * interpolate(f - (F.pede + i * 4), [0, 12], [0.15, 1], { ...clamp, easing: DESLIZE }) }} />
            ))}
          </div>
        </No>
        <div style={{ ...rotulo, left: 694, top: 220, color: cor(aBalao),
          opacity: Number(deslize(f, { entra: F.chat - 4, de: "esq", dist: 40 }).opacity) * forca(aBalao),
          transform: deslize(f, { entra: F.chat - 4, de: "esq", dist: 40 }).transform }}>
          chat
        </div>

        <No x={390} y={410} w={180} h={150} ent={eAgente} a={aAgente}>
          <div style={{ transform: `rotate(${f * 0.5}deg)`, display: "flex" }}><Icone tipo="faisca" cor={cor(aAgente)} tam={84} /></div>
        </No>

        <div style={{ ...rotulo, left: 0, width: 960, top: 962, textAlign: "center", color: cor(aLanes),
          opacity: Number(deslize(f, { entra: F.paralelo - 6, de: "baixo", dist: 40 }).opacity) * forca(aLanes),
          transform: deslize(f, { entra: F.paralelo - 6, de: "baixo", dist: 40 }).transform }}>
          em paralelo
        </div>
      </div>

      <div style={{ position: "absolute", left: 960, top: 0, width: 960, height: 1080 }}>
        <div style={{ ...rotulo, left: 0, width: 960, top: 52, textAlign: "center", fontSize: 68, letterSpacing: -2, color: cor(aLadoD),
          ...deslize(f, { entra: F.paperclip - 4, de: "dir", dist: 120 }) }}>
          Paperclip
        </div>

        <svg viewBox="0 0 960 1080" width={960} height={1080} fill="none" strokeLinecap="round" strokeLinejoin="round"
             style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <path d="M 480 277 V 348" stroke={cor(aChefe)} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - fio1}
                opacity={forca(aChefe)} />
          {ROLES.map((x, i) => {
            const t = ((f - F.agentes) * 0.012 + i * 0.33) % 1;
            const [px, py] = t < 0.25 ? [480, 482 + (BUS - 482) * (t / 0.25)]
              : t < 0.7 ? [480 + (x - 480) * ((t - 0.25) / 0.45), BUS]
              : [x, BUS + (RY - BUS) * ((t - 0.7) / 0.3)];
            return (
              <g key={i}>
                <path d={`M 480 482 V ${BUS} H ${x} V ${RY - 2}`} stroke={cor(Math.max(aChefe, aPapeis))} strokeWidth={3}
                      pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ramos} opacity={forca(Math.max(aChefe, aPapeis))} />
                {f > F.agentes + 6 ? <circle cx={px} cy={py} r={6} fill={VIDRO.tinta} opacity={0.75 * Math.sin(t * Math.PI)} /> : null}
              </g>
            );
          })}
          {[0, 1].map((k) => {
            const x0 = ROLES[k] + 90, x1 = ROLES[k + 1] - 90;
            const vai = ((f - F.delegar) * 0.03 + k * 0.5) % 2;
            const t = vai < 1 ? vai : 2 - vai;
            const sentido = vai < 1 ? 1 : -1;
            return (
              <g key={k} opacity={elo} style={{ filter: `drop-shadow(0 0 10px ${VIDRO.acento})` }}>
                <path d={`M ${x0} ${LATERAL} H ${x0 + (x1 - x0) * elo}`} stroke={VIDRO.acento} strokeWidth={4} />
                <path d={`M ${x0 + 14} ${LATERAL - 10} L ${x0 + 4} ${LATERAL} L ${x0 + 14} ${LATERAL + 10}`} stroke={VIDRO.acento} strokeWidth={4} />
                <path d={`M ${x1 - 14} ${LATERAL - 10} L ${x1 - 4} ${LATERAL} L ${x1 - 14} ${LATERAL + 10}`} stroke={VIDRO.acento} strokeWidth={4} />
                {elo >= 1 ? <rect x={x0 + (x1 - x0) * t - 14 - sentido * 4} y={LATERAL - 7} width={28} height={14} rx={7} fill={VIDRO.tinta} /> : null}
              </g>
            );
          })}
        </svg>

        <No x={310} y={165} w={340} h={112} ent={eMetas} a={aMetas}>
          <svg viewBox="0 0 80 80" width={72} height={72} fill="none" stroke={cor(aMetas)} strokeWidth={5}>
            <circle cx={40} cy={40} r={30} />
            <circle cx={40} cy={40} r={16} />
            <circle cx={40} cy={40} r={6 + 3 * acertou} fill={acertou > 0 ? VIDRO.acento : "none"} stroke="none" />
            {acertou > 0 && acertou < 1 ? <circle cx={40} cy={40} r={8 + 28 * acertou} stroke={VIDRO.acento} strokeWidth={3} opacity={1 - acertou} /> : null}
          </svg>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 48, letterSpacing: -1, color: cor(aMetas) }}>metas</div>
        </No>

        <No x={395} y={350} w={170} h={132} ent={eChefe} a={aChefe}>
          <Icone tipo="chefe" cor={cor(aChefe)} tam={84} />
        </No>
        <div style={{ ...rotulo, left: 590, top: 392, color: cor(aChefe),
          opacity: Number(deslize(f, { entra: F.organograma - 4, de: "esq", dist: 40 }).opacity) * forca(aChefe),
          transform: deslize(f, { entra: F.organograma - 4, de: "esq", dist: 40 }).transform }}>
          organograma
        </div>

        {ROLES.map((x, i) => {
          const ent = deslize(f, { entra: F.agentes - 8 + i * 4, de: "cima", dist: 70 });
          const papel = interpolate(f - (F.papeis - 4 + i * 4), [0, 14], [0, 1], { ...clamp, easing: DESLIZE });

          const recebe = aDelegar * (0.5 + 0.5 * Math.sin((f - F.delegar) * 0.03 * Math.PI + i * Math.PI));
          const a = Math.max(aPapeis, recebe);
          return (
            <No key={i} x={x - 90} y={RY} w={180} h={RH} ent={ent} a={a}>
              <div style={{ opacity: papel, transform: `scale(${0.7 + 0.3 * papel})`, display: "flex" }}>
                <Icone tipo={(["lapis", "codigo", "lupa"] as const)[i]} cor={cor(a)} tam={84} />
              </div>
            </No>
          );
        })}
        <div style={{ ...rotulo, left: 0, width: 960, top: 786, textAlign: "center", color: cor(aPapeis),
          opacity: Number(deslize(f, { entra: F.papeis - 4, de: "baixo", dist: 40 }).opacity) * forca(aPapeis),
          transform: deslize(f, { entra: F.papeis - 4, de: "baixo", dist: 40 }).transform }}>
          papéis
        </div>
        <div style={{ ...rotulo, left: 0, width: 960, top: 872, textAlign: "center", fontSize: 46, color: VIDRO.acento,
          ...deslize(f, { entra: F.delegar - 4, de: "baixo", dist: 40 }) }}>
          delegar
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const MotionChatOuOrganograma: React.FC<ChatOuOrganogramaProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);

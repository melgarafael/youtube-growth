import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SANS, VIDRO, Vidro, comAlfa } from "./vidro";

export const agentePedeAoHumanoSchema = z.object({ durF: z.number() });
export type AgentePedeAoHumanoProps = z.infer<typeof agentePedeAoHumanoSchema>;
export const agentePedeAoHumanoDefaults: AgentePedeAoHumanoProps = { durF: 496 };

const F_INICIATIVA = 28;
const F_PERCEBE = 126;
const F_HUMANO = 181;
const F_CONFIGUROU = 193;
const F_BLOCO = 226;
const F_INICIATIVA2 = 400;
const F_ANOTAR = 444;
const ITENS = [
  { t: "chave de API", f: 250 },
  { t: "informação", f: 293 },
  { t: "escolha", f: 325 },
  { t: "opinião", f: 344 },
  { t: "decisão", f: 361 },
];

const TAREFAS: [number, number][] = [[4, 36], [40, 66], [70, 96], [100, F_PERCEBE]];

const QX = 110, QY = 250, QW = 480, QH = 540;
const NX = 800, NY = 520, NR = 120;
const BX = 1100, BY = 390, BW = 700, BH = 570;
const HX = 1250, HY = 205, HR = 92;
const linhaY = (i: number) => BY + 118 + i * 92;

const vis = (f: number, at: number, d = 8) => interpolate(f - at, [0, d], [0, 1], clamp);
const rotulo: React.CSSProperties = { position: "absolute", fontFamily: SANS, fontWeight: 800, fontSize: 54, letterSpacing: -1.2,
  whiteSpace: "nowrap", textShadow: "0 4px 18px #000C" };

const Conteudo: React.FC = () => {
  const f = useCurrentFrame();
  const pulso = 0.5 + 0.5 * Math.sin(f / 7);

  const m = interpolate(f, [F_HUMANO - 15, F_HUMANO + 15], [0, 1], { ...clamp, easing: PASSEIO });
  const destaque = interpolate(f, [F_ANOTAR - 4, F_ANOTAR + 14], [0, 1], { ...clamp, easing: DESLIZE });
  const travou = vis(f, F_PERCEBE - 4, 10);
  const atual = ITENS.reduce((acc, it, i) => (f >= it.f - 4 ? i : acc), -1);

  const iniAceso = Math.max(vis(f, F_INICIATIVA - 4, 8) * (1 - vis(f, 110, 16)), vis(f, F_INICIATIVA2 - 4, 8) * (1 - vis(f, F_ANOTAR - 8, 12)));
  const emite = Math.max(...ITENS.map((it) => interpolate(f - it.f, [-18, -12, 6], [0, 1, 0], clamp)));
  const forca = Math.max(iniAceso, emite, travou * (1 - m) * pulso);

  const fila = deslize(f, { entra: -12, de: "esq", dist: 120 });
  const no = deslize(f, { entra: -8, de: "esq", dist: 120 });
  const humano = deslize(f, { entra: F_HUMANO - 4, de: "dir", dist: 140 });
  const bloco = deslize(f, { entra: F_BLOCO - 4, de: "baixo", dist: 110 });
  const fio = interpolate(f, [F_CONFIGUROU - 4, F_CONFIGUROU + 18], [0, 1], { ...clamp, easing: PASSEIO });

  return (
    <AbsoluteFill>
      <Fundo frame={f} semente="agentepede" />

      <div style={{ position: "absolute", inset: 0, transformOrigin: "515px 520px",
        transform: `translateX(${(1 - m) * 445}px) scale(${1.25 - 0.25 * m})` }}>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
          <path d={`M ${QX + QW} ${NY} H ${NX - NR}`} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.5 * Number(no.opacity)} />
          {f < F_PERCEBE ? (
            <circle cx={QX + QW + ((f % 24) / 24) * (NX - NR - QX - QW)} cy={NY} r={7} fill={VIDRO.acento} />
          ) : null}
          {f >= F_PERCEBE && f < F_BLOCO + 10 ? [0, 17].map((d) => {
            const t = (((f - F_PERCEBE + d) % 34) + 34) % 34 / 34;
            return <circle key={d} cx={NX} cy={NY} r={NR + t * 90} stroke={VIDRO.acento} strokeWidth={3} opacity={(1 - t) * 0.7} />;
          }) : null}
        </svg>

        <div style={{ position: "absolute", left: QX, top: QY, width: QW, height: QH, transform: fila.transform }}>
          <Vidro densidade={0.8} brilho={interpolate(f, [0, 28], [0.2, 1], { ...clamp, easing: DESLIZE })}
                 style={{ opacity: Number(fila.opacity), height: QH }}>
            <svg viewBox={`0 0 ${QW} ${QH}`} width={QW} height={QH} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
              {TAREFAS.map(([ini, fim], i) => {
                const y = 96 + i * 116;
                const ultima = i === TAREFAS.length - 1;
                const prog = interpolate(f, [ini, fim], [0, ultima ? 0.5 : 1], clamp);
                const feita = ultima ? 0 : vis(f, fim, 6);
                const ativa = f >= ini && feita < 1;
                const larg = 300;
                return (
                  <g key={i} opacity={feita > 0 ? 1 - 0.45 * feita : 1}>
                    <circle cx={62} cy={y} r={24} stroke={ativa ? VIDRO.acento : VIDRO.apagado} strokeWidth={3.5} opacity={ativa ? 1 : 0.7} />
                    <path d={`M ${50} ${y + 1} L ${59} ${y + 10} L ${75} ${y - 9}`} stroke={VIDRO.tinta} strokeWidth={4.5}
                          pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - feita} opacity={feita} />
                    <path d={`M 120 ${y} H ${120 + larg}`} stroke={VIDRO.apagado} strokeWidth={14} opacity={0.22} />
                    {prog > 0 ? <path d={`M 120 ${y} H ${120 + larg * prog}`} stroke={feita > 0.5 ? VIDRO.apagado : VIDRO.acento} strokeWidth={14} /> : null}
                    {ultima ? (
                      <rect x={120 + larg * 0.5 + 16} y={y - 26} width={larg * 0.5 - 16} height={52} rx={12}
                            stroke={VIDRO.acento} strokeWidth={3.5} strokeDasharray="12 10" strokeDashoffset={-f * 0.6}
                            opacity={travou * (0.55 + 0.45 * pulso)} />
                    ) : null}
                  </g>
                );
              })}
            </svg>
          </Vidro>
        </div>

        <div style={{ position: "absolute", left: NX - NR, top: NY - NR, width: NR * 2, height: NR * 2, transform: no.transform }}>
          <Vidro raio={NR} densidade={0.72} style={{ opacity: Number(no.opacity), height: NR * 2,
            boxShadow: `0 34px 90px rgba(0,0,0,0.46), inset 0 1.5px 0 rgba(255,255,255,0.42), inset 0 0 0 2px ${comAlfa(VIDRO.acento, 0.25 + 0.6 * forca)}, 0 0 ${30 + 60 * forca}px ${comAlfa(VIDRO.acento, 0.2 + 0.4 * forca)}` }}>
            <svg viewBox="-120 -120 240 240" width={NR * 2} height={NR * 2} fill="none" strokeLinecap="round" style={{ display: "block" }}>
              <circle r={82} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.35} />
              <circle r={82} stroke={VIDRO.acento} strokeWidth={4} strokeDasharray="90 425" transform={`rotate(${f * 3})`} />
              <circle r={56} stroke={VIDRO.tinta} strokeWidth={3} strokeDasharray="50 302" opacity={0.6} transform={`rotate(${-f * 2.2})`} />
              <circle r={26 + 5 * pulso + 8 * forca} fill={VIDRO.acento} opacity={0.28} />
              <circle r={17 + 3 * pulso + 4 * forca} fill={VIDRO.acento} />
            </svg>
          </Vidro>
        </div>
        <div style={{ ...rotulo, left: NX - 250, width: 500, top: NY + NR + 28, textAlign: "center",
          color: iniAceso > 0.5 ? VIDRO.acento : VIDRO.tinta,
          opacity: Number(deslize(f, { entra: F_INICIATIVA - 4, de: "baixo", dist: 40 }).opacity) * (0.55 + 0.45 * iniAceso),
          transform: deslize(f, { entra: F_INICIATIVA - 4, de: "baixo", dist: 40 }).transform }}>
          iniciativa
        </div>
      </div>

      <svg viewBox="0 0 1920 1080" width={1920} height={1080} fill="none" strokeLinecap="round" style={{ position: "absolute", inset: 0 }}>
        <path d={`M ${HX - HR} ${HY} C ${HX - 300} ${HY}, ${NX} ${HY + 40}, ${NX} ${NY - NR - 6}`} stroke={VIDRO.apagado} strokeWidth={3}
              opacity={0.45} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - fio} />
        {ITENS.map((it, i) => {
          const y = linhaY(i);
          const x0 = NX + NR + 6, x1 = BX - 4;
          const d = `M ${x0} ${NY} C ${x0 + 90} ${NY}, ${x1 - 90} ${y}, ${x1} ${y}`;
          const t = interpolate(f, [it.f - 18, it.f - 3], [0, 1], { ...clamp, easing: PASSEIO });
          if (t <= 0) return null;
          const u = 1 - t;
          const px = u * u * u * x0 + 3 * u * u * t * (x0 + 90) + 3 * u * t * t * (x1 - 90) + t * t * t * x1;
          const py = u * u * u * NY + 3 * u * u * t * NY + 3 * u * t * t * y + t * t * t * y;
          const ativo = i === atual && destaque < 0.5;
          return (
            <g key={i}>
              <path d={d} stroke={ativo || destaque > 0.5 ? VIDRO.acento : VIDRO.apagado} strokeWidth={3} opacity={ativo ? 0.95 : 0.4 + 0.3 * destaque}
                    pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} />
              {t < 1 ? <circle cx={px} cy={py} r={12} fill={VIDRO.acento} style={{ filter: `drop-shadow(0 0 14px ${VIDRO.acento})` }} /> : null}
              {destaque > 0 ? (() => {
                const k = (f * 0.02 + i / 5) % 1, v = 1 - k;
                return <circle r={7} fill={VIDRO.acento} opacity={destaque * Math.sin(k * Math.PI)}
                  cx={v * v * v * x0 + 3 * v * v * k * (x0 + 90) + 3 * v * k * k * (x1 - 90) + k * k * k * x1}
                  cy={v * v * v * NY + 3 * v * v * k * NY + 3 * v * k * k * y + k * k * k * y} />;
              })() : null}
            </g>
          );
        })}
      </svg>

      <div style={{ position: "absolute", left: HX - HR, top: HY - HR, width: HR * 2, height: HR * 2, ...humano }}>
        <svg viewBox="-100 -100 200 200" width={HR * 2} height={HR * 2} fill="none" strokeLinecap="round" style={{ overflow: "visible" }}>
          <circle r={92} fill="rgba(9,15,20,0.9)" stroke={VIDRO.tinta} strokeWidth={4} />
          <circle cy={-22} r={28} stroke={VIDRO.tinta} strokeWidth={4.5} />
          <path d="M -52 62 a 52 46 0 0 1 104 0" stroke={VIDRO.tinta} strokeWidth={4.5} />
          {destaque > 0 ? (
            <g transform="translate(70 -70)" opacity={destaque}>
              <circle r={28 + ((f - F_ANOTAR + 300) % 28) * 1.4} stroke={VIDRO.acento} strokeWidth={3} opacity={1 - ((f - F_ANOTAR + 300) % 28) / 28} />
              <circle r={26 + 3 * pulso} fill={VIDRO.acento} style={{ filter: `drop-shadow(0 0 ${12 + 12 * pulso}px ${VIDRO.acento})` }} />
              <path d="M 0 -13 V 3" stroke="#03161A" strokeWidth={6} />
              <circle cy={13} r={3.6} fill="#03161A" />
            </g>
          ) : null}
        </svg>
      </div>
      <div style={{ ...rotulo, left: HX + HR + 34, top: HY - 36, color: f < F_BLOCO ? VIDRO.acento : VIDRO.tinta,
        opacity: Number(deslize(f, { entra: F_HUMANO - 2, de: "dir", dist: 60 }).opacity) * (f < F_BLOCO ? 1 : 1 - 0.45 * vis(f, F_BLOCO, 12) + 0.45 * destaque),
        transform: deslize(f, { entra: F_HUMANO - 2, de: "dir", dist: 60 }).transform }}>
        humano
      </div>

      <div style={{ position: "absolute", left: BX, top: BY, width: BW, height: BH, transform: bloco.transform }}>
        <Vidro densidade={0.8} brilho={interpolate(f, [F_BLOCO - 4, F_BLOCO + 26], [0.1, 1], { ...clamp, easing: DESLIZE })}
               style={{ opacity: Number(bloco.opacity), height: BH }}>
          <svg viewBox={`0 0 ${BW} 60`} width={BW} height={60} fill="none" style={{ display: "block" }}>
            {Array.from({ length: 9 }, (_, i) => (
              <circle key={i} cx={70 + i * 70} cy={34} r={9} stroke={VIDRO.apagado} strokeWidth={3} opacity={0.6} />
            ))}
          </svg>
          {ITENS.map((it, i) => {
            const e = deslize(f, { entra: it.f - 4, dur: 16, de: "esq", dist: 60 });
            const ativo = i === atual && destaque < 0.5;
            const cor = ativo ? VIDRO.acento : VIDRO.tinta;
            const op = Number(e.opacity) * (ativo ? 1 : 0.55 + 0.45 * destaque);
            const y = linhaY(i) - BY;
            return (
              <React.Fragment key={i}>
                <div style={{ position: "absolute", left: 50, right: 50, top: y + 40, height: 2, background: VIDRO.apagado, opacity: 0.22 }} />
                <div style={{ position: "absolute", left: 50, top: y - 32, display: "flex", alignItems: "center", gap: 26,
                  opacity: op, transform: e.transform }}>
                  <div style={{ width: 34, height: 34, borderRadius: 9, border: `3.5px solid ${destaque > 0.5 ? VIDRO.acento : cor}`,
                    boxShadow: ativo || destaque > 0.5 ? `0 0 16px ${VIDRO.acento}88` : undefined }} />
                  <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 50, letterSpacing: -1, color: cor, whiteSpace: "nowrap",
                    textShadow: ativo ? `0 0 22px ${VIDRO.acento}66` : undefined }}>
                    {it.t}
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </Vidro>
        <div style={{ position: "absolute", inset: 0, borderRadius: 30, pointerEvents: "none", opacity: destaque,
          boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 ${36 + 26 * pulso}px ${VIDRO.acento}77` }} />
      </div>
    </AbsoluteFill>
  );
};

export const MotionAgentePedeAoHumano: React.FC<AgentePedeAoHumanoProps> = () => (
  <Borrao amostras={5}><Conteudo /></Borrao>
);

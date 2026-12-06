import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, SAIDA, SANS, VIDRO, Vidro, comAlfa } from "./vidro";

export const claudeNaSuaMaquinaSchema = z.object({
  durF: z.number(),
  fComputador: z.number(),
  fZip: z.number(),
  fClaude: z.number(),
  fVps: z.number(),
  fErrado: z.number(),
  fArquivo: z.number(),
});
export type ClaudeNaSuaMaquinaProps = z.infer<typeof claudeNaSuaMaquinaSchema>;

export const claudeNaSuaMaquinaDefaults: ClaudeNaSuaMaquinaProps = {
  durF: 290,
  fComputador: 12,
  fZip: 40,
  fClaude: 72,
  fVps: 88,
  fErrado: 132,
  fArquivo: 204,
};

const NX = 110, NY = 200, NW = 660, NH = 440;
const SX = 1340, SY = 170, SW = 420, SH = 620;
const SELO: [number, number] = [NX + 480, NY + 250];
const ZIP: [number, number] = [900, 800];
const ERR: [number, number] = [SX + SW / 2, SY + 330];
const P: [number, number][] = [[SELO[0] + 62, SELO[1]], [900, 330], [1120, 590], [SX, 470]];
const CABO = `M ${P[0][0]} ${P[0][1]} C ${P[1][0]} ${P[1][1]}, ${P[2][0]} ${P[2][1]}, ${P[3][0]} ${P[3][1]}`;
const noCabo = (t: number): [number, number] => {
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [0, 1].map((i) => k.reduce((s, w, j) => s + w * P[j][i], 0)) as [number, number];
};

const vis = (f: number, at: number, d = 8) => interpolate(f - at, [0, d], [0, 1], clamp);
const foco = (f: number, at: number, seg = 40) => interpolate(f - at, [0, 10, seg, seg + 30], [0, 1, 1, 0], clamp);
const varre = (f: number, at: number) => interpolate(f - at, [0, 28], [0, 1], { ...clamp, easing: DESLIZE }) % 1;
const nome: React.CSSProperties = { fontFamily: SANS, fontWeight: 800, fontSize: 54, letterSpacing: -1, color: VIDRO.tinta, whiteSpace: "nowrap" };

const Aro: React.FC<{ o: number; raio?: number }> = ({ o, raio = 30 }) => (
  <div style={{ position: "absolute", inset: 0, borderRadius: raio, opacity: o, pointerEvents: "none",
    boxShadow: `inset 0 0 0 3px ${VIDRO.acento}, 0 0 60px ${VIDRO.acento}66` }} />
);

const Zip: React.FC<{ x: number; y: number; s?: number; o: number; brilho: number }> = ({ x, y, s = 1, o, brilho }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} strokeLinejoin="round" strokeLinecap="round"
     style={{ filter: `drop-shadow(0 0 ${6 + 34 * brilho}px ${VIDRO.acento})` }}>
    <path d="M -62 -84 H 26 L 62 -48 V 84 H -62 Z" fill="rgba(9,15,20,0.94)" stroke={brilho > 0.5 ? VIDRO.acento : VIDRO.tinta} strokeWidth={6} />
    <path d="M 26 -84 V -48 H 62" stroke={VIDRO.tinta} strokeWidth={5} fill="none" opacity={0.7} />
    {[0, 1, 2, 3, 4].map((i) => (
      <rect key={i} x={i % 2 ? -8 : -24} y={-66 + i * 22} width={18} height={12} rx={3} fill={VIDRO.acento} />
    ))}
    <rect x={-26} y={46} width={36} height={24} rx={6} fill="none" stroke={VIDRO.acento} strokeWidth={5} />
  </g>
);

const Selo: React.FC<{ x: number; y: number; f: number; o: number; cor: string; cheio?: boolean }> = ({ x, y, f, o, cor, cheio }) => (
  <g transform={`translate(${x} ${y})`} opacity={o} strokeLinecap="round" strokeLinejoin="round">
    <circle r={62} fill={cheio ? cor : "rgba(9,15,20,0.94)"} fillOpacity={cheio ? 0.16 : 1} stroke={cor} strokeWidth={4}
            strokeDasharray="48 18" transform={`rotate(${f * 1.4})`} />
    <circle r={30} fill={cor} opacity={cheio ? 0.75 + 0.25 * Math.sin(f / 5) : 0.5} />
    <path d="M -12 -10 L 0 0 L -12 10 M 4 12 H 16" stroke="#03161A" strokeWidth={5} fill="none" />
  </g>
);

const Conteudo: React.FC<ClaudeNaSuaMaquinaProps> = (p) => {
  const f = useCurrentFrame();
  const pisca = Math.floor(f / 8) % 2;
  const fim = interpolate(f, [p.durF - 8, p.durF], [0, 1], { ...clamp, easing: SAIDA });
  const vivo = 1 - fim;

  const note = deslize(f, { entra: -10, dur: 20, de: "esq", dist: 160 });
  const noteAc = Math.max(foco(f, p.fComputador, 36), vis(f, p.fArquivo, 12) * 0.8);
  const selo = vis(f, p.fClaude - 4, 10);
  const cabo = interpolate(f, [p.fClaude + 4, p.fVps + 6], [0, 1], { ...clamp, easing: PASSEIO });
  const serv = deslize(f, { entra: p.fClaude - 14, dur: 20, de: "dir", dist: 160 });
  const chegou = vis(f, p.fVps + 40, 10);
  const servAc = Math.max(foco(f, p.fVps, 30), foco(f, p.fVps + 40, 16), 0.5 * vis(f, p.fArquivo + 20, 14));

  const zipIn = interpolate(f - p.fZip, [0, 18], [0, 1], { ...clamp, easing: DESLIZE });
  const viaja = (t0: number) => {
    const u = interpolate(f - t0, [0, 46], [0, 1], { ...clamp, easing: PASSEIO });
    const a = noCabo(0.14);
    const sobe = Math.min(1, u / 0.3);
    const [x, y] = u < 0.3 ? [ZIP[0] + (a[0] - ZIP[0]) * sobe, ZIP[1] + (a[1] - ZIP[1]) * sobe] : noCabo(0.14 + ((u - 0.3) / 0.7) * 0.86);
    return { x, y, s: 1 - 0.5 * Math.min(1, u / 0.3), o: f < t0 || u >= 1 ? 0 : Math.min(1, u * 8) * interpolate(u, [0.9, 1], [1, 0], clamp) };
  };
  const v1 = viaja(p.fVps + 8), v2 = viaja(p.fArquivo + 14);
  const zipAc = Math.max(foco(f, p.fZip, 20), vis(f, p.fArquivo, 10) * (0.75 + 0.25 * Math.sin((f - p.fArquivo) / 6)));

  const errIn = vis(f, p.fErrado + 4, 10), risco = interpolate(f, [p.fErrado + 26, p.fErrado + 38], [0, 1], { ...clamp, easing: DESLIZE });
  const errOut = 1 - vis(f, p.fArquivo - 22, 16);

  return (
    <AbsoluteFill>
      <Fundo frame={f} />
      <AbsoluteFill style={{ transform: `translateX(${-fim * 160}px)` }}>
        <div style={{ position: "absolute", left: NX, top: NY, width: NW, height: NH, transform: note.transform }}>
          <Vidro brilho={varre(f, 0)} densidade={0.74} style={{ opacity: Number(note.opacity) * vivo, height: NH }}>
            <svg viewBox={`0 0 ${NW} ${NH}`} width={NW} height={NH} style={{ display: "block" }} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d={`M 0 66 H ${NW}`} stroke={VIDRO.apagado} strokeWidth={2.5} opacity={0.4} />
              {[0, 1, 2].map((i) => <circle key={i} cx={42 + i * 36} cy={33} r={9} fill={VIDRO.apagado} opacity={0.6} />)}
              <path d="M 40 112 l 22 17 l -22 17" stroke={VIDRO.acento} strokeWidth={6} />
              <rect x={86} y={118} height={22} rx={6} fill={VIDRO.tinta} opacity={0.85} width={interpolate(f, [p.fComputador, p.fClaude], [0, 250], clamp)} />
              <rect x={94 + interpolate(f, [p.fComputador, p.fClaude], [0, 250], clamp)} y={110} width={18} height={38} fill={VIDRO.acento} opacity={pisca} />
              {[0, 1, 2].map((i) => (
                <rect key={i} x={40} y={196 + i * 58} height={20} rx={6} fill={VIDRO.apagado} opacity={0.55 * vis(f, p.fClaude + i * 5, 8)}
                      width={120 + 150 * Math.abs(Math.sin(f / 13 + i * 1.7))} />
              ))}
            </svg>
          </Vidro>
          <Aro o={Number(note.opacity) * noteAc * vivo} />
          <svg viewBox="0 0 800 60" width={800} height={60} style={{ position: "absolute", left: -70, top: NH + 6, opacity: Number(note.opacity) * vivo }}>
            <path d="M 40 4 H 760 L 796 44 a 8 8 0 0 1 -8 12 H 12 a 8 8 0 0 1 -8 -12 Z" fill={comAlfa(VIDRO.bg2, 0.8)} stroke={VIDRO.apagado} strokeWidth={3} />
            <path d="M 330 30 H 470" stroke={VIDRO.apagado} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
          </svg>
          <div style={{ ...nome, position: "absolute", left: 0, top: NH + 84, opacity: vis(f, p.fComputador, 8) * vivo,
            textShadow: `0 0 ${30 * noteAc}px ${VIDRO.acento}` }}>seu computador</div>
        </div>

        <div style={{ position: "absolute", left: SX, top: SY, width: SW, height: SH, transform: serv.transform }}>
          <Vidro brilho={varre(f, p.fVps)} densidade={0.7} style={{ opacity: Number(serv.opacity) * vivo, height: SH }}>
            <svg viewBox={`0 0 ${SW} ${SH}`} width={SW} height={SH} style={{ display: "block" }} fill="none" strokeLinecap="round">
              {[0, 1, 2, 3].map((i) => (
                <g key={i} transform={`translate(34 ${40 + i * 140})`}>
                  <rect width={SW - 68} height={112} rx={18} fill="rgba(255,255,255,0.05)" stroke={VIDRO.apagado} strokeWidth={2.5} opacity={0.8} />
                  {[0, 1, 2].map((j) => (
                    <circle key={j} cx={40 + j * 38} cy={56} r={10} fill={j === 0 ? VIDRO.acento : VIDRO.tinta}
                            opacity={0.25 + 0.75 * Math.abs(Math.sin(f / (5 + j + i) + i * 1.9 + j))} />
                  ))}
                  <path d={`M 190 40 H ${SW - 110} M 190 72 H ${SW - 150}`} stroke={VIDRO.apagado} strokeWidth={7} opacity={0.5} />
                </g>
              ))}
            </svg>
          </Vidro>
          <Aro o={Number(serv.opacity) * servAc * vivo} />
          <div style={{ ...nome, position: "absolute", left: 0, right: 0, top: SH + 30, textAlign: "center", opacity: vis(f, p.fVps, 8) * vivo,
            textShadow: `0 0 ${30 * servAc}px ${VIDRO.acento}` }}>sua VPS</div>
        </div>

        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: vivo }} fill="none" strokeLinecap="round">
          <path d={CABO} stroke={VIDRO.acento} strokeWidth={14} opacity={0.16 * cabo} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - cabo} />
          <path d={CABO} stroke={VIDRO.acento} strokeWidth={5} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - cabo} />
          {cabo >= 1 ? [0, 1, 2].map((i) => {
            const t = (f * 0.022 + i / 3) % 1;
            const [x, y] = noCabo(t);
            return <circle key={i} cx={x} cy={y} r={11} fill={VIDRO.tinta} opacity={Math.sin(t * Math.PI)}
                           style={{ filter: `drop-shadow(0 0 12px ${VIDRO.acento})` }} />;
          }) : null}
          {cabo > 0 && cabo < 1 ? <circle cx={noCabo(cabo)[0]} cy={noCabo(cabo)[1]} r={14} fill={VIDRO.acento} /> : null}

          <Selo x={SELO[0]} y={SELO[1]} f={f} o={selo} cor={VIDRO.acento} cheio />
          <text x={SELO[0]} y={SELO[1] + 122} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={46} fill={VIDRO.acento} opacity={selo}>Claude</text>

          <Zip x={SX + SW - 92} y={SY + 96} s={0.5} o={chegou * (1 - errIn * errOut * 0.6)} brilho={foco(f, p.fVps + 40, 14)} />

          <g opacity={errIn * errOut} transform={`translate(${ERR[0]} ${ERR[1]}) scale(${0.85 + 0.15 * errIn}) translate(${-ERR[0]} ${-ERR[1]})`}>
            <circle cx={ERR[0]} cy={ERR[1]} r={150} fill="rgba(5,8,12,0.82)" />
            <Selo x={ERR[0]} y={ERR[1] - 24} f={-f} o={1 - 0.45 * risco} cor={VIDRO.apagado} />
            <text x={ERR[0]} y={ERR[1] + 96} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={44} fill={VIDRO.apagado} opacity={1 - 0.45 * risco}>Claude</text>
            {[[-1, 1], [1, 1]].map(([sx], i) => {
              const d = interpolate(risco, i ? [0.4, 1] : [0, 0.6], [0, 1], clamp);
              return <path key={i} d={`M ${ERR[0] - sx * 118} ${ERR[1] - 118} L ${ERR[0] + sx * 118} ${ERR[1] + 118}`} stroke={VIDRO.perigo} strokeWidth={8}
                           pathLength={1} strokeDasharray="1" strokeDashoffset={1 - d} opacity={d > 0 ? 1 : 0} />;
            })}
          </g>

          <Zip x={ZIP[0] + (1 - zipIn) * 0} y={ZIP[1] + (1 - zipIn) * 90} o={Math.min(1, zipIn * 3) * (0.6 + 0.4 * Math.max(zipAc, 1 - vis(f, p.fVps + 8, 10)))} brilho={zipAc} />
          <text x={ZIP[0] + 96} y={ZIP[1] + 18} fontFamily={SANS} fontWeight={800} fontSize={50} fill={VIDRO.tinta} opacity={vis(f, p.fZip + 6, 8)}
                style={{ filter: `drop-shadow(0 0 ${24 * zipAc}px ${VIDRO.acento})` }}>kit .zip</text>
          {[v1, v2].map((v, i) => <Zip key={i} x={v.x} y={v.y} s={v.s} o={v.o} brilho={1} />)}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const MotionClaudeNaSuaMaquina: React.FC<ClaudeNaSuaMaquinaProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, Fundo, Rotulo, SANS, VIDRO, Vidro } from "./vidro";

export const terrenoEMaoDeObraSchema = z.object({
  durF: z.number().int().default(404),

  beats: z.array(z.number().int()).default([12, 44, 70, 130, 196, 227, 238, 260, 273, 320, 338, 390]),
  labels: z.array(z.string()).default(["terreno", "mão de obra", "24 horas"]),
});
export type TerrenoEMaoDeObraProps = z.infer<typeof terrenoEMaoDeObraSchema>;
export const terrenoEMaoDeObraDefaults: TerrenoEMaoDeObraProps = {
  durF: 404,
  beats: [12, 44, 70, 130, 196, 227, 238, 260, 273, 320, 338, 390],
  labels: ["terreno", "mão de obra", "24 horas"],
};

const LOTE = { x: 210, y: 410, w: 1500, h: 520 };
const AG = [540, 820, 1100, 1380];
const AW = 190, AH = 170, AY = 650;
const MAN = 618;
const CW = 250, CH = 150, CY = 436;
const PRATO = 600, CASA = 1320;
const REL = { x: 760, y: 214, r: 96, orb: 150 };
const LINHA = "rgba(243,247,249,0.5)";
const tom = (p: number) => interpolateColors(p, [0, 1], [VIDRO.tinta, VIDRO.acento]);

const Conteudo: React.FC<TerrenoEMaoDeObraProps> = ({ beats, labels }) => {
  const frame = useCurrentFrame();
  const [bPronto, bTerreno, bMao, bComida, bTrab, bOperando, b24, bComida2, bCama, bRecurso, bIA, bOperar] = beats;
  const [lTerreno, lMao, l24] = labels;

  const ent = (f: number, d = 16) => interpolate(frame, [f, f + d], [0, 1], { ...clamp, easing: DESLIZE });
  const lin = (f: number, d = 10) => interpolate(frame, [f, f + d], [0, 1], clamp);

  const prot = (f: number, segura = 50) => ent(f, 10) * (1 - lin(f + segura, 16));
  const sweep = (f: number) => interpolate(frame - f, [0, 28], [0, 1], { ...clamp, easing: DESLIZE });

  const terr = ent(bTerreno, 12);
  const pTerr = prot(bTerreno, bMao - bTerreno + 6);
  const varre = lin(bPronto, bTerreno - bPronto + 14);
  const perim = 2 * (LOTE.w + 28) + 2 * (LOTE.h + 28);

  const ang = frame < b24 ? 0 : (frame - b24) * 0.06;
  const sol = { x: REL.x + Math.sin(ang) * REL.orb, y: REL.y - Math.cos(ang) * REL.orb };
  const lua = { x: REL.x - Math.sin(ang) * REL.orb, y: REL.y + Math.cos(ang) * REL.orb };
  const relOn = ent(b24, 14);

  const comidaOn = ent(bComida);
  const pComida = Math.max(prot(bComida, 56), prot(bComida2, 12));
  const camaOn = ent(bCama);
  const pCama = prot(bCama, 40);
  const recurso = ent(bRecurso, 12);
  const fluxo = -frame * (1.4 + 1.4 * recurso);
  const trabalho = frame >= bOperando ? 1 : frame >= bTrab ? 0.5 + 0.5 * lin(bOperando - 8, 8) : 0.2 + 0.3 * lin(bTrab, 10);
  const boostIA = interpolate(frame - bIA, [0, 10, 44], [0, 1, 0.5], clamp);
  const fimOn = ent(bOperar, 10);

  return (
    <AbsoluteFill>
      <Fundo frame={frame} />

      <div style={{ position: "absolute", left: LOTE.x, top: LOTE.y, transform: `translateY(${(1 - ent(-12, 18)) * 30}px)` }}>
        <Vidro raio={34} brilho={sweep(bTerreno)} style={{ width: LOTE.w, height: LOTE.h, opacity: 0.62 + 0.38 * terr }} />
      </div>

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x={LOTE.x - 14} y={LOTE.y - 14} width={LOTE.w + 28} height={LOTE.h + 28} rx={46}
            stroke={VIDRO.apagado} strokeWidth={2.5} strokeDasharray="12 12" opacity={0.5} />
          <rect x={LOTE.x - 14} y={LOTE.y - 14} width={LOTE.w + 28} height={LOTE.h + 28} rx={46}
            stroke={tom(pTerr + (frame < bTerreno ? 1 : 0))} strokeWidth={3} opacity={frame < bMao + 20 ? 1 : 1 - 0.45 * lin(bMao + 20, 16)}
            strokeDasharray={`${perim}`} strokeDashoffset={perim * (1 - varre)}
            style={{ filter: `drop-shadow(0 0 ${12 * pTerr}px ${VIDRO.acento})` }} />
          {[[LOTE.x - 14, LOTE.y + LOTE.h + 6], [LOTE.x + LOTE.w + 14, LOTE.y + LOTE.h + 6],
            [LOTE.x + LOTE.w + 14, LOTE.y + 30], [LOTE.x - 14, LOTE.y + 30]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`} stroke={tom(pTerr)} strokeWidth={3}
              opacity={0.55 + 0.45 * Math.max(pTerr, frame < bTerreno ? 0 : 0.3)}>
              <path d="M 0 6 V -66" />
              <path d={`M 0 -66 L ${(i === 1 || i === 2 ? -1 : 1) * (30 + 4 * Math.sin(frame * 0.12 + i))} -54 L 0 -42`} />
            </g>
          ))}

          <circle cx={REL.x} cy={REL.y} r={REL.orb} stroke={VIDRO.apagado} strokeWidth={2.5} strokeDasharray="4 12" opacity={0.5 * relOn} />
          <g transform={`translate(${sol.x} ${sol.y})`} stroke={VIDRO.tinta} strokeWidth={3}>
            <circle r={22} />
            <g transform={`rotate(${frame * 0.7})`}>
              {Array.from({ length: 8 }, (_, i) => (
                <path key={i} d="M 0 -33 V -44" transform={`rotate(${i * 45})`} />
              ))}
            </g>
          </g>
          <g transform={`translate(${lua.x} ${lua.y})`} opacity={relOn} stroke={VIDRO.apagado} strokeWidth={3}>
            <path d="M 9 -23 A 24 24 0 1 0 20 14 A 19 19 0 1 1 9 -23 Z" />
          </g>

          <g opacity={comidaOn}>
            <path d={`M ${PRATO} ${CY + CH} V ${MAN} M ${AG[0]} ${MAN} H ${AG[3]}`} stroke={LINHA} strokeWidth={2.5} />
            {AG.map((x) => <path key={x} d={`M ${x} ${MAN} V ${AY}`} stroke={LINHA} strokeWidth={2.5} />)}
            <g stroke={VIDRO.acento} strokeWidth={3 + recurso} strokeDasharray="12 16"
              style={{ filter: `drop-shadow(0 0 ${4 + 10 * recurso}px ${VIDRO.acento})` }}>
              <path d={`M ${PRATO} ${CY + CH} V ${MAN}`} strokeDashoffset={fluxo} />
              <path d={`M ${AG[0]} ${MAN} H ${AG[3]}`} strokeDashoffset={fluxo} />
              {AG.map((x, i) => <path key={x} d={`M ${x} ${MAN} V ${AY}`} strokeDashoffset={fluxo + i * 6} />)}
            </g>
          </g>
          <path d={`M ${CASA} ${CY + CH} V ${MAN}`} stroke={VIDRO.acento} strokeWidth={3} strokeDasharray="12 16"
            strokeDashoffset={fluxo} opacity={camaOn} />
        </g>
      </svg>

      <div style={{ position: "absolute", left: REL.x - REL.r, top: REL.y - REL.r, transform: `scale(${0.9 + 0.1 * relOn})` }}>
        <Vidro raio={REL.r} brilho={sweep(b24)} style={{ width: REL.r * 2, height: REL.r * 2, opacity: Math.min(1, relOn / 0.35) }}>
          <svg width={REL.r * 2} height={REL.r * 2} viewBox={`${-REL.r} ${-REL.r} ${REL.r * 2} ${REL.r * 2}`} style={{ display: "block" }}>
            <g fill="none" strokeLinecap="round">
              {Array.from({ length: 12 }, (_, i) => {
                const a = (Math.PI / 6) * i;
                return <path key={i} stroke={VIDRO.apagado} strokeWidth={i % 3 ? 2.5 : 3.5}
                  d={`M ${Math.sin(a) * (REL.r - 22)} ${-Math.cos(a) * (REL.r - 22)} L ${Math.sin(a) * (REL.r - 12)} ${-Math.cos(a) * (REL.r - 12)}`} />;
              })}
              <path d={`M 0 0 L ${Math.sin(ang * 12) * 62} ${-Math.cos(ang * 12) * 62}`} stroke={VIDRO.tinta} strokeWidth={3} />
              <path d={`M 0 0 L ${Math.sin(ang) * 46} ${-Math.cos(ang) * 46}`} stroke={VIDRO.acento} strokeWidth={5} />
              <circle r={6} fill={VIDRO.acento} />
            </g>
          </svg>
        </Vidro>
      </div>
      <div style={{ position: "absolute", left: 990, top: REL.y - 76, fontFamily: SANS, fontWeight: 800, fontSize: 128,
        lineHeight: 1.1, letterSpacing: -3, color: VIDRO.acento, fontVariantNumeric: "tabular-nums",
        opacity: Math.min(1, relOn / 0.35), transform: `translateX(${(1 - relOn) * 120}px)`,
        textShadow: `0 0 ${50 * relOn}px ${VIDRO.acento}77` }}>
        {l24}
      </div>

      <div style={{ position: "absolute", left: PRATO - CW / 2, top: CY, transform: `translateY(${(1 - comidaOn) * -50}px)` }}>
        <Vidro raio={26} brilho={sweep(frame >= bComida2 ? bComida2 : bComida)}
          style={{ width: CW, height: CH, opacity: Math.min(1, comidaOn / 0.35) }}>
          <svg width={CW} height={CH} viewBox={`${-CW / 2} -98 ${CW} ${CH}`} style={{ display: "block",
            filter: `drop-shadow(0 0 ${14 * pComida}px ${VIDRO.acento})` }}>
            <g fill="none" stroke={tom(pComida)} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M -66 -8 H 66 Q 58 28 22 28 H -22 Q -58 28 -66 -8 Z" />
              <path d="M -40 -8 Q -34 -32 0 -32 Q 34 -32 40 -8" />
              {[-22, 0, 22].map((dx, k) => (
                <path key={k} strokeWidth={3} d={`M ${dx} -44 q 8 -10 0 -20 q -8 -10 0 -20`}
                  opacity={0.3 + 0.6 * Math.max(0, Math.sin(frame * 0.12 - k * 1.1))} />
              ))}
            </g>
          </svg>
        </Vidro>
      </div>

      {frame >= bCama ? (
        <div style={{ position: "absolute", left: CASA - CW / 2, top: CY, transform: `translateY(${(1 - camaOn) * -50}px)` }}>
          <Vidro raio={26} brilho={sweep(bCama)} style={{ width: CW, height: CH, opacity: Math.min(1, camaOn / 0.35) }}>
            <svg width={CW} height={CH} viewBox={`${-CW / 2} -106 ${CW} ${CH}`} style={{ display: "block",
              filter: `drop-shadow(0 0 ${14 * pCama}px ${VIDRO.acento})` }}>
              <g fill="none" stroke={tom(pCama)} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
                <path d="M -70 10 V -62 M -70 -18 H 70 V 10 M 70 -18 V -40 Q 70 -50 58 -50 H -22 V -18" />
                <rect x={-62} y={-46} width={32} height={20} rx={7} />
              </g>
            </svg>
          </Vidro>
        </div>
      ) : null}

      {AG.map((x, i) => {
        const at = bMao + i * 4;
        if (frame < at) return null;
        const p = ent(at, 18);
        const vivo = 0.5 + 0.5 * Math.sin(frame * 0.14 + i * 1.4);
        const bar = fimOn > 0 ? Math.max(fimOn, ((frame * (0.5 + trabalho) + i * 13) % 40) / 40)
          : ((frame * (0.5 + trabalho) + i * 13) % 40) / 40;
        const giro = frame * (0.6 + 1.8 * trabalho) * (i % 2 ? -1 : 1);
        return (
          <div key={i} style={{ position: "absolute", left: x - AW / 2, top: AY, transform: `translateY(${(1 - p) * -120}px)` }}>
            <Vidro raio={24} brilho={sweep(frame >= bIA ? bIA + i * 3 : at)}
              style={{ width: AW, height: AH, opacity: Math.min(1, p / 0.35) }}>
              <svg width={AW} height={AH} viewBox={`${-AW / 2} -70 ${AW} ${AH}`} style={{ display: "block" }}>
                <circle r={40} fill="none" stroke={VIDRO.acento} strokeWidth={2.5} strokeDasharray="16 12"
                  opacity={0.25 + 0.6 * trabalho} transform={`rotate(${giro})`} />
                <circle r={13 + 3 * vivo + 6 * boostIA} fill={VIDRO.acento} opacity={0.6 + 0.4 * vivo}
                  style={{ filter: `drop-shadow(0 0 ${8 + 16 * boostIA}px ${VIDRO.acento})` }} />
                <rect x={-62} y={66} width={124} height={10} rx={5} fill={VIDRO.apagado} opacity={0.25} />
                <rect x={-62} y={66} width={124 * bar} height={10} rx={5} fill={VIDRO.acento} opacity={0.3 + 0.7 * trabalho} />
              </svg>
            </Vidro>
          </div>
        );
      })}

      <div style={{ position: "absolute", left: 0, width: 1920, top: 962, display: "flex", justifyContent: "center",
        opacity: Math.min(1, terr / 0.35), transform: `translateY(${(1 - terr) * 26}px)` }}>
        <Rotulo corpo={36}>{lTerreno}</Rotulo>
      </div>
      <div style={{ position: "absolute", left: 0, width: 1920, top: 852, display: "flex", justifyContent: "center",
        opacity: Math.min(1, ent(bMao + 8) / 0.35), transform: `translateY(${(1 - ent(bMao + 8)) * 26}px)` }}>
        <Rotulo corpo={34}>{lMao}</Rotulo>
      </div>
    </AbsoluteFill>
  );
};

export const MotionTerrenoEMaoDeObra: React.FC<TerrenoEMaoDeObraProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

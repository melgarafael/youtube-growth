import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { clamp } from "./fx";
import { Borrao, DESLIZE, deslize, Fundo, PASSEIO, Pilula, SAIDA, SANS, VIDRO, Vidro, comAlfa } from "./vidro";

const BEATS = [40, 72, 101, 122, 167, 183, 211, 225, 259, 305, 410, 431, 503, 554, 592, 605, 664, 689, 706, 758, 775];
const LABELS = ["Paperclip", "OpenBot", "MIT", "mais caro", "fins comerciais", "assinatura", "líder", "sub-líderes"];
export const tresFerramentasUmaLicencaSchema = z.object({
  durF: z.number().int().default(866),

  beats: z.array(z.number().int()).default(BEATS),
  labels: z.array(z.string()).default(LABELS),
});
export type TresFerramentasUmaLicencaProps = z.infer<typeof tresFerramentasUmaLicencaSchema>;
export const tresFerramentasUmaLicencaDefaults: TresFerramentasUmaLicencaProps = {
  durF: 866,
  beats: BEATS,
  labels: LABELS,
};

const XO = 420, XP = 960, XC = 1500;
const DT = 270, DH = 520, DW = 340, DB = DT + DH;
const SUBS = [520, 960, 1400];
const TY = 835, SY = 590, LY = 345;
const PAINEL = { l: 90, t: 215, w: 1740, h: 725 };

type Estado = "off" | "neutro" | "on" | "ruim";
const COR: Record<Estado, string> = { off: VIDRO.apagado, neutro: VIDRO.tinta, on: VIDRO.acento, ruim: VIDRO.perigo };
const borda = (cor: string, forte: boolean) =>
  `0 30px 80px rgba(0,0,0,0.46), inset 0 1.5px 0 rgba(255,255,255,0.42), inset 0 0 0 ${forte ? 2.5 : 1.5}px ${cor}${forte ? "AA" : "33"}`;

const Porta: React.FC<{
  x: number; estado: Estado; op: number; brilho?: number; abre?: number; dx?: number; dy?: number; children?: React.ReactNode;
}> = ({ x, estado, op, brilho, abre = 0, dx = 0, dy = 0, children }) => {
  const cor = COR[estado];
  const w = (DW - 44) * (1 - 0.82 * abre);
  return (
    <div style={{ position: "absolute", left: x - DW / 2, top: DT, transform: `translate(${dx}px, ${dy}px)` }}>
      <Vidro raio={28} brilho={brilho} style={{ width: DW, height: DH, opacity: op, boxShadow: borda(cor, estado === "on" || estado === "ruim") }}>
        <svg width={DW} height={DH} viewBox={`0 0 ${DW} ${DH}`} style={{ display: "block" }}>
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <rect x={22} y={22} width={DW - 44} height={DH - 44} rx={14} fill={VIDRO.acento} opacity={abre * 0.34} />
            <rect x={22} y={22} width={w} height={DH - 44} rx={14} stroke={cor} strokeWidth={2.5}
              fill={comAlfa(VIDRO.bg2, 0.55)} opacity={estado === "off" ? 0.6 : 1} />
            <circle cx={22 + w - 26} cy={DH * 0.56} r={8} stroke={cor} strokeWidth={2.5} />
          </g>
          {children}
        </svg>
      </Vidro>
    </div>
  );
};

const Moeda: React.FC<{ x: number; y: number; cor: string; r?: number }> = ({ x, y, cor, r = 24 }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={comAlfa(VIDRO.bg2, 0.9)} stroke={cor} strokeWidth={3} />
    <text x={x} y={y + 1} textAnchor="middle" dominantBaseline="central" fontFamily={SANS} fontWeight={700} fontSize={r * 1.2} fill={cor}>$</text>
  </g>
);

const Licenca: React.FC<{ x: number; y: number; cor: string; p: number }> = ({ x, y, cor, p }) => (
  <g transform={`translate(${x} ${y - (1 - p) * 30}) rotate(8)`} opacity={Math.min(1, p / 0.35)} fill="none" stroke={cor} strokeWidth={3}
    strokeLinejoin="round" strokeLinecap="round">
    <path d="M -30 -40 H 14 L 30 -24 V 40 H -30 Z" fill={comAlfa(VIDRO.bg2, 0.9)} />
    <path d="M -16 -12 H 16 M -16 4 H 16 M -16 20 H 4" />
  </g>
);

const No: React.FC<{ x: number; y: number; w: number; h: number; on: number; p: number; frame: number; fase: number }> = ({
  x, y, w, h, on, p, frame, fase,
}) => {
  const cor = on > 0.5 ? VIDRO.acento : VIDRO.apagado;
  const r = Math.min(w, h) * 0.16;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, transform: `translateY(${(1 - p) * 34}px)` }}>
      <Vidro raio={h * 0.26} style={{ width: w, height: h, opacity: Math.min(1, p / 0.35),
        boxShadow: `0 12px 30px rgba(0,0,0,0.4), inset 0 1.5px 0 rgba(255,255,255,0.42), inset 0 0 0 1.5px ${cor}${on > 0.5 ? "99" : "33"}` }}>
        <div style={{ position: "absolute", left: w / 2 - r, top: h / 2 - r, width: r * 2, height: r * 2, borderRadius: "50%",
          background: cor, opacity: on > 0.5 ? 0.75 + 0.25 * Math.sin(frame * 0.14 + fase) : 0.5,
          boxShadow: on > 0 ? `0 0 ${26 * on}px ${VIDRO.acento}` : undefined }} />
      </Vidro>
    </div>
  );
};

const Conteudo: React.FC<TresFerramentasUmaLicencaProps> = ({ beats, labels }) => {
  const frame = useCurrentFrame();
  const [bUso, bClip, bOpen, bTerc, bCaro, bOpen2, bLic, bCad, bFins, bMoedas, bPagar, bAssin, bProb, bClip2, bLic2, bMit, bAbre, bEstr, bHier, bLider] = beats;
  const bSubs = beats[20] ?? bLider + 17;
  const [lClip, lOpen, lMit, lCaro, lFins, lAssin, lLider, lSubs] = labels;

  const ent = (f: number, d = 16) => interpolate(frame, [f, f + d], [0, 1], { ...clamp, easing: DESLIZE });
  const lin = (f: number, d = 10) => interpolate(frame, [f, f + d], [0, 1], clamp);
  const pas = (f: number, d = 18) => interpolate(frame, [f, f + d], [0, 1], { ...clamp, easing: PASSEIO });
  const sweep = (f: number) => interpolate(frame - f, [0, 28], [0, 1], { ...clamp, easing: DESLIZE });
  const txt = (p: number, dist = 26): React.CSSProperties => ({ opacity: Math.min(1, p / 0.35), transform: `translateY(${(1 - p) * dist}px)` });

  const org = pas(bEstr, 20);
  const saem = interpolate(frame, [bEstr - 6, bEstr + 6], [0, 1], { ...clamp, easing: SAIDA });

  const estClip: Estado = frame >= bClip ? "on" : "off";
  const estOpen: Estado = frame >= bCad ? "ruim" : frame >= bOpen ? "neutro" : "off";
  const estCara: Estado = frame >= bCaro ? "ruim" : frame >= bTerc ? "neutro" : "off";

  const pauta = frame < bTerc ? 0 : frame < bOpen2 ? 3 : frame < bClip2 - 10 ? 1 : 2;
  const foco = (k: number) => (pauta === 0 || pauta === k ? 1 : 0.55);

  const selOp = lin(bUso, 8) * (1 - lin(bOpen - 6, 10)) + (frame >= bClip2 - 12 ? lin(bClip2 - 12, 8) * (1 - lin(bAbre, 12)) : 0);
  const selAbre = 10 * (1 - ent(frame >= bClip2 - 12 ? bClip2 - 12 : bUso, 18)) + 3 * Math.sin(frame * 0.1);

  const fecha = pas(bCad - 8, 10);
  const cadOn = ent(bLic + 6);
  const perigoCad = ent(bCad, 10);
  const prob = interpolate(frame - bProb, [0, 10, 36], [0, 1, 0], clamp);
  const corCad = frame >= bCad ? VIDRO.perigo : VIDRO.tinta;

  const nBate = Math.max(1, Math.floor((bPagar - bMoedas) / 24));
  const batidas = Array.from({ length: nBate }, (_, k) => bMoedas + k * 24);

  const catOn = ent(bPagar);
  const passo = Math.max(0, Math.floor((frame - bAssin) / 26));
  const girando = interpolate((frame - bAssin) % 26, [0, 14], [0, 1], { ...clamp, easing: PASSEIO });
  const catAng = frame < bAssin ? 0 : (passo + girando) * 120;

  const pilhas = [7, 11, 9];
  const abre = pas(bAbre, 20);
  const mit = ent(bMit - 7, 18);
  const mitGlow = ent(bMit, 10);

  const sinal = (f0: number, per: number, fase: number) => (((frame - f0) / per + fase) % 1 + 1) % 1;
  const liderOn = ent(bLider, 10);
  const subsOn = ent(bSubs, 10);

  return (
    <AbsoluteFill>
      <Fundo frame={frame} />

      {saem < 1 ? (
        <Porta x={XO} estado={estOpen} op={foco(1) * (1 - saem)} brilho={sweep(frame >= bProb ? bProb : frame >= bCad ? bCad : bOpen)}
          dx={-saem * 220} dy={(1 - ent(-12, 18)) * 30}>
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {frame >= bLic ? <Licenca x={DW / 2 + 108} y={76} cor={COR[estOpen]} p={ent(bLic)} /> : null}
            <g transform={`translate(${DW / 2} ${215 + (1 - cadOn) * 26})`} opacity={Math.min(1, cadOn / 0.35)} stroke={corCad} strokeWidth={3.5}
              style={{ filter: `drop-shadow(0 0 ${18 * perigoCad + 16 * prob}px ${VIDRO.perigo})` }}>
              <path d="M -34 0 V -34 A 34 34 0 0 1 34 -34 V 0"
                transform={`translate(0 ${-26 * (1 - fecha)}) rotate(${-28 * (1 - fecha)} 34 -34)`} />
              <rect x={-58} y={0} width={116} height={92} rx={14} fill={comAlfa(VIDRO.bg2, 0.9)} />
              <circle cx={0} cy={38} r={9} fill={corCad} stroke="none" />
              <path d="M 0 46 V 64" />
            </g>
            {frame >= bPagar ? (
              <g transform={`translate(${DW / 2} ${DH - 110 + (1 - catOn) * 30})`} opacity={Math.min(1, catOn / 0.35)} stroke={VIDRO.tinta} strokeWidth={3.5}>
                <rect x={-30} y={-8} width={60} height={96} rx={12} fill={comAlfa(VIDRO.bg2, 0.9)} />
                <g transform={`rotate(${catAng})`}>
                  {[0, 120, 240].map((a) => <path key={a} d="M 0 0 H 92" transform={`rotate(${a})`} />)}
                </g>
                <circle r={11} fill={VIDRO.tinta} stroke="none" />
              </g>
            ) : null}
          </g>
        </Porta>
      ) : null}

      {saem < 1 ? (
        <Porta x={XC} estado={estCara} op={foco(3) * (1 - saem)} brilho={sweep(frame >= bCaro ? bCaro : bTerc)}
          dx={saem * 220} dy={(1 - ent(-4, 18)) * 30}>
          <g fill="none" strokeLinecap="round">
            {pilhas.map((n, c) =>
              Array.from({ length: n }, (_, k) => {
                const at = bCaro - 12 + (k * 3 + c * 2);
                if (frame < at) return null;
                const p = ent(at, 14);
                return (
                  <ellipse key={`${c}-${k}`} cx={DW / 2 - 96 + c * 96} cy={DH - 44 - k * 22 - (1 - p) * 60} rx={40} ry={12}
                    fill={comAlfa(VIDRO.bg2, 0.92)} stroke={VIDRO.perigo} strokeWidth={2.5} opacity={Math.min(1, p / 0.35) * 0.9} />
                );
              }),
            )}
            {frame >= bCaro ? (
              <g transform={`translate(0 ${-5 * Math.sin(frame * 0.08) + (1 - ent(bCaro)) * 30})`} opacity={Math.min(1, ent(bCaro) / 0.35)}
                style={{ filter: `drop-shadow(0 0 ${18 * ent(bCaro, 10)}px ${VIDRO.perigo})` }}>
                <Moeda x={DW / 2} y={130} cor={VIDRO.perigo} r={50} />
              </g>
            ) : null}
          </g>
        </Porta>
      ) : null}

      {frame < bEstr ? (
        <Porta x={XP} estado={estClip} op={foco(2)} abre={abre} dy={(1 - ent(-8, 18)) * 30}
          brilho={sweep(frame >= bMit ? bMit : frame >= bClip2 ? bClip2 : bClip)}>
          {frame >= bLic2 && frame < bAbre + 6 ? <Licenca x={DW / 2 + 108} y={76} cor={VIDRO.acento} p={ent(bLic2)} /> : null}
        </Porta>
      ) : (
        <div style={{ position: "absolute", left: XP - DW / 2 + (PAINEL.l - (XP - DW / 2)) * org, top: DT + (PAINEL.t - DT) * org }}>
          <Vidro raio={28 + 8 * org} brilho={sweep(bEstr + 4)}
            style={{ width: DW + (PAINEL.w - DW) * org, height: DH + (PAINEL.h - DH) * org, boxShadow: borda(VIDRO.acento, false) }} />
        </div>
      )}

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <g stroke={VIDRO.acento} strokeWidth={3} opacity={selOp} style={{ filter: `drop-shadow(0 0 8px ${VIDRO.acento})` }}>
            {[-1, 1].map((sx) => [-1, 1].map((sy) => {
              const cx = XP + sx * (DW / 2 + 26 + selAbre), cy = DT + DH / 2 + sy * (DH / 2 + 26 + selAbre);
              return <path key={`${sx}${sy}`} d={`M ${cx} ${cy - sy * 46} V ${cy} H ${cx - sx * 46}`} />;
            }))}
          </g>
          <rect x={XC - 120 + saem * 220} y={DT - 92} width={240} height={56} rx={14} stroke={COR[estCara]} strokeWidth={2.5}
            strokeDasharray="10 9" opacity={ent(bTerc, 12) * 0.7 * foco(3) * (1 - saem)} />
          {batidas.map((t, k) => {
            const f = frame - t;
            if (f < 0 || f > 30 || frame >= bPagar) return null;
            const ida = interpolate(f, [0, 12], [0, 1], { ...clamp, easing: DESLIZE });
            const volta = interpolate(f, [16, 30], [0, 1], { ...clamp, easing: SAIDA });
            const x = 60 + (XO - DW / 2 - 34 - 60) * (ida - volta);
            return (
              <g key={k} opacity={Math.min(1, ida / 0.35) * (1 - volta)}>
                <Moeda x={x} y={DT + 260} cor={f >= 12 ? VIDRO.perigo : VIDRO.tinta} />
              </g>
            );
          })}
          {frame >= bAssin && saem < 1 ? (() => {
            const f = (frame - bAssin) % 26;
            const p = interpolate(f, [0, 14], [0, 1], { ...clamp, easing: PASSEIO });
            return (
              <g opacity={Math.min(1, f / 3) * (1 - interpolate(f, [10, 15], [0, 1], clamp)) * (1 - saem) * foco(1)}>
                <Moeda x={60 + (XO - DW / 2 + 10 - 60) * p} y={DB - 110} cor={VIDRO.tinta} />
              </g>
            );
          })() : null}

          {frame >= bEstr ? (
            <>
              {SUBS.map((x, i) => {
                const d = pas(bEstr + 10 + i * 3, 16);
                const y0 = LY + 58, y1 = SY - 52;
                const s = sinal(bLider, 34, i * 0.33);
                return (
                  <g key={i}>
                    <path d={`M ${XP} ${y0} L ${XP + (x - XP) * d} ${y0 + (y1 - y0) * d}`} stroke={VIDRO.tinta} strokeWidth={2.5} opacity={0.45} />
                    {frame >= bLider ? (
                      <circle cx={XP + (x - XP) * s} cy={y0 + (y1 - y0) * s} r={7} fill={VIDRO.acento} stroke="none"
                        opacity={liderOn * Math.sin(s * Math.PI)} style={{ filter: `drop-shadow(0 0 8px ${VIDRO.acento})` }} />
                    ) : null}
                  </g>
                );
              })}
              {SUBS.map((x, i) => [-130, 0, 130].map((dx, j) => {
                const at = bHier + 10 + i * 3 + j * 2;
                if (frame < at) return null;
                const d = pas(at, 14);
                const y0 = SY + 52, y1 = TY - 40;
                const s = sinal(bSubs, 30, (i + j) * 0.21);
                return (
                  <g key={`${i}-${j}`}>
                    <path d={`M ${x} ${y0} L ${x + dx * d} ${y0 + (y1 - y0) * d}`} stroke={VIDRO.tinta} strokeWidth={2.5} opacity={0.4} />
                    {frame >= bSubs ? (
                      <circle cx={x + dx * s} cy={y0 + (y1 - y0) * s} r={6} fill={VIDRO.acento} stroke="none"
                        opacity={subsOn * Math.sin(s * Math.PI)} style={{ filter: `drop-shadow(0 0 8px ${VIDRO.acento})` }} />
                    ) : null}
                  </g>
                );
              }))}
            </>
          ) : null}
        </g>
      </svg>

      {frame >= bEstr ? (
        <>
          <No x={XP} y={LY} w={190} h={116} on={liderOn} p={ent(bEstr + 4, 18)} frame={frame} fase={0} />
          {SUBS.map((x, i) => frame >= bHier + i * 3 ? (
            <No key={i} x={x} y={SY} w={160} h={104} on={subsOn} p={ent(bHier + i * 3, 18)} frame={frame} fase={i + 1} />
          ) : null)}
          {SUBS.map((x, i) => [-130, 0, 130].map((dx, j) => {
            const at = bHier + 16 + i * 3 + j * 2;
            return frame >= at ? (
              <No key={`${i}-${j}`} x={x + dx} y={TY} w={100} h={80} on={ent(bSubs + 16 + i * 6 + j * 4, 10)} p={ent(at, 16)}
                frame={frame} fase={i * 3 + j} />
            ) : null;
          }))}
        </>
      ) : null}

      <div style={{ position: "absolute", left: XO - 300, width: 600, top: DT - 104, textAlign: "center", fontFamily: SANS,
        fontWeight: 800, fontSize: 62, letterSpacing: -1.5, color: COR[estOpen === "off" ? "neutro" : estOpen],
        ...txt(ent(bOpen)), opacity: Math.min(1, ent(bOpen) / 0.35) * foco(1) * (1 - saem) }}>
        {lOpen}
      </div>
      <div style={{ position: "absolute", left: XO - 300, width: 600, top: DB + 44, textAlign: "center", fontFamily: SANS,
        fontWeight: 800, fontSize: 52, letterSpacing: -1, color: VIDRO.perigo, ...txt(ent(bFins)),
        opacity: Math.min(1, ent(bFins) / 0.35) * (1 - lin(bAssin - 6, 6)) }}>
        {lFins}
        <div style={{ position: "absolute", left: 100, top: 34, height: 5, borderRadius: 3, background: VIDRO.perigo,
          width: 400 * ent(bFins + 8, 12) }} />
      </div>
      <div style={{ position: "absolute", left: XO - 300, width: 600, top: DB + 42, textAlign: "center", fontFamily: SANS,
        fontWeight: 800, fontSize: 56, letterSpacing: -1, color: VIDRO.tinta, ...txt(ent(bAssin)),
        opacity: Math.min(1, ent(bAssin) / 0.35) * foco(1) * (1 - saem) }}>
        {lAssin}
      </div>
      <div style={{ position: "absolute", left: XC - 300, width: 600, top: DB + 42, textAlign: "center", fontFamily: SANS,
        fontWeight: 800, fontSize: 56, letterSpacing: -1, color: VIDRO.perigo, ...txt(ent(bCaro)),
        opacity: Math.min(1, ent(bCaro) / 0.35) * foco(3) * (1 - saem),
        textShadow: `0 0 ${30 * ent(bCaro, 10) * (pauta === 3 ? 1 : 0)}px ${VIDRO.perigo}88` }}>
        {lCaro}
      </div>
      <div style={{ position: "absolute", left: XP - 300 - 110 * org, width: 600, top: DT - 108 + (96 - (DT - 108)) * org, textAlign: "center",
        fontFamily: SANS, fontWeight: 800, fontSize: 68, letterSpacing: -1.5, color: VIDRO.acento, ...txt(ent(bClip)),
        opacity: Math.min(1, ent(bClip) / 0.35) * (pauta === 0 || pauta === 2 ? 1 : 0.6),
        textShadow: `0 0 ${36 * Math.max(ent(bClip, 10) * (1 - lin(bOpen, 20)), ent(bClip2, 10))}px ${VIDRO.acento}77` }}>
        {lClip}
      </div>
      {frame >= bMit - 7 ? (
        <div style={{ position: "absolute", left: XP - 110 + (1130 - (XP - 110)) * org, top: DT + 200 + (92 - (DT + 200)) * org, width: 220,
          textAlign: "center", ...deslize(frame, { entra: bMit - 7, de: "cima", dist: 70 }) }}>
          <Pilula corpo={72 - 22 * org} style={{ boxShadow: `0 10px ${34 + 40 * mitGlow}px ${VIDRO.acento}${mit > 0.5 ? "88" : "55"}, inset 0 1px 0 #FFFFFF99` }}>
            {lMit}
          </Pilula>
        </div>
      ) : null}
      <div style={{ position: "absolute", left: XP + 124, top: LY - 44, fontFamily: SANS, fontWeight: 800, fontSize: 64, letterSpacing: -1.5,
        color: VIDRO.acento, opacity: Math.min(1, liderOn / 0.35) * (frame >= bSubs ? 1 - 0.4 * lin(bSubs, 12) : 1),
        transform: `translateX(${(1 - liderOn) * 50}px)`, textShadow: `0 0 ${34 * liderOn * (1 - lin(bSubs, 12))}px ${VIDRO.acento}77` }}>
        {lLider}
      </div>
      <div style={{ position: "absolute", left: 130, top: SY - 132, fontFamily: SANS, fontWeight: 800, fontSize: 56, letterSpacing: -1,
        color: VIDRO.acento, opacity: Math.min(1, subsOn / 0.35), transform: `translateX(${(1 - subsOn) * -50}px)`,
        textShadow: `0 0 ${34 * subsOn}px ${VIDRO.acento}77` }}>
        {lSubs}
      </div>
    </AbsoluteFill>
  );
};

export const MotionTresFerramentasUmaLicenca: React.FC<TresFerramentasUmaLicencaProps> = (p) => (
  <Borrao amostras={5}><Conteudo {...p} /></Borrao>
);

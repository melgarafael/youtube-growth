import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, fit, Flash, GlowDefs, KIN, OUT, Ricochet, SNAP, SUCK, useImpact } from "./fx";
import { useFade } from "./kitAgenda";
import { MORTO, Par, Rastro, Rot } from "./kitB3";
import { ScrimBox } from "./scrimBox";

const SIN_N = 8;
const nucleo = (
  cx: number, cy: number, r: number,
  o: { pForma: number; sinapses: number; travado: number; bat: number; key?: string },
) => {
  const C = 2 * Math.PI * r;
  const miolo = o.travado > 0.5 ? KIN.gold : MORTO;
  return (
    <g key={o.key}>
      <Par cor={KIN.cyan} w={r * 0.055} opacity={o.pForma > 0.01 ? 1 : 0}>
        <circle cx={cx} cy={cy} r={r} fill="none"
          strokeDasharray={C} strokeDashoffset={C * (1 - o.pForma)} transform={`rotate(-90 ${cx} ${cy})`} />
      </Par>
      <Par cor={KIN.cyan} w={r * 0.028} opacity={o.pForma * (0.4 + 0.5 * o.bat)}>
        <circle cx={cx} cy={cy} r={r * 0.7} fill="none" strokeDasharray={`${r * 0.1} ${r * 0.14}`} />
      </Par>
      {Array.from({ length: SIN_N }, (_, i) => {
        const a = ((i / SIN_N) * 360 - 90) * (Math.PI / 180);
        const on = i < o.sinapses ? 1 : 0;
        const cor = on ? KIN.cyan : MORTO;
        const x0 = cx + Math.cos(a) * r * 0.3, y0 = cy + Math.sin(a) * r * 0.3;
        const x1 = cx + Math.cos(a) * r * 0.86, y1 = cy + Math.sin(a) * r * 0.86;
        return (
          <Par key={i} cor={cor} w={r * 0.04} opacity={o.pForma * (on ? 0.6 + 0.4 * o.bat : 0.5)}>
            <line x1={x0} y1={y0} x2={x1} y2={y1} />
            <circle cx={x1} cy={y1} r={r * 0.055} fill="none" />
          </Par>
        );
      })}
      <Par cor={miolo} w={r * 0.05} opacity={o.pForma} preenche>
        <circle cx={cx} cy={cy} r={r * (0.2 + 0.035 * o.bat)} />
      </Par>
    </g>
  );
};

const grade = (
  x: number, y: number, w: number, h: number,
  o: { p: number; cor: string; calendario?: boolean; op?: number; kw?: number },
) => {
  const HD = h * 0.14;
  const cw = w / 7, rh = (h - HD) / 4;

  const kw = o.kw ?? 1;
  return (
    <g opacity={o.op ?? 1}>
      <Par cor={o.cor} w={4 * kw} opacity={o.p}>
        <rect x={x} y={y} width={w} height={h} rx={16} fill="none" />
        <line x1={x} y1={y + HD} x2={x + w} y2={y + HD} />
      </Par>
      <Par cor={o.cor} w={4 * kw} opacity={o.p * 0.8}>
        <g>
          {Array.from({ length: 7 }, (_, i) => (
            <line key={`d${i}`} x1={x + cw * (i + 0.32)} y1={y + HD * 0.62} x2={x + cw * (i + 0.68)} y2={y + HD * 0.62} />
          ))}
        </g>
      </Par>
      {o.calendario && (

        <Par cor={o.cor} w={5 * kw} opacity={o.p}>
          <g>
            {[0.26, 0.5, 0.74].map((f, i) => (
              <path key={`a${i}`} d={`M ${x + w * f - 13} ${y + 8} A 13 15 0 1 1 ${x + w * f + 13} ${y + 8}`} fill="none" />
            ))}
          </g>
        </Par>
      )}
      <Par cor={o.cor} w={2.5 * kw} opacity={o.p * 0.72}>
        <g strokeDasharray={`${9 * kw} ${11 * kw}`}>
          {Array.from({ length: 6 }, (_, i) => (
            <line key={`v${i}`} x1={x + cw * (i + 1)} y1={y + HD} x2={x + cw * (i + 1)} y2={y + h} />
          ))}
          {Array.from({ length: 3 }, (_, i) => (
            <line key={`h${i}`} x1={x} y1={y + HD + rh * (i + 1)} x2={x + w} y2={y + HD + rh * (i + 1)} />
          ))}
        </g>
      </Par>
    </g>
  );
};

const slotDe = (x: number, y: number, w: number, h: number) => {
  const HD = h * 0.14, cw = w / 7, rh = (h - HD) / 4;
  return { x: x + cw * 2 + 7, y: y + HD + rh * 1 + 7, w: cw - 14, h: rh - 14 };
};

export const memoriaGanhaAgendaSchema = z.object({
  estado: z.enum(["memoria", "agenda"]).default("memoria"),

  fBaloes: z.number().default(0),
  fFichas: z.number().default(42),
  fSuccao: z.number().default(72),
  fTrava: z.number().default(142),

  fSoquete: z.number().default(12),
  fGrade: z.number().default(51),
  fCopia: z.number().default(86),
  impactFrame: z.number().default(142),
  durF: z.number().default(186),

  zx: z.number().default(1250),
  zy: z.number().default(150),

  faixa: z.boolean().default(false),
  zw: z.number().default(720),
  zh: z.number().default(260),

  rotulo: z.string().default(""),
  transparent: z.boolean().optional(),
});
type Props = z.infer<typeof memoriaGanhaAgendaSchema>;

export const MotionMemoriaGanhaAgenda: React.FC<Props> = ({
  estado, fBaloes, fFichas, fSuccao, fTrava, fSoquete, fGrade, fCopia,
  impactFrame, durF, zx, zy, faixa, zw, zh, rotulo, transparent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cheia = estado === "agenda";

  const opFade = useFade(durF);

  const op = cheia && !transparent ? interpolate(frame, [1, 8], [0, 1], clamp) : opFade;
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, { shake: cheia ? 3.2 : 2.4, pulse: cheia ? 0.09 : 0.06 });

  const NX = cheia ? 400 : 315, NY = cheia ? 540 : 245, NR = cheia ? 150 : 96;
  const ABS = 8;
  const passo = 4;
  const iAbs = Math.max(0, Math.min(ABS, Math.floor((frame - fSuccao) / passo) + 1));
  const sinapses = cheia ? SIN_N : iAbs;
  const pForma = cheia
    ? interpolate(frame, [0, 8], [0, 1], { ...clamp, easing: OUT })
    : interpolate(frame - fSuccao, [0, fTrava - fSuccao], [0.08, 1], { ...clamp, easing: OUT });
  const travado = cheia || frame >= fTrava ? 1 : 0;

  const fBat = cheia ? 0 : fTrava;
  const bat = frame >= fBat ? 0.5 + 0.5 * Math.sin(((frame - fBat) / 26) * Math.PI * 2) : 0;
  const escNucleo = cheia
    ? interpolate(frame, [0, 8], [0.82, 1], { ...clamp, easing: SNAP }) * (1 + 0.028 * bat)
    : (frame >= fTrava ? interpolate(spring({ frame: frame - fTrava, fps, config: { damping: 9, mass: 0.5, stiffness: 210 } }), [0, 0.45, 1], [1, 1.16, 1], clamp) * (1 + 0.03 * bat) : 1);
  const opNucleo = cheia ? interpolate(frame, [0, 8], [0, 1], clamp) : 1;

  const BAL = [0, 1, 2, 3].map((i) => ({ x: 505, y: 66 + i * 72, w: 152, h: 56, i }));
  const FIC = [0, 1, 2, 3].map((i) => ({ x: 115, y: 322 + i * 42, w: 176, h: 34, i: i + 4 }));

  const peca = (i: number, x: number, y: number, nasceF: number) => {
    const nasce = interpolate(frame - nasceF, [0, 9], [0, 1], { ...clamp, easing: SNAP });
    const sugaF = fSuccao + i * passo;
    const t = interpolate(frame - sugaF, [0, 13], [0, 1], { ...clamp, easing: SUCK });
    const tAnt = interpolate(frame - 1 - sugaF, [0, 13], [0, 1], { ...clamp, easing: SUCK });
    const cx2 = x + (NX - x) * t, cy2 = y + (NY - y) * t;
    return {
      x: cx2, y: cy2,
      vx: cx2 - (x + (NX - x) * tAnt), vy: cy2 - (y + (NY - y) * tAnt),
      esc: interpolate(nasce, [0, 1], [0.6, 1]) * (1 - t),
      op: interpolate(nasce, [0, 0.3], [0, 1], clamp) * (1 - interpolate(t, [0.75, 1], [0, 1], clamp)),
    };
  };

  const pSoq = interpolate(frame - fSoquete, [0, 10], [0, 1], { ...clamp, easing: SNAP });
  const soqPulsa = 0.55 + 0.45 * Math.sin(((frame - fSoquete) / 20) * Math.PI * 2);
  const G1 = { x: 700, y: 300, w: 510, h: 480 };
  const G2 = { x: 1300, y: 300, w: 510, h: 480 };

  const encaixa = cheia && faixa;
  const FX0 = 697, FY0 = 293, FW = 1116, FH = 490;
  const MG = 26;
  const k = encaixa ? Math.min((zw - 2 * MG) / FW, (zh - 2 * MG) / FH) : 1;
  const tx = encaixa ? zx + (zw - FW * k) / 2 - FX0 * k : 0;
  const ty = encaixa ? zy + (zh - FH * k) / 2 - FY0 * k : 0;
  const SX = (nx: number) => tx + k * nx;
  const SY = (ny: number) => ty + k * ny;
  const KW = encaixa ? 1 / k : 1;
  const pG1 = interpolate(frame - (fGrade - 10), [0, 14], [0, 1], { ...clamp, easing: OUT });
  const fLock = fGrade + 13;
  const s1 = slotDe(G1.x, G1.y, G1.w, G1.h);
  const s2 = slotDe(G2.x, G2.y, G2.w, G2.h);
  const tDesce = interpolate(frame - (fLock - 11), [0, 11], [0, 1], { ...clamp, easing: SUCK });
  const yBloco = interpolate(tDesce, [0, 1], [G1.y - 130, s1.y]);
  const pLock = frame >= fLock ? spring({ frame: frame - fLock, fps, config: { damping: 10, mass: 0.5, stiffness: 210 } }) : 0;
  const escLock = frame >= fLock ? interpolate(pLock, [0, 0.5, 1], [1, 1.16, 1], clamp) : 1;
  const flashLock = interpolate(frame - fLock, [-2, 1, 9], [0, 0.34, 0], clamp);

  const pG2 = interpolate(frame - (fCopia - 4), [0, 16], [0, 1], { ...clamp, easing: SNAP });
  const dyG2 = 300 * (1 - pG2);

  const tCop = interpolate(frame - fCopia, [0, 15], [0, 1], { ...clamp, easing: SUCK });
  const tCopAnt = interpolate(frame - 1 - fCopia, [0, 15], [0, 1], { ...clamp, easing: SUCK });
  const xCop = s1.x + (s2.x - s1.x) * tCop;
  const yCop = s1.y + (s2.y + dyG2 - s1.y) * tCop - 70 * Math.sin(Math.PI * tCop);
  const copVivo = frame >= fCopia;
  const encaixou = frame >= fCopia + 15;

  const uni = encaixou ? 0.5 + 0.5 * Math.sin(((frame - fCopia - 15) / 22) * Math.PI * 2) : 0;
  const tCorr = encaixou ? ((frame - fCopia - 15) % 26) / 26 : -1;

  const fsRot = fit(Math.max(1, rotulo.length), G2.w - 40, 30, 42, 0.6);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      {!transparent && <AbsoluteFill style={{ background: `radial-gradient(58% 55% at 34% 50%, ${KIN.cyan}14, transparent 70%)` }} />}
      {encaixa && (
        <ScrimBox x={zx} y={zy} w={zw} h={zh} fadeL={MG + 14} fadeR={MG + 14} fadeT={MG - 6} fadeB={MG - 6} op={0.92 * op} />
      )}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, opacity: op, transform: `translate(${shakeX}px, ${shakeY}px) scale(${1 + pulse})`, transformOrigin: encaixa ? `${zx + zw / 2}px ${zy + zh / 2}px` : cheia ? "50% 50%" : `${zx + 315}px ${zy + 245}px` }}>
        <defs>
          <GlowDefs id="mgaGlow" std={5} />
          {encaixa && <clipPath id="mgaZona"><rect x={zx} y={zy} width={zw} height={zh} /></clipPath>}
        </defs>

        <g clipPath={encaixa ? "url(#mgaZona)" : undefined}>
        <g transform={encaixa ? `translate(${tx} ${ty}) scale(${k})` : cheia ? undefined : `translate(${zx} ${zy})`}>
          {cheia && !encaixa && (
            <>
              <Par cor={pSoq > 0.9 && frame >= fGrade - 10 ? KIN.gold : MORTO} w={6} opacity={pSoq * (frame >= fGrade - 10 ? 1 : 0.5 + 0.5 * soqPulsa)}>
                <circle cx={NX + NR + 34} cy={NY} r={30 * pSoq} fill="none" />
                <line x1={NX + NR - 4} y1={NY} x2={NX + NR + 4} y2={NY} />
              </Par>
              <Par cor={pG1 > 0.4 ? KIN.gold : MORTO} w={5} opacity={pG1}>
                <line x1={NX + NR + 64} y1={NY} x2={G1.x} y2={NY}
                  strokeDasharray={G1.x - NX - NR - 64} strokeDashoffset={(G1.x - NX - NR - 64) * (1 - pG1)} />
              </Par>
            </>
          )}

          {cheia && (
            <>
              {grade(G1.x, G1.y, G1.w, G1.h, { p: pG1, cor: KIN.cyan, kw: KW })}
              <g transform={`translate(0 ${dyG2})`} opacity={pG2}>
                {grade(G2.x, G2.y, G2.w, G2.h, { p: pG2, cor: KIN.cyan, calendario: true, kw: KW })}
                <Rot t={rotulo} x={G2.x + G2.w / 2} y={G2.y + G2.h + 44} fs={fsRot} o={pG2} anchor="middle" />
              </g>

              {encaixou && (
                <>
                  <Par cor={KIN.cyan} w={4 * KW} opacity={0.4 + 0.5 * uni}>
                    <line x1={s1.x + s1.w} y1={s1.y + s1.h / 2} x2={s2.x} y2={s2.y + dyG2 + s2.h / 2} />
                  </Par>
                  {tCorr >= 0 && (
                    <circle cx={s1.x + s1.w + (s2.x - s1.x - s1.w) * tCorr}
                      cy={s1.y + s1.h / 2 + (s2.y + dyG2 - s1.y) * tCorr} r={7 * KW}
                      fill={KIN.cyan} filter="url(#mgaGlow)" />
                  )}
                </>
              )}

              {tDesce > 0.01 && (
                <g transform={`translate(${s1.x + s1.w / 2} ${yBloco + s1.h / 2}) scale(${escLock}) translate(${-(s1.x + s1.w / 2)} ${-(yBloco + s1.h / 2)})`}>
                  <Par cor={KIN.gold} w={4 * KW} preenche opacity={0.94}>
                    <rect x={s1.x} y={yBloco} width={s1.w} height={s1.h} rx={10} />
                  </Par>
                </g>
              )}
              {copVivo && (
                <>
                  <Rastro x={xCop + s1.w / 2} y={yCop + s1.h / 2}
                    vx={xCop - (s1.x + (s2.x - s1.x) * tCopAnt)}
                    vy={yCop - (s1.y + (s2.y + dyG2 - s1.y) * tCopAnt - 70 * Math.sin(Math.PI * tCopAnt))}

                    cor={KIN.gold} r={22} />
                  <g opacity={encaixou ? 0.88 + 0.12 * uni : 1}>
                    <Par cor={KIN.gold} w={4 * KW} preenche opacity={0.94}>
                      <rect x={xCop} y={yCop} width={s1.w} height={s1.h} rx={10} />
                    </Par>
                  </g>
                </>
              )}
            </>
          )}

          {!cheia && (
            <>
              {BAL.map((b) => {
                const p = peca(b.i, b.x, b.y, fBaloes + b.i * 4);
                return p.op <= 0.01 ? null : (
                  <g key={`b${b.i}`}>
                    <Rastro x={p.x} y={p.y} vx={p.vx} vy={p.vy} cor={KIN.paper} r={16} />
                    <g transform={`translate(${p.x} ${p.y}) scale(${p.esc})`} opacity={p.op}>
                      <Par cor={KIN.paper} w={4}>
                        <rect x={-b.w / 2} y={-b.h / 2} width={b.w} height={b.h} rx={16} fill="none" />
                        <path d={`M ${-b.w / 2 + 16} ${b.h / 2} L ${-b.w / 2 + 6} ${b.h / 2 + 20} L ${-b.w / 2 + 40} ${b.h / 2} Z`} fill="none" />
                        <line x1={-b.w / 2 + 20} y1={-10} x2={b.w / 2 - 20} y2={-10} />
                        <line x1={-b.w / 2 + 20} y1={10} x2={b.w / 2 - 46} y2={10} />
                      </Par>
                    </g>
                  </g>
                );
              })}
              {FIC.map((f) => {
                const p = peca(f.i, f.x, f.y, fFichas + (f.i - 4) * 4);
                return p.op <= 0.01 ? null : (
                  <g key={`f${f.i}`}>
                    <Rastro x={p.x} y={p.y} vx={p.vx} vy={p.vy} cor={KIN.paper} r={13} />
                    <g transform={`translate(${p.x} ${p.y}) scale(${p.esc})`} opacity={p.op}>
                      <Par cor={KIN.paper} w={4}>
                        <rect x={-f.w / 2} y={-f.h / 2} width={f.w} height={f.h} rx={9} fill="none" />
                        <rect x={-f.w / 2 + 10} y={-f.h / 2 + 8} width={f.h - 16} height={f.h - 16} rx={5} fill="none" />
                        <line x1={-f.w / 2 + 44} y1={0} x2={f.w / 2 - 16} y2={0} />
                      </Par>
                    </g>
                  </g>
                );
              })}
            </>
          )}

          {!cheia && frame < fSuccao + 20 && (
            <Par cor={KIN.cyan} w={4} opacity={interpolate(frame, [4, 14], [0, 0.9], clamp) * interpolate(frame - fSuccao, [0, 20], [1, 0], clamp)}>
              <circle cx={NX} cy={NY} r={13 + 3 * Math.sin((frame / 22) * Math.PI * 2)} fill="none" />
            </Par>
          )}
          {!encaixa && (
            <g opacity={opNucleo} transform={`translate(${NX} ${NY}) scale(${escNucleo}) translate(${-NX} ${-NY})`}>
              {nucleo(NX, NY, NR, { pForma, sinapses, travado, bat })}
            </g>
          )}
        </g>
        </g>
      </svg>

      {cheia && flashLock > 0.002 && (
        <div style={{ position: "absolute", left: SX(s1.x) - 160 * k, top: SY(s1.y) - 160 * k, width: 420 * k, height: 420 * k, borderRadius: "50%", overflow: "hidden", opacity: op }}>
          <Flash opacity={flashLock} color={KIN.gold} at="50% 50%" />
        </div>
      )}
      {cheia ? (
        flash > 0.002 && (encaixa ? (

          <div style={{ position: "absolute", left: SX(s2.x + s2.w / 2) - 210 * k, top: SY(s2.y + s2.h / 2) - 210 * k, width: 420 * k, height: 420 * k, borderRadius: "50%", overflow: "hidden", opacity: op }}>
            <Flash opacity={flash} color={KIN.gold} at="50% 50%" />
          </div>
        ) : <Flash opacity={flash * 0.8} color={KIN.gold} at="62% 50%" />)
      ) : (
        flash > 0.002 && (
          <div style={{ position: "absolute", left: zx + NX - 210, top: zy + NY - 210, width: 420, height: 420, borderRadius: "50%", overflow: "hidden", opacity: op }}>
            <Flash opacity={flash} color={KIN.gold} at="50% 50%" />
          </div>
        )
      )}
      <div style={encaixa ? { position: "absolute", left: zx, top: zy, width: zw, height: zh, overflow: "hidden" } : undefined}>
        <div style={{
          position: "absolute",
          left: (cheia ? SX(s2.x + s2.w / 2) : zx + NX) - (encaixa ? zx : 0),
          top: (cheia ? SY(s2.y + s2.h / 2) : zy + NY) - (encaixa ? zy : 0),
          width: 0, height: 0, opacity: op,
          transform: encaixa ? `scale(${k})` : undefined,
        }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame} colors={[KIN.gold, KIN.cyan]} count={cheia ? 14 : 10} spread={cheia ? 170 : 110} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const memoriaGanhaAgendaDefaults: Props = {
  estado: "memoria",
  fBaloes: 0,
  fFichas: 42,
  fSuccao: 72,
  fTrava: 142,
  fSoquete: 12,
  fGrade: 51,
  fCopia: 86,
  impactFrame: 142,
  durF: 186,
  zx: 1250,
  zy: 150,
  faixa: false,
  zw: 720,
  zh: 260,
  rotulo: "",
  transparent: true,
};

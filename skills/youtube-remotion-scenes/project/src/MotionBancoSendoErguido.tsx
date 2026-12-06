import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { z } from "zod";
import { Balao, BALOES, BOCA, Ficha, FICHAS, LINHAS, SILO, SiloWire } from "./bancoDeDados";
import { Prateleira } from "./faixaEPrateleira";
import { clamp, KIN, SNAP, SUCK, useImpact } from "./fx";
import { FlashNaZona, RicocheteNaZona } from "./maquinaRemota";
import { ScrimBox } from "./scrimBox";

const SANS = loadFont("normal", { weights: ["800"], subsets: ["latin"] }).fontFamily;

export const bancoSendoErguidoSchema = z.object({
  durF: z.number(),
  impactFrame: z.number(),
  transparent: z.boolean(),

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),

  siloX: z.number(),
  siloY: z.number(),
  escalaSilo: z.number(),

  prateleiraY: z.number(),
  prateleiraX0: z.number(),
  prateleiraX1: z.number(),

  tabelaX0: z.number(),
  tabelaPasso: z.number(),
  tabelaY: z.number(),
  tabelaW: z.number(),
  tabelaH: z.number(),

  barraX0: z.number(),
  barraX1: z.number(),
  barraY: z.number(),
  barraH: z.number(),

  barraAte: z.number(),

  rotuloTempo: z.string(),
  rotuloPx: z.number(),

  scrimX: z.number(),
  scrimY: z.number(),
  scrimW: z.number(),
  scrimH: z.number(),
  scrimOp: z.number(),
  fadeOutF: z.number(),
  corCorpo: z.string(),
  corPulso: z.string(),
});
type Props = z.infer<typeof bancoSendoErguidoSchema>;

const F_FECHA = 12;
const F_PRAT = 37;
const F_TAB = 104;
const F_LINHA = 123;
const F_CAI = 151;
const F_BARRA = 222;
const F_CORRE = 234;
const F_PARA = 255;

const PECA_STAG = 4;
const PECA_DUR = 17;
const GRAV = Easing.bezier(0.5, 0, 0.85, 0.35);

const ASSENTOS: [number, number][] = [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [0, 1]];
const PAUTA_ALT = 8;
const PAUTA_PITCH = 24;
const PAUTA_Y0 = 38;
const PAUTA_INSET = 14;
const ESC_FICHA = 0.58;
const ESC_BALAO = 1.15;

export const MotionBancoSendoErguido: React.FC<Props> = ({
  durF, impactFrame, transparent, zonaX, zonaY, zonaW, zonaH,
  siloX, siloY, escalaSilo, prateleiraY, prateleiraX0, prateleiraX1,
  tabelaX0, tabelaPasso, tabelaY, tabelaW, tabelaH,
  barraX0, barraX1, barraY, barraH, barraAte,
  rotuloTempo, rotuloPx, scrimX, scrimY, scrimW, scrimH, scrimOp, fadeOutF,
  corCorpo, corPulso,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: 1.2, pulse: 0.018,
  });

  const FIM = durF - 1;
  const fade = interpolate(frame, [0, 5, FIM - fadeOutF, FIM], [0, 1, 1, 0], clamp);

  const entraX = interpolate(frame, [0, 10], [-68, 0], { ...clamp, easing: SUCK });

  const draw = interpolate(frame, [0, F_FECHA, F_FECHA + 8], [0.42, 0.6, 1], {
    ...clamp, easing: Easing.out(Easing.cubic),
  });
  const litSilo = Math.min(
    1,
    0.3 +
      interpolate(frame, [F_FECHA, F_FECHA + 6], [0, 0.28], clamp) +
      interpolate(frame, [F_CAI, F_CAI + 30], [0, 0.18], clamp) +
      interpolate(frame, [impactFrame - 5, impactFrame], [0, 0.24], clamp),
  );

  const swSilo = 3 / Math.max(0.05, escalaSilo);
  const bocaX = siloX + BOCA.x * escalaSilo;
  const bocaY = siloY + BOCA.y * escalaSilo;
  const peY = siloY + 577 * escalaSilo;

  const pulsoFim = interpolate(
    spring({ frame: frame - F_PARA, fps, config: { damping: 11, mass: 0.4, stiffness: 220 } }),
    [0, 0.45, 1], [0, 0.022, 0], clamp,
  );

  const flashFecha = interpolate(frame - F_FECHA, [0, 1, 6], [0, 0.34, 0], clamp);

  const tPrat = interpolate(frame, [F_PRAT, F_PRAT + 8], [0, 1], { ...clamp, easing: SNAP });
  const pratX1 = prateleiraX0 + (prateleiraX1 - prateleiraX0) * Math.min(1, tPrat);
  const opPernas = interpolate(frame, [F_PRAT + 8, F_PRAT + 13], [0, 1], clamp);

  const vPrat = Math.max(0, tPrat - interpolate(frame - 1, [F_PRAT, F_PRAT + 8], [0, 1],
    { ...clamp, easing: SNAP })) * (prateleiraX1 - prateleiraX0);

  const tabelas = [0, 1, 2, 3, 4].map((i) => {
    const ini = F_TAB + i * 3;
    const s = spring({ frame: frame - ini, fps, config: { damping: 13, mass: 0.4, stiffness: 260 } });
    return {
      x: tabelaX0 + i * tabelaPasso,
      esc: 0.62 + 0.38 * s,
      op: interpolate(frame, [ini, ini + 4], [0, 1], clamp),
    };
  });

  const satur = interpolate(frame, [impactFrame - 3, impactFrame, impactFrame + 14],
    [0, 1, 0.32], clamp);

  const pautaW = tabelaW - PAUTA_INSET * 2;
  const pautaX = (t: number) => tabelaX0 + t * tabelaPasso + PAUTA_INSET;
  const pautaY = (r: number) => tabelaY + PAUTA_Y0 + r * PAUTA_PITCH;
  const pautaU = (t: number, r: number) =>
    interpolate(frame, [F_LINHA + (t * 4 + r) * 2, F_LINHA + (t * 4 + r) * 2 + 4], [0, 1], clamp);

  const CORRE_Y = prateleiraY - 8;
  const pecas = ASSENTOS.map(([t, r], i) => {
    const ini = F_CAI + i * PECA_STAG;
    const u = interpolate(frame, [ini, ini + PECA_DUR], [0, 1], clamp);
    const uAnt = interpolate(frame - 1, [ini, ini + PECA_DUR], [0, 1], clamp);
    const alvoX = pautaX(t) + pautaW / 2;
    const alvoY = pautaY(r) + PAUTA_ALT / 2;
    const desce = (v: number) =>
      interpolate(v, [0, 0.4], [0, 1], { ...clamp, easing: GRAV });
    const corre = (v: number) =>
      interpolate(v, [0.4, 0.76], [0, 1], { ...clamp, easing: SUCK });
    const sobe = (v: number) =>
      interpolate(v, [0.76, 1], [0, 1], { ...clamp, easing: SNAP });
    const yDe = (v: number) =>
      bocaY + (CORRE_Y - bocaY) * desce(v) + (alvoY - CORRE_Y) * sobe(v);
    const y = yDe(u);
    return {
      i, t,
      x: bocaX + (alvoX - bocaX) * corre(u),
      y,
      op: interpolate(frame, [ini - 1, ini + 2], [0, 1], clamp),
      lit: interpolate(frame, [ini + PECA_DUR - 2, ini + PECA_DUR + 5], [0.34, 1], clamp),
      blur: Math.abs(y - yDe(uAnt)) * 0.9,
    };
  });

  const opBarra = interpolate(frame, [F_BARRA, F_BARRA + 6], [0, 1], clamp);
  const barraW = (barraX1 - barraX0) * interpolate(frame, [F_BARRA, F_BARRA + 6], [0, 1],
    { ...clamp, easing: SNAP });
  const corrida = interpolate(frame, [F_CORRE, F_PARA], [0, barraAte],
    { ...clamp, easing: Easing.out(Easing.quad) });
  const opRotulo = interpolate(frame, [F_CORRE - 3, F_CORRE], [0, 1], clamp);

  const saiX = interpolate(frame, [F_PARA, F_PARA + 5], [0, -280], { ...clamp, easing: SUCK });
  const opSai = interpolate(frame, [F_PARA + 1, F_PARA + 4], [1, 0], clamp);

  const pf = FICHAS[0];
  const pb = BALOES[0];
  const fcx = pf.x + pf.w / 2;
  const fcy = pf.y + pf.h / 2;
  const bcx = pb.x + pb.w / 2;
  const bcy = pb.y + pb.h / 2;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={scrimX} y={scrimY} w={scrimW} h={scrimH}
        fadeL={24} fadeR={24} fadeT={24} fadeB={24}
        op={scrimOp * fade}
      />

      <div
        style={{
          position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute", left: 0, top: 0, width: zonaW, height: zonaH,
            transform: `translate(${shakeX}px, ${shakeY}px)`, opacity: fade,
          }}
        >
          <svg width={zonaW} height={zonaH} style={{ position: "absolute", inset: 0 }}>
            <g
              opacity={interpolate(frame, [0, 6], [0, 1], clamp)}
              transform={
                `translate(${entraX} 0) ` +
                `translate(${siloX + (SILO.w * escalaSilo) / 2} ${siloY + (SILO.h * escalaSilo) / 2}) ` +
                `scale(${1 + pulse + pulsoFim}) ` +
                `translate(${-(siloX + (SILO.w * escalaSilo) / 2)} ${-(siloY + (SILO.h * escalaSilo) / 2)}) ` +
                `translate(${siloX} ${siloY}) scale(${escalaSilo})`
              }
            >
              <g>
                <line x1={12} y1={LINHAS[0]} x2={208} y2={LINHAS[0]} stroke={corPulso}
                  strokeOpacity={0.16} strokeWidth={swSilo * 3} />
                <line x1={12} y1={LINHAS[0]} x2={208} y2={LINHAS[0]} stroke={corPulso}
                  strokeOpacity={0.82} strokeWidth={swSilo} />
              </g>
              <SiloWire draw={draw} lit={litSilo} cor={corCorpo} sw={swSilo} />
            </g>

            <g transform={`translate(${saiX} 0)`} opacity={opSai}>
              {tPrat > 0.004 && (
                <>
                  {vPrat > 0.5 && (
                    <line x1={pratX1 - Math.min(70, vPrat)} y1={prateleiraY} x2={pratX1}
                      y2={prateleiraY} stroke={corCorpo} strokeOpacity={0.3} strokeWidth={10}
                      strokeLinecap="round" />
                  )}
                  <line x1={prateleiraX0} y1={prateleiraY} x2={pratX1} y2={prateleiraY}
                    stroke={corCorpo} strokeOpacity={0.16} strokeWidth={12}
                    strokeLinecap="round" />
                  <Prateleira x0={prateleiraX0} x1={pratX1} y={prateleiraY} cor={corCorpo}
                    op={0.92} sw={4} perna={14 * opPernas} />
                </>
              )}

              {tabelas.map((tb, t) => tb.op <= 0.01 ? null : (
                <g
                  key={t}
                  opacity={tb.op}
                  transform={
                    `translate(${tb.x + tabelaW / 2} ${tabelaY + tabelaH}) ` +
                    `scale(${tb.esc}) translate(${-(tb.x + tabelaW / 2)} ${-(tabelaY + tabelaH)})`
                  }
                >
                  <rect x={tb.x} y={tabelaY} width={tabelaW} height={tabelaH} rx={5} fill="none"
                    stroke={corCorpo} strokeOpacity={0.13 + satur * 0.16} strokeWidth={11} />
                  <rect x={tb.x} y={tabelaY} width={tabelaW} height={tabelaH} rx={5}
                    fill={corCorpo} fillOpacity={0.05 + satur * 0.07}
                    stroke={corCorpo} strokeOpacity={0.72 + satur * 0.28} strokeWidth={3} />
                  <line x1={tb.x} y1={tabelaY + 26} x2={tb.x + tabelaW} y2={tabelaY + 26}
                    stroke={corCorpo} strokeOpacity={0.8 + satur * 0.2} strokeWidth={6} />
                  {[0, 1, 2, 3].map((r) => {
                    const u = pautaU(t, r);
                    return u <= 0.01 ? null : (
                      <rect key={r} x={pautaX(t)} y={pautaY(r)} width={pautaW * u}
                        height={PAUTA_ALT} rx={4} fill={corPulso}
                        fillOpacity={0.52 + satur * 0.3} />
                    );
                  })}
                </g>
              ))}

              {pecas.map((p) => p.op <= 0.012 ? null : (
                p.i % 2 === 0 ? (
                  <g
                    key={p.i}
                    transform={
                      `translate(${p.x} ${p.y}) scale(${ESC_FICHA}) translate(${-fcx} ${-fcy})`
                    }
                  >
                    <Ficha p={pf} e={{ dy: 0, op: p.op, lit: p.lit, blur: p.blur }}
                      cor={corCorpo} />
                  </g>
                ) : (
                  <g
                    key={p.i}
                    transform={
                      `translate(${p.x} ${p.y}) scale(${ESC_BALAO}) translate(${-bcx} ${-bcy})`
                    }
                  >
                    <Balao p={pb} e={{ dy: 0, op: p.op, lit: p.lit, blur: p.blur }}
                      cor={corPulso} />
                  </g>
                )
              ))}

              {opBarra > 0.01 && (
                <g opacity={opBarra}>
                  <rect x={barraX0} y={barraY} width={barraW} height={barraH}
                    rx={barraH / 2} fill="none" stroke={corCorpo} strokeOpacity={0.5}
                    strokeWidth={2} />
                  {corrida > 0.001 && (
                    <rect x={barraX0} y={barraY} width={barraW * corrida} height={barraH}
                      rx={barraH / 2} fill={corCorpo} fillOpacity={0.92} />
                  )}
                </g>
              )}
            </g>
          </svg>

          {rotuloTempo !== "" && (
            <div
              style={{
                position: "absolute",
                left: saiX + barraX0 - 200,
                top: barraY + barraH / 2 - rotuloPx * 0.55,
                width: 190,
                height: rotuloPx * 1.1,
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                fontFamily: SANS,
                fontWeight: 800,
                fontSize: rotuloPx,
                lineHeight: 1,
                color: corCorpo,
                letterSpacing: -0.5,
                opacity: opRotulo * opSai,
                textShadow: "0 0 14px rgba(11,13,18,0.95), 0 2px 6px rgba(11,13,18,0.95)",
              }}
            >
              {rotuloTempo}
            </div>
          )}

          <FlashNaZona
            zw={zonaW} zh={zonaH} cx={bocaX} cy={peY - 120} r={190}
            opacity={flashFecha * 0.7} color={corCorpo}
          />
          <FlashNaZona
            zw={zonaW} zh={zonaH} cx={(barraX0 + barraX1) / 2} cy={prateleiraY - 60} r={430}
            opacity={flash * 0.85} color={KIN.paper}
          />
          <RicocheteNaZona
            zw={zonaW} zh={zonaH} cx={bocaX} cy={peY - 60}
            frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[corCorpo, corPulso]} count={12} spread={54}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const bancoSendoErguidoDefaults: Props = {
  durF: 261,
  impactFrame: 190,
  transparent: true,
  zonaX: 180,
  zonaY: 224,
  zonaW: 1165,
  zonaH: 424,
  siloX: 75,
  siloY: 26,
  escalaSilo: 0.58,
  prateleiraY: 372,
  prateleiraX0: 220,
  prateleiraX1: 1110,
  tabelaX0: 240,
  tabelaPasso: 170,
  tabelaY: 246,
  tabelaW: 150,
  tabelaH: 125,
  barraX0: 340,
  barraX1: 1110,
  barraY: 398,
  barraH: 12,
  barraAte: 0.3,
  rotuloTempo: "",
  rotuloPx: 34,
  scrimX: 172,
  scrimY: 196,
  scrimW: 1182,
  scrimH: 464,
  scrimOp: 0.93,
  fadeOutF: 4,
  corCorpo: KIN.gold,
  corPulso: KIN.cyan,
};

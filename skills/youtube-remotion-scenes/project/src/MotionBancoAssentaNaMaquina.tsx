import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { BOCA, Ficha, FICHAS, LINHAS, SiloWire } from "./bancoDeDados";
import { clamp, KIN, SNAP, useImpact } from "./fx";
import {
  ChassiMaquina, FlashNaZona, ledsDaBaia, MAQUINA, maquinaGeo, RicocheteNaZona,
} from "./maquinaRemota";
import { Baia } from "./rackVps";
import { ScrimBox } from "./scrimBox";

export const bancoAssentaNaMaquinaSchema = z.object({
  impactFrame: z.number(),
  durF: z.number(),
  transparent: z.boolean(),

  zonaX: z.number(),
  zonaY: z.number(),
  zonaW: z.number(),
  zonaH: z.number(),

  baseX: z.number(),
  baseY: z.number(),

  siloX: z.number(),

  siloTopoY: z.number(),

  escalaSilo: z.number(),
  scrim: z.number(),

  scrimSangriaEsq: z.number(),

  scrimFranjaDir: z.number(),
  corMaquina: z.string(),
  corBanco: z.string(),
  corLed: z.string(),
});
type Props = z.infer<typeof bancoAssentaNaMaquinaSchema>;

const F_ENTRA = 12;
const F_ANEL1 = 27;
const F_ANEL2 = 36;
const F_FICHA = 57;
const F_POUSA = 92;
const F_LED0 = 93;
const F_TRAVA = 94;

const SILO_TOPO_D = 25;
const SILO_PE_D = 577;
const SILO_H_D = SILO_PE_D - SILO_TOPO_D;

const CAMADAS = [LINHAS[0], LINHAS[1]];

const ALVO_FICHA = 320;

const ESC_FICHA = 1.7;
const EIXO_SILO_D = 110;

const SCRIM_ACIMA = 20;
const SCRIM_H = 560;

const FOLGA_CHASSI = 16;

const hexNaAltura = (y: number) =>
  `M 5 ${y} L 48 ${y - 21} L 172 ${y - 21} L 215 ${y} L 172 ${y + 21} L 48 ${y + 21} Z`;

const DESCIDA = (() => {
  const v: number[] = [];
  for (let f = F_ENTRA; f <= F_POUSA; f++) {
    const base = 0.45 + 1.7 * ((f - F_ENTRA) / (F_POUSA - F_ENTRA));
    const degraus = (f >= F_ANEL1 ? 0.22 : 0) + (f >= F_ANEL2 ? 0.22 : 0);
    v.push(base * (1 + degraus));
  }
  const total = v.reduce((a, b) => a + b, 0);
  let acc = 0;
  return v.map((x) => (acc += x) / total);
})();
const uDescida = (f: number) =>
  f <= F_ENTRA ? 0 : f >= F_POUSA ? 1 : DESCIDA[Math.round(f) - F_ENTRA];

const GRAV = Easing.bezier(0.5, 0, 0.85, 0.35);

export const MotionBancoAssentaNaMaquina: React.FC<Props> = ({
  impactFrame, durF, transparent, zonaX, zonaY, zonaW, zonaH,
  baseX, baseY, siloX, siloTopoY, escalaSilo,
  scrim, scrimSangriaEsq, scrimFranjaDir, corMaquina, corBanco, corLed,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { flash, shakeX, shakeY, pulse } = useImpact(frame, fps, impactFrame, {
    shake: 3.0, pulse: 0.07,
  });

  const FIM = durF - 1;
  const fade = interpolate(frame, [0, 6, FIM - 4, FIM], [0, 1, 1, 0], clamp);

  const g = maquinaGeo(baseX, baseY);
  const bBanco = g.baia(MAQUINA.BAIA_BANCO);
  const cxBaia = bBanco.x + bBanco.w / 2;
  const cyBaia = bBanco.y + bBanco.h / 2;

  const topoMaq = g.caixa.y - FOLGA_CHASSI;

  const resp = 1 + Math.sin(frame * 0.07) * 0.006;

  const alturaSilo = SILO_H_D * escalaSilo;
  const larguraSilo = 220 * escalaSilo;
  const peTopo = siloTopoY + alturaSilo;
  const pePouso = topoMaq + alturaSilo + 18;
  const u = uDescida(frame);
  const uAnt = uDescida(frame - 1);
  const pe = peTopo + (pePouso - peTopo) * u;
  const gy = pe - SILO_PE_D * escalaSilo;
  const gx = siloX - 110 * escalaSilo;

  const st =
    (Math.min(0.5, Math.max(0, (u - uAnt) * (pePouso - peTopo)) / 11)) *
    interpolate(frame, [F_POUSA - 7, F_POUSA], [1, 0], clamp);

  const swSilo = 4.4 / Math.max(0.05, escalaSilo);

  const dentro = interpolate(pe, [topoMaq, topoMaq + alturaSilo], [0, 1], clamp);

  const opSilo = interpolate(frame, [F_ENTRA, F_ENTRA + 7], [0, 1], clamp);
  const draw = interpolate(frame, [F_ENTRA, F_ENTRA + 10], [0, 1], {
    ...clamp, easing: Easing.out(Easing.cubic),
  });
  const litSilo = Math.min(
    1,
    0.32 +
      interpolate(frame, [F_ANEL1, F_ANEL1 + 8], [0, 0.16], clamp) +
      interpolate(frame, [F_ANEL2, F_ANEL2 + 8], [0, 0.16], clamp) +
      interpolate(frame, [F_FICHA + 4, F_FICHA + 16], [0, 0.2], clamp) +
      interpolate(frame, [F_POUSA - 5, F_POUSA], [0, 0.3], clamp),
  );

  const camadas = CAMADAS.map((y, i) => {
    const ini = i === 0 ? F_ANEL1 : F_ANEL2;
    const s = spring({ frame: frame - ini, fps, config: { damping: 12, mass: 0.45, stiffness: 240 } });
    return { y, dy: -46 * (1 - s), op: interpolate(frame, [ini - 1, ini + 4], [0, 1], clamp) };
  });

  const pf = FICHAS[0];
  const queda = ALVO_FICHA - BOCA.y;
  const tf = interpolate(frame, [F_FICHA, F_FICHA + 7], [0, 1], { ...clamp, easing: GRAV });
  const tfAnt = interpolate(frame - 1, [F_FICHA, F_FICHA + 7], [0, 1], { ...clamp, easing: GRAV });
  const quique = interpolate(frame, [F_FICHA + 7, F_FICHA + 10, F_FICHA + 15], [0, -5, 0], clamp);
  const fichaE = {
    dy: ALVO_FICHA - pf.y - queda * (1 - tf) + quique,
    op: interpolate(frame, [F_FICHA - 1, F_FICHA + 2], [0, 1], clamp),
    lit: interpolate(frame, [F_FICHA + 6, F_FICHA + 12], [0.3, 1], clamp),
    blur: Math.abs(tf - tfAnt) * queda,
  };

  const brasa = interpolate(frame, [F_FICHA + 3, F_FICHA + 15], [0, 1], clamp);
  const fcx = pf.x + pf.w / 2;
  const fcy = pf.y + pf.h / 2 + fichaE.dy;

  const laje = interpolate(frame, [F_POUSA - 1, F_POUSA + 2, F_POUSA + 9], [0, 4, 0], clamp);
  const ocupada = interpolate(frame, [F_POUSA - 3, F_POUSA + 1], [0, 1], clamp);
  const trava = interpolate(frame, [F_TRAVA, F_TRAVA + 9], [0, 1], { ...clamp, easing: SNAP });
  const leds = ledsDaBaia(g, MAQUINA.BAIA_BANCO);

  const boca = dentro * interpolate(frame, [F_POUSA + 3, F_POUSA + 15], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <ScrimBox
        x={zonaX - scrimSangriaEsq}
        y={zonaY - SCRIM_ACIMA}
        w={scrimSangriaEsq + 340 + scrimFranjaDir}
        h={SCRIM_H}
        fadeL={0} fadeR={scrimFranjaDir} fadeT={30} fadeB={30}
        op={scrim * fade}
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
            <defs>
              <clipPath id="b601-boca">
                <rect x={0} y={0} width={zonaW} height={topoMaq + 2} />
              </clipPath>
              <linearGradient id="b601-brasa" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={corBanco} stopOpacity={0.28} />
                <stop offset="62%" stopColor={corBanco} stopOpacity={0.46} />
                <stop offset="100%" stopColor={corBanco} stopOpacity={0.66} />
              </linearGradient>
            </defs>

            {opSilo > 0.01 && (

              <g clipPath="url(#b601-boca)">
              <g
                opacity={opSilo}
                transform={
                  `translate(${gx} ${gy}) scale(${escalaSilo}) ` +
                  `translate(0 300) scale(1 ${1 + st}) translate(0 -300)`
                }
              >
                {brasa > 0.005 && (
                  <rect x={10} y={60} width={200} height={496} fill="url(#b601-brasa)"
                    opacity={brasa} />
                )}

                <SiloWire draw={draw} lit={litSilo} cor={corBanco} sw={swSilo} />

                <g
                  transform={
                    `translate(${EIXO_SILO_D - fcx} 0) translate(${fcx} ${fcy}) ` +
                    `scale(${ESC_FICHA}) translate(${-fcx} ${-fcy})`
                  }
                >
                  <Ficha p={pf} e={fichaE} cor={corBanco} />
                </g>
                {camadas.map((c, i) => (
                  <g key={i} opacity={c.op} transform={`translate(0 ${c.dy})`}>
                    <path d={hexNaAltura(c.y)} fill={corBanco} fillOpacity={0.1}
                      stroke={corBanco} strokeOpacity={0.18} strokeWidth={swSilo * 1.7} />
                    <path d={hexNaAltura(c.y)} fill="none" stroke={corBanco}
                      strokeOpacity={0.9} strokeWidth={swSilo * 0.55} strokeLinejoin="round" />
                  </g>
                ))}
              </g>
              </g>
            )}

            <g transform={`translate(${baseX} ${baseY}) scale(${resp * (1 + pulse * 0.3)}) translate(${-baseX} ${-baseY})`}>
              <ChassiMaquina g={g} cor={corMaquina} folga={FOLGA_CHASSI} />
              <Baia g={g} i={MAQUINA.BAIA_IA} estado="vazia" cor={corMaquina} p={1} />

              <g transform={`translate(0 ${laje})`}>
                <Baia g={g} i={MAQUINA.BAIA_BANCO} estado="vazia" cor={corMaquina} p={1} />
                {ocupada > 0.01 && (
                  <>
                    <Baia
                      g={g} i={MAQUINA.BAIA_BANCO} estado="ocupada" cor={corMaquina}
                      corLed="transparent" p={ocupada}
                    />
                    <rect x={bBanco.x + 7} y={bBanco.y + 7} width={bBanco.w - 14}
                      height={bBanco.h - 14} rx={bBanco.h * 0.1} fill={corBanco}
                      fillOpacity={0.20 * ocupada} />
                    {[0.4, 0.56, 0.72].map((t) => (
                      <line key={t} x1={bBanco.x + bBanco.w * t} y1={bBanco.y + 11}
                        x2={bBanco.x + bBanco.w * t} y2={bBanco.y + bBanco.h - 11}
                        stroke={KIN.bg} strokeOpacity={0.55 * ocupada} strokeWidth={4} />
                    ))}
                  </>
                )}
                {leds.map((l, k) => {
                  const a = interpolate(frame, [F_LED0 + k * 2.2, F_LED0 + k * 2.2 + 3], [0, 1], clamp);
                  return a <= 0.01 ? null : (
                    <g key={k}>
                      <circle cx={l.cx} cy={l.cy} r={l.r * 1.65} fill={corLed} opacity={a * 0.15} />
                      <circle cx={l.cx} cy={l.cy} r={l.r} fill={corLed} opacity={a} />
                    </g>
                  );
                })}
              </g>

              {boca > 0.01 && (
                <g opacity={boca}>
                  <ellipse cx={siloX} cy={topoMaq} rx={larguraSilo * 0.8} ry={10}
                    fill={corBanco} fillOpacity={0.16} />
                  <line x1={siloX - larguraSilo / 2} y1={topoMaq}
                    x2={siloX + larguraSilo / 2} y2={topoMaq} stroke={corBanco}
                    strokeWidth={5} strokeOpacity={0.85} strokeLinecap="round" />
                </g>
              )}
            </g>

            {trava > 0.01 && (
              <g transform={`translate(0 ${laje})`}>
                {[-1, 1].map((s) => {
                  const x = cxBaia + s * (bBanco.w / 2 - 5 - 17 * trava);
                  return (
                    <path
                      key={s}
                      d={`M ${x + s * 15} ${bBanco.y + 8} L ${x} ${bBanco.y + 8} ` +
                         `L ${x} ${bBanco.y + bBanco.h - 8} L ${x + s * 15} ${bBanco.y + bBanco.h - 8}`}
                      fill="none" stroke={corMaquina} strokeWidth={4.4} strokeLinecap="round"
                      strokeLinejoin="round" opacity={0.35 + trava * 0.6}
                    />
                  );
                })}
              </g>
            )}
          </svg>

          <FlashNaZona
            zw={zonaW} zh={zonaH} cx={cxBaia} cy={cyBaia} r={200}
            opacity={flash * 0.8} color={corBanco}
          />
          <RicocheteNaZona
            zw={zonaW} zh={zonaH} cx={siloX} cy={cyBaia}
            frame={frame} fps={fps} impactFrame={impactFrame}
            colors={[corBanco, corLed]} count={12} spread={44}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const bancoAssentaNaMaquinaDefaults: Props = {
  impactFrame: F_POUSA,
  durF: 111,
  transparent: true,
  zonaX: 60,
  zonaY: 110,
  zonaW: 460,
  zonaH: 550,
  baseX: 185,
  baseY: 480,
  siloX: 185,
  siloTopoY: 22,
  escalaSilo: 0.32,
  scrim: 0.94,
  scrimSangriaEsq: 140,
  scrimFranjaDir: 90,
  corMaquina: KIN.gold,
  corBanco: KIN.gold,
  corLed: KIN.green,
};

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, KIN, OUT, SUCK, Ricochet, useImpact } from "./fx";
import { PACOTE, PacoteZip } from "./MotionZipNaoSobeComando";

export const zipViraComandoSchema = z.object({
  durF: z.number().default(150),
  transparent: z.boolean().default(true),

  impactFrame: z.number().default(12),
  fadeInF: z.number().default(2),
  fadeOutF: z.number().default(7),

  zonaX: z.number().default(360),
  zonaY: z.number().default(740),
  zonaW: z.number().default(1000),
  zonaH: z.number().default(260),

  cx: z.number().default(605),
  cy: z.number().default(865),

  pacoteW: z.number().default(228),
  entraDeX: z.number().default(300),
  entraF: z.number().default(6),

  pulsoDeX: z.number().default(420),
  pulsoRicocheteF: z.number().default(6),

  colapsaF: z.number().default(37),
  colapsaDurF: z.number().default(9),
  aberturaPx: z.number().default(18),

  fileteW: z.number().default(380),
  fileteH: z.number().default(7),
  camaH: z.number().default(46),
  cresceF: z.number().default(67),
  cresceDX: z.number().default(60),
  baseF: z.number().default(86),
  cursorW: z.number().default(14),
  cursorH: z.number().default(22),

  acendeF: z.number().default(110),
  acendeDurF: z.number().default(6),

  saiF: z.number().default(143),
  saiDX: z.number().default(300),

  corpoOp: z.number().default(0.94),
  corFilete: z.string().default(KIN.gold),
  corRoda: z.string().default(KIN.green),
  corRecusa: z.string().default(KIN.red),
  corPulso: z.string().default(KIN.cyan),
});
export type ZipViraComandoProps = z.infer<typeof zipViraComandoSchema>;
export const zipViraComandoDefaults: ZipViraComandoProps = zipViraComandoSchema.parse({});

export const MotionZipViraComando: React.FC<ZipViraComandoProps> = ({
  durF, transparent, impactFrame, fadeInF, fadeOutF,
  zonaX, zonaY, zonaW, zonaH, cx, cy,
  pacoteW, entraDeX, entraF, pulsoDeX, pulsoRicocheteF,
  colapsaF, colapsaDurF, aberturaPx,
  fileteW, fileteH, camaH, cresceF, cresceDX, baseF, cursorW, cursorH,
  acendeF, acendeDurF, saiF, saiDX,
  corpoOp, corFilete, corRoda, corRecusa, corPulso,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrada = interpolate(frame, [0, fadeInF], [0.2, 1], clamp);

  const fade = interpolate(frame, [durF - fadeOutF, durF - 3], [1, 0], clamp);
  const vida = entrada * fade;

  const impPousa = useImpact(frame, fps, entraF, { shake: 2.0, flashDur: 4, pulse: 0.05 });
  const imp = useImpact(frame, fps, impactFrame, { shake: 2.2, flashDur: 6, pulse: 0.10 });
  const colapsaFimF = colapsaF + colapsaDurF;
  const impPlano = useImpact(frame, fps, colapsaFimF, { shake: 1.6, flashDur: 4, pulse: 0.06 });
  const impRoda = useImpact(frame, fps, acendeF, { shake: 2.0, flashDur: 6, pulse: 0.09 });
  const shakeX = impPousa.shakeX + imp.shakeX + impPlano.shakeX + impRoda.shakeX;
  const shakeY = impPousa.shakeY + imp.shakeY + impPlano.shakeY + impRoda.shakeY;

  const pacoteH = pacoteW / PACOTE.razao;

  const m = Math.min(pacoteW, pacoteH) * 0.1;
  const ax = -pacoteW / 2 + m, ay = pacoteH / 2 - m;
  const bx = pacoteW / 2 - m, by = -pacoteH / 2 + m;
  const L = Math.hypot(bx - ax, by - ay);
  const ux = (bx - ax) / L, uy = (by - ay) / L;
  const nx = -uy, ny = ux;

  const entraP = interpolate(frame, [0, entraF], [0, 1], { ...clamp, easing: OUT });
  const caixaX = interpolate(entraP, [0, 1], [entraDeX, cx], clamp);
  const velEntra = interpolate(frame, [0, entraF - 1, entraF], [1, 1, 0], clamp);
  const blurEntra = Math.min(9, velEntra * Math.abs(cx - caixaX) * 0.06);

  const opCaixa = interpolate(caixaX - pacoteW / 2, [zonaX + 6, zonaX + 52], [0, 1], clamp);

  const lacreT = interpolate(frame, [impactFrame - 7, impactFrame], [0, 1], { ...clamp, easing: OUT });
  const lacreOp = interpolate(frame, [impactFrame - 8, impactFrame - 6, impactFrame, impactFrame + 5],
    [0, 0.9, 0.9, 0], clamp);
  const lacreSeg = 0.17;
  const lacreA = Math.max(0, lacreT - lacreSeg);
  const corDentes = frame >= impactFrame && frame < impactFrame + 3 ? corRecusa : corFilete;

  const bordaEsq = cx - pacoteW / 2;
  const pulsoIda = interpolate(frame, [impactFrame - 9, impactFrame], [pulsoDeX, bordaEsq], { ...clamp, easing: SUCK });
  const pulsoVolta = interpolate(frame, [impactFrame, impactFrame + pulsoRicocheteF],
    [bordaEsq, bordaEsq - 84], { ...clamp, easing: OUT });
  const pulsoX = frame < impactFrame ? pulsoIda : pulsoVolta;
  const pulsoOp = frame < impactFrame
    ? interpolate(frame, [impactFrame - 10, impactFrame - 7], [0, 1], clamp)
    : interpolate(frame, [impactFrame, impactFrame + pulsoRicocheteF], [1, 0], clamp);

  const rastro = Math.max(0, Math.min(56, pulsoX - (zonaX + 18)));

  const col = interpolate(frame, [colapsaF, colapsaFimF], [0, 1], { ...clamp, easing: SUCK });
  const sep = aberturaPx * interpolate(frame, [colapsaF, colapsaF + 5], [0, 1], { ...clamp, easing: OUT });
  const opMetades = interpolate(col, [0, 0.55, 1], [1, 0.75, 0], clamp);
  const blurCol = col > 0 && col < 1 ? 9 * Math.sin(col * Math.PI) : 0;

  const cresceu = interpolate(frame, [cresceF, cresceF + 7], [0, 1], { ...clamp, easing: OUT });
  const filW = fileteW + cresceDX * cresceu;
  const filNasce = interpolate(frame, [colapsaF + colapsaDurF * 0.45, colapsaFimF], [0, 1], { ...clamp, easing: OUT });
  const filX0 = cx - fileteW / 2;
  const filX1 = filX0 + filW * filNasce;

  const margem = 24;
  const camaHatual = interpolate(col, [0, 1], [pacoteH, camaH], clamp);
  const camaXa = interpolate(col, [0, 1], [cx - pacoteW / 2, filX0 - margem], clamp);
  const camaXb = interpolate(col, [0, 1], [cx + pacoteW / 2, filX1 + margem], clamp);
  const camaWatual = Math.max(1, camaXb - camaXa);
  const camaOp = interpolate(col, [0, 0.35], [0, corpoOp], clamp);

  const varre = interpolate(frame, [acendeF, acendeF + acendeDurF], [0, 1], { ...clamp, easing: OUT });
  const rodando = frame >= acendeF;

  const sai = interpolate(frame, [saiF, saiF + 7], [0, 1], { ...clamp, easing: OUT });
  const saiX = saiDX * sai;

  const blurSai = sai > 0 ? 6 * sai : 0;
  const saiEstica = `translate(${cx} ${cy}) scale(${1 + 0.75 * sai} ${1 - 0.32 * sai}) translate(${-cx} ${-cy})`;

  const linhaViva = filNasce > 0.005;
  const cursorLigado = frame >= baseF && (rodando || frame % 15 < 8);
  const corAtual = rodando ? corRoda : corFilete;

  const clipZona = "zvc-zona";
  const clipA = "zvc-metade-a";
  const clipB = "zvc-metade-b";
  const E = 900;
  const p1x = ax - ux * E, p1y = ay - uy * E;
  const p2x = bx + ux * E, p2y = by + uy * E;
  const polyA = (dx: number, dy: number) =>
    `${p1x + dx},${p1y + dy} ${p2x + dx},${p2y + dy} ` +
    `${p2x + nx * E + dx},${p2y + ny * E + dy} ${p1x + nx * E + dx},${p1y + ny * E + dy}`;
  const polyB = (dx: number, dy: number) =>
    `${p1x + dx},${p1y + dy} ${p2x + dx},${p2y + dy} ` +
    `${p2x - nx * E + dx},${p2y - ny * E + dy} ${p1x - nx * E + dx},${p1y - ny * E + dy}`;

  return (
    <AbsoluteFill style={{ background: transparent ? "transparent" : KIN.bg }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080"
           style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <clipPath id={clipZona}>
            <rect x={zonaX} y={zonaY} width={zonaW} height={zonaH} />
          </clipPath>
          <clipPath id={clipA}>
            <polygon points={polyA(nx * sep, ny * sep)} />
          </clipPath>
          <clipPath id={clipB}>
            <polygon points={polyB(-nx * sep, -ny * sep)} />
          </clipPath>
          <linearGradient id="zvc-varre" x1="0" x2="1">
            <stop offset="0" stopColor={corRoda} stopOpacity="0" />
            <stop offset="0.5" stopColor={corRoda} stopOpacity="0.9" />
            <stop offset="1" stopColor={corRoda} stopOpacity="0" />
          </linearGradient>
          <filter id="zvc-feather" x="-30%" y="-60%" width="160%" height="220%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>

        <g clipPath={`url(#${clipZona})`} opacity={vida}>
          <g transform={`translate(${shakeX} ${shakeY})`}>

            {pulsoOp > 0.01 && (
              <g opacity={pulsoOp}>
                <line x1={pulsoX - rastro - 4} y1={cy} x2={pulsoX - 8} y2={cy}
                      stroke={KIN.bg} strokeWidth={12} strokeOpacity={0.8} strokeLinecap="round" />
                <line x1={pulsoX - rastro} y1={cy} x2={pulsoX - 10} y2={cy}
                      stroke={corPulso} strokeWidth={4} strokeLinecap="round" />
                <path d={`M${pulsoX - 26} ${cy - 7} L${pulsoX} ${cy} L${pulsoX - 26} ${cy + 7} Z`}
                      fill={corPulso} stroke={KIN.bg} strokeWidth={1.5} strokeLinejoin="round" />
              </g>
            )}

            {camaOp > 0.01 && (
              <g style={{ filter: blurCol > 0.3 ? `blur(${blurCol}px)` : undefined }}
                 transform={`translate(${saiX} 0) ${saiEstica}`}>
                <rect x={camaXa} y={cy - camaHatual / 2}
                      width={camaWatual} height={camaHatual} rx={Math.min(14, camaHatual / 2)}
                      fill={KIN.bg} opacity={camaOp * 0.55} filter="url(#zvc-feather)" />
                <rect x={camaXa} y={cy - camaHatual / 2}
                      width={camaWatual} height={camaHatual} rx={Math.min(14, camaHatual / 2)}
                      fill={KIN.bg} opacity={camaOp} />
              </g>
            )}

            {opMetades * opCaixa > 0.005 && (
              <g style={{ filter: (blurEntra + blurCol) > 0.3 ? `blur(${blurEntra + blurCol}px)` : undefined }}>
                <g transform={`translate(${caixaX} ${cy}) scale(${(1 + imp.pulse + impPousa.pulse)} ${(1 + imp.pulse + impPousa.pulse) * (1 - col)})`}>
                  <g clipPath={`url(#${clipA})`}>
                    <g transform={`translate(${nx * sep} ${ny * sep})`}>
                      <PacoteZip w={pacoteW} h={pacoteH} cor={corFilete} corDentes={corDentes} op={opMetades * opCaixa} />
                    </g>
                  </g>
                  <g clipPath={`url(#${clipB})`}>
                    <g transform={`translate(${-nx * sep} ${-ny * sep})`}>
                      <PacoteZip w={pacoteW} h={pacoteH} cor={corFilete} corDentes={corDentes} op={opMetades * opCaixa} />
                    </g>
                  </g>
                  {lacreOp > 0.02 && col < 0.02 && (
                    <line x1={ax + (bx - ax) * lacreA} y1={ay + (by - ay) * lacreA}
                          x2={ax + (bx - ax) * lacreT} y2={ay + (by - ay) * lacreT}
                          stroke={corDentes} strokeWidth={4} strokeLinecap="round"
                          opacity={lacreOp} />
                  )}
                </g>
              </g>
            )}

            {linhaViva && (
              <g transform={`translate(${saiX} 0) ${saiEstica}`}
                 style={{ filter: blurSai > 0.3 ? `blur(${blurSai}px)` : undefined }}>
                {frame >= baseF && (
                  <line x1={filX0} y1={cy + camaH * 0.28} x2={filX1} y2={cy + camaH * 0.28}
                        stroke={corAtual} strokeWidth={2} strokeOpacity={0.3} strokeLinecap="round" />
                )}
                <line x1={filX0} y1={cy} x2={filX1} y2={cy}
                      stroke={corFilete} strokeWidth={fileteH} strokeLinecap="round" />
                {rodando && (
                  <>
                    <line x1={filX0} y1={cy} x2={filX0 + (filX1 - filX0) * varre} y2={cy}
                          stroke={corRoda} strokeWidth={fileteH} strokeLinecap="round" />
                    {varre < 1 && (
                      <rect x={filX0 + (filX1 - filX0) * varre - 46} y={cy - camaH / 2}
                            width={92} height={camaH} fill="url(#zvc-varre)" />
                    )}
                  </>
                )}
                {cursorLigado && (
                  <rect x={filX0 - 2} y={cy - cursorH / 2} width={cursorW} height={cursorH}
                        rx={1.5} fill={corAtual} />
                )}
              </g>
            )}
          </g>
        </g>
      </svg>

      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        pointerEvents: "none", mixBlendMode: "screen", opacity: imp.flash * vida * 0.8,
        background: `radial-gradient(24% 34% at ${((cx - zonaX) / zonaW) * 100}% ` +
          `${((cy - zonaY) / zonaH) * 100}%, ${corPulso}, transparent 70%)`,
      }} />
      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        pointerEvents: "none", mixBlendMode: "screen", opacity: (frame === colapsaFimF ? 0.26 : 0) * vida,
        background: `radial-gradient(30% 26% at ${((cx - zonaX) / zonaW) * 100}% ` +
          `${((cy - zonaY) / zonaH) * 100}%, #FFFFFF, transparent 72%)`,
      }} />
      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        pointerEvents: "none", mixBlendMode: "screen", opacity: impRoda.flash * vida * 0.75,
        background: `radial-gradient(22% 17% at ${((cx - zonaX) / zonaW) * 100}% ` +
          `${((cy - zonaY) / zonaH) * 100}%, ${corRoda}, transparent 72%)`,
      }} />

      <div style={{
        position: "absolute", left: zonaX, top: zonaY, width: zonaW, height: zonaH,
        overflow: "hidden", pointerEvents: "none", opacity: vida,
      }}>
        <div style={{ position: "absolute", left: bordaEsq - zonaX, top: cy - zonaY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={impactFrame}
                    colors={[corPulso, corRecusa]} count={8} spread={46} />
        </div>
        <div style={{ position: "absolute", left: cx - zonaX, top: cy - zonaY, width: 0, height: 0 }}>
          <Ricochet frame={frame} fps={fps} impactFrame={acendeF}
                    colors={[corRoda, corFilete]} count={8} spread={52} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

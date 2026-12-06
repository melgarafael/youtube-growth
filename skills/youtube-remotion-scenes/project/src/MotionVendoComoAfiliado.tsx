import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { clamp, Flash, KIN, Ricochet, SUCK, useImpact, Vignette } from "./fx";
import { Rot } from "./kitB3";

export const vendoComoAfiliadoSchema = z.object({
  durF: z.number(),
  fProduto: z.number(),
  fVps: z.number(),
  fSoftware: z.number(),
  fLicenca: z.number(),
  fAfiliado: z.number(),
  fPeguei: z.number(),
  fExiste: z.number(),
  fValidado: z.number(),
  fVendendo: z.number(),
  fCrio: z.number(),
  fSolucoes: z.number(),
  fExigem: z.number(),
  fEncaixa: z.number(),
  fPrestadores: z.number(),
  fEmpresarios: z.number(),
  fEmpresas: z.number(),
  fAtraio: z.number(),
  fQuerem: z.number(),
  fInstalando: z.number(),
  fFim: z.number(),
  rotuloProduto: z.string(),
  rotuloVps: z.string(),
  rotuloSoftware: z.string(),
  rotuloLicenca: z.string(),
  rotuloAfiliado: z.string(),
  rotuloSolucoes: z.string(),
  rotuloPrestadores: z.string(),
  rotuloEmpresarios: z.string(),
});
export type VendoComoAfiliadoProps = z.infer<typeof vendoComoAfiliadoSchema>;

export const vendoComoAfiliadoDefaults: VendoComoAfiliadoProps = {
  durF: 604,
  fProduto: 26,
  fVps: 45,
  fSoftware: 76,
  fLicenca: 95,
  fAfiliado: 115,
  fPeguei: 145,
  fExiste: 190,
  fValidado: 208,
  fVendendo: 233,
  fCrio: 275,
  fSolucoes: 308,
  fExigem: 334,
  fEncaixa: 353,
  fPrestadores: 393,
  fEmpresarios: 421,
  fEmpresas: 435,
  fAtraio: 479,
  fQuerem: 503,
  fInstalando: 549,
  fFim: 576,
  rotuloProduto: "PRODUTO",
  rotuloVps: "VPS",
  rotuloSoftware: "SOFTWARE",
  rotuloLicenca: "LICENÇA",
  rotuloAfiliado: "AFILIADO",
  rotuloSolucoes: "SOLUÇÕES",
  rotuloPrestadores: "PRESTADORES",
  rotuloEmpresarios: "EMPRESÁRIOS",
};

const VX = 960, VY = 640, VW = 580, VH = 300;
const VT = VY - VH / 2;
const CARDS = [790, 960, 1130];
const CH = { x: 300, y: 215 };
const PX = 1640;
const IO = Easing.inOut(Easing.cubic);

const Pessoa: React.FC<{ x: number; y: number; s: number; cor: string }> = ({ x, y, s, cor }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-38} r={26} fill={`${cor}22`} stroke={cor} strokeWidth={5} />
    <path d="M -46 56 Q -46 0 0 0 Q 46 0 46 56 Z" fill={`${cor}22`} stroke={cor} strokeWidth={5}
          strokeLinejoin="round" />
  </g>
);

const Riscado: React.FC<{
  y: number; f: number; at: number; s: number; dim: number;
}> = ({ y, f, at, s, dim }) => {
  const r = interpolate(f, [at + 5, at + 12], [0, 1], clamp);
  const cor = r > 0.5 ? KIN.red : KIN.ink;
  return (
    <g transform={`translate(300 ${y}) scale(${s})`} opacity={1 - 0.55 * dim}>
      <rect x={-190} y={-62} width={380} height={124} rx={14} fill={`${cor}12`} stroke={cor} strokeWidth={4}
            strokeDasharray={r > 0.5 ? "14 10" : undefined} />
      {r > 0 ? (
        <line x1={-215} y1={50} x2={-215 + 430 * r} y2={50 - 100 * r} stroke={KIN.red} strokeWidth={8}
              strokeLinecap="round" />
      ) : null}
    </g>
  );
};

export const MotionVendoComoAfiliado: React.FC<VendoComoAfiliadoProps> = (p) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = (at: number, d = 10) =>
    spring({ frame: f - at, fps, config: { damping: d, mass: 0.5, stiffness: 200 } });
  const on = (at: number, d = 8) => interpolate(f, [at, at + d], [0, 1], clamp);

  const iVps = useImpact(f, fps, p.fVps, { shake: 2.6 });
  const iAfi = useImpact(f, fps, p.fAfiliado, { shake: 2.4 });
  const iEnc = useImpact(f, fps, p.fEncaixa + 6, { shake: 3 });
  const iFim = useImpact(f, fps, p.fFim, { shake: 4.2 });
  const sx = iVps.shakeX + iAfi.shakeX + iEnc.shakeX + iFim.shakeX;
  const sy = iVps.shakeY + iAfi.shakeY + iEnc.shakeY + iFim.shakeY;

  const vps = on(p.fVps, 5);
  const fim = f >= p.fFim;
  const vCor = fim ? KIN.green : vps > 0.5 ? KIN.gold : KIN.ink;
  const lift = Math.sin(Math.min(1, sp(p.fPeguei, 12)) * Math.PI) * -26;
  const vS = 1 + iVps.pulse * 0.4 + iFim.pulse * 0.4;
  const dim = on(p.fCrio, 14);
  const afi = f >= p.fAfiliado;
  const valid = sp(p.fValidado, 8);

  const card = (i: number) => {
    const born = p.fSolucoes + i * 9;
    const fly = interpolate(f, [born, born + 20], [0, 1], { ...clamp, easing: IO });
    const plug = interpolate(f, [p.fEncaixa + i * 3, p.fEncaixa + 6 + i * 3], [0, 1], { ...clamp, easing: SUCK });
    const hoverY = VT - 150 + Math.sin(f * 0.12 + i) * 6 * (1 - plug);
    const x = CH.x + 130 + (CARDS[i] - CH.x - 130) * fly;
    const y = CH.y + (hoverY - CH.y) * fly + plug * 74 - Math.sin(fly * Math.PI) * 60;
    const prong = interpolate(f, [p.fExigem + i * 4, p.fExigem + 10 + i * 4], [0, 1], clamp);
    return { born, x, y, s: 0.3 + 0.7 * fly, prong, plug };
  };

  const pessoas = [
    { at: p.fPrestadores, x: PX - 75, y: 250, cor: KIN.cyan },
    { at: p.fPrestadores + 6, x: PX + 75, y: 250, cor: KIN.cyan },
    { at: p.fEmpresarios, x: PX - 75, y: 560, cor: KIN.gold },
    { at: p.fEmpresarios + 6, x: PX + 75, y: 560, cor: KIN.gold },
  ];
  const pull = interpolate(f, [p.fAtraio + 6, p.fQuerem + 20], [0, 1], { ...clamp, easing: IO });
  const land = (i: number) =>
    interpolate(f, [p.fInstalando + i * 5, p.fInstalando + 16 + i * 5], [0, 1], { ...clamp, easing: SUCK });
  const MAG = { x: 1330, y: VT - 110 };

  return (
    <AbsoluteFill style={{ background: KIN.bg }}>
      <Vignette color={fim ? KIN.green : KIN.gold} />
      <svg viewBox="0 0 1920 1080" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="vcaGlow" filterUnits="userSpaceOnUse" x={-200} y={-200} width={2320} height={1480}>
            <feGaussianBlur stdDeviation={5} result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g transform={`translate(${sx} ${sy})`}>
          <g filter="url(#vcaGlow)">
            <g transform={`translate(${VX} ${VY + lift}) scale(${vS})`}>
              <rect x={-VW / 2} y={-VH / 2} width={VW} height={VH} rx={20} fill={`${vCor}10`} stroke={vCor}
                    strokeWidth={6} />
              {CARDS.map((cx, i) => (
                <rect key={i} x={cx - VX - 30} y={-VH / 2 - 6} width={60} height={22} rx={5} fill={KIN.bg}
                      stroke={vCor} strokeWidth={4} />
              ))}
              {[0, 1, 2, 3].map((i) => (
                <circle key={i} cx={-VW / 2 + 40 + i * 26} cy={VH / 2 - 34} r={7} fill={vCor}
                        opacity={Math.sin(f * 0.19 + i * 1.9) > 0 ? 1 : 0.25} />
              ))}
              <line x1={-VW / 2 + 30} y1={-VH / 2 + 84} x2={VW / 2 - 30} y2={-VH / 2 + 84} stroke={vCor}
                    strokeWidth={3} opacity={0.3} />
              {f >= p.fPeguei && f < p.fExiste ? (
                <path d={`M ${-VW / 2 - 24} ${-VH / 2 + 30} L ${-VW / 2 - 24} ${-VH / 2 - 24} L ${-VW / 2 + 30} ${-VH / 2 - 24}
                          M ${VW / 2 + 24} ${VH / 2 - 30} L ${VW / 2 + 24} ${VH / 2 + 24} L ${VW / 2 - 30} ${VH / 2 + 24}`}
                      fill="none" stroke={KIN.paper} strokeWidth={5} strokeLinecap="round" opacity={on(p.fPeguei, 5)} />
              ) : null}
              {f >= p.fExiste && f < p.fExiste + 18 ? (
                <line x1={-VW / 2 + VW * ((f - p.fExiste) / 18)} y1={-VH / 2} x2={-VW / 2 + VW * ((f - p.fExiste) / 18)}
                      y2={VH / 2} stroke={KIN.paper} strokeWidth={5} opacity={0.8} />
              ) : null}
              {f >= p.fValidado ? (
                <g transform={`translate(${VW / 2 - 6} ${VH / 2 - 6}) scale(${valid})`}>
                  <circle r={40} fill={KIN.bg} stroke={KIN.green} strokeWidth={5} />
                  <path d="M -18 0 L -5 14 L 20 -14" fill="none" stroke={KIN.green} strokeWidth={7}
                        strokeLinecap="round" strokeLinejoin="round" />
                </g>
              ) : null}
            </g>

            {f >= p.fSoftware ? <Riscado y={560} f={f} at={p.fSoftware} s={sp(p.fSoftware)} dim={dim} /> : null}
            {f >= p.fLicenca ? <Riscado y={730} f={f} at={p.fLicenca} s={sp(p.fLicenca)} dim={dim} /> : null}

            <g transform={`translate(${VX} 900) scale(${afi ? 0.9 + 0.1 * sp(p.fAfiliado, 7) + iAfi.pulse : 0.9})`}>
              <rect x={-210} y={-48} width={420} height={96} rx={48} fill={afi ? `${KIN.green}1F` : "none"}
                    stroke={afi ? KIN.green : KIN.grid} strokeWidth={5} />
            </g>
            <line x1={VX} y1={VY + VH / 2} x2={VX} y2={852} stroke={afi ? KIN.green : KIN.grid} strokeWidth={4}
                  strokeDasharray="6 10" />
            {f >= p.fVendendo
              ? [0, 1, 2].map((i) => {
                  const t = ((f - p.fVendendo) * 0.03 + i / 3) % 1;
                  return <circle key={i} cx={VX} cy={VY + VH / 2 + (852 - VY - VH / 2) * t} r={10} fill={KIN.green}
                                 opacity={Math.sin(t * Math.PI)} />;
                })
              : null}

            {f >= p.fCrio ? (
              <g transform={`translate(${CH.x} ${CH.y}) scale(${sp(p.fCrio)})`}>
                <rect x={-170} y={-105} width={340} height={210} rx={18} fill={`${KIN.gold}10`} stroke={KIN.gold}
                      strokeWidth={5} />
                <path d="M -24 -38 L 44 0 L -24 38 Z" fill={`${KIN.gold}55`} stroke={KIN.gold} strokeWidth={5}
                      strokeLinejoin="round" transform={`scale(${1 + 0.06 * Math.sin(f * 0.2)})`} />
                <line x1={-140} y1={78} x2={-140 + 280 * ((f * 0.01) % 1)} y2={78} stroke={KIN.red} strokeWidth={6}
                      strokeLinecap="round" />
              </g>
            ) : null}

            {CARDS.map((_, i) => {
              const c = card(i);
              if (f < c.born) return null;
              const cc = c.plug >= 1 ? KIN.green : KIN.cyan;
              return (
                <g key={i} transform={`translate(${c.x} ${c.y}) scale(${c.s})`}>
                  <rect x={-22} y={42} width={44} height={8 + 26 * c.prong} rx={4} fill={`${cc}33`} stroke={cc}
                        strokeWidth={4} />
                  <rect x={-72} y={-46} width={144} height={92} rx={12} fill={KIN.bg} stroke={cc} strokeWidth={5} />
                  <circle cx={-40} cy={-14} r={12} fill="none" stroke={cc} strokeWidth={4} />
                  <line x1={-16} y1={-14} x2={46} y2={-14} stroke={cc} strokeWidth={4} strokeLinecap="round" />
                  <line x1={-50} y1={18} x2={30 - i * 14} y2={18} stroke={cc} strokeWidth={4} strokeLinecap="round"
                        opacity={0.6} />
                </g>
              );
            })}

            {f >= p.fAtraio ? (
              <g transform={`translate(${MAG.x} ${MAG.y}) scale(${sp(p.fAtraio, 8)})`}>
                <path d="M 50 -50 L 0 -50 A 50 50 0 0 0 0 50 L 50 50 L 50 22 L 0 22 A 22 22 0 0 1 0 -22 L 50 -22 Z"
                      fill={`${KIN.red}33`} stroke={KIN.red} strokeWidth={5} strokeLinejoin="round" />
                <path d="M 30 -50 L 30 -22 M 30 22 L 30 50" stroke={KIN.paper} strokeWidth={5} />
                {[0, 1, 2].map((i) => {
                  const t = ((f * 0.04 + i / 3) % 1);
                  return <path key={i} d={`M ${200 - t * 130} -${60 - t * 20} Q ${170 - t * 130} 0 ${200 - t * 130} ${60 - t * 20}`}
                               fill="none" stroke={KIN.paper} strokeWidth={4} strokeLinecap="round"
                               opacity={Math.sin(t * Math.PI) * 0.7} />;
                })}
              </g>
            ) : null}

            {pessoas.map((q, i) => {
              if (f < q.at) return null;
              const l = land(i);
              const mx = MAG.x + 150 + (i % 2) * 90, my = MAG.y + (i < 2 ? -60 : 70);
              const tx = VX - 150 + i * 100, ty = VY + 78;
              const x = q.x + (mx - q.x) * pull + (tx - mx) * l;
              const y = q.y + (my - q.y) * pull + (ty - my) * l + Math.sin(f * 0.13 + i) * 5 * (1 - l);
              const s = sp(q.at) * (1 - 0.25 * pull - 0.22 * l);
              return <Pessoa key={i} x={x} y={y} s={s} cor={fim ? KIN.green : q.cor} />;
            })}

            {f >= p.fEmpresas ? (
              <g transform={`translate(${PX} 860) scale(${sp(p.fEmpresas)})`} opacity={1 - 0.6 * pull}>
                <path d="M -110 60 L -110 -10 L -40 -10 L -40 60 Z M -92 14 L -58 14 M -92 38 L -58 38" fill="none"
                      stroke={KIN.gold} strokeWidth={4} strokeLinejoin="round" />
                <path d="M 10 60 L 10 -70 L 110 -70 L 110 60 Z M 32 -44 L 88 -44 M 32 -16 L 88 -16 M 32 12 L 88 12 M 32 40 L 88 40"
                      fill="none" stroke={KIN.gold} strokeWidth={4} strokeLinejoin="round" />
                <line x1={-140} y1={60} x2={140} y2={60} stroke={KIN.gold} strokeWidth={4} strokeLinecap="round" />
              </g>
            ) : null}
          </g>

          <Rot t={p.rotuloProduto} x={VX} y={VY - 108 + lift} fs={38} anchor="middle" fill={KIN.paper}
               o={on(p.fProduto)} />
          <Rot t={p.rotuloVps} x={VX} y={VY - 14 + lift} fs={110} anchor="middle" fill={vCor} o={on(p.fVps, 4)} />
          <Rot t={p.rotuloSoftware} x={300} y={560} fs={42} anchor="middle" fill={KIN.paper}
               o={on(p.fSoftware, 5) * (1 - 0.55 * dim)} />
          <Rot t={p.rotuloLicenca} x={300} y={730} fs={42} anchor="middle" fill={KIN.paper}
               o={on(p.fLicenca, 5) * (1 - 0.55 * dim)} />
          <Rot t={p.rotuloAfiliado} x={VX} y={900} fs={46} anchor="middle" fill={KIN.green}
               o={on(p.fAfiliado, 4)} />
          <Rot t={p.rotuloSolucoes} x={VX} y={VT - 250} fs={42} anchor="middle" fill={KIN.cyan}
               o={on(p.fSolucoes + 14)} />
          <Rot t={p.rotuloPrestadores} x={PX} y={352} fs={36} anchor="middle" fill={KIN.cyan}
               o={on(p.fPrestadores + 3) * (1 - pull)} />
          <Rot t={p.rotuloEmpresarios} x={PX} y={662} fs={36} anchor="middle" fill={KIN.gold}
               o={on(p.fEmpresarios + 3) * (1 - pull)} />
        </g>
      </svg>

      {fim ? (
        <div style={{ position: "absolute", left: VX, top: VY, width: 0, height: 0 }}>
          <Ricochet frame={f} fps={fps} impactFrame={p.fFim} colors={[KIN.green, KIN.gold]} count={16} spread={260} />
        </div>
      ) : null}
      {iVps.flash > 0.004 ? <Flash opacity={iVps.flash * 0.6} color={KIN.gold} at="50% 59%" /> : null}
      {iAfi.flash > 0.004 ? <Flash opacity={iAfi.flash * 0.5} color={KIN.green} at="50% 83%" /> : null}
      {iEnc.flash > 0.004 ? <Flash opacity={iEnc.flash * 0.5} color={KIN.green} at="50% 45%" /> : null}
      {iFim.flash > 0.004 ? <Flash opacity={iFim.flash * 0.8} color={KIN.green} at="50% 59%" /> : null}
    </AbsoluteFill>
  );
};

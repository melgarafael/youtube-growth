import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, GlowDefs, KIN, OUT, PISO } from "./fx";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

const VAZIO = "#4A2F33";
const VAZIO_BORDA = "#8C5A60";
const TRILHO = "#5B6678";

const batidaSchema = z.object({

  at: z.number(),

  label: z.string(),

  cor: z.string().optional(),

  nota: z.string().optional(),
});

export const cadenciaSchema = z.object({
  titulo: z.string().default("SILÊNCIO DETECTADO"),
  batidas: z.array(batidaSchema).default([
    { at: 42, label: "+2h", cor: KIN.green },
    { at: 128, label: "+24h", cor: KIN.cyan, nota: "nova estratégia" },
  ]),

  respondeFrame: z.number().default(186),
  durF: z.number().default(222),
  transparent: z.boolean().optional(),

  anchor: z.enum(["center", "bottom", "top"]).default("bottom"),
});
type Props = z.infer<typeof cadenciaSchema>;

export const MotionCadenciaVolta: React.FC<Props> = ({
  titulo, batidas, respondeFrame, durF, transparent, anchor,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const noTopo = anchor === "top";
  const naBase = anchor !== "center";

  const op = interpolate(frame, [1, 9, durF - 12, durF - 2], [0, 1, 1, 0], clamp);

  const S = naBase ? 1.05 : 1;

  const VW = 1640, VH = 344 * S;
  const TRACK_Y = 208 * S;
  const X0 = 70 * S, X1 = VW - 70 * S;

  const HEAD_END = Math.max(respondeFrame > 0 ? respondeFrame : durF - 16, 1);
  const headT = interpolate(frame, [8, HEAD_END], [0, 1], clamp);
  const headX = X0 + (X1 - X0) * headT;
  const xOf = (f: number) => X0 + (X1 - X0) * interpolate(f, [8, HEAD_END], [0, 1], clamp);

  const ordenadas = [...batidas].sort((a, b) => a.at - b.at);

  const LBL_FS = 34 * S;
  const NOTA_FS = Math.max(20 * S, PISO);
  const PAD = 24 * S, GAP_LBL = 22 * S, ROW_STEP = 40 * S;

  const larg = (s: string, fs: number, ls: number) => s.length * (fs * 0.6 + ls);

  const rowRight = [-Infinity, -Infinity];
  const estouraram: string[] = [];
  const caixas = ordenadas.map((b) => {
    const w = larg(b.label, LBL_FS, 1.5 * S);
    const dir = VW - PAD - w;
    const alvo = Math.max(PAD, Math.min(xOf(b.at) - w / 2, dir));
    const cabe = (r: number) => alvo >= rowRight[r] + GAP_LBL;

    const row = cabe(0) ? 0 : cabe(1) ? 1 : rowRight[0] <= rowRight[1] ? 0 : 1;
    let left = cabe(row) ? alvo : rowRight[row] + GAP_LBL;
    if (left > dir) { left = dir; estouraram.push(b.label); }
    rowRight[row] = left + w;

    const wN = b.nota ? larg(b.nota, NOTA_FS, 1.2 * S) : 0;
    const leftN = Math.max(PAD, Math.min(xOf(b.at) - wN / 2, VW - PAD - wN));
    return { left, leftN, row };
  });

  if (frame === 0 && estouraram.length) {

    console.warn(`[MotionCadenciaVolta] sem largura para: ${estouraram.join(" | ")} — encurtar no EDL.`);
  }

  const ultima = ordenadas.filter((b) => frame >= b.at).slice(-1)[0];
  const silencioX0 = ultima ? xOf(ultima.at) : X0;
  const silencioW = Math.max(0, headX - silencioX0);

  const respira = 0.72 + 0.12 * Math.sin(frame * 0.14);

  const respondeu = respondeFrame > 0 && frame >= respondeFrame;

  return (
    <AbsoluteFill style={{
      background: transparent ? "transparent" : KIN.bg, overflow: "hidden",
      justifyContent: noTopo ? "flex-start" : naBase ? "flex-end" : "center", alignItems: "center",

      paddingTop: noTopo ? 104 : 0,
      paddingBottom: naBase && !noTopo ? 64 : 0,
    }}>
      {transparent ? (
        <AbsoluteFill style={{
          background: noTopo
            ? "linear-gradient(to bottom, rgba(7,9,14,0.92) 0%, rgba(7,9,14,0.86) 24%, rgba(7,9,14,0.55) 36%, rgba(7,9,14,0) 46%)"
            : "linear-gradient(to top, rgba(7,9,14,0.92) 0%, rgba(7,9,14,0.86) 28%, rgba(7,9,14,0.58) 40%, rgba(7,9,14,0) 52%)",
          pointerEvents: "none",
        }} />
      ) : null}

      <div style={{ position: "relative", opacity: op }}>
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ overflow: "visible" }}>
          <defs>
            <GlowDefs id="cv-glow" std={5 * S} />
            <GlowDefs id="cv-glow-s" std={2.2 * S} />
            <pattern id="cv-hatch" width={12 * S} height={12 * S} patternUnits="userSpaceOnUse"
              patternTransform="rotate(38)">
              <rect width={12 * S} height={12 * S} fill={VAZIO} />
              <line x1={0} y1={0} x2={0} y2={12 * S} stroke={VAZIO_BORDA} strokeWidth={2 * S} opacity={0.5} />
            </pattern>
          </defs>

          <line x1={X0} y1={TRACK_Y} x2={X1} y2={TRACK_Y}
            stroke={TRILHO} strokeWidth={3 * S} opacity={0.55} />
          {Array.from({ length: 25 }, (_, i) => {
            const x = X0 + ((X1 - X0) / 24) * i;
            return <line key={i} x1={x} y1={TRACK_Y - 7 * S} x2={x} y2={TRACK_Y + 7 * S}
              stroke={TRILHO} strokeWidth={1.8 * S} opacity={0.3} />;
          })}

          {ordenadas.map((b, i) => {
            if (frame < b.at) return null;
            const de = i === 0 ? X0 : xOf(ordenadas[i - 1].at);
            const ate = xOf(b.at);

            return (
              <g key={`ok-${i}`}>
                <line x1={de} y1={TRACK_Y} x2={ate} y2={TRACK_Y}
                  stroke={b.cor ?? KIN.green} strokeWidth={26 * S} strokeLinecap="round" opacity={0.16} />
                <line x1={de} y1={TRACK_Y} x2={ate} y2={TRACK_Y}
                  stroke={b.cor ?? KIN.green} strokeWidth={11 * S} strokeLinecap="round" opacity={0.95} />
              </g>
            );
          })}

          {silencioW > 2 && !respondeu ? (
            <g opacity={respira}>
              <rect x={silencioX0} y={TRACK_Y - 26 * S} width={silencioW} height={52 * S}
                fill="url(#cv-hatch)" stroke={VAZIO_BORDA} strokeWidth={2.2 * S} rx={4 * S} />
              {silencioW > 120 * S ? (
                <text x={silencioX0 + silencioW / 2} y={TRACK_Y + 9 * S} textAnchor="middle"
                  fontFamily={SANS} fontWeight={800} fontSize={Math.max(26 * S, PISO)} fill="#E9C6C9"
                  letterSpacing={3 * S} opacity={0.9}>SILÊNCIO</text>
              ) : null}
            </g>
          ) : null}

          {ordenadas.map((b, i) => {
            const t = frame - b.at;
            if (t < -14) return null;
            const cor = b.cor ?? KIN.green;
            const x = xOf(b.at);

            const dive = spring({ frame: t + 12, fps, config: { damping: 13, mass: 0.5, stiffness: 240 } });
            const y = interpolate(dive, [0, 1], [-110 * S, 0]);
            const opSeta = interpolate(t, [-14, -8], [0, 1], clamp);

            const ring = interpolate(t, [0, 14], [0, 74 * S], { ...clamp, easing: OUT });
            const ringOp = interpolate(t, [0, 14], [0.85, 0], clamp);
            return (
              <g key={`b-${i}`} opacity={opSeta}>
                {t >= 0 ? (
                  <circle cx={x} cy={TRACK_Y} r={ring} fill="none" stroke={cor}
                    strokeWidth={3 * S} opacity={ringOp} />
                ) : null}
                <g transform={`translate(${x}, ${TRACK_Y + y})`}>
                  <line x1={0} y1={-96 * S} x2={0} y2={-16 * S} stroke={cor} strokeWidth={4 * S}
                    filter="url(#cv-glow-s)" />
                  <path d={`M ${-13 * S} ${-20 * S} L ${13 * S} ${-20 * S} L 0 0 Z`} fill={cor}
                    filter="url(#cv-glow)" />
                  <g transform={`translate(${-52 * S}, ${-152 * S})`} opacity={interpolate(t, [-2, 6], [0, 1], clamp)}>
                    <path d={`M ${8 * S} 0 H ${96 * S} A ${8 * S} ${8 * S} 0 0 1 ${104 * S} ${8 * S}
                              V ${36 * S} A ${8 * S} ${8 * S} 0 0 1 ${96 * S} ${44 * S}
                              H ${14 * S} L 0 ${54 * S} V ${8 * S} A ${8 * S} ${8 * S} 0 0 1 ${8 * S} 0 Z`}
                      fill={cor} stroke={cor} strokeWidth={2 * S} filter="url(#cv-glow-s)" />
                    <rect x={12 * S} y={13 * S} width={62 * S} height={5 * S} rx={2.5 * S} fill="#0B2A18" opacity={0.55} />
                    <rect x={12 * S} y={25 * S} width={40 * S} height={5 * S} rx={2.5 * S} fill="#0B2A18" opacity={0.4} />
                  </g>
                </g>
                <text x={caixas[i].left} y={TRACK_Y + 56 * S + caixas[i].row * ROW_STEP} textAnchor="start"
                  fontFamily={SANS} fontWeight={800}
                  fontSize={LBL_FS} fill={cor} letterSpacing={1.5 * S}
                  style={{ filter: `drop-shadow(0 ${2 * S}px ${8 * S}px rgba(0,0,0,0.95))` }}>{b.label}</text>
                {b.nota ? (
                  <text x={caixas[i].leftN} y={TRACK_Y + 86 * S + caixas[i].row * ROW_STEP} textAnchor="start"
                    fontFamily={SANS} fontWeight={600}
                    fontSize={NOTA_FS} fill="#9AA5B8" letterSpacing={1.2 * S}
                    opacity={interpolate(t, [6, 16], [0, 1], clamp)}>{b.nota}</text>
                ) : null}
              </g>
            );
          })}

          {respondeu ? (
            <>
              <line x1={xOf(ordenadas[ordenadas.length - 1].at)} y1={TRACK_Y} x2={headX} y2={TRACK_Y}
                stroke={KIN.green} strokeWidth={11 * S} strokeLinecap="round" opacity={0.92} />
              <line x1={headX} y1={TRACK_Y - 96 * S} x2={headX} y2={TRACK_Y}
                stroke="#EFF2F6" strokeWidth={3 * S} opacity={0.8} strokeLinecap="round" />
              <circle cx={headX} cy={TRACK_Y} r={11 * S} fill="#EFF2F6" filter="url(#cv-glow-s)" />
            </>
          ) : null}
          {respondeu ? (
            <g transform={`translate(${headX - 56 * S}, ${TRACK_Y - 150 * S})`}
              opacity={interpolate(frame - respondeFrame, [0, 6], [0, 1], clamp)}>
              <g transform={`scale(${interpolate(
                spring({ frame: frame - respondeFrame, fps, config: { damping: 11, mass: 0.5, stiffness: 220 } }),
                [0, 0.6, 1], [0.4, 1.12, 1], clamp)})`}>
                <path d={`M 0 0 H ${112 * S} A ${9 * S} ${9 * S} 0 0 1 ${121 * S} ${9 * S}
                          V ${40 * S} A ${9 * S} ${9 * S} 0 0 1 ${112 * S} ${49 * S}
                          H ${9 * S} A ${9 * S} ${9 * S} 0 0 1 0 ${40 * S} Z`}
                  fill="#EFF2F6" stroke="#EFF2F6" strokeWidth={2 * S} filter="url(#cv-glow-s)" />
                <rect x={14 * S} y={15 * S} width={72 * S} height={6 * S} rx={3 * S} fill="#2A3340" opacity={0.7} />
                <rect x={14 * S} y={29 * S} width={48 * S} height={6 * S} rx={3 * S} fill="#2A3340" opacity={0.5} />
              </g>
            </g>
          ) : null}
        </svg>

        <div style={{
          position: "absolute", left: 70 * S, top: 4 * S,
          fontFamily: SANS, fontWeight: 800, fontSize: Math.max(26 * S, PISO), letterSpacing: 3 * S,
          color: respondeu ? KIN.green : "#C9D1DE",
          opacity: 0.42 + 0.58 * Math.max(0, ...ordenadas.map((b) =>
            interpolate(frame - b.at, [-3, 2, 20], [0, 1, 0], clamp))),
          textShadow: "0 3px 12px rgba(0,0,0,0.95)",
        }}>
          {respondeu ? "ELE RESPONDEU" : titulo}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const cadenciaDefaults: Props = {
  titulo: "SILÊNCIO DETECTADO",
  batidas: [
    { at: 42, label: "+2h", cor: KIN.green },
    { at: 128, label: "+24h", cor: KIN.cyan, nota: "nova estratégia" },
  ],
  respondeFrame: 186,
  durF: 222,
  anchor: "bottom",
};

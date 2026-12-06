import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { loadFont } from "@remotion/google-fonts/Inter";
import { clamp, KIN, OUT } from "./fx";
import {
  alturaCartao, BORDA, Cartao, Carimbo, CORPO, corpoDoCarimbo, Faixa, GAP_CARTAO, GAP_SLOT,
  MARGEM, PAD_X, SLOT,
} from "./pilha";

const SANS = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;

export const hudListaSchema = z.object({
  mode: z.enum(["check", "acumula"]).default("check"),
  title: z.string().default("O QUE ELE TEM"),
  items: z.array(z.object({ at: z.number(), label: z.string() })).default([
    { at: 0, label: "TIMELINE DO ATENDIMENTO" },
    { at: 60, label: "ROTEADOR MULTI-AGENTE" },
    { at: 120, label: "FLUXO DE FOLLOW-UP" },
  ]),
  color: z.string().default(KIN.gold),
  side: z.enum(["left", "right"]).default("left"),
  width: z.number().default(392),
  showCount: z.boolean().default(true),
  finalLabel: z.string().default(""),

  glyph: z.string().default("✓"),

  finalAt: z.number().optional(),
  durF: z.number().default(600),

  top: z.number().optional(),

  kit: z.boolean().optional(),

  opaco: z.boolean().optional(),
});
type Props = z.infer<typeof hudListaSchema>;

export const HudLista: React.FC<Props> = ({
  mode, title, items, color, side, width, showCount, finalLabel, glyph, finalAt, durF, top, kit,
  opaco,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const acumula = mode === "acumula";

  const ultimo = items.reduce<{ i: number; d: number } | null>((best, it, i) => {
    const d = frame - it.at;
    return d >= 0 && (!best || d < best.d) ? { i, d } : best;
  }, null);
  const brilho = ultimo ? interpolate(ultimo.d, [0, 6, 40], [0.55, 1, 0], clamp) : 0;
  const feitos = items.filter((it) => frame >= it.at).length;
  const carimboAt = finalAt ?? (items.length ? items[items.length - 1].at : 0);
  const completo = feitos === items.length && items.length > 0 && frame >= carimboAt;

  const fimAt = items.length ? items[items.length - 1].at : 0;
  const fim = interpolate(frame - fimAt, [0, 10], [0, 1], { ...clamp, easing: OUT });

  const pop = interpolate(
    spring({ frame: frame - (ultimo ? items[ultimo.i].at : -999), fps,
      config: { damping: 11, mass: 0.5, stiffness: 230 } }),

    [0, 0.45, 1], [0, 0.055, 0], clamp);

  const saiEm = durF - Math.min(4, Math.round(durF * 0.02));
  const saiDur = Math.min(18, Math.max(4, Math.round(durF * 0.04)));
  const vida =
    interpolate(frame, [0, 14], [0, 1], clamp) *
    interpolate(frame, [saiEm - saiDur, saiEm], [1, 0], clamp);

  const opacidade = kit || opaco ? vida : vida * (0.62 + brilho * 0.38);

  const visiveis = acumula ? items.filter((it) => frame >= it.at - 6) : items;

  if (kit) {
    const textoW = width - BORDA * 2 - PAD_X * 2 - SLOT - GAP_SLOT;
    return (
      <AbsoluteFill style={{ background: "transparent" }}>
        <div
          style={{
            position: "absolute", top: top ?? 62,
            left: side === "left" ? MARGEM : undefined,
            right: side === "right" ? MARGEM : undefined,
            width,
            opacity: Math.min(1, opacidade),
            transform: `scale(${1 + pop})`,
            transformOrigin: side === "left" ? "top left" : "top right",
            display: "flex", flexDirection: "column", gap: GAP_CARTAO,
          }}
        >
          <Faixa
            titulo={title} n={feitos} total={items.length} mostrarTotal={showCount}
            cor={color} fonte={SANS} pop={pop} largura={width}
          />
          {visiveis.map((it) => {
            const i = items.indexOf(it);
            const on = frame >= it.at;
            const ent = interpolate(frame - it.at, [0, 12], [0, 1], { ...clamp, easing: OUT });
            const flashItem = interpolate(frame - it.at, [0, 5, 30], [0, 1, 0], clamp);
            return (
              <Cartao
                key={`${i}-${it.label}`}
                label={it.label}
                glifo={on ? glyph : i + 1}
                cor={color}
                corpo={CORPO}
                largura={width}
                altura={alturaCartao(it.label, CORPO, textoW)}
                tom={on ? "vivo" : "fantasma"}
                fonte={SANS}
                luz={on ? 0.4 + flashItem * 0.6 : 0}
                style={{
                  opacity: acumula ? Math.max(0.05, ent) : 1,
                  transform: acumula ? `translateX(${(1 - ent) * (side === "left" ? -16 : 16)}px)` : undefined,
                }}
              />
            );
          })}
          {finalLabel && completo ? (
            <Carimbo
              texto={finalLabel} cor={color} fonte={SANS} largura={width}
              corpo={corpoDoCarimbo(finalLabel, width, 34)} luz={fim}
              style={{ transform: `scale(${1 + fim * 0.04})` }}
            />
          ) : null}
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ background: "transparent" }}>
      <div
        style={{
          position: "absolute", top: top ?? 62,
          left: side === "left" ? 72 : undefined,
          right: side === "right" ? 72 : undefined,
          width,
          opacity: Math.min(1, opacidade),
          transform: `scale(${1 + pop})`,
          transformOrigin: side === "left" ? "top left" : "top right",
          borderRadius: 18,

          background: "rgba(9,11,15,0.96)",
          border: `2px solid ${color}${completo ? "EE" : "70"}`,

          boxShadow: `0 16px 40px rgba(0,0,0,0.72), 0 0 ${11 + brilho * 15 + fim * 10}px ${color}44`,
          padding: "16px 18px 16px",
          backdropFilter: "blur(2px)",
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 12 }}>
          <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: 0.8, color: "#D6D2C6" }}>
            {title}
          </span>
          {showCount && (
            <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 38, lineHeight: 1, color,
              textShadow: `0 0 ${9 + brilho * 18}px ${color}88` }}>
              {feitos}<span style={{ opacity: 0.45, fontSize: 28 }}>/{items.length}</span>
            </span>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
          {visiveis.map((it) => {
            const i = items.indexOf(it);
            const on = frame >= it.at;

            const ent = interpolate(frame - it.at, [0, 12], [0, 1], { ...clamp, easing: OUT });
            const flashItem = interpolate(frame - it.at, [0, 5, 30], [0, 1, 0], clamp);
            return (
              <div
                key={`${i}-${it.label}`}
                style={{
                  display: "flex", alignItems: "center", gap: 11,
                  opacity: acumula ? Math.max(0.05, ent) : (on ? 1 : opaco ? 0.55 : 0.28),
                  transform: acumula ? `translateX(${(1 - ent) * -16}px)` : undefined,
                }}
              >
                <div
                  style={{
                    width: 36, height: 36, borderRadius: 8, flexShrink: 0,
                    border: `2px solid ${on ? color : opaco ? "#5B6472" : "#39404E"}`,
                    background: on ? `${color}26` : "transparent",
                    boxShadow: on ? `0 0 ${8 + flashItem * 16}px ${color}77` : undefined,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontFamily: SANS, fontWeight: 800, fontSize: 28,
                    color: on ? color : opaco ? "#5B6472" : "#39404E",
                  }}
                >
                  {on ? glyph : i + 1}
                </div>
                <span
                  style={{
                    fontFamily: SANS, fontWeight: on ? 800 : 600, fontSize: 28, letterSpacing: 0.1,
                    color: on ? "#fff" : opaco ? "#9AA3B2" : "#6C7382", lineHeight: 1.15,
                    textShadow: on ? `0 0 ${flashItem * 14}px ${color}` : undefined,
                  }}
                >
                  {it.label}
                </span>
              </div>
            );
          })}
        </div>

        {finalLabel && completo && (
          <div
            style={{
              marginTop: 13, padding: "7px 12px", borderRadius: 9,
              background: `${color}1F`, border: `1.6px solid ${color}`,
              fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: 0.6,
              color, textAlign: "center", transform: `scale(${1 + fim * 0.04})`,
              boxShadow: `0 0 ${fim * 22}px ${color}55`,
            }}
          >
            {finalLabel}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

export const hudListaDefaults: Props = {
  mode: "check",
  title: "O QUE ELE TEM",
  items: hudListaSchema.shape.items.parse(undefined),
  color: KIN.gold,
  side: "left",
  width: 392,
  showCount: true,
  finalLabel: "",
  glyph: "✓",
  durF: 600,
  kit: false,
};

export const calcHudLista = ({ props }: { props: Props }) => ({
  durationInFrames: Math.max(30, Math.round(props.durF ?? 600)),
});

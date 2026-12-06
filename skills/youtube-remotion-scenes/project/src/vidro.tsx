// vidro — linguagem visual padrão das cenas novas.
// UM acento, cartão de vidro líquido, DESLIZE no lugar de pancada, fundo com profundidade.
// Cores e fontes NÃO moram aqui: vêm de ./marca (os tokens do canal do usuário).
// Convive com fx.tsx (kinetic/pancada), que segue valendo para as cenas antigas: cena nova importa
// daqui. Doutrina e porquês em references/linguagem-vidro.md.
import React from "react";
import { AbsoluteFill, Easing, interpolate, random } from "remotion";
import { HtmlInCanvasMotionBlur } from "@remotion/motion-blur";
import { clamp } from "./fx";
import { CORES, FONTE_MONO, FONTE_SANS, comAlfa } from "./marca";

export const SANS = FONTE_SANS;
export const MONO = FONTE_MONO;

// Um acento só. `perigo` não é segunda cor de marca: aparece apenas para "o caminho errado".
export const VIDRO = CORES;

// ── Curvas: nada entra seco, nada quica ───────────────────────────────────────────────────────
export const DESLIZE = Easing.bezier(0.16, 1, 0.3, 1); // entra rápido e assenta longo, sem overshoot
export const SAIDA = Easing.bezier(0.7, 0, 0.84, 0); // sai acelerando, na MESMA direção em que entrou
export const PASSEIO = Easing.bezier(0.65, 0, 0.35, 1); // deslocamento dentro da cena

type Lado = "dir" | "esq" | "cima" | "baixo";
const EIXO: Record<Lado, [number, number]> = { dir: [1, 0], esq: [-1, 0], cima: [0, -1], baixo: [0, 1] };

// Entrada e saída por deslize. Entra vindo de `de`, e sai ATRAVESSANDO (continua o caminho) —
// é a continuidade de direção que faz ler como um movimento só, e não como aparece/some.
export function deslize(
  frame: number,
  o: { entra: number; sai?: number; dur?: number; durSai?: number; de?: Lado; dist?: number },
): React.CSSProperties {
  const { entra, sai, dur = 18, durSai = 10, de = "dir", dist = 140 } = o;
  const [ex, ey] = EIXO[de];
  const a = interpolate(frame - entra, [0, dur], [0, 1], { ...clamp, easing: DESLIZE });
  const b = sai === undefined ? 0 : interpolate(frame - sai, [0, durSai], [0, 1], { ...clamp, easing: SAIDA });
  const d = (1 - a) * dist - b * dist;
  return {
    opacity: Math.min(interpolate(a, [0, 0.35], [0, 1], clamp), 1 - b),
    transform: `translate(${ex * d}px, ${ey * d}px) scale(${0.95 + 0.05 * a - 0.03 * b})`,
  };
}

// Borrão de movimento REAL (Remotion 4.0.545): amostra o conteúdo em frações de frame e funde.
// ⚠️ O filho precisa chamar useCurrentFrame() DENTRO dele — é assim que cada amostra recebe o seu
// instante. Frame lido fora e passado por prop = borrão nenhum. Custa ~`amostras`× o render.
export const Borrao: React.FC<{ children: React.ReactNode; amostras?: number; obturador?: number }> = ({
  children, amostras = 8, obturador = 180,
}) => (
  <HtmlInCanvasMotionBlur width={1920} height={1080} samples={amostras} shutterAngle={obturador}>
    {children}
  </HtmlInCanvasMotionBlur>
);

// Cartão de vidro líquido. O desfoque do que está ATRÁS só existe se o fundo estiver na mesma
// composição (cena cheia com <Fundo>). Em overlay o fundo é o footage, que o Remotion não vê:
// lá quem desfoca é a montagem (EDL "glass": true → build_video.py usa o alpha do cartão como máscara).
// ⚠️ Nenhum ANCESTRAL do <Vidro> pode ter opacity < 1 (isola o grupo e mata o desfoque do fundo):
// passe a opacidade em `style` do próprio Vidro e deixe só o transform no pai.
export const Vidro: React.FC<{
  children?: React.ReactNode;
  raio?: number;
  brilho?: number; // 0..1: posição do reflexo que varre o vidro (anime na entrada)
  // Opacidade do escuro do vidro. 0.58 sobre câmera/tela escura; 0.86 sobre TELA CLARA — medido
  // sobre página branca: com 0.58 o rótulo apagado caía a ~2,6:1, abaixo do piso de 4,5:1.
  densidade?: number;
  style?: React.CSSProperties;
}> = ({ children, raio = 30, brilho, densidade = 0.58, style }) => (
  <div
    style={{
      position: "relative",
      borderRadius: raio,
      overflow: "hidden",
      background:
        `linear-gradient(155deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.04) 36%, rgba(255,255,255,0) 70%), ${comAlfa(VIDRO.bg2, densidade)}`,
      backdropFilter: "blur(36px) saturate(170%)",
      boxShadow: [
        "0 34px 90px rgba(0,0,0,0.46)",
        "inset 0 1.5px 0 rgba(255,255,255,0.42)", // fio de luz no topo
        `inset 0 -1.5px 0 ${comAlfa(VIDRO.acento, 0.3)}`, // o acento refratado na base
        "inset 0 0 0 1px rgba(255,255,255,0.09)",
      ].join(", "),
      ...style,
    }}
  >
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background:
      `radial-gradient(60% 50% at 12% 0%, rgba(255,255,255,0.20), transparent 70%), radial-gradient(70% 45% at 88% 108%, ${comAlfa(VIDRO.acento, 0.2)}, transparent 70%)` }} />
    {brilho !== undefined && brilho > 0 && brilho < 1 ? (
      <div style={{ position: "absolute", top: "-20%", bottom: "-20%", width: "34%", left: `${-40 + brilho * 150}%`,
        transform: "skewX(-18deg)", pointerEvents: "none",
        background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.16), transparent)" }} />
    ) : null}
    <div style={{ position: "relative" }}>{children}</div>
  </div>
);

// Rótulo pequeno em fonte de código, com o ponto aceso.
export const Rotulo: React.FC<{ children: React.ReactNode; cor?: string; corpo?: number }> = ({
  children, cor = VIDRO.acento, corpo = 28,
}) => (
  <div style={{ display: "flex", alignItems: "center", gap: corpo * 0.5, fontFamily: MONO, fontWeight: 500,
    fontSize: corpo, letterSpacing: corpo * 0.14, textTransform: "uppercase", color: VIDRO.apagado }}>
    <span style={{ width: corpo * 0.42, height: corpo * 0.42, borderRadius: "50%", background: cor,
      boxShadow: `0 0 ${corpo * 0.6}px ${cor}` }} />
    {children}
  </div>
);

// Etiqueta cheia no acento (a única superfície sólida da cena).
export const Pilula: React.FC<{ children: React.ReactNode; cor?: string; corpo?: number; style?: React.CSSProperties }> = ({
  children, cor = VIDRO.acento, corpo = 34, style,
}) => (
  <div style={{ display: "inline-block", padding: `${corpo * 0.3}px ${corpo * 0.7}px`, borderRadius: corpo,
    fontFamily: SANS, fontWeight: 800, fontSize: corpo, color: VIDRO.tintaSobreAcento,
    background: `linear-gradient(180deg, #FFFFFF55 0%, transparent 46%), ${cor}`,
    boxShadow: `0 10px 34px ${cor}55, inset 0 1px 0 #FFFFFF99`, ...style }}>
    {children}
  </div>
);

// Fundo de cena cheia: nunca chapado. Três planos — brilho ao fundo, poeira no meio, barras
// desfocadas na frente — todos à deriva lenta, para a cena respirar mesmo com o texto parado.
export const Fundo: React.FC<{ frame: number; cor?: string; semente?: string }> = ({
  frame, cor = VIDRO.acento, semente = "vidro",
}) => {
  const t = frame / 30;
  const poeira = Array.from({ length: 46 }, (_, i) => {
    const z = random(`${semente}-z${i}`); // 0 = longe (pequeno, desfocado), 1 = perto
    return {
      x: random(`${semente}-x${i}`) * 1920 + Math.sin(t * 0.3 + i) * 14,
      y: ((random(`${semente}-y${i}`) * 1080 - t * (6 + z * 16)) % 1080 + 1080) % 1080,
      s: 2 + z * 4,
      op: 0.12 + z * 0.38,
      blur: (1 - z) * 3,
    };
  });
  const barras = [
    { x: 4, y: 12, w: 15, v: 9 }, { x: 80, y: 20, w: 12, v: -7 },
    { x: 9, y: 84, w: 11, v: -6 }, { x: 76, y: 88, w: 17, v: 8 },
  ];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(90% 80% at 50% 40%, ${VIDRO.bg2}, ${VIDRO.bg} 75%)`, overflow: "hidden" }}>
      {[{ x: 22, y: 30, r: 620, f: 0.21 }, { x: 78, y: 72, r: 760, f: 0.17 }, { x: 55, y: 8, r: 420, f: 0.29 }].map((b, i) => (
        <div key={i} style={{ position: "absolute", width: b.r, height: b.r, borderRadius: "50%",
          left: `calc(${b.x + Math.sin(t * b.f + i * 2) * 4}% - ${b.r / 2}px)`,
          top: `calc(${b.y + Math.cos(t * b.f + i) * 5}% - ${b.r / 2}px)`,
          background: cor, opacity: 0.2, filter: "blur(130px)" }} />
      ))}
      {poeira.map((p, i) => (
        <div key={i} style={{ position: "absolute", left: p.x, top: p.y, width: p.s, height: p.s, borderRadius: "50%",
          background: VIDRO.tinta, opacity: p.op, filter: p.blur > 0.4 ? `blur(${p.blur}px)` : undefined }} />
      ))}
      {barras.map((b, i) => (
        <div key={i} style={{ position: "absolute", left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: 20,
          borderRadius: 10, background: cor, opacity: 0.2, filter: "blur(16px)",
          transform: `translateX(${Math.sin(t * 0.25 + i) * b.v * 4}px)` }} />
      ))}
      <AbsoluteFill style={{ background: "radial-gradient(75% 70% at 50% 46%, transparent 55%, rgba(0,0,0,0.55))" }} />
    </AbsoluteFill>
  );
};

// Legenda de ÊNFASE (não é legenda corrida): cada palavra acende no frame em que é dita;
// só a palavra-chave leva o acento.
export const Enfase: React.FC<{
  frame: number;
  palavras: { t: string; f: number; forte?: boolean }[];
  corpo?: number;
  cor?: string;
}> = ({ frame, palavras, corpo = 64, cor = VIDRO.acento }) => (
  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `0 ${corpo * 0.28}px`,
    fontFamily: SANS, fontWeight: 700, fontSize: corpo, lineHeight: 1.15 }}>
    {palavras.map((p, i) => {
      const a = interpolate(frame - p.f, [0, 7], [0, 1], { ...clamp, easing: DESLIZE });
      return (
        <span key={i} style={{ display: "inline-block", opacity: 0.28 + 0.72 * a,
          transform: `translateY(${(1 - a) * corpo * 0.18}px)`,
          color: p.forte && a > 0 ? cor : VIDRO.tinta, fontWeight: p.forte ? 800 : 700,
          textShadow: p.forte ? `0 0 ${corpo * 0.5 * a}px ${cor}88, 0 3px 14px #000A` : "0 3px 14px #000C" }}>
          {p.t}
        </span>
      );
    })}
  </div>
);

// Brilho/sombra no acento do canal: comAlfa(VIDRO.acento, 0.2) em vez de rgba(...) literal.
export { comAlfa };

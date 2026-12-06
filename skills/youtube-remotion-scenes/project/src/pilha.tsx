import React from "react";
import { interpolate } from "remotion";
import { clamp, fit, KIN, PISO } from "./fx";

export const CARTAO_W = 360;
export const BORDA = 3;
export const RAIO = 14;
export const PAD_X = 16;
export const PAD_Y = 17;
export const SLOT = 44;
export const GAP_SLOT = 12;
export const CORPO = 30;
export const GAP_CARTAO = 9;

export const MARGEM = 40;

export const FAIXA_H = 72;

export const TEXTO_W = CARTAO_W - BORDA * 2 - PAD_X * 2 - SLOT - GAP_SLOT;

export const K_GLIFO = 0.7;

export const linhasDoRotulo = (label: string, corpo = CORPO, largura = TEXTO_W) =>
  Math.max(1, Math.ceil((label.length * corpo * K_GLIFO) / largura));

export const alturaCartao = (label: string, corpo = CORPO, largura = TEXTO_W) => {
  const linhas = linhasDoRotulo(label, corpo, largura);
  const alturaTexto = Math.round(corpo * 1.14) * linhas;
  return Math.max(SLOT, alturaTexto) + PAD_Y * 2 + BORDA * 2;
};

export const larguraUtilCarimbo = (largura: number) => largura - PAD_X * 2 - BORDA * 2 - 8;

export const corpoDoCarimbo = (texto: string, largura: number, max: number) =>
  fit(texto.length, larguraUtilCarimbo(largura), PISO, max, K_GLIFO);

export const alturaDoCarimbo = (texto: string, largura: number, corpo: number) => {
  const w = larguraUtilCarimbo(largura);
  const linhas = Math.max(1, Math.ceil((texto.length * corpo * K_GLIFO) / w));
  return linhas * Math.round(corpo * 1.12) + 28 + BORDA * 2;
};

export type Tom = "vivo" | "fantasma";

export const Badge: React.FC<{
  glifo: React.ReactNode;
  cor: string;
  fonte: string;
  corpo?: number;
  lado?: number;
  fantasma?: boolean;
  luz?: number;
  style?: React.CSSProperties;
}> = ({ glifo, cor, fonte, corpo = CORPO, lado = SLOT, fantasma = false, luz = 1, style }) => (
  <div
    style={{
      position: "relative",
      width: lado,
      height: lado,
      flexShrink: 0,
      boxSizing: "border-box",
      borderRadius: 9,
      border: `2px solid ${cor}${fantasma ? "66" : "FF"}`,
      background: `${cor}${fantasma ? "14" : "26"}`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: fonte,
      fontWeight: 800,
      fontSize: Math.round(corpo * 0.92),
      lineHeight: 1,

      color: fantasma ? CINZA_FANTASMA : cor,
      textShadow: fantasma ? undefined : `0 0 ${10 * luz}px ${cor}`,
      ...style,
    }}
  >
    {glifo}
  </div>
);

export const Cartao: React.FC<{
  label: string;
  glifo: React.ReactNode;
  cor: string;
  corpo?: number;
  largura?: number;

  altura?: number;
  tom?: Tom;
  fonte: string;

  luz?: number;
  style?: React.CSSProperties;
}> = ({ label, glifo, cor, corpo = CORPO, largura = CARTAO_W, altura, tom = "vivo", fonte, luz = 1, style }) => {
  const fantasma = tom === "fantasma";
  const c = fantasma ? "#8A92A0" : cor;
  return (
    <div
      style={{
        position: "relative",
        boxSizing: "border-box",
        width: largura,
        height: altura,
        minHeight: SLOT + PAD_Y * 2 + BORDA * 2,
        display: "flex",
        alignItems: "center",
        gap: GAP_SLOT,
        padding: `${PAD_Y}px ${PAD_X}px`,
        borderRadius: RAIO,
        border: `${BORDA}px solid ${c}${fantasma ? "77" : "FF"}`,

        background: "rgba(9,11,15,0.965)",
        boxShadow: fantasma
          ? "0 8px 20px rgba(0,0,0,0.45)"
          : `0 10px 26px rgba(0,0,0,0.62), 0 0 ${16 + luz * 18}px ${c}${luz > 0.5 ? "66" : "33"}`,
        overflow: "hidden",
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(148deg, ${c}${fantasma ? "12" : "2E"}, ${c}00 62%)`,
          pointerEvents: "none",
        }}
      />
      <Badge glifo={glifo} cor={c} fonte={fonte} corpo={corpo} fantasma={fantasma} luz={luz} />
      <span
        style={{
          position: "relative",
          fontFamily: fonte,
          fontWeight: 800,
          fontSize: corpo,
          lineHeight: 1.14,
          letterSpacing: 0.2,
          color: fantasma ? "#C2C7D1" : "#fff",
          textShadow: "0 2px 8px rgba(0,0,0,0.9)",
        }}
      >
        {label}
      </span>
    </div>
  );
};

export const Faixa: React.FC<{
  titulo: string;
  n: number;
  total: number;
  mostrarTotal: boolean;
  cor: string;
  fonte: string;
  pop?: number;
  largura: number;
  style?: React.CSSProperties;
}> = ({ titulo, n, total, mostrarTotal, cor, fonte, pop = 0, largura, style }) => (
  <div
    style={{
      position: "relative",
      boxSizing: "border-box",
      width: largura,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 14,
      padding: `10px ${PAD_X}px`,
      borderRadius: RAIO,
      border: `${BORDA}px solid ${cor}AA`,
      background: "rgba(9,11,15,0.965)",
      boxShadow: `0 10px 24px rgba(0,0,0,0.6), 0 0 ${14 + pop * 90}px ${cor}44`,
      ...style,
    }}
  >
    <span
      style={{
        fontFamily: fonte, fontWeight: 800, fontSize: 28, letterSpacing: 1.2,
        color: "#D6D2C6", whiteSpace: "nowrap",
      }}
    >
      {titulo}
    </span>
    <span
      style={{
        fontFamily: fonte, fontWeight: 800, fontSize: 46, lineHeight: 1, color: cor,
        textShadow: `0 0 ${10 + pop * 130}px ${cor}`,
        transform: `scale(${1 + pop * 0.14})`,
        transformOrigin: "right center",
        whiteSpace: "nowrap",
      }}
    >
      {n}
      {mostrarTotal ? <span style={{ opacity: 0.42, fontSize: 30 }}>/{total}</span> : null}
    </span>
  </div>
);

export const Carimbo: React.FC<{
  texto: string;
  cor: string;
  fonte: string;
  largura: number;
  corpo: number;
  luz: number;
  style?: React.CSSProperties;
}> = ({ texto, cor, fonte, largura, corpo, luz, style }) => (
  <div
    style={{
      position: "relative",
      boxSizing: "border-box",
      width: largura,
      padding: "14px 18px",
      borderRadius: RAIO,
      border: `${BORDA}px solid ${cor}`,
      background: "rgba(9,11,15,0.965)",
      boxShadow: `0 12px 30px rgba(0,0,0,0.66), 0 0 ${18 + luz * 66}px ${cor}88`,
      overflow: "hidden",
      ...style,
    }}
  >
    <div style={{ position: "absolute", inset: 0, background: `${cor}${luz > 0.5 ? "2E" : "16"}` }} />
    <span
      style={{
        position: "relative",
        display: "block",
        fontFamily: fonte, fontWeight: 800, fontSize: corpo, lineHeight: 1.12,
        letterSpacing: 0.6, color: "#fff", textAlign: "center",
        textShadow: `0 2px 10px rgba(0,0,0,0.9), 0 0 ${luz * 22}px ${cor}`,
      }}
    >
      {texto}
    </span>
  </div>
);

export const tremorDoPalco = (frame: number, beats: number[], amp = 1.8, dur = 6) => {
  let a = 0;
  for (const b of beats) {
    const d = frame - b;
    if (d >= 0 && d < dur) a = Math.max(a, amp * (1 - d / dur));
  }
  return { x: a ? Math.sin(frame * 3.1) * a : 0, y: a ? Math.cos(frame * 2.7) * a : 0 };
};

export const pulsoContador = (frame: number, beats: number[], dur = 9) => {
  let p = 0;
  for (const b of beats) {
    const d = frame - b;
    if (d >= 0 && d < dur) p = Math.max(p, interpolate(d, [0, 2, dur], [0.35, 1, 0], clamp));
  }
  return p;
};

export const CINZA_FANTASMA = "#8A92A0";
export const TINTA_TITULO = KIN.paper;

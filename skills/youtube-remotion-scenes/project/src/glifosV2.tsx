import React from "react";

const VB = 24;
const PESO = 1.7;

const ENF = 2.7;

const dot = (cx: number, cy: number, r: number, k: React.Key) => (
  <circle key={k} cx={cx} cy={cy} r={r} strokeWidth={0} fill="currentColor" />
);

const radial = (n: number, r1: number, r2: number, off = 0, cx = 12, cy = 12) =>
  Array.from({ length: n }, (_, i) => {
    const a = off + (i / n) * Math.PI * 2;
    return (
      <path
        key={`r${i}`}
        d={`M ${(cx + Math.cos(a) * r1).toFixed(2)} ${(cy + Math.sin(a) * r1).toFixed(2)} L ${(
          cx + Math.cos(a) * r2
        ).toFixed(2)} ${(cy + Math.sin(a) * r2).toFixed(2)}`}
      />
    );
  });

const dentes = (n: number, ri: number, ro: number, meio = 0.16, cx = 12, cy = 12) => {
  const pt = (r: number, a: number) =>
    `${(cx + Math.cos(a) * r).toFixed(2)} ${(cy + Math.sin(a) * r).toFixed(2)}`;
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return (
      <path
        key={`d${i}`}
        d={`M ${pt(ri, a - meio * 1.6)} L ${pt(ro, a - meio)} L ${pt(ro, a + meio)} L ${pt(
          ri,
          a + meio * 1.6
        )}`}
      />
    );
  });
};

const D: Record<string, React.ReactNode> = {

  chassi: (
    <>
      <rect x="2.4" y="5" width="19.2" height="14" rx="1.9" />
      <path d="M6 9 H10.6 V15.2 H16.3" />
      <path d="M6 15.2 H8.4" />
      <path d="M10.6 9 H14.4" />
      <rect x="16.3" y="13.4" width="3.4" height="3.4" rx="0.6" />
      <rect x="16.3" y="7.4" width="3.4" height="3.4" rx="0.6" />
    </>
  ),
  nucleo: (
    <>
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="8.4" />
      {radial(4, 4.2, 8.4, Math.PI / 4)}
      <circle cx="12" cy="3.6" r="1.5" />
      <circle cx="20.4" cy="12" r="1.5" />
      <circle cx="12" cy="20.4" r="1.5" />
      <circle cx="3.6" cy="12" r="1.5" />
    </>
  ),
  chip: (
    <>
      <rect x="6.8" y="6.8" width="10.4" height="10.4" rx="1.2" />
      <rect x="10.2" y="10.2" width="3.6" height="3.6" rx="0.5" />
      <path d="M9.4 6.8 V3.4 M12 6.8 V3.4 M14.6 6.8 V3.4" />
      <path d="M9.4 17.2 V20.6 M12 17.2 V20.6 M14.6 17.2 V20.6" />
      <path d="M6.8 9.4 H3.4 M6.8 12 H3.4 M6.8 14.6 H3.4" />
      <path d="M17.2 9.4 H20.6 M17.2 12 H20.6 M17.2 14.6 H20.6" />
    </>
  ),
  rack: (
    <>
      <rect x="4" y="2.8" width="16" height="18.4" rx="1.4" />
      <path d="M4 7.4 H20 M4 12 H20 M4 16.6 H20" />
      {dot(17.2, 5.1, 0.85, "l1")}
      {dot(17.2, 9.7, 0.85, "l2")}
      {dot(17.2, 14.3, 0.85, "l3")}
      {dot(17.2, 18.9, 0.85, "l4")}
      <path d="M6.4 5.1 H12.4 M6.4 9.7 H12.4 M6.4 14.3 H12.4 M6.4 18.9 H12.4" />
    </>
  ),
  laptop: (
    <>
      <rect x="4.6" y="4.4" width="14.8" height="10" rx="1.2" />
      <path d="M2.6 19.4 L5.2 14.4 H18.8 L21.4 19.4 Z" />
      <path d="M9.6 17 H14.4" />
    </>
  ),
  celular: (
    <>
      <rect x="6.8" y="2.4" width="10.4" height="19.2" rx="2.4" />
      <path d="M10.4 5.2 H13.6" />
      <path d="M10 18.8 H14" />
    </>
  ),
  terminal: (
    <>
      <rect x="2.4" y="4" width="19.2" height="16" rx="1.6" />
      <path d="M2.4 8.2 H21.6" />
      <path d="M6.2 11.6 L8.8 14.2 L6.2 16.8" />
      <path d="M11.4 16.8 H16.6" />
    </>
  ),
  painel: (
    <>
      <rect x="2.4" y="4" width="19.2" height="16" rx="1.6" />
      <path d="M2.4 7.8 H21.6" />
      <rect x="4.8" y="10.2" width="7" height="7" rx="0.8" />
      <path d="M13.2 17.2 H19.8" />
      <path d="M14.6 17.2 V13.4 M16.5 17.2 V10.6 M18.4 17.2 V14.6" />
    </>
  ),

  whatsapp: (
    <>
      <circle cx="12.4" cy="11.4" r="8.6" />
      <path d="M6.4 17.6 L2.6 21.6 L8.1 20.2" />
      <path d="M9.4 8 V9.7 c0 2.9 1.9 4.8 4.8 4.8 H15.9" strokeWidth={ENF} />
    </>
  ),
  balao: (
    <>
      <rect x="2.4" y="3.8" width="19.2" height="12.6" rx="2.6" />
      <path d="M8.2 16.4 L6.9 21.2 L13 16.4" />
    </>
  ),
  envelope: (
    <>
      <rect x="2.4" y="5" width="19.2" height="14" rx="1.6" />
      <path d="M2.4 6.6 L12 13.6 L21.6 6.6" />
    </>
  ),
  plugue: (
    <>
      <path d="M9.2 2.6 V8" />
      <path d="M14.8 2.6 V8" />
      <path d="M6.2 8 H17.8 V11.6 a5.8 5.8 0 0 1 -11.6 0 Z" />
      <path d="M12 17.4 V21.4" />
    </>
  ),
  tomada: (
    <>
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="3.8" />
      <circle cx="12" cy="12" r="6.8" />
      <circle cx="9.5" cy="10.4" r="1.35" />
      <circle cx="14.5" cy="10.4" r="1.35" />
      <circle cx="12" cy="15" r="1.35" />
    </>
  ),
  trilho: (
    <>
      <path d="M2.4 8.4 H21.6" />
      <path d="M2.4 15.6 H21.6" />
      <path d="M6 6.6 V17.4 M12 6.6 V17.4 M18 6.6 V17.4" />
    </>
  ),
  onda: (
    <>
      <path d="M2.4 9.6 q2.9 -5.2 5.8 0 t5.8 0 t5.8 0" />
      <path d="M2.4 16.4 q2.9 -5.2 5.8 0 t5.8 0 t5.8 0" />
    </>
  ),
  qr: (
    <>
      <rect x="2.8" y="2.8" width="6.4" height="6.4" rx="0.8" />
      <rect x="5.2" y="5.2" width="1.6" height="1.6" />
      <rect x="14.8" y="2.8" width="6.4" height="6.4" rx="0.8" />
      <rect x="17.2" y="5.2" width="1.6" height="1.6" />
      <rect x="2.8" y="14.8" width="6.4" height="6.4" rx="0.8" />
      <rect x="5.2" y="17.2" width="1.6" height="1.6" />
      <path d="M12 3 V6 M12 8.4 V11 M3 12 H6 M8.4 12 H11 M12 14.6 V17 M14.6 12 H17.2" />
      <rect x="14.6" y="14.6" width="3" height="3" />
      <rect x="19" y="19" width="2.4" height="2.4" />
    </>
  ),

  avatar: (
    <>
      <rect x="2.4" y="2.4" width="19.2" height="19.2" rx="4.4" />
      <circle cx="12" cy="9.6" r="3.2" />
      <path d="M5.6 20.2 a6.6 6.2 0 0 1 12.8 0" />
    </>
  ),
  silhueta: (
    <>
      <circle cx="12" cy="6.8" r="3.4" />
      <path d="M4.8 21.4 v-2.2 a7.2 7.2 0 0 1 14.4 0 v2.2" />
    </>
  ),
  agente: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M7.4 9.2 H16.6" />
      <path d="M7.4 12.2 H14" />
      <path d="M7.4 15.2 H15.4" />
    </>
  ),
  clinica: (
    <>
      <path d="M3.6 20.4 V8.4 L12 3.2 L20.4 8.4 V20.4 Z" />
      <path d="M12 10 V17 M8.5 13.5 H15.5" />
      <path d="M2.4 20.4 H21.6" />
    </>
  ),

  cilindrobanco: (
    <>
      <ellipse cx="12" cy="6.2" rx="7.6" ry="3" />
      <path d="M4.4 6.2 V17.8 a7.6 3 0 0 0 15.2 0 V6.2" />
      <path d="M4.4 12 a7.6 3 0 0 0 15.2 0" />
    </>
  ),
  documento: (
    <>
      <path d="M6 2.6 H14.4 L19 7.2 V21.4 H6 Z" />
      <path d="M14.4 2.6 V7.2 H19" />
      <path d="M8.8 11.8 H16.2 M8.8 14.8 H16.2 M8.8 17.8 H13.4" />
    </>
  ),
  pagina: (
    <>
      <rect x="2.4" y="4" width="19.2" height="16" rx="1.6" />
      <path d="M2.4 8.2 H21.6" />
      {dot(5.2, 6.1, 0.72, "d1")}
      {dot(7.4, 6.1, 0.72, "d2")}
      {dot(9.6, 6.1, 0.72, "d3")}
      <path d="M5.8 12.2 H18.2 M5.8 15.6 H14.4" />
    </>
  ),
  campoform: (
    <>
      <rect x="4" y="2.6" width="16" height="18.8" rx="1.6" />
      <rect x="6.4" y="6.2" width="11.2" height="3.6" rx="1" />
      <rect x="6.4" y="11.4" width="11.2" height="3.6" rx="1" />
      <rect x="6.4" y="16.6" width="6.2" height="2.8" rx="1.2" />
    </>
  ),
  card: (
    <>
      <rect x="3.4" y="4.6" width="17.2" height="14.8" rx="2.4" />
      <path d="M6.4 8.6 H11.6" strokeWidth={ENF} />
      <path d="M6.4 12.6 H17.6 M6.4 15.8 H13.4" />
    </>
  ),
  kanban: (
    <>
      <rect x="2.4" y="3.6" width="19.2" height="16.8" rx="1.6" />
      <path d="M8.8 3.6 V20.4 M15.2 3.6 V20.4" />
      <rect x="3.9" y="6" width="3.4" height="2.6" rx="0.6" />
      <rect x="3.9" y="9.8" width="3.4" height="2.6" rx="0.6" />
      <rect x="10.3" y="6" width="3.4" height="2.6" rx="0.6" />
      <rect x="16.7" y="6" width="3.4" height="2.6" rx="0.6" />
      <rect x="16.7" y="9.8" width="3.4" height="2.6" rx="0.6" />
    </>
  ),
  gradedias: (
    <>
      <rect x="2.8" y="4.6" width="18.4" height="16.6" rx="1.6" />
      <path d="M2.8 9.4 H21.2" />
      <path d="M7.8 2.6 V6.4 M16.2 2.6 V6.4" />
      <path d="M8.9 9.4 V21.2 M15.1 9.4 V21.2" />
      <path d="M2.8 15.3 H21.2" />
    </>
  ),
  livro: (
    <>
      <path d="M12 6.6 c-2.3 -1.9 -4.8 -2.5 -8.2 -2.5 V18 c3.4 0 5.9 0.6 8.2 2.5 c2.3 -1.9 4.8 -2.5 8.2 -2.5 V4.1 c-3.4 0 -5.9 0.6 -8.2 2.5 Z" />
      <path d="M12 6.6 V20.5" />
    </>
  ),
  repo: (
    <>
      <rect x="3.4" y="3.6" width="17.2" height="16.8" rx="1.8" />
      <circle cx="8.4" cy="8" r="1.7" />
      <circle cx="15.6" cy="8" r="1.7" />
      <circle cx="12" cy="17" r="1.7" />
      <path d="M8.4 9.7 V12 q0 1.6 1.6 1.6 h4 q1.6 0 1.6 -1.6 V9.7" />
      <path d="M12 13.6 V15.3" />
    </>
  ),
  molduravideo: (
    <>
      <rect x="2.4" y="4.4" width="19.2" height="15.2" rx="1.6" />
      <path d="M10.2 9 L15.6 12 L10.2 15 Z" />
      <path d="M5.4 17.4 H18.6" />
      {dot(9.4, 17.4, 1.15, "kn")}
    </>
  ),

  moeda: (
    <>
      <circle cx="9.2" cy="9.2" r="6.4" />
      <circle cx="9.2" cy="9.2" r="2.6" />
      <circle cx="14.8" cy="14.8" r="6.4" />
      <circle cx="14.8" cy="14.8" r="2.6" />
    </>
  ),
  bolso: (
    <>
      <path d="M3.6 5.4 H20.4 L18.4 15.4 a6.6 6.6 0 0 1 -12.8 0 Z" />
      <path d="M4.6 8.4 H19.4" />
      <path d="M5.4 10.6 H18.6" />
    </>
  ),
  etiquetapreco: (
    <>
      <path d="M20.4 12.9 L12.9 20.4 a2 2 0 0 1 -2.8 0 L3 13.3 V4.6 a1.6 1.6 0 0 1 1.6 -1.6 H13.3 l7.1 7.1 a2 2 0 0 1 0 2.8 Z" />
      <circle cx="7.6" cy="7.6" r="1.7" />
    </>
  ),
  peso: (
    <>
      <path d="M7 8.2 H17 L19.6 20.6 H4.4 Z" />
      <path d="M9.4 8.2 a2.6 2.6 0 0 1 5.2 0" />
      <path d="M8.4 14.4 H15.6" />
    </>
  ),

  caixafechada: (
    <>
      <rect x="2.2" y="4.2" width="19.6" height="4.4" rx="1" />
      <rect x="3.8" y="8.6" width="16.4" height="11.4" rx="1.2" />
      <path d="M9.4 13.4 H14.6" strokeWidth={ENF} />
    </>
  ),
  caixa: (
    <>
      <rect x="3.4" y="8" width="17.2" height="12.4" rx="1" />
      <path d="M3.4 8 L7.2 3.8" />
      <path d="M20.6 8 L16.8 3.8" />
      <path d="M3.4 12 H20.6" />
    </>
  ),
  bloco: (
    <>
      <rect x="3.6" y="7.2" width="12.8" height="12.8" rx="0.8" />
      <path d="M3.6 7.2 L7.2 3.8 H20.4 V17 L16.4 20" />
      <path d="M16.4 7.2 L20.4 3.8" />
    </>
  ),
  torrebloco: (
    <>
      <rect x="5.6" y="16.6" width="11.4" height="4" rx="0.6" />
      <rect x="7.6" y="11.8" width="10" height="4" rx="0.6" />
      <rect x="5.8" y="7" width="9.4" height="4" rx="0.6" />
      <rect x="8.6" y="2.2" width="7.6" height="4" rx="0.6" />
    </>
  ),
  capsula: (
    <>
      <rect x="2.4" y="7.4" width="19.2" height="9.2" rx="4.6" />
      <path d="M12 7.4 V16.6" />
      <path d="M6.6 10.2 V13.8 M17.4 10.2 V13.8" />
    </>
  ),
  lamina: (
    <>
      <path d="M2.6 4 H21.4 V9 L2.6 14.2 Z" />
      <path d="M2.6 14.2 L21.4 9" strokeWidth={ENF} />
      <path d="M6 17.2 V21 M12 17.2 V21 M18 17.2 V21" strokeDasharray="2 2.2" />
    </>
  ),
  tesoura: (
    <>
      <circle cx="6.6" cy="18.2" r="2.6" />
      <circle cx="17.4" cy="18.2" r="2.6" />
      <path d="M8.5 16.3 L18.6 3.6" />
      <path d="M15.5 16.3 L5.4 3.6" />
      {dot(12, 10.9, 1, "pv")}
    </>
  ),
  placa: (
    <>
      <rect x="2.4" y="9.4" width="19.2" height="5.4" rx="1.1" />
      <circle cx="6.2" cy="12.1" r="1.15" />
      <circle cx="17.8" cy="12.1" r="1.15" />
      <path d="M4.6 17 H19.4" strokeDasharray="2.6 2.2" />
    </>
  ),
  regua: (
    <>
      <rect x="1.8" y="8.4" width="20.4" height="7.2" rx="1.1" />
      <path d="M5.6 8.4 V12 M9.4 8.4 V13.6 M13.2 8.4 V12 M17 8.4 V13.6 M20.2 8.4 V12" />
    </>
  ),

  anel: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5.4" />
    </>
  ),
  circulo: <circle cx="12" cy="12" r="9" />,
  perimetro: <rect x="3" y="3" width="18" height="18" rx="1.8" strokeDasharray="3 2.6" />,
  marca: (
    <>
      <circle cx="12" cy="12" r="7.6" />
      <circle cx="12" cy="12" r="2.6" />
      <path d="M12 1.8 V6 M12 18 V22.2 M1.8 12 H6 M18 12 H22.2" />
    </>
  ),
  cadeado: (
    <>
      <rect x="4.8" y="10.4" width="14.4" height="10.4" rx="2" />
      <path d="M8.2 10.4 V7.8 a3.8 3.8 0 0 1 7.6 0 V10.4" />
      <circle cx="12" cy="15.6" r="1.5" />
    </>
  ),
  chave: (
    <>
      <circle cx="7.8" cy="7.8" r="3.9" />
      <path d="M10.6 10.6 L20.4 20.4" />
      <path d="M15.4 15.4 L13.4 17.4" />
      <path d="M17.8 17.8 L15.8 19.8" />
    </>
  ),
  lacre: (
    <>
      <rect x="4.2" y="4.6" width="15.6" height="14.8" rx="1.4" />
      <path d="M1.8 8.8 L22.2 15.2" strokeWidth={ENF} />
      <path d="M1.8 15.2 L22.2 8.8" strokeWidth={ENF} />
    </>
  ),
  portao: (
    <>
      <path d="M2.8 3.4 V21 M21.2 3.4 V21" />
      <rect x="4.4" y="6.6" width="7" height="12.4" />
      <rect x="12.6" y="6.6" width="7" height="12.4" />
      <path d="M4.4 19 L11.4 6.6" />
      <path d="M19.6 19 L12.6 6.6" />
    </>
  ),
  comporta: (
    <>
      <path d="M3.8 2.6 V21.4 M20.2 2.6 V21.4" />
      <rect x="4.8" y="3.8" width="14.4" height="6.4" rx="0.6" />
      <path d="M12 1.8 V3.8" />
      <path d="M9 3.8 V10.2 M15 3.8 V10.2" />
      <path d="M4.6 15 q3.7 -3 7.4 0 t7.4 0" />
      <path d="M4.6 19 q3.7 -3 7.4 0 t7.4 0" />
    </>
  ),
  peneira: (
    <>
      <path d="M2.6 8.4 H21.4 L18.2 18.2 a2.2 2.2 0 0 1 -2.1 1.5 H7.9 a2.2 2.2 0 0 1 -2.1 -1.5 Z" />
      <path d="M2.6 8.4 H21.4" />
      <path d="M4.6 12.4 H19.4 M6.2 16 H17.8" />
      <path d="M8 8.4 L9.6 19.7 M12 8.4 V19.7 M16 8.4 L14.4 19.7" />
    </>
  ),
  freio: (
    <>
      <circle cx="10.4" cy="12" r="7" />
      <circle cx="10.4" cy="12" r="2.2" />
      <path d="M14.8 6.6 h4.6 a1.8 1.8 0 0 1 1.8 1.8 v7.2 a1.8 1.8 0 0 1 -1.8 1.8 h-4.6 Z" />
      <path d="M1.4 9.2 H4 M1 12 H3.4 M1.4 14.8 H4" />
    </>
  ),
  medidor: (
    <>
      <path d="M3.6 17.4 a8.4 8.4 0 1 1 16.8 0" />
      <path d="M12 17.4 L16.8 10.4" />
      {dot(12, 17.4, 1.2, "pv")}
      <path d="M4.6 12.4 L6.4 13.2 M12 8.6 V10.6 M19.4 12.4 L17.6 13.2" />
    </>
  ),
  esteira: (
    <>
      <circle cx="5.6" cy="16.2" r="2.8" />
      <circle cx="18.4" cy="16.2" r="2.8" />
      <circle cx="12" cy="16.2" r="1.3" />
      <path d="M5.6 13.4 H18.4 M5.6 19 H18.4" />
      <rect x="8.8" y="7.4" width="6.4" height="6" rx="0.7" />
    </>
  ),
  bandeja: (
    <>
      <path d="M2.6 12.2 H21.4 L18.8 18.8 H5.2 Z" />
      <path d="M5 15.4 H19" />
      <path d="M2.6 12.2 V10 M21.4 12.2 V10" />
    </>
  ),

  estrela: (
    <path d="M12 2.8 L14.85 8.6 L21.2 9.5 L16.6 14 L17.7 20.3 L12 17.3 L6.3 20.3 L7.4 14 L2.8 9.5 L9.15 8.6 Z" />
  ),
  selo: (
    <>
      <circle cx="12" cy="9.6" r="7.2" strokeDasharray="2.4 2" />
      <circle cx="12" cy="9.6" r="4.6" />
      <path d="M8.6 15.6 L7.4 21.6 L12 19.4 L16.6 21.6 L15.4 15.6" />
    </>
  ),
  carimbo: (
    <>
      <rect x="9.4" y="2.6" width="5.2" height="3.8" rx="1.1" />
      <path d="M7.8 6.4 H16.2 L17.4 12 H6.6 Z" />
      <rect x="4.4" y="12" width="15.2" height="3.4" rx="0.8" />
      <path d="M2.8 19.4 H21.2" />
    </>
  ),
  cursor: (
    <path d="M6 2.8 V18.4 L9.9 14.4 L12.7 20.6 L15.3 19.4 L12.6 13.3 L18.2 12.9 Z" />
  ),
  sol: (
    <>
      <circle cx="12" cy="12" r="4.8" />
      {radial(8, 7, 10.4)}
    </>
  ),

  pulso: (
    <path d="M2.4 12 H7.2 L9.4 6.2 L12.4 17.8 L14.8 12 H21.6" />
  ),
  bisturi: (
    <>
      <path d="M2.8 21.2 L10.4 13.6" />
      <path d="M10.4 13.6 L19.4 4.2 L21.4 8.4 L14.6 16.4 Z" />
    </>
  ),
  "chave-porta": (
    <>
      <rect x="2.8" y="3.2" width="10.6" height="17.6" rx="1" />
      {dot(10.8, 12, 1, "mac")}
      <circle cx="18.2" cy="7.2" r="2.6" />
      <path d="M18.2 9.8 V20.6 M18.2 15.8 H20.8 M18.2 18.4 H20.4" />
    </>
  ),
  "balao-fala": (
    <>
      <rect x="2.6" y="4" width="18.8" height="12.2" rx="2.6" />
      <path d="M8.4 16.2 L7 21 L13 16.2" />
      {dot(8, 10.1, 1.15, "p1")}
      {dot(12, 10.1, 1.15, "p2")}
      {dot(16, 10.1, 1.15, "p3")}
    </>
  ),
  "tres-cabecas-mesa": (
    <>
      <circle cx="5.2" cy="6.6" r="2.5" />
      <circle cx="12" cy="5.4" r="2.5" />
      <circle cx="18.8" cy="6.6" r="2.5" />
      <path d="M2.2 12.6 a3.2 3.2 0 0 1 6 0" />
      <path d="M9 11.4 a3.2 3.2 0 0 1 6 0" />
      <path d="M15.8 12.6 a3.2 3.2 0 0 1 6 0" />
      <path d="M2.4 16.4 H21.6 M12 16.4 V21" />
    </>
  ),

  caneca: (
    <>
      <path d="M3.6 6.6 H15.2 V17.4 a3.2 3.2 0 0 1 -3.2 3.2 H6.8 a3.2 3.2 0 0 1 -3.2 -3.2 Z" />
      <path d="M15.2 9.2 H18.2 a3.1 3.1 0 0 1 0 6.2 H15.2" />
      <path d="M7.4 2.6 V4.8 M11.4 2.6 V4.8" />
    </>
  ),
  perfume: (
    <>
      <rect x="6.8" y="9.4" width="9.6" height="11.4" rx="2.2" />
      <path d="M10.2 9.4 V6.8 H13 V9.4" />
      <rect x="9.2" y="3.2" width="4.8" height="3.6" rx="1.1" />
      <path d="M8.8 13.4 H14.4" />
      {dot(18.8, 5.4, 0.85, "s1")}
      {dot(21, 3.6, 0.7, "s2")}
      {dot(20.8, 8, 0.7, "s3")}
    </>
  ),
  batom: (
    <>
      <rect x="8.4" y="13.8" width="7.2" height="7" rx="0.9" />
      <path d="M9.2 13.8 V11 H14.8 V13.8" />
      <path d="M9.9 11 V6.2 L14.1 3.4 V11" />
      <path d="M8.4 17 H15.6" />
    </>
  ),
  fonedeouvido: (
    <>
      <path d="M4.4 15.2 V12.2 a7.6 7.6 0 0 1 15.2 0 V15.2" />
      <rect x="2.2" y="13.4" width="4.6" height="7.6" rx="2.3" />
      <rect x="17.2" y="13.4" width="4.6" height="7.6" rx="2.3" />
    </>
  ),
  carrinho: (
    <>
      <path d="M2.4 4.2 H5.6 L8.2 15.4 H19 L21.4 7.6 H6.4" />
      <circle cx="9.6" cy="19.2" r="1.9" />
      <circle cx="17.6" cy="19.2" r="1.9" />
    </>
  ),
  vitrine: (
    <>
      <path d="M3 8.8 H21 V20.8 H3 Z" />
      <path d="M1.9 8.8 L4.4 3.4 H19.6 L22.1 8.8" />
      <rect x="5.4" y="11.4" width="7.8" height="6.2" rx="0.8" />
      {dot(7.8, 14.5, 1.05, "v1")}
      {dot(10.8, 14.5, 1.05, "v2")}
      <path d="M15.8 20.8 V11.6 H19.4 V20.8" />
    </>
  ),
  planilha: (
    <>
      <rect x="2.4" y="3.6" width="19.2" height="16.8" rx="1.4" />
      <path d="M2.4 8.2 H21.6 M2.4 12.8 H21.6 M2.4 17.4 H21.6" />
      <path d="M9 3.6 V20.4 M15.6 3.6 V20.4" />
    </>
  ),
  chavedefenda: (
    <>
      <rect x="8.8" y="2.6" width="6.4" height="7.8" rx="2.1" />
      <path d="M10.6 4.6 V8.4 M13.4 4.6 V8.4" />
      <path d="M10.2 10.4 H13.8" />
      <path d="M11 10.4 V17.6 M13 10.4 V17.6" />
      <path d="M10.4 17.6 H13.6 L12.9 21.3 H11.1 Z" />
    </>
  ),

  plaquinha: (
    <>
      <rect x="4.2" y="2.8" width="15.6" height="13.6" rx="1.2" />
      <rect x="6.6" y="5.1" width="10.8" height="9" rx="0.7" />
      <path d="M8.9 8.1 H15.1 M8.9 11 H15.1 M10.3 13.6 H13.7" />
      <path d="M9.8 16.4 V19 M14.2 16.4 V19" />
      <path d="M6.4 21.2 H17.6" />
    </>
  ),

  sino: (
    <>
      <path d="M6.2 16.8 a6 6 0 0 0 1.7 -4.2 V10.4 a4.1 4.1 0 0 1 8.2 0 v2.2 a6 6 0 0 0 1.7 4.2 Z" />
      <path d="M4.6 16.8 H19.4" />
      <path d="M10.1 19.6 a2 2 0 0 0 3.8 0" />
      <path d="M12 6.3 V4.2" />
    </>
  ),
  botaoinscrever: (
    <>
      <rect x="2.6" y="7.2" width="18.8" height="9.6" rx="4.8" />
      <path d="M12 8.8 V15.2 M8.8 12 H15.2" />
    </>
  ),
  polegar: (
    <>
      <path d="M7.6 20.6 V10.4 H10.3 L13.7 3.5 a2.3 2.3 0 0 1 2.2 3.1 L14.9 9.9 H19.9 a2 2 0 0 1 1.95 2.45 l-1.4 6.3 a2.2 2.2 0 0 1 -2.15 1.75 Z" />
      <rect x="2.3" y="10.4" width="5.3" height="10.2" rx="1.2" />
    </>
  ),
  mira: (
    <>
      <path d="M2.8 8.6 V4.4 a1.6 1.6 0 0 1 1.6 -1.6 H8.6" />
      <path d="M15.4 2.8 H19.6 a1.6 1.6 0 0 1 1.6 1.6 V8.6" />
      <path d="M21.2 15.4 V19.6 a1.6 1.6 0 0 1 -1.6 1.6 H15.4" />
      <path d="M8.6 21.2 H4.4 a1.6 1.6 0 0 1 -1.6 -1.6 V15.4" />
      <circle cx="12" cy="12" r="2.4" />
      {dot(12, 12, 0.9, "mc")}
    </>
  ),
  engrenagem: (
    <>
      <circle cx="12" cy="12" r="7.2" />
      <circle cx="12" cy="12" r="3.2" />
      {dentes(8, 7.2, 10.1)}
    </>
  ),

  pinolocal: (
    <>
      <path d="M12 21.4 C12 21.4 4.8 14.4 4.8 9.6 a7.2 7.2 0 0 1 14.4 0 C19.2 14.4 12 21.4 12 21.4 Z" />
      <circle cx="12" cy="9.5" r="2.7" />
    </>
  ),

  desconhecido: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" strokeDasharray="3 2.6" />
      <path d="M8.4 8.4 L15.6 15.6 M15.6 8.4 L8.4 15.6" />
    </>
  ),
};

const APELIDOS: Record<string, string> = {
  no: "nucleo",
  hub: "nucleo",
  banco: "cilindrobanco",
  db: "cilindrobanco",
  pessoa: "silhueta",
  humano: "avatar",
  tag: "etiquetapreco",
  preco: "etiquetapreco",
  quadro: "kanban",
  calendario: "gradedias",

  fone: "fonedeouvido",
  headphone: "fonedeouvido",
  maquiagem: "batom",
  tabela: "planilha",
  ferramenta: "chavedefenda",
  parafuso: "chavedefenda",
  loja: "vitrine",
  premio: "plaquinha",
  trofeu: "plaquinha",
  notificacao: "sino",
  inscrever: "botaoinscrever",
  like: "polegar",
  smartphone: "celular",
  iphone: "celular",
  alvo: "mira",
  engrenagens: "engrenagem",
  pino: "pinolocal",
  endereco: "pinolocal",
  local: "pinolocal",
  localizacao: "pinolocal",
  mapa: "pinolocal",
  bolha: "balao",
  cerca: "perimetro",
  video: "molduravideo",
  form: "campoform",
  formulario: "campoform",
  servidor: "rack",
  vps: "rack",
  computador: "laptop",
  telefone: "celular",
};

const chave = (n: string) =>
  (n || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export const GLIFOS: string[] = Object.keys(D).sort();

export const temGlifo = (nome: string): boolean => {
  const k = chave(nome);
  return !!k && (k in D || k in APELIDOS);
};

export type GlifoProps = {
  nome: string;
  cor: string;

  tam?: number;

  x?: number;
  y?: number;

  peso?: number;
  opacidade?: number;

  filtro?: string;
};

export const Glifo: React.FC<GlifoProps> = ({
  nome,
  cor,
  tam = 64,
  x = 0,
  y = 0,
  peso = PESO,
  opacidade = 1,
  filtro,
}) => {
  const k = chave(nome);

  if (!k) return null;
  const arte = D[k] ?? D[APELIDOS[k] ?? ""] ?? D.desconhecido;
  const s = tam / VB;
  return (
    <g
      transform={`translate(${x - tam / 2} ${y - tam / 2}) scale(${s})`}
      opacity={opacidade}
      filter={filtro}
    >
      <g
        fill="none"
        stroke={cor}
        color={cor}
        strokeWidth={peso}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {arte}
      </g>
    </g>
  );
};

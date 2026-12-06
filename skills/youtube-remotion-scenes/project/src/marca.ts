// marca — os tokens visuais do CANAL DO USUÁRIO. Única fonte de cor e fonte das cenas na
// linguagem VIDRO (vidro.tsx lê daqui; cena nova importa de vidro.tsx, nunca daqui direto).
//
// GERADO por scripts/aplicar_marca.py a partir do bloco YAML de `identidade-visual.md` do vault.
// Edite lá e rode o script de novo; editar aqui à mão funciona, mas a próxima aplicação sobrescreve.
// Chave sem resposta ("_(a definir)_") fica no PADRÃO do kit (fundo quase preto, UM acento ciano).
// Regra que não muda com a marca: UM acento só; `perigo` não é segunda cor de marca, aparece
// apenas para "o caminho errado".
import { loadFont as carregaTitulo } from "@remotion/google-fonts/Geist";
import { loadFont as carregaTexto } from "@remotion/google-fonts/Geist";
import { loadFont as carregaMono } from "@remotion/google-fonts/GeistMono";

export const FONTE_TITULO = carregaTitulo("normal", { weights: ["500", "700", "800"], subsets: ["latin"] }).fontFamily;
export const FONTE_TEXTO = carregaTexto("normal", { weights: ["400", "500"], subsets: ["latin"] }).fontFamily;
export const FONTE_MONO = carregaMono("normal", { weights: ["500"], subsets: ["latin"] }).fontFamily;
// A cena usa uma sans só (título e corpo); a capa usa a display, que o motion não carrega.
export const FONTE_SANS = FONTE_TITULO;
export const FONTE_DISPLAY_THUMB = "Anton";

export const CORES = {
  bg: "#05080C", // fundo de cena cheia (centro do radial)
  bg2: "#0B151C", // fundo de cena cheia (borda do radial) / cartão
  acento: "#3FE0F0", // O acento. Único, escasso.
  acentoFundo: "#12A9C4", // apoio: borda, glow, atmosfera — nunca texto que carrega informação
  tinta: "#F3F7F9", // texto principal
  apagado: "#A9BBC4", // texto secundário
  perigo: "#FF5A4D", // só "o caminho errado"
  tintaSobreAcento: "#05080C", // texto dentro da pílula cheia no acento (o de maior contraste)
} as const;

// "#RRGGBB" + alfa 0..1 → "rgba(r,g,b,a)". Para brilhos e sombras que seguem o acento.
export function comAlfa(hex: string, alfa: number): string {
  const n = parseInt(hex.replace("#", ""), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alfa})`;
}

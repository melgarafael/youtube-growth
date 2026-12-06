#!/usr/bin/env python3
"""Lê os tokens do canal (bloco YAML de identidade-visual.md do vault) e reescreve project/src/marca.ts.

As cenas na linguagem VIDRO tiram cor e fonte de marca.ts. Este script é a ponte com o vault:
chave ausente, vazia, "{{placeholder}}" ou "_(a definir)_" mantém o PADRÃO do kit; hex inválido
também (com aviso). Fonte é nome de família do Google Fonts ("Space Grotesk"); se o projeto tem
node_modules, o script confere que a família existe no @remotion/google-fonts e escolhe só pesos
que ela tem (pedir peso inexistente derruba o render).

Uso:  aplicar_marca.py <identidade-visual.md> [marca.ts]      (padrão: ../project/src/marca.ts)
      aplicar_marca.py --padrao [marca.ts]                     (reescreve com o padrão de fábrica)
      aplicar_marca.py --check                                 (self-check do parser)
"""
import os
import re
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
MARCA_PADRAO = os.path.join(AQUI, "..", "project", "src", "marca.ts")

PADRAO = {
    "fundo": "#05080C", "fundo_2": "#0B151C", "texto": "#F3F7F9", "texto_suave": "#A9BBC4",
    "acento": "#3FE0F0", "alerta": "#FF5A4D", "apoio": "#12A9C4",
    "fonte_display_thumb": "Anton", "fonte_titulo": "Geist", "fonte_texto": "Geist", "fonte_mono": "Geist Mono",
}
CORES = ("fundo", "fundo_2", "texto", "texto_suave", "acento", "alerta", "apoio")
# pesos que as cenas usam; se a família não tiver, pega o disponível mais próximo
PESOS = {"fonte_titulo": ["500", "700", "800"], "fonte_texto": ["400", "500"], "fonte_mono": ["500"]}
VAZIO = re.compile(r"^\s*$|\{\{.*\}\}|a definir", re.IGNORECASE)


def ler_tokens(md_texto):
    m = re.search(r"```ya?ml\s*\n(.*?)```", md_texto, re.S)
    if not m:
        return {}
    tokens = {}
    for linha in m.group(1).splitlines():
        lm = re.match(r'^\s*([a-z_0-9]+)\s*:\s*(?:"([^"]*)"|\'([^\']*)\'|([^#]*?))\s*(?:#.*)?$', linha)
        if lm:
            tokens[lm.group(1)] = next(g for g in lm.groups()[1:] if g is not None).strip()
    return tokens


def resolver(tokens, avisos):
    out = {}
    for k, padrao in PADRAO.items():
        v = tokens.get(k, "")
        if VAZIO.search(v):
            out[k] = padrao
            continue
        if k in CORES:
            if re.fullmatch(r"#?[0-9a-fA-F]{6}", v):
                v = "#" + v.lstrip("#").upper()
            else:
                avisos.append(f"{k}: {v!r} não é #RRGGBB — mantive {padrao}")
                v = padrao
        out[k] = v
    return out


def _lum(hexa):
    def canal(c):
        c = c / 255
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    n = int(hexa[1:], 16)
    r, g, b = (n >> 16) & 255, (n >> 8) & 255, n & 255
    return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b)


def contraste(a, b):
    la, lb = sorted((_lum(a), _lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def modulo(familia):
    return re.sub(r"[^A-Za-z0-9]", "", familia)


def pesos_da_familia(familia, quero, projeto, avisos):
    dts = os.path.join(projeto, "node_modules", "@remotion", "google-fonts", "dist", "cjs", modulo(familia) + ".d.ts")
    if not os.path.isdir(os.path.join(projeto, "node_modules")):
        avisos.append(f"{familia}: sem node_modules para conferir — rode npm ci e aplique de novo")
        return quero, True
    if not os.path.exists(dts):
        return None, False
    m = re.search(r"normal:\s*\{\s*weights:\s*([^;]+);", open(dts).read())
    tem = re.findall(r"'(\d+)'", m.group(1)) if m else []
    if not tem:
        return None, False
    ok = [p for p in quero if p in tem]
    if not ok:  # nenhum dos pesos pedidos: o mais próximo de cada um
        ok = sorted({min(tem, key=lambda t: abs(int(t) - int(p))) for p in quero}, key=int)
        avisos.append(f"{familia}: sem os pesos {quero}; usando {ok}")
    return ok, True


def gerar(t, projeto, avisos):
    fontes = {}
    for k in ("fonte_titulo", "fonte_texto", "fonte_mono"):
        pesos, existe = pesos_da_familia(t[k], PESOS[k], projeto, avisos)
        if not existe:
            avisos.append(f"{k}: '{t[k]}' não existe no @remotion/google-fonts — mantive {PADRAO[k]}")
            t[k] = PADRAO[k]
            pesos, _ = pesos_da_familia(t[k], PESOS[k], projeto, avisos)
        fontes[k] = (modulo(t[k]), pesos)
    sobre = t["fundo"] if contraste(t["fundo"], t["acento"]) >= contraste("#FFFFFF", t["acento"]) else "#FFFFFF"
    pesos = lambda ps: ", ".join(f'"{p}"' for p in ps)  # noqa: E731
    (mt, pt), (mx, px), (mm, pm) = fontes["fonte_titulo"], fontes["fonte_texto"], fontes["fonte_mono"]
    return f'''// marca — os tokens visuais do CANAL DO USUÁRIO. Única fonte de cor e fonte das cenas na
// linguagem VIDRO (vidro.tsx lê daqui; cena nova importa de vidro.tsx, nunca daqui direto).
//
// GERADO por scripts/aplicar_marca.py a partir do bloco YAML de `identidade-visual.md` do vault.
// Edite lá e rode o script de novo; editar aqui à mão funciona, mas a próxima aplicação sobrescreve.
// Chave sem resposta ("_(a definir)_") fica no PADRÃO do kit (fundo quase preto, UM acento ciano).
// Regra que não muda com a marca: UM acento só; `perigo` não é segunda cor de marca, aparece
// apenas para "o caminho errado".
import {{ loadFont as carregaTitulo }} from "@remotion/google-fonts/{mt}";
import {{ loadFont as carregaTexto }} from "@remotion/google-fonts/{mx}";
import {{ loadFont as carregaMono }} from "@remotion/google-fonts/{mm}";

export const FONTE_TITULO = carregaTitulo("normal", {{ weights: [{pesos(pt)}], subsets: ["latin"] }}).fontFamily;
export const FONTE_TEXTO = carregaTexto("normal", {{ weights: [{pesos(px)}], subsets: ["latin"] }}).fontFamily;
export const FONTE_MONO = carregaMono("normal", {{ weights: [{pesos(pm)}], subsets: ["latin"] }}).fontFamily;
// A cena usa uma sans só (título e corpo); a capa usa a display, que o motion não carrega.
export const FONTE_SANS = FONTE_TITULO;
export const FONTE_DISPLAY_THUMB = "{t["fonte_display_thumb"]}";

export const CORES = {{
  bg: "{t["fundo"]}", // fundo de cena cheia (centro do radial)
  bg2: "{t["fundo_2"]}", // fundo de cena cheia (borda do radial) / cartão
  acento: "{t["acento"]}", // O acento. Único, escasso.
  acentoFundo: "{t["apoio"]}", // apoio: borda, glow, atmosfera — nunca texto que carrega informação
  tinta: "{t["texto"]}", // texto principal
  apagado: "{t["texto_suave"]}", // texto secundário
  perigo: "{t["alerta"]}", // só "o caminho errado"
  tintaSobreAcento: "{sobre}", // texto dentro da pílula cheia no acento (o de maior contraste)
}} as const;

// "#RRGGBB" + alfa 0..1 → "rgba(r,g,b,a)". Para brilhos e sombras que seguem o acento.
export function comAlfa(hex: string, alfa: number): string {{
  const n = parseInt(hex.replace("#", ""), 16);
  return `rgba(${{(n >> 16) & 255}},${{(n >> 8) & 255}},${{n & 255}},${{alfa}})`;
}}
'''


def _check():
    md = '```yaml\nfundo: "#101010"  # x\nacento: "_(a definir)_"\ntexto: 0a0a0a\nalerta: "vermelho"\nfonte_titulo: "{{fonte_titulo}}"\n```'
    av = []
    t = resolver(ler_tokens(md), av)
    assert t["fundo"] == "#101010" and t["acento"] == PADRAO["acento"] and t["texto"] == "#0A0A0A", t
    assert t["alerta"] == PADRAO["alerta"] and t["fonte_titulo"] == "Geist" and len(av) == 1, (t, av)
    assert contraste("#000000", "#FFFFFF") > 20
    print("check ok")


def main():
    args = sys.argv[1:]
    if args[:1] == ["--check"]:
        return _check()
    avisos = []
    if args[:1] == ["--padrao"]:
        tokens, alvo = {}, (args[1] if len(args) > 1 else MARCA_PADRAO)
    else:
        if not args:
            sys.exit(__doc__)
        tokens, alvo = ler_tokens(open(args[0]).read()), (args[1] if len(args) > 1 else MARCA_PADRAO)
        if not tokens:
            avisos.append("nenhum bloco ```yaml``` com tokens — tudo no padrão")
    t = resolver(tokens, avisos)
    projeto = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(alvo)), ".."))
    open(alvo, "w").write(gerar(t, projeto, avisos))
    vieram = [k for k in PADRAO if t[k] != PADRAO[k]]
    print(f"marca.ts ← {len(vieram)} token(s) do canal {vieram or ''}; o resto no padrão → {alvo}")
    for a in avisos:
        print("  ⚠️", a)


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Acha TEXTO que chega à tela pelo `defaultProps` sem passar pelo EDL.

O defeito que originou isto: uma cena escreveu **"DOCKER"** numa janela em que o apresentador
falava de tomada e internet — ele só diz "Docker" 2 s DEPOIS do fim da cena. O mapa vetava
por escrito (`rotuloDocker: ""`), mas o EDL só passava as props que mudavam, e o Remotion
faz MERGE com o default em vez de substituição. Nenhum validador pegava: a prop existe, o
tipo está certo, o render funciona.

A regra do canal é dura — **entidade que não sai da boca dele no vídeo INTEIRO não entra
nem em rótulo**. Então toda prop de texto com default não-vazio que o EDL não sobrescreve
é uma palavra indo ao ar sem ninguém ter decidido.

Uso: checar_texto_vazado.py <edl.json> <transcricao.txt>
"""
import json
import os
import re
import sys
import unicodedata

SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                   "..", "project", "src")
SRC = os.path.abspath(SRC) + "/"


def normal(s):
    s = unicodedata.normalize("NFD", s.lower())
    return "".join(c for c in s if unicodedata.category(c) != "Mn")


# String nem sempre é texto de tela: cor hex, enum de estado, id de glifo e caminho de
# asset são configuração. Filtrar aqui evita o ruído que treina a gente a ignorar o alarme.
_TECNICO = re.compile(r"^(#[0-9a-fA-F]{3,8}|[a-z]+([A-Z][a-z]+)*|[\w./-]+\.(png|jpg|svg|mp4|mov))$")


def _tecnico(chave, valor):
    if _TECNICO.match(valor):
        return True
    return bool(re.search(r"cor|color|glifo|icone|src|estado|fase|modo|anchor|layout",
                          chave, re.I))


def defaults_de_texto(comp):
    """Props string com default não-vazio, lidas do bloco `<algo>Defaults`."""
    p = SRC + comp + ".tsx"
    if not os.path.exists(p):
        return {}
    txt = open(p).read()
    m = re.search(r"Defaults[^=]*=\s*\{(.*?)\n\};", txt, re.S)
    if not m:
        return {}
    achados = {}
    for chave, valor in re.findall(r'^\s{2}([a-zA-Z][a-zA-Z0-9]*)\s*:\s*"([^"]*)"', m.group(1), re.M):
        if valor.strip() and not _tecnico(chave, valor):
            achados[chave] = valor
    # arrays de string com conteúdo (rótulos) também vão à tela
    for chave, corpo in re.findall(r'^\s{2}([a-zA-Z][a-zA-Z0-9]*)\s*:\s*\[([^\]]*)\]', m.group(1), re.M):
        itens = [v for v in re.findall(r'"([^"]+)"', corpo) if v.strip()]
        if itens:
            achados[chave] = " · ".join(itens)
    return achados


def main():
    edl = json.load(open(sys.argv[1]))
    fala = normal(open(sys.argv[2]).read())

    vazou = []
    for sc in edl["scenes"]:
        for chave, valor in defaults_de_texto(sc["comp"]).items():
            if chave in sc["props"]:
                continue                      # o EDL decidiu: não é vazamento
            # a palavra sai da boca dele em algum momento do vídeo?
            palavras = [w for w in re.split(r"[^\wÀ-ÿ]+", valor) if len(w) > 2]
            fora = [w for w in palavras if normal(w) not in fala]
            vazou.append((sc.get("_id", "?"), sc["at"], sc["comp"], chave, valor, fora))

    if not vazou:
        print("✅ nenhum texto chega à tela pelo defaultProps")
        return
    print(f"{len(vazou)} prop(s) de texto vindo do defaultProps:\n")
    graves = 0
    for cid, at, comp, chave, valor, fora in sorted(vazou, key=lambda x: x[1]):
        marca = "🔴" if fora else "· "
        if fora:
            graves += 1
        print(f"  {marca} {cid:9} {at:8.2f} {comp[:28]:28} {chave} = {valor!r}"
              + (f"   ← NÃO pronunciado: {fora}" if fora else ""))
    print(f"\n{graves} com palavra que ele NUNCA diz no vídeo — essas não podem ir ao ar.")
    sys.exit(1 if graves else 0)


if __name__ == "__main__":
    main()

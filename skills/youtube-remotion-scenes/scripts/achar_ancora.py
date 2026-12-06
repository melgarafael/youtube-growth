#!/usr/bin/env python3
"""Acha o segundo EXATO de uma palavra/frase na fala — é o `anchor` de cada cena do EDL.

A cena entra em `at = anchor − 0.4`; errar a âncora por 2s é o defeito que mais quebra o
sync (a cena tem de nascer junto da palavra, nunca depois). Procurar no .txt dá o início do SEGMENTO, não da
palavra — por isso este script lê o words.json.

Uso:
    achar_ancora.py <words.json> "frase ou palavra" [janela_ini_s] [janela_fim_s]

Imprime todas as ocorrências: tempo da PRIMEIRA palavra do trecho casado + o contexto.
"""
import json
import re
import sys
import unicodedata


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    # o whisper devolve cada palavra com o espaço à frente (" mega") — sem o strip nenhum
    # token bate com o alvo e a busca não acha nada
    return re.sub(r"[^a-z0-9 ]", "", s).strip()


def main():
    words = json.load(open(sys.argv[1]))["words"]
    alvo = norm(sys.argv[2]).split()
    ini = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0
    fim = float(sys.argv[4]) if len(sys.argv) > 4 else 1e9

    toks = [(norm(w["word"]), w) for w in words]
    toks = [(t, w) for t, w in toks if t]
    n = len(alvo)
    achou = 0
    for i in range(len(toks) - n + 1):
        if [t for t, _ in toks[i:i + n]] == alvo:
            w0 = toks[i][1]
            if not (ini <= w0["start"] <= fim):
                continue
            achou += 1
            ctx = "".join(x["word"] for _, x in toks[max(0, i - 8):i + n + 8]).strip()
            m, s = divmod(w0["start"], 60)
            print(f"anchor={w0['start']:.2f}  ({int(m):02d}:{s:05.2f})   at={w0['start']-0.4:.2f}")
            print(f"   …{ctx}…\n")
    if not achou:
        print("não achou — tente menos palavras (a transcrição erra termos técnicos)")


if __name__ == "__main__":
    main()

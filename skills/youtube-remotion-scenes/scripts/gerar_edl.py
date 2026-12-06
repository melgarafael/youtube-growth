#!/usr/bin/env python3
"""Gera o edl.json a partir de uma lista de cenas ancoradas em PALAVRAS da fala.

Por que existe: escrever `at` à mão é o defeito que mais quebra o sync. Aqui cada cena diz
*em que frase* ela nasce; o script acha a palavra no words.json (relógio do BRUTO, onde a
transcrição rodou), converte para o relógio do CORTE (cortes + velocidade, ver tempo_corte.py),
aplica o lead de 0,4 s (a cena nasce um pouco antes da palavra) e encaixa na grade de frames.
Avisa sobreposição — duas cenas na tela ao mesmo tempo quase sempre é erro de mapa.

cenas.json = {
  "footage": "corte.mp4",                      # o vídeo que o build_video.py vai montar
  "padrao": {"comp": "MotionCartaoVidro", "mode": "partial", "glass": true,
             "props": {"transparent": true, "durF": 120}},   # opcional: herdado por toda cena
  "cenas": [
    {"hint": 8, "frase": "canal dark", "props": {"titulo": "canal dark", "rotulo": "todo mundo falando"}},
    {"hint": 600, "frase": "4 GB", "mode": "full", "props": {"titulo": "de RAM já basta", "durF": 66}},
    {"t": 1325.0, "comp": "MotionNumero", "props": {"...": "..."}}      # tempo fixo no bruto
  ]
}
  hint = segundo aproximado no bruto (a busca começa em hint − 2 s) · frase = as palavras ditas.

Uso: gerar_edl.py <cenas.json> <bruto.words.json> <saida edl.json> [--cortes cortes.json]
                  [--velocidade 1.0] [--lead 0.4] [--fps 30]
"""
import argparse
import copy
import json
import os
import re
import sys
import unicodedata

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tempo_corte import Relogio  # noqa: E402


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    return re.sub(r"[^a-z0-9]", "", "".join(c for c in s if unicodedata.category(c) != "Mn"))


def carregar_palavras(path):
    d = json.load(open(path))
    ws = d["words"] if isinstance(d, dict) and "words" in d else [w for s in d["segments"] for w in s.get("words", [])]
    # aceita {"word"} (merge_chunks.py) e {"w"} (formato curto)
    return [(float(w["start"]), norm(w.get("word", w.get("w", "")))) for w in ws if norm(w.get("word", w.get("w", "")))]


def achar(palavras, hint, frase):
    alvo = [norm(x) for x in frase.split() if norm(x)]
    for i, (t, _) in enumerate(palavras):
        if t < hint - 2:
            continue
        if [p for _, p in palavras[i:i + len(alvo)]] == alvo:
            return t
    sys.exit(f"!! não achei '{frase}' depois de {hint - 2:.1f}s no bruto — confira com achar_ancora.py")


def mesclar(base, extra):
    out = copy.deepcopy(base)
    for k, v in extra.items():
        out[k] = mesclar(out[k], v) if isinstance(v, dict) and isinstance(out.get(k), dict) else v
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cenas")
    ap.add_argument("words")
    ap.add_argument("saida")
    ap.add_argument("--cortes")
    ap.add_argument("--velocidade", type=float, default=1.0)
    ap.add_argument("--lead", type=float, default=0.4)
    ap.add_argument("--fps", type=int, default=30)
    a = ap.parse_args()

    spec = json.load(open(a.cenas))
    palavras = carregar_palavras(a.words)
    rel = Relogio(a.cortes, a.velocidade)
    padrao = spec.get("padrao", {})

    itens = []
    for c in spec["cenas"]:
        cena = mesclar(padrao, {k: v for k, v in c.items() if k not in ("hint", "frase", "t")})
        bruto = float(c["t"]) if "t" in c else achar(palavras, float(c["hint"]), c["frase"])
        cena["at"] = max(0.1, round((rel.corte(bruto) - a.lead) * a.fps) / a.fps)
        cena["_bruto"] = round(bruto, 2)
        if "comp" not in cena or "props" not in cena or "durF" not in cena["props"]:
            sys.exit(f"!! cena sem comp/props.durF (frase {c.get('frase')!r}) — defina no item ou em 'padrao'")
        cena.setdefault("mode", "partial")
        itens.append(cena)

    itens.sort(key=lambda c: c["at"])
    fim_ant = -1.0
    for c in itens:
        fim = c["at"] + c["props"]["durF"] / a.fps
        rot = c["props"].get("titulo") or c["comp"]
        if c["at"] < fim_ant + 0.3:
            print(f"⚠️ SOBREPÕE: {rot} em {c['at']:.2f}s (anterior termina {fim_ant:.2f}s)")
        fim_ant = max(fim_ant, fim)
        b = c["_bruto"]
        print(f"{int(b // 60):02d}:{b % 60:04.1f} bruto → {c['at']:8.2f}s  {c['mode']:7s} {rot}")

    edl = {"footage": spec["footage"], "fps": a.fps, "scenes": itens}
    json.dump(edl, open(a.saida, "w"), indent=1, ensure_ascii=False)
    print(f"{len(itens)} cenas → {a.saida}  (rode validar_edl.py antes do render)")


if __name__ == "__main__":
    main()

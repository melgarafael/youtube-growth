#!/usr/bin/env python3
"""Gera o props JSON da legenda karaoke a partir de um words.json (saída do transcribe_words.py).
Alimenta a composição Remotion ReelCaptioned (passo 3 do pipeline da skill instagram-reels-shorts).

Uso:  make_props.py <words.json> <footage_em_public.mp4> [saida.json]
        [--width 720] [--height 1280] [--font N] [--yanchor 0.68] [--maxchars 20]

- fontSize default escala com a largura (≈64 p/ 720, ≈96 p/ 1080).
- O footage deve estar em <plugin>/skills/youtube-remotion-scenes/project/public/ (staticFile).
- Corrija erros óbvios do whisper (ex.: "IA"→"A") no words.json ANTES, ou edite o props na mão.
"""
import json, sys, argparse

def main():
    p = argparse.ArgumentParser()
    p.add_argument("words"); p.add_argument("src")
    p.add_argument("out", nargs="?")
    p.add_argument("--width", type=int, default=720)
    p.add_argument("--height", type=int, default=1280)
    p.add_argument("--font", type=int, default=0)  # 0 = auto pela largura
    p.add_argument("--yanchor", type=float, default=0.68)
    p.add_argument("--maxchars", type=int, default=20)
    a = p.parse_args()

    words = json.load(open(a.words))["words"]
    if not words:
        sys.exit("words.json vazio — transcreva primeiro")
    font = a.font or round(a.width * 96 / 1080)  # proporcional ao render de 1080
    props = {"src": a.src, "words": words, "maxChars": a.maxchars,
             "fontSize": font, "yAnchor": a.yanchor, "width": a.width, "height": a.height}
    out = a.out or a.words.replace(".words.json", "") + ".props.json"
    json.dump(props, open(out, "w"), ensure_ascii=False)
    dur = round(words[-1]["end"] + 0.6, 1)
    print(f"PROPS: {out}  ({len(words)} palavras · ~{dur}s · {a.width}x{a.height} · font {font})")

if __name__ == "__main__":
    main()

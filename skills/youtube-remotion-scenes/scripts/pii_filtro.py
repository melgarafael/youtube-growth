#!/usr/bin/env python3
"""pii_caixas.json (relógio do BRUTO) → cadeia de drawbox no relógio do CORTE, para o ffmpeg.

Caixa parada vira uma faixa só; caixa em movimento (zoom da gravação) vira várias curtas.
Cobre com COR SÓLIDA do fundo (branco em tela clara, grafite em tela escura) — sólido não
deixa o OCR da plataforma reconstruir o dígito, blur às vezes deixa.

Uso:  pii_filtro.py <pii_caixas.json> <saida_filtro.txt> [--cortes cortes.json] [--velocidade 1.0]
                    [--folga 0.5] [--pad 8] [--largura 1920 --altura 1080]
Depois: ffmpeg -i corte.mp4 -filter_script:v <saida_filtro.txt> -c:a copy corte-pii.mp4
        e confira com pii_ocr.py varrer corte-pii.mp4 (tem de dar 0 achado).
Grava também <saida>.trilhas.json (de, ate, caixa, txt) para auditoria.
"""
import argparse
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tempo_corte import Relogio  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument("caixas"); ap.add_argument("saida")
ap.add_argument("--cortes"); ap.add_argument("--velocidade", type=float, default=1.0)
ap.add_argument("--folga", type=float, default=0.5); ap.add_argument("--pad", type=int, default=8)
ap.add_argument("--largura", type=int, default=1920); ap.add_argument("--altura", type=int, default=1080)
a = ap.parse_args()
rel = Relogio(a.cortes, a.velocidade)

cx = json.load(open(a.caixas))
trilhas = []  # [t0, t1, x0, y0, x1, y1, claro, txt]
for c in cx:
    x0, y0, x1, y1 = c["x"], c["y"], c["x"] + c["w"], c["y"] + c["h"]
    for tr in reversed(trilhas[-60:]):
        if c["t"] - tr[1] <= 0.8 and abs((x0 + x1) / 2 - (tr[2] + tr[4]) / 2) < 14 and abs((y0 + y1) / 2 - (tr[3] + tr[5]) / 2) < 8:
            tr[1] = c["t"]; tr[2] = min(tr[2], x0); tr[3] = min(tr[3], y0); tr[4] = max(tr[4], x1); tr[5] = max(tr[5], y1)
            break
    else:
        trilhas.append([c["t"], c["t"], x0, y0, x1, y1, c["claro"], c["txt"]])

linhas = []
for t0, t1, x0, y0, x1, y1, claro, txt in trilhas:
    ini, fim = rel.corte(t0 - a.folga), rel.corte(t1 + a.folga)
    if fim - ini < 0.04:
        continue  # caiu inteira dentro de um trecho cortado
    x, y = max(0, x0 - a.pad), max(0, y0 - a.pad)
    w, h = min(a.largura, x1 + a.pad) - x, min(a.altura, y1 + a.pad) - y
    linhas.append(f"drawbox=x={x}:y={y}:w={w}:h={h}:color={'white' if claro else '0x20242b'}:t=fill:"
                  f"enable='between(t,{ini:.3f},{fim:.3f})'")
open(a.saida, "w").write(",\n".join(linhas) or "null")
json.dump([{"de": round(rel.corte(t[0] - a.folga), 2), "ate": round(rel.corte(t[1] + a.folga), 2), "caixa": t[2:6], "txt": t[7]}
           for t in trilhas], open(a.saida + ".trilhas.json", "w"), ensure_ascii=False, indent=0)
print(len(cx), "detecções →", len(trilhas), "trilhas →", len(linhas), "caixas no corte →", a.saida)

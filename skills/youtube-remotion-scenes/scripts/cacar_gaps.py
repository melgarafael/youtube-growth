#!/usr/bin/env python3
"""Cruza os cortes VISUAIS do vídeo com a transcrição para achar trecho perdido na edição.

A ideia: num vídeo já limpo de silêncio, quase todo corte é "seco" no áudio — isso não
distingue nada. O que distingue é a IMAGEM. Corte de silêncio junta dois frames quase
idênticos (ele estava parado); um trecho que SUMIU junta frames muito diferentes (mudou de
posição, de tela, de assunto). Então: pegar os cortes visuais fortes e mostrar a fala imediatamente
antes e depois — a frase que não fecha denuncia o buraco.

Entrada:
  words.json  — saída do merge_chunks.py
  scdet.log   — ffmpeg -vf "scale=320:180,scdet=threshold=8" -f null -

Uso: cacar_gaps.py <words.json> <scdet.log> [score_minimo]
"""
import json
import re
import sys

# Um gap de áudio acima disto, num vídeo já cortado, é emenda de gravação — não respiro.
GAP_AUDIO_S = 0.7


def main():
    words_path, scdet_path = sys.argv[1], sys.argv[2]
    score_min = float(sys.argv[3]) if len(sys.argv) > 3 else 45.0

    words = json.load(open(words_path))["words"]
    cortes = []
    for m in re.finditer(r"lavfi\.scd\.score:\s*([\d.]+),\s*lavfi\.scd\.time:\s*([\d.]+)", open(scdet_path, errors="ignore").read()):
        score, t = float(m.group(1)), float(m.group(2))
        if score >= score_min:
            cortes.append((t, score))

    # Cortes seguidos (<1s) são a mesma transição — fica o mais forte.
    agrupados = []
    for t, sc in cortes:
        if agrupados and t - agrupados[-1][0] < 1.0:
            if sc > agrupados[-1][1]:
                agrupados[-1] = (t, sc)
        else:
            agrupados.append((t, sc))

    print(f"# {len(agrupados)} cortes visuais com score >= {score_min}\n")
    for t, sc in agrupados:
        antes = [w for w in words if w["end"] <= t][-12:]
        depois = [w for w in words if w["start"] >= t][:12]
        if not antes or not depois:
            continue
        gap = depois[0]["start"] - antes[-1]["end"]
        marca = "  ⚠️GAP-AUDIO" if gap > GAP_AUDIO_S else ""
        mm, ss = divmod(int(t), 60)
        print(f"[{mm:02d}:{ss:02d}] score {sc:.0f} · gap {gap:.2f}s{marca}")
        print(f"   …{''.join(w['word'] for w in antes).strip()}")
        print(f"   ▸ {''.join(w['word'] for w in depois).strip()}…\n")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Junta os chunks do transcribe_fast.py num único words.json + srt + txt com timestamps.

A borda: cada chunk foi transcrito com OVERLAP_S a mais, então a fala que cruza o corte
nasce inteira no chunk anterior. Aqui ficam apenas os segmentos que COMEÇAM dentro da
janela nominal do chunk — o eco do overlap cai fora e nada duplica.

Uso: merge_chunks.py <chunks_dir> <saida_sem_extensao>
"""
import glob
import json
import os
import sys


def ts(t):
    h, r = divmod(t, 3600)
    m, s = divmod(r, 60)
    return f"{int(h):02d}:{int(m):02d}:{s:06.3f}".replace(".", ",")


def _check():
    """Self-check da regra de borda: a fala repetida no overlap não pode sair duplicada."""
    import tempfile

    def w(t0, t1, txt):
        return {"start": t0, "end": t1, "word": txt}

    d = tempfile.mkdtemp()
    # chunk A cobre 0-10 e invade até 12 (overlap); chunk B começa em 10 e repete 10-12.
    json.dump({"offset": 0, "nominal_end": 10, "segments": [
        {"start": 8.0, "end": 12.0, "text": " a b c d", "words": [
            w(8, 9, " a"), w(9, 10, " b"), w(10, 11, " c"), w(11, 12, " d")]}]},
        open(os.path.join(d, "chunk_000000.json"), "w"))
    json.dump({"offset": 10, "nominal_end": 20, "segments": [
        {"start": 10.0, "end": 12.0, "text": " c d", "words": [w(10, 11, " c"), w(11, 12, " d")]},
        {"start": 12.0, "end": 14.0, "text": " e f", "words": [w(12, 13, " e"), w(13, 14, " f")]}]},
        open(os.path.join(d, "chunk_000010.json"), "w"))
    sys.argv = ["", d, os.path.join(d, "out")]
    main()
    texto = open(os.path.join(d, "out.txt")).read()
    assert texto.count("c d") == 1, f"borda duplicou: {texto!r}"
    assert "e f" in texto, f"perdeu fala depois da borda: {texto!r}"
    print("check ok")


def main():
    if sys.argv[1] == "--check":
        return _check()
    chunks_dir, out_base = sys.argv[1], sys.argv[2]
    segs = []
    files = sorted(glob.glob(os.path.join(chunks_dir, "chunk_*.json")))
    if not files:
        sys.exit(f"nenhum chunk em {chunks_dir}")
    # Cursor do tempo já coberto. O chunk anterior transcreveu OVERLAP_S a mais, então a fala
    # da borda existe nos dois — sem isto ela sai duplicada no meio da transcrição (visto no
    # 1º uso: "ela passa por uma etapa de processamento" repetido em 09:55 e 10:00).
    last_end = -1.0
    for path in files:
        with open(path) as f:
            data = json.load(f)
        for seg in data["segments"]:
            if seg["end"] <= last_end + 0.05:
                continue  # inteiramente dentro do que o chunk anterior já cobriu
            if seg["start"] < last_end:
                # sobreposição parcial: fica só o que é novo, palavra a palavra
                novas = [w for w in seg.get("words", []) if w["start"] >= last_end - 0.05]
                if not novas:
                    continue
                seg["words"] = novas
                seg["start"] = novas[0]["start"]
                seg["text"] = "".join(w["word"] for w in novas)
            segs.append(seg)
            last_end = seg["end"]

    words = [w for s in segs for w in s.get("words", [])]
    with open(out_base + ".words.json", "w") as f:
        json.dump({"segments": segs, "words": words}, f, ensure_ascii=False)

    with open(out_base + ".srt", "w") as f:
        for i, s in enumerate(segs, 1):
            f.write(f"{i}\n{ts(s['start'])} --> {ts(s['end'])}\n{s['text'].strip()}\n\n")

    # Uma linha por segmento com [mm:ss] na frente — é o formato que se lê rápido para
    # mapear a narrativa e caçar gaps.
    with open(out_base + ".txt", "w") as f:
        for s in segs:
            m, sec = divmod(int(s["start"]), 60)
            f.write(f"[{m:02d}:{sec:02d}] {s['text'].strip()}\n")

    cobertura = segs[-1]["end"] - segs[0]["start"] if segs else 0
    print(f"{len(segs)} segmentos · {len(words)} palavras · {cobertura/60:.1f} min cobertos")
    print(f"→ {out_base}.words.json / .srt / .txt")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Transcreve um vídeo com tempo PALAVRA A PALAVRA (base do auto-cut). Local (mlx-whisper).

v2 (19/11/2026) — FATIA PELO SOM antes de transcrever.
A v1 mandava o áudio inteiro ao whisper. Em gravação com trechos longos sem fala (ele operando a
tela calado) o modelo entra em laço e alucina: num trecho real de 6 min saiu "E aí E aí E aí…" e
"Legenda Adriana Zanotto", com ~35 s de fala transcrita de verdade — e o corte, que confiava nisso,
removeu 351 s de 360. Agora só o que TEM SOM vai ao modelo, em blocos de até ~28 s, cada um sem o
contexto do anterior (é o contexto que alimenta o laço e engole take repetido).

Uso:  transcribe_words.py <video.mp4> [saida.words.json]
"""
import subprocess, sys, os, json, re
import numpy as np
import mlx_whisper
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from energia import envelope_db, trechos_de_som, SR, HOP, FFMPEG

MODELO = "mlx-community/whisper-large-v3-turbo"
# frases que o whisper inventa em silêncio/ruído (vêm das legendas com que foi treinado)
ALUCINACAO = re.compile(r"legenda\w* (adriana|por|pela)|amara\.org|inscreva-se no canal|obrigad[oa] por assistir", re.I)


def blocos(db, maximo=28.0, junta=1.0, folga=0.25):
    """Agrupa os trechos de som em blocos de até `maximo` s, quebrando sempre numa pausa."""
    out = []
    for a, b in trechos_de_som(db):
        s, e = a * HOP / SR, b * HOP / SR
        if out and s - out[-1][1] <= junta and e - out[-1][0] <= maximo:
            out[-1][1] = e
        else:
            out.append([s, e])
    return [(max(0.0, s - folga), e + folga) for s, e in out if e - s >= 0.15]


def main():
    video = sys.argv[1]
    out = sys.argv[2] if len(sys.argv) > 2 else os.path.splitext(video)[0] + ".words.json"
    pcm = subprocess.run([FFMPEG, "-v", "error", "-i", video, "-vn", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(pcm, dtype=np.int16).astype(np.float32) / 32768.0
    bl = blocos(envelope_db(video))
    words, descartes = [], 0
    for k, (s, e) in enumerate(bl):
        r = mlx_whisper.transcribe(x[int(s * SR):int(e * SR)], path_or_hf_repo=MODELO, language="pt",
                                   word_timestamps=True, condition_on_previous_text=False, verbose=None)
        for seg in r.get("segments", []):
            ws = seg.get("words", [])
            toks = [w["word"].strip().lower() for w in ws]
            # laço: a mesma palavra 5+ vezes seguidas, ou texto que comprime demais ("journal journal…")
            laco = any(len(set(toks[i:i + 5])) == 1 for i in range(max(0, len(toks) - 4)))
            if (ALUCINACAO.search(seg.get("text", "")) or seg.get("no_speech_prob", 0) > 0.8
                    or seg.get("compression_ratio", 0) > 2.4 or laco):
                descartes += 1; continue
            for w in ws:
                words.append({"w": w["word"].strip(), "start": round(s + w["start"], 3), "end": round(s + w["end"], 3)})
        if k % 25 == 0: print(f"  …bloco {k}/{len(bl)}", flush=True)
    dur = len(x) / SR
    json.dump({"words": words, "duration": round(dur, 2), "metodo": "blocos-por-som-v2"}, open(out, "w"),
              ensure_ascii=False, indent=0)
    com_som = sum(e - s for s, e in bl)
    print(f"WORDS: {out}  ({len(words)} palavras · {dur/60:.1f}min, {com_som/60:.1f}min com som em {len(bl)} blocos"
          + (f" · {descartes} trecho(s) de alucinação descartado(s)" if descartes else "") + ")")


if __name__ == "__main__":
    main()

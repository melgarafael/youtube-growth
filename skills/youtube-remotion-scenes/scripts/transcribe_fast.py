#!/usr/bin/env python3
"""Transcreve áudio longo com word timestamps, em chunks RESUMÍVEIS.

Por que existe: o CLI `mlx_whisper` transcreve o arquivo inteiro num processo só e só
escreve no fim — num vídeo de 90min com --word-timestamps isso é ~1x tempo real e qualquer
morte do processo perde tudo. Aqui o modelo carrega UMA vez (API Python), cada chunk é salvo
assim que fica pronto, e rodar de novo pula o que já existe. Duas ou três faixas em paralelo
cabem num Mac M-series e cortam o tempo total.

Backend (escolhido sozinho; força com YTG_WHISPER_BACKEND=mlx|faster):
  mlx      mlx_whisper (Mac Apple Silicon, large-v3-turbo) — se o import funcionar;
  faster   faster-whisper em CPU, compute_type int8 (VPS Linux sem GPU). Modelo por
           YTG_WHISPER_MODEL (padrão "small"; "medium" erra menos e leva ~2,5x mais).
Os dois gravam o MESMO contrato: chunk_<s>.json = {offset, nominal_end, segments:[{start, end,
text, words:[{start, end, word, probability}]}]}, que o merge_chunks.py e o achar_ancora.py leem.

Uso:
    transcribe_fast.py <audio.wav> <outdir> [start_s] [end_s] [chunk_s] [--lang pt]

Depois:  merge_chunks.py <outdir> <saida.json>   (junta e resolve as bordas)
"""
import json
import os
import sys

SAMPLE_RATE = 16000
# Overlap para a fala que cruza a borda do chunk: o segmento nasce inteiro no chunk anterior
# e o merge descarta a repetição do seguinte.
OVERLAP_S = 8.0


def backend():
    """(nome, carregar_audio(path) -> np.float32 16 kHz, transcrever(audio, lang) -> [segments])."""
    pedido = os.environ.get("YTG_WHISPER_BACKEND", "").lower()
    if pedido in ("", "mlx"):
        try:
            import mlx_whisper
            from mlx_whisper.audio import load_audio

            def transcrever(audio, lang):
                return mlx_whisper.transcribe(
                    audio, path_or_hf_repo="mlx-community/whisper-large-v3-turbo", language=lang,
                    word_timestamps=True,
                    # Sem isto o modelo arrasta o contexto do chunk anterior e entra em loop de
                    # repetição em trechos longos — além de ficar mais lento.
                    condition_on_previous_text=False, verbose=False)["segments"]
            return "mlx", load_audio, transcrever
        except ImportError:
            if pedido == "mlx":
                raise
    from faster_whisper import WhisperModel

    nome = os.environ.get("YTG_WHISPER_MODEL", "small")
    threads = int(os.environ.get("YTG_WHISPER_THREADS") or max(1, (os.cpu_count() or 2) - 1))
    modelo = WhisperModel(nome, device="cpu", compute_type="int8", cpu_threads=threads)

    def transcrever(audio, lang):
        segs, _ = modelo.transcribe(audio, language=lang, word_timestamps=True,
                                    condition_on_previous_text=False, vad_filter=False)
        return [{"start": s.start, "end": s.end, "text": s.text,
                 "words": [{"start": w.start, "end": w.end, "word": w.word, "probability": w.probability}
                           for w in (s.words or [])]} for s in segs]
    return f"faster-whisper/{nome}/cpu-int8", carregar_ffmpeg, transcrever


def carregar_ffmpeg(path):
    """Áudio → float32 mono 16 kHz via ffmpeg. Não usa o decode_audio do faster-whisper: ele
    depende da versão do PyAV, e a combinação errada quebra a fase 1 inteira na VPS."""
    import shutil, subprocess
    import numpy as np
    ffmpeg = os.environ.get("FFMPEG") or shutil.which("ffmpeg") or "ffmpeg"
    raw = subprocess.run([ffmpeg, "-v", "error", "-i", path, "-f", "f32le", "-ac", "1",
                          "-ar", str(SAMPLE_RATE), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def main():
    args = [a for a in sys.argv[1:]]
    lang = "pt"
    if "--lang" in args:
        i = args.index("--lang"); lang = args[i + 1]; del args[i:i + 2]
    audio_path, outdir = args[0], args[1]
    start_s = float(args[2]) if len(args) > 2 else 0.0
    end_s = float(args[3]) if len(args) > 3 else None
    chunk_s = float(args[4]) if len(args) > 4 else 300.0

    os.makedirs(outdir, exist_ok=True)
    nome, carregar, transcrever = backend()
    print(f"backend: {nome} · idioma {lang}", flush=True)
    audio = carregar(audio_path)
    total_s = len(audio) / SAMPLE_RATE
    if end_s is None or end_s > total_s:
        end_s = total_s

    t = start_s
    while t < end_s:
        out = os.path.join(outdir, f"chunk_{int(round(t)):06d}.json")
        if os.path.exists(out):
            t += chunk_s
            continue
        lo = int(t * SAMPLE_RATE)
        hi = int(min(t + chunk_s + OVERLAP_S, total_s) * SAMPLE_RATE)
        segments = transcrever(audio[lo:hi], lang)
        for seg in segments:
            seg["start"] += t
            seg["end"] += t
            for w in seg.get("words", []):
                w["start"] += t
                w["end"] += t
        payload = {"offset": t, "nominal_end": min(t + chunk_s, end_s), "segments": segments}
        with open(out + ".tmp", "w") as f:
            json.dump(payload, f, ensure_ascii=False)
        os.replace(out + ".tmp", out)  # chunk pela metade nunca conta como pronto na retomada
        print(f"[ok] {t:.0f}s → {min(t+chunk_s, end_s):.0f}s  ({len(segments)} segs)", flush=True)
        t += chunk_s
    print("== PRONTO ==", flush=True)


if __name__ == "__main__":
    main()

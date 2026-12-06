#!/usr/bin/env python3
"""Transcreve um vídeo/áudio local com timestamps (SRT + words.json + txt), sem subir nada.

Extrai o áudio com ffmpeg e usa o transcribe_fast.py (backend automático: mlx_whisper no Mac
Apple Silicon, faster-whisper em CPU na VPS Linux) + merge_chunks.py.

Uso:  transcribe.py <video.mp4> [saida_sem_extensao] [--lang pt]
Depois: ache o SEGUNDO EXATO de cada fala-chave com achar_ancora.py no .words.json —
é o `anchor` de cada cena no EDL. A cena reforça a fala NO MOMENTO em que ela é dita.
"""
import os, shutil, subprocess, sys, tempfile

AQUI = os.path.dirname(os.path.abspath(__file__))


def main():
    args = sys.argv[1:]
    lang = ["--lang", args.pop(args.index("--lang") + 1)] if "--lang" in args else []
    if "--lang" in args: args.remove("--lang")
    video = args[0]
    base = args[1] if len(args) > 1 else os.path.splitext(video)[0]
    ffmpeg = os.environ.get("FFMPEG") or shutil.which("ffmpeg") or "ffmpeg"
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, "audio.wav")
        subprocess.run([ffmpeg, "-y", "-v", "error", "-i", video, "-ar", "16000", "-ac", "1",
                        "-c:a", "pcm_s16le", wav], check=True)
        chunks = base + ".chunks"  # fica ao lado da saída: rodar de novo retoma de onde parou
        subprocess.run([sys.executable, os.path.join(AQUI, "transcribe_fast.py"), wav, chunks, *lang], check=True)
    subprocess.run([sys.executable, os.path.join(AQUI, "merge_chunks.py"), chunks, base], check=True)


if __name__ == "__main__":
    main()

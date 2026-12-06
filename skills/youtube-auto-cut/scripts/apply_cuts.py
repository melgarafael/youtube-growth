#!/usr/bin/env python3
"""Aplica a cut-list: remove os intervalos aprovados e devolve o footage LIMPO.

v2 (19/11/2026) — UMA passada de vídeo e áudio emendado amostra a amostra.
A v1 encodava cada trecho mantido num arquivo e concatenava: cada emenda carregava o arredondamento
do AAC (blocos de ~21 ms) e nenhum fade, então todo corte podia estalar e o áudio escorregava
alguns ms por emenda. Agora o áudio é fatiado em PCM nas MESMAS fronteiras de frame do vídeo, com
micro-fade de 6 ms em cada emenda (não se ouve, mas mata o clique), e é encodado uma vez só.

Uso:  apply_cuts.py <video.mp4> <cuts.json> [saida.mp4] [--levels 1,2,3] [--min-conf 0.0]
  --levels   : níveis a aplicar. Default 1,2 (o automático); some 3 depois de aprovar os retakes.
  --min-conf : ignora cortes abaixo dessa confiança.
Depois: re-transcreva o LIMPO e rode o motion sobre ele (os tempos mudaram).
"""
import sys, json, os, subprocess, argparse, tempfile
import numpy as np

import shutil
# Mac (homebrew) ou máquina remota/contêiner (PATH): o mesmo script roda nos dois.
FFMPEG = "/opt/homebrew/bin/ffmpeg" if os.path.exists("/opt/homebrew/bin/ffmpeg") else shutil.which("ffmpeg")
FFPROBE = "/opt/homebrew/bin/ffprobe" if os.path.exists("/opt/homebrew/bin/ffprobe") else shutil.which("ffprobe")
SR, CH, FADE = 48000, 2, 0.006


def probe(path, entries, stream=None):
    cmd = [FFPROBE, "-v", "error"] + (["-select_streams", stream] if stream else []) + \
          ["-show_entries", entries, "-of", "default=noprint_wrappers=1:nokey=1", path]
    out = subprocess.run(cmd, capture_output=True, text=True).stdout.strip().splitlines()
    return out[0] if out else ""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video"); ap.add_argument("cuts"); ap.add_argument("out", nargs="?")
    ap.add_argument("--levels", default="1,2"); ap.add_argument("--min-conf", type=float, default=0.0)
    # 1,2x é o padrão herdado do canal de referência: no corte manual do editor de lá, o
    # intervalo entre palavras do bruto / do corte deu 1,20 em 3.591 pares. Meça no SEU canal. Acelera vídeo e áudio
    # juntos, sem mudar o tom. `--velocidade 1` desliga.
    ap.add_argument("--velocidade", type=float, default=1.2)
    a = ap.parse_args()
    V = a.velocidade
    out = a.out or os.path.splitext(a.video)[0] + ".cut.mp4"
    levels = {int(x) for x in a.levels.split(",")}
    fr = probe(a.video, "stream=r_frame_rate", "v:0")
    num, den = (fr.split("/") + ["1"])[:2]
    FPS = float(num) / float(den)
    D = float(probe(a.video, "format=duration"))

    cuts = sorted((c for c in json.load(open(a.cuts))["cuts"]
                   if c["level"] in levels and c.get("confidence", 1) >= a.min_conf), key=lambda c: c["start"])
    keep, cur = [], 0.0
    for c in cuts:
        if c["start"] > cur + 0.03: keep.append((cur, c["start"]))
        cur = max(cur, c["end"])
    if cur < D - 0.03: keep.append((cur, D))
    # fronteiras em FRAMES inteiros: vídeo e áudio cortam exatamente no mesmo lugar
    frames = [(round(s * FPS), round(e * FPS)) for s, e in keep]
    frames = [(fa, fb) for fa, fb in frames if fb > fa]

    tmp = tempfile.mkdtemp(prefix="_cut_", dir=os.path.dirname(os.path.abspath(out)))
    pcm_in, pcm_out, filtro = f"{tmp}/in.pcm", f"{tmp}/out.pcm", f"{tmp}/select.txt"
    try:
        subprocess.run([FFMPEG, "-y", "-v", "error", "-i", a.video, "-vn", "-ac", str(CH), "-ar", str(SR),
                        "-f", "s16le", pcm_in], check=True)
        audio = np.memmap(pcm_in, dtype=np.int16, mode="r").reshape(-1, CH)
        nfade = int(FADE * SR)
        rampa = np.linspace(0.0, 1.0, nfade, dtype=np.float32)[:, None]
        with open(pcm_out, "wb") as f:
            for k, (fa, fb) in enumerate(frames):
                sa, sb = round(fa / FPS * SR), min(round(fb / FPS * SR), len(audio))
                seg = np.array(audio[sa:sb], dtype=np.float32)
                falta = (round(fb / FPS * SR) - round(fa / FPS * SR)) - len(seg)
                if falta > 0:  # vídeo mais longo que o áudio no fim do arquivo: completa com silêncio
                    seg = np.vstack([seg, np.zeros((falta, CH), dtype=np.float32)])
                if len(seg) > 2 * nfade:
                    if k > 0: seg[:nfade] *= rampa
                    if k < len(frames) - 1: seg[-nfade:] *= rampa[::-1]
                f.write(seg.astype(np.int16).tobytes())
        # Soma em ÁRVORE, não em fila: 532 termos encadeados estouraram o avaliador de expressão do
        # ffmpeg 5.1 ("Cannot allocate memory") no primeiro vídeo inteiro. Agrupando de 8 em 8 a
        # profundidade fica em ~4 níveis para qualquer tamanho de vídeo.
        termos = [f"between(n\\,{fa}\\,{fb - 1})" for fa, fb in frames]
        while len(termos) > 1:
            termos = ["(" + "+".join(termos[i:i + 8]) + ")" for i in range(0, len(termos), 8)]
        expr = termos[0]
        # fps= antes do select: gravação de tela costuma vir com taxa variável, e `n` conta frames.
        open(filtro, "w").write(f"fps={num}/{den},select='{expr}',setpts=N/({num}/{den})/TB"
                                + (f",setpts=PTS/{V},fps={num}/{den}" if V != 1.0 else ""))
        # ffmpeg 7+ lê o filtro de arquivo com "-/filter:v"; o 5.x do Debian só conhece -filter_script:v.
        ver = subprocess.run([FFMPEG, "-version"], capture_output=True, text=True).stdout.split()[2]
        maior = int("".join(c for c in ver.split(".")[0] if c.isdigit()) or 0)
        filtro_arg = ["-/filter:v", filtro] if maior >= 7 else ["-filter_script:v", filtro]
        print(f"  {len(frames)} trechos mantidos · 1 passada de vídeo…", flush=True)
        subprocess.run([FFMPEG, "-y", "-v", "error", "-i", a.video, "-f", "s16le", "-ar", str(SR), "-ac", str(CH),
                        "-i", pcm_out, *filtro_arg, "-map", "0:v:0", "-map", "1:a:0",
                        "-af", (f"atempo={V}," if V != 1.0 else "") + "alimiter=level=false:limit=0.94", "-fps_mode", "cfr",
                        "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p",
                        "-c:a", "aac", "-b:a", "192k", "-shortest", out], check=True)
    finally:
        for p in (pcm_in, pcm_out, filtro):
            if os.path.exists(p): os.remove(p)
        os.rmdir(tmp)
    removed = sum(c["end"] - c["start"] for c in cuts)
    dv = float(probe(out, "stream=duration", "v:0")); da = float(probe(out, "stream=duration", "a:0"))
    print(f"PRONTO: {out}")
    if V != 1.0: print(f"  velocidade {V}x aplicada")
    print(f"  removidos {removed:.0f}s · {D:.0f}s → {dv:.0f}s · vídeo {dv:.3f}s × áudio {da:.3f}s (diferença {abs(dv-da)*1000:.0f} ms)")
    if abs(dv - da) > 0.05:
        print("  ⚠️ vídeo e áudio com durações diferentes — confira o sincronismo no fim do arquivo"); sys.exit(1)


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Mede a EDIÇÃO de um vídeo de referência (não o roteiro — isso é o retention_scan.py).

Dado duro que sai daqui, sem gastar leitura de modelo:
  - trocas visuais (cortes + inserts de tela cheia) por minuto, minuto a minuto
  - duração dos planos: mediana, p90 e os planos mais longos (onde a imagem ficou parada)
  - pausas de fala >= --pausa (o "respiro" que o editor DEIXOU no ar)
  - tiras de frames (1 a cada --passo s) para olhar a edição sem assistir o vídeo

Uso:  medir_edicao.py <video.mp4> [--saida DIR] [--limiar 0.30] [--passo 4] [--pausa 0.6] [--sem-tiras]
Saída: DIR/edicao.json + DIR/tiras/tira_MMSS.jpg + resumo no stdout.

O limiar de cena pega corte seco e insert de tela cheia; overlay pequeno entrando num canto
NÃO conta como troca (por isso o número é o piso, não o teto, do estímulo visual).
"""
import argparse
import json
import os
import re
import statistics
import subprocess
import sys


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True).stderr


def duracao(video):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video],
        capture_output=True, text=True).stdout.strip()
    return float(out)


def cortes(video, limiar):
    err = run(["ffmpeg", "-hide_banner", "-nostats", "-i", video, "-an",
               "-vf", f"scale=320:-2,select='gt(scene,{limiar})',showinfo", "-f", "null", "-"])
    return sorted(float(t) for t in re.findall(r"pts_time:([\d.]+)", err))


def pausas(video, minimo):
    err = run(["ffmpeg", "-hide_banner", "-nostats", "-i", video, "-vn",
               "-af", f"silencedetect=noise=-32dB:d={minimo}", "-f", "null", "-"])
    ini = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    dur = [float(x) for x in re.findall(r"silence_duration: ([\d.]+)", err)]
    return [(round(i, 2), round(d, 2)) for i, d in zip(ini, dur)]


def tiras(video, saida, passo, dur, por_tira=30):
    """Uma tira = 6x5 frames de 320px, um a cada `passo` segundos (2 min por tira com passo 4)."""
    d = os.path.join(saida, "tiras")
    os.makedirs(d, exist_ok=True)
    janela = passo * por_tira
    feitas = []
    t = 0
    while t < dur:
        nome = os.path.join(d, f"tira_{int(t) // 60:02d}{int(t) % 60:02d}.jpg")
        subprocess.run(
            ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-ss", str(t), "-t", str(janela),
             "-i", video, "-an", "-vf", f"fps=1/{passo},scale=320:-2,tile=6x5", "-frames:v", "1",
             "-q:v", "5", nome])
        if os.path.exists(nome):
            feitas.append(nome)
        t += janela
    return feitas


def mmss(s):
    return f"{int(s) // 60:02d}:{int(s) % 60:02d}"


def resumir(cs, ps, dur):
    bordas = [0.0] + cs + [dur]
    planos = [(a, b - a) for a, b in zip(bordas, bordas[1:]) if b - a > 0.04]
    ds = sorted(p[1] for p in planos)
    por_min = [0] * (int(dur // 60) + 1)
    for c in cs:
        por_min[int(c // 60)] += 1
    longos = sorted(planos, key=lambda p: -p[1])[:12]
    return {
        "duracao_s": round(dur, 1),
        "trocas": len(cs),
        "trocas_por_min": round(len(cs) / (dur / 60), 1),
        "plano_mediana_s": round(statistics.median(ds), 2),
        "plano_p90_s": round(ds[int(len(ds) * 0.9)], 2),
        "plano_max_s": round(ds[-1], 1),
        "trocas_0_30s": sum(1 for c in cs if c < 30),
        "trocas_30_60s": sum(1 for c in cs if 30 <= c < 60),
        "trocas_por_minuto": por_min,
        "planos_mais_longos": [{"em": mmss(a), "dur_s": round(d, 1)} for a, d in longos],
        "pausas": len(ps),
        "pausas_por_min": round(len(ps) / (dur / 60), 2),
        "pausa_mediana_s": round(statistics.median([d for _, d in ps]), 2) if ps else 0,
        "pausas_longas": [{"em": mmss(i), "dur_s": d} for i, d in sorted(ps, key=lambda p: -p[1])[:15]],
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--saida")
    ap.add_argument("--limiar", type=float, default=0.30)
    ap.add_argument("--passo", type=int, default=4)
    ap.add_argument("--pausa", type=float, default=0.6)
    ap.add_argument("--sem-tiras", action="store_true")
    a = ap.parse_args()
    saida = a.saida or os.path.dirname(os.path.abspath(a.video))
    os.makedirs(saida, exist_ok=True)

    dur = duracao(a.video)
    cs = cortes(a.video, a.limiar)
    ps = pausas(a.video, a.pausa)
    r = resumir(cs, ps, dur)
    r["cortes_s"] = [round(c, 2) for c in cs]
    r["pausas_s"] = ps
    if not a.sem_tiras:
        r["tiras"] = tiras(a.video, saida, a.passo, dur)
    json.dump(r, open(os.path.join(saida, "edicao.json"), "w"), ensure_ascii=False, indent=1)

    print(f"{mmss(dur)} · {r['trocas']} trocas visuais = {r['trocas_por_min']}/min "
          f"(0-30s: {r['trocas_0_30s']} · 30-60s: {r['trocas_30_60s']})")
    print(f"plano: mediana {r['plano_mediana_s']}s · p90 {r['plano_p90_s']}s · máx {r['plano_max_s']}s")
    print("trocas por minuto:", " ".join(str(n) for n in r["trocas_por_minuto"]))
    print("planos mais longos:", ", ".join(f"{p['em']} ({p['dur_s']}s)" for p in r["planos_mais_longos"][:8]))
    print(f"pausas >= {a.pausa}s: {r['pausas']} = {r['pausas_por_min']}/min · mediana {r['pausa_mediana_s']}s")
    print("pausas mais longas:", ", ".join(f"{p['em']} ({p['dur_s']}s)" for p in r["pausas_longas"][:10]))
    print(f"→ {os.path.join(saida, 'edicao.json')}")


def _selfcheck():
    r = resumir([1.0, 2.0, 40.0, 70.0], [(10.0, 0.8), (50.0, 1.4)], 120.0)
    assert r["trocas"] == 4 and r["trocas_0_30s"] == 2 and r["trocas_30_60s"] == 1
    assert r["trocas_por_minuto"] == [3, 1, 0]
    assert r["plano_max_s"] == 50.0 and r["planos_mais_longos"][0]["em"] == "01:10"
    assert r["pausas_longas"][0]["dur_s"] == 1.4
    print("selfcheck ok")


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--check":
        _selfcheck()
    else:
        main()

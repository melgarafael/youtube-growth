#!/usr/bin/env python3
"""PUNCH-IN: reenquadra o footage em trechos marcados — o estímulo visual mais barato que existe.

Não renderiza cena, não gasta modelo: uma passada de ffmpeg (só vídeo; áudio copiado intacto).
É a cura padrão da LINHA FROUXA que o `checar_ritmo.py` acusa (references/direcao-cinematografica.md).

  câmera:  corte seco para um plano mais fechado na fala-chave (rampa 0) — vira "outra câmera"
  tela:    aproximação suave na região citada (rampa 0.3-0.5) — um ponto focal só

Uso:  punch_in.py <footage.mp4> <punches.json> <saida.mp4> [--crf 16] [--preset medium]
      punch_in.py --check

punches.json = [{"at": 62.4, "dur": 5.0, "zoom": 1.15, "cx": 0.5, "cy": 0.38, "rampa": 0}, ...]
  zoom   1.08-1.20 em câmera (acima disso o 1080p amolece); até 1.6 em tela 4K
  cx,cy  centro do enquadramento, 0-1 (cy 0.38 mantém os olhos no terço superior)
  rampa  segundos de transição na entrada e na saída; 0 = corte seco

Rode ANTES de montar os overlays, e nunca dentro de um trecho coberto por cena `full`
(o punch ficaria escondido). Trechos não podem se sobrepor.
"""
import json
import subprocess
import sys

ZOOM_MAX = 1.6


def validar(punches):
    erros = []
    ps = sorted(punches, key=lambda p: p["at"])
    for p in ps:
        if not 1.0 < p.get("zoom", 1.15) <= ZOOM_MAX:
            erros.append(f"zoom fora de (1.0, {ZOOM_MAX}] em {p['at']}")
        if p["dur"] <= 2 * p.get("rampa", 0):
            erros.append(f"dur menor que as duas rampas em {p['at']}")
        for k in ("cx", "cy"):
            if not 0 <= p.get(k, 0.5) <= 1:
                erros.append(f"{k} fora de 0-1 em {p['at']}")
    for a, b in zip(ps, ps[1:]):
        if a["at"] + a["dur"] > b["at"]:
            erros.append(f"sobreposição: {a['at']}+{a['dur']} passa de {b['at']}")
    return ps, erros


def filtro(ps, w, h):
    """scale por frame (z varia no tempo) + crop de volta ao tamanho original no centro pedido."""
    z, cx, cy = ["1"], [], []
    for p in ps:
        a, b = p["at"], p["at"] + p["dur"]
        ganho = p.get("zoom", 1.15) - 1
        r = p.get("rampa", 0)
        dentro = f"between(t,{a:.3f},{b:.3f})"
        if r > 0:
            env = f"min(1,min((t-{a:.3f})/{r},({b:.3f}-t)/{r}))"
            z.append(f"{ganho:.4f}*{dentro}*{env}")
        else:
            z.append(f"{ganho:.4f}*{dentro}")
        cx.append(f"{p.get('cx', 0.5):.3f}*{dentro}")
        cy.append(f"{p.get('cy', 0.5):.3f}*{dentro}")
    zz = "+".join(z)
    return (f"scale=w='trunc({w}*({zz})/2)*2':h='trunc({h}*({zz})/2)*2':eval=frame:flags=bicubic,"
            f"crop={w}:{h}:x='(iw-{w})*({'+'.join(cx)})':y='(ih-{h})*({'+'.join(cy)})',setsar=1")


def probe(video):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_packets", "-show_entries",
         "stream=width,height,nb_read_packets", "-of", "csv=p=0", video],
        capture_output=True, text=True).stdout.strip().split(",")
    return int(out[0]), int(out[1]), int(out[2])


def aplicar(video, punches, saida, crf="16", preset="medium"):
    ps, erros = validar(punches)
    if erros:
        sys.exit("punches inválidos:\n  " + "\n  ".join(erros))
    w, h, n = probe(video)
    subprocess.run(
        ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", video, "-vf", filtro(ps, w, h),
         "-c:v", "libx264", "-crf", str(crf), "-preset", preset, "-pix_fmt", "yuv420p",
         "-fps_mode", "passthrough", "-c:a", "copy", saida], check=True)
    w2, h2, n2 = probe(saida)
    if (w2, h2, n2) != (w, h, n):   # frame a mais ou a menos = motion dessincronizado lá na frente
        sys.exit(f"❌ saída difere do footage: {w2}x{h2}/{n2} frames × {w}x{h}/{n}")
    print(f"✅ {len(ps)} punch-ins · {w}x{h} · {n} frames (idêntico ao footage) → {saida}")


def _selfcheck():
    import os, tempfile
    d = tempfile.mkdtemp()
    src, out = os.path.join(d, "s.mp4"), os.path.join(d, "o.mp4")
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i",
                    "testsrc2=size=640x360:rate=30:duration=4", "-f", "lavfi", "-i",
                    "sine=frequency=440:duration=4", "-c:v", "libx264", "-preset", "ultrafast",
                    "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", src], check=True)
    _, erros = validar([{"at": 1, "dur": 2, "zoom": 1.2}, {"at": 2, "dur": 1, "zoom": 3}])
    assert len(erros) == 2, erros
    aplicar(src, [{"at": 1.0, "dur": 1.0, "zoom": 1.5, "cx": 0.0, "cy": 0.0},
                  {"at": 2.5, "dur": 1.2, "zoom": 1.3, "rampa": 0.3}], out, preset="ultrafast")

    def media(video, t):   # luminância média do quadrante superior esquerdo em t
        raw = subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-ss", str(t), "-i", video,
                              "-frames:v", "1", "-vf", "crop=iw/2:ih/2:0:0,scale=8:8,format=gray",
                              "-f", "rawvideo", "-"], capture_output=True).stdout
        return sum(raw) / len(raw)

    assert abs(media(src, 0.5) - media(out, 0.5)) < 2, "fora do punch o quadro tem que ser o mesmo"
    assert abs(media(src, 1.5) - media(out, 1.5)) > 2, "dentro do punch o quadro tem que mudar"
    print("selfcheck ok")


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--check":
        _selfcheck()
    elif len(sys.argv) < 4:
        sys.exit(__doc__)
    else:
        extra = sys.argv[4:]
        opt = {extra[i].lstrip("-"): extra[i + 1] for i in range(0, len(extra) - 1, 2)}
        aplicar(sys.argv[1], json.load(open(sys.argv[2], encoding="utf-8")), sys.argv[3],
                opt.get("crf", "16"), opt.get("preset", "medium"))

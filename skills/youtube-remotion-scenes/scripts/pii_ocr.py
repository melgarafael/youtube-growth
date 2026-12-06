#!/usr/bin/env python3
"""Acha telefone e e-mail NA TELA do bruto, com caixa, para cobrir antes do upload.

O detector da plataforma lê o FORMATO da string, não a procedência: um telefone de banco de
teste que *parece* real derruba o vídeo. A correção de verdade é no seed da demo; isto é o
portão que prova que nada escapou (e a fonte das caixas quando o seed já foi gravado).

Três passos, no relógio do BRUTO (é onde se grava; o pii_filtro.py converte para o corte):
  varrer  1 frame/s em 1920, OCR barato → segundos com achado (pii-raw.tsv)
  denso   re-amostra só esses trechos a 4 fps em 3840 e roda OCR com caixa → pii_caixas.jsonl
  juntar  ordena e grava pii_caixas.json [{t, x, y, w, h, txt, claro}] (coordenadas 1920x1080)

Uso:  pii_ocr.py varrer <bruto.mp4> [--dir pii]
      pii_ocr.py denso  <bruto.mp4> [--dir pii]
      pii_ocr.py juntar [--dir pii]
      pii_ocr.py --check          (controle positivo: o regex acha o plantado e não o limpo)
Requer: ffmpeg, tesseract (+ tesseract-ocr-por), opencv-python-headless.
OCR roda com OMP_THREAD_LIMIT=1 por processo: com threads o tesseract disputa CPU e fica mais
lento na VPS; paralelize por processos (YTG_OCR_PROCS, padrão 2).
"""
import csv
import glob
import json
import os
import re
import shutil
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor

PHONE = re.compile(r"(?:\+?\d{2}[\s.-]?)?\(?\d{2}\)?[\s.-]?9?\d{4}[\s.-]?\d{4}\b|\b\d{12,13}\b")
EMAIL = re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+")
FPS_D = 4
FFMPEG = os.environ.get("FFMPEG") or shutil.which("ffmpeg") or "ffmpeg"
PROCS = int(os.environ.get("YTG_OCR_PROCS") or 2)
ENV = {**os.environ, "OMP_THREAD_LIMIT": "1"}


def _tesseract_tsv(img):
    return subprocess.run(["tesseract", img, "-", "-l", os.environ.get("YTG_OCR_LANG", "por+eng"), "--psm", "11", "tsv"],
                          capture_output=True, text=True, env=ENV).stdout


def _linhas(tsv):
    linhas = {}
    for r in csv.DictReader(tsv.splitlines(), delimiter="\t", quoting=csv.QUOTE_NONE):
        if (r.get("text") or "").strip():
            linhas.setdefault((r["block_num"], r["par_num"], r["line_num"]), []).append(r)
    return linhas.values()


def _achados_frame(img):
    out = []
    for toks in _linhas(_tesseract_tsv(img)):
        txt = " ".join(r["text"] for r in toks)
        out += [m.group(0) for rx in (EMAIL, PHONE) for m in rx.finditer(txt)]
    return img, out


def varrer(video, d):
    os.makedirs(f"{d}/varre", exist_ok=True)
    subprocess.run([FFMPEG, "-y", "-v", "error", "-i", video, "-vf", "fps=1,scale=1920:-1", "-q:v", "3",
                    f"{d}/varre/%06d.jpg"], check=True)
    frames = sorted(glob.glob(f"{d}/varre/*.jpg"))
    with open(f"{d}/pii-raw.tsv", "w") as f, ProcessPoolExecutor(PROCS) as ex:
        for img, achados in ex.map(_achados_frame, frames):
            if achados:  # frame N (1-based) = segundo N-1
                f.write(f"{os.path.basename(img)}\t{' | '.join(achados)}\n")
    n = sum(1 for _ in open(f"{d}/pii-raw.tsv"))
    print(f"{len(frames)} frames varridos · {n} com telefone/e-mail → {d}/pii-raw.tsv")


def _caixas_frame(f):
    import cv2
    nome = os.path.basename(f)[:-4]
    a0, k = nome.split("_")
    t = int(a0) + (int(k) - 1) / FPS_D
    img, res = None, []
    for toks in _linhas(_tesseract_tsv(f)):
        txt, pos = "", []
        for r in toks:
            pos.append((len(txt), len(txt) + len(r["text"]), r))
            txt += r["text"] + " "
        for rx in (EMAIL, PHONE):
            for m in rx.finditer(txt):
                rs = [r for a, b, r in pos if a < m.end() and b > m.start()]
                x0 = min(int(r["left"]) for r in rs); y0 = min(int(r["top"]) for r in rs)
                x1 = max(int(r["left"]) + int(r["width"]) for r in rs); y1 = max(int(r["top"]) + int(r["height"]) for r in rs)
                if img is None:
                    img = cv2.imread(f, cv2.IMREAD_GRAYSCALE)
                claro = bool(img[max(0, y0 - 6):y1 + 6, max(0, x0 - 6):x1 + 6].mean() > 128)
                # frame denso está em 3840: divide por 2 para voltar a 1920x1080
                res.append({"t": t, "x": x0 // 2, "y": y0 // 2, "w": (x1 - x0) // 2 + 1, "h": (y1 - y0) // 2 + 1,
                            "txt": m.group(0), "claro": claro})
    return res


def denso(video, d):
    segs = sorted({int(l.split("\t")[0][:6]) - 1 for l in open(f"{d}/pii-raw.tsv") if l.strip()})
    faixas = []
    for s in segs:
        if faixas and s - 2 <= faixas[-1][1] + 2:
            faixas[-1][1] = s
        else:
            faixas.append([s, s])
    os.makedirs(f"{d}/denso", exist_ok=True)
    for a, b in faixas:
        a0, b0 = max(0, a - 2), b + 3
        subprocess.run([FFMPEG, "-y", "-v", "error", "-ss", str(a0), "-t", str(b0 - a0), "-i", video,
                        "-vf", f"fps={FPS_D},scale=3840:-1:flags=lanczos", "-q:v", "3",
                        f"{d}/denso/{a0:05d}_%04d.jpg"], check=True)
    frames = sorted(glob.glob(f"{d}/denso/*.jpg"))
    with open(f"{d}/pii_caixas.jsonl", "w") as f, ProcessPoolExecutor(PROCS) as ex:
        for res in ex.map(_caixas_frame, frames):
            for c in res:
                f.write(json.dumps(c, ensure_ascii=False) + "\n")
    print(f"{len(faixas)} faixas · {len(frames)} frames densos → {d}/pii_caixas.jsonl")


def juntar(d):
    cx = sorted((json.loads(l) for l in open(f"{d}/pii_caixas.jsonl") if l.strip()), key=lambda c: c["t"])
    json.dump(cx, open(f"{d}/pii_caixas.json", "w"), ensure_ascii=False)
    print(len(cx), "caixas em", len({c["t"] for c in cx}), "instantes →", f"{d}/pii_caixas.json")


def _check():
    plantado = "Contato: (11) 98765-4321 · fulano@exemplo.com.br"
    limpo = "Contato Demo 01 · +55 00 0000-0000 · versão 4.0.545"
    assert PHONE.search(plantado) and EMAIL.search(plantado), "regex não achou o plantado"
    assert not EMAIL.search(limpo), "regex acusou e-mail no limpo"
    print("check ok (o seed '+55 00 0000-0000' ainda casa o formato de telefone: cubra ou troque por texto)"
          if PHONE.search(limpo) else "check ok")


if __name__ == "__main__":
    args = sys.argv[1:]
    if args[:1] == ["--check"]:
        _check(); sys.exit(0)
    d = args[args.index("--dir") + 1] if "--dir" in args else "pii"
    cmd = args[0]
    if cmd == "varrer": varrer(args[1], d)
    elif cmd == "denso": denso(args[1], d)
    elif cmd == "juntar": juntar(d)
    else: sys.exit(__doc__)

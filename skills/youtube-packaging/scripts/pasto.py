#!/usr/bin/env python3
"""Mede o PASTO (as capas reais do canal) por ESTRUTURA e monta o rail a 200px.

Duas perguntas, um script:
  medir  -> contra o que a capa nova precisa divergir (posicao do rosto, brilho e contraste
            a 200px, massa clara). Tema nao entra: duas capas de temas diferentes com a mesma
            distribuicao de massa sao a MESMA capa no rail.
  rail   -> a coluna VERTICAL a 200px com as vizinhas reais em volta, que e a unica regua de
            aprovacao de capa deste canal (tela cheia nao aprova nada).

Rode a partir do vault do canal, com o venv que tem cv2+PIL:
  "$YTG_CONFIG_DIR/.venv/bin/python" <plugin>/skills/youtube-packaging/scripts/pasto.py ...
Detector de rosto: YuNet em $YTG_CONFIG_DIR/models/yunet.onnx (sem ele, mede tudo menos o rosto).

Uso:
  pasto.py medir [--ids id1,id2,...] [--n 12]
  pasto.py rail candidata.png [--ids id1,...] [--n 5] [-o saida.png]
  pasto.py --demo
"""
import argparse, json, os, pathlib, statistics, sys, urllib.request

THUMBS = pathlib.Path.cwd() / "assets" / "capas"          # capas publicadas do canal, no vault
MODELO = pathlib.Path(os.environ.get("YTG_CONFIG_DIR") or sys.exit("exporte YTG_CONFIG_DIR (skill connect)")) / "models" / "yunet.onnx"
YUNET_URL = ("https://github.com/opencv/opencv_zoo/raw/main/models/face_detection_yunet/"
             "face_detection_yunet_2023mar.onnx")
_AVISOU = []
RAIL_W, RAIL_H = 200, 112          # o piso real do rail (viewport 1024-1240), 16:9
CONF = 0.7

def baixa(vid, destino):
    for q in ("maxresdefault", "hqdefault"):
        try:
            raw = urllib.request.urlopen(f"https://i.ytimg.com/vi/{vid}/{q}.jpg", timeout=30).read()
        except Exception:
            continue
        if len(raw) > 6000:        # maxres as vezes volta placeholder 120x90
            destino.write_bytes(raw); return True
    return False

def capas(ids, n):
    """Lista de arquivos do pasto. Com --ids respeita a ORDEM dada (a real do canal)."""
    if ids:
        out = []
        for vid in ids:
            p = next((THUMBS / f"{vid}{e}" for e in (".jpg", ".png") if (THUMBS / f"{vid}{e}").exists()),
                     THUMBS / f"{vid}.jpg")
            if not p.exists():
                THUMBS.mkdir(parents=True, exist_ok=True)
                if not baixa(vid, p):
                    print(f"  aviso: nao baixei {vid}", file=sys.stderr); continue
            out.append(p)
        return out[:n]
    return sorted(THUMBS.glob("*.[jp][pn]g"), key=lambda p: p.stat().st_mtime, reverse=True)[:n]

def mede(path):
    import cv2, numpy as np
    img = cv2.imread(str(path))
    if img is None: return None
    h, w = img.shape[:2]
    peq = cv2.cvtColor(cv2.resize(img, (RAIL_W, RAIL_H), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
    m = {"capa": path.stem,
         "brilho": round(float(peq.mean()), 1),          # luminancia media A 200px
         "contraste": round(float(peq.std()), 1),        # espalhamento de valor
         "massa_clara": round(float((peq > 128).mean() * 100), 1),
         "rosto_x": None, "rosto_h": None}
    if not MODELO.exists() and not _AVISOU:
        _AVISOU.append(1)
        print(f"  aviso: sem detector de rosto ({MODELO}); rosto_x sai vazio. Baixe:\n"
              f"  mkdir -p {MODELO.parent} && curl -L -o {MODELO} {YUNET_URL}", file=sys.stderr)
    if MODELO.exists():
        det = cv2.FaceDetectorYN_create(str(MODELO), "", (w, h), CONF)
        _, faces = det.detect(img)
        if faces is not None and len(faces):
            x, y, fw, fh = (float(v) for v in max(faces, key=lambda r: r[2] * r[3])[:4])
            m["rosto_x"] = round((x + fw / 2) / w, 2)    # centro-x fracionario
            m["rosto_h"] = round(fh / h, 2)              # altura do rosto / altura do quadro
    return m

def medir(ids, n):
    linhas = [m for p in capas(ids, n) if (m := mede(p))]
    if not linhas: sys.exit("pasto vazio: rode com --ids ou popule assets/capas/")
    print("| capa | brilho@200 | contraste | massa clara % | rosto centro-x | rosto alt |")
    print("|---|---|---|---|---|---|")
    for m in linhas:
        print(f'| {m["capa"]} | {m["brilho"]} | {m["contraste"]} | {m["massa_clara"]} '
              f'| {m["rosto_x"] if m["rosto_x"] is not None else "SEM ROSTO"} | {m["rosto_h"] or "-"} |')
    b = [m["brilho"] for m in linhas]
    xs = [m["rosto_x"] for m in linhas if m["rosto_x"] is not None]
    print(f'\nn={len(linhas)} · brilho mediana **{statistics.median(b)}** '
          f'(min {min(b)} / max {max(b)}) · contraste mediana '
          f'{statistics.median([m["contraste"] for m in linhas])}')
    if xs:
        dir_ = sum(1 for x in xs if x > 0.62)
        print(f'rosto detectado em {len(xs)}/{len(linhas)} · centro-x mediana {statistics.median(xs)} '
              f'· **{dir_}/{len(xs)} com o rosto A DIREITA (>0,62)** = a casa saturada')
    print("\nSATURADO = onde a maioria mora. A capa nova precisa de um eixo de divergencia "
          "DECLARADO (luminancia, fisica, silhueta, cor, material) contra estes numeros.")
    return linhas

def rail(candidata, ids, n, saida):
    from PIL import Image, ImageDraw
    vizinhas = capas(ids, n)
    if not vizinhas: sys.exit("sem vizinhas: o rail nao existe sem o pasto real")
    stats = [m for p in vizinhas if (m := mede(p))]
    alvo = mede(pathlib.Path(candidata)) or sys.exit("nao consegui ler a candidata")
    # a candidata entra no MEIO da coluna: e onde o olho a compara dos dois lados
    fila = vizinhas[:len(vizinhas) // 2] + [pathlib.Path(candidata)] + vizinhas[len(vizinhas) // 2:]
    gap, pad = 8, 14
    im = Image.new("RGB", (RAIL_W + pad * 2, len(fila) * (RAIL_H + gap) + pad), "#0f0f0f")
    d = ImageDraw.Draw(im)
    for i, p in enumerate(fila):
        y = pad + i * (RAIL_H + gap)
        im.paste(Image.open(p).convert("RGB").resize((RAIL_W, RAIL_H), Image.LANCZOS), (pad, y))
        if p == pathlib.Path(candidata):
            d.rectangle([pad - 3, y - 3, pad + RAIL_W + 2, y + RAIL_H + 2], outline="#FFC24B", width=2)
    saida = pathlib.Path(saida); saida.parent.mkdir(parents=True, exist_ok=True)
    im.save(saida)
    mediana = statistics.median([m["brilho"] for m in stats])
    perto = min(stats, key=lambda m: abs(m["brilho"] - alvo["brilho"]))
    print(f'{saida}\n\ncandidata: brilho {alvo["brilho"]} · contraste {alvo["contraste"]} '
          f'· rosto centro-x {alvo["rosto_x"]}')
    print(f'pasto (n={len(stats)}): brilho mediana {mediana} · delta da candidata '
          f'**{alvo["brilho"] - mediana:+.1f}**')
    print(f'vizinha de brilho mais proximo: **{perto["capa"]}** (delta {alvo["brilho"]-perto["brilho"]:+.1f})'
          f' — abra o PNG e responda: SALTA ou DESAPARECE ao lado dela?')
    print("\nO numero nao aprova nada. Quem aprova e o olho do dono do canal no PNG a 200px.")
    return {"candidata": alvo, "mediana_pasto": mediana, "saida": str(saida)}

def demo():
    """Auto-checagem offline: brilho/contraste a 200px e a coluna com a candidata no meio."""
    import tempfile, numpy as np
    from PIL import Image
    t = pathlib.Path(tempfile.mkdtemp())
    preta, branca = t / "preta.png", t / "branca.png"
    Image.new("RGB", (1280, 720), "black").save(preta)
    Image.new("RGB", (1280, 720), "white").save(branca)
    assert mede(preta)["brilho"] == 0.0 and mede(branca)["brilho"] == 255.0
    assert mede(preta)["contraste"] == 0.0 and mede(preta)["massa_clara"] == 0.0
    assert mede(branca)["massa_clara"] == 100.0
    assert mede(preta)["rosto_x"] is None                      # chapado nao tem rosto
    global capas
    orig, capas = capas, lambda ids, n: [preta, branca][:n]
    r = rail(branca, None, 2, t / "rail.png")
    capas = orig
    im = Image.open(r["saida"])
    assert im.width == RAIL_W + 28 and im.height == 3 * (RAIL_H + 8) + 14, im.size
    assert r["mediana_pasto"] == 127.5
    print("demo ok: 200x112, brilho 0/255, coluna de 3 com a candidata no meio")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", nargs="?", choices=["medir", "rail"])
    ap.add_argument("candidata", nargs="?")
    ap.add_argument("--ids", help="videoIds na ordem real do canal (baixa o que faltar)")
    ap.add_argument("--n", type=int, default=12)
    ap.add_argument("-o", default=None)
    ap.add_argument("--demo", action="store_true")
    a = ap.parse_args()
    if a.demo: return demo()
    ids = [i.strip() for i in a.ids.split(",") if i.strip()] if a.ids else None
    if a.cmd == "medir": return medir(ids, a.n)
    if a.cmd == "rail":
        if not a.candidata: sys.exit("uso: pasto.py rail candidata.png [--ids ...] [--n 5]")
        return rail(a.candidata, ids, min(a.n, 5),
                    a.o or f"packaging/_thumbs/_rail/{pathlib.Path(a.candidata).stem}-rail200.png")
    sys.exit(__doc__)

if __name__ == "__main__":
    main()

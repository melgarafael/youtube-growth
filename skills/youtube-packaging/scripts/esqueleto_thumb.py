#!/usr/bin/env python3
"""Desenha o ESQUELETO da thumb: wireframe 1280x720 com zonas cotadas, para anexar ao prompt.

O esqueleto e o contrato visual entre o estrategista e o gerador de imagem: diz ONDE cada
elemento vive, com coordenadas reais, mais a ficha tecnica (camera, luz, tipografia, profundidade).
Recebe um JSON e devolve PNG + ficha .md. Nada e hardcoded: as zonas vem do arquivo.

Uso: esqueleto_thumb.py zonas.json [-o saida.png]

Formato do JSON:
{
  "slug": "meu-video",
  "zonas": [
    {"nome":"ROSTO", "x":0.58,"y":0.18,"w":0.38,"h":0.74, "nota":"olhar na lente, boca aberta"},
    {"nome":"TEXTO", "x":0.04,"y":0.08,"w":0.50,"h":0.28, "nota":"2 linhas, condensada CAIXA ALTA"}
  ],
  "ficha": {"camera":"85mm f/1.8, altura dos olhos", "luz":"key 45deg + rim teal", ...}
}
Coordenadas sao FRACOES de 1280x720 (0-1), para o layout nao quebrar se o alvo mudar.
"""
import json, pathlib, sys
from PIL import Image, ImageDraw, ImageFont

W, H = 1280, 720
SEGURO = 0.04                      # margem segura: o YouTube sobrepoe duracao no canto inferior direito
PALETA = ["#FFC24B", "#4DD0E1", "#3BD07A", "#FF5A5A", "#B48CFF", "#FF9F45"]

def fonte(tam, negrito=False):
    for c in ("/System/Library/Fonts/Supplemental/Arial Bold.ttf" if negrito
              else "/System/Library/Fonts/Supplemental/Arial.ttf",
              "/System/Library/Fonts/Helvetica.ttc"):
        try: return ImageFont.truetype(c, tam)
        except OSError: continue
    return ImageFont.load_default()

LEGENDA_W = 440                    # painel FORA da thumb: a area de 1280x720 fica fiel

def desenha(spec, destino):
    im = Image.new("RGB", (W + LEGENDA_W, H), "#0b0e13")
    d = ImageDraw.Draw(im, "RGBA")
    d.rectangle([0, 0, W, H], fill="#111318")

    for i in range(0, W, W // 12):  d.line([(i, 0), (i, H)], fill="#1e2430", width=1)
    for j in range(0, H, H // 8):   d.line([(0, j), (W, j)], fill="#1e2430", width=1)
    d.line([(W // 2, 0), (W // 2, H)], fill="#2c3444", width=2)
    d.line([(0, H // 2), (W, H // 2)], fill="#2c3444", width=2)

    m = int(W * SEGURO)
    d.rectangle([m, int(H * SEGURO), W - m, H - int(H * SEGURO)], outline="#3a4456", width=2)
    d.text((m + 6, int(H * SEGURO) + 4), "margem segura", font=fonte(13), fill="#5a6678")

    # as caixas, numeradas. O numero cabe em qualquer zona; a descricao vive na legenda.
    for i, z in enumerate(spec["zonas"], 1):
        cor = PALETA[(i - 1) % len(PALETA)]
        x0, y0 = int(z["x"] * W), int(z["y"] * H)
        x1, y1 = x0 + int(z["w"] * W), y0 + int(z["h"] * H)
        d.rectangle([x0, y0, x1, y1], fill=cor + "22", outline=cor, width=3)
        d.ellipse([x0 + 6, y0 + 6, x0 + 40, y0 + 40], fill=cor)
        n = str(i)
        cx = x0 + 23 - d.textlength(n, font=fonte(21, True)) / 2
        d.text((cx, y0 + 13), n, font=fonte(21, True), fill="#0b0e13")

    # o YouTube carimba a duracao aqui: nada essencial pode morar dentro
    d.rectangle([W - 156, H - 68, W - 18, H - 20], fill="#1a0d0de6", outline="#7a3030", width=2)
    d.text((W - 150, H - 62), "carimbo de", font=fonte(12), fill="#c06a6a")
    d.text((W - 150, H - 47), "duração (YT)", font=fonte(12), fill="#c06a6a")

    d.rectangle([0, 0, W, 30], fill="#000000cc")
    d.text((10, 7), f'ESQUELETO · {spec.get("slug","(sem slug)")} · área da thumb = 1280×720',
           font=fonte(16, True), fill="#e8eef8")

    # painel de legenda, fora da thumb
    lx, y = W + 18, 22
    d.text((lx, y), "ZONAS", font=fonte(19, True), fill="#e8eef8"); y += 32
    for i, z in enumerate(spec["zonas"], 1):
        cor = PALETA[(i - 1) % len(PALETA)]
        x0, y0 = int(z["x"] * W), int(z["y"] * H)
        d.ellipse([lx, y + 2, lx + 24, y + 26], fill=cor)
        nx = lx + 12 - d.textlength(str(i), font=fonte(15, True)) / 2
        d.text((nx, y + 7), str(i), font=fonte(15, True), fill="#0b0e13")
        d.text((lx + 34, y + 2), z["nome"], font=fonte(18, True), fill=cor)
        d.text((lx + 34, y + 24), f'{int(z["w"]*W)}×{int(z["h"]*H)}px  @({x0},{y0})',
               font=fonte(14), fill="#c8d2e0")
        y += 44
        for linha in _quebra(z.get("nota", ""), 46):
            d.text((lx + 34, y), linha, font=fonte(14), fill="#93a2b8"); y += 18
        y += 10
    if spec.get("ficha"):
        y += 6
        d.line([(lx, y), (W + LEGENDA_W - 18, y)], fill="#2c3444", width=1); y += 14
        d.text((lx, y), "FICHA TÉCNICA", font=fonte(19, True), fill="#e8eef8"); y += 30
        for k, v in spec["ficha"].items():
            d.text((lx, y), f"{k}:", font=fonte(14, True), fill="#c8d2e0"); y += 18
            for linha in _quebra(str(v), 48):
                d.text((lx + 10, y), linha, font=fonte(14), fill="#93a2b8"); y += 18
            y += 6

    destino.parent.mkdir(parents=True, exist_ok=True)
    im.save(destino)
    return destino

def _quebra(txt, n):
    linhas, atual = [], ""
    for p in txt.split():
        if len(atual) + len(p) + 1 <= n: atual = (atual + " " + p).strip()
        else: linhas.append(atual); atual = p
    if atual: linhas.append(atual)
    return linhas[:4]

def ficha_md(spec, png):
    L = [f'# Esqueleto — {spec.get("slug","")}', "", f"![esqueleto]({png.name})", "",
         "## Zonas (fração de 1280×720)", "",
         "| zona | x | y | largura | altura | px | nota |", "|---|---|---|---|---|---|---|"]
    for z in spec["zonas"]:
        L.append(f'| **{z["nome"]}** | {z["x"]:.3f} | {z["y"]:.3f} | {z["w"]:.3f} | {z["h"]:.3f} '
                 f'| {int(z["w"]*W)}×{int(z["h"]*H)} | {z.get("nota","")} |')
    if spec.get("ficha"):
        L += ["", "## Ficha técnica", ""]
        L += [f'- **{k}:** {v}' for k, v in spec["ficha"].items()]
    return "\n".join(L) + "\n"

def demo():
    """Auto-checagem: zonas viram pixels certos e a ficha lista todas."""
    spec = {"slug": "t", "zonas": [{"nome": "A", "x": .5, "y": .25, "w": .25, "h": .5, "nota": "x"}],
            "ficha": {"luz": "key 45"}}
    import tempfile
    p = pathlib.Path(tempfile.mkdtemp()) / "t.png"
    desenha(spec, p)
    im = Image.open(p); assert im.size == (W + LEGENDA_W, H), im.size
    assert im.width - LEGENDA_W == W, "area da thumb deve ser exatamente 1280 de largura"
    md = ficha_md(spec, p)
    assert "320×360" in md, md            # .25*1280=320, .5*720=360
    assert "key 45" in md and "**A**" in md
    assert _quebra("a b c d e f", 3) [0] == "a b"
    print("demo ok: 1280×720, zona 320×360, ficha completa")

def main():
    if "--demo" in sys.argv: return demo()
    if len(sys.argv) < 2: sys.exit(__doc__)
    spec = json.loads(pathlib.Path(sys.argv[1]).read_text())
    o = sys.argv[sys.argv.index("-o") + 1] if "-o" in sys.argv else \
        f'packaging/_thumbs/{spec.get("slug","esqueleto")}/esqueleto.png'
    png = desenha(spec, pathlib.Path(o))
    png.with_suffix(".md").write_text(ficha_md(spec, png))
    print(f"{png}\n{png.with_suffix('.md')}")

if __name__ == "__main__":
    main()

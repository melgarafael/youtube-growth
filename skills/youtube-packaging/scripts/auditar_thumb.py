#!/usr/bin/env python3
"""Audita o LETTERING de uma thumb contra os pisos medidos do canal. Gate da fase 6.

Existe porque o lote de 21/08/2026 foi reprovado pelo dono em quatro eixos e nenhum deles tinha
regua: o texto era menor, mais chapado e sem hierarquia que o das capas que funcionam, e ninguem
mediu antes de mostrar. Os pisos vem da comparacao entre 17 capas reprovadas, a capa que o dono
aprovou e 9 capas publicadas do canal.

O que este script NAO faz: julgar relevo (contorno/sombra/bevel). Duas metricas foram tentadas e
as duas falharam a calibracao — `anel-fundo global` inverte o sinal nos controles sinteticos, e
`casca-cama local` passa nos controles mas em foto real mede a textura do fundo. Relevo se confere
com o olho, no zoom. Inventar um numero aqui seria repetir o erro que causou as reprovacoes.

Validado contra veredito humano: aprova as 2 capas publicadas e a que o dono aprovou por fora,
reprova as 3 que ele rejeitou. 8 de 8. Limitacao conhecida: quando ha barra de marca-texto, as
duas linhas fundem numa so e a hierarquia sai 1,0 — por isso o teste de hierarquia so roda com
2+ linhas detectadas. Cap e area continuam valendo nesse caso.

Uso:
  auditar_thumb.py capa.png [outra.png ...]
  auditar_thumb.py --demo          # self-check com controles sinteticos
"""
import sys, pathlib
from PIL import Image, ImageFilter
import numpy as np

ALVO = (1280, 720)
RAIL = 200                      # largura do rail de sugeridos; a regua real do canal
PISO_CAP_RAIL = 15.0            # px de altura de caixa, ja reduzido a 200px (reprovadas: 9,4-12,0)
PISO_AREA = 18.0               # % do quadro ocupado pelo bloco (reprovadas: 6,7-9,4)
PISO_HIER = 2.5                 # razao maior:menor linha (reprovadas: 1,00-1,04; aprovada: 4,1)


def glifos(im):
    """Devolve a mascara dos GLIFOS, nao dos pixels claros.

    Mascara por cor sozinha nao serve: numa foto real ela abocanha o bloco dourado do livro, o
    rim de luz e o rosto iluminado. A primeira versao deste script APROVOU as tres capas que o
    dono tinha reprovado — por isso a deteccao passou a exigir a ESTRUTURA de texto:
    componentes conectados do tamanho de uma letra, cheios, alinhados em linha, tres ou mais.
    """
    import cv2
    a = np.asarray(im.convert("RGB"))
    mx, mn = a.max(2).astype(float), a.min(2).astype(float)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
    L = 0.2126 * a[:, :, 0] + 0.7152 * a[:, :, 1] + 0.0722 * a[:, :, 2]
    branco = (L > 195) & (sat < 0.28)
    # texto escuro dentro da barra de marca-texto amarela (metade das capas do canal faz isso)
    barra = (sat > 0.45) & (a[:, :, 0] > 150) & (a[:, :, 1] > 135) & (a[:, :, 2] < 125)
    if barra.sum() > 2000:
        import cv2 as _c
        dentro = _c.dilate(barra.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
        branco |= dentro & (L < 90)
    H, W = branco.shape
    n, lab, st, _ = cv2.connectedComponentsWithStats(branco.astype(np.uint8), 8)
    cand = []
    for i in range(1, n):
        x, y, w, h, area = st[i]
        if not (0.020 * H <= h <= 0.34 * H):        # altura de letra, nao de reflexo nem de painel
            continue
        if not (0.06 <= w / max(h, 1) <= 3.2):      # glifo nao e fio nem faixa
            continue
        if area / max(w * h, 1) < 0.16:             # contorno fino de objeto tem bbox vazio
            continue
        cand.append((i, x, y, w, h))
    # so vale como texto o que se alinha em LINHA com outros dois -- letra solta e reflexo
    bons = []
    for i, x, y, w, h in cand:
        cy = y + h / 2
        vizinhos = [1 for _, x2, y2, w2, h2 in cand
                    if abs((y2 + h2 / 2) - cy) < 0.55 * h and 0.45 < h2 / max(h, 1) < 2.2]
        if len(vizinhos) >= 3:
            bons.append(i)
    m = np.isin(lab, bons) if bons else np.zeros_like(branco)
    return m


def linhas(m, min_frac=0.004):
    """Separa o bloco em linhas por perfil horizontal. Devolve [(y0, y1), ...]."""
    perfil = m.sum(1) > max(4, m.shape[1] * min_frac)
    out, ini = [], None
    for y, v in enumerate(perfil):
        if v and ini is None:
            ini = y
        elif not v and ini is not None:
            if y - ini >= 8:
                out.append((ini, y))
            ini = None
    if ini is not None and len(perfil) - ini >= 8:
        out.append((ini, len(perfil)))
    return out


def audita(caminho):
    im = Image.open(caminho).convert("RGB").resize(ALVO, Image.LANCZOS)
    m = glifos(im)
    if m.sum() < 400:
        return {"arquivo": pathlib.Path(caminho).name, "erro": "sem lettering detectavel"}

    ls = linhas(m)
    alturas = [y1 - y0 for y0, y1 in ls] or [0]
    maior, menor = max(alturas), min(alturas)

    ys, xs = np.where(m)
    area = (xs.max() - xs.min()) * (ys.max() - ys.min()) / (ALVO[0] * ALVO[1]) * 100
    cap_rail = maior * RAIL / ALVO[0]            # a altura como ela chega no feed

    # o texto esta sobre materia agitada? (decide se o dispositivo de separacao e obrigatorio)
    L = np.asarray(im.convert("L")).astype(float)
    dil = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(31))) > 127
    cama = dil & ~m
    lum_cama = L[cama].mean() if cama.sum() else 0.0

    r = {
        "arquivo": pathlib.Path(caminho).name,
        "linhas": len(ls),
        "cap_rail": round(cap_rail, 1),
        "area": round(area, 1),
        "hierarquia": round(maior / max(menor, 1), 2),
        "lum_cama": round(lum_cama, 1),
    }
    r["falhas"] = [n for n, ok in (
        (f"cap {r['cap_rail']}px < {PISO_CAP_RAIL}", cap_rail >= PISO_CAP_RAIL),
        (f"area {r['area']}% < {PISO_AREA}", area >= PISO_AREA),
        (f"hierarquia {r['hierarquia']}x < {PISO_HIER}", r["hierarquia"] >= PISO_HIER or len(ls) < 2),
    ) if not ok]
    r["aprovada"] = not r["falhas"]
    return r


def demo():
    """Self-check: um controle que TEM que passar e um que TEM que falhar."""
    from PIL import ImageDraw, ImageFont
    f = "/System/Library/Fonts/Supplemental/Impact.ttf"
    def faz(t1, s1, t2, s2):
        im = Image.new("RGB", ALVO, (12, 12, 14)); d = ImageDraw.Draw(im)
        d.text((60, 90), t1, font=ImageFont.truetype(f, s1), fill=(255, 255, 255))
        d.text((60, 90 + s1 + 20), t2, font=ImageFont.truetype(f, s2), fill=(255, 255, 255))
        return im
    import tempfile; tmp = pathlib.Path(tempfile.mkdtemp())
    p = tmp / "_aud_ok.png"; faz("COPIEI", 60, "O CARA", 230).save(p)
    r = audita(p)
    assert r["hierarquia"] >= PISO_HIER, f"hierarquia alta nao detectada: {r}"
    assert r["cap_rail"] >= PISO_CAP_RAIL, f"cap grande nao detectada: {r}"
    q = tmp / "_aud_ruim.png"; faz("COPIEI O", 46, "CARA AQUI", 46).save(q)
    s = audita(q)
    assert s["hierarquia"] < PISO_HIER, f"empate de tamanho passou: {s}"
    assert not s["aprovada"], f"controle ruim foi aprovado: {s}"
    print(f"self-check ok — bom: cap {r['cap_rail']}px hier {r['hierarquia']}x | "
          f"ruim: cap {s['cap_rail']}px hier {s['hierarquia']}x")


def main():
    if "--demo" in sys.argv:
        return demo()
    alvos = [a for a in sys.argv[1:] if not a.startswith("-")]
    if not alvos:
        sys.exit(__doc__)
    print(f'{"arquivo":44}{"lin":>4}{"cap@200":>9}{"area%":>7}{"hier":>7}{"cama":>6}  veredito')
    for a in alvos:
        r = audita(a)
        if "erro" in r:
            print(f'{r["arquivo"][:43]:44}{"":33}  {r["erro"]}'); continue
        v = "APROVA" if r["aprovada"] else "REPROVA: " + " · ".join(r["falhas"])
        aviso = "  ⚠ cama clara: exige contorno/barra" if r["lum_cama"] > 50 else ""
        print(f'{r["arquivo"][:43]:44}{r["linhas"]:>4}{r["cap_rail"]:>9}{r["area"]:>7}'
              f'{r["hierarquia"]:>7}{r["lum_cama"]:>6}  {v}{aviso}')


if __name__ == "__main__":
    main()

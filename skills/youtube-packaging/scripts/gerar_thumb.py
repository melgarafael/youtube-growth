#!/usr/bin/env python3
"""Gera thumbnails via API (OpenAI gpt-image / Google Nano Banana) e guarda TODAS as variantes.

Regra do canal: nenhuma variante e descartada — mesmo as que o time reprovar ficam para o
humano analisar. Cada imagem sai com um .json irmao contendo prompt, modelo e parametros.

Uso:
  gerar_thumb.py --slug meu-video --prompt-file p.md --n 4
  gerar_thumb.py --slug meu-video --prompt-file p.md --ref assets/rosto/foto-base.png --n 3
  gerar_thumb.py --slug meu-video --prompt "..." --modelos gpt-image-2,nano-banana-pro-preview

Thumb do YouTube e 16:9. O gpt-image aceita 1792x1024 (ratio 1,75), a dois passos de 16:9: o
corte central come 1,6% da altura. Ate 21/08/2026 o script pedia 1536x1024 (3:2) e jogava fora
33% da altura — mutilando composicao e lettering justamente no modelo que o dono prefere.
"""
import argparse, base64, datetime, hashlib, io, json, mimetypes, os, pathlib, re, sys, urllib.request, urllib.error

SAIDA = pathlib.Path.cwd() / "packaging" / "_thumbs"     # roda a partir do vault do canal
ENV = pathlib.Path(os.environ.get("YTG_CONFIG_DIR") or sys.exit("exporte YTG_CONFIG_DIR (skill connect)")) / ".env.images"
ALVO = (1280, 720)

# 1792x1024 -> corte de 1,6%; 1536x1024 -> corte de 33%. O aviso so faz sentido no segundo caso:
# repetir "deixe as bordas vazias" num quadro que perde 1,6% encolhe a composicao a troco de nada.
TAM_OPENAI = "1792x1024"
AVISO_CROP = (" IMPORTANT COMPOSITION CONSTRAINT: the image will be cropped to a centered 16:9 band. "
              "Keep every essential element (face, text, product) inside the central 16:9 area; "
              "leave only background in the top and bottom eighths.")


def carrega_env():
    if ENV.exists():
        for linha in ENV.read_text().splitlines():
            if "=" in linha and not linha.startswith("#"):
                k, v = linha.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip())

def post(url, data, headers, timeout=300):
    req = urllib.request.Request(url, data=data, headers=headers)
    try:
        return json.load(urllib.request.urlopen(req, timeout=timeout))
    except urllib.error.HTTPError as e:
        corpo = e.read().decode()[:500]
        raise RuntimeError(f"HTTP {e.code}: {corpo}") from None

def multipart(campos, arquivos):
    """Monta multipart/form-data sem dependencia externa."""
    b = "----thumbgen" + base64.urlsafe_b64encode(os.urandom(9)).decode()
    buf = io.BytesIO()
    def w(s): buf.write(s.encode() if isinstance(s, str) else s)
    for k, v in campos:
        w(f"--{b}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n")
    for k, caminho in arquivos:
        p = pathlib.Path(caminho)
        tipo = mimetypes.guess_type(p.name)[0] or "image/png"
        w(f"--{b}\r\nContent-Disposition: form-data; name=\"{k}\"; filename=\"{p.name}\"\r\n")
        w(f"Content-Type: {tipo}\r\n\r\n"); w(p.read_bytes()); w("\r\n")
    w(f"--{b}--\r\n")
    return buf.getvalue(), f"multipart/form-data; boundary={b}"

def openai_gera(modelo, prompt, n, refs):
    key = os.environ.get("OPENAI_API_KEY") or sys.exit("falta OPENAI_API_KEY")
    h = {"Authorization": f"Bearer {key}"}
    if refs:   # edits: as referencias entram como imagem-base (a foto-base do rosto do dono do canal)
        campos = [("model", modelo), ("prompt", prompt), ("n", str(n)), ("size", TAM_OPENAI)]
        corpo, ctype = multipart(campos, [("image[]", r) for r in refs])
        h["Content-Type"] = ctype
        r = post("https://api.openai.com/v1/images/edits", corpo, h)
    else:
        h["Content-Type"] = "application/json"
        corpo = json.dumps({"model": modelo, "prompt": prompt, "n": n, "size": TAM_OPENAI}).encode()
        r = post("https://api.openai.com/v1/images/generations", corpo, h)
    out = []
    for d in r["data"]:
        out.append(base64.b64decode(d["b64_json"]) if d.get("b64_json")
                   else urllib.request.urlopen(d["url"]).read())
    return out

def gemini_gera(modelo, prompt, n, refs):
    key = os.environ.get("GEMINI_API_KEY") or sys.exit("falta GEMINI_API_KEY")
    partes = [{"text": prompt}]
    for r in refs:
        p = pathlib.Path(r)
        partes.append({"inline_data": {"mime_type": mimetypes.guess_type(p.name)[0] or "image/png",
                                       "data": base64.b64encode(p.read_bytes()).decode()}})
    out = []
    for _ in range(n):   # a API devolve 1 imagem por chamada
        r = post(f"https://generativelanguage.googleapis.com/v1beta/models/{modelo}:generateContent",
                 json.dumps({"contents": [{"parts": partes}]}).encode(),
                 {"x-goog-api-key": key, "Content-Type": "application/json"})
        for p in r["candidates"][0]["content"]["parts"]:
            d = p.get("inlineData") or p.get("inline_data")
            if d: out.append(base64.b64decode(d["data"]))
    return out

def corta_16x9(raw):
    """Corta a faixa central em 16:9 e redimensiona para 1280x720."""
    from PIL import Image
    im = Image.open(io.BytesIO(raw)).convert("RGB")
    w, h = im.size
    alvo_h = round(w * ALVO[1] / ALVO[0])
    if alvo_h <= h:
        topo = (h - alvo_h) // 2
        im = im.crop((0, topo, w, topo + alvo_h))
    else:                                   # imagem mais "achatada" que 16:9: corta a largura
        alvo_w = round(h * ALVO[0] / ALVO[1])
        esq = (w - alvo_w) // 2
        im = im.crop((esq, 0, esq + alvo_w, h))
    return im.resize(ALVO, Image.LANCZOS)

PROVEDOR = {"gpt-image": openai_gera, "chatgpt-image": openai_gera,
            "gemini": gemini_gera, "nano-banana": gemini_gera}

def provedor_de(modelo):
    for pref, fn in PROVEDOR.items():
        if modelo.startswith(pref): return fn
    raise SystemExit(f"modelo desconhecido: {modelo}")

def ler_prompt(caminho):
    """Le o prompt de um arquivo .md (o padrao do repo, que e um vault Obsidian).

    Por que existe: o prompt mora num .md para APARECER no Obsidian — .txt nao indexa e some
    do vault. Mas um .md util tem titulo e contexto (a que video pertence, qual conceito), e
    isso NAO pode entrar no prompt do modelo de imagem. Entao: se o arquivo tiver um bloco de
    codigo, o prompt e o PRIMEIRO bloco; senao, e o arquivo inteiro (retrocompativel com os
    .txt antigos). Assim o mesmo arquivo e legivel no vault e exato no gerador.
    """
    txt = caminho.read_text()
    blocos = re.findall(r"```[a-zA-Z]*\n(.*?)```", txt, re.S)
    return blocos[0].strip() if blocos else txt.strip()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--slug", required=True)
    ap.add_argument("--prompt"); ap.add_argument("--prompt-file")
    ap.add_argument("--ref", action="append", default=[], help="imagem de referencia (rosto); repetivel")
    ap.add_argument("--n", type=int, default=2)
    ap.add_argument("--modelos", default="gpt-image-2")
    ap.add_argument("--sem-crop", action="store_true")
    ap.add_argument("--refazer", action="store_true",
                    help="gera de novo mesmo que este prompt ja tenha imagem neste slug")
    a = ap.parse_args()
    carrega_env()
    prompt = a.prompt or ler_prompt(pathlib.Path(a.prompt_file))
    # o aviso encolhe a composicao de proposito; so vale quando o corte e grande. Com 1792x1024
    # (gpt-image) e 16:9 nativo (gemini) ele custa mais do que salva.
    corte_grande = any(not m.strip().startswith(("gpt-image", "chatgpt-image", "gemini", "nano-banana"))
                       for m in a.modelos.split(","))
    if not a.sem_crop and corte_grande: prompt += AVISO_CROP

    dest = SAIDA / a.slug; dest.mkdir(parents=True, exist_ok=True)
    # o mesmo prompt gerado duas vezes ja custou um painel com rotulos trocados: o motor avisa.
    assinatura = hashlib.md5(prompt.encode()).hexdigest()[:12]
    ja = [j for j in dest.glob("*.json")
          if hashlib.md5(json.loads(j.read_text())["prompt"].encode()).hexdigest()[:12] == assinatura]
    if ja and not a.refazer:
        print(f"JA EXISTE ({len(ja)}): {', '.join(j.stem for j in ja)}")
        print("  nada gerado. use --refazer para gerar outra variante deste mesmo prompt.")
        return
    carimbo = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    total = 0
    for modelo in [m.strip() for m in a.modelos.split(",") if m.strip()]:
        try:
            imgs = provedor_de(modelo)(modelo, prompt, a.n, a.ref)
        except RuntimeError as e:
            print(f"  {modelo}: FALHOU — {e}"); continue
        for i, raw in enumerate(imgs, 1):
            base = dest / f"{carimbo}_{modelo}_{i:02d}"
            if a.sem_crop:
                base.with_suffix(".png").write_bytes(raw)
            else:
                corta_16x9(raw).save(base.with_suffix(".png"))
            base.with_suffix(".json").write_text(json.dumps({
                "modelo": modelo, "prompt": prompt, "refs": a.ref,
                "quando": carimbo, "crop_16x9": not a.sem_crop, "slug": a.slug,
                "assinatura": assinatura}, ensure_ascii=False, indent=2))
            total += 1
            print(f"  ok {base.name}.png")
    print(f"\n{total} variantes em {dest}  (nenhuma descartada)")

if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""
Benchmark de concorrentes no YouTube para o canal do usuario.

Coleta a parte DETERMINISTICA (dado duro): dado um conjunto de keywords do nicho,
acha os videos que estao subindo AGORA (ranqueados por views/dia desde a
publicacao), baixa as thumbnails dos top e extrai os padroes de SEO (frequencia
de palavras em titulos, tags recorrentes).

O JULGAMENTO fica com o agente: ler as thumbs baixadas (visualmente, via Read),
comparar com as do canal e escrever as 3 recomendacoes na voz do canal (definida
no onboarding). Nao fazemos visao computacional aqui — heuristica de cor/rosto em
v1 seria fragil e generica. ponytail: analise visual delegada ao modelo multimodal, nao a CV.

Usa a MESMA credencial OAuth do dono (token da skill `connect`, scope force-ssl).
search.list/videos.list leem dados publicos de qualquer canal com essa credencial
— nao precisa de API key separada. Quota: search.list ~100 unid/chamada; o projeto
tem 10k/dia. Por isso ha --max-keywords e cache.

Config: resolve o dir de credenciais por $YTG_CONFIG_DIR (setado pela skill
`connect`/`bin/yt`); sem ela, o comando que precisa da API para com mensagem clara.

Uso (via o venv do canal):
  "$YTG_CONFIG_DIR/.venv/bin/python" <plugin>/skills/youtube-benchmark/scripts/benchmark.py collect \
      --keywords "keyword A,keyword B,keyword C" --per-keyword 15 --top 20 --out benchmark
  benchmark.py collect --keywords-file kw.txt --top 25 --order viewCount --sort outlier
  benchmark.py selfcheck

Saida:
  benchmark/<slug>-<data>/dados.json     dados brutos ranqueados
  benchmark/<slug>-<data>/thumbs/*.jpg   thumbs dos top N
  benchmark/<slug>-<data>/RELATORIO.md   relatorio com dados + secao de recs p/ o agente preencher
"""
import os, sys, json, re, argparse, urllib.request, datetime, collections

from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request
from googleapiclient.discovery import build

# Resolve o dir de config/credencial igual ao yt.py do plugin: prioriza
# $YTG_CONFIG_DIR (por-canal, setado pela skill connect).
# Trocar o config dir troca o PROJETO GCP -> troca a cota de search; benchmark le
# so dado publico, entao qualquer projeto do dono serve de fonte.
BASE = os.environ.get("YTG_CONFIG_DIR", "")
TOKEN = os.path.join(BASE, "token.json")

# stopwords PT/EN para nao poluir a frequencia de palavras dos titulos
STOP = set("""a o e de da do das dos em no na nos nas um uma para por com que se sua seu
seus suas como qual quais mais menos ja nao sim the a an of to in on for and or with your you
how what why is are my me eu voce vc pra pro ao aos das dos isso esse essa este esta""".split())


def svc():
    # scopes vêm do próprio token: forçar uma lista aqui regrava o token.json
    # com escopos reduzidos e derruba o acesso ao Analytics dos outros scripts
    if not BASE:
        sys.exit("YTG_CONFIG_DIR não está setada: rode a skill `connect` (ou exporte o config dir do canal).")
    creds = Credentials.from_authorized_user_file(TOKEN)
    if creds.expired and creds.refresh_token:
        creds.refresh(Request())
        open(TOKEN, "w").write(creds.to_json())
    return build("youtube", "v3", credentials=creds)


def parse_duration(iso):
    """PT#H#M#S -> segundos. Retorna 0 se nao parsear (live/sem duracao)."""
    m = re.match(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", iso or "")
    if not m:
        return 0
    h, mi, s = (int(x) if x else 0 for x in m.groups())
    return h * 3600 + mi * 60 + s


def days_since(published_iso, now):
    dt = datetime.datetime.fromisoformat(published_iso.replace("Z", "+00:00"))
    return max((now - dt).total_seconds() / 86400.0, 0.5)  # piso 0.5d evita div por ~0


def search_ids(y, keyword, n, order="relevance", lang="pt", region="BR", after=None):
    """search.list. Retorna videoIds (dedup).

    order='viewCount' e o "algoritmo desligado" do metodo Youshaei: em vez do que
    o YouTube ESCOLHE mostrar (relevance, ja filtrado pela bolha), traz o que de
    fato acumulou mais view naquele termo — de onde saem os outliers.

    lang/region abrem a varredura FORA do cluster PT-BR: e de la que sai o
    outlier estrangeiro que vira tema novo pelos 3% do Virgil (mudar genero/era/
    midia), enquanto o benchmark de dentro do nicho so devolve o obvio.
    """
    q = dict(part="id", q=keyword, type="video", order=order,
             maxResults=min(int(n), 50), relevanceLanguage=lang, regionCode=region)
    if after:
        q["publishedAfter"] = after  # RFC3339; corta o hit antigo que 'viewCount' puxa
    return [it["id"]["videoId"] for it in y.search().list(**q).execute().get("items", [])
            if it["id"].get("videoId")]


def fetch_subs(y, channel_ids):
    """channelId -> inscritos. channels.list custa 1 unid e aceita 50 ids/chamada.

    Canal com inscritos ocultos vira 0 -> o outlier fica None (nao se inventa
    denominador). Ver outlier_score.
    """
    subs, country = {}, {}
    ids = list(dict.fromkeys(channel_ids))
    for i in range(0, len(ids), 50):
        # ponytail: snippet vem de carona — channels.list custa 1 unid independente das parts
        r = y.channels().list(part="statistics,snippet", id=",".join(ids[i:i + 50])).execute()
        for it in r.get("items", []):
            st = it.get("statistics", {})
            subs[it["id"]] = 0 if st.get("hiddenSubscriberCount") else int(st.get("subscriberCount", 0))
            country[it["id"]] = it.get("snippet", {}).get("country") or ""
    return subs, country


def outlier_score(views, subs):
    """views / inscritos — o multiplo que isola o efeito do PACKAGING.

    View absoluta premia canal grande; o multiplo revela o que o par titulo+thumb
    fez. Regua do metodo (Jon Youshaei): >5x = outlier, vale estudar. Sem base de
    inscritos (oculto/zero) nao ha multiplo — retorna None em vez de 0 ou inf,
    para o relatorio marcar '—' e nao um numero falso.
    """
    if not subs or subs <= 0:
        return None
    return round(views / subs, 1)


def hydrate(y, ids):
    """videos.list em lotes de 50 -> statistics+snippet+contentDetails."""
    out = []
    for i in range(0, len(ids), 50):
        r = y.videos().list(
            part="statistics,snippet,contentDetails", id=",".join(ids[i:i + 50])
        ).execute()
        out.extend(r.get("items", []))
    return out


def collect(args):
    y = svc()
    now = datetime.datetime.now(datetime.timezone.utc)
    own_channel = args.own_handle or "seu canal"

    keywords = []
    if args.keywords_file:
        keywords = [l.strip() for l in open(args.keywords_file, encoding="utf-8") if l.strip()]
    if args.keywords:
        keywords += [k.strip() for k in args.keywords.split(",") if k.strip()]
    keywords = keywords[: args.max_keywords]
    if not keywords:
        sys.exit("erro: passe --keywords ou --keywords-file")

    after = None
    if args.days:
        after = (now - datetime.timedelta(days=args.days)).strftime("%Y-%m-%dT%H:%M:%SZ")

    # 1) coleta ids por keyword (dedup global, guardando de qual kw veio)
    id_to_kw, all_ids = {}, []
    for kw in keywords:
        for vid in search_ids(y, kw, args.per_keyword, args.order, args.lang, args.region, after):
            if vid not in id_to_kw:
                id_to_kw[vid] = kw
                all_ids.append(vid)
    print(f"coletados {len(all_ids)} videos unicos de {len(keywords)} keywords "
          f"(order={args.order} lang={args.lang} region={args.region} desde={after or 'sempre'})",
          file=sys.stderr)

    # 2) hidrata e ranqueia
    items = hydrate(y, all_ids)
    subs_by_channel, country_by_channel = fetch_subs(y, [it["snippet"]["channelId"] for it in items])
    rows = []
    for it in items:
        st, sn, cd = it.get("statistics", {}), it["snippet"], it.get("contentDetails", {})
        views = int(st.get("viewCount", 0))
        dur = parse_duration(cd.get("duration"))
        if dur and dur < 60:  # descarta Shorts — outro jogo, distorce o benchmark
            continue
        d = days_since(sn["publishedAt"], now)
        subs = subs_by_channel.get(sn["channelId"], 0)
        rows.append({
            "videoId": it["id"],
            "title": sn["title"],
            "channel": sn["channelTitle"],
            "channelId": sn["channelId"],
            "subs": subs,
            "published": sn["publishedAt"][:10],
            "days": round(d, 1),
            "views": views,
            "views_per_day": round(views / d),
            "outlier_x": outlier_score(views, subs),
            "likes": int(st.get("likeCount", 0)),
            "comments": int(st.get("commentCount", 0)),
            "duration_s": dur,
            "title_len": len(sn["title"]),
            "tags": sn.get("tags", []),
            "keyword": id_to_kw[it["id"]],
            "url": f"https://youtu.be/{it['id']}",
            # relevanceLanguage/regionCode sao DICA, nao filtro: a busca volta com
            # gringo no meio. Sem isto nao da pra medir o mercado PT-BR de verdade.
            "lang": sn.get("defaultAudioLanguage") or sn.get("defaultLanguage") or "",
            "country": country_by_channel.get(sn["channelId"], ""),
        })
    # velocidade = o que ARRANCA agora; outlier = o que o PACKAGING fez (independe do tamanho do canal)
    key = (lambda r: r["outlier_x"] or 0) if args.sort == "outlier" else (lambda r: r["views_per_day"])
    rows.sort(key=key, reverse=True)
    top = rows[: args.top]

    # 3) pasta de saida
    slug = re.sub(r"[^a-z0-9]+", "-", keywords[0].lower())[:30].strip("-")
    stamp = now.strftime("%Y-%m-%d")
    outdir = os.path.join(args.out, f"{slug}-{stamp}")
    thumbsdir = os.path.join(outdir, "thumbs")
    os.makedirs(thumbsdir, exist_ok=True)

    # 4) baixa thumbs dos top (maxres, cai p/ hqdefault se nao houver)
    for i, r in enumerate(top, 1):
        vid = r["videoId"]
        dest = os.path.join(thumbsdir, f"{i:02d}_{vid}.jpg")
        for q in ("maxresdefault", "hqdefault"):
            try:
                urllib.request.urlretrieve(f"https://i.ytimg.com/vi/{vid}/{q}.jpg", dest)
                r["thumb"] = os.path.relpath(dest, outdir)
                break
            except Exception:
                continue

    # 5) padroes de SEO (dado duro)
    word_freq = collections.Counter()
    tag_freq = collections.Counter()
    for r in top:
        for w in re.findall(r"[\wÀ-ÿ]+", r["title"].lower()):
            if len(w) > 2 and w not in STOP:
                word_freq[w] += 1
        for t in r["tags"]:
            tag_freq[t.lower()] += 1

    # rows = TODOS os coletados. Sem eles nao da pra tirar mediana por tema — e a
    # mediana e o que separa clareira de CEMITERIO (o top-N sozinho so mostra o pico).
    json.dump({"generated": now.isoformat(), "keywords": keywords, "top": top, "rows": rows,
               "title_words": word_freq.most_common(30), "tags": tag_freq.most_common(30)},
              open(os.path.join(outdir, "dados.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=2)

    write_report(outdir, keywords, top, word_freq, tag_freq, stamp, own_channel)
    print(outdir)  # stdout = caminho, para o agente saber onde ler


def write_report(outdir, keywords, top, word_freq, tag_freq, stamp, own_channel):
    L = []
    A = L.append
    A(f"# Benchmark — {keywords[0]}  ·  {stamp}")
    A(f"\n_Nicho: {', '.join(keywords)}_")
    A(f"\n_Canal de referencia: {own_channel}. Shorts excluidos. Duas reguas: **views/dia** "
      f"(velocidade — o que arranca agora) e **outlier** (views÷inscritos — o que o PACKAGING fez, "
      f"independente do tamanho do canal). Regua do metodo: **≥5x = outlier**, estudar o par titulo+thumb._\n")

    A("## Top videos\n")
    A("| # | views/dia | outlier | views | inscritos | dias | chars | canal | titulo |")
    A("|---|---:|---:|---:|---:|---:|---:|---|---|")
    for i, r in enumerate(top, 1):
        ox = r.get("outlier_x")
        mark = f"**{ox}x**" if ox and ox >= 5 else (f"{ox}x" if ox else "—")
        A(f"| {i} | {r['views_per_day']:,} | {mark} | {r['views']:,} | {r['subs']:,} | {r['days']} "
          f"| {r['title_len']} | {r['channel']} | [{r['title'][:70]}]({r['url']}) |")

    outs = [r for r in top if (r.get("outlier_x") or 0) >= 5]
    A("\n## OUTLIERS (≥5x os inscritos do proprio canal)\n")
    if outs:
        A("Estes furaram a bolha do canal deles — o multiplo denuncia packaging, nao audiencia. "
          "ABRIR a thumb e o titulo de cada um e perguntar: qual promessa fez isso estourar? "
          "Depois traduzir com os 3% (mudar genero/era/midia), nunca copiar.\n")
        for r in outs:
            A(f"- **{r['outlier_x']}x** · [{r['title']}]({r['url']}) — {r['channel']} ({r['subs']:,} inscritos)")
    else:
        A("_Nenhum outlier ≥5x nesta rodada. Sinal de tema saturado (so canal grande performa) — "
          "ou de busca por `--order relevance`, que ja vem filtrada pelo algoritmo. "
          "Rodar de novo com `--order viewCount` antes de concluir._")

    A("\n\n## Formulas de titulo (palavras mais frequentes nos top)\n")
    A(", ".join(f"`{w}`×{c}" for w, c in word_freq.most_common(20)))
    lens = [r["title_len"] for r in top]
    if lens:
        curtos = sum(1 for x in lens if x <= 50)
        A(f"\n\n_Comprimento: mediana {sorted(lens)[len(lens)//2]} caracteres; "
          f"{curtos}/{len(lens)} dos top cabem em 50 (regua do MrBeast: acima disso o titulo "
          f"vira '...' em alguns dispositivos)._")

    A("\n\n## Tags recorrentes no nicho\n")
    tags = tag_freq.most_common(20)
    A(", ".join(f"`{t}`×{c}" for t, c in tags) if tags else "_(os top nao expuseram tags publicamente)_")

    A("\n\n## Thumbnails dos top\n")
    A(f"Baixadas em `thumbs/` ({sum(1 for r in top if r.get('thumb'))} imagens). ")
    A("O agente deve ABRIR essas imagens (Read) e anotar padroes: rosto/sem rosto, texto grande, "
      "cor dominante, contraste, numero — e comparar com as thumbs do canal.\n")

    A("\n## 3 recomendacoes para o canal  _(a preencher pelo agente/Writer — voz do canal)_\n")
    A("> Regra: falar na voz e no angulo do canal do usuario (definidos no onboarding/vault), "
      "nao em generico. Anti-slop. Cada rec ancorada em um DADO da tabela acima "
      "(tema-lacuna, formula de titulo, padrao de thumb).\n")
    A("1. **Tema:** …\n2. **Titulo/formato:** …\n3. **Thumbnail:** …\n")

    open(os.path.join(outdir, "RELATORIO.md"), "w", encoding="utf-8").write("\n".join(L))


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("collect")
    c.add_argument("--keywords", help="lista separada por virgula")
    c.add_argument("--keywords-file", help="arquivo, uma keyword por linha")
    c.add_argument("--per-keyword", type=int, default=12, help="videos por keyword (max 50)")
    c.add_argument("--top", type=int, default=20, help="quantos entram no relatorio")
    c.add_argument("--max-keywords", type=int, default=12, help="teto de keywords (protege quota)")
    c.add_argument("--out", default="benchmark", help="pasta base de saida")
    c.add_argument("--own-handle", help="@handle do canal do usuario (rotulo no relatorio)")
    c.add_argument("--order", default="relevance", choices=["relevance", "viewCount", "date"],
                   help="viewCount = 'algoritmo desligado' (metodo Youshaei): traz os outliers")
    c.add_argument("--sort", default="velocidade", choices=["velocidade", "outlier"],
                   help="velocidade = views/dia (o que arranca); outlier = views/inscritos (o packaging)")
    c.add_argument("--lang", default="pt", help="relevanceLanguage (ex.: en p/ varrer a gringa)")
    c.add_argument("--region", default="BR", help="regionCode (ex.: US p/ varrer a gringa)")
    c.add_argument("--days", type=int, default=0,
                   help="so videos dos ultimos N dias (0 = sem filtro). Corta o hit antigo do --order viewCount")
    c.set_defaults(func=collect)

    sub.add_parser("selfcheck").set_defaults(func=lambda a: selfcheck())
    args = ap.parse_args()
    args.func(args)


def selfcheck():
    """ponytail: o unico ponto com logica de verdade aqui e o denominador do outlier."""
    assert outlier_score(100_000, 10_000) == 10.0
    assert outlier_score(50_000, 10_000) == 5.0            # a fronteira do metodo
    assert outlier_score(1_000, 0) is None                 # inscritos ocultos: sem multiplo
    assert outlier_score(1_000, None) is None
    assert outlier_score(0, 5_000) == 0.0                  # zero view e um numero, nao um None
    # ordenacao nao pode explodir quando ha None no meio (canal com subs oculto)
    rows = [{"outlier_x": None}, {"outlier_x": 7.0}, {"outlier_x": 2.0}]
    rows.sort(key=lambda r: r["outlier_x"] or 0, reverse=True)
    assert [r["outlier_x"] for r in rows] == [7.0, 2.0, None]
    print("selfcheck ok")


if __name__ == "__main__":
    main()

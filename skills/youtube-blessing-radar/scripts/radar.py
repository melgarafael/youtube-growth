#!/usr/bin/env python3
"""
Radar de bênçãos — dado determinístico da skill youtube-blessing-radar.

  inventory  Varre TODOS os vídeos do canal (título + descrição via Data API) e extrai
             os domínios linkados: quem já é parceiro/ferramenta citada, em quantos
             vídeos, com quantas views acumuladas. É o seed da shortlist de bênçãos.
  media-kit  Números do canal para o mídia kit (inscritos, views, últimos vídeos,
             engajamento) em Markdown pronto para entrar na proposta.

Uso (de dentro do vault do canal):
  radar.py inventory [--out parcerias/inventario.json]
  radar.py media-kit [--videos 12] [--out parcerias/midia-kit-dados.md]

Reusa a credencial OAuth do canal via o yt.py do plugin ($YTG_CONFIG_DIR, setado pela skill connect).
"""
import os, sys, json, re, datetime, argparse, collections
from urllib.parse import urlparse

if not os.environ.get("YTG_CONFIG_DIR"):
    sys.exit("defina YTG_CONFIG_DIR (config do canal) — rode a skill connect primeiro")
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "scripts")))
from yt import svc  # reusa auth OAuth do plugin (scopes vêm do token — não passar scopes=)

# Domínios que não são candidatos a bênção (social/próprio/encurtador de rede)
IGNORE = {
    "youtube.com", "youtu.be", "instagram.com", "tiktok.com", "twitter.com", "x.com",
    "facebook.com", "linkedin.com", "wa.me", "whatsapp.com", "chat.whatsapp.com",
    "t.me", "discord.gg", "discord.com",
}

URL_RE = re.compile(r"https?://[^\s)\]>\"']+")


def own_channel(y):
    ch = y.channels().list(part="snippet,statistics,contentDetails", mine=True).execute()
    return ch["items"][0]


def all_videos(y, uploads):
    """(videoId, title, description, views, likes, comments, publishedAt) de todos os uploads."""
    ids, page = [], None
    while True:
        pl = y.playlistItems().list(part="contentDetails", playlistId=uploads,
                                    maxResults=50, pageToken=page).execute()
        ids += [it["contentDetails"]["videoId"] for it in pl.get("items", [])]
        page = pl.get("nextPageToken")
        if not page:
            break
    rows = []
    for i in range(0, len(ids), 50):
        vr = y.videos().list(part="snippet,statistics", id=",".join(ids[i:i + 50])).execute()
        for it in vr.get("items", []):
            sn, st = it["snippet"], it.get("statistics", {})
            rows.append({
                "videoId": it["id"], "title": sn["title"], "description": sn.get("description", ""),
                "published": sn["publishedAt"][:10],
                "views": int(st.get("viewCount", 0)), "likes": int(st.get("likeCount", 0)),
                "comments": int(st.get("commentCount", 0)),
            })
    return rows


def domain(url):
    # removeprefix, não lstrip: lstrip("www.") come letras ("web.dev" virava "eb.dev")
    return (urlparse(url).netloc or "").lower().removeprefix("www.")


def inventory(out):
    y = svc()
    c = own_channel(y)
    vids = all_videos(y, c["contentDetails"]["relatedPlaylists"]["uploads"])
    agg = collections.defaultdict(lambda: {"videos": 0, "views": 0, "sample_links": [], "videoIds": []})
    for v in vids:
        doms = {}
        for url in URL_RE.findall(v["description"]):
            d = domain(url)
            if d and d not in IGNORE:
                doms.setdefault(d, url)
        for d, url in doms.items():
            a = agg[d]
            a["videos"] += 1
            a["views"] += v["views"]
            if len(a["sample_links"]) < 3:
                a["sample_links"].append(url)
            if len(a["videoIds"]) < 8:
                a["videoIds"].append(v["videoId"])
    ranked = sorted(agg.items(), key=lambda kv: (-kv[1]["videos"], -kv[1]["views"]))
    data = {
        "generated": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "channel": c["snippet"]["title"], "total_videos": len(vids),
        "domains": [{"domain": d, **a} for d, a in ranked],
    }
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    json.dump(data, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print(f"# {len(vids)} vídeos varridos · {len(ranked)} domínios candidatos → {out}\n")
    print(f"{'domínio':<38} {'vídeos':>6} {'views acum.':>12}")
    for d, a in ranked[:25]:
        print(f"{d:<38} {a['videos']:>6} {a['views']:>12,}")


def media_kit(n_videos, out):
    y = svc()
    c = own_channel(y)
    st, sn = c["statistics"], c["snippet"]
    vids = all_videos(y, c["contentDetails"]["relatedPlaylists"]["uploads"])
    vids.sort(key=lambda v: v["published"], reverse=True)
    recent = [v for v in vids][:n_videos]
    rv = sum(v["views"] for v in recent)
    rl = sum(v["likes"] for v in recent)
    rc = sum(v["comments"] for v in recent)
    eng = (rl + rc) / rv * 100 if rv else 0
    top = sorted(vids, key=lambda v: v["views"], reverse=True)[:5]
    today = datetime.date.today().isoformat()
    lines = [
        f"# Mídia Kit — dados reais do canal {sn['title']} ({today})",
        "",
        "> Gerado por `radar.py media-kit` (Data API). Retenção/CTR/demografia: completar",
        "> com `bin/yt channel [dias]` (Analytics) e YouTube Studio. Perfil de audiência:",
        "> `perfil-canal.md` do vault (quem é o público e o que ele compra).",
        "",
        "## O canal",
        f"- **Inscritos:** {int(st['subscriberCount']):,}".replace(",", "."),
        f"- **Views totais:** {int(st['viewCount']):,}".replace(",", "."),
        f"- **Vídeos publicados:** {st['videoCount']}",
        "",
        f"## Últimos {len(recent)} vídeos",
        f"- **Views:** {rv:,} · **Engajamento (likes+comentários)/views:** {eng:.1f}%".replace(",", "."),
        "",
        "| Vídeo | Publicado | Views | Likes |",
        "|---|---|---:|---:|",
    ]
    for v in recent:
        lines.append(f"| {v['title'][:60]} | {v['published']} | {v['views']:,} | {v['likes']:,} |".replace(",", "."))
    lines += ["", "## Top 5 do acervo (prova de alcance)", "", "| Vídeo | Views |", "|---|---:|"]
    for v in top:
        lines.append(f"| {v['title'][:70]} | {v['views']:,} |".replace(",", "."))
    lines += [
        "",
        "## Prova de conversão (completar à mão)",
        "- Parceria ativa de referência (ver `metas.md`): comissão por venda R$`___` — nº de vendas/mês atribuídas: `___`",
        "- Cliques em CTA por vídeo (UTM): `___`",
        "",
    ]
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    open(out, "w", encoding="utf-8").write("\n".join(lines))
    print(out)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    p1 = sub.add_parser("inventory")
    p1.add_argument("--out", default="parcerias/inventario.json")
    p2 = sub.add_parser("media-kit")
    p2.add_argument("--videos", type=int, default=12)
    p2.add_argument("--out", default="parcerias/midia-kit-dados.md")
    a = ap.parse_args()
    if a.cmd == "inventory":
        inventory(a.out)
    else:
        media_kit(a.videos, a.out)

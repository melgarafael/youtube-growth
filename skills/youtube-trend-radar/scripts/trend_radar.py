#!/usr/bin/env python3
"""
youtube-trend-radar — FATIA 1: radar de arranque de onda.

Detecta cedo os temas que vao virar trend no YouTube do nicho do canal, na ORIGEM (antes do
YouTube). Fatia 1 cobre 3 sinais LIDER, todos gratis, sem dependencia nova:
  (A) DROPS  — itens de release/blog dos labs nas ultimas 48h (o motor "model-drop <48h").
  (B) HF     — modelos por trendingScore + delta vs. o snapshot de ontem (NOVO / subindo).
  (C) HN     — historias do Hacker News por velocidade (points/hora), filtradas pelas
               palavras do nicho (`niche_keywords` do sources.yaml).
Fontes: `trend-radar/sources.yaml` do vault (diretorio corrente) se existir; senao o
exemplo que vem com a skill. HF e HN sao ligaveis/desligaveis no YAML (nicho sem relacao
com tecnologia desliga os dois e fica so com os feeds).

Grava um snapshot diario (base da serie temporal) e um relatorio radar-<data>.md.

ponytail: fatia 1 usa janela de 48h + delta dia-a-dia. A formula robusta (EMA + z-score
MAD + piso de volume) entra quando houver >=2
semanas de snapshots acumulados — nao ha serie pra ela ainda no dia 1.

Uso (rodar de dentro do vault do canal):
     trend_radar.py                        (roda o ciclo do dia)
     trend_radar.py --days 3               (janela de drops em dias, default 2)
     trend_radar.py --sources outro.yaml   (fontes explicitas)
"""
import os, sys, json, re, datetime, argparse
import defusedxml.ElementTree as ET  # trust boundary: feeds externos — blinda XXE/billion-laughs
import requests, yaml

HERE = os.path.dirname(os.path.abspath(__file__))
VAULT = os.getcwd()  # a skill roda de dentro do vault do canal
# TREND_RADAR_OUT permite gravar fora do vault (ex.: num servidor, sem o vault inteiro)
OUT = os.environ.get("TREND_RADAR_OUT") or os.path.join(VAULT, "benchmark", "trend-radar")
SNAP_DIR = os.path.join(OUT, "snapshots")
UA = {"User-Agent": "youtube-trend-radar/0.1"}
TODAY = datetime.date.today()


def default_sources():
    """Fontes do canal no vault vencem o exemplo empacotado com a skill."""
    own = os.path.join(VAULT, "trend-radar", "sources.yaml")
    return own if os.path.exists(own) else os.path.join(HERE, "sources.yaml")


def niche_regex(words):
    """Palavras do nicho -> regex de palavra inteira. Cada item aceita regex (ex.: 'automat\\w*')."""
    return re.compile(r"\b(" + "|".join(words) + r")\b", re.I)


def strip_ns(tag):
    return tag.split("}", 1)[-1] if "}" in tag else tag


def parse_feed(xml_bytes):
    """RSS (<item>) e Atom (<entry>) num parser so. Retorna [{title, link, date}]."""
    root = ET.fromstring(xml_bytes)
    items = []
    for el in root.iter():
        if strip_ns(el.tag) not in ("item", "entry"):
            continue
        title = link = date = None
        for c in el:
            t = strip_ns(c.tag)
            if t == "title":
                title = (c.text or "").strip()
            elif t == "link":
                # RSS: texto; Atom: atributo href
                link = (c.text or "").strip() or c.attrib.get("href", "")
            elif t in ("pubDate", "published", "updated", "date"):
                date = date or (c.text or "").strip()
        if title:
            items.append({"title": title, "link": link or "", "date": date or ""})
    return items


def parse_date(s):
    """Aceita RFC822 (RSS) e ISO8601 (Atom). Retorna date ou None."""
    s = (s or "").strip()
    for fmt in ("%a, %d %b %Y %H:%M:%S %z", "%a, %d %b %Y %H:%M:%S %Z"):
        try:
            return datetime.datetime.strptime(s, fmt).date()
        except ValueError:
            pass
    try:
        return datetime.datetime.fromisoformat(s.replace("Z", "+00:00")).date()
    except ValueError:
        return None


def fetch_drops(feeds, window_days):
    """Itens publicados nos ultimos `window_days` dias. Cada um = um evento de drop."""
    cutoff = TODAY - datetime.timedelta(days=window_days)
    drops, errors = [], []
    for f in feeds:
        try:
            r = requests.get(f["url"], headers=UA, timeout=25)
            r.raise_for_status()
            for it in parse_feed(r.content):
                d = parse_date(it["date"])
                if d and d >= cutoff:
                    drops.append({**it, "source": f["name"], "weight": f["weight"], "d": d.isoformat()})
        except Exception as e:  # rede/parse: registra e segue — nunca engole em silencio
            errors.append({"source": f["name"], "error": f"{type(e).__name__}: {e}"})
    drops.sort(key=lambda x: (x["d"], x["weight"]), reverse=True)  # data desc, peso desc
    # Anti-flood: GitHub releases cospem alpha/patch (colapsa p/ 1 release novo por repo);
    # changelogs tagarelas (Vercel) dominam por volume (cap 3 mais novos por fonte).
    prerel = re.compile(r"(?i)(alpha|beta|\brc\d|nightly|canary|-pre\b|^stable$|^beta$|^latest$)")
    cap, kept = {}, []
    for d in drops:
        is_gh = d["source"].startswith("GH:")
        if is_gh and prerel.search(d["title"]):
            continue
        limit = 1 if is_gh else 3
        if cap.get(d["source"], 0) >= limit:
            continue
        cap[d["source"]] = cap.get(d["source"], 0) + 1
        kept.append(d)
    return kept, errors


def fetch_hf(limit=50):
    r = requests.get("https://huggingface.co/api/models", headers=UA, timeout=25,
                     params={"sort": "trendingScore", "direction": -1, "limit": limit})
    r.raise_for_status()
    return [{"id": m.get("id"), "score": m.get("trendingScore", 0),
             "likes": m.get("likes", 0), "downloads": m.get("downloads", 0)}
            for m in r.json() if m.get("id")]


def fetch_hn(niche, min_points=40, top=12):
    r = requests.get("https://hn.algolia.com/api/v1/search", headers=UA, timeout=25,
                     params={"tags": "front_page", "hitsPerPage": 50})
    r.raise_for_status()
    now = datetime.datetime.now(datetime.timezone.utc).timestamp()
    out = []
    for h in r.json().get("hits", []):
        title = h.get("title") or ""
        pts = h.get("points") or 0
        if pts < min_points or not niche.search(title):
            continue
        age_h = max((now - (h.get("created_at_i") or now)) / 3600, 0.5)
        out.append({"title": title, "url": h.get("url") or "",
                    "points": pts, "vel": round(pts / age_h, 1),
                    "id": h.get("objectID")})
    out.sort(key=lambda x: -x["vel"])
    return out[:top]


def load_prev_hf():
    """Snapshot HF mais recente ANTERIOR a hoje -> {id: score}."""
    if not os.path.isdir(SNAP_DIR):
        return {}, None
    days = sorted(f for f in os.listdir(SNAP_DIR) if f.endswith(".json") and f[:-5] < TODAY.isoformat())
    if not days:
        return {}, None
    prev = json.load(open(os.path.join(SNAP_DIR, days[-1])))
    hf = {r["entity"]: r["value"] for r in prev.get("rows", []) if r["source"] == "hf"}
    return hf, days[-1][:-5]


def write_snapshot(hf, hn):
    os.makedirs(SNAP_DIR, exist_ok=True)
    rows = [{"source": "hf", "entity": m["id"], "metric": "trendingScore", "value": m["score"]} for m in hf]
    rows += [{"source": "hn", "entity": m["id"], "metric": "points", "value": m["points"]} for m in hn]
    path = os.path.join(SNAP_DIR, f"{TODAY.isoformat()}.json")
    json.dump({"date": TODAY.isoformat(), "rows": rows}, open(path, "w"), ensure_ascii=False, indent=1)
    return path


def render(drops, drop_err, hf, prev_hf, prev_day, hn, window_days):
    L = [f"# Radar de trends — {TODAY.isoformat()}",
         "",
         "> Sinais de ORIGEM (antes do YouTube). Gate: só vira pauta o que for "
         "**mostrável na tela** (demonstração concreta, não notícia abstrata). Cruzar com `youtube-benchmark` "
         "antes de gravar (saturou no YT?).", ""]

    L += [f"## 🚨 Drops dos labs (últimas {window_days*24}h)", ""]
    if drops:
        for x in drops:
            L.append(f"- **{x['source']}** · {x['d']} — [{x['title']}]({x['link']})")
    else:
        L.append("_Nenhum drop na janela._")
    if drop_err:
        L += ["", "<sub>feeds com erro: " + "; ".join(f"{e['source']} ({e['error']})" for e in drop_err) + "</sub>"]

    L += ["", "## 📈 Hugging Face — subindo por trendingScore", ""]
    if not hf:
        L.append("_Desligado no sources.yaml (hf: false)._")
    if hf and prev_day:
        L.append(f"<sub>delta vs. {prev_day}</sub>\n")
    for m in hf[:15]:
        tag = ""
        if prev_day:
            if m["id"] not in prev_hf:
                tag = " · 🆕 NOVO no top"
            else:
                d = m["score"] - prev_hf[m["id"]]
                tag = f" · {'▲' if d>0 else '▼' if d<0 else '='}{d:+d}" if d else " · ="
        L.append(f"- `{m['id']}` — score {m['score']} · {m['likes']} likes · {m['downloads']:,} dl{tag}")
    if hf and not prev_day:
        L.append("\n<sub>1ª coleta — sem histórico ainda; o delta (NOVO/subindo) aparece a partir de amanhã.</sub>")

    L += ["", "## 🔥 Hacker News — quente no nicho (velocidade)", ""]
    if hn:
        for m in hn:
            u = f" — [link]({m['url']})" if m['url'] else ""
            L.append(f"- **{m['vel']} pts/h** ({m['points']} pts) — {m['title']}{u}")
    else:
        L.append("_Nada do nicho na front page agora._")

    L += ["", "---", "<sub>Próxima fatia: gate LLM (mostrável + oferta) + cruzamento de "
          "saturação com `youtube-benchmark` → `radar_to_pautas.py`.</sub>", ""]
    return "\n".join(L)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--days", type=int, default=2, help="janela de drops em dias")
    ap.add_argument("--sources", default=default_sources(), help="YAML de fontes")
    args = ap.parse_args()

    cfg = yaml.safe_load(open(args.sources))
    feeds = cfg.get("feeds") or []
    drops, drop_err = fetch_drops(feeds, args.days)
    hf = fetch_hf() if cfg.get("hf", True) else []
    hn = fetch_hn(niche_regex(cfg["niche_keywords"])) if cfg.get("hn", True) and cfg.get("niche_keywords") else []
    print(f"fontes: {args.sources}")
    prev_hf, prev_day = load_prev_hf()

    snap = write_snapshot(hf, hn)
    os.makedirs(OUT, exist_ok=True)
    md_path = os.path.join(OUT, f"radar-{TODAY.isoformat()}.md")
    open(md_path, "w").write(render(drops, drop_err, hf, prev_hf, prev_day, hn, args.days))
    # sinais estruturados — interface p/ a fatia 2 (radar_to_pautas.py)
    sig_path = os.path.join(OUT, f"signals-{TODAY.isoformat()}.json")
    json.dump({"date": TODAY.isoformat(), "drops": drops, "hf": hf[:20], "hn": hn},
              open(sig_path, "w"), ensure_ascii=False, indent=1)

    print(f"OK · drops={len(drops)} · hf={len(hf)} · hn={len(hn)} · erros_feed={len(drop_err)}")
    print(f"radar:    {md_path}")
    print(f"snapshot: {snap}" + ("" if prev_day else "  (1a coleta, sem delta)"))


if __name__ == "__main__":
    main()

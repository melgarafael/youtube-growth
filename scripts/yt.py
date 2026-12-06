#!/usr/bin/env python3
"""Utilitário YouTube Data API v3: whoami, get, update-desc, set-captions."""
import os, sys, json, datetime
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

BASE = os.environ.get("YTG_CONFIG_DIR") or os.path.expanduser("~/.youtube-seo")
TOKEN = os.path.join(BASE, "token.json")
# Escopos DESEJADOS (o yt_auth.py pede estes ao reautorizar). force-ssl = editar
# metadados/legendas; yt-analytics = CTR/retenção/inscritos; monetary = receita/RPM.
# _creds() NÃO força esta lista: usa os escopos que o token REALMENTE tem (do arquivo),
# senão o refresh quebra com invalid_scope enquanto o token ainda não foi ampliado.
SCOPES = ["https://www.googleapis.com/auth/youtube.force-ssl",
          "https://www.googleapis.com/auth/yt-analytics.readonly",
          "https://www.googleapis.com/auth/yt-analytics-monetary.readonly"]

def _creds():
    creds = Credentials.from_authorized_user_file(TOKEN)  # scopes vêm do token
    if creds.expired and creds.refresh_token:
        creds.refresh(Request()); open(TOKEN, "w").write(creds.to_json())
    return creds

def svc():
    return build("youtube", "v3", credentials=_creds())

def yta():
    """Serviço da YouTube Analytics API v2 (CTR/retenção/receita)."""
    return build("youtubeAnalytics", "v2", credentials=_creds())

def whoami():
    y = svc()
    r = y.channels().list(part="snippet,statistics", mine=True).execute()
    for c in r.get("items", []):
        s, st = c["snippet"], c["statistics"]
        print(f"CANAL: {s['title']}  (id {c['id']})")
        print(f"inscritos: {st.get('subscriberCount')} | videos: {st.get('videoCount')} | views totais: {st.get('viewCount')}")

def get(vid):
    y = svc()
    r = y.videos().list(part="snippet", id=vid).execute()
    it = r["items"][0]["snippet"]
    print(json.dumps({
        "title": it["title"], "categoryId": it.get("categoryId"),
        "defaultLanguage": it.get("defaultLanguage"),
        "defaultAudioLanguage": it.get("defaultAudioLanguage"),
        "tags": it.get("tags", []),
        "description": it["description"],
    }, ensure_ascii=False, indent=2))

def update_desc(vid, descfile):
    """Atualiza SÓ a descrição, preservando title/categoryId/tags/idioma."""
    y = svc()
    cur = y.videos().list(part="snippet", id=vid).execute()["items"][0]["snippet"]
    new_desc = open(descfile, encoding="utf-8").read()
    body = {"id": vid, "snippet": {
        "title": cur["title"],
        "categoryId": cur.get("categoryId", "22"),
        "description": new_desc,
    }}
    for k in ("tags", "defaultLanguage", "defaultAudioLanguage"):
        if cur.get(k): body["snippet"][k] = cur[k]
    y.videos().update(part="snippet", body=body).execute()
    print("DESCRICAO ATUALIZADA:", vid)

def recent(n=8):
    """Lista uploads recentes do dono, incluindo privados/agendados."""
    y = svc()
    r = y.search().list(part="id", forMine=True, type="video", order="date", maxResults=int(n)).execute()
    ids = [it["id"]["videoId"] for it in r.get("items", [])]
    if not ids:
        print("nenhum video"); return
    v = y.videos().list(part="snippet,status,contentDetails", id=",".join(ids)).execute()
    for it in v["items"]:
        s, st, cd = it["snippet"], it["status"], it["contentDetails"]
        print(f"{it['id']} | {st.get('privacyStatus')} | publishAt={st.get('publishAt')} | {cd.get('duration')} | {s['title'][:60]}")

def set_snippet(vid, jsonfile):
    """Atualiza titulo+descricao+tags+categoryId a partir de um JSON."""
    y = svc()
    cur = y.videos().list(part="snippet", id=vid).execute()["items"][0]["snippet"]
    new = json.load(open(jsonfile, encoding="utf-8"))
    sn = {"title": new.get("title", cur["title"]),
          "categoryId": new.get("categoryId", cur.get("categoryId", "22")),
          "description": new["description"],
          "tags": new.get("tags", cur.get("tags", []))}
    for k in ("defaultLanguage", "defaultAudioLanguage"):
        if new.get(k) or cur.get(k): sn[k] = new.get(k) or cur[k]
    y.videos().update(part="snippet", body={"id": vid, "snippet": sn}).execute()
    print("SNIPPET ATUALIZADO:", vid, "| titulo:", sn["title"][:50], "| tags:", len(sn["tags"]))

def set_caption(vid, srtfile, lang="pt", name="pt-corrigida"):
    y = svc()
    body = {"snippet": {"videoId": vid, "language": lang, "name": name, "isDraft": False}}
    media = MediaFileUpload(srtfile, mimetype="application/octet-stream", resumable=False)
    # reenvio: a API recusa insert com mesmo language+name (409 captionExists) → atualiza a faixa
    old = [c for c in y.captions().list(part="snippet", videoId=vid).execute().get("items", [])
           if c["snippet"]["language"] == lang and c["snippet"]["name"] == name]
    if old:
        y.captions().update(part="snippet", body={"id": old[0]["id"], "snippet": {"isDraft": False}},
                            media_body=media).execute()
        print("LEGENDA ATUALIZADA:", vid, lang)
        return
    y.captions().insert(part="snippet", body=body, media_body=media).execute()
    print("LEGENDA ENVIADA:", vid, lang)

def set_thumb(vid, imagem):
    mime = "image/png" if imagem.lower().endswith(".png") else "image/jpeg"
    r = svc().thumbnails().set(videoId=vid, media_body=MediaFileUpload(imagem, mimetype=mime)).execute()
    print("CAPA ENVIADA:", vid, r["items"][0]["default"]["url"] if r.get("items") else r)

def _trava_agendado(y, vid):
    """Vídeo agendado pelo dono não muda de privacidade nem de horário sem pedido explícito dele:
    um update de status apaga o publishAt calado, e o lançamento perde a hora marcada."""
    s = y.videos().list(part="status", id=vid).execute()["items"][0]["status"]
    if s.get("publishAt") and os.environ.get("YTG_DONO_PEDIU") != "1":
        sys.exit(f"RECUSADO: {vid} está agendado para {s['publishAt']} pelo dono. "
                 "Só mude com pedido explícito dele (rode com YTG_DONO_PEDIU=1).")

def set_status(vid, privacy, publish_at=None):
    """Agenda ou publica um vídeo JÁ enviado. privacy = public|unlisted|private.
    AGENDAR: passe publish_at em ISO 8601 UTC (ex.: 2026-08-01T13:00:00Z) — o YouTube
    exige privacyStatus=private junto do publishAt. Preserva os demais campos de status."""
    y = svc()
    _trava_agendado(y, vid)
    cur = y.videos().list(part="status", id=vid).execute()["items"][0]["status"]
    keep = ("license", "embeddable", "publicStatsViewable", "selfDeclaredMadeForKids")
    status = {k: cur[k] for k in keep if k in cur}
    if publish_at:
        status["privacyStatus"] = "private"
        status["publishAt"] = publish_at
    else:
        status["privacyStatus"] = privacy  # publicar/despublicar imediato
    y.videos().update(part="status", body={"id": vid, "status": status}).execute()
    when = f"agendado p/ {publish_at}" if publish_at else f"privacidade={privacy}"
    print("STATUS ATUALIZADO:", vid, "|", when)

def upload(videofile, jsonfile):
    """Envia um arquivo de vídeo (videos.insert, resumável). Lê os metadados de um JSON:
    {title, description, tags, categoryId, privacyStatus, publishAt, madeForKids}.
    Padrão = PRIVADO. Se publishAt (ISO 8601 UTC) vier, agenda (privacyStatus=private)."""
    y = svc()
    meta = json.load(open(jsonfile, encoding="utf-8"))
    snippet = {"title": meta["title"], "description": meta.get("description", ""),
               "tags": meta.get("tags", []), "categoryId": meta.get("categoryId", "22")}
    for k in ("defaultLanguage", "defaultAudioLanguage"):
        if meta.get(k): snippet[k] = meta[k]
    status = {"privacyStatus": meta.get("privacyStatus", "private"),
              "selfDeclaredMadeForKids": bool(meta.get("madeForKids", False))}
    if meta.get("publishAt"):
        status["privacyStatus"] = "private"
        status["publishAt"] = meta["publishAt"]
    media = MediaFileUpload(videofile, resumable=True)
    req = y.videos().insert(part="snippet,status", body={"snippet": snippet, "status": status},
                            media_body=media)
    resp = None
    while resp is None:
        prog, resp = req.next_chunk()
        if prog:
            print(f"  upload {int(prog.progress() * 100)}%", file=sys.stderr)
    print("UPLOAD OK:", resp["id"], "| privacidade:", status["privacyStatus"],
          "| publishAt:", status.get("publishAt", "-"), file=sys.stderr)
    print(resp["id"])  # stdout = videoId (p/ o conductor encadear)

# ---------------------------------------------------------------------------
# Analytics API (CTR, retenção, inscritos, receita) — precisa dos escopos
# yt-analytics(.monetary).readonly no token. Se falhar por escopo, reautorizar
# rodando a skill `connect` (ou, manualmente, com YTG_CONFIG_DIR setado:
#   $YTG_CONFIG_DIR/.venv/bin/python <plugin>/scripts/yt_auth.py)
# ---------------------------------------------------------------------------

def _report(metrics, days, video=None):
    """Roda reports.query e devolve {coluna: valor}. Linha vazia -> zeros."""
    end = datetime.date.today()
    start = end - datetime.timedelta(days=int(days))
    kw = dict(ids="channel==MINE", startDate=start.isoformat(),
              endDate=end.isoformat(), metrics=",".join(metrics))
    if video:
        kw["filters"] = f"video=={video}"
    r = yta().reports().query(**kw).execute()
    headers = [h["name"] for h in r.get("columnHeaders", [])]
    rows = r.get("rows", [])
    return dict(zip(headers, rows[0])) if rows else {m: 0 for m in metrics}

# blocos separados: sem escopo monetário não há 'receita'. NOTA: impressions/CTR NÃO são
# expostas pela Analytics API (só no YouTube Studio) — por isso não entram aqui.
_BLOCKS = {
    "core": ["views", "estimatedMinutesWatched", "averageViewDuration",
             "averageViewPercentage", "subscribersGained", "subscribersLost", "likes"],
    "receita": ["estimatedRevenue", "playbackBasedCpm", "cpm"],
}

def _collect(days, video=None):
    """Junta os blocos; cada bloco falha isolado e o motivo é reportado, não engolido."""
    from googleapiclient.errors import HttpError
    out = {}
    for name, mets in _BLOCKS.items():
        try:
            out.update(_report(mets, days, video=video))
        except HttpError as e:
            reason = getattr(e, "reason", None) or str(e)
            print(f"  [bloco {name}] indisponível: {reason}")
    return out

def _fmt(v):
    g = lambda k: v.get(k, 0)
    avg = int(g("averageViewDuration") or 0)
    print(f"views: {g('views')} | minutos assistidos: {g('estimatedMinutesWatched')}")
    print(f"retenção média: {g('averageViewPercentage')}% | duração média assistida: {avg//60}:{avg%60:02d}")
    print(f"inscritos: +{g('subscribersGained')} / -{g('subscribersLost')} | likes: {g('likes')}")
    print("(CTR de impressões: só no YouTube Studio — a Analytics API não expõe)")
    if "estimatedRevenue" in v:
        rpm = (g("estimatedRevenue") or 0) / g("views") * 1000 if g("views") else 0
        print(f"receita estimada: {g('estimatedRevenue')} | RPM: {rpm:.2f} | CPM por reprodução: {g('playbackBasedCpm')} | CPM: {g('cpm')}  (moeda da conta AdSense)")
    else:
        print("receita: sem dado (escopo monetário ausente ou canal sem monetização no período)")

def analytics(vid, days=28):
    print(f"== ANALYTICS · vídeo {vid} · últimos {days} dias ==")
    _fmt(_collect(days, video=vid))

def channel_analytics(days=28):
    print(f"== ANALYTICS · CANAL · últimos {days} dias ==")
    _fmt(_collect(days))

if __name__ == "__main__":
    cmd = sys.argv[1]
    {"whoami": lambda: whoami(),
     "get": lambda: get(sys.argv[2]),
     "recent": lambda: recent(sys.argv[2] if len(sys.argv) > 2 else 8),
     "update-desc": lambda: update_desc(sys.argv[2], sys.argv[3]),
     "set-snippet": lambda: set_snippet(sys.argv[2], sys.argv[3]),
     "set-caption": lambda: set_caption(sys.argv[2], sys.argv[3], *sys.argv[4:6]),  # [lang] [name]
     "set-thumb": lambda: set_thumb(sys.argv[2], sys.argv[3]),
     "set-status": lambda: set_status(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else "private",
                                      sys.argv[4] if len(sys.argv) > 4 else None),
     "upload": lambda: upload(sys.argv[2], sys.argv[3]),
     "analytics": lambda: analytics(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else 28),
     "channel": lambda: channel_analytics(sys.argv[2] if len(sys.argv) > 2 else 28)}[cmd]()

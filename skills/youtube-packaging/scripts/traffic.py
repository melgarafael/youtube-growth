#!/usr/bin/env python3
"""Fontes de tráfego de um vídeo (diagnóstico de ENTREGA algorítmica).
A pior métrica do canal é baixa entrega apesar de bom CTR/retenção: o YouTube não
distribui pra Browse/Suggested quando não confia na categorização temática.
Este script separa DESCOBERTA (Browse+Suggested+Search — o YouTube empurrando) da
BOLHA (Subscriber+Notification+External — só quem já segue). Ver <plugin>/docs/doutrina/metodo-geo.md.

Uso:  "$YTG_CONFIG_DIR/.venv/bin/python" <plugin>/skills/youtube-packaging/scripts/traffic.py <videoId> [dias=90]
Requer o token com escopo yt-analytics.readonly (o mesmo do bin/yt).
"""
import sys, datetime
sys.path.insert(0, str(__import__('pathlib').Path(__file__).resolve().parents[3] / 'scripts'))  # <plugin>/scripts/yt.py
from yt import yta

# ATENÇÃO: "BROWSE_FEATURES" NÃO existe na Analytics API — é nome do Studio. O que o
# Studio chama de "Browse features" (feed de início + inscrições) a API devolve como
# SUBSCRIBER. Procurar por BROWSE_FEATURES faz TODO vídeo parecer "0% de browse" e
# produz um diagnóstico falso de entrega travada. Valores reais: SUBSCRIBER,
# RELATED_VIDEO, YT_SEARCH, YT_CHANNEL, YT_OTHER_PAGE, NO_LINK_OTHER, EXT_URL, SHORTS…
# DESCOBERTA aqui = quem chegou SEM já seguir o canal (busca + sugeridos).
DESCOBERTA = {"RELATED_VIDEO", "YT_SEARCH"}
# ⛔ OBSOLETO (era: "a API não separa os dois"). A API SEPARA via insightTrafficSourceDetail.
# ⚠️ CORRIGIDO 20/08/2026: SUBSCRIBER **NÃO** é feed de inscritos. Medido por
# insightTrafficSourceDetail: what-to-watch (a HOME do YouTube) = 95,4-97,1%;
# /my_subscriptions = 0,3-0,8%. O nome da dimensão é rótulo histórico, não definição.
HOME = {"SUBSCRIBER", "NOTIFICATION"}

def main():
    vid = sys.argv[1]
    days = int(sys.argv[2]) if len(sys.argv) > 2 else 90
    end = datetime.date.today(); start = end - datetime.timedelta(days=days)
    r = yta().reports().query(
        ids="channel==MINE", startDate=start.isoformat(), endDate=end.isoformat(),
        metrics="views", dimensions="insightTrafficSourceType",
        filters=f"video=={vid}", sort="-views").execute()
    rows = r.get("rows", [])
    tot = sum(x[1] for x in rows) or 1
    desc = sum(v for s, v in rows if s in DESCOBERTA)
    feed = sum(v for s, v in rows if s in HOME)
    print(f"== {vid} · {days}d · {tot} views ==")
    for s, v in rows:
        flag = "🔍 descoberta" if s in DESCOBERTA else ("🏠 home" if s in HOME else "  outro")
        print(f"  {s:22} {v:6} ({100*v/tot:4.1f}%) {flag}")
    print(f"  --> DESCOBERTA por estranho (busca+sugeridos): {100*desc/tot:.1f}%  (meta: >25%)")
    print(f"  --> HOME (what-to-watch = 95-97% disto): {100*feed/tot:.1f}%")

if __name__ == "__main__":
    main()

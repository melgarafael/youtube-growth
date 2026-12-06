#!/usr/bin/env python3
"""Puxa a CURVA de retenção de audiência (audience retention) de um vídeo — a base do corte
retention-aware (Nível 3). Usa a auth do yt.py (escopos yt-analytics já no token).

Uso:  retention.py <videoId> <duracao_segundos> [dias=120]
Saída: os 100 pontos (elapsedVideoTimeRatio → audienceWatchRatio) + as MAIORES quedas (onde
a audiência mais abandona), já convertidas pra minuto:segundo, pra cruzar com a transcrição.
"""
import sys, os, datetime, json
# yt.py vive em <plugin>/scripts/ (esta skill fica em <plugin>/skills/youtube-auto-cut/scripts/).
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "scripts"))
from yt import yta

def mmss(s): return f"{int(s)//60}:{int(s)%60:02d}"

def main():
    vid = sys.argv[1]; dur = float(sys.argv[2]); days = int(sys.argv[3]) if len(sys.argv) > 3 else 120
    end = datetime.date.today(); start = end - datetime.timedelta(days=days)
    r = yta().reports().query(ids="channel==MINE", startDate=start.isoformat(), endDate=end.isoformat(),
        metrics="audienceWatchRatio,relativeRetentionPerformance",
        dimensions="elapsedVideoTimeRatio", filters=f"video=={vid}", sort="elapsedVideoTimeRatio").execute()
    rows = r.get("rows", [])
    if not rows:
        print("SEM DADOS de retenção (vídeo novo/poucas views ou escopo)."); return
    # rows: [ratioTempo, audienceWatchRatio, relativeRetentionPerformance]
    pts = [{"t": round(row[0]*dur,1), "watch": round(row[1],3), "rel": round(row[2],3)} for row in rows]
    # queda entre bins consecutivos (perda de audiência)
    drops = []
    for i in range(1, len(pts)):
        d = pts[i-1]["watch"] - pts[i]["watch"]
        drops.append({"from": pts[i-1]["t"], "to": pts[i]["t"], "drop": round(d,3), "watch": pts[i]["watch"]})
    drops.sort(key=lambda x: -x["drop"])
    print(f"== RETENÇÃO · {vid} · {mmss(dur)} · {len(pts)} bins ==")
    print(f"  início {pts[0]['watch']*100:.0f}% → fim {pts[-1]['watch']*100:.0f}%")
    print("  MAIORES QUEDAS (onde a audiência mais abandona):")
    for d in drops[:8]:
        print(f"    {mmss(d['from'])}→{mmss(d['to'])}  perde {d['drop']*100:.1f}pts  (fica {d['watch']*100:.0f}%)")
    # salva a curva pra cruzar com transcrição
    out = f"retencao_{vid}.curve.json"
    json.dump({"vid": vid, "dur": dur, "points": pts, "top_drops": drops[:12]}, open(out,"w"))
    print(f"  curva salva: {out}")

if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""PONTE corte→motion: aplica cortes num footage JÁ com EDL de motion, sem quebrar as cenas.
- DESCARTA automaticamente qualquer corte que colida com uma cena [at, at+dur] (o motion fica intacto).
- Corta o footage FRAME-EXATO (lição do drift) e reajusta os `at` das cenas seguintes (−tempo cortado antes delas).
- Salva footage limpo + EDL novo apontando pra ele. Depois: build_video.py <edl_novo> all 4k.

Uso:  recut.py <edl.json> <cuts.json> <footage_out.mp4> <edl_out.json>
"""
import json, sys, os, subprocess
import shutil
FFMPEG=shutil.which("ffmpeg") or "/opt/homebrew/bin/ffmpeg"; FFPROBE=shutil.which("ffprobe") or "/opt/homebrew/bin/ffprobe"
# Pasta onde a youtube-remotion-scenes deixou os renders das cenas (scene_NN_<comp>.mov|mp4).
RENDERS=os.environ.get("YTG_RENDERS_DIR", os.path.abspath("drafts/renders"))

def dur(p):
    r=subprocess.run([FFPROBE,"-v","error","-show_entries","format=duration","-of","default=nk=1:nw=1",p],capture_output=True,text=True)
    return float(r.stdout.strip())
def scene_path(i,sc): return f"{RENDERS}/scene_{i:02d}_{sc['comp']}.{'mov' if sc['mode']=='partial' else 'mp4'}"

edl=json.load(open(sys.argv[1])); cutsj=json.load(open(sys.argv[2]))
footage=edl["footage"]; FPS=30
scenes=edl["scenes"]
spans=[(sc["at"], sc["at"]+dur(scene_path(i,sc))) for i,sc in enumerate(scenes)]

# 1) filtra cortes que colidem com qualquer cena
cuts=sorted(cutsj["cuts"], key=lambda c:c["start"])
safe=[]
for c in cuts:
    hit=next(((a,b) for a,b in spans if c["start"]<b and c["end"]>a), None)
    if hit: print(f"  [DESCARTADO] corte {c['start']:.1f}-{c['end']:.1f} colide com cena @{hit[0]:.1f}: {c.get('reason','')}")
    else: safe.append(c)
print(f"  {len(safe)}/{len(cuts)} cortes seguros (não colidem com motion)")

# 2) corta o footage frame-exato: segmentos a MANTER = complemento
D=dur(footage); keep=[]; cur=0.0
for c in safe:
    if c["start"]>cur+0.03: keep.append((cur,c["start"]))
    cur=max(cur,c["end"])
if cur<D-0.03: keep.append((cur,D))
parts=[]; out=sys.argv[3]; tmp=os.path.dirname(out) or "."
for si,(s,e) in enumerate(keep):
    fa,fb=round(s*FPS),round(e*FPS); nf=max(1,fb-fa); ss=fa/FPS
    p=f"{tmp}/_rc_{si:03d}.mp4"
    subprocess.run([FFMPEG,"-y","-loglevel","error","-ss",f"{ss:.4f}","-i",footage,"-frames:v",str(nf),
        "-fps_mode","cfr","-c:v","libx264","-preset","veryfast","-crf","18","-pix_fmt","yuv420p",
        "-c:a","aac","-b:a","192k",p],check=True); parts.append(p)
    print(f"  seg {si+1}/{len(keep)} [{s:.1f}-{e:.1f}]")
lf=f"{tmp}/_rc.txt"; open(lf,"w").write("".join(f"file '{os.path.abspath(p)}'\n" for p in parts))
subprocess.run([FFMPEG,"-y","-loglevel","error","-f","concat","-safe","0","-i",lf,"-c","copy",out],check=True)
for p in parts: os.remove(p)
os.remove(lf)

# 3) reajusta os at (−tempo cortado antes de cada cena) e aponta pro footage limpo
def shift(t): return t - sum(c["end"]-c["start"] for c in safe if c["end"]<=t)
new=dict(edl); new["footage"]=os.path.abspath(out)
new["scenes"]=[{**sc,"at":round(shift(sc["at"]),3)} for sc in scenes]
json.dump(new, open(sys.argv[4],"w"), ensure_ascii=False, indent=1)
removed=sum(c["end"]-c["start"] for c in safe)
print(f"PRONTO: {out} ({D:.0f}s→{D-removed:.0f}s, −{removed:.0f}s) · EDL: {sys.argv[4]}")

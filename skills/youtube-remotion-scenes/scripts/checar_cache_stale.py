#!/usr/bin/env python3
"""Acha render VELHO: cena cujo .tsx (ou um módulo que ele importa) mudou DEPOIS do render.

O furo é conhecido e está documentado no `build_video.py`: a chave de cache é o hash das
PROPS, não do código. Editar um `Motion*.tsx` não invalida nada — o build imprime
"já existe, pulando" e o master sai com a versão ANTIGA do componente, sem um aviso.

Isso ficou caro nesta rodada: um bug no módulo compartilhado do enxame (`chassiEnxame.tsx`)
abria um entalhe no contorno de TODAS as cenas que o importam. Corrigir a fonte não basta —
é preciso saber quais renders nasceram antes da correção.

Uso:  checar_cache_stale.py <edl.json> [--apagar]
"""
import json
import os
import re
import subprocess
import sys

SRC = os.environ.get("YTG_REMOTION_PROJECT", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "project")) + "/src/"


def deps(comp, vistos=None):
    """O .tsx do componente + todo módulo local que ele importa, recursivamente.
    Sem seguir os imports, um bug em módulo compartilhado passa despercebido."""
    vistos = vistos if vistos is not None else set()
    if comp in vistos:
        return set()
    vistos.add(comp)
    p = SRC + comp + ".tsx"
    if not os.path.exists(p):
        return set()
    arqs = {p}
    for m in re.findall(r'from\s+"\./([A-Za-z0-9_]+)"', open(p).read()):
        arqs |= deps(m, vistos)
    return arqs


def main():
    edl_path = sys.argv[1]
    apagar = "--apagar" in sys.argv
    edl = json.load(open(edl_path))
    renders = os.environ.get("RENDERS_DIR") or os.path.dirname(edl_path)

    # reaproveita a MESMA função de nome do build, para não divergir da chave real
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    os.environ.setdefault("RENDERS_DIR", renders)

    velhos = []
    for i, sc in enumerate(edl["scenes"]):
        import hashlib
        key = json.dumps([sc["comp"], sc["mode"], sc["props"]], sort_keys=True, ensure_ascii=False)
        h = hashlib.sha1(key.encode()).hexdigest()[:10]
        ext = "mov" if sc["mode"] == "partial" else "mp4"
        out = os.path.join(renders, f"scene_{sc['comp']}_{h}.{ext}")
        if not os.path.exists(out):
            continue
        t_render = os.path.getmtime(out)
        fontes = deps(sc["comp"])
        mais_novo = max((os.path.getmtime(f), f) for f in fontes) if fontes else (0, "")
        if mais_novo[0] > t_render:
            velhos.append((sc.get("_id", str(i)), sc["comp"], out, os.path.basename(mais_novo[1])))

    if not velhos:
        print("✅ nenhum render velho: todo scene_* é mais novo que seu código")
        return
    print(f"🔴 {len(velhos)} render(s) VELHO(S) — o código mudou depois do render:\n")
    for cid, comp, out, causa in velhos:
        print(f"  {cid:9} {comp:32} ← {causa}")
        if apagar:
            os.remove(out)
    print("\n" + ("apagados; rode o build de novo (ele re-renderiza só esses)"
                  if apagar else "rode com --apagar para invalidá-los"))
    sys.exit(1)


if __name__ == "__main__":
    main()

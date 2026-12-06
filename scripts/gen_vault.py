#!/usr/bin/env python3
"""Gera o vault do usuario a partir de um briefing, e valida com verify_links."""
import os, re, sys, json

HERE = os.path.dirname(os.path.abspath(__file__))
PLUGIN = os.path.dirname(HERE)
TEMPLATES = os.path.join(PLUGIN, "templates")
LACUNA = re.compile(r"\{\{\s*\w+\s*\}\}")
sys.path.insert(0, HERE)
from verify_links import verify_links

def _render(text, briefing):
    for k, v in briefing.items():
        text = text.replace("{{" + k + "}}", str(v).strip() or "_(a definir)_")
    # chave que a entrevista ainda não respondeu vira lacuna visível, nunca {{chave}} solto
    return LACUNA.sub("_(a definir)_", text)

def gen_vault(briefing, dest, overwrite=True):
    briefing = {"plugin_dir": PLUGIN, **briefing}  # CLAUDE.md do vault aponta para a doutrina do plugin
    os.makedirs(dest, exist_ok=True)
    for dp, _, fns in os.walk(TEMPLATES):
        for fn in fns:
            src = os.path.join(dp, fn)
            rel = os.path.relpath(src, TEMPLATES)
            out = os.path.join(dest, rel)
            if os.path.exists(out) and (not overwrite or rel == "CLAUDE.md"):
                continue  # preserva edição do usuário num re-run; CLAUDE.md existente é dele, nunca sobrescreve
            os.makedirs(os.path.dirname(out), exist_ok=True)
            content = _render(open(src, encoding="utf-8").read(), briefing)
            with open(out, "w", encoding="utf-8") as f:
                f.write(content)
    r = verify_links(dest)
    if any(r.values()):
        raise ValueError(f"vault gerado tem problemas de link: {r}")

if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--no-overwrite"]
    briefing = json.load(open(args[0], encoding="utf-8"))
    gen_vault(briefing, args[1], overwrite="--no-overwrite" not in sys.argv)
    print(f"Vault gerado em {args[1]}")

#!/usr/bin/env python3
"""Depois do `paperclipai company import`, aplica em cada agente do time os caminhos desta máquina.

O import do Paperclip trata o `default` das variáveis do pacote como sugestão e cria os agentes sem `env`,
e o comando do adaptador é omitido por depender da máquina. Este script fecha esse buraco.

    python3 paperclip/aplicar_ambiente.py --empresa <id> [--plugin DIR] [--canal DIR] [--edicoes DIR]
           [--config DIR] [--mem 3G] [--concorrencia 2] [--api http://localhost:3100] [--ensaio]

Lê a configuração atual de cada agente e devolve ela inteira com `env` e `command` acrescentados (o update
substitui o adapterConfig; mandar só o env apagaria o caminho das instruções).
"""
import argparse
import json
import shutil
import subprocess
import urllib.request
from pathlib import Path


def main():
    home = Path.home()
    ap = argparse.ArgumentParser()
    ap.add_argument("--empresa", required=True)
    ap.add_argument("--plugin", default=str(home / "youtube-growth"))
    ap.add_argument("--canal", default=str(home / "canal"))
    ap.add_argument("--edicoes", default=str(home / "edicoes"))
    ap.add_argument("--config", default=str(home / ".config" / "youtube-growth"))
    ap.add_argument("--mem", default="3G")
    ap.add_argument("--concorrencia", default="2")
    ap.add_argument("--api", default="http://localhost:3100")
    ap.add_argument("--ensaio", action="store_true", help="mostra o que faria, sem gravar")
    a = ap.parse_args()

    claude = shutil.which("claude")
    if not claude:
        raise SystemExit("ERRO: o comando `claude` não está no PATH desta máquina; instale o Claude Code antes.")
    env = {"YTG_PLUGIN": a.plugin, "YTG_CANAL": a.canal, "YTG_EDICOES": a.edicoes, "YTG_CONFIG_DIR": a.config,
           "YTG_RENDER_MEM": a.mem, "YTG_RENDER_CONCURRENCY": a.concorrencia}
    faltando = [k for k in ("YTG_PLUGIN",) if not Path(env[k], "skills").is_dir()]
    if faltando:
        raise SystemExit(f"ERRO: {env['YTG_PLUGIN']}/skills não existe; clone o kit antes de aplicar o ambiente.")

    agentes = json.load(urllib.request.urlopen(f"{a.api}/api/companies/{a.empresa}/agents"))
    if not agentes:
        raise SystemExit("ERRO: a empresa não tem agentes; confira o id (paperclipai company list).")
    falhas = 0
    for ag in agentes:
        cfg = dict(ag["adapterConfig"])
        if not cfg.get("instructionsFilePath"):
            print(f"{ag['name']}: SEM instrução carregada; pulei (reimporte o pacote)")
            falhas += 1
            continue
        cfg["command"] = claude
        cfg["env"] = {k: {"type": "plain", "value": v} for k, v in env.items()}
        if a.ensaio:
            print(f"{ag['name']}: aplicaria {sorted(env)} e command={claude}")
            continue
        r = subprocess.run(["paperclipai", "agent", "update", ag["id"], "--api-base", a.api,
                            "--payload-json", json.dumps({"adapterConfig": cfg}), "--json"],
                           capture_output=True, text=True)
        ok = r.returncode == 0
        falhas += not ok
        print(f"{ag['name']}: {'ok' if ok else 'ERRO ' + r.stderr.strip()[-300:]}")
    raise SystemExit(1 if falhas else 0)


if __name__ == "__main__":
    main()

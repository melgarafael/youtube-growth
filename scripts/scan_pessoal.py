#!/usr/bin/env python3
"""Portão de dado pessoal do kit: nada do canal de origem pode sair no repositório público.

Uso:
    python3 scripts/scan_pessoal.py [pasta ...]     # varre (padrão: raiz do repo)
    python3 scripts/scan_pessoal.py --autoteste     # controle positivo: precisa ACHAR o plantado

Sai com código 1 se achar qualquer ocorrência. A lista é de TERMOS DO CANAL DE ORIGEM;
criadores citados em doutrina pública (MrBeast, MKBHD etc.) não entram aqui.
"""
import re
import sys
import tempfile
from pathlib import Path

# ponytail: lista fixa e explícita; se o kit ganhar outro canal de origem, vira arquivo de config.
TERMOS = [
    r"rafael", r"melga[cç]o", r"melgarafael", r"rafaelmelgaco", r"maudibrasil",
    r"deskcomm", r"deskvoice", r"desklabs", r"tomik", r"automatik",
    r"vida ?gamificada", r"kairos", r"forma[cç][aã]o magic", r"comunidade dos magos",
    r"52708-141", r"UCfBVodXGLNd32NzMWm-N2mA", r"nerd ?opensource", r"@?rootnavps",
    r"felipe barbosa", r"vps-(?:teste|aulas|devops|deskvoice)", r"/Users/",
    r"ocircuitodarealidade", r"circuito da realidade",
]
IP = r"\b(?:\d{1,3}\.){3}\d{1,3}\b"
PADRAO = re.compile("|".join(TERMOS) + "|" + IP, re.IGNORECASE)
IPS_OK = {"127.0.0.1", "0.0.0.0", "255.255.255.255"}
# Autoria pública do kit é legítima (crédito e endereço do repositório), não dado do canal.
PERMITIDO = re.compile(r"hostgator\.com\.br/52708-141-3-52\.html|melgarafael/youtube-growth|github\.com/melgarafael\">Rafael Melga[cç]o</a>|\"author\": \"Rafael Melga[cç]o\"|\"name\": \"Rafael Melga[cç]o\"|criado por Rafael Melga[cç]o", re.IGNORECASE)
PULAR_DIR = {".git", "node_modules", "__pycache__", ".venv", "out", "build"}
PULAR_ARQ = {"scan_pessoal.py", "LICENSE"}
TEXTO = {".md", ".py", ".ts", ".tsx", ".js", ".json", ".yaml", ".yml", ".sh", ".txt", ".toml", ".css", ".html", ""}


def varrer(raizes):
    achados = []
    for raiz in raizes:
        raiz = Path(raiz)
        for p in ([raiz] if raiz.is_file() else raiz.rglob("*")):
            if not p.is_file() or p.name in PULAR_ARQ or any(d in PULAR_DIR for d in p.parts):
                continue
            if p.suffix.lower() not in TEXTO:
                continue
            try:
                linhas = p.read_text(encoding="utf-8", errors="ignore").splitlines()
            except OSError:
                continue
            for n, linha in enumerate(linhas, 1):
                if PERMITIDO.search(linha):
                    continue
                for m in PADRAO.finditer(linha):
                    if m.group(0) in IPS_OK or re.fullmatch(r"\d+\.\d+\.\d+\.\d+", m.group(0)) and _versao(linha, m):
                        continue
                    achados.append(f"{p}:{n}: [{m.group(0)}] {linha.strip()[:140]}")
    return achados


def _versao(linha, m):
    """Número de versão (v1.2.3.4, 'versão 4.0.523.1') não é IP."""
    antes = linha[max(0, m.start() - 12):m.start()].lower()
    return "v" in antes[-2:] or "vers" in antes or antes[-1:] in ("@", "/")


def autoteste():
    with tempfile.TemporaryDirectory() as d:
        Path(d, "plantado.md").write_text("Fala, aqui é o Rafael do DeskcommCRM na 143.95.209.17\n")
        Path(d, "limpo.md").write_text("Fala, aqui é o {{NOME_DO_CRIADOR}}.\nservidor em 127.0.0.1\n")
        achados = varrer([d])
        assert len(achados) == 3, achados                       # Rafael, Deskcomm, IP
        assert all("plantado.md" in a for a in achados), achados  # o limpo não acusa nada
        assert len(varrer([str(Path(d, "plantado.md"))])) == 3     # arquivo solto também é varrido
    print("autoteste OK: o scanner acha o plantado e não acusa o limpo")


if __name__ == "__main__":
    if "--autoteste" in sys.argv:
        autoteste()
        sys.exit(0)
    raizes = [a for a in sys.argv[1:]] or [str(Path(__file__).resolve().parent.parent)]
    achados = varrer(raizes)
    print("\n".join(achados[:400]))
    print(f"\n{len(achados)} ocorrência(s) em {raizes}")
    sys.exit(1 if achados else 0)

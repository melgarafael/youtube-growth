import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from gen_vault import gen_vault

BRIEF = {"canal_nome": "Cozinha da Ana", "canal_handle": "@cozinhadaana", "nicho": "receitas",
         "objetivo": "alcance", "diferencial": "d", "monetiza": "", "cor_acento": "#FFC93C"}

def test_entrevista_templates_e_lacunas(tmp_path):
    gen_vault(BRIEF, str(tmp_path))
    for f in ["arquetipo.md", "identidade-visual.md", "vetos.md", "canal-auditoria.md",
              "packaging/LEDGER.md", "CLAUDE.md"]:
        assert (tmp_path / f).exists(), f
    iv = (tmp_path / "identidade-visual.md").read_text(encoding="utf-8")
    assert 'acento:       "#FFC93C"' in iv            # chave respondida entra no token
    assert 'fundo:        "_(a definir)_"' in iv       # chave não respondida vira lacuna visível
    assert os.path.join(ROOT, "docs", "doutrina") in (tmp_path / "CLAUDE.md").read_text(encoding="utf-8")

def test_claude_md_existente_nunca_e_sobrescrito(tmp_path):
    (tmp_path / "CLAUDE.md").write_text("MEU CLAUDE", encoding="utf-8")
    gen_vault(BRIEF, str(tmp_path))
    assert (tmp_path / "CLAUDE.md").read_text(encoding="utf-8") == "MEU CLAUDE"

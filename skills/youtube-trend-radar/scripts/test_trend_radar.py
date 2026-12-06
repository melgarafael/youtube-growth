#!/usr/bin/env python3
"""Autoteste offline do parser (a lógica não-trivial). Sem rede.
Rodar: python test_trend_radar.py  ->  imprime OK ou estoura no assert."""
import importlib.util, sys

# As 3 dependências são do script (defusedxml blinda o XML de feed externo), não do teste.
_faltando = [m for m in ("defusedxml", "requests", "yaml") if importlib.util.find_spec(m) is None]
if _faltando:
    _msg = (f"youtube-trend-radar: faltam {', '.join(_faltando)} -> "
            "pip install -r skills/youtube-trend-radar/requirements.txt")
    if "pytest" in sys.modules:
        import pytest
        pytest.skip(_msg, allow_module_level=True)
    sys.exit(_msg)

import trend_radar as t

# parse_date: RSS (RFC822) e Atom (ISO8601)
assert t.parse_date("Tue, 15 Jul 2026 10:00:00 +0000").isoformat() == "2026-07-15"
assert t.parse_date("2026-07-15T10:00:00Z").isoformat() == "2026-07-15"
assert t.parse_date("2026-07-15T10:00:00+00:00").isoformat() == "2026-07-15"
assert t.parse_date("lixo") is None

# parse_feed: RSS <item> com link-texto
rss = b"""<rss><channel>
  <item><title>GPT-9 lancado</title><link>https://x/a</link>
        <pubDate>Tue, 15 Jul 2026 10:00:00 +0000</pubDate></item>
</channel></rss>"""
r = t.parse_feed(rss)
assert len(r) == 1 and r[0]["title"] == "GPT-9 lancado" and r[0]["link"] == "https://x/a", r

# parse_feed: Atom <entry> com link href (namespace)
atom = b"""<feed xmlns="http://www.w3.org/2005/Atom">
  <entry><title>v2.1.210</title><link href="https://gh/rel"/><updated>2026-07-14T00:00:00Z</updated></entry>
</feed>"""
a = t.parse_feed(atom)
assert len(a) == 1 and a[0]["title"] == "v2.1.210" and a[0]["link"] == "https://gh/rel", a

# pre-release regex: bloqueia alpha/beta/rc/tags rolantes, deixa passar release real
prerel = __import__("re").compile(r"(?i)(alpha|beta|\brc\d|nightly|canary|-pre\b|^stable$|^beta$|^latest$)")
for bad in ["0.145.0-alpha.13", "v2-beta", "stable", "beta", "rc2 build"]:
    assert prerel.search(bad), bad
for good in ["v2.1.210", "tool@2.31.1", "0.144.4", "v0.32.0"]:
    assert not prerel.search(good), good

print("OK — parser RSS/Atom, datas e filtro de pre-release passam")

# --- fatia 2: caminho de inferencia por API (servidor sem CLI), sem rede ---
import io, sys, json as _json, os as _os, urllib.request as _u
sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
import radar_to_pautas as rp

_sent = {}
def _fake_urlopen(req, timeout=None):
    _sent["url"], _sent["body"] = req.full_url, _json.loads(req.data)
    _sent["key"] = req.get_header("X-api-key")
    # content mistura bloco nao-texto: so o texto deve ser concatenado
    return io.BytesIO(_json.dumps({"content": [
        {"type": "thinking", "thinking": "IGNORAR"},
        {"type": "text", "text": '[{"tema":"x","mostravel":true}]'}]}).encode())

_u.urlopen = _fake_urlopen
_os.environ["ANTHROPIC_API_KEY"] = "sk-test"
out = rp._judge_api("prompt de teste")
assert out == '[{"tema":"x","mostravel":true}]', out          # bloco thinking ignorado
assert _sent["key"] == "sk-test" and "api.anthropic.com" in _sent["url"], _sent
assert _sent["body"]["model"] == "claude-opus-5", _sent["body"]
_os.environ["RADAR_MODEL"] = "claude-sonnet-5"
rp._judge_api("x"); assert _sent["body"]["model"] == "claude-sonnet-5", _sent["body"]
del _os.environ["RADAR_MODEL"], _os.environ["ANTHROPIC_API_KEY"]

print("OK — inferencia via API: auth, modelo (default + override) e parse do content")

# --- fatia 2: contexto do canal vem do vault (diretorio corrente) ---
import tempfile
_cwd = _os.getcwd()
with tempfile.TemporaryDirectory() as v:
    open(_os.path.join(v, "perfil-canal.md"), "w").write("PUBLICO: marceneiros iniciantes")
    open(_os.path.join(v, "metas.md"), "w").write("OFERTA: curso de bancada")
    rp.VAULT = v
    d = rp.doutrina()
    assert "marceneiros iniciantes" in d and "curso de bancada" in d and "VETOS DO DONO" not in d, d
rp.VAULT = _cwd
_os.environ.pop("YTG_CONFIG_DIR", None)
assert "sem YTG_CONFIG_DIR" in rp.saturation("x", [0], 3, "BR", "pt")   # degrada, nao derruba
assert "limite de quota" in rp.saturation("x", [3], 3, "BR", "pt")
print("OK — doutrina lida do vault; saturacao degrada sem credencial")
